<script lang="ts">
  import { resolve } from "$app/paths";
  import Roll from "#lib/Roll.svelte";
</script>

<svelte:head>
  <title>Page not found · Max Knerrich</title>
  <meta name="robots" content="noindex" />
</svelte:head>

<main id="main" tabindex="-1" class="article-page">
  <div class="article-column">
    <h1 class="article-title type-h2">This page doesn't exist</h1>
    <p class="message type-lead type-secondary">
      It may have moved. Try the <a href={resolve("/")} class="roll"><Roll>homepage</Roll></a> or the
      <a href={resolve("/writing")} class="roll"><Roll>writing</Roll></a>.
    </p>
  </div>
</main>

<style>
  .message {
    margin-block-start: var(--space-24);
  }
</style>
