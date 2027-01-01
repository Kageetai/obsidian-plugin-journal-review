import * as assert from "node:assert/strict";
import { test } from "node:test";
import { selectPreviewSections } from "../src/noteSections";

const note =
	"---\r\nx: y\r\n---\r\n## tasks\r\nwork\r\n## journal\r\nwalk\r\n### food\r\nsoup\r\n# end\r\ndone";
const headings = ["## tasks", "## journal", "### food", "# end"].map((line) => {
	const start = note.indexOf(line);
	const level = line.indexOf(" ");
	return {
		heading: line.slice(level + 1),
		level,
		position: {
			start: { line: 0, col: 0, offset: start },
			end: { line: 0, col: line.length, offset: start + line.length },
		},
	};
});

void test("includes nested headings once and stops at a higher level", () => {
	assert.equal(
		selectPreviewSections(note, headings, "## journal\n### food"),
		"walk\r\n### food\r\nsoup",
	);
});

void test("combines sections in note order up to the next peer or EOF", () => {
	assert.equal(
		selectPreviewSections(note, headings, "# end\r\n  ## tasks  "),
		"work\n\ndone",
	);
});

void test("does not fall back to the whole note for missing sections", () => {
	assert.equal(selectPreviewSections(note, headings, "# journal"), "");
	assert.equal(selectPreviewSections(note, undefined, "## journal"), "");
});

void test("blank selection preserves the original frontmatter filter", () => {
	assert.equal(
		selectPreviewSections(note, undefined, "\n "),
		note.slice(note.indexOf("\r\n## tasks")),
	);
});
