import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { buildPlan } from "./lib/sync.ts";

function option(args: string[], name: string): string | undefined {
  const index = args.indexOf(name);
  return index === -1 ? undefined : args[index + 1];
}

const args = process.argv.slice(2);
const repo = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const project = resolve(option(args, "--project") ?? process.cwd());
const target = option(args, "--target");

const plan = await buildPlan(repo, project);
const file = plan.texts.find((entry) =>
  target === undefined
    ? entry.path === resolve(project, "AGENTS.md")
    : entry.path === resolve(project, target, "AGENTS.md"),
);
if (!file) {
  console.error(`harness: no AGENTS.md for "${target ?? "root"}"`);
  process.exitCode = 1;
} else {
  process.stdout.write(file.content);
}

