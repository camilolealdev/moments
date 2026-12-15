import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL("..", import.meta.url)), "out");
const mime = { ".css": "text/css", ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8" };

const server = createServer(async (request, response) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url ?? "/", "http://localhost").pathname);
  } catch {
    response.writeHead(400).end("Invalid URL");
    return;
  }
  const relativePath = pathname.replace(/^[/\\]+/, "");
  const filePath = relativePath === "" || relativePath.endsWith("/") ? join(relativePath, "index.html") : relativePath;
  const candidate = normalize(join(root, filePath));
  const safe = candidate === root || candidate.startsWith(root + sep);
  try {
    if (!safe) throw new Error("Invalid path");
    const file = candidate;
    const info = await stat(file);
    if (!info.isFile()) throw new Error("Not a file");
    response.writeHead(200, { "Content-Type": mime[extname(file)] ?? "application/octet-stream" });
    createReadStream(file).pipe(response);
  } catch {
    response.writeHead(404, { "Content-Type": mime[".html"] });
    createReadStream(join(root, "404.html")).on("error", () => response.end("Not found")).pipe(response);
  }
});

export function startServer(port) {
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, "127.0.0.1", () => resolve(() => {
      server.close();
      server.closeAllConnections();
    }));
  });
}

if (import.meta.main) {
  startServer(3000).then(() => console.log("Momentitos static server on http://127.0.0.1:3000"));
}
