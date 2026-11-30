import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { displayPath, runSync } from "./lib/sync.ts";

function option(args: string[], name: string): string | undefined {
  const index = args.indexOf(name);
  return index === -1 ? undefined : args[index + 1];
}

const args = process.argv.slice(2);
const repo = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const project = resolve(option(args, "--project") ?? process.cwd());
const check = args.includes("--check");

try {
  const result = await runSync({ repo, project, check });
  for (const warning of result.warnings) {
    console.error(`warning: ${warning}`);
  }
  for (const change of result.changes) {
    if (change.status === "unchanged" && !check) continue;
    console.log(`${change.status}\t${displayPath(change.path, project)}`);
  }
  if (check && result.changed) {
    console.error("harness: project differs from packs");
    process.exitCode = 1;
  } else if (check) {
    console.log("harness: project matches packs");
  }
} catch (error) {
  console.error(`harness: ${(error as Error).message}`);
  process.exitCode = 1;
}

