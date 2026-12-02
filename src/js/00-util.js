// ---------- utilities ----------
const TAU = Math.PI * 2, DEG = Math.PI / 180;
const V3 = THREE.Vector3;
const V = (x, y, z) => new V3(x, y, z);
const V2 = THREE.Vector2;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const easeIO = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const damp = (cur, target, rate, dt) => lerp(cur, target, 1 - Math.exp(-rate * dt));
const $ = id => document.getElementById(id);
const lin = c => Math.pow(c / 255, 2.2);
const C = (r, g, b) => [lin(r), lin(g), lin(b)];

function prng(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hashI(ix, iy, seed) {
  let h = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 982451653)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function hash3(ix, iy, iz) {
  let h = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(iz, 1440662683)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function noise3(x, y, z) {
  const x0 = Math.floor(x), y0 = Math.floor(y), z0 = Math.floor(z);
  const fx = x - x0, fy = y - y0, fz = z - z0;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), sz = fz * fz * (3 - 2 * fz);
  const n = (i, j, k) => hash3(x0 + i, y0 + j, z0 + k);
  return lerp(
    lerp(lerp(n(0, 0, 0), n(1, 0, 0), sx), lerp(n(0, 1, 0), n(1, 1, 0), sx), sy),
    lerp(lerp(n(0, 0, 1), n(1, 0, 1), sx), lerp(n(0, 1, 1), n(1, 1, 1), sx), sy), sz);
}
function fbm3(x, y, z, oct) {
  let s = 0, a = 0.5, n = 0;
  for (let i = 0; i < oct; i++) { s += a * noise3(x, y, z); n += a; a *= 0.5; x *= 2.03; y *= 2.03; z *= 2.03; }
  return s / n;
}

// ---------- geometry helpers ----------
// uniform Catmull-Rom through ctrl points, written into preallocated array `out`
function spline(ctrl, out) {
  const n = ctrl.length - 1, N = out.length;
  for (let i = 0; i < N; i++) {
    const t = (i / (N - 1)) * n;
    const k = Math.min(Math.floor(t), n - 1), f = t - k, f2 = f * f, f3 = f2 * f;
    const p0 = ctrl[Math.max(k - 1, 0)], p1 = ctrl[k], p2 = ctrl[k + 1], p3 = ctrl[Math.min(k + 2, n)];
    const o = out[i];
    o.x = 0.5 * (2 * p1.x + (-p0.x + p2.x) * f + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * f2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * f3);
    o.y = 0.5 * (2 * p1.y + (-p0.y + p2.y) * f + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * f2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * f3);
    o.z = 0.5 * (2 * p1.z + (-p0.z + p2.z) * f + (2 * p0.z - 5 * p1.z + 4 * p2.z - p3.z) * f2 + (-p0.z + 3 * p1.z - 3 * p2.z + p3.z) * f3);
  }
  return out;
}
function vecArr(n) { const a = []; for (let i = 0; i < n; i++) a.push(new V3()); return a; }
function sampleArr(A, u, out) {
  const x = clamp(u, 0, 1) * (A.length - 1), i = Math.min(Math.floor(x), A.length - 2), f = x - i;
  return out.lerpVectors(A[i], A[i + 1], f);
}
function nearestOnArr(A, p) { // returns {u, d}
  let best = 1e9, bi = 0;
  for (let i = 0; i < A.length; i++) { const d = A[i].distanceToSquared(p); if (d < best) { best = d; bi = i; } }
  return { u: bi / (A.length - 1), d: Math.sqrt(best) };
}
// the same, to a place between the points of the curve: how far along it (0..1) the point nearest to p lies
function nearestUOnArr(A, p) {
  const n = A.length - 1, i = Math.round(nearestOnArr(A, p).u * n); let bu = i / n, bd = A[i].distanceToSquared(p);
  for (const j of [i - 1, i]) if (j >= 0 && j < n) {
    const ax = A[j + 1].x - A[j].x, ay = A[j + 1].y - A[j].y, az = A[j + 1].z - A[j].z;
    const t = clamp(((p.x - A[j].x) * ax + (p.y - A[j].y) * ay + (p.z - A[j].z) * az) / (ax * ax + ay * ay + az * az || 1), 0, 1);
    const dx = A[j].x + ax * t - p.x, dy = A[j].y + ay * t - p.y, dz = A[j].z + az * t - p.z, d = dx * dx + dy * dy + dz * dz;
    if (d < bd) { bd = d; bu = (j + t) / n; }
  }
  return bu;
}
const BIG_SPHERE = () => new THREE.Sphere(new V3(), 1e4);

// ---------- sight lines ----------
// three.js tries a line against every triangle of a mesh, and the pelvis is some 140,000 triangles that can be pointed
// at, each instrument's shaft being tried against all of them every frame. Here a large mesh's triangles are taken in
// runs, in the order they are drawn (row by row, for every surface here), with a ball round each run that is found
// again when the mesh's points change. A run whose ball the line misses is passed over. What a line hits, and where,
// is exactly what three.js finds: its own tests of the whole mesh come first and its own test of each triangle last.
const RUN = 144, _runRay = new THREE.Ray(), _runInv = new THREE.Matrix4(), _runBall = new THREE.Sphere(), _runAt = new V3(); // RUN: 48 triangles
const meshRaycast = THREE.Mesh.prototype.raycast;
THREE.Mesh.prototype.raycast = function (rc, out) {
  const g = this.geometry, idx = g.index, P = g.attributes.position, dr = g.drawRange;
  if (!idx || idx.count < 4 * RUN || dr.start !== 0 || dr.count !== Infinity || !P.array || P.isInterleavedBufferAttribute || P.itemSize !== 3 || this.material === undefined || Array.isArray(this.material)) return meshRaycast.call(this, rc, out);
  if (g.boundingSphere === null) g.computeBoundingSphere();
  _runBall.copy(g.boundingSphere).applyMatrix4(this.matrixWorld); _runRay.copy(rc.ray).recast(rc.near);
  if (!_runBall.containsPoint(_runRay.origin)) { if (_runRay.intersectSphere(_runBall, _runAt) === null) return; if (_runRay.origin.distanceToSquared(_runAt) > (rc.far - rc.near) ** 2) return; }
  _runInv.copy(this.matrixWorld).invert(); _runRay.copy(rc.ray).applyMatrix4(_runInv);
  if (g.boundingBox !== null && !_runRay.intersectsBox(g.boundingBox)) return;
  let B = g._runs; const n = Math.ceil(idx.count / RUN);
  if (!B || B.P !== P || B.pv !== P.version || B.iv !== idx.version || B.n !== idx.count) { // the balls, each [x, y, z, r]
    const a = P.array, ix = idx.array, b = B && B.b.length === 4 * n ? B.b : new Float32Array(4 * n);
    for (let r = 0; r < n; r++) {
      const j0 = r * RUN, j1 = Math.min(idx.count, j0 + RUN); let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9, d2 = 0;
      for (let j = j0; j < j1; j++) { const k = ix[j] * 3, x = a[k], y = a[k + 1], z = a[k + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2;
      for (let j = j0; j < j1; j++) { const k = ix[j] * 3, dx = a[k] - cx, dy = a[k + 1] - cy, dz = a[k + 2] - cz, d = dx * dx + dy * dy + dz * dz; if (d > d2) d2 = d; }
      b[4 * r] = cx; b[4 * r + 1] = cy; b[4 * r + 2] = cz; b[4 * r + 3] = Math.sqrt(d2) * 1.001 + 1e-4;
    }
    B = g._runs = { P, pv: P.version, iv: idx.version, n: idx.count, b };
  }
  const b = B.b; dr.count = RUN;
  for (let r = 0; r < n; r++) { _runBall.center.set(b[4 * r], b[4 * r + 1], b[4 * r + 2]); _runBall.radius = b[4 * r + 3]; if (_runRay.intersectsSphere(_runBall)) { dr.start = r * RUN; this._computeIntersections(rc, out, _runRay); } }
  dr.start = 0; dr.count = Infinity;
};

class Tube {
  constructor(n, m, mat, uvU, uvV) {
    this.n = n; this.m = m; const cols = m + 1, count = n * cols;
    this.pos = new Float32Array(count * 3); this.nor = new Float32Array(count * 3); this.col = new Float32Array(count * 3).fill(1); this.dry = new Float32Array(count);
    const uv = new Float32Array(count * 2), idx = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < cols; j++) { uv[(i * cols + j) * 2] = (j / m) * (uvU || 1); uv[(i * cols + j) * 2 + 1] = (i / (n - 1)) * (uvV || 3); }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < m; j++) { const a = i * cols + j, b = a + 1, c = a + cols, d = c + 1; idx.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3));
    g.setAttribute('color', new THREE.BufferAttribute(this.col, 3));
    g.setAttribute('dry', new THREE.BufferAttribute(this.dry, 1));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(idx); g.boundingSphere = BIG_SPHERE();
    this.geo = g; this.mesh = new THREE.Mesh(g, mat); this.mesh.frustumCulled = false;
    this.pts = vecArr(n); this.ua = 0; this.ub = 1; this.on = true;
    this._T = new V3(); this._N = new V3(); this._B = new V3(); this._c = [1, 1, 1, 0];
  }
  // A tube whose wall swells in places: fn(u, a) says how much (0..1) at u along it and a round it (0 on the side that
  // faces up), h is the swelling's height as a fraction of the radius. The amount is also given to the material, per
  // vertex, as `fat`: a bowel's fat pads lie under its own serosa.
  swell(fn, h) { this.lobe = fn; this.lobeH = h; this.fat = new Float32Array(this.n * (this.m + 1)); this.geo.setAttribute('fat', new THREE.BufferAttribute(this.fat, 1)); return this; }
  // A: samples for u in [0,1]; radFn(u)->radius; colFn(u, c) optional, c = [r, g, b, dry]; flatK: second-axis scale;
  // nf(p, N) optional: sets N, the first axis, at p (a flat cord lying on a surface gives the surface's normal)
  set(A, ua, ub, radFn, colFn, flatK, nf) {
    this.ua = ua; this.ub = ub;
    if (!this.on || ub - ua < 0.004) { this.mesh.visible = false; return; }
    this.mesh.visible = true;
    const n = this.n, m = this.m, cols = m + 1, P = this.pts, T = this._T, N = this._N, B = this._B, c = this._c;
    for (let i = 0; i < n; i++) sampleArr(A, ua + ((ub - ua) * i) / (n - 1), P[i]);
    for (let i = 0; i < n; i++) {
      const a = P[Math.max(i - 1, 0)], b = P[Math.min(i + 1, n - 1)];
      T.subVectors(b, a); if (T.lengthSq() < 1e-10) T.set(0, 0, 1); T.normalize();
      if (nf) nf(P[i], N); else if (i === 0) { N.set(0, 1, 0); if (Math.abs(T.y) > 0.9) N.set(1, 0, 0); }
      N.addScaledVector(T, -N.dot(T)).normalize();
      B.crossVectors(T, N);
      const u = ua + ((ub - ua) * i) / (n - 1), r = radFn(u), rb = r * (flatK || 1);
      c[3] = 0; if (colFn) colFn(u, c); else { c[0] = c[1] = c[2] = 1; }
      for (let j = 0; j < cols; j++) {
        const ph = (j / m) * TAU, cs = Math.cos(ph), sn = Math.sin(ph), k = (i * cols + j) * 3, lb = this.lobe ? this.lobe(u, (j % m) / m) : 0, q = 1 + lb * (this.lobeH || 0);
        if (this.lobe) this.fat[k / 3] = lb;
        this.pos[k] = P[i].x + (N.x * cs * r + B.x * sn * rb) * q;
        this.pos[k + 1] = P[i].y + (N.y * cs * r + B.y * sn * rb) * q;
        this.pos[k + 2] = P[i].z + (N.z * cs * r + B.z * sn * rb) * q;
        this.nor[k] = N.x * cs + B.x * sn; this.nor[k + 1] = N.y * cs + B.y * sn; this.nor[k + 2] = N.z * cs + B.z * sn;
        this.col[k] = c[0]; this.col[k + 1] = c[1]; this.col[k + 2] = c[2]; this.dry[k / 3] = c[3];
      }
    }
    const at = this.geo.attributes; at.position.needsUpdate = true; at.normal.needsUpdate = true; at.color.needsUpdate = true; at.dry.needsUpdate = true;
    if (this.lobe) { // a swollen wall is lit by its own shape; the two edges of the seam share one normal
      this.geo.computeVertexNormals(); at.fat.needsUpdate = true;
      for (let i = 0; i < n; i++) { const a = i * cols * 3, b = (i * cols + m) * 3; for (let d = 0; d < 3; d++) this.nor[a + d] = this.nor[b + d] = (this.nor[a + d] + this.nor[b + d]) * 0.5; }
    }
  }
  uAt(vi) { return this.ua + ((this.ub - this.ua) * Math.floor(vi / (this.m + 1))) / (this.n - 1); }
}

// back: wound the other way. A strip laid out as the mirror image of its twin on the other side of the pelvis has its
// normals pointing in where the twin's point out, and the light's shadows go by them: nearer the scope than about 6 cm
// such a sheet stands in its own shadow.
class Strip {
  constructor(ns, nt, mat, uvS, uvT, back) {
    this.ns = ns; this.nt = nt; const count = ns * nt;
    this.pos = new Float32Array(count * 3); this.col = new Float32Array(count * 3).fill(1); this.dry = new Float32Array(count);
    const uv = new Float32Array(count * 2), idx = [];
    for (let j = 0; j < nt; j++) for (let i = 0; i < ns; i++) { uv[(j * ns + i) * 2] = (i / (ns - 1)) * (uvS || 1); uv[(j * ns + i) * 2 + 1] = (j / (nt - 1)) * (uvT || 1); }
    for (let j = 0; j < nt - 1; j++) for (let i = 0; i < ns - 1; i++) { const a = j * ns + i, b = a + 1, c = a + ns, d = c + 1; if (back) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(this.col, 3));
    g.setAttribute('dry', new THREE.BufferAttribute(this.dry, 1));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(idx); g.boundingSphere = BIG_SPHERE();
    this.geo = g; this.mesh = new THREE.Mesh(g, mat); this.mesh.frustumCulled = false;
    this._p = new V3(); this._c = [1, 1, 1, 0]; this.map = null; // map(s,t)->[u,v] for picking
  }
  update(fn) {
    const { ns, nt, pos, col, dry, _p: p, _c: c } = this;
    for (let j = 0; j < nt; j++) for (let i = 0; i < ns; i++) {
      c[0] = c[1] = c[2] = 1; c[3] = 0;
      fn(i / (ns - 1), j / (nt - 1), p, c);
      const k = (j * ns + i) * 3;
      pos[k] = p.x; pos[k + 1] = p.y; pos[k + 2] = p.z; col[k] = c[0]; col[k + 1] = c[1]; col[k + 2] = c[2]; dry[j * ns + i] = c[3];
    }
    this.geo.attributes.position.needsUpdate = true; this.geo.attributes.color.needsUpdate = true; this.geo.attributes.dry.needsUpdate = true;
    this.geo.computeVertexNormals();
  }
  stAt(vi) { return [(vi % this.ns) / (this.ns - 1), Math.floor(vi / this.ns) / (this.nt - 1)]; }
}

// static parametric surface; normal = dP/du x dP/dv
function paramSurface(nu, nv, fn, o) {
  o = o || {};
  const cols = nu + 1, rows = nv + 1, count = cols * rows;
  const pos = new Float32Array(count * 3), col = new Float32Array(count * 3).fill(1), uv = new Float32Array(count * 2), idx = [];
  const p = new V3(), c = [1, 1, 1];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const u = i / nu, v = j / nv, k = j * cols + i;
    c[0] = c[1] = c[2] = 1;
    fn(u, v, p, c);
    pos[k * 3] = p.x; pos[k * 3 + 1] = p.y; pos[k * 3 + 2] = p.z;
    col[k * 3] = c[0]; col[k * 3 + 1] = c[1]; col[k * 3 + 2] = c[2];
    uv[k * 2] = u * (o.su || 1); uv[k * 2 + 1] = v * (o.sv || 1);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * cols + i, b = a + 1, cc = a + cols, d = cc + 1;
    if (o.flip) idx.push(a, cc, b, b, cc, d); else idx.push(a, b, cc, b, d, cc);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  if (o.closedU) weldSeam(g, nu, nv);
  g.computeBoundingSphere();
  return g;
}
// a surface that closes on itself in u has two columns of vertices in the same place: give each pair one normal
function weldSeam(g, nu, nv) {
  const nr = g.attributes.normal.array, cols = nu + 1;
  for (let j = 0; j <= nv; j++) {
    const a = j * cols * 3, b = (j * cols + nu) * 3;
    const x = nr[a] + nr[b], y = nr[a + 1] + nr[b + 1], z = nr[a + 2] + nr[b + 2], l = Math.hypot(x, y, z) || 1;
    nr[a] = nr[b] = x / l; nr[a + 1] = nr[b + 1] = y / l; nr[a + 2] = nr[b + 2] = z / l;
  }
}
