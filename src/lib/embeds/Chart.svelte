<script lang="ts">
  import "#lib/styles/timing.css";
  import "#lib/styles/board.css";
  import "#lib/styles/stepper.css";
  import "#lib/styles/code.css";
  import Icon from "#lib/icons/Icon.svelte";
  import pixelSpeed from "#lib/icons/pixel-speed.svg?raw";
  import table from "#lib/icons/table.svg?raw";
  import { playInView } from "#lib/in-view.ts";
  import { step as stepSound, warm } from "#lib/sound.svelte.ts";
  import type { ChartValue, EmbedProps } from "./props";

  let { title, series, rows, unit, caption }: EmbedProps<"chart"> = $props();

  const format = new Intl.NumberFormat("en", { maximumFractionDigits: 1 });
  const withUnit = (text: string) => (unit ? `${text} ${unit}` : text);
  const ends = (value: ChartValue): readonly [number, number] =>
    typeof value === "number" ? [0, value] : value;
  const show = (value: ChartValue) => {
    const [low, high] = ends(value);
    const text = typeof value === "number" || low === high ? format.format(high) : `${format.format(low)}–${format.format(high)}`;
    return withUnit(text);
  };

  const change = (values: readonly ChartValue[]) => {
    const [from, to] = values;
    if (values.length !== 2 || typeof from !== "number" || typeof to !== "number" || from === 0) return undefined;
    const percent = ((to - from) / from) * 100;
    const size = Math.abs(percent);
    return `${percent < 0 ? "−" : "+"}${size.toFixed(size >= 99 && size < 100 ? 1 : 0)}%`;
  };
  const changes = $derived(rows.map(({ values }) => change(values)));
  const hasChanges = $derived(changes.some((text) => text !== undefined));

  const end = $derived(Math.max(...rows.flatMap(({ values }) => values.map((value) => ends(value)[1]))));
  const at = (n: number) => `${(n / end) * 100}%`;
  const isPoint = (index: number) => index === series.length - 1;

  let showTable = $state(false);

  function toggle() {
    warm();
    stepSound(!showTable);
    showTable = !showTable;
  }
</script>

<figure {@attach playInView} class="stepper-figure">
  <div class="stepper-card timing-canvas">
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
              {#if hasChanges}
                <th scope="col" class="timing-cell timing-numeric type-caps">Change</th>
              {/if}
            </tr>
          </thead>
          <tbody>
            {#each rows as row, r (row.label)}
              <tr>
                <th scope="row" class="timing-cell">{row.label}</th>
                {#each row.values as value, s (s)}
                  <td class="timing-cell timing-numeric timing-strong">{show(value)}</td>
                {/each}
                {#if hasChanges}
                  <td class="timing-cell timing-numeric">{changes[r] ?? "–"}</td>
                {/if}
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
      <div class={["timing-layer", "panels", showTable && "timing-away"]} style:--panels={series.length} aria-hidden="true">
        {#each series as name, s (name)}
          <section class={["board-panel", isPoint(s) && "board-active"]}>
            <header class="board-head type-caps"><Icon svg={pixelSpeed} class="board-icon" />{name}</header>
            <div class="board-body body">
              {#each rows as row, r (row.label)}
                {@const value = row.values[s] ?? 0}
                {@const [low, high] = ends(value)}
                <div class="board-field row">
                  <span class="board-key">{row.label}</span>
                  <span class="track">
                    <span
                      class={["bar", isPoint(s) ? "point" : "context"]}
                      style:inset-inline-start={at(low)}
                      style:inline-size={at(high - low)}
                      style:animation-delay="{r * 120 + s * 60}ms"
                    ></span>
                  </span>
                  <span class={["board-value", !isPoint(s) && "quiet"]}>{show(value)}</span>
                </div>
              {/each}
            </div>
          </section>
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
    <div class="stepper-caption">
      <p class="stepper-title">{title}</p>
      {#if caption}<span class="stepper-detail">{caption}</span>{/if}
    </div>
  </figcaption>
</figure>

<style>
  @keyframes grow {
    from {
      transform: scaleX(0);
    }
  }

  .panels {
    display: grid;
    grid-template-columns: repeat(var(--panels), minmax(0, 1fr));
    gap: var(--space-24);

    @media (--phone) {
      grid-template-columns: minmax(0, 1fr);
    }
  }

  .body {
    grid-template-columns: max-content minmax(0, 1fr) max-content;
    align-items: center;
  }

  .row {
    align-items: center;
  }

  .track {
    position: relative;
    block-size: var(--space-8);
    border-radius: var(--radius-xs);
    background-color: var(--viz-surface);
  }

  .bar {
    position: absolute;
    inset-block: 0;
    min-inline-size: 2px;
    border-width: 1px;
    border-style: solid;
    border-radius: var(--radius-xs);
    transform-origin: left;
    animation-name: none;
    animation-duration: var(--duration-zoom);
    animation-timing-function: var(--ease-out);
    animation-fill-mode: backwards;
    animation-play-state: var(--play);

    @media (--entrance) {
      animation-name: grow;
    }
  }

  .context {
    border-color: var(--viz-stroke);
    background-color: var(--nav-hover);
  }

  .point {
    border-color: var(--glow);
    background-color: var(--viz-lit);
  }

  .quiet {
    color: var(--text-muted);
  }
</style>
