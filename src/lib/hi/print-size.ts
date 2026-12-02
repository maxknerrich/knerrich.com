export const ASPECT = 85.6 / 54;
export const PRINT_WIDTH = 1536;
export const PRINT_HEIGHT = Math.round(PRINT_WIDTH / ASPECT);
export const UNIT = PRINT_WIDTH / 1280;

export const MONO = {
  weight: 600,
  role: { size: 34 * UNIT, spacing: 0.12 },
  contact: { size: 42 * UNIT, spacing: 0.12 },
} as const;
