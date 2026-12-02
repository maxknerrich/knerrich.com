import github from "#lib/icons/github.svg?raw";
import linkedin from "#lib/icons/linkedin.svg?raw";
import x from "#lib/icons/x.svg?raw";

export const EMAIL = "hey@knerrich.com";
export const MAILTO = `mailto:${EMAIL}`;

export const SOCIAL = [
  {
    label: "LinkedIn",
    handle: "Max Knerrich",
    href: "https://www.linkedin.com/in/maxknerrich/",
    icon: linkedin,
  },
  {
    label: "GitHub",
    handle: "@maxknerrich",
    href: "https://github.com/maxknerrich",
    icon: github,
  },
  {
    label: "X",
    handle: "@maxknerrich",
    href: "https://x.com/maxknerrich",
    icon: x,
  },
] as const;
