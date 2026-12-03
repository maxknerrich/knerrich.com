<script module lang="ts">
  import { claudeCodeArt, operaHouseArt, type Art } from "#lib/stickers/art.ts";
  import { boxOf as cutBox, cutOf, maskOf, type Mark } from "#lib/stickers/cut.ts";
  import * as marks from "#lib/stickers/marks.ts";
  import porsche911Colour from "#lib/stickers/colour/porsche-911.svg";
  import porscheColour from "#lib/stickers/colour/porsche.svg";
  import figmaColour from "#lib/stickers/colour/figma.svg";
  import typescriptColour from "#lib/stickers/colour/typescript.svg";
  import svelteColour from "#lib/stickers/colour/svelte.svg";
  import nixosColour from "#lib/stickers/colour/nixos.svg";
  import hdmColour from "#lib/stickers/colour/hdm.svg";
  import { media, palette, stack, stickerMotion, timing } from "#lib/styles/tokens.ts";

  type Em = [x: number, y: number];
  type Pin = { pin: string; rotate: number; wide: Em; phone: Em };
  type Spot = Pin | { zone: "writing" };
  const CHAPTERS = [
    ["home", "Home base"],
    ["work", "Where I've worked"],
    ["tools", "Tools I build with"],
    ["craft", "Building with agents"],
    ["offers", "Two ways to start"],
  ] as const;
  type Chapter = (typeof CHAPTERS)[number][0];
  type Sticker = {
    label: string;
    chapter: Chapter;
    mark: Mark;
    badge?: "holo" | "chrome" | "foil";
    ink?: string;
    colourFile?: string;
    art?: Art;
    at?: Spot;
    lights?: string;
  };

  const STICKERS: readonly Sticker[] = [
    {
      label: "Knerrich",
      chapter: "home",
      mark: marks.symbol,
      badge: "chrome",
      ink: palette.stickerGraphite,
      at: { pin: "[data-pin=place]", rotate: -8, wide: [4, -8], phone: [2.1, -2.5] },
    },
    {
      label: "Sydney Opera House",
      chapter: "home",
      mark: marks.operaHouse,
      art: operaHouseArt,
      ink: "var(--opera-sail)",
      at: { pin: "[data-pin=place]", rotate: 6, wide: [9.443, 0.4781], phone: [8.264, 0.5246] },
    },
    {
      label: "Porsche 911",
      chapter: "work",
      mark: marks.porsche911,
      colourFile: porsche911Colour,
      at: { pin: "[data-pin=place]", rotate: 8, wide: [27, -4.5], phone: [20.7, -2.5] },
    },
    {
      label: "Porsche",
      chapter: "work",
      mark: marks.porsche,
      colourFile: porscheColour,
      at: { pin: "#about-heading", rotate: -6, wide: [6.1698, 0.6319], phone: [5.2135, 0.6527] },
    },
    {
      label: "Claude Code",
      chapter: "craft",
      mark: marks.claudeCode,
      art: claudeCodeArt,
      ink: "var(--brand-claude)",
      at: { zone: "writing" },
    },
    { label: "Figma", chapter: "tools", mark: marks.figma, colourFile: figmaColour },
    { label: "TypeScript", chapter: "tools", mark: marks.typescript, colourFile: typescriptColour },
    { label: "Svelte", chapter: "tools", mark: marks.svelte, colourFile: svelteColour },
    { label: "Nix", chapter: "tools", mark: marks.nixos, colourFile: nixosColour },
    { label: "Effect", chapter: "tools", mark: marks.effect, ink: "var(--sticker-ink)" },
    { label: "Docker", chapter: "tools", mark: marks.docker, ink: "var(--brand-docker)" },
    {
      label: "Local-first software",
      chapter: "tools",
      mark: marks.localFirst,
      ink: "var(--sticker-ink)",
      at: { pin: "[data-pin=place]", rotate: 10, wide: [18, -10], phone: [14.6, -2.5] },
    },
    {
      label: "OpenAI",
      chapter: "craft",
      mark: marks.openai,
      badge: "holo",
      ink: "var(--sticker-ink)",
      at: { zone: "writing" },
    },
    { label: "React", chapter: "tools", mark: marks.react, ink: "var(--brand-react)" },
    { label: "Next.js", chapter: "tools", mark: marks.nextjs, ink: "var(--sticker-ink)" },
    { label: "LW Works", chapter: "work", mark: marks.lwWorks, ink: "var(--sticker-ink)" },
    { label: "HdM Stuttgart", chapter: "work", mark: marks.hdm, colourFile: hdmColour },
    {
      label: "Building with agents",
      chapter: "offers",
      mark: marks.sparkle,
      badge: "foil",
      ink: "var(--sticker-ink)",
      at: { pin: "[data-pin=offer-agents]", rotate: -9, wide: [0, 0], phone: [0, 0] },
      lights: "[data-offer=agents]",
    },
    {
      label: "Design engineering",
      chapter: "offers",
      mark: marks.brush,
      badge: "foil",
      ink: "var(--sticker-ink)",
      at: { pin: "[data-pin=offer-design]", rotate: 8, wide: [0, 0], phone: [0, 0] },
      lights: "[data-offer=design]",
    },
  ];

  const LONG_PER_ASPECT = 0.1;
  const LONG_MAX = 1.2;

  function frameOf({ badge, mark }: Sticker) {
    const size = "var(--sticker-size)";
    if (badge) return { width: `calc(${size} * var(--sticker-round))`, aspect: 1 };
    const [, , w, h] = cutBox(cutOf(mark));
    const long = Math.min(LONG_MAX, 1 + LONG_PER_ASPECT * (Math.max(w / h, h / w) - 1));
    return { width: `calc(${size} * ${Math.sqrt(w / h) * long})`, aspect: w / h };
  }
</script>

<script lang="ts">
  import { tick } from "svelte";
  import { prefersReducedMotion } from "svelte/motion";
  import { MediaQuery, SvelteSet } from "svelte/reactivity";
  import Icon from "#lib/icons/Icon.svelte";
  import cross from "#lib/icons/cross.svg?raw";
  import LogoMark from "#lib/logos/Mark.svelte";
  import {
    FLAT,
    along,
    fold,
    foldedShare,
    normalAt,
    placed,
    type Fold,
    type Outline,
    type Vec,
  } from "#lib/stickers/fold.ts";
  import { onView } from "#lib/in-view.ts";
  import { whenIdle } from "#lib/idle.ts";
  import { drop as dropSound, peel, stick, warm } from "#lib/sound.svelte.ts";

  let { hydrated }: { hydrated: number } = $props();
  const uid = $props.id();

  type Phase = "flat" | "peeling" | "carried";
  type Placed = Sticker & {
    phase: Phase;
    x: number;
    y: number;
    rotate: number;
    tilt: number;
    outline: Outline;
    band: number;
    origin: Vec;
    z: number;
    fold: Fold;
    light: Vec;
    settling: boolean;
    placed: boolean;
    moved: boolean;
    offset: Vec;
    inBook: boolean;
    unfit: boolean;
    fall: number | undefined;
    seen: boolean;
    hovered: boolean;
  };
  type Kept = {
    book?: string[];
    moved?: Record<string, [x: number, y: number, rotate: number]>;
  };

  const sheens = { holo: "holo-sheen", chrome: "chrome-sheen", foil: "holo-sheen" } as const;
  const KEPT = "stickers:page";

  const RELEASE = 0.85;
  const MIN_PULL = 1;
  const FLING = 260;
  const AIM = 6;
  const CARRIED = 0.2;
  const STILL = 0.15;
  const TILT_PER_SPEED = 9;
  const TILT_MAX = 14;
  const TURN_PER_WHEEL = 0.15;
  const EASE = { duration: timing.slowMs, easing: stickerMotion.ease };
  const LINE_PX = 16;
  const NEAR = 120;
  const FALL_AFTER = 1300;
  const FALL_STAGGER = 120;
  const FALL_ON_SCROLL = 500;
  const MOUNT_BATCH = 1;
  const SHELF_BATCH = 3;
  const SHELF_ORDER = new Map(
    CHAPTERS.flatMap(([chapter]) => STICKERS.filter((s) => s.chapter === chapter)).map(({ label }, index) => [label, index]),
  );

  let layer = $state<HTMLElement>();
  let drawer = $state<HTMLElement>();
  let open = $state(false);
  let mounted = $state(0);
  let settled = $state(false);
  let shelved = $state(0);
  const shelve = () => (shelved = STICKERS.length);
  function shelveSlowly() {
    if (shelved >= STICKERS.length) return;
    shelved += SHELF_BATCH;
    whenIdle(shelveSlowly);
  }
  const nextFrame = () => new Promise<void>((done) => requestAnimationFrame(() => setTimeout(done)));
  let near = $state(false);
  let peeking = $state(false);
  let cover = $state<HTMLElement>();
  let dragging = $state(false);
  let items = $state<Placed[]>([]);
  let kept: Kept = {};
  let top = STICKERS.length;
  const coarse = new MediaQuery("(pointer: coarse)");
  let peeling: ReturnType<typeof peel> | undefined;
  const lifting = $derived(items.some((item) => item.phase !== "flat"));
  const carrying = $derived(items.some((item) => item.phase === "carried"));

  let held:
    | {
        item: Placed;
        fromBook: boolean;
        aiming: boolean;
        pointer: number;
        grab: Vec;
        normal: Vec;
        clientX: number;
        clientY: number;
        time: number;
      }
    | undefined;
  let stillTimer: ReturnType<typeof setTimeout> | undefined;

  const elements = new Map<Placed, HTMLElement>();
  const owners = new Map<Element, Placed>();
  let sizes: ResizeObserver | undefined;

  let layerRect: DOMRect | undefined;
  const layerBox = () => (layerRect ??= layer?.getBoundingClientRect() ?? new DOMRect());

  const random = (min: number, max: number) => min + Math.random() * (max - min);
  const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const turn = (v: Vec, degrees: number): Vec => {
    const a = radians(degrees);
    return { x: v.x * Math.cos(a) - v.y * Math.sin(a), y: v.x * Math.sin(a) + v.y * Math.cos(a) };
  };
  const scaleOf = (item: Placed) => (item.phase === "carried" && !prefersReducedMotion.current ? stickerMotion.lift : 1);
  const wheelPx = (event: WheelEvent, page: number) => [1, LINE_PX, page][event.deltaMode] ?? 1;
  const centreOrigin = (item: Placed) => (item.origin = { x: item.outline.width / 2, y: item.outline.height / 2 });
  const largestFirst = (a: Placed, b: Placed) =>
    b.outline.width * b.outline.height - a.outline.width * a.outline.height;

  function fresh(s: Sticker, index: number): Placed {
    const left = kept.moved?.[s.label];
    const inBook = kept.book?.includes(s.label) ?? (!left && !s.at);
    return {
      ...s,
      phase: "flat",
      x: 0,
      y: 0,
      rotate: inBook ? 0 : (left?.[2] ?? (s.at && "pin" in s.at ? s.at.rotate : random(-12, 12))),
      tilt: 0,
      outline: { width: 0, height: 0, radius: 0 },
      band: 0,
      origin: { x: 0, y: 0 },
      z: index + 1,
      fold: FLAT,
      light: { x: 50, y: 50 },
      settling: false,
      placed: false,
      moved: !!left,
      offset: { x: 0, y: 0 },
      inBook,
      unfit: false,
      fall: undefined,
      seen: false,
      hovered: false,
    };
  }

  const litCards = new SvelteSet<string>();
  const lit = (item: Placed) =>
    item.hovered || item.phase !== "flat" || (litCards.has(item.label) && !item.moved && !item.inBook);

  function lightWithCards() {
    const watched = STICKERS.flatMap(({ label, lights }) => {
      const card = lights && mainOf()?.querySelector(lights);
      return card ? [{ label, card }] : [];
    });
    const events = ["pointerenter", "pointerleave", "focusin", "focusout"] as const;
    const handlers = watched.map(({ label, card }) => {
      const update = () => (card.matches(":hover, :focus-visible") ? litCards.add(label) : litCards.delete(label));
      for (const type of events) card.addEventListener(type, update);
      return () => {
        for (const type of events) card.removeEventListener(type, update);
      };
    });
    return () => {
      for (const stop of handlers) stop();
    };
  }

  $effect(() => {
    try {
      kept = JSON.parse(localStorage.getItem(KEPT) ?? "{}");
    } catch {
    }
    items = STICKERS.map(fresh);

    sizes = new ResizeObserver((entries) => {
      for (const { target } of entries) {
        const item = owners.get(target);
        if (item?.placed) measure(item);
      }
    });
    const resized = () => {
      layerRect = undefined;
      for (const item of items) if (!item.moved && item.phase === "flat") place(item);
    };
    const page = new ResizeObserver(resized);
    let timer: ReturnType<typeof setTimeout> | undefined;
    let gone = false;
    void (async () => {
      for (let next = MOUNT_BATCH; ; next += MOUNT_BATCH) {
        await nextFrame();
        if (gone) return;
        mounted = next;
        if (next >= STICKERS.length) break;
      }
      await document.fonts.ready;
      await nextFrame();
      if (gone) return;
      scatter();
      settled = true;
      const landed = fallIn(performance.now() - hydrated);
      if (layer) page.observe(layer);
      timer = setTimeout(() => whenIdle(shelveSlowly), landed);
    })();

    const scrolled = () => {
      layerRect = undefined;
      if (held) pointerAt(held.clientX, held.clientY);
    };
    const blurred = () => held && letGo(held.item);
    const wheeled = (event: WheelEvent) => {
      if (!held || held.item.phase === "flat" || event.ctrlKey) return;
      event.preventDefault();
      if (held.item.phase !== "carried") return;
      held.item.rotate += event.deltaY * wheelPx(event, innerHeight) * TURN_PER_WHEEL;
    };
    const unlight = lightWithCards();
    addEventListener("resize", resized);
    addEventListener("scroll", scrolled, { passive: true });
    addEventListener("blur", blurred);
    addEventListener("wheel", wheeled, { passive: false });
    return () => {
      gone = true;
      unlight();
      removeEventListener("resize", resized);
      removeEventListener("scroll", scrolled);
      removeEventListener("blur", blurred);
      removeEventListener("wheel", wheeled);
      clearTimeout(timer);
      sizes?.disconnect();
      page.disconnect();
      clearTimeout(stillTimer);
    };
  });

  const mount = (item: Placed) => (node: HTMLElement) => {
    elements.set(item, node);
    owners.set(node, item);
    sizes?.observe(node);
    return () => {
      if (elements.get(item) === node) elements.delete(item);
      owners.delete(node);
      sizes?.unobserve(node);
    };
  };

  function sideways(node: HTMLElement) {
    let target = 0;
    let frame = 0;
    const end = () => node.scrollWidth - node.clientWidth;
    const glide = () => {
      const gap = target - node.scrollLeft;
      if (Math.abs(gap) < 1) {
        node.scrollLeft = target;
        frame = 0;
        return;
      }
      node.scrollLeft += Math.sign(gap) * Math.max(1, Math.abs(gap) * 0.2);
      frame = requestAnimationFrame(glide);
    };
    const glideTo = (left: number) => {
      target = clamp(left, 0, end());
      if (prefersReducedMotion.current) node.scrollLeft = target;
      else frame ||= requestAnimationFrame(glide);
    };
    const halt = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      target = node.scrollLeft;
    };

    let drag: { pointer: number; x: number; left: number; speed: number; time: number; last: number } | undefined;
    const down = (event: PointerEvent) => {
      if (event.pointerType === "touch" || event.button !== 0) return;
      if (event.target instanceof Element && event.target.closest("[data-grab]")) return;
      halt();
      drag = {
        pointer: event.pointerId,
        x: event.clientX,
        left: node.scrollLeft,
        speed: 0,
        time: event.timeStamp,
        last: event.clientX,
      };
      node.setPointerCapture(event.pointerId);
      dragging = true;
    };
    const moved = (event: PointerEvent) => {
      if (drag?.pointer !== event.pointerId) return;
      node.scrollLeft = drag.left - (event.clientX - drag.x);
      const elapsed = event.timeStamp - drag.time;
      if (elapsed > 0) drag.speed = (event.clientX - drag.last) / elapsed;
      drag.time = event.timeStamp;
      drag.last = event.clientX;
    };
    const up = (event: PointerEvent) => {
      if (drag?.pointer !== event.pointerId) return;
      const still = event.timeStamp - drag.time > 80;
      if (!still) glideTo(node.scrollLeft - drag.speed * FLING);
      else target = node.scrollLeft;
      drag = undefined;
      dragging = false;
    };
    const wheeled = (event: WheelEvent) => {
      if (held || event.ctrlKey) return;
      event.preventDefault();
      if (!frame) target = node.scrollLeft;
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      glideTo(target + delta * wheelPx(event, node.clientWidth));
    };
    node.addEventListener("wheel", wheeled, { passive: false });
    node.addEventListener("pointerdown", down);
    node.addEventListener("pointermove", moved);
    node.addEventListener("lostpointercapture", up);
    return () => {
      cancelAnimationFrame(frame);
      node.removeEventListener("wheel", wheeled);
      node.removeEventListener("pointerdown", down);
      node.removeEventListener("pointermove", moved);
      node.removeEventListener("lostpointercapture", up);
    };
  }

  function save() {
    const width = layer?.clientWidth || 1;
    const moved = items.filter((item) => item.moved && !item.inBook);
    kept = {
      book: items.filter((item) => item.inBook && !item.unfit).map((item) => item.label),
      moved: Object.fromEntries(
        moved.map((item) => {
          const centre = centreOf(item);
          return [item.label, [centre.x / width, centre.y, item.rotate]];
        }),
      ),
    };
    try {
      localStorage.setItem(KEPT, JSON.stringify(kept));
    } catch {
    }
  }

  function reset() {
    if (held) return;
    kept = {};
    items = STICKERS.map(fresh);
    void tick().then(() => {
      scatter();
      save();
    });
  }

  function centreOf(item: Placed): Vec {
    const { width, height } = item.outline;
    const toCentre = turn({ x: width / 2 - item.origin.x, y: height / 2 - item.origin.y }, item.rotate + item.tilt);
    return { x: item.x + item.origin.x + toCentre.x, y: item.y + item.origin.y + toCentre.y };
  }

  function holdTouch(node: Element) {
    const stop = (event: Event) => event.preventDefault();
    node.addEventListener("touchstart", stop, { passive: false });
    return () => node.removeEventListener("touchstart", stop);
  }

  type Box = { x: number; y: number; width: number; height: number };
  const overlaps = (a: Box, b: Box) =>
    a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

  function toLayer(r: DOMRect): Box {
    const origin = layerBox();
    return { x: r.left - origin.left, y: r.top - origin.top, width: r.width, height: r.height };
  }
  function atRest(box: Box, el: Element): Box {
    let { x, y } = box;
    for (let node: Element | null = el; node && node !== document.body; node = node.parentElement) {
      const [dx, dy] = getComputedStyle(node).translate.split(" ").map(parseFloat);
      x -= dx || 0;
      y -= dy || 0;
    }
    return { ...box, x, y };
  }
  const boxOf = (el: Element) => atRest(toLayer(el.getBoundingClientRect()), el);

  function measure(item: Placed) {
    const el = elements.get(item);
    if (!el) return;
    const before = item.outline;
    const width = el.offsetWidth;
    const height = el.offsetHeight;
    const shorter = Math.min(width, height);
    item.outline = { width, height, radius: item.badge ? shorter / 2 : shorter * 0.15 };
    item.band = Math.min(shorter * 0.2, 24);
    if (!item.placed || (width === before.width && height === before.height)) return;

    const stretch = (p: Vec) => ({ x: (p.x * width) / before.width, y: (p.y * height) / before.height });
    const origin = stretch(item.origin);
    item.x += item.origin.x - origin.x;
    item.y += item.origin.y - origin.y;
    item.origin = origin;
    if (held?.item === item) {
      held.grab = stretch(held.grab);
      held.normal = normalAt(item.outline, held.grab);
      if (item.phase === "carried") {
        item.fold = along(item.outline, item.fold.u, CARRIED);
        pivotAt(item, placed(item.fold, held.grab));
      }
      pointerAt(held.clientX, held.clientY);
    } else if (!item.moved && item.phase === "flat") place(item);
  }

  const mainOf = () => layer?.closest("main");

  function textOf(el: Element): Box {
    const range = document.createRange();
    range.selectNodeContents(el);
    return atRest(toLayer(range.getBoundingClientRect()), el);
  }

  const textIn = (el: Element | null | undefined) =>
    el
      ? [...[...el.querySelectorAll("h1, h2, h3, p")].map(textOf), ...[...el.querySelectorAll("a, li, button")].map(boxOf)]
      : [];

  function spotOf({ pin, wide, phone }: Pin): Vec | undefined {
    const anchor = mainOf()?.querySelector(pin);
    if (!anchor) return;
    const box = boxOf(anchor);
    const em = parseFloat(getComputedStyle(anchor).fontSize);
    const [x, y] = matchMedia(media["--phone"]).matches ? phone : wide;
    return { x: box.x + x * em, y: box.y + y * em };
  }

  function zoneOf(zone: string): Box | undefined {
    const main = mainOf();
    const section = main?.querySelector(`#${zone}`);
    if (!main || !section) return;
    const page = boxOf(main);
    const box = boxOf(section);
    return { x: page.x, y: box.y, width: page.width, height: box.height };
  }

  function place(item: Placed) {
    if (item.inBook || !item.at) return false;
    const { width, height } = item.outline;
    centreOrigin(item);
    let spot: Vec | undefined;
    if ("pin" in item.at) {
      const centre = spotOf(item.at);
      spot = centre && { x: centre.x - width / 2, y: centre.y - height / 2 };
    } else {
      const zone = zoneOf(item.at.zone);
      spot = zone && { x: zone.x + item.offset.x, y: zone.y + item.offset.y };
    }
    if (!spot) return false;
    const kept = onPage(item, spot.x, spot.y);
    item.x = kept.x;
    item.y = kept.y;
    return true;
  }

  function scatter() {
    if (!layer) return;
    layerRect = undefined;
    const taken: Box[] = [];
    for (const item of items) {
      measure(item);
      centreOrigin(item);
      const { width, height } = item.outline;
      const left = kept.moved?.[item.label];
      if (item.inBook) item.placed = true;
      else if (item.moved && left) {
        const spot = onPage(item, left[0] * layer.clientWidth - width / 2, left[1] - height / 2);
        item.x = spot.x;
        item.y = spot.y;
        item.placed = true;
      } else if (item.at && "pin" in item.at) item.placed = place(item);
      if (item.placed && !item.inBook) taken.push({ x: item.x, y: item.y, width, height });
    }

    for (const item of items.toSorted(largestFirst)) {
      if (item.placed || !item.at || !("zone" in item.at)) continue;
      const zone = zoneOf(item.at.zone);
      const section = mainOf()?.querySelector(`#${item.at.zone}`);
      if (!zone || !section) continue;
      const spot = freeSpot(item.outline, zone, [...taken, ...textIn(section)], 1 / 3);
      if (!spot) continue;
      taken.push(spot);
      item.offset = {
        x: spot.x + (spot.width - item.outline.width) / 2 - zone.x,
        y: spot.y + (spot.height - item.outline.height) / 2 - zone.y,
      };
      item.placed = place(item);
    }
    for (const item of items)
      if (!item.placed) {
        item.inBook = true;
        item.unfit = true;
        item.placed = true;
      }
  }

  function fallIn(waited: number) {
    if (!layer) return 0;
    const { top } = layer.getBoundingClientRect();
    const onPage = items.filter((item) => !item.inBook);
    for (const item of onPage) item.fall = FALL_ON_SCROLL;
    const onScreen = onPage
      .filter((item) => top + item.y < innerHeight)
      .toSorted((a, b) => a.y - b.y || a.x - b.x);
    const after = Math.max(0, FALL_AFTER - waited);
    for (const [index, item] of onScreen.entries()) item.fall = after + index * FALL_STAGGER;
    return after + Math.max(0, onScreen.length - 1) * FALL_STAGGER + timing.fallMs;
  }

  function freeSpot({ width, height }: Outline, zone: Box, avoid: Box[], hang = 0) {
    const pad = Math.max(width, height) * 0.12;
    for (let attempt = 0; attempt < 1000; attempt++) {
      const box = {
        x: random(zone.x - width * hang, zone.x + zone.width - width * (1 - hang)) - pad,
        y: random(zone.y - height * hang, zone.y + zone.height - height * (1 - hang)) - pad,
        width: width + pad * 2,
        height: height + pad * 2,
      };
      if (!avoid.some((t) => overlaps(box, t))) return box;
    }
  }

  function onPage(item: Placed, x: number, y: number): Vec {
    if (!layer) return { x, y };
    const angle = item.rotate + item.tilt;
    const scale = scaleOf(item);
    const half = { x: item.outline.width / 2, y: item.outline.height / 2 };
    const toCentre = turn({ x: (half.x - item.origin.x) * scale, y: (half.y - item.origin.y) * scale }, angle);
    const shift = { x: item.origin.x + toCentre.x, y: item.origin.y + toCentre.y };
    const cos = Math.abs(Math.cos(radians(angle)));
    const sin = Math.abs(Math.sin(radians(angle)));
    const extent = {
      x: (half.x * cos + half.y * sin) * scale,
      y: (half.x * sin + half.y * cos) * scale,
    };
    return {
      x: clamp(x + shift.x, extent.x, layer.clientWidth - extent.x) - shift.x,
      y: clamp(y + shift.y, extent.y, layer.clientHeight - extent.y) - shift.y,
    };
  }

  function easeFrom(item: Placed, offset: Vec, duration: number = EASE.duration) {
    if (prefersReducedMotion.current || (!offset.x && !offset.y)) return;
    elements
      .get(item)
      ?.animate([{ translate: `${offset.x}px ${offset.y}px` }, { translate: "0px 0px" }], {
        ...EASE,
        duration,
        composite: "add",
      });
  }

  function middleOf(item: Placed): Vec | undefined {
    const r = elements.get(item)?.getBoundingClientRect();
    return r && { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  async function moveAll(toBook: boolean) {
    if (held || !layer) return;
    const moving = items.filter((item) => item.inBook !== toBook);
    if (!moving.length) return;
    const from = new Map(moving.map((item) => [item, middleOf(item)]));
    for (const item of items) item.unfit = false;
    if (toBook) for (const item of moving) stow(item, false);
    else strew(moving);
    await tick();
    for (const item of moving) {
      const a = from.get(item);
      const b = middleOf(item);
      if (a && b) easeFrom(item, { x: a.x - b.x, y: a.y - b.y }, 480);
    }
    stick();
    save();
  }

  function strew(moving: Placed[]) {
    if (!layer) return;
    layerRect = undefined;
    const origin = layerBox();
    const edge = 16;
    const bottom = (open && drawer ? drawer.getBoundingClientRect().top : innerHeight) - origin.top - edge;
    const top = -origin.top + edge;
    const screen = { x: edge, y: top, width: layer.clientWidth - edge * 2, height: Math.max(0, bottom - top) };
    const text = textIn(mainOf()).filter((box) => overlaps(box, screen));
    const taken: Box[] = items
      .filter((item) => !item.inBook)
      .map((item) => {
        const centre = centreOf(item);
        const { width, height } = item.outline;
        return { x: centre.x - width / 2, y: centre.y - height / 2, width, height };
      });
    for (const item of moving.toSorted(largestFirst)) {
      const { width, height } = item.outline;
      const spot = freeSpot(item.outline, screen, [...taken, ...text]) ??
        freeSpot(item.outline, screen, taken) ?? {
          x: random(screen.x, screen.x + Math.max(0, screen.width - width)),
          y: random(screen.y, screen.y + Math.max(0, screen.height - height)),
          width,
          height,
        };
      taken.push(spot);
      item.inBook = false;
      item.moved = true;
      item.rotate = random(-12, 12);
      centreOrigin(item);
      item.x = spot.x + (spot.width - width) / 2;
      item.y = spot.y + (spot.height - height) / 2;
      item.settling = !prefersReducedMotion.current;
    }
  }

  function toLocal(item: Placed, clientX: number, clientY: number): Vec {
    const origin = layerBox();
    const scale = scaleOf(item);
    const local = turn(
      {
        x: clientX - origin.left - item.x - item.origin.x,
        y: clientY - origin.top - item.y - item.origin.y,
      },
      -(item.rotate + item.tilt),
    );
    return { x: item.origin.x + local.x / scale, y: item.origin.y + local.y / scale };
  }

  function pivotAt(item: Placed, point: Vec) {
    const delta = { x: item.origin.x - point.x, y: item.origin.y - point.y };
    const turned = turn(delta, item.rotate + item.tilt);
    const scale = scaleOf(item);
    item.x += delta.x - turned.x * scale;
    item.y += delta.y - turned.y * scale;
    item.origin = point;
  }

  function pointerAt(clientX: number, clientY: number) {
    if (!held) return;
    const { item } = held;
    if (item.phase === "peeling") {
      const pointer = toLocal(item, clientX, clientY);
      if (held.aiming) {
        const pull = { x: pointer.x - held.grab.x, y: pointer.y - held.grab.y };
        const length = Math.hypot(pull.x, pull.y);
        if (length < AIM) return;
        held.normal = { x: -pull.x / length, y: -pull.y / length };
        held.aiming = false;
      }
      item.fold = fold(item.outline, held.grab, held.normal, pointer);
      const shorter = Math.min(item.outline.width, item.outline.height);
      if (item.fold.pull >= MIN_PULL * shorter && foldedShare(item.outline, item.fold) >= RELEASE)
        comeOff(item);
      return;
    }
    const origin = layerBox();
    item.x = clientX - origin.left - item.origin.x;
    item.y = clientY - origin.top - item.origin.y;
    item.moved = true;
    approach(clientX, clientY);
  }

  function comeOff(item: Placed) {
    if (!held) return;
    const tip = placed(item.fold, held.grab);
    const carried = along(item.outline, item.fold.u, CARRIED);
    const anchor = placed(carried, held.grab);
    pivotAt(item, anchor);
    item.fold = carried;
    item.phase = "carried";
    item.z = ++top;
    peeling?.stop(0.15);
    peeling = undefined;
    pointerAt(held.clientX, held.clientY);
    const gap = turn({ x: tip.x - anchor.x, y: tip.y - anchor.y }, item.rotate + item.tilt);
    easeFrom(item, { x: -gap.x, y: -gap.y });
  }

  function drop(item: Placed) {
    item.phase = "flat";
    item.fold = { ...item.fold, peel: 0 };
    item.tilt = 0;
    item.settling = !prefersReducedMotion.current;
    const spot = onPage(item, item.x, item.y);
    easeFrom(item, { x: item.x - spot.x, y: item.y - spot.y });
    item.x = spot.x;
    item.y = spot.y;
    item.moved = true;
    stick();
  }

  function stow(item: Placed, pat: boolean) {
    item.phase = "flat";
    item.fold = FLAT;
    item.tilt = 0;
    item.rotate = 0;
    item.x = 0;
    item.y = 0;
    centreOrigin(item);
    item.moved = false;
    item.inBook = true;
    item.settling = pat && !prefersReducedMotion.current;
    if (pat) stick();
  }

  function overBook(clientX: number, clientY: number) {
    const boxes = [open ? drawer : undefined, cover].map((el) => el?.getBoundingClientRect());
    return boxes.some((r) => !!r && clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom);
  }

  function approach(clientX: number, clientY: number) {
    const r = cover?.getBoundingClientRect();
    near = !open && !!r && Math.hypot(clientX - (r.left + r.width / 2), clientY - (r.top + r.height / 2)) <= NEAR;
    if (near) shelve();
  }

  function putAway(item: Placed) {
    const el = elements.get(item);
    const from = middleOf(item);
    const to = cover?.getBoundingClientRect();
    const done = (into: "page" | "folder") => {
      near = false;
      item.unfit = false;
      stow(item, into === "page");
      if (into === "folder") dropSound();
      save();
    };
    if (open || !el || !from || !to) return done("page");
    if (prefersReducedMotion.current) return done("folder");
    const options = { duration: 220, easing: "ease-in" };
    const offset = `${to.left + to.width / 2 - from.x}px ${to.top + to.height / 2 - from.y}px`;
    el.animate([{ translate: "0px 0px" }, { translate: offset }], { ...options, composite: "add" });
    el.animate([{ scale: "1", opacity: 1 }, { scale: "0.15", opacity: 0 }], options)
      .finished.then(() => done("folder"))
      .catch(() => done("folder"));
  }

  async function grab(event: PointerEvent, item: Placed) {
    if (event.button !== 0 || event.ctrlKey || held || item.phase !== "flat") return;
    item.fall = undefined;
    const fromBook = item.inBook;
    if (fromBook) {
      const slot = elements.get(item);
      if (!slot) return;
      const at = toLayer(slot.getBoundingClientRect());
      item.inBook = false;
      item.rotate = 0;
      item.x = at.x;
      item.y = at.y;
      item.z = ++top;
      await tick();
    }
    const el = elements.get(item);
    if (!el || held) return;
    try {
      el.setPointerCapture(event.pointerId);
    } catch {
      if (fromBook) stow(item, false);
      return;
    }
    const point = toLocal(item, event.clientX, event.clientY);
    pivotAt(item, point);
    held = {
      item,
      fromBook,
      aiming: event.pointerType === "touch",
      pointer: event.pointerId,
      grab: point,
      normal: normalAt(item.outline, point),
      clientX: event.clientX,
      clientY: event.clientY,
      time: event.timeStamp,
    };
    item.phase = "peeling";
    item.z = ++top;
    item.settling = false;
    item.tilt = 0;
    item.fold = fold(item.outline, point, held.normal, point);
    peeling = peel();
  }

  function move(event: PointerEvent, item: Placed) {
    if (!prefersReducedMotion.current && !item.inBook) {
      const p = toLocal(item, event.clientX, event.clientY);
      item.light = {
        x: clamp((p.x / item.outline.width) * 100, 0, 100),
        y: clamp((p.y / item.outline.height) * 100, 0, 100),
      };
    }
    if (held?.item !== item || held.pointer !== event.pointerId) return;
    const sideways = event.clientX - held.clientX;
    const down = event.clientY - held.clientY;
    const elapsed = event.timeStamp - held.time;
    if (!sideways && !down) return;
    held.clientX = event.clientX;
    held.clientY = event.clientY;
    held.time = event.timeStamp;
    if (item.phase === "peeling" && elapsed > 0)
      peeling?.speed(Math.hypot(sideways, down) / elapsed);
    pointerAt(event.clientX, event.clientY);
    if (item.phase !== "carried" || prefersReducedMotion.current) return;
    const speed = elapsed > 0 ? sideways / elapsed : 0;
    item.tilt = Math.abs(speed) < STILL ? 0 : clamp(speed * TILT_PER_SPEED, -TILT_MAX, TILT_MAX);
    clearTimeout(stillTimer);
    stillTimer = setTimeout(() => (item.tilt = 0), 80);
  }

  function letGo(item: Placed) {
    if (held?.item !== item) return;
    const { clientX, clientY, fromBook } = held;
    held = undefined;
    clearTimeout(stillTimer);
    peeling?.stop();
    peeling = undefined;
    if (item.phase === "carried") {
      if (near || overBook(clientX, clientY)) putAway(item);
      else {
        drop(item);
        save();
      }
    } else if (item.phase === "peeling") {
      item.phase = "flat";
      item.fold = { ...item.fold, peel: 0 };
      if (fromBook) stow(item, false);
    }
  }
</script>

{#snippet parts(list: Art["layers"][number]["parts"])}
  {#each list as { d, paint, width }, index (index)}
    <path {d} stroke-width={width} class="paint-{paint}" />
  {/each}
{/snippet}

{#snippet drawing(art: Art, [x, y, w, h]: readonly number[], key: string)}
  <svg viewBox="{x} {y} {w} {h}" {...art.attributes} aria-hidden="true" class="cut-art">
    {#each art.layers as layer, index (index)}
      {#if layer.hiddenBy}
        <mask id="{key}-{index}" maskUnits="userSpaceOnUse" {x} {y} width={w} height={h}>
          <rect {x} {y} width={w} height={h} fill="white" />
          {#each layer.hiddenBy as front, at (at)}
            <path d={front} fill="black" />
          {/each}
        </mask>
        <g mask="url(#{key}-{index})">{@render parts(layer.parts)}</g>
      {:else}
        {@render parts(layer.parts)}
      {/if}
    {/each}
  </svg>
{/snippet}

{#snippet sticker(item: Placed)}
    {@const frame = frameOf(item)}
    {@const { u, min, angle, offset, peel } = item.fold}
    {@const { width, height, radius } = item.outline}
    <div
      {@attach mount(item)}
      {@attach item.fall !== undefined && onView(() => (item.seen = true))}
      onpointermove={(event) => move(event, item)}
      onlostpointercapture={() => letGo(item)}
      onanimationend={() => (item.settling = false)}
      onpointerenter={() => {
        warm();
        item.hovered = true;
      }}
      onpointerleave={() => (item.hovered = false)}
      class={["sticker", item.phase === "peeling" && "tracking", item.phase !== "flat" && "held", !item.placed && "measuring", item.phase === "carried" && "lifted", item.settling && "settle", item.fall !== undefined && ["fall", item.seen && "falling"]]}
      style:inline-size={frame.width}
      style:block-size="calc({frame.width} / {frame.aspect})"
      style:--reveal-delay={item.fall === undefined ? undefined : `${item.fall}ms`}
      style:z-index={item.phase === "flat" ? item.z : item.z + stack.held}
      style:--sticker-x={item.x}
      style:--sticker-y={item.y}
      style:--sticker-rotate={item.rotate + item.tilt}
      style:--sticker-ox={item.origin.x}
      style:--sticker-oy={item.origin.y}
      style:--sticker-ux={u.x}
      style:--sticker-uy={u.y}
      style:--sticker-fold-min={min}
      style:--sticker-fold-angle={angle}
      style:--sticker-fold-offset={offset}
      style:--sticker-peel={peel}
      style:--sticker-px="{item.light.x}%"
      style:--sticker-py="{item.light.y}%"
    >
      {#if item.badge}
        <span class="body round">
          <span
            class={["face", "round", item.badge, item.badge === "foil" && lit(item) && "foil-lit"]}
            style:color={item.ink}
          >
            {#if item.badge === "foil"}
              {@const on = lit(item)}
              <LogoMark mark={item.mark} shape-rendering="crispEdges" class="pixel-mark" />
              <span class={["glitter", on && "glitter-lit"]}></span>
              <span class={["sweep", on && "sweep-lit"]}></span>
            {:else}
              <LogoMark mark={item.mark} class="badge-mark" />
            {/if}
            <span
              class={["sheen", sheens[item.badge], item.fall !== undefined && ["glint", item.seen && "falling"]]}
            ></span>
          </span>
        </span>
        <span class="flap-shadow">
          <span class="flap round">
            <span class="flap-paper"></span>
          </span>
        </span>
        <svg class="ring-svg">
          <rect
            {@attach holdTouch}
            x={item.band / 2}
            y={item.band / 2}
            width={Math.max(width - item.band, 0)}
            height={Math.max(height - item.band, 0)}
            rx={Math.max(radius - item.band / 2, 0)}
            stroke-width={item.band}
            pointer-events={coarse.current ? "all" : "stroke"}
            data-grab
            onpointerdown={(event) => grab(event, item)}
            class={["ring", item.phase !== "flat" && "held"]}
          />
        </svg>
      {:else}
        {@const cut = cutOf(item.mark)}
        {@const box = cutBox(cut)}
        {@const band = (item.band * box[2]) / Math.max(width, 1)}
        {@const line = cut.mark.line ?? 0}
        <span class="body cut-body">
          <span class="cut-paper mask" style:mask-image='url("{maskOf(cut, true)}")'></span>
          <span
            class={["face", "cut-face", !item.colourFile && "mask"]}
            style:background-color={item.ink}
            style:mask-image={item.colourFile ? undefined : `url("${maskOf(cut, false)}")`}
          >
            {#if item.art}
              {@render drawing(item.art, box, `${uid}-${STICKERS.findIndex(({ label }) => label === item.label)}`)}
            {:else if item.colourFile}
              {@const [x, y, w, h] = cut.mark.box}
              <img
                src={item.colourFile}
                alt=""
                loading="lazy"
                draggable="false"
                class="cut-colour"
                style:inset-inline-start="{((x - box[0]) / box[2]) * 100}%"
                style:inset-block-start="{((y - box[1]) / box[3]) * 100}%"
                style:inline-size="{(w / box[2]) * 100}%"
                style:block-size="{(h / box[3]) * 100}%"
              />
            {/if}
          </span>
        </span>
        <span class="flap-shadow">
          <span class="flap">
            <span class="flap-paper mask" style:mask-image='url("{maskOf(cut, true)}")'></span>
          </span>
        </span>
        <svg viewBox={box.join(" ")} preserveAspectRatio="none" class="ring-svg">
          {#each cut.contour ? [{ d: cut.contour, paint: "fill" as const }] : cut.mark.paths as { d, paint = "fill" }, index (index)}
            <path
              {@attach holdTouch}
              {d}
              stroke-width={(paint === "fill" ? 0 : line) + cut.margin * 2 + band}
              stroke-linejoin="round"
              stroke-linecap="round"
              pointer-events={coarse.current ? "all" : "stroke"}
              data-grab
              onpointerdown={(event) => grab(event, item)}
              class={["ring", item.phase !== "flat" && "held"]}
            />
          {/each}
        </svg>
        {#if !coarse.current}
          <svg viewBox={box.join(" ")} preserveAspectRatio="none" class="inert-svg">
            {#each cut.mark.paths as { d, paint = "fill" }, index (index)}
              <path
                {d}
                stroke-width={paint === "fill" ? 0 : line}
                pointer-events={paint === "line" ? "stroke" : "all"}
                class="inert"
              />
            {/each}
          </svg>
        {/if}
      {/if}
    </div>
{/snippet}

  <div bind:this={layer} aria-hidden="true" data-stickers class={["layer", lifting && "lifting"]}>
    {#each items as item, index (item.label)}
      {#if !item.inBook && index < mounted}
        {@render sticker(item)}
      {/if}
    {/each}

    <button
      type="button"
      aria-hidden="true"
      tabindex="-1"
      title="Sticker book"
      onclick={() => {
        shelve();
        open = !open;
      }}
      onpointerenter={(event) => {
        shelve();
        warm();
        peeking = event.pointerType === "mouse";
      }}
      onpointerleave={() => (peeking = false)}
      bind:this={cover}
      class={["cover", carrying && "cover-ready", near && "cover-near", open && "cover-open"]}
    >
      <span class="cover-inside"></span>
      <span class={["cover-front", (near || peeking) && "cover-front-open"]}>
        <span class="cover-sticker">
          <LogoMark mark={marks.symbol} class="cover-mark" />
        </span>
      </span>
    </button>

    <div
      bind:this={drawer}
      aria-hidden="true"
      inert={!open}
      class={["book", open && "book-open"]}
    >
      <header class="book-head">
        <span class="book-count">
          {items.filter((item) => item.inBook).length}/{items.length}
        </span>
        <span class="book-actions">
          <button type="button" tabindex="-1" onclick={() => moveAll(false)} disabled={!settled} class="book-action">
            All on page
          </button>
          <button type="button" tabindex="-1" onclick={() => moveAll(true)} disabled={!settled} class="book-action">
            All in book
          </button>
          <button type="button" tabindex="-1" onclick={reset} disabled={!settled} class="book-action">Reset</button>
        </span>
        <button
          type="button"
          tabindex="-1"
          title="Close"
          onclick={() => (open = false)}
          class="book-action book-icon-action"
        >
          <Icon svg={cross} class="book-icon" />
        </button>
      </header>
      {#if shelved}
        <div {@attach sideways} class={["shelf", dragging && "shelf-dragging"]}>
          {#each CHAPTERS as [chapter, title] (chapter)}
            <section class="chapter">
              <h2 class="chapter-title">{title}</h2>
              <ul class="chapter-row">
                {#each items.filter((item) => item.chapter === chapter && (SHELF_ORDER.get(item.label) ?? 0) < shelved) as item (item.label)}
                {@const frame = frameOf(item)}
                <li class="slot">
                  <span class="slot-frame" style:inline-size={frame.width} style:block-size="calc({frame.width} / {frame.aspect})">
                    {#if item.inBook}
                      {@render sticker(item)}
                    {:else if item.badge}
                      <span class="slot-edge"></span>
                    {:else}
                      <svg class="slot-outline">
                        <image href={maskOf(cutOf(item.mark), true)} width="100%" height="100%" preserveAspectRatio="none" filter="url(#sticker-outline)" />
                      </svg>
                    {/if}
                  </span>
                  <span class="slot-label">{item.label}</span>
                </li>
                {/each}
              </ul>
            </section>
          {/each}
        </div>
      {/if}
      <svg width="0" height="0" class="defs">
        <filter id="sticker-outline">
          <feMorphology in="SourceAlpha" operator="erode" radius="1.25" result="inner" />
          <feComposite in="SourceAlpha" in2="inner" operator="out" result="ring" />
          <feFlood flood-color="currentColor" />
          <feComposite in2="ring" operator="in" />
        </filter>
      </svg>
    </div>
  </div>

<style>
  @keyframes slap {
    0% {
      scale: 1.06;
    }

    55% {
      scale: 0.97;
    }

    100% {
      scale: 1;
    }
  }

  @keyframes fall {
    0% {
      visibility: hidden;
      opacity: 0;
      transform: perspective(var(--sticker-perspective)) translateZ(var(--sticker-fall-height)) translateY(50%) rotateX(calc(var(--sticker-fall-tilt) * -1)) translateY(-50%);
      animation-timing-function: cubic-bezier(0.45, 0, 0.55, 1);
    }

    8% {
      visibility: visible;
      opacity: 1;
    }

    30% {
      transform: perspective(var(--sticker-perspective)) translateZ(0px) translateY(50%) rotateX(calc(var(--sticker-fall-tilt) * -1)) translateY(-50%);
      animation-timing-function: cubic-bezier(0.5, 1, 0.89, 1);
    }

    100% {
      transform: perspective(var(--sticker-perspective)) translateZ(0px) translateY(50%) rotateX(0deg) translateY(-50%);
    }
  }

  @keyframes glint {
    0% {
      --sticker-px: 0%;
      --sticker-py: 0%;
      animation-timing-function: cubic-bezier(0.45, 0, 0.55, 1);
    }
  }

  @keyframes shift {
    from {
      background-position: 0 0, 0% 0%, 0% 0%;
      filter: hue-rotate(0deg) saturate(2.2) contrast(1.1);
    }

    to {
      background-position: 60px 60px, 100% 100%, 100% 100%;
      filter: hue-rotate(360deg) saturate(2.2) contrast(1.1);
    }
  }

  @keyframes sweep {
    from {
      background-position: 100% 0;
    }

    to {
      background-position: 0% 0;
    }
  }

  @keyframes twinkle {
    0% {
      opacity: 0.35;
      background-position: 0 0;
    }

    50% {
      opacity: 0.9;
      background-position: 37px 11px;
    }

    100% {
      opacity: 0.35;
      background-position: 13px 41px;
    }
  }

  .layer {
    position: absolute;
    inset: 0;
    z-index: var(--stack-stickers);
    overflow: clip;
    pointer-events: none;
  }

  .lifting {
    z-index: var(--stack-lifted);
  }

  .sticker {
    position: absolute;
    inset-block-start: 0;
    inset-inline-start: 0;
    translate: calc(var(--sticker-x) * 1px) calc(var(--sticker-y) * 1px);
    rotate: calc(var(--sticker-rotate) * 1deg);
    scale: 1;
    transform-origin: calc(var(--sticker-ox) * 1px) calc(var(--sticker-oy) * 1px);
    filter: var(--sticker-shadow);
    font-size: var(--type-sticker);
    cursor: default;
    pointer-events: auto;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    transition-property: none;
    transition-duration: var(--duration-slow);
    transition-timing-function: ease-out;

    @media (--motion) {
      transition-property: --sticker-peel, --sticker-px, --sticker-py, rotate, scale, filter;
    }
  }

  .tracking {
    transition-property: none;

    @media (--motion) {
      transition-property: --sticker-px, --sticker-py, rotate, scale, filter;
    }
  }

  .held {
    cursor: grabbing;
  }

  .measuring {
    visibility: hidden;
  }

  .lifted {
    scale: 1;
    filter: var(--sticker-lifted-shadow);

    @media (--motion) {
      scale: 1.06;
    }
  }

  .settle {
    animation-name: none;
    animation-duration: var(--duration-slow);
    animation-timing-function: ease-out;

    @media (--motion) {
      animation-name: slap;
    }
  }

  .fall {
    animation-name: none;
    animation-duration: calc(var(--duration-fall) * var(--entrance-delay-scale));
    animation-delay: calc(var(--reveal-delay) * var(--entrance-delay-scale));
    animation-fill-mode: backwards;
    animation-play-state: paused;

    @media (--motion) {
      animation-name: fall;
    }
  }

  .glint {
    animation-name: none;
    animation-duration: calc(var(--duration-fall) * var(--entrance-delay-scale));
    animation-delay: calc(var(--reveal-delay) * var(--entrance-delay-scale));
    animation-fill-mode: backwards;
    animation-play-state: paused;

    @media (--motion) {
      animation-name: glint;
    }
  }

  .falling {
    animation-play-state: running;
  }

  .body {
    position: relative;
    display: grid;
    grid-template-rows: minmax(0, 1fr);
    grid-template-columns: minmax(0, 1fr);
    block-size: 100%;
    padding: var(--sticker-border);
    background-color: var(--sticker-paper);
    clip-path: polygon(calc(((var(--sticker-fold-min) + var(--sticker-peel)) * var(--sticker-ux) - 1000 * var(--sticker-uy) + 0 * var(--sticker-ux)) * 1px) calc(((var(--sticker-fold-min) + var(--sticker-peel)) * var(--sticker-uy) + 1000 * var(--sticker-ux) + 0 * var(--sticker-uy)) * 1px), calc(((var(--sticker-fold-min) + var(--sticker-peel)) * var(--sticker-ux) - (-1 * 1000) * var(--sticker-uy) + 0 * var(--sticker-ux)) * 1px) calc(((var(--sticker-fold-min) + var(--sticker-peel)) * var(--sticker-uy) + (-1 * 1000) * var(--sticker-ux) + 0 * var(--sticker-uy)) * 1px), calc(((var(--sticker-fold-min) + var(--sticker-peel)) * var(--sticker-ux) - (-1 * 1000) * var(--sticker-uy) + 1000 * var(--sticker-ux)) * 1px) calc(((var(--sticker-fold-min) + var(--sticker-peel)) * var(--sticker-uy) + (-1 * 1000) * var(--sticker-ux) + 1000 * var(--sticker-uy)) * 1px), calc(((var(--sticker-fold-min) + var(--sticker-peel)) * var(--sticker-ux) - 1000 * var(--sticker-uy) + 1000 * var(--sticker-ux)) * 1px) calc(((var(--sticker-fold-min) + var(--sticker-peel)) * var(--sticker-uy) + 1000 * var(--sticker-ux) + 1000 * var(--sticker-uy)) * 1px));
  }

  .face {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    isolation: isolate;
  }

  .round {
    border-radius: 50%;
  }

  .mask {
    mask-size: 100% 100%;
    mask-repeat: no-repeat;
  }

  .cut-body {
    padding: 0;
    background-color: transparent;
  }

  .cut-paper {
    position: absolute;
    inset: 0;
    background-color: var(--sticker-paper);
  }

  .cut-face {
    position: absolute;
    inset: 0;
  }

  .cut-colour {
    position: absolute;
    object-fit: contain;
  }

  .paint-outline {
    stroke: var(--opera-teal);
  }

  .paint-teal {
    fill: var(--opera-teal);
    stroke: none;
  }

  .paint-shade {
    fill: var(--opera-rust);
    stroke: none;
  }

  .paint-podium {
    fill: var(--opera-stone);
    stroke: var(--opera-teal);
  }

  .paint-grain {
    stroke: var(--opera-grain);
  }

  .paint-rib {
    stroke: var(--opera-sail-light);
  }

  .paint-eye {
    fill: var(--brand-claude-dark);
  }

  .cut-art {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
  }

  .face :global(.badge-mark) {
    display: block;
    min-inline-size: 0;
    min-block-size: 0;
    inline-size: 58%;
    block-size: auto;
  }

  .holo {
    background-color: var(--sticker-silver-light);
    background-image: var(--glitter), linear-gradient(125deg, var(--holo-1), var(--holo-2), var(--holo-3), var(--holo-4), var(--holo-5), var(--holo-1));
    background-size: 90px, 400% 400%;
    background-position: 0 0, var(--sticker-px) var(--sticker-py);
    background-blend-mode: soft-light, multiply;
  }

  .chrome {
    background-color: var(--chrome-mid);
    background-image: var(--chrome);
  }

  .foil {
    background-image: var(--glitter), conic-gradient(from 200deg, var(--sticker-iris-1), var(--sticker-iris-2), var(--sticker-iris-3), var(--sticker-iris-4), var(--sticker-iris-1)), linear-gradient(125deg, var(--holo-1), var(--holo-2), var(--holo-3), var(--holo-4), var(--holo-5), var(--holo-1));
    background-size: 60px 60px, 200% 200%, 300% 300%;
    background-blend-mode: overlay, normal, normal;
    filter: saturate(1.3);
    animation-duration: var(--duration-holo);
    animation-timing-function: linear;
    animation-direction: alternate;
    animation-iteration-count: infinite;
  }

  .foil-lit {
    animation-name: none;

    @media (--motion) {
      animation-name: shift;
    }
  }

  .face :global(.pixel-mark) {
    position: relative;
    z-index: 1;
    inline-size: 2.25rem;
    block-size: 2.25rem;

    @media (--phone) {
      inline-size: 1.5rem;
      block-size: 1.5rem;
    }
  }

  .glitter {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background-image: var(--glitter);
    background-size: 45px 45px;
    opacity: 0;
    pointer-events: none;
    animation-duration: var(--duration-holo-twinkle);
    animation-timing-function: steps(3);
    animation-iteration-count: infinite;
  }

  .glitter-lit {
    opacity: 0.9;
    animation-name: none;

    @media (--motion) {
      animation-name: twinkle;
    }
  }

  .sweep {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background-image: linear-gradient(115deg, var(--sticker-clear) 30%, var(--sticker-iris-1) 40%, var(--sticker-iris-2) 46%, var(--sticker-iris-3) 52%, var(--sticker-iris-4) 58%, var(--sticker-clear) 68%);
    background-size: 300% 100%;
    background-position: 100% 0;
    opacity: 0;
    pointer-events: none;
    animation-duration: var(--duration-holo-sweep);
    animation-timing-function: ease-in-out;
    animation-direction: alternate;
    animation-iteration-count: infinite;
  }

  .sweep-lit {
    opacity: 0.6;
    animation-name: none;

    @media (--motion) {
      animation-name: sweep;
    }
  }

  .sheen {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    pointer-events: none;
  }

  .holo-sheen {
    background-image: radial-gradient(circle at var(--sticker-px) var(--sticker-py), var(--specular-light), var(--sticker-clear) 45%), linear-gradient(115deg, var(--sticker-clear) 30%, var(--sticker-iris-1) 40%, var(--sticker-iris-2) 46%, var(--sticker-iris-3) 52%, var(--sticker-iris-4) 58%, var(--sticker-clear) 68%);
    background-size: 100% 100%, 300% 100%;
    background-position: 0 0, var(--sticker-px) var(--sticker-py);
    opacity: 0.7;
  }

  .chrome-sheen {
    background-image: radial-gradient(circle at var(--sticker-px) var(--sticker-py), var(--specular-light), var(--sticker-clear) 45%), linear-gradient(110deg, var(--sticker-clear) 40%, var(--sticker-streak) 48%, var(--sticker-clear) 56%);
    background-size: 100% 100%, 260% 100%;
    background-position: 0 0, var(--sticker-px) 0;
  }

  .flap-shadow {
    position: absolute;
    inset: 0;
    filter: var(--flap-shadow);
    pointer-events: none;
    opacity: clamp(0, var(--sticker-peel), 1);
  }

  .flap {
    position: absolute;
    inset: 0;
    clip-path: polygon(calc(((var(--sticker-fold-min) + var(--sticker-peel)) * var(--sticker-ux) - 1000 * var(--sticker-uy) + 0 * var(--sticker-ux)) * 1px) calc(((var(--sticker-fold-min) + var(--sticker-peel)) * var(--sticker-uy) + 1000 * var(--sticker-ux) + 0 * var(--sticker-uy)) * 1px), calc(((var(--sticker-fold-min) + var(--sticker-peel)) * var(--sticker-ux) - (-1 * 1000) * var(--sticker-uy) + 0 * var(--sticker-ux)) * 1px) calc(((var(--sticker-fold-min) + var(--sticker-peel)) * var(--sticker-uy) + (-1 * 1000) * var(--sticker-ux) + 0 * var(--sticker-uy)) * 1px), calc(((var(--sticker-fold-min) + var(--sticker-peel)) * var(--sticker-ux) - (-1 * 1000) * var(--sticker-uy) + (-1 * 1000) * var(--sticker-ux)) * 1px) calc(((var(--sticker-fold-min) + var(--sticker-peel)) * var(--sticker-uy) + (-1 * 1000) * var(--sticker-ux) + (-1 * 1000) * var(--sticker-uy)) * 1px), calc(((var(--sticker-fold-min) + var(--sticker-peel)) * var(--sticker-ux) - 1000 * var(--sticker-uy) + (-1 * 1000) * var(--sticker-ux)) * 1px) calc(((var(--sticker-fold-min) + var(--sticker-peel)) * var(--sticker-uy) + 1000 * var(--sticker-ux) + (-1 * 1000) * var(--sticker-uy)) * 1px));
    transform: matrix(calc(1 - 2 * var(--sticker-ux) * var(--sticker-ux)), calc(-2 * var(--sticker-ux) * var(--sticker-uy)), calc(-2 * var(--sticker-ux) * var(--sticker-uy)), calc(1 - 2 * var(--sticker-uy) * var(--sticker-uy)), calc(2 * (var(--sticker-fold-min) + var(--sticker-peel)) * var(--sticker-ux)), calc(2 * (var(--sticker-fold-min) + var(--sticker-peel)) * var(--sticker-uy)));
    transform-origin: 0 0;
  }

  .flap-paper {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background-image: linear-gradient(calc(var(--sticker-fold-angle) * 1deg), var(--sticker-backing-light) 0, var(--sticker-backing) calc(calc((var(--sticker-peel) + var(--sticker-fold-offset)) * 1px) * 0.55), var(--sticker-backing-shade) calc(calc((var(--sticker-peel) + var(--sticker-fold-offset)) * 1px) - 7px), var(--sticker-crease) calc(calc((var(--sticker-peel) + var(--sticker-fold-offset)) * 1px) - 1.5px), var(--sticker-backing) calc((var(--sticker-peel) + var(--sticker-fold-offset)) * 1px));
  }

  .ring-svg {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    overflow: visible;
    pointer-events: none;
    touch-action: none;
  }

  .inert-svg {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    overflow: visible;
    pointer-events: none;
  }

  .inert {
    fill: var(--sticker-clear);
    stroke: var(--sticker-clear);
    cursor: default;
  }

  .ring {
    fill: none;
    stroke: var(--sticker-clear);
    cursor: grab;
  }

  .cover {
    position: fixed;
    z-index: var(--stack-book);
    pointer-events: auto;
    inset-block-end: calc(var(--bar-offset) + env(safe-area-inset-bottom));
    inset-block-start: auto;
    inset-inline-end: var(--space-24);
    inline-size: 2.6rem;
    block-size: 3.2rem;
    border-start-start-radius: var(--radius-xs);
    border-end-start-radius: var(--radius-xs);
    border-start-end-radius: var(--radius-md);
    border-end-end-radius: var(--radius-md);
    background-color: var(--sticker-clear);
    box-shadow: var(--book-cover-shadow);
    perspective: 10rem;
    rotate: -8deg;
    translate: 0 0;
    scale: 1;
    transform-origin: bottom right;
    transition-property: none;
    transition-duration: var(--duration-slow);
    transition-timing-function: ease-out;

    @media (--phone) {
      inset-block-end: auto;
      inset-block-start: calc(1.15rem + env(safe-area-inset-top));
      inset-inline-end: var(--space-16);
      transform-origin: top right;
    }

    &:hover {
      rotate: -3deg;
      translate: 0 -0.15rem;
    }

    @media (--motion) {
      transition-property: rotate, translate, scale;
    }
  }

  .cover-ready {
    scale: 1.35;
    rotate: -3deg;

    &:hover {
      rotate: -3deg;
    }
  }

  .cover-near {
    scale: 1.6;
    rotate: 0deg;

    &:hover {
      rotate: 0deg;
    }
  }

  .cover-open {
    rotate: 3deg;
    translate: 0 -0.25rem;

    &:hover {
      rotate: 3deg;
      translate: 0 -0.25rem;
    }
  }

  .cover-inside {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background-image: var(--book-graph-paper);
    background-size: 0.3rem 0.3rem;
    box-shadow: inset var(--space-4) 0 0 var(--sticker-green);
    background-color: var(--book-inside);
  }

  .cover-front {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background-image: var(--book-graph-paper);
    background-size: 0.3rem 0.3rem;
    box-shadow: inset var(--space-4) 0 0 var(--sticker-green);
    display: grid;
    place-items: center;
    background-color: var(--book-paper);
    transform-origin: left center;
    transform: rotateY(0deg);
    transition-property: none;
    transition-duration: var(--duration-slow);
    transition-timing-function: ease-out;

    @media (--motion) {
      transition-property: transform;
    }
  }

  .cover-front-open {
    transform: rotateY(-70deg);
  }

  .cover-sticker {
    display: grid;
    place-items: center;
    inline-size: 1.5rem;
    block-size: 1.5rem;
    margin-inline-start: var(--space-4);
    border-width: 0.12rem;
    border-style: solid;
    border-color: var(--sticker-paper);
    border-radius: 50%;
    background-color: var(--sticker-green);
    color: var(--sticker-graphite);
    filter: var(--sticker-shadow);
    rotate: 12deg;
  }

  .cover-sticker :global(.cover-mark) {
    inline-size: 0.85rem;
    block-size: auto;
  }

  .book {
    position: fixed;
    z-index: var(--stack-book);
    pointer-events: auto;
    inset-inline: var(--space-16);
    inset-block-end: calc(var(--above-bar) + env(safe-area-inset-bottom));
    inset-block-start: auto;
    display: grid;
    border-radius: var(--radius-card);
    background-color: var(--book-paper);
    background-image: var(--book-graph-paper);
    background-size: var(--graph-paper-size);
    box-shadow: var(--book-shadow);
    color: var(--book-ink);
    font-size: var(--type-small);
    translate: 0 1rem;
    opacity: 0;
    visibility: hidden;
    transition-property: visibility;
    transition-duration: var(--duration-slow);
    transition-timing-function: ease-out;

    @media (--phone) {
      inset-block-end: auto;
      inset-block-start: calc(5rem + env(safe-area-inset-top));
      translate: 0 -1rem;
    }

    @media (--motion) {
      transition-property: translate, opacity, visibility;
    }
  }

  .book-open {
    translate: 0 0;
    opacity: 1;
    visibility: visible;
  }

  .book-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-4);
    padding-block: var(--space-8);
    padding-inline-start: var(--space-16);
    padding-inline-end: var(--space-8);
    border-block-end-width: 1px;
    border-block-end-style: solid;
    border-block-end-color: var(--book-rule);
  }

  .book-count {
    margin-inline-end: auto;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  .book-actions {
    display: flex;
    gap: var(--space-4);
    order: 0;
    inline-size: auto;
    margin-inline-start: 0;

    @media (--phone) {
      order: 1;
      inline-size: 100%;
      margin-inline-start: calc(-1 * var(--space-10));
    }
  }

  .book-action {
    min-block-size: var(--space-32);
    padding-inline: var(--space-10);
    border-radius: var(--radius-sm);
    background-color: var(--sticker-clear);

    &:hover:enabled {
      background-color: var(--book-action);
    }

    &:disabled {
      cursor: default;
    }
  }

  .book-icon-action {
    display: grid;
    place-items: center;
    inline-size: var(--space-32);
    block-size: var(--space-32);
    padding: 0;
  }

  .book-icon-action :global(.book-icon) {
    inline-size: var(--space-16);
    block-size: var(--space-16);
  }

  .shelf {
    display: flex;
    gap: var(--space-48);
    padding-block: var(--space-16);
    padding-inline: var(--space-24);
    overflow-x: auto;
    overflow-y: hidden;
    overscroll-behavior-x: contain;
    scrollbar-width: thin;
    scrollbar-color: var(--book-ink-muted) var(--sticker-clear);
    cursor: grab;
    user-select: none;

    @media (--phone) {
      padding-inline: var(--space-16);
    }
  }

  .shelf-dragging {
    cursor: grabbing;
  }

  .chapter {
    display: grid;
    align-content: start;
    gap: var(--space-12);
    flex-shrink: 0;
  }

  .chapter-title {
    font-size: var(--type-small);
    font-weight: 600;
    color: var(--book-ink-secondary);
  }

  .chapter-row {
    display: flex;
    gap: var(--space-16);
    padding: 0;
    list-style: none;
  }

  .slot {
    display: grid;
    grid-template-rows: 5.5rem auto;
    justify-items: center;
    gap: var(--space-8);
    inline-size: 6.5rem;
    text-align: center;
  }

  .slot-frame {
    position: relative;
    display: block;
    align-self: center;
    font-size: var(--type-sticker);
  }

  .slot-outline {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    overflow: visible;
    color: var(--book-ink-muted);
  }

  .slot-edge {
    position: absolute;
    inset: 0;
    border-width: 1px;
    border-style: solid;
    border-color: var(--book-ink-muted);
    border-radius: 50%;
  }

  .slot-label {
    color: var(--book-ink-muted);
    line-height: 1.3;
  }

  .defs {
    position: absolute;
  }
</style>
