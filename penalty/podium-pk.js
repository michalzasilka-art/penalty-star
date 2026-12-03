// podium-pk.js — Penalties' own podium after the shootout (2026-12-03, Prompt Queue card "redo the end-of-game leaderboard as a full 3D podium
// scene, unique to this sport: on the football pitch in front of the goal, with grass, the goal net and stadium lights"). Built to the ChatGPT
// reference Foxino/Foxino Sports/Podium Scenes/penalties-podium-ref.png. A shootout has two sides (FOX v ROB, or you v your friend, who shows as
// Rob), so the podium has two places, as the standings do for two players ("for 2 players only 2 places"): the winner on the tall block in the
// middle, the other on the left, the shootout's cup on a white plinth on the right. The blocks are painted like the pitch (mowing stripes,
// chalk lines), gold spark fountains either side, confetti, the crowd up. Foxino and Rob are the game's own and go back afterwards.
import * as THREE from './lib/three.module.min.js';
import * as K from '/sports/podium-kit.js?v=3';
import { POSES } from './foxino.js';
import { RPOSES, ROB_BODY_Y } from './rob.js?v=2';

const Z0 = 5.4;   // in front of the goal (its line is z = 0; the penalty spot z = 11)
// rows: [{ who: 'fox' | 'rob', name, line, me }] winner first; fox, rob: the game's characters; camera; from: { pos, look, fov } (the camera now)
export async function penaltyPodium({ scene, camera, fox, rob, rows, from }) {
  await K.fontsReady();
  const root = new THREE.Group(); root.position.set(0, 0, Z0); root.name = 'podium'; scene.add(root);
  const W = (x, y, z) => root.localToWorld(new THREE.Vector3(x, y, z));
  // the blocks: pitch green, mowing stripes, a chalk border
  const pitch = (g, W2, H2) => { for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.06)'; g.fillRect(k * W2 / 6, 0, W2 / 6 + 1, H2); }
    g.strokeStyle = 'rgba(255,255,255,.92)'; g.lineWidth = Math.max(8, W2 * 0.022); g.strokeRect(W2 * 0.05, H2 * 0.07, W2 * 0.9, H2 * 0.86); };
  const steps = K.podiumSteps({ colors: [0x2fa35c, 0x288e50, 0x288e50], heights: [1.0, 0.68], w: 1.45, d: 1.25, places: 2, look: 'plain', numCol: ['#ffd23f', '#eef2fa'], laurelOn: true, deco: pitch }); root.add(steps.group);
  const white = new THREE.MeshStandardMaterial({ color: 0xf4f6f2, roughness: 0.6 }), gold = new THREE.MeshStandardMaterial({ color: 0xffc53d, metalness: 0.85, roughness: 0.22, envMapIntensity: 1.4 });
  // the cup on its plinth, where a 3rd block would stand
  const cup = new THREE.Group(); cup.position.set(1.49, 0, 0.05); root.add(cup);
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.42, 0.9), white); plinth.position.y = 0.21; plinth.castShadow = plinth.receiveShadow = true; cup.add(plinth);
  const prof = [[0, 0], [0.2, 0], [0.2, 0.05], [0.09, 0.1], [0.06, 0.24], [0.08, 0.3], [0.2, 0.36], [0.26, 0.5], [0.27, 0.66], [0.25, 0.68]].map(([r, y]) => new THREE.Vector2(r, y));
  const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 18), gold); body.position.y = 0.42; body.castShadow = true; cup.add(body);
  for (const sd of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 6, 14, Math.PI * 1.2), gold); h.position.set(sd * 0.27, 0.42 + 0.52, 0); h.rotation.z = sd > 0 ? -Math.PI * 0.6 : Math.PI * 1.6; cup.add(h); }
  // two small spark fountains either side
  const fountains = [-2.75, 2.75].map((x) => { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 0.32, 8), new THREE.MeshStandardMaterial({ color: 0x6a3fc8, roughness: 0.5, metalness: 0.3 })); f.position.set(x, 0.16, 0.3); root.add(f); return f; });
  // soft round shadows under the blocks and the players (the sun casts none while the podium is up)
  const blobT = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 4, 32, 32, 31); gr.addColorStop(0, 'rgba(10,40,20,.45)'); gr.addColorStop(1, 'rgba(10,40,20,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const blobM = new THREE.MeshBasicMaterial({ map: blobT, transparent: true, depthWrite: false, toneMapped: false }), blobG = new THREE.PlaneGeometry(1, 1);
  const blob = (x, y, z, sx, sz) => { const m = new THREE.Mesh(blobG, blobM); m.rotation.x = -Math.PI / 2; m.scale.set(sx, sz, 1); m.position.set(x, y + 0.012, z); m.renderOrder = 1; root.add(m); };
  blob(-0.4, 0, 0.2, 4.6, 2.2); blob(1.49, 0, 0.2, 1.4, 1.4);
  // the players: the game's own Foxino and Rob, moved here (and back afterwards)
  const tags = new K.Tags(), P = [], X0 = steps.group.position;
  rows.slice(0, 2).forEach((R, i) => {
    const at = steps.tops[i].clone().add(X0), won = i === 0; blob(at.x, at.y, at.z, 0.9, 0.9);
    if (R.who === 'fox') { const back = { p: fox.root.position.clone(), r: fox.root.rotation.y }; root.add(fox.root); fox.root.position.copy(at); fox.root.rotation.y = i === 1 ? 0.3 : 0;
      const head = fox.bones && fox.bones.Head; P.push({ fox, won, back, ph: i * 1.3 });
      tags.add({ place: i + 1, name: R.name, line: R.line, me: R.me, at: head ? (v) => { head.getWorldPosition(v); v.y += 0.62 + (won ? 0.12 : 0); return v; } : W(at.x, at.y + 1.9, at.z), scale: won ? 1.12 : 1 }); }
    else { const back = { parent: rob.root.parent, p: rob.root.position.clone(), r: rob.root.rotation.y, s: rob.root.scale.x }; root.add(rob.root); rob.root.position.copy(at); rob.root.rotation.y = i === 1 ? 0.3 : 0; rob.root.scale.setScalar(back.s * 0.8);   // (the keeper is big: on the podium he is no taller than the winner)
      rob.root.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(rob.root), hh = bb.max.y - rob.root.getWorldPosition(new THREE.Vector3()).y;
      const pin = new THREE.Object3D(); pin.position.set(0, hh + 0.12 + (won ? 0.1 : 0), 0); rob.root.add(pin); P.push({ rob, won, back, pin, ph: i * 1.3 });
      tags.add({ place: i + 1, name: R.name, line: R.line, me: R.me, at: pin, scale: won ? 1.12 : 1 }); }
  });
  const conf = new K.Confetti({ n: 200, colors: [0xffd23f, 0x2fbf6a, 0xffffff, 0xff8a2a, 0x36b5e0] }), sparks = new K.Spray({ n: 240, color: 0xffd76a, size: 0.09 }); scene.add(conf.mesh, sparks.points);
  // the camera: from the end of the last kick round to the front of the podium, the goal and the floodlit stands behind
  const aspect = innerWidth / innerHeight, fov1 = aspect < 1 ? 52 : 40, d = aspect < 1 ? K.fitDistance(4.6, 3.3, fov1, aspect) : K.fitDistance(7.4, 4.0, fov1, aspect) * 1.04;
  const end = W(0.2, 1.0 + d * 0.06, 0.6 + d), look1 = W(0.05, aspect < 1 ? 1.4 : 1.55, 0);
  const path = new K.CamPath({ points: [from.pos.clone(), W(5.5, 3.6, d * 0.7 + 2), end], look0: from.look.clone(), look1, fov0: from.fov || 40, fov1, dur: 2.8, drift: 0.15 });
  const H = { t: 0, tags, P, done: false,
    rig(out) { const c = path.at(H.t); out.pos.copy(c.pos); out.look.copy(c.look); out.fov = c.fov; out.fx = 0.5; out.fy = 0.5; },
    update(dt) {
      H.t += dt; conf.update(dt); sparks.update(dt); tags.update(camera); const t = H.t;
      if (t > 2.6 && Math.floor(t * 6) !== Math.floor((t - dt) * 6)) fountains.forEach((f) => sparks.burst(f.getWorldPosition(new THREE.Vector3()).setY(0.34), 6, { up: 5.5, spread: 0.5 }));
      for (const C of P) {
        if (C.fox) C.fox.apply(C.won ? POSES.celebrate(t + C.ph) : K.FOX_POSES.clap(t, C.ph), 10, dt);
        else { C.rob.apply(C.won ? RPOSES.wave(t) : RPOSES.ready(t), 6, dt); C.rob.dive.position.set(0, ROB_BODY_Y - 0.04 + (C.won ? Math.max(0, Math.sin(t * 6)) * 0.12 : 0.02 * Math.abs(Math.sin(t * 2.6))), 0); C.rob.dive.rotation.set(0, 0, 0); if (C.rob.face) C.rob.face('happy'); }
      }
    },
    dispose() {
      for (const C of P) { if (C.fox) { scene.add(C.fox.root); C.fox.root.position.copy(C.back.p); C.fox.root.rotation.y = C.back.r; } else { (C.back.parent || scene).add(C.rob.root); C.rob.root.position.copy(C.back.p); C.rob.root.rotation.y = C.back.r; C.rob.root.scale.setScalar(C.back.s); C.rob.root.remove(C.pin); } }
      tags.remove(); scene.remove(root, conf.mesh, sparks.points);
      const seen = new Set(); for (const o of [root, conf.mesh, sparks.points]) o.traverse((m) => { if (m.geometry && !seen.has(m.geometry)) { seen.add(m.geometry); m.geometry.dispose(); }
        for (const mt of [].concat(m.material || [])) { if (seen.has(mt)) continue; seen.add(mt); for (const k in mt) if (mt[k] && mt[k].isTexture) mt[k].dispose(); mt.dispose(); } if (m.isInstancedMesh) m.dispose(); });
    },
  };
  (async () => { const at = (s) => new Promise((r) => { const w = () => (H.t >= s || H.done ? r() : requestAnimationFrame(w)); w(); });
    await at(2.4); tags.show(); await at(2.8); conf.burst(W(-0.8, 2.6, 0.4), 80, { up: 5.5, spread: 2.2 }); conf.burst(W(0.8, 2.6, 0.4), 80, { up: 5.5, spread: 2.2 });
    await at(5.0); conf.burst(W(0, 3.0, 0.4), 60, { up: 4.5, spread: 2.6 }); })();
  return H;
}
// hold until the reading time is up, or a tap after the minimum (H.t runs with the game's own time)
export function holdPodium(H, { min = 3.6, max = 8.6 } = {}) {
  return new Promise((res) => { let tapped = false; const tap = () => { if (H.t >= min) tapped = true; }; addEventListener('pointerdown', tap);
    const w = () => { if (tapped || H.t >= max) { removeEventListener('pointerdown', tap); H.tags.show(false); H.done = true; res(); } else requestAnimationFrame(w); }; w(); });
}
