<script lang="ts">
  import { playInTurn } from "#lib/in-view.ts";
  import type { EmbedProps } from "./props";

  let { items }: EmbedProps<"stats"> = $props();

  const columns = [undefined, undefined, "two", "three", "two"];
</script>

<ul class={["list", columns[items.length]]}>
  {#each items as { value, label } (label)}
    <li {@attach playInTurn()} class="item scroll-reveal">
      <p class="value">{value}</p>
      <p class="type-small type-secondary label">{label}</p>
    </li>
  {/each}
</ul>

<style>
  .list {
    display: grid;
    column-gap: var(--space-32);
    row-gap: var(--space-40);
    padding: 0;
    list-style: none;
  }

  .two {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .three {
    grid-template-columns: repeat(3, minmax(0, 1fr));

    @media (--phone) {
      grid-template-columns: minmax(0, 1fr);
    }
  }

  .item {
    position: relative;
    container-type: inline-size;
    display: grid;
    align-content: start;
    gap: var(--space-12);
    padding-block-start: var(--space-20);
    border-block-start-width: 1px;
    border-block-start-style: solid;
    border-block-start-color: var(--hairline);

    &::before {
      content: "";
      position: absolute;
      inset-block-start: -1px;
      inset-inline-start: 0;
      inline-size: var(--space-24);
      block-size: var(--space-2);
      background-color: var(--brand);
    }
  }

  .value {
    color: var(--text);
    font-size: min(var(--type-h2), 26cqi);
    line-height: 1;
    letter-spacing: -0.04em;
    white-space: nowrap;
  }

  .label {
    text-wrap: pretty;
  }
</style>
