import { Effect } from "effect";
import { Marked } from "marked";
import markdown from "/src/content/hi/index.md?raw";
import { HiFrontmatter } from "#lib/hi/frontmatter.ts";
import { readFrontmatter } from "#lib/writing/frontmatter.ts";

const PATH = "src/content/hi/index.md";

export const hi = await Effect.runPromise(
  readFrontmatter(HiFrontmatter, markdown, PATH).pipe(
    Effect.map(({ data, body }) => ({
      ...data,
      bio: new Marked().parse(body.trim(), { async: false }),
    })),
  ),
);

export type Hi = typeof hi;
