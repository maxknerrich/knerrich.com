import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as fontkit from "fontkit";
import type { ViteUserConfig } from "vite-plus";
import { decompress } from "wawoff2";
import { parse } from "yaml";
import { MONO } from "../src/lib/hi/print-size.ts";

type Plugin = Extract<NonNullable<ViteUserConfig["plugins"]>[number], { name: string }>;

const ID = "virtual:hi-print";
const RESOLVED = `\0${ID}`;
const CONTENT = resolve("src/content/hi/index.md");
const FONT = resolve("src/fonts/geist-mono-variable.woff2");
const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---/;
const PRECISION = 10;

const field = (record: unknown, key: string) => {
  const value = typeof record === "object" && record ? Reflect.get(record, key) : undefined;
  if (typeof value !== "string") throw new Error(`${CONTENT}: card.${key} must be text`);
  return value;
};

const outline = (
  font: fontkit.Font,
  text: string,
  { size, spacing }: { size: number; spacing: number },
) => {
  const scale = size / font.unitsPerEm;
  const run = font.layout(text);
  let pen = 0;
  const parts = run.glyphs.map((glyph, index) => {
    const path = glyph.path
      .scale(scale, -scale)
      .translate(pen, 0)
      .toSVG()
      .replace(/-?\d+\.\d+/g, (value) => String(Math.round(Number(value) * PRECISION) / PRECISION));
    pen += (run.positions[index]?.xAdvance ?? 0) * scale + spacing * size;
    return path;
  });
  return { d: parts.join(""), width: pen };
};

export function hiPrint(): Plugin {
  return {
    name: "hi-print",
    resolveId: (id) => (id === ID ? RESOLVED : undefined),
    async load(id) {
      if (id !== RESOLVED) return;
      this.addWatchFile(CONTENT);
      const data: unknown = parse(FRONTMATTER.exec(readFileSync(CONTENT, "utf8"))?.[1] ?? "");
      const card = typeof data === "object" && data ? Reflect.get(data, "card") : undefined;
      const font = fontkit.create(Buffer.from(await decompress(readFileSync(FONT))));
      if (!("getVariation" in font)) throw new Error(`${FONT}: not a single font`);
      const mono = font.getVariation({ wght: MONO.weight });
      const print = {
        role: outline(mono, field(card, "role").toUpperCase(), MONO.role),
        email: outline(mono, field(card, "email"), MONO.contact),
        domain: outline(mono, field(card, "domain"), MONO.contact),
      };
      return `export const name = ${JSON.stringify(field(card, "name"))};\nexport const print = ${JSON.stringify(print)};\n`;
    },
  };
}
