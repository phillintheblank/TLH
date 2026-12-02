// Benign ovarian cysts in the pelvic anatomy tour: the start sheet's rows for them; the three cysts measured (which
// ovary, how big, how much ovary is left, the colour of the cortex over each); the stops they add to a tour; what the
// scope sees and what a click names; the two drawings under the picture, cut open and on ultrasound, measured against
// what each kind is known to show; that an ovary carries one cyst at a time; that a cyst goes with its ovary, rests on
// what is round it through the manipulator's whole range, and lifts its ovary where it must; that it is not drawn while
// the adnexa are held aside; that the rest of the tour still finds its own structures round them; that with fibroids
// added as well a cyst rests on them too; and that leaving the tour leaves nothing of them behind.
export default async function (page) {
  const ev = (fn, a) => page.evaluate(fn, a);
  const ok = (name, pass, info) => console.log((pass ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' ' + JSON.stringify(info) : ''));
  await ev(() => { window.__simPause = true; });
  const T = dt => ev(n => { for (let i = 0; i < n; i++) window.__sim.tick(0.033); }, Math.ceil(dt / 0.033));
  const IDS = ['simple', 'dermoid', 'endo'], box = (t, row) => '#caseOpts .optrow:nth-child(' + (row || 4) + ') button:text-is("' + t + '")';
  const click = async sel => { await page.click(sel); await page.waitForTimeout(40); };
  const r2 = o => JSON.parse(JSON.stringify(o, (k, v) => (typeof v === 'number' ? +v.toFixed(2) : v)));
  const sheet = () => ev(() => {
    const s = window.__sim;
    return { rows: [...document.querySelectorAll('#caseOpts .optrow')].map(r => ({ label: r.firstChild.textContent, b: [...r.querySelectorAll('button')].map(b => b.textContent + (b.classList.contains('on') ? '*' : '')), tips: [...r.querySelectorAll('button')].map(b => b.title) })),
      n: s.STEPS.length, ids: s.STEPS.map(x => x.id), kept: localStorage.getItem('tlh.anat.v1'), added: s.AX.px.items().map(q => q.id), drawn: s.AX.CYSTS.filter(c => s.shown(c.mesh)).map(c => c.id) };
  });
  const on = row => row.b.filter(b => /\*$/.test(b)).join();
  const before = await ev(() => { const s = window.__sim; for (let i = 0; i < 10; i++) s.tick(0.033); return { picks: s.PICKS.length, ov: ['R', 'L'].map(k => s.AN.side[k].ovary.quaternion.toArray()) }; });

  // ---- the start sheet ----
  await click('#caseList .case:has-text("Pelvic anatomy")');
  await click('#caseOpts button:has-text("Ovarian cysts")'); let m = await sheet();
  ok('choosing Ovarian cysts on the start sheet brings a row of three, Simple cyst, Dermoid and Endometrioma, none of them chosen, each box saying what its kind is; the tour is still the normal one of 56 stops',
    m.rows.length === 4 && m.rows[2].label === 'Pathology' && m.rows[2].b.join() === 'Fibroids,Ovarian cysts*' && m.rows[3].label === 'Cysts' && m.rows[3].b.join() === 'Simple cyst,Dermoid,Endometrioma' && m.rows[3].tips.every(t => t.length > 20) && m.n === 56 && !m.drawn.length, { rows: m.rows.map(r => r.label), b: m.rows[3] && m.rows[3].b, n: m.n });
  for (const t of ['Endometrioma', 'Simple cyst', 'Dermoid']) await click(box(t));
  m = await sheet();
  ok('several can be chosen at once: all three make a tour of 59 stops that begins with the simple cyst, the dermoid and the endometrioma, in that order whichever was clicked first',
    on(m.rows[3]) === 'Simple cyst*,Dermoid*,Endometrioma*' && m.n === 59 && m.ids.slice(0, 4).join() === 'cystsimple,cystdermoid,cystendo,fundus' && m.added.join() === 'cystsimple,cystdermoid,cystendo', { on: on(m.rows[3]), n: m.n, first: m.ids.slice(0, 4) });
  ok('they are on the ovaries before the tour is begun: the endometrioma on the left, and on the right, which has two, the first of them', m.drawn.join() === 'simple,endo', m.drawn);
  await click(box('Dermoid')); m = await sheet();
  ok('a second click takes one out again, and what is chosen is kept for next time', m.n === 58 && m.ids.slice(0, 3).join() === 'cystsimple,cystendo,fundus' && /"path":\["cyst"\]/.test(m.kept) && /"cyst":\["endo","simple"\]/.test(m.kept), { n: m.n, kept: m.kept });
  await click('#caseOpts button:has-text("Ovarian cysts")'); const off = await sheet();
  await click('#caseOpts button:has-text("Ovarian cysts")'); m = await sheet();
  ok('taking Ovarian cysts out removes its row from the sheet and its cysts from the pelvis, and putting it back brings the same ones back', off.rows.length === 3 && off.n === 56 && !off.drawn.length && m.rows.length === 4 && on(m.rows[3]) === 'Simple cyst*,Endometrioma*' && m.n === 58 && m.drawn.join() === 'simple,endo', { off: [off.rows.length, off.n, off.drawn], on: m.rows[3] && on(m.rows[3]) });
  await click('#caseOpts button:has-text("Name it")'); const name = await sheet();
  await click('#caseOpts button:has-text("Tour")');
  ok('Find it and Name it keep to the normal pelvis: with cysts chosen for the tour, Name it still has its 62 items and no cyst is drawn', name.rows.length === 2 && name.n === 62 && !name.drawn.length && !name.ids.some(id => /^cyst/.test(id)), { n: name.n, drawn: name.drawn });
  await click('#caseOpts button:has-text("Fibroids")'); for (const t of ['7', '5']) await click(box(t)); await click(box('Dermoid', 5)); m = await sheet();
  ok('fibroids and cysts can be added together: each has its own row, and the tour begins with the fibroids, then the cysts, then the fundus',
    m.rows.length === 5 && m.rows[2].b.join() === 'Fibroids*,Ovarian cysts*' && m.rows[3].label === 'FIGO types' && m.rows[4].label === 'Cysts' && m.n === 61 && m.ids.slice(0, 6).join() === 'figo5,figo7,cystsimple,cystdermoid,cystendo,fundus', { rows: m.rows.map(r => r.label), n: m.n, first: m.ids.slice(0, 6) });
  for (const t of ['7', '5']) await click(box(t)); await click('#caseOpts button:has-text("Fibroids")'); // the fibroids out again: the tour that follows has the three cysts

  // ---- the three cysts, measured ----
  const tab = await ev(() => {
    const s = window.__sim, p = new s.THREE.Vector3(), out = { ids: [], bad: [], g: {} };
    for (const cy of s.AX.CYSTS) {
      out.ids.push(cy.id); const q = cy.q;
      if (!cy.n || !cy.tip || cy.f.length !== 3 || !cy.w || !/^<b>Cut open, and on ultrasound\.<\/b>/.test(cy.cap) || !s.AXV[q.v] || s.AXV[q.v]().thru != null || typeof q.at !== 'function' || typeof q.hit !== 'function' || typeof q.inset !== 'function' || q.insetW !== 348) out.bad.push(cy.id);
      const pos = cy.mesh.geometry.attributes.position, col = cy.mesh.geometry.attributes.color, ov = cy.sd.ovary.geometry.attributes.position, c = [0, 0, 0]; let mn = 1e9, mx = 0, free = 0, long = 0, dark = 0;
      for (let i = 0; i < pos.count; i++) { const d = p.fromBufferAttribute(pos, i).distanceTo(cy.L), r = col.getX(i), g = col.getY(i), b = col.getZ(i); mn = Math.min(mn, d); mx = Math.max(mx, d); c[0] += r / pos.count; c[1] += g / pos.count; c[2] += b / pos.count; if (0.3 * r + 0.59 * g + 0.11 * b < 0.5) dark++; }
      for (let i = 0; i < ov.count; i++) { p.fromBufferAttribute(ov, i); long = Math.max(long, p.length()); if (p.distanceTo(cy.L) > cy.R) free++; } // the ovary's own surface: how long the ovary is, and how much of it lies outside the cyst
      out.g[cy.id] = { k: cy.k, on: cy.mesh.parent === s.AN.side[cy.k].ovary, cm: 2 * cy.R, mn: mn / cy.R, mx: mx / cy.R, ovary: 2 * long, free: free / ov.count, col: c, dark: dark / pos.count };
    }
    return out;
  });
  const g = tab.g, all = fn => IDS.every(id => fn(g[id]));
  ok('there are three cysts, a simple cyst, a dermoid and an endometrioma, each with a name, what it is, how it looks and what is inside it, why it matters, a view of its own and its two drawings with their caption', tab.ids.join() === IDS.join() && !tab.bad.length, { ids: tab.ids, bad: tab.bad });
  ok('the simple cyst and the dermoid are in the right ovary and the endometrioma in the left; they are 3.8, 4.4 and 3.5 cm across, each drawn as a cover on its ovary that is a ball of that size, drawn out a little where it runs into the ovary',
    g.simple.k === 'R' && g.dermoid.k === 'R' && g.endo.k === 'L' && all(o => o.on && o.mn > 0.95 && o.mx > 1 && o.mx < 1.15) && Math.abs(g.simple.cm - 3.8) < 1e-9 && Math.abs(g.dermoid.cm - 4.4) < 1e-9 && Math.abs(g.endo.cm - 3.5) < 1e-9, r2(g));
  ok('each is larger than its ovary is long, and part of the ovary still shows beside it: more than half beside the simple cyst and the dermoid, and less beside the endometrioma, which has taken up most of its ovary',
    all(o => o.cm > o.ovary) && g.simple.free > 0.5 && g.dermoid.free > 0.5 && g.endo.free > 0.1 && g.endo.free < 0.4, IDS.map(id => [id, +g[id].ovary.toFixed(2), +g[id].free.toFixed(2)]));
  ok('the stretched cortex over each has that kind\'s colour: blue-grey over the simple cyst, yellow-white over the dermoid, and over the endometrioma a pale wall with dark blue-brown showing through most of it',
    g.simple.col[2] > 1.3 * g.simple.col[0] && g.simple.dark === 0 && g.dermoid.col[0] > 1.2 * g.dermoid.col[2] && Math.min(...g.dermoid.col) > 0.75 && g.dermoid.dark === 0 && g.endo.dark > 0.4 && g.endo.dark < 0.9, IDS.map(id => [id, g[id].col.map(v => +v.toFixed(2)), +g[id].dark.toFixed(2)]));

  // ---- a tour with all three ----
  await page.click('#btnBegin'); await page.mouse.move(5, 5); await T(1);
  const look = () => ev(() => {
    const s = window.__sim, st = s.STEPS[s.S.step], cy = s.AX.ovc.by[st.id.slice(4)], V3 = s.THREE.Vector3, at = st.q.at(null, new V3()), pr = s.proj(at.toArray()), vw = document.getElementById('view').getBoundingClientRect(), P = s.axPickAt(at), ov = cy.sd.ovary, pos = ov.geometry.attributes.position, p = new V3(), cv = document.getElementById('axMap').getBoundingClientRect();
    const hit = !!P.hit && st.q.hit(P), ent = P.ent, what = s.axWhat(P); // read now: the next pick is given back in the same object
    s.ui(); ov.updateMatrixWorld(true);
    let beside = 0, named = 0; // the ovary's own surface where it stands clear of the cyst and the scope can see it: what a click there names
    for (let j = 0; j < pos.count; j += 3) { if (p.fromBufferAttribute(pos, j).distanceTo(cy.L) < cy.R + 0.25) continue; const Q = s.axPickAt(p.applyMatrix4(ov.matrixWorld)); if (Q.hit && Q.mesh === ov) { beside++; if (s.axWhat(Q) === (cy.k === 'R' ? 'Right ovary' : 'Left ovary')) named++; } }
    return { id: cy.id, title: document.getElementById('stepTitle').textContent, phase: document.getElementById('stepPhase').textContent, on: pr.x > 12 && pr.y > 12 && pr.x < vw.width - 12 && pr.y < vw.height - 12, hull: st.q.area().length, hit, ent, what, name: cy.n, beside, named,
      choice: (document.querySelector('#stepChoices button') || {}).textContent || null, thru: s.AX.thru, glass: s.UT.mesh.material !== s.MAT.uterus, cap: document.querySelector('.axmap p').textContent, w: Math.round(cv.width), h: Math.round(cv.height), off: p.copy(cy.L).applyMatrix4(ov.matrixWorld).distanceTo(cy.Cw), arm: cy.Cw.distanceTo(ov.position) / cy.L.length(), C: cy.Cw.toArray() };
  });
  // what is drawn under the picture: the cyst cut open on the left, and on ultrasound on the right. Places are in the drawing's own points (348 by 112).
  const ink = () => ev(() => {
    const cv = document.getElementById('axMap'), t = document.createElement('canvas'); t.width = cv.width; t.height = cv.height; const x = t.getContext('2d', { willReadFrequently: true }); x.drawImage(cv, 0, 0);
    const d = x.getImageData(0, 0, t.width, t.height).data, k = cv.width / 348, px = (X, Y) => { const i = 4 * (Math.round(Y * k) * t.width + Math.round(X * k)); return [d[i], d[i + 1], d[i + 2]]; };
    // the scan: the probe's apex above the top edge, the cyst, and where a dermoid's nodule is drawn on its near wall (its middle 12/40 of the cyst's radius inside the wall, toward eleven o'clock)
    const ax = 264, ay = -14, cx = 268, cy = 55, Rc = 29, nx = cx - 0.34 * 0.7 * Rc, ny = cy - 0.94 * 0.7 * Rc, nR = 11, cr = Math.hypot(cx - ax, cy - ay), cth = Math.atan2(cx - ax, cy - ay), half = Math.asin(Rc / cr), nr = Math.hypot(nx - ax, ny - ay), nth = Math.atan2(nx - ax, ny - ay), nhalf = Math.asin(nR / nr);
    const A = {}; for (const key of ['inside', 'behind', 'beside', 'tissue', 'nodule', 'shadow']) A[key] = { n: 0, s: 0, s2: 0, hi: 0 };
    const add = (a, v) => { a.n++; a.s += v; a.s2 += v * v; if (v > 150) a.hi++; };
    for (let Y = 0; Y < 112; Y++) for (let X = 180; X < 348; X++) {
      const v = px(X, Y)[0], r = Math.hypot(X - ax, Y - ay), th = Math.atan2(X - ax, Y - ay), dc = Math.hypot(X - cx, Y - cy), rel = Math.abs(th - cth) / half, dn = Math.hypot(X - nx, Y - ny), deep = r > cr + Rc + 3 && r < 105;
      if (!(r > 18 && r < 119 && Math.abs(th) < (32 * Math.PI) / 180)) continue; // outside the sector
      if (dc < Rc - 3 && dn > nR + 2 && !(Math.abs(th - nth) < nhalf && r > nr)) add(A.inside, v); // within the cyst, clear of its wall, and of where a dermoid has its nodule and the nodule's shadow
      if (dn < nR - 3) add(A.nodule, v);
      if (deep && rel < 0.55) add(A.behind, v); // deep to the cyst
      if (deep && rel > 1.12) add(A.beside, v); // as deep, to either side of it
      if (dc > Rc + 4 && r < cr && rel > 1.12) add(A.tissue, v); // tissue beside the cyst, nearer the probe
      if (Math.abs(th - nth) < 0.6 * nhalf && r > 97 && r < 105) add(A.shadow, v); // deep to the cyst, straight behind the nodule
    }
    const echo = {}; for (const key in A) { const a = A[key], mean = a.s / a.n; echo[key] = { mean, cv: Math.sqrt(Math.max(0, a.s2 / a.n - mean * mean)) / (mean || 1), hi: a.hi }; }
    // what is bright in the nodule, by the picture's own pixels: how much of the nodule it takes up (of), and each
    // patch of it (pixels that touch) of min pixels or more, largest first
    const patches = (inside, bright, min) => {
      const W = t.width, seen = new Uint8Array(W * t.height), out = []; let all = 0, lit = 0;
      for (let y = 0; y < t.height; y++) for (let x = 0; x < W; x++) { if (!inside(x / k, y / k)) continue; all++; const i0 = y * W + x; if (!bright(d[4 * i0], d[4 * i0 + 1], d[4 * i0 + 2])) continue; lit++; if (seen[i0]) continue;
        const st = [i0]; seen[i0] = 1; let n = 0;
        while (st.length) { const i = st.pop(), px0 = i % W, py0 = (i / W) | 0; n++; for (const [qx, qy] of [[px0 + 1, py0], [px0 - 1, py0], [px0, py0 + 1], [px0, py0 - 1]]) { const j = qy * W + qx; if (qx < 0 || qy < 0 || qx >= W || qy >= t.height || seen[j] || !inside(qx / k, qy / k) || !bright(d[4 * j], d[4 * j + 1], d[4 * j + 2])) continue; seen[j] = 1; st.push(j); } }
        if (n >= min * k * k) out.push(Math.round(n / (k * k))); }
      return { of: +(lit / all).toFixed(3), all: Math.round(all / (k * k)), patches: out.sort((p, q) => q - p) };
    };
    const hard = patches((X, Y) => Math.hypot(X - nx, Y - ny) < nR + 3 && Math.hypot(X - cx, Y - cy) < Rc - 1.5, r => r > 150, 3);
    // the shadows: along an arc deep to the cyst, the runs of beams that are dark, in degrees, with the lit gaps between them
    const runs = []; { const lim = 0.3 * (A.beside.s / A.beside.n); let from = null; for (let a = cth - half; a <= cth + half + 1e-9; a += 0.004) { let sum = 0, n = 0; for (let r = 97; r < 105; r += 0.5) { sum += px(ax + r * Math.sin(a), ay + r * Math.cos(a))[0]; n++; } const dark = sum / n < lim; if (dark && from == null) from = a; if (!dark && from != null) { runs.push(+(((a - from) * 180) / Math.PI).toFixed(1)); from = null; } } if (from != null) runs.push(+(((cth + half - from) * 180) / Math.PI).toFixed(1)); }
    // the section's nodule, 12 points inside the wall toward the lower right: what is white in it (the crowns of teeth)
    const white = patches((X, Y) => Math.hypot(X - (100 + 28 * Math.cos(0.75)), Y - (59 + 28 * Math.sin(0.75))) < 19, (r, g, b) => Math.min(r, g, b) > 228, 5);
    echo.hard = hard; echo.runs = runs.filter(w => w > 0.6); echo.white = white;
    // the section: what the cyst holds, within 30 points of its centre, and a follicle in what is left of the ovary
    const c = [0, 0, 0]; let n = 0, lum = 0, dark = 0;
    for (let Y = 20; Y < 100; Y++) for (let X = 60; X < 140; X++) if (Math.hypot(X - 100, Y - 59) < 30) { const q = px(X, Y), l = 0.3 * q[0] + 0.59 * q[1] + 0.11 * q[2]; c[0] += q[0]; c[1] += q[1]; c[2] += q[2]; lum += l; n++; if (l < 110) dark++; }
    return { echo, cut: { rgb: c.map(v => v / n), lum: lum / n, dark, fol: px(28, 58) } };
  });
  const carry = () => ev(() => { const s = window.__sim; return ['R', 'L'].map(k => (s.AX.ovc.now[k] ? s.AX.ovc.now[k].id : '-')).join() + ' ' + s.AX.CYSTS.filter(c => s.shown(c.mesh) && c.mesh.scale.x > 0.999).map(c => c.id).join(); });
  const seen = {}, pic = {}, had = [], bad1 = [], bad2 = [];
  for (let i = 0; i < 3; i++) {
    await ev(i => window.__sim.axGo(i), i); await T(3.7);
    const a = seen[IDS[i]] = await look(); pic[IDS[i]] = await ink(); had.push(await carry());
    await page.keyboard.press('p'); await T(1.2); const b = await look();
    if (!(a.id === IDS[i] && a.title === a.name && a.phase === 'Ovarian cysts' && a.on && a.hull > 20 && a.hit && a.what === a.name && a.ent === 'ovary' && a.off < 0.01 && Math.abs(a.arm - 1) < 0.01)) bad1.push([a.id, a.title, a.phase, a.on, a.hit, a.what, a.off, a.arm]);
    if (!(a.choice === null && a.thru === 0 && !a.glass && b.choice === null && b.thru === 0 && !b.glass)) bad2.push([a.id, a.choice, b.choice, b.thru, b.glass]);
  }
  ok('each cyst has a stop under Ovarian cysts: its outline is in the picture, on the cover as it is drawn on the ovary, and a click on it names it', !bad1.length, bad1);
  ok('what is left of the ovary beside the simple cyst and beside the dermoid is still named as the ovary', ['simple', 'dermoid'].every(id => seen[id].beside > 20 && seen[id].named === seen[id].beside), IDS.map(id => [id, seen[id].beside, seen[id].named]));
  ok('a cyst is shown as the scope sees it, with nothing to see through: no choice is offered at its stop, and P changes nothing', !bad2.length, bad2);
  await ev(() => window.__sim.axGo(3)); await T(2.5); had.push(await carry());
  const map = await ev(() => { const cv = document.getElementById('axMap').getBoundingClientRect(); return { w: Math.round(cv.width), h: Math.round(cv.height), cap: document.querySelector('.axmap p').textContent, id: window.__sim.STEPS[window.__sim.S.step].id }; });
  await ev(() => window.__sim.axGo(0)); await T(2.5); had.push(await carry());
  await ev(() => window.__sim.axGo(3)); await T(2.5); had.push(await carry());
  ok('an ovary carries one cyst at a time: the right has the simple cyst at its stop and the dermoid at the dermoid\'s, and keeps the one it has until the tour comes to the other\'s; the left has the endometrioma throughout',
    had.join('|') === ['simple,endo simple,endo', 'dermoid,endo dermoid,endo', 'dermoid,endo dermoid,endo', 'dermoid,endo dermoid,endo', 'simple,endo simple,endo', 'simple,endo simple,endo'].join('|'), had);

  // ---- the two drawings under the picture ----
  ok('at a cyst\'s stop the drawing under the picture is twice the map\'s width and holds the cyst cut open beside its ultrasound, with a caption that says so; at the next stop it is the map again',
    IDS.every(id => seen[id].w === 348 && seen[id].h === 112 && /^Cut open, and on ultrasound\./.test(seen[id].cap)) && map.id === 'fundus' && map.w === 168 && map.h === 112 && /^Where the scope is looking/.test(map.cap), { cyst: IDS.map(id => [seen[id].w, seen[id].h]), map });
  const E = id => pic[id].echo, C = id => pic[id].cut, brighter = id => E(id).behind.mean / E(id).beside.mean, num = o => r2(Object.fromEntries(Object.entries(o).filter(([, v]) => v.mean != null).map(([k, v]) => [k, [v.mean, v.cv, v.hi]])));
  ok('on ultrasound the simple cyst has no echoes within it, and the tissue behind it is brighter than the tissue as deep to either side of it', E('simple').inside.mean < 15 && E('simple').inside.hi === 0 && brighter('simple') > 1.5, { brighterBehind: +brighter('simple').toFixed(2), echo: num(E('simple')) });
  ok('the endometrioma is filled with low echoes, far more even than the tissue beside it, with nothing bright in them: ground glass. It has more echoes than the simple cyst and lets less sound through',
    E('endo').inside.mean > 40 && E('endo').inside.mean < 100 && E('endo').inside.cv < 0.2 && E('endo').tissue.cv > 0.25 && E('endo').inside.hi === 0 && E('simple').inside.mean < 0.25 * E('endo').inside.mean && brighter('endo') > 1.15 && brighter('endo') < brighter('simple') - 0.2 && E('endo').shadow.mean > 0.8 * E('endo').beside.mean, { brighterBehind: +brighter('endo').toFixed(2), echo: num(E('endo')) });
  const D = E('dermoid');
  ok('the dermoid has a nodule on its near wall, brighter than its sebum but not a bright ball: what is bright in it is tooth and bone, three separate patches or more, the largest under a fifth of the nodule and all of them together under a third',
    D.nodule.mean > 1.5 * D.inside.mean && D.hard.patches.length >= 3 && D.hard.patches[0] < 0.2 * D.hard.all && D.hard.of > 0.04 && D.hard.of < 0.33 && E('simple').hard.patches.length === 0 && E('endo').hard.patches.length === 0 && E('simple').nodule.mean < 15 && E('endo').nodule.mean < 100, { hard: D.hard, simple: E('simple').hard, endo: E('endo').hard, echo: num(D) });
  ok('each of them casts a dark shadow of its own through the cyst and the tissue behind it, of different widths, with lit tissue between; the other two cysts cast none; and the rest of the dermoid has bright lines and dots in it',
    D.runs.length >= 2 && Math.max(...D.runs) > 1.4 * Math.min(...D.runs) && D.runs.reduce((a, b) => a + b, 0) < 0.5 * ((2 * 180) / Math.PI) * Math.asin(29 / Math.hypot(4, 69)) && E('simple').runs.length === 0 && E('endo').runs.length === 0 && D.inside.hi > 40, { shadowsDeg: D.runs, simple: E('simple').runs, endo: E('endo').runs, lines: D.inside.hi });
  ok('cut open, the dermoid\'s nodule holds teeth: the white crowns of two, apart from each other; the other two cysts have nothing white there',
    D.white.patches.length === 2 && E('simple').white.patches.length === 0 && E('endo').white.patches.length === 0, { dermoid: D.white, simple: E('simple').white, endo: E('endo').white });
  ok('cut open, the simple cyst holds pale, clear fluid; the dermoid yellow sebum with dark hair in it; the endometrioma dark brown fluid; and in each a follicle shows in what is left of the ovary',
    C('simple').lum > 200 && C('simple').dark < 5 && C('dermoid').rgb[0] - C('dermoid').rgb[2] > 60 && C('dermoid').dark > 150 && C('endo').lum < 80 && C('endo').rgb[0] > C('endo').rgb[2] + 20 && IDS.every(id => C(id).fol[2] > C(id).fol[0] + 20), IDS.map(id => [id, C(id).rgb.map(Math.round), Math.round(C(id).lum), C(id).dark, C(id).fol]));

  // ---- a cyst rests on what is round it ----
  // How far each cyst that is drawn reaches into the uterus, the pelvic wall, the rectosigmoid or a fibroid, as they are drawn (cm, by 150 rays from its centre), and which of them.
  const reach = () => ev(() => {
    const s = window.__sim, THREE = s.THREE, rc = new THREE.Raycaster(), d = new THREE.Vector3(), out = {}, into = [s.UT.mesh, s.AN.bowl, s.PICKS.find(x => x.userData.ent === 'rectum')].concat(s.AX.FIGO.flatMap(f => f.out.filter(x => s.shown(x)))); s.scene.updateMatrixWorld(true);
    for (const cy of s.AX.CYSTS) {
      if (!s.shown(cy.mesh)) continue; let deep = 0, what = '';
      for (let j = 0; j < 150; j++) { const y = 1 - (2 * (j + 0.5)) / 150, r = Math.sqrt(1 - y * y), a = j * 2.39996; rc.set(cy.Cw, d.set(r * Math.cos(a), y, r * Math.sin(a))); rc.far = cy.R; for (const o of into) { const h = rc.intersectObject(o, false); if (h.length && cy.R - h[0].distance > deep) { deep = cy.R - h[0].distance; what = o.userData.ent; } } }
      out[cy.id] = { deep, what };
    }
    return out;
  });
  // the manipulator's whole range: retroverted, neutral and anteverted, each in the midline and pushed to either side as far as it goes, and pushed cephalad
  const POSES = {}; for (const [pn, pitch] of [['retroverted', -0.28], ['neutral', 0.17], ['anteverted', 1]]) for (const [yn, yaw] of [['pushed left', -0.62], ['midline', 0], ['pushed right', 0.62]]) POSES[pn + ', ' + yn] = { yaw, pitch, push: 0 };
  POSES['neutral, cephalad'] = { yaw: 0, pitch: 0.17, push: 1 }; POSES['anteverted, cephalad'] = { yaw: 0, pitch: 1, push: 1 };
  const lies = {}, bad3 = []; let most = 0;
  for (let i = 0; i < 3; i++) {
    await ev(i => window.__sim.axGo(i), i); await T(1.5); const id = IDS[i]; lies[id] = {};
    for (const name in POSES) {
      await ev(p => window.__sim.setPoseGoal(p), POSES[name]); await T(4);
      const a = await ev(id => { const s = window.__sim, cy = s.AX.ovc.by[id], ov = cy.sd.ovary; ov.updateMatrixWorld(true); return { C: cy.Cw.toArray(), off: cy.L.clone().applyMatrix4(ov.matrixWorld).distanceTo(cy.Cw), arm: cy.Cw.distanceTo(ov.position) / cy.L.length(), lift: cy.lift.off.length() }; }, id), r = (await reach())[id];
      lies[id][name] = a; most = Math.max(most, r.deep);
      if (!(a.off < 0.01 && Math.abs(a.arm - 1) < 0.01 && r.deep < 0.05)) bad3.push([id, name, +a.off.toFixed(3), +a.arm.toFixed(3), +r.deep.toFixed(2) + r.what]);
    }
    await ev(p => window.__sim.setPoseGoal(p), POSES['neutral, midline']); await T(4); lies[id].after = await ev(id => window.__sim.AX.ovc.by[id].lift.off.length(), id);
  }
  const far = (id, a, b) => Math.hypot(...[0, 1, 2].map(k => lies[id][a].C[k] - lies[id][b].C[k])), own = id => (id === 'endo' ? 'neutral, pushed left' : 'neutral, pushed right');
  ok('a cyst goes with its ovary and rests on what is round it: through the manipulator\'s whole range (eleven positions for each cyst) each stays on its ovary, at its own distance from the ovary\'s centre, and lies clear of the uterus, the pelvic wall and the rectosigmoid, to within half a millimetre',
    !bad3.length && IDS.every(id => far(id, 'neutral, midline', 'anteverted, midline') > 0.4), { bad: bad3, deepest: +most.toFixed(2), movedWithAnteversion: IDS.map(id => +far(id, 'neutral, midline', 'anteverted, midline').toFixed(2)) });
  ok('where turning on its ovary is not enough a cyst lifts the ovary: with the uterus neutral none of the three lifts it, with the uterus pushed to the cyst\'s own side each lifts it by more than half a centimetre, and it comes down again when the uterus is brought back',
    IDS.every(id => lies[id]['neutral, midline'].lift < 0.1 && lies[id][own(id)].lift > 0.5 && lies[id].after < 0.1), IDS.map(id => [id, +lies[id]['neutral, midline'].lift.toFixed(2), +lies[id][own(id)].lift.toFixed(2), +lies[id].after.toFixed(2)]));

  // ---- not drawn while the adnexa are held aside ----
  const held = () => ev(() => { const s = window.__sim; return { id: s.STEPS[s.S.step].id, tug: s.AX.tug, p: +s.AX.tugs.R.p.toFixed(2), right: s.AX.CYSTS.filter(c => c.k === 'R').map(c => (s.shown(c.mesh) ? +c.mesh.scale.x.toFixed(2) : 0)), left: s.shown(s.AX.ovc.by.endo.mesh) ? +s.AX.ovc.by.endo.mesh.scale.x.toFixed(2) : 0 }; });
  const ti = await ev(() => { const s = window.__sim; return s.STEPS.findIndex(st => s.axV(st).tug); });
  await ev(() => window.__sim.axGo(3)); await T(2.5); const h0 = await held();
  await ev(i => window.__sim.axGo(i), ti); await T(0.3); const h1 = await held(); await T(3); const h2 = await held();
  await ev(() => window.__sim.axGo(3)); await T(3); const h3 = await held();
  ok('a cyst is not drawn while the adnexa are held aside to show the sidewall: at the first such stop the right ovary\'s cyst shrinks into the ovary as they are taken up and is gone, the endometrioma on the other side is untouched, and going back to the fundus brings it back',
    ti > 3 && h0.right.join() === '0,1' && h1.tug === 'R' && h1.right[1] > 0.02 && h1.right[1] < 0.98 && h2.p === 1 && h2.right.join() === '0,0' && h3.right.join() === '0,1' && [h0, h1, h2, h3].every(h => h.left === 1), { stop: h2.id, h0, h1, h2, h3 });

  // ---- the rest of the tour, with all three in the pelvis ----
  const walk = async side => {
    await ev(k => { const s = window.__sim; s.AX.tourSide = k; s.setCase('anat'); s.startCase(false); }, side); await page.mouse.move(5, 5);
    const n = await ev(() => window.__sim.STEPS.length), bad = [], into = []; let seen = 0, worst = 0;
    for (let i = 0; i < n; i++) {
      const r = await ev(i => {
        const s = window.__sim, st = s.STEPS[i], q = st.q, V3 = s.THREE.Vector3, vw = document.getElementById('view').getBoundingClientRect(), out = [];
        s.axGo(i); for (let k = 0; k < 110; k++) s.tick(0.033);
        if (i > 2) for (const k of s.axSides(st)) { const p = q.at(k, new V3()), pr = s.proj(p.toArray()), P = s.axPickAt(p); if (!(P.hit && q.hit(P, k) && pr.x > 12 && pr.y > 12 && pr.x < vw.width && pr.y < vw.height)) out.push(st.id + (k || '') + ': ' + (P.hit ? s.axWhat(P) || P.ent : 'nothing')); }
        return { id: st.id, out };
      }, i);
      if (i > 2) seen++; for (const b of r.out) bad.push(b);
      const at = await reach(); for (const id in at) { worst = Math.max(worst, at[id].deep); if (at[id].deep > 0.05) into.push(r.id + ': ' + id + ' ' + at[id].deep.toFixed(2) + ' into the ' + at[id].what); }
    }
    return { n, seen, bad, into, worst: +worst.toFixed(2) };
  };
  const wr = await walk('R');
  ok('with all three cysts in the pelvis, every structure of the normal tour is still marked in the picture and a click on its mark falls on the structure itself (shown on the right)', wr.n === 59 && wr.seen === 56 && !wr.bad.length, { n: wr.n, seen: wr.seen, bad: wr.bad });
  const wl = await walk('L');
  ok('and the same with the tour shown on the left, which has 54 of them', wl.n === 57 && wl.seen === 54 && !wl.bad.length, { n: wl.n, seen: wl.seen, bad: wl.bad });
  ok('through both tours, at every stop, every cyst that is drawn lies clear of the uterus, the pelvic wall and the rectosigmoid, to within half a millimetre', !wr.into.length && !wl.into.length, { into: wr.into.concat(wl.into), deepest: [wr.worst, wl.worst] });
  await ev(() => { delete window.__sim.AX.tourSide; });

  // ---- with fibroids in the pelvis as well ----
  const both = await ev(() => { const s = window.__sim; s.AX.path.push('fib'); for (const t of ['5', '6', '7', '8', '2-5']) s.AX.figo.push(t); s.setCase('anat'); s.startCase(false); return { first: s.STEPS.slice(0, 9).map(x => x.id).join(), drawn: s.AX.FIGO.filter(f => f.out.some(x => s.shown(x))).map(f => f.t).join() }; });
  await page.mouse.move(5, 5); const bad4 = []; let most4 = 0;
  for (let i = 5; i < 8; i++) for (const name of ['as shown', 'neutral, pushed left', 'neutral, pushed right', 'retroverted, midline']) {
    await ev(i => window.__sim.axGo(i), i); await T(1.5); if (POSES[name]) await ev(p => window.__sim.setPoseGoal(p), POSES[name]); await T(4);
    const at = await reach(); for (const id in at) { most4 = Math.max(most4, at[id].deep); if (at[id].deep > 0.05) bad4.push([IDS[i - 5], name, id, +at[id].deep.toFixed(2) + ' into ' + at[id].what]); }
  }
  ok('with the five fibroids that stand out of the uterus added as well, a cyst rests on a fibroid as it does on the uterus: at each cyst\'s stop, as shown, with the uterus pushed to either side as far as it goes, and retroverted, no cyst reaches into a fibroid, the uterus, the wall or the rectosigmoid, to within half a millimetre',
    both.first === 'figo5,figo6,figo7,figo8,figo2-5,cystsimple,cystdermoid,cystendo,fundus' && both.drawn === '5,6,7,8,2-5' && !bad4.length, { bad: bad4, deepest: +most4.toFixed(2) });

  // ---- leaving ----
  const gone = await ev(() => { const s = window.__sim; s.setCase('tlh'); for (let i = 0; i < 10; i++) s.tick(0.033); return { drawn: s.AX.CYSTS.filter(c => s.shown(c.mesh)).map(c => c.id), on: s.AX.ovc.on, picks: s.PICKS.length, own: s.PICKS.filter(x => x.userData.cyst).length, ov: ['R', 'L'].map(k => s.AN.side[k].ovary.quaternion.toArray()) }; });
  const turn = Math.max(...[0, 1].map(i => 2 * Math.acos(Math.min(1, Math.abs(gone.ov[i].reduce((a, v, j) => a + v * before.ov[i][j], 0))))));
  ok('leaving the anatomy case leaves nothing of them behind: no cyst is drawn, nothing of theirs can be pointed at, and each ovary lies as it did before', !gone.drawn.length && !gone.on && gone.picks === before.picks && gone.own === 0 && turn < 1e-6, { drawn: gone.drawn, picks: [gone.picks, before.picks], own: gone.own, turn });
  const back = await ev(() => { const s = window.__sim; s.setCase('anat'); return { n: s.STEPS.length, drawn: s.AX.CYSTS.filter(c => s.shown(c.mesh)).map(c => c.id).join(), fib: s.AX.FIGO.filter(f => f.out.some(x => s.shown(x))).map(f => f.t).join() }; });
  ok('coming back to it finds the same three cysts chosen, and the five fibroids', back.n === 64 && back.drawn === 'simple,endo' && back.fib === '5,6,7,8,2-5', back);
  await ev(() => { const s = window.__sim; s.AX.path.length = 0; s.AX.figo.length = 0; s.AX.cyst.length = 0; localStorage.removeItem('tlh.anat.v1'); s.setCase('anat'); });
}
