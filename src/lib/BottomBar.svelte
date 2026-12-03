<script lang="ts">
  import Icon from "#lib/icons/Icon.svelte";
  import arrowIcon from "#lib/icons/arrow.svg?raw";
  import email from "#lib/icons/email.svg?raw";
  import { flushSync } from "svelte";
  import { onNavigate } from "$app/navigation";
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import { EMAIL, MAILTO, SOCIAL } from "#lib/contact.ts";
  import { presetKey, warm, whoosh } from "#lib/sound.svelte.ts";
  import { newTab } from "#lib/links.ts";
  import Roll from "#lib/Roll.svelte";

  const pages = [
    { routes: ["/", "/projects"], href: resolve("/"), label: "Work" },
    { routes: ["/writing"], href: resolve("/writing"), label: "Writing" },
  ];
  const sectionOf = (route: string | null | undefined) =>
    pages.find(({ routes }) => routes.some((id) => route === id || (id !== "/" && route?.startsWith(`${id}/`))))?.href;

  const lit = $derived(sectionOf(page.route.id));
  let releasing = $state<string>();
  onNavigate(({ from, to }) => {
    const before = sectionOf(from?.route.id);
    if (before === sectionOf(to?.route.id)) return;
    presetKey();
    releasing = before;
  });

  let contactOpen = $state(false);
  let card = $state<HTMLElement>();
  let button = $state<HTMLElement>();
  let bar = $state<HTMLElement>();
  let origin = $state(0);
  let hoverOpened = false;
  let leaveTimer: ReturnType<typeof setTimeout> | undefined;
  const LEAVE = 250;

  function aim(event: ToggleEvent) {
    if (event.newState !== "open" || !button || !bar) return;
    const center = (box: DOMRect) => box.left + box.width / 2;
    const offset = center(button.getBoundingClientRect()) - center(bar.getBoundingClientRect());
    flushSync(() => (origin = offset));
  }

  function hoverIn(event: PointerEvent) {
    warm();
    if (event.pointerType !== "mouse") return;
    clearTimeout(leaveTimer);
    if (contactOpen) return;
    card?.showPopover();
    hoverOpened = true;
  }

  function hoverOut(event: PointerEvent) {
    if (event.pointerType !== "mouse" || !hoverOpened) return;
    clearTimeout(leaveTimer);
    leaveTimer = setTimeout(() => card?.hidePopover(), LEAVE);
  }
  let copied = $state(false);
  let copiedTimer: ReturnType<typeof setTimeout> | undefined;

  async function copy() {
    try {
      await navigator.clipboard.writeText(EMAIL);
    } catch {
      return;
    }
    copied = true;
    clearTimeout(copiedTimer);
    copiedTimer = setTimeout(() => (copied = false), 1600);
  }
</script>

{#snippet arrow()}
  <Icon svg={arrowIcon} class="glass-icon" />
{/snippet}

<nav aria-label="Main" bind:this={bar} class="bar">
  <div class="panel">
    <ul class="list">
      {#each pages as { href, label } (href)}
        {@const current = href === lit}
        {@const released = href === releasing}
        <li>
          <a
            {href}
            aria-current={current ? "page" : undefined}
            onpointerenter={warm}
            onfocus={warm}
            ontransitionrun={() => released && (releasing = undefined)}
            class={["glass-focus", "glass-edge", "item", current && "current", released && "releasing", "roll"]}
          >
            <Roll>{label}</Roll>
          </a>
        </li>
      {/each}
    </ul>
  </div>
  <button
    type="button"
    popovertarget="contact-card"
    bind:this={button}
    onpointerenter={hoverIn}
    onpointerleave={hoverOut}
    onfocus={warm}
    onclick={(event) => hoverOpened && event.detail && event.preventDefault()}
    class="glass-button glass-edge glass-primary floating">
    Contact
  </button>
</nav>

<section
  id="contact-card"
  popover="auto"
  aria-label="Contact"
  bind:this={card}
  onpointerenter={hoverIn}
  onpointerleave={hoverOut}
  onbeforetoggle={aim}
  ontoggle={(event) => {
    contactOpen = event.newState === "open";
    whoosh(contactOpen);
    if (!contactOpen) hoverOpened = false;
  }}
  class="panel contact"
  style:transform-origin="calc(50% + {origin}px) 100%"
>
  <dl class="contact-list">
    <div class="contact-row" style:--row={0}>
      <dt class="contact-label">
        <Icon svg={email} label="Email" class="contact-glyph" />
      </dt>
      <dd class="contact-value">
        <a href={MAILTO} class="contact-link glass-focus roll"><Roll>{EMAIL}</Roll></a>
      </dd>
      <dd class="contact-action">
        <button type="button" onclick={copy} class="copy glass-focus">
          <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
        </button>
      </dd>
    </div>
    {#each SOCIAL as { label, handle, href, icon }, i (href)}
      {@const tab = newTab(href)}
      <div class="contact-row" style:--row={i + 1}>
        <dt class="contact-label">
          <Icon svg={icon} {label} class="contact-glyph" />
        </dt>
        <dd class="contact-value">
          <a {href} target={tab.target} rel={tab.rel} class="contact-link contact-stretch glass-focus roll"><Roll>{handle}</Roll></a>
        </dd>
        <dd class="contact-action">{@render arrow()}</dd>
      </div>
    {/each}
  </dl>
</section>

<style>
  .bar {
    position: fixed;
    z-index: var(--stack-bar);
    inset-block-end: calc(var(--bar-offset) + env(safe-area-inset-bottom));
    inset-inline-start: 50%;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: var(--space-8);
    white-space: nowrap;
  }

  .panel {
    border-radius: var(--radius-card);
    background-color: var(--overlay);
    background-image: var(--nav-fill);
    box-shadow: var(--nav-shadow);
  }

  .list {
    display: flex;
    gap: var(--space-4);
    padding: var(--space-4);
    list-style: none;
  }

  .item {
    display: flex;
    align-items: center;
    gap: var(--space-10);
    padding-block: var(--space-12);
    padding-inline-start: var(--space-16);
    padding-inline-end: var(--space-24);
    border-radius: var(--radius-md);
    font-size: var(--type-label);
    line-height: 1.3;
    letter-spacing: -0.02em;
    color: var(--text-muted);
    background-color: transparent;
    background-image: linear-gradient(103deg, var(--button-fill-from), var(--button-fill-to));
    --edge: radial-gradient(circle at 0 0, var(--button-edge-from), var(--button-edge-to));
    box-shadow: none;
    translate: 0 0;
    text-decoration: none;
    transition-property: none;
    transition-duration: var(--duration-press);
    transition-timing-function: var(--ease-spring);

    @media (--small) {
      padding-inline-start: var(--space-12);
      padding-inline-end: var(--space-16);
    }

    &:hover {
      color: var(--text-muted);
      background-color: var(--nav-hover);
    }

    &:focus-visible {
      box-shadow: var(--focus-glow);
    }

    @media (--motion) {
      transition-property: background-color, color, box-shadow, translate, --button-fill-from, --button-fill-to, --button-edge-from, --button-edge-to;
    }

    &::before {
      content: "";
      inline-size: 0.375rem;
      block-size: 0.375rem;
      flex-shrink: 0;
      border-radius: 50%;
      background-color: var(--dot);
      box-shadow: none;
      transition-property: none;
      transition-duration: var(--duration-base);
      transition-timing-function: var(--ease-out);
    }

    @media (--motion) {
      &::before {
        transition-property: background-color, box-shadow;
      }
    }
  }

  .current {
    color: var(--text);
    --button-fill-from: var(--nav-current-fill-from);
    --button-fill-to: var(--nav-current-fill-to);
    --button-edge-from: var(--nav-current-edge-from);
    --button-edge-to: var(--nav-current-edge-to);
    box-shadow: var(--nav-current-shadow);
    translate: 0 -2px;

    &:hover {
      color: var(--text);
    }

    &:focus-visible {
      box-shadow: var(--focus-glow);
    }

    &::before {
      background-color: var(--glow);
      box-shadow: var(--dot-glow);
    }
  }

  .releasing {
    transition-delay: var(--switch-delay);

    &::before {
      transition-delay: var(--switch-delay);
    }
  }

  .floating {
    background-color: var(--overlay);
  }

  .contact {
    position: fixed;
    inset: auto;
    inset-block-end: calc(var(--above-bar) + env(safe-area-inset-bottom));
    inset-inline-start: 50%;
    translate: -50% 0;
    inline-size: min(26rem, calc(100vw - 2 * var(--space-16)));
    padding: var(--space-8);
    border-width: 0;
    color: var(--text);
    opacity: 1;
    scale: 1;
    transition-property: none;
    transition-behavior: allow-discrete;
    transition-duration: var(--duration-pop-fade), var(--duration-pop), var(--duration-pop), var(--duration-pop);
    transition-timing-function: cubic-bezier(0.2, 1.3, 0.35, 1);

    @media (--phone) {
      inline-size: calc(100vw - 2 * var(--space-8));
    }

    &:not(:popover-open) {
      opacity: 0;
      scale: 0.3 0.15;
      transition-duration: var(--duration-slow);
      transition-timing-function: cubic-bezier(0.5, 0, 0.75, 0);
    }

    @starting-style {
      opacity: 0;
      scale: 0.3 0.15;
    }

    @media (--motion) {
      transition-property: opacity, scale, display, overlay;
    }
  }

  .contact-list {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
  }

  .contact-row {
    position: relative;
    display: grid;
    grid-column-start: 1;
    grid-column-end: -1;
    grid-template-columns: subgrid;
    align-items: center;
    column-gap: var(--space-24);
    min-block-size: var(--space-48);
    padding-inline: var(--space-12);
    border-radius: var(--radius-md);
    background-color: transparent;
    opacity: 1;
    translate: 0 0;
    transition-property: none;
    transition-duration: var(--duration-base), var(--duration-slow), var(--duration-slow);
    transition-timing-function: ease, ease-out, ease-out;
    transition-delay: 0s, calc(80ms + var(--row) * 35ms), calc(80ms + var(--row) * 35ms);

    @media (--phone) {
      column-gap: var(--space-12);
    }

    &:hover {
      background-color: var(--nav-hover);
    }

    @starting-style {
      opacity: 0;
      translate: 0 0.5rem;
    }

    @media (--motion) {
      transition-property: background-color, opacity, translate;
    }
  }

  .contact-label {
    display: flex;
    color: var(--text-muted);
  }

  .contact-label :global(.contact-glyph) {
    inline-size: var(--space-20);
    block-size: var(--space-20);
  }

  .contact-value {
    min-inline-size: 0;
    overflow: hidden;
    font-size: var(--type-label);
    letter-spacing: -0.02em;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .contact-link {
    color: var(--text);
    text-decoration: none;

    &:hover {
      color: var(--text);
    }
  }

  .contact-stretch {
    &::after {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: var(--radius-md);
    }
  }

  .contact-action {
    display: flex;
    align-self: center;
    justify-content: end;
    color: var(--text-muted);
  }

  .copy {
    padding-block: var(--space-4);
    padding-inline: var(--space-12);
    border-width: 1px;
    border-style: solid;
    border-color: var(--hairline);
    border-radius: var(--radius-pill);
    background-color: var(--nav-hover);
    color: var(--text-secondary);
    font-family: var(--font-mono);
    font-size: var(--type-small);
    font-weight: 400;
    letter-spacing: 0.06em;
    text-transform: uppercase;

    &:hover {
      background-color: var(--hairline);
      color: var(--text);
    }
  }
</style>
