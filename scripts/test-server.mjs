import { access } from "node:fs/promises";
import { startServer } from "./serve-out.mjs";

export default async function setup() {
  await access("out/modulos/index.html");
  return startServer(4173);
}
