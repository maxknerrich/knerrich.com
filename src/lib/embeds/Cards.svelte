<script lang="ts">
  import Icon from "#lib/icons/Icon.svelte";
  import { isIconName, sources } from "#lib/icons/glyphs.ts";
  import type { EmbedProps } from "./props";

  let { items }: EmbedProps<"cards"> = $props();
</script>

<ul class="grid">
  {#each items as { title, text, icon, wide } (title)}
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <li tabindex={text ? 0 : undefined} class={["tile", wide && "wide", "glass-focus"]}>
      {#if icon && isIconName(icon)}<span class="mark"><Icon svg={sources[icon]} class="icon" /></span>{/if}
      <p class="title">{title}</p>
      {#if text}
        <p class="text">{text}</p>
      {/if}
    </li>
  {/each}
</ul>

<style>
  .grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--space-12);
    padding: 0;
    list-style: none;

    @media (--phone) {
      grid-template-columns: minmax(0, 1fr);
    }
  }

  .tile {
    display: flex;
    flex-direction: column;
    gap: var(--space-12);
    min-block-size: 10rem;
    padding: var(--space-24);
    border-width: 1px;
    border-style: solid;
    border-color: var(--hairline);
    border-radius: var(--radius-card);
    outline: none;
    transition-property: none;
    transition-duration: var(--duration-slow);

    @media (--phone) {
      min-block-size: auto;
    }

    &:hover {
      border-color: var(--text-dim);
    }

    @media (--motion) {
      transition-property: border-color;
    }
  }

  .wide {
    grid-column-end: span 2;

    @media (--phone) {
      grid-column-end: auto;
    }
  }

  .mark :global(.icon) {
    inline-size: 1.5rem;
    block-size: 1.5rem;
  }

  .mark {
    display: flex;
    margin-block-end: auto;
    color: var(--text-muted);
    transition-property: none;
    transition-duration: var(--duration-slow);

    .tile:is(:hover, :focus-visible) & {
      color: var(--glow);
    }

    @media (--motion) {
      transition-property: color;
    }
  }

  .title {
    padding-block-start: var(--space-24);
    font-size: var(--type-body);
    font-weight: 500;
    line-height: 1.25;
    letter-spacing: -0.02em;
    color: var(--text);
    text-wrap: balance;
  }

  .text {
    opacity: 1;
    translate: 0 0;
    transition-property: none;
    transition-duration: var(--duration-slow);
    transition-timing-function: var(--ease-out);
    font-size: var(--type-small);
    line-height: 1.45;
    color: var(--text-secondary);
    text-wrap: pretty;

    @media (--hover) {
      opacity: 0;
      translate: 0 var(--space-4);
    }

    @media (--hover) {
      .tile:hover & {
        opacity: 1;
        translate: 0 0;
      }
    }

    @media (--hover) {
      .tile:focus-visible & {
        opacity: 1;
        translate: 0 0;
      }
    }

    @media (--motion) {
      transition-property: opacity, translate;
    }
  }
</style>
