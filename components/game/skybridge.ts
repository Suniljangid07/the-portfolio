import * as T from "three";
import { runner } from "./runner";

// The scenery moves in three depth layers. One world unit is one archive stop.
export function skybridge(
  sky: HTMLCanvasElement,
  bridge: HTMLCanvasElement,
  hero: HTMLCanvasElement,
  strip: HTMLDivElement,
) {
  const bg = sky.getContext("2d")!,
    ctx = bridge.getContext("2d")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const actor = runner(),
    scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1.65, 1.65, 1.25, -1.25, 0.1, 50);
  const renderer = hero.getContext("webgl2", { alpha: true, antialias: true })
    ? new T.WebGLRenderer({ canvas: hero, alpha: true, antialias: true })
    : null;
  camera.position.set(0, 1.3, 7);
  camera.lookAt(0, 1, 0);
  scene.add(actor.root, new T.HemisphereLight(0xffefff, 0x9faaff, 2.1));
  const light = new T.DirectionalLight(0x71faff, 3.7);
  light.position.set(-4, 4, 3);
  scene.add(light);
  const rim = new T.DirectionalLight(0xff7d32, 4);
  rim.position.set(5, 3, -5);
  scene.add(rim);
  let w = 1,
    h = 1,
    deck = 1,
    span = 1,
    seed = 0,
    last = -1;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function resize() {
    w = sky.clientWidth;
    h = sky.clientHeight;
    deck = h * 0.817;
    span = Math.max(w * 1.05, 680);
    const d = Math.min(devicePixelRatio, 1.6);
    for (const canvas of [sky, bridge]) {
      canvas.width = Math.round(w * d);
      canvas.height = Math.round(h * d);
      canvas.getContext("2d")!.scale(d, d);
    }
    renderer?.setSize(
      Math.round(hero.clientWidth * d),
      Math.round(hero.clientHeight * d),
      false,
    );
    strip.style.setProperty("--span", span + "px");
    last = -1;
    seed = 42;
    const gradient = bg.createLinearGradient(0, 0, 0, h);
    ["#05081c", "#11183f", "#313575", "#a15d91", "#f5a16b", "#312441"].forEach(
      (tone, i) => gradient.addColorStop(i / 5, tone),
    );
    bg.fillStyle = gradient;
    bg.fillRect(0, 0, w, h);
    for (let i = 0; i < 1250; i++) {
      bg.fillStyle = i % 9 ? "#adcaff85" : "#ffffff";
      bg.fillRect(random() * w, random() * h * 0.69, i % 9 ? 1 : 2, 1.4);
    }
    const cx = w * 0.83,
      cy = h * 0.42,
      r = Math.min(w * 0.235, h * 0.35);
    const glow = bg.createRadialGradient(cx, cy, r * 0.38, cx, cy, r * 1.46);
    glow.addColorStop(0, "#69defe");
    glow.addColorStop(0.64, "#418dff75");
    glow.addColorStop(1, "transparent");
    bg.fillStyle = glow;
    bg.fillRect(0, 0, w, h);
    bg.save();
    bg.beginPath();
    bg.arc(cx, cy, r, 0, Math.PI * 2);
    bg.clip();
    const planet = bg.createRadialGradient(
      cx - r * 0.39,
      cy + r * 0.18,
      r * 0.35,
      cx,
      cy,
      r,
    );
    ["#111332", "#283269", "#435fb2", "#77afff", "#c5faff"].forEach((v, i) =>
      planet.addColorStop([0, 0.55, 0.83, 0.97, 1][i], v),
    );
    bg.fillStyle = planet;
    bg.fillRect(cx - r, cy - r, r * 2, r * 2);
    bg.translate(cx, cy);
    bg.rotate(-0.37);
    for (let k = 0; k < 430; k++) {
      bg.fillStyle = k % 3 ? "#aaddff0a" : "#09052c12";
      bg.fillRect(
        (random() - 1) * 2 * r,
        (random() - 0.5) * 2 * r,
        random() * 3 * r,
        random() * r * 0.04,
      );
    }
    bg.restore();
    for (let j = 0; j < 25; j++) {
      bg.beginPath();
      bg.ellipse(
        cx,
        cy,
        r * (1.33 + j * 0.017),
        r * (0.18 + j * 0.006),
        -0.37,
        0,
        Math.PI,
      );
      bg.lineWidth = j % 5 ? 1 : 2;
      bg.strokeStyle = j % 5 ? "#8ac3ff35" : "#f6e1ff99";
      bg.stroke();
    }
    for (let i = 0; i < 22; i++) {
      const x = random() * w,
        y = random() * h * 0.48;
      bg.fillStyle = "#e7fdff";
      bg.fillRect(x, y, 2, 2);
      bg.strokeStyle = "#a0e9ff40";
      bg.beginPath();
      bg.moveTo(x, y);
      bg.lineTo(x - 32, y + 9);
      bg.stroke();
    }
  }
  const obs = new ResizeObserver(resize);
  obs.observe(sky);
  resize();
  function draw(
    progress: number,
    direction: number,
    t: number,
    moving: boolean,
  ) {
    const x =
      w * 0.5 + Math.sin(progress * Math.PI * 2) * Math.min(52, w * 0.08) * -1;
    hero.style.left = x + "px";
    if (progress !== last) {
      last = progress;
      strip.style.transform = "translate3d(" + span * progress + "px,0,0)";
      sky.style.transform = "translateX(" + (progress - 1) * 2 + "%)";
      ctx.clearRect(0, 0, w, h);
      function rect(a: number, b: number, c: number, d: number, color: string) {
        ctx.fillStyle = color;
        ctx.fillRect(a, b, c, d);
      }
      for (let level = 0; level < 3; level++) {
        seed = 210 + level;
        for (let a = -span * 1.4; a < w + 100; a += 38 + level * 20) {
          const px = a + progress * span * (level + 1) * 0.18,
            wide = 29 + random() * 29 + level * 18,
            top = h * (0.74 + level * 0.05 - random() * 0.25);
          const tone = ["#443863", "#28264c", "#101833"][level];
          rect(px, top, wide, h - top, tone);
          rect(px + 6, top - 9, wide * 0.48, 10, tone);
          rect(px + 10, top - 39, 1.7, 40, tone);
          rect(px + 10, top - 39, 2, 3, "#ffa164");
          for (let j = 0; j < 14; j++)
            rect(
              px + random() * wide * 0.8,
              top + random() * h * 0.24,
              random() * 9 + 1,
              2,
              j % 3 ? "#86e6fc54" : "#f58d65a1",
            );
        }
      }
      // Power pylons, cables, and lit station supports.
      const rail = deck - h * 0.064;
      for (let k = -3; k <= 1; k++) {
        const px = w / 2 + (k + 0.5 + progress) * span;
        const top = h * 0.21;
        for (const side of [-1, 1]) {
          rect(px + side * 15 - 6, top, 12, h, "#0b1026");
          rect(px + side * 15 - 3, top, 3, h * 0.42, "#476395");
          ctx.beginPath();
          ctx.moveTo(px, top + 23);
          ctx.quadraticCurveTo(
            px + side * span * 0.25,
            h * 0.55,
            px + side * span * 0.5,
            h * 0.44,
          );
          ctx.strokeStyle = "#121832";
          ctx.lineWidth = 3;
          ctx.stroke();
        }
        for (let j = 0; j < 14; j++)
          rect(px - 24, top + j * 32, 48, 7, "#131730");
        rect(px - 5, top - 65, 10, 70, "#18203d");
        rect(px - 3, top - 65, 6, 10, "#fa6246");
      }
      const start = (progress * span) % 92;
      for (let a = start - 92; a < w; a += 92) {
        rect(a, rail, 5, deck - rail, "#0a1023");
        rect(a + 1, rail, 2, deck - rail, "#52718a");
        rect(a, deck, 91, h, "#10172a");
        rect(a, deck + 5, 89, 9, "#31405a");
        rect(a + 12, deck + 20, 61, 5, "#070c1b");
        rect(a + 24, deck + 21, 35, 2, "#ffbd55");
      }
      rect(0, rail, w, 5, "#0c1326");
      rect(0, rail, w, 1, "#85dffc");
      rect(0, deck - 4, w, 4, "#081728");
      rect(0, deck - 3, w, 2, "#69ebff");
      for (let i = 0; i < 3; i++) {
        const center = w / 2 + (progress - i) * span,
          ink = ["#48ecff", "#d4a6ff", "#ffbf5c"][i];
        for (const side of [-1, 1]) {
          const a = center + side * Math.min(w * 0.32, 310);
          rect(a - 8, h * 0.4, 16, deck - h * 0.4, "#131b33");
          rect(a - 2, h * 0.4, 4, deck - h * 0.4, ink);
          rect(a - 22, deck - 17, 44, 13, "#121933");
          rect(a - 15, deck - 13, 30, 3, ink);
        }
      }
      ctx.beginPath();
      ctx.ellipse(x, deck - 4, h * 0.045, 5, 0, 0, 7);
      ctx.fillStyle = "#030512bb";
      ctx.fill();
      if (!renderer) {
        rect(x - 6, deck - 36, 12, 32, "#ffbd55");
        rect(x - 9, deck - 46, 18, 14, "#57f4ff");
      }
    }
    actor.root.rotation.y = direction * (moving ? 1.18 : 0.36);
    actor.animate(reduced ? 0 : t, moving && !reduced);
    renderer?.render(scene, camera);
  }
  return {
    draw,
    dispose() {
      obs.disconnect();
      scene.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose();
          o.material.dispose();
        }
      });
      renderer?.dispose();
    },
  };
}
