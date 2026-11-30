import { readFile } from "node:fs/promises";
import { basename, join, relative } from "node:path";
import { copyDir, dirsEqual, listFiles, pathExists, readText, writeText } from "./fsutil.ts";
import { loadManifest, loadPack, type Pack, type Target } from "./packs.ts";
import {
  asMap,
  ensureNewline,
  insertToolsRegion,
  parseToml,
  replaceHashRegion,
  serializeTasks,
  serializeTools,
  stripHashRegion,
  substituteDir,
  type TomlMap,
} from "./toml-text.ts";

export type TextFile = { path: string; content: string };
export type SkillCopy = { name: string; source: string; destination: string };
export type TreeCopy = { source: string; destination: string };

export type Plan = {
  texts: TextFile[];
  skills: SkillCopy[];
  trees: TreeCopy[];
  warnings: string[];
};

export type ChangeStatus = "created" | "updated" | "unchanged";
export type Change = { path: string; status: ChangeStatus };
export type SyncResult = { changes: Change[]; warnings: string[]; changed: boolean };

type Block = { id: string; body: string };

function renderBlocks(blocks: Block[]): string {
  const parts = blocks.map(
    (block) => `<!-- pack: ${block.id} -->\n${block.body.trim()}\n<!-- /pack: ${block.id} -->`,
  );
  return [
    "<!-- harness:begin blocks -->",
    "",
    parts.join("\n\n"),
    "",
    "<!-- harness:end blocks -->",
  ].join("\n");
}

function composeAgents(existing: string | null, title: string, blocks: Block[]): string {
  const region = renderBlocks(blocks);
  if (existing === null || existing.trim() === "") {
    return `# ${title}\n\n${region}\n`;
  }
  if (existing.includes("<!-- harness:begin blocks -->")) {
    const start = existing.indexOf("<!-- harness:begin blocks -->");
    const end = existing.indexOf("<!-- harness:end blocks -->");
    if (end === -1) throw new Error("AGENTS.md has no closing blocks marker");
    return existing.slice(0, start) + region + existing.slice(end + "<!-- harness:end blocks -->".length);
  }
  const heading = /^# .+$/m.exec(existing);
  if (heading) {
    const index = heading.index + heading[0].length;
    return `${existing.slice(0, index)}\n\n${region}\n${existing.slice(index).replace(/^\n+/, "")}`;
  }
  return `${region}\n\n${existing}`;
}

function packBlocks(packs: Pack[]): Block[] {
  return packs
    .filter((pack) => pack.agents.length > 0)
    .map((pack) => ({ id: pack.id, body: pack.agents.join("\n\n") }));
}

function mergeTools(packs: Pack[], warnings: string[]): TomlMap {
  const tools: TomlMap = {};
  for (const pack of packs) {
    for (const [key, value] of Object.entries(pack.tools)) {
      if (key in tools && JSON.stringify(tools[key]) !== JSON.stringify(value)) {
        warnings.push(`Tool "${key}" is set in several packs; "${pack.id}" wins`);
      }
      tools[key] = value;
    }
  }
  return tools;
}

function mergeTargetTasks(
  packs: Pack[],
  target: Target,
  tasks: TomlMap,
  owners: Map<string, string>,
): void {
  for (const pack of packs) {
    for (const [name, value] of Object.entries(pack.tasks)) {
      const task = asMap(substituteDir(value, target.dir));
      const previous = owners.get(name);
      if (previous !== undefined) {
        throw new Error(`Task "${name}" is declared in packs "${previous}" and "${pack.id}"`);
      }
      owners.set(name, pack.id);
      tasks[name] = task;
    }
  }
}

function mergePracticeTasks(packs: Pack[], tasks: TomlMap, owners: Map<string, string>): void {
  for (const pack of packs) {
    for (const [name, value] of Object.entries(pack.tasks)) {
      const previous = owners.get(name);
      if (previous !== undefined) {
        throw new Error(`Task "${name}" is declared in packs "${previous}" and "${pack.id}"`);
      }
      owners.set(name, pack.id);
      tasks[name] = value;
    }
  }
}

function baseMise(text: string, label: string): TomlMap {
  const stripped = stripHashRegion(stripHashRegion(text, "tools"), "tasks");
  return parseToml(stripped, label);
}

function buildMise(
  existing: string,
  packs: Pack[],
  manifestPacks: Pack[],
  targets: { target: Target; packs: Pack[] }[],
  warnings: string[],
): string {
  const desiredTools = mergeTools(packs, warnings);
  const base = baseMise(existing, "mise.toml");
  const projectTools = asMap(base["tools"]);
  const projectTasks = asMap(base["tasks"]);

  const tools: TomlMap = {};
  for (const [key, value] of Object.entries(desiredTools)) {
    if (key in projectTools) {
      warnings.push(`Tool "${key}" is already set in the project; keeping the project version`);
      continue;
    }
    tools[key] = value;
  }

  const tasks: TomlMap = {};
  const owners = new Map<string, string>();
  mergePracticeTasks(manifestPacks, tasks, owners);
  for (const { target, packs: targetPacks } of targets) {
    mergeTargetTasks(targetPacks, target, tasks, owners);
  }

  const checks: string[] = [];
  for (const pack of packs) {
    for (const check of pack.checks) {
      if (!checks.includes(check)) checks.push(check);
    }
  }
  for (const check of checks) {
    if (!(check in tasks)) {
      throw new Error(`A pack declares check "${check}" but no such task exists`);
    }
  }
  if (checks.length > 0) {
    tasks["harness:check"] = { description: "Check the project", depends: checks };
  }

  for (const name of Object.keys(tasks)) {
    if (name in projectTasks) {
      throw new Error(`Task "${name}" is already declared in the project mise.toml`);
    }
  }

  let text = existing;
  if (Object.keys(tools).length > 0) {
    text = insertToolsRegion(text, serializeTools(tools));
  }
  const taskRegion = serializeTasks(tasks);
  if (taskRegion !== "") {
    text = replaceHashRegion(text, "tasks", taskRegion);
  }
  text = ensureNewline(text);

  parseToml(text, "mise.toml (sync result)");
  return text;
}

async function collectSkills(packs: Pack[]): Promise<SkillCopy[]> {
  const byName = new Map<string, string>();
  for (const pack of packs) {
    for (const source of pack.skills) {
      const name = basename(source);
      const previous = byName.get(name);
      if (previous !== undefined) {
        throw new Error(`Skill "${name}" is in two packs: ${previous} and ${source}`);
      }
      byName.set(name, source);
    }
  }
  return [...byName.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([name, source]) => ({ name, source, destination: "" }));
}

export async function buildPlan(repo: string, project: string): Promise<Plan> {
  const manifest = await loadManifest(project);
  const core = await loadPack(repo, "core", "core");
  const practices: Pack[] = [];
  for (const id of manifest.packs) {
    practices.push(await loadPack(repo, "practice", id));
  }
  const targets: { target: Target; packs: Pack[] }[] = [];
  for (const target of manifest.targets) {
    targets.push({
      target,
      packs: [
        await loadPack(repo, "direction", target.direction),
        await loadPack(repo, "language", target.language),
      ],
    });
  }
  const allPacks = [core, ...practices, ...targets.flatMap((entry) => entry.packs)];
  const warnings: string[] = [];
  const texts: TextFile[] = [];

  const rootTargets = targets.filter((entry) => entry.target.dir === ".");
  const nestedTargets = targets.filter((entry) => entry.target.dir !== ".");

  const rootPath = join(project, "AGENTS.md");
  const rootExisting = await readText(rootPath);
  const rootBlocks = packBlocks([
    core,
    ...practices,
    ...rootTargets.flatMap((entry) => entry.packs),
  ]);
  texts.push({
    path: rootPath,
    content: composeAgents(rootExisting, "Project rules", rootBlocks),
  });

  for (const { target, packs } of nestedTargets) {
    const path = join(project, target.dir, "AGENTS.md");
    const existing = await readText(path);
    texts.push({
      path,
      content: composeAgents(existing, `Rules for ${target.dir}`, packBlocks(packs)),
    });
  }

  const misePath = join(project, "mise.toml");
  const miseExisting = (await readText(misePath)) ?? "";
  texts.push({
    path: misePath,
    content: buildMise(miseExisting, allPacks, practices, targets, warnings),
  });

  const skills = await collectSkills(allPacks);
  for (const skill of skills) {
    skill.destination = join(project, ".agents", "skills", skill.name);
  }

  const trees: TreeCopy[] = [];
  for (const pack of allPacks) {
    for (const source of pack.files) {
      trees.push({ source, destination: project });
    }
  }

  return { texts, skills, trees, warnings };
}

async function applyTexts(plan: Plan, check: boolean): Promise<Change[]> {
  const changes: Change[] = [];
  for (const file of plan.texts) {
    const existing = await readText(file.path);
    if (existing === file.content) {
      changes.push({ path: file.path, status: "unchanged" });
      continue;
    }
    changes.push({ path: file.path, status: existing === null ? "created" : "updated" });
    if (!check) await writeText(file.path, file.content);
  }
  return changes;
}

async function applySkills(plan: Plan, check: boolean): Promise<Change[]> {
  const changes: Change[] = [];
  for (const skill of plan.skills) {
    if (await dirsEqual(skill.source, skill.destination)) {
      changes.push({ path: skill.destination, status: "unchanged" });
      continue;
    }
    changes.push({
      path: skill.destination,
      status: (await pathExists(skill.destination)) ? "updated" : "created",
    });
    if (!check) await copyDir(skill.source, skill.destination);
  }
  return changes;
}

async function applyTrees(plan: Plan, check: boolean): Promise<Change[]> {
  const changes: Change[] = [];
  for (const tree of plan.trees) {
    for (const relativePath of await listFiles(tree.source)) {
      const source = join(tree.source, relativePath);
      const destination = join(tree.destination, relativePath);
      const [left, right] = await Promise.all([
        readFile(source),
        readFile(destination).catch(() => null),
      ]);
      if (right !== null && left.equals(right)) {
        changes.push({ path: destination, status: "unchanged" });
        continue;
      }
      changes.push({ path: destination, status: right === null ? "created" : "updated" });
      if (!check) {
        await writeText(destination, left.toString("utf8"));
      }
    }
  }
  return changes;
}

export async function runSync(options: {
  repo: string;
  project: string;
  check: boolean;
}): Promise<SyncResult> {
  const plan = await buildPlan(options.repo, options.project);
  const changes = [
    ...(await applyTexts(plan, options.check)),
    ...(await applySkills(plan, options.check)),
    ...(await applyTrees(plan, options.check)),
  ];
  const changed = changes.some((change) => change.status !== "unchanged");
  return { changes, warnings: plan.warnings, changed };
}

export function displayPath(path: string, project: string): string {
  const rel = relative(project, path);
  return rel === "" ? "." : rel;
}

