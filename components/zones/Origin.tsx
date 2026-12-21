import { useEffect, useEffectEvent, useRef, useState } from "react";
import {
  FiActivity,
  FiServer,
  FiZap,
  FiArrowLeft,
  FiArrowRight,
} from "react-icons/fi";
import { experiences } from "@/lib/data";
import { Game } from "@/lib/useGameStore";
import { skybridge } from "../game/skybridge";
import { play } from "@/lib/sound-engine";
import "./origin.css";

const records = [
  {
    title: "The Founding Frontier",
    perk: "Zero-to-Scale Multiplier",
    color: "#54edff",
    icon: FiActivity,
    highlights: [
      "Built an AI-first dental platform from the ground up with Next.js, Node.js and Supabase. PostgreSQL row-level security isolates each practice’s data.",
      "Connected OpenAI, Open Dental, NexHealth, Google Workspace, Microsoft 365 and Meta to coordinate scheduling and patient outreach.",
    ],
  },
  {
    title: "The Scale Foundry",
    perk: "40% Latency Slasher",
    color: "#d2a6ff",
    icon: FiServer,
    highlights: [
      "Cut API response times by 40% with better indexes, queries and caching across .NET Core, Node.js, MongoDB and SQL Server.",
      "Built live updates with SignalR, secured access through Okta SSO and automated bank statement extraction with Azure Document Intelligence.",
    ],
  },
  {
    title: "The Signal Forge",
    perk: "Failure-Mode Instinct",
    color: "#ffbf5c",
    icon: FiZap,
    highlights: [
      "Doubled operational efficiency by automating industrial tasks with scripts and programmable logic controllers (PLCs).",
      "Tested control logic and connected pneumatic systems, field instruments and GSM modems. That work taught me to anticipate failures before deployment.",
    ],
  },
];

export function Origin({ g, express }: { g: Game; express: boolean }) {
  const sky = useRef<HTMLCanvasElement>(null),
    bridge = useRef<HTMLCanvasElement>(null),
    hero = useRef<HTMLCanvasElement>(null),
    strip = useRef<HTMLDivElement>(null);
  const goal = useRef(0);
  const [station, setStation] = useState(0),
    [expanded, expand] = useState(true);
  const arrive = useEffectEvent((i: number) => {
    setStation(i);
    if (i >= 0 && !express) g.award("c" + (records.length - 1 - i));
  });
  function visit(i: number) {
    if (i < 0 || i >= records.length) return;
    expand(true);
    goal.current = i;
    if (express) {
      setStation(i);
      g.award("c" + (records.length - 1 - i));
    }
  }
  const step = useEffectEvent((dir: number) => {
    visit(goal.current + dir);
  });
  useEffect(() => {
    if (express) return;
    const engine = skybridge(
      sky.current!,
      bridge.current!,
      hero.current!,
      strip.current!,
    );
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cursor = 0,
      frame = 0,
      then = 0,
      previous = -2,
      direction = 1;
    function tick(time: number) {
      const dt = Math.min(0.12, (time - then) / 1000);
      then = time;
      const delta = goal.current - cursor;
      if (delta) direction = Math.sign(delta);
      cursor +=
        Math.sign(delta) * Math.min(Math.abs(delta), reduced ? 3 : dt * 0.87);
      const moving = Math.abs(cursor - goal.current) > 0.001;
      const current = moving ? -1 : goal.current;
      if (current !== previous) {
        previous = current;
        arrive(current);
        if (current >= 0) play([330, 495]);
      }
      engine.draw(cursor, direction, time / 1000, moving);
      if (!reduced || moving) frame = requestAnimationFrame(tick);
    }
    function wake() {
      if (reduced) {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(tick);
      }
    }
    function key(e: KeyboardEvent) {
      if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
      const k = e.key.toLowerCase();
      if (["arrowleft", "a", "w", "arrowup"].includes(k)) {
        e.preventDefault();
        step(1);
      } else if (["arrowright", "d", "s", "arrowdown"].includes(k)) {
        e.preventDefault();
        step(-1);
      } else return;
      wake();
    }
    window.addEventListener("keydown", key);
    window.addEventListener("resize", wake);
    window.addEventListener("click", wake);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      engine.dispose();
      window.removeEventListener("keydown", key);
      window.removeEventListener("resize", wake);
      window.removeEventListener("click", wake);
    };
  }, [express]);
  return (
    <div className={express ? "timelineQuick" : "archive"}>
      {!express && (
        <>
          <canvas className="archiveSky" ref={sky} />
          <canvas ref={bridge} />
          <canvas className="walker" ref={hero} />
          <small className="archiveTitle">
            ORBITAL ARCHIVE　 //　{" "}
            {g.flags.filter((x) => /^c[012]$/.test(x)).length} / 3
          </small>
        </>
      )}
      <div className="archiveStrip" ref={strip}>
        {records.map(({ icon: Icon, color, title, perk, highlights }, i) => {
          const org = experiences[i],
            active = i === station;
          if (express && !active) return null;
          const flag = "c" + (records.length - 1 - i);
          return (
            <section
              key={title}
              aria-hidden={!active}
              inert={!active}
              style={
                {
                  "--accent": color,
                  left: express ? undefined : `calc(50% - var(--span) * ${i})`,
                } as React.CSSProperties
              }
              className="memory"
            >
              <div className="memoryHead">
                <Icon />
                <span>
                  0{i + 1} / {title}
                </span>
                <span>{g.flags.includes(flag) ? "✓ Logged" : "+50 XP"}</span>
              </div>
              <div
                className="memoryText"
                key={String(expanded && active)}
                tabIndex={0}
              >
                <h3>{org.company}</h3>
                <b>{org.role}</b>
                <div className="when">
                  {org.period}　 /　 {org.location}
                </div>
                <ul>
                  {(expanded ? org.achievements : highlights).map(
                    (x) => (
                      <li key={x}>{x}</li>
                    ),
                  )}
                </ul>
              </div>
              <div className="memoryFoot">
                <span>✦ {perk}</span>
                <button
                  onClick={() => expand(!expanded)}
                  aria-expanded={expanded}
                >
                  {expanded ? "Summary" : "Full record"}
                </button>
              </div>
            </section>
          );
        })}
      </div>
      {!express && (
        <div className="walkControls">
          <button
            disabled={station === 2 || station < 0}
            onClick={() => visit(station + 1)}
          >
            <FiArrowLeft /> Earlier
          </button>
          <span> A / D　·　Walk the timeline </span>
          <button disabled={station <= 0} onClick={() => visit(station - 1)}>
            Later <FiArrowRight />
          </button>
        </div>
      )}
      <div className="yearRail">
        {experiences.map((org, i) => (
          <button
            key={org.company}
            onClick={() => visit(i)}
            aria-pressed={station === i}
          >
            {org.period.slice(4, 8)} <span>{org.company.split(" ")[0]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
