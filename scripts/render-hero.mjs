// The hero and social preview use the same approved poses as the collection.
import sharp from "sharp";

const cast = [
  ["nubi", "cheer", 530, 465, 608],
  ["pipo", "wave", 1540, 442, 614],
  ["momo", "deliver", 1030, 840, 468],
];
const layers = await Promise.all(cast.map(async ([id, pose, x, size, y]) => ({
  input: await sharp(`assets/characters/${id}/png/${pose}.png`).resize(size).png().toBuffer(),
  left: x - Math.round(size / 2), top: y - Math.round(size / 2),
})));
const stage = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1752" height="897">
  <defs>
    <radialGradient id="shade"><stop stop-color="#843f21" stop-opacity=".22"/><stop offset="1" stop-color="#843f21" stop-opacity="0"/></radialGradient>
    <path id="star" d="M0-60 Q6-6 47 0 Q6 6 0 60 Q-6 6-47 0 Q-6-6 0-60"/>
  </defs>
  ${cast.map(([, , x,size,y]) => `<ellipse cx="${x}" cy="${y+size*.405}" rx="${size*.41}" ry="${size*.059}" fill="url(#shade)"/>`).join("")}
  <use href="#star" transform="translate(553 284)" fill="#e7a12c"/>
  <use href="#star" transform="translate(449 362) scale(.48)" fill="#db4351"/>
  <use href="#star" transform="translate(1428 242) scale(.82)" fill="#db4351"/>
  <use href="#star" transform="translate(1538 314) scale(.54)" fill="#e7a12c"/>
</svg>`);
await sharp(stage).composite(layers).png({palette:true,quality:98}).toFile("public/images/momentitos-hero.png");
