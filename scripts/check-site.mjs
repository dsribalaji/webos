// Guards the deploy: every local asset index.html points at must exist, and
// every local script must parse. A missing file here is a blank page live.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const html = readFileSync(join(root, "index.html"), "utf8");
const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)]
  .map((m) => m[1])
  .filter((ref) => !/^(?:[a-z]+:|\/\/|#)/i.test(ref));

const missing = refs.filter((ref) => !existsSync(join(root, ref.split(/[?#]/)[0])));
if (missing.length > 0) {
  console.error(`index.html points at files that do not exist: ${missing.join(", ")}`);
  process.exit(1);
}

const scripts = readdirSync(root).filter((name) => name.endsWith(".js"));
for (const script of scripts) {
  execFileSync(process.execPath, ["--check", join(root, script)], { stdio: "inherit" });
}

console.log(`ok: ${refs.length} local reference(s) resolve, ${scripts.length} script(s) parse`);
