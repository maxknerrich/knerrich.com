import { css, fonts, ink, logo, METAL, PRINT_HEIGHT, PRINT_WIDTH } from "./card-print.ts";

const TILE = 256;
const BRUSH_ALPHA = 0.1;
const SHEEN = [
  [0, 0.28],
  [0.45, 0],
  [0.7, 0.12],
  [1, 0],
] as const;

const brushTile = () => {
  const element = document.createElement("canvas");
  element.width = TILE;
  element.height = TILE;
  const context = element.getContext("2d");
  if (!context) return element;
  for (let y = 0; y < TILE; y++) {
    context.fillStyle = Math.random() < 0.5 ? "#fff" : "#000";
    context.globalAlpha = Math.random();
    context.fillRect(0, y, TILE, 1);
  }
  return element;
};

const plate = (base: readonly number[], width: number) => {
  const element = document.createElement("canvas");
  element.width = width;
  element.height = Math.round((width * PRINT_HEIGHT) / PRINT_WIDTH);
  const context = element.getContext("2d");
  if (!context) throw new Error("No 2D canvas");
  context.scale(width / PRINT_WIDTH, width / PRINT_WIDTH);
  context.fillStyle = css(base);
  context.fillRect(0, 0, PRINT_WIDTH, PRINT_HEIGHT);
  const pattern = context.createPattern(brushTile(), "repeat");
  if (pattern) {
    context.globalAlpha = BRUSH_ALPHA;
    context.fillStyle = pattern;
    context.fillRect(0, 0, PRINT_WIDTH, PRINT_HEIGHT);
  }
  const sheen = context.createLinearGradient(0, 0, PRINT_WIDTH, PRINT_HEIGHT);
  for (const [at, alpha] of SHEEN) sheen.addColorStop(at, `rgb(255 255 255 / ${alpha})`);
  context.globalAlpha = 1;
  context.fillStyle = sheen;
  context.fillRect(0, 0, PRINT_WIDTH, PRINT_HEIGHT);
  return { element, context };
};

export async function flat(stage: HTMLElement, flip: HTMLButtonElement) {
  await fonts();
  flip.hidden = false;
  const width = Math.round(flip.getBoundingClientRect().width * Math.min(devicePixelRatio, 2));
  const front = plate(METAL.silver, width);
  front.context.fillStyle = css(METAL.ink);
  ink(front.context);
  const back = plate(METAL.black, width);
  back.context.fillStyle = css(METAL.etched);
  logo(back.context);

  const holder = document.createElement("div");
  holder.className = "stage-flat";
  holder.append(front.element, back.element);
  stage.insertBefore(holder, flip);
  flip.addEventListener("click", () => {
    holder.toggleAttribute("data-back");
    stage.toggleAttribute("data-turned", true);
  });
  stage.toggleAttribute("data-ready", true);
}
