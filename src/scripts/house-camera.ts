// One virtual camera over several renders of the same house (tools/scenes/home.py, same numbers there).
// The front wall is a flat plane, so any render can be bent to fit any camera position exactly at the wall.
type V = readonly [number, number, number];
export type Cam = readonly [at: V, aim: V, lens: number];
export const CAMS = {
  wide: { ar: 1400 / 2400, home: [[-7.6, -19.5, 1.7], [-5.2, 0, 4.55], 29], car: [[2.6, -12.6, 1.55], [4.6, 0, 2.5], 33], travel: [[-2.6, -8.2, 1.3], [-0.75, 0, 1.95], 34] },
  tall: { ar: 1500 / 1100, home: [[-4.6, -23, 1.8], [-0.55, 0, 6.9], 42], car: [[4.5, -14.8, 1.6], [6.5, 0, 4.9], 36], travel: [[-1, -16, 1.5], [0.9, 0, 5.5], 41] },
} as const satisfies Record<string, { ar: number; home: Cam; car: Cam; travel: Cam }>;

const unit = (v: number[]) => { const n = Math.hypot(...v); return v.map((a) => a / n); };
const cross = (a: readonly number[], b: readonly number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** Wall point (x, height, 1) to picture point, in units of the picture's width. Rows. */
function project([at, aim, lens]: Cam, ar: number) {
  const f = unit(aim.map((a, i) => a - at[i])), r = unit(cross(f, [0, 0, 1])), u = cross(r, f), k = lens / 36;
  return [f.map((a, i) => k * r[i] + a / 2), f.map((a, i) => -k * u[i] + (a * ar) / 2), f].map((m) => [m[0], m[2], -(m[0] * at[0] + m[1] * at[1] + m[2] * at[2])]);
}
const invert = (m: number[][]) => { // the scale does not matter here, so no determinant
  const c = [cross(m[1], m[2]), cross(m[2], m[0]), cross(m[0], m[1])];
  return [0, 1, 2].map((i) => c.map((row) => row[i]));
};

/** The camera part way between two others; `back` makes it step back on the way. */
export function mix(a: Cam, b: Cam, t: number, back = 0): Cam {
  const da = a[0][1], db = b[0][1], d = -Math.exp((1 - t) * Math.log(-da) + t * Math.log(-db)); // even zoom speed
  const q = Math.abs(db - da) > 0.01 ? (d - da) / (db - da) : t, to = (x: number, y: number) => x + (y - x) * q;
  return [[to(a[0][0], b[0][0]), d * (1 + back * Math.sin(Math.PI * t)), to(a[0][2], b[0][2])], [to(a[1][0], b[1][0]), 0, to(a[1][2], b[1][2])], a[2] * (b[2] / a[2]) ** t];
}

/** CSS transform that makes the picture taken by `own` look as if `now` took it. `W` is the frame's width in px. */
export function warp(own: Cam, now: Cam, ar: number, W: number) {
  const A = project(now, ar), B = invert(project(own, ar));
  const H = A.map((r) => [0, 1, 2].map((j) => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j])), n = H[2][2];
  const [a, b, c] = H[0].map((v) => v / n), [d, e, f] = H[1].map((v) => v / n), [g, h] = H[2].map((v) => v / n);
  return `matrix3d(${[a, d, 0, g / W, b, e, 0, h / W, 0, 0, 1, 0, c * W, f * W, 0, 1].map((v) => v.toFixed(8)).join()})`;
}
