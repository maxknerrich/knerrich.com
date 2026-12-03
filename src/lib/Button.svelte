<script lang="ts">
  import Icon from "#lib/icons/Icon.svelte";
  import arrow from "#lib/icons/arrow.svg?raw";
  import type { Snippet } from "svelte";
  import { newTab } from "#lib/links.ts";
  import Roll from "#lib/Roll.svelte";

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

<a {href} target={tab.target} rel={tab.rel} class={["glass-button glass-edge roll", variant === "primary" ? "glass-primary" : "glass-secondary"]}>
  <Icon svg={arrow} class="glass-icon" />
  <Roll>{@render children()}</Roll>
</a>
