/* 몬스터 큐브 — 수학 도우미: 난수, 정수론, 분수, 표기, 그림(SVG) */
const MK = (() => {
  'use strict';
  // ── 난수 ──
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const sample = (a, k) => shuffle(a).slice(0, k);
  const chance = p => Math.random() < p;
  const RS = (a, b) => R(a, b) * (chance(0.5) ? 1 : -1);          // 부호가 무작위인 0 아닌 정수
  const range = (a, b) => { const r = []; for (let i = a; i <= b; i++) r.push(i); return r; };

  // ── 정수론 ──
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const lcm = (a, b) => a / gcd(a, b) * b;
  const isPrime = n => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
  const factor = n => { const f = []; for (let p = 2; p * p <= n; p++) { let e = 0; while (n % p === 0) { n /= p; e++; } if (e) f.push([p, e]); } if (n > 1) f.push([n, 1]); return f; };
  const fval = f => f.reduce((s, [p, e]) => s * p ** e, 1);
  const divisors = n => { const d = []; for (let i = 1; i <= n; i++) if (n % i === 0) d.push(i); return d; };
  const ndiv = n => factor(n).reduce((s, [, e]) => s * (e + 1), 1);

  // ── 분수 [분자, 분모] (항상 기약, 분모 > 0) ──
  const F = (n, d = 1) => { if (!d) throw new Error('분모 0'); if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; return [n / g, d / g]; };
  const toF = x => (Array.isArray(x) ? F(x[0], x[1]) : F(x, 1));
  const fa = (x, y) => { x = toF(x); y = toF(y); return F(x[0] * y[1] + y[0] * x[1], x[1] * y[1]); };
  const fs = (x, y) => { x = toF(x); y = toF(y); return F(x[0] * y[1] - y[0] * x[1], x[1] * y[1]); };
  const fm = (x, y) => { x = toF(x); y = toF(y); return F(x[0] * y[0], x[1] * y[1]); };
  const fd = (x, y) => { x = toF(x); y = toF(y); return F(x[0] * y[1], x[1] * y[0]); };
  const feq = (x, y) => { x = toF(x); y = toF(y); return x[0] * y[1] === y[0] * x[1]; };
  const fpow = (x, e) => { let r = [1, 1]; for (let i = 0; i < e; i++) r = fm(r, x); return r; };
  const fsum = xs => xs.reduce((s, x) => fa(s, x), [0, 1]);
  const isInt = x => toF(x)[1] === 1;
  const rq = (dens = [2, 3, 4, 5, 6], maxMul = 2) => { for (;;) { const d = pick(dens), n = RS(1, d * maxMul); const f = F(n, d); if (f[1] !== 1) return f; } };

  // ── 표기 ──
  const M = '−';
  const N = n => (n < 0 ? M + (-n) : String(n));
  const fr = (n, d) => `<span class="fr"><span>${n}</span><span>${d}</span></span>`;
  const Q = x => { const [n, d] = toF(x); return d === 1 ? N(n) : (n < 0 ? M : '') + fr(Math.abs(n), d); };
  const QS = x => { const y = toF(x); return (y[0] > 0 ? '+' : '') + Q(y); };   // +2/3, −5
  const QP = x => '(' + QS(x) + ')';                                                // (+2/3), (−5)
  const PN = x => { const y = toF(x); return y[0] < 0 ? '(' + Q(y) + ')' : Q(y); }; // 음수만 괄호
  const V = s => `<i class="v">${s}</i>`;
  const X = V('x'), Y = V('y'), A = V('a'), B = V('b');
  const sup = (b, e) => `${b}<sup>${e}</sup>`;
  const FH = f => f.map(([p, e]) => (e > 1 ? sup(p, e) : String(p))).join(' × ');
  const dec = (t, k = 1) => {   // 정수 t를 10^k로 나눈 소수 문자열 (부동소수 오차 없이)
    const neg = t < 0; t = Math.abs(t);
    const s = String(t).padStart(k + 1, '0');
    const r = (s.slice(0, -k) + '.' + s.slice(-k)).replace(/0+$/, '').replace(/\.$/, '');
    return (neg ? M : '') + r;
  };
  // 일차식 표기: terms = [[계수, 문자html], ...] (계수는 정수 또는 분수)
  const term = (c, v, first) => {
    c = toF(c); if (c[0] === 0) return '';
    const neg = c[0] < 0, n = Math.abs(c[0]), d = c[1];
    let body;
    if (v) body = (n === 1 && d === 1) ? v : (d === 1 ? n + v : fr(n, d) + v);
    else body = d === 1 ? String(n) : fr(n, d);
    if (first) return (neg ? M : '') + body;
    return (neg ? ` ${M} ` : ' + ') + body;
  };
  const L = terms => { let s = '', first = true; for (const [c, v] of terms) { const t = term(c, v, first); if (t) { s += t; first = false; } } return s || '0'; };
  const lin = (a, b, v = X) => L([[a, v], [b, '']]);

  // 받침 (숫자 읽기 기준): 조사 고르기
  const hasBat = n => { n = Math.abs(n); if (!Number.isInteger(n)) return true; if (n === 0) return true; const d = n % 10; return d ? [1, 3, 6, 7, 8].includes(d) : true; };
  const J = (n, a, b) => (hasBat(n) ? a : b);                 // J(n,'을','를'), J(n,'이','가'), J(n,'은','는')
  const JR = n => { const d = Math.abs(n) % 10; return (d === 1 || d === 7 || d === 8) ? '로' : (hasBat(n) ? '으로' : '로'); };

  // ── 그림 ──
  const INK = '#232742';
  const f1 = v => Math.round(v * 10) / 10;
  let clipId = 0;
  // 수직선: pts = [{v, lab}], sub = 1칸을 몇 등분했는지
  const svgNL = (lo, hi, pts, sub = 1) => {
    const W = 330, H = 72, p = 22, y0 = 40;
    const x = v => f1(p + (v - lo) / (hi - lo) * (W - 2 * p));
    let s = `<svg class="fig nl" viewBox="0 0 ${W} ${H}" role="img" aria-label="수직선">`;
    s += `<line x1="${p - 14}" y1="${y0}" x2="${W - p + 14}" y2="${y0}" stroke="${INK}" stroke-width="2"/>`;
    s += `<path d="M${W - p + 16} ${y0} l-8 -4.5 v9 z" fill="${INK}"/><path d="M${p - 16} ${y0} l8 -4.5 v9 z" fill="${INK}"/>`;
    for (let k = lo * sub; k <= hi * sub; k++) {
      const v = k / sub, maj = k % sub === 0;
      s += `<line x1="${x(v)}" y1="${y0 - (maj ? 7 : 4)}" x2="${x(v)}" y2="${y0 + (maj ? 7 : 4)}" stroke="${INK}" stroke-width="${maj ? 2 : 1.2}"/>`;
      if (maj) s += `<text x="${x(v)}" y="${y0 + 24}" font-size="14" text-anchor="middle" fill="${INK}">${N(v)}</text>`;
    }
    for (const q of pts) s += `<circle cx="${x(q.v)}" cy="${y0}" r="5.5" fill="#ff5d5d" stroke="${INK}" stroke-width="1.5"/><text x="${x(q.v)}" y="${y0 - 13}" font-size="15" font-weight="700" text-anchor="middle" fill="${INK}">${q.lab}</text>`;
    return s + '</svg>';
  };
  // 좌표평면: o = {pts:[{x,y,lab}], lines:[a], hyps:[a], poly:[[x,y],...], step}
  const svgPL = (lo, hi, o = {}) => {
    const S = 290, p = 20, u = (S - 2 * p) / (hi - lo), id = 'pc' + (++clipId);
    const PX = v => f1(p + (v - lo) * u), PY = v => f1(S - p - (v - lo) * u);
    let s = `<svg class="fig pl" viewBox="0 0 ${S} ${S}" role="img" aria-label="좌표평면"><defs><clipPath id="${id}"><rect x="${p}" y="${p}" width="${S - 2 * p}" height="${S - 2 * p}"/></clipPath></defs>`;
    for (let v = lo; v <= hi; v++) s += `<line x1="${PX(v)}" y1="${PY(lo)}" x2="${PX(v)}" y2="${PY(hi)}" stroke="#dbe3ef" stroke-width="1"/><line x1="${PX(lo)}" y1="${PY(v)}" x2="${PX(hi)}" y2="${PY(v)}" stroke="#dbe3ef" stroke-width="1"/>`;
    s += `<line x1="${PX(lo) - 6}" y1="${PY(0)}" x2="${PX(hi) + 10}" y2="${PY(0)}" stroke="${INK}" stroke-width="1.8"/><path d="M${PX(hi) + 13} ${PY(0)} l-8 -4 v8 z" fill="${INK}"/>`;
    s += `<line x1="${PX(0)}" y1="${PY(lo) + 6}" x2="${PX(0)}" y2="${PY(hi) - 10}" stroke="${INK}" stroke-width="1.8"/><path d="M${PX(0)} ${PY(hi) - 13} l-4 8 h8 z" fill="${INK}"/>`;
    s += `<text x="${PX(hi) + 6}" y="${PY(0) + 16}" font-size="14" font-style="italic" fill="${INK}">x</text><text x="${PX(0) + 7}" y="${PY(hi) - 4}" font-size="14" font-style="italic" fill="${INK}">y</text><text x="${PX(0) - 11}" y="${PY(0) + 15}" font-size="13" fill="${INK}">O</text>`;
    const st = o.step || (hi - lo > 12 ? 2 : 1);
    for (let v = lo; v <= hi; v++) {
      if (!v || v % st) continue;
      s += `<text x="${PX(v)}" y="${PY(0) + 14}" font-size="11" text-anchor="middle" fill="#55607a">${N(v)}</text>`;
      s += `<text x="${PX(0) - 5}" y="${PY(v) + 4}" font-size="11" text-anchor="end" fill="#55607a">${N(v)}</text>`;
    }
    let g = '';
    if (o.poly) g += `<polygon points="${o.poly.map(([a, b]) => PX(a) + ',' + PY(b)).join(' ')}" fill="rgba(255,210,63,.45)" stroke="${INK}" stroke-width="1.5"/>`;
    for (const a of o.lines || []) { const k = toF(a)[0] / toF(a)[1]; g += `<line x1="${PX(lo)}" y1="${PY(k * lo)}" x2="${PX(hi)}" y2="${PY(k * hi)}" stroke="#2f6fdb" stroke-width="2.4"/>`; }
    for (const a of o.hyps || []) {
      for (const sgn of [-1, 1]) {
        const pts = [];
        for (let t = 0.04; t <= hi + 0.001; t += 0.04) { const xv = sgn * t, yv = a / xv; if (Math.abs(yv) <= hi + 2) pts.push(PX(xv) + ',' + PY(yv)); }
        g += `<polyline points="${pts.join(' ')}" fill="none" stroke="#e0457b" stroke-width="2.4"/>`;
      }
    }
    s += `<g clip-path="url(#${id})">${g}</g>`;
    for (const q of o.pts || []) {
      const dx = q.x >= 0 ? 7 : -7, an = q.x >= 0 ? 'start' : 'end', dy = q.y >= 0 ? -6 : 15;
      s += `<circle cx="${PX(q.x)}" cy="${PY(q.y)}" r="4.5" fill="#ff5d5d" stroke="${INK}" stroke-width="1.3"/>`;
      if (q.lab) s += `<text x="${PX(q.x) + dx}" y="${PY(q.y) + dy}" font-size="14" font-weight="700" text-anchor="${an}" fill="${INK}">${q.lab}</text>`;
    }
    return s + '</svg>';
  };
  // 상황 그래프 (꺾은선): pts=[[x,y]], xt/yt 눈금, xl/yl 숫자를 쓸 눈금
  const svgTG = (pts, xt, yt, xlab, ylab, xl = xt, yl = yt) => {
    const W = 320, H = 210, Lm = 34, Bm = 30, Rm = 16, Tm = 22;
    const x0 = Math.min(...xt), x1 = Math.max(...xt), y0 = Math.min(...yt), y1 = Math.max(...yt);
    const PX = v => f1(Lm + (v - x0) / (x1 - x0) * (W - Lm - Rm)), PY = v => f1(H - Bm - (v - y0) / (y1 - y0) * (H - Bm - Tm));
    let s = `<svg class="fig tg" viewBox="0 0 ${W} ${H}" role="img" aria-label="그래프">`;
    for (const v of xt) { s += `<line x1="${PX(v)}" y1="${PY(y0)}" x2="${PX(v)}" y2="${PY(y1)}" stroke="#e3e9f2"/>`; if (xl.includes(v)) s += `<text x="${PX(v)}" y="${PY(y0) + 15}" font-size="11" text-anchor="middle" fill="#55607a">${v}</text>`; }
    for (const v of yt) { s += `<line x1="${PX(x0)}" y1="${PY(v)}" x2="${PX(x1)}" y2="${PY(v)}" stroke="#e3e9f2"/>`; if (yl.includes(v)) s += `<text x="${PX(x0) - 5}" y="${PY(v) + 4}" font-size="11" text-anchor="end" fill="#55607a">${v}</text>`; }
    s += `<line x1="${PX(x0)}" y1="${PY(y0)}" x2="${PX(x1) + 6}" y2="${PY(y0)}" stroke="${INK}" stroke-width="1.8"/><line x1="${PX(x0)}" y1="${PY(y0)}" x2="${PX(x0)}" y2="${PY(y1) - 6}" stroke="${INK}" stroke-width="1.8"/>`;
    s += `<polyline points="${pts.map(([a, b]) => PX(a) + ',' + PY(b)).join(' ')}" fill="none" stroke="#2f6fdb" stroke-width="2.6" stroke-linejoin="round"/>`;
    s += `<text x="${W - 4}" y="${H - 4}" font-size="12" text-anchor="end" fill="${INK}">${xlab}</text><text x="${PX(x0) - 2}" y="${Tm - 8}" font-size="12" fill="${INK}">${ylab}</text>`;
    return s + '</svg>';
  };
  // 보기용 작은 그래프: d = 0~100 × 0~70 좌표의 path
  const svgMini = d => `<svg class="mini" viewBox="0 0 100 74" role="img" aria-label="그래프"><line x1="10" y1="64" x2="96" y2="64" stroke="${INK}" stroke-width="2"/><line x1="10" y1="64" x2="10" y2="4" stroke="${INK}" stroke-width="2"/><path d="${d}" fill="none" stroke="#2f6fdb" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><text x="5" y="72" font-size="9" fill="${INK}">O</text></svg>`;
  // 보기용 작은 좌표평면: kind 'line'(y=ax) | 'hyp'(y=a/x)
  const svgMP = (kind, a, mark) => {
    const S = 104, c = 52, u = 11, id = 'mp' + (++clipId);
    let s = `<svg class="mini mp" viewBox="0 0 ${S} ${S}" role="img" aria-label="그래프"><defs><clipPath id="${id}"><rect x="4" y="4" width="96" height="96"/></clipPath></defs>`;
    for (let v = -4; v <= 4; v++) s += `<line x1="${c + v * u}" y1="8" x2="${c + v * u}" y2="96" stroke="#e1e7f0"/><line x1="8" y1="${c + v * u}" x2="96" y2="${c + v * u}" stroke="#e1e7f0"/>`;
    s += `<line x1="6" y1="${c}" x2="98" y2="${c}" stroke="${INK}" stroke-width="1.6"/><line x1="${c}" y1="98" x2="${c}" y2="6" stroke="${INK}" stroke-width="1.6"/>`;
    let g = '';
    const k = toF(a)[0] / toF(a)[1];
    if (kind === 'line') g += `<line x1="${c - 5 * u}" y1="${f1(c + k * 5 * u)}" x2="${c + 5 * u}" y2="${f1(c - k * 5 * u)}" stroke="#2f6fdb" stroke-width="2.6"/>`;
    else for (const sg of [-1, 1]) { const pts = []; for (let t = 0.05; t <= 4.6; t += 0.05) { const xv = sg * t, yv = k / xv; if (Math.abs(yv) <= 5) pts.push(f1(c + xv * u) + ',' + f1(c - yv * u)); } g += `<polyline points="${pts.join(' ')}" fill="none" stroke="#e0457b" stroke-width="2.6"/>`; }
    s += `<g clip-path="url(#${id})">${g}</g>`;
    if (mark) s += `<circle cx="${c + mark[0] * u}" cy="${c - mark[1] * u}" r="3.4" fill="#ff5d5d" stroke="${INK}"/><text x="${c + mark[0] * u + (mark[0] >= 0 ? 4 : -4)}" y="${c - mark[1] * u + (mark[1] >= 0 ? -5 : 11)}" font-size="9.5" font-weight="700" text-anchor="${mark[0] >= 0 ? 'start' : 'end'}" fill="${INK}">(${N(mark[0])}, ${N(mark[1])})</text>`;
    return s + '</svg>';
  };

  return { R, pick, shuffle, sample, chance, RS, range, gcd, lcm, isPrime, factor, fval, divisors, ndiv, F, toF, fa, fs, fm, fd, feq, fpow, fsum, isInt, rq,
    M, N, fr, Q, QS, QP, PN, V, X, Y, A, B, sup, FH, dec, L, lin, hasBat, J, JR, svgNL, svgPL, svgTG, svgMini, svgMP };
})();
if (typeof module !== 'undefined') module.exports = MK;
