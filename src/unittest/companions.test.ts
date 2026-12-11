/**
 * Printed companion files: the second listing the book prints for a prompt
 * (Java CB 8-17's EmergencyRoomApp after CB 8-16's Patient), carried in the
 * step's scaffold with `printed: true`.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getBookContent } from '../bookContent';
import { companionNames, printedCompanions } from '../companions';
import { companionsMarkdown, findExampleHint } from '../providerLogic';

const APP = 'import java.util.PriorityQueue;\n\npublic class EmergencyRoomApp {\n    public static void main(String[] args) {\n    }\n}\n';

const patientStep = {
	scaffold: {
		files: [
			{ path: 'EmergencyRoomApp.java', content: APP, printed: true },
		],
	},
};

test('a printed scaffold file becomes a companion named after the file', () => {
	assert.deepEqual(printedCompanions(patientStep), [{ path: 'EmergencyRoomApp.java', name: 'EmergencyRoomApp.java', content: APP }]);
});

test('scaffold files the book does not print are not companions', () => {
	// Test drivers, pom.xml and files reused from another exercise stay CLI-only.
	const step = {
		scaffold: {
			files: [
				{ path: 'pom.xml', content: '<project/>' },
				{ path: 'run_tests.py', content: '"""Runs the book\'s tests."""\n' },
				{ path: 'src/main/java/TrafficLight.java', fromExercise: 'java-6-16' } as { path: string },
				{ path: 'Empty.java', content: '  \n', printed: true },
			],
		},
	};
	assert.deepEqual(printedCompanions(step), []);
	assert.deepEqual(printedCompanions({}), []);
	assert.deepEqual(printedCompanions(undefined), []);
});

test('a companion in a project folder is named by its file name, with one trailing newline', () => {
	const [companion] = printedCompanions({
		scaffold: { files: [{ path: 'src/main/java/WeatherApp.java', content: 'public class WeatherApp {}\r\n\r\n', printed: true }] },
	});
	assert.equal(companion.name, 'WeatherApp.java');
	assert.equal(companion.content, 'public class WeatherApp {}\n');
});

test('companion names read as a list', () => {
	const c = (name: string) => ({ path: name, name, content: '' });
	assert.equal(companionNames([c('A.java')]), 'A.java');
	assert.equal(companionNames([c('A.java'), c('B.java')]), 'A.java and B.java');
	assert.equal(companionNames([c('A.java'), c('B.java'), c('C.java')]), 'A.java, B.java and C.java');
});

test('the chat answer adds each companion under its file name', () => {
	const markdown = companionsMarkdown(printedCompanions(patientStep), 'java');
	assert.equal(
		markdown,
		'\nThe book also prints **EmergencyRoomApp.java** for this prompt. You need it to run the example:\n\n'
		+ '```java\n' + APP.trimEnd() + '\n```\n'
	);
	assert.equal(companionsMarkdown([], 'java'), '');
});

test('the Find Book Example hint says it creates the companion', () => {
	assert.equal(
		findExampleHint('linux', printedCompanions(patientStep)),
		'To insert it into your file and create EmergencyRoomApp.java, run **AI First: Find Book Example…** (Ctrl+Alt+Shift+B).'
	);
	assert.equal(findExampleHint('darwin'), 'To insert it into your file, run **AI First: Find Book Example…** (Cmd+Alt+Shift+B).');
});

test('the books offer exactly the three printed app classes as companions', () => {
	const offered = getBookContent().steps.flatMap(step => printedCompanions(step).map(c => `${step.id}:${c.name}`));
	assert.deepEqual(offered, [
		'java-8-13:EmergencyRoomApp.java',
		'java-9-05:WeatherApp.java',
		'java-9-08:SportsTeamStatsApp.java',
	]);
});
