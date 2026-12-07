// Best Soccer Game — entry server for the make.fun bounty.
// Serves the static game (game/index.html) over HTTP and, when run inside
// the make.fun harness, registers with the environment URL and answers /healthz.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const GAME_FILE = path.join(__dirname, "game", "index.html");
const PORT = Number(process.env.PORT || 0);

const server = http.createServer((req, res) => {
  const url = new URL(req.url || "/", "http://localhost");
  if (url.pathname === "/healthz") {
    res.writeHead(200, { "content-type": "text/plain" });
    res.end("ok");
    return;
  }
  if (url.pathname === "/" || url.pathname === "/index.html") {
    try {
      const html = fs.readFileSync(GAME_FILE);
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      res.end(html);
    } catch {
      res.writeHead(500, { "content-type": "text/plain" });
      res.end("game file missing");
    }
    return;
  }
  res.writeHead(404, { "content-type": "text/plain" });
  res.end("not found");
});

server.listen(PORT, () => {
  const address = server.address();
  const port = typeof address === "object" && address ? address.port : PORT;
  console.log(`Soccer game serving on port ${port}`);
  const envUrl = process.env.MAKEFUN_ENV_URL;
  if (envUrl) {
    fetch(`${envUrl.replace(/\/$/, "")}/register`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ port }),
    })
      .then((r) => console.log(`registered with harness: ${r.status}`))
      .catch((e) => console.error("harness register failed:", e));
  }
});
