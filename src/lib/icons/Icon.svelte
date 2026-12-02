<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import type { StaticStyles } from "@stylexjs/stylex";
  import { parseIcon } from "./parse.ts";

  let { svg: source, style, label }: { svg: string; style?: StaticStyles; label?: string } = $props();
  const svg = $derived(parseIcon(source));
</script>

<svg
  viewBox={svg.attributes.viewBox}
  fill={svg.attributes.fill}
  stroke={svg.attributes.stroke}
  stroke-width={svg.attributes["stroke-width"]}
  stroke-linecap={svg.linecap}
  stroke-linejoin={svg.linejoin}
  shape-rendering={svg.attributes["shape-rendering"]}
  role={label ? "img" : undefined}
  aria-label={label}
  aria-hidden={label ? undefined : "true"}
  class={stylex.attrs(style).class}
>
  {@html svg.inner}
</svg>
