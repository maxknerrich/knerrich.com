<script lang="ts">
  import type { ClassValue } from "svelte/elements";
  import { parseIcon } from "./parse.ts";

  let { svg: source, class: className, label }: { svg: string; class?: ClassValue; label?: string } = $props();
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
  class={className}
>
  {@html svg.inner}
</svg>
