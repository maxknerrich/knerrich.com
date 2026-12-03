<script lang="ts">
  import Icon from "#lib/icons/Icon.svelte";
  import knerrich from "#lib/logos/knerrich.svg?raw";
  import rss from "#lib/icons/rss.svg?raw";
  import soundOff from "#lib/icons/sound-off.svg?raw";
  import soundOn from "#lib/icons/sound-on.svg?raw";
  import { resolve } from "$app/paths";
  import { SOCIAL } from "#lib/contact.ts";
  import { newTab } from "#lib/links.ts";
  import Roll from "#lib/Roll.svelte";
  import { presetKey, soundSetting, warm } from "#lib/sound.svelte.ts";

  const year = new Date().getFullYear();
  const pages = [
    { label: "Work", href: resolve("/") },
    { label: "Writing", href: resolve("/writing") },
  ];
  const FEED = { label: "RSS feed", href: "/rss.xml", icon: rss } as const;

  function toggleSound() {
    soundSetting.toggle();
    if (soundSetting.quiet) return;
    warm();
    presetKey();
  }
</script>

<footer class="root">
  <div class="site-content top">
    <div class="sign">
      <Icon svg={knerrich} class="wordmark" />
      <p class="type-small type-muted">© {year} Max Knerrich</p>
      <a href="#main" class="link type-small glass-focus roll"><Roll>Back to top ↑</Roll></a>
    </div>

    <nav aria-label="Footer" class="nav">
      <ul class="site-plain-list pages">
        {#each pages as { label, href } (href)}
          <li><a {href} class="link type-body glass-focus roll"><Roll>{label}</Roll></a></li>
        {/each}
      </ul>
      <ul class="site-plain-list icons">
        {#each [...SOCIAL, FEED] as { label, href, icon } (href)}
          {@const tab = newTab(href)}
          <li>
            <a {href} target={tab.target} rel={tab.rel} aria-label={label} title={label} class="link icon glass-focus">
              <Icon svg={icon} class="glyph" />
            </a>
          </li>
        {/each}
        <li>
          <button
            type="button"
            aria-label="Sound"
            aria-pressed={!soundSetting.quiet}
            title={soundSetting.quiet ? "Sound off" : "Sound on"}
            onclick={toggleSound}
            class="link icon glass-focus"
          >
            <Icon svg={soundSetting.quiet ? soundOff : soundOn} class="glyph" />
          </button>
        </li>
      </ul>
    </nav>
  </div>
</footer>

<style>
  .root {
    position: sticky;
    inset-block-end: 0;
    z-index: -1;
    max-block-size: 100dvh;
    overflow-y: auto;
    scroll-padding-block-end: var(--nav-clearance);
    padding-inline: var(--page-margin);
    padding-block-start: var(--space-96);
    padding-block-end: var(--nav-clearance);
    background-color: var(--night);
    background-image: var(--graph-paper);
    background-size: var(--graph-paper-size);

    @media (--phone) {
      padding-block-start: var(--space-64);
    }
  }

  .top {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: start;
    gap: var(--space-48);
  }

  .sign {
    display: grid;
    justify-items: start;
    gap: var(--space-8);
  }

  .sign :global(.wordmark) {
    display: block;
    inline-size: auto;
    block-size: 1.5rem;
    margin-block-end: var(--space-16);
  }

  .nav {
    display: grid;
    justify-items: end;
    gap: var(--space-24);

    @media (--phone) {
      justify-items: start;
    }
  }

  .pages {
    display: flex;
    gap: var(--space-32);
  }

  .icons {
    display: flex;
    margin-inline: calc((var(--space-20) - 2.75rem) / 2);
  }

  .link {
    color: var(--text-secondary);
    text-decoration: none;
    transition-property: none;
    transition-duration: var(--duration-base);

    &:hover {
      color: var(--text);
    }

    @media (--motion) {
      transition-property: color;
    }
  }

  .icon {
    display: grid;
    place-items: center;
    inline-size: 2.75rem;
    block-size: 2.75rem;
    border-radius: var(--radius-md);
  }

  .icon :global(.glyph) {
    inline-size: var(--space-20);
    block-size: var(--space-20);
  }
</style>
