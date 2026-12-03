<script lang="ts" module>
  import { prefersReducedMotion } from "svelte/motion";

  class Clock {
    elapsed = $state(0);
    started = $state(false);
    #end: () => number;
    #frame = 0;

    constructor(end: () => number) {
      this.#end = end;
    }

    run() {
      cancelAnimationFrame(this.#frame);
      this.started = true;
      if (prefersReducedMotion.current) {
        this.elapsed = this.#end();
        return;
      }
      this.elapsed = 0;
      const start = performance.now();
      const tick = (now: number) => {
        this.elapsed = Math.min(now - start, this.#end());
        if (this.elapsed < this.#end()) this.#frame = requestAnimationFrame(tick);
      };
      this.#frame = requestAnimationFrame(tick);
    }

    stop() {
      cancelAnimationFrame(this.#frame);
    }
  }

  const TITLES = ["Login fails on iOS", "Dark mode", "Export as CSV", "Slow search"];
  const RENAMED = "Dark mode in settings";
  const BARS = ["72%", "54%", "81%", "46%", "63%", "58%"];
  const LISTED = 6;
  const SPINNER_AFTER = 100;
</script>

<script lang="ts">
  import "#lib/styles/timing.css";
  import "#lib/styles/stepper.css";
  import "#lib/styles/code.css";
  import type { Attachment } from "svelte/attachments";
  import Icon from "#lib/icons/Icon.svelte";
  import pixelLaptop from "#lib/icons/pixel-laptop.svg?raw";
  import pixelReplay from "#lib/icons/pixel-replay.svg?raw";
  import table from "#lib/icons/table.svg?raw";
  import { step as stepSound, warm } from "#lib/sound.svelte.ts";
  import type { EmbedProps } from "./props";

  let { title, series, rows, marker, caption }: EmbedProps<"timing"> = $props();
  const uid = $props.id();

  let selected = $state(0);
  let showTable = $state(false);
  const row = $derived(rows[selected] ?? rows[0]);
  const clock = new Clock(() => Math.max(...(row?.values ?? [0])));

  const ms = (value: number) =>
    value >= 1000
      ? `${(value / 1000).toFixed(2)} s`
      : `${value < 100 && !Number.isInteger(value) ? value.toFixed(1) : Math.round(value)} ms`;

  const startInView: Attachment<HTMLElement> = (element) => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        clock.run();
        observer.disconnect();
      },
      { threshold: 0.5 },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      clock.stop();
    };
  };

  function choose(index: number) {
    warm();
    stepSound(index > selected);
    selected = index;
    showTable = false;
    clock.run();
  }

  function replay() {
    warm();
    stepSound(false);
    showTable = false;
    clock.run();
  }

  function toggle() {
    warm();
    stepSound(!showTable);
    showTable = !showTable;
  }
</script>

{#snippet window(name: string, value: number)}
  {@const done = clock.started && (clock.elapsed >= value || value <= SPINNER_AFTER)}
  {@const pending = clock.started && !done}
  {@const action = row?.action ?? "open"}
  {@const quick = marker !== undefined && value <= marker.value}
  <section class="window">
    <header class="head type-caps">
      <Icon svg={pixelLaptop} class="head-icon" /><span class="name">{name}</span>
      <span class={["timer", done && quick && "instant"]}>{ms(Math.min(clock.elapsed, value))}</span>
    </header>
    <div class="body">
      {#if action === "open"}
        {#if done}
          {#each Array.from({ length: Math.min(row?.issues ?? LISTED, LISTED) }, (_, i) => i) as i (i)}
            <div class="issue shown">
              <span class="number">#{i + 1}</span>
              <span class="bar" style:inline-size={BARS[i] ?? "60%"}></span>
            </div>
          {/each}
          {#if (row?.issues ?? 0) > LISTED}
            <p class="more shown">+ {(row?.issues ?? 0) - LISTED} more</p>
          {/if}
        {:else if clock.elapsed > SPINNER_AFTER}
          <div class="loading type-caps"><span class="spinner"></span>Loading</div>
        {/if}
      {:else}
        {#if action === "create" && clock.started}
          <div class={["issue", done && "lit", "shown"]}>
            <span class="number">#{TITLES.length + 1}</span>
            <span class="title">New issue</span>
            {#if pending && clock.elapsed > SPINNER_AFTER}<span class="spinner small"></span>{/if}
          </div>
        {/if}
        {#each TITLES as text, i (text)}
          {@const renamed = action === "update" && i === 1}
          <div class={["issue", renamed && done && "lit"]}>
            <span class="number">#{i + 1}</span>
            <span class="title">{renamed && done ? RENAMED : text}</span>
            {#if renamed && pending && clock.elapsed > SPINNER_AFTER}<span class="spinner small"></span>{/if}
          </div>
        {/each}
      {/if}
    </div>
  </section>
{/snippet}

<figure aria-labelledby="{uid}-caption" {@attach startInView} class="stepper-figure">
  <div class="stepper-card stepper-with-controls timing-canvas">
    <div class="stepper-control-panel panel" role="group" aria-label="Controls">
      <p class="type-caps stepper-control-title panel-title">Replay</p>
      {#each rows as option, i (option.label)}
        <button
          type="button"
          aria-pressed={i === selected}
          onclick={() => choose(i)}
          class={["choice", i === selected && "chosen", "glass-focus"]}
        >
          {option.label}
        </button>
      {/each}
    </div>
    <div class="timing-stage">
      <div class={["timing-layer", !showTable && "timing-ghost"]}>
        <table class="timing-table">
          <caption class="visually-hidden">{title}</caption>
          <thead>
            <tr>
              <td class="timing-cell"></td>
              {#each series as name (name)}
                <th scope="col" class="timing-cell timing-numeric type-caps">{name}</th>
              {/each}
            </tr>
          </thead>
          <tbody>
            {#each rows as option (option.label)}
              <tr>
                <th scope="row" class="timing-cell">{option.label}</th>
                {#each option.values as value, s (s)}
                  <td class="timing-cell timing-numeric timing-strong">{ms(value)}</td>
                {/each}
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
      <div class={["timing-layer", "windows", showTable && "timing-away"]} aria-hidden="true">
        {#each series as name, s (name)}
          {@render window(name, row?.values[s] ?? 0)}
        {/each}
      </div>
    </div>
    <div class="timing-corner">
      <button
        type="button"
        aria-pressed={showTable}
        aria-label="Show the numbers as a table"
        title="Table"
        onclick={toggle}
        class={["code-button", showTable && "code-on", "glass-focus"]}
      >
        <Icon svg={table} class="code-icon" />
      </button>
    </div>
  </div>
  <figcaption>
    <div id="{uid}-caption" class="stepper-caption">
      <p class="stepper-title">{title}</p>
      {#if caption}<span class="stepper-detail">{caption}</span>{/if}
    </div>
    <div class="stepper-controls centered">
      <div class="stepper-pager">
        <button type="button" class="stepper-button glass-focus" onclick={replay} aria-label="Replay at real speed">
          <Icon svg={pixelReplay} class="stepper-icon" />
        </button>
      </div>
    </div>
  </figcaption>
</figure>

<style>
  @keyframes spin {
    to {
      rotate: 1turn;
    }
  }

  @keyframes appear {
    from {
      opacity: 0;
    }
  }

  .windows {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-24);

    @container (max-width: 34rem) {
      gap: var(--space-8);
    }
  }

  .window {
    min-inline-size: 0;
    border-width: 1px;
    border-style: solid;
    border-color: var(--hairline);
    border-radius: var(--radius-xs);
    background-color: var(--nav-hover);
  }

  .head {
    display: flex;
    align-items: center;
    gap: var(--space-8);
    block-size: 3rem;
    padding-inline: var(--space-20);
    border-block-end-width: 1px;
    border-block-end-style: solid;
    border-block-end-color: var(--hairline);
    background-color: var(--nav-hover);
    color: var(--text-secondary);
    white-space: nowrap;

    @container (max-width: 34rem) {
      block-size: 2.5rem;
      padding-inline: var(--space-8);
    }
  }

  .head :global(.head-icon) {
    display: block;
    flex-shrink: 0;
    inline-size: 1.125rem;
    block-size: 1.125rem;

    @container (max-width: 34rem) {
      display: none;
    }
  }

  .name {
    min-inline-size: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .timer {
    flex-shrink: 0;
    margin-inline-start: auto;
    font-family: var(--font-mono);
    font-size: var(--type-small);
    font-variant-numeric: tabular-nums;
    color: var(--text-secondary);
    text-transform: none;
    letter-spacing: 0;

    @container (max-width: 34rem) {
      font-size: var(--type-caption);
    }
  }

  .instant {
    color: var(--glow);
  }

  .body {
    position: relative;
    display: grid;
    align-content: start;
    gap: var(--space-4);
    min-block-size: 15rem;
    padding-block: var(--space-16);
    padding-inline: var(--space-12);

    @container (max-width: 34rem) {
      min-block-size: 12rem;
      padding-block: var(--space-8);
      padding-inline: var(--space-4);
    }
  }

  .loading {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    align-content: center;
    gap: var(--space-12);
    color: var(--text-muted);
  }

  .spinner {
    display: inline-block;
    flex-shrink: 0;
    inline-size: var(--space-16);
    block-size: var(--space-16);
    border-width: 2px;
    border-style: solid;
    border-color: var(--viz-stroke);
    border-block-start-color: var(--text);
    border-radius: 50%;
    animation-name: none;
    animation-duration: var(--duration-zoom);
    animation-timing-function: linear;
    animation-iteration-count: infinite;

    @media (--motion) {
      animation-name: spin;
    }
  }

  .small {
    inline-size: var(--space-12);
    block-size: var(--space-12);
  }

  .issue {
    display: grid;
    grid-template-columns: 2.5rem minmax(0, 1fr) auto;
    align-items: center;
    gap: var(--space-12);
    padding-block: var(--space-8);
    padding-inline: var(--space-8);
    border-radius: var(--radius-xs);
    font-family: var(--font-mono);
    font-size: var(--type-caption);
    transition-property: none;
    transition-duration: var(--duration-base);

    @container (max-width: 34rem) {
      grid-template-columns: 1.75rem minmax(0, 1fr) auto;
      gap: var(--space-4);
      padding-block: var(--space-4);
      padding-inline: var(--space-4);
    }

    @media (--motion) {
      transition-property: background-color;
    }
  }

  .shown {
    animation-name: none;
    animation-duration: var(--duration-base);
    animation-timing-function: var(--ease-out);

    @media (--motion) {
      animation-name: appear;
    }
  }

  .lit {
    background-color: var(--viz-lit);
  }

  .number {
    color: var(--text-muted);
  }

  .title {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    color: var(--text);
  }

  .bar {
    block-size: var(--space-8);
    border-radius: var(--radius-xs);
    background-color: var(--hairline);
  }

  .more {
    padding-inline: var(--space-8);
    padding-block-start: var(--space-4);
    font-family: var(--font-mono);
    font-size: var(--type-caption);
    color: var(--text-muted);
  }

  .panel {
    order: 0;
    flex-direction: column;
    gap: var(--space-12);
    margin-block-end: var(--space-16);
    margin-inline-end: var(--space-16);
    padding: var(--space-16);

    @media (--phone) {
      order: -1;
      flex-direction: row;
      gap: var(--space-8);
      margin-block-end: 0;
      margin-inline-end: var(--space-48);
      padding: var(--space-8);
    }
  }

  .panel-title {
    display: block;

    @media (--phone) {
      display: none;
    }
  }

  .choice {
    flex-grow: 0;
    flex-basis: auto;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    block-size: 2.75rem;
    padding-inline: var(--space-16);
    white-space: nowrap;
    border-width: 1px;
    border-style: solid;
    border-color: var(--hairline);
    border-radius: var(--radius-card);
    background-color: var(--nav-hover);
    font-size: var(--type-small);
    font-weight: 500;
    color: var(--text-secondary);
    text-align: start;
    transition-property: none;
    transition-duration: var(--duration-base);

    @media (--phone) {
      flex-grow: 1;
      flex-basis: 0;
      justify-content: center;
      block-size: 2.25rem;
      padding-inline: var(--space-8);
      font-size: var(--type-caption);
    }

    &:hover {
      border-color: var(--text-dim);
      color: var(--text);
    }

    @media (--motion) {
      transition-property: color, border-color;
    }
  }

  .chosen {
    border-color: var(--glow);
    color: var(--text);

    &:hover {
      border-color: var(--glow);
      color: var(--text);
    }
  }

  .centered {
    justify-content: center;
  }

</style>
