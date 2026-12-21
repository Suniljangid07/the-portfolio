import { useRef, useState, type CSSProperties } from "react";
import {
  FiArrowUpRight,
  FiChevronRight,
  FiMousePointer,
  FiX,
} from "react-icons/fi";
import { SiRedux, SiOpenai, SiClaude, SiJsonwebtokens } from "react-icons/si";
import type { IconType } from "react-icons";
import { skillCategories, projects, experiences } from "@/lib/data";
import { categoryIconMap, skillIconMap } from "@/lib/iconography";
import "./quick-skills.css";

const icons: Record<string, IconType> = {
  Redux: SiRedux,
  "OpenAI APIs (ChatGPT)": SiOpenai,
  Claude: SiClaude,
  "Claude Code": SiClaude,
  Cursor: FiMousePointer,
  JWT: SiJsonwebtokens,
};
const brand: Record<string, string> = {
  "Next.js": "171921",
  React: "61dafb",
  TypeScript: "3178c6",
  Redux: "764abc",
  "Tailwind CSS": "06b6d4",
  "Framer Motion": "ef13ac",
  JavaScript: "f7df1e",
  "Context API": "23bcd6",
  Bootstrap: "7952b3",
  "Fluent UI": "0078d4",
  "Node.js": "57a845",
  "Express.js": "353841",
  "C#": "9326bb",
  ".NET": "512bd4",
  Postgres: "336791",
  MongoDB: "47a248",
  Supabase: "3ecf8e",
  Python: "3776ab",
  "SQL Server": "cc2927",
  ".NET Core": "68217a",
  Azure: "0089d6",
  AWS: "ff9900",
  Docker: "2496ed",
  Git: "f05032",
  "Google APIs": "4285f4",
  "Microsoft APIs": "00a4ef",
  "OpenAI APIs (ChatGPT)": "10a37f",
  "Meta APIs": "0866ff",
  "Open Dental": "298bc2",
  NexHealth: "15937b",
  "NetSuite APIs": "245e82",
  RabbitMQ: "ff6600",
  SignalR: "512bd4",
  "Okta SSO": "007dc1",
  JWT: "cf2186",
  "Claude Code": "d97757",
  Cursor: "21232a",
  Codex: "1582da",
  JIRA: "0052cc",
  Postman: "ff6c37",
  "Power Platform": "742774",
  GitHub: "24292f",
  GitLab: "fc6d26",
  Figma: "a259ff",
};
const uses = [
  [
    "Server-rendered product pages and application routing",
    "Reusable, stateful interfaces",
    "Typed data contracts between UI and services",
    "Predictable shared application state",
    "Responsive layouts built from utility classes",
    "Transitions and interaction feedback",
    "Layouts that adapt to screen size",
    "Reusable components with clear responsibilities",
    "Consistent interactions across product workflows",
    "Faster page loads and smoother rendering",
    "Browser events and asynchronous application logic",
    "Sharing state across a React component tree",
    "Responsive grids and form controls",
    "Accessible controls for enterprise interfaces",
  ],
  [
    "Asynchronous APIs and integration services",
    "HTTP routing and middleware",
    "Strongly typed business logic",
    "Backend services and application APIs",
    "Modeling behavior with classes and interfaces",
    "Resource endpoints and HTTP contracts",
    "Relational data, policies and database functions",
    "Queries, joins and reporting",
    "Document storage for flexible data models",
    "Managed Postgres, authentication and realtime updates",
    "Receiving external events as they happen",
    "Verifying user identity",
    "Controlling access to actions and data",
    "Processing work outside the request cycle",
    "Decoupling producers and workers with queues",
    "Scripting and data processing",
    "Indexing and query optimization",
    "Connecting language models to product workflows",
    "Cross-platform APIs and backend services",
  ],
  [
    "Enforcing tenant boundaries on database rows",
    "Running functions on demand",
    "Tracing failures across services",
    "Reducing repeated database reads",
    "Moving request processing closer to users",
    "Isolating data for organizations sharing a platform",
    "Scaling services as workloads grow",
    "Tracking application health and failures",
    "Automating releases across environments",
    "Cloud storage and document processing",
    "Cloud infrastructure and managed services",
    "Reproducible container environments",
    "Automated build, test and deployment checks",
    "Version history and collaborative development",
  ],
  [
    "Workspace calendar and communication sync",
    "Microsoft 365 scheduling and messaging",
    "Language model calls in automation workflows",
    "WhatsApp and Facebook messaging",
    "Dental practice data synchronization",
    "Patient scheduling and engagement",
    "ERP data exchange",
    "Delegated access and token renewal",
    "Coordinating updates from multiple providers",
    "Mapping vendor payloads into common formats",
    "Recovering from temporary provider failures",
    "Responding to business events asynchronously",
    "Independent services connected through APIs",
    "Message routing and queued tasks",
    "Live updates from .NET services",
    "Persistent bidirectional client connections",
    "Centralized sign-in for enterprise applications",
    "Signed identity claims for API access",
  ],
  [
    "Keeping code modular and extensible",
    "Repeatable structures for common engineering problems",
    "Keeping business logic independent of infrastructure",
    "Matching permissions to responsibilities",
    "Representing business rules in code",
    "Planning for growth and failure recovery",
    "Keeping interface, business and storage logic separate",
    "Checking changes for correctness and maintainability",
    "Reproducing and isolating defects",
    "Simplifying code while preserving behavior",
    "Breaking product requirements into testable steps",
  ],
  [
    "AI-assisted code exploration and implementation",
    "Context-aware editing and navigation",
    "Delegating implementation and verification tasks",
    "Issue tracking and delivery planning",
    "Iterative delivery and feedback",
    "Inspecting requests and testing API responses",
    "Low-code workflows and business automation",
    "Pull requests and automated checks",
    "Repository management and delivery pipelines",
    "Design review and interface implementation",
  ],
];
const aliases: Record<string, string> = {
  React: "React.js",
  Postgres: "PostgreSQL",
  RLS: "RLS",
  "OpenAI APIs (ChatGPT)": "OpenAI",
  "Meta APIs": "Meta",
  "Microsoft APIs": "Microsoft 365",
  "Google APIs": "Google Workspace",
  "OAuth 2.0": "OAuth",
  "LLMs integration": "LLMs",
};
const palette = ["149997", "4270ce", "a84aa4", "dc6340", "6067bc", "15824d"];
export function QuickSkills() {
  const [category, choose] = useState(0),
    [index, pick] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const group = skillCategories[category],
    name = group.skills[index],
    term = aliases[name] || name;
  const work = projects.filter((p) => p.stack.includes(term));
  const roles = experiences.filter((e) =>
    e.achievements.some((a) => a.includes(term)),
  );
  const Category = categoryIconMap[group.name].icon;
  return (
    <div className="quickSkills">
      <aside aria-label="Skill categories">
        {skillCategories.map((g, i) => {
          const Icon = categoryIconMap[g.name].icon;
          return (
            <button
              key={g.name}
              aria-pressed={i === category}
              onClick={() => {
                pick(0);
                choose(i);
              }}
            >
              <Icon />
              {g.name}
              <FiChevronRight />
            </button>
          );
        })}
      </aside>
      <section>
        <div className="kitHeading">
          <Category />
          <h3>{group.name}</h3>
          <small>{group.skills.length} skills</small>
        </div>
        <div className="kitGrid">
          {group.skills.map((skill, i) => {
            const Icon = icons[skill] || skillIconMap[skill]?.icon || Category;
            const color =
              brand[skill] || palette[(i + category) % palette.length];
            return (
              <button
                key={skill}
                style={{ "--brand": "#" + color } as CSSProperties}
                aria-haspopup="dialog"
                onClick={() => {
                  pick(i);
                  dialog.current?.showModal();
                }}
              >
                <Icon />
                {skill}
              </button>
            );
          })}
        </div>
      </section>
      <dialog
        ref={dialog}
        aria-labelledby="skillTitle"
        onKeyDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div>
          <button
            aria-label="Close skill"
            onClick={() => dialog.current?.close()}
          >
            <FiX />
          </button>
          <small>{group.name}</small>
          <h3 id="skillTitle">{name}</h3>
          <p>{uses[category][index]}.</p>
          {work.length > 0 && (
            <>
              <small>Project loadout</small>
              {work.map((p) => (
                <a href={p.url} key={p.title} target="_blank" rel="noreferrer">
                  {p.title} <FiArrowUpRight />
                </a>
              ))}
            </>
          )}
          {roles.length > 0 && (
            <>
              <small>Experience</small>
              {roles.map((r) => (
                <p key={r.company}>
                  {r.company} · {r.role}
                </p>
              ))}
            </>
          )}
        </div>
      </dialog>
    </div>
  );
}
