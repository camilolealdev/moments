import { createServer } from "node:http";
import { once } from "node:events";
import next from "next";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

export default async function setup() {
  const dir = await mkdtemp(join(tmpdir(), "momentitos-"));
  process.env.MOMENTITOS_TEST_DB = join(dir, "cards.sqlite");
  const app = next({ dev: false, hostname: "127.0.0.1", port: 4173 });
  await app.prepare();
  const server = createServer(app.getRequestHandler());
  server.listen(4173, "127.0.0.1");
  await once(server, "listening");
  return async () => {
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
    await app.close();
    await rm(dir, { recursive: true, force: true });
  };
}
