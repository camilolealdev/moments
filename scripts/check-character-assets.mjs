import { readFileSync, readdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../assets/characters");
const data = JSON.parse(readFileSync(resolve(root, "manifest.json"), "utf8"));
const expectedIds = ["momo", "nubi", "miga", "pipo", "lulu", "toto", "lumi"];
const poses = ["idle", "curious", "happy", "deliver"];
assert.deepEqual(data.characters.map(c => c.id).sort(), expectedIds.sort());
assert.equal(data.viewBox, "0 0 180 180");
let count = 0;
for (const c of data.characters) {
  assert.match(c.color, /^#[0-9A-F]{6}$/);
  assert.equal(c.status, ["lulu","toto","lumi"].includes(c.id) ? "draft" : "runtime-reference");
  if(c.source) assert.ok(readFileSync(resolve(root, "../..", c.source), "utf8").includes(c.name));
  assert.deepEqual(c.poses, poses.map(p => c.id + "/" + p + ".svg"));
  const drawings = [];
  for (const path of c.poses) {
    const svg = readFileSync(resolve(root, path), "utf8");
    assert.match(svg, /<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 180 180"/);
    assert.match(svg, /<title>[^<]+<\/title>/);
    assert.ok(svg.includes('role="img"') && svg.includes('aria-label="' + c.name));
    assert.ok(svg.toUpperCase().includes(c.color));
    assert.doesNotMatch(svg, /<(script|foreignObject|image|animate)\b|\s(?:href|xlink:href|on\w+)\s*=/i);
    assert.ok(svg.trimEnd().endsWith("</svg>"));
    drawings.push(svg.replace(/<title>.*?<\/title>|aria-label="[^"]*"/g,""));
    count++;
  }
  assert.equal(new Set(drawings).size, poses.length);
  assert.equal(readdirSync(resolve(root,c.id)).filter(p => p.endsWith(".svg")).length, poses.length);
  assert.ok(readFileSync(resolve(root,c.prompt),"utf8").includes("Registro de generación"));
  assert.ok(readFileSync(resolve(root,c.id,"README.md"),"utf8").includes(c.name));
}
console.log(`OK: ${data.characters.length} personajes, ${count} SVG, siete fichas y prompts.`);
