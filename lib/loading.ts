// Loading, for the whole site. The page loader (components/PageLoader.tsx) covers a page until its photos, fonts and
// 3D scenes have arrived; the front page has its own opening instead (Preloader.tsx).

/** How far each 3D scene on the page has loaded: element id -> 0 .. 1. Scenes write it, the page loader reads it. */
export const parts = new Map<string, number>();

/** Runs once the loader has lifted (at once if it already has). Returns a function that cancels. */
export function whenLoaded(run: () => void) {
  if (document.documentElement.classList.contains("is-loaded")) {
    run();
    return () => {};
  }
  addEventListener("page:loaded", run, { once: true });
  return () => removeEventListener("page:loaded", run);
}

// While something covers the page it must not move: overflow alone doesn't stop touch scrolling on phones,
// so touch, wheel and scroll keys are blocked too until unlock().
const block = (e: Event) => e.preventDefault();
const KEYS = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]);
const blockKeys = (e: KeyboardEvent) => {
  if (e.key === " " && e.target instanceof HTMLButtonElement) return; // Space presses a button that has focus
  if (KEYS.has(e.key)) e.preventDefault();
};
export function lock() {
  document.documentElement.style.overflow = "hidden";
  document.body.style.overflow = "hidden";
  window.addEventListener("touchmove", block, { passive: false });
  window.addEventListener("wheel", block, { passive: false });
  window.addEventListener("keydown", blockKeys);
}
export function unlock() {
  document.documentElement.style.overflow = "";
  document.body.style.overflow = "";
  window.removeEventListener("touchmove", block);
  window.removeEventListener("wheel", block);
  window.removeEventListener("keydown", blockKeys);
}
