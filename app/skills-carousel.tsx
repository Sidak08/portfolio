"use client";

import { useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  GalleryHorizontal,
  List,
  Pause,
  Play,
} from "lucide-react";
import { TechIcon } from "./technology";
import { skills } from "../content/profile";
import styles from "./skills.module.css";

type Skill = (typeof skills)[keyof typeof skills][number];
const lanes = [
  [
    ...skills.Languages,
    ...skills["Frontend & mobile"],
    ...skills.Backend,
    ...skills.Databases,
  ],
  [...skills["AI & ML"], ...skills["Infrastructure & tools"]],
];
function SkillItem({
  name,
  compact = false,
}: {
  name: Skill;
  compact?: boolean;
}) {
  return (
    <li>
      <TechIcon name={name} size={44} />
      {compact && name === "Model Context Protocol (MCP)" ? (
        <abbr title={name}>MCP</abbr>
      ) : (
        name
      )}
    </li>
  );
}

// Distances are measured in CSS pixels. Each track contains two identical
// runs so its transform can wrap by exactly one run without changing the view.
function useTracks(expanded: boolean, paused: boolean) {
  const viewport = useRef<HTMLDivElement>(null);
  const step = useRef((_direction: number) => {});
  const positions = useRef([0, 0]);
  useEffect(() => {
    const root = viewport.current;
    if (!root) return;
    const tracks = Array.from(
      root.querySelectorAll<HTMLElement>("[data-track]"),
    );
    const widths = [0, 0],
      offsets = positions.current;
    // Scroll only changes speed. A positive lower bound keeps the rows
    // travelling in their original directions even on a fast upward flick.
    const cruise = 36; // CSS pixels per second
    let speed = cruise,
      target = cruise;
    let frame = 0,
      last = 0,
      visible = false,
      scrollTop = window.scrollY;
    let drag: { x: number; id: number } | null = null;
    const globalPause = () => document.body.classList.contains("paused");
    const automatic = () =>
      visible && !document.hidden && !paused && !globalPause() && !drag;
    function paint() {
      tracks.forEach((track, i) => {
        const width = widths[i];
        if (!width) return;
        offsets[i] = ((offsets[i] % width) + width) % width;
        track.style.transform = "translate3d(" + -offsets[i] + "px,0,0)";
      });
    }
    function move(dx: number, opposing = false) {
      offsets[0] += dx;
      offsets[1] += opposing ? -dx : dx;
      paint();
    }
    function draw(now: number) {
      frame = 0;
      if (!automatic()) return;
      const dt = last ? Math.min(48, now - last) : 0;
      last = now;
      const delta = window.scrollY - scrollTop;
      scrollTop = window.scrollY;
      if (delta) adjustSpeed(delta);
      speed += (target - speed) * (1 - Math.exp(-dt / 85));
      target += (cruise - target) * (1 - Math.exp(-dt / 360));
      move((speed * dt) / 1000, true);
      frame = requestAnimationFrame(draw);
    }
    function adjustSpeed(delta: number) {
      // A reversal starts on the other side of cruise immediately.
      const baseline =
        delta > 0 ? Math.max(cruise, target) : Math.min(cruise, target);
      target = Math.max(10, Math.min(132, baseline + delta * 0.65));
    }
    function sync() {
      if (frame) cancelAnimationFrame(frame);
      last = frame = 0;
      speed = target = cruise;
      scrollTop = window.scrollY;
      if (automatic()) frame = requestAnimationFrame(draw);
    }
    function measure() {
      tracks.forEach((track, i) => {
        const width = track.getBoundingClientRect().width / 2;
        if (widths[i]) offsets[i] *= width / widths[i];
        widths[i] = width;
      });
      paint();
    }
    step.current = (direction) => {
      move((direction * widths[0]) / lanes[0].length);
    };
    function start(e: PointerEvent) {
      if (!e.isPrimary || e.button !== 0) return;
      drag = { x: e.clientX, id: e.pointerId };
      viewport.current?.setPointerCapture(e.pointerId);
      sync();
    }
    function slide(e: PointerEvent) {
      if (drag?.id !== e.pointerId) return;
      move(drag.x - e.clientX);
      drag.x = e.clientX;
    }
    function end() {
      drag = null;
      sync();
    }
    function wheel(e: WheelEvent) {
      if (e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      const delta = e.deltaX * (e.deltaMode === 1 ? 16 : 1);
      if (automatic()) adjustSpeed(delta);
      else if (!drag) move(delta);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const size = new ResizeObserver(measure);
    const motion = new MutationObserver(sync);
    observer.observe(root);
    size.observe(root);
    motion.observe(document.body, {
      attributes: true,
      attributeFilter: ["class"],
    });
    measure();
    const controller = new AbortController();
    const options = { passive: true, signal: controller.signal };
    root.addEventListener("pointerdown", start, options);
    root.addEventListener("pointermove", slide, options);
    root.addEventListener("lostpointercapture", end, options);
    root.addEventListener("wheel", wheel, options);
    document.addEventListener("visibilitychange", sync, options);
    return () => {
      controller.abort();
      observer.disconnect();
      size.disconnect();
      motion.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [expanded, paused]);
  return { viewport, step };
}
export default function SkillsCarousel() {
  const [expanded, expand] = useState(false);
  const [paused, pause] = useState(false);
  const { viewport, step } = useTracks(expanded, paused);
  return (
    <section
      id="skills"
      className={styles.skills}
      aria-label="Technical skills and tools"
      onKeyDown={(event) => {
        if (expanded || !["ArrowLeft", "ArrowRight"].includes(event.key))
          return;
        event.preventDefault();
        step.current(event.key === "ArrowRight" ? 1 : -1);
      }}
    >
      <div className={styles.controls}>
        <h3 className="mobileHeading" hidden>Skills</h3>
        <button
          onClick={() => expand(!expanded)}
          className={styles.toggle}
          aria-controls="skill-view"
          aria-expanded={expanded}
        >
          {expanded ? <GalleryHorizontal /> : <List />}
          {expanded ? "Carousel" : "View all"}
        </button>
        {!expanded && (
          <>
            <button
              onClick={() => step.current(-1)}
              aria-label="Previous skills"
            >
              <ChevronLeft />
            </button>
            <button
              className={styles.pause}
              aria-label={
                paused ? "Resume skills carousel" : "Pause skills carousel"
              }
              onClick={() => pause(!paused)}
            >
              {paused ? <Play /> : <Pause />}
            </button>
            <button onClick={() => step.current(1)} aria-label="Next skills">
              <ChevronRight />
            </button>
          </>
        )}
      </div>
      <div id="skill-view">
        {expanded ? (
          <div className={styles.groups}>
            {Object.entries(skills).map(([category, names]) => (
              <div key={category}>
                <h3>{category}</h3>
                <ul>
                  {names.map((name) => (
                    <SkillItem name={name} key={name} />
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.viewport} ref={viewport}>
            {lanes.map((lane, i) => (
              <div data-track="" key={i} className={styles.track}>
                {[0, 1].map((copy) => (
                  <ul key={copy} aria-hidden={copy === 1}>
                    {lane.map((name) => (
                      <SkillItem key={name} name={name} compact />
                    ))}
                  </ul>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
