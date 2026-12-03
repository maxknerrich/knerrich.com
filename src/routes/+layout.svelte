<script lang="ts">
  import '../app.css';
  import 'virtual:tokens.css';
  import '#lib/styles/shared.css';
  import { afterNavigate, beforeNavigate, onNavigate } from '$app/navigation';
  import { resolve } from '$app/paths';
  import BottomBar from '#lib/BottomBar.svelte';
  import Mark from '#lib/logos/Mark.svelte';
  import { symbol } from '#lib/stickers/symbol.ts';
  import SiteFooter from '#lib/SiteFooter.svelte';
  import switzer from '../fonts/switzer-variable.woff2';
  import { soundSetting, warmOnFirstUse } from '#lib/sound.svelte.ts';
  import { onMount } from 'svelte';
  import type { LayoutProps } from './$types';

  let { children }: LayoutProps = $props();
  let hasNavigated = $state(false);
  onMount(() => {
    soundSetting.load();
    return warmOnFirstUse();
  });

  onNavigate((navigation) => {
    if (navigation.from?.url.pathname !== navigation.to?.url.pathname) hasNavigated = true;
  });

  beforeNavigate(({ from, to }) => {
    if (from?.url.pathname !== to?.url.pathname) document.documentElement.style.scrollBehavior = 'auto';
  });
  afterNavigate(() => {
    document.documentElement.style.removeProperty('scroll-behavior');
  });
</script>

<svelte:head>
  <link rel="alternate" type="application/atom+xml" title="Writing · Max Knerrich" href="/rss.xml" />
  <link rel="preload" href={switzer} as="font" type="font/woff2" crossorigin="anonymous" />
</svelte:head>

<div class="root" class:navigated={hasNavigated}>
  <div class="page">
    <a class="skip" href="#main">Skip to content</a>

    <header class="site-content header">
      <a class="home site-link glass-focus" href={resolve('/')} aria-label="Knerrich, home">
        <Mark mark={symbol} />
      </a>
    </header>

    <BottomBar />

    {@render children()}
  </div>

  <SiteFooter />
</div>

<style>
  .root {
    position: relative;
    isolation: isolate;
    display: flex;
    flex-direction: column;
    min-block-size: 100dvh;
    background-color: var(--night);
    font-weight: 500;
  }

  .navigated {
    --duration-entrance: 0ms;
    --entrance-delay-scale: 0;
  }

  .page {
    display: flex;
    flex-direction: column;
    flex-grow: 1;
    container-type: inline-size;
    padding-inline: var(--page-margin);
    padding-block-end: var(--space-128);
    background-color: var(--night);

    @media (--phone) {
      padding-block-end: var(--space-96);
    }
  }

  .skip {
    position: absolute;
    z-index: 20;
    inset-block-start: 1rem;
    inset-inline-start: 1rem;
    padding-block: var(--space-8);
    padding-inline: var(--space-16);
    border-radius: var(--radius-md);
    background-color: var(--overlay);
    transform: translateY(-200%);

    &:focus {
      transform: translateY(0);
    }
  }

  .header {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    block-size: var(--landing-header-height);
  }

  .home > :global(svg) {
    display: block;
    inline-size: auto;
    block-size: 1.875rem;

    @media (--phone) {
      block-size: 1.5rem;
    }
  }
</style>
