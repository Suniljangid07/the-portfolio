import * as T from "three";

// Poly Haven CC0: https://polyhaven.com/a/forest_ground_04
// and https://polyhaven.com/a/aerial_grass_rock
export function gardenFloor(
  map: HTMLCanvasElement,
  scene: T.Scene,
  random: () => number,
) {
  const ctx = map.getContext("2d")!;
  const pixels = ctx.getImageData(0, 0, map.width, map.height).data;
  const scale = map.width / 160;
  const index = (x: number, z: number) =>
    4 *
    (Math.floor((z + 80) * scale) * map.width + Math.floor((x + 80) * scale));
  const soil = (x: number, z: number) =>
    pixels[index(x, z)] > pixels[index(x, z) + 1];
  // Sample the unshadowed trail mask, including the paths around the trunks.
  const blades = new T.BufferGeometry();
  const patches = 23000,
    capacity = patches * 7;
  const positions = new Float32Array(capacity * 15),
    colors = new Float32Array(capacity * 15),
    indices = new Uint32Array(capacity * 9);
  let bladeCount = 0;
  const green = new T.Color();
  function blade(x: number, z: number, height: number, angle: number) {
    const i = bladeCount * 5,
      w = height * 0.083;
    const dx = Math.sin(angle),
      dz = Math.cos(angle),
      lean = height * (0.18 + random() * 0.52);
    const right = dz * w,
      back = -dx * w;
    positions.set(
      [
        x - right,
        0,
        z - back,
        x + right,
        0,
        z + back,
        x + dx * lean * 0.24 - right * 0.68,
        height * 0.6,
        z + dz * lean * 0.24 - back * 0.68,
        x + dx * lean * 0.24 + right * 0.68,
        height * 0.6,
        z + dz * lean * 0.24 + back * 0.68,
        x + dx * lean,
        height,
        z + dz * lean,
      ],
      i * 3,
    );
    indices.set(
      [i, i + 1, i + 2, i + 2, i + 1, i + 3, i + 2, i + 3, i + 4],
      bladeCount * 9,
    );
    green.setHSL(
      0.205 + random() * 0.105,
      0.47 + random() * 0.28,
      0.31 + random() * 0.16,
    );
    let offset = i * 3;
    for (const amount of [0.11, 0.11, 0.65, 0.65, 1.33]) {
      colors[offset++] = green.r * amount;
      colors[offset++] = green.g * amount;
      colors[offset++] = green.b * amount;
    }
    bladeCount++;
  }
  for (let j = 0; j < patches; j++) {
    const x = random() * 100 - 50,
      z = random() * 126 - 63;
    if (soil(x, z)) continue;
    const h = (0.095 + random() * 0.25) * (0.86 + 0.22 * Math.sin(x * 1.6 + z));
    for (let k = 0; k < 7; k++)
      blade(
        x + random() * 0.25,
        z + random() * 0.24,
        h * (0.45 + random() * 0.7),
        k * 2.4,
      );
  }
  blades.setAttribute(
    "position",
    new T.BufferAttribute(positions.subarray(0, bladeCount * 15), 3),
  );
  blades.setAttribute(
    "color",
    new T.BufferAttribute(colors.subarray(0, bladeCount * 15), 3),
  );
  blades.setIndex(
    new T.BufferAttribute(indices.subarray(0, bladeCount * 9), 1),
  );
  const grass = new T.Mesh(
    blades,
    new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }),
  );
  scene.add(grass);

  // Bake small contact shadows below scattered gravel, with more along the verge.
  const stones = new T.InstancedMesh(
    new T.IcosahedronGeometry(1),
    new T.MeshLambertMaterial(),
    5500,
  );
  const helper = new T.Object3D();
  let count = 0;
  for (let j = 0; j < 28000 && count < stones.count; j++) {
    const x = random() * 62 - 31,
      z = random() * 120 - 60;
    if (!soil(x, z)) continue;
    const edge =
      !soil(x + 0.6, z) ||
      !soil(x - 0.6, z) ||
      !soil(x, z + 0.6) ||
      !soil(x, z - 0.6);
    if (!edge && random() > 0.38) continue;
    const r = 0.018 + random() ** 3 * (edge ? 0.143 : 0.056);
    helper.position.set(x, 0.002, z);
    helper.rotation.set(random() * 0.32, random() * 6, random() * 0.29);
    helper.scale.set(
      r,
      r * (0.24 + random() * 0.35),
      r * (0.45 + random() * 0.55),
    );
    helper.updateMatrix();
    stones.setMatrixAt(count, helper.matrix);
    stones.setColorAt(
      count++,
      new T.Color().setHSL(
        0.068 + random() * 0.04,
        0.1 + random() * 0.21,
        0.24 + random() * 0.37,
      ),
    );
    ctx.fillStyle = "#150e0b99";
    ctx.beginPath();
    ctx.ellipse(x + r * 0.3, z - r * 0.24, r * 1.44, r, 0, 0, 7);
    ctx.fill();
  }
  stones.count = count;
  scene.add(stones);
  const texture = new T.CanvasTexture(map);
  texture.colorSpace = T.SRGBColorSpace;
  const manager = new T.LoadingManager();
  const loader = new T.TextureLoader(manager);
  function load(name: string, normal = false) {
    const tex = loader.load("/" + name + "_1k.jpg");
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.anisotropy = 4;
    if (!normal) tex.colorSpace = T.SRGBColorSpace;
    return tex;
  }
  const dirt = load("forest_ground_04_diff"),
    turf = load("aerial_grass_rock_diff");
  const relief = load("forest_ground_04_nor_gl", true),
    moss = load("aerial_grass_rock_nor_gl", true);
  const material = new T.MeshStandardMaterial({
    map: texture,
    roughness: 0.91,
  });
  // Keep the painted routes as a low-frequency blend and shadow map. The
  // tiled scans provide the fine surface color and tangent-space normals.
  let disposed = false;
  manager.onLoad = () => {
    if (disposed || ![dirt, turf, relief, moss].every((t) => t.image)) return;
    material.normalMap = relief;
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, {
        soilMap: { value: dirt },
        grassMap: { value: turf },
        mossNormals: { value: moss },
      });
      shader.fragmentShader =
        `uniform sampler2D soilMap,grassMap,mossNormals;\n` +
        shader.fragmentShader;
      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <map_fragment>",
          `
 vec2 uvSoil=vMapUv*35.0;
 vec2 uvTurf=vMapUv*17.0;
 vec3 soilColor=texture2D(soilMap,uvSoil).rgb;
 vec3 turfColor=texture2D(grassMap,uvTurf).rgb;
 vec2 jitter=(texture2D(grassMap,uvTurf*.54).rg-vec2(.22,.16))*.012;
 vec3 mask=texture2D(map,vMapUv+jitter).rgb;
 float road=smoothstep(.65,1.5,mask.r/(mask.g+.004)+(soilColor.r-.2)*1.6);
 float ao=mix(clamp(mask.g*7.,.18,1.3),clamp(mask.r*2.6,.24,1.2),road);
 vec3 base=mix(turfColor*vec3(.35,1.12,.61)+vec3(.004,.025,.012),soilColor*vec3(1.45,1.16,1.05),road);
 diffuseColor.rgb*=base*ao;
 `,
        )
        .replace(
          "#include <normal_fragment_maps>",
          `
 vec3 grain=mix(texture2D(mossNormals,uvTurf).xyz,texture2D(normalMap,uvSoil).xyz,road)*2.-1.;
 grain.xy*=.82;
 normal=normalize(tbn*grain);
 `,
        );
    };
    material.needsUpdate = true;
  };
  material.addEventListener("dispose", () => {
    disposed = true;
    for (const t of [dirt, turf, relief, moss]) t.dispose();
  });
  const ground = new T.Mesh(new T.PlaneGeometry(160, 160), material);
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);
  return texture;
}
