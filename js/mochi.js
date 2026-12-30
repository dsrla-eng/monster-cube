/* 몬스터 큐브 — '말랑 찹쌀떡' 스타일 그림. 모든 디자인은 이 게임을 위해 새로 만든 오리지널이다.
   draw(sp, k)는 몸 안쪽 그림 조각을 돌려주고, 바깥 <svg>·그림자·크기·움직임은 MONS.draw가 감싼다. */
const MOCHI = (() => {
  'use strict';
  const EYE = '#2B2443', BLUSH = '#FF8AA8';
  const f = v => Math.round(v * 10) / 10;
  const st = (c, w) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const PAL = {
    peach: { b: '#FFB8A0', l: '#FFE6DC', d: '#F38D7A', line: '#A8495A', in: '#FF8FA9' },
    mint: { b: '#A2E7CD', l: '#E0FAF0', d: '#6FCCAA', line: '#2B7C63', in: '#FF9EB7' },
    lilac: { b: '#C8B8FF', l: '#EEE9FF', d: '#A08BF2', line: '#5946A6', in: '#FF9EB7' },
    gold: { b: '#FFD45F', l: '#FFF1BC', d: '#F3A93B', line: '#A86A22' },
  };
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

  // ── 몸 모양 ──
  function smooth(pts) { // 닫힌 Catmull-Rom 곡선 → 베지어
    const n = pts.length; let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
    for (let i = 0; i < n; i++) {
      const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n], e = pts[(i + 2) % n];
      d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
    }
    return d + 'Z';
  }
  function squircle(w, h, n = 4, sag = 0.06, yb = 104, cx = 60) {
    const a = w / 2, b = h / 2, cy = yb - b, pts = [], N = 44;
    for (let i = 0; i < N; i++) {
      const t = (i / N) * 2 * Math.PI, c = Math.cos(t), s = Math.sin(t), ex = 2 / n;
      let x = a * Math.sign(c) * Math.abs(c) ** ex; const y = b * Math.sign(s) * Math.abs(s) ** ex;
      x *= s > 0 ? 1 + sag * s : 1 + sag * 0.7 * s; // 아래는 살짝 퍼지고 위는 살짝 좁게: 말랑하게 앉은 모양
      pts.push([cx + x, cy + y]);
    }
    return { d: smooth(pts), T: yb - h, yb, cx, w, h };
  }
  function onigiri(w, h, yb = 104, cx = 60) { // 둥근 삼각형(주먹밥)
    const T = yb - h, X = r => f(cx + w * r), Z = r => f(cx - w * r), Y = r => f(T + h * r);
    const d = `M${cx} ${T}C${X(.11)} ${T} ${X(.18)} ${Y(.06)} ${X(.23)} ${Y(.15)}C${X(.34)} ${Y(.36)} ${X(.5)} ${Y(.6)} ${X(.5)} ${Y(.81)}C${X(.5)} ${f(yb - h * .02)} ${X(.38)} ${yb} ${X(.26)} ${yb}H${Z(.26)}C${Z(.38)} ${yb} ${Z(.5)} ${f(yb - h * .02)} ${Z(.5)} ${Y(.81)}C${Z(.5)} ${Y(.6)} ${Z(.34)} ${Y(.36)} ${Z(.23)} ${Y(.15)}C${Z(.18)} ${Y(.06)} ${Z(.11)} ${T} ${cx} ${T}Z`;
    return { d, T, yb, cx, w, h };
  }

  // ── 부품 ──
  const grad = (id, p) => `<radialGradient id="${id}" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="${p.l}"/><stop offset=".55" stop-color="${p.b}"/><stop offset="1" stop-color="${p.d}"/></radialGradient>`;
  const gloss = (x, y, s = 1) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(6.4 * s)}" ry="${f(3.3 * s)}" transform="rotate(-32 ${f(x)} ${f(y)})" fill="#fff" opacity=".62"/><circle cx="${f(x + 7.6 * s)}" cy="${f(y - 4.8 * s)}" r="${f(1.6 * s)}" fill="#fff" opacity=".8"/>`;
  function eyes(cx, y, dx, o = {}) {
    const rx = o.rx || 6, ry = o.ry || 7.4; let s = '';
    for (const x of [cx - dx, cx + dx]) {
      s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${rx}" ry="${ry}" fill="${EYE}"/>` +
        `<ellipse cx="${f(x)}" cy="${f(y + ry * .48)}" rx="${f(rx * .6)}" ry="${f(ry * .3)}" fill="${o.glint || '#8C7BE0'}" opacity=".85"/>` +
        `<ellipse cx="${f(x - rx * .3)}" cy="${f(y - ry * .34)}" rx="${f(rx * .44)}" ry="${f(ry * .41)}" fill="#fff"/>` +
        `<circle cx="${f(x + rx * .42)}" cy="${f(y + ry * .2)}" r="${f(rx * .2)}" fill="#fff"/>`;
    }
    return `<g class="mo-e">${s}</g>`;
  }
  const brows = (cx, y, dx) => [-1, 1].map(s => `<path d="M${f(cx + s * (dx + 4.5))} ${f(y - 1.6)}Q${f(cx + s * dx)} ${f(y - 3.4)} ${f(cx + s * (dx - 4))} ${f(y - .6)}" fill="none" ${st(EYE, 1.8)}/>`).join('');
  const blush = (cx, y, dx, rx = 5.4, ry = 3.2) => [cx - dx, cx + dx].map(x => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${rx}" ry="${ry}" fill="${BLUSH}" opacity=".55"/>`).join('');
  const catNose = (x, y) => `<path d="M${f(x - 2.3)} ${f(y - 3.5)}Q${x} ${f(y - 4.3)} ${f(x + 2.3)} ${f(y - 3.5)}L${x} ${f(y - 1.1)}Z" fill="#FF7E9D" ${st('#FF7E9D', 1)}/>`;
  const MOUTH = {
    cat: (x, y) => catNose(x, y) + `<path d="M${f(x - 5)} ${y}Q${f(x - 2.5)} ${f(y + 3.4)} ${x} ${y}Q${f(x + 2.5)} ${f(y + 3.4)} ${f(x + 5)} ${y}" fill="none" ${st(EYE, 1.7)}/>`,
    catFang: (x, y) => MOUTH.cat(x, y) + `<path d="M${f(x + 1.4)} ${f(y + 1.2)}L${f(x + 2.6)} ${f(y + 3.6)}L${f(x + 3.7)} ${f(y + 1.6)}Z" fill="#fff" ${st(EYE, .9)}/>`,
    catOpen: (x, y) => catNose(x, y) + `<path d="M${f(x - 4.6)} ${f(y - .2)}Q${x} ${f(y + 1)} ${f(x + 4.6)} ${f(y - .2)}Q${f(x + 3.6)} ${f(y + 6.4)} ${x} ${f(y + 6.4)}Q${f(x - 3.6)} ${f(y + 6.4)} ${f(x - 4.6)} ${f(y - .2)}Z" fill="#7C2E48" ${st(EYE, 1.5)}/><ellipse cx="${x}" cy="${f(y + 4.6)}" rx="2.6" ry="1.6" fill="#FF8FA9"/>`,
    bear: (x, y) => `<path d="M${f(x - 3.6)} ${f(y - 4.2)}Q${x} ${f(y - 5.4)} ${f(x + 3.6)} ${f(y - 4.2)}Q${f(x + 3.2)} ${f(y - 1.2)} ${x} ${f(y - .6)}Q${f(x - 3.2)} ${f(y - 1.2)} ${f(x - 3.6)} ${f(y - 4.2)}Z" fill="${EYE}"/><ellipse cx="${f(x - 1.2)}" cy="${f(y - 4)}" rx="1.1" ry=".6" fill="#fff" opacity=".7"/><path d="M${x} ${f(y - .8)}V${f(y + .6)}M${f(x - 4)} ${f(y + .4)}Q${f(x - 2)} ${f(y + 2.8)} ${x} ${f(y + .6)}Q${f(x + 2)} ${f(y + 2.8)} ${f(x + 4)} ${f(y + .4)}" fill="none" ${st(EYE, 1.5)}/>`,
    bearOpen: (x, y) => MOUTH.bear(x, y).replace(/<path d="M[^"]*V[^"]*"[^>]*\/>$/, '') + `<path d="M${f(x - 4)} ${f(y + .2)}Q${x} ${f(y + 1.2)} ${f(x + 4)} ${f(y + .2)}Q${f(x + 3)} ${f(y + 5.6)} ${x} ${f(y + 5.6)}Q${f(x - 3)} ${f(y + 5.6)} ${f(x - 4)} ${f(y + .2)}Z" fill="#7C2E48" ${st(EYE, 1.4)}/><ellipse cx="${x}" cy="${f(y + 4)}" rx="2.3" ry="1.4" fill="#FF8FA9"/>`,
    beak: (x, y, open) => open
      ? `<path d="M${f(x - 5)} ${f(y - 2.4)}Q${x} ${f(y - 4.4)} ${f(x + 5)} ${f(y - 2.4)}Q${f(x + 2.6)} ${f(y - .4)} ${x} ${f(y - .6)}Q${f(x - 2.6)} ${f(y - .4)} ${f(x - 5)} ${f(y - 2.4)}Z" fill="#FFC45E" ${st('#D9852C', 1.3)}/><path d="M${f(x - 3.8)} ${f(y - .2)}Q${x} ${f(y + 4.8)} ${f(x + 3.8)} ${f(y - .2)}Z" fill="#F7A33F" ${st('#D9852C', 1.3)}/>`
      : `<path d="M${f(x - 5)} ${f(y - 2.6)}Q${x} ${f(y - 4.6)} ${f(x + 5)} ${f(y - 2.6)}Q${f(x + 2.4)} ${f(y + 2.6)} ${x} ${f(y + 3)}Q${f(x - 2.4)} ${f(y + 2.6)} ${f(x - 5)} ${f(y - 2.6)}Z" fill="#FFC45E" ${st('#D9852C', 1.3)}/><path d="M${f(x - 2.6)} ${f(y - 2.2)}Q${x} ${f(y - 3)} ${f(x + 2.6)} ${f(y - 2.2)}" fill="none" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity=".8"/>`,
  };
  const feet = (p, cx, y, dx, rx = 7.2, ry = 4.6) => [cx - dx, cx + dx].map(x => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${rx}" ry="${ry}" fill="${p.b}" ${st(p.line, 2.3)}/>`).join('');
  const arm = (p, x, y, ang, rx = 4.8, ry = 7.2, fill) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${rx}" ry="${ry}" transform="rotate(${ang} ${f(x)} ${f(y)})" fill="${fill || p.b}" ${st(p.line, 2.3)}/>`;
  const arms = (p, cx, y, dx, ang = 34, rx, ry, fill) => arm(p, cx - dx, y, ang, rx, ry, fill) + arm(p, cx + dx, y, -ang, rx, ry, fill);
  const tube = (d, p, w, fill) => `<path d="${d}" fill="none" stroke="${p.line}" stroke-width="${f(w + 4.6)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${fill || p.b}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  function rtri(cx, cy, s, rot, fill, line, lw = 2, r = .22) { // 둥근 정삼각형
    const pts = [0, 1, 2].map(i => { const a = (rot - 90 + i * 120) * Math.PI / 180; return [cx + s * Math.cos(a), cy + s * Math.sin(a)]; });
    let d = '';
    pts.forEach((q, i) => { const a = lerp(q, pts[(i + 2) % 3], r), b = lerp(q, pts[(i + 1) % 3], r); d += `${i ? 'L' : 'M'}${f(a[0])} ${f(a[1])}Q${f(q[0])} ${f(q[1])} ${f(b[0])} ${f(b[1])}`; });
    return `<path d="${d}Z" fill="${fill}"${line ? ' ' + st(line, lw) : ''}/>`;
  }
  function triEar(a, tip, b, p, r = .24) {
    const t1 = lerp(tip, a, r), t2 = lerp(tip, b, r);
    const c = [(a[0] + tip[0] + b[0]) / 3, (a[1] + tip[1] + b[1]) / 3];
    const ia = lerp(a, c, .42), it = lerp(tip, c, .38), ib = lerp(b, c, .42), i1 = lerp(it, ia, r), i2 = lerp(it, ib, r);
    const P = q => `${f(q[0])} ${f(q[1])}`;
    return `<path d="M${P(a)}L${P(t1)}Q${P(tip)} ${P(t2)}L${P(b)}Z" fill="${p.b}" ${st(p.line, 2.4)}/><path d="M${P(ia)}L${P(i1)}Q${P(it)} ${P(i2)}L${P(ib)}Z" fill="${p.in}"/>`;
  }
  const spark = (x, y, s, fill = '#FFE066', line = PAL.gold.line) => `<path d="M${x} ${f(y - s)}Q${f(x + s * .18)} ${f(y - s * .18)} ${f(x + s)} ${y}Q${f(x + s * .18)} ${f(y + s * .18)} ${x} ${f(y + s)}Q${f(x - s * .18)} ${f(y + s * .18)} ${f(x - s)} ${y}Q${f(x - s * .18)} ${f(y - s * .18)} ${x} ${f(y - s)}Z" fill="${fill}" ${st(line, 1.2)}/>`;
  function pyramid(cx, by, w, h, gem) { // 금빛 삼각뿔: 왼쪽 면은 밝게, 오른쪽 면은 어둡게
    const g = PAL.gold, A = [cx + w * .05, by - h], L = [cx - w / 2, by], R = [cx + w / 2, by], M = [cx + w * .16, by + 1.4];
    const P = q => `${f(q[0])} ${f(q[1])}`, a1 = lerp(A, L, .12), a2 = lerp(A, R, .12);
    let s = `<path d="M${P(a1)}Q${P(A)} ${P(a2)}L${P(R)}Q${P(M)} ${P(L)}Z" fill="${g.b}" ${st(g.line, 2.2)}/>`;
    s += `<path d="M${P(A)}L${P(R)}Q${P(M)} ${P(M)}Z" fill="${g.d}" opacity=".9"/><path d="M${P(lerp(A, M, .1))}L${P(M)}" ${st(g.line, 1.4)}/>`;
    s += `<path d="M${P(lerp(A, L, .3))}L${P(lerp(A, L, .55))}" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".8"/>`;
    if (gem) s += `<circle cx="${f(cx - w * .08)}" cy="${f(by - h * .32)}" r="${f(w * .09)}" fill="#7FE0E6" ${st(g.line, 1.2)}/><circle cx="${f(cx - w * .1)}" cy="${f(by - h * .35)}" r="${f(w * .03)}" fill="#fff"/>`;
    return s;
  }
  function isoCube(x, y, s, c, line, sym) { // 앞면 왼쪽 위 (x, y), 한 변 s
    const dx = s * .36, dy = s * .3, P = (a, b) => `${f(a)} ${f(b)}`;
    let o = `<path d="M${P(x, y)}L${P(x + dx, y - dy)}H${f(x + s + dx)}L${P(x + s, y)}Z" fill="${c.l}" ${st(line, 2)}/>`;
    o += `<path d="M${P(x + s, y)}L${P(x + s + dx, y - dy)}V${f(y + s - dy)}L${P(x + s, y + s)}Z" fill="${c.d}" ${st(line, 2)}/>`;
    o += `<rect x="${f(x)}" y="${f(y)}" width="${s}" height="${s}" rx="${f(s * .12)}" fill="${c.b}" ${st(line, 2)}/>`;
    if (sym) o += `<rect x="${f(x + s * .3)}" y="${f(y + s * .3)}" width="${f(s * .4)}" height="${f(s * .4)}" rx="${f(s * .06)}" fill="none" ${st(sym, 1.8)}/>`;
    return o;
  }
  const hull = pts => { // 볼록 껍질 (Andrew)
    pts = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const q of pts) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (const q of pts.slice().reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  };

  // ── 몸 공통 조립: 채우기 → (몸 안에 잘린 무늬) → 광택 → 테두리 ──
  function bodyOf(B, p, u, inner = '', glossAt) {
    return `<path d="${B.d}" fill="url(#${u}g)"/><g clip-path="url(#${u}c)">${inner}<ellipse cx="${B.cx}" cy="${f(B.yb + 3)}" rx="${f(B.w * .52)}" ry="${f(B.h * .16)}" fill="${p.d}" opacity=".32"/></g>${glossAt ? gloss(...glossAt) : ''}<path d="${B.d}" fill="none" ${st(p.line, 2.6)}/>`;
  }
  const defsOf = (B, p, u) => grad(u + 'g', p) + `<clipPath id="${u}c"><path d="${B.d}"/></clipPath>`;

  // ═══ 세모냥 → 뿔냥 → 피라미냥: 주먹밥 모양 고양이 ═══
  function cat(sg, u) {
    const p = PAL.peach, g = PAL.gold;
    const w = [0, 80, 82, 86][sg], h = [0, 64, 68, 72][sg];
    const B = onigiri(w, h), { T, cx, yb } = B;
    let back = '', front = '', face = '', top = '';
    if (sg === 3) back += `<g class="mo-a"><g opacity=".42">${rtri(cx, T + h * .56, 64, 0, '#FFD45F')}</g><g opacity=".6">${rtri(cx, T + h * .56, 50, 0, '#FFF1BC')}</g></g>`;
    // 꼬리: 끝이 세모
    const tl = sg === 1 ? `M${cx + 22} ${yb - 5}C${cx + 38} ${yb - 3} ${cx + 44} ${yb - 14} ${cx + 40} ${yb - 24}C${cx + 37} ${yb - 31} ${cx + 39} ${yb - 38} ${cx + 44} ${yb - 42}`
      : `M${cx + 24} ${yb - 5}C${cx + 42} ${yb - 3} ${cx + 47} ${yb - 16} ${cx + 42} ${yb - 28}C${cx + 38} ${yb - 37} ${cx + 40} ${yb - 46} ${cx + 45} ${yb - 50}`;
    const tip = sg === 1 ? [cx + 45.5, yb - 44.5] : [cx + 46.5, yb - 52.5];
    back += tube(tl, p, 5.6) + rtri(tip[0], tip[1], sg === 1 ? 6 : 7, 38, sg === 3 ? g.b : p.d, sg === 3 ? g.line : p.line, 2.2);
    // 귀
    const es = [0, 1, 1.1, 1.18][sg];
    for (const s of [-1, 1]) back += triEar([cx + s * w * .06, T + h * .1], [cx + s * w * .31 * es, T - h * .04 * es], [cx + s * w * .29, T + h * .34], p);
    // 몸: 이마의 세모 무늬
    const inner = rtri(cx, T + h * .27, sg === 1 ? 4.2 : 4.6, 0, sg === 3 ? g.b : p.d, sg === 3 ? g.line : null, 1.4);
    const body = bodyOf(B, p, u, inner, [cx - w * .2, T + h * .33]);
    // 발·팔
    front += feet(p, cx, yb + .6, 13) + arms(p, cx, T + h * .7, w * .43, 26, 4.4, 6.6);
    // 얼굴
    const ey = T + h * .6, edx = w * .165, my = T + h * .7;
    face += blush(cx, T + h * .71, w * .29) + eyes(cx, ey, edx) + MOUTH[['', 'cat', 'catFang', 'catOpen'][sg]](cx, f(my));
    // 머리 위
    if (sg === 2) top += pyramid(cx + 1, T + 7, 19, 17);
    if (sg === 3) top += pyramid(cx, T + 9, 28, 27, 1) + `<g class="mo-a">${spark(cx - 46, T + 8, 5) + spark(cx + 34, T - 6, 3.6, '#fff')}</g>`;
    return { defs: defsOf(B, p, u), back, body, front, face, top, sw: w * .4 };
  }

  // ═══ 네모곰 → 블록곰 → 큐브곰: 말랑한 네모 곰 ═══
  function bear(sg, u) {
    const p = PAL.mint, g = PAL.gold, wood = { b: '#FFE3A3', l: '#FFF3D1', d: '#F2BE63' };
    const w = [0, 78, 80, 80][sg], h = [0, 62, 65, 64][sg];
    const B = squircle(w, h, 3.8, .06, sg === 3 ? 106 : 104, sg === 3 ? 57 : 60), { T, cx, yb } = B;
    let back = '', front = '', face = '', top = '';
    if (sg === 3) { // 정육면체: 몸 뒤로 윗면·옆면이 보이게
      const D = [10, -9], sq = squircle(w, h, 3.8, .06, yb, cx), pts = [];
      const nums = sq.d.match(/-?\d+(\.\d+)?/g).map(Number);
      for (let i = 0; i + 1 < nums.length; i += 2) { pts.push([nums[i], nums[i + 1]]); pts.push([nums[i] + D[0], nums[i + 1] + D[1]]); }
      const hp = hull(pts);
      back += `<defs><linearGradient id="${u}k" x1="0" y1="0" x2="1" y2="1"><stop offset=".25" stop-color="${p.l}"/><stop offset=".75" stop-color="${p.d}"/></linearGradient></defs><path d="${smooth(hp.filter((q, i) => i % 1 === 0))}" fill="url(#${u}k)" ${st(p.line, 2.6)}/>`;
    }
    // 귀: 둥근 네모
    const earX = w * .32, earY = T + 3, es = sg === 1 ? 19 : 20;
    for (const s of [-1, 1]) {
      const x = cx + s * earX + (sg === 3 && s > 0 ? 6 : 0), y = earY - (sg === 3 ? (s > 0 ? 7 : 2) : 0);
      back += `<g transform="rotate(${s * 14} ${f(x)} ${f(y)})"><rect x="${f(x - es / 2)}" y="${f(y - es / 2)}" width="${es}" height="${es}" rx="7" fill="${p.b}" ${st(p.line, 2.4)}/><rect x="${f(x - 5.2)}" y="${f(y - 5.6)}" width="10.4" height="9.6" rx="3.4" fill="${p.in}"/></g>`;
    }
    const inner = `<rect x="${f(cx - 4.5)}" y="${f(T + h * .17)}" width="9" height="9" rx="2.4" fill="${sg === 3 ? g.b : p.l}"${sg === 3 ? ' ' + st(g.line, 1.3) : ''}/>`;
    const body = bodyOf(B, p, u, inner, [cx - w * .27, T + h * .27]);
    front += feet(p, cx, yb + .6, 14);
    // 얼굴: 주둥이
    const ey = T + h * .52, edx = w * .2, my = T + h * .76;
    face += blush(cx, T + h * .7, w * .335) + eyes(cx, ey, edx);
    face += `<rect x="${f(cx - 12.5)}" y="${f(my - 8.5)}" width="25" height="15" rx="7.5" fill="${p.l}"/>` + MOUTH[sg === 3 ? 'bearOpen' : 'bear'](cx, f(my));
    front += arms(p, cx, T + h * .7, w * .44, 26, 4.6, 7);
    if (sg === 2) top += `<g transform="rotate(9 ${cx} ${f(T - 6)})">${isoCube(cx - 9.5, T - 15, 17, wood, p.line, '#E85D75')}</g>` + `<g class="mo-a">${spark(cx + 22, T - 18, 3.4, '#fff')}</g>`;
    if (sg === 3) top += isoCube(cx - 7, T - 22, 14, g, g.line) + `<g class="mo-a">${spark(cx - 40, T - 2, 5) + spark(cx + 30, T - 22, 3.6, '#fff')}</g>` + `<path d="M${f(cx - 4)} ${f(T - 26)}l1.8 -4" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`;
    return { defs: defsOf(B, p, u), back, body, front, face, top, sw: w * .42 };
  }

  // ═══ 동글펭 → 구슬펭 → 행성펭: 동그란 펭귄 ═══
  function peng(sg, u) {
    const p = PAL.lilac, g = PAL.gold;
    const w = [0, 72, 76, 78][sg], h = [0, 68, 72, 74][sg];
    const B = squircle(w, h, 2.25, .07), { T, cx, yb } = B;
    let back = '', front = '', face = '', top = '';
    const ey = T + h * .55, edx = w * .16;
    if (sg === 3) { // 행성 고리(뒤쪽 반)
      back += `<path d="M10 ${f(yb - 18)}A50 11 -10 0 1 110 ${f(yb - 34)}" fill="none" stroke="${g.line}" stroke-width="9" stroke-linecap="round"/><path d="M10 ${f(yb - 18)}A50 11 -10 0 1 110 ${f(yb - 34)}" fill="none" stroke="${g.d}" stroke-width="4.6" stroke-linecap="round"/>`;
    }
    // 머리 위 곱슬 깃털
    back += `<path d="M${cx - 1} ${f(T + 3)}Q${cx - 5} ${f(T - 7)} ${cx + 2} ${f(T - 9)}Q${cx - 1} ${f(T - 4)} ${cx + 5} ${f(T - 1)}" fill="none" ${st(p.line, 4.6)}/><path d="M${cx - 1} ${f(T + 3)}Q${cx - 5} ${f(T - 7)} ${cx + 2} ${f(T - 9)}Q${cx - 1} ${f(T - 4)} ${cx + 5} ${f(T - 1)}" fill="none" ${st(p.d, 2)}/>`;
    // 흰 얼굴·배 (하트 모양)
    let inner = `<ellipse cx="${f(cx - edx)}" cy="${f(ey - 1)}" rx="${f(w * .2)}" ry="${f(h * .2)}" fill="#fff"/><ellipse cx="${f(cx + edx)}" cy="${f(ey - 1)}" rx="${f(w * .2)}" ry="${f(h * .2)}" fill="#fff"/><ellipse cx="${cx}" cy="${f(ey + h * .25)}" rx="${f(w * .34)}" ry="${f(h * .27)}" fill="#fff"/>`;
    inner += `<circle cx="${cx}" cy="${f(T + h * .17)}" r="3.8" fill="none" stroke="${sg === 3 ? g.b : p.l}" stroke-width="2.3"/>`;
    if (sg >= 2) inner += `<path d="M${f(cx + w * .2)} ${f(T + h * .12)}Q${f(cx + w * .36)} ${f(T + h * .2)} ${f(cx + w * .4)} ${f(T + h * .4)}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>`;
    const body = bodyOf(B, p, u, inner, [cx - w * .24, T + h * .2]);
    // 발: 주황 물갈퀴
    for (const s of [-1, 1]) { const x = cx + s * 12.5, y = yb + .4; front += `<path d="M${f(x - 7.5)} ${f(y + 1)}Q${f(x - 7.5)} ${f(y - 4)} ${x} ${f(y - 4)}Q${f(x + 7.5)} ${f(y - 4)} ${f(x + 7.5)} ${f(y + 1)}Q${f(x + 5)} ${f(y + 4)} ${f(x + 2.5)} ${f(y + 2.2)}Q${x} ${f(y + 4.2)} ${f(x - 2.5)} ${f(y + 2.2)}Q${f(x - 5)} ${f(y + 4)} ${f(x - 7.5)} ${f(y + 1)}Z" fill="#FFC45E" ${st('#D9852C', 1.8)}/>`; }
    // 날개
    if (sg !== 2) front += arms(p, cx, ey + 8, w * .49, 30, 5.2, 11.5, p.d);
    // 얼굴
    face += blush(cx, ey + 7.5, w * .3, 5, 3) + eyes(cx, ey, edx, { rx: 5.8, ry: 7.2 }) + MOUTH.beak(cx, f(ey + 8.6), sg === 3);
    if (sg === 2) { // 두 날개로 안은 유리구슬
      const mx = cx, my = yb - 11.5, r = 10;
      front += arm(p, mx - 11, my - 2, -24, 4.8, 9.6, p.d) + arm(p, mx + 11, my - 2, 24, 4.8, 9.6, p.d);
      front += `<defs><radialGradient id="${u}m" cx=".35" cy=".32" r=".8"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#C9F1FF"/><stop offset="1" stop-color="#86CFF5"/></radialGradient></defs><circle cx="${mx}" cy="${my}" r="${r}" fill="url(#${u}m)" ${st('#3C7FB0', 2)}/><path d="M${mx - 5} ${my + 2}Q${mx - 1} ${my - 6} ${mx + 5} ${my - 1}Q${mx + 1} ${my + 6} ${mx - 3} ${my + 4}" fill="none" stroke="#FF7FA8" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="${mx - 3.4}" cy="${my - 4}" rx="2.6" ry="1.6" transform="rotate(-30 ${mx - 3.4} ${my - 4})" fill="#fff"/>`;
      
    }
    if (sg === 3) {
      front += `<path d="M10 ${f(yb - 18)}A50 11 -10 0 0 110 ${f(yb - 34)}" fill="none" stroke="${g.line}" stroke-width="9" stroke-linecap="round"/><path d="M10 ${f(yb - 18)}A50 11 -10 0 0 110 ${f(yb - 34)}" fill="none" stroke="${g.b}" stroke-width="4.6" stroke-linecap="round"/><path d="M30 ${f(yb - 9)}Q44 ${f(yb - 5)} 58 ${f(yb - 6)}" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>`;
      top += `<circle cx="102" cy="${f(T + 2)}" r="7" fill="#F4F0FF" ${st(p.line, 2)}/><circle cx="100" cy="${f(T + 1)}" r="1.8" fill="#D9D0FF"/><circle cx="104.5" cy="${f(T + 4.5)}" r="1.2" fill="#D9D0FF"/>` + `<g class="mo-a">${spark(18, T + 6, 5) + spark(30, T - 10, 3.2, '#fff') + spark(110, yb - 54, 3, '#fff')}</g>`;
    }
    return { defs: defsOf(B, p, u), back, body, front, face, top, sw: w * .42 };
  }

  // ════════ 지역 몬스터·보스: 공통 부품으로 조립 ════════
  const GOLD = PAL.gold;
  const pal = (b, l, d, line, inn = '#FF9EB7') => ({ b, l, d, line, in: inn });
  function egg(w, h, yb = 104, cx = 60) { return squircle(w, h, 2.2, .15, yb, cx); }
  function jar(w, h, yb = 104, cx = 60) {
    const T = yb - h, X = (r, y) => [cx + w * r, T + h * y];
    const pts = [X(-.25, 0), X(.25, 0), X(.27, .1), X(.43, .27), X(.5, .55), X(.45, .85), X(.3, 1), X(-.3, 1), X(-.45, .85), X(-.5, .55), X(-.43, .27), X(-.27, .1)];
    return { d: smooth(pts), T, yb, cx, w, h };
  }
  const SHAPES = {
    round: (w, h, yb) => squircle(w, h, 2.3, .07, yb), square: (w, h, yb) => squircle(w, h, 3.6, .06, yb),
    wide: (w, h, yb) => squircle(w, h, 2.8, .08, yb), egg: (w, h, yb) => egg(w, h, yb), jar: (w, h, yb) => jar(w, h, yb),
  };
  const P2 = q => `${f(q[0])} ${f(q[1])}`;
  const birdFeet = (cx, y, dx) => [-1, 1].map(s => { const x = cx + s * dx; return `<path d="M${f(x - 7.5)} ${f(y + 1)}Q${f(x - 7.5)} ${f(y - 4)} ${f(x)} ${f(y - 4)}Q${f(x + 7.5)} ${f(y - 4)} ${f(x + 7.5)} ${f(y + 1)}Q${f(x + 5)} ${f(y + 4)} ${f(x + 2.5)} ${f(y + 2.2)}Q${f(x)} ${f(y + 4.2)} ${f(x - 2.5)} ${f(y + 2.2)}Q${f(x - 5)} ${f(y + 4)} ${f(x - 7.5)} ${f(y + 1)}Z" fill="#FFC45E" ${st('#D9852C', 1.8)}/>`; }).join('');
  const smileP = (x, y, r = 4.5) => `<path d="M${f(x - r)} ${f(y)}Q${f(x)} ${f(y + r * .95)} ${f(x + r)} ${f(y)}" fill="none" ${st(EYE, 1.8)}/>`;
  const openP = (x, y, r = 4.6) => `<path d="M${f(x - r)} ${f(y - .2)}Q${f(x)} ${f(y + 1)} ${f(x + r)} ${f(y - .2)}Q${f(x + r * .8)} ${f(y + 6.2)} ${f(x)} ${f(y + 6.2)}Q${f(x - r * .8)} ${f(y + 6.2)} ${f(x - r)} ${f(y - .2)}Z" fill="#7C2E48" ${st(EYE, 1.5)}/><ellipse cx="${f(x)}" cy="${f(y + 4.4)}" rx="${f(r * .55)}" ry="1.6" fill="#FF8FA9"/>`;
  const fangP = (x, y) => `<path d="M${f(x + 1.2)} ${f(y + 1.3)}L${f(x + 2.4)} ${f(y + 3.9)}L${f(x + 3.6)} ${f(y + 1.5)}Z" fill="#fff" ${st(EYE, .9)}/>`;
  const nosePad = (x, y) => `<path d="M${f(x - 3.4)} ${f(y - 1.6)}Q${f(x)} ${f(y - 2.8)} ${f(x + 3.4)} ${f(y - 1.6)}Q${f(x + 3)} ${f(y + 1.2)} ${f(x)} ${f(y + 1.8)}Q${f(x - 3)} ${f(y + 1.2)} ${f(x - 3.4)} ${f(y - 1.6)}Z" fill="${EYE}"/><ellipse cx="${f(x - 1.1)}" cy="${f(y - 1.4)}" rx="1.1" ry=".6" fill="#fff" opacity=".7"/>`;
  const wMouth = (x, y) => `<path d="M${f(x)} ${f(y - .4)}V${f(y + .8)}M${f(x - 4)} ${f(y + .6)}Q${f(x - 2)} ${f(y + 3)} ${f(x)} ${f(y + .8)}Q${f(x + 2)} ${f(y + 3)} ${f(x + 4)} ${f(y + .6)}" fill="none" ${st(EYE, 1.5)}/>`;
  const browsA = (cx, y, dx) => [-1, 1].map(s => `<path d="M${f(cx + s * (dx + 6))} ${f(y - 11.6)}L${f(cx + s * (dx - 5))} ${f(y - 8.4)}" ${st(EYE, 2.4)}/>`).join('');
  const glowEyes = (cx, y, dx) => `<g class="mo-e">` + [-1, 1].map(s => { const x = cx + s * dx; return `<rect x="${f(x - 6.4)}" y="${f(y - 4.4)}" width="12.8" height="8.8" rx="4.4" fill="#FFE45C" ${st(EYE, 2)}/><rect x="${f(x - 3.8)}" y="${f(y - 2.6)}" width="3.6" height="2.4" rx="1.2" fill="#fff"/>`; }).join('') + `</g>`;
  const ring2 = (d, line, fill, w) => `<path d="${d}" fill="none" stroke="${line}" stroke-width="${f(w + 4.4)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const txt = (x, y, t, s, fill, line, lw = 2) => `<text x="${f(x)}" y="${f(y)}" font-size="${f(s)}" font-weight="800" text-anchor="middle" dominant-baseline="central" fill="${fill}"${line ? ` stroke="${line}" stroke-width="${lw}" stroke-linejoin="round" paint-order="stroke"` : ''} font-family="Jua, 'Noto Sans KR', system-ui, sans-serif"${/^[a-z]/.test(t) ? ' font-style="italic"' : ''}>${t}</text>`;

  const MOUTHS = {
    smile: C => smileP(C.cx, C.E.m),
    open: C => openP(C.cx, C.E.m),
    fang: C => smileP(C.cx, C.E.m, 5) + fangP(C.cx, C.E.m),
    cat: C => MOUTH.cat(C.cx, f(C.E.m)),
    beak: C => MOUTH.beak(C.cx, f(C.E.m)),
    hook: C => { const x = C.cx, y = C.E.m; return `<path d="M${f(x - 5.4)} ${f(y - 3)}Q${f(x)} ${f(y - 6)} ${f(x + 5.4)} ${f(y - 3)}Q${f(x + 5)} ${f(y + 1.5)} ${f(x + 1)} ${f(y + 5)}Q${f(x + .6)} ${f(y + 2)} ${f(x - 1.4)} ${f(y + 1.2)}Q${f(x - 4.6)} ${f(y + .4)} ${f(x - 5.4)} ${f(y - 3)}Z" fill="#FFC45E" ${st('#C9781F', 1.4)}/><path d="M${f(x - 2.6)} ${f(y - 3)}Q${f(x)} ${f(y - 4)} ${f(x + 2.6)} ${f(y - 3)}" fill="none" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity=".8"/>`; },
    goose: C => { const x = C.cx, y = C.E.m; return `<path d="M${f(x - 6)} ${f(y - 2.6)}Q${f(x)} ${f(y - 5.4)} ${f(x + 6)} ${f(y - 2.6)}Q${f(x + 4.4)} ${f(y + 3.6)} ${f(x)} ${f(y + 4.2)}Q${f(x - 4.4)} ${f(y + 3.6)} ${f(x - 6)} ${f(y - 2.6)}Z" fill="#FFAA4C" ${st('#C9681F', 1.4)}/><path d="M${f(x - 4.6)} ${f(y - .4)}Q${f(x)} ${f(y + 1)} ${f(x + 4.6)} ${f(y - .4)}" fill="none" ${st('#C9681F', 1.1)}/>`; },
    snout: C => { const { cx: x, E, w, p, o } = C, rx = w * (o.snW ?? .2), ry = rx * .64, y = E.m + 1, c = o.snC || p.l, n = o.nosC || p.line; return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${c}" ${st(p.line, 1.8)}/><ellipse cx="${f(x - rx * .36)}" cy="${f(y - ry * .12)}" rx="${f(rx * .12)}" ry="${f(ry * .27)}" fill="${n}"/><ellipse cx="${f(x + rx * .36)}" cy="${f(y - ry * .12)}" rx="${f(rx * .12)}" ry="${f(ry * .27)}" fill="${n}"/>` + smileP(x, y + ry * .45, rx * .32); },
    muzzle: C => { const { cx: x, E, p, o } = C, y = E.m; return `<rect x="${f(x - 11.5)}" y="${f(y - 7)}" width="23" height="13.6" rx="6.8" fill="${o.muzC || p.l}"/>` + nosePad(x, y - 2.2) + wMouth(x, y + .6); },
    dog: C => MOUTHS.muzzle(C) + `<path d="M${f(C.cx - 2.7)} ${f(C.E.m + 2.8)}Q${f(C.cx)} ${f(C.E.m + 8.4)} ${f(C.cx + 2.7)} ${f(C.E.m + 2.8)}Z" fill="#FF8FA9" ${st(EYE, 1.2)}/>`,
    tongue: C => smileP(C.cx, C.E.m, 4) + `<path d="M${f(C.cx)} ${f(C.E.m + 3.6)}V${f(C.E.m + 8)}M${f(C.cx)} ${f(C.E.m + 8)}l-2 2.6M${f(C.cx)} ${f(C.E.m + 8)}l2 2.6" fill="none" stroke="#F0506E" stroke-width="1.6" stroke-linecap="round"/>`,
    whale: C => openP(C.cx, C.E.m, 6),
  };
  const whiskers = C => { const { cx, E, w, p } = C, y = E.m - 1.5; return [-1, 1].map(s => `<path d="M${f(cx + s * w * .19)} ${f(y - 1.4)}l${s * 7} -2M${f(cx + s * w * .19)} ${f(y + 1.6)}l${s * 7} 1.2" fill="none" ${st(p.line, 1.3)}/>`).join(''); };

  // 귀
  function earsTri(C, k) { const { p, cx, T, w, h, o } = C; let s = ''; for (const q of [-1, 1]) s += triEar([cx + q * w * .07, T + 3], [cx + q * w * .34, T - h * .14 * k], [cx + q * w * .43, T + h * .28], { b: o.earC || p.b, line: p.line, in: o.earIn || p.in }); return { back: s }; }
  const EARS = {
    cat: C => earsTri(C, 1), wolf: C => earsTri(C, 1.5),
    bear: C => { const { p, cx, T, w, h, o } = C, r = w * .125; return { back: [-1, 1].map(s => `<circle cx="${f(cx + s * w * .32)}" cy="${f(T + h * .1)}" r="${f(r)}" fill="${o.earC || p.b}" ${st(p.line, 2.4)}/><circle cx="${f(cx + s * w * .32)}" cy="${f(T + h * .1)}" r="${f(r * .55)}" fill="${o.earIn || p.in}"/>`).join('') }; },
    mini: C => { const { p, cx, T, w, h } = C, r = w * .08; return { back: [-1, 1].map(s => `<circle cx="${f(cx + s * w * .28)}" cy="${f(T + h * .08)}" r="${f(r)}" fill="${p.b}" ${st(p.line, 2.2)}/><circle cx="${f(cx + s * w * .28)}" cy="${f(T + h * .08)}" r="${f(r * .5)}" fill="${p.d}"/>`).join('') }; },
    side: C => { const { p, cx, E, w, o } = C, r = w * .12; return { back: [-1, 1].map(s => `<circle cx="${f(cx + s * w * .5)}" cy="${f(E.y - 1)}" r="${f(r)}" fill="${p.b}" ${st(p.line, 2.4)}/><circle cx="${f(cx + s * w * .52)}" cy="${f(E.y - 1)}" r="${f(r * .56)}" fill="${(o.mask && o.mask.c) || p.l}"/>`).join('') }; },
    horn: C => { const { p, cx, T, w, h, o } = C, c = o.hornC || '#FFF1C7'; let s = ''; for (const q of [-1, 1]) { const b1 = [cx + q * w * .13, T + 4], b2 = [cx + q * w * .27, T + h * .12], tip = [cx + q * w * .31, T - h * (o.hornH ?? .17)]; s += `<path d="M${P2(b1)}Q${f(cx + q * w * .15)} ${f(T - h * .08)} ${P2(tip)}Q${f(cx + q * w * .3)} ${f(T + h * .02)} ${P2(b2)}Z" fill="${c}" ${st(p.line, 2.2)}/>`; } return { back: s }; },
    cow: C => { const { p, cx, T, w, h } = C; let s = EARS.horn(C).back; for (const q of [-1, 1]) { const x = cx + q * w * .5, y = T + h * .26; s += `<g transform="rotate(${q * 22} ${f(x)} ${f(y)})"><ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(w * .12)}" ry="${f(w * .065)}" fill="${p.b}" ${st(p.line, 2.2)}/><ellipse cx="${f(x + q * 1.5)}" cy="${f(y)}" rx="${f(w * .07)}" ry="${f(w * .032)}" fill="${p.in}"/></g>`; } return { back: s }; },
    flop: C => { const { p, cx, T, w, h, o } = C, c = o.earC || p.d; return { front: [-1, 1].map(q => { const x = cx + q * w * .45, y = T + h * .3; return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(w * .11)}" ry="${f(h * .22)}" transform="rotate(${q * 14} ${f(x)} ${f(y)})" fill="${c}" ${st(p.line, 2.3)}/>`; }).join('') }; },
  };
  // 팔·발
  const ARMS = {
    nub: C => ({ front: arms(C.p, C.cx, C.T + C.h * .68, C.w * .45, 26, 4.6, 7, C.o.armC) }),
    wing: C => ({ front: arms(C.p, C.cx, C.E.y + 10, C.w * .48, 32, 5, 10.5, C.o.armC || C.p.d) }),
    flip: C => ({ front: arms(C.p, C.cx, C.T + C.h * .7, C.w * .47, 44, 5.6, 12, C.o.armC || C.p.d) }),
    claw: C => { const { p, cx, T, h, w } = C; let s = ''; for (const k of [-1, 1]) { const x = cx + k * (w * .5 + 6), y = T + h * .38, ax = cx + k * w * .43, ay = T + h * .64; s += `<ellipse cx="${f(ax)}" cy="${f(ay)}" rx="4.4" ry="7.4" transform="rotate(${-k * 28} ${f(ax)} ${f(ay)})" fill="${p.b}" ${st(p.line, 2.2)}/><ellipse cx="${f(x)}" cy="${f(y + 2)}" rx="9.4" ry="8" fill="${p.b}" ${st(p.line, 2.3)}/><ellipse cx="${f(x + k * 3)}" cy="${f(y - 7)}" rx="5.8" ry="4.2" transform="rotate(${k * 30} ${f(x + k * 3)} ${f(y - 7)})" fill="${p.b}" ${st(p.line, 2.3)}/><ellipse cx="${f(x - k * 2.6)}" cy="${f(y + .4)}" rx="3" ry="2" fill="#fff" opacity=".55"/>`; } return { front: s }; },
    handle: C => { const { p, cx, T, h, w } = C; return { back: [-1, 1].map(q => ring2(`M${f(cx + q * w * .42)} ${f(T + h * .26)}C${f(cx + q * w * .68)} ${f(T + h * .2)} ${f(cx + q * w * .7)} ${f(T + h * .6)} ${f(cx + q * w * .47)} ${f(T + h * .62)}`, p.line, p.d, 5)).join('') }; },
    bracket: C => { const { p, cx, T, h, w } = C; return { front: [-1, 1].map(q => ring2(`M${f(cx + q * (w * .5 + 1))} ${f(T + h * .22)}Q${f(cx + q * (w * .5 + 15))} ${f(T + h * .55)} ${f(cx + q * (w * .5 + 1))} ${f(T + h * .9)}`, p.line, p.d, 7)).join('') }; },
  };
  const FEET = {
    nub: C => ({ front: feet(C.o.footC ? { b: C.o.footC, line: C.p.line } : C.p, C.cx, C.yb + .6, C.w * .17) }),
    bird: C => ({ front: birdFeet(C.cx, C.yb + .4, C.w * .17) }),
    hoof: C => ({ front: feet({ b: '#8A8BA6', line: C.p.line }, C.cx, C.yb + .6, C.w * .17, 6.6, 4.4) }),
  };
  // 꼬리
  const TAILS = {
    cat: C => { const { p, cx, yb, w, o } = C, R = cx + w * .3; return { back: tube(`M${f(R)} ${yb - 5}C${f(R + 16)} ${yb - 3} ${f(R + 22)} ${yb - 14} ${f(R + 18)} ${yb - 24}C${f(R + 15)} ${yb - 31} ${f(R + 17)} ${yb - 38} ${f(R + 22)} ${yb - 42}`, p, 5.6, o.tailC) }; },
    curl: C => { const { p, cx, yb, w } = C, R = cx + w * .32; return { back: tube(`M${f(R)} ${yb - 6}C${f(R + 20)} ${yb - 4} ${f(R + 25)} ${yb - 28} ${f(R + 13)} ${yb - 33}C${f(R + 3)} ${yb - 36} ${f(R)} ${yb - 25} ${f(R + 8)} ${yb - 23}`, p, 5) }; },
    wag: C => { const { p, cx, yb, w } = C, R = cx + w * .34; return { back: tube(`M${f(R)} ${yb - 10}Q${f(R + 16)} ${yb - 12} ${f(R + 14)} ${yb - 28}`, p, 6.4) }; },
    fluffy: C => { const { p, cx, yb, w, o } = C, x = cx + w * .48, y = yb - 22; return { back: `<g transform="rotate(30 ${f(x)} ${f(y)})"><path d="M${f(x)} ${f(y + 19)}C${f(x - 15)} ${f(y + 10)} ${f(x - 13)} ${f(y - 14)} ${f(x)} ${f(y - 23)}C${f(x + 13)} ${f(y - 14)} ${f(x + 15)} ${f(y + 10)} ${f(x)} ${f(y + 19)}Z" fill="${o.tailC || p.b}" ${st(p.line, 2.4)}/><path d="M${f(x - 7.4)} ${f(y - 13)}C${f(x - 4)} ${f(y - 18.4)} ${f(x + 4)} ${f(y - 18.4)} ${f(x + 7.4)} ${f(y - 13)}C${f(x + 4)} ${f(y - 21)} ${f(x - 4)} ${f(y - 21)} ${f(x - 7.4)} ${f(y - 13)}Z" fill="#fff"/></g>` }; },
    spike: C => { const { p, cx, yb, w, o } = C, R = cx + w * .3; return { back: tube(`M${f(R)} ${yb - 4}C${f(R + 15)} ${yb - 2} ${f(R + 21)} ${yb - 10} ${f(R + 22)} ${yb - 24}`, p, 7, o.tailC) + rtri(R + 22.6, yb - 29, 6, 4, o.spikeC || p.d, p.line, 2) + rtri(R + 16, yb - 8.5, 3.8, 66, o.spikeC || p.d, p.line, 1.8) }; },
    tuft: C => { const { p, cx, yb, w, o } = C, R = cx + w * .3; return { back: tube(`M${f(R)} ${yb - 5}C${f(R + 16)} ${yb - 3} ${f(R + 20)} ${yb - 16} ${f(R + 18)} ${yb - 28}`, p, 4.6) + `<path d="M${f(R + 18)} ${yb - 26}c-7 -2 -7 -12 0 -15c7 3 7 13 0 15z" fill="${o.maneC || p.d}" ${st(p.line, 2)}/>` }; },
    whale: C => { const { p, cx, T, h, w } = C, x = cx + w * .42, y = T + h * .44, k = .78; const P = (dx, dy) => `${f(x + dx * k)} ${f(y + dy * k)}`; return { back: ring2(`M${P(-8, 18)}Q${P(6, 8)} ${P(6, -6)}`, p.line, p.b, 7) + `<path d="M${P(6, -4)}C${P(-6, -8)} ${P(-10, -18)} ${P(-4, -22)}C${P(0, -16)} ${P(4, -14)} ${P(7, -12)}C${P(10, -16)} ${P(14, -22)} ${P(20, -20)}C${P(20, -12)} ${P(16, -6)} ${P(6, -4)}Z" fill="${p.b}" ${st(p.line, 2.4)}/>` }; },
    zig: C => { const { cx, yb, w } = C, R = cx + w * .38, pts = [[R, yb - 3], [R + 9, yb - 15], [R + 15, yb - 8], [R + 23, yb - 26], [R + 28, yb - 20]]; const d = 'M' + pts.map(P2).join('L'); return { back: ring2(d, GOLD.line, GOLD.b, 4.2) + pts.slice(1).map(q => `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="3" fill="#fff" ${st(GOLD.line, 1.6)}/>`).join('') }; },
    multi: C => { const { p, cx, yb, w } = C, R = cx + w * .3; let t = ''; [[R + 27, yb - 14], [R + 24, yb - 36], [R + 17, yb - 52]].forEach(([x, y]) => (t += tube(`M${f(R)} ${yb - 6}Q${f((R + x) / 2 + 9)} ${f((yb - 6 + y) / 2 + 5)} ${f(x)} ${f(y)}`, p, 5))); return { back: t + `<circle cx="${f(R + 13)}" cy="${yb - 9}" r="4.2" fill="#FF7FA8" ${st(p.line, 1.8)}/>` }; },
  };
  // 날개
  const WINGS = {
    bird: C => { const { p, cx, T, h, w, o } = C, c = o.wingC || p.d; let s = ''; for (const q of [-1, 1]) { const x0 = cx + q * w * .36, y0 = T + h * .4; s += `<path d="M${P2([x0, y0])}Q${P2([x0 + q * 22, y0 - 18])} ${P2([x0 + q * 31, y0 - 10])}Q${P2([x0 + q * 27, y0 - 2])} ${P2([x0 + q * 28, y0 + 4])}Q${P2([x0 + q * 21, y0 + 6])} ${P2([x0 + q * 21, y0 + 12])}Q${P2([x0 + q * 13, y0 + 14])} ${P2([x0 + q * 5, y0 + 22])}Z" fill="${c}" ${st(p.line, 2.3)}/>`; } return { back: s }; },
    bat: C => { const { p, cx, T, h, w, o } = C, c = o.wingC || p.d; let s = ''; for (const q of [-1, 1]) { const x0 = cx + q * w * .36, y0 = T + h * .32, E = q * (w * .5 + 20); s += `<path d="M${P2([x0, y0])}L${P2([cx + E, T + h * .06])}Q${P2([cx + E - q * 2, T + h * .32])} ${P2([cx + E - q * 1, T + h * .5])}Q${P2([cx + E - q * 7, T + h * .44])} ${P2([cx + E - q * 11, T + h * .56])}Q${P2([cx + E - q * 16, T + h * .48])} ${P2([cx + q * w * .42, T + h * .7])}Z" fill="${c}" ${st(p.line, 2.3)}/>`; } return { back: s }; },
    dragon: C => { const { p, cx, T, h, w, o } = C, c = o.wingC || p.l; let s = ''; for (const q of [-1, 1]) { const x0 = cx + q * w * .34, y0 = T + h * .3, E = q * (w * .5 + 9); s += `<path d="M${P2([x0, y0])}L${P2([cx + E, T - h * .02])}Q${P2([cx + E + q * 1, T + h * .2])} ${P2([cx + E - q * 1, T + h * .36])}Q${P2([cx + E - q * 6, T + h * .3])} ${P2([cx + E - q * 9, T + h * .42])}Q${P2([cx + E - q * 13, T + h * .36])} ${P2([cx + q * w * .42, T + h * .56])}Z" fill="${c}" ${st(p.line, 2.3)}/>`; } return { back: s }; },
    big: C => { const { p, cx, T, h, w } = C; let s = ''; for (const q of [-1, 1]) { const x0 = cx + q * w * .3, y0 = T + h * .42; const F = (dx, dy, c, lw) => `<path d="M${P2([x0, y0 + 8])}Q${P2([x0 + q * dx * .5, y0 - dy])} ${P2([x0 + q * dx, y0 - dy * .9])}Q${P2([x0 + q * dx * .8, y0 + 4])} ${P2([x0 + q * 4, y0 + 18])}Z" fill="${c}" ${st(p.line, lw)}/>`; s += F(31, 32, GOLD.b, 2.3) + F(28, 20, p.b, 2.3) + F(23, 7, p.d, 2.2); } return { back: s }; },
    glass: C => { const { cx, T, h, w } = C; let s = ''; for (const q of [-1, 1]) { const A = [cx + q * w * .36, T + h * .38], B1 = [cx + q * (w * .5 + 18), T + h * .02], B2 = [cx + q * (w * .5 + 24), T + h * .36], B3 = [cx + q * (w * .5 + 12), T + h * .66], B4 = [cx + q * w * .42, T + h * .68]; s += `<path d="M${P2(A)}L${P2(B1)}L${P2(B2)}L${P2(B3)}L${P2(B4)}Z" fill="#E4F8FF" opacity=".92" ${st('#4E9DC4', 2.2)}/><path d="M${P2(A)}L${P2(B2)}M${P2(A)}L${P2(B3)}" fill="none" ${st('#9AD3EC', 1.4)}/>`; } return { back: s + spark(cx - w * .5 - 14, T + h * .2, 3.4, '#fff', '#4E9DC4') }; },
  };
  // 머리 장식
  const HEADS = {
    leaf: C => { const { cx, T } = C; return { back: `<path d="M${cx} ${f(T + 5)}Q${cx - 1} ${f(T - 4)} ${cx + 3} ${f(T - 8)}" fill="none" ${st('#3F7A2E', 2.6)}/><path d="M${cx + 3} ${f(T - 8)}Q${cx + 16} ${f(T - 17)} ${cx + 21} ${f(T - 5)}Q${cx + 10} ${f(T + 1)} ${cx + 3} ${f(T - 8)}Z" fill="#7FD36E" ${st('#3F7A2E', 2)}/><path d="M${cx + 6} ${f(T - 8)}Q${cx + 12} ${f(T - 9)} ${cx + 17} ${f(T - 6)}" fill="none" stroke="#C8F2B4" stroke-width="1.3" stroke-linecap="round"/>` }; },
    sprout: C => { const { cx, T, o } = C, k = o.sproutK || 1; return { back: `<path d="M${cx} ${f(T + 5)}V${f(T - 10 * k)}" fill="none" ${st('#3F7A2E', 2.6)}/><path d="M${cx} ${f(T - 9 * k)}Q${f(cx - 13 * k)} ${f(T - 21 * k)} ${f(cx - 19 * k)} ${f(T - 9 * k)}Q${f(cx - 8 * k)} ${f(T - 3 * k)} ${cx} ${f(T - 9 * k)}ZM${cx} ${f(T - 9 * k)}Q${f(cx + 13 * k)} ${f(T - 21 * k)} ${f(cx + 19 * k)} ${f(T - 9 * k)}Q${f(cx + 8 * k)} ${f(T - 3 * k)} ${cx} ${f(T - 9 * k)}Z" fill="#7FD36E" ${st('#3F7A2E', 2)}/>` }; },
    vine: C => { const { cx, T } = C; return { back: HEADS.sprout(C).back + `<path d="M${cx - 4} ${f(T + 2)}Q${cx - 18} ${f(T - 2)} ${cx - 22} ${f(T - 12)}Q${cx - 25} ${f(T - 20)} ${cx - 18} ${f(T - 20)}Q${cx - 14} ${f(T - 18)} ${cx - 17} ${f(T - 15)}M${cx + 4} ${f(T + 2)}Q${cx + 18} ${f(T - 2)} ${cx + 22} ${f(T - 12)}Q${cx + 25} ${f(T - 20)} ${cx + 18} ${f(T - 20)}Q${cx + 14} ${f(T - 18)} ${cx + 17} ${f(T - 15)}" fill="none" ${st('#4E9A3C', 2.2)}/>` }; },
    tree: C => { const { cx, T } = C; return { back: `<path d="M${cx} ${f(T + 5)}V${f(T - 10)}" ${st('#8A5A2E', 5)}/><circle cx="${cx}" cy="${f(T - 19)}" r="12" fill="#6FCF73" ${st('#2F7A3E', 2.2)}/><circle cx="${cx - 12}" cy="${f(T - 11)}" r="8" fill="#86DA88" ${st('#2F7A3E', 2.2)}/><circle cx="${cx + 12}" cy="${f(T - 11)}" r="8" fill="#86DA88" ${st('#2F7A3E', 2.2)}/><circle cx="${cx - 4}" cy="${f(T - 22)}" r="2.6" fill="#FF7B8F"/><circle cx="${cx + 13}" cy="${f(T - 13)}" r="2.2" fill="#FF7B8F"/>` }; },
    crest1: C => { const { cx, T, p } = C; return { back: `<path d="M${cx - 3} ${f(T + 4)}Q${cx - 6} ${f(T - 10)} ${cx + 6} ${f(T - 16)}Q${cx + 2} ${f(T - 6)} ${cx + 4} ${f(T + 4)}Z" fill="${p.d}" ${st(p.line, 2.2)}/>` }; },
    crest3: C => { const { cx, T, p } = C; return { back: [[-9, -12, '#FF9DB0'], [0, -19, p.d], [9, -13, '#9DC8FF']].map(([dx, hh, c]) => `<path d="M${cx + dx - 3} ${f(T + 5)}Q${cx + dx * 1.6 - 4} ${f(T + hh * .6)} ${cx + dx * 1.5 + 2} ${f(T + hh)}Q${cx + dx * 1.2 + 1} ${f(T + hh * .4)} ${cx + dx + 4} ${f(T + 5)}Z" fill="${c}" ${st(p.line, 2.1)}/>`).join('') }; },
    tuft: C => { const { cx, T, p } = C; return { back: `<path d="M${cx - 9} ${f(T + 5)}Q${cx - 8} ${f(T - 9)} ${cx - 2} ${f(T - 5)}Q${cx + 1} ${f(T - 15)} ${cx + 8} ${f(T - 8)}Q${cx + 13} ${f(T - 10)} ${cx + 10} ${f(T + 5)}Z" fill="${p.d}" ${st(p.line, 2.2)}/>` }; },
    split: C => { const { cx, T, p } = C; return { back: [-1, 1].map(q => `<path d="M${cx} ${f(T + 5)}Q${f(cx + q * 4)} ${f(T - 8)} ${f(cx + q * 15)} ${f(T - 11)}Q${f(cx + q * 9)} ${f(T - 2)} ${f(cx + q * 6)} ${f(T + 5)}Z" fill="${p.d}" ${st(p.line, 2.1)}/>`).join('') }; },
    crest: C => { const { cx, T, p } = C; return { back: [-6, 0, 6].map((dx, i) => `<path d="M${cx + dx - 2.5} ${f(T + 5)}Q${cx + dx * 1.4 - 1} ${f(T - 6 - (i === 1) * 4)} ${cx + dx * 1.6 + 3} ${f(T - 9 - (i === 1) * 4)}Q${cx + dx + 2} ${f(T - 2)} ${cx + dx + 3} ${f(T + 5)}Z" fill="#8FC8FF" ${st(p.line, 2)}/>`).join('') }; },
    crown: C => { const { cx, T, o } = C, y = T + (o.crownY ?? 3), g = GOLD; return { top: `<path d="M${cx - 15} ${f(y)}L${cx - 17} ${f(y - 15)}L${cx - 8} ${f(y - 7)}L${cx} ${f(y - 19)}L${cx + 8} ${f(y - 7)}L${cx + 17} ${f(y - 15)}L${cx + 15} ${f(y)}Z" fill="${g.b}" ${st(g.line, 2.2)}/><circle cx="${cx}" cy="${f(y - 5.5)}" r="2.8" fill="#FF6B8B" ${st(g.line, 1.1)}/><circle cx="${cx - 9}" cy="${f(y - 3.4)}" r="1.8" fill="#6BC9FF"/><circle cx="${cx + 9}" cy="${f(y - 3.4)}" r="1.8" fill="#6BC9FF"/><circle cx="${cx - 17}" cy="${f(y - 15.6)}" r="2" fill="${g.l}" ${st(g.line, 1)}/><circle cx="${cx}" cy="${f(y - 19.6)}" r="2" fill="${g.l}" ${st(g.line, 1)}/><circle cx="${cx + 17}" cy="${f(y - 15.6)}" r="2" fill="${g.l}" ${st(g.line, 1)}/><path d="M${cx - 11} ${f(y - 9)}l2 -3" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>` }; },
    halo: C => { const { cx, T } = C; return { top: ring2(`M${cx - 16} ${f(T - 10)}A16 5 0 1 1 ${cx + 16} ${f(T - 10)}A16 5 0 1 1 ${cx - 16} ${f(T - 10)}`, GOLD.line, GOLD.b, 3.4) }; },
    lid: C => { const { cx, T, w, p } = C; return { top: `<rect x="${f(cx - w * .3)}" y="${f(T - 6)}" width="${f(w * .6)}" height="9" rx="4.5" fill="${p.d}" ${st(p.line, 2.3)}/><circle cx="${cx}" cy="${f(T - 9.5)}" r="4.2" fill="${p.d}" ${st(p.line, 2.1)}/><path d="M${f(cx - w * .24)} ${f(T - 3.4)}H${f(cx - w * .08)}" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>` }; },
    cap: C => { const { cx, T } = C; return { top: `<path d="M${cx - 18} ${f(T + 6)}Q${cx - 18} ${f(T - 13)} ${cx} ${f(T - 13)}Q${cx + 18} ${f(T - 13)} ${cx + 18} ${f(T + 6)}Z" fill="#3F5FD0" ${st('#22307A', 2.2)}/><path d="M${cx - 21} ${f(T + 6)}Q${cx} ${f(T + 1)} ${cx + 26} ${f(T + 7)}" fill="none" ${st('#22307A', 5)}/><circle cx="${cx}" cy="${f(T - 3)}" r="3.6" fill="${GOLD.b}" ${st(GOLD.line, 1.3)}/>` }; },
    spout: C => { const { cx, T } = C, x = cx - 22, W = d => `<path d="${d}" fill="none" stroke="#8FD0FF" stroke-width="3.6" stroke-linecap="round"/>`; return { back: W(`M${x} ${f(T + 8)}Q${x - 3} ${f(T - 4)} ${x - 11} ${f(T - 9)}`) + W(`M${x} ${f(T + 8)}Q${x} ${f(T - 4)} ${x - 2} ${f(T - 13)}`) + W(`M${x} ${f(T + 8)}Q${x + 3} ${f(T - 3)} ${x + 8} ${f(T - 8)}`) + `<circle cx="${x - 13}" cy="${f(T - 12)}" r="2.3" fill="#C9EBFF" ${st('#8FD0FF', 1)}/><circle cx="${x + 10}" cy="${f(T - 11)}" r="2" fill="#C9EBFF" ${st('#8FD0FF', 1)}/>` }; },
    flame: C => { const { cx, T, o } = C, k = o.flameK || 1; return { back: `<g transform="translate(${cx} ${f(T)}) scale(${k}) translate(${-cx} ${f(-T)})"><path d="M${cx - 11} ${f(T + 5)}Q${cx - 16} ${f(T - 8)} ${cx - 8} ${f(T - 16)}Q${cx - 6} ${f(T - 8)} ${cx - 2} ${f(T - 10)}Q${cx - 2} ${f(T - 22)} ${cx + 6} ${f(T - 26)}Q${cx + 4} ${f(T - 14)} ${cx + 10} ${f(T - 11)}Q${cx + 15} ${f(T - 6)} ${cx + 11} ${f(T + 5)}Z" fill="${GOLD.b}" ${st('#C9681F', 2.1)}/><path d="M${cx - 5} ${f(T + 5)}Q${cx - 5} ${f(T - 6)} ${cx + 2} ${f(T - 11)}Q${cx + 4} ${f(T - 2)} ${cx + 6} ${f(T + 5)}Z" fill="#FF9B4A"/></g>` }; },
    snow: C => { const { cx, T } = C; return { top: [[-11, 11], [0, 17], [11, 11]].map(([dx, hh]) => `<path d="M${cx + dx - 5} ${f(T + 4)}L${cx + dx} ${f(T - hh)}L${cx + dx + 5} ${f(T + 4)}Z" fill="#DDF6FF" ${st('#4E9DC4', 2)}/><path d="M${cx + dx} ${f(T - hh + 3)}L${cx + dx + 1.4} ${f(T + 1)}" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>`).join('') + `<path d="M${cx + 24} ${f(T - 14)}v8M${cx + 20.5} ${f(T - 12)}l7 4M${cx + 27.5} ${f(T - 12)}l-7 4" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><path d="M${cx + 24} ${f(T - 14)}v8M${cx + 20.5} ${f(T - 12)}l7 4M${cx + 27.5} ${f(T - 12)}l-7 4" stroke="#7CC3E6" stroke-width=".8" stroke-linecap="round"/>` }; },
    salt: C => { const { cx, T } = C, c = { b: '#FFFFFF', l: '#FFFFFF', d: '#DDE7F0' }; return { top: isoCube(cx - 14, T - 5, 8, c, '#6A8AA8') + isoCube(cx - 4, T - 10, 9, c, '#6A8AA8') + isoCube(cx + 7, T - 5, 7, c, '#6A8AA8') }; },
    antennae: C => { const { cx, T, p } = C; return { back: [-1, 1].map(q => `<path d="M${f(cx + q * 6)} ${f(T + 5)}Q${f(cx + q * 10)} ${f(T - 16)} ${f(cx + q * 26)} ${f(T - 22)}" fill="none" ${st(p.line, 4.4)}/><path d="M${f(cx + q * 6)} ${f(T + 5)}Q${f(cx + q * 10)} ${f(T - 16)} ${f(cx + q * 26)} ${f(T - 22)}" fill="none" ${st(p.d, 2)}/>`).join('') }; },
    hood: C => { const { cx, T, w, h, p } = C; return { back: `<path d="M${f(cx - w * .58)} ${f(T + h * .75)}C${f(cx - w * .8)} ${f(T + h * .1)} ${f(cx - w * .3)} ${f(T - h * .22)} ${cx} ${f(T - h * .22)}C${f(cx + w * .3)} ${f(T - h * .22)} ${f(cx + w * .8)} ${f(T + h * .1)} ${f(cx + w * .58)} ${f(T + h * .75)}Z" fill="${p.l}" ${st(p.line, 2.4)}/>` + [-1, 1].map(q => `<path d="M${f(cx + q * w * .5)} ${f(T + h * .02)}Q${f(cx + q * w * .3)} ${f(T + h * .14)} ${f(cx + q * w * .56)} ${f(T + h * .5)}" fill="none" ${st(p.d, 2.4)}/>`).join('') }; },
  };
  // 무늬 (몸 안에서 잘림)
  const PATS = {
    melon: C => { const { cx, T, yb, w } = C; let s = ''; for (let i = -3; i <= 3; i++) { const x = cx + i * w * .15; s += `<path d="M${f(x)} ${f(T - 2)}L${f(x + 3)} ${f(T + 9)}L${f(x - 2)} ${f(T + 19)}L${f(x + 3)} ${f(T + 30)}L${f(x - 2)} ${f(T + 42)}L${f(x + 3)} ${f(T + 54)}L${f(x - 1)} ${f(yb + 4)}" fill="none" stroke="#3E9A4E" stroke-width="3.2" stroke-linejoin="round" opacity=".42"/>`; } return { inner: s }; },
    spots: C => { const { cx, T, h, w } = C, c = '#4E4E66'; return { inner: `<path d="M${f(cx - w * .52)} ${f(T + h * .3)}Q${f(cx - w * .28)} ${f(T + h * .22)} ${f(cx - w * .3)} ${f(T + h * .46)}Q${f(cx - w * .4)} ${f(T + h * .58)} ${f(cx - w * .54)} ${f(T + h * .52)}Z" fill="${c}"/><path d="M${f(cx + w * .2)} ${f(T - 2)}Q${f(cx + w * .4)} ${f(T + h * .02)} ${f(cx + w * .36)} ${f(T + h * .16)}Q${f(cx + w * .24)} ${f(T + h * .2)} ${f(cx + w * .16)} ${f(T + h * .08)}Z" fill="${c}"/><path d="M${f(cx + w * .54)} ${f(T + h * .66)}Q${f(cx + w * .3)} ${f(T + h * .62)} ${f(cx + w * .32)} ${f(T + h * .82)}Q${f(cx + w * .42)} ${f(T + h * .95)} ${f(cx + w * .56)} ${f(T + h * .86)}Z" fill="${c}"/>` }; },
    stripes: C => { const { cx, T, h, w, o } = C, c = o.stripeC || C.p.d; let s = ''; for (const q of [-1, 1]) for (let i = 0; i < 3; i++) { const y = T + h * (.28 + i * .2); s += `<path d="M${f(cx + q * w * .56)} ${f(y - 3.4)}L${f(cx + q * w * .33)} ${f(y + .6)}L${f(cx + q * w * .56)} ${f(y + 4)}Z" fill="${c}" opacity=".8"/>`; } return { inner: s }; },
    split: C => { const { cx, T, yb } = C; return { inner: `<rect x="${cx - 60}" y="${T - 10}" width="60" height="${yb - T + 20}" fill="#9EC9FF" opacity=".5"/>` }; },
    dots: C => { const { cx, T, h, w, p } = C; return { inner: [[-.28, .32], [.3, .44], [-.2, .84], [.25, .8], [.05, .16]].map(([x, y]) => `<circle cx="${f(cx + w * x)}" cy="${f(T + h * y)}" r="3" fill="#FFE066" ${st(p.line, .9)}/>`).join('') }; },
    bands: C => { const { cx, T, h, w, p } = C; return { inner: [.3, .56, .8].map(y => `<path d="M${f(cx - w * .6)} ${f(T + h * y)}Q${cx} ${f(T + h * y + 4)} ${f(cx + w * .6)} ${f(T + h * y)}" fill="none" stroke="${p.d}" stroke-width="2.4" opacity=".8"/>`).join('') }; },
    cracks: C => { const { cx, T, h, w, p } = C; return { inner: `<path d="M${f(cx - w * .42)} ${f(T + h * .2)}l6 4 -2 6 5 3M${f(cx + w * .3)} ${f(T + h * .14)}l-4 6 4 4M${f(cx + w * .38)} ${f(T + h * .76)}l-6 3 1 6" fill="none" ${st(p.d, 1.8)}/><circle cx="${f(cx - w * .3)}" cy="${f(T + h * .86)}" r="3" fill="${p.d}" opacity=".6"/><circle cx="${f(cx + w * .16)}" cy="${f(T + h * .12)}" r="2.2" fill="${p.d}" opacity=".6"/>` }; },
    scales: C => { const { cx, T, h, w, p } = C; let s = ''; for (let r = 0; r < 3; r++) for (let i = -2; i <= 2; i++) { const x = cx + i * 8 + (r % 2) * 4, y = T + h * (.62 + r * .12); s += `<path d="M${f(x - 3.6)} ${f(y)}Q${f(x)} ${f(y + 3.6)} ${f(x + 3.6)} ${f(y)}" fill="none" stroke="${p.d}" stroke-width="1.5" opacity=".7"/>`; } return { inner: s }; },
  };
  function BELLY(C) {
    const { o, cx, T, h, w, p, u } = C, b = o.belly, y = T + h * (b.y ?? .78), rx = w * (b.rx ?? .3), ry = h * (b.ry ?? .22);
    let s = '', defs = '';
    if (b.rim) s += `<ellipse cx="${cx}" cy="${f(y)}" rx="${f(rx + 2.6)}" ry="${f(ry + 2.6)}" fill="${b.rim}"/>`;
    if (b.quad) { const r = w * (b.r ?? .135), Q = (a, c) => `<path d="M${cx} ${f(y)}L${f(cx + r * Math.cos(a))} ${f(y + r * Math.sin(a))}A${f(r)} ${f(r)} 0 0 0 ${f(cx + r * Math.cos(a - Math.PI / 2))} ${f(y + r * Math.sin(a - Math.PI / 2))}Z" fill="${c}"/>`; s += Q(0, '#FFB7C9') + Q(-Math.PI / 2, '#A9E9CF') + Q(Math.PI, '#A9D0FF') + Q(Math.PI / 2, '#D6C6FF') + `<circle cx="${cx}" cy="${f(y)}" r="${f(r)}" fill="none" ${st(p.line, 1.6)}/><path d="M${f(cx - r - 3)} ${f(y)}H${f(cx + r + 3)}M${cx} ${f(y - r - 3)}V${f(y + r + 3)}" ${st(p.line, 1.6)}/>`; return { inner: s }; }
    s += `<ellipse cx="${cx}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${b.c || p.l}"/>`;
    if (b.seeds) [[-.42, -.2], [0, -.34], [.42, -.2], [-.2, .2], [.2, .2], [0, .52], [-.6, .26], [.6, .26]].slice(0, b.seeds).forEach(([dx, dy]) => (s += `<ellipse cx="${f(cx + rx * dx)}" cy="${f(y + ry * dy)}" rx="1.6" ry="2.5" fill="${EYE}"/>`));
    if (b.grid) s += `<path d="M${f(cx - 8)} ${f(y - ry * .8)}V${f(y + ry * .8)}M${f(cx + 8)} ${f(y - ry * .8)}V${f(y + ry * .8)}M${f(cx - rx * .8)} ${f(y - 5)}H${f(cx + rx * .8)}M${f(cx - rx * .8)} ${f(y + 5)}H${f(cx + rx * .8)}" stroke="${p.d}" stroke-width="1.2" opacity=".8"/><path d="M${f(cx - rx * .9)} ${f(y)}H${f(cx + rx * .9)}M${cx} ${f(y - ry * .9)}V${f(y + ry * .9)}" ${st(p.line, 1.5)}/><circle cx="${f(cx + 8)}" cy="${f(y - 5)}" r="2.6" fill="#FFE066" ${st(p.line, 1.2)}/>`;
    if (b.graph) { const ox = cx - rx * .55, oy = y + ry * .5; s += `<path d="M${f(ox - 3)} ${f(oy)}H${f(cx + rx * .7)}M${f(ox)} ${f(oy + 3)}V${f(y - ry * .7)}" ${st(p.line, 1.5)}/><path d="M${f(ox)} ${f(oy)}L${f(cx + rx * .5)} ${f(y - ry * .55)}" ${st('#2F9A4C', 2.2)}/><circle cx="${f(ox)}" cy="${f(oy)}" r="1.8" fill="${p.line}"/><circle cx="${f(cx + rx * .5)}" cy="${f(y - ry * .55)}" r="2.2" fill="#FFE066" ${st(p.line, 1)}/>`; }
    if (b.lines) for (let i = -1; i <= 1; i++) s += `<path d="M${f(cx - rx * .75)} ${f(y + i * ry * .45)}Q${cx} ${f(y + i * ry * .45 + 3)} ${f(cx + rx * .75)} ${f(y + i * ry * .45)}" fill="none" stroke="${b.lc || p.d}" stroke-width="1.6" opacity=".7"/>`;
    if (b.rainbow) { defs += `<clipPath id="${u}r"><ellipse cx="${cx}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}"/></clipPath>`; s += `<g clip-path="url(#${u}r)" opacity=".75">` + ['#FF9AA8', '#FFC48A', '#FFE58A', '#A8E8A0', '#9CCBFF', '#C8B4FF'].map((c, i) => `<rect x="${f(cx - rx)}" y="${f(y - ry + i * ry / 3)}" width="${f(rx * 2)}" height="${f(ry / 3 + .4)}" fill="${c}"/>`).join('') + `</g>`; }
    return { inner: s, defs };
  }
  function MARK(C, m) { // 수학 기호 무늬
    const { cx, T, h, w, p } = C, x = cx + w * (m.x || 0), y = T + h * (m.y ?? .22), s = m.s || 4.6, c = m.c || '#fff', lc = m.lc || p.line, t = m.t;
    const bar = d => ring2(d, lc, c, s * .62).replace(/stroke-width="([\d.]+)"/, (q, v) => `stroke-width="${f(s * .62 + 2.6)}"`);
    const H = `M${f(x - s)} ${f(y)}H${f(x + s)}`, V = `M${f(x)} ${f(y - s)}V${f(y + s)}`;
    let o;
    if (t === '+') o = bar(H + V);
    else if (t === '−') o = bar(H);
    else if (t === '×') o = bar(`M${f(x - s * .75)} ${f(y - s * .75)}L${f(x + s * .75)} ${f(y + s * .75)}M${f(x + s * .75)} ${f(y - s * .75)}L${f(x - s * .75)} ${f(y + s * .75)}`);
    else if (t === '÷') o = bar(H) + [-1, 1].map(k => `<circle cx="${f(x)}" cy="${f(y + k * s * .8)}" r="${f(s * .3)}" fill="${c}" ${st(lc, 1.2)}/>`).join('');
    else if (t === '=') o = bar(`M${f(x - s)} ${f(y - s * .45)}H${f(x + s)}M${f(x - s)} ${f(y + s * .45)}H${f(x + s)}`);
    else if (t === '≡') o = bar(`M${f(x - s)} ${f(y - s * .7)}H${f(x + s)}M${f(x - s)} ${f(y)}H${f(x + s)}M${f(x - s)} ${f(y + s * .7)}H${f(x + s)}`);
    else if (t === '| |') o = bar(`M${f(x - s * .7)} ${f(y - s)}V${f(y + s)}M${f(x + s * .7)} ${f(y - s)}V${f(y + s)}`);
    else if (t === '0') o = `<circle cx="${f(x)}" cy="${f(y)}" r="${f(s * .8)}" fill="none" stroke="${lc}" stroke-width="${f(s * .5 + 2.4)}"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(s * .8)}" fill="none" stroke="${c}" stroke-width="${f(s * .5)}"/>`;
    else if (t === '→') o = bar(`M${f(x - s)} ${f(y)}H${f(x + s)}M${f(x + s * .3)} ${f(y - s * .6)}L${f(x + s)} ${f(y)}L${f(x + s * .3)} ${f(y + s * .6)}`);
    else if (t === '✓') o = bar(`M${f(x - s * .8)} ${f(y)}L${f(x - s * .2)} ${f(y + s * .6)}L${f(x + s)} ${f(y - s * .7)}`);
    else o = txt(x, y, t, s * 2, c, lc, 2.4);
    return { [m.layer || 'inner']: o };
  }
  const badge = (C, b) => { const { cx, T, h, p } = C, y = T + h * (b.y ?? .8), L = [...b.t].length, fs = b.fs || (L <= 2 ? 9.5 : L <= 3 ? 8 : 6.6), wd = Math.max(16, L * fs * .62 + 9); return `<rect x="${f(cx - wd / 2)}" y="${f(y - 7.2)}" width="${f(wd)}" height="14.4" rx="${b.sq ? 2.6 : 7.2}" fill="${b.c || '#fff'}" ${st(p.line, 1.6)}/>` + txt(cx, y + .4, b.t, fs, EYE); };
  // 손에 든 것 (팔 포함)
  const HOLD = {
    banana: C => { const { p, cx, T, h, w } = C, x = cx + w * .42, y = T + h * .6; return { front: arm(p, cx - w * .45, T + h * .68, 26) + `<g transform="translate(${f(x)} ${f(y)}) rotate(-18)"><path d="M-6 -9Q-10 4 0 9Q9 11 11 4Q2 6 -1 1Q-3 -3 -2 -9Z" fill="#FFE066" ${st('#B5861C', 1.8)}/><path d="M-4 -9l1 -3" ${st('#8A6A1C', 2.4)}/></g>` + arm(p, x - 2, y + 6, -30) }; },
    bananas: C => { const { p, cx, T, h, w } = C, x = cx + w * .42, y = T + h * .58; let s = ''; [-22, 0, 22].forEach(r => (s += `<g transform="translate(${f(x)} ${f(y)}) rotate(${r - 10})"><path d="M-3 -12Q-8 2 0 8Q7 10 9 4Q2 4 0 0Q-1 -5 1 -12Z" fill="#FFE066" ${st('#B5861C', 1.6)}/></g>`)); return { front: arm(p, cx - w * .45, T + h * .68, 26) + s + `<circle cx="${f(x - 1)}" cy="${f(y - 11)}" r="2.4" fill="#8A6A1C"/>` + arm(p, x - 3, y + 8, -30) }; },
    clam: C => { const { p, cx, T, h, w, o } = C, x = cx, y = T + h * .84; return { front: `<path d="M${f(x - 11)} ${f(y + 3)}Q${f(x - 12)} ${f(y - 10)} ${f(x)} ${f(y - 11)}Q${f(x + 12)} ${f(y - 10)} ${f(x + 11)} ${f(y + 3)}Q${f(x)} ${f(y + 7)} ${f(x - 11)} ${f(y + 3)}Z" fill="#FFC7D6" ${st('#B24C6E', 1.8)}/>` + [-6, -2, 2, 6].map(dx => `<path d="M${f(x + dx * .4)} ${f(y - 9)}L${f(x + dx * 1.3)} ${f(y + 3)}" stroke="#F49BB4" stroke-width="1.3"/>`).join('') + txt(x, y - 2.6, o.clamT || 'x', 9, '#B24C6E') + arm(p, x - 12.5, y - 2, -30) + arm(p, x + 12.5, y - 2, 30) }; },
    coin: C => { const { p, cx, T, h, w } = C, x = cx + w * .5 + 6, y = T + h * .38; return { front: `<circle cx="${f(x)}" cy="${f(y - 15)}" r="7.4" fill="${GOLD.b}" ${st(GOLD.line, 1.8)}/><circle cx="${f(x)}" cy="${f(y - 15)}" r="5" fill="none" stroke="${GOLD.l}" stroke-width="1.2"/>` + txt(x, y - 14.6, '₩', 8, GOLD.line) }; },
    tag: C => { const { cx, T, h, w } = C, x = cx + w * .5 + 8, y = T + h * .38; return { front: `<path d="M${f(x - 2)} ${f(y - 8)}L${f(x + 4)} ${f(y - 16)}" ${st('#B5861C', 1.4)}/><path d="M${f(x - 2)} ${f(y - 30)}H${f(x + 12)}L${f(x + 16)} ${f(y - 24)}L${f(x + 12)} ${f(y - 18)}H${f(x - 2)}Z" fill="#FFF8E6" ${st('#B5861C', 1.6)}/><circle cx="${f(x + 12)}" cy="${f(y - 24)}" r="1.3" fill="#B5861C"/>` + txt(x + 4.6, y - 23.6, '₩+', 6.8, '#C2410C') }; },
    scepter: C => { const { p, cx, T, h, w } = C, x = cx + w * .5, y = T + h * .5; return { front: `<path d="M${f(x)} ${f(y + 24)}L${f(x + 4)} ${f(y - 16)}" ${st(GOLD.line, 5.6)}/><path d="M${f(x)} ${f(y + 24)}L${f(x + 4)} ${f(y - 16)}" ${st(GOLD.b, 2.6)}/><circle cx="${f(x + 4.6)}" cy="${f(y - 22)}" r="8" fill="#FFF4D0" ${st(GOLD.line, 2)}/>` + txt(x + 4.6, y - 21.6, '∝', 10, '#2A3FB8') + arm(p, x - 1, y + 8, -24) + arm(p, cx - w * .45, T + h * .68, 26) }; },
  };

  function build(o, u) {
    const p = o.pal, boss = !!o.boss, B = SHAPES[o.shape || 'round'](o.w || 76, o.h || 66, o.yb || 104);
    const { T, cx, yb, w, h } = B;
    const myDef = { muzzle: 13, dog: 13, snout: 13.5 }[o.mouth] ?? 8.2;
    const E = { y: T + h * (o.ey ?? .52), dx: w * (o.edx ?? .18) }; E.m = E.y + (o.my ?? myDef);
    const C = { o, p, B, T, cx, yb, w, h, E, u, boss }, R = { back: '', inner: '', front: '', face: '', top: '', defs: '' };
    const add = r => { if (r) for (const k in r) R[k] += r[k]; };
    if (o.aura) R.back += `<g class="mo-a"><circle cx="${cx}" cy="${f(T + h * .5)}" r="${f(Math.min(w * .62, 52))}" fill="${o.aura}" opacity=".35"/><circle cx="${cx}" cy="${f(T + h * .5)}" r="${f(Math.min(w * .5, 43))}" fill="${o.aura}" opacity=".45"/></g>`;
    if (o.pre) add(o.pre(C));
    if (o.wings) add(WINGS[o.wings](C));
    if (o.tail) add(TAILS[o.tail](C));
    if (o.ears) add(EARS[o.ears](C));
    for (const hd of [].concat(o.head || [])) { const r = HEADS[hd](C); if (r.back) R.back += r.back; }
    if (o.pat) for (const pt of [].concat(o.pat)) add(PATS[pt](C));
    if (o.mask) { const mc = o.mask.c; R.inner += o.mask.kind === 'oval' ? `<ellipse cx="${cx}" cy="${f(E.m - 1)}" rx="${f(w * .3)}" ry="${f(h * .25)}" fill="${mc}"/>` : `<ellipse cx="${f(cx - E.dx)}" cy="${f(E.y - 1)}" rx="${f(w * .19)}" ry="${f(h * .19)}" fill="${mc}"/><ellipse cx="${f(cx + E.dx)}" cy="${f(E.y - 1)}" rx="${f(w * .19)}" ry="${f(h * .19)}" fill="${mc}"/><ellipse cx="${cx}" cy="${f(E.m + 1)}" rx="${f(w * .27)}" ry="${f(h * .17)}" fill="${mc}"/>`; }
    if (o.belly) add(BELLY(C));
    if (o.label) { const lw = Math.max(22, [...o.label].length * 5.6 + 8), ly = T + h * .8; R.inner += `<rect x="${f(cx - lw / 2)}" y="${f(ly - 7.5)}" width="${f(lw)}" height="15" rx="2.4" fill="#FFF8E8" ${st(p.line, 1.5)}/>` + txt(cx, ly + .4, o.label, o.label.length > 3 ? 8 : 10, EYE); }
    for (const m of o.marks || []) add(MARK(C, m));
    if (o.fx) add(o.fx(C));
    const body = bodyOf(B, p, u, R.inner, o.gloss === false ? null : [cx - w * .25, T + h * .22]);
    if (o.feet !== 'none') add(FEET[o.feet || 'nub'](C));
    if (o.arms !== 'none' && !['banana', 'bananas', 'clam', 'scepter'].includes(o.hold)) add(ARMS[o.arms || 'nub'](C));
    if (o.hold) add(HOLD[o.hold](C));
    R.face += blush(cx, E.y + (o.bly ?? 7.2), w * (o.bldx ?? .31)) + (o.eyes === 'glow' ? glowEyes(cx, E.y, E.dx) : eyes(cx, E.y, E.dx));
    if ((boss && !o.noBrow) || o.brows) R.face += browsA(cx, E.y, E.dx);
    R.face += MOUTHS[o.mouth || 'smile'](C);
    if (o.whisk) R.face += whiskers(C);
    if (o.post) add(o.post(C));
    for (const hd of [].concat(o.head || [])) { const r = HEADS[hd](C); if (r.top) R.top += r.top; if (r.front) R.front += r.front; }
    if (o.badge) R.top += badge(C, o.badge);
    for (const m of o.topMarks || []) R.top += MARK(C, { ...m, layer: 'top' }).top;
    if (boss || o.spark) { const k = Array.isArray(o.spark) ? o.spark : [cx - w * .62, T + h * .1, cx + w * .6, T - h * .02]; R.top += `<g class="mo-a">${spark(f(k[0]), f(k[1]), 4.6) + spark(f(k[2]), f(k[3]), 3.4, '#fff')}</g>`; }
    return { defs: defsOf(B, p, u) + R.defs, back: R.back, body, front: R.front, face: R.face, top: R.top, sw: w * .42 };
  }

  // ── 지역 몬스터마다 특별한 부분 ──
  const FX = {
    scarf: c => C => { const { cx, T, h, w, p } = C, y = T + h * .66; return { inner: `<path d="M${f(cx - w * .6)} ${f(y - 2)}Q${cx} ${f(y + 6)} ${f(cx + w * .6)} ${f(y - 2)}V${f(y + 4.6)}Q${cx} ${f(y + 12.6)} ${f(cx - w * .6)} ${f(y + 4.6)}Z" fill="${c}" ${st(p.line, 1.6)}/>`, front: `<path d="M${f(cx + w * .18)} ${f(y + 6)}l4 10 6 -3 -3 -9z" fill="${c}" ${st(p.line, 1.6)}/>` }; },
    bell: C => { const { cx, T, h, w, p } = C, y = T + h * .87; return { inner: `<path d="M${f(cx - w * .6)} ${f(y - 4)}Q${cx} ${f(y + 3)} ${f(cx + w * .6)} ${f(y - 4)}V${f(y + 1)}Q${cx} ${f(y + 8)} ${f(cx - w * .6)} ${f(y + 1)}Z" fill="#F06A7A" ${st(p.line, 1.5)}/>`, front: `<path d="M${f(cx - 5.4)} ${f(y + 9)}Q${f(cx - 6)} ${f(y)} ${cx} ${f(y - .5)}Q${f(cx + 6)} ${f(y)} ${f(cx + 5.4)} ${f(y + 9)}Z" fill="${GOLD.b}" ${st(GOLD.line, 1.6)}/>` + txt(cx, y + 4.8, '1', 6.6, GOLD.line) }; },
    tusks: C => ({ face: [-1, 1].map(k => `<path d="M${f(C.cx + k * 6.5)} ${f(C.E.m + 9.6)}l${k * 1.2} 4.4 ${k * 2.6} -4z" fill="#fff" ${st(EYE, 1)}/>`).join('') }),
    tentacles: C => { const { cx, yb, p } = C, signs = ['+', '−', '×', '÷'], pos = [[-30, 10, -44, 2], [-11, 14, -18, 12], [11, 14, 18, 12], [30, 10, 44, 2]]; let back = '', front = ''; [[-20, -38], [20, 38]].forEach(([a, b]) => (back += tube(`M${f(cx + a)} ${yb - 4}Q${f(cx + a * 1.4)} ${yb + 10} ${f(cx + b)} ${yb + 8}`, p, 7, p.d))); pos.forEach(([x0, dy, x1, dy1], i) => { front += tube(`M${f(cx + x0)} ${yb - 6}Q${f(cx + x0 * 1.1)} ${f(yb + dy)} ${f(cx + x1)} ${f(yb + dy1)}`, p, 7); front += `<circle cx="${f(cx + x1)}" cy="${f(yb + dy1 - 1)}" r="6.4" fill="#fff" ${st(p.line, 1.8)}/>` + MARK({ cx: cx + x1, T: yb + dy1 - 1, h: 1, w: 1, p }, { t: signs[i], y: 0, s: 3.2, c: ['#FF6B8B', '#4D9BFF', '#F3A93B', '#2FB57A'][i], lc: p.line }).inner; }); return { back, front }; },
    shell: k => C => { const { cx, T, h, w, yb } = C, sh = { b: '#86D3A0', l: '#CDF3DA', line: '#2F7A4A' }; const top = T - h * .34; let s = `<path d="M${f(cx - w * .62)} ${f(yb - 8)}C${f(cx - w * .66)} ${f(top + 10)} ${f(cx - w * .3)} ${f(top)} ${cx} ${f(top)}C${f(cx + w * .3)} ${f(top)} ${f(cx + w * .66)} ${f(top + 10)} ${f(cx + w * .62)} ${f(yb - 8)}Q${f(cx + w * .6)} ${yb - 1} ${f(cx + w * .42)} ${yb - 1}H${f(cx - w * .42)}Q${f(cx - w * .6)} ${yb - 1} ${f(cx - w * .62)} ${f(yb - 8)}Z" fill="${sh.b}" ${st(sh.line, 2.5)}/><path d="M${f(cx - w * .5)} ${f(yb - 14)}C${f(cx - w * .52)} ${f(top + 14)} ${f(cx - w * .24)} ${f(top + 6)} ${cx} ${f(top + 6)}C${f(cx + w * .24)} ${f(top + 6)} ${f(cx + w * .52)} ${f(top + 14)} ${f(cx + w * .5)} ${f(yb - 14)}" fill="none" stroke="${sh.l}" stroke-width="2.4"/>`; s += MARK({ cx, T: top + 13, h: 1, w: 1, p: { line: sh.line } }, { t: k, y: 0, s: 5.4, c: '#F4FFF7', lc: sh.line }).inner; return { back: s }; },
    mane: C => { const { cx, T, h, w } = C, oy = T + h * .46, R = w * .5, r = R * .3, n = 12, c = '#F6A55A'; let o1 = '', o2 = ''; for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n, x = cx + R * Math.cos(a), y = oy + R * Math.sin(a); o1 += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${c}" ${st('#9A5A16', 2.4)}/>`; o2 += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r - 1.3)}" fill="${c}"/>`; } return { back: o1 + o2 + `<circle cx="${cx}" cy="${f(oy)}" r="${f(R)}" fill="${c}"/><circle cx="${cx}" cy="${f(oy)}" r="${f(R * .84)}" fill="#FFC985"/>` }; },
    cape: C => { const { cx, T, h, w, yb } = C, c = '#EE5A6A'; return { back: `<path d="M${f(cx - w * .4)} ${f(T + h * .2)}Q${f(cx - w * .66)} ${f(T + h * .6)} ${f(cx - w * .7)} ${yb + 2}H${f(cx + w * .7)}Q${f(cx + w * .66)} ${f(T + h * .6)} ${f(cx + w * .4)} ${f(T + h * .2)}Z" fill="${c}" ${st('#8E2433', 2.4)}/><path d="M${f(cx - w * .7)} ${yb}H${f(cx + w * .7)}" stroke="#fff" stroke-width="4" stroke-linecap="round"/>` + [-.62, -.5, .5, .62].map(x => `<circle cx="${f(cx + w * x)}" cy="${yb}" r="1.3" fill="${EYE}"/>`).join('') }; },
    sealTail: C => { const { cx, yb, w, p } = C; return { back: [-1, 1].map(q => `<ellipse cx="${f(cx + q * w * .34)}" cy="${yb - 2}" rx="9" ry="4.6" transform="rotate(${q * 24} ${f(cx + q * w * .34)} ${yb - 2})" fill="${p.d}" ${st(p.line, 2.2)}/>`).join('') }; },
    coil: C => { const { cx, yb, p } = C, y = yb + 5; const back = ring2(`M${cx - 36} ${y}A36 10 0 0 1 ${cx + 36} ${y}`, p.line, p.d, 11) + tube(`M${cx + 34} ${y + 2}Q${cx + 50} ${y - 2} ${cx + 48} ${y - 16}`, p, 6, p.b); const front = ring2(`M${cx - 36} ${y}A36 10 0 0 0 ${cx + 36} ${y}`, p.line, p.b, 11) + `<path d="M${cx - 22} ${y + 8}Q${cx - 8} ${y + 11} ${cx + 6} ${y + 10}" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>`; return { back, front }; },
    star7: C => { const { cx, T, h } = C, y = T + h * .82, R = 8.4, r = 3.6; let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r : R; d += (i ? 'L' : 'M') + P2([cx + rr * Math.cos(a), y + rr * Math.sin(a)]); } return { inner: `<path d="${d}Z" fill="${GOLD.b}" ${st(GOLD.line, 1.6)}/>` + txt(cx, y + .6, '7', 7.4, GOLD.line) }; },
    speed: C => { const { cx, T, h, w } = C; return { back: [.3, .5, .7].map((y, i) => `<path d="M${f(cx - w * .62 - i * 3)} ${f(T + h * y)}h${-10 + i * 3}" stroke="#9CC3FF" stroke-width="3" stroke-linecap="round"/>`).join('') }; },
  };

  // 숙제 몬스터의 귀·연필 가시·햇살
  FX.bunny = C => { const { p, cx, T, w } = C; return { back: [-1, 1].map(q => { const x = f(cx + q * w * .2), y = f(T - 9), r = `rotate(${q * 11} ${x} ${T})`; return `<ellipse cx="${x}" cy="${y}" rx="8.4" ry="20" transform="${r}" fill="${p.b}" ${st(p.line, 2.4)}/><ellipse cx="${x}" cy="${f(T - 8)}" rx="4" ry="13.5" transform="${r}" fill="${p.in}"/>`; }).join('') }; };
  FX.stampBelly = C => { const { cx, T, h } = C, y = T + h * .82; return { inner: `<circle cx="${cx}" cy="${f(y)}" r="9.4" fill="#fff" ${st('#E5484D', 2)}/>` + txt(cx, y + .5, '참', 10.5, '#E5484D') }; };
  FX.pencils = C => { const { cx, T, h, w } = C, oy = T + h * .55, c = ['#FF8FA3', '#FFD45F', '#8FD694', '#8FC1FF', '#C3A8FF', '#FFB066', '#7FD8D0']; return { back: [-72, -48, -24, 0, 24, 48, 72].map((a, i) => { const y = f(oy - w * .5 - 15); return `<g transform="rotate(${a} ${cx} ${f(oy)})"><rect x="${cx - 5}" y="${f(+y + 9)}" width="10" height="28" fill="${c[i]}" ${st('#5C3A22', 2)}/><path d="M${cx - 5} ${f(+y + 9)}L${cx} ${y}L${cx + 5} ${f(+y + 9)}Z" fill="#FFE9CC" ${st('#5C3A22', 2)}/><circle cx="${cx}" cy="${f(+y + 1.6)}" r="1.7" fill="#5C3A22"/></g>`; }).join('') }; };
  FX.rays = C => { const { cx, T, h, w } = C, oy = T + h * .52; let s = ''; for (let i = 0; i < 12; i++) s += `<path d="M${cx - 6.5} ${f(oy - w * .46)}Q${cx} ${f(oy - w * .46 - (i % 2 ? 15 : 21))} ${cx + 6.5} ${f(oy - w * .46)}Z" transform="rotate(${i * 30} ${cx} ${f(oy)})" fill="${i % 2 ? '#FFB45F' : '#FFD45F'}" ${st('#B5701C', 2.1)}/>`; return { back: s }; };

  // ── 던전 전용 몬스터 9종의 특별한 부분 ──
  const petal = (x, y, len, wd, ang, fill, line, lw = 2.2) => `<path d="M${f(x)} ${f(y)}C${f(x - wd)} ${f(y - len * .36)} ${f(x - wd * .8)} ${f(y - len * .74)} ${f(x)} ${f(y - len)}C${f(x + wd * .8)} ${f(y - len * .74)} ${f(x + wd)} ${f(y - len * .36)} ${f(x)} ${f(y)}Z" transform="rotate(${ang} ${f(x)} ${f(y)})" fill="${fill}" ${st(line, lw)}/>`;
  // 소인수사슴: 뿔이 60의 소인수분해 나무 (60 = 4×15 = 2×2×3×5)
  FX.antler = C => {
    const { p, cx, T, w, h } = C, L = '#5E3A1C', node = (x, y, t, c, r) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${c}" ${st(L, 2)}/>` + txt(x, y + .4, t, t.length > 1 ? 7.6 : 9, L);
    let back = '', nd = '';
    for (const q of [-1, 1]) {
      const x = cx + q * w * .52, y = T + h * .27, m = [cx + q * 18, T - 8], a = [cx + q * 31, T - 26], b = [cx + q * 12.5, T - 27.5];
      back += `<g transform="rotate(${q * 24} ${f(x)} ${f(y)})"><ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(w * .155)}" ry="${f(w * .092)}" fill="${p.b}" ${st(p.line, 2.4)}/><ellipse cx="${f(x + q * 1.6)}" cy="${f(y)}" rx="${f(w * .092)}" ry="${f(w * .048)}" fill="${p.in}"/></g>`;
      back += ring2(`M${f(cx + q * 11)} ${f(T + 6)}L${P2(m)}L${P2(a)}M${P2(m)}L${P2(b)}`, L, '#9C6A3A', 4);
      nd += q < 0 ? node(...m, '4', '#FFE9CC', 6.2) + node(...a, '2', '#FFC94D', 6.6) + node(...b, '2', '#FFC94D', 6.6) : node(...m, '15', '#FFE9CC', 6.8) + node(...a, '5', '#9CC6FF', 6.6) + node(...b, '3', '#9BE0A0', 6.6);
    }
    const sp = [[-.32, .3], [-.2, .15], [.24, .17], [.36, .33], [-.4, .5], [.42, .52], [-.27, .44], [.3, .46]].map(([a, b]) => `<ellipse cx="${f(cx + w * a)}" cy="${f(T + h * b)}" rx="2.6" ry="2" fill="#FFF6E8" opacity=".9"/>`).join('');
    return { back: back + nd, inner: sp + `<circle cx="${cx}" cy="${f(T + h * .185)}" r="8" fill="#FFF3E0" ${st(p.line, 1.8)}/>` + txt(cx, T + h * .185 + .4, '60', 8.6, p.line) };
  };
  // 공약수련: 배에서 겹치는 두 꽃잎이 공약수
  FX.lily = C => {
    const { cx, T, yb, p } = C, L = p.line, by = yb - 22, col = ['#FFC2DA', '#CFDBFF', '#FFC2DA', '#CFDBFF', '#FFC2DA', '#E7CCFF'];
    let back = `<path d="M${cx - 45} ${yb + 1}C${cx - 45} ${yb - 7} ${cx - 20} ${yb - 9} ${cx} ${yb - 9}C${cx + 14} ${yb - 9} ${cx + 28} ${yb - 8} ${cx + 38} ${yb - 5}L${cx + 24} ${yb}L${cx + 47} ${yb + 2}C${cx + 42} ${yb + 8} ${cx + 20} ${yb + 9} ${cx} ${yb + 9}C${cx - 22} ${yb + 9} ${cx - 45} ${yb + 8} ${cx - 45} ${yb + 1}Z" fill="#8ADB8C" ${st('#2F7A3E', 2.4)}/><path d="M${cx - 38} ${yb + 1}Q${cx - 30} ${yb + 6} ${cx - 12} ${yb + 6}" fill="none" stroke="#D2F5CF" stroke-width="1.8" stroke-linecap="round"/>`;
    [104, 82, 60, 39, 20].forEach((a, i) => (back += petal(cx, by, 45 + i * 1.6, 13, -a, col[i], L) + petal(cx, by, 45 + i * 1.6, 13, a, col[(i + 1) % 5], L)));
    back += petal(cx, by, 55, 14, 0, col[5], L);
    const y = yb - 13, r = 8.4, X = 4.8, s = f(Math.sqrt(r * r - X * X));
    const venn = `<circle cx="${cx - X}" cy="${y}" r="${r}" fill="#FF9EC4" ${st(L, 1.6)}/><circle cx="${cx + X}" cy="${y}" r="${r}" fill="#A9C2FF" ${st(L, 1.6)}/><path d="M${cx} ${f(y - s)}A${r} ${r} 0 0 1 ${cx} ${f(y + +s)}A${r} ${r} 0 0 1 ${cx} ${f(y - s)}Z" fill="#FFE27A" ${st(L, 1.6)}/>`;
    const front = petal(cx - 17, yb + 5, 27, 11, -40, '#FFC2DA', L, 2.1) + petal(cx + 17, yb + 5, 27, 11, 40, '#CFDBFF', L, 2.1) + petal(cx - 13, yb + 5, 18, 8.5, -16, '#E9ECFF', L, 2.1) + petal(cx + 13, yb + 5, 18, 8.5, 16, '#FFD9E8', L, 2.1);
    return { back, inner: venn, front };
  };
  // 수직선인장: 두 팔이 수직선, 배꼽이 원점
  FX.axisArms = C => {
    const { cx, T, h, w, p } = C, y = T + h * .56, a = '#4FAF7C';
    let back = '', top = '';
    for (const q of [-1, 1]) {
      back += `<rect x="${f(q < 0 ? cx - 45 : cx + 14)}" y="${f(y - 6)}" width="31" height="12" fill="#A9EBC6" ${st(p.line, 2.3)}/><path d="M${f(cx + q * 44)} ${f(y - 11)}L${f(cx + q * 58)} ${f(y)}L${f(cx + q * 44)} ${f(y + 11)}Z" fill="${a}" ${st(p.line, 2.3)}/>`;
      for (const [n, x] of [[1, 29.5], [2, 39]]) back += `<path d="M${f(cx + q * x)} ${f(y - 6)}V${f(y + 6)}" ${st(p.line, 2)}/>` + txt(cx + q * (n === 2 ? 43.5 : 31), y + 13.5, (q < 0 ? '−' : '') + n, 8, p.line, '#fff', 2.6);
    }
    const rib = [-.3, -.12, .12, .3].map(k => `<path d="M${f(cx + w * k)} ${f(T + 4)}Q${f(cx + w * k * 1.35)} ${f(T + h * .5)} ${f(cx + w * k)} ${f(T + h)}" fill="none" stroke="#3E9A66" stroke-width="1.8" opacity=".4"/>`).join('');
    const th = [[-.36, .3], [.36, .26], [-.4, .62], [.4, .84], [-.3, .9], [.12, .16]].map(([a, b]) => `<path d="M${f(cx + w * a - 1.6)} ${f(T + h * b)}l3.2 -2" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/>`).join('');
    top += `<path d="M${f(cx - 19)} ${f(T + 16)}C${f(cx - 22)} ${f(T + 2)} ${f(cx - 12)} ${f(T - 6)} ${cx} ${f(T - 6)}C${f(cx + 12)} ${f(T - 6)} ${f(cx + 22)} ${f(T + 2)} ${f(cx + 19)} ${f(T + 16)}Q${f(cx + 14.5)} ${f(T + 19)} ${f(cx + 11.5)} ${f(T + 13.5)}Q${f(cx + 7)} ${f(T + 19)} ${f(cx + 3)} ${f(T + 14)}Q${f(cx - 1.5)} ${f(T + 20)} ${f(cx - 6)} ${f(T + 14)}Q${f(cx - 10)} ${f(T + 19)} ${f(cx - 12.5)} ${f(T + 14)}Q${f(cx - 16)} ${f(T + 20)} ${f(cx - 19)} ${f(T + 16)}Z" fill="#F7FCFF" ${st('#7FA9C9', 2.3)}/><path d="M${f(cx - 12)} ${f(T + 2)}Q${f(cx - 7)} ${f(T - 2)} ${f(cx - 1)} ${f(T - 2)}" fill="none" stroke="#DCEBF7" stroke-width="2.4" stroke-linecap="round"/>`;
    const fx = cx + 14, fy = T - 5; for (let i = 0; i < 5; i++) { const g = -Math.PI / 2 + i * 1.2566; top += `<circle cx="${f(fx + 5 * Math.cos(g))}" cy="${f(fy + 5 * Math.sin(g))}" r="4" fill="#FF8FB4" ${st('#A83A66', 1.6)}/>`; }
    top += `<circle cx="${fx}" cy="${f(fy)}" r="3" fill="#FFE27A" ${st('#A83A66', 1.3)}/>`;
    return { back, inner: rib + th, top };
  };
  // 계산양: 말린 뿔에 + 와 −, 곱슬 털
  FX.ramHorns = C => {
    const { cx, T, p, w } = C, L = '#7A4E22', c = '#E2B87E'; let front = '', top = '';
    for (const q of [-1, 1]) {
      const X = d => f(cx + q * d);
      const d = `M${X(12)} ${f(T + 5)}C${X(20)} ${f(T - 14)} ${X(51.5)} ${f(T - 13)} ${X(51.5)} ${f(T + 13)}C${X(51.5)} ${f(T + 33)} ${X(30)} ${f(T + 34)} ${X(31.5)} ${f(T + 18)}`;
      front += ring2(d, L, c, 11) + `<path d="${d}" fill="none" stroke="#F3D7A8" stroke-width="3" stroke-dasharray="1.5 7.5" stroke-linecap="round" opacity=".95"/>`;
      front += MARK({ cx: cx + q * 39, T: T - 2, h: 1, w: 1, p: { line: L } }, { t: q < 0 ? '+' : '−', y: 0, s: 4.6, c: '#fff', lc: L }).inner;
    }
    const pf = [[-25, 9, 8], [-15, 2, 9], [-4, -1, 9.4], [8, 0, 9.4], [19, 4, 8.6], [27, 11, 7]];
    top += pf.map(([dx, dy, r]) => `<circle cx="${f(cx + dx)}" cy="${f(T + dy)}" r="${r}" fill="#FFFDF8" ${st(p.line, 2.4)}/>`).join('') + pf.map(([dx, dy, r]) => `<circle cx="${f(cx + dx)}" cy="${f(T + dy)}" r="${f(r - 1.1)}" fill="#FFFDF8"/>`).join('');
    const wool = [[-.4, .72], [-.28, .92], [.4, .72], [.28, .92], [-.46, .5], [.46, .5]].map(([a, b]) => `<path d="M${f(cx + w * a - 4)} ${f(T + C.h * b)}q4 -5 8 0" fill="none" stroke="${p.d}" stroke-width="1.8" stroke-linecap="round" opacity=".8"/>`).join('');
    return { front, inner: wool, top };
  };
  // 다항식빵: 식빵 조각이 항, 위에는 녹는 버터
  const loaf = (cx, t, b, w, fill, line, lw) => { const L = cx - w / 2, R = cx + w / 2; return `<path d="M${f(L + 5)} ${f(b)}H${f(R - 5)}Q${f(R)} ${f(b)} ${f(R)} ${f(b - 5)}V${f(t + 25)}C${f(R + 8)} ${f(t + 19)} ${f(R + 7)} ${f(t + 3)} ${f(R - 7)} ${f(t + 1)}Q${f(cx)} ${f(t - 5)} ${f(L + 7)} ${f(t + 1)}C${f(L - 7)} ${f(t + 3)} ${f(L - 8)} ${f(t + 19)} ${f(L)} ${f(t + 25)}V${f(b - 5)}Q${f(L)} ${f(b)} ${f(L + 5)} ${f(b)}Z" fill="${fill}" ${st(line, lw)}/>`; };
  FX.bread = C => { const { cx, T, yb, w, p } = C, t = T - 5, b = yb + 1.5, W = w + 5; return { back: [19, 13, 7].map((d, i) => loaf(cx + d, t - 1 + i * .4, b - .6, W - 2, i % 2 ? '#F0B26C' : '#DB9149', p.line, 2.2)).join('') + loaf(cx, t, b, W, '#E59B52', p.line, 2.5) }; };
  FX.butter = C => { const { cx, T } = C, L = '#C08A12', y = T - 4; return { top: `<path d="M${cx - 17} ${f(y + 8)}C${cx - 18} ${f(y + 3)} ${cx - 6} ${f(y + 1)} ${cx + 4} ${f(y + 1)}C${cx + 14} ${f(y + 1)} ${cx + 21} ${f(y + 4)} ${cx + 19} ${f(y + 9)}C${cx + 18} ${f(y + 13)} ${cx + 13} ${f(y + 10)} ${cx + 11} ${f(y + 12)}C${cx + 9.5} ${f(y + 17)} ${cx + 5} ${f(y + 17)} ${cx + 3.6} ${f(y + 13)}C${cx + 1} ${f(y + 11)} ${cx - 3} ${f(y + 13)} ${cx - 5} ${f(y + 15.4)}C${cx - 8} ${f(y + 18.6)} ${cx - 11.5} ${f(y + 16)} ${cx - 11.5} ${f(y + 12)}C${cx - 13} ${f(y + 11)} ${cx - 16} ${f(y + 12)} ${cx - 17} ${f(y + 8)}Z" fill="#FFE27A" ${st(L, 2)}/><g transform="rotate(-8 ${cx} ${f(y)})"><path d="M${cx - 13} ${f(y - 5)}L${cx - 3} ${f(y - 12)}H${cx + 17}L${cx + 9} ${f(y - 5)}Z" fill="#FFF6C9" ${st(L, 2)}/><path d="M${cx + 9} ${f(y - 5)}L${cx + 17} ${f(y - 12)}V${f(y - 1)}L${cx + 9} ${f(y + 6)}Z" fill="#F2BE3F" ${st(L, 2)}/><path d="M${cx - 13} ${f(y - 5)}H${cx + 9}V${f(y + 6)}H${cx - 13}Z" fill="#FFDD66" ${st(L, 2)}/></g>` }; };
  // 방정식물: 화분의 등호와 머리 위 양팔저울
  FX.potScale = C => {
    const { cx, T, p } = C, py = 74, L = '#9A4326', G = p.line, by = T - 18;
    const pan = (x, y) => `<path d="M${x - 14} ${y}Q${x - 7} ${y + 3.5} ${x} ${y}Q${x + 7} ${y + 3.5} ${x + 14} ${y}Q${x + 12} ${y + 13} ${x} ${y + 13}Q${x - 12} ${y + 13} ${x - 14} ${y}Z" fill="#7FD36E" ${st(G, 2.2)}/><path d="M${x} ${y + 1}V${y + 12}" ${st(G, 1.4)}/>`;
    let back = tube(`M${cx} ${f(T + 5)}Q${cx - 3} ${f(T - 6)} ${cx} ${f(by)}`, p, 4, '#7FD36E');
    let top = ring2(`M${cx - 27} ${f(by + 2)}Q${cx} ${f(by - 4)} ${cx + 27} ${f(by + 2)}`, G, '#A9E892', 3.6) + `<circle cx="${cx}" cy="${f(by - 1.4)}" r="4.2" fill="#FFD45F" ${st(G, 1.9)}/>`;
    const y = f(by + 16), lx = cx - 27, rx = cx + 27, bx = lx - 6.5;
    top += `<rect x="${bx}" y="${f(+y - 11)}" width="13" height="13" rx="2.6" fill="#B9A2FF" ${st('#4B3A9E', 1.9)}/>` + txt(lx, +y - 4.4, 'x', 10.5, '#fff', '#4B3A9E', 2.2) + pan(lx, +y);
    top += [[-5.6, -1.4], [5.6, -1.4], [0, -8.4]].map(([a, b]) => `<circle cx="${rx + a}" cy="${f(+y + b)}" r="4.7" fill="#FF9DA8" ${st('#A8384C', 1.8)}/><circle cx="${f(rx + a - 1.4)}" cy="${f(+y + b - 1.5)}" r="1.2" fill="#fff"/>`).join('') + pan(rx, +y);
    const front = `<path d="M${cx - 27} ${py + 8}H${cx + 27}L${cx + 21.5} ${py + 30}Q${cx + 21} ${py + 33} ${cx + 18} ${py + 33}H${cx - 18}Q${cx - 21} ${py + 33} ${cx - 21.5} ${py + 30}Z" fill="#F0946A" ${st(L, 2.5)}/><path d="M${cx - 21} ${py + 13}L${cx - 17.6} ${py + 28}" stroke="#FFD0B5" stroke-width="2.6" stroke-linecap="round" opacity=".9"/><rect x="${cx - 32}" y="${py}" width="64" height="10.5" rx="4" fill="#FBA982" ${st(L, 2.5)}/><path d="M${cx - 27} ${py + 3.4}H${cx - 10}" stroke="#FFE0CC" stroke-width="2" stroke-linecap="round"/>` + MARK({ cx, T: py + 20.5, h: 1, w: 1, p: { line: L } }, { t: '=', y: 0, s: 6.4, c: '#fff', lc: L }).inner;
    return { back, front, top };
  };
  // 농도깨비: 배 속 소금물과 도깨비방망이
  FX.goblin = C => {
    const { cx, T, h, w, p } = C, R = '#A3301C';
    const hair = [[-25, 6, 7], [-17, 0, 8], [-8, -3, 8], [8, -3, 8], [17, 0, 8], [25, 6, 7]];
    const back = hair.map(([dx, dy, r]) => `<circle cx="${f(cx + dx)}" cy="${f(T + dy)}" r="${r}" fill="#F4745A" ${st(R, 2.3)}/>`).join('') +
      `<g transform="rotate(9 ${f(cx + w * .6)} ${f(T + h * .62)})"><path d="M${f(cx + w * .56)} ${f(T + h * .93)}L${f(cx + w * .47)} ${f(T + h * .18)}Q${f(cx + w * .48)} ${f(T - h * .02)} ${f(cx + w * .6)} ${f(T - h * .02)}Q${f(cx + w * .73)} ${f(T - h * .02)} ${f(cx + w * .73)} ${f(T + h * .18)}L${f(cx + w * .66)} ${f(T + h * .93)}Z" fill="#C08552" ${st('#6B3F1C', 2.4)}/>` + [[.555, .16], [.655, .1], [.57, .36], [.66, .3], [.585, .54], [.65, .5]].map(([a, b]) => `<path d="M${f(cx + w * a - 2.4)} ${f(T + h * b + 2.2)}L${f(cx + w * a)} ${f(T + h * b - 2.8)}L${f(cx + w * a + 2.4)} ${f(T + h * b + 2.2)}Z" fill="#FFF3D6" ${st('#6B3F1C', 1.2)}/>`).join('') + `</g>`;
    const y = T + h * .8, rx = w * .28, ry = h * .18;
    const inner = `<ellipse cx="${cx}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="#F6FCFF" ${st(p.line, 1.5)}/><path d="M${f(cx - rx + .6)} ${f(y - 1)}Q${f(cx - rx * .5)} ${f(y - 4)} ${cx} ${f(y - 1)}Q${f(cx + rx * .5)} ${f(y + 2)} ${f(cx + rx - .6)} ${f(y - 1)}A${f(rx - .8)} ${f(ry - .8)} 0 0 1 ${f(cx - rx + .6)} ${f(y - 1)}Z" fill="#7CC4F2"/>` + txt(cx, y + .6, '%', 13, '#fff', p.line, 2.6);
    const H = '#A86A12', horn = `M${cx - 8.5} ${f(T + 5)}Q${cx - 4} ${f(T - 8)} ${cx + 3} ${f(T - 19)}Q${cx + 6} ${f(T - 6)} ${cx + 8.5} ${f(T + 5)}Q${cx} ${f(T + 8)} ${cx - 8.5} ${f(T + 5)}Z`;
    return { back, inner, top: `<path d="${horn}" fill="#FFD45F" ${st(H, 2.3)}/><path d="M${cx - 5.6} ${f(T - 2.4)}Q${cx} ${f(T + 1)} ${cx + 7} ${f(T - 2)}M${cx - 2.4} ${f(T - 9)}Q${cx + 1.6} ${f(T - 6.6)} ${cx + 5.4} ${f(T - 9)}" fill="none" ${st(H, 1.7)}/>` };
  };
  // 좌표범: 장미 무늬가 점, 배가 좌표평면
  FX.rosette = C => { const { cx, T, h, w } = C, c = '#8A5A12', r = (a, b, s = 1) => `<circle cx="${f(cx + w * a)}" cy="${f(T + h * b)}" r="${f(3.4 * s)}" fill="#E9A23C"/><circle cx="${f(cx + w * a)}" cy="${f(T + h * b)}" r="${f(4.2 * s)}" fill="none" stroke="${c}" stroke-width="2.2" stroke-dasharray="${f(5 * s)} ${f(3.8 * s)}" stroke-linecap="round"/>`; return { inner: r(-.13, .13) + r(.13, .13) + r(-.32, .24) + r(.32, .24) + r(-.41, .48, .9) + r(.41, .48, .9) + r(-.39, .78) + r(.39, .78) + r(-.27, .95, .9) + r(.27, .95, .9) }; };
  // 반비례서판다: 얼굴의 두 줄이 반비례 그래프, 꼬리는 고리 무늬
  FX.panda = C => {
    const { cx, T, h, w, yb, E, p, u } = C, x = cx + w * .5, y = yb - 26;
    const tl = `M${f(x - 9)} ${f(y + 27)}C${f(x - 22)} ${f(y + 12)} ${f(x - 17)} ${f(y - 24)} ${f(x + 1)} ${f(y - 30)}C${f(x + 17)} ${f(y - 24)} ${f(x + 17)} ${f(y + 13)} ${f(x + 1)} ${f(y + 27)}Q${f(x - 4)} ${f(y + 31)} ${f(x - 9)} ${f(y + 27)}Z`;
    const back = `<g transform="rotate(14 ${f(x)} ${f(y + 20)})"><path d="${tl}" fill="${p.b}"/><g clip-path="url(#${u}t)">` + [-21, -7, 7, 21].map(d => `<path d="M${f(x - 24)} ${f(y + d + 4)}Q${f(x)} ${f(y + d - 5)} ${f(x + 24)} ${f(y + d + 4)}" fill="none" stroke="#FFE3C6" stroke-width="6.4"/>`).join('') + `</g><path d="${tl}" fill="none" ${st(p.line, 2.6)}/></g>`;
    const W = '#FFF7EC', inner = [-1, 1].map(q => `<ellipse cx="${f(cx + q * w * .19)}" cy="${f(T + h * .29)}" rx="5.6" ry="3.4" transform="rotate(${q * 16} ${f(cx + q * w * .19)} ${f(T + h * .29)})" fill="${W}"/><path d="M${f(cx + q * w * .52)} ${f(E.y + 1)}Q${f(cx + q * w * .3)} ${f(E.y - 3)} ${f(cx + q * w * .22)} ${f(E.y + 12)}Q${f(cx + q * w * .34)} ${f(E.y + 19)} ${f(cx + q * w * .52)} ${f(E.y + 13)}Z" fill="${W}"/><path d="M${f(cx + q * w * .165)} ${f(E.y + 9)}C${f(cx + q * w * .18)} ${f(E.y + 19)} ${f(cx + q * w * .25)} ${f(E.y + 27)} ${f(cx + q * w * .4)} ${f(E.y + 29)}" fill="none" stroke="#B4481F" stroke-width="4" stroke-linecap="round" opacity=".75"/>`).join('') + `<ellipse cx="${cx}" cy="${f(E.m - .5)}" rx="${f(w * .15)}" ry="${f(h * .135)}" fill="${W}"/>`;
    return { back, inner, defs: `<clipPath id="${u}t"><path d="${tl}"/></clipPath>` };
  };

  const SPEC = {
    // 숙제 도장 보상
    dojang: { w: 74, h: 62, pal: pal('#FFF1EE', '#FFFFFF', '#F6CFC9', '#A85A62', '#FFA9B8'), pre: FX.bunny, mouth: 'cat', whisk: 1, fx: FX.stampBelly, ey: .42 },
    yeonpil: { w: 74, h: 62, yb: 102, pal: pal('#F1CDA6', '#FFF0DE', '#D9A674', '#6E4426'), pre: FX.pencils, mask: { c: '#FFF3E4', kind: 'oval' }, ears: 'mini', mouth: 'muzzle', muzC: '#FFFAF2', ey: .48 },
    chamjal: { boss: 1, noBrow: 1, w: 66, h: 62, yb: 96, pal: pal('#FFE07A', '#FFF8D6', '#FFC04D', '#A8661A'), pre: FX.rays, mouth: 'open', aura: '#FFF0B0', ey: .42, badge: { t: '100', y: .84 } },
    // 던전 전용 (돌아다니기에서만 만난다)
    soinsa: { spark: 1, w: 72, h: 62, pal: pal('#E6BD92', '#FBE9D4', '#CC9767', '#7A4A26', '#FFA9B8'), pre: FX.antler, belly: { c: '#FFF6E8', y: .87, rx: .26, ry: .17 }, mouth: 'cat', ey: .5 },
    gongsu: { spark: [12, 46, 104, 36], w: 58, h: 54, yb: 100, pal: pal('#FFE3EE', '#FFFFFF', '#F6BCD5', '#A83A72'), pre: FX.lily, mouth: 'open', arms: 'none', feet: 'none', ey: .4, edx: .21, bldx: .37 },
    sujik: { spark: [27, 40, 95, 36], shape: 'egg', w: 48, h: 74, pal: pal('#8EDDB4', '#D5F7E5', '#5CB98A', '#1F6E49'), pre: FX.axisArms, arms: 'none', ey: .4, edx: .2, bldx: .36, my: 8, marks: [{ t: '0', y: .72, s: 7.6, c: '#fff' }] },
    gyesan: { spark: [10, 24, 92, 22], shape: 'wide', w: 72, h: 58, pal: pal('#F7EDDF', '#FFFFFF', '#DCC6AC', '#7A5A44'), pre: FX.ramHorns, mask: { c: '#F1CFA6', kind: 'oval' }, mouth: 'cat', feet: 'hoof', ey: .5 },
    dahangs: { spark: [12, 46, 92, 27], shape: 'square', w: 66, h: 58, pal: pal('#FBE3B4', '#FFF6DE', '#EFC27C', '#8A4E1C'), pre: FX.bread, fx: FX.butter, mouth: 'muzzle', muzC: '#FFFAEE', label: '3x+2', ey: .36, my: 11.5 },
    bangjeong: { spark: [14, 66, 107, 60], w: 56, h: 46, yb: 88, pal: pal('#BDEDA9', '#F0FBE9', '#8AD17A', '#2F7A3E'), pre: FX.potScale, mouth: 'open', arms: 'none', feet: 'none', ey: .46, edx: .2, bldx: .37, my: 7.6 },
    nongdo: { spark: [12, 48, 82, 24], w: 70, h: 62, pal: pal('#92D3F4', '#E0F5FF', '#62ADDE', '#1F5F8E'), pre: FX.goblin, mouth: 'fang', ey: .42 },
    jwapyob: { spark: 1, w: 76, h: 64, pal: pal('#FFDB8E', '#FFF5D8', '#F2B850', '#8A5A12', '#FFA9B8'), pre: FX.rosette, ears: 'bear', tail: 'cat', whisk: 1, mouth: 'cat', ey: .44, belly: { c: '#FFFDF6', y: .84, rx: .28, ry: .17, grid: 1 } },
    banbi: { spark: [12, 44, 92, 28], w: 76, h: 64, pal: pal('#F29455', '#FFD3AC', '#D9672F', '#7A2C12'), pre: FX.panda, ears: 'bear', earIn: '#FFF3E4', mouth: 'cat', arms: 'nub', armC: '#7A3624', footC: '#7A3624', ey: .48 },
    // 소수의 숲
    yaksubak: { w: 80, h: 66, pal: pal('#AEE6A2', '#E4F9DE', '#76CB7A', '#2E7A3C'), pat: 'melon', ey: .4, belly: { c: '#FF9DB0', rim: '#F4FFF0', y: .79, rx: .3, ry: .2, seeds: 6 }, head: 'leaf' },
    baesubak: { w: 84, h: 70, pal: pal('#AEE6A2', '#E4F9DE', '#76CB7A', '#2E7A3C'), pat: 'melon', ey: .4, belly: { c: '#FF9DB0', rim: '#F4FFF0', y: .79, rx: .31, ry: .21, seeds: 8 }, head: 'vine', mouth: 'open' },
    sosuri: { w: 72, h: 66, pal: pal('#EEC394', '#FDE9D3', '#D39863', '#7A4A26'), belly: { c: '#FFF5E6', y: .78, rx: .29, ry: .25 }, mouth: 'hook', arms: 'wing', feet: 'bird', head: 'crest1' },
    hapsuri: { w: 78, h: 70, pal: pal('#EEC394', '#FDE9D3', '#D39863', '#7A4A26'), belly: { c: '#FFF5E6', y: .78, rx: .29, ry: .25 }, mouth: 'hook', arms: 'none', wings: 'bird', feet: 'bird', head: 'crest3', brows: 1 },
    geodeup: { boss: 1, shape: 'square', w: 86, h: 72, pal: pal('#F0A58F', '#FFDED3', '#D47E66', '#7D3322'), ears: 'bear', mouth: 'fang', belly: { c: '#FFE8DF', y: .82, rx: .3, ry: .18 }, badge: { t: 'aⁿ', y: .82 }, head: 'crown', aura: '#FFC9B8' },
    // 공약수 계곡
    seorosong: { shape: 'square', w: 76, h: 64, pal: pal('#FFFFFF', '#FFFFFF', '#E2E3EE', '#5A5B78', '#FFB8C8'), pat: 'spots', ears: 'cow', mouth: 'snout', snC: '#FFC9D4', nosC: '#D46A86', ey: .46, feet: 'hoof' },
    seoroso: { shape: 'square', w: 82, h: 68, pal: pal('#FFFFFF', '#FFFFFF', '#E2E3EE', '#5A5B78', '#FFB8C8'), pat: 'spots', ears: 'cow', hornH: .22, mouth: 'snout', snC: '#FFC9D4', nosC: '#D46A86', ey: .44, feet: 'hoof', fx: FX.bell, brows: 1 },
    gongyak: { w: 76, h: 66, pal: pal('#E6B07E', '#FBE3C9', '#C88A55', '#6E4220'), mask: { c: '#FCE8D2' }, ears: 'side', tail: 'curl', hold: 'banana' },
    choedae: { w: 80, h: 70, pal: pal('#E6B07E', '#FBE3C9', '#C88A55', '#6E4220'), mask: { c: '#FCE8D2' }, ears: 'side', tail: 'curl', head: 'tuft', mouth: 'open', hold: 'bananas', brows: 1 },
    lcmryong: { boss: 1, w: 86, h: 74, pal: pal('#97E4CF', '#DBFFF4', '#5AC4A7', '#1D6E5A'), ears: 'horn', wings: 'dragon', tail: 'spike', mouth: 'fang', belly: { c: '#FFF6DA', y: .8, rx: .28, ry: .2, lines: 1, lc: '#F2D58A' }, head: 'crown', aura: '#BFF3E5', marks: [{ t: '×', y: .8, s: 4.4, c: '#F3A93B', lc: '#A86A22' }] },
    // 부호 설원
    jeongsuri: { w: 72, h: 64, pal: pal('#B2DCFF', '#EAF6FF', '#80BDF2', '#2F6FAE'), belly: { c: '#FFFFFF', y: .8, rx: .29, ry: .23 }, mouth: 'beak', arms: 'wing', feet: 'bird', head: 'split', marks: [{ t: '0', y: .2, s: 3.6 }] },
    yurisuri: { w: 78, h: 68, pal: pal('#B2DCFF', '#EAF6FF', '#80BDF2', '#2F6FAE'), belly: { c: '#FFFFFF', y: .8, rx: .29, ry: .23 }, mouth: 'beak', arms: 'none', wings: 'glass', feet: 'bird', head: 'split', marks: [{ t: '½', y: .8, s: 5.6, c: '#5AA9E6', lc: '#fff' }], brows: 1 },
    buhorang: { w: 78, h: 66, pal: pal('#FFC596', '#FFEBD9', '#F59E62', '#9A4A1C'), pat: ['split', 'stripes'], stripeC: '#D9743A', ears: 'bear', earIn: '#FFE3CF', mouth: 'muzzle', muzC: '#FFF5EA', whisk: 1, tail: 'cat', marks: [{ t: '−', x: -.14, y: .22, s: 4 }, { t: '+', x: .14, y: .22, s: 4 }] },
    jeoldae: { w: 82, h: 70, pal: pal('#FFDF85', '#FFF5D1', '#F2B743', '#9A6510'), pat: 'stripes', stripeC: '#8A6420', ears: 'bear', earIn: '#FFF1C9', mouth: 'muzzle', muzC: '#FFF8E4', whisk: 1, tail: 'cat', marks: [{ t: '| |', y: .2, s: 4.4 }], brows: 1 },
    yeongha: { boss: 1, w: 84, h: 72, pal: pal('#CFEBFB', '#F4FBFF', '#98CBE8', '#3F7A9E'), ears: 'wolf', earIn: '#BFE3F7', tail: 'fluffy', mouth: 'fang', belly: { c: '#FFFFFF', y: .82, rx: .3, ry: .18 }, head: 'snow', aura: '#DDF3FF', marks: [{ t: '−', y: .82, s: 5, c: '#7FC4EA' }] },
    // 계산 화산
    deohama: { shape: 'wide', w: 86, h: 60, pal: pal('#DBC0F4', '#F6EEFF', '#BC97E4', '#6A3F96'), ears: 'mini', mouth: 'snout', snW: .23, ey: .42, marks: [{ t: '+', y: .16, s: 4.4 }] },
    gophama: { shape: 'wide', w: 92, h: 64, pal: pal('#DBC0F4', '#F6EEFF', '#BC97E4', '#6A3F96'), ears: 'mini', mouth: 'snout', snW: .23, ey: .42, marks: [{ t: '×', y: .16, s: 4.4 }], fx: FX.tusks, brows: 1 },
    ppaegi: { shape: 'egg', w: 70, h: 72, pal: pal('#FFFFFF', '#FFFFFF', '#E0E4EE', '#56607A'), mouth: 'goose', arms: 'wing', armC: '#EEF1F7', feet: 'bird', fx: FX.scarf('#9CCBFF'), marks: [{ t: '−', y: .86, s: 4.2, c: '#9CCBFF' }] },
    nanugi: { shape: 'egg', w: 74, h: 76, pal: pal('#FFFFFF', '#FFFFFF', '#E0E4EE', '#56607A'), mouth: 'goose', arms: 'wing', armC: '#EEF1F7', feet: 'bird', fx: FX.scarf('#9CCBFF'), head: 'crest', marks: [{ t: '÷', y: .87, s: 4.2, c: '#9CCBFF' }], brows: 1 },
    sachik: { boss: 1, w: 84, h: 66, yb: 94, pal: pal('#FFB2CC', '#FFE8F0', '#F383A9', '#A33463'), feet: 'none', arms: 'none', fx: FX.tentacles, mouth: 'open', head: 'crown', aura: '#FFD3E2' },
    // 문자 동굴
    xnyang: { w: 76, h: 66, pal: pal('#AEBAEE', '#E6EBFF', '#8091D6', '#3B4785'), ears: 'cat', mouth: 'cat', whisk: 1, tail: 'cat', marks: [{ t: 'x', y: .2, s: 6.4 }] },
    dahang: { w: 80, h: 70, pal: pal('#AEBAEE', '#E6EBFF', '#8091D6', '#3B4785'), ears: 'cat', mouth: 'cat', whisk: 1, tail: 'multi', marks: [{ t: 'x', y: .2, s: 6.4 }], brows: 1 },
    hangari: { shape: 'jar', w: 76, h: 72, pal: pal('#F4BE8E', '#FFE9D3', '#DA965F', '#8A4E22'), head: 'lid', ey: .46, label: '2x', arms: 'none' },
    dongryu: { shape: 'jar', w: 82, h: 76, pal: pal('#F4BE8E', '#FFE9D3', '#DA965F', '#8A4E22'), head: 'lid', ey: .46, label: '2x+3x', arms: 'handle', mouth: 'open', brows: 1 },
    gwalho: { boss: 1, shape: 'square', w: 86, h: 72, pal: pal('#CAD1DF', '#F1F4F9', '#9EA9BD', '#4C566B'), eyes: 'glow', arms: 'bracket', pat: 'cracks', head: 'crown', badge: { t: '{ }', y: .82, sq: 1 }, aura: '#E2E7F0' },
    // 등식 신전
    haedal: { w: 76, h: 66, pal: pal('#D2A47F', '#F5E2D1', '#AF7E57', '#5C3A22'), mask: { c: '#F8EADD', kind: 'oval' }, ears: 'mini', mouth: 'muzzle', muzC: '#FFF6EE', whisk: 1, ey: .46, my: 12, hold: 'clam' },
    haegyeol: { w: 80, h: 70, pal: pal('#D2A47F', '#F5E2D1', '#AF7E57', '#5C3A22'), mask: { c: '#F8EADD', kind: 'oval' }, ears: 'mini', mouth: 'muzzle', muzC: '#FFF6EE', whisk: 1, ey: .44, my: 12, hold: 'clam', clamT: '✓', brows: 1 },
    deungsik: { shape: 'wide', w: 78, h: 56, pal: pal('#E4F5C2', '#F9FDEE', '#BEDC94', '#4E7A22'), pre: FX.shell('='), ey: .46 },
    hangdeung: { shape: 'wide', w: 82, h: 60, pal: pal('#E4F5C2', '#F9FDEE', '#BEDC94', '#4E7A22'), pre: FX.shell('≡'), ey: .46, mouth: 'open', brows: 1 },
    suphinx: { boss: 1, w: 80, h: 68, pal: pal('#FFDC92', '#FFF5DD', '#F2BA62', '#9A6A16'), pre: FX.mane, mouth: 'cat', maneC: '#F6A55A', tail: 'tuft', head: 'crown', crownY: 1, aura: '#FFEFC2', marks: [{ t: '?', y: .22, s: 6 }] },
    // 활용 항구
    sogeum: { shape: 'wide', w: 84, h: 60, pal: pal('#BFD8EA', '#EFF7FD', '#92B6D0', '#3D6280'), mouth: 'muzzle', muzC: '#F6FBFF', whisk: 1, arms: 'flip', feet: 'none', pre: FX.sealTail, ey: .42, marks: [{ t: '%', y: .84, s: 5.4 }] },
    jinhan: { shape: 'wide', w: 88, h: 64, pal: pal('#9DBAD4', '#DDEBF6', '#7096B6', '#2C4E6B'), mouth: 'muzzle', muzC: '#EEF5FB', whisk: 1, arms: 'flip', feet: 'none', pre: FX.sealTail, ey: .42, head: 'salt', marks: [{ t: '%', y: .84, s: 5.4 }], brows: 1 },
    wonga: { shape: 'square', w: 72, h: 60, pal: pal('#FFAD97', '#FFE5DC', '#F38065', '#9C3520'), arms: 'claw', head: 'antennae', pat: 'bands', hold: 'coin' },
    jeongga: { shape: 'square', w: 76, h: 64, pal: pal('#FFAD97', '#FFE5DC', '#F38065', '#9C3520'), arms: 'claw', head: 'antennae', pat: 'bands', mouth: 'open', hold: 'tag', brows: 1 },
    sokryeok: { boss: 1, shape: 'wide', w: 88, h: 64, pal: pal('#A6CAFF', '#E7F1FF', '#77A3F2', '#2A55A8'), belly: { c: '#EEF5FF', y: .82, rx: .34, ry: .17, lines: 1 }, tail: 'whale', head: ['spout', 'crown'], crownY: 2, mouth: 'whale', arms: 'flip', feet: 'none', pre: FX.speed, aura: '#CFE2FF', marks: [{ t: '→', x: -.3, y: .4, s: 4.6 }] },
    // 좌표 하늘섬
    jeombak: { w: 70, h: 62, pal: pal('#BCBFEC', '#ECEDFF', '#9195D2', '#3A3D6E'), ears: 'cat', wings: 'bat', mouth: 'fang', pat: 'dots' },
    jwapyo: { w: 76, h: 66, pal: pal('#BCBFEC', '#ECEDFF', '#9195D2', '#3A3D6E'), ears: 'cat', wings: 'bat', mouth: 'fang', belly: { c: '#F6F6FF', y: .8, rx: .26, ry: .2, grid: 1 }, brows: 1 },
    sabunmeong: { w: 76, h: 66, pal: pal('#FFE6A6', '#FFF8E2', '#F2C866', '#9A7210'), ears: 'flop', earC: '#E9B46A', belly: { quad: 1, y: .87 }, mouth: 'dog', tail: 'wag', ey: .42, my: 12 },
    sabundae: { w: 80, h: 70, pal: pal('#FFE6A6', '#FFF8E2', '#F2C866', '#9A7210'), ears: 'flop', earC: '#E9B46A', belly: { quad: 1, y: .87 }, mouth: 'dog', tail: 'wag', ey: .42, my: 12, head: 'cap', brows: 1 },
    phoenix: { boss: 1, w: 80, h: 70, pal: pal('#FFBC8C', '#FFEBDC', '#F69258', '#A0441A'), wings: 'big', head: 'flame', flameK: 1.25, tail: 'zig', mouth: 'hook', arms: 'none', feet: 'bird', belly: { c: '#FFF1E2', y: .8, rx: .28, ry: .2 }, aura: '#FFD9B8' },
    // 비례의 탑
    saessak: { w: 72, h: 64, pal: pal('#C0EEC2', '#ECFBEE', '#88D192', '#2F7A3E'), head: 'sprout', belly: { c: '#F6FFF7', y: .8, rx: .27, ry: .2, graph: 1 } },
    namu: { w: 78, h: 68, pal: pal('#C0EEC2', '#ECFBEE', '#88D192', '#2F7A3E'), head: 'tree', belly: { c: '#F6FFF7', y: .8, rx: .27, ry: .2, graph: 1 }, mouth: 'open', brows: 1 },
    gokseon: { w: 64, h: 56, yb: 92, pal: pal('#FFBED3', '#FFEAF1', '#F68DB1', '#A3335D'), mouth: 'tongue', feet: 'none', arms: 'none', fx: FX.coil, pat: 'scales' },
    ssanggok: { w: 68, h: 60, yb: 92, pal: pal('#FFBED3', '#FFEAF1', '#F68DB1', '#A3335D'), mouth: 'tongue', feet: 'none', arms: 'none', fx: FX.coil, pat: 'scales', head: 'hood', brows: 1 },
    birye: { boss: 1, shape: 'square', w: 84, h: 70, pal: pal('#B0C0FF', '#ECF0FF', '#8597EE', '#2A3FB8'), ears: 'mini', pre: FX.cape, head: 'crown', hold: 'scepter', mouth: 'open', aura: '#CCD7FF' },
    // 전설
    gaegeun: { boss: 1, w: 82, h: 70, pal: pal('#FFC6DE', '#FFF1F7', '#F59DC5', '#B04D80'), ears: 'horn', wings: 'dragon', wingC: '#FFFFFF', tail: 'spike', spikeC: '#FFE08A', head: 'halo', belly: { y: .8, rx: .28, ry: .2, rainbow: 1 }, fx: FX.star7, mouth: 'open', aura: '#FFEBA8', noBrow: 1 },
  };
  const LINE = { semo: [cat, 1], ppul: [cat, 2], pyrami: [cat, 3], nemo: [bear, 1], block: [bear, 2], cube: [bear, 3], dong: [peng, 1], guseul: [peng, 2], planet: [peng, 3] };
  const has = sp => !!(LINE[sp.id] || SPEC[sp.id]);
  function draw(sp, k) {
    if (LINE[sp.id]) { const [fn, sg] = LINE[sp.id]; return fn(sg, 'mo' + k); }
    return build(SPEC[sp.id], 'mo' + k);
  }
  // 단계별 크기: 스타터 0.8 → 0.92 → 1, 지역 몬스터 0.88 → 0.97, 보스·전설 1
  const scaleOf = sp => sp.reg === -1 ? [0, .8, .92, 1][sp.stage] : (sp.boss || sp.reg >= 98) ? 1 : [0, .88, .97][sp.stage];
  function svg(sp, k, cls = '') {
    const s = scaleOf(sp), r = draw(sp, k), dl = -((k * .53) % 1.9).toFixed(2), de = -((k * 1.37) % 4.6).toFixed(2);
    return `<svg class="mon${cls ? ' ' + cls : ''}" viewBox="0 0 120 120" role="img" aria-label="${sp.name}"><defs>${r.defs}</defs><ellipse class="mo-s" style="animation-delay:${dl}s" cx="60" cy="106.5" rx="${f(r.sw * s)}" ry="4.2" fill="#2B2443" opacity=".14"/><g transform="translate(60 106) scale(${s}) translate(-60 -106)"><g class="mo-b" style="animation-delay:${dl}s">${r.back}${r.body}${r.front}${r.face.replace('class="mo-e"', `class="mo-e" style="animation-delay:${de}s"`)}${r.top}</g></g></svg>`;
  }
  return { has, draw, svg, PAL };
})();
if (typeof module !== 'undefined') module.exports = MOCHI;
