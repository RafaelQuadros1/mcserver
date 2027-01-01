// Builds the panel of the page from the app's own interface, into public/demo.
// It needs the repository of the app, which is private, so the result is committed.
//
//   npm run demo            the last version in the main branch of ../MCSever
//   npm run demo -- v0.4.0  any other branch, tag or commit
//   APP_DIR=…               when the app is in another folder
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";
import { build } from "vite";

const app = resolve(process.env.APP_DIR ?? "../MCSever");
const ref = process.argv[2] ?? "main";
const copy = "node_modules/.app";

rmSync(copy, { recursive: true, force: true });
mkdirSync(copy, { recursive: true });
// From git, and not from the folder, so that unfinished work never goes to the page.
const files = execFileSync("git", ["-C", app, "archive", "--format=tar", ref, "src", "package.json"], { maxBuffer: 64 * 1024 ** 2 });
execFileSync("tar", ["-x", "-C", copy], { input: files });

execFileSync(process.execPath, ["node_modules/typescript/bin/tsc", "-p", "demo"], { stdio: "inherit" });
await build({ configFile: "demo/vite.config.ts" });
