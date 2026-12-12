import * as vscode from 'vscode';
import { findMatch, unwrapPromptTag, type Step } from '@aifirst/content';
import { getBookContent } from './bookContent';
import { companionNames, printedCompanions, type Companion } from './companions';
import { describeStep, endLine, insertMode, replacedPythonBlock, replacementFileText, toDocumentEol, type InsertMode } from './insertText';
import { log } from './log';

/**
 * The Copilot-independent way for a reader to get book code into their editor.
 *
 * Native chat depends on Copilot, on the harness VS Code is running, and on an
 * experimental bridge setting. This path depends on none of them: no sign-in,
 * no network, no model calls. It is what the walkthrough leads with, and what
 * the language model provider points readers to when it cannot edit safely.
 *
 * Rules that make it safe to run against a reader's own file:
 * - The target (document, selection, version) is captured before any UI opens.
 * - Looking up, previewing and cancelling never modify a document.
 * - Insert re-checks the version and refuses if the document changed since.
 * - The edit is one WorkspaceEdit, so a single Undo reverts it.
 */

export const PREVIEW_SCHEME = 'aifirst-example';

export interface InsertionTarget {
	document: vscode.TextDocument;
	selection: vscode.Selection;
	version: number;
}

export type InsertResult = 'applied' | 'stale' | 'closed' | 'failed';

let lastWritableEditor: vscode.TextEditor | undefined;

function isWritable(document: vscode.TextDocument): boolean {
	if (document.isClosed) {
		return false;
	}
	if (document.uri.scheme === 'untitled') {
		return true;
	}
	return vscode.workspace.fs.isWritableFileSystem(document.uri.scheme) === true;
}

/**
 * Remember the last editor the reader could insert into. When the example
 * viewer (a webview) has focus there is no active text editor, so without this
 * its Insert button would have nowhere to go.
 */
export function trackEditors(context: vscode.ExtensionContext): void {
	const remember = (editor: vscode.TextEditor | undefined) => {
		if (editor && isWritable(editor.document)) {
			lastWritableEditor = editor;
		}
	};
	remember(vscode.window.activeTextEditor);
	context.subscriptions.push(vscode.window.onDidChangeActiveTextEditor(remember));
}

function targetEditor(): vscode.TextEditor | undefined {
	const active = vscode.window.activeTextEditor;
	if (active && isWritable(active.document)) {
		return active;
	}
	if (lastWritableEditor && !lastWritableEditor.document.isClosed) {
		return lastWritableEditor;
	}
	return undefined;
}

export function captureTarget(editor: vscode.TextEditor | undefined): InsertionTarget | undefined {
	if (!editor || !isWritable(editor.document)) {
		return undefined;
	}
	return { document: editor.document, selection: editor.selection, version: editor.document.version };
}

/** How `applyInsertion` will put `text` into the target (see `insertMode`). */
export function targetMode(target: InsertionTarget, text: string, language: string | undefined): InsertMode {
	const document = target.document;
	return insertMode(
		document.getText(),
		document.offsetAt(target.selection.start),
		document.offsetAt(target.selection.end),
		text,
		language
	);
}

/**
 * Put `text` into the target: replace the captured selection, replace the whole
 * file when it already holds an earlier version of the code, or insert at the
 * captured cursor. Exported for the extension-host tests; UI code goes through
 * `offerStep`.
 */
export async function applyInsertion(target: InsertionTarget, text: string, language?: string): Promise<InsertResult> {
	if (target.document.isClosed) {
		return 'closed';
	}
	if (target.document.version !== target.version) {
		return 'stale';
	}
	const document = target.document;
	const eol = document.eol === vscode.EndOfLine.CRLF ? '\r\n' : '\n';
	const edit = new vscode.WorkspaceEdit();
	if (targetMode(target, text, language) === 'replaceFile') {
		const whole = new vscode.Range(document.positionAt(0), document.positionAt(document.getText().length));
		edit.replace(document.uri, whole, toDocumentEol(replacementFileText(document.getText(), text, language), eol));
	} else {
		const after = document.getText().slice(document.offsetAt(target.selection.end));
		edit.replace(document.uri, target.selection, toDocumentEol(endLine(text, after), eol));
	}
	return (await vscode.workspace.applyEdit(edit)) ? 'applied' : 'failed';
}

/** Read-only documents that show a matched response before the reader inserts it. */
export class ExamplePreviewProvider implements vscode.TextDocumentContentProvider {
	provideTextDocumentContent(uri: vscode.Uri): string {
		const id = uri.path.replace(/^\//, '').replace(/\.[^.]+$/, '');
		return getBookContent().steps.find(step => step.id === id)?.response ?? '';
	}
}

const EXTENSIONS: Record<string, string> = { python: 'py', java: 'java' };

function previewUri(step: Step): vscode.Uri {
	return vscode.Uri.from({ scheme: PREVIEW_SCHEME, path: `/${step.id}.${EXTENSIONS[step.language] ?? 'txt'}` });
}

function fileName(target: InsertionTarget): string {
	return target.document.isUntitled
		? target.document.uri.path
		: target.document.uri.path.split('/').pop() ?? target.document.uri.path;
}

/** The question and button for Insert, worded for what will actually happen. */
function insertQuestion(target: InsertionTarget, mode: InsertMode, step: Step): { question: string; action: string } {
	const name = fileName(target);
	switch (mode) {
		case 'replaceFile': {
			const block = step.language === 'python' ? replacedPythonBlock(target.document.getText(), step.response) : undefined;
			if (block) {
				const lines = block.end - block.start > 1 ? `lines ${block.start + 1}–${block.end}` : `line ${block.start + 1}`;
				return { question: `Replace ${block.name}() (${lines} of ${name}) with it?`, action: 'Replace' };
			}
			return { question: `Replace the code in ${name} with it?`, action: 'Replace' };
		}
		case 'replaceSelection': {
			const first = target.selection.start.line + 1;
			// A selection that ends at the start of a line doesn't include that line.
			const lastLine = target.selection.end.character === 0 && target.selection.end.line > target.selection.start.line
				? target.selection.end.line
				: target.selection.end.line + 1;
			const lines = lastLine > first ? `lines ${first}–${lastLine}` : `line ${first}`;
			return { question: `Replace the selected ${lines} of ${name} with it?`, action: 'Replace' };
		}
		default:
			return { question: `Insert it into ${name}, line ${target.selection.start.line + 1}?`, action: 'Insert' };
	}
}

async function openInNewEditor(step: Step): Promise<void> {
	const document = await vscode.workspace.openTextDocument({ content: step.response, language: step.language });
	await vscode.window.showTextDocument(document);
}

/**
 * Tell the reader what matched and let them Insert, Copy or Open it.
 * `preview` opens the response beside the editor first; the example viewer
 * already shows the code, so it skips that.
 */
export async function offerStep(step: Step, target: InsertionTarget | undefined, preview: boolean): Promise<void> {
	const example = getBookContent().examples.find(e => e.id === step.exampleId);
	const where = describeStep(step, example);

	if (preview) {
		const document = await vscode.workspace.openTextDocument(previewUri(step));
		await vscode.window.showTextDocument(document, { viewColumn: vscode.ViewColumn.Beside, preview: true, preserveFocus: true });
	}

	const ask = target ? insertQuestion(target, targetMode(target, step.response, step.language), step) : undefined;
	const question = ask
		? `Matched ${where} (${step.language}). ${ask.question}`
		: `Matched ${where} (${step.language}). There is no open file to insert into, so you can copy it or open it in a new editor.`;
	const companions = printedCompanions(step);
	const next = companions.length ? ` The book also prints ${companionNames(companions)} for this prompt, which you can create next.` : '';
	const actions = ask ? [ask.action, 'Copy', 'Open in New Editor'] : ['Copy', 'Open in New Editor'];
	const choice = await vscode.window.showInformationMessage(question + next, ...actions);

	switch (choice) {
		case 'Insert':
		case 'Replace': {
			const result = await applyInsertion(target!, step.response, step.language);
			log()?.info(`insert ${step.id}: ${result}`);
			if (result === 'applied') {
				await vscode.window.showTextDocument(target!.document);
				vscode.window.setStatusBarMessage(`AI First: inserted ${where}`, 4000);
				await offerCompanions(step, target!.document);
			} else if (result === 'stale' || result === 'closed') {
				vscode.window.showWarningMessage(
					'The file changed after the example was matched, so nothing was inserted. Run AI First: Find Book Example again.'
				);
			} else {
				const retry = await vscode.window.showErrorMessage('The example could not be inserted into that file.', 'Open in New Editor');
				if (retry) {
					await openInNewEditor(step);
				}
			}
			return;
		}
		case 'Copy':
			await vscode.env.clipboard.writeText(step.response);
			vscode.window.setStatusBarMessage('AI First: example copied to the clipboard', 4000);
			await offerCompanions(step, target?.document);
			return;
		case 'Open in New Editor':
			await openInNewEditor(step);
			await offerCompanions(step, target?.document);
			return;
		default:
			return;
	}
}

/**
 * Where a companion file goes: beside the file the reader put the response in
 * (same folder, so a Java class stays in its package), else the first workspace
 * folder. Undefined when there is neither, e.g. an untitled file and no folder.
 */
function companionFolder(beside: vscode.TextDocument | undefined): vscode.Uri | undefined {
	if (beside && !beside.isUntitled && beside.uri.scheme !== 'untitled') {
		return vscode.Uri.joinPath(beside.uri, '..');
	}
	return vscode.workspace.workspaceFolders?.[0]?.uri;
}

/**
 * The book prints more than one listing for some prompts (see companions.ts).
 * After the reader has the response, offer each other listing as its own file.
 * Also used by the chat model after it emits an edit: inline chat sends no
 * follow-up request, so a toast is the only place it can offer the file.
 */
export async function offerCompanions(step: Step, beside: vscode.TextDocument | undefined): Promise<void> {
	for (const companion of printedCompanions(step)) {
		const folder = companionFolder(beside);
		const create = `Create ${companion.name}`;
		const place = folder && beside && !beside.isUntitled ? ` next to ${beside.uri.path.split('/').pop()}` : '';
		const question = `The book also prints ${companion.name} for this prompt. You need it to run the example.${folder ? ` Create it${place}?` : ''}`;
		const actions = folder ? [create, 'Copy', 'Open in New Editor'] : ['Copy', 'Open in New Editor'];
		const choice = await vscode.window.showInformationMessage(question, ...actions);
		if (choice === create) {
			await createCompanion(companion, folder!);
		} else if (choice === 'Copy') {
			await vscode.env.clipboard.writeText(companion.content);
			vscode.window.setStatusBarMessage(`AI First: ${companion.name} copied to the clipboard`, 4000);
		} else if (choice === 'Open in New Editor') {
			const document = await vscode.workspace.openTextDocument({ content: companion.content, language: step.language });
			await vscode.window.showTextDocument(document);
		} else {
			return;
		}
	}
}

export type CreateResult = 'created' | 'unchanged' | 'replaced' | 'kept' | 'failed';

/**
 * Create `folder/companion.name` with the printed code and open it. An existing
 * file that already holds the code is just opened; one with other code is only
 * replaced after the reader confirms, as one undoable edit. Exported for the
 * extension-host tests.
 */
export async function createCompanion(companion: Companion, folder: vscode.Uri, confirmReplace = confirmCompanionReplace): Promise<CreateResult> {
	const uri = vscode.Uri.joinPath(folder, companion.name);
	let result: CreateResult;
	let existing: vscode.TextDocument | undefined;
	try {
		await vscode.workspace.fs.stat(uri);
		existing = await vscode.workspace.openTextDocument(uri);
	} catch {
		existing = undefined;
	}
	if (!existing) {
		const edit = new vscode.WorkspaceEdit();
		edit.createFile(uri, { contents: new TextEncoder().encode(companion.content) });
		result = (await vscode.workspace.applyEdit(edit)) ? 'created' : 'failed';
	} else if (existing.getText().replace(/\r\n/g, '\n').trimEnd() === companion.content.trimEnd()) {
		result = 'unchanged';
	} else if (!(await confirmReplace(companion.name))) {
		result = 'kept';
	} else {
		const eol = existing.eol === vscode.EndOfLine.CRLF ? '\r\n' : '\n';
		const edit = new vscode.WorkspaceEdit();
		edit.replace(uri, new vscode.Range(existing.positionAt(0), existing.positionAt(existing.getText().length)), toDocumentEol(companion.content, eol));
		result = (await vscode.workspace.applyEdit(edit)) ? 'replaced' : 'failed';
	}
	log()?.info(`companion ${companion.name}: ${result}`);
	if (result === 'failed') {
		vscode.window.showErrorMessage(`${companion.name} could not be created. Use Copy or Open in New Editor instead.`);
	} else if (result !== 'kept') {
		await vscode.window.showTextDocument(await vscode.workspace.openTextDocument(uri));
		vscode.window.setStatusBarMessage(`AI First: ${result === 'unchanged' ? 'opened' : result} ${companion.name}`, 4000);
	}
	return result;
}

async function confirmCompanionReplace(name: string): Promise<boolean> {
	const choice = await vscode.window.showWarningMessage(
		`${name} already exists with different code. Replace it with the book's ${name}?`,
		{ modal: true },
		'Replace'
	);
	return choice === 'Replace';
}

/** Create File button for a printed companion in the example viewer. */
export async function createCompanionById(stepId: string, name: string): Promise<void> {
	const step = getBookContent().steps.find(s => s.id === stepId);
	const companion = printedCompanions(step).find(c => c.name === name);
	if (!step || !companion) {
		vscode.window.showErrorMessage('That file could not be found in the book content.');
		return;
	}
	const folder = companionFolder(targetEditor()?.document);
	if (!folder) {
		const document = await vscode.workspace.openTextDocument({ content: companion.content, language: step.language });
		await vscode.window.showTextDocument(document);
		return;
	}
	await createCompanion(companion, folder);
}

/** Command: AI First: Find Book Example… */
export async function findBookExample(): Promise<void> {
	// Capture before the input box takes focus, so we insert where the reader was.
	const editor = targetEditor();
	const target = captureTarget(editor);
	const language = (editor ?? vscode.window.activeTextEditor)?.document.languageId;

	const prompt = await vscode.window.showInputBox({
		title: 'AI First: Find Book Example',
		prompt: 'Paste a prompt from the book to find its example code.',
		placeHolder: 'e.g. Write a program that prints Hello World',
		ignoreFocusOut: true,
	});
	if (!prompt?.trim()) {
		return;
	}

	// Same matcher and language rules as the chat model and the aifirst CLI.
	const step = findMatch(unwrapPromptTag(prompt.trim()), getBookContent().steps, language);
	if (!step) {
		const scope = language && language !== 'plaintext' ? ` for ${language} files` : '';
		const open = await vscode.window.showWarningMessage(
			`No book example matches that prompt${scope}. Check the wording against the book, or browse the AI First Books panel.`,
			'Open Books Panel'
		);
		if (open) {
			await vscode.commands.executeCommand('aiFirstBooks.focus');
		}
		return;
	}
	await offerStep(step, target, true);
}

/** Insert button in the example viewer. */
export async function insertStepById(stepId: string): Promise<void> {
	const target = captureTarget(targetEditor());
	const step = getBookContent().steps.find(s => s.id === stepId);
	if (!step) {
		vscode.window.showErrorMessage('That example could not be found in the book content.');
		return;
	}
	await offerStep(step, target, false);
}
