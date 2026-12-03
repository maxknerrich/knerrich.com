import type { Element, ElementContent, RootContent } from "hast";
import { glyph, type IconName } from "#lib/icons/glyphs.ts";

export const isElement = (node: RootContent | ElementContent | undefined): node is Element =>
  node?.type === "element";

export const textOf = (nodes: ElementContent[]): string =>
  nodes
    .map((node) =>
      node.type === "text" ? node.value : isElement(node) ? textOf(node.children) : "",
    )
    .join("");

export function place(node: Element, ...classes: string[]) {
  node.properties.className = ["prose-md", ...classes];
}

export function iconHtml(name: IconName, attributes = "") {
  const { attributes: own, inner } = glyph(name);
  const root = Object.entries(own).map(([key, value]) => ` ${key}="${value}"`);
  return `<svg${root.join("")} aria-hidden="true"${attributes}>${inner}</svg>`;
}
