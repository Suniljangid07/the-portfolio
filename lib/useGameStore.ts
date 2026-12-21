import { useEffect, useState } from "react";
import { play } from "./sound-engine";
export const zones = ["Home", "Experience", "Skills", "Projects", "Contact"];
export const profileTitle = "Profile";
export const mapTitle = "Portfolio Map";
export const screens = {
  map: zones.length,
  dossier: zones.length + 1,
  trophies: zones.length + 2,
  terminal: zones.length + 3,
};
export const trophies = [
  "First Boot",
  "Hardware Roots",
  "Class Master",
  "Raid Inspector",
  "Signal Established",
  "Root Access",
  "Historian",
  "Cartographer",
];
const key = "sunil-os:v2";

function loadFlags(): string[] {
  const saved = localStorage.getItem(key);
  const flags = JSON.parse(
    saved ?? localStorage.getItem("sunil-os:v1") ?? "[]",
  );
  if (!Array.isArray(flags) || !flags.every((x) => typeof x === "string"))
    return [];
  if (saved !== null) return flags;

  // Preserve XP from retired activities without counting them as visits.
  const migrated = new Set<string>();
  for (const flag of flags) {
    if (flag === "z4" || /^sim\d+$/.test(flag)) migrated.add("legacy-" + flag);
    else if (flag === "z5") migrated.add("z4");
    else if (trophies.includes(flag) || /^[a-z]/.test(flag)) migrated.add(flag);
  }
  if (zones.every((_, i) => migrated.has("z" + i)))
    migrated.add("Cartographer");
  return Array.from(migrated);
}
export function useGameStore() {
  const [flags, set] = useState<string[]>([]),
    [toast, notify] = useState("");
  useEffect(() => {
    try {
      const saved = loadFlags();
      if (saved.length) queueMicrotask(() => set(saved));
    } catch {}
  }, []);
  useEffect(() => {
    if (flags.length)
      try {
        localStorage.setItem(key, JSON.stringify(flags));
      } catch {}
  }, [flags]);
  useEffect(() => {
    const t = setTimeout(() => notify(""), 2600);
    return () => clearTimeout(t);
  }, [toast]);
  const count = (prefix: string, a = flags) =>
    a.filter((x) => x.startsWith(prefix)).length;
  function award(id: string, reset = false) {
    const a = reset ? [] : [...flags];
    if (a.includes(id)) return;
    a.push(id);
    const earned = [
      a.includes("z0"),
      a.includes("c0"),
      a.includes("class"),
      count("raid", a) >= 3,
      a.includes("z4"),
      a.includes("root"),
      count("c", a) - Number(a.includes("class")) === 3,
      count("z", a) === zones.length,
    ];
    const wins = trophies.filter((x, i) => earned[i] && !a.includes(x));
    set([...a, ...wins]);
    notify("✦ +50 XP   " + wins.join(" / "));
    play(wins.length ? [392, 494, 587, 784] : [440, 660, 880]);
  }
  const xp = 50 * flags.filter((x) => !trophies.includes(x)).length;
  const quest = !flags.includes("z1")
    ? "Explore career experience"
    : count("raid") < 2
      ? "Explore projects " + count("raid") + "/2"
      : count("z") < zones.length
        ? "Discover sectors " + count("z") + "/" + zones.length
        : "Campaign complete";
  function unlock() {
    set([
      ...new Set([...flags, ...zones.map((_, i) => "z" + i), "Cartographer"]),
    ]);
    notify("All sectors discovered");
  }
  return {
    flags,
    award,
    xp,
    level: 1 + Math.floor(xp / 200),
    quest,
    toast,
    notify,
    unlock,
  };
}
export type Game = ReturnType<typeof useGameStore>;
