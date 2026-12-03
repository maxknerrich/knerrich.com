<script lang="ts">
  const id = $props.id();
  const layers = [
    { style: "spotlight", stop: "brand-stop", opacity: [0.95, 0.4] },
    { style: "left", stop: "brand-stop", opacity: [0.8, 0.25] },
    { style: "right", stop: "brand-stop", opacity: [0.8, 0.25] },
    { style: "core", stop: "light-stop", opacity: [0.7, 0.2] },
  ];
</script>

<div class="root" aria-hidden="true">
  {#each layers as { style, stop, opacity: [center, middle] }, index (index)}
    <svg class={["layer", style]} viewBox="0 0 100 100" preserveAspectRatio="none">
      <radialGradient id="{id}-{index}">
        <stop offset="0" stop-opacity={center} class={stop} />
        <stop offset="0.45" stop-opacity={middle} class={stop} />
        <stop offset="1" stop-opacity="0" class={stop} />
      </radialGradient>
      <ellipse cx="50" cy="50" rx="50" ry="50" fill="url(#{id}-{index})" />
    </svg>
  {/each}
  <div class="fade"></div>
</div>

<style>
  @keyframes breathe {
    from {
      transform: translate(0, 0) scale(1);
    }

    to {
      transform: translate(0, 14%) scale(1.4);
    }
  }

  @keyframes wander {
    from {
      transform: translate(0, 0) rotate(0deg);
    }

    to {
      transform: translate(55%, 25%) rotate(28deg) scale(1.2);
    }
  }

  @keyframes wander-back {
    from {
      transform: translate(0, 0) rotate(0deg);
    }

    to {
      transform: translate(-55%, 20%) rotate(-24deg) scale(1.15);
    }
  }

  .root {
    position: absolute;
    inset: 0;
    z-index: -1;
    overflow: clip;
    pointer-events: none;
    content-visibility: auto;
  }

  .layer {
    position: absolute;
    will-change: transform;
    animation-direction: alternate;
    animation-iteration-count: infinite;
    animation-timing-function: ease-in-out;
  }

  .spotlight {
    inset-block-start: -55%;
    inset-inline-start: 5%;
    inline-size: 90%;
    block-size: 125%;
    animation-name: none;
    animation-duration: var(--duration-drift);

    @media (--motion) {
      animation-name: breathe;
    }
  }

  .left {
    inset-block-start: -25%;
    inset-inline-start: -25%;
    inline-size: 65%;
    block-size: 95%;
    opacity: 0.8;
    animation-name: none;
    animation-duration: calc(var(--duration-drift) * 1.4);

    @media (--motion) {
      animation-name: wander;
    }
  }

  .right {
    inset-block-start: -15%;
    inset-inline-end: -25%;
    inline-size: 65%;
    block-size: 85%;
    opacity: 0.7;
    animation-name: none;
    animation-duration: calc(var(--duration-drift) * 1.7);
    animation-delay: calc(var(--duration-drift) * -0.8);

    @media (--motion) {
      animation-name: wander-back;
    }
  }

  .core {
    inset-block-start: -30%;
    inset-inline-start: 28%;
    inline-size: 44%;
    block-size: 60%;
    mix-blend-mode: overlay;
    animation-name: none;
    animation-duration: calc(var(--duration-drift) * 0.8);
    animation-delay: calc(var(--duration-drift) * -0.5);

    @media (--motion) {
      animation-name: breathe;
    }
  }

  .brand-stop {
    stop-color: var(--brand);
  }

  .light-stop {
    stop-color: var(--text);
  }

  .fade {
    position: absolute;
    inset: 0;
    background-image: linear-gradient(to bottom, transparent 45%, var(--night));
  }
</style>
