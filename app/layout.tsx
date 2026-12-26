import "@fontsource/jersey-10/latin-400.css";
import "@fontsource-variable/geist/index.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "./globals.css";
import "./projects.css";
import DemoHost from "./demos/window";
import { projects } from "../content/data";
import Header from "./header";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="license" href="/credits.txt" />
      </head>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Header>
          <main id="main">{children}</main>
        </Header>
        <DemoHost
          projects={projects.flatMap((p) => {
            const id = p.sandbox ?? p.showcase?.interaction;
            return id ? [{ id, title: p.title, scene: p.scene }] : [];
          })}
        />
      </body>
    </html>
  );
}
export const metadata = {
  metadataBase: new URL("https://sidak.dev"),
  title: {
    default: "Sidak Singh · Full-Stack Software Engineer",
    template: "%s · Sidak Singh",
  },
  description:
    "University of Toronto Computer Science student building web applications, evaluating AI systems and teaching robotics in the Greater Toronto Area.",
  openGraph: {
    images: [
      {
        url: "/art/share.png",
        alt: "Cyberpunk Street by Luis Zuno (CC BY 3.0)",
      },
    ],
  },
};
