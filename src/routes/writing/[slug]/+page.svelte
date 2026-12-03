<script lang="ts">
  import { resolve } from "$app/paths";
  import Icon from "#lib/icons/Icon.svelte";
  import back from "#lib/icons/back.svg?raw";
  import PageHead from "#lib/PageHead.svelte";
  import Stage from "#lib/Stage.svelte";
  import Prose from "#lib/Prose.svelte";
  import ReadingRail from "#lib/ReadingRail.svelte";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();
  const piece = $derived(data.piece);
  const sections = $derived.by(() => {
    const all = [
      { id: "main", label: "Intro", depth: 2 },
      ...piece.headings.map(({ id, text, depth }) => ({ id, label: text, depth })),
    ];
    return all.filter(({ depth }) => depth === 2).length > 2 ? all : [];
  });

  const format = (iso: string) =>
    new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
</script>

<PageHead
  title={piece.title}
  description={piece.description}
  path={`writing/${piece.slug}`}
  type="article"
  alt={piece.title}
  modified={piece.updated}
  work={{ kind: "piece", created: piece.created }}
/>

{#if sections.length}
  <ReadingRail {sections} minutes={piece.minutes} />
{/if}

<main id="main" tabindex="-1" class="article-page">
  <nav aria-label="Back to writing" class="article-column back type-small type-secondary">
    <a href={resolve('/writing')} class="site-link site-back-link glass-focus"><Icon svg={back} class="site-back-icon" />Writing</a>
  </nav>

  <article aria-labelledby="piece-title">
    <header class="article-column header">
      <p class="stage type-small type-secondary"><Stage stage={piece.stage} now /></p>
      <h1 id="piece-title" class="article-title type-h2 reveal-focus">{piece.title}</h1>
      <p class="dates type-small type-muted">
        {#if piece.created}
          <span>Planted <time class="date" datetime={piece.created}>{format(piece.created)}</time></span>
        {/if}
        {#if piece.updated && piece.updated !== piece.created}
          <span>Last tended <time class="date" datetime={piece.updated}>{format(piece.updated)}</time></span>
        {/if}
      </p>
      {#if piece.tags.length}
        <ul class="site-plain-list tags type-small type-secondary" aria-label="Topics">
          {#each piece.tags as tag (tag)}<li class="glass-edge glass-card tag">{tag}</li>{/each}
        </ul>
      {/if}
    </header>

    <Prose blocks={piece.blocks} />
  </article>

  <footer class={["article-column", "article-footer", piece.footnotes && "article-footer-after-notes", "type-small", "type-secondary"]}>
    <a href={resolve('/writing')} class="site-link site-back-link glass-focus"><Icon svg={back} class="site-back-icon" />All writing</a>
  </footer>
</main>

<style>
  .back {
    margin-block-end: var(--space-48);
  }

  .header {
    margin-block-end: var(--space-64);
  }

  .stage {
    display: flex;
    font-family: var(--font-pixel);
    align-items: end;
    gap: var(--space-8);
    margin-block-end: var(--space-16);
  }

  .dates {
    display: flex;
    font-family: var(--font-pixel);
    flex-wrap: wrap;
    row-gap: var(--space-4);
    column-gap: var(--space-24);
    margin-block-start: var(--space-24);
  }

  .date {
    color: var(--text-secondary);
  }

  .tags {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-8);
    margin-block-start: var(--space-24);
  }

  .tag {
    display: flex;
    align-items: center;
    block-size: 2rem;
    padding-inline: var(--space-12);
    border-radius: var(--radius-md);
  }
</style>
