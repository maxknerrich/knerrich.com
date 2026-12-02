import MagicString from "magic-string";
import { parse, type AST, type PreprocessorGroup } from "svelte/compiler";

type Node = { type: string; start: number; end: number };
type Expression = AST.SpreadAttribute["expression"];

function rangeOf(node: object) {
  const start = Reflect.get(node, "start");
  const end = Reflect.get(node, "end");
  if (typeof start !== "number" || typeof end !== "number")
    throw new Error("stylex-attrs: node without a range");
  return { start, end };
}

const isNode = (value: unknown): value is Node =>
  typeof value === "object" && value !== null && typeof Reflect.get(value, "type") === "string";

function* nodesIn(value: unknown): Generator<Node> {
  if (Array.isArray(value)) {
    for (const item of value) yield* nodesIn(item);
    return;
  }
  if (!isNode(value)) return;
  yield value;
  for (const [key, child] of Object.entries(value)) if (key !== "metadata") yield* nodesIn(child);
}

type Element = AST.RegularElement | AST.SvelteElement | AST.Component;

const isElement = (node: Node): node is Element =>
  node.type === "RegularElement" || node.type === "SvelteElement" || node.type === "Component";

const isStylexAttrs = (
  expression: Expression,
): expression is Expression & { type: "CallExpression" } =>
  expression.type === "CallExpression" &&
  expression.callee.type === "MemberExpression" &&
  expression.callee.object.type === "Identifier" &&
  expression.callee.object.name === "stylex" &&
  expression.callee.property.type === "Identifier" &&
  expression.callee.property.name === "attrs";

function onlyClasses(expression: Expression): boolean {
  switch (expression.type) {
    case "MemberExpression":
      return !expression.computed || expression.property.type === "Literal";
    case "Literal":
      return true;
    case "LogicalExpression":
      return (
        (expression.operator === "&&" || onlyClasses(expression.left)) &&
        onlyClasses(expression.right)
      );
    case "ConditionalExpression":
      return onlyClasses(expression.consequent) && onlyClasses(expression.alternate);
    case "ArrayExpression":
      return expression.elements.every(
        (element) => element === null || (element.type !== "SpreadElement" && onlyClasses(element)),
      );
    default:
      return false;
  }
}

const sets = (element: Element, name: string) =>
  element.attributes.some(
    (attribute) =>
      (attribute.type === "Attribute" && attribute.name === name) ||
      (attribute.type === "ClassDirective" && name === "class") ||
      (attribute.type === "StyleDirective" && name === "style"),
  );

export const stylexAttrs = (): PreprocessorGroup => ({
  name: "stylex-attrs",
  markup({ content, filename }) {
    if (!content.includes("stylex.attrs")) return;
    const ast = parse(content, { modern: true, filename });
    const code = new MagicString(content);
    for (const node of nodesIn(ast.fragment)) {
      if (!isElement(node) || sets(node, "class") || sets(node, "style")) continue;
      const spreads = node.attributes.filter((attribute) => attribute.type === "SpreadAttribute");
      const [spread] = spreads;
      if (spreads.length !== 1 || !spread || !isStylexAttrs(spread.expression)) continue;
      const args = spread.expression.arguments;
      if (!args.every((arg) => arg.type !== "SpreadElement" && onlyClasses(arg))) continue;
      const { start, end } = rangeOf(spread.expression);
      code.overwrite(spread.start, spread.end, `class={${content.slice(start, end)}.class}`);
    }
    return { code: code.toString(), map: code.generateMap({ source: filename, hires: true }) };
  },
});
