import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { parse } from "smol-toml";
import { pathExists } from "../scripts/lib/fsutil.ts";
import { runSync } from "../scripts/lib/sync.ts";

const repo = resolve(dirname(fileURLToPath(import.meta.url)), "..");

async function project(files: Record<string, string> = {}): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), "harness-test-"));
  const manifest = `
packs = ["spec-driven", "contract-first", "docs-quality"]

[[targets]]
dir = "backend"
direction = "backend"
language = "rust"

[[targets]]
dir = "frontend"
direction = "frontend"
language = "typescript"
`;
  await writeFile(join(root, "harness.toml"), manifest.trimStart());
  for (const [path, content] of Object.entries(files)) {
    await writeFile(join(root, path), content);
  }
  return root;
}

test("sync composes AGENTS.md, mise.toml, and skills", async () => {
  const root = await project();
  try {
    const result = await runSync({ repo, project: root, check: false });
    assert.equal(result.changed, true);

    const rootAgents = await readFile(join(root, "AGENTS.md"), "utf8");
    assert.match(rootAgents, /## Change order/);
    assert.match(rootAgents, /## Specs/);
    assert.match(rootAgents, /## Contracts/);

    const backendAgents = await readFile(join(root, "backend", "AGENTS.md"), "utf8");
    assert.match(backendAgents, /## Backend/);
    assert.match(backendAgents, /## Rust/);

    const frontendAgents = await readFile(join(root, "frontend", "AGENTS.md"), "utf8");
    assert.match(frontendAgents, /## Frontend/);
    assert.match(frontendAgents, /## TypeScript/);

    const mise = parse(await readFile(join(root, "mise.toml"), "utf8")) as Record<string, any>;
    assert.equal(mise["tools"]["node"], "24.22.3");
    assert.equal(mise["tools"]["rust"].version, "1.100.0");
    assert.equal(mise["tasks"]["ts:check"].run, "pnpm --dir frontend run check");
    assert.deepEqual(mise["tasks"]["harness:check"].depends, [
      "contract:check",
      "docs:check",
      "rust:check",
      "ts:check",
    ]);

    const skill = await readFile(
      join(root, ".agents", "skills", "contract-change", "SKILL.md"),
      "utf8",
    );
    assert.match(skill, /name: contract-change/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("sync is idempotent and keeps project text", async () => {
  const root = await project({ "AGENTS.md": "# Project\n\nOwn rules.\n" });
  try {
    await runSync({ repo, project: root, check: false });
    const first = await readFile(join(root, "AGENTS.md"), "utf8");
    assert.match(first, /Own rules\./);
    assert.ok(first.indexOf("<!-- harness:begin blocks -->") > first.indexOf("# Project"));

    const second = await runSync({ repo, project: root, check: false });
    assert.equal(second.changed, false);
    assert.equal(await readFile(join(root, "AGENTS.md"), "utf8"), first);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("sync keeps the project tool version and warns", async () => {
  const root = await project({ "mise.toml": "[tools]\nrust = \"1.99.0\"\n" });
  try {
    const result = await runSync({ repo, project: root, check: false });
    assert.ok(result.warnings.some((warning) => warning.includes("rust")));
    const mise = parse(await readFile(join(root, "mise.toml"), "utf8")) as Record<string, any>;
    assert.equal(mise["tools"]["rust"], "1.99.0");
    assert.equal(mise["tools"]["node"], "24.22.3");
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("check reports drift without writing", async () => {
  const root = await project();
  try {
    await runSync({ repo, project: root, check: false });
    const agents = join(root, "AGENTS.md");
    const before = await readFile(agents, "utf8");
    await writeFile(agents, before.replace("## Change order", "## Manual edit"));
    const result = await runSync({ repo, project: root, check: true });
    assert.equal(result.changed, true);
    assert.match(await readFile(agents, "utf8"), /## Manual edit/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("sync composes a Python project at the root and copies checks", async () => {
  const root = await mkdtemp(join(tmpdir(), "harness-python-"));
  try {
    await writeFile(
      join(root, "harness.toml"),
      `packs = ["spec-driven", "docs-quality", "testing"]

[[targets]]
dir = "."
direction = "cli"
language = "python"
`,
    );
    await runSync({ repo, project: root, check: false });

    const agents = await readFile(join(root, "AGENTS.md"), "utf8");
    assert.match(agents, /## CLI/);
    assert.match(agents, /## Python/);
    assert.match(agents, /## Testing/);

    const mise = parse(await readFile(join(root, "mise.toml"), "utf8")) as Record<string, any>;
    assert.deepEqual(mise["tasks"]["python:check"].depends, ["python:coverage"]);
    assert.match(mise["tasks"]["python:coverage"].run, /--cov-fail-under=90/);
    assert.match(mise["tasks"]["python:typecheck"].run, /ty check/);
    assert.match(mise["tasks"]["python:check:boundaries"].run, /ast-grep scan/);
    assert.match(mise["tasks"]["python:check:tests"].run, /ast-grep scan .* tests/);
    assert.match(mise["tasks"]["python:complexity"].run, /xenon/);
    assert.match(mise["tasks"]["python:check"].run.join(" "), /ast-grep scan .* tests/);
    assert.match(mise["tasks"]["python:check"].run.join(" "), /xenon/);
    assert.match(mise["tasks"]["python:mutation"].run[1], /check_mutation_score/);
    assert.equal(mise["tools"]["uv"], "0.11.21");
    assert.equal(mise["tools"]["ast-grep"], "0.51.2");

    assert.match(
      await readFile(join(root, "sgconfig.yml"), "utf8"),
      /ruleDirs/,
    );
    assert.match(
      await readFile(join(root, "rules", "no-raise-outside-boundary.yml"), "utf8"),
      /raise_statement/,
    );
    assert.match(
      await readFile(join(root, "rules", "test-case-docstring-fields.yml"), "utf8"),
      /Side effects/,
    );
    assert.match(await readFile(join(root, "utils", "test-case.yml"), "utf8"), /python-test-case/);
    assert.match(
      await readFile(join(root, "scripts", "check_mutation_score.py"), "utf8"),
      /THRESHOLD/,
    );
    assert.match(
      await readFile(join(root, ".agents", "skills", "python-result", "SKILL.md"), "utf8"),
      /name: python-result/,
    );
    assert.match(
      await readFile(join(root, ".agents", "skills", "test-design", "SKILL.md"), "utf8"),
      /name: test-design/,
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("ast-grep bans raise in the domain and allows try in an adapter", async () => {
  const root = await mkdtemp(join(tmpdir(), "harness-boundary-"));
  try {
    await writeFile(
      join(root, "harness.toml"),
      `packs = ["testing"]

[[targets]]
dir = "."
direction = "cli"
language = "python"
`,
    );
    await runSync({ repo, project: root, check: false });
    await mkdir(join(root, "src", "app", "domain"), { recursive: true });
    await mkdir(join(root, "src", "app", "adapters"), { recursive: true });
    await writeFile(
      join(root, "src", "app", "domain", "bad.py"),
      "def fail() -> None:\n    raise ValueError('bad')\n",
    );

    const scan = () =>
      spawnSync("ast-grep", ["scan", "--config", "sgconfig.yml", "src"], {
        cwd: root,
        encoding: "utf8",
      });

    const failed = scan();
    assert.equal(failed.status, 1);
    assert.match(failed.stdout + failed.stderr, /raise/);

    await rm(join(root, "src", "app", "domain", "bad.py"));
    await writeFile(
      join(root, "src", "app", "adapters", "good.py"),
      "def read() -> None:\n    try:\n        pass\n    except ValueError:\n        pass\n",
    );
    const passed = scan();
    assert.equal(passed.status, 0, passed.stdout + passed.stderr);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("test case check requires six description fields", async () => {
  const root = await mkdtemp(join(tmpdir(), "harness-test-case-"));
  try {
    await writeFile(
      join(root, "harness.toml"),
      `packs = ["testing"]

[[targets]]
dir = "."
direction = "cli"
language = "python"
`,
    );
    await runSync({ repo, project: root, check: false });
    await mkdir(join(root, "tests"), { recursive: true });
    const testPath = join(root, "tests", "test_sample.py");
    await writeFile(
      testPath,
      'def test_sample() -> None:\n    """Check one."""\n    assert 1 == 1\n',
    );

    const check = () =>
      spawnSync("ast-grep", ["scan", "--config", "sgconfig.yml", "tests"], {
        cwd: root,
        encoding: "utf8",
      });

    const failed = check();
    assert.equal(failed.status, 1);
    assert.match(failed.stdout + failed.stderr, /Side effects/);

    await writeFile(
      testPath,
      `def test_sample() -> None:
    """Return one.

    Entity: sample
    Given: no preparation
    Input: none
    Then: 1
    Side effects: none
    """
    assert 1 == 1
`,
    );
    const passed = check();
    assert.equal(passed.status, 0, passed.stdout + passed.stderr);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("observability blocks compose in any combination", async () => {
  const blocks = [
    { pack: "observability-logs", heading: "## Logs", skill: "log-event" },
    { pack: "observability-metrics", heading: "## Metrics", skill: "metric-design" },
    { pack: "observability-traces", heading: "## Traces", skill: "span-instrumentation" },
  ];
  for (let mask = 0; mask < 1 << blocks.length; mask += 1) {
    const enabled = blocks.filter((_, index) => (mask & (1 << index)) !== 0);
    const combo = enabled.map((block) => block.pack).join("+") || "none";
    const manifest = `packs = [${enabled.map((block) => `"${block.pack}"`).join(", ")}]

[[targets]]
dir = "."
direction = "cli"
language = "python"
`;
    const root = await project({ "harness.toml": manifest });
    try {
      await runSync({ repo, project: root, check: false });
      const lines = (await readFile(join(root, "AGENTS.md"), "utf8")).split("\n");
      for (const block of blocks) {
        const selected = enabled.includes(block);
        assert.equal(lines.includes(block.heading), selected, `${block.pack}: ${combo}`);
        assert.equal(
          await pathExists(join(root, ".agents", "skills", block.skill, "SKILL.md")),
          selected,
          `${block.skill}: ${combo}`,
        );
      }
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  }
});

