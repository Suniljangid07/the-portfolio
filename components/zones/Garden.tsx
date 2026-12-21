import { useState, useEffect, useRef, useEffectEvent } from "react";
import { skillCategories, projects, capabilities } from "@/lib/data";
import { skillIconMap, categoryIconMap } from "@/lib/iconography";
import { SiRedux, SiDotnet, SiOpenai } from "react-icons/si";
import { FiCode, FiShield, FiCpu, FiMousePointer } from "react-icons/fi";
import type { IconType } from "react-icons";
import { colors } from "../game/garden-art";
import { explore } from "../game/garden-walk";
import { play } from "@/lib/sound-engine";

const extra: Record<string, IconType> = {
  Redux: SiRedux,
  ".NET Core": SiDotnet,
  "OpenAI APIs (ChatGPT)": SiOpenai,
  "Role-Based Access Control (RBAC)": FiShield,
  Cursor: FiMousePointer,
  Codex: FiCpu,
  "Claude Code": FiCode,
};
export function Garden({
  role,
  focus,
  weights,
  equip,
}: {
  role: number;
  focus: number[];
  weights: number[];
  equip: (i: number) => void;
}) {
  const signs = useRef<HTMLDivElement>(null),
    surface = useRef<HTMLCanvasElement>(null),
    markers = useRef<HTMLDivElement>(null);
  const [zone, setZone] = useState(-1),
    [zoom, scale] = useState(1),
    [selected, inspect] = useState(""),
    [offline, fallback] = useState(false);
  const controls = useRef<ReturnType<typeof explore> | null>(null);
  const current = useEffectEvent(() => zoom);
  function visit(i: number) {
    scale(1);
    inspect("");
    if (offline) setZone(i);
    else controls.current?.travel(i);
  }
  useEffect(() => {
    if (
      !surface.current!.getContext("webgl2", { alpha: true, antialias: true })
    ) {
      queueMicrotask(() => {
        fallback(true);
        setZone(0);
      });
      return;
    }
    const engine = explore(
      surface.current!,
      markers.current!,
      signs.current!,
      current,
      (i) => {
        setZone(i);
        inspect("");
        if (i >= 0) play([440, 660]);
      },
    );
    controls.current = engine;
    return () => {
      engine.dispose();
      controls.current = null;
    };
  }, []);

  const evidence = projects.filter((p) =>
    p.stack.some((x) => x.toLowerCase().startsWith(selected.toLowerCase())),
  );
  return (
    <div className="garden">
      <div className="gardenbar">
        <select
          aria-label="Equipped class"
          value={role}
          onChange={(e) => {
            const i = Number(e.target.value);
            equip(i);
            visit([0, 3, 1, 2, 3][i]);
          }}
        >
          {capabilities.map((c, i) => (
            <option key={i} value={i}>
              {c.title}
            </option>
          ))}
        </select>
        {["Frontend", "Backend", "Integrations", "AI", "Cloud"].map((v, i) => (
          <small key={v}>
            {v}
            <progress max={5} value={weights[i]} />
          </small>
        ))}
        {!offline && (
          <>
            <button onClick={() => scale(zoom === 0 ? 1 : 0)}>
              {zoom === 0 ? "Return" : "Overview"}
            </button>
            <button
              aria-label="Zoom out"
              onClick={() => scale(Math.max(0.7, zoom - 0.2))}
            >
              −
            </button>
            <button
              aria-label="Zoom in"
              onClick={() => scale(Math.min(1.4, zoom + 0.2))}
            >
              +
            </button>
          </>
        )}
      </div>

      <div className="meadow">
        <canvas ref={surface} />
        <div ref={markers} className="gardenMarkers">
          {skillCategories.map((c, i) => (
            <button
              hidden
              key={i}
              style={{ color: colors[i] }}
              onClick={() => visit(i)}
            >
              {focus.includes(i) ? "✦ " : ""}
              {c.name}
            </button>
          ))}
        </div>
        <div ref={signs} className={offline ? "fallbackSkills" : "signs"}>
          {skillCategories.flatMap((group, i) =>
            group.skills.map((name) => {
              const Icon =
                extra[name] ||
                skillIconMap[name]?.icon ||
                categoryIconMap[group.name]?.icon ||
                FiCode;
              return (
                <button
                  className="bud"
                  key={name}
                  hidden={!offline || zone !== i}
                  style={{ "--leaf": colors[i] } as React.CSSProperties}
                  aria-pressed={selected === name}
                  onClick={() => {
                    inspect(name);
                    play([587, 784]);
                  }}
                >
                  <Icon />
                  {name}
                </button>
              );
            }),
          )}
        </div>
        {zone >= 0 && !offline && zoom !== 0 && (
          <div className="circleTools">
            {[-1, 1].map((d) => (
              <button
                key={d}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  controls.current?.circle(d);
                }}
                onLostPointerCapture={() => controls.current?.circle(0)}
                onPointerCancel={() => controls.current?.circle(0)}
              >
                {d < 0 ? "↶ Q" : "E ↷"}
              </button>
            ))}
            <span>Hold to circle</span>
          </div>
        )}
      </div>
      <div className="groves">
        {skillCategories.map((c, i) => (
          <button
            key={i}
            aria-pressed={i === zone}
            style={{ color: colors[i] }}
            onClick={() => visit(i)}
          >
            {c.name}
          </button>
        ))}
      </div>
      <div className="readout" role="status">
        {selected ? (
          <>
            <b>{selected}</b> ·{" "}
            {evidence.length
              ? "Deployed in " + evidence.map((x) => x.title).join(", ")
              : skillCategories.find((c) => c.skills.includes(selected))
                  ?.description}
          </>
        ) : (
          <>
            {offline
              ? "WebGL unavailable · Select a category"
              : "W/S walk · A/D turn · Drag to look · Tap to walk · Q/E circle a tree"}{" "}
            · ✦ Equipped branches
          </>
        )}
      </div>
    </div>
  );
}
