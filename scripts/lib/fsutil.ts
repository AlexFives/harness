import { cp, mkdir, readdir, readFile, stat, writeFile } from "node:fs/promises";
import { dirname, join, relative } from "node:path";

export async function pathExists(path: string): Promise<boolean> {
  try {
    await stat(path);
    return true;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return false;
    throw error;
  }
}

export async function readText(path: string): Promise<string | null> {
  try {
    return await readFile(path, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

export async function writeText(path: string, text: string): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, text, "utf8");
}

export async function listFiles(root: string): Promise<string[]> {
  const found: string[] = [];
  async function walk(current: string): Promise<void> {
    const entries = await readdir(current, { withFileTypes: true });
    for (const entry of entries) {
      const full = join(current, entry.name);
      if (entry.isDirectory()) {
        await walk(full);
      } else if (entry.isFile()) {
        found.push(relative(root, full));
      }
    }
  }
  await walk(root);
  return found.sort();
}

export async function copyDir(source: string, destination: string): Promise<void> {
  await mkdir(dirname(destination), { recursive: true });
  await cp(source, destination, { recursive: true, force: true });
}

export async function dirsEqual(source: string, destination: string): Promise<boolean> {
  if (!(await pathExists(destination))) return false;
  const [sourceFiles, destinationFiles] = await Promise.all([
    listFiles(source),
    listFiles(destination),
  ]);
  if (sourceFiles.length !== destinationFiles.length) return false;
  for (const [index, file] of sourceFiles.entries()) {
    if (file !== destinationFiles[index]) return false;
    const [left, right] = await Promise.all([
      readFile(join(source, file)),
      readFile(join(destination, file)),
    ]);
    if (!left.equals(right)) return false;
  }
  return true;
}

