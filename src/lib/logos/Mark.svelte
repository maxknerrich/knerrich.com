<script lang="ts">
  import type { SVGAttributes } from "svelte/elements";
  import type { Mark } from "#lib/stickers/cut.ts";

  let {
    mark,
    class: className,
    style,
    color,
    xmlns,
    "shape-rendering": shapeRendering,
  }: { mark: Mark } & Pick<SVGAttributes<SVGSVGElement>, "class" | "style" | "color" | "xmlns" | "shape-rendering"> =
    $props();
</script>

<svg
  {xmlns}
  class={className}
  {style}
  {color}
  shape-rendering={shapeRendering}
  viewBox={mark.box.join(" ")}
  aria-hidden="true"
>
  {#each mark.paths as { d, paint = "fill" }, index (index)}
    <path
      {d}
      fill={paint === "line" ? "none" : "currentColor"}
      stroke={paint === "fill" ? "none" : "currentColor"}
      stroke-width={mark.line}
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  {/each}
</svg>
