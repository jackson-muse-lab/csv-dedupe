// CSV Dedupe entrypoint (Node >=22, no dependencies, tested locally).
// For each /input/<id>.in, write /output/<id>.out with the header once
// and each later line only at its first occurrence, order preserved.
import { readdir, readFile, writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";

const inputDir = process.env.INPUT_DIR ?? "/input";
const outputDir = process.env.OUTPUT_DIR ?? "/output";

function dedupe(text: string): string {
  if (text === "") return "";
  const lines = text.split("\n");
  if (text.endsWith("\n")) lines.pop();
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].endsWith("\r")) lines[i] = lines[i].slice(0, -1);
  }
  if (lines.length > 1 && lines[lines.length - 1] === "") lines.pop();
  const seen = new Set<string>();
  const kept: string[] = [];
  for (const line of lines) {
    if (seen.has(line)) continue;
    seen.add(line);
    kept.push(line);
  }
  return kept.join("\n") + "\n";
}

async function main(): Promise<void> {
  let entries: string[];
  try {
    entries = await readdir(inputDir);
  } catch (err: any) {
    if (err.code === "ENOENT") return;
    throw err;
  }
  const inputs = entries.filter((n) => n.endsWith(".in")).sort();
  if (inputs.length === 0) return;
  await mkdir(outputDir, { recursive: true });
  for (const name of inputs) {
    const id = name.slice(0, -3);
    const text = await readFile(join(inputDir, name), "utf8");
    await writeFile(join(outputDir, `${id}.out`), dedupe(text), "utf8");
  }
}

await main();
