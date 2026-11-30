import { readdir } from "node:fs/promises";
import { join } from "node:path";
import { asMap, parseToml, type TomlMap } from "./toml-text.ts";
import { pathExists, readText } from "./fsutil.ts";

export type PackKind = "core" | "language" | "direction" | "practice";

export type Pack = {
  id: string;
  kind: PackKind;
  description: string;
  root: string;
  agents: string[];
  tools: TomlMap;
  tasks: TomlMap;
  checks: string[];
  skills: string[];
  files: string[];
};

export type Target = { dir: string; direction: string; language: string };

export type Manifest = { packs: string[]; targets: Target[] };

const PACK_DIR: Record<Exclude<PackKind, "core">, string> = {
  language: "languages",
  direction: "directions",
  practice: "practices",
};

export async function loadManifest(project: string): Promise<Manifest> {
  const path = join(project, "harness.toml");
  const text = await readText(path);
  if (text === null) {
    throw new Error(`No ${path}. Create harness.toml or take a profile from profiles/.`);
  }
  const data = parseToml(text, path);
  const packs = Array.isArray(data["packs"])
    ? data["packs"].filter((item): item is string => typeof item === "string")
    : [];
  const rawTargets = Array.isArray(data["targets"]) ? data["targets"] : [];
  const targets = rawTargets.map((raw, index) => {
    const target = asMap(raw);
    const dir = target["dir"];
    const direction = target["direction"];
    const language = target["language"];
    if (typeof dir !== "string" || typeof direction !== "string" || typeof language !== "string") {
      throw new Error(`targets[${index}] in ${path}: dir, direction, and language are required`);
    }
    if (dir.trim() === "") {
      throw new Error(`targets[${index}] in ${path}: dir cannot be empty`);
    }
    return { dir, direction, language };
  });
  if (targets.length === 0) {
    throw new Error(`${path}: at least one [[targets]] is required`);
  }
  const dirs = new Set<string>();
  for (const target of targets) {
    if (dirs.has(target.dir)) {
      throw new Error(`${path}: directory "${target.dir}" is listed twice`);
    }
    dirs.add(target.dir);
  }
  return { packs, targets };
}

export async function loadPack(repo: string, kind: PackKind, id: string): Promise<Pack> {
  const root = kind === "core" ? join(repo, "core") : join(repo, PACK_DIR[kind], id);
  const manifestPath = join(root, "pack.toml");
  const manifestText = await readText(manifestPath);
  if (manifestText === null) {
    throw new Error(`No ${manifestPath}`);
  }
  const manifest = parseToml(manifestText, manifestPath);
  const meta = asMap(manifest["pack"]);
  if (meta["id"] !== id) {
    throw new Error(`${manifestPath}: id "${String(meta["id"])}" does not match "${id}"`);
  }
  if (meta["kind"] !== kind) {
    throw new Error(`${manifestPath}: kind "${String(meta["kind"])}" does not match "${kind}"`);
  }

  const agents: string[] = [];
  const agentsText = await readText(join(root, "AGENTS.md"));
  if (agentsText !== null) agents.push(agentsText.trim());
  const rulesDir = join(root, "rules");
  if (await pathExists(rulesDir)) {
    for (const name of (await readdir(rulesDir)).sort()) {
      if (!name.endsWith(".md")) continue;
      const text = await readText(join(rulesDir, name));
      if (text !== null) agents.push(text.trim());
    }
  }

  const toolsText = await readText(join(root, "mise.fragment.toml"));
  const tools = toolsText === null ? {} : asMap(parseToml(toolsText, join(root, "mise.fragment.toml"))["tools"]);
  const tasksText = await readText(join(root, "tasks.fragment.toml"));
  const tasks = tasksText === null ? {} : asMap(parseToml(tasksText, join(root, "tasks.fragment.toml"))["tasks"]);

  const checksRaw = asMap(manifest["checks"])["tasks"];
  const checks = Array.isArray(checksRaw)
    ? checksRaw.filter((item): item is string => typeof item === "string")
    : [];

  const skillsDir = join(root, "skills");
  const skills: string[] = [];
  if (await pathExists(skillsDir)) {
    for (const entry of await readdir(skillsDir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      if (await pathExists(join(skillsDir, entry.name, "SKILL.md"))) {
        skills.push(join(skillsDir, entry.name));
      }
    }
  }

  const filesRaw = asMap(manifest["install"])["files"];
  const files = Array.isArray(filesRaw)
    ? filesRaw.filter((item): item is string => typeof item === "string").map((item) => join(root, item))
    : [];

  return {
    id,
    kind,
    description: String(meta["description"] ?? ""),
    root,
    agents,
    tools,
    tasks,
    checks,
    skills,
    files,
  };
}

export async function resolvePacks(repo: string, manifest: Manifest): Promise<Pack[]> {
  const packs: Pack[] = [await loadPack(repo, "core", "core")];
  for (const id of manifest.packs) {
    packs.push(await loadPack(repo, "practice", id));
  }
  for (const target of manifest.targets) {
    packs.push(await loadPack(repo, "direction", target.direction));
    packs.push(await loadPack(repo, "language", target.language));
  }
  return packs;
}

