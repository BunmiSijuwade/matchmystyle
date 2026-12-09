import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { mcpPlugin } from "@lovable.dev/mcp-js/stacks/supabase/vite";
import fs from "fs";
import type { Plugin } from "vite";
import { journalPages } from "./src/content/journal/staticHtml";
import { looksPages } from "./src/content/looks/staticHtml";
import { giftsPages } from "./src/content/gifts/staticHtml";

/** After a build, write static HTML for Journal and Looks pages so crawlers that don't run JavaScript can read them. */
function journalStaticPages(): Plugin {
  let outDir = "dist";
  return {
    name: "mms-journal-static",
    apply: "build",
    configResolved(c) { outDir = path.resolve(c.root, c.build.outDir); },
    closeBundle() {
      const indexFile = path.join(outDir, "index.html");
      if (!fs.existsSync(indexFile)) return;
      const template = fs.readFileSync(indexFile, "utf8");
      for (const page of [...journalPages(template), ...looksPages(template), ...giftsPages(template)]) {
        const file = path.join(outDir, page.file);
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, page.html);
      }
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [react(), mcpPlugin(), journalStaticPages(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
