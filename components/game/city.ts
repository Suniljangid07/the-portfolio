import * as T from "three";
import { runner } from "./runner";
import { avenue } from "./avenue";
export function buildCity(boot: boolean) {
  const scene = new T.Scene(),
    avatar = runner();
  scene.add(avatar.root);
  scene.add(new T.HemisphereLight(0xffddff, 0x8677fa, 1.65));
  const rim = new T.DirectionalLight(0xff9966, 6);
  rim.position.set(-4, 3, -6);
  scene.add(rim);
  const edge = new T.DirectionalLight(0x66cbff, 2.6);
  edge.position.set(6, 1, 2);
  scene.add(edge);
  const matrix = new T.Object3D();
  const batches = [[], []] as [
    Array<[T.Matrix4, number]>,
    Array<[T.Matrix4, number]>,
  ];
  function block(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    lit = false,
    angle = 0,
  ) {
    matrix.position.set(x, y, z);
    matrix.scale.set(w, h, d);
    matrix.rotation.y = angle;
    matrix.updateMatrix();
    batches[+lit].push([matrix.matrix.clone(), color]);
  }
  const night = 0x11142a,
    panel = 0x252b42;
  const maps = boot ? [] : avenue(scene, block);
  if (boot) {
    const extent = 6;
    for (let i = -extent; i <= extent; i++)
      for (let j = -1; j <= 4; j++) {
        block(
          i,
          -0.13,
          j,
          0.986,
          0.25,
          0.985,
          (i + j) % 3 ? 0x27273b : 0x33334c,
        );
        if ((j + i) % 4 === 0)
          block(i + 0.33, 0.002, j + 0.41, 0.18, 0.012, 0.014, 0x7886a6);
      }

    for (let i = -6; i < 7; i++) {
      block(i, 0.04, -1.45, 0.98, 0.09, 0.28, night);
      block(i, 0.086, -1.42, 0.63, 0.012, 0.045, 0xffaa44, true);
      if (i < 0 || i >= 3) {
        block(i, 0.42, -1.51, 0.074, 0.85, 0.085, night);
        for (const y of [0.31, 0.76])
          block(i + 0.5, y, -1.51, 1, 0.04, 0.055, night);
      }
    }
    for (const x of [-1, 3.4])
      for (let j = 0; j < 4; j++) {
        block(x, 0.2 + j * 0.4, -0.54, 0.59, 0.39, 0.75, panel);
        block(x, 0.32 + j * 0.4, -0.15, 0.5, 0.024, 0.02, 0xff6542, true);
      }
  }
  batches.forEach((items, i) => {
    const mesh = new T.InstancedMesh(
      new T.BoxGeometry(),
      i
        ? new T.MeshBasicMaterial()
        : new T.MeshStandardMaterial({ roughness: 0.69, metalness: 0.38 }),
      items.length,
    );
    items.forEach(([m, color], j) => {
      mesh.setMatrixAt(j, m);
      mesh.setColorAt(j, new T.Color(color));
    });
    scene.add(mesh);
  });
  const shadow = new T.Mesh(
    new T.CircleGeometry(1, 32),
    new T.MeshBasicMaterial({
      color: 0x02030b,
      opacity: 0.76,
      transparent: true,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(0.56, 0.35, 1);
  shadow.position.y = 0.028;
  avatar.root.add(shadow);
  const particles = new T.BufferGeometry();
  particles.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      Array.from(
        { length: 1050 },
        (_, i) => Math.sin(i * 372.13) * [16, 6, 12][i % 3],
      ),
      3,
    ),
  );
  const dust = new T.Points(
    particles,
    new T.PointsMaterial({ color: 0xffb765, size: 0.021 }),
  );
  scene.add(dust);
  return { scene, avatar, maps, dust };
}
