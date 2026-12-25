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

      // Salin juga versi lama agar link "↩️ Versi Lama" di melon.html tetap jalan
      for (const file of ["index.html", "game.js", "style.css", "manifest.json", "sw.js"]) {
        const src = path.resolve(rootDir, file);
        const dst = path.resolve(distDir, file);
        if (fs.existsSync(src)) {
          fs.copyFileSync(src, dst);
        }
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
        melon: "melon.html",
      },
    },
  },
});
