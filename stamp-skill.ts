// Run by the release's prepare step from the package's folder (the root of
// its public repository): stamps the skill's frontmatter `version:` at the
// release's version, SHIP_VERSION, so a copy installed with `npx skills add
// sound2score/player` says which release it came from.

import { stampSkill } from "core/skills";

/** The skill, relative to the package. */
export const SKILL = "skills/sound2score-player/SKILL.md";

if (import.meta.main) {
	const version = process.env.SHIP_VERSION;
	if (!version) {
		throw new Error("SHIP_VERSION is not set: the release's prepare sets it");
	}
	await Bun.write(SKILL, stampSkill(await Bun.file(SKILL).text(), version));
	console.log(`${SKILL} stamped ${version}`);
}
