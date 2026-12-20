import { readFileSync, readdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import sharp from "sharp";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../assets/characters");
const data = JSON.parse(readFileSync(resolve(root, "manifest.json"), "utf8"));
const expectedIds = ["momo", "nubi", "miga", "pipo", "lulu", "toto", "lumi"];
const poses = ["idle", "curious", "happy", "deliver"];
assert.deepEqual(data.characters.map(c => c.id).sort(), expectedIds.sort());
assert.equal(data.viewBox, "0 0 180 180");
let count = 0;
for (const c of data.characters) {
  assert.match(c.color, /^#[0-9A-F]{6}$/);
  assert.equal(c.designApproval, "approved");
  assert.ok(["runtime-reference","approved-vector"].includes(c.status));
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

const variants = "master front profile back quarter smile wink surprise joy sleepy curious shy love wave cheer walk deliver hug think".split(" ");
const web = resolve(root, "../../public/images");
const planIds = new Set();
for (const c of data.characters) {
  const folder = resolve(root, c.id);
  c.suggestedModules.forEach(id => { assert(!planIds.has(id)); planIds.add(id); });
  const descriptions = new Set();
  for (const variant of variants) {
    const prompt = readFileSync(resolve(folder,"prompts",variant + ".md"),"utf8");
    assert(prompt.includes(c.name) && prompt.includes(c.color));
    descriptions.add(prompt);
    for (const ext of ["png","webp"]) {
      const path = resolve(folder,ext,variant + "." + ext);
      const file = sharp(path);
      const meta = await file.metadata();
      assert.equal(meta.format,ext,path);
      assert.equal(meta.width,variant === "master" ? 720 : 480,path);
      assert.equal(meta.height,meta.width,path);
      assert(meta.hasAlpha,path);
      const alpha = await file.extractChannel("alpha").raw().toBuffer();
      assert(alpha.includes(0) && alpha.includes(255),path);
    }
  }
  assert.equal(descriptions.size,19);
  for (const [ext,src] of [["webp","webp/master.webp"],["svg","idle.svg"]]) {
    assert(readFileSync(resolve(web,"characters",c.id+"."+ext)).equals(readFileSync(resolve(folder,src))));
  }
}
const scenes = JSON.parse(readFileSync(resolve(root,"../experiences/scenes.json"),"utf8"));
for (let i=1;i<=24;i++) {
  const id="M"+String(i).padStart(2,"0");
  assert(planIds.has(id));
  assert.equal(scenes[i-1].id,id);
  const meta=await sharp(resolve(web,"experiences",id+".webp")).metadata();
  assert.deepEqual([meta.width,meta.height,meta.format],[800,500,"webp"]);
}
console.log("OK · 133 pares transparentes PNG/WebP, 133 prompts, 14 retratos públicos y 24 escenas.");
