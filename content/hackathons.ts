import {
  Hammer,
  Gamepad2,
  Receipt,
  Radio,
  Orbit,
  CodeXml,
  Layers,
  ChartNoAxesCombined,
  Trophy,
  Hand,
  MapPin,
  type LucideIcon,
} from "lucide-react";
import type { StaticImageData } from "next/image";
import spaceApps from "../logo/new-SpaceApps_logo.webp";
import katyYouth from "../logo/katy_youth_hacks.jpg";

type EventEntry = {
  event: string;
  status: "Won" | "Hosted" | "Attended";
  logo: string | StaticImageData;
  project: string;
  icon: LucideIcon;
  description: string;
  repo?: string;
  site?: string;
  demo?: string;
  highlights?: string[];
  extra?: { label: string; href: string };
};

export const hackathons: EventEntry[] = [
  {
    event: "Scrapyard Brampton",
    status: "Hosted",
    logo: "/employers/scrapyard.png",
    icon: Hammer,
    project: "Founder & host",
    description:
      "I brought sponsors, mentors and high school students together for a weekend of building hardware and software. I led planning, fundraising and outreach.",
    highlights: [
      "70+ students",
      "$20K+ in sponsorships",
      "30K+ campaign views",
    ],
    repo: "hackclub/scrapyard/blob/main/pages/brampton.js",
    site: "https://scrapyard.hackclub.com/brampton",
    extra: { label: "Event story", href: "/projects/scrapyard" },
  },
  {
    event: "Counterspell Toronto",
    status: "Hosted",
    logo: "counter.webp",
    icon: Gamepad2,
    project: "Game jam host",
    description:
      "I hosted the Toronto game jam and worked on the event website. I built the sponsor page and made the layout work on smaller screens.",
    repo: "hackclub/counterspell",
    site: "https://counterspell.hackclub.com/toronto",
  },
  {
    event: "Hack the North",
    status: "Attended",
    logo: "north.webp",
    icon: Receipt,
    project: "CheckMate",
    description:
      "My team built a way for friends to split expenses. You create a group, add a bill and pick who shares the cost.",
    repo: "Dennisonung/CheckMate",
  },
  {
    event: "UofTHacks 11",
    status: "Attended",
    logo: "uoft.webp",
    icon: Radio,
    project: "Boom-Box.ai",
    description:
      "We turned facial expressions into a Spotify playlist. Our virtual boombox uses a webcam to estimate your mood and picks music to match.",
    repo: "Sidak08/boombox.ai",
    site: "https://boombox-ai.vercel.app/",
  },
  {
    event: "NASA Space Apps Mississauga",
    status: "Won",
    logo: spaceApps,
    icon: Orbit,
    project: "Space Exchange",
    description:
      "We built a search tool for open science. Researchers describe their interests in their own words, and our recommendation engine finds projects where they can contribute.",
    highlights: ["1st place", "Team of 4"],
    repo: "Sidak08/space-exchange",
  },
  {
    event: "STEAM Works",
    status: "Won",
    logo: "ching.png",
    icon: CodeXml,
    project: "Coding challenges",
    description:
      "I took first place in the coding challenges the same school year I started teaching myself to program.",
    highlights: ["1st place"],
  },
  {
    event: "GDSC Hacks",
    status: "Attended",
    logo: "gdsc.png",
    icon: Layers,
    project: "AI Que Cards",
    description:
      "We turned recorded lectures into flashcards. You can review the cards hands-free by moving your hand in front of the camera.",
    highlights: ["24 hours"],
    repo: "Sidak08/AIQueCards",
    site: "https://ai-que-cards.vercel.app/",
  },
  {
    event: "HawkHacks",
    status: "Attended",
    logo: "hawk.png",
    icon: ChartNoAxesCombined,
    project: "PredicTurf",
    description:
      "We built a prediction market on NEAR. Our model used past World Cup results to estimate a team’s chances, so fans could compare their picks with its forecast.",
    repo: "Sidak08/PredicTurf-hawkHacks2024",
  },
  {
    event: "StarterHacks",
    status: "Attended",
    logo: "starter.webp",
    icon: Trophy,
    project: "TeamUp",
    description:
      "We matched players by the sports they enjoy and mapped where friends were playing. I also worked on EcoVader, a Figma prototype for reporting invasive species in Ontario.",
    repo: "jasonli0616/starterhacks2024",
    site: "https://teamup2024starterhacks.vercel.app/",
    extra: {
      label: "EcoVader design",
      href: "https://github.com/Sidak08/starterhacks2024/blob/main/Ecovader.fig",
    },
  },
  {
    event: "KatyYouthHacks",
    status: "Attended",
    logo: katyYouth,
    icon: Hand,
    project: "UniSign",
    description:
      "We wanted people who use different languages to understand the same sign. Our prototype recognizes individual hand signs and translates the resulting text.",
    repo: "Sidak08/katyHacks",
    demo: "https://www.youtube.com/watch?v=hGQ9MMXsd_k",
    site: "https://katy-hacks.vercel.app/",
    extra: {
      label: "Devpost",
      href: "https://devpost.com/software/unisign-hizcsr",
    },
  },
  {
    event: "EurekaHACKS",
    status: "Attended",
    logo: "eureka.webp",
    icon: MapPin,
    project: "Location-based chess",
    description:
      "We moved the first part of a chess game outdoors. Players follow directions to collect virtual pieces, then join a live match on a shared board.",
    repo: "KCSquid/eureka2025",
  },
];
