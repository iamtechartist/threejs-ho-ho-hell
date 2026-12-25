// From one ledge to the next. The lock wheel spins, the brass door swings in, he walks through, and there is no floor. He comes out of the dark over a roulette wheel.
import * as THREE from 'three/webgpu'; import { positionWorld, mx_noise_float, smoothstep, mix, vec3, time } from 'three/tsl'; import { flick } from './stage.js';
import one from './ledge.json'; import { here, settle } from './place.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, rnd = (a, b) => a + Math.random() * (b - a), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export function makeDescent({ P, S, stage, solid, things, imps, nuts, flames, flask, fx, sound, ui, C, game, dark, onSwap }) {
  const D = one.door, c = V(...D.c), n = V(D.n[0], 0, D.n[1]), s = V(-D.n[1], 0, D.n[0]), up = V(0, 1, 0), I = { st: null, t: 0, open: 0, next: 2, sets: [], arrive: {}, set wheel(w) { I.sets[2] = w; }, get wheel() { return I.sets[2]; }, wait: null, falls: 0, get busy() { return I.st !== null && I.st !== 'open' && I.st !== 'land' && I.st !== 'fade'; } }, T = new THREE.Matrix4(), T2 = new THREE.Matrix4(), a = V(), b = V();
  const leaf = [['door_l', -1], ['door_r', 1], ['door_w', -1]].map(([k, sd]) => { const o = stage.root.getObjectByName(k); return { o, sd, m0: o.matrix.clone(), h: c.clone().addScaledVector(s, sd * D.w), lock: k === 'door_w' }; }), lockAt = c.clone().addScaledVector(n, .20).setY(D.lock), at = (u, w = 0, y = 0) => V().copy(c).addScaledVector(n, u).addScaledVector(s, w).setY(y);
  const turn = (A, p, ax, an) => { T2.makeRotationAxis(ax, an); a.copy(p).applyMatrix4(T2); T2.setPosition(p.x - a.x, p.y - a.y, p.z - a.z); return A.premultiply(T2); }, swing = (t, t0) => { const x = (t - t0) / 1.05; return x <= 0 ? 0 : 1.76 * (1 - Math.exp(-3.6 * x) * Math.cos(5.2 * x)); };
  const pose = (t) => { for (const l of leaf) { T.copy(l.m0); if (l.lock) turn(T, lockAt, n, -9.5 * ease(0, 1.0, t)); turn(T, l.h, up, l.sd * Math.min(1.92, swing(t, l.sd > 0 ? 1.15 : 1.42))); l.o.matrix.copy(T); l.o.matrixWorldNeedsUpdate = true; } }; pose(0);
  // the fire at the foot of the well
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(D.room * 2, D.deep - .3).rotateX(-Math.PI / 2), new THREE.MeshBasicNodeMaterial()); { const p = positionWorld.xz.mul(1.1), h = smoothstep(-.6, .8, mx_noise_float(vec3(p.x, p.y, time.mul(.9))).add(mx_noise_float(vec3(p.x.mul(2.7), p.y.mul(2.7), time.mul(1.6))).mul(.5))); pool.material.colorNode = mix(vec3(1.0, .13, .012), vec3(4.6, 1.9, .36), h.mul(h)).mul(flick); pool.material.fog = false; } pool.position.copy(at(-(D.deep + .3) / 2, 0, -7.2)); pool.rotation.y = Math.atan2(D.n[0], D.n[1]); stage.root.add(pool);
  const g0 = stage.L.grate.position.clone(), well = at(-2.7, 0, -1.9), go = (st) => { I.st = st; I.t = 0; }, u = () => (S.pos.x - c.x) * n.x + (S.pos.z - c.z) * n.z, w = () => (S.pos.x - c.x) * s.x + (S.pos.z - c.z) * s.z;
  I.mark = () => (I.st === 'open' && I.t > 1.2 ? at(0, 0, 1.6) : null);
  I.unlock = () => { if (I.st === null) go('open'); };
  I.shut = () => { I.wait = null; ui.wait(null); I.st = null; I.t = I.open = 0; pose(0); if (here.n === 1) solid.open(false); stage.L.set(here.n); dark.value = 0; C.cine = null; S.wish_ = null; };
  // straight to a ledge, from a button or after a loss
  I.to = (k, slow) => { S.wish_ = null; I.next = k; go('dark'); I.quick = !slow; };
  // hand over: one set goes, the other comes
  I.sets[1] = { show(on) { stage.root.visible = on; solid.set(on); if (on) { pose(0); solid.open(false); I.open = 0; } } };
  const change = (k) => { I.sets[here.n]?.show(false); settle(k); I.sets[k].show(true); stage.L.set(k); fx.place(k); sound.place(k); dark.value = 1; onSwap(k); }, FROM = { 1: [.9, -1.5, .12, [4.6, 4.4, -6.2], [.6, .2, -.6]], 2: [0, -3.15, 0, [5.3, 5.1, -7.9], [-.7, .2, .4]], 3: [0, -2.7, 0, [3.7, 2.9, -4.9], [-.2, .6, -.4]], 5: [0, -2.2, 0, [-1.15, 2.75, -7.0], [.35, .75, 1.6]], 6: [0, -2.6, 0, [-1.1, 3.1, -7.3], [.3, 1.2, 1.4]] };
  const swap = (k) => { change(k); const f = FROM[k]; if (!f) { go('fade'); ui.quiet?.(false); I.arrive[k]?.(); return; } go('drop'); S.dropIn(f[0], f[1], f[2], 13.5, -5); C.yaw = f[2]; C.el = .16; C.cine = { p: V(...f[3]), l: V(...f[4]), w: 1, f: 54 }; };
  I.dive = (k) => { dark.value = 1; go('dark'); I.quick = false; I.next = k; };
  I.back = (k = 1) => { if (here.n !== k) { I.sets[here.n]?.show(false); settle(k); I.sets[k].show(true); stage.L.set(k); fx.place(k); sound.place(k); } I.shut(); };
  // the wheel has had enough: its chains go one after another, and down it all goes with him on it
  I.snap = () => { go('snap'); S.wish_ = V(); ui.quiet?.(true); };
  // ---------- once a picture, before he moves
  I.update = (dt) => {
    if (I.st === null) { if (here.n === 1 && game.st === 'play' && u() < 2.4 && Math.abs(w()) < 1.6) ui.tip('locked', `Locked. It takes ${game.goal} presents to open it.`); return; } I.t += dt; const t = I.t, t0 = t - dt, hit = (x) => t0 < x && t >= x;
    if (I.st === 'open') {
      if (t < 4) { pose(t); if (hit(.02)) sound.lock(); if (hit(1.02)) { sound.bolt(); C.shake = Math.max(C.shake, .5); for (let i = 0; i < 46; i++) fx.spark(a.copy(lockAt).addScaledVector(n, .1), { x: n.x * 2 + rnd(-2, 2), y: rnd(0, 3.4), z: n.z * 2 + rnd(-2, 2) }, { life: rnd(.3, .8), w: rnd(.006, .012) }); } if (hit(1.2)) { solid.open(true); sound.door(); } if (hit(1.75)) for (let i = 0; i < 9; i++) fx.puff(at(-.5, rnd(-1, 1), rnd(.2, 1.4)), 1, .5, .7, .8); const k = ease(1.1, 2.0, t); stage.L.grate.position.lerpVectors(g0, well, k); stage.L.glow = 9 + 46 * k; stage.L.grate.distance = 5.5 + 5 * k; }
      if (t > 1.6 && !S.over && S.hop === null && u() < 1.5 && Math.abs(w()) < 1.25) { go('walk'); S.wish_ = V(); S.swing = null; ui.quiet?.(true); }
    } else if (I.st === 'walk') {
      const x = u(); C.cine = { p: at(4.5, -1.35, 1.95), l: at(-.4, 0, .95), w: ease(0, .8, t), f: 46 }; a.copy(at(x > .75 && Math.abs(w()) > .12 ? .7 : -4)).sub(S.pos).setY(0).normalize(); S.wish_.copy(a).multiplyScalar(x < -D.edge - .42 ? 0 : 1); if (x < -D.edge - .42 || t > 7) { go('hang'); S.wish_.set(0, 0, 0); S.speed *= .2; }
    } else if (I.st === 'snap') {
      const W = I.wheel, CH = here.plan.chains, n_ = CH.length; if (t < .05) C.cine = { p: S.pos.clone().multiplyScalar(.25).setY(6.6).add(V(1.2, 0, -5.4)), l: S.pos.clone(), w: 0, f: 58 }; C.cine.w = ease(0, .7, t); C.cine.l.set(S.pos.x, Math.max(-6, S.pos.y) + .4, S.pos.z);
      for (let i = 0; i < n_; i++) if (hit(.35 + i * .34)) { const q = CH[i]; sound.clang(1); sound.bolt(); C.shake = Math.max(C.shake, .9 + .3 * i); a.set(Math.sin(q.a) * q.r0, 1.0, Math.cos(q.a) * q.r0); fx.burst(a, { x: -a.x / 6, y: .8, z: -a.z / 6 }, 90, 5.5); I.tilt = I.tilt ?? V(); I.tilt.x += Math.cos(q.a) * .035; I.tilt.z -= Math.sin(q.a) * .035; }
      const all = .35 + n_ * .34 + .12; if (hit(all)) { S.stepOff(0, 0); S.over.v = 0; S.over.vy = -.3; W.loose(true); sound.wail(); sound.creak(1); } W.sag(I.tilt, t < all ? 0 : Math.min(0, S.pos.y), t); dark.value = ease(all + .45, all + .95, t); if (t > all + 1.0) { W.sag(null); W.loose(false); I.tilt = null; go('dark'); I.quick = false; I.next = 6; }
    } else if (I.st === 'hang') {
      const k = ease(0, .75, t); C.cine.p.lerpVectors(at(4.5, -1.35, 1.95), at(.15, -.55, 2.75), k); C.cine.l.lerpVectors(at(-.4, 0, .95), at(-2.0, 0, .05), k); C.cine.f = 46 + 20 * k; if (hit(.30)) sound.gulp_(); if (t > .95) { go('fall'); I.falls++; S.stepOff(-n.x, -n.z); sound.wail(); }
    } else if (I.st === 'fall') { C.cine.l.lerp(a.set(S.pos.x, Math.min(.35, S.pos.y + .5), S.pos.z).lerp(at(-2.1, 0, -2), ease(0, .5, t) * .5), ease(0, .28, t)); dark.value = ease(.45, .95, t); if (t > 1.05) { go('dark'); I.quick = false; I.next = 5; }
    } else if (I.st === 'dark') { dark.value = Math.max(dark.value, I.quick ? ease(0, .22, t) : 1); if (dark.value >= .999 && t > .12) { if (I.sets[I.next]) { I.wait = null; ui.wait(null); swap(I.next); } else if (!I.wait) { I.wait = true; I.lost = false; I.bring(I.next); } else if (I.lost) { ui.onReset(1); ui.tip('nowheel', 'The next ledge didn’t load. Check your connection.', true); } else if (hit(.7)) ui.wait('Still falling…'); }
    } else if (I.st === 'drop') { dark.value = 1 - ease(0, .40, t); if (hit(.1)) sound.fallin(); C.cine.l.y = FROM[here.n][4][1] + .35 * cl(S.pos.y, 0, 5) * ease(.2, .8, t); }
    else if (I.st === 'fade') { dark.value = 1 - ease(.05, .9, t); if (t > .9) { dark.value = 0; I.st = null; } }
    else if (I.st === 'land') { const k = 1 - ease(.25, 1.35, t); if (C.cine) C.cine.w = k; if (t > 1.35) { C.cine = null; I.st = null; } }
  };
  // he comes down like a safe, and the sack bursts
  S.onArrive = () => { go('land'); S.wish_ = null; dark.value = 0; ui.quiet?.(false); sound.slam(1.2); sound.splat(); C.shake = Math.max(C.shake, 1.7); const p = S.pos; for (let i = 0; i < 16; i++) { const an = i / 16 * 6.283, x = Math.sin(an), z = Math.cos(an); fx.puff({ x: p.x + x * .4, y: .06, z: p.z + z * .4 }, 1, .5, .2, 1.4); for (let j = 0; j < 4; j++) fx.spark({ x: p.x + x * .35, y: .04, z: p.z + z * .35 }, { x: x * rnd(2, 5), y: rnd(.6, 3), z: z * rnd(2, 5) }, { life: rnd(.4, .8), w: rnd(.006, .011) }); }
    I.thrown = things.throwOut(b.set(p.x, .95, p.z), [0, 3, 7, 0, 0, 4, 0][here.n], (i, g) => { const an = S.face + wrap((i - 3) * .72 + rnd(-.12, .12)), k = rnd(1.9, 3.0); return { x: Math.sin(an) * k, y: rnd(2.4, 3.8), z: Math.cos(an) * k }; }); game.arrive(); I.arrive[here.n]?.(); };
  return I;
}
