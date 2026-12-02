import { render } from "svelte/server";
import headshot from "/src/content/hi/headshot.jpg?enhanced";
import switzer from "../../fonts/switzer-variable.woff2";
import card from "#lib/hi/card.ts?worker&url";
import css from "#lib/hi/hi.css?inline";
import Hi from "#lib/hi/Hi.svelte";
import { hi } from "#lib/server/hi.ts";

export const prerender = true;

const HYDRATION = /<!--[^>]*-->/g;

export const GET = () => {
  const rendered = render(Hi, {
    props: { hi, headshot },
  });
  const [head, body] = [rendered.head, rendered.body].map((html) => html.replace(HYDRATION, ""));
  return new Response(
    `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="dark" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg?v=k-symbol" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <link rel="preload" href="${switzer}" as="font" type="font/woff2" crossorigin="anonymous" />
    <style>${css}</style>
    <script type="module" src="${card}"></script>
    ${head}
  </head>
  <body>
    ${body}
  </body>
</html>
`,
    { headers: { "content-type": "text/html; charset=utf-8" } },
  );
};
