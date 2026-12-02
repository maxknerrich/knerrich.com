<script module lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { color, media, motion } from "#lib/styles/tokens.stylex.ts";

  const letterIn = stylex.keyframes({
    "0%": { color: color["--text-dim"] },
    "35%": { color: color["--glow"] },
    "100%": { color: color["--text-secondary"] },
  });

  const letterOut = stylex.keyframes({
    from: { color: color["--text-secondary"] },
    to: { color: color["--text-dim"] },
  });

  const typed = stylex.create({
    letter: {
      color: { default: null, [media.entrance]: color["--text-dim"] },
    },
    on: {
      color: color["--text-secondary"],
      animationName: { default: "none", [media.entrance]: letterIn },
      animationDuration: motion["--duration-letter"],
      animationTimingFunction: "ease-out",
      animationFillMode: "both",
    },
    off: {
      animationName: { default: "none", [media.entrance]: letterOut },
      animationDuration: motion["--duration-letter"],
      animationTimingFunction: "ease-out",
      animationFillMode: "both",
    },
  });

  const looks = {
    plain: stylex.attrs(typed.letter).class ?? "",
    on: stylex.attrs(typed.letter, typed.on).class ?? "",
    off: stylex.attrs(typed.letter, typed.off).class ?? "",
  };

  const escape = (letter: string) => letter.replace(/[&<>"]/g, (character) => `&#${character.charCodeAt(0)};`);
</script>

<script lang="ts">
  import type { Attachment } from "svelte/attachments";
  import { followScroll } from "#lib/scroll-follow.ts";
  import { type } from "#lib/styles/shared.ts";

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

<span {@attach typeOnScroll} {...stylex.attrs(type.secondary)}>{@html markup}</span>
