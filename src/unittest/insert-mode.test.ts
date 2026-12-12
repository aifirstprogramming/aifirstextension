/*
 * Where book code goes when the reader has no selection: at the cursor, or over
 * the whole file when the file already holds an earlier version of the code.
 *
 * The cases are the book flows from the 2026-12-08 IDE walkthrough, using the
 * real book responses from the pinned content pack: Java's New Java File
 * skeleton, Python's "Modify this code…" chain, a Maven class with a package
 * line, and one-line fragments that must still go in at the cursor.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { getBookContent } from '../bookContent';
import { insertMode, isNewVersionOf, replacedPythonBlock, replacementFileText } from '../insertText';
import { planEdit, type EditorSnapshot } from '../providerLogic';

const steps = getBookContent().steps;
function response(id: string): string {
	const step = steps.find(s => s.id === id);
	assert.ok(step, `${id} should be in the content pack`);
	return step.response;
}

/** What VS Code's New Java File creates after the reader names the class. */
const skeleton = (name: string) => `public class ${name} {\n    \n}\n`;

function snapshot(text: string, selectionStart = text.length, selectionEnd = selectionStart, eol: '\n' | '\r\n' = '\n'): EditorSnapshot {
	return { scheme: 'file', isUntitled: false, fsPath: '/book/File.txt', text, selectionStart, selectionEnd, eol };
}

test('Java: the book class replaces the New Java File skeleton instead of nesting inside it', () => {
	const file = skeleton('DisplayReminder');
	const cursor = file.indexOf('    ') + 4; // the reader clicks inside the braces
	const code = response('java-2-01');
	assert.equal(insertMode(file, cursor, cursor, code, 'java'), 'replaceFile');
	const edit = planEdit(snapshot(file, cursor), code, 'java')!;
	assert.equal(edit.oldString, file);
	assert.equal(edit.newString, `${code}\n`);
	assert.equal((edit.newString.match(/public class DisplayReminder/g) ?? []).length, 1);
});

test('Java: an updated class replaces the previous version (Update the code to add two numbers…)', () => {
	const file = `${response('java-2-02.1')}\n`;
	const code = response('java-2-02.2');
	assert.ok(isNewVersionOf(file, code, 'java'));
	assert.equal(planEdit(snapshot(file), code, 'java')!.newString, `${code}\n`);
});

test('Java: a Maven class keeps its package line, which the book code leaves out', () => {
	const file = `package com.example;\n\n${skeleton('Thermostat')}`;
	const code = response('java-6-01');
	assert.doesNotMatch(code, /^package /m);
	assert.equal(replacementFileText(file, code, 'java'), `package com.example;\n\n${code}\n`);
	assert.equal(planEdit(snapshot(file, file.indexOf('    ') + 4), code, 'java')!.newString, `package com.example;\n\n${code}\n`);
});

test('Java: code with no top-level type (a method or a few lines) goes in at the cursor', () => {
	const file = `${response('java-6-01')}\n`;
	const method = '    public void printStatusToDisplay() {\n        System.out.println(getStatus());\n    }';
	assert.equal(insertMode(file, file.length - 2, file.length - 2, method, 'java'), 'insert');
});

test('Python: "Modify this code…" replaces the program instead of adding a second copy', () => {
	for (const [before, after] of [['py-3-01.1', 'py-3-01.2'], ['py-3-01.2', 'py-3-01.3']]) {
		const file = `${response(before)}\n`;
		const code = response(after);
		assert.equal(insertMode(file, file.length, file.length, code, 'python'), 'replaceFile', `${before} -> ${after}`);
		assert.equal(planEdit(snapshot(file), code, 'python')!.newString, `${code}\n`);
	}
});

test('Python: rewrites that change many lines still replace the program', () => {
	// py-5-08 changes every collect_payment call; py-6-05 drops three methods.
	for (const [before, after] of [['py-5-03', 'py-5-08'], ['py-6-04', 'py-6-05']]) {
		const file = `${response(before)}\n`;
		assert.equal(insertMode(file, file.length, file.length, response(after), 'python'), 'replaceFile', `${before} -> ${after}`);
	}
});

test('Python: the copied sheep list is replaced by the version with a contribution key (py-5-11)', () => {
	const code = response('py-5-10');
	const file = `${code.slice(0, code.indexOf(']') + 1)}\n`; // "copy over the sheep dictionary into a new file"
	assert.equal(insertMode(file, file.length, file.length, response('py-5-11'), 'python'), 'replaceFile');
});

test('Python: "Fetch the price of the potion at the end of the program" adds one line at the cursor', () => {
	const file = `${response('py-4-06')}\n`;
	const code = response('py-4-13');
	assert.equal(insertMode(file, file.length, file.length, code, 'python'), 'insert');
	assert.equal(planEdit(snapshot(file), code, 'python')!.newString, `${file}${code}\n`);
});

test('Python: an unrelated program in the file is left alone', () => {
	const file = `${response('py-2-01')}\n`;
	assert.equal(insertMode(file, file.length, file.length, response('py-3-02'), 'python'), 'insert');
});

test('an empty file gets the code as before', () => {
	assert.equal(insertMode('', 0, 0, response('py-2-01'), 'python'), 'insert');
	assert.equal(insertMode('\n', 0, 0, response('java-2-01'), 'java'), 'insert');
});

test('a selection is always replaced, never the whole file', () => {
	const file = `${response('py-3-01.1')}\n`;
	assert.equal(insertMode(file, 0, 10, response('py-3-01.2'), 'python'), 'replaceSelection');
	const edit = planEdit(snapshot(file, 0, file.length), response('py-3-01.2'), 'python')!;
	assert.equal(edit.newString, `${response('py-3-01.2')}\n`);
});

test('whole-file replacement follows CRLF line endings', () => {
	const file = `${response('py-3-01.1')}\n`.replace(/\n/g, '\r\n');
	const edit = planEdit(snapshot(file, file.length, file.length, '\r\n'), response('py-3-01.2'), 'python')!;
	assert.equal(edit.newString, `${response('py-3-01.2')}\n`.replace(/\n/g, '\r\n'));
});

test('other languages keep the cursor behavior', () => {
	assert.equal(insertMode('print(1)\n', 9, 9, 'print(1)\nprint(2)', 'plaintext'), 'insert');
	assert.equal(insertMode('print(1)\n', 9, 9, 'print(1)\nprint(2)', undefined), 'insert');
});

test('Java: a version the book prints under a new class name replaces the file and keeps its class name', () => {
	// The reader updates IfPrintGameLevel.java; the book prints the result as ElsePrintGameLevel.
	for (const [before, after] of [['java-3-01.1', 'java-3-01.2'], ['java-4-05', 'java-4-06'], ['java-4-03', 'java-4-04'], ['java-3-05.3', 'java-3-05.4']]) {
		const file = `${response(before)}\n`;
		const fileClass = /public class (\w+)/.exec(file)![1];
		const bookClass = /public class (\w+)/.exec(response(after))![1];
		assert.notEqual(fileClass, bookClass, `${after} renames the class in the book`);
		assert.equal(insertMode(file, file.length, file.length, response(after), 'java'), 'replaceFile', `${before} -> ${after}`);
		const result = planEdit(snapshot(file), response(after), 'java')!.newString;
		assert.equal(result, `${response(after).replace(new RegExp(`\\b${bookClass}\\b`, 'g'), fileClass)}\n`);
		assert.doesNotMatch(result, new RegExp(`\\b${bookClass}\\b`));
	}
});

test('Java: a skeleton under another name (the default Main) takes the book class under that name', () => {
	const file = skeleton('Main');
	const result = planEdit(snapshot(file, file.indexOf('    ') + 4), response('java-2-01'), 'java')!.newString;
	assert.equal(result, `${response('java-2-01').replace(/\bDisplayReminder\b/g, 'Main')}\n`);
});

test('Java: a class without main is not replaced by an unrelated class', () => {
	const file = `${response('java-5-01')}\n`; // House, no main
	assert.equal(insertMode(file, file.length, file.length, response('java-5-04'), 'java'), 'insert'); // Room
});

// --- Python method fragments (2026-12-12 round-2 walkthrough) ----------------

test('Python: a method fragment replaces only the method it redefines (py-7-13, battery max 110)', () => {
	const file = `${response('py-7-06')}\n`;
	const code = response('py-7-13');
	assert.equal(insertMode(file, file.length, file.length, code, 'python'), 'replaceFile');
	const block = replacedPythonBlock(file, code)!;
	assert.equal(block.name, 'battery');
	assert.equal(file.split('\n')[block.start].trim(), '@battery.setter');
	const edit = planEdit(snapshot(file), code, 'python')!;
	assert.equal(edit.oldString, file);
	assert.equal(edit.newString, file.replace('self._battery = 100', 'self._battery = 110'));
});

test('Python: the method is found wherever the cursor is, and CRLF files stay CRLF', () => {
	const file = `${response('py-7-06')}\n`.replace(/\n/g, '\r\n');
	const edit = planEdit(snapshot(file, 0, 0, '\r\n'), response('py-7-13'), 'python')!;
	assert.equal(edit.newString, file.replace('self._battery = 100', 'self._battery = 110'));
});

test('Python: a method fragment the file does not define goes in at the cursor, never over the file', () => {
	const file = 'class RobotPet:\n    def __init__(self, name):\n        self.name = name\n';
	const code = response('py-7-13');
	assert.equal(replacedPythonBlock(file, code), undefined);
	assert.equal(insertMode(file, file.length, file.length, code, 'python'), 'insert');
});

test('Python: a fragment matching two methods is ambiguous and is inserted', () => {
	const setter = '    @battery.setter\n    def battery(self, value):\n        self._battery = value\n';
	const file = `class A:\n${setter}\nclass B:\n${setter}`;
	assert.equal(insertMode(file, file.length, file.length, response('py-7-13'), 'python'), 'insert');
});

test('Python: the getter is not mistaken for the setter, and the next method is kept', () => {
	const file = `${response('py-7-06')}\n`;
	const next = planEdit(snapshot(file), response('py-7-13'), 'python')!.newString;
	assert.match(next, /@property\n {4}def battery\(self\):\n {8}return self\._battery/);
	assert.match(next, /self\._battery = value\n\n {4}def charge\(self, amount\):/);
});
