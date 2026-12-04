// ---------- procedural textures ----------
const ANISO = Math.min(8, renderer.capabilities.getMaxAnisotropy());
const mkCanvas = S => { const cv = document.createElement('canvas'); cv.width = cv.height = S; return cv; };
// tileable fractal value noise over the unit square; `per` lattice cells across at the coarsest octave
function fbmTile(per, oct, seed) {
  const L = [];
  for (let i = 0, p = per; i < oct; i++, p *= 2) { const a = new Float32Array(p * p), R = prng(seed * 131 + i * 977 + 5); for (let k = 0; k < a.length; k++) a[k] = R(); L.push(a); }
  return (u, v) => {
    let s = 0, amp = 0.5, n = 0, p = per;
    u -= Math.floor(u); v -= Math.floor(v);
    for (let i = 0; i < oct; i++, p *= 2, amp *= 0.5) {
      const a = L[i], X = u * p, Y = v * p, xf = Math.floor(X), yf = Math.floor(Y), fx = X - xf, fy = Y - yf;
      const x0 = xf % p, y0 = yf % p, x1 = (x0 + 1) % p, y1 = (y0 + 1) % p;
      const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), r0 = y0 * p, r1 = y1 * p;
      s += amp * ((a[r0 + x0] * (1 - sx) + a[r0 + x1] * sx) * (1 - sy) + (a[r1 + x0] * (1 - sx) + a[r1 + x1] * sx) * sy); n += amp;
    }
    return s / n;
  };
}
// tileable cellular noise: o[0], o[1] = distance to the nearest and second-nearest cell centre, in cells
function cellTile(per, seed) {
  const px = new Float32Array(per * per), py = new Float32Array(per * per), R = prng(seed * 71 + 9);
  for (let i = 0; i < px.length; i++) { px[i] = 0.15 + 0.7 * R(); py[i] = 0.15 + 0.7 * R(); }
  return (u, v, o) => {
    u -= Math.floor(u); v -= Math.floor(v);
    const X = u * per, Y = v * per, cx = Math.floor(X), cy = Math.floor(Y);
    let f1 = 9, f2 = 9;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const k = ((cy + dy + per) % per) * per + ((cx + dx + per) % per), ex = cx + dx + px[k] - X, ey = cy + dy + py[k] - Y, d = ex * ex + ey * ey;
      if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) f2 = d;
    }
    o[0] = Math.sqrt(f1); o[1] = Math.sqrt(f2);
  };
}
// tangent-space normal map from a tileable height function
function normalTex(S, hf, k) {
  const H = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) H[y * S + x] = hf(x / S, y / S);
  const d = new Uint8Array(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const nx = (H[y * S + (x + S - 1) % S] - H[y * S + (x + 1) % S]) * k, ny = (H[((y + S - 1) % S) * S + x] - H[((y + 1) % S) * S + x]) * k, l = Math.hypot(nx, ny, 1), i = (y * S + x) * 4;
    d[i] = (nx / l * 0.5 + 0.5) * 255; d[i + 1] = (ny / l * 0.5 + 0.5) * 255; d[i + 2] = (1 / l * 0.5 + 0.5) * 255; d[i + 3] = 255;
  }
  const t = new THREE.DataTexture(d, S, S, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = ANISO; t.needsUpdate = true;
  return t;
}
function drawVessel(g, S, R, x, y, ang, w, depth, col, wig, wm) {
  wm = wm || 1;
  const pts = [[x, y, w]], L = S / 170, steps = Math.floor((8 + R() * 30) * Math.min(1.7, 0.6 + w / (S / 600)));
  let a = ang, cx = x, cy = y, ww = w;
  for (let i = 0; i < steps; i++) {
    a += (R() - 0.5) * wig; cx += Math.cos(a) * L; cy += Math.sin(a) * L; ww *= 0.982; pts.push([cx, cy, ww]);
    if (depth > 0 && R() < 0.2) drawVessel(g, S, R, cx, cy, a + (R() < 0.5 ? 1 : -1) * (0.4 + R() * 0.8), ww * 0.62, depth - 1, col, wig * 1.15, wm);
  }
  g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round';
  for (let ox = -S; ox <= S; ox += S) for (let oy = -S; oy <= S; oy += S) {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) { x0 = Math.min(x0, p[0] + ox); x1 = Math.max(x1, p[0] + ox); y0 = Math.min(y0, p[1] + oy); y1 = Math.max(y1, p[1] + oy); }
    if (x1 < -4 || x0 > S + 4 || y1 < -4 || y0 > S + 4) continue;
    for (let i = 0; i < pts.length - 1; i += 3) { // short runs so the width can taper
      g.lineWidth = pts[i][2] * wm; g.beginPath(); g.moveTo(pts[i][0] + ox, pts[i][1] + oy);
      for (let j = i + 1; j <= Math.min(i + 3, pts.length - 1); j++) g.lineTo(pts[j][0] + ox, pts[j][1] + oy);
      g.stroke();
    }
  }
}
// A surface vessel as it is seen at laparoscopy: one trunk that tapers as it runs and gives off side branches, each of
// which does the same. len: the trunk's length in pixels; depth: how many orders of branch.
function strokeTaper(g, S, pts, col, wm) {
  g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round';
  for (let ox = -S; ox <= S; ox += S) for (let oy = -S; oy <= S; oy += S) {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) { x0 = Math.min(x0, p[0] + ox); x1 = Math.max(x1, p[0] + ox); y0 = Math.min(y0, p[1] + oy); y1 = Math.max(y1, p[1] + oy); }
    if (x1 < -6 || x0 > S + 6 || y1 < -6 || y0 > S + 6) continue;
    for (let i = 0; i < pts.length - 1; i += 3) { g.lineWidth = Math.max(0.5, pts[i][2] * wm); g.beginPath(); g.moveTo(pts[i][0] + ox, pts[i][1] + oy); for (let j = i + 1; j <= Math.min(i + 3, pts.length - 1); j++) g.lineTo(pts[j][0] + ox, pts[j][1] + oy); g.stroke(); }
  }
}
function drawTree(g, S, R, x, y, ang, w, len, depth, col, wig, wm, dx, dy) {
  const L = S / 220, steps = Math.max(4, Math.floor(len / L)), pts = [[x + (dx || 0), y + (dy || 0), w]], kids = [];
  let a = ang, cx = x, cy = y, curl = (R() - 0.5) * 0.04, side = R() < 0.5 ? 1 : -1;
  for (let i = 1; i <= steps; i++) {
    curl = curl * 0.92 + (R() - 0.5) * 0.03 * wig; a += curl + (R() - 0.5) * 0.16 * wig; cx += Math.cos(a) * L; cy += Math.sin(a) * L;
    const ww = w * (1 - 0.7 * (i / steps)); pts.push([cx + (dx || 0), cy + (dy || 0), ww]);
    if (depth > 0 && i > 2 && i < steps - 1 && R() < 3.2 / steps) { kids.push([cx, cy, a + side * (0.45 + R() * 0.65), ww * 0.66, len * (0.3 + 0.35 * R()) * (1 - 0.4 * i / steps)]); side = -side; }
  }
  strokeTaper(g, S, pts, col, wm || 1);
  for (const k of kids) drawTree(g, S, R, k[0], k[1], k[2], k[3], k[4], depth - 1, col, wig * 1.25, wm, dx, dy);
}
// Colour map for one tissue. Broad mottling is computed at half size and enlarged; vessels and grain are drawn at
// full size so they stay crisp. o.trans also returns a map of how much light the tissue lets through.
function tissueTex(o) {
  const S0 = 512, S = o.size || 1024, cv0 = mkCanvas(S0), g0 = cv0.getContext('2d'), img = g0.createImageData(S0, S0), d = img.data;
  const B = o.base, D = o.dark || o.base, P = o.pale, F = o.fat, seed = o.seed;
  const wx = fbmTile(4, 3, seed + 33), wy = fbmTile(4, 3, seed + 57), n1 = fbmTile(o.per || 4, 5, seed), n2 = fbmTile(8, 4, seed + 91), n3 = fbmTile(3, 4, seed + 12), n4 = fbmTile(26, 2, seed + 71);
  const cell = o.cells ? cellTile(o.cells, seed + 7) : null, co = [0, 0];
  const tr = o.trans ? new Uint8ClampedArray(S0 * S0) : null;
  for (let y = 0; y < S0; y++) for (let x = 0; x < S0; x++) {
    const u = x / S0, v = y / S0, ax = (wx(u, v) - 0.5) * 0.2, ay = (wy(u, v) - 0.5) * 0.2;
    const n = n1(u + ax * 0.5, v + ay * 0.5), t = sstep(0.3, 0.72, n) * (o.mottle == null ? 1 : o.mottle);
    let r = lerp(B[0], D[0], t), gg = lerp(B[1], D[1], t), b = lerp(B[2], D[2], t), f = 0;
    if (P) { const q = sstep(0.5, 0.74, n3(u + ax, v + ay)) * (o.paleAmt || 0.6); r = lerp(r, P[0], q); gg = lerp(gg, P[1], q); b = lerp(b, P[2], q); }
    if (F) { f = sstep(o.fatTh || 0.56, (o.fatTh || 0.56) + 0.14, n2(u + ax, v + ay)) * (o.fatAmt || 0.7); r = lerp(r, F[0], f); gg = lerp(gg, F[1], f); b = lerp(b, F[2], f); }
    if (cell) { cell(u + ax * 0.3, v + ay * 0.3, co); const cr = 1 - sstep(0.02, 0.22, co[1] - co[0]), k = cr * (F ? f : 1) * (o.cellK || 0.5), cc = o.cellCol || [196, 112, 60]; r = lerp(r, cc[0], k); gg = lerp(gg, cc[1], k); b = lerp(b, cc[2], k); }
    if (o.veil) { r = lerp(r, 228, o.veil); gg = lerp(gg, 172, o.veil); b = lerp(b, 162, o.veil); } // seen through a film of peritoneum
    if (o.streak) { const q = 1 - o.streak * sstep(0.35, 0.75, n4(u, v * 0.07)); r *= q; gg *= q * q; b *= q * q; }
    if (o.stripe) { let k = 0; for (const c of o.stripe === true ? [0] : o.stripe) k += Math.exp(-Math.pow(((u - c + 1.5) % 1 - 0.5) / 0.05, 2)) * 0.5; r = lerp(r, 240, k); gg = lerp(gg, 208, k); b = lerp(b, 198, k); } // longitudinal bands (taeniae), at these places round the tube
    const i = (y * S0 + x) * 4;
    d[i] = r; d[i + 1] = gg; d[i + 2] = b; d[i + 3] = 255;
    if (tr) tr[y * S0 + x] = 255 * clamp(o.trans * (1 - f * 1.3) * (0.7 + 0.6 * n), 0, 1);
  }
  g0.putImageData(img, 0, 0);
  const cv = mkCanvas(S), g = cv.getContext('2d');
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(cv0, 0, 0, S, S);
  const R = prng(seed * 7 + 3), k = S / 512;
  if (o.trees || o.recta) { // fine branching vessels that cross one another into a loose net; the few larger ones (o.big) have a vein beside them
    const vc = o.vcol || [128, 24, 40], a = o.va || 0.5, rgba = (c, al) => 'rgba(' + c.join(',') + ',' + al.toFixed(3) + ')';
    for (let i = 0; i < (o.trees || 0); i++) {
      const big = i < (o.big || 0), x = R() * S, y = R() * S, ang = R() * TAU, w = (o.tw || 2.4) * k * (0.7 + 0.6 * R()) * (big ? 1.8 : 1), len = (o.tlen || 0.45) * S * (0.6 + 0.8 * R()) * (big ? 1.3 : 1), sd = seed * 977 + i * 31 + 1, off = w * 1.15;
      if (o.tvein && big) drawTree(g, S, prng(sd), x, y, ang, w * 1.35, len, o.tdepth || 3, rgba(o.tvein, a * 0.62), o.wig || 1, 1, off * Math.cos(ang + 1.3), off * Math.sin(ang + 1.3));
      drawTree(g, S, prng(sd), x, y, ang, w, len, o.tdepth || 3, rgba(vc, a * 0.14), o.wig || 1, 3.2);
      drawTree(g, S, prng(sd), x, y, ang, w, len, o.tdepth || 3, rgba(vc, a), o.wig || 1, 1);
    }
    for (let i = 0; i < (o.caps || 0); i++) drawVessel(g, S, R, R() * S, R() * S, R() * TAU, 0.55 * k, 1, rgba(vc, a * 0.36), 0.9);
    // vasa recta: fine straight vessels round a loop of bowel from its mesenteric border (the middle of the map) toward the free border
    for (let i = 0; i < (o.recta || 0); i++) { const y = (i + 0.2 + 0.6 * R()) * S / o.recta, d = R() < 0.5 ? 1 : -1; drawTree(g, S, prng(seed * 53 + i), S * 0.5, y, d > 0 ? 0 : Math.PI, 1.5 * k, S * (0.3 + 0.14 * R()), 1, rgba(vc, a), 0.5, 1); }
  }
  if (o.vessels) {
    const vc = o.vcol || [128, 24, 40], a = o.va || 0.5;
    // a faint wide stroke under each vessel reads as a vessel lying under the surface rather than on it
    for (let i = 0; i < o.vessels; i++) {
      const x = R() * S, y = R() * S, ang = R() * TAU, w = (o.vw || 1.5) * k * (0.45 + R()), dep = w > 1.2 * k ? 3 : 2;
      const rs = prng(seed * 977 + i * 31 + 1), rs2 = prng(seed * 977 + i * 31 + 1);
      drawVessel(g, S, rs, x, y, ang, w, dep, 'rgba(' + vc.join(',') + ',' + (a * 0.16).toFixed(3) + ')', o.wig || 0.7, 3.2);
      drawVessel(g, S, rs2, x, y, ang, w, dep, 'rgba(' + vc.join(',') + ',' + a + ')', o.wig || 0.7);
    }
    for (let i = 0; i < (o.veins || 0); i++) drawVessel(g, S, R, R() * S, R() * S, R() * TAU, 1.9 * k * (0.6 + R()), 2, 'rgba(74,52,118,0.3)', 0.6);
    // capillary blush: very fine, short, tortuous
    for (let i = 0; i < (o.caps || 0); i++) drawVessel(g, S, R, R() * S, R() * S, R() * TAU, 0.55 * k, 1, 'rgba(' + vc.join(',') + ',' + (a * 0.42).toFixed(3) + ')', 0.9);
  }
  // fine grain
  const gi = g.getImageData(0, 0, S, S), gd = gi.data;
  for (let i = 0, p = 0; i < gd.length; i += 4, p++) { const n = (hashI(p % S, (p / S) | 0, seed + 5) - 0.5) * 9; gd[i] += n; gd[i + 1] += n; gd[i + 2] += n; }
  g.putImageData(gi, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = ANISO;
  if (!tr) return tex;
  const tv = mkCanvas(S0), tg = tv.getContext('2d'), ti = tg.createImageData(S0, S0);
  for (let i = 0; i < tr.length; i++) { ti.data[i * 4] = ti.data[i * 4 + 1] = ti.data[i * 4 + 2] = tr[i]; ti.data[i * 4 + 3] = 255; }
  tg.putImageData(ti, 0, 0);
  tg.globalCompositeOperation = 'multiply'; tg.drawImage(cv, 0, 0, S0, S0); tg.globalCompositeOperation = 'source-over'; // vessels and fat block light
  const tt = new THREE.CanvasTexture(tv); tt.wrapS = tt.wrapT = THREE.RepeatWrapping;
  tex.userData.trans = tt;
  return tex;
}
function dotTex(inner, outer) {
  const S = 64, cv = mkCanvas(S), g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, inner); gr.addColorStop(1, outer);
  g.fillStyle = gr; g.fillRect(0, 0, S, S);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---------- surface relief ----------
const NRM = (function () {
  const fa = fbmTile(5, 2, 401), fb = fbmTile(22, 3, 402), fc = fbmTile(6, 4, 403), fd = fbmTile(3, 2, 404);
  const fe = fbmTile(40, 2, 405), cl = cellTile(9, 406), co = [0, 0], ff = fbmTile(28, 2, 407);
  const stretch = (u, v) => { // long streaks along v for ligaments and muscle
    let s = 0;
    for (let i = 0; i < 3; i++) s += fe(u * (1 + i), v * 0.06 * (1 + i) + i * 0.37) / (1 + i);
    return s;
  };
  return {
    // the wet film: shallow puddled undulation plus fine pebbling, which is what breaks a highlight into specks
    micro: normalTex(512, (u, v) => 0.8 * fa(u, v) + 0.05 * fb(u, v), 13),
    soft: normalTex(256, (u, v) => fc(u, v) + 0.5 * fd(u, v), 5),
    fat: normalTex(512, (u, v) => { cl(u, v, co); return 0.9 * Math.pow(Math.max(0, 1 - co[0] * 1.15), 0.55) * sstep(0, 0.16, co[1] - co[0]) + 0.12 * ff(u, v); }, 7),
    fiber: normalTex(512, (u, v) => stretch(u, v) + 0.25 * fc(u, v), 7)
  };
})();
// lacy web for loose areolar tissue: strands along cell borders plus a few solid lobules; used as an alpha map
const WEB = (function () {
  const N = 256, cv = mkCanvas(N), g = cv.getContext('2d'), img = g.createImageData(N, N), c1 = cellTile(6, 511), c2 = cellTile(13, 512), f = fbmTile(4, 3, 513), o = [0, 0];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x / N, v = y / N; c1(u, v, o); let a = 1 - sstep(0.05, 0.14, o[1] - o[0]);
    c2(u, v, o); a = Math.max(a, 0.8 * (1 - sstep(0.04, 0.1, o[1] - o[0])), sstep(0.56, 0.66, f(u, v)));
    const i = (y * N + x) * 4; img.data[i] = img.data[i + 1] = img.data[i + 2] = a * 255; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
})();
function rep(t, x, y) { const c = t.clone(); c.repeat.set(x, y); c.needsUpdate = true; return c; }

const TEX = {
  uterus: tissueTex({ seed: 3, base: [214, 138, 138], dark: [180, 100, 112], pale: [234, 192, 180], paleAmt: 0.6, trees: 8, tw: 0.9, tlen: 0.26, tdepth: 3, vcol: [150, 30, 44], va: 0.4, caps: 10 }),
  // The peritoneum of the pelvic wall is thin and clear: perit is its colour over muscle and fascia, peritFat over fat.
  // The two carry the same vessels (the same seed), so the wall's material can pass from one to the other by region.
  perit: tissueTex({ seed: 8, base: [224, 164, 158], dark: [198, 128, 124], mottle: 0.8, trees: 20, big: 3, tw: 1.0, tlen: 0.4, tdepth: 4, wig: 1.3, vcol: [172, 40, 46], va: 0.5, tvein: [98, 74, 130], caps: 14 }),
  peritFat: tissueTex({ seed: 8, base: [244, 212, 142], dark: [232, 188, 118], pale: [248, 228, 180], paleAmt: 0.45, mottle: 0.9, cells: 27, cellK: 0.2, cellCol: [222, 160, 104], veil: 0.2, trees: 20, big: 3, tw: 1.0, tlen: 0.4, tdepth: 4, wig: 1.3, vcol: [172, 40, 46], va: 0.5, tvein: [98, 74, 130], caps: 14 }),
  // A finer net of vessels, laid over the wall's own where they are thickest: beside the adnexa and in the cul-de-sac.
  net: tissueTex({ seed: 61, size: 512, base: [255, 255, 255], dark: [250, 246, 246], mottle: 0.2, trees: 44, tw: 1.0, tlen: 0.3, tdepth: 3, wig: 1.6, vcol: [176, 44, 50], va: 0.5, caps: 26 }),
  leaf: tissueTex({ seed: 14, base: [238, 190, 180], dark: [214, 150, 144], fat: [240, 206, 138], fatAmt: 0.5, fatTh: 0.6, cells: 20, trees: 14, big: 2, tw: 1.0, tlen: 0.45, tdepth: 4, wig: 1.3, vcol: [160, 28, 38], va: 0.55, tvein: [92, 60, 120], caps: 12, trans: 0.85 }),
  // The colon's wall, and the fat that lies in it under the same serosa: the two carry the same vessels (the same
  // seed), so the bowel's material passes from one to the other where its fat pads are.
  bowel: tissueTex({ seed: 29, base: [222, 158, 142], dark: [190, 116, 108], trees: 12, tw: 0.9, tlen: 0.3, tdepth: 3, vcol: [150, 36, 44], va: 0.45, caps: 10, stripe: [0, 0.31] }),
  bowelFat: tissueTex({ seed: 29, base: [244, 210, 138], dark: [230, 184, 112], pale: [250, 228, 178], paleAmt: 0.45, mottle: 0.9, cells: 9, cellK: 0.2, cellCol: [220, 156, 100], veil: 0.12, trees: 12, tw: 0.9, tlen: 0.3, tdepth: 3, vcol: [150, 36, 44], va: 0.45, caps: 10 }),
  sbowel: tissueTex({ seed: 31, size: 512, base: [228, 160, 148], dark: [206, 126, 120], pale: [240, 196, 186], paleAmt: 0.4, mottle: 0.6, recta: 6, vcol: [156, 60, 64], va: 0.3, caps: 6 }), // a loop of small bowel: smooth and pink, with fine vessels round it
  ovary: tissueTex({ seed: 35, base: [234, 204, 196], dark: [214, 168, 166], pale: [246, 234, 226], paleAmt: 0.5, vessels: 9, vw: 0.9, vcol: [172, 70, 80], va: 0.35, caps: 12 }),
  fat: tissueTex({ seed: 41, base: [244, 206, 118], dark: [224, 170, 86], cells: 14, trees: 4, tw: 1.3, tlen: 0.35, vcol: [164, 36, 36], va: 0.5, caps: 8, mottle: 0.9 }),
  card: tissueTex({ seed: 47, base: [234, 188, 160], dark: [206, 144, 128], fat: [240, 208, 138], fatAmt: 0.4, cells: 18, trees: 6, tw: 1.5, tlen: 0.4, vcol: [144, 26, 36], va: 0.55, tvein: [92, 60, 116], caps: 10, trans: 0.55 }),
  cord: tissueTex({ seed: 61, base: [255, 250, 246], dark: [232, 214, 210], mottle: 0.7, streak: 0.07, vessels: 8, vw: 0.9, vcol: [150, 40, 50], va: 0.3, caps: 8 }),
  vag: tissueTex({ seed: 53, base: [228, 152, 148], dark: [198, 114, 118], vessels: 16, vw: 1.0, vcol: [142, 30, 44], va: 0.4, caps: 24 }),
  fibroid: tissueTex({ seed: 73, size: 512, base: [240, 224, 208], dark: [224, 196, 180], pale: [252, 246, 238], paleAmt: 0.5, mottle: 0.7, vessels: 7, vw: 0.9, vcol: [176, 84, 90], va: 0.3, caps: 10 }),
  cyst: tissueTex({ seed: 87, size: 512, base: [232, 210, 152], dark: [208, 178, 112], pale: [246, 236, 200], paleAmt: 0.35, mottle: 0.8, vessels: 11, vw: 0.8, vcol: [178, 84, 76], va: 0.4, caps: 14 })
};

// ---------- materials ----------
// Two additions to the stock surface shader.
// 1. Sealed and charred tissue is dry: a per-vertex `dry` value takes the wet film off and roughens the surface.
// 2. Rounded organs (uterus, bladder, ovary, pelvic wall) are textured by position instead of by wrapped coordinates,
//    blending three flat projections. Wrapping a texture round an organ pinches it into a star at the poles.
const TRI_PARS = `
uniform vec3 triK; uniform mat3 normalMatrix; varying vec3 vOP; varying vec3 vON;
vec3 triTap( sampler2D t, vec2 p, float k, vec2 sc, float k2, vec2 sc2 ) {
	vec3 a = texture2D( t, p * k ).xyz * 2.0 - 1.0; a.xy *= sc;
	if ( k2 > 0.0 ) { vec3 b = texture2D( t, p * k2 + 0.5 ).xyz * 2.0 - 1.0; a.xy += b.xy * sc2; }
	return a;
}
// k2, sc2: an optional second, broader layer of the same relief
vec3 triNormal( sampler2D t, float k, vec2 sc, float k2, vec2 sc2, vec3 on, vec3 tw ) {
	vec3 a = triTap( t, vOP.zy, k, sc, k2, sc2 ), b = triTap( t, vOP.xz + 0.37, k, sc, k2, sc2 ), c = triTap( t, vOP.xy + 0.71, k, sc, k2, sc2 );
	a = vec3( a.xy + on.zy, abs( a.z ) * on.x ); b = vec3( b.xy + on.xz, abs( b.z ) * on.y ); c = vec3( c.xy + on.xy, abs( c.z ) * on.z );
	return normalize( normalMatrix * normalize( a.zyx * tw.x + b.xzy * tw.y + c.xyz * tw.z ) );
}`;
const TRI_MAP = rest => `
	vec3 triON = normalize( vON );
	#ifdef DOUBLE_SIDED
		if ( ! gl_FrontFacing ) triON = - triON;
	#endif
	vec3 triW = pow( abs( ${rest ? 'normalize( vRN )' : 'triON'} ), vec3( 4.0 ) ); triW /= triW.x + triW.y + triW.z;
	vec4 triC = texture2D( map, vOP.zy * triK.x ) * triW.x + texture2D( map, vOP.xz * triK.x + 0.37 ) * triW.y + texture2D( map, vOP.xy * triK.x + 0.71 ) * triW.z;`;
// 5. Fat under thin peritoneum. A material made with a second colour map (fat) shows it where the mesh's per-vertex
//    `fat` value is high, with the edge of each patch following the fat's own lobules. A mesh without the value shows none.
const TRI_FAT = `
	vec4 triF = texture2D( fatMap, vOP.zy * triK.x ) * triW.x + texture2D( fatMap, vOP.xz * triK.x + 0.37 ) * triW.y + texture2D( fatMap, vOP.xy * triK.x + 0.71 ) * triW.z;
	triC = mix( triC, triF, 0.86 * smoothstep( 0.3, 0.72, vFat + 0.3 * ( triF.g - 0.55 ) ) );`;
// 6. The same, for a tissue whose colour map is laid by its own coordinates (the colon and its fat pads).
const UV_FAT = `
#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	vec4 fatC = texture2D( fatMap, vMapUv );
	diffuseColor *= mix( sampledDiffuseColor, fatC, 0.9 * smoothstep( 0.3, 0.72, vFat + 0.3 * ( fatC.g - 0.55 ) ) );
#endif`;
// 7. A finer net of vessels over the wall's own, as dense as the mesh's per-vertex `ves` value says.
const TRI_VES = `
	vec3 triV = texture2D( vesMap, vOP.zy * triK.x * 1.63 + 0.13 ).rgb * triW.x + texture2D( vesMap, vOP.xz * triK.x * 1.63 + 0.51 ).rgb * triW.y + texture2D( vesMap, vOP.xy * triK.x * 1.63 + 0.29 ).rgb * triW.z;
	triC.rgb *= mix( vec3( 1.0 ), triV, vVes );`;
// 8. The same, for a tissue whose colour map is laid by its own coordinates (the leaves of the broad ligament).
const UV_VES = `
#ifdef USE_MAP
	diffuseColor *= texture2D( map, vMapUv );
	diffuseColor.rgb *= mix( vec3( 1.0 ), texture2D( vesMap, vMapUv * 0.9 + 0.29 ).rgb, vVes );
#endif`;
// 9. A sheet of tissue that moves and stretches carries its pattern with it. A material made with tri.rest is textured
//    by where each vertex lies with nothing moved (its `rest` value) and which way it faces there (`restN`), not by where
//    it is now: the pattern is the one the surface has in that place, and it stretches with the sheet instead of the
//    sheet sliding through it. It is lit by where it is now.
// 3. Tissue dents under a pressing instrument tip: vertices near the contact are pushed along the shaft and their
//    normals lean into the pit. One dent per hand: xyz = contact point, w = depth in cm (0 = none).
const DENT = { pos: { value: [new THREE.Vector4(), new THREE.Vector4()] }, dir: { value: [new V3(0, 0, -1), new V3(0, 0, -1)] } };
const DENT_PARS = `
#define DENT_R2 0.9
uniform vec4 dent[ 2 ]; uniform vec3 dentDir[ 2 ];
void dentApply( vec3 p, inout vec3 off, inout vec3 nrm ) {
	vec3 wp = ( modelMatrix * vec4( p, 1.0 ) ).xyz; mat3 m = mat3( modelMatrix );
	for ( int i = 0; i < 2; i ++ ) {
		float dep = dent[ i ].w;
		if ( dep > 0.0 ) {
			vec3 dv = wp - dent[ i ].xyz; float g = exp( - dot( dv, dv ) / DENT_R2 );
			off += ( dentDir[ i ] * ( dep * g ) ) * m;
			nrm += ( dv * ( - 2.0 * dep * g / DENT_R2 ) ) * m;
		}
	}
}`;
// 4. Peritoneum can be opened as a window. A window is a set of capsules (two points and a radius, in the world): inside
//    them the surface is not drawn, and its cut edge is pale. Only a material made with peel has this (the pelvic wall).
//    A case fills PEEL: for each capsule, a = one end and the radius (negative: shut), b = the other end and how far
//    short of its full size the window stands, in cm, while it is opening.
const PEEL_N = 32, PEEL = { a: { value: [] }, b: { value: [] } };
for (let i = 0; i < PEEL_N; i++) { PEEL.a.value.push(new THREE.Vector4(0, 0, 0, -1)); PEEL.b.value.push(new THREE.Vector4()); }
const PEEL_PARS = `
varying vec3 vWP; uniform vec4 peelA[ ${PEEL_N} ]; uniform vec4 peelB[ ${PEEL_N} ];
float peelAt( vec3 p ) {
	float v = 0.0;
	for ( int i = 0; i < ${PEEL_N}; i ++ ) {
		if ( peelA[ i ].w < 0.0 ) continue;
		vec3 ab = peelB[ i ].xyz - peelA[ i ].xyz, ap = p - peelA[ i ].xyz;
		float sd = length( ap - ab * clamp( dot( ap, ab ) / dot( ab, ab ), 0.0, 1.0 ) ) - peelA[ i ].w;
		v = max( v, 0.5 - ( sd + peelB[ i ].w ) / 0.5 );
	}
	return clamp( v, 0.0, 1.0 );
}`;
function peelAt(p) { // the same in script: how open the peritoneum is at p (0..1)
  let v = 0;
  for (let i = 0; i < PEEL_N; i++) {
    const a = PEEL.a.value[i], b = PEEL.b.value[i]; if (a.w < 0) continue;
    const ex = b.x - a.x, ey = b.y - a.y, ez = b.z - a.z, px = p.x - a.x, py = p.y - a.y, pz = p.z - a.z, t = clamp((px * ex + py * ey + pz * ez) / (ex * ex + ey * ey + ez * ez), 0, 1);
    v = Math.max(v, 0.5 - (Math.hypot(px - ex * t, py - ey * t, pz - ez * t) - a.w + b.w) / 0.5);
  }
  return clamp(v, 0, 1);
}
const PEEL_VERT = '\n\tvWP = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;';
// the shadow pass must see the same dent, or the pit would fall inside the shadow of its own undented surface; and the same window
function dentDepth(peel) {
  const d = new THREE.MeshDepthMaterial();
  d.onBeforeCompile = sh => {
    sh.uniforms.dent = DENT.pos; sh.uniforms.dentDir = DENT.dir;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>' + DENT_PARS + (peel ? '\nvarying vec3 vWP;' : ''))
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvec3 dentOff = vec3( 0.0 ), dentN = vec3( 0.0 );\n\tdentApply( position, dentOff, dentN );\n\ttransformed += dentOff;' + (peel ? PEEL_VERT : ''));
    if (peel) { sh.uniforms.peelA = PEEL.a; sh.uniforms.peelB = PEEL.b; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>' + PEEL_PARS).replace('#include <map_fragment>', '#include <map_fragment>\n\tif ( peelAt( vWP ) > 0.5 ) discard;'); }
  };
  d.customProgramCacheKey = () => 'dent-depth' + (peel ? '-peel' : '');
  return d;
}
function tissueHook(tri, peel, fat, ves) {
  return sh => {
    sh.uniforms.dent = DENT.pos; sh.uniforms.dentDir = DENT.dir;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float dry;\nvarying float vDry;' + DENT_PARS + (tri ? '\nvarying vec3 vOP;\nvarying vec3 vON;' + (tri.rest ? '\nattribute vec3 rest;\nattribute vec3 restN;\nvarying vec3 vRN;' : '') : '') + (peel ? '\nvarying vec3 vWP;' : '') + (fat ? '\nattribute float fat;\nvarying float vFat;' : '') + (ves ? '\nattribute float ves;\nvarying float vVes;' : ''))
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n\tvec3 dentOff = vec3( 0.0 );\n\tdentApply( position, dentOff, objectNormal );')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n\ttransformed += dentOff;\n\tvDry = dry;' + (tri ? (tri.rest ? '\n\tvOP = rest; vON = normal; vRN = restN;' : '\n\tvOP = position; vON = normal;') : '') + (peel ? PEEL_VERT : '') + (fat ? '\n\tvFat = fat;' : '') + (ves ? '\n\tvVes = ves;' : ''));
    let f = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vDry;' + (tri ? TRI_PARS + (tri.rest ? '\nvarying vec3 vRN;' : '') : '') + (peel ? PEEL_PARS : '') + (fat ? '\nuniform sampler2D fatMap; varying float vFat;' : '') + (ves ? '\nuniform sampler2D vesMap; varying float vVes;' : ''))
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n\tmaterial.roughness = mix( material.roughness, 0.93, vDry );\n\t#ifdef USE_CLEARCOAT\n\t\tmaterial.clearcoat *= 1.0 - vDry;\n\t#endif');
    if (fat) sh.uniforms.fatMap = { value: fat }; if (ves) sh.uniforms.vesMap = { value: ves };
    if (!tri && fat) f = f.replace('#include <map_fragment>', UV_FAT);
    if (!tri && ves) f = f.replace('#include <map_fragment>', UV_VES);
    if (tri) {
      sh.uniforms.triK = { value: new V3(tri.k, tri.n, tri.m) };
      f = f.replace('#include <map_fragment>', TRI_MAP(tri.rest) + (fat ? TRI_FAT : '') + (ves ? TRI_VES : '') + '\n\tdiffuseColor *= triC;')
        .replace('#include <normal_fragment_maps>', '\tnormal = triNormal( normalMap, triK.y, normalScale, 0.0, vec2( 0.0 ), triON, triW );')
        .replace('#include <clearcoat_normal_fragment_maps>', '\tclearcoatNormal = triNormal( clearcoatNormalMap, triK.z, clearcoatNormalScale, triK.z * 0.21, clearcoatNormalScale * 1.7, triON, triW );');
    }
    if (peel) { sh.uniforms.peelA = PEEL.a; sh.uniforms.peelB = PEEL.b; f = f.replace('#include <color_fragment>', '#include <color_fragment>\n\tfloat peelK = peelAt( vWP );\n\tdiffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.96, 0.84, 0.78 ), 0.6 * smoothstep( 0.15, 0.5, peelK ) );\n\tdiffuseColor.a = 1.0 - peelK;'); }
    sh.fragmentShader = f;
  };
}
// Moist tissue: a fairly matte body under a thin, almost mirror-smooth film of fluid. `mr` is how many times the
// film's relief repeats across the mesh's texture square (about one repeat per centimetre).
function wet(o) {
  const mr = o.mr || [4, 4], ms = o.ms == null ? 1 : o.ms, base = o.relief || NRM.soft, bs = o.bs == null ? 0.7 : o.bs, br = o.br || [1, 1];
  const p = Object.assign({
    color: 0xffffff, roughness: 0.6, metalness: 0, vertexColors: true, specularIntensity: 0.5,
    clearcoat: 1, clearcoatRoughness: 0.17, clearcoatNormalMap: rep(NRM.micro, mr[0], mr[1]), clearcoatNormalScale: new V2(ms, ms),
    normalMap: rep(base, br[0], br[1]), normalScale: new V2(bs, bs)
  }, o);
  delete p.mr; delete p.ms; delete p.relief; delete p.bs; delete p.br; delete p.tri; delete p.peel; delete p.fat; delete p.ves;
  if (o.peel) { p.alphaTest = 0.5; p.alphaToCoverage = true; }
  const m = new THREE.MeshPhysicalMaterial(p);
  m.onBeforeCompile = tissueHook(o.tri, o.peel, o.fat, o.ves); m.customProgramCacheKey = () => (o.tri ? 'tissue-tri' + (o.tri.rest ? '-rest' : '') : 'tissue') + (o.peel ? '-peel' : '') + (o.fat ? '-fat' : '') + (o.ves ? '-ves' : '');
  m.userData.depth = dentDepth(o.peel);
  return m;
}
const MAT = {
  uterus: wet({ map: TEX.uterus, tri: { k: 0.2, n: 0.3, m: 1 }, bs: 0.6 }),
  perit: wet({ map: TEX.perit, tri: { k: 0.1, n: 0.3, m: 1 }, bs: 0.8, fat: TEX.peritFat, ves: TEX.net }),
  bowl: wet({ map: TEX.perit, tri: { k: 0.1, n: 0.3, m: 1 }, bs: 0.8, peel: true, fat: TEX.peritFat, ves: TEX.net }), // the pelvic wall's peritoneum, which a case may open as a window
  fold: wet({ map: TEX.perit, tri: { k: 0.1, n: 0.3, m: 1, rest: true }, bs: 0.8, fat: TEX.peritFat, ves: TEX.net, side: THREE.DoubleSide }), // the same peritoneum where it is raised off the wall as a sheet, and may be seen from behind: it carries the wall's pattern with it from where it lies at rest
  leaf: wet({ map: TEX.leaf, side: THREE.DoubleSide, mr: [4, 4], bs: 0.4, roughness: 0.5, transmission: 0.45, transmissionMap: TEX.leaf.userData.trans, thickness: 0, ior: 1.4, ves: TEX.net }), // a strip of it shows the finer net as thickly as its `ves` value says
  bladder: wet({ map: TEX.leaf, tri: { k: 0.15, n: 0.3, m: 1 }, bs: 0.5 }), // the bladder is a bulge under the same peritoneum as the vesicouterine fold
  bowel: wet({ map: TEX.bowel, mr: [8, 5], br: [2, 2], bs: 0.8, fat: TEX.bowelFat }),
  sbowel: wet({ map: TEX.sbowel, mr: [6, 14], br: [2, 6], bs: 0.45, roughness: 0.5 }),
  ovary: wet({ map: TEX.ovary, tri: { k: 0.35, n: 0.8, m: 1 }, bs: 1.1, clearcoatRoughness: 0.22 }),
  fat: wet({ map: TEX.fat, side: THREE.DoubleSide, mr: [4, 3], relief: NRM.fat, br: [2.5, 2], bs: 1.2, roughness: 0.55 }),
  fatP: wet({ map: TEX.peritFat, side: THREE.DoubleSide, mr: [3, 3], bs: 0.5, roughness: 0.5 }), // fat in its own film of peritoneum: the omentum, the mesocolon
  card: wet({ map: TEX.card, side: THREE.DoubleSide, mr: [4, 3], relief: NRM.fiber, br: [1, 1], bs: 0.8, transmission: 0.35, transmissionMap: TEX.card.userData.trans, thickness: 0, ior: 1.4 }),
  vag: wet({ map: TEX.vag, side: THREE.DoubleSide, mr: [4, 6], bs: 0.6 }),
  wall: wet({ map: TEX.uterus, tri: { k: 0.2, n: 0.3, m: 1 }, bs: 0.6, side: THREE.DoubleSide }), // uterine wall seen from both faces, where it has been opened
  fibroid: wet({ map: TEX.fibroid, tri: { k: 0.3, n: 0.45, m: 1 }, bs: 0.7, clearcoatRoughness: 0.2 }),
  areolar: wet({ map: TEX.card, side: THREE.DoubleSide, mr: [4, 3], relief: NRM.fiber, bs: 0.8, alphaMap: rep(WEB, 2, 1.6), alphaTest: 0.45, alphaToCoverage: true, color: 0xfff2d8 }),
  cord: wet({ map: TEX.cord, mr: [1.2, 1.8], relief: NRM.fiber, br: [1, 0.6], bs: 0.7 }),
  cyst: wet({ map: TEX.cyst, tri: { k: 0.3, n: 0.25, m: 1 }, bs: 0.25, roughness: 0.42, clearcoatRoughness: 0.1 }), // the wall of an ovarian cyst: smooth, taut, pale yellow
  spill: new THREE.MeshPhysicalMaterial({ color: 0xcfb45a, roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.25 }), // what a dermoid holds: thick, greasy, yellow
  clot: new THREE.MeshPhysicalMaterial({ color: 0x33050a, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.12, clearcoatNormalMap: rep(NRM.micro, 3, 3), clearcoatNormalScale: new V2(0.6, 0.6) }), // blood clot: dark, wet, jelly-like
  blood: new THREE.MeshPhysicalMaterial({ color: 0x5e080c, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.1, transparent: true, opacity: 0.95, clearcoatNormalMap: rep(NRM.micro, 5, 5), clearcoatNormalScale: new V2(0.9, 0.9), normalMap: rep(NRM.micro, 2, 2), normalScale: new V2(0.5, 0.5) }),
  bloodWet: new THREE.MeshPhysicalMaterial({ color: 0x6e0a10, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.14 })
};
const TRANSLUCENT = [[MAT.leaf, 0.45], [MAT.card, 0.35]];
function matQuality(q) {
  for (const [m, t] of TRANSLUCENT) { const v = q.trans ? t : 0; if ((m.transmission > 0) !== (v > 0)) m.needsUpdate = true; m.transmission = v; }
}
