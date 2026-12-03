<script lang="ts" module>
  import type { Depth } from "./kit-steps";

  const DEPTH = 8;
  const copies = Array.from({ length: DEPTH }, (_, i) => DEPTH - i);

  const shift = (depth: Depth, copy: number) =>
    depth === "solid" ? copy : depth === "copy" && copy === DEPTH ? DEPTH : 0;
</script>

<script lang="ts">
  import Stepper from "#lib/Stepper.svelte";
  import type { EmbedProps } from "#lib/embeds/props.ts";
  import { label, steps } from "./kit-steps";

  let { id, autoplay = false }: EmbedProps<"kit-steps"> = $props();
</script>

<Stepper {id} {label} {steps} {autoplay}>
  {#snippet children(index)}
    {@const step = steps[index]}
    <div class="stage" aria-hidden="true">
      <div class={["scene", step?.iso && "iso"]}>
        <div class={["plate", step?.lifted && "plate-lifted", step?.soft && "soft"]}></div>
        <div class={["part", step?.lifted && "lifted"]}>
          {#each copies as copy (copy)}
            {@const by = step ? shift(step.depth, copy) : 0}
            <div class={["side", step?.depth === "none" && "unmade"]} style:transform="translate({by}px, {by}px)"></div>
          {/each}
          <div class={["face", step?.depth === "none" && "glass"]}></div>
        </div>
      </div>
      <div class={["tilt", step?.soft && "tilted"]}></div>
    </div>
  {/snippet}
</Stepper>

<style>
  .stage {
    position: relative;
    display: grid;
    place-items: center;
    block-size: 26rem;
    overflow: hidden;
    border-radius: var(--radius-md);
    background-color: var(--kit-canvas);

    @media (--phone) {
      block-size: 18rem;
    }
  }

  .scene {
    display: grid;
    inline-size: 11rem;
    aspect-ratio: 1;
    transition-property: none;
    transition-duration: var(--duration-step);
    transition-timing-function: var(--ease-out);

    @media (--phone) {
      inline-size: 8rem;
    }

    @media (--motion) {
      transition-property: transform;
    }
  }

  .iso {
    transform: scaleY(0.57735) rotate(45deg);
  }

  .plate {
    grid-row: 1;
    grid-column: 1;
    border-radius: var(--kit-plate-radius);
    background-color: var(--kit-plate);
    box-shadow: var(--kit-plate-shadow);
    transition-property: none;
    transition-duration: var(--duration-step);
    transition-timing-function: var(--ease-out);

    @media (--motion) {
      transition-property: transform, box-shadow, opacity, filter;
    }
  }

  .plate-lifted {
    transform: translate(16%, 16%);
    box-shadow: var(--kit-plate-lifted-shadow);
  }

  .soft {
    opacity: 0.7;
    filter: var(--kit-soft);
  }

  .part {
    grid-row: 1;
    grid-column: 1;
    display: grid;
    place-self: center;
    inline-size: 78%;
    aspect-ratio: 1;
    transition-property: none;
    transition-duration: var(--duration-step);
    transition-timing-function: var(--ease-out);

    @media (--motion) {
      transition-property: transform, filter;
    }
  }

  .lifted {
    transform: translate(-10%, -10%);
    filter: var(--kit-part-shadow);
  }

  .face {
    grid-row: 1;
    grid-column: 1;
    position: relative;
    z-index: 1;
    border-radius: var(--kit-face-radius);
    background-image: linear-gradient(45deg, color-mix(in srgb, var(--glow) 70%, var(--image-paper)), var(--glow));
    box-shadow: var(--kit-rim);
    transition-property: none;
    transition-duration: var(--duration-step);
    transition-timing-function: var(--ease-out);

    @media (--motion) {
      transition-property: opacity;
    }
  }

  .glass {
    opacity: 0.6;
    backdrop-filter: var(--kit-glass-blur);
  }

  .side {
    grid-row: 1;
    grid-column: 1;
    border-radius: var(--kit-face-radius);
    background-color: color-mix(in srgb, var(--glow) 62%, var(--night));
    transition-property: none;
    transition-duration: var(--duration-step);
    transition-timing-function: var(--ease-out);

    @media (--motion) {
      transition-property: transform, opacity;
    }
  }

  .unmade {
    opacity: 0;
  }

  .tilt {
    position: absolute;
    inset: 0;
    backdrop-filter: var(--kit-tilt-blur);
    mask-image: var(--kit-tilt-mask);
    opacity: 0;
    pointer-events: none;
    transition-property: none;
    transition-duration: var(--duration-step);
    transition-timing-function: var(--ease-out);

    @media (--motion) {
      transition-property: opacity;
    }
  }

  .tilted {
    opacity: 1;
  }
</style>
