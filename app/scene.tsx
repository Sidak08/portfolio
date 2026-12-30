"use client";
import { useRef, useEffect, useState } from "react";
import { CloudRain, CloudMoon, CloudDrizzle } from "lucide-react";
// Far buildings hold their position longer on scroll. Nearby storefronts
// respond more to the pointer, leaving the interface on a stationary plane.
const depth = [
  { x: 5, y: 2, scroll: 0.62 },
  { x: 18, y: 8, scroll: 0.34 },
  { x: 38, y: 16, scroll: 0.04 },
];
const weather = ["Drizzle", "Downpour", "Clear"];
const icons = [CloudDrizzle, CloudRain, CloudMoon];
export default function Scene() {
  const [mode, change] = useState(0);
  const Icon = icons[mode];
  const ref = useRef<HTMLDivElement>(null);
  const [fact, reveal] = useState(false),
    [time, set] = useState("");
  useEffect(() => {
    const el = ref.current!,
      layers = el.querySelectorAll("i"),
      canvas = el.querySelector("canvas")!,
      ctx = canvas.getContext("2d")!;
    const touch = matchMedia(
      "(pointer: coarse) and (prefers-reduced-motion: no-preference)",
    );
    const timeline =
      CSS.supports("animation-timeline: scroll(root)") &&
      CSS.supports("animation-range: 0px 150svh");
    let lastScroll = -1;
    let inView = false;
    let x = 0,
      y = 0,
      a = 0,
      b = 0,
      id = 0,
      previous = 0,
      last = 0;
    const rain = Array.from({ length: 460 }, () => [
      Math.random(),
      Math.random(),
      Math.random(),
    ]);
    function move(e: PointerEvent) {
      if (e.pointerType === "mouse") {
        x = (e.clientX / innerWidth) * 2 - 1;
        y = (e.clientY / innerHeight) * 2 - 1;
      }
    }
    function center() {
      x = y = 0;
    }
    function draw(t: number) {
      id = 0;
      if (document.hidden) return;
      if (!inView || document.body.classList.contains("paused")) {
        // The first transform can be applied before the throttled rain frame.
        layers.forEach((l) => (l.style.transform = ""));
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        previous = last = 0;
        lastScroll = -1;
        a = b = 0;
        return;
      }
      id = requestAnimationFrame(draw);
      const dt = previous ? Math.min(t - previous, 50) : 16;
      previous = t;
      // Native scroll timelines stay synchronized during momentum scrolling.
      // On older touch browsers only write transforms when the offset changes.
      if (!touch.matches || !timeline) {
        const scroll = Math.max(0, window.scrollY);
        if (!touch.matches || scroll !== lastScroll) {
          lastScroll = scroll;
          const ease = 1 - Math.exp(-dt / 165);
          a += (x - a) * ease;
          b += (y - b) * ease;
          layers.forEach((layer, i) => {
            const plane = depth[i];
            const tx = -a * plane.x;
            const ty = scroll * plane.scroll - b * plane.y;
            layer.style.transform = `translate3d(${tx}px,${ty}px,0)`;
          });
        }
      }
      // Carry the remainder across frames on 90 Hz and 120 Hz displays.
      const rainFrame = Math.round((t * 30) / 1000);
      if (rainFrame === last) return;
      last = rainFrame;
      const w = el.clientWidth,
        h = el.clientHeight;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.clearRect(0, 0, w, h);
      if (mode === 2) return;
      ctx.fillStyle = mode === 1 ? "#c3ebff70" : "#b5dbff50";
      ctx.strokeStyle = "#aadfff75";
      ctx.beginPath();
      const count = Math.min(rain.length, Math.floor(w / (mode === 1 ? 3 : 8)));
      for (let i = 0; i < count; i++) {
        const [u, v, z] = rain[i];
        const py = (v * h + t * (0.28 + z * 0.5)) % h;
        const px = (u * w - py * 0.12 + w) % w;
        const length = (mode === 1 ? 12 : 6) + z * 12;
        ctx.moveTo(px, py);
        ctx.lineTo(px - length * 0.12, py + length);
        const ground = h * (0.82 + z * 0.15);
        if (py > ground && py < ground + 42) {
          const r = (py - ground) / 4;
          ctx.moveTo(px + r, ground);
          ctx.ellipse(px, ground, r, r * 0.25, 0, 0, Math.PI * 2);
        }
      }
      ctx.stroke();
    }
    function visibility() {
      if (!document.hidden && !id) draw(performance.now());
    }
    // Use the same visibility signal to stop and restart the loop. A rapid
    // footer-to-home jump can happen entirely between observer deliveries.
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        visibility();
      },
      // Keep the reflection in sync until its bottom edge has left the screen.
      { rootMargin: "172px 0px 0px" },
    );
    observer.observe(el);
    const motion = new MutationObserver(visibility);
    motion.observe(document.body, {
      attributes: true,
      attributeFilter: ["class"],
    });
    document.addEventListener("visibilitychange", visibility);
    const tick = () =>
      set(
        new Intl.DateTimeFormat("en-US", {
          timeZone: "America/Toronto",
          hour: "2-digit",
          minute: "2-digit",
        }).format(new Date()),
      );
    tick();
    const timer = setInterval(tick, 10000);
    window.addEventListener("pointermove", move);
    document.documentElement.addEventListener("pointerleave", center);

    return () => {
      observer.disconnect();
      motion.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      clearInterval(timer);
      cancelAnimationFrame(id);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", center);
    };
  }, [mode]);
  return (
    <>
      <div ref={ref} className="scene" aria-hidden>
        {depth.map(({ scroll }) => (
          <i
            key={scroll}
            style={{ "--travel": `${150 * scroll}svh` } as React.CSSProperties}
          />
        ))}
        <canvas />
      </div>
      <button
        className="weather"
        title="Change street weather"
        aria-label={"Rain · " + weather[mode] + ", change street weather"}
        onClick={() => change((mode + 1) % 3)}
      >
        <Icon />
        <span aria-live="polite">Rain · {weather[mode]}</span>
      </button>
      <button
        className="clock"
        aria-pressed={fact}
        title="A little more about me"
        onClick={() => reveal(!fact)}
      >
        <em />
        {fact ? "Off duty / Badminton" : "Toronto, ON   /   " + time}
      </button>
    </>
  );
}
