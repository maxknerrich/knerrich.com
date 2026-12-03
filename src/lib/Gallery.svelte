<script module lang="ts">
  import { on } from "svelte/events";

  type Slide = {
    sources: { srcset: string; type: string }[];
    sizes: string;
    src: string;
    alt: string;
    caption: string;
  };

  const SELECTOR = "figure > picture > img, figure > img";

  function slideOf(img: HTMLImageElement): Slide {
    const sources = [...(img.parentElement?.querySelectorAll("source") ?? [])].map((source) => ({
      srcset: source.srcset,
      type: source.type,
    }));
    const caption = img.closest("figure")?.querySelector("figcaption")?.textContent?.trim();
    const width = Number(img.getAttribute("width"));
    const sizes = width > 0 ? `(max-width: ${width}px) 100vw, ${width}px` : "100vw";
    return { sources, sizes, src: img.currentSrc || img.src, alt: img.alt, caption: caption || img.alt };
  }

  export class Gallery {
    slides = $state<Slide[]>([]);
    index = $state(0);
    dialog = $state<HTMLDialogElement>();

    get slide() {
      return this.slides[this.index];
    }
    get several() {
      return this.slides.length > 1;
    }

    step(by: number) {
      this.index = (this.index + by + this.slides.length) % this.slides.length;
    }

    attach = (root: HTMLElement) => {
      const openers = [...root.querySelectorAll<HTMLImageElement>(SELECTOR)].filter((img) => !img.closest("[data-embed]"));
      for (const img of openers) {
        img.role = "button";
        img.tabIndex = 0;
        img.ariaHasPopup = "dialog";
        img.ariaLabel = `Open image: ${img.alt}`;
        img.classList.add("gallery-opener");
      }
      const open = (target: EventTarget | null) => {
        const at = openers.findIndex((img) => img === target);
        if (at === -1) return false;
        this.slides = openers.map(slideOf);
        this.index = at;
        this.dialog?.showModal();
        return true;
      };
      const stops = [
        on(root, "click", (event) => open(event.target)),
        on(root, "keydown", (event) => {
          if ((event.key === "Enter" || event.key === " ") && open(event.target)) event.preventDefault();
        }),
      ];
      return () => stops.forEach((stop) => stop());
    };
  }
</script>

<script lang="ts">
  import "#lib/styles/media-blocks.css";
  import Icon from "#lib/icons/Icon.svelte";
  import close from "#lib/icons/close.svg?raw";
  import next from "#lib/icons/next.svg?raw";
  import previous from "#lib/icons/previous.svg?raw";

  let { gallery }: { gallery: Gallery } = $props();

  function onDialogKeydown(event: KeyboardEvent) {
    if (!gallery.several) return;
    if (event.key === "ArrowLeft") gallery.step(-1);
    else if (event.key === "ArrowRight") gallery.step(1);
    else return;
    event.preventDefault();
  }

  function onDialogClick(event: MouseEvent) {
    if (event.target instanceof Element && event.target.closest("img, button, p")) return;
    gallery.dialog?.close();
  }
</script>

<dialog
  bind:this={gallery.dialog}
  class="dialog"
  aria-label="Image gallery"
  onkeydown={onDialogKeydown}
  onclick={onDialogClick}
  onclose={() => (gallery.slides = [])}
>
  {#if gallery.slide}
    {@const slide = gallery.slide}
    <header class="top">
      <p class="counter" aria-live="polite">
        {#if gallery.several}{gallery.index + 1} / {gallery.slides.length}{/if}
      </p>
      <button
        type="button"
        class="glass-edge media-block-round-control button glass-focus"
        aria-label="Close"
        onclick={() => gallery.dialog?.close()}
      >
        <Icon svg={close} class="media-block-icon" />
      </button>
    </header>

    <figure class="stage">
      {#key gallery.index}
        <picture class="picture">
          {#each slide.sources as source (source.type)}
            <source class="source" srcset={source.srcset} type={source.type} sizes={slide.sizes} />
          {/each}
          <img class="image" src={slide.src} alt={slide.alt} />
        </picture>
      {/key}
      {#if gallery.several}
        <button
          type="button"
          class="glass-edge media-block-round-control button glass-focus step previous"
          aria-label="Previous image"
          onclick={() => gallery.step(-1)}
        >
          <Icon svg={previous} class="media-block-icon" />
        </button>
        <button
          type="button"
          class="glass-edge media-block-round-control button glass-focus step next"
          aria-label="Next image"
          onclick={() => gallery.step(1)}
        >
          <Icon svg={next} class="media-block-icon" />
        </button>
      {/if}
    </figure>

    <p class="caption">{slide.caption}</p>
  {/if}
</dialog>

<style>
  :global(.gallery-opener) {
    cursor: zoom-in;
    outline-style: solid;
    outline-width: 1px;
    outline-color: transparent;
    box-shadow: none;

    &:focus-visible {
      box-shadow: var(--focus-glow);
    }
  }

  .dialog {
    display: none;
    grid-template-rows: auto minmax(0, 1fr) auto;
    gap: var(--space-16);
    inline-size: 100%;
    block-size: 100dvh;
    max-inline-size: none;
    max-block-size: none;
    padding: var(--space-24);
    border-width: 0;
    background-color: var(--media-backdrop);
    backdrop-filter: var(--media-blur);
    color: var(--text);
    overscroll-behavior: contain;
    animation-name: none;
    animation-duration: var(--duration-slow);
    animation-timing-function: var(--ease-out);

    &:modal {
      display: grid;
    }

    @media (--phone) {
      padding: var(--space-12);
    }

    @media (--motion) {
      animation-name: fade-in;
    }

    &::backdrop {
      background-color: transparent;
    }
  }

  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .counter {
    padding-inline: var(--space-8);
    color: var(--text-secondary);
    font-variant-numeric: tabular-nums;
  }

  .stage {
    position: relative;
    display: grid;
    grid-template-rows: minmax(0, 1fr);
    grid-template-columns: minmax(0, 1fr);
    place-items: center;
    min-block-size: 0;
    padding-inline: var(--space-64);

    @media (--phone) {
      padding-inline: 0;
    }
  }

  .picture {
    display: contents;
  }

  .source {
    display: none;
  }

  .image {
    display: block;
    max-inline-size: 100%;
    max-block-size: 100%;
    inline-size: auto;
    block-size: auto;
    object-fit: contain;
    border-radius: var(--radius-md);
    background-color: var(--image-paper);
    animation-name: none;
    animation-duration: var(--duration-base);
    animation-timing-function: var(--ease-out);

    @media (--motion) {
      animation-name: fade-in;
    }
  }

  .button {
    background-color: var(--media-glass);
    transition-property: none;
    transition-duration: var(--duration-base);

    &:hover {
      background-color: var(--media-glass-hover);
    }

    @media (--motion) {
      transition-property: background-color, box-shadow;
    }
  }

  .step {
    position: absolute;
    inset-block-start: 50%;
    translate: 0 -50%;
    z-index: 1;
  }

  .previous {
    inset-inline-start: 0;
  }

  .next {
    inset-inline-end: 0;
  }

  .caption {
    max-inline-size: var(--measure);
    min-block-size: 1lh;
    margin-inline: auto;
    text-align: center;
    color: var(--text-secondary);
  }
</style>
