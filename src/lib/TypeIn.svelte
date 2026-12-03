<script module lang="ts">
  const looks = { plain: "letter", on: "letter on", off: "letter off" };

  const escape = (letter: string) => letter.replace(/[&<>"]/g, (character) => `&#${character.charCodeAt(0)};`);
</script>

<script lang="ts">
  import type { Attachment } from "svelte/attachments";
  import { followScroll } from "#lib/scroll-follow.ts";

  let { text }: { text: string } = $props();

  const START = 0.9;
  const SPAN = 0.24;

  const letters = $derived([...text]);
  const markup = $derived(
    letters.map((letter) => (letter === " " ? " " : `<span class="${looks.plain}">${escape(letter)}</span>`)).join(""),
  );

  const typeOnScroll: Attachment<HTMLElement> = (node) => {
    const length = letters.length;
    const indexes = letters.flatMap((letter, i) => (letter === " " ? [] : [i]));
    const spans = [...node.children];
    const shown = spans.map(() => looks.plain);
    let most = 0;
    return followScroll(
      (box) => (innerHeight * START - box.top) / (innerHeight * SPAN),
      (progress) => {
        const count = Math.round(progress * length);
        most = Math.max(most, count);
        spans.forEach((span, k) => {
          const i = indexes[k] ?? length;
          const look = i < count ? looks.on : i < most ? looks.off : looks.plain;
          if (shown[k] === look) return;
          span.className = look;
          shown[k] = look;
        });
      },
    )(node);
  };
</script>

<span {@attach typeOnScroll} class="letters type-secondary">{@html markup}</span>

<style>
  @keyframes letter-in {
    0% {
      color: var(--text-dim);
    }

    35% {
      color: var(--glow);
    }

    100% {
      color: var(--text-secondary);
    }
  }

  @keyframes letter-out {
    from {
      color: var(--text-secondary);
    }

    to {
      color: var(--text-dim);
    }
  }

  .letters :global(.letter) {
    @media (--entrance) {
      color: var(--text-dim);
    }
  }

  .letters :global(.on) {
    color: var(--text-secondary);
    animation-name: none;
    animation-duration: var(--duration-letter);
    animation-timing-function: ease-out;
    animation-fill-mode: both;

    @media (--entrance) {
      animation-name: letter-in;
    }
  }

  .letters :global(.off) {
    animation-name: none;
    animation-duration: var(--duration-letter);
    animation-timing-function: ease-out;
    animation-fill-mode: both;

    @media (--entrance) {
      animation-name: letter-out;
    }
  }
</style>
