<script lang="ts" module>
  import type { counter } from "#lib/styles/tokens.ts";

  const DURATION = 15000;
  const SPAN = 300;
  const START = 0.03;
  const END = 0.9;
  const TRAVEL = 8;
  const READS_PER_EDIT = 83 / 20;
  const VISIBLE_LOG = 8;

  const offset = (time: number) => START + ((END - START) * Math.min(time, SPAN + TRAVEL * 2)) / SPAN;

  type Side = { writes: number[]; reads: number[] };

  function plan(editsPerMinute: number, syncSeconds: number) {
    const gap = 60 / editsPerMinute;
    const edits = Array.from({ length: Math.floor(SPAN / gap) }, (_, i) => (i + 1) * gap);
    const syncs = Array.from({ length: Math.floor(SPAN / syncSeconds) }, (_, i) => (i + 1) * syncSeconds);
    const syncFor = (time: number) => syncs.find((sync) => sync >= time);
    const clientServer: Side = {
      writes: edits,
      reads: edits.flatMap((time, i) => {
        const count = Math.floor((i + 1) * READS_PER_EDIT) - Math.floor(i * READS_PER_EDIT);
        return Array.from({ length: count }, (_, n) => time + TRAVEL + n * 1.5);
      }),
    };
    const localFirst: Side = {
      writes: syncs.filter((sync, i) => edits.some((time) => time <= sync && time > (syncs[i - 1] ?? 0))),
      reads: syncs.map((time) => time + TRAVEL),
    };
    const waiting = edits.flatMap((time) => {
      const sync = syncFor(time);
      if (sync === undefined || time >= sync) return [];
      const slot = edits.filter((other) => other <= time && syncFor(other) === sync).length - 1;
      return slot < VISIBLE_LOG ? [{ time, slot, sync }] : [];
    });
    return { edits, clientServer, localFirst, waiting };
  }

  const arrivals = ({ writes, reads }: Side) =>
    [...writes, ...reads].map((time) => time + TRAVEL).sort((a, b) => a - b);

</script>

<script lang="ts">
  import "#lib/styles/board.css";
  import type { Attachment } from "svelte/attachments";
  import Icon from "#lib/icons/Icon.svelte";
  import pixelGithub from "#lib/icons/pixel-github.svg?raw";
  import pixelLaptop from "#lib/icons/pixel-laptop.svg?raw";
  import Playback from "#lib/Playback.svelte";

  let editsPerMinute = $state(4);
  let syncSeconds = $state(60);
  const scene = $derived(plan(editsPerMinute, syncSeconds));
  const total = (side: Side) => side.writes.length + side.reads.length;

  const COUNT: keyof typeof counter = "--count";

  const animate =
    (keyframes: Keyframe[]): Attachment<Element> =>
    (element) => {
      const animation = element.animate(keyframes, { duration: DURATION, iterations: Infinity, fill: "both" });
      return () => animation.cancel();
    };

  const travel = (time: number, up: boolean) => {
    const [from, to] = up ? ["100%", "0%"] : ["0%", "100%"];
    return animate([
      { top: from, opacity: 0, offset: 0 },
      { top: from, opacity: 0, offset: offset(time) },
      { top: from, opacity: 1, offset: offset(time) + 0.001, easing: "ease-in-out" },
      { top: to, opacity: 1, offset: offset(time + TRAVEL) },
      { top: to, opacity: 0, offset: offset(time + TRAVEL) + 0.001 },
      { top: to, opacity: 0, offset: 1 },
    ]);
  };

  const shown = (from: number, to: number) =>
    animate([
      { opacity: 0, offset: 0 },
      { opacity: 0, offset: offset(from) },
      { opacity: 1, offset: offset(from) + 0.002 },
      { opacity: 1, offset: offset(to) },
      { opacity: 0, offset: offset(to) + 0.002 },
      { opacity: 0, offset: 1 },
    ]);

  const counting = (times: number[]) =>
    animate([
      { [COUNT]: 0, offset: 0, easing: "step-end" },
      ...times.map((time, i) => ({ [COUNT]: i + 1, offset: offset(time), easing: "step-end" })),
      { [COUNT]: times.length, offset: 0.97, easing: "step-end" },
      { [COUNT]: 0, offset: 1 },
    ]);
</script>

{#snippet slider(name: string, value: number, min: number, max: number, step: number, shown: string, set: (value: number) => void, spoken?: string)}
  <label class="setting">
    <span class="fill" style:inline-size="{((value - min) / (max - min)) * 100}%"></span>
    <span class="name">{name}</span>
    <output aria-hidden="true" class="amount">{shown}</output>
    <input
      type="range"
      {min}
      {max}
      {step}
      {value}
      aria-label={name}
      aria-valuetext={spoken}
      oninput={(event) => set(Number(event.currentTarget.value))}
      class="range"
    />
  </label>
{/snippet}

{#snippet wire(side: Side, batched: boolean)}
  <span class="wire">
    {#each side.writes as time (time)}
      <span {@attach travel(time, true)} class={["packet", batched ? "batch" : "write"]}></span>
    {/each}
    {#each side.reads as time, i (i)}
      <span {@attach travel(time, false)} class="packet read"></span>
    {/each}
  </span>
{/snippet}

{#snippet app(name: string, batched: boolean)}
  <section class="board-panel">
    <header class="board-head type-caps"><Icon svg={pixelLaptop} class="icon" />{name}</header>
    <div class="board-body">
      <div class="board-field">
        <span class="board-key">edits</span>
        <span {@attach counting(scene.edits)} class="count"></span>
      </div>
      <div class="board-field">
        <span class="board-key">saved</span>
        <span class={["log", "board-value", !batched && "board-empty"]}>
          {#if batched}
            {#each scene.waiting as { time, slot, sync } (time)}
              <span {@attach shown(time, sync)} class="entry" style:--slot={slot}></span>
            {/each}
          {:else}
            —
          {/if}
        </span>
      </div>
    </div>
  </section>
{/snippet}

<Playback
  title="The same edits, sent two ways"
  detail="five minutes of editing one issue, played in fifteen seconds"
>
  {#snippet controls()}
    {@render slider("Edits per minute", editsPerMinute, 1, 12, 1, String(editsPerMinute), (value) => (editsPerMinute = value))}
    {@render slider("Sync every", syncSeconds, 15, 150, 15, `${syncSeconds} s`, (value) => (syncSeconds = value), `${syncSeconds} seconds`)}
  {/snippet}
  {#key scene}
    <div
      class="grid"
      role="img"
      aria-label="{scene.edits.length} edits to one issue over five minutes. The client-server app sends each edit to GitHub and fetches everything again after it: {total(scene.clientServer)} requests. The local-first app saves each edit on the device and sends them together every {syncSeconds} seconds: {total(scene.localFirst)} requests."
    >
      <section class="board-panel github">
        <header class="board-head type-caps"><Icon svg={pixelGithub} class="icon" />GitHub</header>
        <div class="totals">
          {#each [scene.clientServer, scene.localFirst] as side, i (i)}
            <div class="board-body">
              <div class="board-field">
                <span class="board-key">requests</span>
                <span {@attach counting(arrivals(side))} class="count"></span>
              </div>
            </div>
          {/each}
        </div>
      </section>
      {@render wire(scene.clientServer, false)}
      {@render wire(scene.localFirst, true)}
      {@render app("Client-server", false)}
      {@render app("Local-first", true)}
    </div>
  {/key}
</Playback>

<style>
  .grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-rows: auto 8rem auto;
    zoom: 1;
    column-gap: var(--space-64);
    padding-block-start: var(--space-48);
    padding-block-end: var(--space-32);
    padding-inline: var(--space-48);

    @media (--phone) {
      zoom: 0.8;
      column-gap: var(--space-16);
      padding-inline: var(--space-16);
    }
  }

  .github {
    grid-column-start: 1;
    grid-column-end: -1;
  }

  .totals {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: var(--space-64);

    @media (--phone) {
      column-gap: var(--space-16);
    }
  }

  .wire {
    position: relative;
    inline-size: 1px;
    margin-inline-start: var(--space-40);
    background-color: var(--viz-stroke);
  }

  .packet {
    position: absolute;
    inset-inline-start: 0;
    inline-size: 7px;
    block-size: 7px;
    border-radius: 50%;
    translate: -50% -50%;
    opacity: 0;
  }

  .write {
    background-color: var(--text);
  }

  .read {
    background-color: var(--viz-stroke);
  }

  .batch {
    inline-size: 13px;
    block-size: 13px;
    background-color: var(--glow);
    box-shadow: 0 0 10px var(--glow);
  }

  .count {
    counter-reset: requests var(--count);
    font-family: var(--font-mono);
    font-size: var(--type-lead);
    line-height: 1;
    white-space: nowrap;
    color: var(--text);

    &::after {
      content: counter(requests);
    }
  }

  .log {
    position: relative;
    align-self: center;
    block-size: 1lh;
  }

  .entry {
    position: absolute;
    inset-block-start: 50%;
    inset-inline-start: calc(var(--slot) * 12px);
    inline-size: 7px;
    block-size: 7px;
    translate: 0 -50%;
    border-radius: var(--radius-xs);
    background-color: var(--glow);
    opacity: 0;
  }

  .board-head :global(.icon) {
    display: block;
    flex-shrink: 0;
    inline-size: 1.125rem;
    block-size: 1.125rem;

    @media (--phone) {
      display: none;
    }
  }

  .setting {
    position: relative;
    isolation: isolate;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-16);
    block-size: 3rem;
    padding-inline: var(--space-16);
    overflow: hidden;
    border-width: 1px;
    border-style: solid;
    border-color: var(--hairline);
    border-radius: var(--radius-card);
    background-color: var(--nav-hover);
    box-shadow: none;
    cursor: ew-resize;
    transition-property: none;
    transition-duration: var(--duration-base);

    &:hover {
      border-color: var(--text-dim);
    }

    &:focus-within {
      box-shadow: var(--focus-glow);
    }

    @media (--motion) {
      transition-property: border-color, box-shadow;
    }
  }

  .fill {
    position: absolute;
    inset-block: 0;
    inset-inline-start: 0;
    z-index: -1;
    background-color: var(--hairline);
  }

  .name {
    font-size: var(--type-small);
    font-weight: 500;
    color: var(--text-secondary);
    pointer-events: none;
  }

  .amount {
    font-family: var(--font-mono);
    font-size: var(--type-small);
    color: var(--text);
    pointer-events: none;
  }

  .range {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    margin: 0;
    opacity: 0;
    cursor: ew-resize;
  }
</style>
