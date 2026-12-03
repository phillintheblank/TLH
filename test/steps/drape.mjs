// The peritoneum over what lies under it. A ureter, a vessel or a nerve on the pelvic wall is seen as the peritoneum it
// raises (a drape), not as a cord lying on the peritoneum: in the anatomy case on both sides, in the pelvis the
// operations share, and over the promontory in the sacrocolpopexy. For each drape: it stands over its cord and comes
// down under the wall at its edges. From the scope: no bare cord shows through peritoneum that is whole, a click on
// the ridge is a click on the thing under it, a click on its skirt is a click on the wall, and a window opened in the
// peritoneum opens the drape with it. What lies deeper raises it less (the genitofemoral nerve) or not at all (the
// superior hypogastric plexus, a web of fine strands that lies on the left common iliac vein).
// Deeper still, the cardinal ligament: the web under the uterine artery, from the side of the cervix to the sidewall,
// marked in its cervical part. And behind the cervix, in the dressed pelvis, the uterosacral ligaments: each under a
// ridge of peritoneum that slopes away to the sidewall and into the cul-de-sac, with no bare cord to be seen.
export default async function (page) {
  const ev = (fn, a) => page.evaluate(fn, a);
  const ok = (name, pass, info) => console.log((pass ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' ' + JSON.stringify(info) : ''));
  await ev(() => { window.__simPause = true; });
  const T = dt => ev(n => { for (let i = 0; i < n; i++) window.__sim.tick(0.033); }, Math.ceil(dt / 0.033));
  await ev(() => {
    const s = window.__sim, T3 = s.THREE, V = () => new T3.Vector3(), rc = new T3.Raycaster();
    const drawn = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
    const D = (window.__dr = {
      // what is drawn first along the line of sight through a place in the picture (-1..1 each way)
      first(nx, ny) {
        rc.setFromCamera(new T3.Vector2(nx, ny), s.camera);
        for (const h of rc.intersectObjects(s.scene.children, true)) { if (!h.object.isMesh || !drawn(h.object) || (h.object.material === s.MAT.bowl && s.peelAt(h.point) > 0.5)) continue; return h; }
        return null;
      },
      // a grid of the picture: the places that show a bare cord where the peritoneum over it is whole (bare), and how many show each drape's ridge
      grid(drapes) {
        const out = { bare: [], ridge: {} };
        for (let iy = 0; iy < 26; iy++) for (let ix = 0; ix < 40; ix++) {
          const h = D.first(-0.97 + (1.94 * ix) / 39, -0.95 + (1.9 * iy) / 25); if (!h) continue; const ud = h.object.userData;
          if (ud.drape) { if (ud.drape.over(h.face)) { const key = ud.cord || ud.ent; out.ridge[key] = (out.ridge[key] || 0) + 1; } continue; }
          const d = ud.tube && drapes.find(x => x.tube === ud.tube); if (!d) continue;
          const u = ud.tube.uAt(h.face.a), i = d.d ? Math.round(((u - d.d.u0) / (d.d.u1 - d.d.u0)) * (d.d.n - 1)) : 0;
          if (!d.d ? s.peelAt(h.point) < 0.5 : i >= 0 && i < d.d.n && d.d.up[i] > 0.99 && d.d.off[i] < 0.7) out.bare.push(d.id + '@' + u.toFixed(2)); // a cord with no drape lies wholly under the wall: seen at all, it is bare
        }
        return out;
      },
      // The cords that raise no ridge of their own (they lie wholly under the wall, or under a leaf) and the uterine vessels:
      // which of them the scope sees. Each is asked at every other point of its own surface, so that a few millimetres of
      // one showing below a leaf's edge is found, which the grid of the picture can miss.
      hidden() {
        const P = new T3.Vector3(), out = [], ask = (id, mesh) => { if (!s.shown(mesh)) return; const A = mesh.geometry.attributes.position; let n = 0;
          for (let i = 0; i < A.count; i += 2) { P.fromBufferAttribute(A, i).applyMatrix4(mesh.matrixWorld).project(s.camera); if (Math.abs(P.x) > 0.98 || Math.abs(P.y) > 0.98 || P.z > 1) continue; const h = D.first(P.x, P.y); if (h && h.object === mesh) n++; }
          if (n) out.push(id + ' x' + n); };
        for (const k of ['R', 'L']) { for (const id in s.AX.c[k]) { const c = s.AX.c[k][id]; if (!c.drape && !c.bare) ask(k + id, c.t.mesh); } for (const id of ['uaA', 'uaB', 'uvA', 'uvB']) ask(k + id, s.AN.side[k].t[id].mesh); }
        return out;
      },
      // one drape against its cord's tube, as they are drawn now: over every stretch of it that stands whole, how far the
      // tube's middle lies to one side of the drape's (side), how far any point of the tube stands out of the drape, or
      // out of the wall beside it where the tube is wider than what the drape covers (out), and how far the drape's two
      // edges lie under the wall (edge: both should be about -0.04). The row at each end of a stretch is not asked: it is
      // where the ridge runs out, and as the ureter's wave passes it stands whole for a moment before its edges are down
      // (by up to 0.8 mm, in Build 2.0 as now), so that what was measured depended on the moment it was measured at.
      fit(d, tube) {
        const n = d.n, P = d.st.geo.attributes.position, NT = P.count / n, m = (NT - 1) / 2, TP = tube.mesh.geometry.attributes.position, tn = TP.count / n, a = V(), b = V(), F = V(), N = V(), B = V(), c = V();
        let side = 0, out = -9, eLo = 9, eHi = -9, rows = 0; const whole = i => d.up[i] >= 0.999 && d.off[i] + d.rad[i] >= 0.02;
        for (let i = 1; i < n - 1; i++) {
          if (!whole(i - 1) || !whole(i) || !whole(i + 1)) continue; rows++;
          F.set(d.foot[(m * n + i) * 3], d.foot[(m * n + i) * 3 + 1], d.foot[(m * n + i) * 3 + 2]); N.set(d.nrm[i * 3], d.nrm[i * 3 + 1], d.nrm[i * 3 + 2]);
          B.copy(a.fromBufferAttribute(P, (NT - 1) * n + i)).sub(b.fromBufferAttribute(P, i)); B.addScaledVector(N, -B.dot(N)).normalize();
          const row = []; for (let j = 0; j < NT; j++) { a.fromBufferAttribute(P, j * n + i).sub(F); row.push([a.dot(B), a.dot(N)]); }
          for (const j of [0, NT - 1]) { a.fromBufferAttribute(P, j * n + i); b.set(d.foot[(j * n + i) * 3], d.foot[(j * n + i) * 3 + 1], d.foot[(j * n + i) * 3 + 2]); const e = a.sub(b).dot(N); eLo = Math.min(eLo, e); eHi = Math.max(eHi, e); }
          c.set(0, 0, 0); const ring = []; for (let j = 0; j < tn; j++) { a.fromBufferAttribute(TP, i * tn + j); c.add(a); ring.push(a.clone()); } c.multiplyScalar(1 / tn).sub(F);
          side = Math.max(side, Math.abs(c.dot(B)));
          for (const q of ring) { q.sub(F); const w = q.dot(B), h = q.dot(N); let top = 0.03; for (let j = 0; j < NT - 1; j++) if (w >= row[j][0] && w <= row[j + 1][0]) top = row[j][1] + ((row[j + 1][1] - row[j][1]) * (w - row[j][0])) / (row[j + 1][0] - row[j][0] || 1); out = Math.max(out, h - top); }
        }
        return { rows, side: +side.toFixed(3), out: +out.toFixed(3), edge: [+eLo.toFixed(3), +eHi.toFixed(3)] };
      },
    });
  });

  // ---- the anatomy case ----
  await ev(() => { const s = window.__sim; s.setCase('anat'); s.AX.mode = 'tour'; s.AX.set = 'all'; s.AX.tourSide = 'R'; s.AX.path.length = 0; s.setCase('anat'); });
  await page.click('#btnBegin'); await page.mouse.move(5, 5); await T(1);
  const cords = await ev(() => { const s = window.__sim, out = { with: [], deep: [], moves: [], wrong: [] }; for (const k of ['R', 'L']) for (const id in s.AX.c[k]) { const c = s.AX.c[k][id]; (c.drape ? out.with : c.bare || c.live ? out.moves : out.deep).push(k + id); if (c.drape && (c.bare || c.live || !c.drape.rises || c.drape.mesh.material !== s.MAT.bowl)) out.wrong.push(k + id); } return out; });
  ok('each cord of the anatomy case that keeps to the wall and stands out of it has the wall\'s own peritoneum over it; those that lie wholly under the wall, and the 8 fixed to something that moves, have none',
    cords.with.length >= 26 && cords.with.length + cords.deep.length === 49 && cords.moves.length === 8 && ['ur', 'cia', 'eia', 'eiv', 'gfn', 'ovv', 'umb'].every(id => cords.with.includes('R' + id) && cords.with.includes('L' + id)) && !cords.wrong.length, { with: cords.with.length, deep: cords.deep, moves: cords.moves, wrong: cords.wrong });
  const fitAll = () => ev(() => { const s = window.__sim, D = window.__dr, bad = []; let rows = 0, side = 0, out = -9, lo = 9, hi = -9;
    for (const k of ['R', 'L']) for (const id in s.AX.c[k]) { const c = s.AX.c[k][id]; if (!c.drape) continue; const f = D.fit(c.drape, c.t); rows += f.rows; if (!f.rows) continue; side = Math.max(side, f.side); out = Math.max(out, f.out); lo = Math.min(lo, f.edge[0]); hi = Math.max(hi, f.edge[1]); if (f.side > 0.03 || f.out > -0.005 || f.edge[0] < -0.045 || f.edge[1] > -0.035) bad.push([k + id, f]); }
    return { rows, side, out, edge: [lo, hi], bad }; });
  let f1 = await fitAll(); await T(1.3); const f2 = await fitAll();
  ok('each stands over its cord: along every stretch that is whole, the cord\'s middle lies straight under the ridge (within 0.3 mm), no point of the cord stands out of it, at two moments of the pulse, and both its edges are 0.4 mm under the wall',
    f1.rows > 600 && !f1.bad.length && !f2.bad.length, { rows: f1.rows, side: Math.max(f1.side, f2.side), out: Math.max(f1.out, f2.out), edge: f1.edge, bad: f1.bad.concat(f2.bad).slice(0, 4) });

  // what lies deeper: the genitofemoral nerve's ridge, and the plexus in front of the sacrum
  const deep = await ev(() => {
    const s = window.__sim, V3 = s.THREE.Vector3, C = s.AX.c.R, out = { crest: {}, px: {} };
    const crest = c => { const d = c.drape, n = d.n, P = d.st.geo.attributes.position; let sum = 0, m = 0; for (let i = 0; i < n; i++) if (d.up[i] > 0.99) { sum += (P.getX(4 * n + i) - d.foot[(4 * n + i) * 3]) * d.nrm[i * 3] + (P.getY(4 * n + i) - d.foot[(4 * n + i) * 3 + 1]) * d.nrm[i * 3 + 1] + (P.getZ(4 * n + i) - d.foot[(4 * n + i) * 3 + 2]) * d.nrm[i * 3 + 2]; m++; } return +(sum / m).toFixed(3); };
    for (const id of ['gfn', 'ur', 'eia', 'eiv', 'cia', 'ovv', 'umb']) out.crest[id] = ['R', 'L'].map(k => crest(s.AX.c[k][id]));
    // the plexus: its strands, how wide each is, how far apart the two trunks lie, and where each branch ends
    const ids = Object.keys(C).filter(id => C[id].ent === 'shp' || /^shp/.test(id)), wide = id => { let w = 0; for (let i = 0; i <= 20; i++) w = Math.max(w, 2 * C[id].r(i / 20, 0) * (C[id].flat || 1)); return +w.toFixed(3); };
    const near = (A, q) => { let bd = 1e9; const ab = new V3(), aq = new V3(); for (let i = 0; i < A.length - 1; i++) { ab.subVectors(A[i + 1], A[i]); const t = Math.min(1, Math.max(0, aq.subVectors(q, A[i]).dot(ab) / ab.lengthSq())); bd = Math.min(bd, aq.copy(A[i]).addScaledVector(ab, t).distanceTo(q)); } return bd; };
    out.px.ids = ids; out.px.wide = ids.map(wide); const trunks = ['shp', 'shpR'].filter(id => C[id]);
    if (trunks.length === 2) { const A = C.shp.A, n = A.length - 1; let gap = 0; for (let i = Math.round(0.25 * n); i <= Math.round(0.85 * n); i++) gap = Math.max(gap, near(C.shpR.A, A[i])); out.px.apart = +gap.toFixed(2);
      out.px.ends = ids.filter(id => !trunks.includes(id)).map(id => { const A2 = C[id].A, e = q => Math.min(near(C.shp.A, q), near(C.shpR.A, q)); return [+e(A2[0]).toFixed(3), +e(A2[A2.length - 1]).toFixed(3)]; }); }
    // against the left common iliac vein, a band lying flat on the bone: for every point of every strand's surface that is over the vein, how far it stands off the vein's surface
    const vein = C.lciv, vn = vein.A.length, VP = vein.t.mesh.geometry.attributes.position, cols = VP.count / vn, rings = [], a = new V3(), b = new V3();
    for (let i = 0; i < vn; i++) { const c = new V3(); for (let j = 0; j < cols - 1; j++) c.add(a.fromBufferAttribute(VP, i * cols + j)); c.multiplyScalar(1 / (cols - 1)); const N = a.fromBufferAttribute(VP, i * cols).clone().sub(c), r = N.length(), B = b.fromBufferAttribute(VP, i * cols + Math.round((cols - 1) / 4)).clone().sub(c), rb = B.length(); rings.push({ c, N: N.normalize(), B: B.normalize(), r, rb }); }
    let inside = 0, over = 0, low = 9; const q = new V3();
    for (const id of ids) { const P = C[id].t.mesh.geometry.attributes.position; for (let i = 0; i < P.count; i++) { q.fromBufferAttribute(P, i); let R = rings[0], bd = 1e9; for (const g of rings) { const d = g.c.distanceToSquared(q); if (d < bd) { bd = d; R = g; } }
      const x = a.subVectors(q, R.c).dot(R.B), h = a.dot(R.N); if (R === rings[0] || R === rings[vn - 1] || Math.abs(x) >= R.rb) continue; const top = R.r * Math.sqrt(1 - (x / R.rb) * (x / R.rb)); over++; if (Math.abs(h) < top - 0.005) inside++; low = Math.min(low, h - top); } }
    out.px.vein = { over, inside, low: +low.toFixed(3) }; return out;
  });
  const others = ['ur', 'eia', 'eiv', 'cia', 'ovv', 'umb'];
  ok('the genitofemoral nerve lies a little under the surface and raises the peritoneum least of all that shows through it: on each side its ridge stands between 0.4 and 0.9 mm on average (it stood 1.1 mm), lower than the ureter\'s, the iliac vessels\', the ovarian vessels\' and the umbilical fold\'s',
    deep.crest.gfn.every((h, k) => h > 0.04 && h < 0.09 && others.every(id => deep.crest[id][k] > h)), deep.crest);
  ok('the superior hypogastric plexus is an open web and not a band: eight strands, two trunks about 2 mm wide and six finer branches under 1 mm, the trunks up to a centimetre apart, every branch beginning on a trunk and the four cross-branches ending on the other',
    deep.px.ids.length === 8 && deep.px.wide.every(w => w < 0.24) && deep.px.wide.filter(w => w < 0.1).length === 6 && deep.px.apart > 0.6 && deep.px.ends.every(e => e[0] < 0.03) && deep.px.ends.filter(e => e[1] < 0.03).length === 4, deep.px);
  ok('the plexus rests on the left common iliac vein and does not run through it: of the points of its strands that are over the vein, none is inside it, and the lowest is within 1 mm of its surface',
    deep.px.vein.over > 60 && deep.px.vein.inside === 0 && deep.px.vein.low > -0.005 && deep.px.vein.low < 0.1, deep.px.vein);

  // the cardinal ligament, on each side at its own stop, where the window over it is open
  const card = [];
  for (const k of ['R', 'L']) {
    await ev(k => { const s = window.__sim; s.AX.tourSide = k; s.setCase('anat'); s.startCase(false); }, k); await page.mouse.move(5, 5); await T(0.5);
    card.push(await ev(k => { const s = window.__sim, V = () => new s.THREE.Vector3(), i = s.STEPS.findIndex(x => x.id === 'card' + k); s.axGo(i); for (let t = 0; t < 150; t++) s.tick(0.033);
      const st = s.STEPS[i], G = s.AN.side[k].cur, W = s.AX.web[k], P = (a, b) => V().fromArray(W.pos, (b * W.ns + a) * 3), m = st.q.at(k, V()), d = G.ua.map(p => p.distanceTo(m)), Pk = s.axPickAt(m); let med = 9, lat = 9;
      let cx = 9; for (let b = 0; b < W.nt; b++) { med = Math.min(med, P(0, b).distanceTo(G.ua[0])); lat = Math.min(lat, P(W.ns - 1, b).distanceTo(G.ua[32])); cx = Math.min(cx, P(0, b).distanceTo(m)); }
      return { k, shown: W.mesh.visible, med: +med.toFixed(2), lat: +lat.toFixed(2), cervix: +cx.toFixed(2), art: +m.distanceTo(G.ua[0]).toFixed(2), along: +(d.indexOf(Math.min(...d)) / 32).toFixed(2), crossing: +m.distanceTo(G.ua[16]).toFixed(2), own: !!Pk.hit && st.q.hit(Pk, k), seen: s.visibleAt(m, 0.3) }; }, k));
  }
  ok('the cardinal ligament is drawn from the side of the cervix to the sidewall: on each side the web under the uterine artery begins within 3 mm of the artery\'s end on the uterus and runs out to its origin (in Build 1.7 it began a third of the way out, 3.1 cm from that end)',
    card.length === 2 && card.every(c => c.shown && c.med < 0.3 && c.lat < 0.3), card.map(c => [c.k, c.med, c.lat]));
  ok('and it is marked in its cervical part: according to PubMed, the part attached to the cervix, about 2 cm long, and the only part free of large vessels and nerves, with the ureter in the part beyond it (Samaan and colleagues, 2014, https://doi.org/10.1007/s00192-013-2248-y). On each side the mark is within 2.1 cm of the ligament\'s attachment to the cervix, on the cervical side of where the ureter passes under the uterine artery and more than a centimetre from that place; it is in the picture, and a click on it is on the ligament (in Build 1.7 the mark lay beyond the ureter, four fifths of the way out along the uterine artery and 5.75 cm from the artery\'s end on the uterus, where it is now 2.6 cm)',
    card.every(c => c.cervix < 2.1 && c.art < 3 && c.along < 0.4 && c.crossing > 1 && c.own && c.seen), card.map(c => [c.k, c.cervix, c.art, c.along, c.crossing, c.own, c.seen]));

  // from the scope, with the peritoneum whole: the views of the surface, on each side
  const views = async k => {
    const out = [];
    for (const id of ['fundus', 'bif' + k, 'urbrim' + k, 'eia' + k, 'psoas' + k, 'gfn' + k, 'tri' + k, 'urwall' + k, 'prom', 'ura', 'mfold']) {
      const r = await ev(a => { const s = window.__sim, i = s.STEPS.findIndex(x => x.id === a); if (i < 0) return null; s.axGo(i); for (let t = 0; t < 110; t++) s.tick(0.033); s.render(0.5);
        const drapes = []; for (const k of ['R', 'L']) for (const id in s.AX.c[k]) { const c = s.AX.c[k][id]; if (!c.bare && !c.live) drapes.push({ id: k + id, tube: c.t, d: c.drape || null }); }
        return Object.assign({ id: a, open: Object.values(s.AX.win).filter(w => w.g > 0.02).length }, window.__dr.grid(drapes)); }, id);
      out.push(r);
    }
    return out;
  };
  for (const k of ['R', 'L']) {
    await ev(k => { const s = window.__sim; s.AX.tourSide = k; s.setCase('anat'); s.startCase(false); }, k); await page.mouse.move(5, 5); await T(0.5);
    const vs = await views(k), miss = vs.filter(v => !v).length, bare = vs.filter(v => v && v.bare.length).map(v => [v.id, v.bare.slice(0, 3)]), sum = id => vs.reduce((a, v) => a + ((v && v.ridge[id]) || 0), 0);
    ok('the tour on the ' + (k === 'R' ? 'right' : 'left') + ', eleven views of the surface with the peritoneum whole: nowhere in the picture does a bare ureter, vessel or nerve show through it; the ureter, the iliac arteries, the genitofemoral nerve and the folds of the front wall are each seen as a ridge of peritoneum',
      !miss && vs.every(v => v.open === 0) && !bare.length && ['ur', 'cia', 'eia', 'gfn', 'umb', 'ura'].every(id => sum(id) > 3), { bare, ridges: Object.fromEntries(['ur', 'cia', 'eia', 'eiv', 'gfn', 'ovv', 'umb', 'ura'].map(id => [id, sum(id)])) });
  }
  const under = await ev(() => { const s = window.__sim, out = { seen: [], open: 0 };
    for (const id of ['isthmus', 'usl', 'cds', 'rectum', 'postleaf']) { s.axGo(s.STEPS.findIndex(x => x.id === id)); for (let t = 0; t < 110; t++) s.tick(0.033); s.render(0.5); out.open += Object.values(s.AX.win).filter(w => w.g > 0.02).length; for (const h of window.__dr.hidden()) out.seen.push(id + ': ' + h); }
    return out; });
  ok('looking behind the uterus and into the cul-de-sac with the peritoneum whole (five stops of the tour), nothing that lies under a leaf or wholly under the wall is seen at all: not the deep uterine vein below the posterior leaf\'s foot, nor the hypogastric nerve beside a fold, nor the uterine vessels',
    under.open === 0 && !under.seen.length, under);
  // a click on the ridge, a click on its skirt, and the same place with the window open
  await ev(() => { const s = window.__sim; s.AX.tourSide = 'R'; s.setCase('anat'); s.startCase(false); }); await page.mouse.move(5, 5); await T(0.5);
  const click = await ev(() => {
    const s = window.__sim, go = id => { s.axGo(s.STEPS.findIndex(x => x.id === id)); for (let t = 0; t < 110; t++) s.tick(0.033); s.render(0.5); }, V = new s.THREE.Vector3();
    const what = P => ({ hit: P.hit, ent: P.ent, side: P.side, cord: P.mesh ? P.mesh.userData.cord || null : null, drape: !!(P.mesh && P.mesh.userData.drape), tube: !!(P.mesh && P.mesh.userData.tube), u: +P.u.toFixed(3) });
    go('urwallR'); const c = s.AX.c.R.ur, d = c.drape, n = d.n, P = d.st.geo.attributes.position; let i = Math.round(0.54 * (n - 1));
    const at = j => what(s.axPickAt(V.fromBufferAttribute(P, j * n + i)));
    const ridge = at(4), mark = what(s.axPickAt(s.AXS.find(q => q.id === 'urwall').at('R', V))), skirt = [at(1), at(7)], u = c.u0 + ((c.u1 - c.u0) * i) / (n - 1);
    go('iiaR'); const open = s.AX.win.R.g, bare = what(s.axPickAt(s.AXS.find(q => q.id === 'iia').at('R', V))), has = !!s.AX.c.R.iia.drape;
    // the uterosacral ligament's ridge opens with the sidewall too: seen from straight above, the ligament itself is the first thing met on that side, and still the ridge on the other
    const rc = new s.THREE.Raycaster(), over = k => { const A = s.AN.side[k].uslArr, p = A[Math.round(0.5 * (A.length - 1))]; rc.set(new s.THREE.Vector3(p.x, p.y + 2, p.z), new s.THREE.Vector3(0, -1, 0)); const h = rc.intersectObjects([s.AN.side[k].t.usl.mesh, s.AX.fold[k].mesh], false)[0]; return h ? (h.object === s.AX.fold[k].mesh ? 'ridge' : 'ligament') : 'none'; };
    const usl = [over('R'), over('L')];
    go('urwallR'); const shut = s.AX.win.R.g, uslShut = [over('R'), over('L')];
    return { ridge, mark, skirt, u: +u.toFixed(3), open, bare, has, shut, usl, uslShut };
  });
  ok('on the sidewall with the peritoneum whole, a click on the ureter\'s mark, and one on the crest of its ridge, falls on peritoneum and is the ureter, at that place along it; a click on the ridge\'s skirt on either side is the wall',
    [click.mark, click.ridge].every(p => p.hit && p.ent === 'ureter' && p.cord === 'ur' && p.drape && !p.tube) && Math.abs(click.ridge.u - click.u) < 0.03 && click.skirt.every(p => p.hit && !p.drape && p.cord !== 'ur'), { mark: click.mark, ridge: click.ridge, u: click.u, skirt: click.skirt.map(p => p.ent) });
  ok('where a window is opened the peritoneum over the vessels opens with it: at the internal iliac artery\'s stop a click on its mark falls on the artery itself; back at a view of the surface the window is shut again',
    click.open > 0.9 && click.has && click.bare.ent === 'iia' && click.bare.tube && !click.bare.drape && click.shut < 0.02, { open: click.open, bare: click.bare, shut: click.shut });
  ok('the ridge over the uterosacral ligament opens with the sidewall as well: with the right sidewall open the right ligament is bare from above and the left is still under its ridge, and with the window shut both are under their ridges',
    click.usl.join() === 'ligament,ridge' && click.uslShut.join() === 'ridge,ridge', { open: click.usl, shut: click.uslShut });
  // the ureter's movement is seen through the peritoneum
  const wave = await ev(() => { const s = window.__sim, d = s.AX.c.R.ur.drape, n = d.n, P = d.st.geo.attributes.position, lo = new Float32Array(n).fill(9), hi = new Float32Array(n).fill(-9);
    for (let t = 0; t < 200; t++) { s.tick(0.033); for (let i = 0; i < n; i++) { const h = (P.getX(4 * n + i) - d.foot[(4 * n + i) * 3]) * d.nrm[i * 3] + (P.getY(4 * n + i) - d.foot[(4 * n + i) * 3 + 1]) * d.nrm[i * 3 + 1] + (P.getZ(4 * n + i) - d.foot[(4 * n + i) * 3 + 2]) * d.nrm[i * 3 + 2]; lo[i] = Math.min(lo[i], h); hi[i] = Math.max(hi[i], h); } }
    let best = 0, moved = 0; for (let i = 0; i < n; i++) if (d.up[i] > 0.99) { best = Math.max(best, hi[i] - lo[i]); if (hi[i] - lo[i] > 0.02) moved++; } return { rise: +best.toFixed(3), moved, n }; });
  ok('the ureter\'s vermiculation shows through it: over six and a half seconds the crest of the ridge rises and falls by more than 0.3 mm along most of the ureter', wave.rise > 0.03 && wave.moved > 0.5 * wave.n, wave);

  // ---- the total hysterectomy: the anatomy case's pelvis ----
  await ev(() => { const s = window.__sim; s.setCase('tlh'); s.startCase(false); s.S.posGuide = false; }); await page.mouse.move(5, 5); await T(1.5); // the positioning guide off, here and in the operations after it: these are checks of the peritoneum, made in each step's own view
  const tl = await ev(() => { const s = window.__sim, out = { with: [], wrong: [], plain: [] }; for (const k of ['R', 'L']) { for (const id in s.AX.c[k]) { const c = s.AX.c[k][id]; if (c.drape) { out.with.push(k + id); if (!s.shown(c.drape.mesh) || !s.PICKS.includes(c.drape.mesh) || c.drape.mesh.material !== s.MAT.bowl) out.wrong.push(k + id); } }
    if (s.URETER[k].tube.on || s.shown(s.URETER[k].drape.mesh) || s.AN['iliac' + k].ia.mesh.visible || s.AN['iliac' + k].iv.mesh.visible || s.URETER[k].arr !== s.AX.c[k].ur.A) out.plain.push(k); } out.open = Object.values(s.AX.win).filter(w => w.g > 0.02).length; return out; });
  f1 = await fitAll(); const tg = await ev(() => { const s = window.__sim; s.render(0.5); const drapes = []; for (const k of ['R', 'L']) for (const id in s.AX.c[k]) { const c = s.AX.c[k][id]; if (!c.bare && !c.live) drapes.push({ id: k + id, tube: c.t, d: c.drape || null }); } return window.__dr.grid(drapes); });
  ok('the total hysterectomy is done in the anatomy case\'s pelvis: the same cords lie on its wall with the same peritoneum over each (the ' + cords.with.length + ' of the anatomy case), drawn and able to be picked, with no window open; the plain pelvis\'s own ureters and iliac vessels are not drawn, and each ureter\'s course is the one under that peritoneum',
    tl.with.length === cords.with.length && tl.with.join() === cords.with.join() && !tl.wrong.length && !tl.plain.length && tl.open === 0, { with: tl.with.length, wrong: tl.wrong, plain: tl.plain, open: tl.open });
  ok('there too each stands over its cord, and in the opening view no bare ureter, vessel or nerve shows through the peritoneum: the ureters, the external iliac vessels and the umbilical folds are seen as ridges of it',
    f1.rows > 600 && !f1.bad.length && !tg.bare.length && ['ur', 'eia', 'umb'].every(id => tg.ridge[id] > 3), { rows: f1.rows, bad: f1.bad.slice(0, 4), bare: tg.bare.slice(0, 4), ridge: tg.ridge });
  const tp = await ev(() => { const s = window.__sim, V = new s.THREE.Vector3(), st = s.STEPS[s.S.step]; st.focus = o => o.set(4, -3.5, 4); st.dist = 9; for (let t = 0; t < 120; t++) s.tick(0.033); s.render(0.5); // look at the right ureter on the sidewall
    const c = s.AX.c.R.ur, d = c.drape, n = d.n, P = d.st.geo.attributes.position; let i = Math.round(0.5 * (n - 1)); for (; i < 0.8 * n; i++) { const p = s.axPickAt(V.fromBufferAttribute(P, 4 * n + i)); if (p.hit && p.point.distanceTo(V) < 0.05) break; }
    const p = s.axPickAt(V.fromBufferAttribute(P, 4 * n + i)), on = { ent: p.ent, side: p.side, drape: !!(p.mesh && p.mesh.userData.drape), u: +p.u.toFixed(3), want: +(c.u0 + ((c.u1 - c.u0) * i) / (n - 1)).toFixed(3) }; // the pick is one object, read before the next is taken
    return Object.assign(on, { skirt: s.axPickAt(V.fromBufferAttribute(P, 1 * n + i)).ent }); });
  ok('a click on the ridge over the right ureter is the right ureter, at that place along it, as it must be for the ureter to be identified and for heat on it to count; a click on the ridge\'s skirt is the wall',
    tp.ent === 'ureter' && tp.side === 'R' && tp.drape && Math.abs(tp.u - tp.want) < 0.03 && tp.skirt === 'wall', tp);

  // ---- the uterosacral ligaments: under the peritoneum too ----
  const us = await ev(() => {
    const s = window.__sim, T3 = s.THREE, V = new T3.Vector3(), C = new T3.Vector3(), D = window.__dr, st = s.STEPS[s.S.step], out = { on: [], lat: [], med: [], over: [], clear: [], feet: 0, pale: [], bare: 0, cord: [], mat: [], ends: [], end: [], hid: [] };
    s.setPoseGoal({ yaw: 0, pitch: 0.6, push: 0.3 }); st.focus = o => o.set(0, -4.2, -3.2); st.dist = 10; for (let t = 0; t < 150; t++) s.tick(0.033); s.render(0.5); // look into the cul-de-sac, the uterus anteverted
    const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, rc = new T3.Raycaster();
    for (const k of ['R', 'L']) {
      const f = s.AX.fold[k], P = f.pos, ns = f.ns, nt = f.nt, mid = (nt - 1) / 2, A = s.AN.side[k].uslArr, cord = s.AN.side[k].t.usl.mesh, at = (i, j) => V.set(P[(j * ns + i) * 3], P[(j * ns + i) * 3 + 1], P[(j * ns + i) * 3 + 2]);
      let lo = 9, hi = -9, clear = 9;
      for (let i = 2; i < ns - 4; i++) { // along the ligament, where it is a cord of some thickness
        const u = i / (ns - 1), x = u * (A.length - 1), a = Math.min(A.length - 2, Math.floor(x)); C.lerpVectors(A[a], A[a + 1], x - a); const rad = (0.27 - 0.09 * u) * (1 - sm(0.8, 1, u));
        const top = at(i, mid).distanceTo(C) - rad; lo = Math.min(lo, top); hi = Math.max(hi, top);
        for (let j = 0; j < nt; j++) clear = Math.min(clear, at(i, j).distanceTo(C) - rad);
        for (const j of [0, nt - 1]) { at(i, j); rc.set(new T3.Vector3(V.x, V.y + 1.5, V.z), new T3.Vector3(0, -1, 0)); const h = rc.intersectObjects(s.PICKS, false).filter(x => s.shown(x.object))[0]; if (h && h.object === f.mesh && h.point.y < V.y + 0.03) out.feet++; } // a foot that lies in the open, on top of everything
      }
      out.over.push([+lo.toFixed(3), +hi.toFixed(3)]); out.clear.push(+clear.toFixed(3)); out.cord.push(s.shown(cord));
      const what = (i, j) => { const p = s.axPickAt(at(i, j)); return p.hit ? p.ent + (p.mesh === f.mesh ? ':fold' : p.mesh === cord ? ':cord' : '') : 'none'; };
      // the lateral face is turned away from the scope here, behind the ridge: asked of the fold itself, along a line onto that face
      const face = (i, j) => { at(i, j); const n = new T3.Vector3().fromArray(f.geo.attributes.normal.array, (j * ns + i) * 3); for (const e of [1, -1]) { rc.set(V.clone().addScaledVector(n, 0.3 * e), n.clone().multiplyScalar(-e)); const h = rc.intersectObject(f.mesh, false)[0]; if (h) return f.mesh.userData.entAt(h.face); } return 'none'; };
      out.on.push(what(8, mid)); out.med.push(what(8, mid + 4)); out.lat.push(face(14, 2)); // the medial face is asked high on it: lower down it has passed under the flank of the bowel
      out.mat.push(f.mesh.material === s.MAT.fold && s.AX.skirt[k].mesh.material === s.MAT.fold && s.MAT.fold.map === s.MAT.bowl.map); out.ends.push([+A[0].x.toFixed(1), +A[A.length - 1].x.toFixed(1)]);
      let top = -9; for (let j = 0; j < nt; j++) { at(ns - 1, j); rc.set(new T3.Vector3(V.x, V.y + 3, V.z), new T3.Vector3(0, -1, 0)); const h = rc.intersectObjects(s.PICKS, false).filter(x => s.shown(x.object) && x.object !== f.mesh && x.object !== s.AX.skirt[k].mesh)[0]; if (h) top = Math.max(top, V.y - h.point.y); } out.end.push(+top.toFixed(2)); // how high the fold's far end stands over what lies there
      const col = f.geo.attributes.color.array, g = (i, j) => col[(j * ns + i) * 3 + 1]; out.pale.push([+g(8, mid).toFixed(2), +g(8, nt - 2).toFixed(2)]);
    }
    for (let iy = 0; iy < 26; iy++) for (let ix = 0; ix < 40; ix++) { const h = D.first(-0.97 + (1.94 * ix) / 39, -0.95 + (1.9 * iy) / 25); if (h && (h.object === s.AN.side.R.t.usl.mesh || h.object === s.AN.side.L.t.usl.mesh)) out.bare++; }
    // A fold's medial face against the rectosigmoid, with the uterus anteverted in the midline and deviated each way: how many
    // points of it lie out across the top of the bowel (nearer the bowel's axis than three quarters of its radius, above its
    // middle, and more than 8 mm out from the crest). In Build 2.0 there were 42, 33 and 26.
    const R = s.AN.rectumArr, rectR = u => 1.3 * (1 + 0.13 * Math.pow(Math.abs(Math.sin(u * 27 + Math.sin(u * 9))), 0.55) + 0.05 * Math.sin(u * 13 + 1)); out.across = [];
    for (const p of [{ yaw: 0, pitch: 0.95, push: 0.7 }, { yaw: -0.55, pitch: 0.9, push: 0.6 }, { yaw: 0.55, pitch: 0.9, push: 0.6 }]) {
      s.setPoseGoal(p); for (let t = 0; t < 150; t++) s.tick(0.033); s.render(0.5); for (const h of D.hidden()) out.hid.push(h); let n = 0;
      for (const k of ['R', 'L']) { const f = s.AX.fold[k], P = f.pos, ns = f.ns, nt = f.nt, mid = (nt - 1) / 2;
        for (let i = 0; i < ns; i++) for (let j = mid + 3; j < nt; j++) { const q = (j * ns + i) * 3, c = (mid * ns + i) * 3; let b = 0, bd = 9; for (let m = 0; m < 36; m++) { const d = Math.hypot(R[m].x - P[q], R[m].z - P[q + 2]); if (d < bd) { bd = d; b = m; } }
          const r = rectR(b / (R.length - 1)); if (bd < 0.75 * r && Math.hypot(P[q] - P[c], P[q + 2] - P[c + 2]) > 0.8 && P[q + 1] > R[b].y + 0.3 * r) n++; } }
      out.across.push(n); }
    return out; });
  ok('each uterosacral ligament lies under peritoneum, as the ureter does: all along it the peritoneum\'s crest stands between half a millimetre and 3 mm clear of the ligament, no part of the fold comes nearer to it than that, and looking into the cul-de-sac no bare ligament is seen anywhere',
    us.over.every(o => o[0] > 0.05 && o[1] < 0.3) && us.clear.every(c => c > 0.04) && us.bare === 0 && us.cord.every(Boolean), { crestClear: us.over, least: us.clear, bare: us.bare });
  ok('the ridge and the sheet beside it are the wall\'s own peritoneum, drawn with its texture; the two ligaments diverge from the cervix, 2 cm apart there and over 7 cm apart where they have sunk into the wall, and each ridge runs out to nothing there, its far end within half a millimetre of the wall\'s surface',
    us.mat.every(Boolean) && us.ends[0][0] - us.ends[1][0] < 2.6 && us.ends[0][1] - us.ends[1][1] > 7 && us.end.every(e => e < 0.05), { material: us.mat, ends: us.ends, farEndOverTheWall: us.end });
  ok('no fold lies across the rectosigmoid: with the uterus anteverted in the midline and deviated to each side, no point of a fold\'s medial face lies out over the top of the bowel (in Build 2.0, 42, 33 and 26 did)',
    us.across.join() === '0,0,0', { across: us.across });
  ok('and in those three positions nothing that lies under a leaf or under the wall shows below a leaf\'s edge or beside a fold', !us.hid.length, { seen: us.hid });
  ok('a click on the ridge is the uterosacral ligament, and falls on peritoneum, not on a cord; the peritoneum is paler over the ligament than on the faces of the fold, the ligament showing through it',
    us.on.join() === 'usl:fold,usl:fold' && us.pale.every(c => c[0] > c[1] + 0.15), { ridge: us.on, pale: us.pale });
  ok('on each side of the ridge the peritoneum goes on without a break: the medial face is the peritoneum of the cul-de-sac, the lateral face is the foot of the posterior leaf, and neither ends in the open, each foot lying under the floor, the rectum or the vagina, or under the leaf\'s own foot',
    us.med.every(e => e === 'wall:fold') && us.lat.every(e => e === 'post') && us.feet === 0, { medial: us.med, lateral: us.lat, feetInTheOpen: us.feet });

  // ---- the plain pelvis, which the other operations keep ----
  await ev(() => { const s = window.__sim; s.setCase('lsh'); s.startCase(false); }); await T(6); // long enough for the scope to come to the opening view from wherever the last check left it
  const op = await ev(() => {
    const s = window.__sim, D = window.__dr, V = new s.THREE.Vector3(), il = s.PICKS.filter(m => m.userData.ent === 'iliac'), ur = s.PICKS.filter(m => m.userData.ent === 'ureter');
    const drapes = ['R', 'L'].map(k => ({ id: k + 'ureter', tube: s.URETER[k].tube, d: s.URETER[k].drape })), fit = drapes.map(x => D.fit(x.d, x.tube));
    s.render(0.5); const g = D.grid(drapes), d = s.URETER.R.drape, n = d.n, P = d.st.geo.attributes.position;
    const st = s.STEPS[s.S.step]; st.focus = o => o.set(4, -1.3, 7); st.dist = 8; for (let t = 0; t < 120; t++) s.tick(0.033); s.render(0.5); // look at the right ureter at the brim
    const brim = D.grid(drapes);
    let i = Math.round(0.1 * (n - 1)); for (; i < 0.5 * n; i++) { const p = s.axPickAt(V.fromBufferAttribute(P, 4 * n + i)); if (p.hit && p.point.distanceTo(V) < 0.05) break; } // the first place along it whose crest the scope sees
    const p = s.axPickAt(V.fromBufferAttribute(P, 4 * n + i)), pick = { ent: p.ent, side: p.side, drape: !!(p.mesh && p.mesh.userData.drape), u: +p.u.toFixed(3), want: +(i / (n - 1)).toFixed(3) }, q = s.axPickAt(V.fromBufferAttribute(P, 1 * n + i));
    return { usl: ['R', 'L'].map(k => [s.shown(s.AN.side[k].t.usl.mesh), s.shown(s.AX.fold[k].mesh)].join()).join(' '), iliac: il.length, iliacDrapes: il.filter(m => m.userData.drape && m.material === s.MAT.bowl && s.shown(m)).length, ureter: ur.map(m => (m.userData.drape ? 'drape' : m.userData.tube ? 'tube' : '?')).sort().join(), fit, bare: g.bare, ridge: g.ridge, brim,
      pick, skirt: q.ent, near: +q.point.distanceTo(V).toFixed(2) };
  });
  ok('in the supracervical hysterectomy, on the plain pelvis, the iliac vessels are drawn as the peritoneum over them and nothing else (an artery and a vein on each side), and each ureter is a cord with the peritoneum over it; the uterosacral ligaments there are still cords in the open, with no fold over them',
    op.iliac === 4 && op.iliacDrapes === 4 && op.ureter === 'drape,drape,tube,tube' && op.usl === 'true,false true,false', { iliac: op.iliac, drapes: op.iliacDrapes, ureter: op.ureter, usl: op.usl });
  ok('the ureter lies straight under its ridge and nowhere stands out of it; in the opening view no bare ureter shows on the wall and the ureter is seen as a ridge of peritoneum, and at the right pelvic brim the ureter and the iliac vessels both are',
    op.fit.every(f => f.rows > 15 && f.side < 0.03 && f.out < -0.005 && f.edge[0] > -0.045 && f.edge[1] < -0.035) && !op.bare.length && op.ridge.ureter > 3 && !op.brim.bare.length && op.brim.ridge.ureter > 3 && op.brim.ridge.iliac > 20, { fit: op.fit, bare: op.bare.concat(op.brim.bare), opening: op.ridge, brim: op.brim.ridge });
  ok('looking at the right pelvic brim, a click on the ridge over the ureter is the right ureter, at that place along it, as it must be for the ureter to be identified and for heat on it to count; a click on the ridge\'s skirt is the wall just under it',
    op.pick.ent === 'ureter' && op.pick.side === 'R' && op.pick.drape && Math.abs(op.pick.u - op.pick.want) < 0.03 && op.skirt === 'wall' && op.near < 0.15, { pick: op.pick, skirt: op.skirt, near: op.near });

  // ---- the sacrocolpopexy's promontory ----
  await ev(() => { const s = window.__sim; s.setCase('scp'); s.startCase(false); }); await T(1.5);
  const sc = await ev(() => {
    const s = window.__sim, of = e => s.PICKS.filter(m => m.userData.ent === e && s.shown(m)).map(m => (m.userData.drape ? 'drape' : m.userData.tube ? 'tube' : '?')).sort().join();
    const ups = () => s.SC.ms.map(v => [+Math.min(...v.d.up).toFixed(2), +Math.max(...v.d.up).toFixed(2), Array.from(v.d.up).filter((x, i) => x < 0.05 && v.up0[i] > 0.99).length]);
    const whole = ups(); s.S.scp.cutGoal = 0.3; for (let t = 0; t < 90; t++) s.tick(0.033); const cut = ups(); s.S.scp.cutGoal = 0; for (let t = 0; t < 90; t++) s.tick(0.033);
    return { civ: of('civ'), msv: of('msv'), whole, cut, back: ups() };
  });
  ok('over the promontory the left common iliac vein is drawn as the peritoneum over it alone, and each middle sacral vessel is a cord with peritoneum over it',
    sc.civ === 'drape' && sc.msv === 'drape,drape,tube,tube', { civ: sc.civ, msv: sc.msv });
  ok('the peritoneum over the middle sacral vessels opens with the incision: whole before it, let down along the stretch the incision uncovers and standing beyond it, and whole again when the peritoneum is closed',
    sc.whole.every(u => u[2] === 0) && sc.cut.every(u => u[2] >= 4 && u[1] > 0.99) && sc.back.every(u => u[2] === 0), sc);
  await ev(() => { const s = window.__sim; s.setCase('tlh'); });
}
