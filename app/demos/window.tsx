"use client";
import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { Maximize, Minimize, RotateCcw, X } from "lucide-react";
import type { Project } from "../../content/data";
import { PreviewFrame } from "./browser";
import { LoadBoundary } from "./load-boundary";
import "./window.css";

const apps = {
  "status-bar": lazy(() =>
    import("../showcase-demos").then((m) => ({ default: m.StatusBarDemo })),
  ),
  reservations: lazy(() => import("./reservation")),
  emnist: lazy(() => import("./classifier")),
  "heart-of-india": lazy(() => import("./restaurant")),
};
type Entry = { id: keyof typeof apps; title: string; scene: Project["scene"] };
export default function DemoHost({ projects }: { projects: Entry[] }) {
  const [current, set] = useState<Entry>();
  useEffect(() => {
    let origin: { button: HTMLElement; top: number } | undefined;
    let frame = 0;
    function sync() {
      const project = projects.find((p) => location.hash === "#demo/" + p.id);
      if (project) {
        cancelAnimationFrame(frame);
        if (
          document.activeElement instanceof HTMLElement &&
          document.activeElement.matches(".launchDemo")
        ) {
          origin = { button: document.activeElement, top: window.scrollY };
        }
      } else if (origin) {
        // Browsers can reapply the old fragment after popstate, stealing focus
        // and jumping to the top of Projects instead of the selected tile.
        const { button, top } = origin;
        origin = undefined;
        frame = requestAnimationFrame(() => {
          if (!button.isConnected) return;
          window.scrollTo({ top, behavior: "instant" });
          button.focus({ preventScroll: true });
        });
      }
      set(project);
    }
    sync();
    window.addEventListener("open-demo", sync);
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("open-demo", sync);
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, [projects]);
  function dismiss() {
    if (history.state?.sandbox) history.back();
    else {
      // Only the fragment belongs to the preview. Preserve the route state
      // so an immediate second deep link is not overwritten by a route change.
      history.replaceState(
        history.state,
        "",
        location.pathname + location.search,
      );
      set(undefined);
      if (location.pathname === "/")
        document
          .getElementById("projects")
          ?.scrollIntoView({ behavior: "instant" });
    }
  }
  return current ? (
    <DemoWindow key={current.id} project={current} close={dismiss} />
  ) : null;
}
function DemoWindow({ project, close }: { project: Entry; close: () => void }) {
  const site =
    project.id === "reservations" || project.id === "heart-of-india"
      ? project.id
      : null;
  const [original, showOriginal] = useState(!!site);
  const [run, reset] = useState(0),
    [big, expand] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null),
    body = useRef<HTMLDivElement>(null);
  const App = apps[project.id];
  useEffect(() => {
    const node = dialog.current!,
      opener = document.activeElement as HTMLElement | null;
    node.showModal();
    node.querySelector<HTMLButtonElement>('[aria-label="Close demo"]')?.focus();
    return () => {
      node.close();
      opener?.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      className={"demoWindow demoSurface" + (big ? " expanded" : "")}
      ref={dialog}
      aria-labelledby="demoTitle"
      data-demo={project.id}
      style={{ "--accent": project.scene?.accent } as CSSProperties}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
      onKeyDown={(e) => {
        if (e.key !== "Tab") return;
        const els = Array.from(
          e.currentTarget.querySelectorAll<HTMLElement>(
            'button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),iframe,summary,[tabindex="0"]',
          ),
        ).filter((el) => el.getClientRects().length);
        const first = els[0],
          last = els.at(-1);
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }}
    >
      <div className="demoBar">
        <i
          aria-hidden
          style={{
            maskImage:
              "url(/art/projects/" + project.scene?.folder + "/sign.svg)",
          }}
        />
        <h2 id="demoTitle">{project.title}</h2>
        <button
          aria-label="Reset demo"
          title="Reset demo"
          onClick={() => {
            reset((n) => n + 1);
            body.current?.scrollTo(0, 0);
          }}
        >
          <RotateCcw />
        </button>
        <button
          className="expand"
          aria-label={big ? "Restore window" : "Expand demo"}
          title={big ? "Restore window" : "Expand demo"}
          onClick={() => expand(!big)}
        >
          {big ? <Minimize /> : <Maximize />}
        </button>
        <button aria-label="Close demo" title="Close (Esc)" onClick={close}>
          <X />
        </button>
      </div>
      {site && (
        <div className="previewModes">
          <button aria-pressed={original} onClick={() => showOriginal(true)}>
            {project.id === "heart-of-india" ? "Full website" : "Original app"}
          </button>
          <button aria-pressed={!original} onClick={() => showOriginal(false)}>
            {project.id === "reservations"
              ? "Booking simulator"
              : "Order simulator"}
          </button>
          <small>
            {project.id === "heart-of-india"
              ? "Test orders only"
              : "Local demo"}
          </small>
        </div>
      )}
      <div className={"demoBody" + (original ? " previewMode" : "")} ref={body}>
        <LoadBoundary key={run}>
          <Suspense
            fallback={
              <p className="demoLoading" role="status">
                Opening {project.title}…
              </p>
            }
          >
            {original && site ? (
              <PreviewFrame site={site} escape={close} />
            ) : (
              <App />
            )}
          </Suspense>
        </LoadBoundary>
      </div>
    </dialog>
  );
}
