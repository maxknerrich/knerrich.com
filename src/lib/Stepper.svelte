<script module lang="ts">
  import { step as stepSound, warm } from "#lib/sound.svelte.ts";


  class Steps {
    index = $state(0);
    inView = $state(false);
    #chosen = $state<boolean>();
    readonly #count: () => number;
    readonly #autoplay: () => boolean;

    constructor(count: () => number, autoplay: () => boolean) {
      this.#count = count;
      this.#autoplay = autoplay;
    }

    get count() {
      return this.#count();
    }
    get playing() {
      return (this.#chosen ?? this.#autoplay()) && this.inView;
    }
    get atStart() {
      return this.index === 0;
    }
    get atEnd() {
      return this.index === this.count - 1;
    }

    play() {
      if (this.atEnd) this.index = 0;
      this.#chosen = true;
    }
    pause() {
      this.#chosen = false;
    }
    advance() {
      this.index = (this.index + 1) % this.count;
    }
    go(to: number) {
      this.#chosen = false;
      const next = Math.min(this.count - 1, Math.max(0, to));
      if (next !== this.index) {
        warm();
        stepSound(next > this.index);
      }
      this.index = next;
    }
  }
</script>

<script lang="ts">
  import "#lib/styles/stepper.css";
  import Icon from "#lib/icons/Icon.svelte";
  import pixelNext from "#lib/icons/pixel-next.svg?raw";
  import pixelPause from "#lib/icons/pixel-pause.svg?raw";
  import pixelPlay from "#lib/icons/pixel-play.svg?raw";
  import pixelPrevious from "#lib/icons/pixel-previous.svg?raw";
  import pixelReplay from "#lib/icons/pixel-replay.svg?raw";
  import type { Snippet } from "svelte";
  import type { Attachment } from "svelte/attachments";
  import { on } from "svelte/events";
  import { prefersReducedMotion } from "svelte/motion";

  let {
    id,
    label,
    steps,
    autoplay = false,
    children,
  }: {
    id: string;
    label: string;
    steps: readonly { title: string; detail?: string }[];
    autoplay?: boolean;
    children: Snippet<[number]>;
  } = $props();

  const INTERVAL = 2500;

  const stepping = new Steps(
    () => steps.length,
    () => autoplay && !prefersReducedMotion.current,
  );

  const pad = (n: number) => String(n).padStart(2, "0");

  const watch: Attachment<HTMLElement> = (card) => {
    const observer = new IntersectionObserver(([entry]) => (stepping.inView = entry?.isIntersecting ?? false), {
      threshold: 0.5,
    });
    observer.observe(card);
    return () => observer.disconnect();
  };

  const tick: Attachment = () => {
    if (!stepping.playing) return;
    const timer = setInterval(() => stepping.advance(), INTERVAL);
    return () => clearInterval(timer);
  };

  const followLinks: Attachment<HTMLElement> = (card) =>
    on(document, "click", (event) => {
      const link = event.target instanceof Element ? event.target.closest<HTMLElement>("a[data-step]") : null;
      const [target, n] = link?.dataset.step?.split("/") ?? [];
      if (target !== id || !n) return;
      event.preventDefault();
      stepping.go(Number(n) - 1);
      const box = card.getBoundingClientRect();
      if (box.top < 0 || box.bottom > window.innerHeight)
        card.scrollIntoView({ behavior: prefersReducedMotion.current ? "instant" : "smooth", block: "nearest" });
    });

  const markLinks: Attachment = () => {
    const current = `${id}/${stepping.index + 1}`;
    for (const link of document.querySelectorAll<HTMLElement>(`a[data-step^="${id}/"]`)) {
      if (link.dataset.step === current) link.setAttribute("aria-current", "step");
      else link.removeAttribute("aria-current");
    }
  };

  function onkeydown(event: KeyboardEvent) {
    if (event.key === "ArrowLeft") stepping.go(stepping.index - 1);
    else if (event.key === "ArrowRight") stepping.go(stepping.index + 1);
    else return;
    event.preventDefault();
  }
</script>

<figure {id} aria-label={label} aria-describedby="{id}-caption" {@attach watch} {@attach tick} {@attach followLinks} {@attach markLinks} class="stepper-figure">
  <div class="stepper-card">
  <div class="stepper-stage">
    {@render children(stepping.index)}
  </div>
  </div>
  <figcaption>
  <div id="{id}-caption" class="captions">
    {#each steps as { title, detail }, i (i)}
      <div class={["stepper-caption", "stacked", i !== stepping.index && "away"]}>
        <p class="stepper-title">{title}</p>
        {#if detail}<code class="stepper-detail">{detail}</code>{/if}
      </div>
    {/each}
  </div>
  <div class="stepper-controls" role="group" aria-label="Steps">
    <div class="stepper-pager">
    <button
      type="button"
      {onkeydown}
      class={["stepper-button", stepping.playing && "stepper-playing", "glass-focus"]}
      aria-label={stepping.playing ? "Pause" : "Play steps"}
      onclick={() => (stepping.playing ? stepping.pause() : stepping.play())}
    >
      <Icon svg={stepping.playing ? pixelPause : pixelPlay} class="stepper-icon" />
    </button>
    <button
      type="button"
      {onkeydown}
      class="stepper-button glass-focus"
      aria-label="Start over"
      disabled={stepping.atStart}
      onclick={() => stepping.go(0)}
    >
      <Icon svg={pixelReplay} class="stepper-icon" />
    </button>
    </div>
    <div class="stepper-pager">
      <button
        type="button"
        {onkeydown}
        class="stepper-button glass-focus"
        aria-label="Previous step"
        aria-keyshortcuts="ArrowLeft"
        disabled={stepping.atStart && !stepping.playing}
        onclick={() => stepping.go(stepping.atStart ? steps.length - 1 : stepping.index - 1)}
      >
        <Icon svg={pixelPrevious} class="stepper-icon" />
      </button>
      <p class="counter" aria-live={stepping.playing ? "off" : "polite"}>
        <span aria-hidden="true">{pad(stepping.index + 1)} / {pad(steps.length)}</span>
        <span class="visually-hidden">Step {stepping.index + 1} of {steps.length}: {steps[stepping.index]?.title}</span>
      </p>
      <button
        type="button"
        {onkeydown}
        class="stepper-button glass-focus"
        aria-label="Next step"
        aria-keyshortcuts="ArrowRight"
        disabled={stepping.atEnd && !stepping.playing}
        onclick={() => stepping.go(stepping.atEnd ? 0 : stepping.index + 1)}
      >
        <Icon svg={pixelNext} class="stepper-icon" />
      </button>
    </div>
  </div>
  </figcaption>
</figure>

<style>
  .captions {
    display: grid;
  }

  .stacked {
    grid-row: 1;
    grid-column: 1;
  }

  .away {
    visibility: hidden;
  }

  .counter {
    min-inline-size: 4.5rem;
    text-align: center;
    font-family: var(--font-pixel);
    font-size: var(--type-caption);
    letter-spacing: 0.08em;
    font-variant-numeric: tabular-nums;
    color: var(--text-secondary);
  }
</style>
