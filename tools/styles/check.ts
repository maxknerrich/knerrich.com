import { all as knownProperties } from "known-css-properties";
import MagicString from "magic-string";
import { parseCss } from "svelte/compiler";

export type Problem = { start: number; end: number; message: string };
export type Names = { vars: ReadonlySet<string>; media: Readonly<Record<string, string>> };
export type Options = { definitions?: boolean; markup?: string };

type Node = { type: string; start: number; end: number; [key: string]: unknown };

const PROPERTIES = new Set(knownProperties);
const VAR = /var\(\s*(--[\w-]+)/g;
const HEX = /#[0-9a-f]{3,8}\b/i;
const COLOR_FUNCTION = /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color-mix|light-dark|color)\(/gi;
const LENGTH = /\d(?:px|rem|em)\b/;
const TIME = /\d(?:m?s)\b/;
const SCALES: [RegExp, string][] = [
  [/^font-size$/, "text"],
  [/^font-family$/, "font"],
  [/^(?:transition|animation)-duration$/, "motion"],
  [/^border(?:-[a-z]+)*-radius$/, "radius"],
];
const SPACING = /^(?:margin|padding)(?:-|$)|^(?:gap|row-gap|column-gap)$/;
const NEUTRAL = /^(?:0|auto|inherit|initial|unset|none|50%)$/;
const CUSTOM_MEDIA = /\((--[\w-]+)\)/g;
const ALLOW = "styles-allow-raw";

const isNode = (value: unknown): value is Node =>
  typeof value === "object" && value !== null && typeof Reflect.get(value, "type") === "string";

function* walk(node: unknown, within: string[] = []): Generator<[Node, string[]]> {
  if (Array.isArray(node)) {
    for (const child of node) yield* walk(child, within);
    return;
  }
  if (!isNode(node)) return;
  yield [node, within];
  const inner =
    node.type === "Atrule"
      ? [...within, `@${String(node.name)} ${String(node.prelude)}`.trim()]
      : within;
  for (const [key, child] of Object.entries(node))
    if (key !== "metadata") yield* walk(child, inner);
}

const withoutUrls = (value: string) => value.replace(/url\([^)]*\)/g, "url()");

function argumentsAt(value: string, open: number) {
  let depth = 0;
  for (let index = open; index < value.length; index++) {
    if (value[index] === "(") depth++;
    if (value[index] === ")" && --depth === 0) return value.slice(open + 1, index);
  }
  return value.slice(open + 1);
}

function rawColor(value: string) {
  const plain = withoutUrls(value);
  const hex = plain.match(HEX);
  if (hex) return hex[0];
  for (const match of plain.matchAll(COLOR_FUNCTION)) {
    const inner = argumentsAt(plain, match.index + match[0].length - 1);
    if (!inner.includes("var(--")) return `${match[0]}${inner})`;
  }
  return undefined;
}

function rawValue(property: string, value: string): string | undefined {
  const color = rawColor(value);
  if (color) return `Raw colour "${color}": add a colour token to src/lib/styles/tokens.ts.`;
  if (value.includes("var(") || NEUTRAL.test(value)) return undefined;
  for (const [pattern, scale] of SCALES)
    if (pattern.test(property) && (/\d/.test(value) || property === "font-family"))
      return `Raw ${property} "${value}": use a \`${scale}\` token from src/lib/styles/tokens.ts.`;
  if ((property === "transition" || property === "animation") && TIME.test(value))
    return `Raw duration in ${property} "${value}": use a \`motion\` token from src/lib/styles/tokens.ts.`;
  if (SPACING.test(property) && (LENGTH.test(value) || /^-?[\d.]+$/.test(value)))
    return `Raw ${property} "${value}": use a \`space\` token from src/lib/styles/tokens.ts.`;
  return undefined;
}

export function substituteMedia(css: string, names: Names) {
  const code = new MagicString(css);
  for (const at of css.matchAll(/@media\b([^{;]*)/g)) {
    const offset = at.index + "@media".length;
    for (const match of (at[1] ?? "").matchAll(CUSTOM_MEDIA)) {
      const query = match[1] && names.media[match[1]];
      if (query)
        code.overwrite(offset + match.index, offset + match.index + match[0].length, `(${query})`);
    }
  }
  return code;
}

export function checkVarReferences(
  text: string,
  names: Names,
  local: ReadonlySet<string>,
  start = 0,
) {
  const problems: Problem[] = [];
  for (const match of text.matchAll(VAR)) {
    const name = match[1] ?? "";
    if (!names.vars.has(name) && !local.has(name))
      problems.push({
        start: start + match.index,
        end: start + match.index + match[0].length,
        message: `Unknown token "${name}": not in src/lib/styles/tokens.ts or declared in this stylesheet.`,
      });
  }
  return problems;
}

export function checkStyle(
  css: string,
  names: Names,
  { definitions = false, markup = "" }: Options = {},
) {
  const ast = parseCss(css);
  const problems: Problem[] = [];
  const local = new Set(directives(markup));
  const nodes = [...walk(ast.children)];
  for (const [node] of nodes) {
    if (node.type === "Declaration" && String(node.property).startsWith("--"))
      local.add(String(node.property));
    if (node.type === "Atrule" && node.name === "property") local.add(String(node.prelude).trim());
  }
  for (const [node, within] of nodes) {
    const report = (message: string) =>
      problems.push({ start: node.start, end: node.end, message });
    if (node.type === "Atrule" && node.name === "media") {
      const prelude = String(node.prelude);
      for (const match of prelude.matchAll(CUSTOM_MEDIA))
        if (match[1] && !(match[1] in names.media))
          report(
            `Unknown custom media "${match[1]}": not in \`media\` in src/lib/styles/tokens.ts.`,
          );
      if (/\(\s*[a-z-]+\s*(?::|[<>=])/.test(prelude.replace(CUSTOM_MEDIA, "")))
        report(
          `Raw media query "${prelude}": use a custom media from \`media\` in src/lib/styles/tokens.ts.`,
        );
    }
    if (node.type !== "Declaration") continue;
    const property = String(node.property).toLowerCase();
    const value = String(node.value).trim();
    problems.push(...checkVarReferences(value, names, local, node.end - String(node.value).length));
    if (!property.startsWith("--") && !PROPERTIES.has(property))
      report(`Unknown CSS property "${property}".`);
    if (within.some((rule) => /^@(?:font-face|property)\b/.test(rule))) continue;
    if (definitions && within.includes("@layer tokens")) continue;
    if (
      css
        .slice(Math.max(0, node.start - 200), node.start)
        .trimEnd()
        .endsWith(`/* ${ALLOW} */`)
    )
      continue;
    const raw = rawValue(property, value);
    if (raw) report(raw);
  }
  return problems.sort((a, b) => a.start - b.start);
}

const STYLE_BLOCK = /<style[^>]*>([\s\S]*?)<\/style>/g;
const STYLE_DIRECTIVE = /\bstyle:(--[\w-]+)/g;

const directives = (markup: string) =>
  [...markup.matchAll(STYLE_DIRECTIVE)].map((match) => match[1] ?? "");

export function checkMarkup(markup: string, names: Names) {
  const css = [...markup.matchAll(STYLE_BLOCK)].map((block) => block[1] ?? "").join("\n");
  const local = new Set(directives(markup));
  for (const match of css.matchAll(/(--[\w-]+)\s*:/g)) if (match[1]) local.add(match[1]);
  const outside = markup.replace(STYLE_BLOCK, (block) => block.replace(/[^\n]/g, " "));
  const problems = checkVarReferences(outside, names, local);
  for (const match of outside.matchAll(STYLE_DIRECTIVE)) {
    const name = match[1] ?? "";
    if (!names.vars.has(name) && !css.includes(`var(${name}`))
      problems.push({
        start: match.index,
        end: match.index + match[0].length,
        message: `"${name}" is set here but not a token in src/lib/styles/tokens.ts, and this component's style never reads it.`,
      });
  }
  return problems.sort((a, b) => a.start - b.start);
}

export function position(text: string, offset: number) {
  const before = text.slice(0, offset);
  const line = before.split("\n").length;
  return { line, column: offset - before.lastIndexOf("\n") - 1 };
}
