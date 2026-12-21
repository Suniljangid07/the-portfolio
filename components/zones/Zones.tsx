import { useState, useEffect } from "react";
import Image from "next/image";
import { FiArrowUpRight, FiMail, FiArrowRight } from "react-icons/fi";
import "./nexus.css";
import { Origin } from "./Origin";
import { QuickSkills } from "./QuickSkills";
import { Garden } from "./Garden";
import {
  projects,
  skillCategories,
  footerLinks,
  heroHighlights,
} from "@/lib/data";
import { Game, screens, zones, trophies } from "@/lib/useGameStore";
type Props = { g: Game; go: (i: number) => void; zone: number };
const email = "jangidsunil248@gmail.com";
function Armory({ g, express }: { g: Game; express: boolean }) {
  const [role, equip] = useState(0);
  if (express) return <QuickSkills />;
  const weights = [
    [5, 5, 3, 2, 3],
    [2, 4, 5, 3, 4],
    [3, 4, 4, 5, 3],
    [3, 5, 4, 3, 5],
    [4, 4, 5, 4, 5],
  ][role];
  const focus = [
    [0, 1, 4],
    [1, 3, 5],
    [1, 3],
    [1, 2, 4],
    [2, 3, 4],
  ][role];
  return (
    <Garden
      role={role}
      weights={weights}
      focus={focus}
      equip={(i) => {
        if (i !== role) g.award("class");
        equip(i);
      }}
    />
  );
}
import { FaLinkedin, FaGithub, FaXTwitter, FaInstagram } from "react-icons/fa6";
import { FiCopy, FiRadio, FiSend } from "react-icons/fi";
import "./relay.css";

const channels = {
  LinkedIn: FaLinkedin,
  GitHub: FaGithub,
  X: FaXTwitter,
  Instagram: FaInstagram,
};

function SocialLinks() {
  return (
    <div className="relayLinks">
      {footerLinks.map(({ label, href }) => {
        const Icon = channels[label as keyof typeof channels];
        if (!Icon) return null;
        return (
          <a key={label} href={href} target="_blank" rel="noreferrer">
            <Icon aria-hidden />
            {label}
            <FiArrowUpRight aria-hidden />
          </a>
        );
      })}
    </div>
  );
}

type PublicRepo = {
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  owner: { login: string };
  fork: boolean;
};

const githubUser = "Suniljangid07";

function Comms({ g }: { g: Game }) {
  const [repos, setRepos] = useState<PublicRepo[] | "error" | null>(null);
  useEffect(() => {
    const a = new AbortController();
    async function loadRepos() {
      const owned: PublicRepo[] = [];
      for (let page = 1; owned.length < 6; page++) {
        const response = await fetch(
          `https://api.github.com/users/${githubUser}/repos?sort=updated&direction=desc&per_page=100&page=${page}`,
          { signal: a.signal },
        );
        if (!response.ok) throw new Error("GitHub unavailable");
        const rows: PublicRepo[] = await response.json();

        owned.push(...rows);
        // owned.push(
        //   ...rows.filter(
        //     (repo) =>
        //       repo.fork === false &&
        //       repo.owner?.login?.toLowerCase() === githubUser.toLowerCase(),
        //   ),
        // );
        if (rows.length < 100) break;
      }
      if (!a.signal.aborted) setRepos(owned.slice(0, 6));
    }
    loadRepos().catch(() => {
      if (!a.signal.aborted) setRepos("error");
    });
    return () => a.abort();
  }, []);
  return (
    <div className="relay">
      <div className="relayGrid">
        <div className="relayContact">
          <div className="relayLabel">
            <FiRadio /> DIRECT CHANNEL
          </div>
          <h3>
            Let’s build
            <br />
            something <span>together.</span>
          </h3>
          <p>
            Have a role in mind, a product to launch or an integration to
            untangle? Tell me what you’re working on.
          </p>
          <div className="relayEmail">
            <a href={"mailto:" + email}>
              <FiMail />
              {email}
            </a>
            <button
              aria-label="Copy email address"
              title="Copy email address"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(email);
                  g.notify("Email copied");
                } catch {
                  g.notify(email);
                }
              }}
            >
              <FiCopy />
            </button>
          </div>
          <SocialLinks />
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const d = new FormData(e.currentTarget);
            const body =
              d.get("brief") + "\n\n" + d.get("name") + "\n" + d.get("email");
            location.href =
              "mailto:" +
              email +
              "?subject=Portfolio%20inquiry&body=" +
              encodeURIComponent(body);
          }}
        >
          <h3>
            <FiSend /> Write a message
          </h3>
          <label>
            Your name
            <input
              required
              name="name"
              autoComplete="name"
              placeholder="Full name"
            />
          </label>
          <label>
            Your email
            <input
              required
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
            />
          </label>
          <label>
            Message
            <textarea
              required
              name="brief"
              rows={4}
              placeholder="What do you want to build, and where could I help?"
            />
          </label>
          <button>
            Open email draft <FiArrowUpRight />
          </button>
          <small>Review and send the draft in your email app.</small>
        </form>
      </div>
      <details className="relayRepos" open>
        <summary>
          <FaGithub /> Recently updated repositories
        </summary>
        <div>
          {repos === null ? (
            <p role="status">Loading repositories…</p>
          ) : repos === "error" ? (
            <p role="status">Couldn’t load repositories from GitHub.</p>
          ) : !repos.length ? (
            <p>No original public repositories found.</p>
          ) : (
            repos.map((r) => (
              <a
                key={r.name}
                href={r.html_url}
                target="_blank"
                rel="noreferrer"
              >
                <strong>{r.name} ↗</strong>
                <small>{r.language}</small>
                {r.description}
              </a>
            ))
          )}
        </div>
      </details>
    </div>
  );
}
function Terminal({ g, go }: Pick<Props, "g" | "go">) {
  const [history, set] = useState(["Type help to list commands."]);
  const commands: Record<string, string> = {
    help: "whoami / stats / quests / projects / stack / unlock-all / clear / hire sunil",
    whoami: "Sunil Jangid · Founding Software Engineer",
    stats: "Level " + g.level + " / " + g.xp + " XP",
    quests: g.quest,
    projects: projects.map((p) => p.title).join(", "),
    stack: skillCategories.flatMap((s) => s.skills).join(", "),
  };
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const input = e.currentTarget.querySelector("input")!,
          cmd = input.value.trim().toLowerCase();
        input.value = "";
        if (cmd === "hire sunil") return go(4);
        if (cmd === "unlock-all") {
          g.unlock();
          return go(screens.map);
        }
        set(
          cmd === "clear"
            ? []
            : [
                ...history,
                "> " + cmd,
                Object.hasOwn(commands, cmd)
                  ? commands[cmd]
                  : "Unknown command",
              ],
        );
      }}
    >
      <pre>{history.join("\n")}</pre>
      <input autoFocus aria-label="Command" placeholder=">_" />
    </form>
  );
}
import { BossRaids } from "./BossRaids";
import { StarMap } from "./StarMap";
export function Zones({ g, go, zone, express }: Props & { express: boolean }) {
  if (zone === screens.map) return <StarMap g={g} go={go} express={express} />;
  if (zone === 1) return <Origin g={g} express={express} />;
  if (zone === 2) return <Armory g={g} express={express} />;
  if (zone === 4) return <Comms g={g} />;
  if (zone === screens.terminal) return <Terminal g={g} go={go} />;
  if (zone === screens.trophies)
    return (
      <div className="cards">
        {trophies.map((x) => (
          <article key={x}>
            {g.flags.includes(x) ? "🏆" : "◇"} {x}
          </article>
        ))}
      </div>
    );
  if (express && zone === screens.dossier)
    return (
      <div className="quickNexus">
        <div className="nexusHero">
          <div>
            <small>01 &nbsp; / &nbsp; PLAYER PROFILE</small>
            <h3>
              Sunil <span>Jangid</span>
            </h3>
            <strong>Founding Software Engineer</strong>
          </div>
          <div className="nexusPortrait">
            <div>
              <Image
                src="/sunil.jpg"
                alt="Sunil Jangid"
                fill
                sizes="(max-width: 700px) 220px, 600px"
                priority
              />
            </div>
          </div>
          <div className="nexusBio">
            <p>
              I build full-stack products for healthcare and business teams. I
              connect APIs, automate workflows and design real-time systems that
              keep each customer’s data separate.
            </p>
            <dl>
              <div>
                <dt>Experience</dt>
                <dd>4+ years</dd>
              </div>
              <div>
                <dt>Case studies</dt>
                <dd>11</dd>
              </div>
              <div>
                <dt>API integrations</dt>
                <dd>8+</dd>
              </div>
            </dl>
            <div className="nexusActions">
              <button onClick={() => go(1)}>
                View experience <FiArrowRight />
              </button>
              <a href={"mailto:" + email}>
                <FiMail />
                {email}
              </a>
            </div>
            <SocialLinks />
          </div>
        </div>
        <div className="nexusWork">
          <small>SELECTED PROJECTS</small>
          <button onClick={() => go(3)}>
            Case studies <FiArrowRight />
          </button>
        </div>
        <div className="nexusLinks">
          {projects.map((p) => (
            <a key={p.title} href={p.url} target="_blank" rel="noreferrer">
              {p.title}
              <FiArrowUpRight />
            </a>
          ))}
        </div>
      </div>
    );
  if (zone >= screens.map)
    return (
      <>
        {zone === screens.dossier && (
          <>
            <h2>Sunil Jangid · Founding Software Engineer</h2>
            <p>
              4+ years building · 11 case studies shipped · 8+ integration APIs
            </p>
            {heroHighlights.slice(0, 3).map((x) => (
              <p key={x.label}>
                <b>{x.label}</b> {x.value}
              </p>
            ))}
            <a href={"mailto:" + email}>{email}</a>
            <SocialLinks />
            <p>
              {projects.map((p) => (
                <a key={p.title} href={p.url} target="_blank" rel="noreferrer">
                  {p.title} ↗{" "}
                </a>
              ))}
            </p>
          </>
        )}
        <div className="cards">
          {zones.map((x, i) => (
            <button key={x} onClick={() => go(i)}>
              0{i + 1} / {x} {g.flags.includes("z" + i) ? "✓" : "→"}
            </button>
          ))}
        </div>
      </>
    );
  return <BossRaids g={g} express={express} />;
}
