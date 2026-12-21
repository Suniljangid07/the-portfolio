import { useEffect, useEffectEvent, useRef, useState } from "react";
import { zones } from "@/lib/useGameStore";
import { play } from "@/lib/sound-engine";
const ports = [
  [20, 37],
  [50, 25],
  [80, 37],
  [50, 70],
];
export function FlatWorld({
  boot,
  go,
}: {
  boot: boolean;
  go: (i: number) => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null),
    target = useRef<number[]>([]),
    [near, setNear] = useState(0);
  const onArrival = useEffectEvent((id: number) => go(id));
  useEffect(() => {
    const el = ref.current!,
      c = el.getContext("2d")!,
      keys = new Set<string>(),
      reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0,
      h = 0,
      x = 50,
      y = 50,
      last = 0,
      frame = 0,
      active = -1,
      boost = 0;
    function resize() {
      w = el.clientWidth;
      h = el.clientHeight;
      const d = Math.min(devicePixelRatio, 1.6);
      el.width = w * d;
      el.height = h * d;
      c.setTransform(d, 0, 0, d, 0, 0);
    }
    const obs = new ResizeObserver(resize);
    obs.observe(el);
    resize();
    function down(e: KeyboardEvent) {
      keys.add(e.key.toLowerCase());
    }
    function up(e: KeyboardEvent) {
      keys.delete(e.key.toLowerCase());
    }
    function blur() {
      keys.clear();
    }
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    const cyan = "#53f5ff",
      purple = "#9174ff",
      tau = Math.PI * 2;
    function line(points: number[][], color: string, width = 1, fill = "") {
      c.beginPath();
      points.forEach(([a, b]) => c.lineTo(a, b));
      if (fill) {
        c.closePath();
        c.fillStyle = fill;
        c.fill();
      }
      c.strokeStyle = color;
      c.lineWidth = width;
      c.stroke();
    }
    function ring(
      r: number,
      s: number,
      color: string,
      width = 1,
      start = 0,
      len = tau,
    ) {
      c.beginPath();
      c.ellipse(0, 0, r, r * s, 0, start, start + len);
      c.strokeStyle = color;
      c.lineWidth = width;
      c.stroke();
    }
    function glow(r: number, color: string) {
      const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, color);
      g.addColorStop(1, "transparent");
      c.fillStyle = g;
      c.fillRect(-r, -r, r * 2, r * 2);
    }
    function draw(now: number) {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      const t = reduce ? 0 : now * 0.001;
      c.clearRect(0, 0, w, h);
      const horizon = boot ? h * 0.61 : 0;
      for (let i = -24; i <= 24; i++)
        line(
          [
            [w / 2 + (i * w) / 32, horizon],
            [w / 2 + (i * w) / 9, h],
          ],
          "#399bff24",
        );
      for (let i = 0; i <= 18; i++) {
        const a = horizon + (h - horizon) * (i / 18) ** 2;
        line(
          [
            [0, a],
            [w, a],
          ],
          "#399bff26",
        );
      }
      for (let i = 1; i < 280; i++) {
        c.fillStyle = i % 3 ? "#77bdfe78" : "#edeaffaa";
        c.fillRect(
          (((i * 137.37) % 101) / 101) * w,
          ((((i * i * 3.13) % 107) / 107) * h - ((t * (2 + (i % 8))) % h) + h) %
            h,
          i % 5 ? 1 : 2,
          i % 5 ? 1 : 3,
        );
      }
      if (boot) {
        const small = w < 760,
          r = Math.min(w * (small ? 0.31 : 0.195), h * (small ? 0.163 : 0.305));
        c.save();
        c.translate(w * (small ? 0.5 : 0.723), h * (small ? 0.254 : 0.477));
        c.scale(r / 200, r / 200);
        glow(370, "#174cef98");
        c.save();
        c.translate(0, 192);
        c.scale(1, 0.21);
        glow(300, "#00d4ff");
        for (let i = 0; i < 12; i++)
          ring(
            55 + i * 16,
            1,
            i % 3 ? "#287ed5" : cyan,
            i % 3 ? 1 : 3,
            t + i,
            5.6,
          );
        c.restore();
        line(
          [
            [0, -320],
            [0, 230],
          ],
          "#62edff64",
          2,
        );
        for (let i = 0; i < 6; i++) {
          ring(168 + i * 9, 1, "#417fd970", 1);
          for (let j = 0; j < 4; j++)
            ring(
              168 + i * 9,
              1,
              i % 2 ? purple : cyan,
              i % 3 ? 1 : 5,
              (j * tau) / 4 + i + t * (i % 2 ? 0.18 : -0.16),
              0.28 + i * 0.05,
            );
        }
        for (let i = 0; i < 120; i++) {
          c.rotate(tau / 120);
          line(
            [
              [215, 0],
              [i % 5 ? 219 : 227, 0],
            ],
            i % 5 ? "#5187ba" : cyan,
          );
        }
        c.save();
        c.rotate(-0.38);
        ring(253, 0.32, "#639dfd99");
        ring(253, 0.32, cyan, 3, t, 0.53);
        c.restore();
        c.translate(0, Math.sin(t * 2) * 6);
        glow(158, boost > now ? "#fff" : "#00deff");
        c.shadowColor = cyan;
        c.shadowBlur = 14;
        const points = Array.from({ length: 6 }, (_, i) => [
          Math.cos(t * 0.35 + (i * tau) / 6) * 92,
          Math.sin(t * 0.35 + (i * tau) / 6) * 34 + 9,
        ]);
        for (const pole of [-143, 143])
          for (let i = 0; i < 6; i++) {
            const a = points[i],
              b = points[(i + 1) % 6];
            if (a[1] + b[1] < 18) continue;
            line(
              [[0, pole], a, b],
              "#b2ffff",
              1.6,
              [
                "#0041caea",
                "#28defbd9",
                "#8160ffe0",
                "#0645a0ef",
                "#00b9eacc",
                "#3216aedb",
              ][(i + (pole > 0 ? 2 : 0)) % 6],
            );
          }
        line(
          [
            [0, -143],
            [0, 143],
          ],
          "#ffffff99",
          2,
        );
        glow(60, "#fff");
        c.restore();
      } else {
        const held = (a: string, b: string) =>
          Number(keys.has(a) || keys.has(b));
        let dx = held("d", "arrowright") - held("a", "arrowleft"),
          dy = held("s", "arrowdown") - held("w", "arrowup");
        if (dx || dy) target.current = [];
        else if (target.current.length) {
          dx = ((target.current[0] - x) * w) / 100;
          dy = ((target.current[1] - y) * h) / 100;
          if (Math.hypot(dx, dy) < 5) {
            target.current = [];
            dx = dy = 0;
          }
        }
        const speed = (dt * 27000) / (Math.hypot(dx, dy) || 1);
        x = Math.min(98, Math.max(2, x + (dx * speed) / w));
        y = Math.min(96, Math.max(4, y + (dy * speed) / h));
        let next = 0;
        ports.forEach(([a, b], i) => {
          const px = (a * w) / 100,
            py = (b * h) / 100;
          if (Math.hypot(px - (x * w) / 100, py - (y * h) / 100) < 62)
            next = i + 1;
          line(
            [
              [w / 2, h / 2],
              [px, py],
            ],
            "#4bbfff55",
            2,
          );
          c.save();
          c.translate(px, py);
          const tint = [cyan, purple, "#ffae56", "#57ffc0"][i];
          const size = Math.min(1.4, w / 720, h / 480);
          c.scale(size, size);
          glow(110, tint + "55");
          for (const depth of [14, 7, 0]) {
            const platform = Array.from({ length: 6 }, (_, j) => [
              Math.cos((j * tau) / 6) * 68,
              Math.sin((j * tau) / 6) * 34 + depth,
            ]);
            line(
              platform,
              depth ? tint + "88" : tint,
              1.4,
              depth ? "#09112c" : "#142454",
            );
          }
          for (let j = 0; j < 4; j++)
            ring(35 + j * 5, 0.44, j % 2 ? purple : tint, 2, t + j, 5.3);
          c.translate(0, -21 + Math.sin(t * 2 + i) * 4);
          glow(52, tint + "88");
          line(
            [
              [-18, 0],
              [0, -27],
              [18, 0],
              [0, 19],
            ],
            tint,
            2,
            tint + "65",
          );
          line(
            [
              [0, -27],
              [18, 0],
              [0, 19],
            ],
            "white",
            1,
            "#09152b99",
          );
          line(
            [
              [-18, 0],
              [0, 6],
              [18, 0],
            ],
            "white",
          );
          c.restore();
        });
        if (next !== active) {
          if (active !== -1 && next) onArrival(next);
          active = next;
          setNear(next);
          if (next) play();
        }
        c.save();
        c.translate((x * w) / 100, (y * h) / 100);
        glow(38, cyan);
        line(
          [
            [-21, -9],
            [0, -3],
            [21, -9],
            [12, 7],
            [0, 13],
            [-12, 7],
          ],
          cyan,
          2,
          "#102462",
        );
        ring(5, 1, "white", 4);
        c.restore();
      }
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    el.onclick = (e) => {
      if (boot) {
        boost = performance.now() + 550;
        play([262, 392, 523, 784]);
      } else target.current = [(e.offsetX / w) * 100, (e.offsetY / h) * 100];
    };
    return () => {
      obs.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
    };
  }, [boot]);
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
  }, [near, go]);
  return (
    <>
      <canvas ref={ref} />
      {!boot &&
        ports.map(([a, b], i) => (
          <button
            className="portal"
            key={i}
            style={{ left: a + "%", top: b + "%" }}
            aria-pressed={near === i + 1}
            onClick={() => {
              if (near === i + 1) go(i + 1);
              else target.current = [a, b];
            }}
          >
            {near === i + 1 ? "[E] Enter" : "0" + (i + 2)} · {zones[i + 1]}
          </button>
        ))}
      {near > 0 && (
        <button className="hail" onClick={() => go(near)}>
          Relay 0{near + 1} /{" "}
          {
            [
              "Trace my engineering journey",
              "Equip a class",
              "Inspect a shipped product",
              "Send a mission brief",
            ][near - 1]
          }{" "}
          →
        </button>
      )}
    </>
  );
}
