<script lang="ts">
  import "#lib/styles/media-blocks.css";
  import type { Attachment } from "svelte/attachments";
  import { on } from "svelte/events";
  import Icon from "#lib/icons/Icon.svelte";
  import dragHandle from "#lib/icons/drag-handle.svg?raw";
  import type { EmbedProps } from "./props";

  let {
    before,
    after,
    alt,
    beforeLabel = "Before",
    afterLabel = "After",
    caption,
    width,
    height,
    sources = { before: {}, after: {} },
    sizes,
  }: EmbedProps<"compare"> & {
    width?: number;
    height?: number;
    sources?: { before: Record<string, string>; after: Record<string, string> };
    sizes?: string;
  } = $props();

  let position = $state(50);

  const clamp = (value: number) => Math.min(100, Math.max(0, value));

  const KEYS: Partial<Record<string, number>> = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 };

  function onkeydown(event: KeyboardEvent) {
    const direction = KEYS[event.key];
    if (!direction) return;
    event.preventDefault();
    position = clamp(position + direction * (event.shiftKey ? 10 : 2));
  }

  const scrub: Attachment<HTMLElement> = (node) => {
    const follow = (event: PointerEvent) => {
      const { left, width } = node.getBoundingClientRect();
      position = clamp(((event.clientX - left) / width) * 100);
    };
    const stops = [
      on(node, "pointerdown", (event) => {
        if (event.button !== 0) return;
        node.setPointerCapture(event.pointerId);
        follow(event);
      }),
      on(node, "pointermove", (event) => {
        if (node.hasPointerCapture(event.pointerId)) follow(event);
      }),
    ];
    return () => stops.forEach((stop) => stop());
  };

  const atEnd = $derived(position <= 0 || position >= 100);
  const valueText = $derived(`${Math.round(position)}% ${beforeLabel}, ${100 - Math.round(position)}% ${afterLabel}`);
</script>

{#snippet formats(srcsets: Record<string, string>)}
  {#each Object.entries(srcsets) as [format, srcset] (format)}
    <source {srcset} {sizes} type={`image/${format}`} />
  {/each}
{/snippet}

<figure>
  <div {@attach scrub} class="frame" style:--position={position}>
    <picture class="picture">
      {@render formats(sources.before)}
      <img
        class="before"
        style:aspect-ratio={width && height ? `${width} / ${height}` : undefined}
        src={before}
        {alt}
        {width}
        {height}
        loading="lazy"
        decoding="async"
      />
    </picture>
    <picture class="picture">
      {@render formats(sources.after)}
      <img
        class="after"
        src={after}
        alt=""
        loading="lazy"
        decoding="async"
      />
    </picture>
    <span class="media-block-frosted label label-before" aria-hidden="true">{beforeLabel}</span>
    <span class="media-block-frosted label label-after" aria-hidden="true">{afterLabel}</span>
    <input
      class="media-block-invisible-range range"
      type="range"
      min="0"
      max="100"
      step="any"
      bind:value={position}
      aria-label={`Compare ${beforeLabel} and ${afterLabel}: ${alt}`}
      aria-valuetext={valueText}
      {onkeydown}
    />
    <span class={["divider", atEnd && "divider-at-end"]}></span>
    <span class="media-block-round-control handle">
      <Icon svg={dragHandle} class="media-block-icon" />
    </span>
  </div>
  {#if caption}
    <figcaption class="media-block-caption">{caption}</figcaption>
  {/if}
</figure>

<style>
  .frame {
    position: relative;
    overflow: hidden;
    isolation: isolate;
    border-radius: var(--radius-card);
    background-color: var(--night);
    user-select: none;
    cursor: ew-resize;
    touch-action: pan-y;
  }

  .picture {
    display: contents;
  }

  .before {
    clip-path: inset(0 calc(100% - var(--position) * 1%) 0 0);
    display: block;
    inline-size: 100%;
    block-size: auto;
    pointer-events: none;
  }

  .after {
    clip-path: inset(0 0 0 calc(var(--position) * 1%));
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    object-fit: cover;
    pointer-events: none;
  }

  .range {
    pointer-events: none;
  }

  .divider {
    inset-inline-start: calc(var(--position) * 1%);
    position: absolute;
    inset-block: 0;
    z-index: 1;
    inline-size: 2px;
    translate: -50% 0;
    background-color: var(--media-handle);
    box-shadow: var(--media-handle-shadow);
    pointer-events: none;
    transition-property: none;
    transition-duration: var(--duration-base);

    @media (--motion) {
      transition-property: opacity;
    }
  }

  .divider-at-end {
    opacity: 0;
  }

  .handle {
    inset-inline-start: calc(var(--position) * 1%);
    position: absolute;
    inset-block-start: 50%;
    z-index: 1;
    translate: -50% -50%;
    border-width: 2px;
    border-style: solid;
    border-color: var(--media-handle);
    pointer-events: none;
    box-shadow: var(--media-handle-shadow);
    transition-property: none;
    transition-duration: var(--duration-base);

    .range:focus-visible ~ & {
      box-shadow: var(--focus-glow);
    }

    @media (--motion) {
      transition-property: box-shadow;
    }
  }

  .label {
    position: absolute;
    inset-block-start: var(--space-12);
    padding-block: var(--space-4);
    padding-inline: var(--space-10);
    border-radius: var(--radius-pill);
    color: var(--text);
    font-size: var(--type-small);
    line-height: 1.3;
    pointer-events: none;
  }

  .label-before {
    inset-inline-start: var(--space-12);
  }

  .label-after {
    inset-inline-end: var(--space-12);
  }
</style>
