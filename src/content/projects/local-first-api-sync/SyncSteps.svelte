<script lang="ts">
  import "#lib/styles/board.css";
  import Icon from "#lib/icons/Icon.svelte";
  import pixelLaptop from "#lib/icons/pixel-laptop.svg?raw";
  import pixelList from "#lib/icons/pixel-list.svg?raw";
  import pixelDatabase from "#lib/icons/pixel-database.svg?raw";
  import pixelGithub from "#lib/icons/pixel-github.svg?raw";
  import pixelSync from "#lib/icons/pixel-sync.svg?raw";
  import pixelUser from "#lib/icons/pixel-user.svg?raw";
  import Stepper from "#lib/Stepper.svelte";
  import type { EmbedProps } from "#lib/embeds/props.ts";
  import { AUTHOR, FIELDS, label, steps, type Field, type Issue } from "./merge-steps";

  let { id, autoplay = false }: EmbedProps<"sync-steps"> = $props();

  const show = (value: string) => (value === "" ? "—" : value);
  const litFor = (field: Field) => (AUTHOR[field] === "someone" ? "board-lit-other" : "board-lit");
</script>

{#snippet head(icon: string, label: string, meta?: string, other = false)}
  <header class="board-head type-caps">
    <Icon svg={icon} class="board-icon" />{label}
    {#if meta}<span class={["board-meta", other && "board-meta-other"]}>{meta}</span>{/if}
  </header>
{/snippet}

{#snippet issue(fields: Partial<Issue>, lit: Field[] = [], step: number, typed = false)}
  <div class="board-body">
    {#each FIELDS as name (name)}
      {@const value = fields[name]}
      {@const on = lit.includes(name)}
      <div class={["board-field", on && litFor(name), value === undefined && "board-gone"]}>
        <span class="board-key">{name}</span>
        <span class={["board-value", !value && "board-empty"]}>
          {#if on && typed && value}
            {#key step}<span class="board-typed" style:--chars={value.length}>{value}</span>{/key}
          {:else}
            {show(value ?? "")}
          {/if}
        </span>
      </div>
    {/each}
  </div>
{/snippet}

{#snippet link(place: string, flowing: boolean, backwards: string | false, step: number, vertical = false)}
  <span class={[vertical ? "board-flow-line" : "board-link", place, flowing && "board-flowing"]} aria-hidden="true">
    <span class={["board-end", "board-from", flowing && "board-end-flowing"]}></span>
    <span class={["board-end", "board-to", flowing && "board-end-flowing"]}></span>
    {#if flowing}
      {#key step}<span class={["board-packet", "board-looping", backwards]}></span>{/key}
    {/if}
  </span>
{/snippet}

<Stepper {id} {label} {steps} {autoplay}>
  {#snippet children(index)}
    {@const step = steps[index] ?? steps[0]}
    {@const someone = step.actor === "someone"}
    {@const database = step.flow?.database}
    <div class="grid">
      <section class={["board-panel", "someone", someone ? "board-active-other" : "board-idle"]} aria-label="Someone else">
        {@render head(pixelUser, "Someone else", someone ? "edits" : undefined, true)}
        {@render issue(someone ? { title: step.github.title } : {}, someone ? ["title"] : [], index, true)}
      </section>

      {@render link("outer", someone, false, index)}

      <section class="board-panel github" aria-label="The issue on GitHub">
        {@render head(pixelGithub, "GitHub")}
        {@render issue(step.github, step.lit?.github, index)}
      </section>

      {@render link("down", step.flow?.github !== undefined, step.flow?.github === "out" && "board-backwards", index, true)}

      <div class="frame" aria-hidden="true">
        <span class="label type-caps"><Icon svg={pixelLaptop} class="board-icon" />This device · the app</span>
      </div>

      <section class={["board-panel", "sync", step.sync ? "board-active" : "board-idle"]} aria-label="The sync">
        {@render head(pixelSync, "Sync", step.sync?.label)}
        {@render issue(step.sync?.issue ?? {}, step.lit?.sync, index)}
      </section>

      {@render link(
        "inner",
        database !== undefined,
        database === "in" ? "board-backwards-narrow" : database === "out" && "board-backwards-wide",
        index,
      )}

      <section class="board-panel database" aria-label="The app's database">
        {@render head(pixelDatabase, "Database", step.actor === "user" ? "user edits" : undefined)}
        {@render issue(step.device, step.lit?.device, index, step.actor === "user")}
        <p class="board-section type-caps"><Icon svg={pixelList} class="board-icon" />Write-log</p>
        <div class="board-body">
          {#each [0, 1, 2] as slot (slot)}
            {@const entry = step.log[slot]}
            {@const on = step.lit?.log === slot}
            <div class={["board-field", !entry && "board-gone", on && (entry?.by === "github" ? "board-lit-other" : "board-lit")]}>
              <span class="board-key">#{slot + 1}</span>
              <span class="board-value">{entry?.field ?? ""}{entry?.by === "github" ? " · GitHub" : ""}</span>
            </div>
          {/each}
        </div>
      </section>
    </div>
  {/snippet}
</Stepper>

<style>
  .grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) var(--space-64) minmax(0, 1fr);
    grid-template-rows: auto var(--space-96) auto;
    zoom: 1;
    align-items: start;
    padding-block-start: var(--space-48);
    padding-block-end: var(--space-64);
    padding-inline: var(--space-32);

    @media (--phone) {
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: auto var(--space-40) auto var(--space-64) auto var(--space-40) auto;
      zoom: 0.8;
    }
  }

  .someone {
    grid-column-start: 1;
    grid-row-start: 1;
  }

  .outer {
    position: relative;
    inline-size: auto;
    grid-column-start: 2;
    grid-row-start: 1;

    @media (--phone) {
      inline-size: 1px;
      grid-column-start: 1;
      grid-row-start: 2;
    }
  }

  .github {
    grid-column-start: 3;
    grid-row-start: 1;
    align-self: end;

    @media (--phone) {
      grid-column-start: 1;
      grid-row-start: 3;
      align-self: start;
    }
  }

  .down {
    position: relative;
    grid-column-start: 3;
    grid-row-start: 2;
    align-self: stretch;
    inline-size: 1px;
    margin-inline-start: var(--space-40);

    @media (--phone) {
      grid-column-start: 1;
      grid-row-start: 4;
    }
  }

  .frame {
    grid-column-start: 1;
    grid-column-end: -1;
    grid-row-start: 3;
    grid-row-end: 4;
    align-self: stretch;
    margin-inline: calc(-1 * var(--space-16));
    margin-block-start: calc(-1 * var(--space-48));
    margin-block-end: calc(-1 * var(--space-16));
    padding-block: var(--space-12);
    padding-inline: var(--space-16);
    border-width: 1px;
    border-style: dashed;
    border-color: var(--viz-stroke);
    border-radius: var(--radius-md);
    color: var(--text-muted);

    @media (--phone) {
      grid-row-start: 5;
      grid-row-end: 8;
    }
  }

  .label {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: var(--space-8);

    @media (--phone) {
      justify-content: flex-end;
    }
  }

  .sync {
    grid-column-start: 3;
    grid-row-start: 3;

    @media (--phone) {
      grid-column-start: 1;
      grid-row-start: 5;
    }
  }

  .inner {
    position: relative;
    inline-size: auto;
    grid-column-start: 2;
    grid-row-start: 3;

    @media (--phone) {
      inline-size: 1px;
      grid-column-start: 1;
      grid-row-start: 6;
    }
  }

  .database {
    grid-column-start: 1;
    grid-row-start: 3;

    @media (--phone) {
      grid-row-start: 7;
    }
  }
</style>
