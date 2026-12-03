<script lang="ts">
  import type { Snippet } from "svelte";

  let { children, hover }: { children: Snippet; hover?: string } = $props();
</script>

<span class="clip"
  ><span class="line">{@render children()}</span><span aria-hidden="true" class="line next"
    >{#if hover}{hover}{:else}{@render children()}{/if}</span
  ></span
>

<style>
  .clip {
    display: inline-grid;
    overflow: clip;
  }

  .line {
    grid-row: 1;
    grid-column: 1;
    translate: 0 0;
    transition-property: none;
    transition-duration: var(--duration-roll);
    transition-timing-function: var(--ease-out);

    @media (--motion) {
      transition-property: translate;
    }

    :global(.roll:is(:hover, :focus-visible)) & {
      translate: 0 -100%;
    }
  }

  .next {
    user-select: none;
    translate: 0 100%;

    :global(.roll:is(:hover, :focus-visible)) & {
      translate: 0 0;
    }
  }
</style>
