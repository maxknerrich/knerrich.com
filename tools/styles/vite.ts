import type { PreprocessorGroup } from "svelte/compiler";
import type { Plugin } from "vite-plus";
import { checkMarkup, checkStyle, position, substituteMedia, type Problem } from "./check.ts";
import { loadTokens, TOKENS } from "./tokens.ts";

const VIRTUAL = "virtual:tokens.css";
const RESOLVED = `\0${VIRTUAL}`;

function fail(problems: Problem[], text: string, filename = "", offset = 0) {
  const [first] = problems;
  if (!first) return;
  const where = (problem: Problem) => position(text, problem.start);
  const list = problems.map((problem) => {
    const { line, column } = where(problem);
    return `${filename}:${line + offset}:${column + 1} ${problem.message}`;
  });
  const { line, column } = where(first);
  throw Object.assign(new Error(list.join("\n")), { line, column, start: first.start, filename });
}

export const styleTokens = (): Plugin => ({
  name: "style-tokens",
  enforce: "pre",
  resolveId: (id) => (id === VIRTUAL ? RESOLVED : undefined),
  async load(id) {
    if (id !== RESOLVED) return;
    this.addWatchFile(TOKENS);
    return (await loadTokens()).css;
  },
  async transform(code, id) {
    const [path = "", query = ""] = id.split("?");
    if (!path.endsWith(".css") || query.includes("svelte") || !path.includes("/src/")) return;
    const { names } = await loadTokens();
    fail(checkStyle(code, names, { definitions: true }), code, path);
    const result = substituteMedia(code, names);
    return { code: result.toString(), map: result.generateMap({ hires: true }) };
  },
  hotUpdate({ file, server }) {
    if (file !== TOKENS) return;
    const module = server.moduleGraph.getModuleById(RESOLVED);
    if (module) server.moduleGraph.invalidateModule(module);
  },
});

export const styleCheck = (): PreprocessorGroup => ({
  name: "style-check",
  async markup({ content, filename }) {
    const { names } = await loadTokens();
    fail(checkMarkup(content, names), content, filename);
  },
  async style({ content, filename, markup }) {
    const { names } = await loadTokens();
    const offset = markup.slice(0, markup.indexOf(content)).split("\n").length - 1;
    fail(checkStyle(content, names, { markup }), content, filename, offset);
    const result = substituteMedia(content, names);
    return { code: result.toString(), map: result.generateMap({ hires: true }) };
  },
});
