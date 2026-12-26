import Image from "next/image";
import EmailResume from "./email-resume";
import { Stack } from "./technology";
import { Panel } from "./panels";
import { FileText, ArrowUp, ArrowUpRight } from "lucide-react";
import SkillsCarousel from "./skills-carousel";
import {
  jobs,
  skills,
  education,
  achievements,
  email,
  resume,
  github,
  linkedin,
} from "../content/profile";
import Hackathons from "./hackathons";
import { projects } from "../content/data";
import { Archive, Clipboard, ExperienceSection } from "./controls";
export function Study() {
  return (
    <>
      {education.map(([name, degree, place, date, note]) => (
        <article key={name}>
          <small>
            {date} · {place}
          </small>
          <h3>{name}</h3>
          <p>{degree}</p>
          {note && <p>{note}</p>}
        </article>
      ))}
      <p>{achievements.join(" · ")}</p>
    </>
  );
}
export function Work({ print = false }: { print?: boolean }) {
  const Row = print ? "article" : Panel;
  return jobs.map((j) => (
    <Row key={j.company} className="row">
      {!print && <i data-midpoint aria-hidden />}
      <small>
        <span>{j.period}</span>
        <br />
        <span>{j.location}</span>
      </small>
      <div>
        <h3>
          {!print && <Image src={j.logo} alt="" width={48} height={48} />}
          {j.company}
        </h3>
        <strong>{j.role}</strong>
        <p>{j.description}</p>
        {print ? (
          <small>{j.tools}</small>
        ) : (
          <Stack items={j.tools.split(" · ")} />
        )}
      </div>
    </Row>
  ));
}
export function Skills() {
  return Object.entries(skills).map(([group, items]) => (
    <p key={group}>
      <strong>{group}</strong> · {items.join(", ")}
    </p>
  ));
}
export function Gallery() {
  return (
    <section className="block" id="projects">
      <h2>
        {projects.some((p) => p.featured) ? "Featured projects" : "Projects"}
      </h2>
      <Archive items={projects} />
    </section>
  );
}
export default function Sections() {
  return (
    <>
      <section id="about" className="block">
        <h2>About me</h2>
        <div className="columns">
          <div>
            <p className="mobileBio" hidden>
              I’m Sidak, a Computer Science student at the University of
              Toronto. I build web apps, test AI coding agents and teach
              robotics.
            </p>
            <p>
              I’m Sidak, a Computer Science student at the University of
              Toronto. I started teaching myself to program in Grade 10. Since
              then, I’ve built software for real customers, published a React
              Native package and taught students how to debug robots.
            </p>
            <p>
              I’m curious about where coding agents fail and how better tools
              can help. I also enjoy badminton, exploring early-stage startups
              and mentoring new programmers at events like{" "}
              <a href="/projects/scrapyard">Scrapyard Brampton ↗</a>.
            </p>
          </div>
          <div>
            <h3 className="mobileHeading" hidden>
              Education
            </h3>
            <Study />
          </div>
        </div>
        <SkillsCarousel />
      </section>
      <ExperienceSection>
        <h2>Experience</h2>
        <Work />
      </ExperienceSection>
      <Gallery />
      <Hackathons />
      <ResumeSection />
      <section id="contact" className="block">
        <h2>Get in touch</h2>
        <p>
          Working on developer tools, AI or robotics? I’d love to hear from you.
        </p>
        <a href={"mailto:" + email}>{email}</a>
        <Clipboard value={email} label="Copy email" />
        <div className="links">
          <a href={github}>
            GitHub <ArrowUpRight size={16} aria-hidden />
          </a>
          <a href={linkedin}>
            LinkedIn <ArrowUpRight size={16} aria-hidden />
          </a>
          <a href={resume}>
            Résumé <ArrowUpRight size={16} aria-hidden />
          </a>
          <a href="#home">
            Back to top <ArrowUp size={16} aria-hidden />
          </a>
        </div>
      </section>
    </>
  );
}

function ResumeSection() {
  const preview = resume.replace(/\.pdf$/i, "");
  return (
    <section className="block" id="resume">
      <div className="resumeIntro">
        <h2>Résumé</h2>
        <div className="resumeLinks">
          <a className="openResume" href={resume}>
            <FileText aria-hidden />
            Open PDF <ArrowUpRight aria-hidden />
          </a>
          <a href="/resume">Text version</a>
          <EmailResume email={email} resume={resume} />
        </div>
      </div>
      <div className="document">
        <a className="paper" href={resume}>
          <img
            src={preview + ".png"}
            srcSet={`${preview}.png 1224w, ${preview}-large.png 1960w`}
            sizes="auto, (max-width: 1199px) min(93vw, 980px), min(66vw, 980px)"
            alt="Open Sidak Singh’s résumé as a PDF"
            loading="lazy"
            width="1224"
            height="1584"
          />
        </a>
      </div>
    </section>
  );
}
