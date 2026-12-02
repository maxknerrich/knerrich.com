const ROOT = /^\s*<svg\b([^>]*)>([\s\S]*)<\/svg>\s*$/;
const ATTRIBUTE = /([\w:-]+)="([^"]*)"/g;

const LINECAPS = ["butt", "round", "square"] as const;
const LINEJOINS = ["miter", "round", "bevel"] as const;
const oneOf = <T extends string>(options: readonly T[], value: string | undefined) =>
  options.find((option) => option === value);

export type Glyph = {
  attributes: Partial<Record<string, string>>;
  linecap: (typeof LINECAPS)[number] | undefined;
  linejoin: (typeof LINEJOINS)[number] | undefined;
  inner: string;
};

const parsed = new Map<string, Glyph>();

export function parseIcon(source: string): Glyph {
  const known = parsed.get(source);
  if (known) return known;
  const [, root = "", inner = ""] = ROOT.exec(source) ?? [];
  const attributes = Object.fromEntries(
    [...root.matchAll(ATTRIBUTE)].flatMap(([, key = "", value = ""]) =>
      key === "xmlns" ? [] : [[key, value]],
    ),
  );
  const made = {
    attributes,
    linecap: oneOf(LINECAPS, attributes["stroke-linecap"]),
    linejoin: oneOf(LINEJOINS, attributes["stroke-linejoin"]),
    inner: inner.trim(),
  };
  parsed.set(source, made);
  return made;
}
