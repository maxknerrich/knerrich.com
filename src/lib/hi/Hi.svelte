<script lang="ts">
  import type { Picture } from "@sveltejs/enhanced-img";
  import { parseIcon } from "#lib/icons/parse.ts";
  import arrow from "#lib/icons/arrow.svg?raw";
  import email from "#lib/icons/email.svg?raw";
  import github from "#lib/icons/github.svg?raw";
  import linkedin from "#lib/icons/linkedin.svg?raw";
  import x from "#lib/icons/x.svg?raw";
  import rss from "#lib/icons/rss.svg?raw";
  import linkIcon from "#lib/icons/link.svg?raw";
  import pixelArchive from "#lib/icons/pixel-archive.svg?raw";
  import pixelBrush from "#lib/icons/pixel-brush.svg?raw";
  import pixelCloud from "#lib/icons/pixel-cloud.svg?raw";
  import pixelDatabase from "#lib/icons/pixel-database.svg?raw";
  import pixelEye from "#lib/icons/pixel-eye.svg?raw";
  import pixelGithub from "#lib/icons/pixel-github.svg?raw";
  import pixelHourglass from "#lib/icons/pixel-hourglass.svg?raw";
  import pixelLaptop from "#lib/icons/pixel-laptop.svg?raw";
  import pixelList from "#lib/icons/pixel-list.svg?raw";
  import pixelRequests from "#lib/icons/pixel-requests.svg?raw";
  import pixelSparkle from "#lib/icons/pixel-sparkle.svg?raw";
  import pixelSpeed from "#lib/icons/pixel-speed.svg?raw";
  import pixelSync from "#lib/icons/pixel-sync.svg?raw";
  import pixelUser from "#lib/icons/pixel-user.svg?raw";
  import pixelZap from "#lib/icons/pixel-zap.svg?raw";
  import { newTab } from "#lib/links.ts";
  import type { LinkIcon, SocialIcon } from "#lib/hi/frontmatter.ts";
  import Mark from "#lib/logos/Mark.svelte";
  import OgImage from "#lib/OgImage.svelte";
  import type { Hi } from "#lib/server/hi.ts";
  import { SITE } from "#lib/site.ts";
  import { symbol } from "#lib/stickers/symbol.ts";
  import { palette } from "#lib/styles/tokens.stylex.ts";

  let { hi, headshot }: { hi: Hi; headshot: Picture } = $props();

  const title = $derived(`${hi.card.name} · ${hi.card.role}`);
  const description = $derived(`${hi.card.role}. Email, profiles and links.`);
  const SOCIAL = { email, github, linkedin, x, rss, link: linkIcon } satisfies Record<SocialIcon, string>;
  const PIXEL = {
    archive: pixelArchive,
    brush: pixelBrush,
    cloud: pixelCloud,
    database: pixelDatabase,
    eye: pixelEye,
    github: pixelGithub,
    hourglass: pixelHourglass,
    laptop: pixelLaptop,
    list: pixelList,
    requests: pixelRequests,
    sparkle: pixelSparkle,
    speed: pixelSpeed,
    sync: pixelSync,
    user: pixelUser,
    zap: pixelZap,
  } satisfies Record<Exclude<LinkIcon, "symbol">, string>;
</script>

{#snippet icon(source: string, className: string)}
  {@const svg = parseIcon(source)}
  <svg
    viewBox={svg.attributes.viewBox}
    fill={svg.attributes.fill}
    stroke={svg.attributes.stroke}
    stroke-width={svg.attributes["stroke-width"]}
    stroke-linecap={svg.linecap}
    stroke-linejoin={svg.linejoin}
    shape-rendering={svg.attributes["shape-rendering"]}
    class={className}
    aria-hidden="true">{@html svg.inner}</svg>
{/snippet}

<svelte:head>
  <title>{title}</title>
  <meta name="description" content={description} />
  <meta name="theme-color" content={palette.night} />
  <link rel="canonical" href={`${SITE}/hi`} />
  <meta property="og:site_name" content={hi.card.name} />
  <meta property="og:type" content="profile" />
  <meta property="og:title" content={title} />
  <meta property="og:description" content={description} />
  <meta property="og:url" content={`${SITE}/hi`} />
  <OgImage page="index" alt={title} />
  <meta name="twitter:card" content="summary_large_image" />
</svelte:head>


<main class="hi">
  <section class="stage" aria-label="Business card" data-card-stage>
    <div class="stage-name" aria-hidden="true"></div>
    <canvas class="stage-canvas" aria-hidden="true" data-card-canvas></canvas>
    <button
      class="stage-flip"
      type="button"
      aria-label="Flip the business card"
      hidden
      data-card-flip
    ></button>
    <p class="stage-hint" aria-hidden="true">Drag or tap to flip</p>
  </section>

  <header class="profile">
    <hgroup class="identity">
      <h1 class="name">{hi.card.name}</h1>
      <p class="role">{hi.card.role}</p>
    </hgroup>
      <picture class="avatar">
        {#each Object.entries(headshot.sources) as [format, srcset] (format)}
          <source type={`image/${format}`} {srcset} />
        {/each}
        <img
          src={headshot.img.src}
          width={headshot.img.w}
          height={headshot.img.h}
          alt={`Portrait of ${hi.card.name}`}
          decoding="async"
        />
      </picture>
    <div class="bio">{@html hi.bio}</div>
    <nav aria-label="Profiles">
      <ul class="socials" role="list">
        {#each hi.socials as social (social.href)}
          {@const tab = newTab(social.href)}
          <li>
            <a class="social" href={social.href} aria-label={social.label} target={tab.target} rel={tab.rel}>
              {@render icon(SOCIAL[social.icon], "social-icon")}
            </a>
          </li>
        {/each}
      </ul>
    </nav>
  </header>

  <nav class="links" aria-label="Links">
    <ul role="list">
      {#each hi.links as link (link.href)}
        {@const tab = newTab(link.href)}
        <li>
          <a class="link" href={link.href} target={tab.target} rel={tab.rel}>
            <span class="link-icon">
              {#if link.icon === "symbol"}
                <Mark mark={symbol} class="link-symbol" />
              {:else}
                {@render icon(PIXEL[link.icon], "link-glyph")}
              {/if}
            </span>
            <span class="link-body">
              <span class="link-text">
                <span class="link-title">{link.title}</span>
                {#if link.note}<span class="link-note">{link.note}</span>{/if}
              </span>
              {@render icon(arrow, "link-arrow")}
            </span>
          </a>
        </li>
      {/each}
    </ul>
  </nav>
</main>
