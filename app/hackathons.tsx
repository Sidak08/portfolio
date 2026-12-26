import { HackathonList } from "./controls";
import Image from "next/image";
import {
  Trophy,
  Mic,
  Ticket,
  ExternalLink,
  Play,
  GitBranch,
} from "lucide-react";
import { hackathons } from "../content/hackathons";
import styles from "./hackathons.module.css";

const badges = { Won: Trophy, Hosted: Mic, Attended: Ticket };

const orderedEvents = Object.keys(badges).flatMap((status) =>
  hackathons.filter((event) => event.status === status),
);

export default function Hackathons() {
  return (
    <section
      id="hackathons"
      className={`block ${styles.timeline}`}
      aria-labelledby="hackathons-title"
    >
      <div className={styles.heading}>
        <h2 id="hackathons-title">Hackathons</h2>
        <div className={styles.totals}>
          {Object.entries(badges).map(([label, Icon]) => (
            <span data-status={label} key={label}>
              <Icon size={18} aria-hidden />
              <b>{hackathons.filter((h) => h.status === label).length}</b>{" "}
              {label}
            </span>
          ))}
        </div>
      </div>
      <HackathonList>
        {orderedEvents.map((h) => {
          const Badge = badges[h.status];
          return (
            <li key={h.event} data-status={h.status}>
              <div className={styles.marker}>
                <Image
                  src={
                    typeof h.logo === "string" && !h.logo.startsWith("/")
                      ? "/hackathons/" + h.logo
                      : h.logo
                  }
                  className={
                    h.logo === "starter.webp"
                      ? styles.starterLogo
                      : typeof h.logo === "string"
                        ? undefined
                        : styles.roundLogo
                  }
                  width={80}
                  height={80}
                  alt=""
                />
              </div>
              <div>
                <div className={styles.meta}>
                  <span>
                    <Badge size="1em" aria-hidden />
                    {h.status}
                  </span>
                </div>
                <h3>{h.event}</h3>
              </div>
              <div className={styles.story}>
                <h4>
                  <h.icon size={22} aria-hidden />
                  {h.project}
                </h4>
                <p>{h.description}</p>
                {h.highlights && (
                  <div className={styles.stats}>
                    {h.highlights.map((stat) => (
                      <strong key={stat}>{stat}</strong>
                    ))}
                  </div>
                )}
                <div className={styles.links}>
                  {h.repo && (
                    <a href={"https://github.com/" + h.repo}>
                      <GitBranch aria-hidden />
                      GitHub
                    </a>
                  )}
                  {h.demo && (
                    <a href={h.demo}>
                      <Play aria-hidden />
                      Video demo
                    </a>
                  )}
                  {h.site && (
                    <a href={h.site}>
                      <ExternalLink aria-hidden />
                      {h.status === "Hosted" ? "Event site" : "Live site"}
                    </a>
                  )}
                  {h.extra && (
                    <a href={h.extra.href}>
                      <ExternalLink aria-hidden />
                      {h.extra.label}
                    </a>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </HackathonList>
    </section>
  );
}
