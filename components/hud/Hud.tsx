import {
  Game,
  screens,
  zones,
  trophies,
  mapTitle,
  profileTitle,
} from "@/lib/useGameStore";
import {
  FiMap,
  FiLayers,
  FiRadio,
  FiCrosshair,
  FiHome,
  FiGitBranch,
} from "react-icons/fi";
export function Hud({
  g,
  go,
  zone,
  express,
  toggle,
}: {
  g: Game;
  go: (n: number) => void;
  zone: number;
  express: boolean;
  toggle: () => void;
}) {
  return (
    <>
      <header>
        <strong>
          ◈ SUNIL JANGID<small>LVL 4+ Founding Software Engineer</small>
          <small>
            Explorer {g.level} · {g.xp} XP{" "}
            <progress max={200} value={g.xp % 200} />
          </small>
        </strong>
        <span>Quest · {g.quest}</span>
        <button onClick={() => go(screens.trophies)}>
          {trophies.filter((x) => g.flags.includes(x)).length}/{trophies.length}{" "}
          Trophies
        </button>
        <button onClick={() => go(screens.terminal)} aria-label="Terminal">
          &gt;_
        </button>
        <button className="primary" onClick={toggle}>
          {express ? "Campaign" : "Recruiter"} Mode
        </button>
      </header>
      <nav>
        {[express ? profileTitle : zones[0], ...zones.slice(1), mapTitle].map(
          (z, i) => {
            const Icon = [
              FiHome,
              FiLayers,
              FiGitBranch,
              FiCrosshair,
              FiRadio,
              FiMap,
            ][i];
            return (
              <button
                key={z}
                aria-pressed={
                  zone === (express && i === 0 ? screens.dossier : i)
                }
                onClick={() => {
                  if (
                    zone === 0 &&
                    i > 0 &&
                    i < zones.length &&
                    document.querySelector(".arena .markers")
                  )
                    window.dispatchEvent(
                      new CustomEvent("nexus-travel", { detail: i - 1 }),
                    );
                  else go(i);
                }}
              >
                <Icon />[{i === screens.map ? "M" : i + 1}] {z}
              </button>
            );
          },
        )}
      </nav>
    </>
  );
}
