<script lang="ts" module>
  import { prefersReducedMotion } from "svelte/motion";


  class Loop {
    enhanced = $state(false);
    playing = $state(false);
    #held = false;
    #node: HTMLVideoElement | undefined;

    attach = (node: HTMLVideoElement) => {
      this.#node = node;
      this.enhanced = true;
      const sync = () => (this.playing = !node.paused);
      node.addEventListener("play", sync);
      node.addEventListener("pause", sync);
      const near = new IntersectionObserver(
        ([entry]) => {
          if (!entry?.isIntersecting) return;
          node.preload = "auto";
          near.disconnect();
        },
        { rootMargin: "100% 0px" },
      );
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry?.isIntersecting) node.pause();
          else if (!this.#held && !prefersReducedMotion.current) void node.play().catch(() => {});
        },
        { threshold: 0.5 },
      );
      near.observe(node);
      observer.observe(node);
      return () => {
        near.disconnect();
        observer.disconnect();
        node.removeEventListener("play", sync);
        node.removeEventListener("pause", sync);
      };
    };

    toggle() {
      const node = this.#node;
      if (!node) return;
      this.#held = !node.paused;
      if (node.paused) void node.play().catch(() => {});
      else node.pause();
    }
  }
</script>

<script lang="ts">
  import "#lib/styles/media-blocks.css";
  import Icon from "#lib/icons/Icon.svelte";
  import pixelPause from "#lib/icons/pixel-pause.svg?raw";
  import pixelPlay from "#lib/icons/pixel-play.svg?raw";
  import type { EmbedProps } from "./props";

  let { src, poster, alt, caption, width, height }: EmbedProps<"video"> & { width?: number; height?: number } =
    $props();

  const loop = new Loop();
</script>

<figure>
  <div class="frame">
    <video
      {@attach loop.attach}
      class="media"
      {src}
      {poster}
      {width}
      {height}
      aria-label={alt}
      controls={!loop.enhanced}
      muted
      loop
      playsinline
      preload="none"
    ></video>
    {#if loop.enhanced}
      <button
        type="button"
        class="media-block-round-control glass-focus toggle"
        aria-label={loop.playing ? "Pause video" : "Play video"}
        onclick={() => loop.toggle()}
      >
        <Icon svg={loop.playing ? pixelPause : pixelPlay} class="media-block-icon" />
      </button>
    {/if}
  </div>
  {#if caption}
    <figcaption class="media-block-caption">{caption}</figcaption>
  {/if}
</figure>

<style>
  .frame {
    position: relative;
    overflow: hidden;
    border-radius: var(--radius-card);
    background-color: var(--night);
  }

  .media {
    display: block;
    inline-size: 100%;
    block-size: auto;
  }

  .toggle {
    position: absolute;
    inset-block-end: var(--space-12);
    inset-inline-end: var(--space-12);
    cursor: pointer;
  }
</style>
