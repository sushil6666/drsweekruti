// Locks the built pages with a throwaway test code, then serves them the way Cloudflare does
import { execFileSync } from "node:child_process";
import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
const lock = (page, out) => execFileSync(process.execPath, ["../make-private-demo.mjs", page, out, "test-code-only"]);
lock("../index.html", "site"); lock("../clinic.html", "site/clinic");
createServer((q, r) => {
  let p = "site" + new URL(q.url, "http://x").pathname; if (p.endsWith("/")) p += "index.html";
  if (p.includes("..") || !existsSync(p)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "content-type": "text/html; charset=utf-8", "referrer-policy": "no-referrer" }); r.end(readFileSync(p));
}).listen(8155);
