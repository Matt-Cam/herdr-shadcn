import { build } from "esbuild";
import { execSync } from "node:child_process";
import fs from "node:fs";

const external = ["herdr", "gpui", "gpui-kit", "gpui-base", "gpui-shell", "gpui-fps", "gpui-component"];

const result = await build({
  entryPoints: ["src/index.ts"],
  bundle: true,
  format: "esm",
  outfile: "dist/herdr-shadcn.js",
  external,
  target: "es2022",
  minify: false,
  logLevel: "info",
});

// the demo mod must be self-contained: mods cannot import outside their folder
fs.copyFileSync("dist/herdr-shadcn.js", "mods/herdr-shadcn-demo/herdr-shadcn.js");

if (process.argv.includes("--check")) {
  // a second, type-only pass keeps the shipped types honest
  execSync("npx tsc --noEmit", { stdio: "inherit" });
}

console.log("dist/herdr-shadcn.js", result.outputFiles?.[0]?.text.length ?? fs.statSync("dist/herdr-shadcn.js").size, "bytes");
