// Bundles the page and copies the firmware next to it.
//   node build.mjs [idf.py build directory]
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { build } from "esbuild";

const root = resolve(import.meta.dirname, "..");
const firmware = resolve(process.argv[2] ?? join(root, "build-web"));
const out = join(root, "dist/web");

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, "firmware"), { recursive: true });
await build({
  entryPoints: [join(import.meta.dirname, "app.js")],
  bundle: true,
  minify: true,
  format: "esm",
  target: "es2022",
  outdir: out,
  loader: { ".woff": "empty", ".woff2": "file" },
  assetNames: "fonts/[name]-[hash]",
  legalComments: "linked",
});
cpSync(join(import.meta.dirname, "index.html"), join(out, "index.html"));

// OTA layout (from build/flash_args): app lives in ota_0 at 0x20000.
const parts = [
  ["bootloader/bootloader.bin", 0x0, "bootloader.bin"],
  ["partition_table/partition-table.bin", 0x8000, "partition-table.bin"],
  ["ota_data_initial.bin", 0xf000, "ota_data_initial.bin"],
  ["ukraine_alerts.bin", 0x20000, "ukraine_alerts.bin"],
].map(([src, address, name]) => {
  const data = readFileSync(join(firmware, src));
  writeFileSync(join(out, "firmware", name), data);
  return {
    path: `firmware/${name}`,
    address,
    size: data.length,
    sha256: createHash("sha256").update(data).digest("hex"),
  };
});
const version = execFileSync("git", ["rev-parse", "--short", "HEAD"], { cwd: root }).toString().trim();
const date = new Date().toISOString().slice(0, 10);
writeFileSync(join(out, "firmware.json"), `${JSON.stringify({ version, date, parts }, null, 2)}\n`);
console.log(`Site ready: ${out}, build ${version}`);
