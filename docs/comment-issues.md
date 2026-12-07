# Comment issues

Temporary. Each entry is a comment that let a workaround through. The comment is deleted (or, where deleting it breaks the build, counted in `tools/comments-baseline.json`); the fix is open. Delete an entry when its fix lands, and this file when it is empty.

## 1. Stepper controls listen for keys on a plain `div`

`src/lib/Stepper.svelte`, the `stepper-controls` group. A `svelte-ignore a11y_interactive_supports_focus, a11y_no_noninteractive_element_interactions` hid that `onkeydown` sits on a `div role="group"` that can't take focus, so the arrow keys only work while one of its buttons has focus, and nothing tells a screen reader the group takes keys.

Fix: put the key handling where focus is (the buttons, or a focusable element that owns the steps), or make the group a proper widget. `vp run check` must show no warning for the file.

## 2. Card tiles take focus without being interactive

`src/lib/embeds/Cards.svelte`, the `tile` `li`. A `svelte-ignore a11y_no_noninteractive_tabindex` hid `tabindex="0"` on a list item that has text, there so keyboard users can reach the hover state that shows the text. A focus stop that does nothing is noise for keyboard and screen reader users.

Fix: show the text without needing focus (for keyboard and touch), or make the tile a real control (`button` with `aria-expanded`, or `details`/`summary`). `vp run check` must show no warning for the file.

## 3. Root font size is a raw value behind `styles-allow-raw`

`src/app.css` and `src/lib/hi/hi.css`, `html { font-size: 16px }`, each behind `/* styles-allow-raw */`, the only uses of that escape hatch. Setting the root in px also overrides the reader's browser font size.

Fix: drop the declaration or take it from a token, so neither file needs the escape hatch, and then remove `styles-allow-raw` from `tools/styles/check.ts` and `docs/styling.md`. Both entries in `tools/comments-baseline.json` go with it.
