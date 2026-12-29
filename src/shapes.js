// Each function returns a Float32Array of xyz positions, `n` points long.
const rnd = (a = 1) => (Math.random() * 2 - 1) * a
const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5

// Draw the text on a hidden canvas, then sample its filled pixels.
// Result is centred and exactly 1 unit wide.
export function textShape(lines, n) {
  const c = document.createElement('canvas')
  const g = c.getContext('2d', { willReadFrequently: true })
  const size = 220
  const font = `800 ${size}px "Unbounded Variable", "Arial Black", sans-serif`
  g.font = font
  const w = Math.ceil(Math.max(...lines.map((l) => g.measureText(l).width)))
  c.width = w + 20
  c.height = size * 1.05 * lines.length + 40
  g.font = font
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  lines.forEach((l, i) => g.fillText(l, c.width / 2, 20 + size * 1.05 * (i + 0.5)))
  const { data } = g.getImageData(0, 0, c.width, c.height)
  const filled = []
  for (let i = 3, p = 0; i < data.length; i += 4, p++) if (data[i] > 128) filled.push(p)

  const out = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    const p = filled[(Math.random() * filled.length) | 0]
    out[i * 3] = ((p % c.width) + Math.random() - c.width / 2) / w
    out[i * 3 + 1] = -(((p / c.width) | 0) + Math.random() - c.height / 2) / w
    out[i * 3 + 2] = rnd(0.012)
  }
  return out
}

// A chair made of boxes, sampled on the surface like a laser scan.
export function chairShape(n) {
  const boxes = [
    // cx, cy, cz, width, height, depth
    [0, -0.05, 0, 1.1, 0.1, 1.05],
    [0, 0.88, -0.48, 1.1, 0.26, 0.08],
    [0, 0.5, -0.48, 1.1, 0.16, 0.08],
    ...[-1, 1].map((s) => [s * 0.5, 0.45, -0.48, 0.1, 1.1, 0.1]),
    ...[-1, 1].flatMap((s) => [-1, 1].map((t) => [s * 0.48, -0.58, t * 0.46, 0.1, 0.98, 0.1])),
    ...[-1, 1].map((s) => [s * 0.48, -0.7, 0, 0.06, 0.06, 0.9]),
  ]
  const faces = boxes.flatMap(([x, y, z, w, h, d]) =>
    [[w, h, d, 2], [w, d, h, 1], [h, d, w, 0]].flatMap(([a, b, , axis]) =>
      [-1, 1].map((side) => ({ c: [x, y, z], s: [w, h, d], axis, side, area: a * b })),
    ),
  )
  const total = faces.reduce((t, f) => t + f.area, 0)
  const out = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    let r = Math.random() * total
    const f = faces.find((q) => (r -= q.area) <= 0) ?? faces[0]
    for (let k = 0; k < 3; k++) {
      const u = k === f.axis ? f.side / 2 : Math.random() - 0.5
      out[i * 3 + k] = f.c[k] + f.s[k] * u + rnd(0.006)
    }
  }
  return out
}

export function helixShape(n) {
  const out = new Float32Array(n * 3)
  const turns = 2.2
  const rungs = 26
  for (let i = 0; i < n; i++) {
    let x, y, z
    if (Math.random() < 0.7) {
      const t = Math.random()
      const a = t * turns * Math.PI * 2 + (Math.random() < 0.5 ? 0 : Math.PI)
      x = Math.cos(a) * 0.5 + gauss() * 0.06
      z = Math.sin(a) * 0.5 + gauss() * 0.06
      y = (t - 0.5) * 2.7 + gauss() * 0.06
    } else {
      const t = (Math.floor(Math.random() * rungs) + 0.5) / rungs
      const a = t * turns * Math.PI * 2
      const r = rnd(0.48)
      x = Math.cos(a) * r + gauss() * 0.02
      z = Math.sin(a) * r + gauss() * 0.02
      y = (t - 0.5) * 2.7 + gauss() * 0.02
    }
    out.set([x, y, z], i * 3)
  }
  return out
}

export function galaxyShape(n) {
  const out = new Float32Array(n * 3)
  const arms = 3
  for (let i = 0; i < n; i++) {
    const core = Math.random() < 0.22
    const r = core ? Math.abs(gauss()) * 0.4 : 0.12 + Math.pow(Math.random(), 0.75) * 1.5
    const a = core
      ? Math.random() * Math.PI * 2
      : ((i % arms) / arms) * Math.PI * 2 + r * 3.1 + gauss() * (0.5 / (r + 0.5))
    out.set([Math.cos(a) * r, gauss() * (core ? 0.22 : 0.06), Math.sin(a) * r], i * 3)
  }
  return out
}

// A six-axis robot arm: tubes for the links, drums for the joints.
export function armShape(n) {
  // from, to, radius at start, radius at end
  const parts = [
    [[-0.5, -1.25, 0], [-0.5, -1.12, 0], 0.46, 0.46],
    [[-0.5, -1.12, 0], [-0.5, -0.72, 0], 0.27, 0.23],
    [[-0.5, -0.62, -0.27], [-0.5, -0.62, 0.27], 0.25, 0.25],
    [[-0.5, -0.62, 0], [-0.72, 0.62, 0], 0.17, 0.13],
    [[-0.72, 0.62, -0.22], [-0.72, 0.62, 0.22], 0.2, 0.2],
    [[-0.98, 0.6, 0], [0.42, 0.86, 0], 0.15, 0.09],
    [[0.46, 0.87, -0.13], [0.46, 0.87, 0.13], 0.13, 0.13],
    [[0.46, 0.87, 0], [0.66, 0.42, 0], 0.075, 0.075],
    [[0.66, 0.42, 0], [0.76, 0.18, 0], 0.045, 0.012],
  ].map(([a, b, r0, r1]) => {
    const d = b.map((v, k) => v - a[k])
    const len = Math.hypot(...d)
    const w = d.map((v) => v / len)
    // Two directions across the tube.
    const u = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1]
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]]
    const side = (r0 + r1) * len
    return { a, d, u, v, r0, r1, side, area: side + r0 * r0 + r1 * r1 }
  })
  const total = parts.reduce((t, p) => t + p.area, 0)
  const out = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    let q = Math.random() * total
    const p = parts.find((m) => (q -= m.area) <= 0) ?? parts[0]
    const onSide = Math.random() * p.area < p.side
    const t = onSide ? Math.random() : Math.random() * (p.r0 ** 2 + p.r1 ** 2) < p.r0 ** 2 ? 0 : 1
    const r = (p.r0 + (p.r1 - p.r0) * t) * (onSide ? 1 : Math.sqrt(Math.random()))
    const ang = Math.random() * Math.PI * 2
    for (let k = 0; k < 3; k++)
      out[i * 3 + k] =
        p.a[k] + p.d[k] * t + (p.u[k] * Math.cos(ang) + p.v[k] * Math.sin(ang)) * r + rnd(0.005)
  }
  return out
}

// A project board: a frame, three columns of cards, and one card being moved.
export function boardShape(n) {
  // cx, cy, z, width, height, tilt, share of points inside the outline
  const rects = [
    [0, 0, -0.08, 2.5, 1.8, 0, 0.12],
    ...[-0.8, 0, 0.8].map((x) => [x, 0.72, 0, 0.62, 0.1, 0, 1]),
    ...[[-0.8, 0.42], [-0.8, 0.02], [-0.8, -0.38], [0, 0.42], [0, 0.02], [0.8, 0.42]].map(([x, y]) => [
      x, y, 0.04, 0.68, 0.33, 0, 0.62,
    ]),
    [0.5, -0.36, 0.5, 0.72, 0.36, 0.16, 0.7],
  ].map((r) => ({ r, weight: (r[3] + r[4]) * 0.28 + r[3] * r[4] * r[6] }))
  const total = rects.reduce((t, q) => t + q.weight, 0)
  const out = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    let q = Math.random() * total
    const { r, weight } = rects.find((m) => (q -= m.weight) <= 0) ?? rects[0]
    const [cx, cy, z, w, h, tilt, fill] = r
    let u = rnd(0.5)
    let v = rnd(0.5)
    if (Math.random() * weight > w * h * fill) {
      // On the outline.
      if (Math.random() * (w + h) < w) v = Math.sign(v) * 0.5
      else u = Math.sign(u) * 0.5
    }
    const x = u * w
    const y = v * h
    out[i * 3] = cx + x * Math.cos(tilt) - y * Math.sin(tilt) + rnd(0.006)
    out[i * 3 + 1] = cy + x * Math.sin(tilt) + y * Math.cos(tilt) + rnd(0.006)
    out[i * 3 + 2] = z + rnd(0.02)
  }
  return out
}
