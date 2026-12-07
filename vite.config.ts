import adapter from "@sveltejs/adapter-static";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";
import { enhancedImages } from "@sveltejs/enhanced-img";
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vite-plus";
import { contentMedia } from "./tools/content-media.ts";
import { hiPrint } from "./tools/hi-print.ts";
import { styleCheck, styleTokens } from "./tools/styles/vite.ts";

export default defineConfig({
  server: { host: "0.0.0.0" },
  lint: {
    options: { typeAware: true },
    jsPlugins: ["./tools/oxlint-comments.ts"],
    rules: {
      "comments/no-comments": "error",
    },
  },
  staged: {
    "*.{ts,js,json,css,html,md,yaml,yml}": "vp fmt",
    "*.{ts,js,svelte,md,css,html,svg}": () => "vp run lint",
  },
  build: { cssTarget: "esnext" },
  worker: { format: "es", plugins: () => [hiPrint()] },
  plugins: [
    contentMedia(),
    styleTokens(),
    hiPrint(),
    enhancedImages(),
    sveltekit({
      preprocess: [vitePreprocess(), styleCheck()],
      onwarn: (warning, handler) => {
        if (warning.code === "css_unused_selector")
          throw new Error(`${warning.filename}:${warning.start?.line}: ${warning.message}`);
        handler(warning);
      },
      adapter: adapter(),
      paths: { relative: false },
      version: { name: process.env.CF_PAGES_COMMIT_SHA },
      prerender: {
        handleUnseenRoutes: ({ routes, message }) => {
          if (routes.some((route) => route !== "/writing/[slug]")) throw new Error(message);
        },
      },
    }),
  ],
});
