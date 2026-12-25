// Which ledge he is on. Its floor, its edge, the hub in the middle, and how fast it turns: everything that walks, drops or bounces asks here.
import one from './ledge.json'; import two from './wheel.json'; import roof from './roof.json'; import three from './office.json'; import home from './home.json'; import bar from './bar.json'; import lounge from './lounge.json';
const BR = one.bridge, FAR = one.far, D = BR.dir, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), P2 = two.prof;
export const along = (x, z) => x * D[0] + z * D[1], aside = (x, z) => x * D[1] - z * D[0];
// n: 0 the roof, 1 the grate, 2 the wheel, 3 the Landlord's office, 4 the living room, 5 the bar, 6 the singer's lounge. PATH: the order he comes to them. V: how fast the bar's belt runs along z. R: radius of the floor. lip, lipY: the edge the imps climb over. W: how fast the floor turns (radians a second), dth: how far it turned in the last picture
export const PATH = [0, 1, 5, 2, 6, 3, 4], ORDER = (n) => PATH.indexOf(n), BELT = { x: 1.42, z0: bar.belt.z0, z1: 6.1 }, PIT = { z: lounge.stage.z, r: lounge.pit };
export const here = { n: 1, plan: one, V: 0, plans: [roof, one, two, three, home, bar, lounge], R: one.main.r, hub: 0, grate: one.main.grate, lip: one.main.r, lipY: 0, shaft: one.shaft, W: 0, dth: 0, th: 0 };
export function settle(n) { const p = here.plans[n]; Object.assign(here, { n, plan: p, R: p.main.r, hub: p.hub ?? 0, grate: p.main.grate, lip: p.lip ?? p.main.r, lipY: p.lipY ?? 0, shaft: p.shaft, W: 0, V: 0, dth: 0, th: 0 }); }
// is there floor to stand on, m metres from every edge
export const onStone = (x, z, m = 0) => { const r = Math.hypot(x, z); if (here.n === 5) return Math.abs(x) < BELT.x - m && z > BELT.z0 + m && z < BELT.z1 - m; if (here.n === 6 && Math.hypot(x, z - PIT.z) < PIT.r + m) return false; if (here.n === 4) return x > home.x[0] + m && x < home.mouth[3] - m && z > home.z[0] + m && z < home.z[1] - m; return here.n !== 1 ? r < here.R - m && r > here.hub + m : r < here.R - m || Math.hypot(x - FAR.c[0], z - FAR.c[2]) < FAR.r - m || (along(x, z) > 0 && along(x, z) < BR.s1 + .4 && Math.abs(aside(x, z)) < BR.half - m); };
// the same for the round part only
export const inRing = (x, z, m = 0) => { if (here.n > 4) return onStone(x, z, m); const r = Math.hypot(x, z); return r < here.R - m && r > (here.hub ? here.hub + m : -1); };
// the height of what lies under a point: floor, the sloping track of the wheel, or nothing
export const floorY = (x, z) => { if (here.n === 1) return onStone(x, z) ? 0 : -99; if (here.n > 4) return onStone(x, z) ? 0 : -99; if (here.n !== 2) return 0; const r = Math.hypot(x, z); if (r < here.R + .06) return 0; for (let i = 1; i < 12; i++) if (r < P2[i][0]) return P2[i - 1][1] + (P2[i][1] - P2[i - 1][1]) * (r - P2[i - 1][0]) / (P2[i][0] - P2[i - 1][0]); return r < two.lip ? two.lipY : -99; };
// a point put back on the round floor, m metres from its edges
export const fit = (v, m = .5) => { if (here.n === 5) { v.x = Math.max(m - BELT.x, Math.min(BELT.x - m, v.x)); v.z = Math.max(BELT.z0 + m, Math.min(BELT.z1 - m, v.z)); return v; } const r = Math.hypot(v.x, v.z), lo = here.hub ? here.hub + m : 0, k = r > here.R - m ? (here.R - m) / r : r < lo ? lo / Math.max(r, 1e-3) : 1; if (r < 1e-3 && lo) v.x = lo; else { v.x *= k; v.z *= k; } return v; };
// ---------- a floor that turns
export const spins = (x, z, y = 0) => here.W !== 0 && y > -.6 && y < 2.2 && Math.hypot(x, z) < here.R;
export const belt = (x, z, y = 0) => here.V !== 0 && y > -.3 && y < 1.2 && Math.abs(x) < BELT.x + .1 && z > BELT.z0 - .1;
export const drift = (p, o) => (belt(p.x, p.z) ? o.set(0, 0, here.V) : spins(p.x, p.z) ? o.set(here.W * p.z, 0, -here.W * p.x) : o.set(0, 0, 0));   // the speed of the floor under him
export const ride = (v, a = here.dth) => { const c = Math.cos(a), s = Math.sin(a), x = v.x; v.x = x * c + v.z * s; v.z = v.z * c - x * s; return v; };   // a point carried round with it
// round the hub, not through it: the next point to make for
const W_ = [0, 0]; export const way = (px, pz, tx, tz, c = .4) => {
  W_[0] = tx; W_[1] = tz; if (!here.hub) return W_; const R = here.hub + c, dx = tx - px, dz = tz - pz, L = dx * dx + dz * dz || 1, k = -(px * dx + pz * dz) / L; if (k <= 0 || k >= 1) return W_; const nx = px + dx * k, nz = pz + dz * k; if (nx * nx + nz * nz > R * R) return W_;
  const r = Math.hypot(px, pz), a = Math.atan2(px, pz), d = wrap(Math.atan2(tx, tz) - a), s = d < 0 ? -1 : 1, q = a + s * Math.min(Math.abs(d), .75), w = Math.max(R + .10, Math.min(r, R + .55)); W_[0] = Math.sin(q) * w; W_[1] = Math.cos(q) * w; return W_;
};
