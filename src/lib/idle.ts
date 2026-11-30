export const whenIdle = (task: () => void) => (globalThis.requestIdleCallback ?? setTimeout)(task);
