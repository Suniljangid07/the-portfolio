import { useRef, useState, type CSSProperties } from "react";
import {
  FiActivity,
  FiUsers,
  FiLayers,
  FiFileText,
  FiBarChart2,
  FiClock,
  FiArrowRight,
  FiArrowLeft,
  FiArrowUpRight,
} from "react-icons/fi";
import { projects } from "@/lib/data";
import type { Game } from "@/lib/useGameStore";
import { Raid } from "./Raid";
import "./boss-raids.css";

const stories = {
  "Invira Health": {
    icon: FiActivity,
    color: "#4de9cb",
    domain: "Healthcare",
    result:
      "Automated reminders helped medical and dental practices reduce missed appointments.",
    challenge:
      "Staff had to coordinate bookings, consent forms and patient messages across separate tools.",
    work: [
      "I brought WhatsApp, SMS and email into one dashboard and linked reminders to the appointment schedule.",
      "I added digital intake and consent forms, with role-based access and audit logs to protect patient records.",
    ],
  },
  "Invira Careers": {
    icon: FiUsers,
    color: "#c39aff",
    domain: "Recruitment",
    result:
      "Recruiters spent less time screening résumés and kept control of hiring decisions.",
    challenge:
      "Manual reviews slowed down shortlisting. Candidates then had to wait for recruiters to arrange interviews.",
    work: [
      "I built AI-assisted scoring against job requirements and gave hiring teams shared scorecards and notes to review candidates together.",
      "I automated candidate replies, assessments and interview scheduling to shorten the wait between stages.",
    ],
  },
  "Acting Office": {
    icon: FiLayers,
    color: "#ffba63",
    domain: "Accounting",
    result:
      "UK accounting teams can manage a client from first enquiry to tax filing in one place.",
    challenge:
      "Teams had to re-enter client details across sales, billing and compliance tools, creating opportunities for mistakes.",
    work: [
      "I connected client records with practice management, time tracking and billing so teams could reuse the same information.",
      "I integrated Companies House and HMRC APIs to pull current records and submit filings directly from the platform.",
    ],
  },
  Debitam: {
    icon: FiFileText,
    color: "#66c2ff",
    domain: "Client portal",
    result:
      "Small business owners can share records and approve tax filings with fewer in-person meetings.",
    challenge:
      "Paper documents and back-and-forth approvals made it hard for freelancers and small businesses to work remotely with their accountants.",
    work: [
      "I built a secure portal where clients upload financial documents and review drafts online.",
      "I connected draft approval to automated submissions to HMRC and Companies House, reducing manual handoffs.",
    ],
  },
  Sponiscore: {
    icon: FiBarChart2,
    color: "#ff8fb5",
    domain: "Analytics",
    result:
      "Users can follow score changes over time without working through raw datasets.",
    challenge:
      "Large datasets made it difficult to calculate scores consistently and see which metrics were changing.",
    work: [
      "I built the backend that aggregates incoming data and calculates scores across large datasets.",
      "I connected those scores to interactive dashboards and real-time reports so users could compare trends as data arrived.",
    ],
  },
  "Total Time Pay": {
    icon: FiClock,
    color: "#aede74",
    domain: "Workforce management",
    result:
      "Employees can track attendance and request leave across web, iOS and Android.",
    challenge:
      "Separate time records left HR teams reconciling attendance before payroll, increasing the risk of errors.",
    work: [
      "I built a shared API so the web dashboard and mobile apps use the same attendance records.",
      "I synced updates in real time for HR reports and gave employees one place to check daily attendance and submit leave requests.",
    ],
  },
};

const raids = projects.map((p) => ({
  ...p,
  ...stories[p.title as keyof typeof stories],
}));
const tint = (color: string) => ({ "--accent": color }) as CSSProperties;

export function BossRaids({ g, express }: { g: Game; express: boolean }) {
  const [open, setOpen] = useState(-1);
  const touch = useRef(0);
  const root = useRef<HTMLDivElement>(null);
  const seen = (i: number) => g.flags.includes("raid" + i);
  const count = raids.filter((_, i) => seen(i)).length;
  function select(i: number) {
    setOpen(i);
    if (i >= 0) g.award("raid" + i);
    requestAnimationFrame(() => {
      const container = root.current;
      if (!container) return;
      if (i < 0)
        container
          .querySelectorAll<HTMLButtonElement>(".raidDeck button")
          [open]?.focus();
      else {
        container.closest(".panel")?.scrollTo(0, 0);
        container.querySelector("h3")?.focus({ preventScroll: true });
      }
    });
  }
  const p = raids[open];
  const next = (open + 1) % raids.length;
  return (
    <div className="raidBook" ref={root}>
      {!p ? (
        <>
          <div className="raidBar">
            <strong>Project case studies</strong>
            <span>
              {count} / {raids.length} explored{" "}
              <progress
                value={count}
                max={raids.length}
                aria-label="Projects explored"
              />
            </span>
          </div>
          <div className="raidDeck">
            {raids.map((r, i) => (
              <button
                key={r.title}
                style={tint(r.color)}
                onClick={() => select(i)}
              >
                <span className="raidTag">
                  <r.icon /> 0{i + 1} / {r.domain}
                </span>
                <strong>{r.title}</strong>
                <span>{r.result}</span>
                <span className="raidFoot">
                  {seen(i) ? "Read again" : "Read case study"} <FiArrowRight />
                  <small>
                    {!express && g.flags.includes("boss" + i)
                      ? "Defeated"
                      : seen(i)
                        ? "✓ Read"
                        : "+50 XP"}
                  </small>
                </span>
              </button>
            ))}
          </div>
        </>
      ) : (
        <div
          className="raidStory"
          key={open}
          style={tint(p.color)}
          onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            const dx = touch.current - e.changedTouches[0].clientX;
            if (Math.abs(dx) > 70)
              select(dx > 0 ? next : (open + raids.length - 1) % raids.length);
          }}
        >
          <div className="raidBar">
            <button onClick={() => select(-1)}>
              <FiArrowLeft /> All projects
            </button>
            <button onClick={() => select(next)}>
              Next · {raids[next].title} <FiArrowRight />
            </button>
          </div>
          <div className="raidContent">
            <div>
              <span className="raidTag">
                <p.icon /> 0{open + 1} / {p.domain}
              </span>
              <h3 tabIndex={-1}>{p.title}</h3>
              <p>{p.result}</p>
              <a href={p.url} target="_blank" rel="noreferrer">
                Visit website <FiArrowUpRight />
              </a>
            </div>
            <div>
              <h4>The challenge</h4>
              <p>{p.challenge}</p>
              <h4>What I built</h4>
              <ul>
                {p.work.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
              <h4>Technology</h4>
              <div className="raidStack">
                {p.stack.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            </div>
          </div>
          {!express && <Raid id={open} g={g} />}
        </div>
      )}
    </div>
  );
}
