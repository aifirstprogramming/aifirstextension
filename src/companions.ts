/**
 * Files the book prints for the same prompt as a step's response.
 *
 * Some prompts produce two listings: Java CB 8-16 prints the Patient class
 * (the step's response) and CB 8-17 the EmergencyRoomApp that runs it. The
 * content keeps the response byte-exact to the first listing and puts the second
 * in the step's scaffold with `printed: true`. The CLI writes scaffolds into the
 * workspace; the IDE has no workspace step, so the chat answer, Find Book Example
 * and the example viewer offer these files to the reader instead.
 *
 * Kept free of the `vscode` import so it is unit tested under plain Node.
 */

export interface Companion {
	/** Path from the content, relative to the exercise's project root. */
	path: string;
	/** File name the reader creates, e.g. `EmergencyRoomApp.java`. */
	name: string;
	/** The printed code, ending with exactly one newline. */
	content: string;
}

interface ScaffoldFileLike {
	path: string;
	content?: string;
	/** Set by content releases after v2.2.0; older packs never set it. */
	printed?: boolean;
}

interface StepLike {
	scaffold?: { files: readonly ScaffoldFileLike[] };
}

export function printedCompanions(step: StepLike | undefined): Companion[] {
	return (step?.scaffold?.files ?? [])
		.filter(file => file.printed === true && typeof file.content === 'string' && file.content.trim() !== '')
		.map(file => ({
			path: file.path,
			name: file.path.split(/[\\/]/).pop() ?? file.path,
			content: file.content!.replace(/\r\n/g, '\n').replace(/\s+$/, '') + '\n',
		}));
}

/** "EmergencyRoomApp.java" or "A.java and B.java". */
export function companionNames(companions: readonly Companion[]): string {
	const names = companions.map(c => c.name);
	return names.length <= 1 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}
