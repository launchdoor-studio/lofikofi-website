// Small motions, used as Svelte actions. Nothing moves for visitors who ask for less motion.

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The app's segmented control: one pill that slides to whichever button is chosen
 * (aria-pressed or aria-selected), instead of each button lighting up on its own.
 */
export function segmented(group: HTMLElement) {
  const marker = document.createElement("span");
  marker.className = "marker";
  marker.setAttribute("aria-hidden", "true");
  group.prepend(marker);
  let chosen: HTMLElement | null = null;

  function place() {
    const next = group.querySelector<HTMLElement>('[aria-pressed="true"], [aria-selected="true"]');
    if (!next) return;
    marker.style.width = `${next.offsetWidth}px`;
    marker.style.transform = `translateX(${next.offsetLeft - group.scrollLeft}px)`;
    if (next !== chosen) {
      chosen = next;
      // Restart the line that fills while the demo waits to move on.
      marker.classList.remove("timing");
      void marker.offsetWidth;
      if (group.dataset.playing === "true") marker.classList.add("timing");
    }
  }

  const changes = new MutationObserver(place);
  changes.observe(group, { attributes: true, subtree: true, attributeFilter: ["aria-pressed", "aria-selected", "data-playing"] });
  const sizes = new ResizeObserver(place);
  sizes.observe(group);
  group.addEventListener("scroll", place, { passive: true });
  // Once fonts have loaded the buttons have their final widths.
  void document.fonts?.ready.then(place);
  place();
  // The first placement shouldn't slide in from the left.
  requestAnimationFrame(() => group.classList.add("ready"));

  return {
    destroy() {
      changes.disconnect();
      sizes.disconnect();
      marker.remove();
    }
  };
}

/** Eases an element in the first time it scrolls into view. */
export function reveal(element: HTMLElement) {
  if (still() || !("IntersectionObserver" in window)) return;
  element.classList.add("reveals", "unseen");
  const sight = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      element.classList.remove("unseen");
      sight.disconnect();
    },
    { rootMargin: "0px 0px -12% 0px" }
  );
  sight.observe(element);
  return { destroy: () => sight.disconnect() };
}
