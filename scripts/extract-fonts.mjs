// The PDF export reads Roboto from fonts/. pdfmake ships those fonts as base64.
import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
const mod = createRequire(import.meta.url)("pdfmake/build/vfs_fonts.js");
const vfs = mod.pdfMake?.vfs ?? mod.vfs ?? mod;
await mkdir("fonts", { recursive: true });
for (const n of ["Regular", "Medium", "Italic", "MediumItalic"])
  await writeFile(`fonts/Roboto-${n}.ttf`, Buffer.from(vfs[`Roboto-${n}.ttf`], "base64"));
