// The leaves of the broad ligament, the tube and the left adnexa beside the sigmoid, as a surgeon corrected them after
// Builds 1.6 and 1.7.
// The leaves carry a net of fine vessels. Lateral to the ovary a leaf is attached to the sidewall, and the attachment
// stays where it is however the uterus is held: stretched by a uterus held to the other side, the leaf runs straight to
// it, and does not come off the wall toward the brim; left slack it lies on the sidewall.
// The tube is carried on a mesosalpinx about 1.5 cm high. It is stiff as far as its ampulla and limp beyond: its end lies
// on the ovary wherever the uterus is held, and on the ovary's cyst where it has one; it trails what carries it and
// settles; an instrument lifts it, and let go it falls back.
// With the uterus in the middle the sigmoid lies over the left brim. Where the left ovary is carried toward the midline
// it gives way, so that the infundibulopelvic ligament does not pass through it.
export default async function (page) {
  const ev = (fn, a) => page.evaluate(fn, a);
  const ok = (name, pass, info) => console.log((pass ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' ' + JSON.stringify(info) : ''));
  await ev(() => { window.__simPause = true; });
  const T = dt => ev(n => { for (let i = 0; i < n; i++) window.__sim.tick(0.033); }, Math.ceil(dt / 0.033));
  await ev(() => {
    const s = window.__sim, T3 = s.THREE, V = () => new T3.Vector3(), OV = [1.3, 0.85, 0.7], q = new T3.Quaternion(), p = V(), a = V(), b = V();
    window.__ad = {
      G: k => s.AN.side[k].cur,
      // how far a place stands off an ovary's own surface, along the line from the ovary's centre (negative: inside it)
      off(k, v) { const G = this.G(k); q.copy(G.ovQ).invert(); p.copy(v).sub(G.ovC).applyQuaternion(q); const r = Math.hypot(p.x / OV[0], p.y / OV[1], p.z / OV[2]); return ((r - 1) * p.length()) / r; },
      tube(k) { const A = this.G(k).tubeCur; return { tip: +this.off(k, A[32]).toFixed(3), least: +Math.min(...A.slice(17).map(v => this.off(k, v))).toFixed(3) }; },
      // the tube as a stiff tube would be carried: the curve through its four control points
      stiff(k) { const c = this.G(k).c, C = [c.cT, c.t1, c.t2, c.fim], out = []; for (let i = 0; i < 33; i++) { const t = (i / 32) * 3, j = Math.min(Math.floor(t), 2), f = t - j, f2 = f * f, f3 = f2 * f, p0 = C[Math.max(j - 1, 0)], p1 = C[j], p2 = C[j + 1], p3 = C[Math.min(j + 2, 3)], o = V();
        for (const e of ['x', 'y', 'z']) o[e] = 0.5 * (2 * p1[e] + (-p0[e] + p2[e]) * f + (2 * p0[e] - 5 * p1[e] + 4 * p2[e] - p3[e]) * f2 + (-p0[e] + 3 * p1[e] - 3 * p2[e] + p3[e]) * f3); out.push(o); } return out; },
      // the sharpest turn between one stretch of the limp end and the next (degrees), and its shortest stretch
      bends(k) { const A = this.G(k).tubeCur; let turn = 0, short = 9; for (let i = 17; i < 32; i++) { a.subVectors(A[i], A[i - 1]); b.subVectors(A[i + 1], A[i]); turn = Math.max(turn, (a.angleTo(b) * 180) / Math.PI); short = Math.min(short, b.length()); } return { turn: Math.round(turn), short: +short.toFixed(3) }; },
      // how far a place stands in from the anatomy case's pelvic wall (negative: under it)
      wall(v, sg) { const F = s.axPt([s.wallTh(v, sg), v.z, 0], sg, V()); return Math.hypot(F.x, F.y + 1.3) - Math.hypot(v.x, v.y + 1.3); },
      // the lateral roof of a broad ligament, the sheet between the round ligament in front and the ovary's ridge and the infundibulopelvic behind:
      // how far any of it lies off the flat sheet between the two (off); where its lateral columns are against the wall, midway between the ligaments
      // (onWall); and of its lateral fifth, which is its attachment: where the middle row is (att), how far any of it between a quarter and three
      // quarters of the way across stands off the wall (lift), and how far toward the head it reaches (top). bend: the sharpest turn along any row
      // between the uterus and the attachment (degrees)
      roof(k) { const sd = s.AN.side[k], st = sd.st.roofL, ns = st.ns, nt = st.nt, sg = sd.s, G = sd.cur, uR = s.S.side[k].round.uc, uU = s.S.side[k].uo.uc, out = { off: 0, onWall: [9, -9], att: [], lift: 0, top: -99, bend: 0 };
        const samp = (A, u, o) => { const f = Math.min(Math.max(u, 0), 1) * (A.length - 1), i = Math.min(A.length - 2, Math.floor(f)); return o.lerpVectors(A[i], A[i + 1], f - i); };
        const flat = (u, v, o) => { samp(G.round, u, o).lerp(samp(G.ridge, u, V()), v); o.y -= 0.3 * Math.sin(Math.PI * v); return o; }, P = (i, j) => V().fromArray(st.pos, (j * ns + i) * 3);
        for (let j = 1; j < nt - 1; j++) { const v = j / (nt - 1), u0 = uR + (uU - uR) * v, U = i => u0 + (1 - u0) * (i / (ns - 1));
          for (let i = 0; i < ns; i++) { const q = P(i, j); out.off = Math.max(out.off, q.distanceTo(flat(U(i), v, V())));
            if (U(i) >= 0.8 && v === 0.5) out.att.push(q.toArray()); if (U(i) >= 0.8 && v >= 0.25 && v <= 0.75) { out.lift = Math.max(out.lift, this.wall(q, sg)); out.top = Math.max(out.top, q.z); }
            if (i > 0 && U(i + 1) <= 0.8) { a.subVectors(q, P(i - 1, j)); b.subVectors(P(i + 1, j), q); out.bend = Math.max(out.bend, (a.angleTo(b) * 180) / Math.PI); } }
          if (j >= 3 && j <= 5) for (let i = ns - 3; i < ns; i++) { const w = this.wall(P(i, j), sg); out.onWall[0] = Math.min(out.onWall[0], w); out.onWall[1] = Math.max(out.onWall[1], w); } }
        for (const key of ['off', 'lift', 'top']) out[key] = +out[key].toFixed(2); out.bend = Math.round(out.bend); out.onWall = out.onWall.map(x => +x.toFixed(2)); return out; },
      // the height of the mesosalpinx under the tube, a tenth to seven tenths of the way along it: from the tube's middle to the ridge it hangs from
      meso(k) { const G = this.G(k), samp = (A, u, o) => { const f = u * (A.length - 1), i = Math.min(A.length - 2, Math.floor(f)); return o.lerpVectors(A[i], A[i + 1], f - i); }; return [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7].map(w => +samp(G.tubeAtt, w, V()).distanceTo(samp(G.ridge, 0.6 * w, V())).toFixed(2)); },
      // how far a place is from the surface of the rectosigmoid (negative: inside it)
      bowel(v) { const R = s.AN.rectumArr; let d = 1e9; for (let i = 0; i < R.length - 1; i++) { a.subVectors(R[i + 1], R[i]); const t = Math.min(1, Math.max(0, b.subVectors(v, R[i]).dot(a) / a.lengthSq())); d = Math.min(d, b.copy(R[i]).addScaledVector(a, t).distanceTo(v) - s.rectR((i + t) / (R.length - 1))); } return d; },
      // the left adnexa against the sigmoid: the least distance of the infundibulopelvic ligament's middle from the bowel's surface, the ovary's centre from it,
      // how far the bowel has given way, and where its axis is at the brim
      sig() { const G = this.G('L'); let ip = 9; for (let i = 18; i < 33; i++) ip = Math.min(ip, this.bowel(G.ridge[i])); return { ip: +ip.toFixed(2), ovary: +this.bowel(G.ovC).toFixed(2), give: +s.AX.sigP.toFixed(3), x: +s.AN.rectumArr[50].x.toFixed(2) }; },
      pose(p) { s.setPoseGoal(Object.assign({ yaw: 0, pitch: 0.17, push: 0 }, p)); for (let i = 0; i < 150; i++) s.tick(0.033); },
    };
  });

  // ---- the anatomy case ----
  await ev(() => { const s = window.__sim; s.setCase('anat'); s.AX.mode = 'tour'; s.AX.set = 'all'; s.AX.tourSide = 'R'; s.AX.path.length = 0; s.setCase('anat'); });
  await page.click('#btnBegin'); await page.mouse.move(5, 5); await T(1);

  // the vessels on the leaves: what the strips carry, and what that does to the picture
  const ves = await ev(() => {
    const s = window.__sim, leaves = ['antM', 'antL', 'roofM', 'roofL', 'postM', 'postL'], out = { carry: [], meso: [] }, strips = [];
    for (const k of ['R', 'L']) { for (const n of leaves) { const st = s.AN.side[k].st[n], v = st.geo.attributes.ves; strips.push(st); if (!v || Math.min(...v.array) !== Math.max(...v.array) || !(v.array[0] > 0.3 && v.array[0] < 0.9) || st.mesh.material !== s.MAT.leaf) out.carry.push(k + n); }
      for (const n of ['mesoM', 'mesoL']) if (s.AN.side[k].st[n].geo.attributes.ves) out.meso.push(k + n); }
    out.amount = strips[0].geo.attributes.ves ? strips[0].geo.attributes.ves.array[0] : 0;
    s.axGo(s.STEPS.findIndex(x => x.id === 'antleaf')); for (let t = 0; t < 120; t++) s.tick(0.033);
    const cv = s.renderer.domElement, shot = () => { s.render(0.5); const t = document.createElement('canvas'); t.width = cv.width; t.height = cv.height; const x = t.getContext('2d', { willReadFrequently: true }); x.drawImage(cv, 0, 0); return x.getImageData(0, 0, t.width, t.height).data; };
    const withV = shot(), kept = strips.map(st => st.geo.attributes.ves && Float32Array.from(st.geo.attributes.ves.array));
    strips.forEach(st => { const v = st.geo.attributes.ves; if (v) { v.array.fill(0); v.needsUpdate = true; } }); const without = shot();
    strips.forEach((st, i) => { const v = st.geo.attributes.ves; if (v) { v.array.set(kept[i]); v.needsUpdate = true; } }); s.render(0.5);
    let changed = 0, darker = 0, dg = 0; for (let i = 0; i < withV.length; i += 4) { const d = Math.max(Math.abs(withV[i] - without[i]), Math.abs(withV[i + 1] - without[i + 1]), Math.abs(withV[i + 2] - without[i + 2])); if (d > 10) { changed++; dg += withV[i + 1] - without[i + 1]; if (withV[i + 1] < without[i + 1]) darker++; } }
    out.px = cv.width * cv.height; out.changed = changed; out.share = +(changed / out.px * 100).toFixed(2); out.darker = changed ? +(darker / changed).toFixed(2) : 0; out.green = changed ? +(dg / changed).toFixed(1) : 0; return out;
  });
  ok('the anterior and posterior leaves and the roof of each broad ligament, twelve strips, carry the finer vessel net, all at one strength; the mesosalpinx, which has its own vessels, does not',
    !ves.carry.length && !ves.meso.length && Math.abs(ves.amount - 0.6) < 1e-6, { without: ves.carry, meso: ves.meso, strength: +ves.amount.toFixed(2) });
  ok('and it is drawn: at the anterior leaf\'s stop, taking the net off the leaves changes more than 0.3% of the picture, and nearly everywhere it was, the leaf was redder and darker with it',
    ves.share > 0.3 && ves.darker > 0.9 && ves.green < -8, { pixels: ves.px, changed: ves.changed, percent: ves.share, darker: ves.darker, green: ves.green });

  // the leaf's attachment to the sidewall
  const leaf = await ev(() => { const s = window.__sim, A = window.__ad, out = {}; s.axGo(s.STEPS.findIndex(x => x.id === 'fundus')); for (let t = 0; t < 60; t++) s.tick(0.033);
    const far = (p, k) => { A.pose(p); const r = A.roof(k); r.moved = +Math.max(...r.att.map((q, i) => Math.hypot(q[0] - out.mid[k].att[i][0], q[1] - out.mid[k].att[i][1], q[2] - out.mid[k].att[i][2]))).toFixed(4); r.up = +(r.top - out.mid[k].top).toFixed(2); delete r.att; return r; };
    A.pose({}); out.mid = { L: A.roof('L'), R: A.roof('R') };
    out.taut = [far({ yaw: 0.62 }, 'L'), far({ yaw: -0.62 }, 'R'), far({ yaw: 0.62, pitch: 1, push: 1 }, 'L'), far({ yaw: -0.62, pitch: -0.28 }, 'R'), far({ yaw: 0.62, pitch: -0.28 }, 'L'), far({ yaw: -0.62, pitch: -0.28, push: 1 }, 'R')];
    out.slack = [far({ yaw: 0.62 }, 'R'), far({ yaw: -0.62 }, 'L'), far({ pitch: -0.28 }, 'R'), far({ pitch: 1 }, 'L')]; A.pose({});
    out.rest = ['L', 'R'].map(k => ({ n: out.mid[k].att.length, off: out.mid[k].off, onWall: out.mid[k].onWall, lift: out.mid[k].lift })); delete out.mid; return out; });
  ok('with the uterus held fully to one side (plain, anteverted and pushed up, retroverted, retroverted and pushed up), the far broad ligament stays attached to the sidewall in the same place: the middle of its lateral fifth has not moved at all (in Build 1.7 it was carried 2.3 to 4.2 cm), and no part of that fifth stands more than 8 mm off the wall, against 5 mm with the uterus in the middle (2.4 to 2.8 cm)',
    leaf.rest.every(r => r.n >= 3 && r.lift < 0.55) && leaf.taut.every(r => r.moved < 0.001 && r.lift < 0.8), { rest: leaf.rest.map(r => r.lift), taut: leaf.taut.map(r => [r.moved, r.lift]) });
  ok('and it does not come off the wall toward the brim: its attachment reaches no further toward the head than with the uterus in the middle (in Build 1.7 by 1.5 to 4 cm, past the brim when retroverted)',
    leaf.taut.every(r => Math.abs(r.up) < 0.02), leaf.taut.map(r => r.up));
  ok('between the uterus and the attachment the stretched leaf runs out straight, without a shoulder: along it no stretch turns from the one before by more than 25 degrees',
    leaf.taut.every(r => r.bend < 25), leaf.taut.map(r => r.bend));
  ok('left slack, with the uterus in the middle, held to its own side, or tipped forward or back, the attachment is in the same place too, and the lateral part of the roof lies on the sidewall, within 3 mm of the wall\'s surface and 1 cm or more off the flat sheet between its ligaments: the sidewall triangle',
    leaf.slack.every(r => r.moved < 0.001 && Math.abs(r.up) < 0.02) && leaf.rest.concat(leaf.slack).every(r => r.onWall[0] > 0.03 && r.onWall[1] < 0.3 && r.off > 1), leaf.rest.concat(leaf.slack).map(r => [r.onWall, r.off]));

  // the tube's end at rest
  const rest = await ev(() => { const s = window.__sim, A = window.__ad, out = [];
    for (const [yaw, pitch, push] of [[0, 0.17, 0], [0.62, 0.17, 0], [-0.62, 0.17, 0], [0, -0.28, 0], [0, 1, 0], [0.62, 1, 1], [-0.62, -0.28, 1]]) { A.pose({ yaw, pitch, push });
      for (const k of ['R', 'L']) { const G = A.G(k), st = A.stiff(k), d = G.tubeCur.map((v, i) => v.distanceTo(st[i])); let mono = true; for (let i = 17; i < 33; i++) if (d[i] < d[i - 1] - 1e-6) mono = false;
        out.push(Object.assign({ at: [yaw, pitch, push, k].join('/'), stiff: +Math.max(...d.slice(0, 17)).toFixed(6), mono, down: +d[32].toFixed(2), high: +A.off(k, st[32]).toFixed(2) }, A.tube(k), A.bends(k))); } }
    A.pose({}); return out; });
  ok('wherever the uterus is held (seven positions to the limits of the manipulator, both sides), the tube\'s end lies on the ovary: its middle is 3 to 4.5 mm from the ovary\'s surface, which is the fimbriae\'s own half-thickness, where a stiff tube would hold it a little over a centimetre off; and no part of the tube is in the ovary',
    rest.length === 14 && rest.every(r => r.tip > 0.3 && r.tip < 0.45 && r.least > 0.19 && r.high > 1 && r.high < 1.25), rest.map(r => [r.at, r.tip, r.least, r.high]));
  ok('only the far half is limp, and gradually: as far as halfway the tube is exactly where a stiff tube would be carried, and from there each sample has come down further than the one before, the end by 8 mm, without a kink (no turn over 25 degrees between one stretch and the next; a tube carried lower and left to end where Build 1.7 ended it folded back on itself when the uterus was retroverted, turning 35 degrees)',
    rest.every(r => r.stiff < 1e-5 && r.mono && Math.abs(r.down - 0.8) < 0.02 && r.turn < 25 && r.short > 0.05), rest.map(r => [r.at, r.stiff, r.down, r.turn]));

  const meso = await ev(() => { const A = window.__ad; A.pose({}); return { R: A.meso('R'), L: A.meso('L') }; });
  ok('the mesosalpinx under the proximal and middle parts of the tube, a tenth to seven tenths of the way along it, is 1.1 to 1.6 cm high on both sides with the uterus in the middle (in Build 1.7 it was 1.3 to 2.35 cm, and over 2 cm from three tenths on)',
    ['R', 'L'].every(k => meso[k].length === 7 && meso[k].every(h => h > 1.0 && h < 1.7)), meso);

  // in motion: trailing, lifting, letting go
  const move = await ev(() => { const s = window.__sim, A = window.__ad, V3 = s.THREE.Vector3, G = A.G('R'), st = s.S.side.R, out = {};
    A.pose({ yaw: -0.62 }); s.setPoseGoal({ yaw: 0.62, pitch: 0.17, push: 0 }); let trail = 0, drawn = 0, root = 0, least = 9;
    for (let i = 0; i < 40; i++) { s.tick(0.033); trail = Math.max(trail, st.limp[16].distanceTo(G.limp[16])); drawn = Math.max(drawn, G.tubeCur[32].distanceTo(G.limp[16])); root = Math.max(root, G.tubeCur[17].distanceTo(G.limp[1])); least = Math.min(least, A.tube('R').least); }
    for (let i = 0; i < 60; i++) s.tick(0.033); out.swing = { trail: +trail.toFixed(2), drawn: +drawn.toFixed(2), root: +root.toFixed(3), least: +least.toFixed(2), after: +st.limp[16].distanceTo(G.limp[16]).toFixed(4), tip: A.tube('R').tip };
    A.pose({}); const y0 = G.tubeCur[32].y, pull = { curve: 'tube', s: s.AN.side.R.s, u: 0.92, off: new V3(0, 1.5, 0), nat: new V3() }; s.S.pulls.push(pull);
    const up = []; for (let i = 0; i < 30; i++) { s.tick(0.033); up.push(G.tubeCur[32].y - y0); } out.lift = { first: +up[0].toFixed(2), most: +Math.max(...up).toFixed(2), held: +up[29].toFixed(2), off: A.tube('R').tip, mid: +(G.tubeCur[29].y - y0).toFixed(2) };
    s.S.pulls.splice(s.S.pulls.indexOf(pull), 1); const prev = G.tubeCur.map(v => v.clone()), dn = []; let jump = 0; least = 9;
    for (let i = 0; i < 50; i++) { s.tick(0.033); for (let j = 17; j < 33; j++) { jump = Math.max(jump, G.tubeCur[j].distanceTo(prev[j])); prev[j].copy(G.tubeCur[j]); } least = Math.min(least, A.tube('R').least); dn.push(G.tubeCur[32].y - y0); }
    out.drop = { first: +dn[0].toFixed(2), third: +dn[9].toFixed(2), jump: +jump.toFixed(2), least: +least.toFixed(2), after: +Math.abs(dn[49]).toFixed(4), tip: A.tube('R').tip }; return out; });
  ok('as the uterus is swung from one side to the other the tube\'s end trails where it will settle, by more than 2 mm and never drawn more than 1.2 cm behind; the stiff half does not trail (under 0.5 mm where the limp part begins); nothing passes into the ovary on the way; and three seconds on it is at rest on the ovary',
    move.swing.trail > 0.2 && move.swing.drawn < 1.25 && move.swing.root < 0.05 && move.swing.least > 0.19 && move.swing.after < 0.002 && move.swing.tip > 0.3 && move.swing.tip < 0.45, move.swing);
  ok('held up 1.5 cm near its end, as a grasper holds it, the end comes up with what holds it, at once and without overshooting (about 1.3 cm, its share of the pull), and stands over a centimetre off the ovary on its mesosalpinx',
    move.lift.first > 0.9 && move.lift.most < 1.32 && move.lift.held > 1.2 && move.lift.off > 1.2 && move.lift.mid > 1.3, move.lift);
  ok('let go, it falls back and is not snapped back: a thirtieth of a second later the end is still most of the way up, a third of a second later still off the ovary, no part of the limp end moves more than 5 mm in one frame, nothing passes into the ovary, and after a second and a half it lies on the ovary where it lay',
    move.drop.first > 0.7 && move.drop.third > 0.02 && move.drop.third < 0.6 && move.drop.jump < 0.5 && move.drop.least > 0.19 && move.drop.after < 0.005 && move.drop.tip > 0.3 && move.drop.tip < 0.45, move.drop);

  // the ovary held aside for the sidewall's view takes the tube's end with it
  const tug = await ev(() => { const s = window.__sim, A = window.__ad, G = A.G('R'), c0 = G.ovC.clone(); s.axGo(s.STEPS.findIndex(x => x.id === 'triR')); for (let t = 0; t < 150; t++) s.tick(0.033);
    const r = Object.assign({ tug: +s.AX.tugs.R.p.toFixed(2), moved: +G.ovC.distanceTo(c0).toFixed(2) }, A.tube('R'), A.bends('R')); s.axGo(s.STEPS.findIndex(x => x.id === 'fundus')); for (let t = 0; t < 150; t++) s.tick(0.033); return r; });
  ok('at the sidewall triangle\'s stop, where the tour holds the adnexa aside, the ovary is taken more than 1.5 cm from its place and the tube\'s end goes with it, lying on it as before',
    tug.tug > 0.98 && tug.moved > 1.5 && tug.tip > 0.3 && tug.tip < 0.45 && tug.least > 0.19 && tug.turn < 30, tug);

  // the sigmoid beside the left adnexa
  const sg = await ev(() => { const s = window.__sim, A = window.__ad, out = {}; s.axGo(s.STEPS.findIndex(x => x.id === 'fundus')); A.pose({}); out.mid = A.sig();
    out.right = [{ yaw: 0.3 }, { yaw: 0.62 }, { yaw: 0.62, pitch: 1 }, { yaw: 0.62, pitch: -0.28, push: 1 }].map(p => { A.pose(p); return A.sig(); });
    A.pose({ yaw: -0.62 }); out.left = A.sig(); A.pose({}); out.back = A.sig(); return out; });
  ok('with the uterus in the middle, or held to the left, the sigmoid lies over the left brim where it did, its axis 4.1 cm to the left of the midline there: it has not given way, and it covers the top of the left infundibulopelvic ligament as before',
    sg.mid.give === 0 && sg.left.give === 0 && Math.abs(sg.mid.x + 4.1) < 0.06 && sg.left.x === sg.mid.x && sg.mid.ip < -0.5, { mid: sg.mid, left: sg.left });
  ok('with the uterus held to the right (part of the way, fully, anteverted as well, retroverted and pushed up as well) the left infundibulopelvic ligament does not pass through the sigmoid: the bowel has given way toward the midline by a centimetre or more, the ligament\'s middle is 3 mm or more from the bowel\'s surface along its whole length, and the ovary\'s centre a centimetre or more (in Build 1.7 the upper third to half of the ligament ran through the bowel, up to 1.5 cm deep)',
    sg.right.length === 4 && sg.right.every(r => r.give > 0.2 && r.x > sg.mid.x + 1 && r.ip > 0.3 && r.ovary > 1.05), sg.right);
  ok('and when the uterus is brought back to the middle the sigmoid comes back to where it lay',
    sg.back.give === 0 && sg.back.x === sg.mid.x && sg.back.ip === sg.mid.ip, sg.back);

  // on an ovary with a cyst
  await ev(() => { const s = window.__sim; s.AX.path.length = 0; s.AX.path.push('cyst'); s.AX.cyst.length = 0; s.AX.cyst.push('simple', 'dermoid', 'endo'); s.setCase('anat'); s.startCase(false); }); await page.mouse.move(5, 5); await T(1);
  const cyst = await ev(() => { const s = window.__sim, A = window.__ad, V3 = s.THREE.Vector3, out = [];
    for (const id of ['simple', 'dermoid', 'endo']) { const i = s.STEPS.findIndex(x => x.id === 'cyst' + id); if (i < 0) { out.push({ id, missing: true }); continue; } s.axGo(i); for (let t = 0; t < 150; t++) s.tick(0.033);
      const ring = s.STEPS[i].q.area(), C = new V3(); for (const p of ring) C.add(p); C.multiplyScalar(1 / ring.length); const R = ring.reduce((a, p) => a + p.distanceTo(C), 0) / ring.length;
      const k = ['R', 'L'].find(k => s.AN.side[k].ovary.children.some(m => m.userData.cyst === id && m.visible)), T2 = A.G(k).tubeCur, ball = T2.slice(5).map(v => v.distanceTo(C) - R);
      out.push(Object.assign({ id, k, R: +R.toFixed(2), clear: +Math.min(...ball).toFixed(2), tip: +Math.min(ball[27], A.off(k, T2[32])).toFixed(2), ovary: +Math.min(...T2.slice(17).map(v => A.off(k, v))).toFixed(2) }, A.bends(k))); }
    return out; });
  ok('with a simple cyst, a dermoid and an endometrioma on the ovaries, at each cyst\'s stop the tube keeps out of the cyst and out of the ovary (its middle 1.5 mm or more from each), its end lies on one or the other (within 4.5 mm), and it is not kinked or folded where it meets them (no turn over 45 degrees)',
    cyst.length === 3 && cyst.every(c => !c.missing && c.clear > 0.15 && c.ovary > 0.15 && c.tip > 0.15 && c.tip < 0.45 && c.turn < 45 && c.short > 0.05), cyst);

  // ---- the cystectomy: an ovary stretched over its cyst ----
  await ev(() => { const s = window.__sim; s.setCase('cyst'); s.startCase(false); }); await T(1.5);
  const cy = await ev(() => { const s = window.__sim, A = window.__ad, k = s.CY.K, o = k === 'R' ? 'L' : 'R', B = s.CY.ball, T2 = A.G(k).tubeCur, d = T2.slice(5).map(v => v.distanceTo(B.C) - B.R);
    return Object.assign({ k, R: +B.R.toFixed(2), clear: +Math.min(...d).toFixed(2), tip: +d[27].toFixed(2), other: A.tube(o) }, A.bends(k)); });
  ok('in the cystectomy the tube lies on the ovary that is stretched over the cyst, a ball 2.2 cm in radius: no part of it is inside, its end is within 4.5 mm of the surface and it is not kinked; the other tube\'s end lies on its own ovary',
    cy.R > 2.1 && cy.clear > 0.1 && cy.tip > 0.1 && cy.tip < 0.45 && cy.turn < 45 && cy.other.tip > 0.3 && cy.other.tip < 0.45 && cy.other.least > 0.19, cy);

  // ---- the hysterectomy: the tube freed of its mesosalpinx ----
  await ev(() => { const s = window.__sim; s.setCase('tlh'); s.startCase(false); }); await T(1.5);
  const free = await ev(() => { const s = window.__sim, A = window.__ad, G = A.G('R'), before = A.tube('R'), prev = G.tubeCur.map(v => v.clone()), jump = []; s.S.side.R.tubeGoal = 1;
    for (let i = 0; i < 60; i++) { s.tick(0.033); const now = A.G('R').tubeCur; let m = 0; for (let j = 0; j < 33; j++) { m = Math.max(m, now[j].distanceTo(prev[j])); prev[j].copy(now[j]); } jump.push(m); }
    return { before, free: s.S.side.R.tubeFree, start: +Math.max(...jump.slice(0, 3)).toFixed(3), fastest: +Math.max(...jump).toFixed(2), end: +A.G('R').tubeCur[32].distanceTo(G.c.f3).toFixed(6), other: A.tube('L') }; });
  ok('in the hysterectomy the tube\'s end lies on the ovary until its mesosalpinx is divided; then the tube leaves its place from rest, without a start (under 0.5 mm in the first tenth of a second) and no faster than it did (6.5 mm a frame), and comes to rest behind the uterus on its cornu exactly where it did before; the other tube is not disturbed',
    free.before.tip > 0.3 && free.before.tip < 0.45 && free.free === 1 && free.start < 0.05 && free.fastest < 0.65 && free.end < 1e-5 && free.other.tip > 0.3 && free.other.tip < 0.45, free);
  await ev(() => { const s = window.__sim; s.setCase('tlh'); });
}
