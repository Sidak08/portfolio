"use client";
import type { CSSProperties, ReactNode } from "react";
import { ArrowUpRight, Video, Play, Package } from "lucide-react";
import { faGithub } from "@fortawesome/free-brands-svg-icons";
import type { Project } from "../content/data";
import type { Shape } from "./archive-layout";
import { Stack } from "./technology";

export function Panel({
  children,
  className,
  scene,
  inert,
}: {
  children: ReactNode;
  className: string;
  scene?: Project["scene"];
  inert?: boolean;
}) {
  const path = "/art/projects/" + scene?.folder + "/";
  return (
    <article
      className={"panel " + className}
      inert={inert}
      style={scene ? ({ "--light": scene.accent } as CSSProperties) : undefined}
      onPointerMove={(e) => {
        if (
          e.pointerType === "touch" ||
          e.currentTarget.matches(".row:not([data-pointed])") ||
          document.body.classList.contains("paused")
        )
          return;
        const el = e.currentTarget,
          rect = el.getBoundingClientRect();
        el.style.setProperty(
          "--x",
          String((2 * (e.clientX - rect.left)) / rect.width - 1),
        );
        el.style.setProperty(
          "--y",
          String((2 * (e.clientY - rect.top)) / rect.height - 1),
        );
      }}
      onPointerLeave={(e) => {
        e.currentTarget.style.removeProperty("--x");
        e.currentTarget.style.removeProperty("--y");
      }}
    >
      {scene && (
        <div aria-hidden className="vista">
          {["sky", "middle", "front"].map((name) => (
            <img
              alt=""
              key={name}
              loading="lazy"
              draggable="false"
              src={path + name + ".webp"}
              width="576"
              height="324"
            />
          ))}
          <div className="sign">
            <i style={{ maskImage: `url(${path}sign.svg)` }} />
          </div>
        </div>
      )}
      {children}
    </article>
  );
}
export function ProjectActions({
  p,
  embedded = false,
  featured = false,
}: {
  p: Project;
  embedded?: boolean;
  featured?: boolean;
}) {
  const demo = p.sandbox ?? (featured ? p.showcase?.interaction : undefined);
  const openDemo = demo && !embedded;
  const tryHref = openDemo ? "#demo/" + demo : p.live;
  if (!tryHref && !p.github && !p.npm && !p.demo) return null;
  return (
    <div className="projectActions">
      {tryHref && (
        <a
          className={openDemo ? "projectButton launchDemo" : "projectButton"}
          href={tryHref}
          aria-haspopup={openDemo ? "dialog" : undefined}
          aria-label={"Try live · " + p.title}
          onClick={(e) => {
            if (
              !openDemo ||
              e.button ||
              e.metaKey ||
              e.shiftKey ||
              e.ctrlKey ||
              e.altKey
            )
              return;
            e.preventDefault();
            e.currentTarget.focus({ preventScroll: true });
            history.pushState({ sandbox: true }, "", e.currentTarget.hash);
            window.dispatchEvent(new Event("open-demo"));
          }}
        >
          <Play aria-hidden fill="currentColor" /> Try live
        </a>
      )}
      {p.github && (
        <a href={p.github} aria-label={"GitHub for " + p.title}>
          <svg
            aria-hidden
            width="17"
            height="17"
            viewBox={"0 0 " + faGithub.icon.slice(0, 2).join(" ")}
          >
            <path fill="currentColor" d={String(faGithub.icon[4])} />
          </svg>
          GitHub
        </a>
      )}
      {p.demo && (
        <a href={p.demo} aria-label={"Video for " + p.title}>
          <Video aria-hidden />
          Video
        </a>
      )}
      {p.npm && (
        <a href={p.npm} aria-label={"npm package for " + p.title}>
          <Package aria-hidden />
          npm
        </a>
      )}
    </div>
  );
}
export function ProjectPanel({
  p,
  detail = false,
  shape,
}: {
  p: Project;
  detail?: boolean;
  shape?: Shape;
}) {
  return (
    <Panel
      scene={p.scene}
      className={"project " + (detail ? "masthead" : "row " + shape)}
    >
      <div className="description">
        <small>
          {detail
            ? [p.role, p.status, ...p.categories].filter(Boolean).join(" · ")
            : p.categories[0]}
        </small>
        {detail ? (
          <h1>{p.title}</h1>
        ) : (
          <h3>
            <a href={"/projects/" + p.slug}>
              {p.title} <ArrowUpRight aria-hidden />
            </a>
          </h3>
        )}
        <p>{p.summary}</p>
        <Stack items={p.technologies} />
        <ProjectActions p={p} />
      </div>
    </Panel>
  );
}
