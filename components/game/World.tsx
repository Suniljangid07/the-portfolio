import { useEffect, useEffectEvent, useRef, useState } from "react";
import * as T from "three";
import { districts, taxis } from "./avenue";
import { buildCity } from "./city";
import { skyline } from "./skyline";
import { FlatWorld } from "./FlatWorld";
import { zones, Game } from "@/lib/useGameStore";
import { play } from "@/lib/sound-engine";

const lore = [
  "The factory floor is still transmitting. Trace the first PLC signal.",
  "The loadout vault is online. Choose a specialization.",
  "Six projects unlocked. Choose a case study.",
  "The uplink is clear. Send Sunil a mission brief.",
];
const relayRoute = districts.map((_, i) => i + 1);
export function World({
  game,
  boot,
  go,
  position,
}: {
  boot: boolean;
  game?: Game;
  go: (id: number) => void;
  position?: React.RefObject<number[]>;
}) {
  const sky = useRef<HTMLCanvasElement>(null),
    surface = useRef<HTMLCanvasElement>(null),
    labels = useRef<HTMLDivElement>(null),
    target = useRef<number[]>([]);
  const [near, setNear] = useState(0),
    [fallback, fail] = useState(false);
  const [leg, advance] = useState(-1),
    [seconds, count] = useState(0);
  const deadline = useRef(0);
  const destination = relayRoute[leg];
  const route = useEffectEvent((i: number) => {
    const [x, z] = districts[i];
    const here = position?.current[1] ?? 4;
    target.current = [0, here, 0, z, x, z];
  });
  const onArrival = useEffectEvent((id: number) => {
    // Relay checkpoints must stay on the avenue while the timer is running.
    if (leg < 0) go(id);
  });
  useEffect(() => {
    if (leg < 0 || !game) return;
    const timer = setInterval(() => {
      const left = Math.ceil((deadline.current - Date.now()) / 1000);
      count(left);
      if (left <= 0) {
        game.notify("Signal lost · Try again");
        advance(-1);
      } else if (near === destination) {
        if (leg === relayRoute.length - 1) {
          if (game.flags.includes("delivery")) game.notify("Signal delivered");
          else game.award("delivery");
          advance(-1);
        } else {
          advance(leg + 1);
          play([440, 660]);
        }
      }
    }, 100);
    return () => clearInterval(timer);
  }, [leg, game, near, destination]);
  useEffect(() => {
    if (fallback) return;
    const canvas = surface.current!,
      backdrop = sky.current!;
    let renderer: T.WebGLRenderer;
    try {
      renderer = new T.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      queueMicrotask(() => fail(true));
      return;
    }
    const { scene, avatar, maps, dust } = buildCity(boot);
    const camera = new T.PerspectiveCamera(45, 1, 0.05, 205);
    const pos = avatar.root.position;
    pos.set(position?.current[0] ?? 0, 0, position?.current[1] ?? 4);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const keys = new Set<string>(),
      ray = new T.Raycaster(),
      floor = new T.Plane(new T.Vector3(0, 1, 0), 0),
      point = new T.Vector3();
    let w = 1,
      h = 1,
      frame = 0,
      last = 0,
      active = -1,
      yaw = position?.current[2] ?? 0,
      heading = yaw,
      pitch = 0.035,
      drag: number[] = [],
      time = 0,
      walk = 0,
      spin = 0;
    function resize() {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.45));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = boot ? 45 : w < 740 ? 80 : 64;
      camera.updateProjectionMatrix();
      skyline(backdrop, boot);
    }
    resize();
    const obs = new ResizeObserver(resize);
    obs.observe(canvas);
    function down(e: KeyboardEvent) {
      keys.add(e.key.toLowerCase());
    }
    function up(e: KeyboardEvent) {
      keys.delete(e.key.toLowerCase());
    }
    function clear() {
      keys.clear();
    }
    function guide(e: Event) {
      route((e as CustomEvent<number>).detail);
    }
    if (!boot) window.addEventListener("nexus-travel", guide);
    function start(e: PointerEvent) {
      canvas.setPointerCapture(e.pointerId);
      drag = [e.clientX, e.clientY, yaw, pitch];
    }
    function turn(e: PointerEvent) {
      if (boot || !drag.length) return;
      const dx = e.clientX - drag[0],
        dy = e.clientY - drag[1];
      if (Math.hypot(dx, dy) > 5) {
        drag[4] = 1;
        target.current = [];
        yaw = drag[2] - dx * 0.006;
        pitch = T.MathUtils.clamp(drag[3] + dy * 0.004, -0.49, 0.96);
      }
    }
    function move(e: PointerEvent) {
      const click = drag.length && !drag[4];
      drag = [];
      if (!click) return;
      if (boot) {
        spin = reduce ? 0 : Math.PI * 2;
        play([294, 440, 587]);
        return;
      }
      ray.setFromCamera(
        new T.Vector2((e.offsetX / w) * 2 - 1, 1 - (e.offsetY / h) * 2),
        camera,
      );
      // Billboards and doors share a hit volume with the tower behind them.
      const hits = districts
        .map(([x, z], i) => {
          const center = new T.Vector3(
            x === 0 ? 0 : Math.sign(x) * 18,
            16,
            x === 0 ? z - 7 : z,
          );
          const box = new T.Box3().setFromCenterAndSize(
            center,
            new T.Vector3(12.5, 32, 12.5),
          );
          const hit = ray.ray.intersectBox(box, new T.Vector3());
          return { i, dist: hit ? hit.distanceTo(camera.position) : Infinity };
        })
        .sort((a, b) => a.dist - b.dist);
      if (hits[0].dist < 60) {
        route(hits[0].i);
        return;
      }
      if (ray.ray.intersectPlane(floor, point))
        target.current = [
          T.MathUtils.clamp(point.x, -11.42, 11.42),
          T.MathUtils.clamp(point.z, -85, 17),
        ];
    }
    canvas.addEventListener("pointerdown", start);
    canvas.addEventListener("pointermove", turn);
    canvas.addEventListener("pointerup", move);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    function draw(now: number) {
      if (!boot && !labels.current) return;
      const dt = Math.min(0.12, (now - last) / 1000);
      last = now;
      if (!reduce) time += dt;
      let moving = false;
      if (boot) {
        const small = w < 740;
        pos.set(small ? camera.aspect * 1.02 : camera.aspect * 0.758, 0, 0);
        camera.position.set(0, small ? 1.43 : 1.24, small ? 7.9 : 4.46);
        camera.rotation.x = small ? -0.184 : 0;
        avatar.root.rotation.y = 0.18 + spin;
        spin = Math.max(0, spin - dt * 5);
      } else {
        const held = (a: string, b: string) =>
          Number(keys.has(a) || keys.has(b));
        const spin = held("arrowright", "d") - held("arrowleft", "a");
        const forward = held("arrowup", "w") - held("arrowdown", "s");
        const strafe = held("c", "c") - held("z", "z");
        if (spin || forward || strafe) target.current = [];
        yaw += spin * dt * 2.12;
        let dx = Math.sin(yaw) * forward + Math.cos(yaw) * strafe;
        let dz = -Math.cos(yaw) * forward + Math.sin(yaw) * strafe;
        const auto = target.current.length > 0;
        if (auto) {
          dx = target.current[0] - pos.x;
          dz = target.current[1] - pos.z;
          if (Math.hypot(dx, dz) < 0.15) {
            dx = dz = 0;
            target.current.splice(0, 2);
          } else {
            yaw = Math.atan2(dx, -dz);
            pitch = 0.035;
          }
        }
        const length = Math.hypot(dx, dz);
        moving = length > 0;
        if (moving) {
          const speed = auto
            ? Math.min(18, Math.max(9, length * 1.7))
            : keys.has("shift")
              ? 14
              : 7;
          const step = Math.min(auto ? 1 : Infinity, (dt * speed) / length);
          pos.x = T.MathUtils.clamp(pos.x + dx * step, -11.42, 11.42);
          pos.z = T.MathUtils.clamp(pos.z + dz * step, -85, 17);
          for (const [x, b] of taxis) {
            const across = pos.x - x,
              along = pos.z - b;
            if (Math.abs(across) < 1.32 && Math.abs(along) < 2.55) {
              if (1.32 - Math.abs(across) < 2.55 - Math.abs(along))
                pos.x = x + Math.sign(across || 1) * 1.32;
              else pos.z = b + Math.sign(along || 1) * 2.55;
              if (
                target.current.length === 2 &&
                Math.abs(target.current[0] - x) < 1.32 &&
                Math.abs(target.current[1] - b) < 2.55
              )
                target.current = [];
            }
          }
          walk += dt * (speed > 10 ? 1.36 : 1);
        }
        if (position) {
          position.current[0] = pos.x;
          position.current[1] = pos.z;
          position.current[2] = yaw;
        }
        heading +=
          Math.atan2(Math.sin(yaw - heading), Math.cos(yaw - heading)) *
          (reduce ? 1 : 1 - Math.exp(-dt * 12));
        avatar.root.rotation.y = -heading;
        let next = 0;
        districts.forEach(([x, z], i) => {
          if (Math.hypot(x - pos.x, z - pos.z) < 2.15) next = i + 1;
        });
        pos.y = T.MathUtils.smoothstep(Math.abs(pos.x), 7.7, 8.1) * 0.11;
        if (next !== active) {
          if (active !== -1 && next) {
            if (position)
              position.current[2] = next === districts.length ? Math.PI : 0;
            onArrival(next);
          }
          active = next;
          setNear(next);
          if (next) {
            target.current = [];
            play([392, 587]);
          }
        }
        const sin = Math.sin(heading),
          cos = Math.cos(heading);
        let distance = 5.65;
        if (Math.abs(sin) > 0.001)
          distance = Math.min(
            distance,
            (11.65 + Math.sign(sin) * pos.x) / Math.abs(sin),
          );
        if (cos < -0.001) distance = Math.min(distance, (85.6 + pos.z) / -cos);
        distance = Math.max(0.4, distance);
        camera.position.set(
          pos.x - sin * distance,
          Math.max(1.1, 2.32 - distance * Math.sin(pitch)),
          pos.z + cos * distance,
        );
        camera.rotation.set(pitch - 0.1, -heading, 0, "YXZ");
        camera.updateMatrixWorld();
        const placed: number[][] = [];
        districts.forEach(([x, z], i) => {
          const node = labels.current!.children[i] as HTMLElement;
          point.set(x, 3.75, z).project(camera);
          const margin = w < 801 ? 52 : 83;
          const left = T.MathUtils.clamp(
            ((1 + point.x) * w) / 2,
            margin,
            w - margin,
          );
          const top = ((1 - point.y) * h) / 2;
          node.hidden =
            point.z > 1 ||
            Math.abs(point.x) > (w < 801 ? 1.65 : 1.08) ||
            top < 80 ||
            top > h - 110 ||
            placed.some(
              ([a, b]) =>
                Math.abs(left - a) < margin * 2 && Math.abs(top - b) < 45,
            );
          if (!node.hidden) {
            node.style.left = left + "px";
            node.style.top = top + "px";
            placed.push([left, top]);
          }
        });
      }
      avatar.animate(moving ? walk : time, moving);
      dust.position.y = Math.sin(time * 0.42);
      renderer.render(scene, camera);
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      obs.disconnect();
      window.removeEventListener("nexus-travel", guide);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
      canvas.removeEventListener("pointerdown", start);
      canvas.removeEventListener("pointermove", turn);
      canvas.removeEventListener("pointerup", move);
      maps.forEach((map) => map.dispose());
      scene.traverse((o) => {
        if (o instanceof T.Mesh || o instanceof T.Points) {
          o.geometry.dispose();
          o.material.dispose();
          if (o instanceof T.InstancedMesh) o.dispose();
        }
      });
      renderer.dispose();
    };
  }, [boot, position, fallback]);
  useEffect(() => {
    function interact(e: KeyboardEvent) {
      if (
        near &&
        (e.key.toLowerCase() === "e" ||
          (e.key === "Enter" && document.activeElement === document.body))
      )
        go(near);
    }
    window.addEventListener("keydown", interact);
    return () => window.removeEventListener("keydown", interact);
  }, [go, near]);
  if (fallback) return <FlatWorld boot={boot} go={go} />;
  return (
    <>
      <canvas ref={sky} />
      <canvas ref={surface} className="surface" />
      {!boot && (
        <>
          <div className="markers" ref={labels}>
            {districts.map((_, i) => (
              <button
                className={
                  destination === i + 1 ? "waypoint destination" : "waypoint"
                }
                aria-pressed={near === i + 1}
                key={i}
                onClick={() => {
                  if (near === i + 1 && leg < 0) go(i + 1);
                  else
                    window.dispatchEvent(
                      new CustomEvent("nexus-travel", { detail: i }),
                    );
                }}
              >
                <b>0{i + 2}</b> {zones[i + 1]}
              </button>
            ))}
          </div>
          <button
            className="delivery"
            onClick={() => {
              if (leg >= 0) {
                advance(-1);
                return;
              }
              deadline.current = Date.now() + 40_000;
              count(40);
              advance(0);
            }}
          >
            {leg < 0
              ? game?.flags.includes("delivery")
                ? "✓ Replay relay"
                : "◆ Run relay · 40s"
              : `${seconds}s · ${leg + 1}/${relayRoute.length} → ${zones[destination]} ×`}
          </button>
          {near > 0 && leg < 0 && (
            <button className="hail" onClick={() => go(near)}>
              <small>{lore[near - 1]}</small>[E] Enter {zones[near]} →
            </button>
          )}
        </>
      )}
    </>
  );
}
