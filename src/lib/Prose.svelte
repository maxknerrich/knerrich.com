<script module lang="ts">
  import type { Attachment } from "svelte/attachments";
  import { on } from "svelte/events";
  import { keycap, warm } from "#lib/sound.svelte.ts";

  const keycaps: Attachment = (root) =>
    on(root, "pointerdown", (event) => {
      if (!(event.target instanceof Element) || !event.target.closest("kbd")) return;
      warm();
      keycap();
    });

  const headingLinks: Attachment = (root) =>
    on(root, "click", async (event) => {
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[data-role="heading-link"]') : null;
      if (!link) return;
      event.preventDefault();
      history.replaceState(history.state, "", link.hash);
      try {
        await navigator.clipboard.writeText(link.href);
      } catch {
        return;
      }
      link.dataset.copied = "";
      link.title = "Copied";
      setTimeout(() => {
        delete link.dataset.copied;
        link.title = "Copy link";
      }, 1500);
    });
</script>

<script lang="ts">
  import Code from "#lib/embeds/Code.svelte";
  import { embedFor } from "#lib/embeds/index.ts";
  import GalleryDialog, { Gallery } from "#lib/Gallery.svelte";
  import type { Block } from "#lib/server/markdown/index.ts";

  let { blocks }: { blocks: Block[] } = $props();
  const gallery = new Gallery();
</script>

{#key blocks}
  <div {@attach gallery.attach} {@attach keycaps} {@attach headingLinks} class="prose">
    {#each blocks as block, index (index)}
      {#if block.kind === "html"}
        {@html block.html}
      {:else if block.kind === "code"}
        <div class="prose-box">
          <Code {block} />
        </div>
      {:else}
        {@const { Embed, props } = embedFor(block)}
        <div class={[block.wide ? "prose-wide" : "prose-box", "prose-media"]} data-embed={block.name}>
          <Embed {...props} />
        </div>
      {/if}
    {/each}
  </div>
{/key}

<GalleryDialog {gallery} />

<style>
  .prose {
    color: var(--text-secondary);
    font-size: var(--type-reading);
    line-height: 1.65;
    letter-spacing: -0.01em;
    overflow-wrap: anywhere;
  }

  .prose :global {
    :where(.prose-column, .prose-box, .prose-wide) {
      margin-block-start: var(--space-32);

      &:first-child {
        margin-block-start: 0;
      }
    }

    :where(.prose-column) {
      max-inline-size: var(--measure);
      margin-inline: auto;
    }

    :where(.prose-box) {
      max-inline-size: calc(var(--measure) + 2 * var(--box-pad));
      margin-inline: auto;
    }

    :where(.prose-media) {
      margin-block: var(--media-space);
    }

    :where(.prose-md, .prose-md *):where(h1, h2, h3, h4) {
      color: var(--text);
      font-size: var(--type-h3);
      line-height: 1.2;
      letter-spacing: -0.03em;
      margin-block-start: var(--space-64);
      scroll-margin-block-start: var(--scroll-offset);

      &:first-child {
        margin-block-start: 0;
      }
    }

    :where(.prose-md, .prose-md *):where(a) {
      color: var(--text);

      &:hover {
        color: var(--glow);
      }
    }

    :where(.prose-md, .prose-md *):where(strong) {
      color: var(--text);
    }

    :where(.prose-md, .prose-md *):where(figure) {
      margin-block: var(--media-space);

      &:has(> figcaption) {
        margin-block-end: var(--space-32);
      }
    }

    :where(.prose-md, .prose-md *):where(picture) {
      display: block;
    }

    :where(.prose-md, .prose-md *):where(img) {
      display: block;
      inline-size: 100%;
      block-size: auto;
      border-radius: var(--radius-card);
      background-color: var(--image-paper);
    }

    :where(.prose-md, .prose-md *):where(figcaption) {
      max-inline-size: var(--measure);
      margin-inline: auto;
      margin-block-start: var(--space-16);
      color: var(--text-muted);
      font-size: var(--type-small);
    }

    :where(.prose-md, .prose-md *):where(ul, ol) {
      padding-inline-start: var(--space-24);
    }

    :where(.prose-md, .prose-md *):where(li) {
      padding-inline-start: var(--space-4);
      margin-block-start: 0;

      &:where(:not(:first-child)) {
        margin-block-start: var(--space-8);
      }

      &::marker {
        color: var(--text-muted);
      }
    }

    :where(.prose-md, .prose-md *):where(blockquote) {
      margin-inline-end: 0;
      padding-inline-start: var(--space-16);
      border-inline-start: 1px solid var(--hairline);
      color: var(--text-muted);
    }

    :where(.prose-md, .prose-md *):where(code) {
      padding-inline: var(--space-4);
      border-radius: var(--radius-xs);
      background-color: var(--chip-fill);
      color: var(--text);
      font-family: var(--font-mono);
      font-size: var(--type-code);
    }

    :where(.prose-md, .prose-md *):where(kbd) {
      display: inline-block;
      min-inline-size: 1.9em;
      padding-inline: var(--space-4);
      border-radius: var(--radius-sm);
      background-image: var(--key-fill);
      box-shadow: var(--key-shadow);
      color: var(--text);
      font-family: inherit;
      font-size: var(--type-key);
      line-height: 1.8;
      text-align: center;
      vertical-align: 0.1em;
      cursor: pointer;
      user-select: none;
      translate: 0 0;
      transition-property: none;
      transition-duration: var(--duration-tap);

      &:active {
        box-shadow: var(--key-pressed-shadow);
        translate: 0 1px;
      }

      @media (--motion) {
        transition-property: translate, box-shadow;
      }
    }

    :where(.prose-md, .prose-md *):where(sup) {
      line-height: 0;
    }

    :where([data-role="note"]) {
      position: relative;
      display: grid;
      row-gap: var(--space-12);
      padding-block: var(--space-16);
      padding-inline: var(--box-pad);
      border-radius: var(--radius-card);
      background-image:
        radial-gradient(circle at 0 0 in srgb, rgb(from var(--note) r g b / 0.09), transparent 60%),
        var(--card-fill);
      --edge: radial-gradient(
        circle at 0 0 in srgb,
        rgb(from var(--note) r g b / 0.6),
        rgb(from var(--note) r g b / 0.08) 45%,
        var(--hairline) 70%
      );

      &::before {
        content: "";
        position: absolute;
        inset: 0;
        z-index: -1;
        border-radius: inherit;
        background-image: repeating-linear-gradient(
          135deg in srgb,
          rgb(from var(--note) r g b / 0.14) 0 1px,
          transparent 1px 7px
        );
        mask-image: var(--note-fade);
        pointer-events: none;
      }
    }

    :where([data-role="note-title"]) {
      display: flex;
      align-items: center;
      gap: var(--space-8);
      color: var(--note);
    }

    :where([data-role="note-icon"]) {
      flex-shrink: 0;
      inline-size: 1.1em;
      block-size: 1.1em;
    }

    :where([data-role="footnote-ref"], [data-role="footnote-number"], [data-role="step"]) {
      display: inline-block;
      min-inline-size: 1.6em;
      padding-inline: var(--space-4);
      border-radius: var(--radius-pill);
      font-size: var(--type-chip);
      line-height: 1.6;
      letter-spacing: 0;
      font-variant-numeric: tabular-nums;
      text-align: center;
      text-decoration: none;
      background-color: var(--chip-fill);
      color: var(--text-secondary);
      transition-property: none;
      transition-duration: var(--duration-base);
      transition-timing-function: ease;

      @media (--motion) {
        transition-property: color, background-color;
      }

      &:is(:hover, :focus-visible) {
        background-color: var(--glow-surface);
        color: var(--glow);
      }
    }

    :where([data-role="footnote-ref"]) {
      margin-inline-start: var(--space-2);
      scroll-margin-block-start: var(--scroll-offset);
    }

    :where([data-role="step"]) {
      padding-inline: var(--space-8);
      font-size: var(--type-small);
      color: var(--text);

      &[aria-current] {
        background-color: var(--glow);
        color: var(--night);
      }
    }

    :where([data-role="footnotes"]) {
      margin-block-start: var(--space-64);
      padding-block-start: var(--space-24);
      border-block-start: 1px solid var(--hairline);
      color: var(--text-muted);
      font-size: var(--type-small);
    }

    :where([data-role="footnote-list"]) {
      display: grid;
      row-gap: var(--space-12);
      padding-inline-start: 0;
      list-style: none;
    }

    :where([data-role="footnote"]) {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr);
      column-gap: var(--space-12);
      align-items: baseline;
      margin-block-start: 0;
      padding-inline-start: 0;
      scroll-margin-block-start: var(--scroll-offset);

      &:target {
        color: var(--text-secondary);
      }
    }

    :where([data-role="heading-link"]) {
      display: inline-grid;
      place-items: center;
      inline-size: 1.5rem;
      block-size: 1.5rem;
      margin-inline-start: var(--space-8);
      vertical-align: middle;
      border-radius: var(--radius-md);
      color: var(--text-muted);
      text-decoration: none;
      opacity: 0;
      transition-property: none;
      transition-duration: var(--duration-base);

      @media (--motion) {
        transition-property: opacity, color;
      }

      &:hover {
        color: var(--text);
      }

      :where(h2, h3, h4):hover > &,
      &:focus-visible {
        opacity: 1;
      }

      &[data-copied] {
        color: var(--glow);
        opacity: 1;
      }
    }

    :where([data-role="keys"]) {
      display: inline-flex;
      gap: var(--space-2);
      margin-inline: var(--space-4);
    }

    :where([data-role="key-icon"]) {
      display: inline-block;
      inline-size: 1em;
      block-size: 1em;
      vertical-align: -0.125em;
    }

    :where([data-role="gallery-list"]) {
      display: flex;
      gap: var(--space-16);
      padding-inline-start: 0;
      padding-block-end: var(--space-12);
      list-style: none;
      overflow-x: auto;
      overscroll-behavior-x: contain;
      scroll-snap-type: x mandatory;
      scrollbar-width: thin;
      scrollbar-color: var(--hairline) transparent;
    }

    :where([data-role="gallery-item"]) {
      flex-shrink: 0;
      inline-size: min(var(--gallery-item), 75vw);
      padding-inline-start: 0;
      margin-block-start: 0;
      scroll-snap-align: start;
    }

    :where([data-role="gallery-figure"]) {
      margin-block: 0;
    }

    :where([data-role="gallery-image"]) {
      aspect-ratio: 16 / 9;
      object-fit: contain;
    }

    :where([data-role="gallery-label"]) {
      margin-block-start: var(--space-8);
      text-align: center;
    }

    :where(.prose-lead) {
      color: var(--text);
      font-size: var(--type-lead);
      line-height: 1.3;
      letter-spacing: -0.03em;
      margin-block-end: var(--space-48);
    }

    :where([data-role="note"] > *) {
      margin-block: 0;
    }

    :where([data-role="key-name"]) {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }

    :where([data-kind="note"]) {
      --note: var(--note-green);
    }

    :where([data-kind="tip"]) {
      --note: var(--note-blue);
    }

    :where([data-kind="important"]) {
      --note: var(--note-purple);
    }

    :where([data-kind="warning"]) {
      --note: var(--note-amber);
    }

    :where([data-kind="caution"]) {
      --note: var(--note-red);
    }
  }
</style>
