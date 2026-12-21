import { useState } from "react";
import { Game } from "@/lib/useGameStore";
import { play } from "@/lib/sound-engine";

const attacks = [
  [
    "Echo Warden",
    "A scheduling webhook arrives twice. Stop duplicate reminders.",
    "Deduplicate by tenant and event ID",
    "Increase worker concurrency",
    "Extra workers can process both copies. A unique event key admits only one.",
  ],
  [
    "Ghost Recruiter",
    "Two reviewers edit the same scorecard. Protect both reviews.",
    "Keep the latest request",
    "Check the saved revision on write",
    "Revision checks detect stale edits before they overwrite another reviewer.",
  ],
  [
    "Filing Specter",
    "A filing times out after submission. Avoid a second filing.",
    "Retry immediately",
    "Reconcile the submission reference",
    "A timeout leaves the result unknown. Check the filing status first.",
  ],
  [
    "Draft Phantom",
    "An approved draft changes before submission. Preserve consent.",
    "Bind approval to the approved version",
    "Reuse the latest approval",
    "An approval belongs to a specific document version.",
  ],
  [
    "Latency Hydra",
    "A delayed score arrives after a newer score. Prevent a rollback.",
    "Apply updates in arrival order",
    "Compare the event sequence",
    "A sequence number distinguishes a delayed update from a new result.",
  ],
  [
    "Clock Sentinel",
    "An offline phone replays a shift that payroll has already counted.",
    "Reuse the original shift ID",
    "Assign a new ID at every sync",
    "A stable shift ID lets the server recognize a replay.",
  ],
];
const palette = [
  "#ff6754",
  "#bf91ff",
  "#ffc552",
  "#50eaea",
  "#ff649a",
  "#6bafff",
];
export function Emblem({ id }: { id: number }) {
  const color = palette[id];
  return (
    <svg
      className="emblem"
      viewBox="-60 -60 120 120"
      aria-hidden
      style={{ color }}
    >
      <circle r="46" fill="#060a1d" stroke={color} strokeDasharray="22 6" />
      {[-1, 1].map((sign) => (
        <g key={sign} transform={"scale(" + sign + " 1)"}>
          <path
            d={
              [
                "M4 -9L32 -44 27 -15 51 -19 35 12 12 29Z",
                "M6 -17L46 -35 25 -6 50 0 13 28Z",
                "M10 24L41 15 47 -37 23 -10 12 -43Z",
                "M0 -32L40 -19 28 22 10 35Z",
                "M0 -4L28 -40 50 -8 31 -14 45 26 7 13Z",
                "M0 -22L37 -29 48 11 25 9 30 40 7 19Z",
              ][id]
            }
            fill={color}
          />
          <path
            d="M0 -25 L30 -7 19 27 0 39Z"
            fill="#1e2848"
            stroke="#06081b"
            strokeWidth="4"
          />
          <path d="M0 -25L21 -6 0 28Z" fill="#0d1028" />
          <path d="M3 4L21 -4 17 6 4 11Z" fill={color} />
          <path d="M4 23L12 15" stroke="white" strokeWidth="2" />
        </g>
      ))}
    </svg>
  );
}
export function Raid({ id, g }: { id: number; g: Game }) {
  const [wrong, miss] = useState(false);
  const [enemy, attack, a, b, reason] = attacks[id];
  const won = g.flags.includes("boss" + id);
  return (
    <section className="duel">
      <Emblem id={id} />
      <small>Optional encounter / {won ? "Defeated" : "+50 XP"}</small>
      <h3>{enemy}</h3>
      <p>{won ? reason : attack}</p>
      {!won &&
        [a, b].map((answer, i) => (
          <button
            key={answer}
            onClick={() => {
              if (i === [0, 1, 1, 0, 1, 0][id]) g.award("boss" + id);
              else {
                miss(true);
                play([220, 110]);
              }
            }}
          >
            {answer}
          </button>
        ))}
      {wrong && !won && <p role="status">{reason} Try again.</p>}
    </section>
  );
}
