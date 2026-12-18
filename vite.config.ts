import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { nitro } from "nitro/vite";

export default defineConfig(({ command, isPreview }) => ({
  server: {
    host: "0.0.0.0",
    port: 8080,
    strictPort: true,
  },
  preview: {
    host: "127.0.0.1",
    port: 8081,
    strictPort: true,
  },
  resolve: { tsconfigPaths: true },
  plugins: [
    tailwindcss(),
    tanstackStart(),
    ...(command === "build" || isPreview
      ? [
          nitro({
            preset: "vercel",
            vercel: {functions: {maxDuration: 60}},
            serverDir: "./api-server",
            routeRules: {
              "/__grok/manifest.webmanifest": {
                headers: {
                  "content-type": "application/manifest+json; charset=utf-8",
                },
              },
            },
            // Keep PDFKit inside its package scope so its Node package-import
            // aliases (for built-in fonts such as Helvetica) resolve at runtime.
            // unicode-properties reads data.trie relative to its module at runtime.
            // PGLite also opens packaged .data/.wasm resources when using the local database.
            traceDeps: ["pdfkit*", "unicode-properties*", "@electric-sql/pglite*"],
          }),
        ]
      : []),
    viteReact(),
  ],
}));
