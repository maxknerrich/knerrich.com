# Lint rules

`pnpm lint` rejects comments (in scripts, markup, CSS, SVG and Markdown; a file listed in `tools/comments-baseline.json` may keep that many and no more, and must lower its entry when it has fewer), and every style problem in every `.svelte` and `.css` file at once, naming file, line and column:

- A token that doesn't exist (`var(--txt)`), in CSS, markup or a TypeScript string, and a `style:--…` variable nothing reads.
- A raw colour, font size, font family, duration, radius, margin, padding or gap where a token belongs, and a raw media query.
- An unknown CSS property.
- A token nothing uses, and a class in a shared `.css` file nothing uses.

`pnpm check` and the build fail on the same style problems in `<style>` blocks, and on a selector that matches nothing in its component. The editor shows them through the Svelte extension.
