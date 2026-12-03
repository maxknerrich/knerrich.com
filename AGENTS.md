# Knerrich.com

Personal website and portfolio of Max Knerrich. SvelteKit, prerendered with `adapter-static`. There is no CMS and no database. Content is Markdown in this repo; how to write it is in `docs/content.md`.

## Verifying

- Check visual changes in a real browser, on mobile width too.

## Documentation

- No code comments: lint bans them. Don't document what the code already shows; a reason the code can't show goes in `docs/`.
- `docs/`: `content.md` (writing content), `build.md` (build, checks, content mapper), `styling.md`, `motion.md`, `accessibility.md`, `embeds.md`, `stickers.md`, `Icons.md`, `hi.md` (the `/hi` links page). Read the one for the area you change.
- `docs/map/`: what every feature does and what proves it works, by topic. A change to a feature is done when every line of its file holds; keep the file in sync with the feature.

## Code

- Browser code imports only types from modules that use Effect (`src/lib/embeds/props.ts`, the frontmatter and syntax schemas), so Effect stays out of the client bundle.

## Plans and work artifacts

Don't commit plans, research notes or scratch files. Keep them outside the worktree. A merged PR is the record of the work.

# Styling

Styles are Svelte `<style>` blocks, scoped by Svelte, in plain modern CSS. Every value comes from the tokens in `src/lib/styles/tokens.ts` (TypeScript, the one source): write `var(--text)` and `@media (--phone)`, never a raw colour, size, duration, radius or spacing, and never a raw media query. A checker enforces it in the editor, `vp run check`, `vp run lint` and the build, and an unused selector or token fails too. Styles shared by several components are classes in `src/lib/styles/*.css`. `src/app.css` holds the globals (layer order, fonts, reset, element defaults). How it all fits, and what to do for runtime values, hover across components and child components, is in `docs/styling.md`.
