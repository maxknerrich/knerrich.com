<script lang="ts">
  import type { EmbedProps } from "./props";

  let { href, page, title, pages }: EmbedProps<"paper"> = $props();

  const about = $derived(["PDF", pages && `${pages} pages`].filter(Boolean).join(", "));
</script>

<figure class="figure">
  <a {href} target="_blank" rel="noopener" aria-label="{title} ({about})" class="link glass-focus">
    <span class="sheet third"></span>
    <span class="sheet second"></span>
    <span class="sheet front">
      <img src={page} alt="" class="page" />
    </span>
  </a>
  <figcaption class="type-caps caption">Read it · {about}</figcaption>
</figure>

<style>
  .figure {
    display: grid;
    justify-items: center;
    gap: var(--space-48);
    padding-block: var(--space-24);
  }

  .link {
    position: relative;
    display: block;
    inline-size: min(80%, 17rem);
    aspect-ratio: 1 / 1.414;
    border-radius: var(--radius-xs);
  }

  .sheet {
    position: absolute;
    inset: 0;
    border-radius: var(--radius-xs);
    background-color: var(--sheet-paper);
    box-shadow: var(--sheet-shadow);
    transition-property: none;
    transition-duration: var(--duration-slow);
    transition-timing-function: var(--ease-out);

    @media (--motion) {
      transition-property: transform;
    }
  }

  .third {
    transform: rotate(-5deg) translate(-4%, 2%);

    .link:is(:hover, :focus-visible) & {
      transform: rotate(-7deg) translate(-8%, 2%);
    }
  }

  .second {
    transform: rotate(3deg) translate(3%, 1%);

    .link:is(:hover, :focus-visible) & {
      transform: rotate(5deg) translate(7%, 1%);
    }
  }

  .front {
    overflow: clip;
    transform: none;

    .link:is(:hover, :focus-visible) & {
      transform: translateY(-3%);
    }
  }

  .page {
    display: block;
    inline-size: 100%;
    block-size: 100%;
  }

  .caption {
    color: var(--text-secondary);
  }
</style>
