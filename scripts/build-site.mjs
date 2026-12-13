#!/usr/bin/env node
// Builds docs/index.html (the interactive rule browser) from TypeScriptCodingGuidelines.md.
// No dependencies: a small Markdown subset renderer and a TypeScript highlighter live below.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const md = readFileSync(join(root, "TypeScriptCodingGuidelines.md"), "utf8");
const template = readFileSync(join(root, "scripts", "site-template.html"), "utf8");
const agentsMd = readFileSync(join(root, "AGENTS.md"), "utf8");
const tsconfig = readFileSync(join(root, "config", "tsconfig.base.json"), "utf8");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));

const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const RULE_REF = /\b(TOOL|NAME|DECL|TYPE|MODEL|ASSERT|FLOW|FN|ERR|ASYNC|MOD|CLASS|DATA|SEC|DOC|AGENT)-(\d+)\b/g;

// ---------- inline markdown ----------
function inline(text) {
  const codes = [];
  let s = text.replace(/`([^`]+)`/g, (_, c) => `\u0000${codes.push(c) - 1}\u0000`);
  s = esc(s);
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) =>
    href.startsWith("https://") ? `<a href="${href}" rel="noopener">${label}</a>` : label);
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/(^|[\s(])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>");
  s = s.replace(RULE_REF, (m) => `<a class="ref" href="#${m.toLowerCase()}">${m}</a>`);
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${esc(codes[Number(i)])}</code>`);
}

// ---------- TypeScript / JSON highlighter ----------
const KW = new Set("abstract as async await break case catch class const continue declare default delete do else enum export extends false finally for from function if implements import in infer instanceof interface keyof let new null of override private protected public readonly return satisfies static super switch this throw true try type typeof undefined unique using var void while yield".split(" "));
const TYPES = new Set("string number boolean bigint symbol unknown any never object void Promise Record Partial Readonly Pick Omit Map Set Error NoInfer Disposable".split(" "));
function highlight(code) {
  const re = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(\b\d[\d_]*(?:\.\d+)?n?\b)|([A-Za-z_$#][\w$]*)/g;
  let out = "", last = 0;
  for (const m of code.matchAll(re)) {
    out += esc(code.slice(last, m.index));
    const [t] = m;
    if (m[1]) out += `<i class="c${t.includes("@ts-expect-error") ? " x" : ""}">${esc(t)}</i>`;
    else if (m[2]) out += `<i class="s">${esc(t)}</i>`;
    else if (m[3]) out += `<i class="n">${esc(t)}</i>`;
    else if (KW.has(t)) out += `<i class="k">${t}</i>`;
    else if (TYPES.has(t) || /^[A-Z][a-z]/.test(t)) out += `<i class="t">${esc(t)}</i>`;
    else out += esc(t);
    last = m.index + t.length;
  }
  out += esc(code.slice(last));
  // mark the line after each @ts-expect-error: the compiler proved it fails
  const lines = out.split("\n");
  return lines.map((l, i) => (i > 0 && lines[i - 1].includes('class="c x"') ? `<span class="bad">${l}</span>` : l)).join("\n");
}

// ---------- block markdown ----------
function render(src) {
  const lines = src.split("\n");
  const html = [];
  for (let i = 0; i < lines.length; ) {
    const line = lines[i];
    const fence = /^```(\w*)(.*)$/.exec(line);
    if (fence) {
      const body = [];
      for (i++; i < lines.length && !lines[i].startsWith("```"); i++) body.push(lines[i]);
      i++;
      const code = body.join("\n");
      const checked = /^(ts|typescript)$/.test(fence[1]) && !fence[2].includes("no-check");
      const label = checked ? `<span class="ok">✓ checked by tsc 7</span>` : `<span>${esc(fence[1] || "text")}</span>`;
      html.push(`<figure class="code"><div class="fh">${label}<button class="cp" type="button">Copy</button></div><pre><code>${highlight(code)}</code></pre></figure>`);
      continue;
    }
    if (line.startsWith("|")) {
      const rows = [];
      for (; i < lines.length && lines[i].startsWith("|"); i++) rows.push(lines[i]);
      const cells = (r) => r.split("|").slice(1, -1).map((c) => c.trim());
      const [head, , ...body] = rows;
      const cls = cells(head).length > 4 ? "scroll" : "";
      html.push(`<div class="${cls}"><table class="${cls ? "" : "stack"}"><thead><tr>${cells(head).map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${body.map((r) => `<tr>${cells(r).map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
      continue;
    }
    if (/^(- |\d+\. )/.test(line)) {
      const ordered = /^\d/.test(line);
      const items = [];
      for (; i < lines.length && /^(- |\d+\. )/.test(lines[i]); i++) items.push(lines[i].replace(/^(- |\d+\. )/, ""));
      const tag = ordered ? "ol" : "ul";
      html.push(`<${tag}>${items.map((t) => `<li>${inline(t)}</li>`).join("")}</${tag}>`);
      continue;
    }
    if (line.trim() === "" || line.startsWith("---")) { i++; continue; }
    const para = [];
    for (; i < lines.length && lines[i].trim() !== "" && !/^(```|\||- |\d+\. |#)/.test(lines[i]); i++) para.push(lines[i]);
    if (para.length === 0) { i++; continue; }
    html.push(`<p>${inline(para.join(" "))}</p>`);
  }
  return html.join("\n");
}

// ---------- parse the guidelines ----------
const sections = [];
const rules = [];
let changes = "";
const chunks = md.split(/^## /m).slice(1);
for (const chunk of chunks) {
  const [titleLine, ...rest] = chunk.split("\n");
  const sec = /^([A-Z]+): (.*)$/.exec(titleLine);
  if (titleLine.startsWith("Appendix C")) changes = render(rest.join("\n"));
  if (!sec) continue;
  const [intro, ...ruleChunks] = rest.join("\n").split(/^### /m);
  sections.push({ key: sec[1], title: sec[2], intro: render(intro.trim()) });
  for (const rc of ruleChunks) {
    const [head, meta, ...body] = rc.split("\n");
    const h = /^([A-Z]+-\d+): (.*)$/.exec(head);
    if (!h) continue;
    const level = /\*\*(MUST|SHOULD|MAY)\*\*/.exec(meta)?.[1] ?? "SHOULD";
    const note = /\*\*(?:MUST|SHOULD|MAY)\*\*\s*(\([^)]*\))/.exec(meta)?.[1] ?? "";
    const enforced = /Enforced by: (.*)$/.exec(meta)?.[1] ?? "";
    const text = body.join("\n").trim();
    const firstPara = text.split(/\n\s*\n/)[0].replace(/\n/g, " ");
    rules.push({
      id: h[1],
      section: sec[1],
      title: h[2].replace(/`/g, ""),
      titleHtml: inline(h[2]),
      level,
      note,
      enforcedHtml: enforced ? inline(enforced) : "",
      summary: firstPara.startsWith("```") || firstPara.startsWith("|") ? "" : firstPara.replace(/`|\*/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1"),
      html: render(text),
      checked: (text.match(/^```(ts|typescript)\s*$/gm) ?? []).length,
    });
  }
}

const exampleCount = (md.match(/^```(ts|typescript)\s*$/gm) ?? []).length;
const data = {
  edition: pkg.version.replace(/\.0$/, ""),
  sections,
  rules,
  changes,
  agentsMd,
  tsconfig,
  exampleCount,
};
const json = JSON.stringify(data).replace(/</g, "\\u003c");
const out = template.replace("/*__DATA__*/null", json);
writeFileSync(join(root, "docs", "index.html"), out);
console.log(`docs/index.html: ${rules.length} rules in ${sections.length} sections, ${exampleCount} checked examples.`);
