// Packages the app for Vercel (Build Output API, https://vercel.com/docs/build-output-api):
// dist/ is served as static files and every endpoint is bundled into one function.
// Run after `npm run build`. server.ts is not used on Vercel.
import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { basename, dirname, relative, sep } from "node:path";
import { build } from "esbuild";

const out = ".vercel/output";
const func = `${out}/functions/api.func`;
await rm(out, { recursive: true, force: true });
await mkdir(func, { recursive: true });
await cp("dist", `${out}/static`, { recursive: true });
await cp("fonts", `${func}/fonts`, { recursive: true }); // read by the PDF export

// endpoints/user/budget_GET.ts answers GET /_api/user/budget
const endpoints = [];
for (const file of await readdir("endpoints", { recursive: true })) {
  const path = file.split(sep).join("/");
  const m = path.match(/^(.+)_(GET|POST)\.ts$/);
  if (m) endpoints.push(`"${m[2]} /_api/${m[1]}": () => import("./endpoints/${path}"),`);
}

const entry = `
import { Readable } from "node:stream";
const endpoints = {
${endpoints.join("\n")}
};
export default async function handler(req, res) {
  try {
    // An empty secret would let anyone forge a session cookie.
    if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not set");
    const url = new URL(req.url ?? "/", "https://" + (req.headers.host ?? "localhost"));
    const key = req.method + " " + url.pathname;
    if (!Object.hasOwn(endpoints, key)) {
      res.writeHead(404).end("Not found");
      return;
    }
    const { handle } = await endpoints[key]();
    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers))
      if (v !== undefined) headers.set(k, Array.isArray(v) ? v.join(", ") : v);
    const response = await handle(
      new Request(url, {
        method: req.method,
        headers,
        ...(req.method === "POST" && { body: Readable.toWeb(req), duplex: "half" }),
      }),
    );
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch (error) {
    console.error(error);
    if (!res.headersSent) res.writeHead(500);
    res.end("Internal server error");
  }
}
`;

// The PDF libraries read data files next to their own source, a path that bundling
// loses. Ship those files in vendor/ and point each library's __dirname there.
const vendorData = {
  name: "vendor-data",
  setup(b) {
    b.onLoad({ filter: /node_modules[\\/]@foliojs-fork[\\/].*\.js$/ }, async ({ path }) => {
      const source = await readFile(path, "utf8");
      if (!source.includes("__dirname")) return;
      const dir = dirname(path);
      const vendor = `vendor/${relative("node_modules", dir).split(sep).join("/")}`;
      await cp(dir, `${func}/${vendor}`, {
        recursive: true,
        filter: (f) => basename(f) !== "node_modules" && !/\.(js|mjs|map|ts|md)$/.test(f),
      });
      return { contents: source.replaceAll("__dirname", `(__dirname + "${vendor}")`), loader: "js" };
    });
  },
};

await build({
  plugins: [vendorData],
  stdin: { contents: entry, resolveDir: process.cwd(), sourcefile: "vercel-entry.js" },
  outfile: `${func}/index.mjs`,
  bundle: true,
  platform: "node",
  target: "node22",
  format: "esm",
  jsx: "automatic",
  // Bundled CommonJS packages still expect these.
  banner: {
    js: [
      'import { createRequire as __cr } from "node:module";',
      'import { fileURLToPath as __fu } from "node:url";',
      "const require = __cr(import.meta.url);",
      "const __filename = __fu(import.meta.url);",
      'const __dirname = __fu(new URL(".", import.meta.url));',
    ].join("\n"),
  },
});

await writeFile(
  `${func}/.vc-config.json`,
  JSON.stringify({
    runtime: "nodejs22.x",
    handler: "index.mjs",
    launcherType: "Nodejs",
    shouldAddHelpers: false,
    maxDuration: 60,
  }),
);
await writeFile(
  `${out}/config.json`,
  JSON.stringify({
    version: 3,
    routes: [
      { src: "^/_api/.*$", dest: "/api" },
      { src: "^/assets/.*$", headers: { "cache-control": "public, max-age=31536000, immutable" }, continue: true },
      { handle: "filesystem" },
      // The images are still in Floot's storage. Files put in static/_cdn/static/ win over this.
      { src: "^/_cdn/static/(.*)$", dest: "https://moneytrackrr.floot.app/_cdn/static/$1" },
      // Page URLs have no file extension. Everything else that is missing is a 404.
      { src: "^/[^.]*$", dest: "/index.html" },
    ],
  }),
);
