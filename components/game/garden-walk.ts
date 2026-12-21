import * as T from "three";
import { colors, orchard, trees } from "./garden-art";

// World-space plaques stay attached to the branch tips. The normal depth
// buffer handles branches, foliage and other plaques between them and the camera.
function plaque(button: HTMLButtonElement, color: string) {
  const image = document.createElement("canvas");
  image.width = 384;
  image.height = 96;
  const ctx = image.getContext("2d")!;
  ctx.fillStyle = "#071329";
  ctx.fillRect(0, 0, 384, 96);
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.strokeRect(3, 3, 378, 90);
  ctx.font = "bold 31px Arial";
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  ctx.fillStyle = "#f1faff";
  const name = button.textContent!.trim();
  const words = name.split(" ");
  const split = words.length > 1 && ctx.measureText(name).width > 286;
  const middle = Math.ceil(words.length / 2);
  const lines = split
    ? [words.slice(0, middle).join(" "), words.slice(middle).join(" ")]
    : [name];
  lines.forEach((line, i) =>
    ctx.fillText(line, 222, split ? 31 + i * 34 : 49, 285),
  );

  const map = new T.CanvasTexture(image);
  map.colorSpace = T.SRGBColorSpace;
  const icon = button.querySelector("svg")!.cloneNode(true) as SVGElement;
  icon.setAttribute("width", "54");
  icon.setAttribute("height", "54");
  icon.setAttribute("color", color);
  const bitmap = new Image();
  bitmap.onload = () => {
    ctx.drawImage(bitmap, 15, 21, 54, 54);
    map.needsUpdate = true;
  };
  bitmap.src =
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(new XMLSerializer().serializeToString(icon));
  const mesh = new T.Mesh(
    new T.PlaneGeometry(3.12, 0.78),
    new T.MeshBasicMaterial({ map }),
  );
  mesh.name = name;
  return mesh;
}

export function explore(
  canvas: HTMLCanvasElement,
  labels: HTMLDivElement,
  signs: HTMLDivElement,
  zoom: () => number,
  arrive: (i: number) => void,
) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  const { scene, avatar, tags, pollen, texture, dome, panorama } = orchard();
  const camera = new T.PerspectiveCamera(62, 1, 0.08, 230);
  const p = avatar.root.position;
  p.set(0, 0, 49);
  const point = new T.Vector3(),
    ray = new T.Raycaster(),
    floor = new T.Plane(new T.Vector3(0, 1, 0), 0),
    keys = new Set<string>();
  let last = 0,
    clock = 0,
    frame = 0,
    w = 1,
    h = 1,
    active = -1,
    yaw = 0,
    pitch = 0.055,
    heading = 0;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let target: number[] = [],
    destination = -1,
    drag: number[] = [],
    orbit = 0;
  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.4));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < 700 ? 76 : 62;
    camera.updateProjectionMatrix();
  }
  resize();
  const obs = new ResizeObserver(resize);
  obs.observe(canvas);
  function down(e: KeyboardEvent) {
    if (e.target instanceof HTMLSelectElement) return;
    if (/^(arrow(up|down|left|right)|[wasdqe]|shift)$/i.test(e.key)) {
      e.preventDefault();
      keys.add(e.key.toLowerCase());
    }
  }
  function up(e: KeyboardEvent) {
    keys.delete(e.key.toLowerCase());
  }
  function clear() {
    keys.clear();
    drag = [];
    orbit = 0;
  }
  function travel(i: number) {
    const [x, z] = trees[i];
    const a = Math.atan2(p.x - x, p.z - z);
    target = [x + Math.sin(a) * 11.8, z + Math.cos(a) * 11.8];
    destination = i;
  }
  function start(e: PointerEvent) {
    canvas.setPointerCapture(e.pointerId);
    drag = [e.clientX, e.clientY, yaw, pitch];
  }
  function turn(e: PointerEvent) {
    if (!drag.length) return;
    const dx = e.clientX - drag[0],
      dy = e.clientY - drag[1];
    if (Math.hypot(dx, dy) > 5) {
      drag[4] = 1;
      target = [];
      destination = -1;
      yaw = drag[2] - dx * 0.006;
      pitch = T.MathUtils.clamp(drag[3] + dy * 0.004, -0.48, 0.54);
    }
  }
  const plates = Array.from(signs.children) as HTMLButtonElement[];
  const plaques = tags.map(({ point, tree }, i) => {
    const mesh = plaque(plates[i], colors[tree]);
    mesh.position.copy(point);
    mesh.geometry.translate(0, -0.39, 0);
    scene.add(mesh);
    return mesh;
  });
  function move(e: PointerEvent) {
    const click = drag.length && !drag[4];
    drag = [];
    if (!click) return;
    ray.setFromCamera(
      new T.Vector2((2 * e.offsetX) / w - 1, 1 - (2 * e.offsetY) / h),
      camera,
    );
    const hit = ray.intersectObjects(plaques, false)[0];
    if (hit) {
      ray.far = hit.distance;
      const blocked = ray
        .intersectObjects(scene.children, true)
        .some(
          (other) =>
            other.object !== hit.object && other.distance < hit.distance - 0.01,
        );
      ray.far = Infinity;
      if (!blocked) {
        plates[plaques.indexOf(hit.object as (typeof plaques)[number])].click();
        return;
      }
    }
    if (ray.ray.intersectPlane(floor, point)) {
      destination = -1;
      target = [
        T.MathUtils.clamp(point.x, -41, 41),
        T.MathUtils.clamp(point.z, -58, 57),
      ];
    }
  }
  window.addEventListener("keydown", down);
  window.addEventListener("keyup", up);
  window.addEventListener("blur", clear);
  canvas.addEventListener("pointerdown", start);
  canvas.addEventListener("pointermove", turn);
  canvas.addEventListener("pointerup", move);
  canvas.addEventListener("pointercancel", clear);
  const held = (a: string, b: string) => Number(keys.has(a) || keys.has(b));
  const towards = (a: number, b: number, t: number) =>
    a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;
  const markers = Array.from(labels.children) as HTMLElement[];
  function draw(now: number) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    clock += dt;
    const z = zoom(),
      overview = z === 0;
    const spin = held("d", "arrowright") - held("a", "arrowleft"),
      walk = held("w", "arrowup") - held("s", "arrowdown"),
      circle = orbit + Number(keys.has("e")) - Number(keys.has("q"));
    if (spin || walk || circle) {
      target = [];
      destination = -1;
    }
    yaw += spin * dt * 2.05;
    let moving = false;
    if (circle && active >= 0) {
      const [x, b] = trees[active],
        a = Math.atan2(p.x - x, p.z - b) + circle * dt * 1.05;
      const r = T.MathUtils.lerp(
        Math.hypot(p.x - x, p.z - b),
        11.8,
        Math.min(1, dt * 4),
      );
      p.x = x + Math.sin(a) * r;
      p.z = b + Math.cos(a) * r;
      yaw = -a;
      pitch = 0.33;
      moving = true;
    } else if (target.length) {
      const dx = target[0] - p.x,
        dz = target[1] - p.z,
        length = Math.hypot(dx, dz);
      if (length < 0.12) {
        target = [];
        if (destination >= 0) {
          const [x, b] = trees[destination];
          yaw = Math.atan2(x - p.x, p.z - b);
          pitch = 0.33;
        }
        destination = -1;
      } else {
        yaw = Math.atan2(dx, -dz);
        pitch = -0.07;
        const step = Math.min(
          1,
          (dt * (destination >= 0 ? Math.max(9, length * 1.2) : 7)) / length,
        );
        p.x += dx * step;
        p.z += dz * step;
        moving = true;
      }
    } else if (walk) {
      const step = walk * dt * (keys.has("shift") ? 13 : 6.5);
      p.x += Math.sin(yaw) * step;
      p.z -= Math.cos(yaw) * step;
      moving = true;
    }
    p.x = T.MathUtils.clamp(p.x, -42, 42);
    p.z = T.MathUtils.clamp(p.z, -59, 58);
    let near = -1;
    trees.forEach(([x, b], i) => {
      const d = Math.hypot(p.x - x, p.z - b);
      if (d < 1.38) {
        const angle = Math.atan2(p.z - b, p.x - x);
        p.x = x + 1.4 * Math.cos(angle);
        p.z = b + 1.4 * Math.sin(angle);
        if (target.length && destination >= 0) {
          // Slide around an intervening trunk instead of walking into it.
          const side =
            Math.sin(angle) * (target[0] - x) -
            Math.cos(angle) * (target[1] - b);
          const next = angle + (side > 0 ? -1 : 1) * dt * 6;
          p.x = x + 1.42 * Math.cos(next);
          p.z = b + 1.42 * Math.sin(next);
        } else target = [];
      }
      if (d < 13) near = i;
    });
    if (near !== active) {
      active = near;
      arrive(near);
    }
    heading = towards(heading, yaw, reduced ? 1 : 1 - Math.exp(-dt * 11));
    avatar.root.rotation.y = -heading;
    const forward = new T.Vector3(Math.sin(heading), 0, -Math.cos(heading));
    if (overview) {
      const dist = Math.max(110, 68 / camera.aspect);
      camera.position.set(0, dist * 0.95, dist * 0.34);
      camera.lookAt(0, 0, 0);
    } else {
      // Pull back as the player walks under a crown, preserving manual zoom.
      let distance = 5.4 / z;
      let tilt = pitch;
      if (near >= 0) {
        const [x, b] = trees[near];
        const depth = (x - p.x) * forward.x + (b - p.z) * forward.z;
        const facing = depth / Math.max(1, Math.hypot(x - p.x, b - p.z));
        const blend =
          T.MathUtils.smoothstep(facing, 0.45, 0.96) *
          (1 - T.MathUtils.smoothstep(Math.hypot(x - p.x, b - p.z), 12, 13));
        const framing = Math.max(15.8, 11.3 / camera.aspect);
        distance += blend * Math.max(0, (framing - depth) / z - distance);
        tilt += blend * Math.max(0, 0.32 - tilt);
      }
      for (const [x, b] of trees) {
        const back = (p.x - x) * forward.x + (p.z - b) * forward.z;
        if (
          back > 0 &&
          Math.hypot(p.x - forward.x * back - x, p.z - forward.z * back - b) <
            1.55
        )
          distance = Math.min(distance, Math.max(1.2, back - 1.3));
      }
      camera.position
        .copy(p)
        .addScaledVector(forward, -distance * Math.cos(tilt));
      camera.position.y = Math.max(1.28, 1.97 - distance * Math.sin(tilt));
      camera.rotation.order = "YXZ";
      camera.rotation.set(tilt - 0.16, -heading, 0);
    }
    if (scene.fog instanceof T.FogExp2)
      scene.fog.density = overview ? 0.003 : 0.015;
    dome.position.copy(camera.position);
    camera.updateMatrixWorld();
    for (const mesh of plaques) mesh.quaternion.copy(camera.quaternion);
    trees.forEach(([x, b], i) => {
      const node = markers[i];
      point.set(x, overview ? 8 : 1.6, b).project(camera);
      const left = ((point.x + 1) * w) / 2,
        top = ((1 - point.y) * h) / 2;
      node.hidden =
        (!overview && active === i) ||
        point.z > 1 ||
        left < 55 ||
        left > w - 55 ||
        top < 70 ||
        top > h - 90 ||
        (!overview && Math.hypot(x - p.x, b - p.z) > 40);
      if (!node.hidden) {
        node.style.left = left + "px";
        node.style.top = top + "px";
      }
    });
    avatar.animate(reduced && !moving ? 0 : clock, moving);
    if (!reduced) pollen.position.y = 3 + Math.sin(clock) * 0.5;
    renderer.render(scene, camera);
    frame = requestAnimationFrame(draw);
  }
  frame = requestAnimationFrame(draw);
  return {
    travel,
    circle: (direction: number) => {
      orbit = direction;
    },
    dispose() {
      cancelAnimationFrame(frame);
      obs.disconnect();
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
      canvas.removeEventListener("pointerdown", start);
      canvas.removeEventListener("pointermove", turn);
      canvas.removeEventListener("pointerup", move);
      canvas.removeEventListener("pointercancel", clear);
      scene.traverse((o) => {
        if (o instanceof T.Mesh || o instanceof T.Points) {
          o.geometry.dispose();
          o.material.dispose();
          if (o instanceof T.InstancedMesh) o.dispose();
        }
      });
      plaques.forEach((mesh) => mesh.material.map?.dispose());
      texture.dispose();
      panorama.dispose();
      renderer.dispose();
    },
  };
}
