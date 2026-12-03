<script lang="ts">
  import Icon from "#lib/icons/Icon.svelte";
  import likes from "#lib/icons/likes.svg?raw";
  import play from "#lib/icons/play.svg?raw";
  import replies from "#lib/icons/replies.svg?raw";
  import x from "#lib/icons/x.svg?raw";
  import type { EmbedProps, TweetData } from "./props";

  let { id, data }: EmbedProps<"tweet"> & { data?: TweetData } = $props();

  const href = $derived(
    data ? `https://x.com/${data.handle}/status/${id}` : `https://x.com/i/status/${id}`,
  );
  const count = new Intl.NumberFormat("en", { notation: "compact" });
  const day = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });
</script>

{#snippet logo()}
  <Icon svg={x} class="logo" />
{/snippet}

<a {href} target="_blank" rel="noopener" class="glass-edge glass-card glass-focus card">
  {#if data}
    <header class="author">
      <img
        class="avatar"
        src={data.avatar}
        alt=""
        width="40"
        height="40"
        loading="lazy"
        decoding="async"
      />
      <span class="names">
        <span>{data.name}</span>
        <span class="handle">@{data.handle}</span>
      </span>
      {@render logo()}
    </header>
    <p class="text">{data.text}</p>
    {#if data.media}
      <span class="frame">
        <img
          class="media"
          src={data.media.src}
          alt={data.media.alt ?? ""}
          width={data.media.width}
          height={data.media.height}
          loading="lazy"
          decoding="async"
        />
        {#if data.media.video}
          <Icon svg={play} class="play" />
        {/if}
      </span>
    {/if}
    <footer class="meta">
      <span class="count">
        <Icon svg={replies} class="icon" />
        {count.format(data.replies)}<span class="visually-hidden"> replies</span>
      </span>
      <span class="count">
        <Icon svg={likes} class="icon" />
        {count.format(data.likes)}<span class="visually-hidden"> likes</span>
      </span>
      <time class="date" datetime={data.date}>{day.format(new Date(data.date))}</time>
    </footer>
  {:else}
    <span class="fallback">
      {@render logo()}
      View the post on X
    </span>
  {/if}
</a>

<style>
  .card {
    display: grid;
    row-gap: var(--space-16);
    padding-block: var(--space-16);
    padding-inline: var(--box-pad);
    color: var(--text);
    text-decoration: none;
    --edge: var(--card-edge);

    &:hover {
      color: var(--text);
      --edge: var(--secondary-hover-edge);
    }

    &:focus-visible {
      --edge: var(--secondary-hover-edge);
    }
  }

  .author {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    column-gap: var(--space-12);
  }

  .avatar {
    inline-size: 2.5rem;
    block-size: 2.5rem;
    border-radius: 50%;
    background-color: var(--chip-fill);
  }

  .names {
    display: grid;
    line-height: 1.3;
  }

  .handle {
    color: var(--text-muted);
    font-size: var(--type-small);
  }

  .card :global(.logo) {
    align-self: start;
    inline-size: 1.25rem;
    block-size: 1.25rem;
    color: var(--text-muted);
    transition-property: none;
    transition-duration: var(--duration-base);

    @media (--motion) {
      transition-property: color;
    }
  }

  .card:hover :global(.logo) {
    color: var(--text);
  }

  .text {
    white-space: pre-line;
  }

  .media {
    display: block;
    inline-size: 100%;
    block-size: auto;
    max-block-size: 32rem;
    object-fit: cover;
    border-radius: var(--radius-md);
    background-color: var(--chip-fill);
  }

  .frame {
    position: relative;
    display: grid;
    place-items: center;
  }

  .frame :global(.play) {
    position: absolute;
    inline-size: var(--space-48);
    block-size: var(--space-48);
    padding: var(--space-12);
    border-radius: 50%;
    background-color: var(--pill);
    backdrop-filter: blur(8px);
    color: var(--text);
  }

  .meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    column-gap: var(--space-16);
    row-gap: var(--space-4);
    color: var(--text-muted);
    font-size: var(--type-small);
  }

  .count {
    display: inline-flex;
    align-items: center;
    gap: var(--space-4);
  }

  .count :global(.icon) {
    inline-size: 1em;
    block-size: 1em;
  }

  .date {
    margin-inline-start: auto;
  }

  .fallback {
    display: flex;
    align-items: center;
    gap: var(--space-12);
  }
</style>
