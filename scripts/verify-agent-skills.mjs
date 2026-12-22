import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");
const config = JSON.parse(read(".agents/ACTIVE-SKILLS.json"));
const saved = JSON.parse(read(".Codex/.skills-selected.json"));
const selected = config.localSelection?.selected ?? [];
assert.equal(config.project, "momentitos");
assert.deepEqual(selected, saved.selected, "Selections must be in sync");
assert.ok(selected.length >= 3 && selected.length <= 15, "Avoid loading a full catalog");
assert.equal(new Set(selected).size, selected.length, "No duplicate skills");
for (const required of ["token-savings", "token-efficiency", "tokensaver", "gsap", "motion-design", "a11y-audit", "remotion"]) {
  assert.ok(selected.includes(required), "Missing required skill: " + required);
}
for (const name of selected) {
  assert.match(name, /^[a-z][a-z0-9-]*$/);
  const path = ".agents/skills/" + name + "/SKILL.md";
  assert.ok(existsSync(resolve(root, path)), "Missing skill file: " + path);
  const markdown = read(path);
  assert.ok(markdown.startsWith("---\n"), "Missing frontmatter: " + name);
  const frontmatter = markdown.split("---", 3)[1];
  assert.match(frontmatter, new RegExp("(^|\\n)name: " + name + "(\\n|$)"), "Wrong skill identifier: " + name);
  assert.match(frontmatter, /(^|\n)description: .+/);
}
const packageJson = JSON.parse(read("package.json"));
assert.ok(packageJson.dependencies.gsap && packageJson.devDependencies.remotion, "GSAP / Remotion dependencies absent");
console.log("OK: " + selected.length + " repo-local skills checked, including token savings, GSAP, motion, video and QA.");
