import { globSync, readFileSync } from "node:fs";
import { extname } from "node:path";

const ROOT = new URL("../", import.meta.url).pathname;
const BASELINE = "tools/comments-baseline.json";
const FILES = ["*.md", "{src,static,docs}/**/*.{svelte,css,html,svg,md}"];

const CSS = /\/\*[\s\S]*?\*\//g;
const MARKUP = /<!--[\s\S]*?-->/g;
const SCRIPT = /<script[^>]*>[\s\S]*?<\/script>/g;
const CODE = /```[\s\S]*?```|`[^`\n]*`/g;

const blank = (text: string, pattern: RegExp) =>
  text.replace(pattern, (match) => match.replace(/[^\n]/g, " "));

const syntaxes: Record<string, (text: string) => [string, RegExp[]]> = {
  ".svelte": (text) => [blank(text, SCRIPT), [CSS, MARKUP]],
  ".css": (text) => [text, [CSS]],
  ".md": (text) => [blank(text, CODE), [MARKUP]],
  ".html": (text) => [text, [MARKUP]],
  ".svg": (text) => [text, [MARKUP]],
};

const lineOf = (text: string, index: number) => text.slice(0, index).split("\n").length;

function comments(path: string) {
  const [text, patterns] = syntaxes[extname(path)]?.(readFileSync(ROOT + path, "utf8")) ?? ["", []];
  return patterns.flatMap((pattern) =>
    [...text.matchAll(pattern)].map((match) => lineOf(text, match.index)),
  );
}

const baseline: Partial<Record<string, number>> = JSON.parse(readFileSync(ROOT + BASELINE, "utf8"));
const found = new Map(
  globSync(FILES, { cwd: ROOT })
    .map((path) => [path, comments(path)] as const)
    .filter(([, lines]) => lines.length),
);
const reports: string[] = [];

for (const path of new Set([...found.keys(), ...Object.keys(baseline)])) {
  const lines = found.get(path) ?? [];
  const allowed = baseline[path] ?? 0;
  if (lines.length > allowed)
    for (const line of lines)
      reports.push(
        `${path}:${line} No comments: name it, type it, test it, or put the reason in docs/ (${lines.length} here, ${BASELINE} allows ${allowed}).`,
      );
  else if (lines.length < allowed)
    reports.push(
      `${path} has ${lines.length} comment${lines.length === 1 ? "" : "s"} left: lower its entry in ${BASELINE} to ${lines.length}${lines.length ? "" : " by removing it"}.`,
    );
}

if (reports.length) {
  console.error(reports.join("\n"));
  process.exit(1);
}
