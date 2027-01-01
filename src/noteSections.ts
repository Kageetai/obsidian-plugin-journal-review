import type { HeadingCache } from "obsidian";

export const selectPreviewSections = (
	text: string,
	headings: HeadingCache[] | undefined,
	selection: string,
) => {
	if (!selection.trim()) return text.replace(/---.*?---/s, "");
	if (!headings) return "";

	const requested = new Set(selection.split("\n").map((line) => line.trim()));
	const sections: string[] = [];
	for (let i = 0; i < headings.length; i++) {
		const { heading, level, position } = headings[i];
		if (!requested.has(`${"#".repeat(level)} ${heading}`)) continue;

		// Include subsections once, even if one of them was also requested.
		while (headings[i + 1]?.level > level) i++;
		const end = headings[i + 1]?.position.start.offset;
		const body = text
			.slice(position.end.offset, end)
			.replace(/^(?:\r?\n)+/, "");
		if (body.trim()) sections.push(body.trimEnd());
	}
	return sections.join("\n\n");
};
