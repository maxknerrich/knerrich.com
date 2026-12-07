## Styling

Styles are plain CSS in Svelte `<style>` blocks, scoped by Svelte. Values come from the design tokens, which are TypeScript. The `/hi` links page is the one exception: it ships none of the site's CSS, so it has its own plain stylesheet, `src/lib/hi/hi.css` ([hi.md](hi.md)).

- A style used by one component lives in its `<style>` block. A route's styles are in its `+page.svelte`.
- `src/app.css` holds the globals: the layer order, `@font-face`, the reset and element defaults, including the rule that stops the long-press menu on everything inside `[data-stickers]`.
- Styles shared by several components are plain classes in `src/lib/styles/*.css`, imported by the components that use them, so a page only loads the ones it needs: `shared.css` (type roles, glass, entrances, page parts; every page, from the root layout), `code.css` (the copy and table buttons), `stepper.css` (the visualization shell), `board.css` (the visualization panels) and `media-blocks.css`. `src/lib/styles/timing.css` holds what the timing replay and the chart share. Their class names start with the file's subject (`type-small`, `glass-focus`, `board-panel`), so a scoped class with a short name can't collide with them.
- Write native CSS: nesting, `:has()`, anchor positioning, `@starting-style`. Lightning CSS minifies it in the build; `build.cssTarget` is `esnext`, so nothing is lowered.

### Layers

`src/app.html` declares the order, `reset, base, tokens, shared`, in an inline `<style>` ahead of every stylesheet, so it holds whichever loads first: in `vp dev` a page's stylesheets (`stepper.css`, say) can load before the layout's `app.css`. Component styles are not in a layer, so they win over all of these: a component's class beats a shared class on the same element, whatever the order of the classes in `class`. Where a shared style must win, give it the property itself rather than relying on order. `timing.css` is not in a layer either, as it plays the part of the two components' own styles.

### Tokens

`src/lib/styles/tokens.ts` is the one place values are defined: change a value there to change it everywhere. It is plain TypeScript, so code imports any value typed.

- Every exported object whose keys all start with `--` is a group of tokens. The Vite plugin in `tools/styles/` (`styleTokens`) turns them into custom properties on `:root` in the `tokens` layer, served as `virtual:tokens.css`, which the root layout imports. CSS reads them as `var(--text)`.
- A token is a string, or `{ default, "--phone": … }` for a value that changes with a breakpoint (the plugin writes the `@media` rule), or `registered(syntax, initial)` for one that has to transition: the plugin registers it with `@property`, always inheriting. The button stops and the sticker's peel depth and pointer position are registered; without that a custom property can't be interpolated.
- Objects without `--` keys (`palette`, `surface`, `timing`, `stack`, `stickerMotion`, `widths`) are values for TypeScript: timers, the preview images (`src/lib/server/og.ts`, drawn by `OgCard.svelte` with inline styles, render without the site's variables) and `/hi`. Tokens that CSS needs are built from them (`--image-paper` from `palette.imagePaper`, `--stack-bar` from `stack.bar`), so the two can't drift.
- `media` holds the breakpoints and feature queries as custom media: write `@media (--phone)`. The checker swaps in the query, so this works in every browser now. TypeScript reads the same queries (`media["--phone"]` for `sizes` and `matchMedia`).
- The green is written once, as `green` and `greenAt(alpha)` near the top of the file. Every token that is green is built from them.
- The site is dark only, so colours are plain values, with no `light-dark()`.
- The `code` tokens are named by Shiki: its CSS variables theme writes `color: var(--code-token-keyword)` inline. Don't rename them.
- A token can't use a variable that is set per element. A variable defined on `:root` resolves its `var()`s there, so every element would get the `:root` value. The sticker's pointer-following light is an example: the tokens hold only its colour stops, and the gradient that uses `--sticker-px` is written in `Stickers.svelte`.
- `kit` holds the tldraw kit drawing's own values, used only by `KitSteps.svelte`.

### Values set per element

A value that changes per element at runtime is a `style:` directive: `style:--reveal-delay="500ms"`, `style:--sticker-x={item.x}`, `style:inline-size={frame.width}`. Prefer setting a variable and doing the maths in CSS (`Compare.svelte` sets `--position` once and clips both images and places the handle from it).

- A variable a component sets and reads itself needs no token: `style:--slot={slot}` and `var(--slot)` in the same component.
- A variable set in one place and read in another (a shared stylesheet, another component) is a token, often in `vars` (`--edge`, `--play`, `--chars`), so the name is checked on both sides.

### Hover on another element

A hover or focus on one element that styles another:

- Inside one component, nest: `.project:is(:hover, :focus-visible) & { … }` inside `.image`.
- Across components, a global marker class: `Roll.svelte` rolls when an ancestor with the class `roll` is hovered or focused (`:global(.roll:is(:hover, :focus-visible)) &`), so a link around a `<Roll>` carries `roll`.
- A sibling: `.range:focus-visible ~ &` (`Compare.svelte`).

### Child components and `{@html}`

Svelte scopes a class to the elements a component writes itself. A class passed to a child component (`<Icon class="check" />`) or written by `{@html}` isn't scoped, so style it through a scoped parent: `.point :global(.check)`. A shared class (`glass-icon`) needs nothing.

Rendered Markdown is styled by `Prose.svelte`. The server (`src/lib/server/markdown/`) only gives each top-level block `prose-md` and its place (`prose-column`, `prose-box`, `prose-wide`, `prose-lead`), and notes the class `glass-edge`. Everything else is selected by tag inside `.prose-md` and by `data-role`. All those selectors sit in `:where()`, so they have the same specificity and the later one wins: places, then tags, then roles, then the lead and note kinds. A pseudo-class nested in them that a later rule must override goes in `:where()` too (`li`'s `:where(:not(:first-child))`, which a footnote overrides). Shiki's code blocks are styled the same way inside `Code.svelte`'s figure.

### The checks

One checker, `tools/styles/check.ts`, runs in three places:

- As a Svelte preprocessor (`styleCheck`) on every `<style>` block and the markup around it, so a problem fails `vp dev`, `vp build` and `vp run check`, and shows in the editor through the Svelte extension, at its line.
- On every `.css` file under `src/` in Vite (`styleTokens`), for `vp dev` and `vp build`.
- In `vp run lint` (`tools/styles/lint.ts`), which lists every problem in every file at once and adds the checks that need the whole project.

It rejects:

- A `var(--…)` that isn't a token, isn't declared in the same stylesheet and isn't set by a `style:` directive in the same component. Also in markup and in TypeScript strings (`"var(--sticker-ink)"`).
- A `style:--…` directive whose variable is neither a token nor read by the component's own style.
- A raw colour (a hex value, or a colour function that doesn't take a token, so `rgb(from var(--note) r g b / 0.5)` and `color-mix(in srgb, var(--glow) 18%, transparent)` are fine), and a raw font size, font family, duration (also inside `transition` and `animation`), radius, margin, padding or gap.
- A raw media query; use a custom media from `media`.
- An unknown custom media and an unknown CSS property (`known-css-properties`, the list stylelint uses).
- In lint: a token nothing uses (the `--code-token-*` ones are used by Shiki's output) and a class in a shared `.css` file that no component or module names.

Raw values are fine inside `@font-face` and `@property`, and in a `.css` file's `tokens` layer (`hi.css` keeps its own). Where a raw value is right, put `/* styles-allow-raw */` on the line above the declaration. The cases so far: the root's `font-size: 16px`, and SVG user units, which scale with the drawing.

Svelte itself warns about a selector nothing in the component matches. `vp run check` (`--compiler-warnings css_unused_selector:error`) and the build (`onwarn` in `vite.config.ts`) make that an error. A class Svelte can't see statically (`class={paint}`, `class="paint-{name}"`) counts as matching anything, so keep classes literal where you can: `class={["row", compact && "compact"]}` or `class:now`.

### Type and units

- The type roles (`type-*` in `shared.css`) are sized for a 1440px wide window: each `clamp()` reaches its maximum about there. For a new size, the `vw` value is the maximum in px divided by 14.4.
- The hero headline (`--type-display`) is sized in `cqi` of the page (`.page` in `src/routes/+layout.svelte`), so it keeps its line breaks at any width, and stops growing at `--content-width`, where the content does. Its scale is set to fill three lines with the current copy; phones get their own so "car dashboards." stays on one line. Both match the earlier `vw` sizes where the scrollbar takes no room (phones, macOS); where `scrollbar-gutter` reserves 15px the headline is about 1% smaller.
- Sticker sizes are in `em`, so a sticker scales with its font size (`--type-sticker`).
- To use a colour token at another opacity, use relative colour syntax, `rgb(from var(--note) r g b / 0.5)` (notes in `Prose.svelte`). Its result isn't a legacy colour, so a gradient through it blends in `oklab`; add `in srgb` to the gradient to blend like `rgb()` does.
- Gradient edges: a border can't be a gradient over a see-through fill. `glass-edge` draws `--edge` as a 1px ring in an `::after` over the border box, masked to the edge. Set `--edge` to any background image to use it.

### Layout

- Article text is `--type-reading` (17–21px, larger than the interface's `--type-body`), and runs at `--measure`, 31.5 of it, so lines keep their length as the size changes. A boxed block (a note, code, an embed, images in writing) is `--measure` plus `--box-pad` each side, and pads itself by `--box-pad`, so its content lines up with the text. A new boxed block needs both.
- Blocks are spaced with margins, not a grid `gap`. Each place (`prose-column`, `prose-box`, `prose-wide`) has a top margin of `--space-32`; headings, images and embeds ask for more. Neighbouring margins collapse to the larger one, so an image followed by a heading gets the image's space, not both. Gaps would add up.
- A sticker's frame sets a height from its aspect, not `aspect-ratio`: a tall logo inside would override `aspect-ratio`.
- The bottom bar is 3.3rem tall from its content and floats `--bar-offset` above the bottom. What opens over it (the contact card, the sticker book) sits at `--above-bar`, 0.45rem above its top. Pages end with `--nav-clearance` of padding so the bar never covers their last line.

### Breakpoints

All `max-width`, in `media` (`tokens.ts`): `--small` 480px, `--phone` 600px, `--article` 1600px. `/hi` has its own two, `--hi-narrow` and `--hi-wide`.

- `--article`: below 1600px the full-width images on article pages (`--article-width`, 64rem) leave no room for the side outline, so it becomes the bar under the header.

### Stacking

From the bottom, as `stack` in `tokens.ts` and the `--stack-*` tokens built from it:

- The footer (`z-index: -1`, sticky at the bottom) sits behind the page and shows as the page scrolls off it. The root (`.root` in `src/routes/+layout.svelte`) isolates, so the footer stays inside the root, not behind it.
- The page has a background and no `z-index`, so it covers the footer without making a stacking context. The sticker layer inside it can then rise over the nav.
- Header 1, the sticker layer and the reading rail 5, the nav bar 10, the skip link and a sticker being carried 20, the sticker book 10000.

### Drawings

- The compare block clips both images at the divider, not just the top one. Otherwise the before image shows through the after image's rounded, anti-aliased corners as a thin line.
- The garden stage plants (`PLANTS` in `src/lib/writing/plants.ts`) each have a `viewBox` as wide as their leaves and as tall as the tallest plant. All three stand on one baseline at one height, and only grow wider.

### One stylesheet or one per page

SvelteKit splits the CSS by route and component, so each page links only the CSS of what it renders, and the site keeps that split. Kit ignores `build.cssCodeSplit: false` (it enforces `true`); its one-file mode, `output.bundleStrategy: "single"`, also puts all the JavaScript in one file, and merging only the CSS takes a plugin that rewrites Vite's chunk metadata.

Measured in December 2026 (brotli, a fresh visit): the split sends 12KB of CSS for the home page and 7KB for `/writing`, where one file would be 16KB on every page; a case study takes 19 requests and 17KB instead of one file's 16KB, and home, writing and a case study in one visit add up to 21KB instead of 16KB. Lighthouse couldn't tell them apart. The split costs nothing to keep and grows only on the pages that use a new embed; one file would grow on every page.
