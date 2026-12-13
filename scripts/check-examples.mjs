#!/usr/bin/env node
// Type-checks every ```ts code block in the guidelines with the real compiler.
//
// - Each block becomes its own module in .examples/, named after the rule it belongs to.
// - Lines marked `// @ts-expect-error` MUST fail, so "don't" examples are proven wrong.
// - Blocks whose info string contains `no-check` are skipped (e.g. imports of virtual paths).
// - The assignability table in TYPE-3 is turned into code, so each ✅/❌ is verified too.
// Errors are reported against line numbers in the Markdown file.

import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const docPath = join(root, "TypeScriptCodingGuidelines.md");
const outDir = join(root, ".examples");
const lines = readFileSync(docPath, "utf8").split("\n");

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

/** @type {Map<string, { start: number, rule: string }>} file name -> first code line in the doc (1-based) */
const sources = new Map();
let rule = "intro";
let count = 0;

for (let i = 0; i < lines.length; i++) {
  const heading = /^### ([A-Z]+-\d+):/.exec(lines[i]);
  if (heading) rule = heading[1];

  const fence = /^```(ts|typescript)\b(.*)$/.exec(lines[i]);
  if (!fence) continue;
  const body = [];
  let j = i + 1;
  for (; j < lines.length && !lines[j].startsWith("```"); j++) body.push(lines[j]);
  if (!fence[2].includes("no-check")) {
    count++;
    const file = `${rule.toLowerCase()}-${count}.ts`;
    writeFileSync(join(outDir, file), `${body.join("\n")}\nexport {};\n`);
    sources.set(file, { start: i + 2, rule });
  }
  i = j;
}

// TYPE-3 assignability table -> code
const tableStart = lines.findIndex((l) => l.startsWith("| from \\ to"));
if (tableStart !== -1) {
  const cols = lines[tableStart].split("|").slice(2, -1).map((c) => c.trim());
  const out = [];
  for (let r = tableStart + 2; lines[r]?.startsWith("|"); r++) {
    const cells = lines[r].split("|").slice(1, -1).map((c) => c.trim());
    const from = cells[0].replaceAll("`", "");
    cells.slice(1).forEach((mark, c) => {
      const to = cols[c];
      const id = `${from}_${to}`;
      out.push(`declare const s_${id}: ${from};`);
      if (mark === "❌") out.push("// @ts-expect-error: table says not assignable");
      out.push(`const t_${id}: ${to} = s_${id}; void t_${id};`);
    });
  }
  writeFileSync(join(outDir, "type-3-table.ts"), `${out.join("\n")}\nexport {};\n`);
  sources.set("type-3-table.ts", { start: tableStart + 1, rule: "TYPE-3 table" });
}

writeFileSync(
  join(outDir, "tsconfig.json"),
  JSON.stringify({
    extends: "../config/tsconfig.base.json",
    // esnext adds Temporal and Disposable, used by DATA-4 and ASYNC-5.
    compilerOptions: { lib: ["esnext"], rootDir: "." },
    include: ["*.ts"],
  }, null, 2),
);

const tsc = join(root, "node_modules", ".bin", "tsc");
let output = "";
let failed = false;
try {
  execFileSync(tsc, ["-p", outDir, "--pretty", "false"], { encoding: "utf8", stdio: "pipe" });
} catch (error) {
  failed = true;
  output = `${error.stdout ?? ""}${error.stderr ?? ""}`;
}

const version = execFileSync(tsc, ["--version"], { encoding: "utf8" }).trim();
const docName = relative(process.cwd(), docPath) || docPath;

if (!failed) {
  console.log(`✓ ${sources.size} example files type-check cleanly (${version}).`);
  process.exit(0);
}

for (const line of output.trim().split("\n")) {
  const m = /^(?:.*[\\/])?([\w-]+\.ts)\((\d+),(\d+)\): (.*)$/.exec(line);
  const src = m && sources.get(m[1]);
  if (src && m) {
    const offset = src.rule === "TYPE-3 table" ? 0 : Number(m[2]) - 1;
    console.error(`${docName}:${src.start + offset} [${src.rule}] ${m[4]}`);
  } else {
    console.error(line);
  }
}
console.error(`\n✗ Examples failed to type-check (${version}).`);
process.exit(1);
