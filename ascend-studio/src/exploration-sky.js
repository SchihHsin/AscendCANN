/* A deterministic dust field with warped noise. All astronomical marks are separate from the knowledge graph. */
const twopi = Math.PI * 2;
export function seedStream(num) {
  return () => {
    num = (Math.imul(num, 1664525) + 1013904223) >>> 0;
    return num / 4294967296;
  };
}
const rand = seedStream(451);
const dust = Float32Array.from({ length: 256 * 256 }, rand);
const blend = (a, b, t) => a + (b - a) * t;
function noise(x, y) {
  const m = Math.floor(x),
    n = Math.floor(y),
    dx = x - m,
    dy = y - n;
  const a = m & 255,
    b = (m + 1) & 255,
    c = (n & 255) << 8,
    d = ((n + 1) & 255) << 8,
    s = dx * dx * (3 - 2 * dx);
  return blend(blend(dust[c + a], dust[c + b], s), blend(dust[d + a], dust[d + b], s), dy * dy * (3 - 2 * dy));
}
function fb(x, y, oct = 6) {
  let a = 0.52,
    sum = 0;
  for (let n = 0; n < oct; n++) {
    sum += noise(x, y) * a;
    let z = x * 1.71 + y * 1.13;
    y = y * 1.71 - x * 1.13 + 31;
    x = z + 2.2;
    a *= 0.49;
  }
  return sum;
}
let skyCache;
function haze() {
  if (skyCache) return skyCache;
  const sea = document.createElement("canvas"),
    w = 768,
    h = 480;
  sea.width = w;
  sea.height = h;
  const ctx = sea.getContext("2d"),
    image = ctx.createImageData(w, h),
    p = image.data,
    rng = seedStream(245);
  for (let j = 0, idx = 0; j < h; j++)
    for (let i = 0; i < w; i++, idx += 4) {
      const x = i / w,
        y = j / h,
        u = x * 3.1 + 42,
        v = y * 2.6 + 9;
      const s = fb(u, v, 4),
        m = fb(u * 2 + s * 2.8, v * 1.8 + s * 1.45, 6);
      const k = fb(u * 3 + s * 2.8 - m * 1.9, v * 3 - 1.7 * s + 2.9 * m, 6);
      const bend = y - 0.8 + 0.7 * x + 0.08 * Math.sin(x * 7.3) + 0.2 * (s - 0.53) + 0.23 * (m - 0.46);
      const plume = Math.exp(-bend * bend * 32) * Math.max(0, m * 1.48 + k - 0.79);
      const veil = Math.exp(-bend * bend * 6) * (0.27 + s * 1.2);
      const warm = Math.exp(-((x - 0.16) ** 2 * 8 + (y - 0.76) ** 2 * 6));
      const violet = Math.exp(-((x - 0.79) ** 2 * 8 + (y - 0.29) ** 2 * 4));
      const blue = Math.exp(-((x - 0.42) ** 2 * 5 + (y - 0.26) ** 2 * 5));
      const cyan = Math.exp(-((x - 0.67) ** 2 * 8 + (y - 0.9) ** 2 * 6));
      const film = (rng() - 0.5) * 4;

      const R = 243 - 13 * blue - 12 * veil + 16 * warm + 12 * plume - 18 * cyan + 9 * s;
      const G = 245 - 14 * violet - 6 * veil + 5 * plume + 4 * s - 6 * warm;
      const B = 248 - 24 * warm + 8 * violet + 6 * blue + 3 * veil;

      p[idx] = R + film;
      p[idx + 1] = G + film;
      p[idx + 2] = B + film;
      p[idx + 3] = 255;
    }
  ctx.putImageData(image, 0, 0);
  skyCache = sea;
  return sea;
}
export function drawSky(canvas) {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  if (!w || !h) return;
  const ratio = Math.min(2, devicePixelRatio || 1);
  canvas.width = Math.round(w * ratio);
  canvas.height = Math.round(h * ratio);
  const c = canvas.getContext("2d"),
    r = seedStream(82);
  c.scale(ratio, ratio);
  c.drawImage(haze(), 0, 0, w, h);
  const color = "82,106,157",
    dot = "61,89,157",
    a = w * h;
  const stroke = (d, alpha, width = 0.65, tint = color) => {
    c.strokeStyle = "rgba(" + tint + "," + alpha + ")";
    c.lineWidth = width;
    c.stroke(d);
  };
  const line = (x, y, b, d, op, l = 0.5) => {
    const p = new Path2D();
    p.moveTo(x, y);
    p.lineTo(b, d);
    stroke(p, op, l);
  };
  const pin = (x, y, size, op, tint = dot) => {
    c.beginPath();
    c.arc(x, y, size, 0, twopi);
    c.fillStyle = "rgba(" + tint + "," + op + ")";
    c.fill();
  };
  const shine = (x, y, radius, tint, op) => {
    const g = c.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, "rgba(" + tint + "," + op + ")");
    g.addColorStop(0.3, "rgba(" + tint + "," + op * 0.27 + ")");
    g.addColorStop(1, "rgba(" + tint + ",0)");
    c.fillStyle = g;
    c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  };
  /* Faint, dense stardust along a diagonal galactic plane */
  for (let i = 0; i < Math.min(42000, a / 245); i++) {
    const x = r(),
      t = (r() + r() + r() + r() - 2) * 0.13;
    const y = 0.8 - 0.7 * x - 0.08 * Math.sin(7.3 * x) + t;
    pin(x * w, y * h, 0.14 + 0.42 * r(), (0.06 + r() * 0.44) * 0.44);
  }
  for (let i = 0; i < Math.min(10500, a / 575); i++) {
    const x = r() * w,
      y = r() * h,
      strength = r() ** 5,
      size = 0.2 + 0.65 * r() + strength * 0.46;
    const op = (0.21 + strength * 0.65) * (0.4 + 0.6 * r()) * 0.72;
    const tint = r() > 0.92 ? "198,123,71" : dot;
    if (size > 1.02) shine(x, y, size * 5, tint, 0.17);
    pin(x, y, size, op, tint);
    if (size > 1.18 && r() > 0.48) {
      line(x - 4, y, x + 4, y, 0.48);
      line(x, y - 5, x, y + 5, 0.52);
    }
  }
  c.save();
  c.translate(w * 0.5, h * 0.45);
  const wide = Math.min(w, h * 1.84),
    scl = wide / 1440;
  const arc = (rx, ry, rot, alpha, from = 0, to = twopi, dashed = false) => {
    c.save();
    c.rotate(rot);
    if (dashed) c.setLineDash([1, 5]);
    const p = new Path2D();
    p.ellipse(0, 0, rx * scl, ry * scl, 0, from, to);
    stroke(p, alpha);
    c.restore();
  };
  for (const [n, alpha] of [
    [157, 0.19],
    [222, 0.12],
    [292, 0.17],
    [361, 0.23],
    [370, 0.15],
    [494, 0.18],
    [579, 0.16],
    [616, 0.2],
    [628, 0.2],
    [744, 0.17],
  ]) {
    arc(n, n, 0, alpha, 0, twopi, n === 292 || n === 628 || n === 222);
  }
  for (let j = 0; j < 24; j++) {
    const t = (twopi * j) / 24 - 0.21;
    line(80 * Math.cos(t) * scl, 80 * Math.sin(t) * scl, 920 * Math.cos(t) * scl, 920 * Math.sin(t) * scl, 0.11);
  }
  arc(814, 216, -0.25, 0.27);
  arc(790, 273, 0.32, 0.18);
  for (const radius of [369, 613]) {
    for (let i = 0; i < 720; i++) {
      const t = (i * twopi) / 720,
        s = Math.sin(t),
        k = Math.cos(t);
      const d = (i % 30 === 0 ? 14 : i % 6 === 0 ? 7 : 2.8) * scl,
        R = radius * scl;
      line(R * k, R * s, (R + d) * k, (R + d) * s, i % 6 === 0 ? 0.42 : 0.24, 0.68);
    }
  }
  c.restore();
  const groups = [
    [
      [0.006, 0.42],
      [0.05, 0.34],
      [0.056, 0.28],
      [0.089, 0.24],
      [0.071, 0.165],
      [0.113, 0.14],
    ],
    [
      [0.81, 0.02],
      [0.825, 0.09],
      [0.87, 0.073],
      [0.885, 0.14],
      [0.934, 0.167],
      [0.947, 0.105],
    ],
    [
      [0.91, 0.86],
      [0.94, 0.82],
      [0.959, 0.74],
      [0.998, 0.77],
    ],
    [
      [0.006, 0.797],
      [0.039, 0.86],
      [0.085, 0.837],
      [0.105, 0.877],
      [0.14, 0.945],
      [0.19, 0.93],
    ],
  ];
  for (const group of groups)
    group.forEach(([px, py], i) => {
      if (i) line(group[i - 1][0] * w, group[i - 1][1] * h, px * w, py * h, 0.23, 0.75);
      pin(px * w, py * h, 1.1 + r() * 0.85, 0.7);
      shine(px * w, py * h, 7, color, 0.23);
    });
}
