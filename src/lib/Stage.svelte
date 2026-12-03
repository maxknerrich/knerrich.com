<script module lang="ts">
  import type { Stage } from "#lib/writing/frontmatter.ts";

  const NOTES: Record<Stage, string> = {
    seed: "An idea, not published yet.",
    seedling: "Just planted: an early draft that will change.",
    budding: "Taking shape: reworked a few times, still growing.",
    evergreen: "Mature: settled, and kept up to date.",
  };
</script>

<script lang="ts">
  import { PLANTS } from "#lib/writing/plants.ts";

  let { stage, now = false }: { stage: Stage; now?: boolean } = $props();

  const plant = $derived(stage === "seed" ? undefined : PLANTS[stage]);
</script>

<span class="root" class:now>
  {#if plant}
    <svg class="plant" viewBox={plant.viewBox} aria-hidden="true">
      {#each plant.leaves as { d, origin: [x, y] }, i (i)}
        <path class="leaf" style:transform-origin="{x}px {y}px" style:--leaf={i} {d} />
      {/each}
    </svg>
  {/if}
  {stage.charAt(0).toUpperCase() + stage.slice(1)}
  <span class="note" aria-hidden="true">{NOTES[stage]}</span>
</span>

<style>
  @keyframes sprout {
    from {
      scale: 0;
    }
  }

  .root {
    display: inline-flex;
    anchor-name: --stage;
    anchor-scope: --stage;
    align-items: center;
    gap: var(--space-8);
  }

  .now {
    --play: running;
  }

  .plant {
    display: block;
    flex-shrink: 0;
    block-size: 1.25rem;
    inline-size: auto;
    fill: var(--glow);
  }

  .leaf {
    animation-name: none;
    animation-duration: calc(var(--duration-grow) * var(--entrance-delay-scale));
    animation-timing-function: var(--ease-grow);
    animation-fill-mode: backwards;
    animation-delay: calc((var(--reveal-delay) + var(--leaf) * var(--leaf-delay)) * var(--entrance-delay-scale));
    animation-play-state: var(--play);

    @media (--entrance) {
      animation-name: sprout;
    }
  }

  .note {
    position: absolute;
    position-anchor: --stage;
    position-area: block-start span-inline-end;
    position-try-fallbacks: flip-inline;
    margin-block-end: var(--space-8);
    z-index: 1;
    inline-size: max-content;
    max-inline-size: 16rem;
    padding-block: var(--space-8);
    padding-inline: var(--space-12);
    border-width: 1px;
    border-style: solid;
    border-color: var(--hairline);
    border-radius: var(--radius-md);
    background-color: var(--overlay);
    color: var(--text);
    font-family: var(--font-switzer);
    font-size: var(--type-small);
    line-height: 1.4;
    letter-spacing: normal;
    text-transform: none;
    white-space: normal;
    pointer-events: none;
    opacity: 0;
    translate: 0 var(--space-4);
    transition-property: none;
    transition-duration: var(--duration-base);
    transition-timing-function: var(--ease-out);

    .root:hover & {
      opacity: 1;
      translate: 0 0;
    }

    @media (--motion) {
      transition-property: opacity, translate;
    }
  }
</style>
