// Draw the distant city once at display resolution. The foreground uses world units.
export function skyline(el: HTMLCanvasElement, boot: boolean) {
  const w = el.clientWidth,
    h = el.clientHeight,
    d = Math.min(1.6, devicePixelRatio);
  el.width = w * d;
  el.height = h * d;
  const c = el.getContext("2d")!;
  c.scale(d, d);
  let seed = 803;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const mobile = w < 740;
  const x = w * (boot ? (mobile ? 0.62 : 0.705) : 0.48),
    y = h * (boot ? (mobile ? 0.205 : 0.32) : 0.145);
  const r = Math.min(h * (boot ? 0.24 : 0.125), w * 0.175);
  function rect(
    a: number,
    b: number,
    width: number,
    height: number,
    color: string,
  ) {
    c.fillStyle = color;
    c.fillRect(a, b, width, height);
  }
  const sky = c.createLinearGradient(0, 0, 0, h * (boot ? 0.82 : 0.57));
  [
    "#100e30",
    "#34235b",
    "#9f416f",
    "#f4786c",
    "#ffb574",
    "#7b507f",
    "#26224a",
  ].forEach((v, i) => sky.addColorStop(i / 6, v));
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h);
  function halo(a: number, b: number, size: number, tint: string) {
    const g = c.createRadialGradient(a, b, 0, a, b, size);
    g.addColorStop(0, tint);
    g.addColorStop(1, "transparent");
    c.fillStyle = g;
    c.fillRect(a - size, b - size, size * 2, size * 2);
  }
  for (let i = 0; i < 650; i++)
    rect(rand() * w, rand() * h * 0.42, rand() * 1.5, 1, "#fff8");
  halo(x, y, r * 2.3, "#ff8b3e");
  c.save();
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.clip();
  const sun = c.createLinearGradient(0, y - r, 0, y + r);
  sun.addColorStop(0, "#fff9cf");
  sun.addColorStop(0.47, "#ffda83");
  sun.addColorStop(1, "#ff6061");
  c.fillStyle = sun;
  c.fillRect(x - r, y - r, r * 2, r * 1.25);
  for (let i = 0; i < 12; i++)
    c.fillRect(
      x - r,
      y + r * (0.25 + i * 0.064),
      r * 2,
      r * (0.059 - i * 0.004),
    );
  c.restore();
  for (let i = 0; i < 65; i++) {
    const a = rand() * w,
      b = rand() * h * 0.53;
    for (let k = 0; k < 15; k++)
      rect(
        a + rand() * 98,
        b + rand() * 12,
        rand() * 125,
        rand() * 3,
        "#ffb08421",
      );
  }
  const base = boot ? (mobile ? 0.45 : 0.68) : 0.41;
  for (let layer = 0; layer < 5; layer++) {
    const unit = Math.max(0.48, h / 880) * (layer + 1) * 0.33;
    const color = ["#ab5275", "#713b69", "#412854", "#231c40", "#0d1229"][
      layer
    ];
    for (let a = -50; a < w; ) {
      const width = (18 + rand() * 62) * unit,
        far = Math.min(1, Math.abs(a - x) / (r * 1.4));
      const b =
        h *
        (base -
          0.2 +
          layer * 0.064 -
          rand() * (0.12 + far * 0.42) * (boot ? (mobile ? 0.32 : 1) : 0.62));
      const light =
        rand() > 0.55 ? "#ff9760" : rand() > 0.45 ? "#26ddff" : "#ff427e";
      rect(a, b, width, h, color);
      rect(a, b, width * 0.23, h, "#09082342");
      rect(a, b, width, 1, "#ff9968");
      rect(a < x ? a + width - 2 : a, b, 2, h, "#ff865955");
      for (let j = 0; j < 5; j++) {
        const left = a + rand() * width * 0.75,
          high = rand() * 26 * unit;
        rect(left, b - high, width * 0.2, high, color);
        if (rand() > 0.65) {
          rect(left, b - high * 3, 1, high * 3, color);
          rect(left, b - high * 3, 2, 2, "#ff5577");
        }
      }
      for (let j = 4; j < width - 3; j += 5 * unit) {
        const lit = rand();
        for (let k = 6; k < h - b; k += 6 * unit)
          if (rand() < lit * 0.62)
            rect(
              a + j,
              b + k,
              unit * 2.6,
              unit * 2,
              rand() > 0.85 ? light : "#ffbcc54d",
            );
      }
      if (layer > 1) {
        const stripe = a + width * 0.76;
        rect(stripe, b + 4, unit * 2, width * 1.4, light);
        halo(stripe, b + 26, 30, light + "88");
        if (width > 67) {
          const sx = a + 7,
            sy = b + 18;
          rect(sx, sy, width * 0.34, width * 0.92, "#0b0920");
          rect(sx, sy, width * 0.34, 3, light);
          c.fillStyle = light;
          c.font = "900 " + width * 0.23 + "px monospace";
          ["N", "X", "S"].forEach((v, i) =>
            c.fillText(v, sx + 5, sy + width * (0.28 + i * 0.28)),
          );
        }
      }
      a += width + rand() * 12;
    }
    if (layer < 4) {
      const fog = c.createLinearGradient(0, h * (base - 0.28), 0, h * base);
      fog.addColorStop(0, "transparent");
      fog.addColorStop(1, "#ff7e795a");
      c.fillStyle = fog;
      c.fillRect(0, 0, w, h);
    }
  }
  for (let i = 0; i < 9; i++) {
    const a = rand() * w,
      b = h * (0.12 + rand() * 0.3);
    rect(a, b, 24, 4, "#392040");
    rect(a + 8, b - 3, 10, 3, "#392040");
    rect(a - 52, b + 2, 54, 1, "#ffebbd99");
    rect(a, b + 2, 6, 2, "#fff4bb");
  }
  for (let i = 0; i < 4; i++) {
    c.strokeStyle = "#100e26";
    c.lineWidth = i + 1;
    c.beginPath();
    c.moveTo(w * 0.805, h * 0.28);
    c.quadraticCurveTo(w * 0.94, h * (0.35 + i * 0.05), w * 1.03, -10);
    c.stroke();
  }
  for (let i = 0; i < w * h * 0.05; i++)
    rect(rand() * w, rand() * h, 1, 1, rand() > 0.5 ? "#fff2" : "#0002");
}
