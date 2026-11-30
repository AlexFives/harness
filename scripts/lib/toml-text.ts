import { parse, stringify } from "smol-toml";

export type TomlMap = Record<string, unknown>;

export function parseToml(text: string, label: string): TomlMap {
  try {
    return parse(text) as TomlMap;
  } catch (error) {
    throw new Error(`${label}: ${(error as Error).message}`);
  }
}

export function asMap(value: unknown): TomlMap {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return {};
  }
  return value as TomlMap;
}

export function ensureNewline(text: string): string {
  return text.endsWith("\n") ? text : `${text}\n`;
}

export function stripHashRegion(text: string, id: string): string {
  const begin = `# harness:begin ${id}`;
  const end = `# harness:end ${id}`;
  const start = text.indexOf(begin);
  if (start === -1) return text;
  const stop = text.indexOf(end, start);
  if (stop === -1) {
    throw new Error(`Marker "${end}" for region "${id}" not found`);
  }
  const after = text.indexOf("\n", stop);
  return text.slice(0, start) + text.slice(after === -1 ? text.length : after + 1);
}

export function stripHtmlRegion(text: string, id: string): string {
  const begin = `<!-- harness:begin ${id} -->`;
  const end = `<!-- harness:end ${id} -->`;
  const start = text.indexOf(begin);
  if (start === -1) return text;
  const stop = text.indexOf(end, start);
  if (stop === -1) {
    throw new Error(`Marker "${end}" for region "${id}" not found`);
  }
  return text.slice(0, start) + text.slice(stop + end.length);
}

export function replaceHtmlRegion(text: string, id: string, content: string): string {
  const begin = `<!-- harness:begin ${id} -->`;
  const end = `<!-- harness:end ${id} -->`;
  const start = text.indexOf(begin);
  if (start === -1) {
    throw new Error(`Marker "${begin}" not found`);
  }
  const stop = text.indexOf(end, start);
  if (stop === -1) {
    throw new Error(`Marker "${end}" not found`);
  }
  return text.slice(0, start) + content + text.slice(stop + end.length);
}

export function replaceHashRegion(text: string, id: string, content: string): string {
  const begin = `# harness:begin ${id}`;
  const end = `# harness:end ${id}`;
  const start = text.indexOf(begin);
  if (start === -1) {
    return `${ensureNewline(text)}\n${content}\n`;
  }
  const stop = text.indexOf(end, start);
  if (stop === -1) {
    throw new Error(`Marker "${end}" for region "${id}" not found`);
  }
  const after = text.indexOf("\n", stop);
  const tail = after === -1 ? "" : text.slice(after + 1);
  return `${text.slice(0, start)}${content}\n${tail}`;
}

function tomlKey(key: string): string {
  return /^[A-Za-z0-9_-]+$/.test(key) ? key : JSON.stringify(key);
}

export function tomlValue(value: unknown): string {
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return typeof value === "string" ? JSON.stringify(value) : String(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map(tomlValue).join(", ")}]`;
  }
  if (typeof value === "object" && value !== null) {
    const entries = Object.entries(value as TomlMap).map(
      ([key, item]) => `${tomlKey(key)} = ${tomlValue(item)}`,
    );
    return `{ ${entries.join(", ")} }`;
  }
  throw new Error(`Unsupported TOML value: ${String(value)}`);
}

export function serializeTools(tools: TomlMap): string {
  const lines = Object.keys(tools)
    .sort()
    .map((key) => `${tomlKey(key)} = ${tomlValue(tools[key])}`);
  return [`# harness:begin tools`, ...lines, `# harness:end tools`].join("\n");
}

export function serializeTasks(tasks: TomlMap): string {
  if (Object.keys(tasks).length === 0) return "";
  const body = stringify({ tasks }).trimEnd();
  return [`# harness:begin tasks`, body, `# harness:end tasks`].join("\n");
}

export function insertToolsRegion(text: string, content: string): string {
  if (text.includes("# harness:begin tools")) {
    return replaceHashRegion(text, "tools", content);
  }
  const match = /^\[tools\][ \t]*$/m.exec(text);
  if (match) {
    const index = match.index + match[0].length;
    return `${text.slice(0, index)}\n${content}${text.slice(index)}`;
  }
  return `${ensureNewline(text)}\n[tools]\n${content}\n`;
}

export function substituteDir(value: unknown, dir: string): unknown {
  if (typeof value === "string") return value.split("{{dir}}").join(dir);
  if (Array.isArray(value)) return value.map((item) => substituteDir(item, dir));
  if (typeof value === "object" && value !== null) {
    return Object.fromEntries(
      Object.entries(value as TomlMap).map(([key, item]) => [key, substituteDir(item, dir)]),
    );
  }
  return value;
}

