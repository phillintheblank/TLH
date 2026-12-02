// The review site (laparoscape.com): the hysterectomy and the pelvic anatomy case, mouse only, with Auto depth on to
// start, under its own name, with a welcome sheet that asks the reviewers' questions and a button that copies their
// results. Run with ROOT=dist/laparoscape.
const OUT = new URL('../out/', import.meta.url).pathname;
export default async function (page) {
  const ev = (fn, a) => page.evaluate(fn, a);
  const ok = (name, pass, info) => console.log((pass ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' ' + JSON.stringify(info) : ''));
  const asked = []; page.on('request', r => asked.push(new URL(r.url()).host)); // every request the page makes, from a fresh load
  await page.reload(); await page.waitForTimeout(1500); const own = new URL(page.url()).host;
  await page.screenshot({ path: OUT + 'rv-1.png' });
  await ev(() => { const s = document.querySelector('#startCard .sheet'); s.scrollTop = s.scrollHeight; }); await page.waitForTimeout(200);
  await page.screenshot({ path: OUT + 'rv-2.png' });
  const w = await ev(() => ({ title: document.title, h1: document.querySelector('.brand h1').textContent, h1shown: getComputedStyle(document.querySelector('.brand h1')).textTransform, sub: document.getElementById('brandSub').textContent, robots: document.querySelector('meta[name=robots]').content,
    cases: Object.keys(window.__sim.CASES), cur: window.__sim.CASE.id, picks: [...document.querySelectorAll('#caseList .case b')].map(b => b.textContent), caseList: document.getElementById('caseList').hidden, hands: !!document.getElementById('btnHands') || !!document.getElementById('btnBeginHands') || !!document.getElementById('calModal') || !!document.querySelector('video'),
    begin: document.getElementById('btnBegin').textContent, asks: document.querySelectorAll('#startCard .asks li').length, mail: document.querySelector('#startCard a[href^=mailto]').getAttribute('href'), by: document.querySelector('.by').textContent, touch: document.getElementById('touchNote').hidden,
    auto: window.__sim.DEPTH.auto, mode: window.__sim.CTRL.mode, text: document.querySelector('#startCard .sheet').textContent.replace(/\s+/g, ' ') }));
  ok('the page is named laparoscape, in lower case, with its review label', w.title.startsWith('laparoscape') && w.h1 === 'laparoscape' && w.h1shown === 'none' && w.sub.startsWith('Review 1.9'), { title: w.title, h1: w.h1, sub: w.sub });
  ok('it asks search engines not to list it', /noindex/.test(w.robots), w.robots);
  ok('it carries the hysterectomy and the pelvic anatomy case and no other, offers the two to choose between, and opens on the hysterectomy', w.cases.join() === 'tlh,anat' && !w.caseList && w.picks.join('|') === 'Total laparoscopic hysterectomy|Pelvic anatomy' && w.cur === 'tlh', { cases: w.cases, offered: w.picks });
  ok('it has no hand control: no button, no calibration, no camera', !w.hands && w.mode === 'mouse' && !/hand control|camera/i.test(w.text), { hands: w.hands });
  ok('Auto depth is on to start, with its switch there to turn it off, and the sheet says so', w.auto === true && !!(await page.$('#btnAuto')) && /Auto depth\s*A switch in the panel on the right, and it starts on/.test(w.text), { auto: w.auto });
  ok('the hysterectomy\'s description gives a 5 mm umbilical scope and two 5 mm lateral ports', /5 mm umbilical scope, two 5 mm lateral ports/.test(w.text) && !/10 mm/.test(w.text));
  // a setting kept from the round before, when manual depth was the start, does not switch Auto depth off; the reviewer's own choice in this round is kept
  const kept = await ev(() => { localStorage.setItem('tlh.depth.v1', JSON.stringify({ auto: false, fulcrum: false, flip: false, wheel: 1 })); return true; });
  await page.reload(); await page.waitForTimeout(800); const d1 = await ev(() => window.__sim.DEPTH.auto);
  await page.click('#btnAuto'); await page.reload(); await page.waitForTimeout(800); const d2 = await ev(() => window.__sim.DEPTH.auto);
  await page.click('#btnAuto'); const d3 = await ev(() => window.__sim.DEPTH.auto);
  ok('a depth setting saved in the last round does not undo it, and a reviewer who switches it off finds it off when they come back', kept && d1 === true && d2 === false && d3 === true, [d1, d2, d3]);
  ok('the welcome sheet asks the seven questions, gives the address for feedback, and is signed small', w.asks === 7 && /which would you want for your learners/.test(w.text) && /before sharing it with your learners/.test(w.text) && w.mail.startsWith('mailto:feedback@laparoscape.com') && w.by === 'Phillip Connell, MD', { asks: w.asks, mail: w.mail, by: w.by });
  ok('it says what it is not, and that a trackpad works', /not been validated/.test(w.text) && /not for patient care/.test(w.text) && /a trackpad also works/.test(w.text) && w.touch);
  // another operation named in the address still gives the hysterectomy
  ok('another case named in the address is not there to be had', await ev(() => { window.__sim.setCase('myo'); return window.__sim.CASE.id === 'tlh'; }));
  // play it through by rule to the end, switching Auto depth off for a while, and read the debrief
  await ev(() => { window.__simPause = true; }); await page.click('#btnBegin');
  const T = dt => ev(n => { for (let i = 0; i < n; i++) window.__sim.tick(0.033); }, Math.ceil(dt / 0.033));
  await T(2); await page.click('#btnAuto'); await T(3); await page.click('#btnAuto'); await T(1);
  await ev(() => { const s = window.__sim; let g = 0; while (s.STEPS[s.S.step].id !== 'final' && g++ < 40) { s.forceStep(); for (let i = 0; i < 60; i++) s.tick(0.033); } s.S.lowP = true; s.S.ureterOK.R = s.S.ureterOK.L = true; s.STEPS[s.S.step].button2.fn(); s.render(); });
  await page.waitForTimeout(300); await page.screenshot({ path: OUT + 'rv-3.png' });
  await ev(() => { const s = document.querySelector('#debrief .sheet'); s.scrollTop = s.scrollHeight; }); await page.waitForTimeout(200); await page.screenshot({ path: OUT + 'rv-4.png' });
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.click('#dbCopy'); await page.waitForTimeout(400);
  const clip = await ev(() => navigator.clipboard.readText().catch(e => 'ERR ' + e.message)), said = await ev(() => document.getElementById('dbCopied').textContent);
  if (process.env.VERBOSE) console.log('---- clipboard ----\n' + clip + '\n---- end ----');
  ok('Copy my results puts the questions, the score, the time in each depth mode, the time on each of the 21 steps and the event log on the clipboard', /^laparoscape Review 1\.9 feedback/.test(clip) && (clip.match(/^\d\. .*\?$/gm) || []).length === 7 && /Score: \d+ \/ 100/.test(clip) && /and 0:0[23] in manual depth/.test(clip) && (clip.match(/^\d+\. .*: \d+:\d\d$/gm) || []).length === 21 && /Event log/.test(clip) && /Copied/.test(said), { said, length: clip.length });
  // ---- the pelvic anatomy case on the same page ----
  await page.click('#dbClose'); await ev(() => { const s = window.__sim; s.setCase('anat'); document.getElementById('startCard').hidden = false; }); await page.waitForTimeout(200);
  const a = await ev(() => ({ id: window.__sim.CASE.id, sub: document.getElementById('brandSub').textContent, own: !document.getElementById('helpCase').hidden && document.getElementById('helpStd').hidden, keys: document.querySelectorAll('#helpKeys li').length, begin: document.getElementById('btnBegin').textContent,
    opts: [...document.querySelectorAll('#caseOpts .optrow > span')].map(x => x.textContent), tools: getComputedStyle(document.querySelector('.tools')).display, depth: getComputedStyle(document.querySelector('.mousepanel')).display, map: getComputedStyle(document.querySelector('.axmap')).display, text: document.querySelector('#startCard .sheet').textContent.replace(/\s+/g, ' ') }));
  await page.screenshot({ path: OUT + 'rv-6.png' });
  ok('the pelvic anatomy case is there as it is in the simulator: its own description and controls, its choices of what to do, which structures and pathology, the map under the picture, and the instrument tray and depth panel put away', a.id === 'anat' && /pelvic anatomy/.test(a.sub) && a.own && a.keys >= 8 && a.begin === 'Begin' && a.opts.join('|') === 'What to do|Which structures|Pathology' && a.tools === 'none' && a.depth === 'none' && a.map !== 'none' && !/hand control|camera/i.test(a.text), { sub: a.sub, opts: a.opts, keys: a.keys });
  // a test of the surface structures, answered by rule, and its results copied
  await page.click('#caseOpts button:has-text("Find it")'); await page.click('#caseOpts button:has-text("At the surface")'); await page.click('#btnBegin'); await T(0.5);
  const n = await ev(() => { const s = window.__sim; let g = 0; while (!s.S.ended && g++ < 200) { s.forceStep(); for (let i = 0; i < 20; i++) s.tick(0.033); } s.render(); return { n: s.STEPS.length, ended: s.S.ended, title: document.getElementById('dbTitle').textContent, heads: [0, 1, 2, 3].map(i => document.getElementById('dbH' + i).textContent) }; });
  await page.waitForTimeout(300); await page.screenshot({ path: OUT + 'rv-7.png' });
  await page.click('#dbCopy'); await page.waitForTimeout(400);
  const clipA = await ev(() => navigator.clipboard.readText().catch(e => 'ERR ' + e.message));
  if (process.env.VERBOSE) console.log('---- clipboard ----\n' + clipA + '\n---- end ----');
  ok('a test of the 32 surface structures ends in its own results, and Copy my results puts the questions and those results on the clipboard: the score, the summary, what to revise, the regions and the slowest, with nothing of an operation\'s record',
    n.n === 32 && n.ended && n.title === 'Results' && n.heads.join('|') === 'To revise|Summary|By region|Slowest' && /^laparoscape Review 1\.9 feedback/.test(clipA) && (clipA.match(/^\d\. .*\?$/gm) || []).length === 7 && /Review 1\.9: pelvic anatomy/.test(clipA) && /Score: \d+ \/ 100/.test(clipA) && /\nSummary\nStructures: 32/.test(clipA) && /\nTo revise\n/.test(clipA) && /\nBy region\nUterus and adnexa: \d of \d/.test(clipA) && /\nSlowest\n/.test(clipA) && !/Operative time|blood loss|Energy:|Event log/.test(clipA), { structures: n.n, title: n.title, heads: n.heads, length: clipA.length });
  const others = [...new Set(asked.filter(h => h !== own))];
  ok('from load to debrief the page asked only for its own files and its typefaces', asked.length >= 2 && others.every(h => h === 'fonts.googleapis.com' || h === 'fonts.gstatic.com'), { requests: asked.length, otherHosts: others });
  // a phone-sized window is told what it needs
  await page.setViewportSize({ width: 600, height: 900 }); await page.reload(); await page.waitForTimeout(1200);
  const t = await ev(() => { const n = document.getElementById('touchNote'); return { shown: !n.hidden, text: n.textContent }; });
  await page.screenshot({ path: OUT + 'rv-5.png' });
  ok('a small or touch-only screen is told that it needs a computer with a mouse or trackpad', t.shown && /mouse or trackpad/.test(t.text), t);
}
