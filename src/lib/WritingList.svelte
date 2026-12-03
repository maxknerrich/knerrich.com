<script lang="ts">
  import { resolve } from "$app/paths";
  import { playInTurn } from "#lib/in-view.ts";
  import type { WritingEntry } from "#lib/server/content.ts";
  import Roll from "./Roll.svelte";
  import Stage from "./Stage.svelte";

  let {
    entries,
    compact = false,
    years = false,
  }: {
    entries: WritingEntry[];
    compact?: boolean;
    years?: boolean;
  } = $props();

  const playRow = $derived(playInTurn(compact ? 300 : 0));
  const groups = $derived(
    years ? [...Map.groupBy(entries, ({ updated }) => updated?.slice(0, 4) ?? "")] : [["", entries] as const],
  );
  const format = (iso: string) =>
    new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
</script>

{#each groups as [year, items] (year)}
  <section class="group" aria-label={year || undefined}>
    {#if year}<h2 {@attach playRow} class="type-small type-muted scroll-reveal">{year}</h2>{/if}
    <ol class={["site-plain-list", compact ? "rows" : "site-rows"]}>
      {#each items as entry (entry.slug)}
        <li {@attach playRow} class={[!compact && "site-row", !compact && "first-row", "scroll-reveal"]}>
          <a
            href={resolve("/writing/[slug]", { slug: entry.slug })}
            class={["row", !compact && "roomy", "glass-focus", !compact && "roll"]}
          >
            <span class={[compact ? "type-body" : "type-lead"]}>{#if compact}{entry.title}{:else}<Roll>{entry.title}</Roll>{/if}</span>
            <span class={["meta", "type-small", compact ? "type-muted" : "type-secondary"]}>
              <Stage stage={entry.stage} /> {#if entry.updated}·
                <time datetime={entry.updated}>{format(entry.updated)}</time>{/if}
            </span>
          </a>
        </li>
      {/each}
    </ol>
  </section>
{/each}

<style>
  .first-row {
    border-block-start-width: 1px;

    &:first-child {
      border-block-start-width: 0;
    }
  }

  .group {
    margin-block-start: var(--space-48);

    &:first-child {
      margin-block-start: 0;
    }
  }

  .rows {
    margin-block-start: var(--space-8);
  }

  .row {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: baseline;
    column-gap: var(--space-24);
    row-gap: var(--space-2);
    padding-block: var(--space-8);
    color: var(--text);
    text-decoration: none;
    border-radius: var(--radius-md);
    transition-property: none;
    transition-duration: var(--duration-base);

    @media (--phone) {
      padding-block: var(--space-12);
    }

    &:hover {
      color: var(--glow);
    }

    @media (--motion) {
      transition-property: color, box-shadow;
    }
  }

  .meta {
    display: inline-flex;
    font-family: var(--font-pixel);
    align-items: end;
    gap: var(--space-8);
    white-space: nowrap;
  }

  .roomy {
    row-gap: var(--space-4);
    padding-block: var(--space-32);

    @media (--phone) {
      padding-block: var(--space-24);
    }
  }
</style>
