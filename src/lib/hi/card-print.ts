import { name, print, type Outline } from "virtual:hi-print";
import { symbol } from "#lib/stickers/symbol.ts";
import { PRINT_HEIGHT, PRINT_WIDTH, UNIT } from "./print-size.ts";

export { ASPECT, PRINT_HEIGHT, PRINT_WIDTH } from "./print-size.ts";

const MARGIN = 84 * UNIT;

export const METAL = {
  silver: [204, 207, 211],
  black: [28, 29, 32],
  etched: [112, 115, 120],
  ink: [10, 10, 11],
} as const;

const symbolPath = (context: CanvasRenderingContext2D, x: number, y: number, height: number) => {
  const [, , , boxHeight] = symbol.box;
  const scale = height / boxHeight;
  context.save();
  context.translate(x, y);
  context.scale(scale, scale);
  for (const { d } of symbol.paths) context.fill(new Path2D(d));
  context.restore();
};

const outline = (context: CanvasRenderingContext2D, { d }: Outline, x: number, y: number) => {
  context.save();
  context.translate(x, y);
  context.fill(new Path2D(d));
  context.restore();
};

export const ink = (context: CanvasRenderingContext2D) => {
  const bottom = PRINT_HEIGHT - MARGIN;
  symbolPath(context, MARGIN, MARGIN, 60 * UNIT);
  context.textBaseline = "alphabetic";
  context.textAlign = "left";
  context.font = `600 ${104 * UNIT}px "Switzer"`;
  context.letterSpacing = "-0.035em";
  context.fillText(name, MARGIN - 4 * UNIT, bottom - 168 * UNIT);
  outline(context, print.role, MARGIN, bottom - 108 * UNIT);
  outline(context, print.email, MARGIN, bottom);
  outline(context, print.domain, PRINT_WIDTH - MARGIN - print.domain.width, bottom);
};

export const logo = (context: CanvasRenderingContext2D) => {
  const logoHeight = PRINT_HEIGHT * 0.22;
  const [, , boxWidth, boxHeight] = symbol.box;
  const logoWidth = (boxWidth / boxHeight) * logoHeight;
  symbolPath(context, (PRINT_WIDTH - logoWidth) / 2, (PRINT_HEIGHT - logoHeight) / 2, logoHeight);
};

export const fonts = () => document.fonts.load('600 104px "Switzer"');

export const css = ([red, green, blue]: readonly number[]) => `rgb(${red} ${green} ${blue})`;
