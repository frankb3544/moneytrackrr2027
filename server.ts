import { createServer } from "node:http";
import { readFile, readdir } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
import { Readable } from "node:stream";
import { pathToFileURL } from "node:url";

// An empty secret would let anyone forge a session cookie.
if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not set (see .env.example)");

const root = import.meta.dirname;
const dist = resolve(root, "dist");
const types: Record<string, string> = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css",
  ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg",
  ".svg": "image/svg+xml", ".txt": "text/plain", ".xml": "application/xml",
  ".woff2": "font/woff2",
};

// endpoints/user/budget_GET.ts answers GET /_api/user/budget
const endpoints = new Map<string, string>();
for (const file of await readdir(join(root, "endpoints"), { recursive: true })) {
  const m = file.split(sep).join("/").match(/^(.+)_(GET|POST)\.ts$/);
  if (m) endpoints.set(`${m[2]} /_api/${m[1]}`, join(root, "endpoints", file));
}

createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);
    if (url.pathname.startsWith("/_api/")) {
      const file = endpoints.get(`${req.method} ${url.pathname}`);
      if (!file) {
        res.writeHead(404).end("Not found");
        return;
      }
      const { handle } = await import(pathToFileURL(file).href);
      const headers = new Headers();
      for (const [k, v] of Object.entries(req.headers))
        if (v !== undefined) headers.set(k, Array.isArray(v) ? v.join(", ") : v);
      const response: Response = await handle(
        new Request(url, {
          method: req.method,
          headers,
          ...(req.method === "POST" && { body: Readable.toWeb(req) as any, duplex: "half" }),
        } as RequestInit),
      );
      res.writeHead(response.status, Object.fromEntries(response.headers));
      res.end(Buffer.from(await response.arrayBuffer()));
      return;
    }
    const path = resolve(dist, "." + decodeURIComponent(url.pathname));
    const isAsset = path.startsWith(dist + sep) && extname(path) !== "";
    const file = isAsset ? path : join(dist, "index.html");
    const body = await readFile(file).catch(() => null);
    if (!body) {
      res.writeHead(404).end("Not found");
      return;
    }
    res.writeHead(200, { "Content-Type": types[extname(file)] ?? "application/octet-stream" });
    res.end(body);
  } catch (error) {
    console.error(error);
    if (!res.headersSent) res.writeHead(500);
    res.end("Internal server error");
  }
}).listen(Number(process.env.PORT ?? 3333), () =>
  console.log(`Money Trackrr on http://localhost:${process.env.PORT ?? 3333}`),
);
