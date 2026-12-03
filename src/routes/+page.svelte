<script lang="ts">
  import { resolve } from "$app/paths";
  import BrandGlow from "#lib/BrandGlow.svelte";
  import Button from "#lib/Button.svelte";
  import { EMAIL, MAILTO } from "#lib/contact.ts";
  import OgImage from "#lib/OgImage.svelte";
  import { homeJsonLd, NAME, SITE } from "#lib/site.ts";
  import TypeIn from "#lib/TypeIn.svelte";
  import { pauseOffscreen, playInView } from "#lib/in-view.ts";
  import { easeInOut, followScroll } from "#lib/scroll-follow.ts";
  import Icon from "#lib/icons/Icon.svelte";
  import arrow from "#lib/icons/arrow.svg?raw";
  import lwWorks from "#lib/logos/lw-works.svg?raw";
  import pixelCopied from "#lib/icons/pixel-copied.svg?raw";
  import porsche from "#lib/logos/porsche.svg?raw";
  import tldraw from "#lib/logos/tldraw.svg?raw";
  import type { Attachment } from "svelte/attachments";
  import Roll from "#lib/Roll.svelte";
  import WritingList from "#lib/WritingList.svelte";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();
  const headline = "I design and engineer software, from sync engines to car dashboards.";
  const also = headline.replace("I design", "I also design");

  let stickers = $state<{ Stickers: typeof import("#lib/Stickers.svelte").default; hydrated: number }>();
  $effect(() => {
    const hydrated = performance.now();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const painted = requestAnimationFrame(() => {
      timer = setTimeout(
        () => void import("#lib/Stickers.svelte").then(({ default: Stickers }) => (stickers = { Stickers, hydrated })),
      );
    });
    return () => {
      cancelAnimationFrame(painted);
      clearTimeout(timer);
    };
  });

  const offers = [
    {
      id: "agents",
      kicker: "Consulting",
      title: "Building with agents",
      pitch: "Your team wants to move faster with agents, but isn't sure how to use them well. I work with your developers and your setup until they can.",
      points: [
        { term: "Feedback loops", text: "every change is checked as soon as it's written." },
        { term: "Environments", text: "each agent works in its own copy of the project." },
        { term: "Validation", text: "types, tests and a real browser before anyone reviews." },
        { term: "Coaching", text: "what to hand an agent, how to ask, how to check the result." },
      ],
      subject: "Consulting: building with agents",
    },
    {
      id: "design",
      kicker: "Product",
      title: "Design engineering",
      pitch: "You have an idea and need someone to make it real. I design it, build it, or both, from first sketch to shipped product.",
      points: [
        { term: "", text: "Product and interface design" },
        { term: "", text: "Design systems and prototypes" },
        { term: "", text: "Front-end and local-first engineering" },
        { term: "", text: "Websites and 3D illustration" },
      ],
      subject: "Project: design engineering",
    },
  ] as const;

  const experience = [
    {
      dates: "Dec 2025–present",
      role: "Design Engineer",
      org: "Freelance · Sydney, remote worldwide",
      description:
        "Working with agencies and product teams across software development, UX, and interface design.",
    },
    {
      dates: "Sep–Dec 2025",
      role: "Senior Software & UX Engineer",
      org: "lw.works · Full-time · Germany, remote",
    },
    {
      dates: "Aug 2023–Mar 2025",
      role: "UX Design, Driver Experience",
      org: "Porsche · Internship, then working student · Weissach",
      description:
        "Contributed to UX concept development and the Macan and Cayenne infotainment redesign, with responsibility for maps, media, and shared interface elements including notifications.",
    },
    {
      dates: "Oct 2022–Aug 2023",
      role: "User Experience Designer",
      org: "LITERACY GmbH · Working student · Stuttgart",
      description:
        "Led UX design for Annex Tracker, a legaltech product for M&A annex-list workflows. Created rapid prototypes to evaluate product directions and user flows.",
    },
  ];

  const education = [
    {
      dates: "2021–2025",
      role: "B.Sc. Computer Science and Media",
      org: "Hochschule der Medien, Stuttgart",
      description: "Bachelor thesis on synchronizing external APIs with local-first applications.",
    },
  ];

  const GROWN = 0.7;
  const growOnScroll: Attachment<HTMLElement> = (grid) => {
    const content = grid.parentElement;
    if (!content) return;
    let from = 1;
    let grown = 1;
    const draw = () => (grid.style.scale = String(from + (1 - from) * grown));
    const observer = new ResizeObserver(() => {
      from = content.clientWidth / grid.offsetWidth;
      draw();
    });
    observer.observe(grid);
    observer.observe(content);
    const unfollow = followScroll(
      (box) => (innerHeight - box.top) / (innerHeight * GROWN),
      (progress) => {
        grown = easeInOut(progress);
        draw();
      },
    )(grid);
    return () => {
      observer.disconnect();
      unfollow?.();
    };
  };
  const driftOnScroll: Attachment<HTMLElement> = (card) => {
    const image = card.querySelector("img");
    if (!image) return;
    let spare = 0;
    return followScroll(
      (box) => {
        spare = (image.offsetHeight - card.clientHeight) / 2;
        return (innerHeight - box.top) / (innerHeight + box.height);
      },
      (progress) => (image.style.translate = `0 ${(1 - progress * 2) * spare}px`),
    )(card);
  };
</script>

<svelte:head>
  <title>Max Knerrich · Building with agents, design engineering</title>
  <meta
    name="description"
    content="I set software teams up to build with agents. {also} Sydney, worldwide. Ex-Porsche."
  />
  <link rel="canonical" href="{SITE}/" />
  <meta property="og:site_name" content={NAME} />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="Max Knerrich · Building with agents, design engineering" />
  <meta
    property="og:description"
    content="I set software teams up to build with agents. {also} Based in Sydney, available worldwide."
  />
  <meta property="og:url" content="{SITE}/" />
  <OgImage page="index" alt={headline} />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:creator" content="@maxknerrich" />
  {@html homeJsonLd}
</svelte:head>

{#snippet tagList(tags: readonly string[])}
  <ul aria-label="Tags" class="site-plain-list inline tags type-small">
    {#each tags as tag (tag)}
      <li class="tag">{tag}</li>
    {/each}
  </ul>
{/snippet}

{#snippet rows(items: { dates: string; role: string; org: string; description?: string }[])}
  <dl class="site-plain-list site-rows">
    {#each items as item (item.role)}
      <div {@attach playInView} class="site-row experience scroll-reveal">
        <dt class="dates type-small type-muted">{item.dates}</dt>
        <dd>
          <p class="type-lead">{item.role}</p>
          <p class="org type-body type-secondary">{item.org}</p>
          {#if item.description}
            <p class="role type-body type-muted">{item.description}</p>
          {/if}
        </dd>
      </div>
    {/each}
  </dl>
{/snippet}

<main id="main" tabindex="-1" class="site-content">
  <section aria-labelledby="intro" class="hero">
    <p class="statement type-h3 scroll-reveal scroll-now" style:--reveal-delay="500ms">
      I set teams up to build with agents. Freelance design engineer.
    </p>
    <div class="hero-bottom">
      {#if stickers}<stickers.Stickers hydrated={stickers.hydrated} />{/if}
      <div class="hero-meta type-small scroll-reveal scroll-now" style:--reveal-delay="650ms">
        <p data-pin="place" class="inline place type-secondary">Sydney, AU</p>
        <div class="inline hero-place">
          <p class="type-secondary">Available worldwide</p>
          <a href="#about" {@attach pauseOffscreen} class="site-link shimmer glass-focus"
            >Scroll to explore ↓</a
          >
        </div>
      </div>
      <h1 id="intro" class="type-display reveal-focus">
        I design and engineer software, <span class="type-secondary">from sync engines to car dashboards.</span>
      </h1>
    </div>
  </section>

  <section
    id="about"
    aria-labelledby="about-heading"
    class="section column"
  >
    <h2 id="about-heading" {@attach playInView} class="type-small type-muted scroll-reveal">About</h2>
    <div class="columns about-columns">
      <p {@attach playInView} class="type-lead scroll-reveal">
        At Porsche, I built prototyping design systems and worked on the Macan's infotainment
        experience. <TypeIn
          text="My interest in local-first software shaped my thesis on bidirectional sync with REST APIs."
        />
      </p>
      <p {@attach playInView} class="type-body type-secondary scroll-reveal scroll-later">
        Today, I set teams up to build with agents, and I design and build software for clients worldwide.
      </p>
    </div>
    <ul
      aria-label="Companies I've worked with"
      {@attach playInView}
      class="site-plain-list inline logos trusted type-secondary scroll-reveal"
    >
      <li class="logo-item">
        <Icon svg={tldraw} label="tldraw" class="trusted-logo" />
      </li>
      <li class="logo-item">
        <Icon svg={lwWorks} label="lw.works" class="trusted-logo" />
      </li>
      <li class="logo-item">
        <Icon svg={porsche} label="Porsche" class="trusted-logo porsche-logo" />
      </li>
    </ul>
  </section>

  <section id="work" aria-labelledby="work-heading" class="section">
    <div class="column">
      <h2 id="work-heading" {@attach playInView} class="type-h1 scroll-reveal">
        Selected work. <TypeIn text="Projects I'm proud of." />
      </h2>
      <div class="columns">
        <p {@attach playInView} class="type-lead scroll-reveal">
          I work with agencies and product teams <span class="type-secondary"
            >across software development, UX, and interface design.</span
          >
        </p>
        <p {@attach playInView} class="type-body type-secondary scroll-reveal scroll-later">
          From 3D illustrations for tldraw to the infotainment in a Porsche.
        </p>
      </div>
    </div>

    <ul {@attach growOnScroll} class="site-plain-list grid grow">
      {#each data.projects as project, i (project.slug)}
        <li {@attach playInView} class={["scroll-reveal", i % 2 === 1 && "scroll-later"]}>
          <a
            id={`project-${project.slug}`}
            href={resolve("/projects/[slug]", { slug: project.slug })}
            aria-labelledby={`project-${project.slug}-title`}
            aria-describedby={`project-${project.slug}-meta`}
            {@attach driftOnScroll} class="roll glass-edge glass-card project image-project"
          >
            <enhanced:img
              src={project.card}
              alt=""
              sizes="(max-width: 600px) 100vw, 50vw"
              loading="lazy"
              decoding="async"
              class="image parallax"
            />
            {@render tagList(project.services)}
            <div class="caption">
              <h3 id={`project-${project.slug}-title`} class="type-h3">
                <Roll hover="Open case study">{project.title}</Roll>
              </h3>
              <p id={`project-${project.slug}-meta`} class="type-small type-secondary">
                {project.industry} · {project.year}
              </p>
            </div>
          </a>
        </li>
      {/each}
    </ul>
  </section>

  <section
    id="writing"
    aria-labelledby="writing-heading"
    class="section column"
  >
    <h2 id="writing-heading" {@attach playInView} class="type-h2 scroll-reveal">
      Writing. <TypeIn text="Notes I keep tending." />
    </h2>
    {#if data.recent.length}
      <WritingList entries={data.recent} />
      <div {@attach playInView} class="scroll-reveal">
        <Button href={resolve("/writing")}>All writing</Button>
      </div>
    {:else}
      <p {@attach playInView} class="action type-lead type-secondary scroll-reveal">
        The first pieces are coming soon.
      </p>
    {/if}
  </section>

  <section
    id="experience"
    aria-labelledby="experience-heading"
    class="section column"
  >
    <h2 id="experience-heading" {@attach playInView} class="type-h2 scroll-reveal">
      Experience. <TypeIn text="Where I've worked." />
    </h2>
    {@render rows(experience)}
    <h3 {@attach playInView} class="education type-h3 scroll-reveal">Education</h3>
    {@render rows(education)}
  </section>

  <section id="contact" aria-labelledby="contact-heading" class="contact column">
    <div class="glow"><BrandGlow /></div>
    <h2 id="contact-heading" {@attach playInView} class="type-h1 scroll-reveal">
      Work with me. <TypeIn text="Two ways to start." />
    </h2>
    <ul class="site-plain-list offers">
      {#each offers as offer, i (offer.id)}
        <li {@attach playInView} class={["offer-item", "scroll-reveal", i % 2 === 1 && "scroll-later"]}>
          <a
            href={`${MAILTO}?subject=${encodeURIComponent(offer.subject)}`}
            aria-labelledby={`offer-${offer.id} offer-${offer.id}-action`}
            aria-describedby={`offer-${offer.id}-pitch`}
            data-offer={offer.id}
            class="roll glass-edge glass-card offer"
          >
            <span data-pin={`offer-${offer.id}`} class="sticker-pin"></span>
            <p class="tag offer-tag type-small">{offer.kicker}</p>
            <h3 id={`offer-${offer.id}`} class="type-h3">{offer.title}</h3>
            <p id={`offer-${offer.id}-pitch`} class="type-body type-secondary">{offer.pitch}</p>
            <ul class="site-plain-list points">
              {#each offer.points as point (point.text)}
                <li class="point type-body type-secondary">
                  <Icon svg={pixelCopied} class="check" />
                  <span>{#if point.term}<span class="term">{point.term}:</span>{" "}{/if}{point.text}</span>
                </li>
              {/each}
            </ul>
            <span id={`offer-${offer.id}-action`} class="offer-action type-body">
              <Icon svg={arrow} class="glass-icon" />
              <Roll hover={EMAIL}>Contact me</Roll>
            </span>
          </a>
        </li>
      {/each}
    </ul>
  </section>
</main>

<style>
  @keyframes shimmer {
    0% {
      background-position: 100% 0;
    }

    60% {
      background-position: 0% 0;
    }

    100% {
      background-position: 0% 0;
    }
  }

  .inline {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
  }

  .hero {
    display: flex;
    flex-direction: column;
    min-block-size: calc(100svh - var(--landing-header-height));
    padding-block-start: var(--hero-space);
    padding-block-end: var(--nav-clearance);
  }

  .statement {
    max-inline-size: 28.75rem;
    margin-inline-start: 50%;

    @media (--phone) {
      margin-inline-start: 0;
    }
  }

  .hero-bottom {
    margin-block-start: auto;
    padding-block-start: var(--space-64);
  }

  .hero-meta {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: baseline;
    row-gap: var(--space-8);
    margin-block-end: var(--space-40);

    @media (--phone) {
      grid-template-columns: 1fr;
      margin-block-end: var(--space-24);
    }
  }

  .hero-place {
    justify-content: space-between;
    column-gap: var(--space-24);
    row-gap: var(--space-8);
  }

  .place {
    gap: var(--space-12);
  }

  .shimmer {
    color: transparent;
    background-image: var(--shimmer);
    background-size: 250% 100%;
    background-position: 0% 0;
    background-clip: text;
    animation-name: none;
    animation-duration: var(--duration-shimmer);
    animation-timing-function: ease-in-out;
    animation-iteration-count: infinite;

    &:hover {
      color: transparent;
    }

    @media (--motion) {
      animation-name: shimmer;
    }
  }

  .section {
    margin-block-start: var(--landing-section-space);
    scroll-margin-block-start: var(--space-40);
  }

  .column {
    max-inline-size: var(--text-column);
    margin-inline: auto;
  }

  .columns {
    display: grid;
    grid-template-columns: minmax(0, 32.1875rem) minmax(0, 17.8125rem);
    justify-content: space-between;
    gap: var(--space-24);
    margin-block-start: var(--intro-space);

    @media (--phone) {
      grid-template-columns: 1fr;
    }
  }

  .about-columns {
    margin-block-start: var(--space-32);
  }

  .action {
    margin-block-start: var(--space-64);

    @media (--phone) {
      margin-block-start: var(--space-48);
    }
  }

  .trusted {
    margin-block-start: var(--space-96);

    @media (--phone) {
      margin-block-start: var(--space-64);
    }
  }

  .logos {
    column-gap: var(--space-32);
    row-gap: var(--space-16);
  }

  .logo-item {
    display: flex;
    align-items: center;
    min-block-size: 2.75rem;
  }

  .logo-item :global(.trusted-logo) {
    display: block;
    block-size: 1.25rem;
    inline-size: auto;
  }

  .logo-item :global(.porsche-logo) {
    block-size: 0.75rem;
  }

  .contact {
    position: relative;
    isolation: isolate;
    padding-block-start: var(--landing-section-space);
  }

  .glow {
    position: absolute;
    inset-block-start: 0;
    inset-inline-start: calc((100% - calc(100cqi + 2 * var(--page-margin))) / 2);
    z-index: -1;
    inline-size: calc(100cqi + 2 * var(--page-margin));
    block-size: calc(var(--landing-section-space) * 3);
    mask-image: var(--glow-mask);
  }

  .offers {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: var(--space-20);
    row-gap: var(--space-64);
    margin-block-start: calc(var(--intro-space) + var(--space-24));

    @media (--phone) {
      grid-template-columns: 1fr;
    }
  }

  .offer-item {
    display: grid;
  }

  .offer {
    display: flex;
    flex-direction: column;
    align-items: start;
    gap: var(--space-16);
    padding: var(--space-32);
    color: var(--text);
    text-decoration: none;
    outline-style: solid;
    outline-width: 1px;
    outline-color: transparent;
    --edge: var(--card-edge);
    box-shadow: none;
    transition-property: none;
    transition-duration: var(--duration-slow);

    @media (--phone) {
      padding: var(--space-24);
    }

    &:hover {
      color: var(--text);
      --edge: var(--secondary-hover-edge);
      box-shadow: var(--secondary-glow);
    }

    &:focus-visible {
      --edge: var(--secondary-hover-edge);
      box-shadow: var(--secondary-glow);
    }

    @media (--motion) {
      transition-property: box-shadow;
    }
  }

  .offer-tag {
    box-shadow: inset 0 0 0 1px var(--hairline);
  }

  .sticker-pin {
    position: absolute;
    inset-block-start: 0.25rem;
    inset-inline-end: 3.75rem;

    @media (--phone) {
      inset-block-start: 0.375rem;
      inset-inline-end: 2.75rem;
    }
  }

  .points {
    display: grid;
    align-self: stretch;
    gap: var(--space-12);
    margin-block-start: var(--space-8);
    padding-block-start: var(--space-20);
    border-block-start-width: 1px;
    border-block-start-style: solid;
    border-block-start-color: var(--hairline);
  }

  .point {
    display: grid;
    grid-template-columns: 1.125rem minmax(0, 1fr);
    column-gap: var(--space-12);
  }

  .point :global(.check) {
    inline-size: 1.125rem;
    block-size: 1.125rem;
    margin-block-start: var(--space-2);
    color: var(--glow);
  }

  .term {
    color: var(--text);
  }

  .offer-action {
    display: inline-flex;
    align-items: center;
    gap: var(--space-8);
    margin-block-start: auto;
    padding-block-start: var(--space-32);

    @media (--phone) {
      padding-block-start: var(--space-24);
    }
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-20);
    margin-block-start: var(--intro-space);

    @media (--phone) {
      grid-template-columns: 1fr;
    }
  }

  .project {
    display: block;
    scroll-margin-block-start: var(--space-40);
    overflow: hidden;
    color: var(--text);
    text-decoration: none;
    outline-style: solid;
    outline-width: 1px;
    outline-color: transparent;
    --edge: var(--card-edge);
    box-shadow: none;

    &:hover {
      color: var(--text);
      --edge: var(--secondary-hover-edge);
      box-shadow: var(--secondary-glow);
    }

    &:focus-visible {
      --edge: var(--secondary-hover-edge);
      box-shadow: var(--secondary-glow);
    }
  }

  .image-project {
    aspect-ratio: 670 / 738;

    @media (--phone) {
      aspect-ratio: 4 / 5;
    }
  }

  .image {
    position: absolute;
    inset: 0;
    z-index: -1;
    inline-size: 100%;
    block-size: 100%;
    object-fit: cover;
    transform: scale(1.06);
    transition-property: none;
    transition-duration: var(--duration-zoom);
    transition-timing-function: var(--ease-out);

    .project:is(:hover, :focus-visible) & {
      transform: scale(1);
    }

    @media (--motion) {
      transition-property: transform;
    }
  }

  .tags {
    position: absolute;
    inset-block-start: 1.5rem;
    inset-inline: 1.5rem;
    justify-content: end;
    gap: var(--space-8);

    @media (--phone) {
      inset-block-start: 1rem;
      inset-inline: 1rem;
    }
  }

  .tag {
    display: flex;
    align-items: center;
    block-size: 2.5rem;
    padding-inline: var(--space-16);
    border-radius: var(--radius-md);
    background-color: var(--pill);
    backdrop-filter: blur(10px);

    @media (--phone) {
      block-size: 2rem;
      padding-inline: var(--space-12);
    }
  }

  .caption {
    position: absolute;
    inset-inline: 0;
    inset-block-end: 0;
    display: flex;
    flex-direction: column;
    justify-content: end;
    gap: var(--space-4);
    min-block-size: 50%;
    padding: var(--space-32);
    background-image: var(--scrim);

    @media (--phone) {
      padding: var(--space-24);
    }
  }

  .experience {
    display: grid;
    grid-template-columns: 12.5rem minmax(0, 41.25rem);
    justify-content: space-between;
    gap: var(--space-8);
    padding-block: var(--space-32);

    @media (--phone) {
      grid-template-columns: 1fr;
      padding-block: var(--space-24);
    }
  }

  .dates {
    padding-block-start: var(--space-4);
  }

  .org {
    margin-block-start: var(--space-8);
  }

  .role {
    margin-block-start: var(--space-12);
  }

  .education {
    margin-block-start: var(--space-160);

    @media (--phone) {
      margin-block-start: var(--space-96);
    }
  }

  .grow {
    inline-size: max(100%, 100cqi + 2 * var(--page-margin) - 2 * var(--bleed-margin));
    margin-inline: calc((100% - max(100%, 100cqi + 2 * var(--page-margin) - 2 * var(--bleed-margin))) / 2);
    transform-origin: 50% 0;

    @media (--motion) {
      will-change: scale;
    }
  }

  .parallax {
    inset-block: calc(var(--parallax) * -1);
    block-size: calc(100% + var(--parallax) * 2);

    @media (--motion) {
      will-change: translate;
    }
  }
</style>
