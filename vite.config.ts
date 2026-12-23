import { rm } from "node:fs/promises";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  publicDir: "static",
  plugins: [
    react(),
    {
      // static/__dev holds project notes that must not be served publicly.
      name: "drop-dev-notes",
      apply: "build",
      closeBundle: () => rm("dist/__dev", { recursive: true, force: true }),
    },
  ],
  server: { proxy: { "/_api": "http://localhost:3333" } },
});
