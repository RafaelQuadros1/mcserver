// Brings the page up to date with the app: builds its panel from the app's own
// interface, into public/demo, and writes the version and the size of the
// download into src/app.json. The repository of the app is private, so the
// result is committed. Each new version of the app runs this on its own: see
// .github/workflows/release.yml there.
//
//   npm run demo            the last version in the main branch of ../MCSever
//   npm run demo -- v0.4.0  any other branch, tag or commit
//   APP_DIR=…               when the app is in another folder
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { build } from "vite";

const app = resolve(process.env.APP_DIR ?? "../MCSever");
const ref = process.argv[2] ?? "main";
const copy = "node_modules/.app";
/** Commands that only come after something the demo never has: an update, or playit.gg already installed. */
const NEVER_CALLED = ["adopt_agent", "can_update", "install_ready_update", "install_update", "prepare_update"];

rmSync(copy, { recursive: true, force: true });
mkdirSync(copy, { recursive: true });
// From git, and not from the folder, so that unfinished work never goes to the page.
const files = execFileSync("git", ["-C", app, "archive", "--format=tar", ref, "src", "package.json"], { maxBuffer: 64 * 1024 ** 2 });
execFileSync("tar", ["-x", "-f", "-", "-C", copy], { input: files });

// A command without an answer would only fail in front of the visitor.
const api = join(copy, "src/api");
const calls = readdirSync(api).flatMap((file) => [...readFileSync(join(api, file), "utf8").matchAll(/\binvoke(?:<[^(]*>)?\(\s*"(\w+)"/g)].map(([, name]) => name));
const backend = readFileSync("demo/backend.ts", "utf8");
const missing = [...new Set(calls)].filter((name) => !NEVER_CALLED.includes(name) && !new RegExp(`^ {4}(async )?${name}\\b`, "m").test(backend));
if (calls.length === 0) throw Error(`No command found in ${api}. Did the app change how it calls them?`);
if (missing.length > 0) throw Error(`demo/backend.ts has no answer for: ${missing.join(", ")}.`);

execFileSync(process.execPath, ["node_modules/typescript/bin/tsc", "-p", "demo"], { stdio: "inherit" });
await build({ configFile: "demo/vite.config.ts" });

const { version } = JSON.parse(readFileSync(join(copy, "package.json"), "utf8"));
const release = await fetch(`https://api.github.com/repos/RafaelQuadros1/mcserver/releases/tags/v${version}`);
const assets = release.ok ? (await release.json()).assets : [];
/** In MB, with one decimal. */
const sizeOf = (file) => {
  const asset = assets.find(({ name }) => name === file);
  return asset && Math.round((asset.size / 1024 ** 2) * 10) / 10;
};
const sizes = { version, megabytes: sizeOf("MCServer-setup.exe"), friend: { windows: sizeOf("MC-Friend-setup.exe"), linux: sizeOf("MC-Friend.AppImage") } };
if (sizes.megabytes && sizes.friend.windows && sizes.friend.linux) writeFileSync("src/app.json", `${JSON.stringify(sizes, null, 2)}\n`);
else console.warn(`Version ${version} is not published with both apps, so src/app.json stays as it was.`);
