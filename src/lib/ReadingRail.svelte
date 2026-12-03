<script lang="ts">
  import type { Attachment } from "svelte/attachments";
  import Icon from "#lib/icons/Icon.svelte";
  import pixelExpand from "#lib/icons/pixel-expand.svg?raw";

  let { sections, minutes }: { sections: { id: string; label: string; depth: number }[]; minutes: number } = $props();

  let activeSection = $state<string>();
  let progress = $state(0);
  let barOpen = $state(false);

  const current = $derived(sections.find(({ id }) => id === activeSection) ?? sections[0]);
  const time = $derived(
    progress < 0.02
      ? `${minutes} min read`
      : progress >= 1
        ? "Finished"
        : `${Math.ceil(minutes * (1 - progress))} min left`,
  );

  function measure() {
    const readingLine = Math.max(144, window.innerHeight * 0.25);
    const tops = sections.map(({ id }) => ({ id, top: document.getElementById(id)?.getBoundingClientRect().top }));
    const page = document.documentElement;
    const atEnd = Math.ceil(window.scrollY + window.innerHeight) >= page.scrollHeight - 2;
    activeSection = atEnd
      ? sections.at(-1)?.id
      : (tops.find(({ top }) => top !== undefined && top >= -1 && top <= readingLine) ??
          tops.findLast(({ top }) => top !== undefined && top < -1) ??
          tops[0])?.id;

    const main = document.getElementById("main")?.getBoundingClientRect();
    const scrollable = main ? main.height - window.innerHeight : 0;
    progress = atEnd || !main ? 1 : scrollable > 0 ? Math.min(1, Math.max(0, -main.top / scrollable)) : 1;
  }

  let frame = 0;
  function schedule() {
    frame ||= requestAnimationFrame(() => {
      frame = 0;
      measure();
    });
  }

  const track: Attachment = () => {
    measure();
    return () => cancelAnimationFrame(frame);
  };

  function closeOnEscape(event: KeyboardEvent) {
    if (event.key === "Escape" && barOpen) barOpen = false;
  }
</script>

<svelte:window onscroll={schedule} onresize={schedule} onkeydown={closeOnEscape} />

{#snippet contents(inBar: boolean)}
  <ol class={["site-plain-list", !inBar && "rail-list"]}>
    {#each sections as section (section.id)}
      {@const isCurrent = section.id === current?.id}
      {@const isSub = section.depth > 2}
      <li>
        <a
          class={["link", inBar && "bar-link", isSub && "sub", isCurrent && "current-link", "glass-focus"]}
          href={`#${section.id}`}
          aria-current={isCurrent ? "location" : undefined}
          title={section.label}
          onclick={() => (barOpen = false)}
        >
          {section.label}
        </a>
      </li>
    {/each}
  </ol>
{/snippet}

<nav {@attach track} class="nav fade" style:--reveal-delay="120ms" aria-label="Table of contents">
  <span class="track" aria-hidden="true">
    <span class="fill" style:transform="scaleY({progress})"></span>
  </span>
  <div class="body">
    <p class="time">{time}</p>
    <div class="fold closing" aria-hidden="true">
      <p class="folded current">{current?.label}</p>
    </div>
    <div class="fold opening">
      <div class="folded">
        {@render contents(false)}
      </div>
    </div>
  </div>
</nav>

<nav class="bar" aria-label="Table of contents">
  <details bind:open={barOpen}>
    <summary class="summary glass-focus">
      <span class="summary-label">{current?.label}</span>
      <span class="summary-time">{time}</span>
      <Icon svg={pixelExpand} class={["chevron", barOpen && "chevron-open"]} />
    </summary>
    <div class="panel">
      {@render contents(true)}
    </div>
  </details>
  <span class="line" style:transform="scaleX({progress})" aria-hidden="true"></span>
</nav>

<style>
  .nav {
    display: flex;
    position: fixed;
    z-index: 5;
    inset-inline-start: var(--space-32);
    inset-block-start: 50%;
    transform: translateY(-50%);
    gap: var(--space-16);
    max-inline-size: calc(13rem + var(--space-32));
    color: var(--text-muted);
    font-size: var(--type-small);
    line-height: 1.3;
    letter-spacing: -0.02em;

    @media (--article) {
      display: none;
    }
  }

  .fade {
    animation-name: none;
    animation-duration: var(--duration-entrance);
    animation-delay: calc(var(--reveal-delay) * var(--entrance-delay-scale));
    animation-timing-function: ease;
    animation-fill-mode: backwards;

    @media (--motion) {
      animation-name: fade-in;
    }
  }

  .track {
    position: relative;
    flex-shrink: 0;
    inline-size: var(--rail-width);
    min-block-size: 6rem;
    border-radius: var(--rail-width);
    background-color: var(--hairline);
    overflow: hidden;
  }

  .fill {
    position: absolute;
    inset: 0;
    background-color: var(--glow);
    box-shadow: var(--dot-glow);
    transform-origin: top;
    opacity: 0.6;
    transition-property: none;
    transition-duration: var(--duration-slow);
    transition-timing-function: var(--ease-out);

    .nav:is(:hover, :focus-within) & {
      opacity: 1;
    }

    @media (--motion) {
      transition-property: opacity;
    }
  }

  .body {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: var(--space-4);
    min-inline-size: 0;
  }

  .time {
    font-variant-numeric: tabular-nums;
  }

  .fold {
    display: grid;
    transition-property: none;
    transition-duration: var(--duration-slow);
    transition-timing-function: var(--ease-out);

    @media (--motion) {
      transition-property: grid-template-rows, opacity;
    }
  }

  .closing {
    grid-template-rows: 1fr;
    opacity: 1;

    .nav:is(:hover, :focus-within) & {
      grid-template-rows: 0fr;
      opacity: 0;
    }
  }

  .opening {
    grid-template-rows: 0fr;
    opacity: 0;

    .nav:is(:hover, :focus-within) & {
      grid-template-rows: 1fr;
      opacity: 1;
    }
  }

  .folded {
    min-block-size: 0;
    overflow: hidden;
  }

  .current {
    color: var(--text-secondary);
    font-family: var(--font-pixel);
  }

  .bar {
    display: none;
    position: sticky;
    z-index: 5;
    inset-block-start: 0;
    margin-inline: calc(-1 * var(--page-margin));
    background-color: var(--night);
    border-block-end-width: 1px;
    border-block-end-style: solid;
    border-block-end-color: var(--hairline);
    font-family: var(--font-pixel);
    font-size: var(--type-small);
    line-height: 1.3;

    @media (--article) {
      display: block;
    }
  }

  .summary {
    display: flex;
    align-items: center;
    gap: var(--space-12);
    block-size: var(--outline-bar-height);
    padding-inline: var(--page-margin);
    list-style: none;
    cursor: pointer;
    color: var(--text-secondary);

    &::-webkit-details-marker {
      display: none;
    }
  }

  .summary-label {
    flex-grow: 1;
    min-inline-size: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--text);
  }

  .summary-time {
    flex-shrink: 0;
    color: var(--text-muted);
    font-variant-numeric: tabular-nums;
  }

  .summary :global(.chevron) {
    flex-shrink: 0;
    inline-size: var(--space-12);
    block-size: var(--space-12);
    color: var(--text-muted);
    transition-property: none;
    transition-duration: var(--duration-slow);
    transition-timing-function: var(--ease-out);

    @media (--motion) {
      transition-property: rotate;
    }
  }

  .summary :global(.chevron-open) {
    rotate: 180deg;
  }

  .panel {
    position: absolute;
    inset-inline: 0;
    inset-block-start: 100%;
    max-block-size: 70dvh;
    overflow-y: auto;
    overscroll-behavior: contain;
    padding-block: var(--space-8);
    padding-inline: calc(var(--page-margin) - var(--space-12));
    background-color: var(--night);
    border-block-end-width: 1px;
    border-block-end-style: solid;
    border-block-end-color: var(--hairline);
    box-shadow: var(--nav-shadow);
  }

  .line {
    position: absolute;
    inset-inline: 0;
    inset-block-end: -1px;
    block-size: var(--rail-width);
    background-color: var(--glow);
    box-shadow: var(--dot-glow);
    transform-origin: left;
    pointer-events: none;
  }

  .rail-list {
    padding-block: var(--space-4);
  }

  .link {
    display: block;
    padding-block: var(--space-4);
    padding-inline: var(--space-12);
    margin-inline: calc(-1 * var(--space-12));
    border-radius: var(--radius-sm);
    color: var(--text-muted);
    text-decoration: none;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    transition-property: none;
    transition-duration: var(--duration-base);

    &:hover {
      color: var(--text);
    }

    @media (--motion) {
      transition-property: color, box-shadow;
    }
  }

  .bar-link {
    padding-block: var(--space-10);
    margin-inline: 0;
  }

  .sub {
    padding-inline-start: calc(var(--space-12) + var(--rail-indent));
  }

  .current-link {
    color: var(--text);
  }
</style>
