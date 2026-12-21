import * as T from "three";
import { zones } from "@/lib/useGameStore";

export const taxis = [
  [6, -10],
  [-6, -27],
  [6, -43],
  [-6, -67],
  [6, 11],
];
export const districts = [
  [-11, -14],
  [11, -20],
  [-11, -46],
  [0, -85],
];
const neon = [0xff973e, 0x33f7ff, 0xff397c, 0x46ffb9];
type Block = (
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color: number,
  lit?: boolean,
  angle?: number,
) => void;

export function avenue(scene: T.Scene, block: Block) {
  scene.fog = new T.FogExp2(0x553b73, 0.009);
  let seed = 175;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const dark = 0x0a1027,
    steel = 0x222842;
  const maps: T.Texture[] = [];
  function screen(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    angle: number,
    paint: (c: CanvasRenderingContext2D) => void,
  ) {
    const el = document.createElement("canvas");
    el.width = 512;
    el.height = Math.max(64, Math.min(1024, Math.round((512 * h) / w)));
    const ctx = el.getContext("2d")!;
    ctx.scale(1, el.height / 512);
    paint(ctx);
    const map = new T.CanvasTexture(el);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    maps.push(map);
    const mesh = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map }),
    );
    mesh.rotation.y = angle;
    mesh.position.set(x, y, z);
    scene.add(mesh);
  }
  const hex = (color: number) => "#" + color.toString(16).padStart(6, "0");
  function sign(name: string, color: number, invert = false) {
    return (c: CanvasRenderingContext2D) => {
      c.fillStyle = invert ? hex(color) : "#090e22";
      c.fillRect(0, 0, 512, 512);
      c.fillStyle = invert ? "#060821" : hex(color);
      c.fillRect(0, 0, 512, 13);
      c.fillRect(0, 499, 512, 13);
      c.textAlign = "center";
      c.font = "900 325px Arial";
      c.fillText(name.toUpperCase(), 256, 370, 470);
    };
  }
  function poster(i: number) {
    return (c: CanvasRenderingContext2D) => {
      const hue = hex(neon[i]),
        g = c.createLinearGradient(0, 0, 120, 512);
      g.addColorStop(0, "#150e46");
      g.addColorStop(0.66, hue);
      g.addColorStop(1, "#12162d");
      c.fillStyle = g;
      c.fillRect(0, 0, 512, 512);
      c.textAlign = "center";
      c.fillStyle = "#fff";
      c.font = "bold 22px monospace";
      c.fillText("SUNIL OS    //    SECTOR 0" + (i + 2), 256, 36);
      c.save();
      c.translate(256, 196);
      c.scale(1, 0.77);
      c.strokeStyle = "#ffffff99";
      c.lineWidth = 2;
      for (let j = 0; j < 3; j++) {
        c.beginPath();
        c.arc(0, 0, 163 + j * 16, 0, 7);
        c.stroke();
      }
      if (i === 0) {
        c.fillStyle = "#fff3ae";
        c.beginPath();
        c.arc(0, 0, 145, 0, 7);
        c.fill();
        for (let j = 0; j < 10; j++) {
          c.fillStyle = hue;
          c.fillRect(-155, j * 14, 310, 3 + j);
        }
        for (let j = -10; j <= 10; j++) {
          const height = rand() * 118;
          c.fillStyle = "#22113f";
          c.fillRect(j * 25, 140 - height, 24, height + 68);
        }
      } else if (i === 2) {
        for (const side of [-1, 1]) {
          c.save();
          c.scale(side, 1);
          c.fillStyle = "#190b36";
          c.beginPath();
          c.moveTo(0, -90);
          c.lineTo(158, -180);
          c.lineTo(111, 65);
          c.lineTo(0, 160);
          c.fill();
          c.fillStyle = "#fff";
          c.beginPath();
          c.moveTo(13, 5);
          c.lineTo(103, -36);
          c.lineTo(73, 22);
          c.lineTo(13, 41);
          c.fill();
          c.restore();
        }
      } else {
        for (let j = 0; j < 15; j++) {
          c.rotate(0.13);
          c.strokeStyle = j % 3 ? "#ffffffcc" : "#100d36";
          c.lineWidth = 4;
          c.beginPath();
          if (i === 1) c.rect(-102, -102, 204, 204);
          else c.ellipse(0, 0, 157, 36 + j * 3, 0, 0, 7);
          c.stroke();
        }
      }
      c.restore();
      c.fillStyle = "#080e24";
      c.fillRect(0, 354, 512, 158);
      c.fillStyle = hue;
      c.font = "italic 1000 88px Arial";
      c.fillText(
        zones[i + 1].toUpperCase(),
        256,
        443,
        470,
      );
      c.font = "bold 20px monospace";
      c.fillStyle = "#ffffff";
      c.fillText(
        [
          "THE SIGNAL FORGE",
          "EQUIP YOUR CLASS",
          "SIX LIVE TARGETS",
          "OPEN FREQUENCY",
        ][i],
        256,
        487,
      );
      c.fillStyle = "#080c2333";
      for (let j = 0; j < 512; j += 3) c.fillRect(0, j, 512, 1);
    };
  }
  // Street texture includes longitudinal reflections broken up by asphalt grain.
  const road = document.createElement("canvas");
  road.width = 768;
  road.height = 4096;
  const c = road.getContext("2d")!;
  c.fillStyle = "#171832";
  c.fillRect(0, 0, 768, 4096);
  c.globalCompositeOperation = "lighter";
  districts.forEach(([x, z], i) => {
    const y = (z + 100) * 32;
    for (let k = 0; k < 5000; k++) {
      c.fillStyle = hex(neon[i]) + "18";
      c.fillRect(
        384 + x * 17 + (rand() + rand() - 1) * 237,
        y + rand() * 790 - 70,
        rand() * 32,
        rand() * 3,
      );
    }
  });
  c.globalCompositeOperation = "source-over";
  for (let j = 0; j < 105000; j++) {
    c.fillStyle = j % 2 ? "#0608194d" : "#b9ddff18";
    c.fillRect(rand() * 768, rand() * 4096, rand() * 7, rand() * 2);
  }
  const asphalt = new T.CanvasTexture(road);
  asphalt.colorSpace = T.SRGBColorSpace;
  asphalt.anisotropy = 8;
  maps.push(asphalt);
  const lane = new T.Mesh(
    new T.PlaneGeometry(24, 128),
    new T.MeshBasicMaterial({ map: asphalt }),
  );
  lane.rotation.x = -Math.PI / 2;
  lane.position.z = -36;
  scene.add(lane);
  for (const s of [-1, 1]) {
    block(s * 0.13, 0.01, -36, 0.075, 0.01, 126, 0xfcb64a, true);
    for (let z = -94; z < 24; z += 4)
      block(3.9 * s, 0.011, z, 0.1, 0.012, 1.85, 0xb7bbcc, true);
    for (let z = -96; z < 24; z += 2) {
      block(9.96 * s, 0.03, z, 4.05, 0.11, 1.98, 0x494865);
      block(7.89 * s, 0.06, z, 0.12, 0.15, 1.99, 0x989ab4);
    }
    for (let z = -90; z < 20; z += 16) {
      block(7.97 * s, 2.6, z, 0.12, 5.2, 0.12, dark);
      block(7.3 * s, 5.2, z, 1.5, 0.11, 0.18, steel);
      block(6.78 * s, 5.12, z, 0.72, 0.08, 0.19, 0xffedbb, true);
      block(8 * s, 2.35, z, 0.17, 1.6, 0.17, 0x7eeaff, true);
    }
  }
  for (const z of [-73, -35, -3, 13]) {
    for (let j = -8; j <= 8; j++)
      block(j * 0.9, 0.019, z, 0.51, 0.015, 2.85, 0xc3c0d1, true);
    for (const s of [-1, 1]) {
      block(s * 7.78, 2.55, z, 0.15, 5.1, 0.15, dark);
      block(s * 5.8, 5.1, z, 4, 0.15, 0.15, dark);
      block(s * 4, 4.55, z, 0.47, 1.26, 0.32, 0x141427);
      for (let j = 0; j < 3; j++)
        block(
          s * 4,
          4.91 - j * 0.36,
          z,
          0.24,
          0.21,
          0.35,
          j === (s === 1 ? 2 : 0) ? (j === 0 ? 0xff3042 : 0x2affaf) : 0x432836,
          true,
        );
    }
  }
  function building(
    x: number,
    z: number,
    w: number,
    d: number,
    height: number,
    facade: number,
  ) {
    block(x, height / 2, z, w, height, d, facade);
    block(x, height + 0.18, z, w + 0.42, 0.4, d + 0.42, steel);
    block(x, height + 0.94, z, w * 0.61, 1.5, d * 0.66, dark);
    for (let row = 4; row < height - 0.6; row += 1.55) {
      for (let a = -w / 2 + 0.8; a < w / 2; a += 1.42) {
        const color =
          rand() < 0.56 ? 0x172543 : rand() < 0.45 ? 0xffcb98 : 0x7094db;
        block(x + a, row, z, 0.92, 0.82, d + 0.04, color, true);
      }
      for (let a = -d / 2 + 0.9; a < d / 2; a += 1.47)
        block(
          x,
          row,
          z + a,
          w + 0.04,
          0.8,
          0.92,
          rand() < 0.6 ? 0x182540 : rand() < 0.6 ? 0x71b0da : 0xffbc90,
          true,
        );
    }
  }
  const shops = [
    "Metro",
    "Orbit Coffee",
    "Byte Bank",
    "Nova Hotel",
    "Pixel Arcade",
    "Express",
    "Central Station",
    "Echo Records",
    "City News",
    "Flux Diner",
  ];
  for (const s of [-1, 1]) {
    for (let j = 0; j < 16; j++) {
      const z = 20 - j * 8;
      if (districts.some(([x, b]) => x * s > 0 && Math.abs(z - b) < 10))
        continue;
      const h = 7 + Math.floor(rand() * 9),
        tone = neon[(j + (s + 1)) % neon.length];
      building(s * 16, z, 8, 7.87, h, [0x312235, 0x232b44, 0x422539][j % 3]);
      for (let k = -2; k <= 2; k++)
        block(
          s * 11.96,
          1.36,
          z + k * 1.4,
          0.1,
          2.6,
          1.27,
          k % 2 ? 0xffad68 : 0x226292,
          true,
        );
      block(s * 11.42, 3.1, z, 1.42, 0.17, 7.8, tone, true);
      screen(
        s * 11.88,
        3.87,
        z,
        7.7,
        1.35,
        (-s * Math.PI) / 2,
        sign(shops[(j + (s + 1) * 2) % 10], tone, j % 3 === 0),
      );
      if (j % 2 === 0)
        screen(
          s * 11.8,
          h * 0.5 + 2,
          z,
          6.5,
          h - 5,
          (-s * Math.PI) / 2,
          sign(["NY", "24", "SJ", "AI", "OS"][j % 5], tone, true),
        );
    }
    for (let j = 0; j < 13; j++)
      building(
        s * (26 + rand() * 6),
        19 - j * 10,
        10,
        9,
        18 + rand() * 34,
        dark,
      );
  }
  for (const z of [-100, 27])
    for (let j = -3; j <= 3; j++)
      building(j * 9, z, 8.8, 8, 15 + rand() * 31, steel);
  districts.forEach(([x, z], i) => {
    const s = Math.sign(x),
      tint = neon[i],
      cx = s * 18,
      cz = z - (s ? 0 : 7),
      angle = (-s * Math.PI) / 2;
    const towerHeight = [41, 49, 55, 66][i];
    building(cx, cz, 12, 12, towerHeight, dark);
    for (let j = 0; j < 3; j++)
      block(cx, towerHeight + 1 + j * 2, cz, 10 - j * 3, 2, 10 - j * 3, steel);
    block(cx, towerHeight + 9, cz, 0.15, 12, 0.15, tint, true);
    for (const side of [-1, 1]) {
      block(
        cx + side * 6,
        towerHeight / 2,
        cz + 6,
        0.22,
        towerHeight,
        0.22,
        tint,
        true,
      );
      block(
        cx + side * 6,
        towerHeight / 2,
        cz - 6,
        0.22,
        towerHeight,
        0.22,
        tint,
        true,
      );
    }
    const dx = s ? 1 : 0,
      dz = s ? 0 : 1;
    const front = (
      y: number,
      w: number,
      h: number,
      offset: number,
      color: number,
    ) =>
      block(
        cx - s * offset,
        y,
        cz + dz * offset,
        w,
        h,
        0.21,
        color,
        true,
        angle,
      );
    front(2, 6.3, 4, 6.15, tint);
    front(1.92, 5.7, 3.82, 6.32, 0x0c1431);
    front(1.9, 0.06, 3.8, 6.5, tint);
    block(cx - s * 6.9, 4.16, cz + dz * 6.9, 10, 0.2, 2.1, tint, true, angle);
    screen(
      cx - s * 6.32,
      5.38,
      cz + dz * 6.32,
      11,
      1.84,
      angle,
      sign(zones[i + 1], tint),
    );
    screen(cx - s * 6.25, 13.6, cz + dz * 6.25, 11, 13.8, angle, poster(i));
    if (dx) {
      screen(cx, 14, cz + 6.17, 11.8, 17.8, 0, poster(i));
      screen(cx, 14, cz - 6.17, 11.8, 17.8, Math.PI, poster(i));
      screen(
        cx - s * 6.18,
        23,
        cz,
        11.4,
        2.8,
        angle,
        sign("0" + (i + 2) + " // " + zones[i + 1], tint, true),
      );
    }
    for (let j = 0; j < 3; j++)
      block(
        x - s * j,
        0.105,
        z + dz * j,
        4 - j * 0.6,
        0.04,
        0.24,
        tint,
        true,
        angle,
      );
  });
  for (const [x, z] of taxis) {
    block(x, 0.56, z, 1.93, 0.65, 4.42, 0xfda514, true);
    block(x, 1.16, z, 1.74, 0.67, 2.56, 0x0a1834);
    block(x, 1.54, z, 1.8, 0.13, 2.67, 0xffb420, true);
    block(x, 1.73, z, 0.82, 0.25, 0.32, 0xfff5bf, true);
    for (const s of [-1, 1]) {
      for (const k of [-1, 1])
        block(x + s * 0.92, 0.34, z + k * 1.4, 0.25, 0.63, 0.7, 0x050716);
      block(x + s * 0.63, 0.65, z + 2.23, 0.47, 0.19, 0.08, 0xff3142, true);
      block(x + s * 0.63, 0.65, z - 2.23, 0.47, 0.19, 0.08, 0xfffecf, true);
    }
  }
  return maps;
}
