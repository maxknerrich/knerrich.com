# Links page

`/hi`: the business card, a one-line bio with icons for my profiles, and a list of link cards. How it works is in [docs/hi.md](../../hi.md).

- Loads no site stylesheet or SvelteKit script: one HTML file with its CSS inline, the fonts and the card script.
- Only one font loads, Switzer, from the same URL as the rest of the site; the card's mono print is baked into outlines at build.
- Shows the page before the card; the card then falls in from the top showing its back, bounces where it rests, and turns to the front.
- Dragging turns the card about both axes with the finger; on release it settles upright on a face, never upside down. A tap, a click, Enter or Space tosses it: it jumps, turns over and lands. Taps in quick succession never lift it higher than one toss from rest.
- A drag starting on the card moves the card; the page scrolls from anywhere else.
- The card is as wide as the column on a phone and draws over the content around it while it tumbles, never clipped by its box.
- On a phone, one column as wide as the card. On desktop, the card on the left and the headshot, bio, icons and links on the right, centred against it; the card is at least 36rem wide on a 1440px window.
- Link cards are square like the site's offer cards, each with its icon; the website card shows the K.
- The graph paper never shows through the link cards or profile icons.
- The graph paper covers the whole page, strongest around the card and barely visible at the edges.
- A resting card still shows its metal: the light drifts across it for a few seconds after load and after any interaction, then the page goes idle; never with reduced motion.
- Lighthouse scores 100 in every category on desktop and mobile (mobile performance can dip to 99 run to run). Without a GPU the card is flat and the 3D renderer never loads.
- My name sits faintly behind the card, solid (the graph paper never shows through it), lit from the top left.
- The card clinks when it lands, including after a tap's toss, and rattles after a hard landing.
- A tap or the start of a drag makes a short pickup scrape; the card is otherwise silent while dragged.
- Both sounds stay quiet when the site's sound is off.
- A tap on the left half of the card turns it the other way from a tap on the right half.
- No sideways scroll at any width, in either orientation.
- On a landscape phone the card takes at most half the height, and the page scrolls from beside it.
- On a phone the card is at the very top and the first links show without scrolling.
- The name and role appear once, on the card; without JavaScript they show above the bio instead. The headshot sits beside the bio on a phone and above it on desktop.
- With reduced motion, the card is already in place showing the front and turns without spinning.
- Without JavaScript or WebGL, there is no empty space where the card would be.
- Name, role, bio, profile icons and link cards come from `src/content/hi/index.md`; a wrong icon or link fails the check in the editor and the build.
