import {
  Bot,
  Sheet,
  Hand,
  Package,
  Cpu,
  Users,
  CodeXml,
  Settings2,
  Braces,
  CircuitBoard,
  ClipboardCheck,
  Infinity as Loop,
  Network,
  ScanEye,
  ScanText,
  Webhook,
  Workflow,
  type LucideIcon,
} from "lucide-react";
const icons: Record<string, string | LucideIcon> = {
  MCP: "mcp",
  "Google Sheets": Sheet,
  MediaPipe: Hand,
  npm: Package,
  Hardware: Cpu,
  "Event planning": ClipboardCheck,
  Sponsorships: Hand,
  Mentorship: Users,
  Programming: CodeXml,
  "Embedded systems": Cpu,
  "Agent harnesses": Workflow,
  Robotics: Bot,
  "Control systems": Settings2,
  Java: "java",
  JavaScript: "javascript",
  TypeScript: "typescript",
  Python: "python",
  Rust: "rust",
  HTML5: "html5",
  CSS3: "css3",
  React: "react",
  "Next.js": "nextjs",
  "React Native": "react",
  "Tailwind CSS": "tailwindcss",
  Expo: "expo",
  "Node.js": "nodejs",
  "Express.js": "express",
  "REST APIs": Braces,
  Stripe: "stripe",
  Webhooks: Webhook,
  PyTorch: "pytorch",
  TensorFlow: "tensorflow",
  CUDA: "nvidia",
  EMNIST: ScanText,
  "neural networks": Network,
  "computer vision": ScanEye,
  "model evaluation": ClipboardCheck,
  "coding agents": Bot,
  "agent harnesses": Workflow,
  "Model Context Protocol (MCP)": "mcp",
  MongoDB: "mongodb",
  MySQL: "mysql",
  Git: "git",
  GitHub: "github",
  "GitHub Actions": "githubactions",
  Docker: "docker",
  Kubernetes: "kubernetes",
  AWS: "amazonwebservices",
  Vercel: "vercel",
  "CI/CD": Loop,
  Playwright: "playwright",
  "automated testing": CircuitBoard,
  Codex: "openai",
  "Claude Code": "claude",
};

export function TechIcon({ name, size = 18 }: { name: string; size?: number }) {
  const Icon = Object.hasOwn(icons, name) ? icons[name] : CodeXml;
  return typeof Icon === "string" ? (
    <img
      width={size}
      height={size}
      src={"/skills/" + Icon + ".svg"}
      loading="lazy"
      alt=""
      draggable={false}
    />
  ) : (
    <Icon aria-hidden size={size} strokeWidth={1.65} />
  );
}
export function Stack({ items }: { items: string[] }) {
  return (
    <ul className="stack" aria-label="Technologies">
      {items.map((t) => (
        <li key={t}>
          <TechIcon name={t} />
          {t}
        </li>
      ))}
    </ul>
  );
}
