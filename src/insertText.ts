/**
 * Text helpers for inserting book code into a reader's editor.
 *
 * Kept free of the `vscode` import so they can be unit tested under plain Node.
 */

/**
 * Convert the book response to the target document's line endings.
 *
 * The books store code with `\n`. Inserting that into a CRLF document gives a
 * file with mixed endings, so insertion follows the document. Copy and "Open in
 * New Editor" use the response unchanged.
 */
export function toDocumentEol(text: string, eol: '\n' | '\r\n'): string {
	const normalized = text.replace(/\r\n/g, '\n');
	return eol === '\r\n' ? normalized.replace(/\n/g, '\r\n') : normalized;
}

/**
 * End the inserted code's line.
 *
 * Book responses don't end with a newline. Inserted before other text on the
 * same line, the next line would run into the code's last line (`}// c1`), and
 * at the end of a file the file would end without a newline. Nothing is added
 * when the code already ends a line or the text after it starts a new one.
 */
export function endLine(code: string, textAfter: string): string {
	if (code.endsWith('\n') || textAfter.startsWith('\n') || textAfter.startsWith('\r\n')) {
		return code;
	}
	return `${code}\n`;
}

/**
 * How book code goes into the reader's file.
 *
 * - `replaceSelection`: the reader selected text, which the code replaces.
 * - `replaceFile`: nothing is selected and the file already holds an earlier
 *   version of this code, so the whole file becomes the book's version.
 * - `insert`: nothing is selected and the code is new to the file, so it goes
 *   in at the cursor.
 */
export type InsertMode = 'insert' | 'replaceSelection' | 'replaceFile';

/**
 * Top-level Java type declarations (class, interface, enum, record) start at
 * the beginning of a line. Nested types are indented, so they don't count.
 */
const JAVA_TOP_LEVEL_TYPE = /^(?:(?:public|protected|private|abstract|final|sealed|non-sealed|static|strictfp)\s+)*(?:class|interface|enum|record|@interface)\s+([A-Za-z_$][\w$]*)/gm;
const JAVA_PACKAGE = /^package\s+[\w.]+\s*;[^\n]*\n?/m;

function javaTopLevelTypes(code: string): Set<string> {
	return new Set(Array.from(code.matchAll(JAVA_TOP_LEVEL_TYPE), m => m[1]));
}

function codeLines(code: string): string[] {
	return code.split('\n').map(line => line.trim()).filter(line => line !== '');
}

/**
 * True when `fileText` holds an earlier version of the code in `response`, so
 * the book's version should replace the file rather than be added to it.
 *
 * Book responses are usually complete files. Inserted at the cursor of a file
 * that already holds the previous version, they duplicate it ("Modify this
 * code…"); inserted inside the class skeleton that VS Code's New Java File
 * creates, they nest a class in a class that does not compile.
 *
 * - Java: the response declares a top-level type the file already declares
 *   (the New Java File skeleton, or the class being updated). Or the file and
 *   the response each declare one class and most of the file's code carries
 *   over: the Java book prints each version of an example under a new class
 *   name (IfPrintGameLevel, then ElsePrintGameLevel) while the reader updates
 *   the same file, so `renamedJavaType` keeps the file's class name.
 * - Python: most of the file's code lines reappear in the response, unchanged
 *   or extended, so the response is the file's program with changes.
 *
 * A fragment (a line or a method) declares no top-level type and repeats little
 * of the file, so it is still inserted at the cursor.
 */
export function isNewVersionOf(fileText: string, response: string, language: string | undefined): boolean {
	const file = fileText.replace(/\r\n/g, '\n');
	const code = response.replace(/\r\n/g, '\n');
	if (file.trim() === '') {
		return false;
	}
	if (language === 'java') {
		const fileTypes = javaTopLevelTypes(file);
		for (const name of javaTopLevelTypes(code)) {
			if (fileTypes.has(name)) {
				return true;
			}
		}
		return renamedJavaType(file, code) !== undefined;
	}
	if (language === 'python') {
		// An indented fragment (a method) only ever replaces the method it
		// redefines; it never stands in for the whole program.
		if (isIndentedFragment(code)) {
			return replacedPythonBlock(file, code) !== undefined;
		}
		return sharedShare(file, code) >= SHARED_LINES;
	}
	return false;
}

const leadingSpace = (line: string): string => /^[ \t]*/.exec(line)![0];

/** True when the code's first line is indented: a method or block, not a program. */
function isIndentedFragment(code: string): boolean {
	const first = code.split('\n').find(line => line.trim() !== '');
	return first !== undefined && leadingSpace(first) !== '';
}

/**
 * The lines of the file that a Python method fragment redefines, as when the
 * book has the reader change the battery setter's maximum to 110 (py-7-13,
 * Listing 7-11): the fragment's decorators and `def` line name exactly one
 * method of the file, and that method (`start` to `end`, 0-based lines,
 * end exclusive) is what the fragment replaces. Undefined when the fragment
 * is not one method, or the file has no such method or more than one.
 */
export function replacedPythonBlock(fileText: string, response: string): { start: number; end: number; name: string } | undefined {
	const file = fileText.replace(/\r\n/g, '\n').split('\n');
	const code = response.replace(/\r\n/g, '\n').replace(/\s+$/, '').split('\n');
	while (code.length && code[0].trim() === '') {
		code.shift();
	}
	if (!code.length || !isIndentedFragment(code[0])) {
		return undefined;
	}
	const indent = leadingSpace(code[0]);
	const defAt = code.findIndex(line => /^\s*(?:async\s+)?def\s/.test(line));
	if (defAt < 0 || code.slice(0, defAt).some(line => !line.trim().startsWith('@'))) {
		return undefined;
	}
	const name = /def\s+(\w+)/.exec(code[defAt])![1];
	// One method: nothing after it at the method's own indentation.
	if (code.slice(defAt + 1).some(line => line.trim() !== '' && leadingSpace(line).length <= indent.length)) {
		return undefined;
	}
	const header = code.slice(0, defAt).map(line => line.trim());
	const defPrefix = new RegExp(`^(?:async\\s+)?def\\s+${name}\\s*\\(`);
	const starts: number[] = [];
	for (let i = 0; i + defAt < file.length; i++) {
		if (header.every((line, k) => file[i + k].trim() === line) && defPrefix.test(file[i + defAt].trim())
			&& (i === 0 || !file[i - 1].trim().startsWith('@'))) {
			starts.push(i);
		}
	}
	if (starts.length !== 1) {
		return undefined;
	}
	const start = starts[0];
	const own = leadingSpace(file[start]).length;
	let end = start + defAt + 1;
	for (let i = end; i < file.length; i++) {
		if (file[i].trim() === '') {
			continue;
		}
		if (leadingSpace(file[i]).length <= own) {
			break;
		}
		end = i + 1;
	}
	return { start, end, name };
}

/**
 * Share of the file's code lines that must reappear in the response for it to
 * count as a new version. The book's rewrites keep 40–100% of the earlier
 * program (py-6-05 drops three methods "to make the code easier to follow",
 * java-4-04 merges two functions into one), while fragments and unrelated
 * programs share almost nothing.
 */
const SHARED_LINES = 0.4;

/** Lines every program has, which say nothing about whether two programs are related. */
const BOILERPLATE_LINE = /^(?:[{}()[\];,]*|public static void main\(String\[\] args\) \{)$/;

/** Share of the file's code lines (boilerplate aside) that reappear in the response. */
function sharedShare(file: string, code: string): number {
	const fileLines = codeLines(file).filter(line => !BOILERPLATE_LINE.test(line));
	if (fileLines.length === 0) {
		return 0;
	}
	const responseLines = codeLines(code);
	const exact = new Set(responseLines);
	const shared = fileLines.filter(line => exact.has(line) || extendedIn(line, responseLines)).length;
	return shared / fileLines.length;
}

const JAVA_MAIN = /\bstatic\s+void\s+main\s*\(/;

/** A class with nothing in its body yet, as New Java File creates it. */
function isEmptyJavaClass(file: string): boolean {
	const body = file.replace(JAVA_PACKAGE, '').replace(/^import\s.*$/gm, '').trim();
	return /^[^{]*\{\s*\}$/.test(body);
}

/**
 * When the file and the response each declare exactly one top-level Java type,
 * under different names, and the response is meant to take the file's place,
 * return the two names. The response is then written under the file's name, so
 * it still compiles in the reader's file, which is what a Copilot model editing
 * the file in place would do. The response takes the file's place when:
 * - the file's class is still empty (New Java File, with any class name), or
 * - both are programs with a `main` method (a second public class in the file
 *   would not compile, and the Java book has one program per file), or
 * - most of the file's code carries over into the response.
 */
function renamedJavaType(file: string, code: string): { from: string; to: string } | undefined {
	const fileTypes = [...javaTopLevelTypes(file)];
	const codeTypes = [...javaTopLevelTypes(code)];
	if (fileTypes.length !== 1 || codeTypes.length !== 1 || fileTypes[0] === codeTypes[0]) {
		return undefined;
	}
	const replaces = isEmptyJavaClass(file)
		|| (JAVA_MAIN.test(file) && JAVA_MAIN.test(code))
		|| sharedShare(file, code) >= SHARED_LINES;
	return replaces ? { from: codeTypes[0], to: fileTypes[0] } : undefined;
}

/**
 * True when a response line is this file line with more added, as when a
 * prompt adds a key to each dictionary (`{"name": "Woolly", "fluff": 9},` →
 * `{"name": "Woolly", "fluff": 9, "contribution": …},`).
 */
function extendedIn(fileLine: string, responseLines: readonly string[]): boolean {
	const stem = fileLine.replace(/[\s,;:)\]}]+$/, '');
	return stem.length >= 8 && responseLines.some(line => line.startsWith(stem));
}

export function insertMode(
	fileText: string,
	selectionStart: number,
	selectionEnd: number,
	response: string,
	language: string | undefined
): InsertMode {
	if (selectionEnd > selectionStart) {
		return 'replaceSelection';
	}
	return isNewVersionOf(fileText, response, language) ? 'replaceFile' : 'insert';
}

/**
 * The file's new text when it is replaced with the book's version. For Java:
 * - the file's `package` line is kept when the book code has none, because the
 *   books leave it out but a Maven project's classes need it;
 * - a version the book prints under a new class name keeps the file's class
 *   name (see `isNewVersionOf`).
 */
export function replacementFileText(fileText: string, response: string, language: string | undefined): string {
	const file = fileText.replace(/\r\n/g, '\n');
	let code = endLine(response.replace(/\r\n/g, '\n'), '');
	if (language === 'python' && isIndentedFragment(code)) {
		const block = replacedPythonBlock(file, code);
		if (block) {
			const lines = file.split('\n');
			const fileIndent = leadingSpace(lines[block.start]);
			const body = code.replace(/^(?:[ \t]*\n)+/, '').replace(/\s+$/, '').split('\n');
			const codeIndent = leadingSpace(body[0]);
			const reindented = body.map(line => (line.startsWith(codeIndent) ? fileIndent + line.slice(codeIndent.length) : line));
			return [...lines.slice(0, block.start), ...reindented, ...lines.slice(block.end)].join('\n');
		}
	}
	if (language === 'java') {
		const rename = javaTopLevelTypes(code).size === 1 && !javaTopLevelTypes(file).has([...javaTopLevelTypes(code)][0])
			? renamedJavaType(file, code)
			: undefined;
		if (rename) {
			code = code.replace(new RegExp(`\\b${rename.from.replace(/\$/g, '\\$')}\\b`, 'g'), rename.to);
		}
		if (!JAVA_PACKAGE.test(code)) {
			const pkg = JAVA_PACKAGE.exec(file);
			if (pkg) {
				code = `${pkg[0].trimEnd()}\n\n${code}`;
			}
		}
	}
	return code;
}

/** Short, human-readable location of a matched step, e.g. "Chapter 3 › Fizz Buzz (step 2 of 3)". */
export function describeStep(
	step: { index: number; total: number },
	example: { title: string; chapterNumber: number; bookTitle: string } | undefined
): string {
	const stepPart = step.total > 1 ? ` (step ${step.index} of ${step.total})` : '';
	if (!example) {
		return `Book example${stepPart}`;
	}
	return `${example.bookTitle}, Chapter ${example.chapterNumber} › ${example.title}${stepPart}`;
}
