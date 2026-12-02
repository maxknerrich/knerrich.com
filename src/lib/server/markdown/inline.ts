import type { Element, ElementContent } from "hast";
import { fromHtml } from "hast-util-from-html";
import type { IconName } from "#lib/icons/glyphs.ts";
import { isExternal } from "#lib/links.ts";
import { STEP_HREF } from "#lib/writing/syntax.ts";
import { iconHtml, isElement } from "./html.ts";

const KEY_SYMBOLS = new Map<string, { icon: IconName; label: string }>([
  ["⌘", { icon: "command", label: "Command" }],
  ["⇧", { icon: "shift", label: "Shift" }],
  ["⌥", { icon: "option", label: "Option" }],
  ["⌃", { icon: "control", label: "Control" }],
]);

const symbolKey = (key: Element) => {
  const [text] = key.children;
  if (key.children.length !== 1 || text?.type !== "text") return;
  const symbol = KEY_SYMBOLS.get(text.value.trim());
  if (!symbol) return;
  const icon = fromHtml(iconHtml(symbol.icon, ' data-role="key-icon"'), { fragment: true });
  key.children = [
    ...icon.children.filter(isElement),
    {
      type: "element",
      tagName: "span",
      properties: { dataRole: "key-name" },
      children: [{ type: "text", value: symbol.label }],
    },
  ];
};

export function groupKeys(node: Element) {
  const children: ElementContent[] = [];
  let group: Element | undefined;
  let space: ElementContent | undefined;
  for (const child of node.children) {
    if (isElement(child) && child.tagName === "kbd") {
      symbolKey(child);
      if (group) group.children.push(child);
      else {
        group = {
          type: "element",
          tagName: "span",
          properties: { dataRole: "keys" },
          children: [child],
        };
        children.push(group);
      }
      space = undefined;
      continue;
    }
    if (group && !space && child.type === "text" && !child.value.trim()) {
      space = child;
      continue;
    }
    if (space) children.push(space);
    space = undefined;
    group = undefined;
    if (isElement(child)) groupKeys(child);
    children.push(child);
  }
  if (space) children.push(space);
  node.children = children;
}

export function linkData(node: Element) {
  for (const child of node.children) if (isElement(child)) linkData(child);
  const href = node.properties.href;
  if (node.tagName !== "a" || typeof href !== "string") return;
  const step = STEP_HREF.exec(href);
  if (step) {
    Object.assign(node.properties, {
      href: `#${step[1]}`,
      dataStep: `${step[1]}/${step[2]}`,
      dataRole: "step",
    });
    return;
  }
  if (isExternal(href)) Object.assign(node.properties, { target: "_blank", rel: "noopener" });
}
