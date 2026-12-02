// Fibroids in the pelvic anatomy tour: the start sheet's rows for them; the ten fibroids measured against the FIGO
// definitions; the stops they add to a tour; what the scope sees and what a click names, with the uterus as it is and
// seen through; the section drawn under the picture; the pedunculated one hanging on its stalk; that the rest of the
// tour still finds its own structures round them; and that leaving the tour leaves nothing of them behind.
export default async function (page) {
  const ev = (fn, a) => page.evaluate(fn, a);
  const ok = (name, pass, info) => console.log((pass ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' ' + JSON.stringify(info) : ''));
  await ev(() => { window.__simPause = true; });
  const T = dt => ev(n => { for (let i = 0; i < n; i++) window.__sim.tick(0.033); }, Math.ceil(dt / 0.033));
  const TYPES = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '2-5'], box = t => '#caseOpts .optrow:nth-child(4) button:text-is("' + t.replace('-', '–') + '")';
  const click = async sel => { await page.click(sel); await page.waitForTimeout(40); };
  const sheet = () => ev(() => {
    const s = window.__sim, F = s.AX.FIGO;
    return { rows: [...document.querySelectorAll('#caseOpts .optrow')].map(r => ({ label: r.firstChild.textContent, b: [...r.querySelectorAll('button')].map(b => b.textContent + (b.classList.contains('on') ? '*' : '')), tips: [...r.querySelectorAll('button')].map(b => b.title) })),
      n: s.STEPS.length, ids: s.STEPS.map(x => x.id), kept: localStorage.getItem('tlh.anat.v1'), added: s.AX.px.items().map(q => q.id), drawn: F.filter(f => f.out.concat(f.inn).some(m => s.shown(m))).map(f => f.t) };
  });
  const before = await ev(() => { const s = window.__sim; return { picks: s.PICKS.length }; });

  // ---- the start sheet ----
  await click('#caseList .case:has-text("Pelvic anatomy")');
  let m = await sheet();
  ok('with Tour chosen the start sheet offers pathology to add to the pelvis: two boxes, Fibroids and Ovarian cysts, neither chosen, and the tour is the normal one of 56 stops', m.rows.length === 3 && m.rows[2].label === 'Pathology' && m.rows[2].b.join() === 'Fibroids,Ovarian cysts' && m.n === 56 && !m.drawn.length, { rows: m.rows.map(r => r.label), b: m.rows[2] && m.rows[2].b, n: m.n });
  await click('#caseOpts button:has-text("Find it")'); const find = await sheet();
  await click('#caseOpts button:has-text("Tour")'); m = await sheet();
  ok('the pathology row is offered for a tour only: it goes when Find it is chosen and comes back with Tour', find.rows.length === 2 && m.rows.length === 3, { find: find.rows.length, tour: m.rows.length });
  await click('#caseOpts button:has-text("Fibroids")'); m = await sheet();
  ok('choosing Fibroids brings a row of the ten FIGO types, 0 to 8 and the hybrid 2–5, none of them chosen, each box saying what its type is',
    m.rows.length === 4 && m.rows[2].b.join() === 'Fibroids*,Ovarian cysts' && m.rows[3].label === 'FIGO types' && m.rows[3].b.join() === '0,1,2,3,4,5,6,7,8,2–5' && m.rows[3].tips.every(t => /^Type \d/.test(t) && t.length > 20) && m.n === 56 && !m.drawn.length, { b: m.rows[3] && m.rows[3].b, n: m.n });
  for (const t of ['5', '7', '4']) await click(box(t));
  m = await sheet();
  ok('several types can be chosen at once: 4, 5 and 7 make a tour of 59 stops that begins with those three in FIGO order, whichever was clicked first', m.rows[3].b.filter(b => /\*$/.test(b)).join() === '4*,5*,7*' && m.n === 59 && m.ids.slice(0, 4).join() === 'figo4,figo5,figo7,fundus', { on: m.rows[3].b.filter(b => /\*$/.test(b)), n: m.n, first: m.ids.slice(0, 4) });
  ok('the two of those that lift the serosa are on the uterus before the tour is begun; the intramural one has nothing to show', m.drawn.join() === '5,7' && m.added.join() === 'figo4,figo5,figo7', { drawn: m.drawn, added: m.added });
  await click(box('5')); m = await sheet();
  ok('a second click takes a type out again, and what is chosen is kept for next time', m.n === 58 && m.drawn.join() === '7' && /"path":\["fib"\]/.test(m.kept) && /"figo":\["7","4"\]/.test(m.kept), { n: m.n, kept: m.kept });
  await click('#caseOpts button:has-text("Fibroids")'); const off = await sheet();
  await click('#caseOpts button:has-text("Fibroids")'); m = await sheet();
  ok('taking Fibroids out removes its types from the sheet and its fibroids from the pelvis, and putting it back brings the same types back', off.rows.length === 3 && off.n === 56 && !off.drawn.length && m.rows.length === 4 && m.rows[3].b.filter(b => /\*$/.test(b)).join() === '4*,7*' && m.n === 58, { off: [off.rows.length, off.n, off.drawn], on: m.rows[3] && m.rows[3].b });
  await click('#caseOpts button:has-text("Name it")'); const name = await sheet();
  await click('#caseOpts button:has-text("Tour")');
  ok('Find it and Name it keep to the normal pelvis: with fibroids chosen for the tour, Name it still has its 62 items and no fibroid is drawn', name.rows.length === 2 && name.n === 62 && !name.drawn.length && !name.ids.some(id => /^figo/.test(id)), { n: name.n, drawn: name.drawn });

  // ---- the ten fibroids, against the FIGO definitions ----
  const tab = await ev(() => {
    const s = window.__sim, V3 = s.THREE.Vector3, FB = s.AX.fib, out = { types: [], bad: [], g: {} };
    const way = { 0: [0, 1, 0], 1: [-1, 0, 0], 2: [1, 0, 0], 3: [0, 1, 0], 4: [0, 0, 1] }; // for one in the wall or the cavity: the way from the cavity to it
    for (const f of s.AX.FIGO) {
      out.types.push(f.t); const q = f.q;
      if (!f.n || !f.tip || f.f.length !== 3 || !f.w || !s.AXV[q.v] || typeof q.at !== 'function' || typeof q.hit !== 'function' || typeof q.inset !== 'function' || ![0, 1].includes(q.v && s.AXV[q.v]().thru)) out.bad.push(f.t);
      const a = f.N ? f.N.clone() : new V3(...way[f.t]), n = 400, c = { '-1': 0, 0: 0, 1: 0 }, p = new V3();
      for (let i = 0; i < n; i++) c[FB.where(p.copy(f.C).addScaledVector(a, f.R * ((2 * (i + 0.5)) / n - 1)))]++; // its diameter, along its own axis: how much of it is in the cavity, in the wall, and beyond the serosa
      out.g[f.t] = { cav: c['-1'] / n, wall: c[0] / n, out: c[1] / n, stalk: f.stalk ? f.stalk[1] / f.R : null, y: f.C.y, lid: !!f.lid, near: FB.where(p.copy(f.C).addScaledVector(a, -(f.R + 0.06))), far: FB.where(p.copy(f.C).addScaledVector(a, f.R + 0.06)) };
    }
    return out;
  });
  const g = tab.g, r2 = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'number' ? +v.toFixed(2) : v]));
  ok('there are ten fibroids, one for each FIGO type and the hybrid, each with a name, what it is and how it looks, why it matters, a view and a section drawing', tab.types.join() === TYPES.join() && !tab.bad.length, { types: tab.types, bad: tab.bad });
  ok('type 0 lies wholly within the cavity, on a stalk no wider than a tenth of its diameter', g[0].cav === 1 && g[0].stalk <= 0.1001 && !g[0].lid, r2(g[0]));
  ok('type 1 stands in the cavity with less than half of its diameter in the wall; type 2 has at least half in the wall; neither reaches the serosa', g[1].cav > 0.5 && g[1].wall > 0.05 && g[1].wall < 0.5 && g[1].out === 0 && g[2].wall >= 0.5 && g[2].cav > 0.05 && g[2].out === 0 && g[2].far === 0 && !g[1].lid && !g[2].lid, [r2(g[1]), r2(g[2])]);
  ok('type 3 is wholly in the wall but in contact with the endometrium; type 4 is wholly in the wall and clear of both the endometrium and the serosa, which it does not lift', g[3].wall === 1 && g[3].near === -1 && g[3].far === 0 && g[4].wall === 1 && g[4].near === 0 && g[4].far === 0 && !g[3].lid && !g[4].lid, [r2(g[3]), r2(g[4])]);
  ok('type 5 lifts the serosa with at least half of its diameter in the wall, and type 6 with less than half; neither touches the cavity', g[5].lid && g[5].wall >= 0.5 && g[5].out > 0.1 && g[5].cav === 0 && g[5].near === 0 && g[6].lid && g[6].wall < 0.5 && g[6].wall > 0.1 && g[6].cav === 0, [r2(g[5]), r2(g[6])]);
  ok('type 7 is wholly outside the uterus, on a stalk no wider than a tenth of its diameter; type 8 is in the cervix, below the internal os', g[7].out === 1 && g[7].stalk <= 0.1001 && g[8].y < 3.3 && g[8].lid && g[8].wall > 0.3 && g[8].cav === 0, [r2(g[7]), r2(g[8])]);
  ok('the hybrid 2–5 crosses the whole wall: part of it in the cavity and part beyond the serosa, less than half of its diameter in either', g['2-5'].cav > 0.03 && g['2-5'].cav < 0.5 && g['2-5'].out > 0.1 && g['2-5'].out < 0.5 && g['2-5'].lid, r2(g['2-5']));

  // ---- a tour with all ten ----
  for (const t of TYPES) if (t !== '4' && t !== '7') await click(box(t));
  m = await sheet();
  ok('with all ten chosen the tour has 66 stops: the ten fibroids in FIGO order, the hybrid last, and then the 56 of the normal tour', m.n === 66 && m.ids.slice(0, 11).join() === TYPES.map(t => 'figo' + t).concat('fundus').join(), { n: m.n, first: m.ids.slice(0, 11) });
  await page.click('#btnBegin'); await page.mouse.move(5, 5); await T(1);
  const gaps = await ev(() => { const F = window.__sim.AX.FIGO, bad = []; for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) { const d = F[i].C.distanceTo(F[j].C) - F[i].R - F[j].R; if (d < 0) bad.push(F[i].t + '/' + F[j].t + ' ' + d.toFixed(2)); } return bad; });
  ok('no fibroid lies in another', !gaps.length, gaps);
  const look = () => ev(() => {
    const s = window.__sim, st = s.STEPS[s.S.step], f = s.AX.fib.by[st.id.slice(4)], V3 = s.THREE.Vector3, at = st.q.at(null, new V3()), pr = s.proj(at.toArray()), vw = document.getElementById('view').getBoundingClientRect(), P = s.axPickAt(at);
    s.ui();
    return { t: f.t, title: document.getElementById('stepTitle').textContent, phase: document.getElementById('stepPhase').textContent, thru: s.AX.thru, g: +s.AX.fib.g.toFixed(2), glass: s.UT.mesh.material !== s.MAT.uterus, shadow: s.UT.mesh.castShadow, on: pr.x > 12 && pr.y > 12 && pr.x < vw.width - 12 && pr.y < vw.height - 12, hull: st.q.area().length,
      hit: !!P.hit && st.q.hit(P), ent: P.ent, what: s.axWhat(P), name: f.n, inside: f.inn.every(x => s.shown(x)), cavity: s.shown(s.AX.fib.cavity), choice: (document.querySelector('#stepChoices button') || {}).textContent, cap: document.querySelector('.axmap p').textContent };
  });
  const SEEN = ['5', '6', '7', '8', '2-5'], bad1 = [], bad2 = [], bad3 = [], bad4 = [];
  for (let i = 0; i < 10; i++) {
    await ev(i => window.__sim.axGo(i), i); await T(3.7);
    const a = await look(); await page.keyboard.press('p'); await T(1.6); const b = await look(), surf = SEEN.includes(a.t);
    if (!(a.title === a.name && a.phase === 'Fibroids' && a.on && a.hull > 20 && a.hit && a.what === a.name && /section/.test(a.cap))) bad1.push([a.t, a.title, a.on, a.hit, a.what]);
    if (surf && !(a.thru === 0 && a.g === 0 && !a.glass && a.shadow && a.ent === 'figo' && !a.inside && !a.cavity && a.choice === 'See through the uterus')) bad2.push(a);
    if (surf && !(b.g === 1 && b.glass && !b.shadow && b.inside && b.cavity && b.what === b.name && /^Show the surface/.test(b.choice))) bad3.push(b);
    if (!surf && !(a.thru === 1 && a.g === 1 && a.glass && a.ent === 'uterus' && a.inside && a.cavity && /^Show the surface/.test(a.choice) && b.g === 0 && !b.glass && b.shadow && !b.inside && !b.cavity && b.ent === 'uterus' && b.what !== b.name && b.choice === 'See through the uterus')) bad4.push([a, b]);
  }
  ok('each fibroid has a stop under Fibroids: its outline is in the picture, a click on it names it, and the uterus is drawn in section under the picture', !bad1.length, bad1);
  ok('the five that lift the serosa (5, 6, 7, 8 and 2–5) are shown as the scope sees them: the uterus is opaque and a click on the mark falls on the fibroid itself', !bad2.length, bad2);
  ok('P sees through the uterus at those: the wall turns translucent and throws no shadow, the fibroid inside its cover and the cavity are drawn, and a click still names it', !bad3.length, bad3);
  ok('the five that do not show at the surface (0 to 4) begin seen through, and a click through the wall names them; with the surface put back there is only uterus to click on', !bad4.length, bad4);

  // ---- the drawing under the picture ----
  const ink = () => ev(() => { const cv = document.getElementById('axMap'), t = document.createElement('canvas'); t.width = cv.width; t.height = cv.height; const x = t.getContext('2d', { willReadFrequently: true }); x.drawImage(cv, 0, 0); const d = x.getImageData(0, 0, t.width, t.height).data; let pale = 0, wall = 0; for (let i = 0; i < d.length; i += 4) { if (d[i] === 246 && d[i + 1] === 238 && d[i + 2] === 228) pale++; if (d[i] === 198 && d[i + 1] === 100 && d[i + 2] === 94) wall++; } return { pale, wall, cap: document.querySelector('.axmap p').textContent }; });
  await ev(() => window.__sim.axGo(5)); await T(1); const sec = await ink();
  await ev(() => window.__sim.axGo(10)); await T(2.5); const map = await ink(), aft = await ev(() => { const s = window.__sim; return { g: s.AX.fib.g, glass: s.UT.mesh.material !== s.MAT.uterus, id: s.STEPS[s.S.step].id }; });
  ok('at a fibroid\'s stop the drawing under the picture is the uterus in section, with the wall and the fibroid; at the next stop it is the map again', sec.pale > 40 && sec.wall > 400 && /^The uterus in section/.test(sec.cap) && map.pale === 0 && map.wall === 0 && /^Where the scope is looking/.test(map.cap), { sec, map });
  ok('going on from a stop where the uterus was seen through, to the fundus, puts its surface back', aft.id === 'fundus' && aft.g === 0 && !aft.glass, aft);

  // ---- the pedunculated one hangs ----
  const hang = () => ev(() => {
    const s = window.__sim, f = s.AX.fib.by['7'], V3 = s.THREE.Vector3, p = new V3(); let inU = 0;
    for (let i = 0; i < 60; i++) { const y = 1 - (2 * (i + 0.5)) / 60, r = Math.sqrt(1 - y * y), a = i * 2.39996; if (s.AX.fib.where(p.set(r * Math.cos(a), y, r * Math.sin(a)).multiplyScalar(f.R + f.e - 0.05).add(f.C)) !== 1) inU++; }
    const w = f.C.clone().applyMatrix4(s.UT.M);
    return { C: f.C.toArray(), len: f.C.distanceTo(f.S), want: f.stalk[0] + f.R + f.e, inU, w: w.toArray().map(v => +v.toFixed(2)), ball: f.hang.position.distanceTo(f.C) + f.lid.position.distanceTo(f.C) };
  });
  // the uterus taken to a pose over four seconds: how far out of true the stalk's length is at any frame on the way
  const swing = p => ev(p => { const s = window.__sim, f = s.AX.fib.by['7'], want = f.stalk[0] + f.R + f.e; s.setPoseGoal(p); let out = 0; for (let i = 0; i < 122; i++) { s.tick(0.033); out = Math.max(out, Math.abs(f.C.distanceTo(f.S) - want)); } return +out.toFixed(3); }, p);
  await ev(() => window.__sim.axGo(7)); await T(3); const h0 = await hang();
  const s1 = await swing({ pitch: 0.95 }), h1 = await hang();
  const s2 = await swing({ pitch: -0.28, yaw: 0.4 }), h2 = await hang();
  const moved = (a, b) => Math.hypot(a.C[0] - b.C[0], a.C[1] - b.C[1], a.C[2] - b.C[2]);
  ok('the pedunculated fibroid hangs on its stalk: as the uterus is anteverted and then retroverted and turned, it swings in the uterus\'s own frame, its stalk keeps its length, and it does not pass into the uterus',
    moved(h0, h1) > 0.4 && moved(h1, h2) > 0.4 && [h0, h1, h2].every(h => Math.abs(h.len - h.want) < 0.02 && h.inU === 0 && h.ball < 1e-6), { moved: [+moved(h0, h1).toFixed(2), +moved(h1, h2).toFixed(2)], len: [h0.len, h1.len, h2.len].map(v => +v.toFixed(3)), inU: [h0.inU, h1.inU, h2.inU] });

  ok('its stalk is short and does not stretch: 4.5 mm long (8 mm in Build 1.7), and at every frame of both swings the fibroid is at its stalk\'s length from where the stalk leaves the uterus, to within a fifth of a millimetre (in Build 1.7 the stalk\'s length was out by up to 1.7 cm while the fibroid followed)',
    Math.abs(h0.want - (0.45 + 0.8)) < 1e-9 && s1 < 0.02 && s2 < 0.02, { stalk: +(h0.want - 0.8).toFixed(2), outOfTrue: [s1, s2] });

  // ---- the rest of the tour, with all ten in the pelvis ----
  const walk = async side => {
    await ev(k => { const s = window.__sim; s.AX.tourSide = k; s.setCase('anat'); s.startCase(false); }, side); await page.mouse.move(5, 5);
    const n = await ev(() => window.__sim.STEPS.length), bad = []; let seen = 0;
    for (let i = 10; i < n; i++) {
      const r = await ev(i => {
        const s = window.__sim, st = s.STEPS[i], q = st.q, V3 = s.THREE.Vector3, vw = document.getElementById('view').getBoundingClientRect(), out = [];
        s.axGo(i); for (let k = 0; k < 110; k++) s.tick(0.033);
        for (const k of s.axSides(st)) { const p = q.at(k, new V3()), pr = s.proj(p.toArray()), P = s.axPickAt(p); if (!(P.hit && q.hit(P, k) && pr.x > 12 && pr.y > 12 && pr.x < vw.width && pr.y < vw.height)) out.push(st.id + (k || '') + ': ' + (P.hit ? s.axWhat(P) || P.ent : 'nothing')); }
        return out;
      }, i);
      seen++; for (const b of r) bad.push(b);
    }
    return { n, seen, bad };
  };
  const wr = await walk('R');
  ok('with all ten fibroids in the pelvis, every structure of the normal tour is still marked in the picture and a click on its mark falls on the structure itself (shown on the right)', wr.n === 66 && wr.seen === 56 && !wr.bad.length, wr);
  const wl = await walk('L');
  ok('and the same with the tour shown on the left, which has 54 of them', wl.n === 64 && wl.seen === 54 && !wl.bad.length, wl);
  await ev(() => { delete window.__sim.AX.tourSide; });

  // ---- leaving ----
  const gone = await ev(() => { const s = window.__sim; s.setCase('tlh'); for (let i = 0; i < 10; i++) s.tick(0.033); const F = s.AX.FIGO; return { drawn: F.filter(f => f.out.concat(f.inn).some(m => s.shown(m))).map(f => f.t), cavity: s.shown(s.AX.fib.cavity), mat: s.UT.mesh.material === s.MAT.uterus, shadow: s.UT.mesh.castShadow, picks: s.PICKS.length, own: s.PICKS.filter(m => m.userData.ent === 'figo').length }; });
  ok('leaving the anatomy case leaves nothing of them behind: no fibroid or cavity is drawn, the uterus has its own material and throws its shadow, and nothing of theirs can be pointed at', !gone.drawn.length && !gone.cavity && gone.mat && gone.shadow && gone.picks === before.picks && gone.own === 0, { gone, before });
  const back = await ev(() => { const s = window.__sim; s.setCase('anat'); return { n: s.STEPS.length, drawn: s.AX.FIGO.filter(f => f.out.some(m => s.shown(m))).map(f => f.t) }; });
  ok('coming back to it finds the same ten chosen', back.n === 66 && back.drawn.join() === '5,6,7,8,2-5', back);
  await ev(() => { const s = window.__sim; s.AX.path.length = 0; s.AX.figo.length = 0; localStorage.removeItem('tlh.anat.v1'); s.setCase('anat'); });
}
