<script lang="ts">
  import "#lib/styles/board.css";
  import Icon from "#lib/icons/Icon.svelte";
  import Stepper from "#lib/Stepper.svelte";
  import type { EmbedProps } from "#lib/embeds/props.ts";
  import { actors, label, rows, steps } from "./agent-search";

  let { id, autoplay = false }: EmbedProps<"agent-search-steps"> = $props();
</script>

<Stepper {id} {label} {steps} {autoplay}>
  {#snippet children(index)}
    {@const step = steps[index] ?? steps[0]}
    <div class="board-row">
      {#each actors as actor, a (actor.name)}
        {#if a > 0}
          {@const flowing = Math.min(step.from, step.to) === a - 1}
          <span class={["board-link", flowing && "board-flowing"]} aria-hidden="true">
            <span class={["board-end", "board-from", flowing && "board-end-flowing"]}></span>
            <span class={["board-end", "board-to", flowing && "board-end-flowing"]}></span>
            {#if flowing}
              {#key index}<span class={["board-packet", "board-looping", step.to < step.from && "board-backwards"]}></span>{/key}
            {/if}
          </span>
        {/if}
        <section
          class={["board-panel", step.from === a ? "board-active" : step.to !== a && "board-idle"]}
          aria-label={actor.name}
        >
          <header class="board-head type-caps">
            <Icon svg={actor.icon} class="board-icon" />{actor.name}
            {#if step.from === a}<span class="board-meta">{step.label}</span>{/if}
          </header>
          <div class="board-body">
            {#each rows.filter((row) => row.actor === a) as row (row.key)}
              <div class={["board-field", row.step > index && "board-gone", row.step === index && "board-lit"]}>
                <span class="board-key">{row.key}</span>
                <span class="board-value">{row.value}</span>
              </div>
            {/each}
          </div>
        </section>
      {/each}
    </div>
  {/snippet}
</Stepper>
