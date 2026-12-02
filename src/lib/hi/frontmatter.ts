import { Schema } from "effect";

const Href = Schema.String.check(
  Schema.isPattern(/^(https:\/\/|mailto:|\/)/, {
    message: "must be an https:// URL, a mailto: link or a path on the site",
  }),
);

const ICONS = ["email", "github", "linkedin", "x", "rss", "link"] as const;

export const LINK_ICONS = [
  "symbol",
  "archive",
  "brush",
  "cloud",
  "database",
  "eye",
  "github",
  "hourglass",
  "laptop",
  "list",
  "requests",
  "sparkle",
  "speed",
  "sync",
  "user",
  "zap",
] as const;
export type LinkIcon = (typeof LINK_ICONS)[number];
export type SocialIcon = (typeof ICONS)[number];

export const HiFrontmatter = Schema.Struct({
  card: Schema.Struct({
    name: Schema.NonEmptyString,
    role: Schema.NonEmptyString,
    email: Schema.NonEmptyString,
    domain: Schema.NonEmptyString,
  }),
  socials: Schema.Array(
    Schema.Struct({
      label: Schema.NonEmptyString,
      href: Href,
      icon: Schema.Literals(ICONS),
    }),
  ),
  links: Schema.Array(
    Schema.Struct({
      title: Schema.NonEmptyString,
      note: Schema.optional(Schema.NonEmptyString),
      href: Href,
      icon: Schema.Literals(LINK_ICONS),
    }),
  ),
});

export type HiFrontmatterInput = typeof HiFrontmatter.Encoded;
