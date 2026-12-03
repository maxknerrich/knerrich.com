<script lang="ts">
  import PageHead from "#lib/PageHead.svelte";
  import WritingList from "#lib/WritingList.svelte";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();
  const description = "Notes and essays by Max Knerrich, kept as a digital garden: pieces are tended and rewritten over time.";
</script>

<PageHead title="Writing" {description} path="writing" type="website" alt="Writing" />

<main id="main" tabindex="-1" class="site-content">
  <div class="page">
    <h1 class="type-h3 reveal-focus">Writing</h1>
    <p class="intro type-body type-secondary scroll-reveal scroll-now scroll-later">
      A garden of things I keep rewriting. Recently tended pieces come first. Follow along with the
      <a href="/rss.xml">feed</a>.
    </p>
    <div class="list">
      {#if data.entries.length}
        <WritingList entries={data.entries} compact years />
      {:else}
        <p class="type-lead type-secondary">The first pieces are coming soon.</p>
      {/if}
    </div>
  </div>
</main>

<style>
  .page {
    max-inline-size: var(--measure);
    margin-inline: auto;
    padding-block-start: var(--hero-space);
  }

  .intro {
    margin-block-start: var(--space-12);
  }

  .list {
    margin-block-start: var(--space-48);
  }
</style>
