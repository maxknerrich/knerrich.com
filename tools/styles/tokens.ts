import { statSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { Token } from "../../src/lib/styles/tokens.ts";
import type { Names } from "./check.ts";

export const TOKENS = fileURLToPath(new URL("../../src/lib/styles/tokens.ts", import.meta.url));

type Group = Record<string, Token>;

const isVarGroup = (value: unknown): value is Group =>
  typeof value === "object" &&
  value !== null &&
  Object.keys(value).length > 0 &&
  Object.keys(value).every((key) => key.startsWith("--"));

export async function loadTokens() {
  const url = `${pathToFileURL(TOKENS).href}?v=${statSync(TOKENS).mtimeMs}`;
  const { media, ...module }: Record<string, unknown> = await import(url);
  const groups = Object.values(module).filter(isVarGroup);
  const vars = Object.assign({}, ...groups) as Group;
  const names: Names = { vars: new Set(Object.keys(vars)), media: media as Names["media"] };
  return { vars, names, css: tokensCss(vars, names.media) };
}

function tokensCss(vars: Group, media: Names["media"]) {
  const root: string[] = [];
  const queries = new Map<string, string[]>();
  const properties: string[] = [];
  for (const [name, token] of Object.entries(vars)) {
    if (typeof token === "string") root.push(`${name}: ${token};`);
    else if ("syntax" in token)
      properties.push(
        `@property ${name} { syntax: "${token.syntax}"; inherits: true; initial-value: ${token.initial}; }`,
      );
    else
      for (const [query, value] of Object.entries(token)) {
        if (query === "default") root.push(`${name}: ${value};`);
        else queries.set(query, [...(queries.get(query) ?? []), `${name}: ${value};`]);
      }
  }
  const responsive = [...queries].map(
    ([query, lines]) =>
      `  @media ${media[query]} {\n    :root {\n      ${lines.join("\n      ")}\n    }\n  }`,
  );
  return [
    ...properties,
    `@layer tokens {\n  :root {\n    ${root.join("\n    ")}\n  }\n${responsive.join("\n")}\n}`,
  ].join("\n");
}
