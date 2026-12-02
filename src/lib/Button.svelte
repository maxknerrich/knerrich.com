<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import Icon from "#lib/icons/Icon.svelte";
  import arrow from "#lib/icons/arrow.svg?raw";
  import type { Snippet } from "svelte";
  import { newTab } from "#lib/links.ts";
  import Roll from "#lib/Roll.svelte";
  import { glass } from "#lib/styles/shared.ts";
  import { rollMarker } from "#lib/styles/tokens.stylex.ts";

  let {
    href,
    variant = "secondary",
    children,
  }: {
    href: string;
    variant?: "primary" | "secondary";
    children: Snippet;
  } = $props();
  const tab = $derived(newTab(href));
</script>

<a {href} target={tab.target} rel={tab.rel} {...stylex.attrs(glass.button, glass.edge, glass[variant], rollMarker)}>
  <Icon svg={arrow} style={glass.icon} />
  <Roll>{@render children()}</Roll>
</a>
