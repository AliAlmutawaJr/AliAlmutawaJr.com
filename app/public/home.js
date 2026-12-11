// Homepage: the scroll-through-the-letters camera, jelly glyphs and hover previews.
{
const FONT = {"upm":1000,"asc":995,"desc":-245,"capH":750,"xH":571,"g":{"A":{"adv":957,"c":[[[615,-750,1],[956,0,1],[735,0,1],[673,-144,1],[284,-144,1],[222,0,1],[1,0,1],[342,-750,1]],[[601,-311,1],[479,-593,1],[357,-311,1]]]},"l":{"adv":317,"c":[[[56,-770,1],[261,-770,1],[261,0,1],[56,0,1]]]},"i":{"adv":317,"c":[[[56,-580,1],[159,-560,1],[261,-580,1],[261,0,1],[56,0,1]],[[158,-627,1],[105,-627,0],[39,-680,0],[39,-726,1],[39,-771,0],[105,-825,0],[158,-825,1],[213,-825,0],[278,-771,0],[278,-726,1],[278,-680,0],[213,-627,0]]]},"m":{"adv":1208,"c":[[[29,-571,1],[234,-571,1],[253,-454,1],[255,-458,0],[257,-462,1],[294,-524,0],[403,-588,0],[468,-588,1],[547,-588,0],[657,-522,0],[686,-462,1],[690,-455,0],[693,-447,1],[696,-454,0],[701,-462,1],[737,-524,0],[847,-588,0],[911,-588,1],[990,-588,0],[1101,-522,0],[1159,-402,0],[1159,-320,1],[1159,0,1],[955,0,1],[955,-290,1],[955,-354,0],[897,-422,0],[842,-422,1],[803,-422,0],[746,-386,0],[715,-320,0],[715,-275,1],[715,0,1],[511,0,1],[511,-290,1],[511,-354,0],[453,-422,0],[398,-422,1],[359,-422,0],[302,-386,0],[271,-320,0],[271,-275,1],[271,0,1],[67,0,1],[67,-374,1]]]},"u":{"adv":777,"c":[[[302,16,1],[222,16,0],[109,-50,0],[49,-171,0],[49,-252,1],[49,-571,1],[253,-571,1],[253,-281,1],[253,-218,0],[315,-150,0],[373,-150,1],[416,-150,0],[474,-185,0],[506,-251,0],[506,-297,1],[506,-571,1],[710,-571,1],[710,-197,1],[747,0,1],[543,0,1],[524,-118,1],[522,-114,0],[520,-111,1],[481,-48,0],[369,16,0]]]},"t":{"adv":603,"c":[[[6,-420,1],[6,-509,1],[122,-556,1],[210,-725,1],[326,-725,1],[326,-571,1],[566,-571,1],[566,-420,1],[326,-420,1],[326,-252,1],[326,-190,0],[376,-140,0],[442,-140,1],[484,-140,0],[549,-155,0],[576,-167,1],[576,-13,1],[546,-2,0],[448,16,0],[396,16,1],[301,16,0],[180,-42,0],[122,-151,0],[122,-224,1],[122,-420,1]]]},"a":{"adv":826,"c":[[[572,0,1],[557,-116,1],[518,-56,0],[460,-22,1],[396,16,0],[315,16,1],[231,16,0],[104,-59,0],[32,-196,0],[32,-285,1],[32,-376,0],[104,-512,0],[231,-588,0],[315,-588,1],[396,-588,0],[460,-551,1],[518,-516,0],[558,-457,1],[572,-571,1],[784,-571,1],[748,-286,1],[784,0,1]],[[239,-285,1],[239,-243,0],[274,-177,0],[336,-140,0],[376,-140,1],[418,-140,0],[492,-177,0],[548,-243,0],[562,-285,1],[548,-328,0],[492,-394,0],[418,-432,0],[376,-432,1],[336,-432,0],[274,-394,0],[239,-328,0]]]},"w":{"adv":1140,"c":[[[804,-204,1],[934,-571,1],[1138,-571,1],[924,0,1],[716,0,1],[571,-384,1],[424,0,1],[216,0,1],[2,-571,1],[208,-571,1],[338,-203,1],[474,-571,1],[669,-571,1]]]}}};
const STOPS = [
  {id:'about',   g:0,  kind:'counter', col:'#ff4b1f'},
  {id:'work',    g:3,  kind:'counter', col:'#2b3dff'},
  {id:'talks',   g:8,  kind:'counter', col:'#ffc928'},
  {id:'writing', g:10, kind:'counter', col:'#ff8fc7'},
  {id:'contact', g:2,  kind:'dot',     col:null}
];
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
const octx = document.createElement('canvas').getContext('2d');
const track = document.getElementById('track'), intro = document.getElementById('intro'), hint = document.getElementById('hint');
const mini = document.getElementById('mini'), plainBtn = document.getElementById('plainBtn');
const secs = STOPS.map(s => document.getElementById(s.id));
const plainHead = document.getElementById('plainHead');
const secsEl = document.getElementById('secs'); secsEl.parentNode.insertBefore(plainHead, secsEl);
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

function ttPath(pts, p) {
  const n = pts.length;
  let s = pts.findIndex(q => q[2]);
  if (s < 0) s = 0;
  p.moveTo(pts[s][0], pts[s][1]);
  let ctrl = null;
  for (let k = 1; k <= n; k++) {
    const q = pts[(s + k) % n];
    if (q[2]) {
      if (ctrl) { p.quadraticCurveTo(ctrl[0], ctrl[1], q[0], q[1]); ctrl = null; }
      else p.lineTo(q[0], q[1]);
    } else {
      if (ctrl) p.quadraticCurveTo(ctrl[0], ctrl[1], (ctrl[0] + q[0]) / 2, (ctrl[1] + q[1]) / 2);
      ctrl = q;
    }
  }
  p.closePath();
  return p;
}
const area = c => { let a = 0; for (let i = 0; i < c.length; i++) { const p = c[i], q = c[(i + 1) % c.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
const bbox = c => { const xs = c.map(p => p[0]), ys = c.map(p => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };

const SHAPES = {};
for (const ch in FONT.g) {
  const g = FONT.g[ch], full = new Path2D();
  g.c.forEach(c => ttPath(c, full));
  const areas = g.c.map(area);
  const big = areas.reduce((m, a, i) => Math.abs(a) > Math.abs(areas[m]) ? i : m, 0);
  const sign = Math.sign(areas[big]);
  const counters = g.c.map((c, i) => ({ c, i })).filter(o => Math.sign(areas[o.i]) !== sign)
    .map(o => ({ i: o.i, path: ttPath(o.c, new Path2D()), box: bbox(o.c) }));
  let dot = null;
  if (ch === 'i') {
    const top = g.c.reduce((m, c, i) => bbox(c)[1] < bbox(g.c[m])[1] ? i : m, 0);
    dot = { path: ttPath(g.c[top], new Path2D()), box: bbox(g.c[top]) };
  }
  SHAPES[ch] = { adv: g.adv, c: g.c, full, counters, dot };
}

let W, H, dpr, glyphs = [], views = [], nameBox, ink = '#111', bg = '#fff', accent = '#ff4b1f';
let plain = false;

function layout() {
  const words = ['Ali', 'Almutawa'], track = -14, space = 330;
  const twoLines = W / H < 0.9;
  glyphs = []; let x = 0, y = 0, maxX = 0;
  words.forEach((w, wi) => {
    if (wi > 0) { if (twoLines) { x = 0; y += 1000; } else x += space; }
    for (const ch of w) { glyphs.push({ ch, x, y, s: SHAPES[ch] }); x += SHAPES[ch].adv + track; }
    maxX = Math.max(maxX, x);
  });
  const top = -825, bottom = y + 16;
  nameBox = [0, top, maxX, bottom];
  const bw = maxX, bh = bottom - top;
  const w0 = Math.max(bw / (twoLines ? 0.86 : 0.8), bh * 2.1 * (W / H));
  views = [[bw / 2, top + bh / 2 + bh * 0.08, w0]];
  for (const st of STOPS) {
    const g = glyphs[st.g], sh = st.kind === 'dot' ? g.s.dot : g.s.counters[0];
    const f = fit(sh.path, sh.box);
    views.push([g.x + f[0], g.y + f[1], f[2]]);
  }
}

function fit(path, b) {
  const aspect = W / H, bw = b[2] - b[0], bh = b[3] - b[1];
  const inside = (x, y) => octx.isPointInPath(path, x, y);
  const rectOK = (cx, cy, hw) => {
    const hh = hw / aspect;
    for (let i = 0; i <= 8; i++) {
      const t = i / 8, x = cx - hw + 2 * hw * t, y = cy - hh + 2 * hh * t;
      if (!inside(x, cy - hh) || !inside(x, cy + hh) || !inside(cx - hw, y) || !inside(cx + hw, y)) return false;
    }
    return true;
  };
  let best = [b[0] + bw / 2, b[1] + bh / 2, 1];
  for (let gx = 1; gx < 12; gx++) for (let gy = 1; gy < 12; gy++) {
    const cx = b[0] + bw * gx / 12, cy = b[1] + bh * gy / 12;
    if (!inside(cx, cy)) continue;
    let lo = 0, hi = Math.max(bw, bh);
    for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2; if (rectOK(cx, cy, m)) lo = m; else hi = m; }
    if (lo > best[2]) best = [cx, cy, lo];
  }
  return [best[0], best[1], best[2] * 2 * 0.9];
}

function zoomPath(a, b) {
  const rho = Math.SQRT2, r2 = 2, r4 = 4;
  const [ux0, uy0, w0] = a, [ux1, uy1, w1] = b, dx = ux1 - ux0, dy = uy1 - uy0, d2 = dx * dx + dy * dy;
  if (d2 < 1e-9) { const S = Math.log(w1 / w0) / rho; return { S: Math.abs(S), f: t => [ux0, uy0, w0 * Math.exp(rho * t * S)] }; }
  const d1 = Math.sqrt(d2);
  const b0 = (w1 * w1 - w0 * w0 + r4 * d2) / (2 * w0 * r2 * d1), b1 = (w1 * w1 - w0 * w0 - r4 * d2) / (2 * w1 * r2 * d1);
  const q0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0), q1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1), S = (q1 - q0) / rho;
  return { S, f: t => { const s = t * S, c0 = Math.cosh(q0), u = w0 / (r2 * d1) * (c0 * Math.tanh(rho * s + q0) - Math.sinh(q0)); return [ux0 + u * dx, uy0 + u * dy, w0 * c0 / Math.cosh(rho * s + q0)]; } };
}

let segs = [], U = 1, unitPx = 1;
function buildTimeline() {
  segs = []; let t = 0;
  const hold = (k, d) => { segs.push({ type: 'hold', k, start: t, dur: d }); t += d; };
  hold(0, 0.12);
  for (let k = 0; k < views.length - 1; k++) {
    const zp = zoomPath(views[k], views[k + 1]);
    const d = Math.min(3.4, Math.max(1.6, 0.9 + 0.3 * zp.S));
    segs.push({ type: 'move', from: k, to: k + 1, zp, start: t, dur: d }); t += d;
    hold(k + 1, k + 1 === views.length - 1 ? 1.2 : 1);
  }
  U = t;
  unitPx = Math.max(640, H * 1.1);
  track.style.height = (U * unitPx + H) + 'px';
}
const holdOf = k => segs.find(s => s.type === 'hold' && s.k === k);
const posOf = k => holdOf(k).start + (k ? 0.04 : 0);
const segAt = pos => segs.find(s => pos >= s.start && pos < s.start + s.dur) || segs[segs.length - 1];
const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const soft = t => -(Math.cos(Math.PI * t) - 1) / 2;

function state(p) {
  const pos = clamp(p, 0, U - 1e-6), seg = segAt(pos), t = clamp((pos - seg.start) / seg.dur);
  let view, opa = new Array(views.length).fill(0);
  if (seg.type === 'hold') {
    const v = views[seg.k]; view = seg.k === 0 ? v : [v[0], v[1], v[2] * (1 - 0.05 * t)];
    opa[seg.k] = 1;
  } else {
    view = seg.zp.f(ease(t));
    opa[seg.from] = clamp(1 - t / 0.14);
    opa[seg.to] = clamp((t - 0.84) / 0.16);
  }
  return { pos, seg, view, opa };
}

function readColors() {
  const cs = getComputedStyle(document.body);
  bg = cs.backgroundColor; ink = cs.color;
}

// ---- Jelly letters: drag a point, the letter stretches, then wobbles home ----
const JK = 240, JC = 9, RUBBER = 380;
let view0 = { s: 1, ox: 0, oy: 0, ha: 0 }, drag = null, jellyOn = false;
function liveC(g) { return g.def ? g.def.map(c => c.map(p => [p[0] + p[3], p[1] + p[4], p[2]])) : g.s.c; }
function paths(g) {
  if (!g.def) return { full: g.s.full, counters: g.s.counters.map(c => c.path) };
  const cs = liveC(g), full = new Path2D();
  cs.forEach(c => ttPath(c, full));
  return { full, counters: g.s.counters.map(c => ttPath(cs[c.i], new Path2D())), cs };
}
function jellyStep(dt) {
  let busy = !!drag;
  for (const g of glyphs) {
    if (!g.def) continue;
    let moving = false;
    g.def.forEach((c, ci) => c.forEach((p, pi) => {
      if (drag && drag.g === g && drag.ci === ci && drag.w[pi] !== undefined) return;
      p[5] += (-JK * p[3] - JC * p[5]) * dt; p[6] += (-JK * p[4] - JC * p[6]) * dt;
      p[3] += p[5] * dt; p[4] += p[6] * dt;
      if (Math.abs(p[3]) + Math.abs(p[4]) > 0.3 || Math.abs(p[5]) + Math.abs(p[6]) > 3) moving = true;
    }));
    if (moving || (drag && drag.g === g)) busy = true; else g.def = null;
  }
  return busy;
}
function hitPoint(x, y) {
  if (view0.ha < 0.35) return null;
  const { s, ox, oy } = view0;
  let best = null, bd = 18 * 18;
  for (const g of glyphs) {
    const sx = ox + g.x * s, sy = oy + g.y * s;
    if (sx > W || sx + g.s.adv * s < 0) continue;
    liveC(g).forEach((c, ci) => c.forEach((p, pi) => {
      const dx = sx + p[0] * s - x, dy = sy + p[1] * s - y, d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = { g, ci, pi }; }
    }));
  }
  return best;
}
cv.addEventListener('pointerdown', e => {
  if (plain || fly) return;
  const h = hitPoint(e.clientX, e.clientY);
  if (!h) return;
  e.preventDefault();
  const { g, ci, pi } = h;
  if (!g.def) g.def = g.s.c.map(c => c.map(p => [p[0], p[1], p[2], 0, 0, 0, 0]));
  const c = g.def[ci], n = c.length, w = {};
  [[0, 1], [1, 0.35], [-1, 0.35], [2, 0.12], [-2, 0.12]].forEach(([d, k]) => { const j = (pi + d + n) % n; if (w[j] === undefined) w[j] = k; });
  const p = c[pi];
  drag = { g, ci, pi, w, x0: e.clientX, y0: e.clientY, b0: p[3], b1: p[4], id: e.pointerId };
  cv.setPointerCapture(e.pointerId);
  jellyOn = true;
  document.body.classList.add('played');
  req();
});
cv.addEventListener('pointermove', e => {
  if (drag && e.pointerId === drag.id) {
    const s = view0.s;
    let rx = drag.b0 + (e.clientX - drag.x0) / s, ry = drag.b1 + (e.clientY - drag.y0) / s;
    const m = Math.hypot(rx, ry), k = RUBBER / (RUBBER + m);
    rx *= k; ry *= k;
    const c = drag.g.def[drag.ci];
    for (const j in drag.w) { const q = c[j]; q[3] = rx * drag.w[j]; q[4] = ry * drag.w[j]; q[5] = q[6] = 0; }
    req();
  }
});
const endDrag = e => {
  if (!drag || e.pointerId !== drag.id) return;
  drag = null; req();
};
cv.addEventListener('pointerup', endDrag);
cv.addEventListener('pointercancel', endDrag);
cv.addEventListener('touchstart', e => { const t = e.touches[0]; if (t && hitPoint(t.clientX, t.clientY)) e.preventDefault(); }, { passive: false });

function draw(st, dt) {
  const [cx, cy, w] = st.view, s = W / w;
  if (jellyOn) { jellyOn = jellyStep(dt || 1 / 60); if (jellyOn) req(); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, cv.width, cv.height);
  const ox = W / 2 - cx * s, oy = H / 2 - cy * s;
  const r = 750 * s / H;
  const ha = clamp((r - 0.45) / 0.5) * clamp((7 - r) / 3);
  view0 = { s, ox, oy, ha };
  for (let gi = 0; gi < glyphs.length; gi++) {
    const g = glyphs[gi];
    const sx = ox + g.x * s, sy = oy + g.y * s, gw = g.s.adv * s;
    if (sx > W || sx + gw < 0 || sy < -20 - (g.def ? RUBBER * s : 0) || sy - (830 + (g.def ? RUBBER : 0)) * s > H) continue;
    const P = paths(g);
    ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * sx, dpr * sy);
    const stop = STOPS.find(p => p.g === gi && p.kind === 'counter');
    if (stop) { ctx.fillStyle = stop.col; P.counters.forEach(c => ctx.fill(c)); }
    ctx.fillStyle = ink; ctx.fill(P.full);
    if (ha > 0.01) handles(P.full, P.cs || g.s.c, sx, sy, s, ha, r);
  }
}

function handles(full, cs, sx, sy, s, a, r) {
  ctx.save();
  ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * sx, dpr * sy);
  ctx.globalAlpha = a; ctx.strokeStyle = accent; ctx.lineWidth = 2.5 / s; ctx.stroke(full);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.lineWidth = 1.5;
  const P = p => [sx + p[0] * s, sy + p[1] * s];
  for (const c of cs) {
    const n = c.length;
    ctx.beginPath();
    c.forEach((p, i) => { if (p[2]) return; const A = P(p), B = P(c[(i + n - 1) % n]), C = P(c[(i + 1) % n]); ctx.moveTo(B[0], B[1]); ctx.lineTo(A[0], A[1]); ctx.lineTo(C[0], C[1]); });
    ctx.setLineDash([3, 3]); ctx.stroke(); ctx.setLineDash([]);
    c.forEach(p => {
      const [X, Y] = P(p);
      if (X < -10 || X > W + 10 || Y < -10 || Y > H + 10) return;
      if (p[2]) { ctx.fillStyle = bg; ctx.fillRect(X - 5, Y - 5, 10, 10); ctx.lineWidth = 2; ctx.strokeRect(X - 5, Y - 5, 10, 10); ctx.lineWidth = 1.5; }
      else { ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(X, Y, 4.5, 0, 7); ctx.fill(); }
    });
    if (r > 1.1) {
      ctx.font = '500 13px "JetBrains Mono", monospace'; ctx.lineWidth = 4; ctx.strokeStyle = bg; ctx.fillStyle = ink;
      c.forEach(p => {
        if (!p[2]) return;
        const [X, Y] = P(p);
        if (X < 0 || X > W - 90 || Y < 20 || Y > H - 10) return;
        const tx = `${+p[0].toFixed(2)}, ${+(-p[1]).toFixed(2)}`;
        ctx.strokeText(tx, X + 9, Y - 9); ctx.fillText(tx, X + 9, Y - 9);
      });
      ctx.strokeStyle = accent; ctx.lineWidth = 1;
    }
  }
  ctx.restore();
}

// The camera rides a soft spring behind the scroll position: scrolling stays free,
// motion stays smooth, and a stop halfway drifts on to the next letter.
let fly = null, lastView = null, lastOpa = null, lastIo = 1, lastHold = -1;
let cam = 0, vel = 0, lastT = 0, silentY = -1, dir = 1, lastY = 0, idle = 0;
const SPRING = 90, DAMP = 16, VMAX = 1.5;
function frame(now) {
  raf = 0;
  if (plain) return;
  const dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 1 / 60;
  lastT = now;
  let st, io;
  if (fly) {
    const t = clamp((now - fly.t0) / fly.dur), k = fly.k;
    const opa = fly.opa.map(o => o * clamp(1 - t / 0.18));
    if (k > 0) opa[k] = Math.max(opa[k], t > 0.8 ? 1 : 0);
    st = { view: fly.zp.f(soft(t)), opa, seg: { type: 'fly' } };
    io = k === 0 ? Math.max(fly.io * clamp(1 - t / 0.18), clamp((t - 0.8) / 0.2)) : fly.io * clamp(1 - t / 0.18);
    if (t >= 1) { fly = null; cam = posOf(k); vel = 0; setScroll(cam * unitPx); st = state(cam); }
    req();
  } else {
    const tgt = clamp(scrollY / unitPx, 0, U - 1e-6);
    if (reduce.matches) { cam = tgt; vel = 0; }
    else {
      vel += (SPRING * (tgt - cam) - DAMP * vel) * dt;
      vel = clamp(vel, -VMAX, VMAX);
      cam += vel * dt;
      if (Math.abs(tgt - cam) < 2e-4 && Math.abs(vel) < 2e-3) { cam = tgt; vel = 0; } else req();
    }
    st = state(cam); io = clamp(1 - cam / 0.5);
  }
  if (!raf) lastT = 0;
  lastView = st.view; lastOpa = st.opa; lastIo = io;
  draw(st, dt);
  const [cx, cy, w] = st.view, s = W / w;
  intro.style.opacity = io; hint.style.opacity = io;
  intro.style.transform = `translate(${W / 2 - cx * s + nameBox[0] * s}px, ${H / 2 - cy * s + nameBox[3] * s + 26}px)`;
  mini.classList.toggle('off', w > views[0][2] * 0.3);
  let act = -1;
  st.opa.forEach((o, k) => {
    if (k === 0) return;
    const el = secs[k - 1], on = o > 0.98;
    if (el.classList.contains('live') !== on) { el.classList.toggle('live', on); el.toggleAttribute('inert', !on); }
    if (on) act = k;
  });
  mini.querySelectorAll('button').forEach(b => b.classList.toggle('on', act > 0 && b.dataset.go === STOPS[act - 1].id));
  const h = st.seg.type === 'hold' ? st.seg.k : -1;
  if (h !== lastHold && h >= 0) {
    lastHold = h;
    try {
      if (h === 0) { if (location.hash) history.replaceState(null, '', location.pathname + location.search); }
      else if (location.hash !== '#' + STOPS[h - 1].id) history.replaceState(null, '', '#' + STOPS[h - 1].id);
    } catch (e) {}
  }
}
let raf = 0;
const req = () => { if (!raf) raf = requestAnimationFrame(frame); };
function setScroll(y) { silentY = Math.round(y); lastY = y; scrollTo(0, y); }

function resize() {
  const keep = unitPx > 1 ? cam : null;
  fly = null;
  W = innerWidth; H = innerHeight; dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  readColors(); layout(); buildTimeline();
  if (keep !== null && !plain) { cam = clamp(keep, 0, U - 1e-6); vel = 0; setScroll(cam * unitPx); }
  req();
}

// Nearest stop the camera is at or heading to
function nearStop() { const s = segAt(cam); return s.type === 'hold' ? s.k : (vel >= 0 ? s.to : s.from); }
// Next door: let the spring carry the camera there. Further away or back to start: fly straight.
function go(id, smooth = true) {
  if (plain) { const el = id ? document.getElementById(id) : plainHead; el && el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' }); return; }
  const k = id ? STOPS.findIndex(s => s.id === id) + 1 : 0;
  if (k < 0 || fly) return;
  if (!smooth || reduce.matches) { cam = posOf(k); vel = 0; setScroll(cam * unitPx); req(); return; }
  if (Math.abs(k - nearStop()) <= 1) { setScroll(posOf(k) * unitPx); req(); return; }
  clearTimeout(idle);
  fly = { zp: zoomPath(lastView, views[k]), k, opa: lastOpa.slice(), io: lastIo, t0: performance.now(), dur: Math.min(4200, Math.max(2000, 1500 + 420 * Math.abs(zoomPath(lastView, views[k]).S))) };
  req();
}
function settle() {
  if (plain || fly) return;
  const pos = clamp(scrollY / unitPx, 0, U - 1e-6), s = segAt(pos);
  if (s.type !== 'move') return;
  const f = (pos - s.start) / s.dur;
  if (f > 0.15 && f < 0.85) return;
  setScroll(posOf(f >= 0.85 ? s.to : s.from) * unitPx);
  req();
}
addEventListener('scroll', () => {
  if (plain) return;
  if (silentY >= 0 && Math.abs(scrollY - silentY) < 2) { silentY = -1; req(); return; }
  if (fly) { setScroll(posOf(fly.k) * unitPx); return; }
  if (scrollY !== lastY) { dir = scrollY > lastY ? 1 : -1; lastY = scrollY; }
  req();
  clearTimeout(idle); idle = setTimeout(settle, 650);
}, { passive: true });
addEventListener('resize', resize);
addEventListener('keydown', e => {
  if (plain || e.target.closest('input,textarea')) return;
  const next = ['ArrowDown', 'PageDown', ' '].includes(e.key), prev = ['ArrowUp', 'PageUp'].includes(e.key);
  if (e.key === 'Home') { e.preventDefault(); return go(null); }
  if (!next && !prev) return;
  e.preventDefault();
  const s = segAt(cam);
  const cur = s.type === 'hold' ? s.k : (next ? s.from : s.to);
  const k = clamp(cur + (next ? 1 : -1), 0, views.length - 1);
  dir = next ? 1 : -1;
  go(k ? STOPS[k - 1].id : null);
});
cv.addEventListener('click', () => { if (!plain && !fly && nearStop() === 0) go(STOPS[0].id); });


// Hover preview: a springy card that trails the cursor
document.querySelectorAll('.in').forEach(n => [...n.children].forEach((c, i) => c.style.setProperty('--i', i)));
const peek = document.getElementById('peek'), pimg = peek.querySelector('img');
let px = 0, py = 0, vx = 0, vy = 0, tx = 0, ty = 0, pk = 0, rot = -3;
function follow() {
  if (reduce.matches) { px = tx; py = ty; vx = vy = 0; }
  else {
    vx = (vx + (tx - px) * 0.07) * 0.8; vy = (vy + (ty - py) * 0.07) * 0.8;
    px += vx; py += vy;
  }
  const sp = Math.hypot(vx, vy);
  rot += (-3 + clamp(vx * 0.9, -16, 16) - rot) * 0.25;
  const sc = 1 + Math.min(sp * 0.005, 0.09);
  peek.style.transform = `translate(${px + 36}px, ${py - 10}px) translateY(-50%) rotate(${rot}deg) scale(${sc})`;
  pk = (sp > 0.05 || Math.abs(tx - px) + Math.abs(ty - py) > 0.4 || Math.abs(rot + 3) > 0.05) ? requestAnimationFrame(follow) : 0;
}
document.querySelectorAll('[data-img]').forEach(a => {
  a.addEventListener('pointerenter', e => {
    if (e.pointerType !== 'mouse') return;
    const on = peek.classList.contains('on');
    if (pimg.getAttribute('src') !== a.dataset.img) {
      pimg.src = a.dataset.img;
      if (on && pimg.animate && !reduce.matches) pimg.animate([{ transform: 'scale(.82)' }, { transform: 'scale(1)' }], { duration: 520, easing: 'cubic-bezier(.3,1.9,.45,1)' });
    }
    if (!on) { px = tx = e.clientX; py = ty = e.clientY; vx = vy = 0; }
    peek.classList.add('on');
    if (!pk) pk = requestAnimationFrame(follow);
  });
  a.addEventListener('pointerleave', () => peek.classList.remove('on'));
});
addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; if (peek.classList.contains('on') && !pk) pk = requestAnimationFrame(follow); }, { passive: true });
document.querySelectorAll('[data-img]').forEach(a => { const i = new Image(); i.src = a.dataset.img; });
mini.addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(b.dataset.go); });
document.getElementById('again').addEventListener('click', () => go(null));
addEventListener('hashchange', () => go(location.hash.slice(1) || null));

function setPlain(on) {
  plain = on;
  document.body.classList.toggle('plain', on);
  plainBtn.textContent = on ? 'Zoom view' : 'Plain view';
  secs.forEach(el => { el.classList.remove('live'); el.toggleAttribute('inert', !on); });
  try { localStorage.setItem('plain', on ? '1' : '0'); } catch (e) {}
  document.documentElement.classList.toggle('zoom', !on);
  fly = null; cam = 0; vel = 0;
  if (!on) resize();
  setScroll(0);
}
plainBtn.addEventListener('click', () => setPlain(!plain));

new MutationObserver(() => { readColors(); req(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { readColors(); req(); });

let saved = null; try { saved = localStorage.getItem('plain'); } catch (e) {}
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
document.documentElement.classList.add('zoom');
secs.forEach(el => el.setAttribute('inert', ''));
resize();
if (saved === '1' || (saved === null && reduce.matches)) setPlain(true);
const startId = location.hash.slice(1);
if (startId && STOPS.some(s => s.id === startId)) go(startId, false);
document.fonts && document.fonts.ready.then(req);
}
