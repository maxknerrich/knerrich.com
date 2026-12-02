declare module "virtual:stylex:runtime";

declare module "wawoff2" {
  export function decompress(woff2: Uint8Array): Promise<Uint8Array>;
}

declare module "virtual:hi-print" {
  export type Outline = { d: string; width: number };
  export const name: string;
  export const print: { role: Outline; email: Outline; domain: Outline };
}
