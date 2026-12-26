"use client";
import { Menu } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { github, linkedin, resume, email } from "../content/profile";
const sections = [
  "Home",
  "About",
  "Experience",
  "Projects",
  "Hackathons",
  "Résumé",
  "Contact",
];
const url = (s: string) => "/#" + s.toLowerCase().replaceAll("é", "e");
export default function Header({ children }: { children: React.ReactNode }) {
  const [mobile, open] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, type] = useState(""),
    [notice, notify] = useState("");
  function toggle() {
    localStorage.motion = paused ? "on" : "off";
    pause(!paused);
  }
  function show() {
    type("");
    open(false);
    dialog.current?.showModal();
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (document.querySelector(".demoWindow[open],.projectBrowser:modal"))
        return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (dialog.current?.open) dialog.current.close();
        else show();
      }
      if (e.key === "Escape" && document.querySelector("nav.show")) {
        open(false);
        menuButton.current?.focus();
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  useEffect(() => {
    if (notice) {
      const id = setTimeout(() => notify(""), 2400);
      return () => clearTimeout(id);
    }
  }, [notice]);
  useEffect(() => {
    if (mobile) document.querySelector<HTMLAnchorElement>("nav a")?.focus();
  }, [mobile]);
  const commands: [string, () => void][] = [
    ...sections.map((s): [string, () => void] => [
      "Go to " + s,
      () => location.assign(url(s)),
    ]),
    [
      "Search projects",
      () => {
        const input = document.getElementById("search");
        if (input) {
          input.focus();
          input.scrollIntoView({ block: "center" });
        } else location.assign("/projects#search");
      },
    ],
    ["Technical skills & tools", () => location.assign("/#skills")],
    ["GitHub", () => location.assign(github)],
    ["LinkedIn", () => location.assign(linkedin)],
    ["View résumé", () => location.assign(resume)],
    [
      "Copy email",
      async () => {
        try {
          await navigator.clipboard.writeText(email);
          notify("Email copied");
        } catch {
          notify(email);
        }
      },
    ],
    ["Toggle animations", toggle],
    ["Artwork and asset credits", () => location.assign("/credits.txt")],
  ];
  const results = commands.filter(([s]) =>
    s.toLowerCase().includes(query.toLowerCase()),
  );
  const [active, set] = useState("Home"),
    [paused, pause] = useState(false);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    function syncPreference() {
      pause(
        localStorage.motion ? localStorage.motion === "off" : motion.matches,
      );
    }
    syncPreference();
    motion.addEventListener("change", syncPreference);
    function scroll() {
      set(
        document.getElementById("contact") &&
          scrollY + innerHeight >= document.documentElement.scrollHeight - 2
          ? "Contact"
          : sections
              .filter(
                (s) =>
                  (document
                    .getElementById(url(s).slice(2))
                    ?.getBoundingClientRect().top ?? Infinity) <
                  innerHeight * 0.55,
              )
              .pop() ||
              (location.pathname.startsWith("/projects") ? "Projects" : ""),
      );
    }
    scroll();
    window.addEventListener("scroll", scroll);
    return () => {
      motion.removeEventListener("change", syncPreference);
      window.removeEventListener("scroll", scroll);
    };
  }, []);
  useEffect(() => {
    document.body.classList.toggle("paused", paused);
  }, [paused]);
  return (
    <>
      <header
        onBlur={(e) => {
          if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
            open(false);
        }}
      >
        <a onClick={() => open(false)} className="logo" href="/#home">
          <b>&gt;_</b> sidak.dev
        </a>
        <nav className={mobile ? "show" : ""}>
          {sections.map((s) => (
            <a
              key={s}
              aria-current={active === s ? "location" : undefined}
              href={url(s)}
              onClick={() => open(false)}
            >
              {s}
            </a>
          ))}
          <button
            className="mobile"
            onClick={() => {
              menuButton.current?.focus();
              show();
            }}
          >
            Commands
          </button>
        </nav>
        <button
          className="mobile"
          ref={menuButton}
          aria-expanded={mobile}
          aria-label="Menu"
          onClick={() => open(!mobile)}
        >
          <Menu />
        </button>
        <dialog
          ref={dialog}
          aria-label="Commands"
          onClick={(e) => {
            if (e.target === dialog.current) dialog.current.close();
          }}
          onKeyDown={(e) => {
            const els = Array.from(
              e.currentTarget.querySelectorAll<HTMLElement>("input,button"),
            );
            const i = els.indexOf(document.activeElement as HTMLElement);
            if (["ArrowUp", "ArrowDown"].includes(e.key)) {
              e.preventDefault();
              els[
                (i + (e.key === "ArrowDown" ? 1 : -1) + els.length) % els.length
              ].focus();
            }
            if (i === 0 && e.key === "Enter") els[1]?.click();
          }}
        >
          <input
            autoFocus
            aria-label="Find command"
            placeholder="Find a command…"
            value={query}
            onChange={(e) => type(e.target.value)}
          />
          {results.map(([s, run]) => (
            <button
              key={s}
              onClick={() => {
                dialog.current?.close();
                run();
              }}
            >
              {s}
            </button>
          ))}
          <button onClick={() => dialog.current?.close()}>Close · Esc</button>
        </dialog>
        {notice && <output>{notice}</output>}
      </header>
      {children}
    </>
  );
}
