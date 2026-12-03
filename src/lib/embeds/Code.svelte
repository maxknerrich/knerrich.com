<script lang="ts">
  import "#lib/styles/code.css";
  import Icon from "#lib/icons/Icon.svelte";
  import pixelCopied from "#lib/icons/pixel-copied.svg?raw";
  import pixelCopy from "#lib/icons/pixel-copy.svg?raw";
  import type { CodeBlock } from "#lib/server/markdown/code.ts";

  let { block }: { block: CodeBlock } = $props();

  let copied = $state(false);
  let reset: ReturnType<typeof setTimeout> | undefined;

  async function copy() {
    await navigator.clipboard.writeText(block.text);
    copied = true;
    clearTimeout(reset);
    reset = setTimeout(() => (copied = false), 2000);
  }

  $effect(() => () => clearTimeout(reset));
</script>

<figure class="glass-edge glass-card figure">
  {#if block.title}
    <figcaption class="title">{block.title}</figcaption>
  {/if}
  <div class="actions">
    <button
      type="button"
      aria-label={block.title ? `Copy ${block.title}` : "Copy code"}
      title="Copy"
      onclick={copy}
      class={["code-button", copied && "code-on", "glass-focus"]}
    >
      <Icon svg={copied ? pixelCopied : pixelCopy} class="code-icon" />
    </button>
  </div>
  {@html block.html}
  <span role="status" class="visually-hidden">{copied ? "Copied to clipboard" : ""}</span>
</figure>

<style>
  .figure {
    position: relative;
  }

  .title {
    padding-block-start: var(--space-16);
    padding-inline: var(--box-pad);
    padding-inline-end: calc(var(--box-pad) + var(--space-64));
    color: var(--text-muted);
    font-family: var(--font-pixel);
    font-size: var(--type-small);
    letter-spacing: 0.04em;
    text-transform: uppercase;
    overflow-wrap: anywhere;
  }

  .actions {
    position: absolute;
    z-index: 1;
    inset-block-start: var(--space-8);
    inset-inline-end: var(--space-8);
    display: flex;
    gap: var(--space-4);
    opacity: 0;
    transition-property: none;
    transition-duration: var(--duration-base);

    @media (--motion) {
      transition-property: opacity;
    }

    .figure:is(:hover, :focus-within) & {
      opacity: 1;
    }

    @media (--no-hover) {
      opacity: 1;
    }

    @media (--no-script) {
      display: none;
    }
  }

  .figure :global {
    pre {
      padding-block: var(--space-16);
      border-radius: inherit;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
      color: var(--code-foreground);
      font-family: var(--font-mono);
      font-size: var(--code-size);
      line-height: 1.7;
      tab-size: 2;
    }

    pre > code {
      display: block;
      font-family: inherit;
    }

    [data-line] {
      position: relative;
      display: block;
      min-block-size: 1lh;
      padding-inline-start: calc(var(--box-pad) + var(--code-gutter-width));
      padding-inline-end: var(--box-pad);

      &::before {
        content: attr(data-line) "   " / "";
        position: absolute;
        inset-inline-start: var(--box-pad);
        inline-size: var(--code-gutter-width);
        color: var(--code-gutter);
        text-align: end;
        user-select: none;
      }
    }
  }
</style>
