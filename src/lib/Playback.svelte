<script module lang="ts">
  import { prefersReducedMotion } from "svelte/motion";
  import { step as stepSound, warm } from "#lib/sound.svelte.ts";


  class Player {
    state = $state<"waiting" | "playing" | "paused" | "finished">("waiting");
    #stage: HTMLElement | undefined;

    #animations = () => this.#stage?.getAnimations({ subtree: true }) ?? [];

    #run() {
      for (const animation of this.#animations()) animation.play();
      this.state = "playing";
      void Promise.all(this.#animations().map((animation) => animation.finished)).then(
        () => {
          if (this.#animations().every((animation) => animation.playState === "finished")) this.state = "finished";
        },
        () => {},
      );
    }

    #hold(state: "waiting" | "paused") {
      for (const animation of this.#animations()) animation.pause();
      this.state = state;
    }

    #rewind() {
      for (const animation of this.#animations()) animation.currentTime = 0;
    }

    attach = (stage: HTMLElement) => {
      this.#stage = stage;
      requestAnimationFrame(() => this.#hold("waiting"));
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry?.isIntersecting && this.state === "waiting" && !prefersReducedMotion.current) this.#run();
          else if (!entry?.isIntersecting && this.state === "playing") this.#hold("waiting");
        },
        { threshold: 0.5 },
      );
      observer.observe(stage);
      return () => observer.disconnect();
    };

    toggle() {
      warm();
      stepSound(this.state !== "playing");
      if (this.state === "playing") return this.#hold("paused");
      if (this.state === "finished") this.#rewind();
      this.#run();
    }

    restart() {
      warm();
      stepSound(false);
      this.#rewind();
      this.#run();
    }
  }
</script>

<script lang="ts">
  import "#lib/styles/stepper.css";
  import Icon from "#lib/icons/Icon.svelte";
  import pixelPause from "#lib/icons/pixel-pause.svg?raw";
  import pixelPlay from "#lib/icons/pixel-play.svg?raw";
  import pixelReplay from "#lib/icons/pixel-replay.svg?raw";
  import type { Snippet } from "svelte";

  let {
    title,
    detail,
    controls,
    children,
  }: { title: string; detail?: string; controls?: Snippet; children: Snippet } = $props();

  const uid = $props.id();
  const player = new Player();
  const playing = $derived(player.state === "playing");
</script>

<figure aria-labelledby="{uid}-caption" class="stepper-figure">
  <div class={["stepper-card", controls && "stepper-with-controls"]}>
    {#if controls}
      <div class="stepper-control-panel" role="group" aria-label="Controls">
        <p class="type-caps stepper-control-title">Controls</p>
        {@render controls()}
      </div>
    {/if}
    <div {@attach player.attach} class="stepper-stage">
      {@render children()}
    </div>
  </div>
  <figcaption>
    <div id="{uid}-caption" class="stepper-caption">
      <p class="stepper-title">{title}</p>
      {#if detail}<code class="stepper-detail">{detail}</code>{/if}
    </div>
    <div class="stepper-controls centered">
      <div class="stepper-pager">
      <button
        type="button"
        class={["stepper-button", playing && "stepper-playing", "glass-focus"]}
        aria-label={playing ? "Pause" : player.state === "finished" ? "Play again" : "Play"}
        onclick={() => player.toggle()}
      >
        <Icon svg={playing ? pixelPause : pixelPlay} class="stepper-icon" />
      </button>
      <button
        type="button"
        class="stepper-button glass-focus"
        aria-label="Start over"
        onclick={() => player.restart()}
      >
        <Icon svg={pixelReplay} class="stepper-icon" />
      </button>
      </div>
    </div>
  </figcaption>
</figure>

<style>
  .centered {
    justify-content: center;
  }
</style>
