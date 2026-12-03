import { globSync, readFileSync } from "node:fs";
import { relative } from "node:path";
import { parseCss } from "svelte/compiler";
import { checkMarkup, checkStyle, checkVarReferences, position, type Problem } from "./check.ts";
import { loadTokens, TOKENS } from "./tokens.ts";

const ROOT = new URL("../../", import.meta.url).pathname;
const SHIKI = /^--code-(?:foreground|token-)/;

const read = (pattern: string) =>
  globSync(pattern, { cwd: ROOT }).map((path) => ({
    path,
    text: readFileSync(ROOT + path, "utf8"),
  }));

const { names } = await loadTokens();
const svelte = read("src/**/*.svelte");
const css = read("src/**/*.css");
const scripts = read("src/**/*.ts");
const content = read("src/content/**/*.md");
const reports: string[] = [];

function report(path: string, text: string, problems: Problem[], offset = 0) {
  for (const problem of problems) {
    const { line, column } = position(text, offset + problem.start);
    reports.push(`${path}:${line}:${column + 1} ${problem.message}`);
  }
}

for (const { path, text } of svelte) {
  for (const block of text.matchAll(/(<style[^>]*>)([\s\S]*?)<\/style>/g))
    report(
      path,
      text,
      checkStyle(block[2] ?? "", names, { markup: text }),
      block.index + (block[1] ?? "").length,
    );
  report(path, text, checkMarkup(text, names));
}
for (const { path, text } of css)
  report(path, text, checkStyle(text, names, { definitions: true }));
for (const { path, text } of scripts)
  report(path, text, checkVarReferences(text, names, new Set()));

const tokens = readFileSync(TOKENS, "utf8");
const elsewhere = [...svelte, ...css, ...scripts, ...content]
  .filter(({ path }) => ROOT + path !== TOKENS)
  .map(({ text }) => text)
  .join("\n");
const mentioned = (name: string, text: string) => new RegExp(`${name}(?![\\w-])`).test(text);
for (const name of names.vars) {
  if (SHIKI.test(name) || mentioned(name, elsewhere)) continue;
  if (mentioned(name, tokens.replace(new RegExp(`"${name}":`), ""))) continue;
  const start = tokens.indexOf(`"${name}"`);
  report(relative(ROOT, TOKENS), tokens, [
    { start, end: start, message: `Unused token "${name}": use it or remove it.` },
  ]);
}

const markup = [...svelte, ...scripts].map(({ text }) => text).join("\n");
const classes = (node: unknown): { name: string; start: number }[] =>
  Array.isArray(node)
    ? node.flatMap(classes)
    : typeof node === "object" && node !== null
      ? [
          ...(Reflect.get(node, "type") === "ClassSelector"
            ? [
                {
                  name: String(Reflect.get(node, "name")),
                  start: Number(Reflect.get(node, "start")),
                },
              ]
            : []),
          ...Object.entries(node).flatMap(([key, child]) =>
            key === "metadata" ? [] : classes(child),
          ),
        ]
      : [];
for (const { path, text } of css) {
  const unused = new Map<string, number>();
  for (const { name, start } of classes(parseCss(text)))
    if (!unused.has(name) && !new RegExp(`(?<![\\w-])${name}(?![\\w-])`).test(markup))
      unused.set(name, start);
  for (const [name, start] of unused)
    report(path, text, [
      { start, end: start, message: `Unused class ".${name}": nothing in src uses it.` },
    ]);
}

if (reports.length) {
  console.error(reports.join("\n"));
  console.error(`\n${reports.length} style problem${reports.length === 1 ? "" : "s"}.`);
  process.exit(1);
}
