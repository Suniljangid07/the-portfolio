import type { CSSProperties } from "react";
import { FiCheck, FiArrowUpRight } from "react-icons/fi";
import { type Game, zones, profileTitle } from "@/lib/useGameStore";
import "./star-map.css";

const worlds = [
  ["#71eeff", "#1377cf", "Overview", "City hub"],
  ["#ffcc70", "#cd522a", "Career timeline", "Career journey"],
  ["#8cf8ac", "#148d76", "Tech stack", "Skill garden"],
  ["#ff899e", "#b22860", "Case studies", "Project battles"],
  ["#c0a4ff", "#6735c6", "Email & socials", "Email & socials"],
];

function Planet({ id }: { id: number }) {
  const [light, base] = worlds[id];
  const ring = id === 0 || id === 4;
  return (
    <svg className="atlasOrb" viewBox="-85 -85 170 170" aria-hidden="true">
      <defs>
        <clipPath id={"sphere" + id}>
          <circle r="51" />
        </clipPath>
        <radialGradient id={"light" + id} cx="30%" cy="22%" r="80%">
          <stop stopColor="#fff" stopOpacity=".7" />
          <stop offset=".32" stopColor={light} stopOpacity=".12" />
          <stop offset=".65" stopColor={base} stopOpacity=".12" />
          <stop offset=".93" stopColor="#070d32" stopOpacity=".86" />
          <stop offset="1" stopColor={light} stopOpacity=".65" />
        </radialGradient>
      </defs>
      <g transform={`rotate(${[-22, 25, -32, 12, 28][id]})`}>
        {ring && (
          <ellipse
            rx="78"
            ry="18"
            fill="none"
            stroke={light}
            strokeWidth="6"
            opacity=".6"
          />
        )}
        <circle r="51" fill={base} />
        <g clipPath={`url(#sphere${id})`}>
          {id === 2 ? (
            <path
              fill={light}
              d="M-53 -40L-14 -52 8 -36 -5 -21 7 -11 -22 0 -28 18 -53 5ZM12 4L28 -12 50 -10 53 30 18 51 6 29 17 19Z"
            />
          ) : (
            Array.from({ length: 17 }, (_, i) => {
              const y = -51 + i * 6;
              return (
                <path
                  key={i}
                  d={`M-55 ${y} q22 ${(i * 13) % 17} 55 4 T55 ${y - 3}`}
                  stroke={i % 3 ? light : "#31093f"}
                  opacity={0.15 + ((i * 7) % 5) / 10}
                  strokeWidth={1 + ((i * 5) % 8)}
                  fill="none"
                />
              );
            })
          )}
          {id === 3 && (
            <g fill="#641b40" stroke={light}>
              <circle cx="17" cy="-14" r="12" />
              <circle cx="-18" cy="18" r="8" />
              <circle cx="-6" cy="29" r="4" />
            </g>
          )}
          <circle r="51" fill={`url(#light${id})`} />
        </g>
        {ring && (
          <g fill="none" stroke={light}>
            <path d="M-78 0a78 18 0 0 0 156 0" strokeWidth="6" />
            <ellipse rx="83" ry="23" opacity=".65" />
          </g>
        )}
      </g>
    </svg>
  );
}

export function StarMap({
  g,
  go,
  express,
}: {
  g: Game;
  go: (i: number) => void;
  express: boolean;
}) {
  const visited = zones.map((_, i) => g.flags.includes("z" + i));
  return (
    <div className="atlas">
      <div className="atlasBar">
        <span>Choose a destination</span>
        <div>
          {visited.filter(Boolean).length} / {zones.length} explored{" "}
          {visited.map((v, i) => (
            <i key={i} style={{ background: v ? worlds[i][0] : undefined }} />
          ))}
        </div>
      </div>
      <div className="atlasSky">
        <svg
          viewBox="0 0 1000 600"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {Array.from({ length: 280 }, (_, i) => (
            <circle
              key={i}
              cx={(i * 347 + i * i * 7) % 1001}
              cy={(i * 113 + i * i * 19) % 601}
              r={i % 21 ? 1 : 2}
              opacity={0.2 + (i % 7) / 10}
              fill="#e1f7ff"
            />
          ))}
          <g fill="none" stroke="#7eaaf7" opacity=".22">
            {[190, 285, 408, 540].map((r) => (
              <ellipse key={r} cx="500" cy="300" rx={r} ry={r * 0.74} />
            ))}
          </g>
          <path
            d="M180 120 Q420 80 500 300 T820 480 M820 120 Q580 80 500 300 T180 480"
            stroke="#8ecdff"
            opacity=".66"
            strokeWidth="1.5"
            strokeDasharray="5 7"
            fill="none"
          />
        </svg>
        {zones.map((name, i) => (
          <button
            key={name}
            className={"atlasWorld world" + i}
            style={{ "--tint": worlds[i][0] } as CSSProperties}
            onClick={() => go(i)}
          >
            <Planet id={i} />
            <span className="atlasName">
              <kbd>{i + 1}</kbd>
              {express && i === 0 ? profileTitle : name}
              {visited[i] ? (
                <FiCheck aria-label="Explored" />
              ) : (
                <FiArrowUpRight />
              )}
            </span>
            <span className="atlasHint">{worlds[i][express ? 2 : 3]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
