import { useEffect, useRef } from "react";

// A portrait can span two rows. Split the whole band in DOM order so
// side-by-side cards never compete for the same scroll position.
function panelStops(grid: HTMLElement, panels: HTMLElement[]) {
  const origin = grid.getBoundingClientRect().top;
  const bands: { top: number; bottom: number; count: number }[] = [];
  for (const panel of panels) {
    const { top, bottom } = panel.getBoundingClientRect();
    const band = bands.at(-1);
    if (!band || top >= band.bottom) {
      bands.push({ top, bottom, count: 1 });
    } else {
      band.bottom = Math.max(band.bottom, bottom);
      band.count++;
    }
  }
  return bands.flatMap(({ top, bottom, count }, index) =>
    Array.from({ length: count }, (_, i) => {
      // Split the gutter equally between neighboring bands.
      if (!i && index) return (bands[index - 1].bottom + top) / 2 - origin;
      return top - origin + ((bottom - top) * i) / count;
    }),
  );
}

export function usePanelCenter<T extends HTMLElement>(resultsKey?: string) {
  const root = useRef<T>(null);
  useEffect(() => {
    const container = root.current!;
    const list = container.hasAttribute("data-scroll-list");
    const selector = list ? "li" : ".panel.row";
    const panels = Array.from(
      container.querySelectorAll<HTMLElement>(selector),
    );
    let centered: HTMLElement | null = null;
    let pointed: HTMLElement | null = null;
    const grid = list
      ? container
      : container.querySelector<HTMLElement>(".archiveGrid");
    let stops: number[] = [];
    let observer: IntersectionObserver | undefined;

    function select(panel: HTMLElement | null) {
      if (centered === panel) return;
      centered?.removeAttribute("data-centered");
      centered = panel;
      centered?.toggleAttribute("data-centered", !pointed);
    }

    function updateSelection() {
      if (!grid || !panels.length) return;
      const rect = grid.getBoundingClientRect();
      if (rect.bottom <= 0 || rect.top >= innerHeight) return select(null);
      // On /projects the page ends at the grid. Let the last card take
      // its turn even when it cannot reach the middle of the viewport.
      const remaining =
        document.documentElement.scrollHeight - scrollY - innerHeight;
      const position =
        Math.max(innerHeight / 2, innerHeight - remaining) - rect.top;
      const next = stops.findIndex((start) => start > position);
      select(panels[next < 0 ? panels.length - 1 : Math.max(0, next - 1)]);
    }

    function connect() {
      measure();
      if (list) return;

      observer?.disconnect();
      const inset = Math.floor((innerHeight - 1) / 2);
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const panel = entry.target.parentElement!;
            if (grid)
              panel.toggleAttribute("data-centered", entry.isIntersecting);
            else if (entry.isIntersecting) select(panel);
            else if (centered === panel) select(null);
          }
        },
        { rootMargin: `-${inset}px 0px` },
      );
      container
        .querySelectorAll("[data-midpoint]")
        .forEach((marker) => observer!.observe(marker));
    }

    function point(panel: HTMLElement | null) {
      if (panel === pointed) return;
      pointed?.removeAttribute("data-pointed");
      pointed?.style.removeProperty("--x");
      pointed?.style.removeProperty("--y");
      pointed = panel;
      pointed?.setAttribute("data-pointed", "");
      centered?.toggleAttribute("data-centered", !pointed);
    }
    const release = () => point(null);
    function scroll() {
      release();
      if (grid) updateSelection();
    }
    let x: number | undefined, y: number | undefined;
    function move(event: PointerEvent) {
      // WebKit dispatches pointermove on scroll even for a stationary mouse.
      if (
        event.pointerType === "touch" ||
        (event.clientX === x && event.clientY === y)
      )
        return;
      x = event.clientX;
      y = event.clientY;
      point((event.target as Element).closest<HTMLElement>(selector));
    }

    function measure() {
      if (!grid) return;
      stops = panelStops(grid, panels);
      updateSelection();
    }
    connect();
    const resize = grid ? new ResizeObserver(measure) : null;
    if (grid) resize?.observe(grid);
    panels.forEach((panel) => resize?.observe(panel));
    container.addEventListener("pointermove", move);
    container.addEventListener("pointerleave", release);
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", connect);
    return () => {
      resize?.disconnect();
      observer?.disconnect();
      select(null);
      release();
      container.removeEventListener("pointermove", move);
      container.removeEventListener("pointerleave", release);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", connect);
    };
  }, [resultsKey]);
  return root;
}
