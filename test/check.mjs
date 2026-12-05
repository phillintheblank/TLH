// Syntax-check the inline script of each built page, and check that every element the review page's script and the
// lab page's script look up by id is in their page.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
let bad = false;
for (const [name, rel] of [['docs', '../docs/index.html'], ['review', '../dist/laparoscape/index.html'], ['lab', '../docs/lab/index.html']]) {
  const html = fs.readFileSync(new URL(rel, import.meta.url), 'utf8');
  const tag = '<script type="module">', a = html.lastIndexOf(tag) + tag.length, b = html.lastIndexOf('</script>'), js = html.slice(a, b);
  fs.writeFileSync('/tmp/tlh-app-' + name + '.mjs', js);
  try { execFileSync('node', ['--check', '/tmp/tlh-app-' + name + '.mjs'], { stdio: 'pipe' }); console.log(name + ': syntax ok'); }
  catch (e) { console.log(name + ': ' + String(e.stderr).split('\n').slice(0, 8).join('\n')); bad = true; }
  if (name === 'docs') continue; // the review site and the lab leave parts of the page out: is anything their script looks up missing?
  const ids = new Set([...html.slice(0, a).matchAll(/\bid="([^"]+)"/g)].map(m => m[1]));
  const made = new Set([...js.matchAll(/\.id = '([\w-]+)'/g)].map(m => m[1])); // elements the script makes itself
  const miss = [...new Set([...js.replace(/if \(!SITE\) [^;]*;/g, '').matchAll(/\$\('([\w-]+)'\)/g)].map(m => m[1]))].filter(id => !ids.has(id) && !made.has(id)); // leaving out what the script does only on the working site
  if (miss.length) { console.log(name + ': no element with id ' + miss.join(', ')); bad = true; } else console.log(name + ': every id the script uses is in the page');
  if (/mediapipe|getUserMedia|hand_landmarker/.test(html)) { console.log(name + ': hand-control code is in the page'); bad = true; }
}
// The simulator, the review site and the lab are built from shared files, and work on one must be seen to leave the
// others alone. Until the simulator or the review site is next changed on purpose, their pages must come out of the
// build exactly as they did at Build 2.3, by their checksums. When either is changed on purpose, freeze it first and
// update this.
// laparoscape.com does not carry the review page built here (the hysterectomy alone from Build 2.3's source, unpublished).
// It carries Review 1.9 (checksum faf3e064814f9d124876b0fc910c6be0d4fc168e0c0aa01c95f201db9cb3494e), built from that round's own branch
// off Build 1.9, checkpoint/review-1.9-hysterectomy-and-anatomy, with Review 1.0 (9e4aeee5960dfeb2...) kept under its v1.0/.
const SIM_SHA = '64ca7c0c23e6d33b02c654fdae8738f1d3e2cc6ed3f4f7a3e2a44d2c0d5d0751', REVIEW_SHA = '9180e677acb49b3d2536a243cb405b8b5a5c73a121cd8a1a770d3b66cf76eaae';
const rd = rel => fs.readFileSync(new URL(rel, import.meta.url), 'utf8'), sum = rel => createHash('sha256').update(fs.readFileSync(new URL(rel, import.meta.url))).digest('hex');
const sim = sum('../docs/index.html');
console.log(sim === SIM_SHA ? 'docs: the simulator\'s page is Build 2.3 as published' : 'docs: the simulator\'s page differs from Build 2.3 as published (' + sim + ')'); if (sim !== SIM_SHA) bad = true;
const sha = sum('../dist/laparoscape/index.html');
console.log(sha === REVIEW_SHA ? 'review: the page is as it was built at Build 2.3' : 'review: the page differs from the one built at Build 2.3 (' + sha + ')'); if (sha !== REVIEW_SHA) bad = true;
// Builds 1.0 to 2.3 stay as they were frozen, under docs/v1.0/, docs/v1.1/, docs/v1.2/, docs/v1.3/, docs/v1.4/, docs/v1.5/, docs/v1.6/, docs/v1.7/, docs/v1.8/, docs/v1.9/, docs/v2.0/, docs/v2.1/, docs/v2.2/ and docs/v2.3/.
const V10_SHA = '0df4e8902cccd2669f4ef33e3bdffca31ac9768d3ab127a2ab00d395858983a6', v10 = sum('../docs/v1.0/index.html');
console.log(v10 === V10_SHA ? 'docs: Build 1.0 is kept as frozen in docs/v1.0/' : 'docs: docs/v1.0/ differs from Build 1.0 as frozen'); if (v10 !== V10_SHA) bad = true;
const V11_SHA = '1abbd98a2c0abf445b9b29c12c5f99bd12b3a96524e42be73094606442bb3373', v11 = sum('../docs/v1.1/index.html');
console.log(v11 === V11_SHA ? 'docs: Build 1.1 is kept as frozen in docs/v1.1/' : 'docs: docs/v1.1/ differs from Build 1.1 as frozen'); if (v11 !== V11_SHA) bad = true;
const V12_SHA = 'eae698315feff672f01d4535ce265d1b755cab0095c6f37f532b3e68113ece59', v12 = sum('../docs/v1.2/index.html');
console.log(v12 === V12_SHA ? 'docs: Build 1.2 is kept as frozen in docs/v1.2/' : 'docs: docs/v1.2/ differs from Build 1.2 as frozen'); if (v12 !== V12_SHA) bad = true;
const V13_SHA = '4137f5d744b445b116b015908980e725fc175dd67f0b7d7dd6ec87f3c75a6378', v13 = sum('../docs/v1.3/index.html');
console.log(v13 === V13_SHA ? 'docs: Build 1.3 is kept as frozen in docs/v1.3/' : 'docs: docs/v1.3/ differs from Build 1.3 as frozen'); if (v13 !== V13_SHA) bad = true;
const V14_SHA = 'a48107fd37b7755473ef8cd5f3420df8154d70a928ee51ad0fc3d57bff9b1708', v14 = sum('../docs/v1.4/index.html');
console.log(v14 === V14_SHA ? 'docs: Build 1.4 is kept as frozen in docs/v1.4/' : 'docs: docs/v1.4/ differs from Build 1.4 as frozen'); if (v14 !== V14_SHA) bad = true;
const V15_SHA = '4c6675a6b32805cbfb3a727e2493dca9d2e496a4455fe6ec2f3ce63d1ef081da', v15 = sum('../docs/v1.5/index.html');
console.log(v15 === V15_SHA ? 'docs: Build 1.5 is kept as frozen in docs/v1.5/' : 'docs: docs/v1.5/ differs from Build 1.5 as frozen'); if (v15 !== V15_SHA) bad = true;
const V16_SHA = 'f9b29e9afdb3093f3ab90d3448e5ebfdbc72fe99e4d8b432d8154efb39ec4a7c', v16 = sum('../docs/v1.6/index.html');
console.log(v16 === V16_SHA ? 'docs: Build 1.6 is kept as frozen in docs/v1.6/' : 'docs: docs/v1.6/ differs from Build 1.6 as frozen'); if (v16 !== V16_SHA) bad = true;
const V17_SHA = 'a679b6f807ce2c5855aa9779bb1233387271ed622975b66d14cd51a784d2eea8', v17 = sum('../docs/v1.7/index.html');
console.log(v17 === V17_SHA ? 'docs: Build 1.7 is kept as frozen in docs/v1.7/' : 'docs: docs/v1.7/ differs from Build 1.7 as frozen'); if (v17 !== V17_SHA) bad = true;
const V18_SHA = 'cc69646a595039a810a5169c288d343e86fa56c1b73d5cb2d49043f6898ecb5c', v18 = sum('../docs/v1.8/index.html');
console.log(v18 === V18_SHA ? 'docs: Build 1.8 is kept as frozen in docs/v1.8/' : 'docs: docs/v1.8/ differs from Build 1.8 as frozen'); if (v18 !== V18_SHA) bad = true;
const V19_SHA = 'd0182382a44f26330dc4f678156f94522780edf67d148c98759a53b5080d3961', v19 = sum('../docs/v1.9/index.html');
console.log(v19 === V19_SHA ? 'docs: Build 1.9 is kept as frozen in docs/v1.9/' : 'docs: docs/v1.9/ differs from Build 1.9 as frozen'); if (v19 !== V19_SHA) bad = true;
const V20_SHA = 'feef0074fd92a1a842e98e367ca0176387310e4f000a45993bf6701f14cee052', v20 = sum('../docs/v2.0/index.html');
console.log(v20 === V20_SHA ? 'docs: Build 2.0 is kept as frozen in docs/v2.0/' : 'docs: docs/v2.0/ differs from Build 2.0 as frozen'); if (v20 !== V20_SHA) bad = true;
const V21_SHA = '56d903582ed7252455e4c20eb37646dfd690e27472a746d3dcddc8b060058744', v21 = sum('../docs/v2.1/index.html');
console.log(v21 === V21_SHA ? 'docs: Build 2.1 is kept as frozen in docs/v2.1/' : 'docs: docs/v2.1/ differs from Build 2.1 as frozen'); if (v21 !== V21_SHA) bad = true;
const V22_SHA = 'd33fe78005c3e6be6176e434140177f18da38dac80a63a959d9df5485fe8a944', v22 = sum('../docs/v2.2/index.html');
console.log(v22 === V22_SHA ? 'docs: Build 2.2 is kept as frozen in docs/v2.2/' : 'docs: docs/v2.2/ differs from Build 2.2 as frozen'); if (v22 !== V22_SHA) bad = true;
const V23_SHA = '1b71157fe0280e53b053ff29fa2559ba0236e3278ddf464c531de020b1e243c1', v23 = sum('../docs/v2.3/index.html');
console.log(v23 === V23_SHA ? 'docs: Build 2.3 is kept as frozen in docs/v2.3/' : 'docs: docs/v2.3/ differs from Build 2.3 as frozen'); if (v23 !== V23_SHA) bad = true;
// The lab's earlier builds stay as they were published, under docs/lab/: each page differs only in where it looks for the shared 3D library.
const LAB01_SHA = '60cefca48cb615c55fb530ec1aaf7e277313bc69e5ea02576db1f22227b676d6';
const l01 = createHash('sha256').update(rd('../docs/lab/v0.1/index.html').replace("'../../vendor/three.module.min.js'", "'../vendor/three.module.min.js'")).digest('hex');
console.log(l01 === LAB01_SHA ? 'lab: Lab 0.1 is kept as published in docs/lab/v0.1/' : 'lab: docs/lab/v0.1/ differs from Lab 0.1 as published'); if (l01 !== LAB01_SHA) bad = true;
const LAB02_SHA = '2ac8ab443d018b98cc083636e9adb95c173761024cf3269ea5a6a8bfc32ab2df';
const l02 = createHash('sha256').update(rd('../docs/lab/v0.2/index.html').replace("'../../vendor/three.module.min.js'", "'../vendor/three.module.min.js'")).digest('hex');
console.log(l02 === LAB02_SHA ? 'lab: Lab 0.2 is kept as published in docs/lab/v0.2/' : 'lab: docs/lab/v0.2/ differs from Lab 0.2 as published'); if (l02 !== LAB02_SHA) bad = true;
if (bad) process.exit(1);
