import { start } from "./card-3d.ts";
import { flat } from "./card-flat.ts";

const SOFTWARE = /swiftshader|llvmpipe|software|basic render/i;

const softwareRendering = () => {
  const probe = document
    .createElement("canvas")
    .getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  if (!probe) return true;
  const info = probe.getExtension("WEBGL_debug_renderer_info");
  const name = String(probe.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : probe.RENDERER));
  probe.getExtension("WEBGL_lose_context")?.loseContext();
  return SOFTWARE.test(name);
};

const stage = document.querySelector<HTMLElement>("[data-card-stage]");
const canvas = document.querySelector<HTMLCanvasElement>("[data-card-canvas]");
const flip = document.querySelector<HTMLButtonElement>("[data-card-flip]");

const IDLE_TIMEOUT_MS = 300;

const boot = (stage: HTMLElement, canvas: HTMLCanvasElement, flip: HTMLButtonElement) =>
  (softwareRendering() ? flat(stage, flip) : start(stage, canvas, flip)).catch(() => {
    stage.hidden = true;
  });

if (stage && canvas && flip) {
  if ("requestIdleCallback" in globalThis) {
    requestIdleCallback(() => boot(stage, canvas, flip), { timeout: IDLE_TIMEOUT_MS });
  } else {
    setTimeout(() => boot(stage, canvas, flip), IDLE_TIMEOUT_MS);
  }
}
