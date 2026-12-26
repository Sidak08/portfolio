"use client";
import { useEffect, useRef, useState } from "react";
import type { Project } from "../content/data";
import {
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
} from "lucide-react";
import { Panel, ProjectActions } from "./panels";
import { Stack } from "./technology";
import { ShowcaseDemo } from "./showcase-demos";
import { ProjectBrowser } from "./demos/browser";
import "./showcase.css";

const interval = 6500;
export default function Billboard({ items }: { items: Project[] }) {
  const [index, set] = useState(0),
    [playing, play] = useState(true),
    [visible, show] = useState(false),
    [motion, allow] = useState(false),
    [reading, hold] = useState(false),
    [hovered, hover] = useState(false);
  const element = useRef<HTMLDivElement>(null);
  const start = useRef<[number, number] | null>(null);
  const progress = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const previousIndex = useRef<number | null>(0);
  const count = items.length;
  const [pickerIndex, setPickerIndex] = useState(0);
  // Wait for the viewport before mounting any interactive preview.
  const [inline, setInline] = useState(false);
  useEffect(() => {
    const desktop = matchMedia("(min-width: 701px)");
    const sync = () => setInline(desktop.matches);
    sync();
    desktop.addEventListener("change", sync);
    return () => desktop.removeEventListener("change", sync);
  }, []);
  // Let the browser handle touch inertia, direction changes and snapping.
  // The picker follows the nearest card. Commit the slide only after snapping
  // so a title change never triggers scrollTo during a drag.
  useEffect(() => {
    const node = track.current;
    if (!node || !count) return;
    if (inline || !matchMedia("(max-width: 700px)").matches) {
      previousIndex.current = null;
      return;
    }
    const cards = Array.from(node.children) as HTMLElement[];
    const center = (card: HTMLElement) =>
      card.offsetLeft + (card.offsetWidth - node.clientWidth) / 2;
    const target = center(cards[index]);
    const changed = previousIndex.current !== index;
    previousIndex.current = index;
    if (changed && Math.abs(target - node.scrollLeft) >= 2)
      node.scrollTo({ left: target });
    // Equal-width cards let us paint progress directly from native scroll,
    // including partial swipes, without waiting for the snap to finish.
    let displayed = -1;
    const paintProgress = () => {
      const bar = progress.current;
      if (!bar) return;
      const range = node.scrollWidth - node.clientWidth;
      const fraction =
        range > 0 ? Math.min(1, Math.max(0, node.scrollLeft / range)) : 0;
      const position = fraction * (count - 1);
      const nearest = Math.round(position);
      if (nearest !== displayed) {
        displayed = nearest;
        setPickerIndex(nearest);
      }
      const offset = Math.abs(position - nearest) < 0.004 ? nearest : position;
      const left = Math.floor(offset);
      const right = Math.ceil(offset);
      const from = items[left].scene?.accent ?? "var(--pink)";
      const to = items[right].scene?.accent ?? "var(--pink)";
      bar.style.setProperty(
        "--ink",
        left === right
          ? from
          : `color-mix(in oklab, ${from}, ${to} ${(offset - left) * 100}%)`,
      );
      bar.style.setProperty("--filled", String(1 + offset));
    };
    paintProgress();
    let timer: ReturnType<typeof setTimeout>;
    let touching = false;
    function settled() {
      clearTimeout(timer);
      if (touching || !node) return;
      const distance = (card: HTMLElement) =>
        Math.abs(center(card) - node.scrollLeft);
      const nearest = cards.reduce((a, b) =>
        distance(a) < distance(b) ? a : b,
      );
      if (distance(nearest) < 2) {
        progress.current?.removeAttribute("data-swiping");
        set(cards.indexOf(nearest));
      }
    }
    function scroll() {
      paintProgress();
      clearTimeout(timer);
      timer = setTimeout(settled, 140);
    }
    function start() {
      touching = true;
      progress.current?.setAttribute("data-swiping", "");
      play(false);
    }
    function end() {
      touching = false;
      scroll();
    }
    // A swipe can finish before hydration attaches the listeners.
    if (!changed) settled();
    node.addEventListener("touchstart", start, { passive: true });
    node.addEventListener("touchend", end);
    node.addEventListener("touchcancel", end);
    node.addEventListener("scroll", scroll, { passive: true });
    node.addEventListener("scrollend", settled);
    return () => {
      clearTimeout(timer);
      node.removeEventListener("touchstart", start);
      node.removeEventListener("touchend", end);
      node.removeEventListener("touchcancel", end);
      node.removeEventListener("scroll", scroll);
      node.removeEventListener("scrollend", settled);
    };
  }, [inline, count, index, items]);
  const running =
    inline && visible && motion && playing && count > 1 && !reading && !hovered;
  useEffect(() => {
    const node = element.current;
    if (!node) return;
    let inView = false;
    const sync = () => {
      show(inView && !document.hidden);
      allow(!document.body.classList.contains("paused"));
    };
    const view = new IntersectionObserver(
      ([entry]) => {
        inView = entry.intersectionRatio >= 0.25;
        sync();
      },
      { threshold: 0.25 },
    );
    const changes = new MutationObserver(sync);
    changes.observe(document.body, {
      attributes: true,
      attributeFilter: ["class"],
    });
    view.observe(node);
    document.addEventListener("visibilitychange", sync);
    return () => {
      view.disconnect();
      changes.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [count]);
  useEffect(() => {
    if (!running) return;
    const id = setTimeout(() => set((i) => (i + 1) % count), interval);
    return () => clearTimeout(id);
  }, [running, index, count]);
  if (!count) return null;
  function pick(i: number) {
    play(false);
    setPickerIndex(i);
    set(i);
  }
  function step(direction: number) {
    pick(((inline ? index : pickerIndex) + direction + count) % count);
  }
  return (
    <div
      className="bill"
      ref={element}
      role="region"
      aria-label="Featured projects"
      aria-roledescription="carousel"
      data-project={items[index].slug}
      onTouchCancel={() => {
        start.current = null;
      }}
      onTouchStart={(e) => {
        if (!inline) return;
        if (
          (e.target as Element).closest(
            ".showcaseDemo,.browserSpace,button,a,select",
          )
        ) {
          start.current = null;
          return;
        }
        const t = e.touches[0];
        start.current = e.touches.length === 1 ? [t.clientX, t.clientY] : null;
      }}
      onTouchEnd={(e) => {
        if (!inline || !start.current) return;
        const [x, y] = start.current,
          t = e.changedTouches[0],
          dx = t.clientX - x;
        start.current = null;
        if (Math.abs(dx) > Math.max(46, Math.abs(t.clientY - y) * 1.5))
          step(dx < 0 ? 1 : -1);
      }}
    >
      <div className="hidden" aria-live={running ? "off" : "polite"}>
        {index + 1} of {count}. {items[index].title}
      </div>
      <div
        className="featureControls"
        onFocus={(e) => {
          if (!e.target.hasAttribute("data-playback")) play(false);
        }}
      >
        <div
          className="featureProgress"
          ref={progress}
          aria-hidden
          style={
            {
              "--ink": items[index].scene?.accent,
              "--filled": index + 1,
            } as React.CSSProperties
          }
        >
          {items.map((project, i) => (
            <span
              key={project.slug}
              style={{ "--segment": i } as React.CSSProperties}
            />
          ))}
        </div>
        <div
          className="featurePicker"
          role="group"
          aria-label="Pick a featured project"
        >
          {items.map((p, i) => (
            <button
              key={p.slug}
              style={{ "--ink": p.scene?.accent } as React.CSSProperties}
              aria-label={"Show " + (p.showcase?.label ?? p.title)}
              aria-pressed={i === index}
              title={p.title}
              onClick={() => pick(i)}
            >
              {p.scene ? (
                <i
                  aria-hidden
                  style={{
                    maskImage:
                      "url(/art/projects/" + p.scene.folder + "/sign.svg)",
                  }}
                />
              ) : (
                <b>{i + 1}</b>
              )}
              <span>{p.showcase?.label ?? p.title}</span>
              {running && index === i && (
                <i
                  className="progress"
                  aria-hidden
                  style={{ animationDuration: interval + "ms" }}
                />
              )}
            </button>
          ))}
        </div>
        <div
          className="compactPicker"
          style={
            { "--ink": items[pickerIndex].scene?.accent } as React.CSSProperties
          }
        >
          <select
            aria-label="Featured project"
            value={pickerIndex}
            onPointerDown={() => play(false)}
            onChange={(e) => pick(Number(e.currentTarget.value))}
          >
            {items.map((p, i) => (
              <option key={p.slug} value={i}>
                {i + 1}. {p.showcase?.label ?? p.title}
              </option>
            ))}
          </select>
          <ChevronDown aria-hidden />
        </div>
        {count > 1 && (
          <div className="tools">
            <button
              aria-label="Previous featured project"
              onClick={() => step(-1)}
            >
              <ChevronLeft />
            </button>
            {inline && motion && (
              <button
                data-playback
                aria-label={(playing ? "Pause" : "Play") + " featured projects"}
                onClick={() => play(!playing)}
              >
                {playing ? <Pause /> : <Play />}
              </button>
            )}
            <button aria-label="Next featured project" onClick={() => step(1)}>
              <ChevronRight />
            </button>
          </div>
        )}
      </div>
      <div
        className="slides"
        ref={track}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") hover(true);
        }}
        onPointerLeave={() => hover(false)}
        onPointerDown={(e) => {
          if ((e.target as Element).closest(".showcaseDemo,.projectBrowser"))
            play(false);
        }}
        onFocus={(e) => {
          hold(true);
          if (e.target.closest(".launchDemo")) play(false);
          if (e.target.closest(".showcaseDemo,.projectBrowser")) play(false);
        }}
        onBlur={() => hold(false)}
      >
        {items.map((p, i) => (
          <Panel
            key={p.slug}
            scene={p.scene}
            inert={i !== index}
            className={"slide" + (p.sandbox ? " windowSlide" : "")}
          >
            <i data-midpoint aria-hidden />
            <div className="featureStory">
              <h3>
                <a href={"/projects/" + p.slug}>
                  {p.title} <ArrowUpRight aria-hidden />
                </a>
              </h3>
              <p>{p.showcase?.copy ?? p.summary}</p>
              <Stack items={p.technologies} />
              <ProjectActions p={p} embedded={inline} featured />
            </div>
            {inline &&
              (p.sandbox ? (
                <ProjectBrowser
                  site={p.sandbox}
                  active={index === i}
                  interact={() => play(false)}
                />
              ) : (
                <ShowcaseDemo p={p} />
              ))}
          </Panel>
        ))}
      </div>
    </div>
  );
}
