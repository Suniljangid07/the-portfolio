import { gardenFloor } from "./garden-floor";
import * as T from "three";
import { runner } from "./runner";
import { skillCategories } from "@/lib/data";

export const colors = [
  "#45eddf",
  "#ffbc55",
  "#bd99ff",
  "#ff74ac",
  "#77bbff",
  "#d2ff66",
];
export const trees = [
  [-13, 30],
  [15, 24],
  [-22, -4],
  [16, -12],
  [-12, -40],
  [21, -46],
];
const V = T.Vector3;
export function orchard() {
  const scene = new T.Scene(),
    avatar = runner();
  scene.add(avatar.root);
  scene.fog = new T.FogExp2(0x8474af, 0.015);
  scene.add(new T.HemisphereLight(0xffede4, 0x8f8acb, 1.6));
  const sun = new T.DirectionalLight(0xffdb90, 2.1);
  sun.position.set(-8, 14, 5);
  scene.add(sun);
  const rim = new T.DirectionalLight(0x66eaff, 1.8);
  rim.position.set(4, 5, -9);
  scene.add(rim);
  let seed = 3452;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // The sky is a fixed-distance panorama, independent of player translation.
  const skyMap = document.createElement("canvas");
  skyMap.width = 4096;
  skyMap.height = 1024;
  const sky = skyMap.getContext("2d")!;
  const grad = sky.createLinearGradient(0, 0, 0, 580);
  ["#080e26", "#161a4c", "#473578", "#c26591", "#ffb374", "#76508b"].forEach(
    (v, i) => grad.addColorStop(i / 5, v),
  );
  sky.fillStyle = grad;
  sky.fillRect(0, 0, 4096, 1024);
  for (let i = 0; i < 3100; i++) {
    sky.fillStyle = "#fffd";
    sky.fillRect(rand() * 4096, rand() * 415, rand() * 2, 1.5);
  }
  const glow = sky.createRadialGradient(1024, 408, 27, 1024, 408, 232);
  glow.addColorStop(0, "#fff3ab");
  glow.addColorStop(1, "transparent");
  sky.fillStyle = glow;
  sky.fillRect(780, 150, 500, 500);
  sky.fillStyle = "#fff1b9";
  sky.beginPath();
  // Compensate for the panorama's horizontal compression on the sky sphere.
  sky.ellipse(1024, 408, 69, 33, 0, 0, Math.PI * 2);
  sky.fill();
  for (let k = 0; k < 4; k++) {
    sky.fillStyle = ["#9a618b", "#624b85", "#403669", "#272952"][k];
    sky.beginPath();
    sky.moveTo(0, 700);
    for (let i = 0; i <= 4096; i += 8) {
      const t = (i * Math.PI) / 2048;
      sky.lineTo(
        i,
        447 +
          24 * k +
          Math.sin(t * 14 + k) * 25 +
          Math.sin(t * 33 + k) * 13 +
          rand() * 10,
      );
    }
    sky.lineTo(4096, 700);
    sky.fill();
  }
  const panorama = new T.CanvasTexture(skyMap);
  const dome = new T.Mesh(
    new T.SphereGeometry(165, 64, 40),
    new T.MeshBasicMaterial({
      map: panorama,
      side: T.BackSide,
      fog: false,
      depthWrite: false,
    }),
  );
  panorama.colorSpace = T.SRGBColorSpace;
  dome.rotation.y = Math.PI;
  dome.renderOrder = -1;
  scene.add(dome);
  const map = document.createElement("canvas");
  map.width = map.height = 2048;
  const c = map.getContext("2d")!;
  c.translate(1024, 1024);
  c.scale(12.8, 12.8);
  c.fillStyle = "#286952";
  c.fillRect(-80, -80, 160, 160);
  for (let i = 0; i < 28000; i++) {
    c.fillStyle = i % 2 ? "#81bd5820" : "#0a435526";
    c.beginPath();
    c.ellipse(
      rand() * 160 - 80,
      rand() * 160 - 80,
      rand() * 1.6,
      rand() * 0.59,
      rand(),
      0,
      7,
    );
    c.fill();
  }
  const path = (z: number) => Math.sin((z - 47) * 0.135) * 3;
  c.lineCap = "round";
  for (const [width, tint] of [
    [6.1, "#42794c"],
    [5.6, "#9b8955"],
    [5.4, "#d4aa69"],
    [5.15, "#ad7958"],
  ] as const) {
    c.strokeStyle = tint;
    c.lineWidth = width;
    c.beginPath();
    for (let z = -63; z < 60; z += 0.25) c.lineTo(path(z), z);
    c.stroke();
    for (const [x, z] of trees) {
      c.lineWidth = width * 0.68;
      c.beginPath();
      c.moveTo(path(z + 10), z + 10);
      c.bezierCurveTo(x * 0.5, z + 9, x * 0.6, z + 3, x, z + 3);
      c.stroke();
      c.beginPath();
      c.arc(x, z, 5, 0, 7);
      c.stroke();
    }
  }
  function shade(x: number, z: number, r: number) {
    const g = c.createRadialGradient(x, z, 0, x, z, r);
    g.addColorStop(0, "#071222dd");
    g.addColorStop(0.63, "#0e193867");
    g.addColorStop(1, "transparent");
    c.fillStyle = g;
    c.fillRect(x - r, z - r, r * 2, r * 2);
  }
  const batches = [
    new T.CylinderGeometry(0.75, 1, 1, 8),
    new T.OctahedronGeometry(),
    new T.IcosahedronGeometry(1),
    new T.CylinderGeometry(1, 1, 1, 6),
    new T.ConeGeometry(1, 1, 7),
  ];
  const parts = batches.map(() => [] as [T.Matrix4, T.Color][]);
  const obj = new T.Object3D(),
    up = new V(0, 1, 0);
  function add(
    index: number,
    pos: T.Vector3,
    size: T.Vector3,
    color: T.ColorRepresentation,
    dir?: T.Vector3,
  ) {
    obj.position.copy(pos);
    obj.scale.copy(size);
    if (dir) obj.quaternion.setFromUnitVectors(up, dir.clone().normalize());
    else obj.rotation.set(0, rand() * 6, 0);
    obj.updateMatrix();
    parts[index].push([obj.matrix.clone(), new T.Color(color)]);
  }
  function wood(
    a: T.Vector3,
    b: T.Vector3,
    r: number,
    tint = 0x61342c,
    neon = false,
  ) {
    const dir = b.clone().sub(a);
    add(
      neon ? 3 : 0,
      a.clone().lerp(b, 0.5),
      new V(r, dir.length() + r * 0.32, r),
      tint,
      dir,
    );
  }
  const tags: { point: T.Vector3; tree: number; skill: number }[] = [];
  const buds = [0x42cf9e, 0xffa42d, 0xb28afb, 0xff639b, 0x5cb0fb, 0xbeec5b];
  trees.forEach(([x, z], i) => {
    const base = new V(x, 0, z),
      color = new T.Color(colors[i]);
    shade(x, z, 8);
    // Project soft, broken patches of shade along the garden light direction.
    for (let k = 0; k < 180; k++) {
      const angle = rand() * Math.PI * 2,
        r = Math.sqrt(rand()) * 5.75;
      const px = x + Math.cos(angle) * r + 2.4,
        pz = z + Math.sin(angle) * r - 1.5;
      c.fillStyle = k % 4 ? "#0d142416" : "#10122f28";
      c.beginPath();
      c.ellipse(px, pz, 0.3 + rand() * 1.1, 0.24 + rand() * 0.8, angle, 0, 7);
      c.fill();
    }
    shade(x, z, 2.2);
    const trunk = (y: number) =>
      new V(x + 0.38 * Math.sin(y * 0.72), y * 0.86, z + 0.28 * Math.sin(y));
    for (let j = 0; j < 12; j++) {
      wood(trunk(j), trunk(j + 1), 1.05 - 0.074 * j);
      if (j < 9)
        wood(
          trunk(0.9),
          new V(x + Math.cos(j * 2.4) * 2.7, 0.03, z + Math.sin(j * 2.4) * 2.7),
          0.35,
        );
    }
    const neon = new T.MeshBasicMaterial({ color });
    const ring = new T.Mesh(new T.TorusGeometry(2.95, 0.045, 6, 64), neon);
    ring.rotation.x = Math.PI / 2;
    ring.position.copy(base);
    ring.position.y = 0.06;
    scene.add(ring);
    function leaves(center: T.Vector3, n: number, r: number) {
      for (let j = 0; j < n; j++) {
        const a = rand() * 6.28,
          d = rand() * r;
        const dir = new V(Math.cos(a), rand() * 0.9 - 0.2, Math.sin(a));
        add(
          1,
          center.clone().addScaledVector(dir, d),
          new V(0.13 + rand() * 0.17, 0.34 + rand() * 0.54, 0.14),
          new T.Color(buds[i]).multiplyScalar(0.45 + rand() * 0.85),
          dir,
        );
      }
    }
    leaves(trunk(11.8), 95, 1.55);
    const count = skillCategories[i].skills.length;
    skillCategories[i].skills.forEach((_, j) => {
      // Golden-angle spacing separates the hanging plaques around the trunk.
      const a = j * 2.39996 + 0.36 * i,
        f = j / (count - 1),
        r = 6.9 - f * 2.65;
      const radial = new V(Math.sin(a), 0, Math.cos(a)),
        side = new V(radial.z, 0, -radial.x);
      const origin = trunk(1.65 + 6.6 * f);
      const elbow = origin
        .clone()
        .addScaledVector(radial, r * 0.43)
        .addScaledVector(side, 0.65);
      elbow.y += 1.45;
      const fork = base.clone().addScaledVector(radial, r * 0.78);
      fork.y = 3.94 + f * 5.22;
      const tip = base.clone().addScaledVector(radial, r);
      tip.y = fork.y + 0.52;
      wood(origin, elbow, 0.34 - f * 0.14);
      wood(elbow, fork, 0.225 - f * 0.08);
      wood(fork, tip, 0.14);
      for (const s of [-1, 1]) {
        const twig = fork
          .clone()
          .addScaledVector(side, s * 1.13)
          .addScaledVector(radial, 0.51);
        twig.y += 1.04;
        wood(fork, twig, 0.082);
        leaves(twig, 29, 0.86);
      }
      leaves(tip.clone().addScaledVector(up, 0.25), 14, 0.57);
      const point = tip.clone().addScaledVector(up, -1.28);
      wood(tip, point, 0.027, color.getHex(), true);
      add(3, point, new V(0.11, 0.16, 0.11), color);
      tags.push({ point, tree: i, skill: j });
    });
  });
  for (let i = 0; i < 980; i++) {
    const a = rand() * 6.28,
      r = 55 + rand() * 38,
      x = r * Math.cos(a),
      z = r * Math.sin(a) * 1.24,
      h = 4 + rand() * 17;
    wood(new V(x, 0, z), new V(x, h * 0.7, z), 0.4);
    for (let j = 0; j < 3; j++)
      add(
        4,
        new V(x, h * (0.4 + j * 0.21), z),
        new V(3 - j * 0.6, h * 0.59, 3 - j * 0.6),
        0x134644,
      );
  }
  for (let i = 0; i < 6600; i++) {
    const x = rand() * 110 - 55,
      z = rand() * 132 - 66;
    if (
      Math.abs(x - path(z)) < 3 ||
      trees.some(
        ([a, b]) =>
          Math.hypot(x - a, z - b) < 7 ||
          (Math.sign(x) === Math.sign(a) &&
            Math.abs(x) < Math.abs(a) &&
            z > b &&
            z < b + 12),
      )
    )
      continue;
    const r = 0.055 + rand() * 0.23;
    shade(x, z, r * 1.65);
    if (i % 5 === 0)
      add(2, new V(x, 0.04, z), new V(r, r * 0.67, r * 0.85), 0x665f53);
    else
      for (let j = -1; j <= 1; j++)
        add(
          1,
          new V(x + j * r * 0.37, r * 0.52, z),
          new V(0.047, r, 0.04),
          i % 9 === 0 ? 0xff94a9 : 0x58b657,
          new V(0.58 * j, 1, rand() - 0.5),
        );
  }
  for (let j = -60; j < 60; j += 2)
    for (const s of [-1, 1]) {
      if (trees.some(([, z]) => Math.abs(j - z - 10) < 3)) continue;
      add(
        3,
        new V(path(j) + 3 * s, 0.12, j),
        new V(0.065, 0.13, 0.065),
        0x7dffff,
      );
    }
  batches.forEach((geo, i) => {
    const mesh = new T.InstancedMesh(
      geo,
      i === 3 ? new T.MeshBasicMaterial() : new T.MeshLambertMaterial(),
      parts[i].length,
    );
    parts[i].forEach(([matrix, color], k) => {
      mesh.setMatrixAt(k, matrix);
      mesh.setColorAt(k, color);
    });
    scene.add(mesh);
  });
  const texture = gardenFloor(map, scene, rand);
  const shadow = new T.Mesh(
    new T.CircleGeometry(0.56, 32),
    new T.MeshBasicMaterial({
      color: 0x1a1228,
      transparent: true,
      opacity: 0.47,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.018;
  avatar.root.add(shadow);
  const sparks = new T.BufferGeometry();
  sparks.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      Array.from(
        { length: 3000 },
        (_, i) => (rand() - 0.5) * [88, 8, 125][i % 3],
      ),
      3,
    ),
  );
  const pollen = new T.Points(
    sparks,
    new T.PointsMaterial({ color: 0xffe897, size: 0.07 }),
  );
  scene.add(pollen);
  return { scene, avatar, tags, pollen, texture, dome, panorama };
}
