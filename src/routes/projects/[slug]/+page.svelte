<script lang="ts">
  import { resolve } from "$app/paths";
  import BrandGlow from "#lib/BrandGlow.svelte";
  import Button from "#lib/Button.svelte";
  import Icon from "#lib/icons/Icon.svelte";
  import back from "#lib/icons/back.svg?raw";
  import PageHead from "#lib/PageHead.svelte";
  import Prose from "#lib/Prose.svelte";
  import Roll from "#lib/Roll.svelte";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();
  const project = $derived(data.project);
  const backHref = $derived(`${resolve('/')}#project-${project.slug}`);
</script>

<PageHead
  title={project.title}
  description={project.description}
  path={`projects/${project.slug}`}
  type="article"
  alt={project.hero.alt}
  work={{ kind: "project", year: project.year }}
/>

<main id="main" tabindex="-1" class="page" style:--brand={project.color}>
  <article aria-labelledby="project-title">
    <header class="hero">
      <BrandGlow />
      <div class="hero-content">
        <nav aria-label="Back to selected work" class="back type-small type-secondary">
          <a href={backHref} class="site-link site-back-link glass-focus roll"><Icon svg={back} class="site-back-icon" /><Roll>Selected work</Roll></a>
        </nav>
        <h1 id="project-title" class="title type-display reveal-focus">
          {project.title}
        </h1>
        <p class="meta type-small type-secondary">{project.industry} · {project.year}</p>
        <p class="description type-lead type-secondary">
          {project.description}
        </p>
      </div>
    </header>

    <figure class="fold">
      <enhanced:img
        class="cover"
        style:aspect-ratio="{project.hero.picture.img.w} / {project.hero.picture.img.h}"
        src={project.hero.picture}
        alt={project.hero.alt}
        sizes={project.hero.sizes}
        fetchpriority="high"
      />
    </figure>

    <section id="about" aria-label="About the project" class="about">
      <div>
        {#if project.services.length}
          <h2 class="label type-small type-muted">Services</h2>
          <ul class="services type-lead">
            {#each project.services as service (service)}
              <li>{service}</li>
            {/each}
          </ul>
        {/if}
      </div>
      <div>
        <Prose blocks={project.about} />
        {#if project.website}
          <div class="website">
            <Button href={project.website}>Visit website</Button>
          </div>
        {/if}
      </div>
    </section>

    <div class="story">
      <Prose blocks={project.blocks} />
    </div>
  </article>
  <footer class={["article-column", "article-footer", project.footnotes && "article-footer-after-notes", "type-small", "type-secondary"]}>
    <a href={backHref} class="site-link site-back-link glass-focus roll"><Icon svg={back} class="site-back-icon" /><Roll>Selected work</Roll></a>
  </footer>
</main>

<style>
  @keyframes sink {
    exit 0% {
      transform: translateY(0);
      opacity: 1;
    }

    exit 100% {
      transform: translateY(35%);
      opacity: 0;
    }
  }

  @keyframes rise {
    entry 0% {
      transform: scale(0.92);
    }

    entry 100% {
      transform: scale(1);
    }
  }

  .page {
    inline-size: 100%;
  }

  .hero {
    position: relative;
    isolation: isolate;
    overflow: clip;
    margin-inline: calc(-1 * var(--page-margin));
    margin-block-start: calc(-1 * var(--landing-header-height));
    padding-inline: var(--page-margin);
    padding-block-start: calc(var(--landing-header-height) + var(--hero-space));
    padding-block-end: calc(var(--space-160) + var(--space-96));
    view-timeline-name: --hero;

    @media (--phone) {
      padding-block-end: calc(var(--space-64) + var(--space-64));
    }
  }

  .hero-content {
    display: grid;
    justify-items: center;
    text-align: center;
    max-inline-size: 60rem;
    margin-inline: auto;
    animation-name: none;
    animation-timeline: --hero;
    animation-timing-function: linear;
    animation-fill-mode: both;

    @supports (animation-timeline: scroll()) {
      animation-name: none;
    }

    @supports (animation-timeline: scroll()) {
      @media (--motion) {
        animation-name: sink;
      }
    }
  }

  .back {
    margin-block-end: var(--space-32);
  }

  .title {
    text-wrap: balance;
  }

  .meta {
    margin-block-start: var(--space-24);
  }

  .description {
    max-inline-size: 40rem;
    margin-inline: auto;
    margin-block-start: var(--space-64);
    text-wrap: balance;

    @media (--phone) {
      margin-block-start: var(--space-48);
    }
  }

  .fold {
    position: relative;
    z-index: 1;
    max-inline-size: var(--content-width);
    margin-inline: auto;
    margin-block-start: calc(-1 * var(--space-160));
    animation-name: none;
    animation-timeline: view();
    animation-timing-function: linear;
    animation-fill-mode: both;

    @media (--phone) {
      margin-block-start: calc(-1 * var(--space-64));
    }

    @supports (animation-timeline: scroll()) {
      animation-name: none;
    }

    @supports (animation-timeline: scroll()) {
      @media (--motion) {
        animation-name: rise;
      }
    }
  }

  .cover {
    display: block;
    inline-size: 100%;
    block-size: auto;
    border-radius: var(--radius-card);
  }

  .about {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
    gap: var(--space-64);
    max-inline-size: var(--article-width);
    margin-inline: auto;
    padding-block: var(--space-128);

    @media (--phone) {
      grid-template-columns: 1fr;
      gap: var(--space-40);
      padding-block: var(--space-64);
    }
  }

  .label {
    margin-block-end: var(--space-16);
  }

  .services {
    padding: 0;
    list-style: none;
    display: grid;
    gap: var(--space-4);
  }

  .website {
    margin-block-start: var(--space-32);
  }

  .story {
    max-inline-size: var(--article-width);
    margin-inline: auto;
  }
</style>
