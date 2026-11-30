import { readdir } from "node:fs/promises";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { loadPack, type PackKind } from "./lib/packs.ts";
import { pathExists, readText } from "./lib/fsutil.ts";
import { asMap, parseToml, tomlValue } from "./lib/toml-text.ts";
import { runSync } from "./lib/sync.ts";

function option(args: string[], name: string): string | undefined {
  const index = args.indexOf(name);
  return index === -1 ? undefined : args[index + 1];
}

const args = process.argv.slice(2);
const repo = resolve(dirname(fileURLToPath(import.meta.url)), "..");

async function validatePack(pack: Awaited<ReturnType<typeof loadPack>>): Promise<string[]> {
  const problems: string[] = [];
  if (pack.description.trim() === "") problems.push(`${pack.id}: empty description`);
  for (const [name, taskRaw] of Object.entries(pack.tasks)) {
    const task = asMap(taskRaw);
    if (typeof task["description"] !== "string" || task["description"].trim() === "") {
      problems.push(`${pack.id}: task "${name}" has no description`);
    }
    if (task["run"] === undefined && task["depends"] === undefined) {
      problems.push(`${pack.id}: task "${name}" has no run or depends`);
    }
  }
  for (const [key, value] of Object.entries(pack.tools)) {
    try {
      tomlValue(value);
    } catch {
      problems.push(`${pack.id}: invalid tool value "${key}"`);
    }
  }
  for (const skill of pack.skills) {
    const text = await readText(join(skill, "SKILL.md"));
    if (text === null) continue;
    if (!/^---\n[\s\S]*?name:\s*\S+[\s\S]*?description:\s*\S+[\s\S]*?\n---/m.test(text)) {
      problems.push(`${skill}: no name and description in frontmatter`);
    }
    const name = /^name:\s*(.+)$/m.exec(text)?.[1]?.trim();
    if (name !== undefined && name !== skill.split("/").at(-1)) {
      problems.push(`${skill}: name "${name}" does not match the directory`);
    }
  }
  if (pack.kind !== "core" && pack.agents.length === 0) {
    problems.push(`${pack.id}: no AGENTS.md`);
  }
  return problems;
}

async function validateAll(): Promise<string[]> {
  const problems: string[] = [];
  const groups: { kind: PackKind; root: string }[] = [
    { kind: "core", root: join(repo, "core") },
    { kind: "language", root: join(repo, "languages") },
    { kind: "direction", root: join(repo, "directions") },
    { kind: "practice", root: join(repo, "practices") },
  ];
  let count = 0;
  for (const group of groups) {
    if (group.kind === "core") {
      const pack = await loadPack(repo, "core", "core");
      problems.push(...(await validatePack(pack)));
      count += 1;
      continue;
    }
    if (!(await pathExists(group.root))) continue;
    for (const entry of await readdir(group.root, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      if (!(await pathExists(join(group.root, entry.name, "pack.toml")))) continue;
      const pack = await loadPack(repo, group.kind, entry.name);
      problems.push(...(await validatePack(pack)));
      count += 1;
    }
  }
  console.log(`harness: packs checked — ${count}`);
  return problems;
}

try {
  if (args.includes("--validate")) {
    const problems = await validateAll();
    for (const problem of problems) console.error(`error: ${problem}`);
    if (problems.length > 0) process.exitCode = 1;
  } else {
    const project = resolve(option(args, "--project") ?? process.cwd());
    const result = await runSync({ repo, project, check: true });
    for (const warning of result.warnings) console.error(`warning: ${warning}`);
    for (const change of result.changes) {
      if (change.status !== "unchanged") console.log(`${change.status}\t${change.path}`);
    }
    if (result.changed) process.exitCode = 1;
  }
} catch (error) {
  console.error(`harness: ${(error as Error).message}`);
  process.exitCode = 1;
}

