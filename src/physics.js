// The solid world: Rapier, 240 steps a second. Animated things are moved in small steps between two pictures, so nothing fast can jump through anything.
import RAPIER from '@dimforge/rapier3d-compat';
export const G = { WORLD: 1, PROP: 2, WALKER: 4, PART: 8, SACK: 16, IMP: 64, NUT: 128, BITS: 256 };
export const mask = (is, hits) => (is << 16) | hits;
export async function makePhysics() {
  await RAPIER.init(); const fresh = () => { const w = new RAPIER.World({ x: 0, y: -9.81, z: 0 }); w.timestep = 1 / 240; w.integrationParameters.numSolverIterations = 6; w.integrationParameters.contact_natural_frequency = 60; return w; }, world = fresh();
  const events = new RAPIER.EventQueue(true), movers = [], hooks = [], touches = []; let left = 0;
  const P = {
    R: RAPIER, world, fresh, movers, hooks, time: 0,
    // body that follows an animated matrix; call .aim(position, quaternion) once a picture
    mover(colliders) {
      const body = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased()), m = { body, p0: null, q0: null, p1: null, q1: null, aim(p, q) { if (!m.p1) { m.p0 = { ...xyz(p) }; m.q0 = wxyz(q); body.setTranslation(m.p0, true); body.setRotation(m.q0, true); } m.p1 = xyz(p); m.q1 = wxyz(q); }, jump() { m.p1 = null; } };
      for (const c of colliders) world.createCollider(c, body); movers.push(m); return m;
    },
    step(dt) {
      left = Math.min(left + dt, .1); const n = Math.round(left * 240); if (!n) return 0; left -= n / 240;
      for (let i = 1; i <= n; i++) {
        const k = i / n; for (const m of movers) if (m.p1) { m.body.setNextKinematicTranslation({ x: m.p0.x + (m.p1.x - m.p0.x) * k, y: m.p0.y + (m.p1.y - m.p0.y) * k, z: m.p0.z + (m.p1.z - m.p0.z) * k }); m.body.setNextKinematicRotation(nlerp(m.q0, m.q1, k)); }
        for (const h of hooks) h(1 / 240, k); world.step(events); P.time += 1 / 240; events.drainContactForceEvents((e) => touches.push({ a: e.collider1(), b: e.collider2(), f: e.maxForceMagnitude(), t: P.time }));
      }
      for (const m of movers) if (m.p1) { m.p0 = m.p1; m.q0 = m.q1; } return n;
    },
    touched() { return touches.splice(0); },
  };
  return P;
}
const xyz = (p) => ({ x: p.x, y: p.y, z: p.z }), wxyz = (q) => ({ x: q.x, y: q.y, z: q.z, w: q.w });
function nlerp(a, b, k) { const s = a.x * b.x + a.y * b.y + a.z * b.z + a.w * b.w < 0 ? -1 : 1, x = a.x + (b.x * s - a.x) * k, y = a.y + (b.y * s - a.y) * k, z = a.z + (b.z * s - a.z) * k, w = a.w + (b.w * s - a.w) * k, l = 1 / Math.hypot(x, y, z, w); return { x: x * l, y: y * l, z: z * l, w: w * l }; }
