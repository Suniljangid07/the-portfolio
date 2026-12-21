import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export function runner() {
  const body = new T.Group(),
    root = new T.Group();
  root.add(body);
  const armor = new RoundedBoxGeometry(1, 1, 1, 2, 0.14);
  const black = 0x101124,
    steel = 0x32324e,
    trim = 0x626782,
    amber = 0xff9f16,
    ice = 0x58faff;
  const materials = new Map<number, T.Material>();
  function plate(
    parent: T.Object3D,
    color: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    tilt = 0,
  ) {
    if (!materials.has(color))
      materials.set(
        color,
        color === ice || color === amber
          ? new T.MeshBasicMaterial({ color })
          : new T.MeshStandardMaterial({
              color,
              roughness: 0.56,
              metalness: 0.24,
            }),
      );
    const mesh = new T.Mesh(armor, materials.get(color));
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    mesh.rotation.z = tilt;
    parent.add(mesh);
    return mesh;
  }
  const limbs: T.Group[] = [],
    arms: T.Group[] = [];
  plate(body, black, 0, 1.21, 0, 0.52, 0.65, 0.34);
  plate(body, steel, 0, 1.39, 0, 0.63, 0.38, 0.38);
  plate(body, black, 0, 1.32, 0.19, 0.43, 0.44, 0.14);
  plate(body, steel, 0, 1.32, 0.26, 0.32, 0.38, 0.052);
  for (let i = 0; i < 4; i++)
    plate(
      body,
      i === 0 ? ice : black,
      0,
      1.45 - i * 0.063,
      0.294,
      0.18,
      0.026,
      0.02,
    );
  plate(body, black, 0, 0.97, 0, 0.56, 0.19, 0.36);
  plate(body, trim, 0, 1.05, 0.19, 0.51, 0.033, 0.034);
  for (const s of [-1, 1]) {
    const leg = new T.Group();
    leg.position.set(0.15 * s, 0.94, 0);
    leg.rotation.z = 0.115 * s;
    body.add(leg);
    limbs.push(leg);
    plate(leg, black, 0, -0.24, 0, 0.255, 0.5, 0.31);
    plate(leg, steel, 0.075 * s, -0.24, 0.04, 0.16, 0.32, 0.28);
    plate(leg, black, 0, -0.46, 0, 0.211, 0.23, 0.2);
    plate(leg, steel, 0, -0.65, 0, 0.2, 0.35, 0.225);
    plate(leg, black, 0, -0.81, -0.04, 0.227, 0.2, 0.35);
    plate(leg, trim, 0, -0.904, -0.05, 0.235, 0.05, 0.36);
    plate(leg, ice, 0, -0.8, 0.14, 0.123, 0.017, 0.012);
    plate(leg, black, 0, -0.61, 0.116, 0.16, 0.21, 0.04);
    const arm = new T.Group();
    body.add(arm);
    arms.push(arm);
    arm.position.set(s * 0.35, 1.49, 0);
    arm.rotation.z = s * 0.15;
    plate(arm, black, 0, -0.26, 0, 0.175, 0.56, 0.22);
    plate(
      arm,
      s === 1 ? steel : 0xb84814,
      0,
      -0.065,
      0,
      0.26,
      0.24,
      0.334,
      s * 0.16,
    );
    plate(arm, amber, 0, -0.145, 0.171, 0.19, 0.025, 0.018);
    plate(arm, steel, 0, -0.43, -0.03, 0.21, 0.26, 0.23);
    plate(arm, black, 0, -0.63, -0.065, 0.166, 0.2, 0.19);
    for (let j = 0; j < 3; j++)
      plate(arm, trim, 0, -0.36 - 0.048 * j, 0.09, 0.155, 0.013, 0.016);
    plate(body, black, s * 0.245, 0.985, 0.165, 0.125, 0.18, 0.125);
  }
  const head = new T.Group();
  body.add(head);
  head.position.y = 1.79;
  head.rotation.y = 0.46;
  plate(head, black, 0, 0, 0, 0.383, 0.39, 0.36);
  plate(head, steel, 0, 0.08, 0.01, 0.41, 0.27, 0.394);
  plate(head, black, 0, 0.02, 0, 0.42, 0.115, 0.399);
  plate(head, ice, 0, 0.01, 0.202, 0.25, 0.025, 0.02);
  for (const s of [-1, 1]) {
    plate(head, trim, s * 0.193, -0.016, 0, 0.067, 0.182, 0.16);
    plate(head, black, s * 0.195, 0.155, 0.04, 0.03, 0.282, 0.05, s * -0.12);
    plate(head, ice, s * 0.21, 0.27, 0.04, 0.024, 0.054, 0.03);
  }
  plate(body, 0xbb3419, 0, 1.575, 0, 0.54, 0.15, 0.5, 0.09);
  plate(body, amber, 0, 1.633, 0, 0.526, 0.096, 0.48, -0.09);
  const blade = new T.Group();
  blade.position.set(0.05, 1.28, 0.345);
  blade.rotation.z = -0.78;
  body.add(blade);
  plate(blade, black, 0, -0.31, 0, 0.079, 1.64, 0.075);
  plate(blade, trim, 0, -0.31, 0.042, 0.024, 1.64, 0.01);
  plate(blade, amber, 0, 0.53, 0, 0.19, 0.035, 0.12);
  for (let i = 0; i < 7; i++)
    plate(
      blade,
      i % 2 ? black : trim,
      0,
      0.58 + i * 0.046,
      0,
      0.056,
      0.05,
      0.054,
    );
  const cloth = new T.PlaneGeometry(1, 1, 32, 1);
  const scarf = new T.Mesh(
    cloth,
    new T.MeshBasicMaterial({ color: 0xff521b, side: T.DoubleSide }),
  );
  body.add(scarf);
  scarf.frustumCulled = false;
  return {
    root,
    animate(time: number, moving: boolean) {
      const stride = moving ? Math.sin(time * 12) : 0;
      body.position.y =
        0.01 + Math.abs(stride) * 0.066 + Math.sin(time * 2) * 0.008;
      limbs[0].rotation.x = stride * 0.69;
      limbs[1].rotation.x = -stride * 0.69;
      arms[0].rotation.x = -stride * 0.55;
      arms[1].rotation.x = stride * 0.55;
      const p = cloth.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const u = (i % 33) / 32;
        p.setXYZ(
          i,
          0.16 + u * 1.55,
          1.6 +
            Math.sin(u * 7 - time * 3) * 0.117 * u +
            (i < 33 ? 0.073 : -0.073) * (1 - u * 0.8) +
            0.2 * u,
          0.24 + 0.19 * u + Math.cos(time * 2 + u * 7) * u * 0.13,
        );
      }
      p.needsUpdate = true;
    },
  };
}
