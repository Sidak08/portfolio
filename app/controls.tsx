"use client";
import { usePanelCenter } from "./use-panel-center";
import { archiveShapes } from "./archive-layout";
import { searchProjects } from "../content/search";
import Billboard from "./billboard";
import { useState } from "react";
import { ProjectPanel } from "./panels";
import { Copy } from "lucide-react";
import type { Project } from "../content/data";
export function Clipboard({ value, label }: { value: string; label: string }) {
  const [message, set] = useState("");
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          set("Copied");
        } catch {
          set("Select and copy manually");
        }
        setTimeout(() => set(""), 2500);
      }}
    >
      <Copy />
      <span aria-live="polite">{message || label}</span>
    </button>
  );
}
export function Print() {
  return (
    <button className="print" onClick={() => window.print()}>
      Print / Save as PDF
    </button>
  );
}
export function HackathonList({ children }: { children: React.ReactNode }) {
  const root = usePanelCenter<HTMLOListElement>();
  return (
    <ol ref={root} data-scroll-list>
      {children}
    </ol>
  );
}

export function ExperienceSection({ children }: { children: React.ReactNode }) {
  const root = usePanelCenter<HTMLElement>();
  return (
    <section id="experience" className="block" ref={root}>
      {children}
    </section>
  );
}
export function Archive({ items }: { items: Project[] }) {
  const [term, search] = useState(""),
    [filter, select] = useState("All");
  const { filters, results } = searchProjects(items, term, filter);
  const shapes = archiveShapes(results.length);
  const root = usePanelCenter<HTMLDivElement>(
    results.map((p) => p.slug).join("/"),
  );
  const [more, expand] = useState(false);
  const active = !!term || filter !== "All";
  const quick = ["All", "Featured", "Mobile"];
  const visible = filters.filter(
    (f) => more || quick.includes(f) || filter === f,
  );
  return (
    <div ref={root}>
      <Billboard items={items.filter((p) => p.featured).slice(0, 5)} />
      <h3 className="archiveHeading">Project archive</h3>
      <div className="archiveBar">
        <input
          id="search"
          type="search"
          aria-label="Search projects"
          placeholder="Search projects or technologies…"
          value={term}
          onChange={(e) => search(e.target.value)}
        />
        <div className="filters">
          {visible.map((f) => (
            <button
              key={f}
              aria-pressed={filter === f}
              onClick={() => select(f)}
            >
              {f}
            </button>
          ))}
          {filters.some((f) => !quick.includes(f)) && (
            <button
              className="more"
              aria-expanded={more}
              onClick={() => expand(!more)}
            >
              {more ? "Fewer filters" : "More filters"}
            </button>
          )}
        </div>
      </div>
      <div className="resultStatus">
        <small aria-live="polite">
          {results.length
            ? results.length + (results.length === 1 ? " project" : " projects")
            : "No projects match " +
              (term ? "“" + term + "”" : "") +
              (filter !== "All" ? " in " + filter : "") +
              "."}
        </small>
        {active && (
          <button
            className="reset"
            onClick={() => {
              search("");
              select("All");
              document.getElementById("search")?.focus();
            }}
          >
            Clear search and filters
          </button>
        )}
      </div>
      <div className="archiveGrid">
        {[...results]
          .sort((a, b) => a.title.localeCompare(b.title, "en"))
          .map((x, i) => (
            <ProjectPanel p={x} shape={shapes[i]} key={x.slug} />
          ))}
      </div>
    </div>
  );
}
