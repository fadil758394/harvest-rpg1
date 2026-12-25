import { defineConfig } from "vite";
import fs from "node:fs";
import path from "node:path";

function copyStaticAssetsPlugin() {
  return {
    name: "copy-static-assets",
    closeBundle() {
      const rootDir = process.cwd();
      const distDir = path.resolve(rootDir, "dist");

      // Salin folder assets/ (PNG, items, BGM) ke dist/assets/
      const srcAssets = path.resolve(rootDir, "assets");
      const dstAssets = path.resolve(distDir, "assets");
      if (fs.existsSync(srcAssets)) {
        fs.cpSync(srcAssets, dstAssets, { recursive: true, force: false });
      }

      // Salin juga versi lama (legacy.html + game.js) & file PWA
      for (const file of ["legacy.html", "game.js", "style.css", "manifest.json", "sw.js"]) {
        const src = path.resolve(rootDir, file);
        const dst = path.resolve(distDir, file);
        if (fs.existsSync(src)) {
          fs.copyFileSync(src, dst);
        }
      }

      // Salin dist/index.html ke dist/melon.html agar bookmark lama tetap langsung jalan
      const builtIndex = path.resolve(distDir, "index.html");
      const builtMelon = path.resolve(distDir, "melon.html");
      if (fs.existsSync(builtIndex)) {
        fs.copyFileSync(builtIndex, builtMelon);
      }
    },
  };
}

export default defineConfig({
  base: "./",
  server: {
    port: 5173,
    host: true,
  },
  plugins: [copyStaticAssetsPlugin()],
  build: {
    rollupOptions: {
      input: {
        main: "index.html",
      },
    },
  },
});
