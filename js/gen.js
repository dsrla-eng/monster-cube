/* 몬스터 큐브 — 문제 생성기.
   문제마다 개념원리 1-1의 중단원(mid 0~8) · 소단원(sub) · 핵심문제 번호(core)를 단다.
   lv: 1 개념 확인 · 2 핵심문제 · 3 시험 수준
   문제 객체: { type: 'num'|'frac'|'pair'|'choice'|'multi', q, a, ch?, ex(풀이), hint, unit? } */
const GEN = (() => {
  'use strict';
  const { R, pick, shuffle, sample, chance, RS, range, gcd, lcm, isPrime, factor, fval, divisors, ndiv, F, toF, fa, fs, fm, fd, feq, fpow, fsum, isInt, rq,
    M, N, fr, Q, QS, QP, PN, V, X, Y, A, B, sup, FH, dec, L, lin, J, JR, svgNL, svgPL, svgTG, svgMini, svgMP } = MK;
  const SK = [];
  const add = (mid, sub, core, lv, f, idea) => SK.push({ mid, sub, core, lv, f, id: SK.length, idea });   // idea: [이 유형이 쓰는 개념, 치료실 첫 질문의 다른 보기들] (idea.js)
  const num = (q, a, ex, hint, o = {}) => ({ type: 'num', q, a, ex, hint, ...o });
  const frq = (q, a, ex, hint, o = {}) => ({ type: 'frac', q, a: toF(a), ex, hint, ...o });
  const prq = (q, a, ex, hint, o = {}) => ({ type: 'pair', q, a, ex, hint, ...o });
  const GEN_RETRY = null;                                            // 생성기가 null을 주면 다시 뽑는다
  const cho = (q, right, wrongs, ex, hint, o = {}) => {
    if (o.fixed) return { type: 'choice', q, ch: o.fixed, a: o.fixed.indexOf(right), ex, hint, ...o, fixed: undefined };
    const seen = new Set([right]), w = [];
    for (const x of wrongs) if (x != null && !seen.has(x)) { seen.add(x); w.push(x); }
    const ch = shuffle([right, ...w.slice(0, (o.n || 4) - 1)]);
    return { type: 'choice', q, ch, a: ch.indexOf(right), ex, hint, ...o };
  };
  const mul = (q, items, ex, hint, o = {}) => {
    const it = shuffle(items);
    return { type: 'multi', q, ch: it.map(i => i[0]), a: it.map((i, k) => (i[1] ? k : -1)).filter(k => k >= 0), ex, hint, ...o };
  };
  // 옳은 것 / 옳지 않은 것 고르기: T, Fb = [[문장, 이유], ...]
  const tfq = (topic, T, Fb, hint, k = 4) => {
    const wf = chance(0.6), right = wf ? pick(Fb) : pick(T), wr = sample(wf ? T : Fb, k - 1);
    const all = [right, ...wr], p = cho(`${topic} ${wf ? '<b>옳지 않은</b>' : '<b>옳은</b>'} 것은?`, right[0], wr.map(x => x[0]), right[1], hint);
    ST(() => p.ch.map(c => { const it = all.find(x => x[0] === c); return OX(c, T.includes(it), it[1]); }));   // 문장을 하나씩 판단해 본다
    return p;
  };
  const eq = s => `<div class="eq">${s}</div>`;
  const AV = x => `<span class="nb">|${x}|</span>`;             // 절댓값 기호: 줄 끝에서 '|'와 '−9|'로 갈라지지 않게 묶는다
  const e1 = (b, e) => (e === 1 ? String(b) : sup(b, e));       // 지수 1은 생략
  const JQ = (x, a, b) => J(toF(x)[0], a, b);                     // 분수는 분자(마지막에 읽는 수)로 조사
  const JRQ = x => JR(toF(x)[0]);
  // 소수 계수 일차식: a, b는 10배한 정수 (0.3x − 0.5 → linD(3, -5))
  const linD = (a, b, v = X) => {
    let s = '';
    if (a) s += (a < 0 ? M : '') + (Math.abs(a) === 10 ? '' : dec(Math.abs(a))) + v;
    if (b) s += s ? ` ${b < 0 ? M : '+'} ${dec(Math.abs(b))}` : (b < 0 ? M : '') + dec(Math.abs(b));
    return s || '0';
  };
  const plus1 = f => `(${f.map(([, e]) => e + ' + 1').join(') × (')})`;

  // ── 치료실: 단계 질문 ──
  // 생성기 안에서 return ST(() => [단계…]) || num(…) 꼴로 단계를 붙인다. ST는 undefined를 주므로 문제는 그대로 나오고,
  // 단계는 치료실에서 열 때만 계산한다. 마지막 단계는 언제나 원래 문제 자체다.
  let STP = null;
  const ST = f => { STP = f; };
  const SC = (q, right, wrongs, ex) => cho(q, right, wrongs, ex, '', { n: 3 });
  const SN = (q, a, ex, unit) => num(q, a, ex, '', unit ? { unit } : {});
  const SF = (q, a, ex, unit) => frq(q, a, ex, '', unit ? { unit } : {});
  const SP = (q, a, ex) => prq(q, a, ex, '');
  const OX = (s, ok, ex) => cho(`이 문장이 맞는지 판단해 보자.<div class="eq">${s}</div>`, ok ? '맞다' : '아니다', [], ex, '', { fixed: ['맞다', '아니다'] });
  // 자주 쓰는 단계: 소인수분해, 지수가 홀수인 소인수, 약수의 개수 식
  const facW = f => [FH(f.map(([p, e], j) => [p, j ? e : e + 1])), FH(f.map(([p, e], j) => [p, j === f.length - 1 ? (e > 1 ? e - 1 : e + 1) : e])), FH(f.map(([p, e]) => [p, e + 1]))];
  const SFac = n => { const f = factor(n); return SC(`${n}${J(n, '을', '를')} 소인수분해하면?`, FH(f), facW(f), `작은 소수부터 차례로 나누면 ${n} = ${FH(f)}`); };
  const SOdd = f => { const j = g => g.map(x => x[0]).join(', '), od = f.filter(x => x[1] % 2), ev = f.filter(x => x[1] % 2 === 0); return SC(`${FH(f)}에서 지수가 홀수인 소인수를 모두 쓴 것은?`, j(od), [j(f), ev.length ? j(ev) : null, j(f.slice(0, 1)), j(f.slice(-1)), '없다'], `${od.map(([p, e]) => `${p}의 지수 ${e}`).join(', ')}${od.length > 1 ? '이 모두' : '이'} 홀수이다. 지수가 안 보이면 1이다.`); };
  const SDiv = f => SC('약수의 개수를 구하는 식은?', plus1(f), [f.map(x => x[1]).join(' × '), `(${f.map(x => x[1] + ' + 1').join(') + (')})`, f.map(x => x[1]).join(' + ')], f.some(x => x[1] === 1) ? '지수가 안 보이는 소인수는 지수가 1이므로 (1 + 1)이다.' : '각 소인수의 (지수 + 1)을 모두 곱한다.');
  const FN = n => (n === 1 ? '1' : FH(factor(n)));
  const FE = n => (isPrime(n) ? `${n}(소수)` : `${n} = ${FN(n)}`);   // 12 = 2² × 3, 13(소수)
  const DEN = ds => { const u = [...new Set(ds.filter(x => x > 1))]; return u.length > 1 ? `분모 ${u.join(', ')}의 최소공배수이다.` : `분모가 ${u[0]} 하나뿐이므로 그대로 쓴다.`; };
  const SGc = (a, b) => { const g = gcd(a, b), l = lcm(a, b); return SC(`${FE(a)}, ${FE(b)}이다. 최대공약수를 구하는 식은?`, FN(g), [FN(l), FN(a * b), ...facW(factor(g))], '공통인 소인수만 고르고, 지수는 작은 쪽으로 곱한다.'); };
  const SLc = (a, b) => { const g = gcd(a, b), l = lcm(a, b); return SC(`${FE(a)}, ${FE(b)}이다. 최소공배수를 구하는 식은?`, FN(l), [FN(g), FN(a * b), ...facW(factor(l))], '나오는 소인수를 모두 쓰고, 지수는 큰 쪽으로 곱한다.'); };
  const jo2 = w => ((w.charCodeAt(w.length - 1) - 0xac00) % 28 ? '이란' : '란');   // 유리수란, 약분이란
  // 화면에 쓴 수(분수·소수 포함)의 마지막에 읽는 숫자로 조사 고르기
  const JT = (s, a, b) => { const t = String(s).replace(/<span class="fr"><span>(.*?)<\/span>[\s\S]*$/, '$1').replace(/<[^>]+>/g, ''), d = t.match(/(\d)\D*$/); return J(d ? +d[1] : 1, a, b); };
  const eLo = (x, y) => (x === y ? `둘 다 ${x}이므로 그대로 ${x}` : `${x}${J(x, '과', '와')} ${y} 중 작은 쪽 → ${Math.min(x, y)}`);
  const eHi = (x, y) => (x === y ? `둘 다 ${x}이므로 그대로 ${x}` : `${x}${J(x, '과', '와')} ${y} 중 큰 쪽 → ${Math.max(x, y)}`);
  // 유리수 계산: 부호 → 절댓값 → 통분 순서로 묻는 단계
  const ab1 = x => { x = toF(x); return [Math.abs(x[0]), x[1]]; }, neg1 = x => { x = toF(x); return [-x[0], x[1]]; };
  const fq = (n, d) => (n ? (n < 0 ? M : '') + fr(Math.abs(n), d) : '0');                     // 약분하지 않은 분수
  const qp0 = (n, d) => (d === 1 ? QP(n) : `(${n < 0 ? M : '+'}${fr(Math.abs(n), d)})`);
  const SConv = (a, b) => SC(`${QP(a)} − ${QP(b)}${JQ(b, '을', '를')} 덧셈으로 바꾸면?`, `${QP(a)} + ${QP(neg1(b))}`, [`${QP(a)} + ${QP(b)}`, `${QP(neg1(a))} + ${QP(b)}`], '빼는 수의 부호를 바꾸어 더한다.');
  const SAdd = (a, b) => { const sm = a * b > 0, s = a + b, big = Math.abs(a) > Math.abs(b) ? a : b;
    return [SC(`${QP(a)} + ${QP(b)}에서 두 수의 부호는?`, sm ? '같다' : '다르다', [sm ? '다르다' : '같다'], sm ? '절댓값을 더하고, 공통인 부호를 붙인다.' : '절댓값의 차를 구하고, 절댓값이 큰 수의 부호를 붙인다.'),
      SN(`두 수의 절댓값의 ${sm ? '합은' : '차는'}?`, Math.abs(s), sm ? `${Math.abs(a)} + ${Math.abs(b)} = ${Math.abs(s)}` : `${Math.max(Math.abs(a), Math.abs(b))} − ${Math.min(Math.abs(a), Math.abs(b))} = ${Math.abs(s)}`),
      s !== 0 && SC('답에 붙일 부호는?', s > 0 ? '+' : M, [s > 0 ? M : '+'], sm ? '두 수의 공통인 부호이다.' : `절댓값이 더 큰 수는 ${N(big)}이다.`)].filter(Boolean); };
  const SFAdd = (a, b, op) => { a = toF(a); b = toF(b); const d = lcm(a[1], b[1]), p = a[0] * d / a[1], q = b[0] * d / b[1] * (op === '−' ? -1 : 1);
    return [a[1] !== b[1] && SN('통분할 때 공통인 분모는 얼마로 할까?', d, a[1] === 1 || b[1] === 1 ? `정수도 분모가 ${d}인 분수로 바꾼다.` : `${a[1]}${J(a[1], '과', '와')} ${b[1]}의 최소공배수 → ${d}`),
      SC(op === '−' ? '통분하고, 뺄셈을 덧셈으로 바꾼 식은?' : '통분한 식은?', `${qp0(p, d)} + ${qp0(q, d)}`, [`${qp0(p, d)} + ${qp0(-q, d)}`, `${qp0(-p, d)} + ${qp0(q, d)}`], op === '−' ? '분자에도 같은 수를 곱하고, 빼는 수의 부호를 바꾼다.' : '분모에 곱한 수를 분자에도 곱한다. 부호는 그대로 둔다.'),
      SN(`분모는 ${d}${JR(d)} 두고 분자끼리 계산하면?`, p + q, `${N(p)} + ${PN(q)} = ${N(p + q)} → ${fq(p + q, d)}`)].filter(Boolean); };
  const SCal = (a, b, op) => { a = toF(a); b = toF(b); if (a[1] === 1 && b[1] === 1) { const y = op === '−' ? -b[0] : b[0]; return [op === '−' && SConv(a, b), ...SAdd(a[0], y).slice(0, 2)].filter(Boolean); } return SFAdd(a, b, op).slice(-2); };
  const SPM = vs => { const p = vs.filter(x => x > 0), m = vs.filter(x => x < 0), t = a => a.reduce((s, x) => s + x, 0); return [p.length && SN('양수끼리 모아서 더하면?', t(p), p.length > 1 ? `${p.join(' + ')} = ${t(p)}` : `양수는 ${p[0]} 하나뿐이다.`), m.length && SN('음수끼리 모아서 더하면?', t(m), m.length > 1 ? `${m.map((x, i) => (i ? PN(x) : N(x))).join(' + ')} = ${N(t(m))}` : `음수는 ${N(m[0])} 하나뿐이다.`)].filter(Boolean); };
  const sgn = v => (v > 0 ? '+' : M);
  const inv1 = x => { x = toF(x); return F(x[1], x[0]); };
  const SDv = (a, b) => SC(`${QP(a)} ÷ ${QP(b)}${JQ(b, '을', '를')} 곱셈으로 바꾸면?`, `${QP(a)} × ${QP(inv1(b))}`, [`${QP(a)} × ${QP(b)}`, `${QP(inv1(a))} × ${QP(b)}`, `${QP(a)} × ${QP(neg1(inv1(b)))}`], '나누는 수의 역수를 곱한다. 역수를 만들 때 부호는 그대로 둔다.');
  const SSg = (v, n) => SC('답의 부호는?', sgn(toF(v)[0]), [sgn(-toF(v)[0])], n === undefined ? (toF(v)[0] > 0 ? '두 수의 부호가 같으므로 +이다.' : '두 수의 부호가 다르므로 −이다.') : `음수가 ${n}개이므로 ${n % 2 ? M : '+'}이다.`);
  // 일차식 문자열에 수 넣어 보기 (예: "3x − 2", x = 1 → 1)
  const evl = (s, x) => s.replace(/<[^>]+>/g, '').replace(/−/g, '-').replace(/\s+/g, '').match(/[+-]?[^+-]+/g).reduce((t, m) => { const c = m.replace('x', ''); return t + (m.includes('x') ? (c === '' || c === '+' ? 1 : c === '-' ? -1 : +c) * x : +m); }, 0);


  // ════════════════ Ⅰ-1 소인수분해 (mid 0) ════════════════
  const PR = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];
  const TRAP = [9, 15, 21, 27, 33, 39, 49, 51, 57, 63, 69, 77, 81, 87, 91, 93];
  const pcw = n => (n === 1 ? '1 → 소수도 합성수도 아니다' : isPrime(n) ? `${n} → 약수가 1, ${n}뿐 → 소수` : `${n} = ${FH(factor(n))} → 합성수`);
  // 01-01 소수와 합성수
  add(0, '01', 1, 1, () => {
    const wantP = chance(0.65), k = R(1, 3);
    let good, bad;
    if (wantP) { good = sample(PR.filter(p => p < 70), k); if (chance(0.3) && !good.includes(2)) good[0] = 2; bad = sample([1, ...TRAP], 5 - k); }
    else { good = sample(TRAP, k); bad = sample([1, ...PR.filter(p => p < 70)], 5 - k); }
    const all = [...good, ...bad].sort((a, b) => a - b);
    return ST(() => [
      SC('소수는 약수가 어떤 수일까?', '1과 자기 자신, 딱 2개뿐인 수', ['약수가 1개인 수', '약수가 3개 이상인 수'], '약수가 2개뿐이면 소수, 3개 이상이면 합성수이다.'),
      all.includes(1) && OX('1은 소수이다.', false, '1은 약수가 1개뿐이라 소수도 합성수도 아니다.'),
      ...all.filter(n => n > 3 && !isPrime(n)).slice(0, 2).map(n => { const p = factor(n)[0][0]; return SN(`${n} = ${p} × □일 때, □에 알맞은 수는?`, n / p, `${n} = ${p} × ${n / p} → 약수가 3개 이상이므로 합성수이다.`); }),
    ]) || mul(`다음 중 <b>${wantP ? '소수' : '합성수'}</b>를 모두 고르시오.`, [...good.map(n => [String(n), true]), ...bad.map(n => [String(n), false])],
      all.map(pcw).join('<br>'), '약수가 1과 자기 자신 2개뿐이면 소수, 3개 이상이면 합성수. 1은 둘 다 아니다.');
  });
  add(0, '01', 1, 2, () => {
    const n = pick([10, 15, 20, 25, 30, 35, 40, 45, 50, 60]), ps = PR.filter(p => p <= n);
    return ST(() => [
      SC('소수를 찾을 때 가장 먼저 지울 수는?', '1과, 2가 아닌 2의 배수', ['모든 홀수', '2, 3, 5, 7'], '1은 소수가 아니고, 2보다 큰 짝수는 2로 나누어떨어지므로 소수가 아니다.'),
      SN('10보다 작은 소수는 2, 3, 5, □이다. □에 알맞은 수는?', 7, '9 = 3 × 3이므로 9는 소수가 아니다. 10보다 작은 소수는 2, 3, 5, 7의 4개이다.'),
      n > 10 && SN(`11부터 ${n}까지의 소수는 몇 개일까?`, ps.length - 4, `${ps.slice(4).join(', ')} → ${ps.length - 4}개. 여기에 2, 3, 5, 7을 더하면 된다.`, '개'),
    ]) || num(`1부터 ${n}까지의 자연수 중에서 소수는 모두 몇 개인지 구하시오.`, ps.length, `소수: ${ps.join(', ')} → ${ps.length}개`,
      '2, 3, 5, 7의 배수를 지워 가며 남는 수를 세자. 1은 소수가 아니다.', { unit: '개', v: () => ps.length === range(1, n).filter(isPrime).length });
  });
  // 01-02 소수와 합성수의 성질
  const T12 = [
    ['1은 소수도 합성수도 아니다.', '1은 약수가 1개뿐이라 소수도 합성수도 아니다.'],
    ['2는 짝수이면서 소수이다.', '2의 약수는 1, 2뿐이므로 소수이다.'],
    ['소수의 약수는 2개이다.', '소수는 1과 자기 자신만을 약수로 가진다.'],
    ['합성수의 약수는 3개 이상이다.', '합성수는 1과 자기 자신 말고도 약수가 있다.'],
    ['가장 작은 합성수는 4이다.', '4의 약수는 1, 2, 4로 3개이다.'],
    ['10보다 작은 소수는 4개이다.', '2, 3, 5, 7의 4개이다.'],
    ['서로 다른 두 소수의 곱은 합성수이다.', '예: 3 × 5 = 15의 약수는 1, 3, 5, 15이다.'],
  ];
  const F12 = [
    ['모든 소수는 홀수이다.', '2는 짝수인 소수이다.'],
    ['가장 작은 소수는 1이다.', '1은 소수가 아니다. 가장 작은 소수는 2이다.'],
    ['소수가 아닌 자연수는 모두 합성수이다.', '1은 소수도 합성수도 아니다.'],
    ['두 소수의 합은 항상 짝수이다.', '2 + 3 = 5는 홀수이다.'],
    ['10보다 작은 소수는 5개이다.', '2, 3, 5, 7의 4개뿐이다.'],
    ['모든 홀수는 소수이다.', '9 = 3 × 3처럼 홀수인 합성수가 있다.'],
    ['합성수는 모두 짝수이다.', '9, 15처럼 홀수인 합성수도 있다.'],
  ];
  add(0, '01', 2, 1, () => tfq('소수와 합성수에 대한 설명으로', T12, F12, '맞지 않는 예(반례)를 하나라도 찾으면 옳지 않은 문장이다. 1과 2를 먼저 떠올려 보자.'));
  // 01-03 거듭제곱
  add(0, '01', 3, 1, () => {
    const [p, q] = sample([2, 3, 5, 7], 2).sort((a, b) => a - b), e1_ = R(2, 4), e2_ = R(2, 3);
    const prod = [...Array(e1_).fill(p), ...Array(e2_).fill(q)].join(' × ');
    const right = sup(p, e1_) + ' × ' + sup(q, e2_);
    const w = [e1_ !== e2_ ? sup(p, e2_) + ' × ' + sup(q, e1_) : sup(p, e1_ + 1) + ' × ' + sup(q, e2_), sup(p, e1_) + ' + ' + sup(q, e2_), `${p * e1_} × ${q * e2_}`];
    return ST(() => [
      SN(`${p}${J(p, '은', '는')} 몇 번 곱해져 있을까?`, e1_, `${p}${J(p, '을', '를')} ${e1_}번 곱했다 → ${sup(p, e1_)}`, '번'),
      SN(`${q}${J(q, '은', '는')} 몇 번 곱해져 있을까?`, e2_, `${q}${J(q, '을', '를')} ${e2_}번 곱했다 → ${sup(q, e2_)}`, '번'),
      SC('곱한 횟수는 어디에 쓸까?', '오른쪽 위에 작게 (지수)', ['밑의 앞에 크게', '두 수를 더한 값으로'], `${p} × ${p}${J(p, '은', '는')} ${sup(p, 2)}처럼 쓴다. ${p} × 2와는 다르다.`),
    ]) || cho(`다음을 거듭제곱을 사용하여 나타낸 것은?${eq(prod)}`, right, w, `${p}${J(p, '을', '를')} ${e1_}번, ${q}${J(q, '을', '를')} ${e2_}번 곱했으므로 ${right}`, '같은 수를 곱한 횟수가 지수가 된다. 곱셈을 덧셈으로 바꾸면 안 된다.');
  });
  add(0, '01', 3, 1, () => {
    const [p, e] = pick([[2, R(3, 9)], [3, R(2, 6)], [5, R(2, 4)], [7, R(2, 3)]]), n = p ** e;
    return ST(() => [
      SC(`${sup(p, A)}의 뜻은?`, `${p}${J(p, '을', '를')} ${A}번 곱한 수`, [`${p} × ${A}`, `${A}를 ${p}번 곱한 수`], `예를 들어 ${sup(p, 3)} = ${p} × ${p} × ${p}이다.`),
      SN(`${n}${J(n, '을', '를')} ${p}${JR(p)} 한 번 나누면?`, n / p, `${n} ÷ ${p} = ${n / p}. 몫이 1이 될 때까지 계속 나누면서 몇 번 나눴는지 센다.`),
    ]) || num(`다음을 만족시키는 자연수 ${A}의 값을 구하시오.${eq(`${sup(p, A)} = ${n}`)}`, e, `${n} = ${Array(e).fill(p).join(' × ')} = ${sup(p, e)}이므로 ${A} = ${e}`,
      `${n}${J(n, '을', '를')} ${p}${JR(p)} 몇 번 나눌 수 있는지 세어 보자.`);
  });
  add(0, '01', 3, 1, () => {
    let a, b, v; do { a = R(1, 4); b = R(1, 3); v = 2 ** a * 3 ** b; } while (v > 400 || a + b < 3);
    return ST(() => [
      SC('무엇부터 계산할까?', '거듭제곱', ['지수끼리 더하기', '밑끼리 곱하기'], '거듭제곱을 먼저 계산하고, 그다음에 곱한다.'),
      a > 1 && SN(`${sup(2, a)}의 값은?`, 2 ** a, `${Array(a).fill(2).join(' × ')} = ${2 ** a}`),
      b > 1 && SN(`${sup(3, b)}의 값은?`, 3 ** b, `${Array(b).fill(3).join(' × ')} = ${3 ** b}`),
    ]) || num(`다음을 계산하시오.${eq(FH([[2, a], [3, b]]))}`, v, `${2 ** a} × ${3 ** b} = ${v}`, '거듭제곱부터 계산하자. 2³은 2 × 3이 아니라 2 × 2 × 2이다.');
  });
  add(0, '01', 3, 2, () => {
    let a, b, n; do { a = R(1, 5); b = R(1, 3); n = 2 ** a * 3 ** b; } while (n > 500 || a + b < 3);
    return ST(() => [
      SN(`${n}${J(n, '을', '를')} 2로 나눌 수 있을 만큼 나누면 마지막에 남는 수는?`, 3 ** b, `${n} = ${2 ** a} × ${3 ** b}`),
      SN(`${2 ** a} = ${sup(2, A)}일 때, ${A}의 값은?`, a, a === 1 ? `2 = ${sup(2, 1)} → ${A} = 1` : `${2 ** a} = ${Array(a).fill(2).join(' × ')} → ${A} = ${a}`),
      SN(`${3 ** b} = ${sup(3, B)}일 때, ${B}의 값은?`, b, b === 1 ? `3 = ${sup(3, 1)} → ${B} = 1` : `${3 ** b} = ${Array(b).fill(3).join(' × ')} → ${B} = ${b}`),
    ]) || num(`${n} = ${sup(2, A)} × ${sup(3, B)}일 때, 자연수 ${A}, ${B}에 대하여 ${A} + ${B}의 값을 구하시오.`, a + b, `${n} = ${FH([[2, a], [3, b]])}이므로 ${A} = ${a}, ${B} = ${b} → ${a + b}`,
      '2로 나눌 수 있을 만큼 나누고, 남은 수를 3으로 나누자.');
  });
  // 01-04 소인수분해
  const randFac = (lo, hi, k) => {
    for (let t = 0; t < 500; t++) {
      const kk = k || R(2, 3), ps = sample([2, 3, 5, 7, 11], kk).sort((a, b) => a - b);
      const f = ps.map(p => [p, p <= 3 ? R(1, 4) : p <= 7 ? R(1, 2) : 1]), v = fval(f);
      if (v >= lo && v <= hi) return f;
    }
    return [[2, 3], [3, 2]];
  };
  add(0, '01', 4, 1, () => {
    let f; do { f = randFac(24, 400); } while (!f.some(([, e]) => e > 1));
    const n = fval(f), right = FH(f), w = [];
    const i = f.findIndex(([, e]) => e > 1);
    w.push(f.map(([p, e], j) => (j === i ? String(p ** e) : e1(p, e))).join(' × '));
    w.push(FH(f.map(([p, e], j) => [p, j === 0 ? e + 1 : e])));
    w.push(FH(f.map(([p, e], j) => [p, j === f.length - 1 ? (e > 1 ? e - 1 : e + 1) : e])));
    const d = divisors(n).filter(x => x > 3 && x < n && !isPrime(x) && !isPrime(n / x));
    if (d.length) { const a = pick(d); w.push(`${a} × ${n / a}`); }
    return ST(() => [
      SC('소인수분해는 어떻게 나타내는 것일까?', '소수들만의 곱으로', ['두 자연수의 곱으로', '소수들의 합으로'], '4, 9 같은 합성수가 남아 있으면 소인수분해가 끝난 것이 아니다.'),
      SN(`${n}${J(n, '을', '를')} ${f[0][0]}${JR(f[0][0])} 한 번 나누면?`, n / f[0][0], `${n} ÷ ${f[0][0]} = ${n / f[0][0]}. 같은 수로 나눌 수 있을 때까지 계속 나눈다.`),
      SN(`${n}${J(n, '은', '는')} ${f[0][0]}${JR(f[0][0])} 모두 몇 번 나누어질까?`, f[0][1], `${f[0][0]}${JR(f[0][0])} ${f[0][1]}번 → ${e1(f[0][0], f[0][1])}`, '번'),
    ]) || cho(`다음 수를 소인수분해한 것으로 옳은 것은?${eq(n)}`, right, shuffle(w), `${n}${J(n, '을', '를')} 작은 소수부터 차례로 나누면 ${n} = ${right}`,
      '몫이 1이 될 때까지 소수로만 나누자. 4, 8, 9 같은 합성수가 남아 있으면 소인수분해가 아니다.');
  });
  add(0, '01', 4, 2, () => {
    let a, b, c, n; do { a = R(1, 3); b = R(1, 2); c = pick([5, 7, 11, 13]); n = 2 ** a * 3 ** b * c; } while (n > 600);
    const C = V('c');
    return ST(() => [
      SN(`${n}${J(n, '을', '를')} 2로 나눌 수 있을 만큼 나누면 남는 수는?`, 3 ** b * c, `2로 ${a}번 나누어지므로 ${A} = ${a}이고, ${3 ** b * c}${J(3 ** b * c, '이', '가')} 남는다.`),
      SN(`${3 ** b * c}${J(3 ** b * c, '을', '를')} 3으로 나눌 수 있을 만큼 나누면 남는 수는?`, c, `3으로 ${b}번 나누어지므로 ${B} = ${b}이고, 남은 소수가 ${C} = ${c}이다.`),
    ]) || num(`${n}${J(n, '을', '를')} 소인수분해하면 ${sup(2, A)} × ${sup(3, B)} × ${C}일 때, ${A} + ${B} + ${C}의 값을 구하시오. (단, ${C}는 소수)`, a + b + c,
      `${n} = ${FH([[2, a], [3, b], [c, 1]])} → ${A} = ${a}, ${B} = ${b}, ${C} = ${c} → ${a + b + c}`, '소인수분해를 끝까지 한 다음, 지수와 소인수를 하나씩 맞춰 보자.');
  });
  // 01-05 소인수 구하기
  add(0, '01', 5, 1, () => {
    let f; do { f = randFac(30, 500); } while (f.length < 2);
    const n = fval(f), ps = f.map(x => x[0]);
    const comps = divisors(n).filter(d => d > 3 && !isPrime(d) && d < n);
    const others = PR.filter(p => p < 20 && n % p);
    const bad = sample(comps, Math.min(2, comps.length));
    for (const o of shuffle(others)) { if (bad.length >= 5 - ps.length) break; bad.push(o); }
    return ST(() => [
      SC('소인수를 찾으려면 무엇부터 할까?', '소인수분해하기', ['약수의 개수 세기', '배수 찾기'], '소인수는 소인수분해한 식에 나오는 소수이다.'),
      SFac(n),
      ...bad.filter(b => !isPrime(b)).slice(0, 1).map(b => OX(`${b}${J(b, '은', '는')} ${n}의 소인수이다.`, false, `${b} = ${FH(factor(b))}${factor(b).slice(-1)[0][1] > 1 ? '은' : J(factor(b).slice(-1)[0][0], '은', '는')} 합성수이다. 약수이지만 소인수는 아니다.`)),
    ]) || mul(`다음 중 ${n}의 <b>소인수</b>를 모두 고르시오.`, [...ps.map(p => [String(p), true]), ...bad.map(b => [String(b), false])],
      `${n} = ${FH(f)} → 소인수는 ${ps.join(', ')}`, '먼저 소인수분해! 소인수는 소수인 인수만이다. 4, 6처럼 합성수인 약수는 소인수가 아니다.');
  });
  add(0, '01', 5, 1, () => {
    let f; do { f = randFac(30, 600); } while (f.length < 2);
    const n = fval(f), s = f.reduce((t, [p]) => t + p, 0);
    return ST(() => [
      SFac(n),
      SC('소인수만 바르게 쓴 것은?', f.map(x => x[0]).join(', '), [f.flatMap(([p, e]) => Array(e).fill(p)).join(', '), `1, ${f.map(x => x[0]).join(', ')}`, f.map(([p, e]) => p ** e).join(', '), String(f[0][0])], '소인수는 지수와 상관없이 한 번씩만 쓴다. 1은 소수가 아니므로 소인수가 아니다.'),
    ]) || num(`${n}의 모든 소인수의 합을 구하시오.`, s, `${n} = ${FH(f)} → 소인수 ${f.map(x => x[0]).join(', ')} → 합 ${s}`, '소인수는 지수와 상관없이 한 번씩만 더한다.');
  });
  // 01-06 제곱인 수 만들기
  const sqPick = () => { let f, n, k; do { f = randFac(40, 600); n = fval(f); k = f.filter(([, e]) => e % 2).reduce((s, [p]) => s * p, 1); } while (k === 1 || n / k < 4); return [f, n, k]; };
  add(0, '01', 6, 2, () => {
    const [f, n, k] = sqPick(), div = chance(0.4);
    const ex = `${n} = ${FH(f)}에서 지수가 홀수인 소인수: ${f.filter(([, e]) => e % 2).map(x => x[0]).join(', ')} → ${A} = ${k}`;
    if (div) return ST(() => [
      SFac(n),
      SC('어떤 자연수의 제곱이 되려면 소인수의 지수가 모두 어떤 수여야 할까?', '짝수', ['홀수', '1'], '예: 36 = 6 × 6 = 2² × 3²처럼 지수가 모두 짝수이다.'),
      SOdd(f),
    ]) || num(`${n}${J(n, '을', '를')} 가능한 한 작은 자연수 ${A}로 나누어 어떤 자연수의 제곱이 되게 하려고 한다. ${A}의 값을 구하시오.`, k,
      ex + `<br>${n} ÷ ${k} = ${n / k} = ${Math.sqrt(n / k)} × ${Math.sqrt(n / k)}`, '소인수분해해서 지수가 홀수인 소인수를 하나씩 나누어 없애자.', { v: () => Number.isInteger(Math.sqrt(n / k)) });
    return ST(() => [
      SFac(n),
      SC('어떤 자연수의 제곱이 되려면 소인수의 지수가 모두 어떤 수여야 할까?', '짝수', ['홀수', '1'], '예: 36 = 6 × 6 = 2² × 3²처럼 지수가 모두 짝수이다.'),
      SOdd(f),
    ]) || num(`${n}에 가능한 한 작은 자연수 ${A}를 곱하여 어떤 자연수의 제곱이 되게 하려고 한다. ${A}의 값을 구하시오.`, k,
      ex + `<br>${n} × ${k} = ${n * k} = ${Math.sqrt(n * k)} × ${Math.sqrt(n * k)}`, '소인수분해해서 지수가 모두 짝수가 되도록 모자란 소인수를 곱하자.', { v: () => Number.isInteger(Math.sqrt(n * k)) });
  });
  add(0, '01', 6, 3, () => {
    const [f, n, k] = sqPick(), r = Math.sqrt(n * k);
    return ST(() => [
      SFac(n),
      SN('곱해야 하는 가장 작은 자연수는?', k, `지수가 홀수인 소인수 ${f.filter(([, e]) => e % 2).map(x => x[0]).join(', ')}${J(f.filter(([, e]) => e % 2).slice(-1)[0][0], '을', '를')} 한 번씩 더 곱하면 지수가 모두 짝수가 된다 → ${k}`),
      SC(`${n} × ${k}${J(k, '을', '를')} 소인수분해하면?`, FH(factor(n * k)), [FH(factor(r)), ...facW(factor(n * k))], `지수가 모두 짝수이다. 지수를 반으로 줄이면 ${FH(factor(r))}의 제곱이라는 것을 알 수 있다.`),
    ]) || num(`${n}에 가능한 한 작은 자연수를 곱하여 어떤 자연수의 제곱이 되게 할 때, 그 '어떤 자연수'를 구하시오.`, r,
      `${n} = ${FH(f)} → 곱할 수 ${k} → ${n} × ${k} = ${n * k} = ${r}²<br>구하는 것은 곱할 수가 아니라 ${r}`, '곱할 수를 구한 뒤, 무엇의 제곱이 되었는지까지 구해야 끝이다.', { v: () => r * r === n * k });
  });
  // 02-01 약수 구하기
  add(0, '02', 1, 1, () => {
    const [p, q] = sample([2, 3, 5, 7], 2).sort((a, b) => a - b), a = R(2, 3), b = R(1, 2);
    const divs = [];
    for (let i = 0; i <= a; i++) for (let j = 0; j <= b; j++) if (i + j > 0 && !(i === a && j === b)) divs.push(FH([[p, i], [q, j]].filter(x => x[1])));
    const r = pick([2, 3, 5, 7, 11].filter(x => x !== p && x !== q));
    const non = pick([FH([[p, a + 1]]), FH([[q, b + 1]]), FH([[p, 1], [q, b + 1]]), FH([[p, a], [r, 1]]), FH([[p, 1], [q, 1], [r, 1]].sort((x, y) => x[0] - y[0]))]);
    const nn = FH([[p, a], [q, b]]);
    return ST(() => [
      SC(`${nn}의 약수에서 ${p}의 지수는 얼마까지 될 수 있을까?`, `${a} 이하`, [`${a + 1} 이하`, '얼마든지'], `원래 수에 ${p}${J(p, '이', '가')} ${a}번만 곱해져 있으므로 약수에도 ${a}번까지만 들어간다.`),
      SC(`${q}의 지수는 얼마까지 될 수 있을까?`, `${b} 이하`, [`${b + 1} 이하`, '얼마든지'], `${q}${J(q, '은', '는')} ${b}번까지만 들어간다.`),
      OX(`${r}${J(r, '이', '가')} 들어 있는 수도 약수가 될 수 있다.`, false, `${nn}에는 ${r}${J(r, '이', '가')} 없으므로 ${r}의 배수는 약수가 될 수 없다.`),
    ]) || cho(`다음 중 ${nn}의 약수가 <b>아닌</b> 것은?`, non, sample(divs, 4), `${nn}의 약수는 ${p}의 지수가 ${a} 이하, ${q}의 지수가 ${b} 이하이고 다른 소인수는 없는 수이다.`,
      '지수가 원래 수보다 크거나, 없는 소인수가 들어 있으면 약수가 아니다.', { n: 5 });
  });
  add(0, '02', 1, 2, () => {
    let n, d; do { n = R(24, 100); d = divisors(n); } while (d.length < 6);
    const k = R(3, d.length - 2), pairs = [];
    for (let i = 0; i < Math.ceil(d.length / 2); i++) pairs.push(`${d[i]} × ${d[d.length - 1 - i]}`);
    return ST(() => [
      SC('약수를 빠뜨리지 않고 찾는 방법은?', `곱해서 ${n}${J(n, '이', '가')} 되는 두 수를 짝으로 찾기`, [`${n}에 1, 2, 3을 차례로 곱하기`, '홀수로만 나누어 보기'], `1 × ${n}부터 시작해서 짝을 차례로 찾는다.`),
      SN(`${d[1]} × □ = ${n}일 때, □에 알맞은 수는?`, n / d[1], `${d[1]} × ${n / d[1]} = ${n} → ${d[1]}${J(d[1], '과', '와')} ${n / d[1]}${J(n / d[1], '은', '는')} 둘 다 약수이다.`),
      SN(`${n}의 약수는 모두 몇 개일까?`, d.length, `${pairs.join(', ')} → ${d.length}개. 이제 작은 수부터 차례로 세면 된다.`, '개'),
    ]) || num(`${n}의 약수를 작은 수부터 차례로 나열할 때, ${k}번째 수를 구하시오.`, d[k - 1], `곱해서 ${n}${J(n, '이', '가')} 되는 짝: ${pairs.join(', ')}<br>약수: ${d.join(', ')} → ${k}번째는 ${d[k - 1]}`,
      '곱해서 그 수가 되는 두 수를 짝으로 찾으면 빠뜨리지 않는다.');
  });
  // 02-02 약수의 개수
  add(0, '02', 2, 1, () => {
    const k = R(2, 3), ps = sample([2, 3, 5, 7, 11], k).sort((a, b) => a - b), f = ps.map(p => [p, R(1, 4)]);
    const c = f.reduce((s, [, e]) => s * (e + 1), 1);
    return ST(() => [
      SC('약수의 개수는 어떻게 구할까?', '(지수 + 1)을 모두 곱한다', ['지수를 모두 곱한다', '지수를 모두 더한다'], '예: 2³의 약수는 1, 2, 2², 2³의 4개이다. 1이 있어서 지수보다 하나 더 많다.'),
      SDiv(f),
    ]) || num(`다음 수의 약수의 개수를 구하시오.${eq(FH(f))}`, c, `${plus1(f)} = ${c}개`, '각 소인수의 (지수 + 1)을 모두 곱하자.', { unit: '개' });
  });
  add(0, '02', 2, 2, () => {
    let n; do { n = R(36, 400); } while (ndiv(n) < 6 || factor(n).length < 2);
    const f = factor(n), c = ndiv(n);
    return ST(() => [
      SFac(n),
      SDiv(f),
    ]) || num(`${n}의 약수의 개수를 구하시오.`, c, `${n} = ${FH(f)} → ${plus1(f)} = ${c}개`, '먼저 소인수분해를 끝까지! 그다음 (지수 + 1)끼리 곱한다.', { unit: '개', v: () => divisors(n).length === c });
  });
  add(0, '02', 2, 2, () => {
    const cs = []; let guard = 0;
    while (cs.length < 4 && guard++ < 400) { const n = R(20, 200), c = ndiv(n); if (!cs.some(x => x[1] === c || x[0] === n)) cs.push([n, c]); }
    cs.sort((a, b) => b[1] - a[1]);
    return ST(() => [
      SC('무엇을 비교해야 할까?', '소인수분해해서 구한 (지수 + 1)의 곱', ['수의 크기', '가장 큰 소인수'], '수가 커도 약수는 적을 수 있다.'),
      ...cs.slice(0, 2).sort((x, y) => x[0] - y[0]).map(([n, c]) => SN(`${n} = ${FH(factor(n))}의 약수는 몇 개일까?`, c, `${plus1(factor(n))} = ${c}개`, '개')),
    ]) || cho('다음 중 약수의 개수가 가장 많은 것은?', String(cs[0][0]), cs.slice(1).map(x => String(x[0])), cs.map(([n, c]) => `${n} = ${FH(factor(n))} → ${c}개`).join('<br>'),
      '수의 크기가 아니라 소인수분해한 지수로 판단하자.');
  });
  // 02-03 약수의 개수가 주어질 때 지수 구하기
  add(0, '02', 3, 2, () => {
    if (chance(0.5)) {
      const a = R(1, 5), q = pick([3, 5, 7]), b = R(1, 3), K = (a + 1) * (b + 1);
      return ST(() => [
      SC('약수의 개수를 나타내는 식은?', `(${A} + 1) × (${b} + 1)`, [`${A} × ${b}`, `(${A} + 1) + (${b} + 1)`], b === 1 ? `${q}${J(q, '은', '는')} 지수가 1이므로 (1 + 1)을 곱한다.` : '각 소인수의 (지수 + 1)을 곱한다.'),
      SN(`(${A} + 1) × ${b + 1} = ${K}일 때, ${A} + 1의 값은?`, a + 1, `${K} ÷ ${b + 1} = ${a + 1}`),
    ]) || num(`${sup(2, A)} × ${e1(q, b)}의 약수의 개수가 ${K}개일 때, 자연수 ${A}의 값을 구하시오.`, a, `(${A} + 1) × (${b} + 1) = ${K} → ${A} + 1 = ${a + 1} → ${A} = ${a}`,
        '약수의 개수 = (지수 + 1)의 곱. 거꾸로 풀자. 지수가 없는 소인수는 지수가 1이다.');
    }
    const a = R(1, 4), K = (a + 1) * 6;
    return ST(() => [
      SC('3의 지수는 얼마일까?', '1', ['0', '3'], '3은 3¹이다. 그래서 (1 + 1)을 곱해야 한다.'),
      SC('약수의 개수를 나타내는 식은?', `(${A} + 1) × (1 + 1) × (2 + 1)`, [`(${A} + 1) × (2 + 1)`, `${A} × 1 × 2`], '세 소인수의 (지수 + 1)을 모두 곱한다.'),
      SN(`(${A} + 1) × 6 = ${K}일 때, ${A} + 1의 값은?`, a + 1, `${K} ÷ 6 = ${a + 1}`),
    ]) || num(`${sup(2, A)} × 3 × ${sup(5, 2)}의 약수의 개수가 ${K}개일 때, 자연수 ${A}의 값을 구하시오.`, a, `(${A} + 1) × (1 + 1) × (2 + 1) = ${K} → ${A} + 1 = ${a + 1} → ${A} = ${a}`,
      '3은 3¹이라 (1 + 1)을 곱해야 한다.');
  });
  // 02-04 약수의 개수가 주어질 때 □ 안에 들어갈 수 있는 자연수
  add(0, '02', 4, 3, () => {
    for (let t = 0; t < 100; t++) {
      const [p, a] = pick([[2, 2], [2, 3], [3, 2], [2, 1]]), pa = p ** a;
      const cnt = [2, 3, 4, 5, 7, 8, 9, 11, 16, 25, 27, 6, 10, 32, 49, 13].map(c => [c, ndiv(pa * c)]);
      const freq = {}; cnt.forEach(([, k]) => (freq[k] = (freq[k] || 0) + 1));
      const Ks = Object.keys(freq).map(Number).filter(k => freq[k] >= 2 && freq[k] <= 7);
      if (!Ks.length) continue;
      const K = pick(Ks), good = cnt.filter(x => x[1] === K).map(x => x[0]), bad = cnt.filter(x => x[1] !== K).map(x => x[0]);
      const g = sample(good, Math.min(good.length, R(2, 3))), bd = sample(bad, 5 - g.length);
      const ex = [...g, ...bd].sort((x, y) => x - y).map(c => `□ = ${c}: ${FH(factor(pa * c))} → ${ndiv(pa * c)}개`).join('<br>');
      return ST(() => [
      SC('□에 들어갈 수 있는지 어떻게 확인할까?', '□에 수를 넣고 소인수분해해서 약수의 개수를 센다', [`□가 ${K}의 약수인지 본다`, '□가 소수인지만 본다'], `□에 넣은 수에 ${p}${J(p, '이', '가')} 들어 있으면 지수가 합쳐진다.`),
      ...(() => { const al = [...g, ...bd], c1 = al.find(c => c % p === 0) || g[0], c2 = (g.includes(c1) ? bd : g).find(c => c !== c1); return [c1, c2].filter(Boolean).map(c => SN(`□ = ${c}이면 ${FH(factor(pa * c))}이다. 약수는 몇 개일까?`, ndiv(pa * c), `${plus1(factor(pa * c))} = ${ndiv(pa * c)}개 → ${ndiv(pa * c) === K ? '들어갈 수 있다.' : '들어갈 수 없다.'}`, '개')); })(),
    ]) || mul(`${e1(p, a)} × □의 약수의 개수가 ${K}개일 때, □ 안에 들어갈 수 있는 자연수를 모두 고르시오.`, [...g.map(c => [String(c), true]), ...bd.map(c => [String(c), false])], ex,
        '□에 직접 넣고 소인수분해해서 약수의 개수를 세자. □가 같은 소수의 거듭제곱이면 지수가 합쳐진다!');
    }
  });
  add(0, '02', 4, 2, () => {
    const [p, a] = pick([[2, 2], [2, 3], [3, 2], [3, 1], [2, 1]]), pa = p ** a;
    const K = pick([(a + 1) * 2, (a + 1) * 3, a + 3]);
    let c = 2; while (ndiv(pa * c) !== K && c < 3000) c++;
    return ST(() => [
      SC('가장 작은 수를 찾는 방법은?', '□에 작은 수부터 차례로 넣어 본다', ['□에 가장 큰 수를 넣어 본다', `□에 ${K}${J(K, '을', '를')} 넣는다`], `같은 소수 ${p}${J(p, '이', '가')} 들어가면 지수가 합쳐지는 것에 주의한다.`),
      ...range(2, Math.min(c, 3)).map(d => SN(`□ = ${d}이면 ${FH(factor(pa * d))}이다. 약수는 몇 개일까?`, ndiv(pa * d), `${plus1(factor(pa * d))} = ${ndiv(pa * d)}개 → ${ndiv(pa * d) === K ? '찾았다!' : `${K}개가 아니므로 다음 수를 넣어 본다.`}`, '개')),
    ]) || num(`${e1(p, a)} × □의 약수의 개수가 ${K}개일 때, □ 안에 들어갈 수 있는 가장 작은 자연수를 구하시오.`, c,
      `□ = ${c}이면 ${FH(factor(pa * c))} → 약수 ${K}개. ${c}보다 작은 수를 넣으면 ${K}개가 되지 않는다.`, '작은 수부터 넣어 보되, 같은 소수가 들어가면 지수가 합쳐지는 것에 주의!',
      { v: () => ndiv(pa * c) === K && range(1, c - 1).every(d => ndiv(pa * d) !== K) });
  });

  // ════════════════ Ⅰ-2 최대공약수와 최소공배수 (mid 1) ════════════════
  // 01-01 서로소
  add(1, '01', 1, 1, () => {
    const items = [], want = R(2, 3); let guard = 0;
    while (items.length < 5 && guard++ < 800) {
      const a = R(4, 40), b = R(4, 40); if (a >= b) continue;
      const cop = gcd(a, b) === 1, ok = items.filter(i => i[1]).length;
      if (cop && ok >= want) continue; if (!cop && items.length - ok >= 5 - want) continue;
      if (items.some(i => i[2] === a + ',' + b)) continue;
      if (!cop && gcd(a, b) === 2 && chance(0.6)) continue;     // 둘 다 짝수인 쉬운 함정은 줄인다
      items.push([`${a}, ${b}`, cop, a + ',' + b]);
    }
    return ST(() => [
      SC('두 수가 서로소라는 것은?', '최대공약수가 1이라는 것', ['두 수가 모두 소수라는 것', '공약수가 하나도 없다는 것'], '공약수가 1뿐이면 서로소이다. 소수가 아니어도 된다.'),
      ...[items.find(i => !i[1]), items.find(i => i[1])].filter(Boolean).map(i => { const [a, b] = i[2].split(',').map(Number), g = gcd(a, b); return SN(`${a}${J(a, '과', '와')} ${b}의 최대공약수는?`, g, g === 1 ? '1 말고는 공약수가 없다 → 서로소이다.' : `둘 다 ${g}${JR(g)} 나누어떨어진다 → 서로소가 아니다.`); }),
    ]) || mul('다음 중 두 수가 <b>서로소</b>인 것을 모두 고르시오.', items.map(i => [i[0], i[1]]),
      items.map(([, c, k]) => { const [a, b] = k.split(',').map(Number); return `${a}, ${b}: 최대공약수 ${gcd(a, b)} → ${c ? '서로소' : '서로소 아님'}`; }).join('<br>'),
      '두 수의 최대공약수가 1이면 서로소. 둘 다 홀수여도 3, 5, 7 같은 공약수가 있을 수 있다.');
  });
  add(1, '01', 1, 2, () => {
    const m = pick([6, 10, 12, 14, 15, 21]), n = pick([20, 24, 30, 36, 40]);
    const c = range(1, n).filter(k => gcd(k, m) === 1).length, ps = factor(m).map(x => x[0]);
    return ST(() => [
      SC(`${m}의 소인수를 모두 쓴 것은?`, ps.join(', '), [`1, ${ps.join(', ')}`, divisors(m).slice(1).join(', '), String(ps[0])], `${m} = ${FH(factor(m))}`),
      SC(`${m}${J(m, '과', '와')} 서로소인 수는 어떤 수일까?`, `${ps.map(p => p + '의 배수').join('도, ')}도 아닌 수`, [`${m}의 배수가 아닌 수`, `${m}의 약수가 아닌 수`], `${ps.join(', ')} 중 하나라도 공약수로 가지면 서로소가 아니다.`),
      m < n && SN(`1부터 ${m}까지의 수 중 ${m}${J(m, '과', '와')} 서로소인 수는 몇 개일까?`, range(1, m).filter(k => gcd(k, m) === 1).length, `${range(1, m).filter(k => gcd(k, m) === 1).join(', ')} → 이제 ${n}까지 이어서 세자.`, '개'),
    ]) || num(`1부터 ${n}까지의 자연수 중에서 ${m}${J(m, '과', '와')} 서로소인 수는 모두 몇 개인지 구하시오.`, c,
      `${m} = ${FH(factor(m))}이므로 ${ps.map(p => p + '의 배수').join('도, ')}도 아닌 수를 센다 → ${c}개`, `${m}의 소인수의 배수를 지우고 남은 수를 세자. 1도 서로소다.`, { unit: '개' });
  });
  const T21 = [
    ['서로소인 두 자연수의 최대공약수는 1이다.', '최대공약수가 1인 두 수를 서로소라고 한다.'],
    ['서로 다른 두 소수는 항상 서로소이다.', '공약수가 1뿐이다.'],
    ['1과 모든 자연수는 서로소이다.', '1과의 최대공약수는 항상 1이다.'],
    ['연속하는 두 자연수는 서로소이다.', '예: 8과 9의 최대공약수는 1이다.'],
    ['두 짝수는 서로소가 아니다.', '2가 공약수이다.'],
  ];
  const F21 = [
    ['서로소인 두 수는 모두 소수이다.', '8과 9는 서로소지만 둘 다 소수가 아니다.'],
    ['두 홀수는 항상 서로소이다.', '9와 15는 3이 공약수이다.'],
    ['서로소인 두 수는 공약수가 없다.', '1은 항상 공약수이다.'],
    ['두 합성수는 서로소가 될 수 없다.', '4와 9는 둘 다 합성수지만 서로소이다.'],
    ['서로소인 두 수의 최소공배수는 1이다.', '서로소인 두 수의 최소공배수는 두 수의 곱이다.'],
  ];
  add(1, '01', 1, 1, () => tfq('서로소에 대한 설명으로', T21, F21, '반례를 찾아보자. 8과 9, 9와 15를 떠올려 보자.'));
  // 01-02 최대공약수 구하기
  const ePair = () => {
    const fA = [[2, R(1, 4)], [3, R(1, 3)]], fB = [[2, R(1, 4)], [3, R(1, 3)]];
    if (chance(0.6)) fA.push([5, R(1, 2)]); if (chance(0.5)) fB.push([7, 1]);
    return [fA, fB];
  };
  const gF = (fA, fB) => fA.filter(([p]) => fB.some(([q]) => q === p)).map(([p, e]) => [p, Math.min(e, fB.find(([q]) => q === p)[1])]);
  const lF = (fA, fB) => { const m = new Map(); [...fA, ...fB].forEach(([p, e]) => m.set(p, Math.max(m.get(p) || 0, e))); return [...m].sort((a, b) => a[0] - b[0]); };
  const eOf = (f, p) => (f.find(x => x[0] === p) || [p, 0])[1];
  add(1, '01', 2, 1, () => {
    const [fA, fB] = ePair(), g = gF(fA, fB), l = lF(fA, fB);
    const w = [FH(l), FH([...g, [5, 1]]), FH(g.map(([p]) => [p, Math.max(eOf(fA, p), eOf(fB, p))])), FH(g.map(([p, e], i) => [p, i ? e : e + 1])), FH(g.map(([p]) => [p, eOf(fA, p) + eOf(fB, p)]))];
    return ST(() => [
      SC('최대공약수에 들어가는 소인수는?', '두 수에 공통으로 있는 소인수만', ['두 수에 나오는 모든 소인수', '큰 수에 있는 소인수만'], '공약수는 두 수를 모두 나누어야 하므로 공통인 소인수만 들어간다.'),
      SN('공통인 2의 지수는 얼마로 해야 할까?', eOf(g, 2), `2의 지수: ${eLo(eOf(fA, 2), eOf(fB, 2))}`),
      SN('공통인 3의 지수는 얼마로 해야 할까?', eOf(g, 3), `3의 지수: ${eLo(eOf(fA, 3), eOf(fB, 3))}`),
    ]) || cho(`두 수 ${FH(fA)}, ${FH(fB)}의 최대공약수는?`, FH(g), w, `공통인 소인수 2, 3만 고르고 지수는 작은 쪽 → ${FH(g)}`, '최대공약수: 공통인 소인수만, 지수는 작은 것으로.');
  });
  add(1, '01', 2, 1, () => {
    let g, m, n; do { g = R(3, 18); m = R(2, 9); n = R(2, 9); } while (gcd(m, n) !== 1 || m === n || g * Math.max(m, n) > 200);
    const a = g * Math.min(m, n), b = g * Math.max(m, n);
    return ST(() => [
      SFac(a),
      SFac(b),
      SC('최대공약수는 소인수를 어떻게 고를까?', '공통인 소인수만, 지수는 작은 쪽', ['모든 소인수, 지수는 큰 쪽', '공통인 소인수만, 지수는 큰 쪽'], `${FN(g)}${factor(g).length > 1 || factor(g)[0][1] > 1 ? `${factor(g).slice(-1)[0][1] > 1 ? '을' : J(factor(g).slice(-1)[0][0], '을', '를')} 계산하면 된다.` : ' 하나만 공통이다.'}`),
    ]) || num(`두 수 ${a}, ${b}의 최대공약수를 구하시오.`, g, `${a} = ${FH(factor(a))}, ${b} = ${FH(factor(b))} → 공통인 소인수의 작은 지수: ${FH(factor(g))} = ${g}`,
      '두 수를 소인수분해해서 공통인 소인수만, 지수는 작은 쪽을 골라 곱하자.', { v: () => gcd(a, b) === g });
  });
  add(1, '01', 2, 2, () => {
    let g, ks; do { g = R(2, 12); ks = sample(range(2, 9), 3); } while (ks.reduce(gcd) !== 1 || g * Math.max(...ks) > 150);
    const ns = ks.map(k => k * g).sort((a, b) => a - b);
    return ST(() => [
      SC('세 수의 최대공약수에는 어떤 소인수가 들어갈까?', '세 수 모두에 있는 소인수', ['두 수에만 있는 소인수도', '한 수에만 있는 소인수도'], '한 수에라도 없으면 공통인 소인수가 아니다.'),
      SN(`먼저 두 수 ${ns[0]}${J(ns[0], '과', '와')} ${ns[1]}의 최대공약수는?`, gcd(ns[0], ns[1]), `${FE(ns[0])}, ${FE(ns[1])} → ${gcd(ns[0], ns[1])}. 이제 이 수와 ${ns[2]}의 최대공약수를 구하면 된다.`),
    ]) || num(`세 수 ${ns.join(', ')}의 최대공약수를 구하시오.`, g, ns.map(n => `${n} = ${FH(factor(n))}`).join(', ') + ` → ${g}`, '세 수 모두에 공통인 소인수만 골라야 한다.',
      { v: () => ns.reduce(gcd) === g });
  });
  // 01-03 공약수와 최대공약수
  add(1, '01', 3, 1, () => {
    if (chance(0.5)) {
      const g = pick([12, 18, 20, 24, 28, 30, 36, 40, 42, 45, 48, 60]);
      return ST(() => [
      SC('두 수의 공약수는 무엇과 같을까?', '최대공약수의 약수', ['최대공약수의 배수', '최대공약수의 소인수'], `예: 최대공약수가 6이면 공약수는 1, 2, 3, 6이다.`),
      SFac(g),
      SDiv(factor(g)),
    ]) || num(`두 자연수의 최대공약수가 ${g}일 때, 두 수의 공약수는 모두 몇 개인지 구하시오.`, ndiv(g), `공약수는 최대공약수의 약수 → ${g}의 약수: ${divisors(g).join(', ')} → ${ndiv(g)}개`,
        '공약수는 최대공약수의 약수와 같다.', { unit: '개' });
    }
    const f = [[2, R(1, 3)], [3, R(1, 2)]]; if (chance(0.5)) f.push([5, 1]);
    const c = f.reduce((s, [, e]) => s * (e + 1), 1);
    return ST(() => [
      SC('두 수의 공약수는 무엇과 같을까?', '최대공약수의 약수', ['최대공약수의 배수', '최대공약수의 소인수'], `예: 최대공약수가 6이면 공약수는 1, 2, 3, 6이다.`),
      SDiv(f),
    ]) || num(`두 자연수의 최대공약수가 ${FH(f)}일 때, 두 수의 공약수는 모두 몇 개인지 구하시오.`, c, `공약수 = 최대공약수의 약수 → ${plus1(f)} = ${c}개`,
      '공약수는 최대공약수의 약수! 약수의 개수 공식을 쓰자.', { unit: '개' });
  });
  add(1, '01', 3, 2, () => {
    const [fA, fB] = ePair(), g = gF(fA, fB), e2_ = eOf(g, 2), e3_ = eOf(g, 3), divs = [];
    for (let i = 0; i <= e2_; i++) for (let j = 0; j <= e3_; j++) if (i + j) divs.push(FH([[2, i], [3, j]].filter(x => x[1])));
    const non = pick([FH([[2, e2_ + 1]]), FH([[3, e3_ + 1]]), FH([[2, 1], [3, e3_ + 1]]), FH([[2, e2_], [3, e3_], [5, 1]]), FH([[2, e2_ + 1], [3, 1]])]);
    return ST(() => [
      SC('공약수인지 알아보려면 무엇을 먼저 구할까?', '최대공약수', ['최소공배수', '두 수의 곱'], '공약수는 모두 최대공약수의 약수이다.'),
      SC('두 수의 최대공약수는?', FH(g), [FH(lF(fA, fB)), FH(g.map(([p, e]) => [p, e + 1])), FH(g.map(([p, e], i) => [p, i ? e + 1 : e]))], '공통인 소인수 2, 3만 고르고 지수는 작은 쪽으로 한다.'),
      SC(`${FH(g)}의 약수에서 2의 지수는 얼마까지 될 수 있을까?`, `${e2_} 이하`, [`${e2_ + 1} 이하`, '얼마든지'], `3의 지수도 ${e3_} 이하여야 하고, 다른 소인수는 들어갈 수 없다.`),
    ]) || cho(`두 수 ${FH(fA)}, ${FH(fB)}의 공약수가 <b>아닌</b> 것은?`, non, sample(divs, 3), `최대공약수는 ${FH(g)} → 공약수는 이 수의 약수뿐이다.`, '먼저 최대공약수를 구하고, 그 약수인지 확인하자.');
  });
  // 01-04 최대공약수의 활용
  add(1, '01', 4, 2, () => {
    let g, m, n; do { g = R(4, 16); m = R(2, 7); n = R(2, 7); } while (gcd(m, n) !== 1 || m === n);
    const a = g * m, b = g * n, t = R(0, 2);
    if (t === 0) {
      const each = chance(0.4);
      return ST(() => [
      SC('남김없이 똑같이 나누어 주려면 학생 수는 어떤 수여야 할까?', `${a}${J(a, '과', '와')} ${b}의 공약수`, [`${a}${J(a, '과', '와')} ${b}의 공배수`, `${a}${J(a, '과', '와')} ${b}의 합`], '두 수를 모두 나누어떨어지게 하는 수 → 공약수. 가능한 한 많이 → 최대공약수'),
      SGc(a, b),
      each && SN('학생은 모두 몇 명일까?', g, `${a}${J(a, '과', '와')} ${b}의 최대공약수 → ${g}명`, '명'),
    ]) || num(`사과 ${a}개와 귤 ${b}개를 가능한 한 많은 학생들에게 남김없이 똑같이 나누어 주려고 한다. ${each ? '이때 한 학생이 받는 귤은 몇 개인지' : '몇 명에게 나누어 줄 수 있는지'} 구하시오.`,
        each ? n : g, `학생 수 = ${a}${J(a, '과', '와')} ${b}의 최대공약수 = ${g}명${each ? `<br>귤은 ${b} ÷ ${g} = ${n}개씩` : ''}`,
        '남김없이 똑같이 → 공약수, 가능한 한 많이 → 최대공약수.' + (each ? ' 구하는 것이 학생 수가 아니라는 점에 주의!' : ''), { unit: each ? '개' : '명' });
    }
    if (t === 1) {
      const cnt = chance(0.4);
      return ST(() => [
      SC('정사각형 타일을 빈틈없이 붙이려면 타일의 한 변은 어떤 길이여야 할까?', '가로와 세로의 공약수', ['가로와 세로의 공배수', '가로와 세로의 차'], '가로도 세로도 나누어떨어져야 한다 → 공약수. 가능한 한 큰 타일 → 최대공약수'),
      SGc(a, b),
      cnt && SN('타일의 한 변은 몇 cm일까?', g, `${a}${J(a, '과', '와')} ${b}의 최대공약수 → ${g} cm`, 'cm'),
      cnt && SN(`가로 ${a} cm에는 타일이 몇 장 들어갈까?`, m, `${a} ÷ ${g} = ${m}장, 세로에는 ${b} ÷ ${g} = ${n}장`, '장'),
    ]) || num(`가로 ${a} cm, 세로 ${b} cm인 직사각형 모양의 벽에 같은 크기의 정사각형 타일을 빈틈없이 붙이려고 한다. 가능한 한 큰 타일을 사용할 때, ${cnt ? '필요한 타일은 모두 몇 장인지' : '타일의 한 변의 길이를'} 구하시오.`,
        cnt ? m * n : g, `한 변 = ${a}${J(a, '과', '와')} ${b}의 최대공약수 = ${g} cm${cnt ? `<br>가로 ${a} ÷ ${g} = ${m}장, 세로 ${b} ÷ ${g} = ${n}장 → ${m} × ${n} = ${m * n}장` : ''}`,
        '빈틈없이 → 공약수, 가능한 한 크게 → 최대공약수.' + (cnt ? ' 한 변을 구한 다음 장수까지!' : ''), { unit: cnt ? '장' : 'cm' });
    }
    const r1 = R(1, g - 1), r2 = R(1, g - 1), P = a + r1, Qn = b + r2;
    return ST(() => [
      SN(`${P}에서 나머지 ${r1}${J(r1, '을', '를')} 빼면?`, a, `${a}${J(a, '은', '는')} 어떤 자연수로 나누어떨어진다.`),
      SN(`${Qn}에서 나머지 ${r2}${J(r2, '을', '를')} 빼면?`, b, `${b}도 어떤 자연수로 나누어떨어진다.`),
      SC(`${a}${J(a, '과', '와')} ${b}${J(b, '을', '를')} 모두 나누어떨어지게 하는 수 중 가장 큰 수는?`, '최대공약수', ['최소공배수', '두 수의 차'], '두 수를 모두 나누는 수 → 공약수, 가장 큰 수 → 최대공약수'),
    ]) || num(`어떤 자연수로 ${P}${J(P, '을', '를')} 나누면 ${r1}${J(r1, '이', '가')} 남고, ${Qn}${J(Qn, '을', '를')} 나누면 ${r2}${J(r2, '이', '가')} 남는다. 이러한 자연수 중에서 가장 큰 수를 구하시오.`, g,
      `${P} − ${r1} = ${a}, ${Qn} − ${r2} = ${b}${J(b, '은', '는')} 어떤 자연수로 나누어떨어진다 → ${a}${J(a, '과', '와')} ${b}의 최대공약수 ${g}`, '나머지를 빼면 나누어떨어진다. 그다음 최대공약수!',
      { v: () => P % g === r1 && Qn % g === r2 && range(g + 1, P).every(d => !(P % d === r1 && Qn % d === r2)) });
  });
  // 02-01 최소공배수 구하기
  add(1, '02', 1, 1, () => {
    const [fA, fB] = ePair(), g = gF(fA, fB), l = lF(fA, fB);
    const w = [FH(g), FH(l.filter(([p]) => p <= 3)), FH(l.map(([p, e]) => [p, e + 1])), FH(l.map(([p]) => [p, eOf(fA, p) + eOf(fB, p)])), FH(l.map(([p]) => [p, Math.min(eOf(fA, p) || 9, eOf(fB, p) || 9)]))];
    return ST(() => [
      SC('최소공배수에 들어가는 소인수는?', '두 수에 나오는 모든 소인수', ['두 수에 공통으로 있는 소인수만', '작은 수에 있는 소인수만'], '공배수는 두 수로 모두 나누어떨어져야 하므로 소인수가 빠지면 안 된다.'),
      SN('2의 지수는 얼마로 해야 할까?', eOf(l, 2), `2의 지수: ${eHi(eOf(fA, 2), eOf(fB, 2))}`),
      SN('3의 지수는 얼마로 해야 할까?', eOf(l, 3), `3의 지수: ${eHi(eOf(fA, 3), eOf(fB, 3))}`),
    ]) || cho(`두 수 ${FH(fA)}, ${FH(fB)}의 최소공배수는?`, FH(l), w, `모든 소인수를 빠짐없이 곱하고, 지수는 큰 쪽 → ${FH(l)}`, '최소공배수: 모든 소인수를 빠짐없이, 지수는 큰 것으로.');
  });
  add(1, '02', 1, 1, () => {
    let a, b, l; do { a = R(4, 40); b = R(4, 40); l = lcm(a, b); } while (a >= b || l > 400 || gcd(a, b) === 1 && chance(0.6) || l === b);
    return ST(() => [
      ...[a, b].filter(n => !isPrime(n)).slice(-1).map(SFac),
      SC('최소공배수는 소인수를 어떻게 고를까?', '모든 소인수, 지수는 큰 쪽', ['공통인 소인수만, 지수는 작은 쪽', '모든 소인수, 지수는 작은 쪽'], '두 수로 모두 나누어떨어지려면 소인수가 빠짐없이 들어 있어야 한다.'),
      SLc(a, b),
    ]) || num(`두 수 ${a}, ${b}의 최소공배수를 구하시오.`, l, `${a} = ${FH(factor(a))}, ${b} = ${FH(factor(b))} → ${FH(factor(l))} = ${l}`, '두 수를 소인수분해해서 모든 소인수를, 지수는 큰 쪽으로 곱하자.');
  });
  add(1, '02', 1, 2, () => {
    let ns, l; do { ns = sample(range(4, 30), 3).sort((a, b) => a - b); l = ns.reduce(lcm); } while (l > 400 || l === ns[2]);
    return ST(() => [
      SC('세 수의 최소공배수는 소인수를 어떻게 고를까?', '세 수에 나오는 모든 소인수, 지수는 가장 큰 것', ['세 수에 공통인 소인수만', '모든 소인수, 지수는 가장 작은 것'], '세 수로 모두 나누어떨어져야 한다.'),
      SN(`먼저 두 수 ${ns[0]}${J(ns[0], '과', '와')} ${ns[1]}의 최소공배수는?`, lcm(ns[0], ns[1]), `${FE(ns[0])}, ${FE(ns[1])} → ${lcm(ns[0], ns[1])}. 이제 이 수와 ${ns[2]}의 최소공배수를 구하면 된다.`),
    ]) || num(`세 수 ${ns.join(', ')}의 최소공배수를 구하시오.`, l, ns.map(n => `${n} = ${FH(factor(n))}`).join(', ') + ` → ${FH(factor(l))} = ${l}`, '세 수에 있는 소인수를 모두 모으고, 지수는 가장 큰 것으로.');
  });
  // 02-02 공배수와 최소공배수
  add(1, '02', 2, 1, () => {
    const Lc = pick([12, 15, 16, 18, 20, 24, 28, 30, 36, 40, 45]), Nn = pick([100, 150, 200, 250, 300]), c = Math.floor(Nn / Lc);
    return ST(() => [
      SC('두 수의 공배수는 무엇과 같을까?', '최소공배수의 배수', ['최소공배수의 약수', '두 수의 곱의 약수'], `공배수: ${Lc}, ${Lc * 2}, ${Lc * 3}, …`),
      SN(`${Lc}의 배수 중 ${Nn} 이하인 가장 큰 수는?`, Lc * c, `${Lc} × ${c} = ${Lc * c}, 그다음 ${Lc} × ${c + 1} = ${Lc * (c + 1)}${J(Lc * (c + 1), '은', '는')} ${Nn}보다 크다.`),
    ]) || num(`두 자연수의 최소공배수가 ${Lc}일 때, 두 수의 공배수 중에서 ${Nn} 이하인 자연수는 모두 몇 개인지 구하시오.`, c, `공배수는 최소공배수의 배수 → ${Lc}, ${Lc * 2}, …, ${Lc * c} → ${c}개`,
      '공배수는 최소공배수의 배수와 같다.', { unit: '개' });
  });
  add(1, '02', 2, 2, () => {
    let a, b, l; do { a = R(6, 30); b = R(6, 30); l = lcm(a, b); } while (a >= b || l < 30 || l > 99 || l === b);
    const ans = Math.ceil(100 / l) * l;
    return ST(() => [
      SLc(a, b),
      SN(`${a}${J(a, '과', '와')} ${b}의 최소공배수는?`, l, `${FN(l)} = ${l}`),
      SC('두 수의 공배수는 어떤 수일까?', `${l}의 배수`, [`${l}의 약수`, `${b}의 배수`], `${l}, ${l * 2}, ${l * 3}, … 중에서 처음으로 100 이상이 되는 수를 찾는다.`),
    ]) || num(`두 수 ${a}, ${b}의 공배수 중에서 가장 작은 세 자리 자연수를 구하시오.`, ans, `최소공배수 ${l}의 배수: ${l}, ${l * 2}, … → 100 이상인 첫 수 ${ans}`, '먼저 최소공배수를 구하고, 그 배수를 차례로 써 보자.');
  });
  // 02-03 밑과 지수 구하기
  add(1, '02', 3, 2, () => {
    const a = R(1, 4), q = R(1, 4), p = R(1, 3), b = R(1, 3);
    const g = [[2, Math.min(a, q)], [3, Math.min(p, b)]], l = [[2, Math.max(a, q)], [3, Math.max(p, b)], [5, 1]];
    return ST(() => [
      SC('지수는 어떻게 정해질까?', '최대공약수는 작은 쪽, 최소공배수는 큰 쪽', ['최대공약수는 큰 쪽, 최소공배수는 작은 쪽', '둘 다 두 지수의 합'], '같은 소인수의 지수끼리 비교한다.'),
      SN(`2의 지수는 최대공약수에서 ${Math.min(a, q)}, 최소공배수에서 ${Math.max(a, q)}이다. 한 수의 지수가 ${q}일 때 ${A}의 값은?`, a, `두 지수가 ${Math.min(a, q)}${J(Math.min(a, q), '과', '와')} ${Math.max(a, q)}인데 하나가 ${q}이므로 ${A} = ${a}`),
      SN(`3의 지수는 최대공약수에서 ${Math.min(p, b)}, 최소공배수에서 ${Math.max(p, b)}이다. 한 수의 지수가 ${p}일 때 ${B}의 값은?`, b, `두 지수가 ${Math.min(p, b)}${J(Math.min(p, b), '과', '와')} ${Math.max(p, b)}인데 하나가 ${p}이므로 ${B} = ${b}`),
    ]) || num(`두 수 ${sup(2, A)} × ${e1(3, p)} × 5, ${e1(2, q)} × ${sup(3, B)}의 최대공약수가 ${FH(g)}, 최소공배수가 ${FH(l)}일 때, 자연수 ${A}, ${B}에 대하여 ${A} + ${B}의 값을 구하시오.`, a + b,
      `2의 지수: 최대공약수 ${Math.min(a, q)}, 최소공배수 ${Math.max(a, q)}이고 다른 수의 지수가 ${q} → ${A} = ${a}<br>3의 지수: 최대공약수 ${Math.min(p, b)}, 최소공배수 ${Math.max(p, b)}이고 다른 수의 지수가 ${p} → ${B} = ${b}`,
      '최대공약수는 작은 지수, 최소공배수는 큰 지수. 이미 아는 지수와 비교하자.');
  });
  // 02-04 미지수가 포함된 세 수의 최소공배수
  add(1, '02', 4, 2, () => {
    let ks, x, l; do { ks = sample([2, 3, 4, 5, 6, 8, 9, 10, 12], 3).sort((a, b) => a - b); x = R(2, 9); l = ks.reduce(lcm) * x; } while (l > 600);
    const big = chance(0.35), K = ks.reduce(lcm);
    return ST(() => [
      SN(`먼저 ${ks.join(', ')}의 최소공배수는?`, K, ks.map(FE).join(', ') + ` → ${K}`),
      SC(`세 자연수의 최소공배수를 ${X}를 써서 나타내면?`, `${K} × ${X}`, [`${ks.reduce((s, k) => s + k, 0)} × ${X}`, `${K} × ${X} × ${X} × ${X}`], `${X}는 세 수에 공통으로 있으므로 한 번만 곱한다.`),
      big && SN(`${K} × ${X} = ${l}일 때, ${X}의 값은?`, x, `${l} ÷ ${K} = ${x}`),
    ]) || num(`세 자연수 ${ks.map(k => k + ' × ' + X).join(', ')}의 최소공배수가 ${l}일 때, ${big ? '세 자연수 중 가장 큰 수를' : `${X}의 값을`} 구하시오.`, big ? ks[2] * x : x,
      `최소공배수는 ${K} × ${X} = ${l} → ${X} = ${x}${big ? `<br>가장 큰 수 ${ks[2]} × ${x} = ${ks[2] * x}` : ''}`, `${ks.join(', ')}의 최소공배수를 먼저 구해 ${X}를 곱하자.` + (big ? ' 마지막에 구하는 것이 무엇인지 확인!' : ''));
  });
  // 02-05 최대공약수와 최소공배수의 관계
  add(1, '02', 5, 2, () => {
    let g, m, n; do { g = R(2, 12); m = R(2, 9); n = R(2, 9); } while (gcd(m, n) !== 1 || m === n);
    const a = g * m, b = g * n, l = g * m * n;
    if (chance(0.5)) return ST(() => [
      SC('두 자연수의 곱은 무엇과 같을까?', '최대공약수 × 최소공배수', ['최대공약수 + 최소공배수', '최소공배수 ÷ 최대공약수'], '예: 4와 6은 4 × 6 = 24이고, 최대공약수 2와 최소공배수 12의 곱도 24이다.'),
      SC('최소공배수를 구하는 식은?', `${a * b} ÷ ${g}`, [`${a * b} × ${g}`, `${a * b} − ${g}`], `${g} × (최소공배수) = ${a * b}이므로 ${g}${JR(g)} 나눈다.`),
    ]) || num(`두 자연수의 곱이 ${a * b}이고 최대공약수가 ${g}일 때, 두 수의 최소공배수를 구하시오.`, l, `(두 수의 곱) = (최대공약수) × (최소공배수) → ${a * b} = ${g} × (최소공배수) → ${l}`, '두 수의 곱 = 최대공약수 × 최소공배수');
    return ST(() => [
      SC('두 자연수의 곱은 무엇과 같을까?', '최대공약수 × 최소공배수', ['최대공약수 + 최소공배수', '최소공배수 ÷ 최대공약수'], '예: 4와 6은 4 × 6 = 24이고, 최대공약수 2와 최소공배수 12의 곱도 24이다.'),
      SN(`${A} × ${b} = ${g} × ${l}에서 오른쪽을 계산하면?`, g * l, `${A} × ${b} = ${g * l}이므로 ${b}${JR(b)} 나누면 ${A}가 나온다.`),
    ]) || num(`두 자연수 ${A}, ${b}의 최대공약수가 ${g}, 최소공배수가 ${l}일 때, ${A}의 값을 구하시오.`, a, `${A} × ${b} = ${g} × ${l} → ${A} = ${g * l} ÷ ${b} = ${a}`, '두 수의 곱 = 최대공약수 × 최소공배수',
      { v: () => gcd(a, b) === g && lcm(a, b) === l });
  });
  // 02-06 최소공배수의 활용
  add(1, '02', 6, 2, () => {
    const t = R(0, 3), S = [6, 8, 9, 10, 12, 15, 16, 18, 20, 24];
    if (t === 0) {
      let a, b; do { a = pick(S); b = pick(S); } while (a >= b || lcm(a, b) > 120 || lcm(a, b) === b);
      const l = lcm(a, b);
      return ST(() => [
      SC('두 버스가 다시 동시에 출발하는 때는?', `${a}${J(a, '과', '와')} ${b}의 공배수만큼 지났을 때`, [`${a}${J(a, '과', '와')} ${b}의 공약수만큼 지났을 때`, `${a}${J(a, '과', '와')} ${b}의 합만큼 지났을 때`], '다시 동시에 → 공배수, 처음으로 → 최소공배수'),
      SLc(a, b),
    ]) || num(`어느 정류장에서 A 버스는 ${a}분마다, B 버스는 ${b}분마다 출발한다. 두 버스가 오전 9시에 동시에 출발한 뒤 처음으로 다시 동시에 출발하는 것은 몇 분 후인지 구하시오.`, l,
        `${a}${J(a, '과', '와')} ${b}의 최소공배수 → ${l}분 후 (오전 ${9 + Math.floor(l / 60)}시 ${l % 60}분)`, '다시 동시에 → 공배수, 처음으로 → 최소공배수.', { unit: '분' });
    }
    if (t === 1) {
      let a, b; do { a = pick([12, 15, 16, 18, 20, 24, 30, 36]); b = pick([12, 15, 16, 18, 20, 24, 30, 36, 40, 45]); } while (a === b || lcm(a, b) > 240 || lcm(a, b) === Math.max(a, b));
      const l = lcm(a, b);
      return ST(() => [
      SC('같은 톱니가 다시 맞물릴 때까지 돌아간 톱니의 수는?', `${a}${J(a, '과', '와')} ${b}의 최소공배수`, [`${a}${J(a, '과', '와')} ${b}의 최대공약수`, `${a}${J(a, '과', '와')} ${b}의 합`], '두 톱니바퀴 모두 딱 떨어지게 몇 바퀴씩 돌아야 한다 → 공배수'),
      SLc(a, b),
      SN('그때까지 맞물린 톱니는 몇 개일까?', l, `${FN(l)} = ${l}개. A는 한 바퀴에 톱니가 ${a}개이다.`, '개'),
    ]) || num(`톱니가 ${a}개인 톱니바퀴 A와 톱니가 ${b}개인 톱니바퀴 B가 맞물려 돌고 있다. 처음 맞물렸던 톱니가 다시 같은 곳에서 맞물리려면 A는 적어도 몇 바퀴 돌아야 하는지 구하시오.`, l / a,
        `맞물린 톱니 수가 ${a}${J(a, '과', '와')} ${b}의 최소공배수 ${l}개가 될 때 → A는 ${l} ÷ ${a} = ${l / a}바퀴`, '맞물린 톱니의 수가 처음으로 같아지는 때 → 최소공배수. 그다음 A의 톱니 수로 나누자.', { unit: '바퀴' });
    }
    if (t === 2) {
      let a, b; do { a = pick([4, 6, 8, 9, 10, 12, 15]); b = pick([4, 6, 8, 9, 10, 12, 15, 16, 18]); } while (a >= b || gcd(a, b) === a);
      const l = lcm(a, b), cnt = chance(0.5);
      return ST(() => [
      SC('카드를 늘어놓아 만든 정사각형의 한 변은 어떤 길이일까?', `${a}${J(a, '과', '와')} ${b}의 공배수`, [`${a}${J(a, '과', '와')} ${b}의 공약수`, `${a}${J(a, '과', '와')} ${b}의 합`], `가로는 ${a}의 배수, 세로는 ${b}의 배수로 늘어난다. 가장 작은 정사각형 → 최소공배수`),
      SLc(a, b),
      cnt && SN('정사각형의 한 변은 몇 cm일까?', l, `${FN(l)} = ${l} cm`, 'cm'),
      cnt && SN('가로로는 카드가 몇 장 놓일까?', l / a, `${l} ÷ ${a} = ${l / a}장, 세로로는 ${l} ÷ ${b} = ${l / b}장`, '장'),
    ]) || num(`가로 ${a} cm, 세로 ${b} cm인 직사각형 모양의 카드를 같은 방향으로 빈틈없이 늘어놓아 가장 작은 정사각형을 만들려고 한다. ${cnt ? '필요한 카드는 모두 몇 장인지' : '정사각형의 한 변의 길이를'} 구하시오.`,
        cnt ? (l / a) * (l / b) : l, `한 변 = ${a}${J(a, '과', '와')} ${b}의 최소공배수 = ${l} cm${cnt ? `<br>가로 ${l / a}장, 세로 ${l / b}장 → ${(l / a) * (l / b)}장` : ''}`,
        '늘어놓아 만드는 정사각형의 한 변 → 공배수, 가장 작게 → 최소공배수.', { unit: cnt ? '장' : 'cm' });
    }
    const ds = sample([2, 3, 4, 5, 6], R(2, 3)).sort((a, b) => a - b), l = ds.reduce(lcm), r = R(1, ds[0] - 1);
    let k = 1; while (l * k + r < 10) k++;
    const ans = l * k + r;
    return ST(() => [
      SC(`구하는 수에서 ${r}${J(r, '을', '를')} 빼면 어떤 수가 될까?`, `${ds.join(', ')}의 공배수`, [`${ds.join(', ')}의 공약수`, `${ds.join(', ')}의 합`], `나머지 ${r}${J(r, '을', '를')} 빼면 모두 나누어떨어진다.`),
      SN(`${ds.join(', ')}의 최소공배수는?`, l, ds.map(FE).join(', ') + ` → ${l}`),
      SC('구하는 수의 모양은?', `${l}의 배수에 ${r}${J(r, '을', '를')} 더한 수`, [`${l}의 배수에서 ${r}${J(r, '을', '를')} 뺀 수`, `${l}의 약수에 ${r}${J(r, '을', '를')} 더한 수`], '이 중에서 두 자리가 되는 가장 작은 수를 찾는다.'),
    ]) || num(`${ds.join(', ')}의 어느 수로 나누어도 ${r}${J(r, '이', '가')} 남는 가장 작은 두 자리 자연수를 구하시오.`, ans, `(구하는 수) − ${r}${J(r, '은', '는')} ${ds.join(', ')}의 공배수 → ${l}의 배수 + ${r} → ${ans}`,
      '나머지를 빼면 모두 나누어떨어진다 → 공배수에 나머지를 더하자.', { v: () => ds.every(d => ans % d === r) && range(10, ans - 1).every(x => !ds.every(d => x % d === r)) });
  });

  // ════════════════ Ⅱ-1 정수와 유리수 (mid 2) ════════════════
  const DC = (n, d) => { const v = Math.abs(n) / d, t = +v.toFixed(4); return (n < 0 ? M : '') + (Math.abs(t * d - Math.abs(n)) < 1e-9 ? t : (Math.floor(v * 100) / 100).toFixed(2) + '…'); };   // −7/2 → −3.5, 7/3 → 2.33…
  const QPr = (n, d) => (d === 1 ? QP(n) : `(${n < 0 ? M : '+'}${fr(Math.abs(n), d)})`);   // 통분한 모양 그대로
  // 01-01 부호를 사용하여 나타내기
  const SG = [
    { p: n => `영상 ${n} °C`, m: n => `영하 ${n} °C`, u: '°C', s: 1 },
    { p: n => `해발 ${n} m`, m: n => `해저 ${n} m`, u: 'm', s: 100 },
    { p: n => `수입 ${n}원`, m: n => `지출 ${n}원`, u: '원', s: 1000 },
    { p: n => `이익 ${n}원`, m: n => `손해 ${n}원`, u: '원', s: 1000 },
    { p: n => `지상 ${n}층`, m: n => `지하 ${n}층`, u: '층', s: 1 },
    { p: n => `${n}점 득점`, m: n => `${n}점 실점`, u: '점', s: 1 },
    { p: n => `동쪽으로 ${n} km`, m: n => `서쪽으로 ${n} km`, u: 'km', s: 1 },
    { p: n => `${n}% 증가`, m: n => `${n}% 감소`, u: '%', s: 5 },
    { p: n => `${n}분 후`, m: n => `${n}분 전`, u: '분', s: 5 },
  ];
  add(2, '01', 1, 1, () => {
    const g = pick(SG), a = R(1, 9) * g.s, b = R(1, 9) * g.s, neg = chance(0.65);
    return ST(() => [
      SC(`+로 나타낸 말: ${g.p(a)}<br>이번에 나타낼 말: ${neg ? g.m(b) : g.p(b)}<br>두 말은 같은 쪽일까, 반대쪽일까?`, neg ? '반대쪽' : '같은 쪽', [neg ? '같은 쪽' : '반대쪽'], neg ? '서로 반대되는 뜻이다.' : '같은 쪽을 나타내는 말이다.'),
      SC('그러면 어떤 부호를 붙여야 할까?', neg ? M : '+', [neg ? '+' : M], '+로 정한 쪽과 같은 쪽은 +, 반대쪽은 −를 붙인다.'),
    ]) || num(`다음과 같이 나타낼 때, □ 안에 알맞은 수를 구하시오.${eq(`${g.p(a)} → +${a} ${g.u}<br>${neg ? g.m(b) : g.p(b)} → □ ${g.u}`)}`, neg ? -b : b,
      neg ? `+로 정한 쪽의 반대쪽이다 → 부호는 ${M} → ${N(-b)} ${g.u}` : `+로 정한 쪽과 같은 쪽이다 → 부호는 + → +${b} ${g.u}`, '기준에서 어느 쪽인지 보자. +로 정한 쪽의 반대쪽이면 −이다.', { unit: g.u });
  }, ['sign', 'rat', 'abs', 'ineq']);
  add(2, '01', 1, 1, () => {
    const gs = sample(SG, 4), k = R(0, 3);
    const opts = gs.map((g, i) => (i === k ? g.m(R(1, 9) * g.s) : g.p(R(1, 9) * g.s)));
    return ST(() => [
      SC('서로 반대되는 말끼리 짝지은 것은?', '수입 ↔ 지출', ['이익 ↔ 수입', '지출 ↔ 손해'], '한쪽을 +로 정하면 반대쪽은 −로 나타낸다.'),
      SC('보통 −를 붙이는 쪽은?', '줄어들거나, 아래이거나, 이미 지나간 쪽', ['늘어나거나, 위이거나, 앞으로 올 쪽', '숫자가 더 큰 쪽'], '영하, 해저, 지출, 손해, 지하, 실점, 감소, ~분 전은 −로 나타낸다.'),
    ]) || cho('다음 중 음의 부호 −를 사용하여 나타내는 것은?', opts[k], opts.filter((_, i) => i !== k), `${opts[k]} → 기준(0)에서 반대쪽이므로 −`, '기준(0)에서 어느 쪽일까? 기준보다 아래, 줄어드는 쪽, 이미 지나간 쪽을 찾자.');
  }, ['sign', 'rat', 'abs', 'ineq']);
  // 01-02 정수와 유리수
  const NUMS = [['+5', [5, 1]], ['−3', [-3, 1]], ['0', [0, 1]], ['7', [7, 1]], ['−12', [-12, 1]],
    [M + fr(6, 3), [-2, 1]], ['+' + fr(8, 4), [2, 1]], [fr(12, 3), [4, 1]], [M + fr(10, 5), [-2, 1]],
    [M + fr(2, 5), [-2, 5]], ['+' + fr(7, 2), [7, 2]], ['0.7', [7, 10]], ['−1.5', [-3, 2]], [fr(3, 4), [3, 4]], ['−0.25', [-1, 4]], [M + fr(9, 4), [-9, 4]], ['+2.4', [12, 5]]];
  const KINDS = [['정수가 아닌 유리수', v => v[1] !== 1], ['정수', v => v[1] === 1], ['음의 유리수', v => v[0] < 0], ['양의 정수', v => v[1] === 1 && v[0] > 0], ['음의 정수', v => v[1] === 1 && v[0] < 0]];
  add(2, '01', 2, 1, () => {
    let list; do { list = sample(NUMS, 7); } while (!list.some(x => x[0].includes('fr') && x[1][1] === 1));
    const [kn, f] = pick(KINDS), c = list.filter(x => f(x[1])).length;
    const why = list.map(([s, v]) => `${s}${v[1] === 1 && s.includes('fr') ? ' = ' + N(v[0]) : ''} → ${v[1] === 1 ? (v[0] > 0 ? '양의 정수' : v[0] < 0 ? '음의 정수' : '0 (정수)') : (v[0] > 0 ? '양의 유리수' : '음의 유리수')}`);
    return ST(() => [
      SC(`${kn}${jo2(kn)} 어떤 수일까?`, ...({ '정수가 아닌 유리수': ['약분해도 분모가 남는 분수나 소수', ['부호가 없는 수', '0보다 작은 수']], '정수': ['양의 정수, 0, 음의 정수', ['양의 정수만', '0을 뺀 모든 수']], '음의 유리수': ['0보다 작은 수 전부', ['−가 붙은 분수만', '음의 정수를 뺀 음수']], '양의 정수': ['1, 2, 3, …과 같은 자연수', ['0, 1, 2, 3, …', '+가 붙은 모든 수']], '음의 정수': ['−1, −2, −3, …', ['−가 붙은 모든 수', '0, −1, −2, …']] })[kn], '유리수는 정수와 정수가 아닌 유리수로 나뉘고, 정수는 양의 정수, 0, 음의 정수로 나뉜다.'),
      ...list.filter(x => x[0].includes('fr') && x[1][1] === 1).slice(0, 1).map(([s, v]) => SN(`${s}${JT(s, '을', '를')} 약분하면 어떤 정수일까?`, v[0], `${s} = ${N(v[0])} → 분수 모양이지만 정수이다.`)),
      ...list.filter(x => x[1][1] !== 1).slice(0, 1).map(([s, v]) => SC(`${s}${JT(s, '은', '는')} 어떤 수일까?`, `${v[0] < 0 ? '음' : '양'}의 유리수이고 정수는 아니다`, [`${v[0] < 0 ? '음' : '양'}의 정수이다`, '유리수가 아니다'], '약분해도 분모가 1이 되지 않으므로 정수가 아니다.')),
    ]) || num(`다음 수 중에서 <b>${kn}</b>의 개수를 구하시오.${eq(list.map(x => x[0]).join(', &nbsp;'))}`, c, why.join('<br>'),
      ({ '정수가 아닌 유리수': '분수로 쓸 수 있으면 모두 유리수이다. 그중 약분해도 분모가 남는 수를 찾자.', '음의 유리수': '음의 정수도 분수로 쓸 수 있으니 유리수이다. 0의 왼쪽에 있는 수를 모두 세자.', '정수': '0에서 한 칸씩 걸어서 딱 닿는 수를 찾자. 분수 모양은 먼저 약분! 0도 정수이다.', '양의 정수': '0에서 오른쪽으로 한 칸씩 걸어서 딱 닿는 수를 찾자. 분수 모양은 먼저 약분!', '음의 정수': '0에서 왼쪽으로 한 칸씩 걸어서 딱 닿는 수를 찾자. 분수 모양은 먼저 약분!' })[kn],
      { unit: '개', idea: [kn.includes('유리수') ? 'rat' : 'int', 'abs', 'ineq', 'cmp'] });
  }, ['rat', 'abs', 'ineq', 'cmp']);
  const T22 = [['0은 정수이다.', '0은 양수도 음수도 아닌 정수이다.'], ['모든 정수는 유리수이다.', '정수 n은 n/1로 나타낼 수 있다.'], ['0은 양수도 음수도 아니다.', '0은 부호가 없다.'],
    ['가장 작은 양의 정수는 1이다.', '양의 정수는 1, 2, 3, …'], ['−1과 1 사이에 있는 정수는 1개이다.', '0 하나뿐이다.']];
  const F22 = [['모든 유리수는 정수이다.', '1/2은 정수가 아닌 유리수이다.'], ['가장 큰 음의 정수는 −10이다.', '가장 큰 음의 정수는 −1이다.'], ['0은 유리수가 아니다.', '0 = 0/1이므로 유리수이다.'],
    ['서로 다른 두 정수 사이에는 항상 정수가 있다.', '1과 2 사이에는 정수가 없다.'], ['−1과 0 사이에는 유리수가 없다.', '−1/2이 있다.'], ['음의 정수가 아닌 정수는 양의 정수이다.', '0은 음의 정수도 양의 정수도 아니다.']];
  add(2, '01', 2, 1, () => tfq('정수와 유리수에 대한 설명으로', T22, F22, '분수로 쓸 수 있으면 유리수이다. 문장에 정수, 0, 분수를 하나씩 넣어 보며 확인하자.'), ['rat', 'abs', 'ineq', 'line']);
  // 01-03 수를 수직선 위에 나타내기
  add(2, '01', 3, 1, () => {
    const sub = pick([2, 3]), lo = -4, hi = 4;
    const ks = sample(range(lo * sub + 1, hi * sub - 1).filter(k => k !== 0), 4).sort((a, b) => a - b);
    const labs = ['A', 'B', 'C', 'D'], t = R(0, 3), ans = F(ks[t], sub);
    return ST(() => [
      SN('0과 1 사이는 몇 칸으로 나누어져 있을까?', sub, `큰 눈금 사이가 ${sub}칸이다.`, '칸'),
      SF('한 칸의 크기는 얼마일까?', [1, sub], `1을 ${sub}칸으로 똑같이 나누었으므로 ${Q([1, sub])}이다.`),
      SN(`점 ${labs[t]}는 0에서 몇 칸 떨어져 있을까?`, Math.abs(ks[t]), `0에서 ${ks[t] < 0 ? '왼쪽' : '오른쪽'}으로 ${Math.abs(ks[t])}칸 → ${ks[t] < 0 ? '왼쪽이므로 음수이다.' : '오른쪽이므로 양수이다.'}`, '칸'),
    ]) || frq(`다음 수직선 위의 점 ${labs[t]}가 나타내는 수를 구하시오.${svgNL(lo, hi, ks.map((k, i) => ({ v: k / sub, lab: labs[i] })), sub)}`, ans,
      `0과 1 사이가 ${sub}칸 → 한 칸은 ${Q([1, sub])}<br>점 ${labs[t]}는 0에서 ${ks[t] < 0 ? '왼쪽' : '오른쪽'}으로 ${Math.abs(ks[t])}칸 → ${Q(ans)}`, '점의 위치를 수로 바꾸자. 한 칸의 크기를 먼저 구하고, 0에서 몇 칸인지 센다. 왼쪽이면 음수!');
  }, ['line', 'abs', 'ineq', 'cmp']);
  add(2, '01', 3, 2, () => {
    let x; do { x = F(RS(4, 20), pick([3, 4, 5])); } while (x[1] === 1 || Math.abs(x[0] / x[1] - Math.round(x[0] / x[1])) === 0.5);
    const r = Math.round(x[0] / x[1]);
    return ST(() => [
      SN(`${Q(x)}${JQ(x, '은', '는')} 0에서 ${Q([Math.abs(x[0]), x[1]])}칸 떨어져 있다. 이 분수를 대분수로 바꾸면 자연수 부분은?`, Math.floor(Math.abs(x[0]) / x[1]), `${Math.abs(x[0])} ÷ ${x[1]} = ${Math.floor(Math.abs(x[0]) / x[1])} … ${Math.abs(x[0]) % x[1]}`),
      (() => { const f = Math.floor(x[0] / x[1]), w = k => `${N(k)}${J(k, '과', '와')} ${N(k + 1)} 사이`; return SC(`${Q(x)}${JQ(x, '은', '는')} 어떤 두 정수 사이에 있을까?`, w(f), [w(-f - 1), w(f + 1), w(f - 1)], `둘 중 더 가까운 쪽을 고르면 된다.${x[0] < 0 ? ' 음수는 0의 왼쪽에 있다.' : ''}`); })(),
    ]) || num(`수직선 위에서 ${Q(x)}에 가장 가까운 정수를 구하시오.`, r, `${Q(x)} = ${DC(x[0], x[1])} → ${N(r)}에 가장 가깝다`, '수를 위치로 바꾸자. 대분수로 고치면 어떤 두 정수 사이인지 보인다. 음수는 0의 왼쪽!');
  }, ['line', 'ineq', 'sign']);
  add(2, '01', 3, 2, () => {
    let a, b; do { a = F(-R(3, 16), pick([2, 3, 4])); b = F(R(3, 16), pick([2, 3, 4])); } while (a[1] === 1 || b[1] === 1);
    const lo = Math.floor(a[0] / a[1]) + 1, hi = Math.ceil(b[0] / b[1]) - 1, c = hi - lo + 1;
    return ST(() => [
      SN(`${Q(a)}보다 큰 정수 중에서 가장 작은 수는?`, lo, `${Q(a)}${JQ(a, '은', '는')} ${N(lo - 1)}${J(lo - 1, '과', '와')} ${N(lo)} 사이에 있다.`),
      SN(`${Q(b)}보다 작은 정수 중에서 가장 큰 수는?`, hi, `${Q(b)}${JQ(b, '은', '는')} ${N(hi)}${J(hi, '과', '와')} ${N(hi + 1)} 사이에 있다.`),
      SC(`${N(lo)}부터 ${N(hi)}까지 셀 때 빠뜨리기 쉬운 수는?`, '0', ['1', N(lo)], '0도 정수이므로 꼭 함께 센다.'),
    ]) || num(`두 수 ${Q(a)}${JQ(a, '과', '와')} ${Q(b)} 사이에 있는 정수는 모두 몇 개인지 구하시오.`, c, `${N(lo)}부터 ${N(hi)}까지 → ${c}개`, '두 수를 수직선에 놓고 사이에 있는 정수를 하나씩 세자. 0도 정수!', { unit: '개' });
  }, ['line', 'abs', 'sign']);
  // 01-04 수직선 위의 두 점으로부터 같은 거리에 있는 점
  add(2, '01', 4, 2, () => {
    if (chance(0.5)) {
      let a, b; do { a = R(-9, 3); b = R(-3, 9); } while (b - a < 4 || (a + b) % 2);
      return ST(() => [
      SN('두 점 사이의 거리는?', b - a, `${N(b)} − ${PN(a)} = ${b - a}`),
      SN('가운데 점은 한쪽 끝에서 얼마만큼 떨어져 있을까?', (b - a) / 2, `${b - a} ÷ 2 = ${(b - a) / 2}. 왼쪽 점 ${N(a)}에서 오른쪽으로 그만큼 가면 된다.`),
    ]) || num(`수직선 위에서 ${N(a)}${J(a, '과', '와')} ${N(b)}${J(b, '을', '를')} 나타내는 두 점으로부터 같은 거리에 있는 점이 나타내는 수를 구하시오.`, (a + b) / 2,
        `두 점 사이의 거리 ${b - a} → 가운데는 ${N(a)}에서 ${(b - a) / 2}만큼 오른쪽 → ${N((a + b) / 2)}`, '두 점 사이가 몇 칸인지 세고, 그 절반만큼 가자. 거기가 한가운데이다.');
    }
    const a = R(-6, 6), d = R(2, 7), big = chance(0.5);
    return ST(() => [
      SC(`거리가 ${d}인 점은 어디에 있을까?`, '왼쪽과 오른쪽에 하나씩', ['오른쪽에만 하나', '왼쪽에만 하나'], '거리만 정해져 있으므로 양쪽에 모두 있다.'),
      SN(`${N(a)}에서 ${big ? '왼쪽' : '오른쪽'}으로 ${d}만큼 가면?`, big ? a - d : a + d, `${N(a)} ${big ? M : '+'} ${d} = ${N(big ? a - d : a + d)}. 구하는 수는 반대쪽에 있는 ${big ? '큰' : '작은'} 수이다.`),
    ]) || num(`수직선 위에서 ${N(a)}${J(a, '을', '를')} 나타내는 점으로부터 거리가 ${d}인 두 점이 나타내는 수 중 ${big ? '큰' : '작은'} 수를 구하시오.`, big ? a + d : a - d,
      `${N(a)}에서 오른쪽으로 ${d} → ${N(a + d)}, 왼쪽으로 ${d} → ${N(a - d)}`, '거리가 같은 점은 양쪽에 하나씩 2개 있다.');
  }, ['line', 'ineq', 'rat', 'sign']);
  // 02-01 절댓값
  add(2, '02', 1, 1, () => {
    const a = chance(0.6) ? F(RS(1, 15)) : rq(), b = chance(0.6) ? F(RS(1, 15)) : rq(), op = pick(['+', '−', '×']);
    const aa = [Math.abs(a[0]), a[1]], bb = [Math.abs(b[0]), b[1]], v = op === '+' ? fa(aa, bb) : op === '−' ? fs(aa, bb) : fm(aa, bb);
    return ST(() => [
      SF(`${AV(Q(a))}의 값은?`, aa, `${Q(a)}${JQ(a, '은', '는')} 0에서 ${Q(aa)}만큼 떨어져 있다. 절댓값은 그 거리이다.`),
      SF(`${AV(Q(b))}의 값은?`, bb, `${Q(b)}${JQ(b, '은', '는')} 0에서 ${Q(bb)}만큼 떨어져 있다.`),
    ]) || frq(`다음을 계산하시오.${eq(`${AV(Q(a))} ${op} ${AV(Q(b))}`)}`, v, `0에서의 거리로 바꾸면 ${AV(Q(a))} = ${Q(aa)}, ${AV(Q(b))} = ${Q(bb)}<br>${Q(aa)} ${op} ${Q(bb)} = ${Q(v)}`, '0에서 얼마나 떨어져 있는지로 바꾸자. 거리라서 음수가 될 수 없다.');
  }, ['abs', 'cmp', 'rat', 'ineq']);
  add(2, '02', 1, 1, () => {
    let vs; do { vs = Array.from({ length: 5 }, () => (chance(0.5) ? F(RS(1, 9)) : rq([2, 3, 4], 3))); } while (new Set(vs.map(v => Math.abs(v[0] / v[1]))).size < 5);
    const big = chance(0.6), s = vs.slice().sort((x, y) => Math.abs(y[0] / y[1]) - Math.abs(x[0] / x[1])), r = big ? s[0] : s[4];
    return ST(() => [
      SC('절댓값은 어떻게 비교할까?', '0에서 얼마나 떨어져 있는지 비교한다', ['수직선에서 오른쪽에 있는 수를 고른다', '양수끼리만 비교한다'], '절댓값은 0에서부터의 거리이므로 왼쪽인지 오른쪽인지는 상관없다.'),
      (() => { const [p, q] = big ? [s[0], s[1]] : [s[4], s[3]], f = v => [Math.abs(v[0]), v[1]], d = p[1] * q[1] / gcd(p[1], q[1]), z = v => (d === 1 ? Q(f(v)) : fr(Math.abs(v[0]) * d / v[1], d)); return SC(`${Q(p)}${JQ(p, '과', '와')} ${Q(q)} 중에서 절댓값이 더 ${big ? '큰' : '작은'} 수는?`, Q(p), [Q(q)], `0에서의 거리를 ${d === 1 ? '비교하면' : '통분하여 비교하면'} ${z(p)} ${big ? '&gt;' : '&lt;'} ${z(q)}`); })(),
    ]) || cho(`다음 중 절댓값이 가장 ${big ? '큰' : '작은'} 수는?`, Q(r), vs.filter(v => v !== r).map(Q), `0에서의 거리: ${vs.map(v => `${AV(Q(v))} = ${Q([Math.abs(v[0]), v[1]])}`).join(', ')} → 가장 ${big ? '먼' : '가까운'} 수는 ${Q(r)}`,
      `0에서 가장 ${big ? '먼' : '가까운'} 수를 찾자. 거리는 통분하거나 소수로 바꾸어 비교한다.`, { n: 5 });
  }, ['abs', 'cmp', 'rat', 'ineq']);
  add(2, '02', 1, 2, () => {
    const a = R(1, 9), b = R(1, 9), big = chance(0.5);
    return ST(() => [
      SN(`절댓값이 ${a}인 양수는?`, a, `0에서 ${a}칸 떨어진 수는 ${a}${J(a, '과', '와')} ${N(-a)}이고, 그중 양수는 ${a}이다.`),
      SN(`절댓값이 ${b}인 음수는?`, -b, `0에서 ${b}칸 떨어진 수 중 왼쪽에 있는 수는 ${N(-b)}이다.`),
      SC('구하는 식은?', big ? `${a} + (${N(-b)})` : `${a} − (${N(-b)})`, [big ? `${a} − (${N(-b)})` : `${a} + (${N(-b)})`, `${a} × (${N(-b)})`], big ? '합이므로 더한다.' : `차이므로 뺀다. 음수를 빼는 것은 양수를 더하는 것과 같다.`),
    ]) || num(`절댓값이 ${a}인 양수와 절댓값이 ${b}인 음수의 ${big ? '합을' : '차(양수에서 음수를 뺀 값)를'} 구하시오.`, big ? a - b : a + b,
      `양수 ${a}, 음수 ${N(-b)} → ${big ? `${a} + (${N(-b)}) = ${N(a - b)}` : `${a} − (${N(-b)}) = ${a + b}`}`, '0에서 거리가 같은 곳은 양쪽에 하나씩 있다. 양수는 오른쪽, 음수는 왼쪽에서 찾자.');
  }, ['abs', 'cmp', 'rat', 'ineq']);
  // 02-02 절댓값의 성질
  const T42 = [['절댓값은 항상 0 이상이다.', '거리이므로 음수가 될 수 없다.'], ['0의 절댓값은 0이다.', '0에서 0까지의 거리는 0이다.'], ['음수의 절댓값은 그 수보다 크다.', `예: ${AV(M + 3)} = 3 &gt; −3`],
    ['절댓값이 3인 수는 2개이다.', '0에서 양쪽으로 3칸씩 → 3과 −3'], ['수직선에서 원점으로부터 멀수록 절댓값이 크다.', '절댓값은 0(원점)에서부터의 거리이다.']];
  const F42 = [['절댓값이 같은 두 수는 항상 같은 수이다.', '3과 −3은 절댓값이 같지만 다른 수이다.'], ['음수끼리는 절댓값이 큰 수가 더 크다.', '음수는 절댓값이 클수록 0에서 왼쪽으로 멀리 있으므로 더 작다.'],
    ['절댓값이 가장 작은 정수는 1이다.', '0의 절댓값이 0으로 가장 작다.'], [`${AV(A)} = ${A}이면 ${A}는 양수이다.`, `${A} = 0일 때도 성립한다. 0에서 0까지의 거리는 0이다.`], ['절댓값이 0인 수는 없다.', '0의 절댓값이 0이다.']];
  add(2, '02', 2, 1, () => tfq('절댓값에 대한 설명으로', T42, F42, '절댓값을 0에서부터의 거리로 바꾸어 읽어 보자. 0과 음수도 넣어 보자.'), ['abs', 'rat', 'ineq', 'sign']);
  // 02-03 절댓값을 이용하여 수 찾기
  add(2, '02', 3, 2, () => {
    const t = R(0, 2);
    if (t === 0) { const k = R(2, 6); return ST(() => [
      SN(`절댓값이 ${k} 이하인 양의 정수는 몇 개일까?`, k, `0의 오른쪽으로 ${k}칸까지 → 1부터 ${k}까지 ${k}개`, '개'),
      SN(`절댓값이 ${k} 이하인 음의 정수는 몇 개일까?`, k, `0의 왼쪽으로 ${k}칸까지 → ${N(-1)}부터 ${N(-k)}까지 ${k}개`, '개'),
      OX(`0도 절댓값이 ${k} 이하인 정수이다.`, true, `${AV('0')} = 0이므로 0도 들어간다. 양수, 음수, 0을 모두 더한다.`),
    ]) || num(`절댓값이 ${k} 이하인 정수는 모두 몇 개인지 구하시오.`, 2 * k + 1, `0의 오른쪽 ${k}칸까지 ${k}개, 왼쪽 ${k}칸까지 ${k}개, 그리고 0<br>${k} + ${k} + 1 = ${2 * k + 1}(개)`, `0에서 ${k}칸 안에 있는 정수를 세자. 오른쪽, 왼쪽, 그리고 0도 넣는다.`, { unit: '개' }); }
    if (t === 1) { const a = R(1, 4), b = a + R(2, 4), c = 2 * (b - a - 1); return ST(() => [
      SC(`절댓값이 될 수 있는 자연수를 모두 쓴 것은?`, range(a + 1, b - 1).join(', '), [range(a, b).join(', '), range(a, b - 1).join(', '), range(a + 1, b).join(', ')], `${a}보다 크고 ${b}보다 작으므로 ${a}${J(a, '과', '와')} ${b}${J(b, '은', '는')} 들어가지 않는다.`),
      SC('절댓값이 같은 정수는 몇 개씩 있을까? (0은 빼고)', '양수와 음수 2개씩', ['1개씩', '3개씩'], `예: 절댓값이 ${a + 1}인 정수는 ${a + 1}${J(a + 1, '과', '와')} ${N(-a - 1)}이다.`),
    ]) || num(`절댓값이 ${a}보다 크고 ${b}보다 작은 정수는 모두 몇 개인지 구하시오.`, c, `0에서의 거리가 ${range(a + 1, b - 1).join(', ')}인 정수 → 0의 양쪽에 있는 ${range(a + 1, b - 1).map(v => '±' + v).join(', ')}, 모두 ${c}개`, `0에서 ${a}칸보다 멀고 ${b}칸보다 가까운 정수를 찾자. 0의 양쪽에 똑같이 있다.`, { unit: '개' }); }
    const d = pick([2, 3, 4]); let n; do { n = R(d + 1, 4 * d); } while (n % d === 0);
    const lim = Math.floor(n / d), c = 2 * lim + 1;
    return ST(() => [
      SN(`${Q([n, d])}보다 작은 자연수 중에서 가장 큰 수는?`, lim, `${n} ÷ ${d} = ${lim} … ${n % d}이므로 ${lim}보다 크고 ${lim + 1}보다 작다.`),
      OX(`0도 절댓값이 ${Q([n, d])} 미만인 정수이다.`, true, `${AV('0')} = 0이므로 들어간다. ${N(-lim)}부터 ${lim}까지 0을 넣어서 센다.`),
    ]) || num(`절댓값이 ${Q([n, d])} 미만인 정수는 모두 몇 개인지 구하시오.`, c, `${Q([n, d])} = ${DC(n, d)} → 0에서 양쪽으로 ${lim}칸까지 → ${N(-lim)}부터 ${lim}까지 ${c}개`, `0에서 ${Q([n, d])}칸보다 가까운 정수를 세자. 대분수로 바꾸면 몇 칸인지 보인다. 0도 넣는다.`, { unit: '개' });
  }, ['abs', 'rat', 'sign']);
  // 02-04 절댓값이 같고 부호가 반대인 두 수
  add(2, '02', 4, 2, () => {
    const h = R(2, 9), big = chance(0.5);
    return ST(() => [
      SC('절댓값이 같고 부호가 반대인 두 점의 한가운데에 있는 수는?', '0', ['1', '두 수 중 큰 수'], '두 점은 0에서 양쪽으로 똑같이 떨어져 있다.'),
      SN('0에서 한 점까지의 거리는?', h, `${2 * h} ÷ 2 = ${h}`),
      SC(`${A} &gt; ${B}이므로 0의 오른쪽에 있는 수는?`, A, [B], `큰 수 ${A}가 양수, 작은 수 ${B}가 음수이다.`),
    ]) || num(`절댓값이 같고 부호가 반대인 두 수 ${A}, ${B}(${A} &gt; ${B})를 나타내는 두 점 사이의 거리가 ${2 * h}일 때, ${big ? A : B}의 값을 구하시오.`, big ? h : -h,
      `두 점은 0에서 각각 ${2 * h} ÷ 2 = ${h}만큼 떨어져 있다 → ${A} = ${h}, ${B} = ${N(-h)}`, '절댓값이 같으니 두 점은 0에서 같은 거리에 있다. 그러면 0은 두 점의 어디에 있을까?');
  }, ['abs', 'rat', 'ineq']);
  // 02-05 수의 대소 관계
  add(2, '02', 5, 1, () => {
    let vs; do { vs = Array.from({ length: 5 }, () => (chance(0.4) ? F(RS(0, 6)) : chance(0.5) ? rq([2, 3, 4], 3) : F(RS(1, 30), 10))); } while (new Set(vs.map(v => v[0] / v[1])).size < 5);
    const show = v => (v[1] === 10 || v[1] === 5 || v[1] === 2 && chance(0.3) ? (v[0] < 0 ? M : '') + Math.abs(v[0] / v[1]) : Q(v));
    const disp = vs.map(show), s = vs.map((v, i) => [v[0] / v[1], i]).sort((x, y) => x[0] - y[0]);
    const t = R(0, 2), idx = t === 0 ? s[0][1] : t === 1 ? s[4][1] : s[2][1];
    const word = t === 0 ? '가장 작은 수는' : t === 1 ? '가장 큰 수는' : '작은 수부터 차례로 나열할 때, 세 번째에 오는 수는';
    return ST(() => [
      SC('음수끼리는 어느 쪽이 더 작을까?', '0에서 더 먼 쪽 (절댓값이 큰 쪽)', ['0에서 더 가까운 쪽 (절댓값이 작은 쪽)', '둘 다 같다'], '예: −5는 −2보다 0에서 왼쪽으로 더 멀리 있으므로 더 작다.'),
      SN('주어진 수 중에서 음수는 몇 개일까?', vs.filter(v => v[0] < 0).length, `${vs.some(v => v[0] < 0) ? disp.filter((_, i) => vs[i][0] < 0).join(', ') + ' → ' : ''}${vs.filter(v => v[0] < 0).length}개. 음수 &lt; 0 &lt; 양수이다.`, '개'),
      (() => { const [p, q, w] = t === 1 ? [s[4][1], s[3][1], '큰'] : t === 0 ? [s[0][1], s[1][1], '작은'] : [s[2][1], s[1][1], '큰']; return SC(`${disp[p]}${JT(disp[p], '과', '와')} ${disp[q]} 중에서 더 ${w} 수는?`, disp[p], [disp[q]], `작은 수부터 쓰면 ${w === '큰' ? disp[q] + ' &lt; ' + disp[p] : disp[p] + ' &lt; ' + disp[q]}이다.`); })(),
    ]) || cho(`다음 중 ${word}?`, disp[idx], disp.filter((_, i) => i !== idx), `작은 수부터: ${s.map(([, i]) => disp[i]).join(' &lt; ')}`, '수직선에서 왼쪽에 있을수록 작다. 음수는 0에서 멀수록 왼쪽! 분수와 소수는 같은 꼴로 바꾸자.', { n: 5 });
  }, ['cmp', 'rat', 'int']);
  add(2, '02', 5, 2, () => {
    const C = [[`${M}3 &gt; ${M}2`, false], [`${M}${fr(1, 2)} &lt; ${M}${fr(1, 3)}`, true], [`${AV(M + 4)} &lt; 3`, false], [`${M}0.5 &gt; ${M}${fr(1, 3)}`, false], [`0 &gt; ${M}${fr(5, 2)}`, true],
      [`${M}${fr(3, 4)} &gt; ${M}0.7`, false], [`${AV(M + 2)} &gt; ${AV('+1')}`, true], [`${M}1.2 &lt; ${M}${fr(5, 4)}`, false], [`${fr(2, 3)} &gt; 0.6`, true], [`${M}${fr(7, 3)} &lt; ${M}2`, true]];
    const WHY = ['−3은 −2보다 왼쪽에 있으므로 −3 &lt; −2이다.', '−0.5는 −0.33…보다 왼쪽에 있으므로 더 작다.', `${AV(M + 4)} = 4이므로 3보다 크다.`, '−0.5는 −0.33…보다 왼쪽에 있으므로 더 작다.', '음수는 모두 0의 왼쪽에 있으므로 0보다 작다.', '−0.75는 −0.7보다 왼쪽에 있으므로 더 작다.', `${AV(M + 2)} = 2, ${AV('+1')} = 1이므로 ${AV(M + 2)}가 더 크다.`, `${M}${fr(5, 4)} = −1.25이므로 −1.2가 더 크다.`, `${fr(2, 3)} = 0.66…이므로 0.6보다 오른쪽에 있다.`, `${M}${fr(7, 3)} = −2.33…이므로 −2보다 왼쪽에 있다.`];
    const right = pick(C.filter(c => c[1])), wr = sample(C.filter(c => !c[1]), 3);
    return ST(() => [
      SC('음수끼리는 어느 쪽이 더 클까?', '0에서 더 가까운 쪽 (절댓값이 작은 쪽)', ['0에서 더 먼 쪽 (절댓값이 큰 쪽)', '항상 같다'], '수직선에서 오른쪽에 있을수록 크다. 예: −1 &gt; −4'),
      ...wr.slice(0, 2).map(c => OX(c[0], false, WHY[C.indexOf(c)])),
    ]) || cho('다음 중 두 수의 대소 관계가 옳은 것은?', right[0], wr.map(c => c[0]), `${WHY[C.indexOf(right)]}<br>수직선에서 오른쪽에 있을수록 큰 수이다.`, '두 수를 수직선에 놓고 어느 쪽이 더 오른쪽인지 보자. 분수는 소수로 바꾸면 위치가 보인다.');
  }, ['cmp', 'rat', 'int']);
  // 02-06 부등호를 사용하여 나타내기
  add(2, '02', 6, 1, () => {
    const a = R(-5, 1), b = R(2, 6), la = pick(['이상', '초과']), lb = pick(['이하', '미만']);
    const s1 = la === '이상' ? '≤' : '&lt;', s2 = lb === '이하' ? '≤' : '&lt;';
    const right = `${N(a)} ${s1} ${X} ${s2} ${b}`;
    const all = ['≤', '&lt;'].flatMap(p => ['≤', '&lt;'].map(q => `${N(a)} ${p} ${X} ${q} ${b}`));
    return ST(() => [
      SC(`'${N(a)} ${la}'에 ${N(a)}도 들어갈까?`, la === '이상' ? '들어간다' : '들어가지 않는다', [la === '이상' ? '들어가지 않는다' : '들어간다'], la === '이상' ? '이상은 그 수와 같거나 큰 수이다.' : '초과는 그 수보다 큰 수만이다.'),
      SC(`'${b} ${lb}'에 ${b}도 들어갈까?`, lb === '이하' ? '들어간다' : '들어가지 않는다', [lb === '이하' ? '들어가지 않는다' : '들어간다'], lb === '이하' ? '이하는 그 수와 같거나 작은 수이다.' : '미만은 그 수보다 작은 수만이다.'),
      SC('그 수도 들어갈 때 쓰는 부등호는?', '등호가 있는 ≤, ≥', ['등호가 없는 &lt;, &gt;'], '들어가면 ≤나 ≥, 들어가지 않으면 &lt;나 &gt;를 쓴다.'),
    ]) || cho(`다음을 부등호를 사용하여 나타낸 것은?${eq(`${X}는 ${N(a)} ${la}이고 ${b} ${lb}이다.`)}`, right, all.filter(x => x !== right), `${N(a)} ${la} → ${la === '이상' ? '같아도 되니까 ≤' : '같으면 안 되니까 &lt;'}<br>${b} ${lb} → ${lb === '이하' ? '같아도 되니까 ≤' : '같으면 안 되니까 &lt;'}`, '두 가지를 보자. 어느 쪽이 큰지, 그리고 같아도 되는지!');
  }, ['ineq', 'abs', 'rat', 'int', 'sign']);
  add(2, '02', 6, 2, () => {
    const d = pick([2, 3, 4]); let p, q; do { p = -R(d + 1, 4 * d); q = R(2, 5); } while (p % d === 0);
    const inc = chance(0.5), lo = Math.floor(p / d) + 1, hi = inc ? q : q - 1, c = hi - lo + 1;
    return ST(() => [
      SN(`${Q([p, d])}보다 큰 정수 중에서 가장 작은 수는?`, lo, `${Q([p, d])}${JQ([p, d], '은', '는')} ${N(lo - 1)}${J(lo - 1, '과', '와')} ${N(lo)} 사이에 있다.`),
      SN(`${X}가 될 수 있는 가장 큰 정수는?`, hi, inc ? `${q} 이하이므로 ${q}도 들어간다.` : `${q} 미만이므로 ${q}${J(q, '은', '는')} 들어가지 않는다.`),
      SC(`${N(lo)}부터 ${hi}까지 셀 때 빠뜨리기 쉬운 수는?`, '0', ['1', String(hi)], '0도 정수이므로 꼭 함께 센다.'),
    ]) || num(`다음을 만족시키는 정수 ${X}는 모두 몇 개인지 구하시오.${eq(`${Q([p, d])} &lt; ${X} ${inc ? '≤' : '&lt;'} ${q}`)}`, c, `${Q([p, d])} = ${DC(p, d)} → ${N(lo)}부터 ${hi}까지 → ${c}개`,
      '끝의 수와 같아도 되는지 부등호부터 보자. 분수는 소수로 바꾸면 어디부터인지 보인다.', { unit: '개' });
  }, ['ineq', 'abs', 'sign']);
  add(2, '02', 6, 1, () => {
    const k = R(-5, 7), t = pick([['크지 않다', '≤'], ['작지 않다', '≥'], ['보다 크다', '&gt;'], ['보다 작다', '&lt;']]);
    const sent = t[0].startsWith('보다') ? `${X}는 ${N(k)}${t[0]}.` : `${X}는 ${N(k)}보다 ${t[0]}.`;
    const right = `${X} ${t[1]} ${N(k)}`;
    return ST(() => [
      SC(`'${t[0].startsWith('보다') ? t[0] : '보다 ' + t[0]}'와 같은 말은?`, ...({ '크지 않다': ['작거나 같다 (이하)', ['크거나 같다 (이상)', '작다 (미만)']], '작지 않다': ['크거나 같다 (이상)', ['작거나 같다 (이하)', '크다 (초과)']], '보다 크다': ['초과', ['이상', '미만']], '보다 작다': ['미만', ['이하', '초과']] })[t[0]], t[0] === '크지 않다' ? '큰 경우만 뺀 말이다. 작은 경우와 같은 경우가 남는다.' : t[0] === '작지 않다' ? '작은 경우만 뺀 말이다. 큰 경우와 같은 경우가 남는다.' : '크다, 작다에는 같은 경우가 들어가지 않는다.'),
      SC(`${N(k)}도 ${X}가 될 수 있을까?`, t[0].endsWith('않다') ? '될 수 있다' : '될 수 없다', [t[0].endsWith('않다') ? '될 수 없다' : '될 수 있다'], t[0].endsWith('않다') ? '같을 수도 있으므로 등호가 있는 부등호를 쓴다.' : '같을 수 없으므로 등호가 없는 부등호를 쓴다.'),
    ]) || cho(`다음을 부등호를 사용하여 나타낸 것은?${eq(sent)}`, right, ['≤', '≥', '&gt;', '&lt;'].filter(s => s !== t[1]).map(s => `${X} ${s} ${N(k)}`), ({ '크지 않다': '큰 경우만 뺐으니 작은 경우와 같은 경우가 남는다 → ≤', '작지 않다': '작은 경우만 뺐으니 큰 경우와 같은 경우가 남는다 → ≥', '보다 크다': '같은 경우는 들어가지 않는다 → &gt;', '보다 작다': '같은 경우는 들어가지 않는다 → &lt;' })[t[0]], t[0] === '크지 않다' ? '큰 경우만 빼면 무엇이 남을까? 같은 경우도 생각해 보자.' : t[0] === '작지 않다' ? '작은 경우만 빼면 무엇이 남을까? 같은 경우도 생각해 보자.' : '어느 쪽이 큰지 보고, 같아도 되는지 생각해 보자.');
  }, ['ineq', 'abs', 'rat', 'int', 'sign']);

  // ════════════════ Ⅱ-2 정수와 유리수의 계산 (mid 3) ════════════════
  const show = (xs, ops) => xs.map((x, i) => (i ? ` ${ops[i - 1]} ` : '') + QP(x)).join('');
  const evalPM = (xs, ops) => xs.reduce((s, x, i) => (i ? (ops[i - 1] === '+' ? fa(s, x) : fs(s, x)) : toF(x)), [0, 1]);
  const val = (lv, d) => (lv === 1 ? F(RS(1, 15)) : rq(d || [2, 3, 4, 5, 6]));
  // 01-01 유리수의 덧셈
  add(3, '01', 1, 1, () => { const a = F(RS(1, 20)), b = F(RS(1, 20)), s = fa(a, b); return ST(() => [
      ...SAdd(a[0], b[0]),
    ]) || num(`다음을 계산하시오.${eq(`${QP(a)} + ${QP(b)}`)}`, s[0], `${QP(a)} + ${QP(b)} = ${Q(s)}`, '부호가 같으면 절댓값의 합에 공통인 부호, 다르면 절댓값의 차에 절댓값이 큰 수의 부호.'); });
  add(3, '01', 1, 2, () => {
    let a, b; do { a = rq(); b = rq(); } while (a[1] === b[1]);
    const d = lcm(a[1], b[1]), s = fa(a, b);
    return ST(() => [
      ...SFAdd(a, b, '+'),
    ]) || frq(`다음을 계산하시오.${eq(`${QP(a)} + ${QP(b)}`)}`, s, `통분: ${QPr(a[0] * d / a[1], d)} + ${QPr(b[0] * d / b[1], d)} = ${Q(s)}`, '먼저 통분하고, 정수의 덧셈 규칙을 쓰자.');
  });
  // 01-02 덧셈의 계산 법칙
  add(3, '01', 2, 1, () => {
    const a = RS(2, 9), b = RS(2, 9); let c; do { c = RS(2, 9); } while (c === -a);
    const st = `${QP(a)} + ${QP(b)} + ${QP(c)}<br>= ${QP(a)} + ${QP(c)} + ${QP(b)} &nbsp;← ㄱ<br>= {${QP(a)} + ${QP(c)}} + ${QP(b)} &nbsp;← ㄴ<br>= ${QP(a + c)} + ${QP(b)} = ${N(a + b + c)}`;
    return ST(() => [
      SC('ㄱ에서 달라진 것은?', '두 수의 순서', ['먼저 계산하는 묶음', '수의 부호'], '더하는 순서를 바꾸어도 합이 같다 → 교환법칙'),
      SC('ㄴ에서 달라진 것은?', '먼저 더할 두 수를 괄호로 묶은 것', ['두 수의 순서', '수의 부호'], '어느 두 수를 먼저 더해도 합이 같다 → 결합법칙'),
    ]) || cho(`다음 계산 과정에서 ㄱ, ㄴ에 이용된 덧셈의 계산 법칙을 차례로 고른 것은?${eq(st)}`, 'ㄱ: 교환법칙, ㄴ: 결합법칙', ['ㄱ: 결합법칙, ㄴ: 교환법칙', 'ㄱ: 교환법칙, ㄴ: 교환법칙', 'ㄱ: 결합법칙, ㄴ: 결합법칙'],
      'ㄱ은 두 수의 순서를 바꿨으므로 교환법칙, ㄴ은 먼저 더할 두 수를 괄호로 묶었으므로 결합법칙이다.', '순서를 바꾸면 교환법칙, 묶는 방법을 바꾸면 결합법칙.');
  });
  // 01-03 유리수의 뺄셈
  add(3, '01', 3, 1, () => { const a = F(RS(1, 20)), b = F(RS(1, 20)), s = fs(a, b); return ST(() => [
      SConv(a, b),
      ...SAdd(a[0], -b[0]).slice(0, 2),
    ]) || num(`다음을 계산하시오.${eq(`${QP(a)} − ${QP(b)}`)}`, s[0], `${QP(a)} − ${QP(b)} = ${QP(a)} + ${QP(fs([0, 1], b))} = ${Q(s)}`, '빼는 수의 부호를 바꾸어 더하자.'); });
  add(3, '01', 3, 2, () => {
    let a, b; do { a = rq(); b = rq(); } while (a[1] === b[1]);
    const d = lcm(a[1], b[1]), s = fs(a, b);
    return ST(() => [
      ...SFAdd(a, b, '−'),
    ]) || frq(`다음을 계산하시오.${eq(`${QP(a)} − ${QP(b)}`)}`, s, `${QPr(a[0] * d / a[1], d)} + ${QPr(-b[0] * d / b[1], d)} = ${Q(s)}`, '통분한 뒤, 빼는 수의 부호를 바꾸어 더하자.');
  });
  // 01-04 덧셈과 뺄셈의 혼합 계산
  add(3, '01', 4, 1, () => {
    const xs = [F(RS(1, 15)), F(RS(1, 15)), F(RS(1, 15)), F(RS(1, 15))], ops = [pick(['+', '−']), pick(['+', '−']), pick(['+', '−'])], s = evalPM(xs, ops);
    const cv = xs.map((x, i) => (i && ops[i - 1] === '−' ? fs([0, 1], x) : x));
    return ST(() => [
      ops.includes('−') && SC('뺄셈을 모두 덧셈으로 바꾼 식은?', cv.map(QP).join(' + '), [xs.map(QP).join(' + '), cv.map((x, i) => QP(i ? neg1(x) : x)).join(' + '), cv.map((x, i) => QP(i ? x : neg1(x))).join(' + ')], '빼는 수의 부호만 바꾼다. 앞의 수는 그대로 둔다.'),
      !ops.includes('−') && SC('어떻게 모으면 계산이 쉬울까?', '양수끼리, 음수끼리', ['큰 수끼리, 작은 수끼리', '짝수끼리, 홀수끼리'], '같은 부호끼리 먼저 더하고 마지막에 두 결과를 더한다.'),
      ...SPM(cv.map(x => x[0])),
    ]) || num(`다음을 계산하시오.${eq(show(xs, ops))}`, s[0], `뺄셈을 덧셈으로: ${cv.map(QP).join(' + ')} = ${Q(s)}`, '뺄셈을 모두 덧셈으로 바꾼 뒤, 양수끼리·음수끼리 모으자.');
  });
  add(3, '01', 4, 2, () => {
    const xs = [val(2, [2, 3, 4, 6]), val(2, [2, 3, 4, 6]), val(1)], ops = [pick(['+', '−']), pick(['+', '−'])], s = evalPM(xs, ops);
    return ST(() => [
      ops.includes('−') && SC('뺄셈을 모두 덧셈으로 바꾼 식은?', xs.map((x, i) => QP(i && ops[i - 1] === '−' ? neg1(x) : x)).join(' + '), [xs.map(QP).join(' + '), xs.map((x, i) => QP(i && ops[i - 1] === '−' ? x : neg1(x))).join(' + ')], '빼는 수의 부호만 바꾼다. 앞의 수는 그대로 둔다.'),
      SN('통분할 때 공통인 분모는 얼마로 할까?', xs.map(x => x[1]).reduce(lcm), DEN(xs.map(x => x[1]))),
      (() => { const D = xs.map(x => x[1]).reduce(lcm), ns = xs.map((x, i) => x[0] * D / x[1] * (i && ops[i - 1] === '−' ? -1 : 1)), t = ns.reduce((s, x) => s + x, 0); return SN(`분모를 ${D}${JR(D)} 통분해서 분자끼리 더하면?`, t, `${ns.map((x, i) => (i ? PN(x) : N(x))).join(' + ')} = ${N(t)} → ${fq(t, D)}`); })(),
    ]) || frq(`다음을 계산하시오.${eq(show(xs, ops))}`, s, `뺄셈을 덧셈으로 바꾸고 통분 → ${Q(s)}`, '분모의 최소공배수로 통분하자.');
  });
  // 01-05 부호가 생략된 수의 덧셈과 뺄셈
  add(3, '01', 5, 1, () => {
    const xs = [RS(1, 12), R(1, 12), R(1, 12), R(1, 12)], ops = [pick(['+', '−']), pick(['+', '−']), pick(['+', '−'])];
    let s = xs[0]; ops.forEach((o, i) => (s += o === '+' ? xs[i + 1] : -xs[i + 1]));
    return ST(() => [
      (() => { const v = [xs[0], ...ops.map((o, i) => (o === '+' ? xs[i + 1] : -xs[i + 1]))], w = k => v.map((x, i) => QP(i === k ? -x : x)).join(' + '); return SC('생략된 괄호와 +를 살려서 덧셈식으로 쓰면?', w(-1), [w(1), w(3), w(2)], '각 수 바로 앞에 있는 부호가 그 수의 부호이다.'); })(),
      ...SPM([xs[0], ...ops.map((o, i) => (o === '+' ? xs[i + 1] : -xs[i + 1]))]),
    ]) || num(`다음을 계산하시오.${eq(N(xs[0]) + ops.map((o, i) => ` ${o} ${xs[i + 1]}`).join(''))}`, s, `양수끼리, 음수끼리 모으면 ${N(s)}`, '각 수 앞의 부호를 그 수의 부호로 보고 더하자.');
  });
  add(3, '01', 5, 2, () => {
    const d = pick([4, 6, 12]), xs = [F(RS(1, d), d), F(R(1, d), d), F(R(1, d), d)], ops = [pick(['+', '−']), pick(['+', '−'])];
    const s = evalPM(xs, ops), shw = Q(xs[0]) + ops.map((o, i) => ` ${o} ${Q(xs[i + 1])}`).join('');
    return ST(() => [
      ...(() => { const v = [xs[0], ...ops.map((o, i) => (o === '+' ? xs[i + 1] : neg1(xs[i + 1])))], D = v.map(x => x[1]).reduce(lcm), ns = v.map(x => x[0] * D / x[1]), t = ns.reduce((s, x) => s + x, 0); return [SC('각 수의 부호는 어떻게 정할까?', '바로 앞에 붙은 +, −로', ['모두 +로', '맨 앞의 부호와 똑같이'], '맨 앞에 부호가 없으면 양수이다.'), D > 1 && SN('통분할 때 공통인 분모는 얼마로 할까?', D, DEN(v.map(x => x[1]))), SN(D > 1 ? `분모를 ${D}${JR(D)} 통분해서 분자끼리 더하면?` : '앞의 두 수를 먼저 계산하면?', D > 1 ? t : ns[0] + ns[1], D > 1 ? `${ns.map((x, i) => (i ? PN(x) : N(x))).join(' + ')} = ${N(t)} → ${fq(t, D)}` : `${N(ns[0])} + ${PN(ns[1])} = ${N(ns[0] + ns[1])}`)]; })(),
    ]) || frq(`다음을 계산하시오.${eq(shw)}`, s, `분모를 ${d}${JR(d)} 통분하면 → ${Q(s)}`, '통분부터! 부호는 앞에 붙은 것을 따라간다.');
  });
  // 01-06 어떤 수보다 A만큼 큰 수 또는 작은 수
  add(3, '01', 6, 1, () => {
    const a = RS(1, 9), b = RS(1, 9), big = chance(0.5), v = big ? a + b : a - b;
    return ST(() => [
      SC(`'${N(b)}만큼 ${big ? '큰' : '작은'} 수'를 식으로 쓰면?`, `${N(a)} ${big ? '+' : '−'} ${PN(b)}`, [`${N(a)} ${big ? '−' : '+'} ${PN(b)}`, `${N(b)} ${big ? '−' : '+'} ${PN(a)}`], '~만큼 큰 수는 더하고, ~만큼 작은 수는 뺀다.'),
      SC(`수직선에서 ${N(a)}${J(a, '을', '를')} 어느 쪽으로 옮기면 될까?`, `${v > a ? '오른쪽' : '왼쪽'}으로 ${Math.abs(b)}칸`, [`${v > a ? '왼쪽' : '오른쪽'}으로 ${Math.abs(b)}칸`], b < 0 ? (big ? '음수만큼 커지면 결국 작아진다.' : '음수만큼 작아지면 결국 커진다.') : `${N(a)} ${big ? '+' : '−'} ${b}이므로 ${big ? '커진다' : '작아진다'}.`),
    ]) || num(`${N(a)}보다 ${N(b)}만큼 ${big ? '큰' : '작은'} 수를 구하시오.`, v, `${N(a)} ${big ? '+' : '−'} ${PN(b)} = ${N(v)}`, '~만큼 큰 수 → 더하기, ~만큼 작은 수 → 빼기. 음수만큼 크면 결국 작아진다!');
  });
  add(3, '01', 6, 2, () => {
    const a = rq([2, 3, 4]), b = F(RS(1, 5)), c = F(RS(1, 5)), d = rq([2, 3, 4]);
    const x = fa(a, b), y = fs(c, d), s = fa(x, y);
    return ST(() => [
      SF(`${A} = ${Q(a)} + ${PN(b)}의 값은?`, x, `${Q(a)}보다 ${Q(b)}만큼 큰 수이므로 더한다 → ${Q(x)}`),
      SF(`${B} = ${Q(c)} − ${PN(d)}의 값은?`, y, `${Q(c)}보다 ${Q(d)}만큼 작은 수이므로 뺀다 → ${Q(y)}`),
      SC('마지막에 할 일은?', `${A}와 ${B}를 더한다`, [`${A}에서 ${B}를 뺀다`, `${A}만 답으로 쓴다`], `구하는 것은 ${A} + ${B}이다.`),
    ]) || frq(`${Q(a)}보다 ${Q(b)}만큼 큰 수를 ${A}, ${Q(c)}보다 ${Q(d)}만큼 작은 수를 ${B}라 할 때, ${A} + ${B}의 값을 구하시오.`, s,
      `${A} = ${Q(a)} + ${PN(b)} = ${Q(x)}, ${B} = ${Q(c)} − ${PN(d)} = ${Q(y)} → ${A} + ${B} = ${Q(s)}`, '큰 수는 더하고, 작은 수는 뺀다. 두 수를 구한 뒤 마지막에 더하는 것까지!');
  });
  // 01-07 덧셈과 뺄셈 사이의 관계
  add(3, '01', 7, 2, () => {
    const t = R(0, 2), a = val(chance(0.5) ? 1 : 2, [2, 3, 4]), b = val(chance(0.5) ? 1 : 2, [2, 3, 4]);
    const ans = t === 0 ? fs(b, a) : t === 1 ? fa(b, a) : fs(a, b);
    const shw = t === 0 ? `□ + ${QP(a)} = ${Q(b)}` : t === 1 ? `□ − ${QP(a)} = ${Q(b)}` : `${QP(a)} − □ = ${Q(b)}`;
    const how = t === 0 ? `□ = ${Q(b)} − ${QP(a)}` : t === 1 ? `□ = ${Q(b)} + ${QP(a)}` : `□ = ${Q(a)} − ${PN(b)}`;
    return ST(() => [
      SC('□를 구하는 식은?', how, t === 0 ? [`□ = ${Q(b)} + ${QP(a)}`, `□ = ${Q(a)} − ${PN(b)}`] : t === 1 ? [`□ = ${Q(b)} − ${QP(a)}`, `□ = ${Q(a)} − ${PN(b)}`] : [`□ = ${Q(a)} + ${PN(b)}`, `□ = ${Q(b)} − ${PN(a)}`], t === 0 ? '□ + 2 = 5이면 □ = 5 − 2인 것과 같다.' : t === 1 ? '□ − 2 = 5이면 □ = 5 + 2인 것과 같다.' : '5 − □ = 2이면 □ = 5 − 2인 것과 같다.'),
      ...(t === 0 ? SCal(b, a, '−') : t === 1 ? SCal(b, a, '+') : SCal(a, b, '−')),
    ]) || frq(`다음 □ 안에 알맞은 수를 구하시오.${eq(shw)}`, ans, `${how} = ${Q(ans)}`, '□ + A = B이면 □ = B − A, □ − A = B이면 □ = B + A, A − □ = B이면 □ = A − B');
  });
  // 01-08 바르게 계산한 답 구하기; 덧셈, 뺄셈
  add(3, '01', 8, 2, () => {
    const k = RS(2, 9), x = RS(1, 12), plus = chance(0.5), w = plus ? x - k : x + k, ans = plus ? x + k : x - k;
    return ST(() => [
      SC('어떤 수를 □라 할 때, 잘못 계산한 식은?', `□ ${plus ? '−' : '+'} ${PN(k)} = ${N(w)}`, [`□ ${plus ? '+' : '−'} ${PN(k)} = ${N(w)}`, `${N(w)} ${plus ? '−' : '+'} ${PN(k)} = □`], `잘못해서 ${plus ? '뺐으므로 −' : '더했으므로 +'}를 쓴다.`),
      SN('어떤 수 □는 얼마일까?', x, `□ = ${N(w)} ${plus ? '+' : '−'} ${PN(k)} = ${N(x)}`),
      SC('바르게 계산하는 식은?', `${N(x)} ${plus ? '+' : '−'} ${PN(k)}`, [`${N(x)} ${plus ? '−' : '+'} ${PN(k)}`, `${N(w)} ${plus ? '+' : '−'} ${PN(k)}`], `어떤 수 ${N(x)}${plus ? '에' : '에서'} ${N(k)}${J(k, '을', '를')} ${plus ? '더해야' : '빼야'} 한다.`),
    ]) || num(`어떤 수${plus ? '에' : '에서'} ${N(k)}${J(k, '을', '를')} ${plus ? '더해야' : '빼야'} 할 것을 잘못하여 ${plus ? '뺐더니' : '더했더니'} ${N(w)}${J(w, '이', '가')} 되었다. 바르게 계산한 답을 구하시오.`, ans,
      `어떤 수를 □라 하면 □ ${plus ? '−' : '+'} ${PN(k)} = ${N(w)} → □ = ${N(x)}<br>바르게: ${N(x)} ${plus ? '+' : '−'} ${PN(k)} = ${N(ans)}`, '① 잘못 계산한 식으로 어떤 수를 먼저 구하고 ② 바르게 계산까지 해야 끝!');
  });
  add(3, '01', 8, 3, () => {
    const k = rq([2, 3, 4]), x = rq([2, 3, 4, 6]), plus = chance(0.5), w = plus ? fs(x, k) : fa(x, k), ans = plus ? fa(x, k) : fs(x, k);
    return ST(() => [
      SC('어떤 수를 □라 할 때, 잘못 계산한 식은?', `□ ${plus ? '−' : '+'} ${PN(k)} = ${Q(w)}`, [`□ ${plus ? '+' : '−'} ${PN(k)} = ${Q(w)}`, `${Q(w)} ${plus ? '−' : '+'} ${PN(k)} = □`], `잘못해서 ${plus ? '뺐으므로 −' : '더했으므로 +'}를 쓴다.`),
      SF('어떤 수 □는 얼마일까?', x, `□ = ${Q(w)} ${plus ? '+' : '−'} ${PN(k)} = ${Q(x)}`),
      SC('바르게 계산하는 식은?', `${Q(x)} ${plus ? '+' : '−'} ${PN(k)}`, [`${Q(x)} ${plus ? '−' : '+'} ${PN(k)}`, `${Q(w)} ${plus ? '+' : '−'} ${PN(k)}`], `어떤 수 ${Q(x)}${plus ? '에' : '에서'} ${Q(k)}${JQ(k, '을', '를')} ${plus ? '더해야' : '빼야'} 한다.`),
    ]) || frq(`어떤 수${plus ? '에' : '에서'} ${Q(k)}${JQ(k, '을', '를')} ${plus ? '더해야' : '빼야'} 할 것을 잘못하여 ${plus ? '뺐더니' : '더했더니'} ${Q(w)}${JQ(w, '이', '가')} 되었다. 바르게 계산한 답을 구하시오.`, ans,
      `□ ${plus ? '−' : '+'} ${PN(k)} = ${Q(w)} → □ = ${Q(x)}<br>바르게: ${Q(x)} ${plus ? '+' : '−'} ${PN(k)} = ${Q(ans)}`, '어떤 수를 먼저 구하고, 바르게 계산한 답까지!');
  });
  // 02-01 유리수의 곱셈
  add(3, '02', 1, 1, () => { const a = RS(2, 12), b = RS(2, 12); return ST(() => [
      SC('답의 부호는?', sgn(a * b), [sgn(-a * b)], a * b > 0 ? '두 수의 부호가 같으므로 +이다.' : '두 수의 부호가 다르므로 −이다.'),
      SN('두 수의 절댓값을 곱하면?', Math.abs(a * b), `${Math.abs(a)} × ${Math.abs(b)} = ${Math.abs(a * b)}`),
    ]) || num(`다음을 계산하시오.${eq(`${QP(a)} × ${QP(b)}`)}`, a * b, `부호 ${a * b > 0 ? '같음 → +' : '다름 → −'}, 절댓값 ${Math.abs(a)} × ${Math.abs(b)} → ${N(a * b)}`, '두 수의 부호가 같으면 +, 다르면 −.'); });
  add(3, '02', 1, 2, () => {
    let a, b; do { a = rq([2, 3, 4, 5, 6, 8, 9], 3); b = rq([2, 3, 4, 5, 6, 8, 9], 3); } while (gcd(a[0], b[1]) === 1 && gcd(b[0], a[1]) === 1);
    const s = fm(a, b);
    return ST(() => [
      SC('답의 부호는?', sgn(s[0]), [sgn(-s[0])], s[0] > 0 ? '두 수의 부호가 같으므로 +이다.' : '두 수의 부호가 다르므로 −이다.'),
      SC('분수끼리는 어떻게 곱할까?', '분자끼리, 분모끼리 곱한다', ['통분한 다음 분자끼리 곱한다', '분모는 그대로 두고 분자만 곱한다'], '곱하기 전에 약분하면 계산이 쉽다.'),
      SF('부호를 떼고 곱하면?', ab1(s), `${Q(ab1(a))} × ${Q(ab1(b))} = ${Q(ab1(s))}`),
    ]) || frq(`다음을 계산하시오.${eq(`${QP(a)} × ${QP(b)}`)}`, s, `부호를 먼저 정하고, 약분하며 곱하면 ${Q(s)}`, '부호 먼저! 그다음 분자끼리, 분모끼리 곱하고 약분.');
  });
  add(3, '02', 1, 2, () => {
    const xs = [RS(1, 5), RS(1, 5), RS(1, 5), RS(1, 4)], p = xs.reduce((s, x) => s * x, 1), ng = xs.filter(x => x < 0).length;
    return ST(() => [
      SN('음수는 몇 개 곱해져 있을까?', ng, `${ng ? xs.filter(x => x < 0).map(N).join(', ') + ' → ' : ''}${ng}개`, '개'),
      SC('답의 부호는?', sgn(p), [sgn(-p)], ng % 2 ? '음수가 홀수 개이므로 −이다.' : '음수가 짝수 개이거나 없으면 +이다.'),
      SN('절댓값을 모두 곱하면?', Math.abs(p), `${xs.map(x => Math.abs(x)).join(' × ')} = ${Math.abs(p)}`),
    ]) || num(`다음을 계산하시오.${eq(xs.map(x => QP(x)).join(' × '))}`, p, `음수가 ${ng}개 → ${ng % 2 ? '−' : '+'}, 절댓값의 곱 ${Math.abs(p)} → ${N(p)}`, '음수의 개수가 짝수이면 +, 홀수이면 −.');
  });
  // 02-02 곱셈의 계산 법칙
  add(3, '02', 2, 1, () => {
    const pr = pick([[4, 25], [2, 50], [5, 20], [8, 125]]), a = pr[0] * (chance(0.5) ? -1 : 1), c = pr[1] * (chance(0.5) ? -1 : 1), b = RS(3, 9), v = a * b * c;
    const st = `${QP(a)} × ${QP(b)} × ${QP(c)}<br>= ${QP(a)} × ${QP(c)} × ${QP(b)} &nbsp;← ㄱ<br>= {${QP(a)} × ${QP(c)}} × ${QP(b)} &nbsp;← ㄴ<br>= ${QP(a * c)} × ${QP(b)} = ${N(v)}`;
    if (chance(0.5)) return ST(() => [
      SC('ㄱ에서 달라진 것은?', '두 수의 순서', ['먼저 계산하는 묶음', '수의 부호'], '곱하는 순서를 바꾸어도 곱이 같다 → 교환법칙'),
      SC('ㄴ에서 달라진 것은?', '먼저 곱할 두 수를 괄호로 묶은 것', ['두 수의 순서', '수의 부호'], '어느 두 수를 먼저 곱해도 곱이 같다 → 결합법칙'),
    ]) || cho(`다음 계산 과정에서 ㄱ, ㄴ에 이용된 곱셈의 계산 법칙을 차례로 고른 것은?${eq(st)}`, 'ㄱ: 교환법칙, ㄴ: 결합법칙', ['ㄱ: 결합법칙, ㄴ: 교환법칙', 'ㄱ: 분배법칙, ㄴ: 결합법칙', 'ㄱ: 교환법칙, ㄴ: 분배법칙'],
      'ㄱ은 순서를 바꿨으므로 교환법칙, ㄴ은 먼저 곱할 두 수를 묶었으므로 결합법칙.', '순서를 바꾸면 교환, 묶는 방법을 바꾸면 결합.');
    return ST(() => [
      SC('먼저 곱하면 계산이 쉬워지는 두 수는?', `${QP(a)}${J(a, '과', '와')} ${QP(c)}`, [`${QP(a)}${J(a, '과', '와')} ${QP(b)}`, `${QP(b)}${J(b, '과', '와')} ${QP(c)}`], `절댓값의 곱이 ${Math.abs(a * c)}${J(Math.abs(a * c), '이', '가')} 된다.`),
      SN(`${QP(a)} × ${QP(c)}의 값은?`, a * c, `부호는 ${sgn(a * c)}, 절댓값은 ${Math.abs(a)} × ${Math.abs(c)} = ${Math.abs(a * c)}. 이제 ${QP(b)}${J(b, '을', '를')} 곱한다.`),
    ]) || num(`곱셈의 계산 법칙을 이용하여 다음을 계산하시오.${eq(`${QP(a)} × ${QP(b)} × ${QP(c)}`)}`, v, `${QP(a)} × ${QP(c)} = ${N(a * c)}을 먼저 → ${N(a * c)} × ${PN(b)} = ${N(v)}`, '곱해서 10, 100, 1000이 되는 수끼리 먼저 묶으면 쉽다.');
  });
  // 02-03 거듭제곱의 계산
  add(3, '02', 3, 2, () => {
    const t = R(0, 2);
    if (t === 0) { const a = R(2, 5), b = R(2, 4), v = -(a * a) + b * b; return ST(() => [
      SN(`${M}${sup(a, 2)}의 값은?`, -a * a, `${sup(a, 2)} = ${a * a}에 −를 붙인다 → ${N(-a * a)}`),
      SN(`${sup(`(${M}${b})`, 2)}의 값은?`, b * b, `(${N(-b)}) × (${N(-b)}) = ${b * b}`),
      SC('이제 계산할 식은?', `${N(-a * a)} + ${b * b}`, [`${a * a} + ${b * b}`, `${N(-a * a)} − ${b * b}`], '괄호가 있을 때만 −까지 함께 제곱한다.'),
    ]) || num(`다음을 계산하시오.${eq(`${M}${sup(a, 2)} + ${sup(`(${M}${b})`, 2)}`)}`, v, `${M}${sup(a, 2)} = ${N(-a * a)}, ${sup(`(${M}${b})`, 2)} = ${b * b} → ${N(v)}`, '−a²은 a²에 −를 붙인 것, (−a)²은 −a를 두 번 곱한 것!'); }
    if (t === 1) { const a = R(2, 3), e = R(2, 3), d = pick([2, 3]), v = fm(fpow([-a, 1], e), fpow([1, -d], 2)); return ST(() => [
      SN(`${sup(`(${M}${a})`, e)}의 값은?`, (-a) ** e, `${N(-a)}${J(a, '을', '를')} ${e}번 곱한다 → 음수를 ${e % 2 ? '홀수 번 곱하면 −' : '짝수 번 곱하면 +'} → ${N((-a) ** e)}`),
      SF(`${sup(`(${M}${fr(1, d)})`, 2)}의 값은?`, [1, d * d], `음수를 두 번 곱하면 +이고, ${fr(1, d)} × ${fr(1, d)} = ${fr(1, d * d)}`),
    ]) || frq(`다음을 계산하시오.${eq(`${sup(`(${M}${a})`, e)} × ${sup(`(${M}${fr(1, d)})`, 2)}`)}`, v, `${sup(`(${M}${a})`, e)} = ${N((-a) ** e)}, ${sup(`(${M}${fr(1, d)})`, 2)} = ${fr(1, d * d)} → ${Q(v)}`, '음수의 짝수 제곱은 +, 홀수 제곱은 −.'); }
    const a = R(2, 4), b = R(2, 3), c = R(2, 6), v = (-a) ** 3 - (-(b * b)) * c;
    return ST(() => [
      SC('계산 순서로 옳은 것은?', '거듭제곱 → 곱셈 → 뺄셈', ['뺄셈 → 곱셈 → 거듭제곱', '무조건 왼쪽부터 차례로'], '거듭제곱을 가장 먼저, 덧셈과 뺄셈은 가장 나중에 한다.'),
      SN(`${sup(`(${M}${a})`, 3)}의 값은?`, (-a) ** 3, `음수를 세 번 곱하면 − → ${N((-a) ** 3)}`),
      SN(`(${M}${sup(b, 2)}) × ${c}의 값은?`, -(b * b) * c, `${M}${sup(b, 2)} = ${N(-b * b)}이므로 (${N(-b * b)}) × ${c} = ${N(-b * b * c)}. 이것을 뺀다.`),
    ]) || num(`다음을 계산하시오.${eq(`${sup(`(${M}${a})`, 3)} − (${M}${sup(b, 2)}) × ${c}`)}`, v, `${N((-a) ** 3)} − (${N(-b * b)}) × ${c} = ${N((-a) ** 3)} + ${b * b * c} = ${N(v)}`, '거듭제곱 → 곱셈 → 덧셈·뺄셈 순서. −b²은 −(b × b).');
  });
  // 02-04 (−1)^n의 계산
  add(3, '02', 4, 1, () => {
    if (chance(0.5)) {
      const n = R(20, 120), s = n % 2 ? -1 : 0;
      return ST(() => [
      SC(`${M}1을 거듭제곱하면 어떻게 될까?`, '짝수 제곱은 1, 홀수 제곱은 −1', ['언제나 −1', '짝수 제곱은 −1, 홀수 제곱은 1'], '−1을 두 번 곱하면 1이 되므로 두 번마다 부호가 바뀐다.'),
      SN(`(${M}1) + ${sup(`(${M}1)`, 2)}의 값은?`, 0, '−1 + 1 = 0. 앞에서부터 두 개씩 묶으면 모두 0이다.'),
      SC(`${n}개를 두 개씩 묶으면 남는 것은?`, n % 2 ? `마지막 하나 ${sup(`(${M}1)`, n)}` : '남는 것이 없다', [n % 2 ? '남는 것이 없다' : `마지막 하나 ${sup(`(${M}1)`, n)}`], n % 2 ? `${n}${J(n, '은', '는')} 홀수이므로 마지막 −1이 남는다.` : `${n}${J(n, '은', '는')} 짝수이므로 모두 짝이 맞는다.`),
    ]) || num(`다음을 계산하시오.${eq(`(${M}1) + ${sup(`(${M}1)`, 2)} + ${sup(`(${M}1)`, 3)} + … + ${sup(`(${M}1)`, n)}`)}`, s, `(${M}1) + 1이 한 쌍으로 0 → ${n}${J(n, '은', '는')} ${n % 2 ? '홀수라 마지막 (−1)이 남음 → −1' : '짝수라 모두 짝이 맞음 → 0'}`, '(−1)의 짝수 제곱은 1, 홀수 제곱은 −1. 두 개씩 묶어 보자.');
    }
    const m = R(50, 150), n = R(50, 150), k = R(2, 5), v = (m % 2 ? -1 : 1) * k - (n % 2 ? -1 : 1);
    return ST(() => [
      SN(`${sup(`(${M}1)`, m)}의 값은?`, m % 2 ? -1 : 1, `지수 ${m}${J(m, '이', '가')} ${m % 2 ? '홀수이므로 −1이다.' : '짝수이므로 1이다.'}`),
      SN(`${sup(`(${M}1)`, n)}의 값은?`, n % 2 ? -1 : 1, `지수 ${n}${J(n, '이', '가')} ${n % 2 ? '홀수이므로 −1이다.' : '짝수이므로 1이다.'}`),
      SC('값을 넣은 식은?', `${k} × ${PN(m % 2 ? -1 : 1)} − ${PN(n % 2 ? -1 : 1)}`, [`${k} × ${PN(m % 2 ? 1 : -1)} − ${PN(n % 2 ? -1 : 1)}`, `${k} × ${PN(m % 2 ? -1 : 1)} − ${PN(n % 2 ? 1 : -1)}`], '음수를 넣을 때는 괄호를 꼭 쓴다. 곱셈을 먼저 하고 뺀다.'),
    ]) || num(`다음을 계산하시오.${eq(`${k} × ${sup(`(${M}1)`, m)} − ${sup(`(${M}1)`, n)}`)}`, v, `${sup(`(${M}1)`, m)} = ${m % 2 ? M + '1' : '1'}, ${sup(`(${M}1)`, n)} = ${n % 2 ? M + '1' : '1'} → ${N(v)}`, '지수가 짝수면 1, 홀수면 −1.');
  });
  // 02-05 분배법칙 (1)
  add(3, '02', 5, 2, () => {
    let b, d; do { b = pick([2, 3, 4, 5, 6]); d = pick([2, 3, 4, 5, 6]); } while (b === d);
    const k = lcm(b, d) * RS(1, 2), p = F(R(1, b - 1), b), q = F(RS(1, d - 1), d), v = fm([k, 1], fa(p, q));
    return ST(() => [
      SC('분배법칙을 바르게 쓴 것은?', `${QP(k)} × ${Q(p)} + ${QP(k)} × ${QP(q)}`, [`${QP(k)} × ${Q(p)} + ${QP(q)}`, `${QP(k)} + ${Q(p)} × ${QP(q)}`], '괄호 안의 두 수에 모두 곱한다.'),
      SN(`${QP(k)} × ${Q(p)}의 값은?`, fm([k, 1], p)[0], `${N(k)} ÷ ${p[1]}${p[0] === 1 ? '' : ` × ${p[0]}`} = ${Q(fm([k, 1], p))}`),
      SN(`${QP(k)} × ${QP(q)}의 값은?`, fm([k, 1], q)[0], `부호는 ${sgn(k * q[0])}, 절댓값은 ${Math.abs(k)} ÷ ${q[1]}${Math.abs(q[0]) === 1 ? '' : ` × ${Math.abs(q[0])}`} = ${Math.abs(fm([k, 1], q)[0])}`),
    ]) || num(`분배법칙을 이용하여 다음을 계산하시오.${eq(`${QP(k)} × {${Q(p)} + ${QP(q)}}`)}`, v[0], `${QP(k)} × ${Q(p)} + ${QP(k)} × ${QP(q)} = ${Q(fm([k, 1], p))} + ${PN(fm([k, 1], q))} = ${Q(v)}`, '괄호 안의 두 수에 각각 곱한 뒤 더하자.');
  });
  // 02-06 분배법칙 (2)
  add(3, '02', 6, 2, () => {
    if (chance(0.5)) {
      const a = R(11, 89), b = 100 - a, c = RS(3, 19);
      return ST(() => [
      SC('두 곱셈에 공통으로 곱해진 수는?', N(c), [String(a), String(b)], '공통으로 곱해진 수를 밖으로 묶어 낼 수 있다.'),
      SC('분배법칙으로 묶으면?', `(${a} + ${b}) × ${PN(c)}`, [`${a} + ${b} × ${PN(c)}`, `(${a} + ${b}) × ${PN(2 * c)}`], 'a × c + b × c = (a + b) × c'),
      SN(`${a} + ${b}의 값은?`, 100, `${a} + ${b} = 100이므로 계산이 아주 쉬워진다.`),
    ]) || num(`분배법칙을 이용하여 다음을 계산하시오.${eq(`${a} × ${PN(c)} + ${b} × ${PN(c)}`)}`, 100 * c, `(${a} + ${b}) × ${PN(c)} = 100 × ${PN(c)} = ${N(100 * c)}`, '공통으로 곱해진 수로 묶으면 (100) × (수) 꼴이 된다.');
    }
    const ab = RS(2, 12), ac = RS(2, 12);
    return ST(() => [
      SC(`${A} × (${B} + ${V('c')})와 같은 식은?`, `${A} × ${B} + ${A} × ${V('c')}`, [`${A} × ${B} + ${V('c')}`, `${A} + ${B} × ${V('c')}`], '괄호 안의 두 수에 모두 곱한다 (분배법칙).'),
      SC('주어진 값을 넣으면?', `${N(ab)} + ${PN(ac)}`, [`${N(ab)} × ${PN(ac)}`, `${N(ab)} − ${PN(ac)}`], `${A} × ${B} 자리에 ${N(ab)}, ${A} × ${V('c')} 자리에 ${N(ac)}${J(ac, '을', '를')} 넣는다.`),
    ]) || num(`세 수 ${A}, ${B}, ${V('c')}에 대하여 ${A} × ${B} = ${N(ab)}, ${A} × ${V('c')} = ${N(ac)}일 때, ${A} × (${B} + ${V('c')})의 값을 구하시오.`, ab + ac, `${A} × (${B} + ${V('c')}) = ${A} × ${B} + ${A} × ${V('c')} = ${N(ab)} + ${PN(ac)} = ${N(ab + ac)}`, '분배법칙: a × (b + c) = a × b + a × c');
  });
  // 03-01 역수
  add(3, '03', 1, 1, () => {
    if (chance(0.6)) { const x = chance(0.3) ? F(RS(2, 9)) : rq([2, 3, 4, 5, 7], 2), r = fd([1, 1], x); return ST(() => [
      SC('역수는 어떤 수일까?', '곱해서 1이 되는 수', ['더해서 0이 되는 수', '부호만 반대인 수'], `예: 3 × ${fr(1, 3)} = 1이므로 3의 역수는 ${fr(1, 3)}이다.`),
      x[1] === 1 && SC(`${Q(x)}${JQ(x, '을', '를')} 분수로 쓰면?`, `${x[0] < 0 ? M : ''}${fr(Math.abs(x[0]), 1)}`, [`${x[0] < 0 ? M : ''}${fr(1, Math.abs(x[0]))}`, `${x[0] < 0 ? M : ''}${fr(Math.abs(x[0]), 10)}`], '정수는 분모가 1인 분수로 쓸 수 있다.'),
      SC(`${Q(x)}의 역수의 부호는?`, sgn(x[0]), [sgn(-x[0])], '곱해서 +1이 되어야 하므로 부호는 그대로이다. 분자와 분모만 바꾼다.'),
    ]) || frq(`${Q(x)}의 역수를 구하시오.`, r, `${Q(x)} × ${PN(r)} = 1 → 역수는 ${Q(r)}`, '곱해서 1이 되는 수가 역수. 부호는 그대로!'); }
    const t = pick([['0.4', [2, 5]], ['−0.2', [-1, 5]], ['1.5', [3, 2]], ['−2.5', [-5, 2]], ['0.75', [3, 4]]]), r = fd([1, 1], t[1]);
    return ST(() => [
      SF(`${t[0]}${JT(t[0], '을', '를')} 기약분수로 고치면?`, t[1], `${t[0]} = ${Q(t[1])}`),
      SC('역수를 구하는 방법은?', '분자와 분모를 바꾼다', ['부호를 바꾼다', '1에서 뺀다'], '부호는 그대로 두고 분자와 분모만 바꾼다.'),
    ]) || frq(`${t[0]}의 역수를 구하시오.`, r, `${t[0]} = ${Q(t[1])} → 역수는 ${Q(r)}`, '소수는 분수로 바꾼 뒤 분자와 분모를 바꾸자.');
  });
  add(3, '03', 1, 2, () => {
    const p = rq([2, 3, 4, 5]), q = F(RS(2, 6)), a = fd([1, 1], p), b = fd([1, 1], q), v = fm(a, b);
    return ST(() => [
      SF(`${A}의 역수가 ${Q(p)}일 때, ${A}의 값은?`, a, `${Q(p)}의 분자와 분모를 바꾸면 ${Q(a)}`),
      SF(`${B}의 역수가 ${Q(q)}일 때, ${B}의 값은?`, b, `${Q(q)}의 분자와 분모를 바꾸면 ${Q(b)}`),
      SSg(v),
    ]) || frq(`${A}의 역수가 ${Q(p)}이고 ${B}의 역수가 ${Q(q)}일 때, ${A} × ${B}의 값을 구하시오.`, v, `${A} = ${Q(a)}, ${B} = ${Q(b)} → ${A} × ${B} = ${Q(v)}`, '역수의 역수는 원래 수. 먼저 a, b를 구하자.');
  });
  // 03-02 유리수의 나눗셈
  add(3, '03', 2, 1, () => { const b = RS(2, 9), q = RS(2, 12), a = b * q; return ST(() => [
      SSg([q, 1]),
      SN('두 수의 절댓값으로 나누면?', Math.abs(q), `${Math.abs(a)} ÷ ${Math.abs(b)} = ${Math.abs(q)}`),
    ]) || num(`다음을 계산하시오.${eq(`${QP(a)} ÷ ${QP(b)}`)}`, q, `부호 ${q > 0 ? '+' : '−'}, ${Math.abs(a)} ÷ ${Math.abs(b)} = ${Math.abs(q)} → ${N(q)}`, '나눗셈의 부호도 곱셈과 같다.'); });
  add(3, '03', 2, 2, () => {
    const a = rq([2, 3, 4, 5, 6], 3), b = rq([2, 3, 4, 5, 6, 9], 3), v = fd(a, b);
    return ST(() => [
      SDv(a, b),
      SSg(v),
      SF('부호를 떼고 곱하면?', ab1(v), `${Q(ab1(a))} × ${Q(ab1(inv1(b)))} = ${Q(ab1(v))}`),
    ]) || frq(`다음을 계산하시오.${eq(`${QP(a)} ÷ ${QP(b)}`)}`, v, `${QP(a)} × ${QP(fd([1, 1], b))} = ${Q(v)}`, '나누는 수의 역수를 곱하자.');
  });
  // 03-03 곱셈과 나눗셈의 혼합 계산
  add(3, '03', 3, 2, () => {
    const a = rq([2, 3, 4], 2), b = rq([2, 3, 4, 8, 9], 2), c = F(RS(2, 8)), v = fm(fd(a, b), c);
    return ST(() => [
      SC('나눗셈을 곱셈으로 바꾸면?', `${QP(a)} × ${QP(inv1(b))} × ${QP(c)}`, [`${QP(a)} × ${QP(b)} × ${QP(c)}`, `${QP(a)} × ${QP(inv1(b))} × ${QP(inv1(c))}`], `÷ 바로 뒤에 있는 ${Q(b)}만 역수로 바꾼다.`),
      SSg(v, [a, b, c].filter(x => x[0] < 0).length),
      SF('부호를 떼고 앞의 두 수를 곱하면?', ab1(fd(a, b)), `${Q(ab1(a))} × ${Q(ab1(inv1(b)))} = ${Q(ab1(fd(a, b)))}. 여기에 ${Q(ab1(c))}${JQ(c, '을', '를')} 곱한다.`),
    ]) || frq(`다음을 계산하시오.${eq(`${QP(a)} ÷ ${QP(b)} × ${QP(c)}`)}`, v, `${QP(a)} × ${QP(fd([1, 1], b))} × ${QP(c)} = ${Q(v)}`, '나눗셈을 역수의 곱셈으로 바꾸고, 부호를 먼저 정하자.');
  });
  // 03-04 덧셈, 뺄셈, 곱셈, 나눗셈의 혼합 계산
  add(3, '03', 4, 2, () => {
    const t = R(0, 2);
    if (t === 0) { const a = R(2, 4), b = RS(2, 6), c = RS(2, 5), d = c * RS(1, 4); const v = fa(fm([-a * a, 1], b), fd([d, 1], c));
      return ST(() => [
      SC('계산 순서로 옳은 것은?', '거듭제곱 → 곱셈·나눗셈 → 덧셈', ['덧셈 → 곱셈·나눗셈 → 거듭제곱', '무조건 왼쪽부터 차례로'], '거듭제곱이 가장 먼저, 덧셈과 뺄셈이 가장 나중이다.'),
      SN(`${M}${sup(a, 2)} × ${PN(b)}의 값은?`, -a * a * b, `${M}${sup(a, 2)} = ${N(-a * a)}이므로 ${N(-a * a)} × ${PN(b)} = ${N(-a * a * b)}`),
      SN(`${PN(d)} ÷ ${PN(c)}의 값은?`, d / c, `부호는 ${sgn(d / c)}, 절댓값은 ${Math.abs(d)} ÷ ${Math.abs(c)} = ${Math.abs(d / c)}`),
    ]) || frq(`다음을 계산하시오.${eq(`${M}${sup(a, 2)} × ${PN(b)} + ${PN(d)} ÷ ${PN(c)}`)}`, v, `${N(-a * a)} × ${PN(b)} = ${N(-a * a * b)}, ${PN(d)} ÷ ${PN(c)} = ${N(d / c)} → ${Q(v)}`, '거듭제곱 → 곱셈·나눗셈 → 덧셈·뺄셈 순서.'); }
    if (t === 1) { const a = RS(2, 9), b = RS(1, 5), c = RS(2, 4), d = R(2, 3); const inner = fa([b, 1], [c, 1]), v = fs([a, 1], fm(inner, [d, 1]));
      return ST(() => [
      SC('가장 먼저 계산할 것은?', '괄호 { } 안', ['× 곱셈', '− 뺄셈'], '괄호 안 → 곱셈 → 뺄셈 순서이다.'),
      SN(`${N(b)} + ${PN(c)}의 값은?`, b + c, `괄호 안을 계산하면 ${N(b + c)}이다.`),
      SN(`${PN(b + c)} × ${d}의 값은?`, (b + c) * d, `${PN(b + c)} × ${d} = ${N((b + c) * d)}. 이제 ${N(a)}에서 이 값을 뺀다.`),
    ]) || num(`다음을 계산하시오.${eq(`${N(a)} − {${N(b)} + ${PN(c)}} × ${d}`)}`, v[0], `괄호 안: ${N(b)} + ${PN(c)} = ${N(inner[0])} → ${N(inner[0])} × ${d} = ${N(inner[0] * d)} → ${N(a)} − ${PN(inner[0] * d)} = ${N(v[0])}`, '괄호 안 → 곱셈 → 뺄셈 순서.'); }
    const a = rq([2, 3, 4], 2), c = RS(2, 6); let b; do { b = F(R(1, 3), pick([2, 3])); } while (b[1] === 1);
    const v = fs(fd(a, b), [c, 1]);
    return ST(() => [
      SC('먼저 계산할 것은?', '÷ 나눗셈', ['− 뺄셈', '뒤에 있는 것부터'], '곱셈과 나눗셈을 덧셈, 뺄셈보다 먼저 한다.'),
      SF(`${QP(a)} ÷ ${Q(b)}의 값은?`, fd(a, b), `${QP(a)} × ${Q(inv1(b))} = ${Q(fd(a, b))}`),
      c < 0 ? SC(`${PN(c)}${J(c, '을', '를')} 빼는 것은 무엇과 같을까?`, `${-c}${J(c, '을', '를')} 더하는 것`, [`${-c}${J(c, '을', '를')} 빼는 것`], '음수를 빼면 양수를 더하는 것과 같다.') : SC('이제 남은 계산은?', `${Q(fd(a, b))} − ${c}`, [`${Q(fd(a, b))} + ${c}`, `${c} − ${PN(fd(a, b))}`], '나눗셈의 결과에서 뺀다.'),
    ]) || frq(`다음을 계산하시오.${eq(`${QP(a)} ÷ ${Q(b)} − ${PN(c)}`)}`, v, `${QP(a)} ÷ ${Q(b)} = ${Q(fd(a, b))} → ${Q(fd(a, b))} − ${PN(c)} = ${Q(v)}`, '나눗셈을 먼저 하고 뺄셈.');
  });
  // 03-05 곱셈과 나눗셈 사이의 관계
  add(3, '03', 5, 2, () => {
    const x = rq([2, 3, 4, 5]), k = rq([2, 3, 4, 5]);
    if (chance(0.5)) { const b = fm(x, k); return ST(() => [
      SC('□를 구하는 식은?', `□ = ${Q(b)} ÷ ${QP(k)}`, [`□ = ${Q(b)} × ${QP(k)}`, `□ = ${QP(k)} ÷ ${PN(b)}`], '□ × 2 = 6이면 □ = 6 ÷ 2인 것과 같다.'),
      SDv(b, k),
    ]) || frq(`다음 □ 안에 알맞은 수를 구하시오.${eq(`□ × ${QP(k)} = ${Q(b)}`)}`, x, `□ = ${Q(b)} ÷ ${QP(k)} = ${Q(x)}`, '□ × A = B이면 □ = B ÷ A'); }
    const b = fd(k, x);
    return ST(() => [
      SC('□를 구하는 식은?', `□ = ${QP(k)} ÷ ${PN(b)}`, [`□ = ${QP(k)} × ${PN(b)}`, `□ = ${Q(b)} ÷ ${QP(k)}`], '6 ÷ □ = 2이면 □ = 6 ÷ 2인 것과 같다.'),
      SDv(k, b),
    ]) || frq(`다음 □ 안에 알맞은 수를 구하시오.${eq(`${QP(k)} ÷ □ = ${Q(b)}`)}`, x, `□ = ${QP(k)} ÷ ${PN(b)} = ${Q(x)}`, 'A ÷ □ = B이면 □ = A ÷ B');
  });
  // 03-06 바르게 계산한 답 구하기; 곱셈, 나눗셈
  add(3, '03', 6, 3, () => {
    const k = rq([2, 3, 4, 5]), x = rq([2, 3, 4, 6]), mulr = chance(0.5);
    const w = mulr ? fd(x, k) : fm(x, k), ans = mulr ? fm(x, k) : fd(x, k);
    return ST(() => [
      SC('어떤 수를 □라 할 때, 잘못 계산한 식은?', `□ ${mulr ? '÷' : '×'} ${PN(k)} = ${Q(w)}`, [`□ ${mulr ? '×' : '÷'} ${PN(k)} = ${Q(w)}`, `${Q(w)} ${mulr ? '÷' : '×'} ${PN(k)} = □`], `잘못해서 ${mulr ? '나누었으므로 ÷' : '곱했으므로 ×'}를 쓴다.`),
      SF('어떤 수 □는 얼마일까?', x, `□ = ${Q(w)} ${mulr ? '×' : '÷'} ${PN(k)} = ${Q(x)}`),
      SC('바르게 계산하는 식은?', `${Q(x)} ${mulr ? '×' : '÷'} ${PN(k)}`, [`${Q(x)} ${mulr ? '÷' : '×'} ${PN(k)}`, `${Q(w)} ${mulr ? '×' : '÷'} ${PN(k)}`], `어떤 수 ${Q(x)}${mulr ? `에 ${Q(k)}${JQ(k, '을', '를')} 곱해야` : `${JQ(x, '을', '를')} ${Q(k)}${JRQ(k)} 나누어야`} 한다.`),
    ]) || frq(`어떤 수에 ${Q(k)}${mulr ? JQ(k, '을', '를') + ' 곱해야' : JRQ(k) + ' 나누어야'} 할 것을 잘못하여 ${mulr ? '나누었더니' : '곱했더니'} ${Q(w)}${JQ(w, '이', '가')} 되었다. 바르게 계산한 답을 구하시오.`, ans,
      `□ ${mulr ? '÷' : '×'} ${PN(k)} = ${Q(w)} → □ = ${Q(x)}<br>바르게: ${Q(x)} ${mulr ? '×' : '÷'} ${PN(k)} = ${Q(ans)}`, '① 잘못 계산한 식으로 어떤 수 ② 바르게 계산. 두 단계 모두!');
  });

  // ════════════════ Ⅲ 문자와 식 공통 도우미 ════════════════
  const C_ = V('c'), H_ = V('h');
  const lA = (p, q) => [fa(p[0], q[0]), fa(p[1], q[1])];
  const lS = (p, q) => [fs(p[0], q[0]), fs(p[1], q[1])];
  const lM = (p, k) => [fm(p[0], k), fm(p[1], k)];
  const lShow = p => lin(p[0], p[1]);
  const JL = (p, a, b) => (toF(p[1])[0] !== 0 ? JQ(p[1], a, b) : b);          // 식 끝이 x면 받침 없음
  const askAB = (a, b) => { const t = R(0, 2); return t === 0 ? [`${A} + ${B}`, fa(a, b)] : t === 1 ? [`${A} − ${B}`, fs(a, b)] : [`${A}${B}`, fm(a, b)]; };

  // ════════════════ Ⅲ-1 문자의 사용과 식의 계산 (mid 4) ════════════════
  // 01-01 곱셈 기호와 나눗셈 기호의 생략
  add(4, '01', 1, 1, () => {
    const k = R(2, 9);
    const T = [
      [`${X} × ${Y} × (${M}${k}) × ${X}`, `${M}${k}${sup(X, 2)}${Y}`, [`${M}${k}${X}${sup(Y, 2)}`, `${M}${2 * k}${X}${Y}`, `${k}${sup(X, 2)}${Y}`], '수는 맨 앞에, 문자는 알파벳 순서로, 같은 문자의 곱은 거듭제곱으로.'],
      [`${A} ÷ ${B} × ${C_}`, fr(A + C_, B), [fr(A, B + C_), A + B + C_, fr(A + B, C_)], '앞에서부터 차례로: a ÷ b = a/b, 여기에 c를 곱하면 ac/b.'],
      [`${A} ÷ (${B} × ${C_})`, fr(A, B + C_), [fr(A + C_, B), A + B + C_, fr(B + C_, A)], '괄호 안부터: b × c = bc → a ÷ bc = a/bc.'],
      [`${X} × 0.1`, `0.1${X}`, [`0.${X}`, `${X}0.1`, `0.01${X}`], '수는 문자 앞에 쓴다. 0.1의 1은 생략하지 않는다.'],
      [`(${M}1) × ${A} × ${B}`, `${M}${A}${B}`, [`${M}1${A}${B}`, `${A}${B}`, `1${A}${B}`], '1과 −1의 1은 생략한다.'],
      [`${A} × ${A} × ${A} ÷ ${B}`, fr(sup(A, 3), B), [fr('3' + A, B), sup(A, 3) + B, fr(B, sup(A, 3))], 'a × a × a = a³, ÷b는 분모로.'],
      [`${X} ÷ ${k} × ${Y}`, fr(X + Y, k), [fr(X, k + Y), `${k}${X}${Y}`, fr(k, X + Y)], `앞에서부터: x ÷ ${k} = x/${k}, 여기에 y를 곱한다.`],
    ];
    const [e, r, w, ex] = pick(T);
    return ST(() => [
      ...[
        () => [SC('곱에서 수는 어디에 쓸까?', '맨 앞', ['맨 뒤', '문자 사이'], '수를 맨 앞에 쓰고, 음수이면 −도 함께 맨 앞에 쓴다.'), SC(`${X} × ${X}는 어떻게 쓸까?`, sup(X, 2), [`2${X}`, `${X}2`], '같은 문자의 곱은 거듭제곱으로 쓴다.')],
        () => [SC('÷와 ×가 섞여 있으면 어느 것부터 계산할까?', '앞에 있는 것부터 차례로', ['×를 먼저', '÷를 나중에'], '괄호가 없으면 왼쪽부터 차례로 계산한다.'), SC(`${A} ÷ ${B}를 분수로 쓰면?`, fr(A, B), [fr(B, A), A + B], '나누는 문자가 분모로 간다.')],
        () => [SC('어느 것부터 계산할까?', '괄호 안의 곱셈', ['앞에 있는 나눗셈', '아무거나 먼저'], '괄호 안을 가장 먼저 계산한다.'), SC(`${B} × ${C_}를 간단히 쓰면?`, B + C_, [`${B} + ${C_}`, fr(B, C_)], `이제 ${A} ÷ ${B}${C_}를 분수로 쓰면 된다.`)],
        () => [SC('수와 문자의 곱에서 수는 어디에 쓸까?', '문자 앞', ['문자 뒤', '분모'], '× 기호를 없애고 수를 문자 앞에 쓴다.'), OX('0.1에 있는 1은 생략할 수 있다.', false, '문자 앞에 1만 혼자 있을 때만 생략한다. 0.1은 0.1 그대로 쓴다.')],
        () => [SC(`1 × ${A}는 어떻게 쓸까?`, A, [`1${A}`, `${A}1`], '문자 앞의 1은 생략한다.'), SC(`(${M}1) × ${A}는 어떻게 쓸까?`, `${M}${A}`, [`${M}1${A}`, A], '1은 생략하지만 −는 꼭 남긴다.')],
        () => [SC(`${A} × ${A} × ${A}는 어떻게 쓸까?`, sup(A, 3), [`3${A}`, `${A}3`], '같은 문자를 세 번 곱했으므로 지수가 3이다.'), SC(`÷ ${B}는 어떻게 나타낼까?`, `분모에 ${B}를 쓴다`, [`분자에 ${B}를 곱한다`, `맨 앞에 ${B}를 쓴다`], '나누는 문자가 분모로 간다.')],
        () => [SC('÷와 ×가 섞여 있으면 어느 것부터 계산할까?', '앞에 있는 것부터 차례로', ['×를 먼저', '÷를 나중에'], '괄호가 없으면 왼쪽부터 차례로 계산한다.'), SC(`${X} ÷ ${k}${J(k, '을', '를')} 분수로 쓰면?`, fr(X, k), [fr(k, X), k + X], '나누는 수가 분모로 간다.')],
      ][T.findIndex(x => x[0] === e)](),
    ]) || cho(`다음 식을 곱셈 기호와 나눗셈 기호를 생략하여 나타낸 것은?${eq(e)}`, r, w, ex, '÷는 분수로, ×는 생략. ÷와 ×가 섞이면 앞에서부터 차례로!');
  });
  // 01-02 문자를 사용한 식; 수, 단위, 금액
  add(4, '01', 2, 1, () => {
    const t = R(0, 5);
    if (t === 0) { const p = R(2, 5), q = R(2, 4); return ST(() => [
      SC(`사과 ${p}개의 값은?`, `${p}${A}원`, [`(${A} + ${p})원`, `${fr(A, p)}원`], `한 개에 ${A}원이 ${p}개 → ${A} × ${p} = ${p}${A}`),
      SC(`배 ${q}개의 값은?`, `${q}${B}원`, [`(${B} + ${q})원`, `${fr(B, q)}원`], `한 개에 ${B}원이 ${q}개 → ${B} × ${q} = ${q}${B}. 이제 두 값을 더한다.`),
    ]) || cho(`다음을 문자를 사용한 식으로 나타낸 것은?${eq(`한 개에 ${A}원인 사과 ${p}개와 한 개에 ${B}원인 배 ${q}개의 값`)}`, `(${p}${A} + ${q}${B})원`, [`(${q}${A} + ${p}${B})원`, `${p * q}${A}${B}원`, `${p + q}(${A} + ${B})원`],
      `(사과 값) + (배 값) = ${p}${A} + ${q}${B} (원)`, `수를 넣어 먼저 세워 보자. 사과가 1000원이면 1000 × ${p}.`); }
    if (t === 1) return ST(() => [
      SN('1시간은 몇 분일까?', 60, '1시간 = 60분', '분'),
      SC(`${X}시간은 몇 분일까?`, `60${X}분`, [`${X}분`, `${fr(X, 60)}분`], `1시간에 60분씩이므로 60 × ${X} = 60${X}. 여기에 ${Y}분을 더한다.`),
    ]) || cho(`다음을 문자를 사용한 식으로 나타낸 것은?${eq(`${X}시간 ${Y}분을 분으로 나타낸 것`)}`, `(60${X} + ${Y})분`, [`(${X} + ${Y})분`, `(60${X} + 60${Y})분`, `(${X} + 60${Y})분`], `1시간 = 60분 → ${X}시간 = 60${X}분`, '단위부터 맞추자. 1시간 = 60분.');
    if (t === 2) return ST(() => [
      SC('352에서 숫자 3이 나타내는 값은?', '300', ['3', '30'], '백의 자리 숫자이므로 100이 3개이다.'),
      SC(`백의 자리 숫자가 ${A}이면 나타내는 값은?`, `100${A}`, [A, `10${A}`], `100이 ${A}개 → 100${A}. 십의 자리는 10${B}, 일의 자리는 ${C_}이다.`),
    ]) || cho(`백의 자리 숫자가 ${A}, 십의 자리 숫자가 ${B}, 일의 자리 숫자가 ${C_}인 세 자리 자연수를 식으로 나타낸 것은?`, `100${A} + 10${B} + ${C_}`, [`${A}${B}${C_}`, `${A} + ${B} + ${C_}`, `100${C_} + 10${B} + ${A}`],
      '예: 352 = 100 × 3 + 10 × 5 + 2', 'abc라고 쓰면 a × b × c라는 뜻이 된다!');
    if (t === 3) { const p = pick([10, 20, 25, 30, 40]); return ST(() => [
      SC(`${p}%를 분수로 나타내면?`, fr(p, 100), [fr(100, p), fr(p, 10)], '%는 100으로 나눈 수를 뜻한다.'),
      SC(`${X}원의 ${p}%를 구하는 식은?`, `${X} × ${fr(p, 100)}`, [`${X} ÷ ${p}`, `${X} + ${fr(p, 100)}`], '전체에 비율을 곱한다. 마지막에 분수를 약분한다.'),
    ]) || cho(`다음을 문자를 사용한 식으로 나타낸 것은?${eq(`${X}원의 ${p}%`)}`, `${L([[F(p, 100), X]])}원`, [`${p}${X}원`, p === 10 ? `(${X} − ${p})원` : `${fr(X, p)}원`, `${dec(p, 3)}${X}원`],
      `${X} × ${fr(p, 100)} = ${L([[F(p, 100), X]])} (원)`, `${p}% = ${fr(p, 100)}. 백분율은 100으로 나눈 수를 곱한다.`); }
    if (t === 4) { const p = pick([10, 20, 30, 40]); return ST(() => [
      SC('할인 금액은?', `${L([[F(p, 100), X]])}원`, [`${p}원`, `${p}${X}원`], `정가 ${X}원의 ${p}% → ${X} × ${fr(p, 100)}`),
      SN(`정가 100%에서 ${p}%를 할인하면 몇 %만 내면 될까?`, 100 - p, `100 − ${p} = ${100 - p} (%)`, '%'),
      SC('할인한 가격은 어떻게 구할까?', '정가 − 할인 금액', ['할인 금액 그대로', '정가 + 할인 금액'], `정가의 ${100 - p}%를 구해도 같다.`),
    ]) || cho(`다음을 문자를 사용한 식으로 나타낸 것은?${eq(`정가가 ${X}원인 물건을 ${p}% 할인한 가격`)}`, `${L([[F(100 - p, 100), X]])}원`, [`${L([[F(p, 100), X]])}원`, `(${X} − ${p})원`, `(${X} − ${dec(p, 2)})원`],
      `할인 금액 ${L([[F(p, 100), X]])}원을 빼면 ${X} − ${L([[F(p, 100), X]])} = ${L([[F(100 - p, 100), X]])} (원)`, '할인한 가격 = 정가 − 할인 금액. 할인 금액만 구하고 멈추지 말자.'); }
    const n = R(2, 5), pay = pick([5000, 10000]);
    return ST(() => [
      SC(`공책 ${n}권의 값은?`, `${n}${A}원`, [`(${A} + ${n})원`, `${fr(A, n)}원`], `한 권에 ${A}원이 ${n}권 → ${n}${A}`),
      SC('거스름돈은 어떻게 구할까?', '낸 돈 − 공책 값', ['공책 값 − 낸 돈', '낸 돈 + 공책 값'], '낸 돈에서 물건 값을 뺀 나머지가 거스름돈이다.'),
    ]) || cho(`다음을 문자를 사용한 식으로 나타낸 것은?${eq(`${pay}원을 내고 한 권에 ${A}원인 공책 ${n}권을 샀을 때의 거스름돈`)}`, `(${pay} − ${n}${A})원`, [`(${n}${A} − ${pay})원`, `(${pay} − ${A})원`, `(${pay} − ${n} + ${A})원`],
      `(낸 돈) − (공책 값) = ${pay} − ${n}${A} (원)`, '거스름돈 = 낸 돈 − 물건 값.');
  });
  // 01-03 문자를 사용한 식; 도형
  add(4, '01', 3, 1, () => {
    const T = [
      [`가로의 길이가 ${A} cm, 세로의 길이가 ${B} cm인 직사각형의 둘레의 길이`, `2(${A} + ${B}) cm`, [`${A}${B} cm`, `(${A} + ${B}) cm`, `2${A}${B} cm`], '둘레 = 2 × (가로 + 세로)'],
      [`밑변의 길이가 ${X} cm, 높이가 ${Y} cm인 삼각형의 넓이`, `${fr(X + Y, 2)} cm²`, [`${X}${Y} cm²`, `2${X}${Y} cm²`, `${fr(`${X} + ${Y}`, 2)} cm²`], '삼각형의 넓이 = 밑변 × 높이 ÷ 2'],
      [`한 변의 길이가 ${A} cm인 정사각형의 넓이`, `${sup(A, 2)} cm²`, [`2${A} cm²`, `4${A} cm²`, `${fr(sup(A, 2), 2)} cm²`], '정사각형의 넓이 = 한 변 × 한 변'],
      [`윗변의 길이가 ${A} cm, 아랫변의 길이가 ${B} cm, 높이가 ${H_} cm인 사다리꼴의 넓이`, `${fr(`(${A} + ${B})${H_}`, 2)} cm²`, [`(${A} + ${B})${H_} cm²`, `${fr(A + B + H_, 2)} cm²`, `${fr(`${A} + ${B}${H_}`, 2)} cm²`], '사다리꼴의 넓이 = (윗변 + 아랫변) × 높이 ÷ 2'],
      [`한 모서리의 길이가 ${X} cm인 정육면체의 부피`, `${sup(X, 3)} cm³`, [`3${X} cm³`, `6${sup(X, 2)} cm³`, `${sup(X, 2)} cm³`], '정육면체의 부피 = 한 모서리 × 한 모서리 × 한 모서리'],
      [`한 변의 길이가 ${A} cm인 정삼각형의 둘레의 길이`, `3${A} cm`, [`${sup(A, 3)} cm`, `(${A} + 3) cm`, `${fr(A, 3)} cm`], '정삼각형은 세 변의 길이가 같다.'],
    ];
    const [d, r, w, ex] = pick(T);
    return ST(() => [
      ...[
        () => [SC('직사각형의 둘레의 길이는?', '네 변의 길이를 모두 더한 것', ['가로와 세로를 곱한 것', '가로와 세로를 한 번씩만 더한 것'], '가로가 2개, 세로가 2개 있다.'), SC('(가로 + 세로)는 둘레에 몇 번 들어 있을까?', '2번', ['1번', '4번'], '둘레 = 2 × (가로 + 세로)')],
        () => [SC('삼각형의 넓이를 구하는 공식은?', '밑변 × 높이 ÷ 2', ['밑변 × 높이', '(밑변 + 높이) ÷ 2'], '직사각형 넓이의 반이다.'), SC('밑변 × 높이를 문자로 쓰면?', X + Y, [`${X} + ${Y}`, fr(X, Y)], '이것을 2로 나누면 된다.')],
        () => [SC('정사각형의 넓이를 구하는 공식은?', '한 변 × 한 변', ['한 변 × 4', '한 변 × 2'], '한 변 × 4는 둘레의 길이이다.'), SC(`${A} × ${A}는 어떻게 쓸까?`, sup(A, 2), [`2${A}`, `${A} + 2`], '같은 문자의 곱은 거듭제곱으로 쓴다.')],
        () => [SC('사다리꼴의 넓이를 구하는 공식은?', '(윗변 + 아랫변) × 높이 ÷ 2', ['윗변 × 아랫변 ÷ 2', '(윗변 + 아랫변) × 높이'], '똑같은 사다리꼴 2개를 붙이면 평행사변형이 된다. 그래서 2로 나눈다.'), SC('윗변 + 아랫변을 문자로 쓰면?', `(${A} + ${B})`, [A + B, fr(A, B)], '더한 다음 높이를 곱해야 하므로 괄호를 쓴다.')],
        () => [SC('정육면체의 부피를 구하는 방법은?', '한 모서리를 세 번 곱한다', ['한 모서리를 세 번 더한다', '한 면의 넓이에 6을 곱한다'], '가로 × 세로 × 높이인데 모두 같은 길이이다.'), SC(`${X} × ${X} × ${X}는 어떻게 쓸까?`, sup(X, 3), [`3${X}`, sup(X, 2)], '같은 문자를 세 번 곱했으므로 지수가 3이다.')],
        () => [SC('정삼각형의 세 변의 길이는?', '모두 같다', ['두 변만 같다', '모두 다르다'], '세 변의 길이가 모두 같은 삼각형이 정삼각형이다.'), SC(`${A} + ${A} + ${A}는 어떻게 쓸까?`, `3${A}`, [sup(A, 3), `${A} + 3`], '같은 수를 세 번 더하면 3을 곱한 것과 같다.')],
      ][T.findIndex(x => x[0] === d)](),
    ]) || cho(`다음을 문자를 사용한 식으로 나타낸 것은?${eq(d)}`, r, w, ex, '공식을 먼저 말로 쓰고, 그 자리에 문자를 넣자.');
  });
  // 01-04 문자를 사용한 식; 속력, 농도
  add(4, '01', 4, 1, () => {
    const k = R(2, 6), w = pick([200, 300, 400, 500]), t = R(0, 5);
    const T = [
      [`시속 ${X} km로 ${k}시간 동안 간 거리`, `${k}${X} km`, [`${fr(X, k)} km`, `${fr(k, X)} km`, `(${X} + ${k}) km`], '거리 = 속력 × 시간'],
      [`${A} km를 시속 ${k} km로 갈 때 걸리는 시간`, `${fr(A, k)}시간`, [`${k}${A}시간`, `${fr(k, A)}시간`, `(${A} − ${k})시간`], '시간 = 거리 ÷ 속력'],
      [`농도가 ${X}%인 소금물 ${w} g에 들어 있는 소금의 양`, `${w / 100}${X} g`, [`${w}${X} g`, `${w / 10}${X} g`, `${fr(X, 100)} g`], `소금의 양 = ${fr('농도', 100)} × 소금물의 양 = ${fr(X, 100)} × ${w}`],
      [`소금 ${A} g이 녹아 있는 소금물 ${w} g의 농도`, `${fr(A, w / 100)}%`, [`${w / 100}${A}%`, `${fr(A, w)}%`, `${w}${A}%`], `농도 = ${fr('소금의 양', '소금물의 양')} × 100 = ${fr(A, w)} × 100`],
      [`${X} km 떨어진 곳을 시속 60 km로 갈 때 걸리는 시간(분)`, `${X}분`, [`60${X}분`, `${fr(X, 60)}분`, `${fr(60, X)}분`], `${fr(X, 60)}시간 = ${fr(X, 60)} × 60분 = ${X}분`],
      [`분속 ${A} m로 ${X}분 동안 걸은 거리(km)`, `${fr(A + X, 1000)} km`, [`${A}${X} km`, `1000${A}${X} km`, `${fr(A + X, 100)} km`], `거리 ${A}${X} m = ${fr(A + X, 1000)} km (1 km = 1000 m)`],
    ];
    const [d, r, ww, ex] = T[t];
    return ST(() => [
      ...[
        () => [SC('거리를 구하는 공식은?', '속력 × 시간', ['속력 ÷ 시간', '시간 ÷ 속력'], '1시간에 가는 거리를 시간만큼 곱한다.'), SC(`시속 ${X} km의 뜻은?`, `1시간에 ${X} km를 간다`, [`${X}시간에 1 km를 간다`, `${X}시간 동안 간다`], `${k}시간이면 그 ${k}배를 간다.`)],
        () => [SC('시간을 구하는 공식은?', '거리 ÷ 속력', ['거리 × 속력', '속력 ÷ 거리'], `1시간에 ${k} km씩 가므로 몇 번 들어가는지 나눈다.`), SC('거리와 속력을 바르게 찾은 것은?', `거리 ${A} km, 시속 ${k} km`, [`거리 ${k} km, 시속 ${A} km`], '나누는 수인 속력이 분모로 간다.')],
        () => [SC('소금의 양을 구하는 공식은?', `${fr('농도', 100)} × 소금물의 양`, ['농도 × 소금물의 양', '소금물의 양 ÷ 농도'], '농도(%)는 소금물 100 g에 들어 있는 소금의 양이다.'), SC('공식에 넣은 식은?', `${fr(X, 100)} × ${w}`, [`${X} × ${w}`, `${fr(100, X)} × ${w}`], `${w} ÷ 100 = ${w / 100}이므로 약분하면 된다.`)],
        () => [SC('농도를 구하는 공식은?', `${fr('소금의 양', '소금물의 양')} × 100`, [`${fr('소금물의 양', '소금의 양')} × 100`, `소금의 양 × 100`], '전체인 소금물의 양이 분모로 간다.'), SC('공식에 넣은 식은?', `${fr(A, w)} × 100`, [`${fr(w, A)} × 100`, `${A} × ${w} × 100`], `분모 ${w}${J(w, '과', '와')} 100을 약분하면 된다.`)],
        () => [SC('걸리는 시간은 몇 시간일까?', `${fr(X, 60)}시간`, [`60${X}시간`, `${fr(60, X)}시간`], '시간 = 거리 ÷ 속력'), SC('시간을 분으로 고치려면?', '60을 곱한다', ['60으로 나눈다', '100을 곱한다'], '1시간 = 60분이다.')],
        () => [SC('걸은 거리는 몇 m일까?', `${A}${X} m`, [`(${A} + ${X}) m`, `${fr(A, X)} m`], '거리 = 속력 × 시간. 분속이고 시간도 분이므로 그대로 곱한다.'), SC('m를 km로 고치려면?', '1000으로 나눈다', ['1000을 곱한다', '100으로 나눈다'], '1 km = 1000 m이다.')],
      ][t](),
    ]) || cho(`다음을 문자를 사용한 식으로 나타낸 것은?${eq(d)}`, r, ww, ex, '단위를 먼저 맞추자. 분 ↔ 시간, m ↔ km. 농도는 100으로 나눈 수를 곱한다.');
  });
  // 01-05 식의 값 구하기
  add(4, '01', 5, 1, () => {
    const t = R(0, 3);
    if (t === 0) { const a = RS(1, 5), b = RS(1, 5), k = R(2, 5), v = a * a - k * a * b;
      return ST(() => [
      SC('수를 넣을 때 꼭 지킬 것은?', '생략된 ×를 살리고, 음수는 괄호에 넣는다', ['수를 그냥 이어서 쓴다', '음수의 −를 떼고 넣는다'], `${k}${A}${B} = ${k} × ${A} × ${B}이다.`),
      SN(`${sup(A, 2)}의 값은?`, a * a, `${sup(PN(a), 2)} = ${PN(a)} × ${PN(a)} = ${a * a}`),
      SN(`${k}${A}${B}의 값은?`, k * a * b, `${k} × ${PN(a)} × ${PN(b)} = ${N(k * a * b)}. 이제 ${a * a}에서 이 값을 뺀다.`),
    ]) || num(`${A} = ${N(a)}, ${B} = ${N(b)}일 때, 다음 식의 값을 구하시오.${eq(`${sup(A, 2)} − ${k}${A}${B}`)}`, v, `${sup(PN(a), 2)} − ${k} × ${PN(a)} × ${PN(b)} = ${a * a} − ${PN(k * a * b)} = ${N(v)}`, '생략된 ×를 되살리고, 음수는 괄호를 씌워 대입하자.'); }
    if (t === 1) { const x = -R(1, 5), k = RS(2, 6), v = -(x * x) + k * x;
      return ST(() => [
      SN(`${M}${sup(X, 2)}에 ${X} = ${N(x)}${J(x, '을', '를')} 넣으면?`, -(x * x), `${M}${sup(`(${N(x)})`, 2)} = ${M}(${x * x}) = ${N(-(x * x))}. 제곱을 먼저 하고 −를 붙인다.`),
      SN(`${L([[k, X]])}에 ${X} = ${N(x)}${J(x, '을', '를')} 넣으면?`, k * x, `${N(k)} × (${N(x)}) = ${N(k * x)}`),
      SC('이제 계산할 식은?', `${N(-(x * x))} + ${PN(k * x)}`, [`${x * x} + ${PN(k * x)}`, `${N(-(x * x))} − ${PN(k * x)}`], '두 값을 더하면 된다.'),
    ]) || num(`${X} = ${N(x)}일 때, 다음 식의 값을 구하시오.${eq(L([[-1, sup(X, 2)], [k, X]]))}`, v, `${M}${sup(`(${N(x)})`, 2)} + ${PN(k)} × (${N(x)}) = ${N(-(x * x))} + ${PN(k * x)} = ${N(v)}`, '−x²에 음수를 넣으면 −(음수)² → 결과는 음수! 괄호를 꼭 쓰자.'); }
    if (t === 2) { const n = R(2, 5), p = R(2, 6), q = n * R(1, 3), v = p * n + q / n;
      return ST(() => [
      SC(`${fr(p, X)}${J(p, '은', '는')} 무엇과 같을까?`, `${p} ÷ ${X}`, [`${p} × ${X}`, `${X} ÷ ${p}`], '분수는 나눗셈이다. 분모에 분수를 넣을 때는 ÷로 바꾸면 쉽다.'),
      SN(`${p} ÷ ${fr(1, n)}의 값은?`, p * n, `${p} × ${n} = ${p * n}`),
      SN(`${q} × ${fr(1, n)}의 값은?`, q / n, `${q} ÷ ${n} = ${q / n}. 이제 두 값을 더한다.`),
    ]) || num(`${X} = ${fr(1, n)}일 때, 다음 식의 값을 구하시오.${eq(`${fr(p, X)} + ${q}${X}`)}`, v, `${fr(p, X)} = ${p} ÷ ${fr(1, n)} = ${p * n}, ${q}${X} = ${q} × ${fr(1, n)} = ${q / n} → ${v}`, '분모에 분수를 대입할 때는 나눗셈으로 바꾸자: 2/x = 2 ÷ x'); }
    let a, b; do { a = RS(1, 5); b = RS(1, 5); } while (a === b);
    const v = F(a * a + b, a - b);
    return ST(() => [
      SN(`분자 ${sup(A, 2)} + ${B}의 값은?`, a * a + b, `${sup(PN(a), 2)} + ${PN(b)} = ${a * a} + ${PN(b)} = ${N(a * a + b)}`),
      SN(`분모 ${A} − ${B}의 값은?`, a - b, `${N(a)} − ${PN(b)} = ${N(a - b)}`),
      SC('마지막에 할 일은?', '분자를 분모로 나누고 약분한다', ['분모를 분자로 나눈다', '분자와 분모를 더한다'], `${N(a * a + b)} ÷ ${PN(a - b)}${J(a - b, '을', '를')} 분수로 나타낸다.`),
    ]) || frq(`${A} = ${N(a)}, ${B} = ${N(b)}일 때, 다음 식의 값을 구하시오.${eq(fr(`${sup(A, 2)} + ${B}`, `${A} − ${B}`))}`, v, `분자: ${sup(PN(a), 2)} + ${PN(b)} = ${a * a + b}, 분모: ${PN(a)} − ${PN(b)} = ${a - b} → ${Q(v)}`, '분자와 분모를 따로 계산한 뒤 나누자.');
  });
  // 01-06 식의 값의 활용
  add(4, '01', 6, 2, () => {
    const t = R(0, 3);
    if (t === 0) { const c = pick([10, 15, 20, 25, 30, 35, 40]), f = 1.8 * c + 32;
      return ST(() => [
      SC(`${X} 자리에 넣을 수는?`, String(c), ['1.8', '32'], `섭씨온도가 ${X}이므로 ${c}${J(c, '을', '를')} 넣는다.`),
      SN(`1.8 × ${c}의 값은?`, Math.round(1.8 * c), `18 × ${c} = ${18 * c}이고 10으로 나누면 ${Math.round(1.8 * c)}. 여기에 32를 더한다.`),
    ]) || num(`섭씨온도 ${X} °C를 화씨온도로 나타내면 (1.8${X} + 32) °F이다. 섭씨온도 ${c} °C는 화씨온도로 몇 °F인지 구하시오.`, Math.round(f), `1.8 × ${c} + 32 = ${Math.round(1.8 * c)} + 32 = ${Math.round(f)}`, '주어진 식의 x 자리에 수를 넣자.', { unit: '°F' }); }
    if (t === 1) { const T0 = pick([15, 18, 20, 24]), h = pick([500, 1000, 1500, 2000, 2500]), v = T0 - 6 * h / 1000;
      return ST(() => [
      SC(`${X} 자리에 넣을 수는?`, String(h), [String(T0), '0.006'], `높이가 ${X}이므로 ${h}${J(h, '을', '를')} 넣는다.`),
      SN(`0.006 × ${h}의 값은?`, 6 * h / 1000, `6 × ${h} = ${6 * h}이고 1000으로 나누면 ${6 * h / 1000}. ${T0}에서 이만큼 뺀다.`),
    ]) || num(`지면의 기온이 ${T0} °C일 때, 지면으로부터 높이가 ${X} m인 곳의 기온은 (${T0} − 0.006${X}) °C이다. 높이가 ${h} m인 곳의 기온을 구하시오.`, v, `${T0} − 0.006 × ${h} = ${T0} − ${6 * h / 1000} = ${N(v)}`, '0.006 × 1000 = 6처럼 소수 곱셈을 차근차근!', { unit: '°C' }); }
    if (t === 2) { const s = R(1, 3), v = F(49 * s * s, 10);
      return ST(() => [
      SN(`${sup(s, 2)}의 값은?`, s * s, `${s} × ${s} = ${s * s}`),
      SC('이제 계산할 식은?', `4.9 × ${s * s}`, [`(4.9 × ${s}) × (4.9 × ${s})`, `4.9 + ${s * s}`], '제곱은 t에만 붙어 있다. 4.9는 마지막에 한 번만 곱한다.'),
    ]) || frq(`물체를 떨어뜨린 지 ${V('t')}초 후에 물체가 떨어진 거리는 4.9${sup(V('t'), 2)} m이다. ${s}초 후에 물체가 떨어진 거리를 구하시오. (소수로 답해도 된다.)`, v, `4.9 × ${sup(s, 2)} = 4.9 × ${s * s} = ${dec(49 * s * s)}`, 't²부터 계산하고 4.9를 곱하자.', { unit: 'm' }); }
    const a = R(3, 9) * 100, b = R(5, 12) * 100, n = R(3, 8);
    return ST(() => [
      SC(`${X} 자리에 넣을 수는?`, String(n), [String(a), String(b)], `${X}는 연필의 자루 수이다.`),
      SN(`연필 ${n}자루의 값은?`, a * n, `${a} × ${n} = ${a * n} (원). 여기에 지우개 값을 더한다.`, '원'),
    ]) || num(`한 자루에 ${a}원인 연필 ${X}자루와 ${b}원인 지우개 1개를 산 값은 (${a}${X} + ${b})원이다. 연필을 ${n}자루 샀을 때의 값을 구하시오.`, a * n + b, `${a} × ${n} + ${b} = ${a * n + b}`, 'x에 자루 수를 넣자.', { unit: '원' });
  });
  // 02-01 다항식
  add(4, '02', 1, 1, () => {
    const a = RS(1, 6), b = RS(1, 9), c = RS(1, 9), ans = 3 + b + c, P_ = V('p'), Q_ = V('q'), R_ = V('r');
    return ST(() => [
      SN('항은 모두 몇 개일까?', 3, `${L([[a, sup(X, 2)]])}, ${L([[b, X]])}, ${N(c)} → 3개`, '개'),
      SN(`${X}의 계수는?`, b, `${L([[b, X]])}에서 ${X} 앞에 곱해진 수이다. 부호도 함께 본다.`),
      SN('상수항은?', c, `문자가 없는 항이다. 부호까지 써서 ${N(c)}`),
    ]) || num(`다항식 ${L([[a, sup(X, 2)], [b, X], [c, '']])}에서 항의 개수를 ${P_}, ${X}의 계수를 ${Q_}, 상수항을 ${R_}라 할 때, ${P_} + ${Q_} + ${R_}의 값을 구하시오.`, ans,
      `항: ${L([[a, sup(X, 2)]])}, ${L([[b, X]])}, ${N(c)} → 3개 / ${X}의 계수 ${N(b)} / 상수항 ${N(c)} → 3 + ${PN(b)} + ${PN(c)} = ${N(ans)}`, '항은 부호까지 묶어서 본다. 계수와 상수항의 부호를 꼭 챙기자.');
  });
  add(4, '02', 1, 2, () => {
    const d = pick([2, 3, 4, 5]), c = RS(2, 9), poly = `${M}${sup(X, 2)} + ${fr(X, d)} ${c < 0 ? M : '+'} ${Math.abs(c)}`;
    const T = ['항은 3개이다.', `${X}의 계수는 ${fr(1, d)}이다.`, `상수항은 ${N(c)}이다.`, '다항식의 차수는 2이다.', `${sup(X, 2)}의 계수는 ${M}1이다.`];
    const Fb = [`${sup(X, 2)}의 계수는 1이다.`, `${X}의 계수는 ${d}이다.`, `상수항은 ${N(-c)}이다.`, '일차식이다.', '항은 2개이다.'];
    const wf = chance(0.7), right = wf ? pick(Fb) : pick(T), wr = sample(wf ? T : Fb, 3);
    return ST(() => [
      SC(`${fr(X, d)}에서 ${X}의 계수는?`, fr(1, d), [String(d), '1'], `${fr(X, d)} = ${fr(1, d)} × ${X}`),
      SN(`${sup(X, 2)}의 계수는?`, -1, `${M}${sup(X, 2)} = (${M}1) × ${sup(X, 2)}`),
      SN('상수항은?', c, `문자가 없는 항은 부호까지 ${N(c)}이다.`),
      SN('다항식의 차수는?', 2, `차수가 가장 큰 항은 ${M}${sup(X, 2)}이고, 그 차수는 2이다.`),
    ]) || cho(`다항식 ${poly}에 대한 설명으로 ${wf ? '<b>옳지 않은</b>' : '<b>옳은</b>'} 것은?`, right, wr, `항: ${M}${sup(X, 2)}, ${fr(X, d)}, ${N(c)} / ${sup(X, 2)}의 계수 ${M}1 / ${X}의 계수 ${fr(1, d)} / 상수항 ${N(c)} / 차수 2`,
      `${fr(X, d)} = ${fr(1, d)} × ${X}이므로 계수는 ${fr(1, d)}. 부호도 계수에 포함!`);
  });
  // 02-02 일차식
  const LIN1 = [[`2${X} − 1`, true], [`${fr(X, 3)} + 1`, true], [`${fr(1, X)} + 1`, false], [`${sup(X, 2)} − ${X}`, false], [`0 × ${X} + 3`, false], ['5', false], [`${M}${X}`, true],
    [`${sup(X, 2)} + 2${X} − ${sup(X, 2)}`, true], [`3 − 0.5${X}`, true], [fr(2, `${X} + 1`), false], [`${X}${Y} + 1`, false], [`${fr(`${X} − 4`, 2)}`, true]];
  add(4, '02', 2, 1, () => {
    const k = R(2, 3), good = sample(LIN1.filter(i => i[1]), k), bad = sample(LIN1.filter(i => !i[1]), 5 - k);
    return ST(() => [
      SC('일차식은 어떤 식일까?', '정리했을 때 차수가 1인 다항식', [`${X}가 들어 있는 모든 식`, '항이 1개인 식'], '동류항을 정리한 다음 가장 큰 차수를 본다.'),
      ...[7, 4, 2, 9, 11, 10, 3, 1, 5, 6, 0, 8].map(i => LIN1[i]).filter(c => good.includes(c) || bad.includes(c)).slice(0, 2).map(c => SC(`다음 식은 일차식일까?${eq(c[0])}`, c[1] ? '일차식이다' : '일차식이 아니다', [c[1] ? '일차식이 아니다' : '일차식이다'], ['차수가 1이다.', `${fr(X, 3)} = ${fr(1, 3)} × ${X}이므로 차수가 1이다.`, '분모에 문자가 있으면 다항식이 아니다.', '가장 큰 차수가 2이다.', `0 × ${X} = 0이므로 3만 남는다.`, '수만 있으면 차수가 0이다.', '차수가 1이다.', `정리하면 ${sup(X, 2)}이 없어지고 2${X}만 남는다.`, '차수가 1이다.', '분모에 문자가 있으면 다항식이 아니다.', `${X}${Y}는 문자를 2개 곱했으므로 차수가 2이다.`, `${fr(1, 2)}${X} − 2와 같으므로 차수가 1이다.`][LIN1.indexOf(c)])),
    ]) || mul('다음 중 <b>일차식</b>을 모두 고르시오.', [...good, ...bad], '정리했을 때 차수가 1인 다항식이 일차식. 분모에 문자가 있으면 다항식이 아니다. x² + 2x − x² = 2x는 일차식!', '먼저 정리한 다음 차수를 보자.');
  });
  // 02-03 단항식과 수의 곱셈, 나눗셈
  add(4, '02', 3, 1, () => {
    const K = V('k');
    if (chance(0.5)) {
      const m = RS(1, 4), d = pick([2, 3, 4, 5]); let p; do { p = RS(1, 5); } while (gcd(p, d) !== 1);
      const a = m * d, v = m * p;
      return ST(() => [
      SC(`${K}를 구하는 식은?`, `${N(a)} × ${PN([p, d])}`, [`${N(a)} + ${PN([p, d])}`, `${N(a)} ÷ ${PN([p, d])}`], '수끼리 곱하고 문자는 그대로 뒤에 쓴다.'),
      SSg([v, 1]),
    ]) || num(`다음을 계산하면 ${K}${X}일 때, ${K}의 값을 구하시오.${eq(`(${L([[a, X]])}) × ${PN([p, d])}`)}`, v, `${N(a)} × ${PN([p, d])} = ${N(v)} → ${L([[v, X]])}`, '수끼리 곱하고 문자는 뒤에 쓴다.');
    }
    const p = pick([2, 3, 4, 5]); let d; do { d = RS(2, 5); } while (gcd(p, Math.abs(d)) !== 1);
    const m = RS(1, 6), a = m * p, v = m * d;   // (aX) ÷ (p/d) = a × d/p
    return ST(() => [
      SC('나눗셈을 곱셈으로 바꾸면?', `${L([[a, A]])} × ${PN([d, p])}`, [`${L([[a, A]])} × ${PN([p, d])}`, `${L([[a, A]])} × ${PN([-d, p])}`], '나누는 수의 역수를 곱한다. 역수의 부호는 그대로이다.'),
      SSg([v, 1]),
    ]) || num(`다음을 계산하면 ${K}${A}일 때, ${K}의 값을 구하시오.${eq(`${L([[a, A]])} ÷ (${Q([p, d])})`)}`, v, `${L([[a, A]])} × ${PN([d, p])} = ${L([[v, A]])}`, '나눗셈은 역수의 곱셈으로! 역수도 부호는 그대로.');
  });
  // 02-04 일차식과 수의 곱셈, 나눗셈
  add(4, '02', 4, 1, () => {
    const k = RS(2, 5), a = RS(1, 6), b = RS(1, 9);
    const r = lin(k * a, k * b), w = [lin(k * a, -k * b), lin(k * a, b), lin(-k * a, k * b), lin(a, k * b)];
    return ST(() => [
      SN(`${N(k)}${J(k, '과', '와')} ${L([[a, X]])}를 곱하면 ${X}의 계수는?`, k * a, `${N(k)} × ${PN(a)} = ${N(k * a)}`),
      SN(`${N(k)}${J(k, '과', '와')} ${N(b)}${J(b, '을', '를')} 곱하면?`, k * b, `${N(k)} × ${PN(b)} = ${N(k * b)}. 괄호 안의 두 항에 모두 곱해야 한다.`),
    ]) || cho(`다음을 계산한 것으로 옳은 것은?${eq(`${N(k)}(${lin(a, b)})`)}`, r, w, `${N(k)} × ${L([[a, X]])} = ${L([[k * a, X]])}, ${N(k)} × ${PN(b)} = ${N(k * b)} → ${r}`, '분배법칙: 괄호 안 모든 항에 곱하자. 음수를 곱하면 두 항의 부호가 모두 바뀐다.');
  });
  add(4, '02', 4, 2, () => {
    const p = pick([2, 3, 4]); let q; do { q = RS(2, 5); } while (gcd(p, Math.abs(q)) !== 1);
    const m1 = RS(1, 4), m2 = RS(1, 5), a = p * m1, b = p * m2, ca = m1 * q, cb = m2 * q;    // (ax + b) ÷ (p/q)
    const [lab, val_] = askAB([ca, 1], [cb, 1]);
    return ST(() => [
      SC('나눗셈을 곱셈으로 바꾸면?', `(${lin(a, b)}) × ${PN([q, p])}`, [`(${lin(a, b)}) × ${PN([p, q])}`, `(${lin(a, b)}) × ${PN([-q, p])}`], '나누는 수의 역수를 곱한다. 역수의 부호는 그대로이다.'),
      SN(`${A}의 값은?`, ca, `${N(a)} × ${PN([q, p])} = ${N(ca)}`),
      SN(`${B}의 값은?`, cb, `${N(b)} × ${PN([q, p])} = ${N(cb)}. 두 항에 모두 곱한다.`),
    ]) || num(`다음 식을 간단히 하면 ${A}${X} + ${B}일 때, ${lab}의 값을 구하시오.${eq(`(${lin(a, b)}) ÷ (${Q([p, q])})`)}`, toF(val_)[0], `(${lin(a, b)}) × ${PN([q, p])} = ${lin(ca, cb)} → ${A} = ${N(ca)}, ${B} = ${N(cb)}`,
      '나누는 수의 역수를 곱하고, 두 항 모두에 분배!');
  });
  // 03-01 동류항
  const LIKE = [[`2${X}, ${M}5${X}`, true], [`3${X}, 3${sup(X, 2)}`, false], [`2${X}, 2${Y}`, false], [`${M}4, ${fr(1, 2)}`, true], [`${fr(X, 3)}, ${M}${X}`, true], [`${A}${B}, 2${A}`, false],
    [`${sup(X, 2)}, ${M}2${sup(X, 2)}`, true], [`5${A}, 5`, false], [`0.3${Y}, ${M}${Y}`, true], [`${X}${Y}, ${Y}${X}`, true], [`${sup(A, 2)}, ${sup(B, 2)}`, false]];
  add(4, '03', 1, 1, () => {
    const k = R(2, 3), items = [...sample(LIKE.filter(i => i[1]), k), ...sample(LIKE.filter(i => !i[1]), 5 - k)];
    return ST(() => [
      SC('동류항은 무엇이 같아야 할까?', '문자와 차수', ['계수', '계수와 부호'], '계수는 달라도 된다. 상수항끼리도 동류항이다.'),
      ...[1, 9, 3, 7, 5, 2, 10, 4, 6, 8, 0].map(i => LIKE[i]).filter(c => items.includes(c)).slice(0, 2).map(c => SC(`다음 두 항은 동류항일까?${eq(c[0])}`, c[1] ? '동류항이다' : '동류항이 아니다', [c[1] ? '동류항이 아니다' : '동류항이다'], ['문자와 차수가 모두 같다.', '문자는 같지만 차수가 1과 2로 다르다.', '문자가 다르다.', '상수항끼리는 동류항이다.', `${fr(X, 3)}의 계수는 ${fr(1, 3)}이고 문자와 차수가 같다.`, '곱해진 문자가 다르다.', '문자와 차수가 모두 같다.', '하나는 문자가 있고, 하나는 상수항이다.', '문자와 차수가 모두 같다.', `${X}${Y}와 ${Y}${X}는 곱한 순서만 다르고 같은 것이다.`, '차수는 같지만 문자가 다르다.'][LIKE.indexOf(c)])),
    ]) || mul('다음 중 <b>동류항</b>끼리 짝 지은 것을 모두 고르시오.', items, '문자와 차수가 모두 같아야 동류항. 상수항끼리도 동류항이다. xy와 yx는 같은 문자의 곱!', '계수는 상관없다. 문자와 차수만 보자.');
  });
  // 03-02 일차식의 덧셈과 뺄셈
  add(4, '03', 2, 2, () => {
    let p, q, r, s, t, u, a, b; do { p = RS(2, 5); q = R(1, 4); r = RS(1, 6); s = R(2, 5); t = R(1, 4); u = RS(1, 6); a = p * q - s * t; b = p * r - s * u; } while (!a || !b);
    const [lab, val_] = askAB([a, 1], [b, 1]);
    return ST(() => [
      SC(`${N(p)}(${lin(q, r)})${J(r, '을', '를')} 풀면?`, lin(p * q, p * r), [lin(p * q, r), lin(p * q, -p * r)], '괄호 안의 두 항에 모두 곱한다.'),
      SC(`${M}${s}(${lin(t, u)})${J(u, '을', '를')} 풀면?`, lin(-s * t, -s * u), [lin(-s * t, s * u), lin(-s * t, u)], `−${s}${J(s, '을', '를')} 두 항에 모두 곱하므로 부호가 모두 바뀐다.`),
      SN(`${X}의 계수끼리 모으면 ${A}의 값은?`, a, `${N(p * q)} − ${s * t} = ${N(a)}`),
      SN(`상수항끼리 모으면 ${B}의 값은?`, b, `${N(p * r)} ${s * u > 0 ? '−' : '+'} ${Math.abs(s * u)} = ${N(b)}`),
    ]) || num(`다음 식을 간단히 하면 ${A}${X} + ${B}일 때, ${lab}의 값을 구하시오.${eq(`${N(p)}(${lin(q, r)}) − ${s}(${lin(t, u)})`)}`, toF(val_)[0],
      `${L([[p * q, X], [p * r, ''], [-s * t, X], [-s * u, '']])} = ${lin(a, b)} → ${A} = ${N(a)}, ${B} = ${N(b)}`, '− 앞의 괄호를 풀 때는 괄호 안 모든 항의 부호를 바꾸자.');
  });
  add(4, '03', 2, 1, () => {
    let p, q, r, s, a, b; do { p = R(1, 5); q = RS(1, 6); r = R(1, 5); s = RS(1, 6); a = p - r; b = q - s; } while (!a || !b);
    const right = lin(a, b), w = [lin(p + r, q + s), lin(a, q + s), lin(p + r, b), lin(-a, -b)];
    return ST(() => [
      SC(`−(${lin(r, s)})${J(s, '을', '를')} 풀면?`, lin(-r, -s), [lin(-r, s), lin(r, -s)], '괄호 앞이 −이면 괄호 안의 모든 항의 부호가 바뀐다.'),
      SN(`${X}의 계수끼리 계산하면?`, a, `${p} − ${r} = ${N(a)}`),
      SN('상수항끼리 계산하면?', b, `${N(q)} − ${PN(s)} = ${N(b)}`),
    ]) || cho(`다음을 계산한 것으로 옳은 것은?${eq(`(${lin(p, q)}) − (${lin(r, s)})`)}`, right, w, `${L([[p, X], [q, ''], [-r, X], [-s, '']])} = ${right}`, '빼는 식의 괄호를 풀면 두 항의 부호가 모두 바뀐다.');
  });
  // 03-03 괄호가 여러 개인 일차식
  add(4, '03', 3, 2, () => {
    let a1, c1, a2, c2, a3, c3, a, b; do { a1 = R(2, 7); c1 = RS(0, 6); a2 = R(1, 5); c2 = RS(1, 6); a3 = R(1, 4); c3 = RS(1, 6); a = a1 - a2 + a3; b = c1 - c2 + c3; } while (!a || !b);
    const [lab, val_] = askAB([a, 1], [b, 1]);
    return ST(() => [
      SC('어느 괄호부터 풀까?', '안쪽 ( )부터', ['바깥쪽 { }부터', '어느 것이든 상관없다'], '( ) → { } 순서로 안쪽부터 푼다.'),
      SC(`{ } 안을 정리하면?`, lin(a2 - a3, c2 - c3), [lin(a2 + a3, c2 + c3), lin(a2 - a3, c2 + c3)], `${lin(a2, c2)} − (${lin(a3, c3)})에서 빼는 식의 부호를 모두 바꾼다.`),
      SN(`${A}의 값은?`, a, `${X}의 계수끼리: ${a1} − ${PN(a2 - a3)} = ${N(a)}`),
      SN(`${B}의 값은?`, b, `상수항끼리: ${N(c1)} − ${PN(c2 - c3)} = ${N(b)}`),
    ]) || num(`다음 식을 간단히 하면 ${A}${X} + ${B}일 때, ${lab}의 값을 구하시오.${eq(`${lin(a1, c1)} − {${lin(a2, c2)} − (${lin(a3, c3)})}`)}`, toF(val_)[0],
      `소괄호: ${lin(a2, c2)} − (${lin(a3, c3)}) = ${lin(a2 - a3, c2 - c3)}<br>중괄호: ${lin(a1, c1)} − (${lin(a2 - a3, c2 - c3)}) = ${lin(a, b)}`, '( ) → { } 순서로 안쪽부터 풀자.');
  });
  // 03-04 분수 꼴인 일차식의 덧셈과 뺄셈
  add(4, '03', 4, 2, () => {
    let m, n; do { m = pick([2, 3, 4]); n = pick([2, 3, 4, 5, 6]); } while (m === n);
    const p = RS(1, 5), q = R(1, 3), r = RS(1, 5);
    const a = fs([1, m], [q, n]), b = fs([p, m], [r, n]);
    if (!a[0] || !b[0]) return GEN_RETRY;
    const s = fa(a, b);
    return ST(() => [
      SN('통분할 때 공통인 분모는 얼마로 할까?', lcm(m, n), `${m}${J(m, '과', '와')} ${n}의 최소공배수 → ${lcm(m, n)}`),
      (() => { const l = lcm(m, n), u = l / m, w = l / n; return SC('통분했을 때 분자는?', `${lin(u, p * u)} − (${lin(q * w, r * w)})`, [`${lin(u, p * u)} − (${lin(q * w, -r * w)})`, `${lin(1, p)} − (${lin(q, r)})`, `${lin(u, p * u)} + (${lin(q * w, r * w)})`], '분모에 곱한 수를 분자 전체에 곱하고, 빼는 분자에는 괄호를 씌운다.'); })(),
      SF(`${X}의 계수는?`, a, `${Q([1, m])} − ${Q([q, n])} = ${Q(a)}`),
      SF('상수항은?', b, `${Q([p, m])} − ${PN([r, n])} = ${Q(b)}`),
    ]) || frq(`다음 식을 간단히 하였을 때, ${X}의 계수와 상수항의 합을 구하시오.${eq(`${fr(lin(1, p), m)} − ${fr(lin(q, r), n)}`)}`, s,
      `통분: ${fr(`${lin(lcm(m, n) / m, p * lcm(m, n) / m)} − (${lin(q * lcm(m, n) / n, r * lcm(m, n) / n)})`, lcm(m, n))} → ${X}의 계수 ${Q(a)}, 상수항 ${Q(b)} → 합 ${Q(s)}`,
      '통분할 때 분자에 괄호를 씌우자. 빼는 분수의 분자는 두 항 모두 부호가 바뀐다.');
  });
  // 03-05 어떤 식 구하기
  add(4, '03', 5, 2, () => {
    let P, X0; do { P = [F(RS(1, 5)), F(RS(1, 9))]; X0 = [F(RS(1, 6)), F(RS(1, 9))]; } while (!fs(X0[0], P[0])[0] || !fa(X0[0], P[0])[0]);
    const wrongPlus = chance(0.5), W = wrongPlus ? lA(X0, P) : lS(X0, P), ans = wrongPlus ? lS(X0, P) : lA(X0, P), s = fa(ans[0], ans[1]);
    return ST(() => [
      SC('어떤 식을 구하는 방법은?', `(${lShow(W)}) ${wrongPlus ? '−' : '+'} (${lShow(P)})`, [`(${lShow(W)}) ${wrongPlus ? '+' : '−'} (${lShow(P)})`, `(${lShow(P)}) − (${lShow(W)})`], `잘못해서 ${wrongPlus ? '더했으므로 다시 빼면' : '뺐으므로 다시 더하면'} 처음 식이 나온다.`),
      SC('어떤 식은?', lShow(X0), [lShow([X0[0], neg1(X0[1])]), lShow(W), lShow(P)], '동류항끼리 계산한다. 괄호를 풀 때 부호에 주의한다.'),
      SC('바르게 계산한 식은?', lShow(ans), [lShow(W), lShow([ans[0], neg1(ans[1])]), lShow(X0)], `(${lShow(X0)}) ${wrongPlus ? '−' : '+'} (${lShow(P)}) = ${lShow(ans)}`),
    ]) || num(`어떤 식${wrongPlus ? '에서' : '에'} ${lShow(P)}${JL(P, '을', '를')} ${wrongPlus ? '빼야' : '더해야'} 할 것을 잘못하여 ${wrongPlus ? '더했더니' : '뺐더니'} ${lShow(W)}${JL(W, '이', '가')} 되었다. 바르게 계산한 식을 ${A}${X} + ${B}라 할 때, ${A} + ${B}의 값을 구하시오.`, s[0],
      `① 어떤 식 = (${lShow(W)}) ${wrongPlus ? '−' : '+'} (${lShow(P)}) = ${lShow(X0)}<br>② 바르게: (${lShow(X0)}) ${wrongPlus ? '−' : '+'} (${lShow(P)}) = ${lShow(ans)} → ${A} + ${B} = ${N(s[0])}`,
      '① 어떤 식 구하기 ② 바르게 계산하기 — 두 단계를 나누어 쓰자.');
  });
  // 03-06 도형에서의 일차식의 활용
  add(4, '03', 6, 2, () => {
    const t = R(0, 2);
    if (t === 0) { let p, q, r, s; do { p = R(2, 5); q = RS(1, 6); r = R(1, 4); s = RS(1, 6); } while (q + s === 0); const a = 2 * (p + r), b = 2 * (q + s);
      return ST(() => [
      SC('직사각형의 둘레의 길이는?', '2 × (가로 + 세로)', ['가로 × 세로', '가로 + 세로'], '가로가 2개, 세로가 2개 있다.'),
      SC('가로와 세로를 더하면?', lin(p + r, q + s), [lin(p + r, q - s), lin(p * r, q + s), lin(p + r, -q - s)], '동류항끼리 더한다.'),
      SC('여기에 2를 곱하면?', lin(a, b), [lin(a, q + s), lin(p + r, b)], '두 항에 모두 2를 곱한다.'),
    ]) || num(`가로의 길이가 (${lin(p, q)}) cm, 세로의 길이가 (${lin(r, s)}) cm인 직사각형의 둘레의 길이를 ${A}${X} + ${B} (cm)라 할 때, ${A} + ${B}의 값을 구하시오.`, a + b, `2{(${lin(p, q)}) + (${lin(r, s)})} = 2(${lin(p + r, q + s)}) = ${lin(a, b)}`, '둘레 = 2 × (가로 + 세로). 괄호 안을 먼저 정리하자.'); }
    if (t === 1) { const p = R(2, 6), q = RS(1, 5), a = 4 * p, b = 4 * q;
      return ST(() => [
      SC('정사각형의 둘레의 길이는?', '4 × 한 변', ['한 변 × 한 변', '2 × 한 변'], '길이가 같은 변이 4개이다.'),
      SC(`4(${lin(p, q)})${J(q, '을', '를')} 풀면?`, lin(a, b), [lin(a, q), lin(p, b)], '두 항에 모두 4를 곱한다.'),
    ]) || num(`한 변의 길이가 (${lin(p, q)}) cm인 정사각형의 둘레의 길이를 ${A}${X} + ${B} (cm)라 할 때, ${A} + ${B}의 값을 구하시오.`, a + b, `4(${lin(p, q)}) = ${lin(a, b)}`, '정사각형의 둘레 = 4 × 한 변'); }
    const h = R(3, 8), q = R(3, 9), cut = R(1, q - 1), a = h, b = h * (q - cut);
    return ST(() => [
      SC('줄인 가로의 길이는?', `(${lin(1, q - cut)}) cm`, [`(${lin(1, q + cut)}) cm`, `(${lin(1, q)}) cm`], `(${lin(1, q)}) − ${cut} = ${lin(1, q - cut)}`),
      SC('줄인 직사각형의 넓이는?', `${h}(${lin(1, q - cut)}) cm²`, [`2(${lin(1, q - cut + h)}) cm²`, `(${lin(1, q - cut + h)}) cm²`], '넓이 = 가로 × 세로'),
      SC('괄호를 풀면?', lin(a, b), [lin(h, q - cut), lin(1, b)], `두 항에 모두 ${h}${J(h, '을', '를')} 곱한다.`),
    ]) || num(`가로의 길이가 (${lin(1, q)}) cm, 세로의 길이가 ${h} cm인 직사각형에서 가로의 길이를 ${cut} cm 줄인 직사각형의 넓이를 ${A}${X} + ${B} (cm²)라 할 때, ${A} + ${B}의 값을 구하시오.`, a + b,
      `가로 (${lin(1, q)}) − ${cut} = ${lin(1, q - cut)} → 넓이 ${h}(${lin(1, q - cut)}) = ${lin(a, b)}`, '바뀐 가로를 식으로 먼저 쓰고 넓이를 구하자.');
  });

  // ════════════════ Ⅲ-2 일차방정식의 풀이 (mid 5) ════════════════
  const eqn = (a, b, c, d) => `${lin(a, b)} = ${lin(c, d)}`;
  // 01-01 문장을 등식으로 나타내기
  add(5, '01', 1, 1, () => {
    const t = R(0, 4), k = R(2, 5), m = R(2, 9), n = R(2, 12);
    const T = [
      [`${X}의 ${k}배에서 ${m}${J(m, '을', '를')} 뺀 값은 ${X}에 ${n}${J(n, '을', '를')} 더한 값과 같다.`, `${k}${X} − ${m} = ${X} + ${n}`, [`${k}(${X} − ${m}) = ${X} + ${n}`, `${k}${X} − ${m} = ${n}${X}`, `${m} − ${k}${X} = ${X} + ${n}`]],
      [`한 개에 500원인 빵 ${X}개를 사고 5000원을 냈더니 거스름돈이 ${m * 100}원이었다.`, `5000 − 500${X} = ${m * 100}`, [`500${X} − 5000 = ${m * 100}`, `5000 − 500 = ${m * 100}${X}`, `500${X} = 5000 + ${m * 100}`]],
      [`시속 ${X} km로 ${k}시간 동안 달린 거리는 ${k * n * 10} km이다.`, `${k}${X} = ${k * n * 10}`, [`${fr(X, k)} = ${k * n * 10}`, `${X} + ${k} = ${k * n * 10}`, `${fr(k, X)} = ${k * n * 10}`]],
      [`${X}에서 ${m}${J(m, '을', '를')} 뺀 수의 ${k}배는 ${X}보다 ${n}만큼 크다.`, `${k}(${X} − ${m}) = ${X} + ${n}`, [`${k}${X} − ${m} = ${X} + ${n}`, `${k}(${X} − ${m}) = ${n}${X}`, `${k}(${X} − ${m}) + ${n} = ${X}`]],
      [`가로의 길이가 ${X} cm, 세로의 길이가 ${m} cm인 직사각형의 둘레의 길이는 ${2 * (m + n)} cm이다.`, `2(${X} + ${m}) = ${2 * (m + n)}`, [`${m}${X} = ${2 * (m + n)}`, `${X} + ${m} = ${2 * (m + n)}`, `2${X} + ${m} = ${2 * (m + n)}`]],
    ];
    const [d, r, w] = T[t];
    return ST(() => [
      ...[
        () => [SC(`'${X}의 ${k}배에서 ${m}${J(m, '을', '를')} 뺀 값'은?`, `${k}${X} − ${m}`, [`${k}(${X} − ${m})`, `${m} − ${k}${X}`], `${X}를 ${k}배 한 다음에 ${m}${J(m, '을', '를')} 뺀다.`), SC(`'${X}에 ${n}${J(n, '을', '를')} 더한 값'은?`, `${X} + ${n}`, [`${n}${X}`, `${X} − ${n}`], '두 값이 같으므로 등호로 잇는다.')],
        () => [SC(`빵 ${X}개의 값은?`, `500${X}원`, [`(500 + ${X})원`, `${fr(500, X)}원`], `한 개에 500원이 ${X}개 → 500${X}`), SC('거스름돈은 어떻게 구할까?', '낸 돈 − 빵 값', ['빵 값 − 낸 돈', '낸 돈 + 빵 값'], '낸 돈 5000원에서 빵 값을 뺀 것이 거스름돈이다.')],
        () => [SC('거리를 구하는 공식은?', '속력 × 시간', ['속력 ÷ 시간', '속력 + 시간'], '1시간에 가는 거리에 시간을 곱한다.'), SC(`시속 ${X} km로 ${k}시간 간 거리는?`, `${k}${X} km`, [`(${X} + ${k}) km`, `${fr(X, k)} km`], '이 거리가 문장에 나온 거리와 같다.')],
        () => [SC(`'${X}에서 ${m}${J(m, '을', '를')} 뺀 수의 ${k}배'는?`, `${k}(${X} − ${m})`, [`${k}${X} − ${m}`, `${X} − ${k * m}`], '먼저 뺀 다음 그 전체를 몇 배 하므로 괄호가 필요하다.'), SC(`'${X}보다 ${n}만큼 큰 수'는?`, `${X} + ${n}`, [`${n}${X}`, `${X} − ${n}`], '두 수가 같으므로 등호로 잇는다.')],
        () => [SC('직사각형의 둘레의 길이는?', '2 × (가로 + 세로)', ['가로 × 세로', '가로 + 세로'], '가로가 2개, 세로가 2개 있다.'), SC('문자를 넣어 쓰면?', `2(${X} + ${m})`, [`2${X} + ${m}`, `${m}${X}`], '가로와 세로를 더한 전체에 2를 곱하므로 괄호가 필요하다.')],
      ][t](),
    ]) || cho(`다음 문장을 등식으로 나타낸 것은?${eq(d)}`, r, w, `문장을 차례로 식으로 바꾸면 ${r}`, '"같다, ~이다"가 등호(=)가 된다. "~의 몇 배"가 어디까지 걸리는지 확인!');
  });
  // 01-02 방정식의 해
  add(5, '01', 2, 1, () => {
    const k = RS(1, 4);
    const mk = sol => { let a, c; do { a = RS(1, 5); c = RS(1, 5); } while (a === c); const b = RS(1, 9), d = a * sol + b - c * sol; return eqn(a, b, c, d); };
    const right = mk(k), w = [k + 1, k - 1, k + 2, -k].filter(s => s !== k).map(mk);
    return ST(() => [
      SC(`${X} = ${N(k)}${J(k, '이', '가')} 해인지 어떻게 확인할까?`, `${X}에 ${N(k)}${J(k, '을', '를')} 넣어 양쪽 값이 같은지 본다`, ['왼쪽 식의 값만 계산한다', `${X}의 계수를 비교한다`], '해는 등식을 참이 되게 하는 값이다.'),
      ...[w[0], right].sort().map(e => { const [l, r] = e.split(' = '), u = evl(l, k), v = evl(r, k); return SC(`다음 식에 ${X} = ${N(k)}${J(k, '을', '를')} 넣으면 양쪽이 같을까?${eq(e)}`, u === v ? '같다' : '다르다', [u === v ? '다르다' : '같다'], `왼쪽 ${N(u)}, 오른쪽 ${N(v)}`); }),
    ]) || cho(`다음 방정식 중에서 해가 ${X} = ${N(k)}인 것은?`, right, w, `${X} = ${N(k)}${J(k, '을', '를')} 대입했을 때 (좌변) = (우변)이 되는 것은 ${right}`, `${X}에 ${N(k)}${J(k, '을', '를')} 넣고 좌변과 우변을 따로 계산해 비교하자.`);
  });
  add(5, '01', 2, 1, () => {
    const s = R(-1, 2); let a, c; do { a = RS(1, 4); c = RS(1, 4); } while (a === c);
    const b = RS(1, 6), d = a * s + b - c * s;
    return ST(() => [
      SC('해를 찾는 방법은?', '수를 하나씩 넣어 양쪽 값이 같은지 본다', ['가장 큰 수를 고른다', '왼쪽이 0이 되는 수를 고른다'], '양쪽 값이 같아지는 수가 해이다.'),
      SN(`${X} = 1을 넣으면 왼쪽 식의 값은?`, a + b, `${N(a)} × 1 ${b < 0 ? M : '+'} ${Math.abs(b)} = ${N(a + b)}`),
      SN(`${X} = 1을 넣으면 오른쪽 식의 값은?`, c + d, `${N(c + d)} → 왼쪽과 ${a + b === c + d ? '같으므로 1이 해이다.' : '다르므로 1은 해가 아니다. 다른 수도 넣어 보자.'}`),
    ]) || num(`${X}의 값이 ${M}1, 0, 1, 2일 때, 다음 방정식의 해를 구하시오.${eq(eqn(a, b, c, d))}`, s, [-1, 0, 1, 2].map(x => `${X} = ${N(x)}: 좌변 ${N(a * x + b)}, 우변 ${N(c * x + d)}${a * x + b === c * x + d ? ' ✓' : ''}`).join('<br>'),
      '하나씩 대입해서 좌변과 우변이 같아지는 값을 찾자.');
  });
  // 01-03 항등식
  add(5, '01', 3, 1, () => {
    const k = R(2, 5), m = R(1, 6), a = R(2, 6), b = R(1, 9);
    const ID = [`${k}(${X} + ${m}) = ${k}${X} + ${k * m}`, `${a}${X} + ${b} − ${a}${X} = ${b}`, `${lin(a, b)} − ${X} = ${lin(a - 1, b)}`, `2(${X} − ${m}) + ${X} = ${lin(3, -2 * m)}`];
    const NO = [`${k}(${X} + ${m}) = ${k}${X} + ${m}`, `${lin(a, b)} = ${lin(a, -b)}`, `${X} + ${m} = ${2 * m}`, `${a}${X} − ${X} = ${a}`, `2(${X} − ${m}) = 2${X} − ${m}`];
    const wantId = chance(0.6), right = wantId ? pick(ID) : pick(NO), w = sample(wantId ? NO : ID, 3);
    return ST(() => [
      SC('항등식은 어떤 등식일까?', `${X}에 어떤 수를 넣어도 참인 등식`, [`${X}가 한 값일 때만 참인 등식`, '언제나 거짓인 등식'], '양쪽을 정리했을 때 똑같은 식이 되면 항등식이다.'),
      ...[right, w[0]].sort().map(e => { const i = ID.indexOf(e), j = NO.indexOf(e); return SC(`양쪽을 정리하면 똑같은 식이 될까?${eq(e)}`, i >= 0 ? '똑같다' : '다르다', [i >= 0 ? '다르다' : '똑같다'], i >= 0 ? `왼쪽을 정리하면 ${e.split(' = ')[1]} → 오른쪽과 똑같다.` : [`왼쪽을 풀면 ${k}${X} + ${k * m}이다. ${m}에도 ${k}${J(k, '을', '를')} 곱해야 한다.`, '상수항의 부호가 다르다.', `${X} = ${m}일 때만 참이다.`, `왼쪽을 정리하면 ${L([[a - 1, X]])}이다.`, `왼쪽을 풀면 2${X} − ${2 * m}이다. ${m}에도 2를 곱해야 한다.`][j]); }),
    ]) || cho(`다음 중 ${wantId ? '<b>항등식인</b>' : '<b>항등식이 아닌</b>'} 것은?`, right, w, '좌변을 정리했을 때 우변과 완전히 같으면 항등식이다.', '양변을 정리해서 똑같은 식이 되는지 확인하자. x에 아무 값이나 넣어도 참이면 항등식.');
  });
  // 01-04 항등식이 되는 조건
  add(5, '01', 4, 2, () => {
    const p = RS(2, 6), b0 = RS(1, 5), c = p * b0, sw = chance(0.5);
    // a x + c = p(x + b) 또는 p(x + b) = a x + c 꼴 → a = p, b = b0
    const lhs = `${A}${X} ${c < 0 ? M : '+'} ${Math.abs(c)}`, rhs = `${N(p)}(${X} + ${B})`;
    const [lab, val_] = askAB([p, 1], [b0, 1]);
    return ST(() => [
      SC(`${N(p)}(${X} + ${B})를 풀면?`, L([[p, X], [p, B]]), [L([[p, X], [1, B]]), L([[p, X], [-p, B]])], `괄호 안의 두 항에 모두 ${N(p)}${J(p, '을', '를')} 곱한다.`),
      SN(`${X}의 계수를 비교하면 ${A}의 값은?`, p, `항등식이면 양쪽 ${X}의 계수가 같다 → ${A} = ${N(p)}`),
      SN(`상수항을 비교하면 ${L([[p, B]])} = ${N(c)}이다. ${B}의 값은?`, b0, `${N(c)} ÷ ${PN(p)} = ${N(b0)}`),
    ]) || num(`등식 ${sw ? `${rhs} = ${lhs}` : `${lhs} = ${rhs}`}${sw ? J(c, '이', '가') : '가'} ${X}에 대한 항등식일 때, 상수 ${A}, ${B}에 대하여 ${lab}의 값을 구하시오.`, toF(val_)[0],
      `${N(p)}(${X} + ${B}) = ${L([[p, X], [p, B]])} → ${X}의 계수: ${A} = ${N(p)}, 상수항: ${N(p)}${B} = ${N(c)} → ${B} = ${N(b0)}`, '항등식이면 양변의 x의 계수끼리, 상수항끼리 같다.');
  });
  // 01-05 등식의 성질
  const T55 = [[`${A} = ${B}이면 ${A} + 3 = ${B} + 3이다.`, '양변에 같은 수를 더해도 등식은 성립한다.'], [`${A} = ${B}이면 ${A} − ${C_} = ${B} − ${C_}이다.`, '양변에서 같은 수를 빼도 성립한다.'],
    [`${A} = ${B}이면 ${fr(A, 5)} = ${fr(B, 5)}이다.`, '0이 아닌 같은 수로 나누어도 성립한다.'], [`${A} = ${B}이면 ${M}2${A} = ${M}2${B}이다.`, '양변에 같은 수를 곱해도 성립한다.'], [`${fr(A, 3)} = ${fr(B, 3)}이면 ${A} = ${B}이다.`, '양변에 3을 곱하면 a = b.'],
    [`${A} = 2${B}이면 ${A} − 2 = 2(${B} − 1)이다.`, '양변에서 2를 빼면 a − 2 = 2b − 2 = 2(b − 1).']];
  const F55 = [[`${A}${C_} = ${B}${C_}이면 ${A} = ${B}이다.`, 'c = 0이면 a, b가 달라도 ac = bc = 0이다.'], [`${A} = ${B}이면 ${A} + 1 = ${B} − 1이다.`, '양변에 서로 다른 수를 더하고 뺐다.'],
    [`${A} = ${B}이면 ${A} − 3 = 3 − ${B}이다.`, 'a − 3 = b − 3이어야 한다.'], [`${A} = ${B}이면 ${fr(A, 2)} = 2${B}이다.`, '한쪽은 나누고 한쪽은 곱했다.'], [`${A} + 2 = ${B} + 3이면 ${A} = ${B}이다.`, 'a = b + 1이다.']];
  add(5, '01', 5, 1, () => tfq('등식의 성질에 대한 설명으로', T55, F55, '양변에 "같은" 수를 같은 방법으로 했는지 보자. 0으로 나누는 것은 안 된다!'));
  // 01-06 등식의 성질을 이용한 방정식의 풀이
  add(5, '01', 6, 1, () => {
    if (chance(0.5)) {
      const a = R(2, 6), b = R(1, 9), x = R(1, 8), c = a * x - b;
      return ST(() => [
      SC(`왼쪽의 −${b}${J(b, '을', '를')} 없애려면 양변에 무엇을 할까?`, `${b}${J(b, '을', '를')} 더한다`, [`${b}${J(b, '을', '를')} 뺀다`, `${b}${J(b, '을', '를')} 곱한다`], `−${b} + ${b} = 0이 되어 없어진다.`),
      SC(`${a}${X}를 ${X}로 만들려면 양변에 무엇을 할까?`, `${a}${JR(a)} 나눈다`, [`${a}${J(a, '을', '를')} 곱한다`, `${a}${J(a, '을', '를')} 뺀다`], `${a}${X} ÷ ${a} = ${X}`),
    ]) || cho(`다음은 등식의 성질을 이용하여 방정식을 푸는 과정이다. ㄱ, ㄴ에 이용된 등식의 성질을 차례로 고른 것은?${eq(`${a}${X} − ${b} = ${c}<br>${a}${X} = ${c + b} &nbsp;← ㄱ<br>${X} = ${x} &nbsp;← ㄴ`)}`,
        `ㄱ: 양변에 ${b}${J(b, '을', '를')} 더한다. ㄴ: 양변을 ${a}${JR(a)} 나눈다.`, [`ㄱ: 양변에서 ${b}${J(b, '을', '를')} 뺀다. ㄴ: 양변에 ${a}${J(a, '을', '를')} 곱한다.`, `ㄱ: 양변에 ${b}${J(b, '을', '를')} 더한다. ㄴ: 양변에 ${a}${J(a, '을', '를')} 곱한다.`, `ㄱ: 양변을 ${b}${JR(b)} 나눈다. ㄴ: 양변에서 ${a}${J(a, '을', '를')} 뺀다.`],
        `−${b}${J(b, '을', '를')} 없애려고 ${b}${J(b, '을', '를')} 더했고, ${a}${X}를 ${X}로 만들려고 ${a}${JR(a)} 나눴다.`, '없애고 싶은 것의 반대 계산을 양변에 똑같이!');
    }
    const d = R(2, 5), b = R(1, 6), x = d * R(1, 5), c = x / d + b;
    return ST(() => [
      SC(`왼쪽의 +${b}${J(b, '을', '를')} 없애려면 양변에 무엇을 할까?`, `${b}${J(b, '을', '를')} 뺀다`, [`${b}${J(b, '을', '를')} 더한다`, `${b}${JR(b)} 나눈다`], `+${b} − ${b} = 0이 되어 없어진다.`),
      SC(`${fr(X, d)}를 ${X}로 만들려면 양변에 무엇을 할까?`, `${d}${J(d, '을', '를')} 곱한다`, [`${d}${JR(d)} 나눈다`, `${d}${J(d, '을', '를')} 뺀다`], `${fr(X, d)} × ${d} = ${X}`),
    ]) || cho(`다음은 등식의 성질을 이용하여 방정식을 푸는 과정이다. ㄱ, ㄴ에 이용된 등식의 성질을 차례로 고른 것은?${eq(`${fr(X, d)} + ${b} = ${c}<br>${fr(X, d)} = ${c - b} &nbsp;← ㄱ<br>${X} = ${x} &nbsp;← ㄴ`)}`,
      `ㄱ: 양변에서 ${b}${J(b, '을', '를')} 뺀다. ㄴ: 양변에 ${d}${J(d, '을', '를')} 곱한다.`, [`ㄱ: 양변에 ${b}${J(b, '을', '를')} 더한다. ㄴ: 양변을 ${d}${JR(d)} 나눈다.`, `ㄱ: 양변에서 ${b}${J(b, '을', '를')} 뺀다. ㄴ: 양변을 ${d}${JR(d)} 나눈다.`, `ㄱ: 양변에 ${d}${J(d, '을', '를')} 곱한다. ㄴ: 양변에서 ${b}${J(b, '을', '를')} 뺀다.`],
      `+${b}${J(b, '을', '를')} 없애려고 ${b}${J(b, '을', '를')} 뺐고, ${fr(X, d)}를 ${X}로 만들려고 ${d}${J(d, '을', '를')} 곱했다.`, '없애고 싶은 것의 반대 계산을 양변에 똑같이!');
  });
  // 02-01 이항
  add(5, '02', 1, 1, () => {
    let a, b, c, d; do { a = R(2, 7); b = RS(1, 9); c = RS(1, 5); d = RS(1, 9); } while (a === c || b === d);
    const right = `${L([[a, X], [-c, X]])} = ${L([[d, ''], [-b, '']])}`;
    const w = [`${L([[a, X], [c, X]])} = ${L([[d, ''], [b, '']])}`, `${L([[a, X], [-c, X]])} = ${L([[d, ''], [b, '']])}`, `${L([[a, X], [c, X]])} = ${L([[d, ''], [-b, '']])}`, `${L([[a, X], [-c, X]])} = ${L([[b, ''], [-d, '']])}`];
    return ST(() => [
      SC('항을 등호 반대쪽으로 옮기면 그 항의 부호는?', '바뀐다', ['그대로이다', '언제나 +가 된다'], '이항은 양변에 같은 것을 더하거나 빼는 것과 같다. 옮기지 않은 항은 그대로 둔다.'),
      SC(`오른쪽의 ${L([[c, X]])}를 왼쪽으로 옮기면?`, c > 0 ? `− ${L([[c, X]])}` : `+ ${L([[-c, X]])}`, [c > 0 ? `+ ${L([[c, X]])}` : `− ${L([[-c, X]])}`], '부호를 바꾸어 쓴다.'),
      SC(`왼쪽의 ${N(b)}${J(b, '을', '를')} 오른쪽으로 옮기면?`, b > 0 ? `− ${b}` : `+ ${-b}`, [b > 0 ? `+ ${b}` : `− ${-b}`], '부호를 바꾸어 쓴다.'),
    ]) || cho(`방정식 ${eqn(a, b, c, d)}에서 ${X}가 있는 항은 좌변으로, 상수항은 우변으로 이항한 식으로 옳은 것은?`, right, w, `${L([[c, X]])}${'는'} 좌변으로 가며 부호가 바뀌고, ${N(b)}${J(b, '은', '는')} 우변으로 가며 부호가 바뀐다.`, '등호를 건너가는 항만 부호가 바뀐다. 그대로 있는 항은 그대로!');
  });
  // 02-02 일차방정식
  const LEQ = [[`2${X} + 1 = 2${X} − 3`, false], [`${sup(X, 2)} + ${X} = ${sup(X, 2)} − 2`, true], [`3${X} − 1`, false], [`${fr(X, 2)} = 4`, true], [`2(${X} − 1) = 2${X} − 2`, false], [`${sup(X, 2)} = 4`, false],
    [`5 − ${X} = 0`, true], [`${fr(1, X)} = 3`, false], [`3${X} = ${X} + 4`, true], [`${X} + 2 &gt; 5`, false]];
  add(5, '02', 2, 1, () => {
    const k = R(2, 3), items = [...sample(LEQ.filter(i => i[1]), k), ...sample(LEQ.filter(i => !i[1]), 5 - k)];
    return ST(() => [
      SC('일차방정식은 어떤 식일까?', '정리하면 (일차식) = 0이 되는 등식', [`${X}가 들어 있는 모든 식`, '양쪽이 언제나 같은 등식'], '모든 항을 한쪽으로 옮겨 정리한 다음 판단한다.'),
      ...[4, 1, 0, 2, 7, 5, 9, 8, 6, 3].map(i => LEQ[i]).filter(c => items.includes(c)).slice(0, 2).map(c => SC(`다음은 일차방정식일까?${eq(c[0])}`, c[1] ? '일차방정식이다' : '일차방정식이 아니다', [c[1] ? '일차방정식이 아니다' : '일차방정식이다'], [`양쪽의 2${X}가 없어져서 ${X}가 남지 않는다.`, `${sup(X, 2)}이 없어지고 ${X} + 2 = 0이 된다.`, '등호가 없으므로 방정식이 아니다.', `${fr(X, 2)} − 4 = 0이므로 일차방정식이다.`, '양쪽이 똑같은 항등식이다.', '차수가 2이므로 일차방정식이 아니다.', `정리하면 (일차식) = 0이다.`, `분모에 ${X}가 있으므로 일차식이 아니다.`, `정리하면 2${X} − 4 = 0이다.`, '부등호가 있으므로 등식이 아니다.'][LEQ.indexOf(c)])),
    ]) || mul('다음 중 <b>일차방정식</b>을 모두 고르시오.', items, '모든 항을 좌변으로 이항해 정리했을 때 (일차식) = 0 꼴이면 일차방정식. x² + x = x² − 2 → x + 2 = 0이라 일차방정식!', '정리한 다음에 판단하자. 등호가 없으면 방정식이 아니다.');
  });
  add(5, '02', 2, 2, () => {
    const c = RS(1, 6), b = RS(1, 9), d = RS(1, 9);
    return ST(() => [
      SC(`오른쪽의 ${L([[c, X]])}를 왼쪽으로 옮기면 ${X}의 계수는?`, `${A} ${c > 0 ? '−' : '+'} ${Math.abs(c)}`, [`${A} ${c > 0 ? '+' : '−'} ${Math.abs(c)}`, A], '이항하면 부호가 바뀐다.'),
      SC(`일차방정식이 되려면 ${X}의 계수는?`, '0이 아니어야 한다', ['0이어야 한다', '1이어야 한다'], `${X}의 계수가 0이면 ${X}가 없어진다.`),
    ]) || cho(`등식 ${A}${X} ${b < 0 ? M : '+'} ${Math.abs(b)} = ${lin(c, d)}${J(d, '이', '가')} ${X}에 대한 일차방정식이 되기 위한 상수 ${A}의 조건은?`, `${A} ≠ ${N(c)}`, [`${A} = ${N(c)}`, `${A} ≠ ${N(-c)}`, `${A} ≠ ${N(c + 1)}`, `${A} = 0`],
      `이항하면 (${A} − ${PN(c)})${X} + (상수) = 0 → ${X}의 계수가 0이 아니어야 하므로 ${A} ≠ ${N(c)}`, '이항해서 x의 계수가 0이 되지 않아야 한다.');
  });
  // 02-03 일차방정식의 풀이
  add(5, '02', 3, 1, () => {
    const x = RS(1, 8); let p, q, r; do { p = RS(2, 5); q = RS(1, 6); r = RS(1, 5); } while (p === r);
    const s = p * (x + q) - r * x;
    return ST(() => [
      SC(`${N(p)}(${lin(1, q)})${J(q, '을', '를')} 풀면?`, lin(p, p * q), [lin(p, q), lin(p, -p * q)], '괄호 안의 두 항에 모두 곱한다.'),
      SC(`${X}는 왼쪽, 수는 오른쪽으로 모아 정리하면?`, `${L([[p - r, X]])} = ${N(s - p * q)}`, [`${L([[p - r, X]])} = ${N(s + p * q)}`, `${L([[p + r, X]])} = ${N(s - p * q)}`, `${L([[r - p, X]])} = ${N(s - p * q)}`], `${L([[p, X], [-r, X]])} = ${L([[s, ''], [-p * q, '']])}`),
    ]) || num(`다음 일차방정식을 푸시오.${eq(`${N(p)}(${lin(1, q)}) = ${lin(r, s)}`)}`, x, `${lin(p, p * q)} = ${lin(r, s)} → ${L([[p - r, X]])} = ${N(s - p * q)} → ${X} = ${N(x)}<br>확인: 좌변 ${N(p * (x + q))}, 우변 ${N(r * x + s)}`,
      '괄호 풀기 → 이항 → ax = b → 양변을 a로 나누기. 마지막에 대입해서 확인!', { v: () => p * (x + q) === r * x + s });
  });
  // 02-04 계수가 소수인 일차방정식
  add(5, '02', 4, 2, () => {
    const x = RS(1, 9); let a, c, b; do { a = RS(1, 9); c = RS(1, 9); b = RS(1, 9); } while (a === c);
    const d = a * x + b - c * x;   // 10배한 식: a x + b = c x + d
    if (Math.abs(d) > 99) return GEN_RETRY;
    return ST(() => [
      SC('계수를 정수로 만들려면 어떻게 할까?', '양변의 모든 항에 10을 곱한다', ['소수인 항에만 10을 곱한다', '양변을 10으로 나눈다'], '한 항이라도 빠뜨리면 등식이 성립하지 않는다.'),
      SC('10을 곱한 식은?', eqn(a, b, c, d), [`${lin(a, b)} = ${linD(c, d)}`, `${linD(a, b)} = ${lin(c, d)}`, eqn(a, -b, c, d)], '모든 항의 소수점을 한 자리씩 옮긴다.'),
      SC('이항해서 정리하면?', `${L([[a - c, X]])} = ${N(d - b)}`, [`${L([[a + c, X]])} = ${N(d - b)}`, `${L([[a - c, X]])} = ${N(d + b)}`, `${L([[c - a, X]])} = ${N(d - b)}`], `${L([[a, X], [-c, X]])} = ${L([[d, ''], [-b, '']])}`),
    ]) || num(`다음 일차방정식을 푸시오.${eq(`${linD(a, b)} = ${linD(c, d)}`)}`, x,
      `양변에 10을 곱하면 ${eqn(a, b, c, d)} → ${L([[a - c, X]])} = ${N(d - b)} → ${X} = ${N(x)}`, '모든 항에 10을 곱해 계수를 정수로! 한 항이라도 빠뜨리면 안 된다.', { v: () => a * x + b === c * x + d });
  });
  // 02-05 계수가 분수인 일차방정식
  add(5, '02', 5, 2, () => {
    for (let t = 0; t < 400; t++) {
      const m = pick([2, 3, 4, 5]), n = pick([2, 3, 4, 6]); if (m === n) continue;
      const p = RS(0, 5), q = RS(0, 5), x = RS(1, 12);
      if ((x + p) % m || (x + q) % n) continue;
      const r = (x + p) / m - (x + q) / n, Lc = lcm(m, n);
      return ST(() => [
      SN('분모를 없애려면 양변에 어떤 수를 곱할까?', Lc, `${m}${J(m, '과', '와')} ${n}의 최소공배수 → ${Lc}`),
      (() => { const u = Lc / m, v = Lc / n, w = (k, c) => (c ? `${k === 1 ? '' : k}(${lin(1, c)})` : L([[k, X]])); return SC(`${Lc}${J(Lc, '을', '를')} 곱한 식은?`, `${w(u, p)} − ${w(v, q)} = ${N(r * Lc)}`, [`${w(u, p)} − ${w(v, q)} = ${N(r)}`, `${w(u, p)} − ${w(v, -q)} = ${N(r * Lc)}`, `${w(v, p)} − ${w(u, q)} = ${N(r * Lc)}`, `${w(u, p)} + ${w(v, q)} = ${N(r * Lc)}`], '오른쪽에도 곱하고, 분자가 두 항이면 괄호를 씌운다.'); })(),
      (() => { const u = Lc / m, v = Lc / n, k = u - v, z = r * Lc - u * p + v * q; return SC('괄호를 풀고 정리하면?', `${L([[k, X]])} = ${N(z)}`, [`${L([[k, X]])} = ${N(z + 2 * u * p || z + 1)}`, `${L([[u + v, X]])} = ${N(z)}`], `${L([[u, X], [u * p, ''], [-v, X], [-v * q, '']])} = ${N(r * Lc)}에서 수를 오른쪽으로 옮긴다.`); })(),
    ]) || num(`다음 일차방정식을 푸시오.${eq(`${fr(lin(1, p), m)} − ${fr(lin(1, q), n)} = ${N(r)}`)}`, x,
        `양변에 ${Lc}${J(Lc, '을', '를')} 곱하면 ${p ? `${Lc / m}(${lin(1, p)})` : `${Lc / m}${X}`} − ${q ? `${Lc / n}(${lin(1, q)})` : `${Lc / n}${X}`} = ${N(r * Lc)} → ${X} = ${N(x)}`, '분모의 최소공배수를 모든 항에 곱하고, 분자에는 괄호를 씌우자. 우변에도 곱하기!',
        { v: () => feq(fs(F(x + p, m), F(x + q, n)), [r, 1]) });
    }
  });
  // 02-06 일차방정식의 해가 주어진 경우
  add(5, '02', 6, 2, () => {
    for (let t = 0; t < 400; t++) {
      const p = RS(1, 9), q = RS(1, 5), r = RS(1, 3), x0 = RS(1, 5);
      // a x + p = q x + r a → a (x0 − r) = q x0 − p
      if (x0 === r) continue; const num_ = q * x0 - p, den = x0 - r; if (num_ % den) continue; const a = num_ / den; if (!a) continue;
      return ST(() => [
      SC(`해가 ${X} = ${N(x0)}${J(x0, '이라는', '라는')} 것은 무슨 뜻일까?`, `${X}에 ${N(x0)}${J(x0, '을', '를')} 넣으면 등식이 참이다`, [`${A}에 ${N(x0)}${J(x0, '을', '를')} 넣으면 등식이 참이다`, `${A}와 ${X}가 같다`], `그래서 ${X} 자리에 ${N(x0)}${J(x0, '을', '를')} 넣을 수 있다.`),
      SC(`${X} = ${N(x0)}${J(x0, '을', '를')} 넣은 식은?`, `${L([[x0, A], [p, '']])} = ${L([[q * x0, ''], [r, A]])}`, [`${L([[x0, A], [p, '']])} = ${L([[-q * x0, ''], [r, A]])}`, `${L([[x0, A], [p, '']])} = ${L([[q, ''], [r, A]])}`, `${L([[-x0, A], [p, '']])} = ${L([[q * x0, ''], [r, A]])}`], `${A}${X}는 ${L([[x0, A]])}, ${L([[q, X]])}는 ${N(q * x0)}${J(q * x0, '이', '가')} 된다.`),
      SC(`${A}에 대하여 정리하면?`, `${L([[x0 - r, A]])} = ${N(q * x0 - p)}`, [`${L([[x0 - r, A]])} = ${N(q * x0 + p)}`, `${L([[x0 + r, A]])} = ${N(q * x0 - p)}`, `${L([[r - x0, A]])} = ${N(q * x0 - p)}`], `${A}가 있는 항은 왼쪽, 수는 오른쪽으로 옮긴다.`),
    ]) || num(`${X}에 대한 일차방정식 ${A}${X} ${p < 0 ? M : '+'} ${Math.abs(p)} = ${L([[q, X], [r, A]])}의 해가 ${X} = ${N(x0)}일 때, 상수 ${A}의 값을 구하시오.`, a,
        `${X} = ${N(x0)}${J(x0, '을', '를')} 대입: ${L([[x0, A], [p, '']])} = ${L([[q * x0, ''], [r, A]])} → ${A} = ${N(a)}`, '해를 x에 대입하면 a에 대한 방정식이 된다.',
        { v: () => a * x0 + p === q * x0 + r * a });
    }
  });
  // 02-07 두 일차방정식의 해가 서로 같은 경우
  add(5, '02', 7, 3, () => {
    for (let t = 0; t < 400; t++) {
      const x0 = RS(1, 6); let a1, c1; do { a1 = RS(1, 5); c1 = RS(1, 4); } while (a1 === c1);
      const b1 = RS(1, 9), d1 = a1 * x0 + b1 - c1 * x0;
      const p = RS(1, 9), q = RS(1, 5), r = RS(1, 3); if (x0 === r) continue;
      const num_ = q * x0 - p, den = x0 - r; if (num_ % den) continue; const a = num_ / den; if (!a) continue;
      return ST(() => [
      SC('어느 방정식부터 풀까?', `${A}가 없는 첫 번째 방정식`, [`${A}가 있는 두 번째 방정식`, '두 식을 더한 방정식'], `${X}만 있는 식을 풀면 해를 바로 구할 수 있다.`),
      SN('첫 번째 방정식의 해는?', x0, `${L([[a1 - c1, X]])} = ${N(d1 - b1)} → ${X} = ${N(x0)}`),
      SC(`두 번째 식에 ${X} = ${N(x0)}${J(x0, '을', '를')} 넣으면?`, `${L([[x0, A], [p, '']])} = ${L([[q * x0, ''], [r, A]])}`, [`${L([[x0, A], [p, '']])} = ${L([[-q * x0, ''], [r, A]])}`, `${L([[-x0, A], [p, '']])} = ${L([[q * x0, ''], [r, A]])}`], '두 방정식의 해가 같으므로 넣을 수 있다.'),
      SC(`${A}에 대하여 정리하면?`, `${L([[x0 - r, A]])} = ${N(q * x0 - p)}`, [`${L([[x0 - r, A]])} = ${N(q * x0 + p)}`, `${L([[x0 + r, A]])} = ${N(q * x0 - p)}`, `${L([[r - x0, A]])} = ${N(q * x0 - p)}`], `${A}가 있는 항은 왼쪽, 수는 오른쪽으로 옮긴다.`),
    ]) || num(`두 일차방정식 ${eqn(a1, b1, c1, d1)}, ${A}${X} ${p < 0 ? M : '+'} ${Math.abs(p)} = ${L([[q, X], [r, A]])}의 해가 서로 같을 때, 상수 ${A}의 값을 구하시오.`, a,
        `첫 번째 식에서 ${X} = ${N(x0)} → 두 번째 식에 대입하면 ${A} = ${N(a)}`, '상수가 없는 방정식부터 풀어 해를 구하고, 다른 식에 대입하자.', { v: () => a1 * x0 + b1 === c1 * x0 + d1 && a * x0 + p === q * x0 + r * a });
    }
  });
  // 02-08 해에 대한 조건이 주어진 경우
  add(5, '02', 8, 3, () => {
    const t = R(0, 2);
    if (t === 0) { const c = RS(1, 6); let b, d; do { b = RS(1, 9); d = RS(1, 9); } while (b === d);
      return ST(() => [
      SC('이항해서 정리하면?', `(${A} ${c > 0 ? '−' : '+'} ${Math.abs(c)})${X} = ${N(d - b)}`, [`(${A} ${c > 0 ? '+' : '−'} ${Math.abs(c)})${X} = ${N(d - b)}`, `(${A} ${c > 0 ? '−' : '+'} ${Math.abs(c)})${X} = ${N(d + b)}`], `${X}가 있는 항은 왼쪽, 수는 오른쪽으로 모은다.`),
      SC(`해가 없으려면 ${X}의 계수가 얼마여야 할까?`, '0', ['1', '0이 아닌 수'], `0 × ${X} = ${N(d - b)}${J(d - b, '이', '가')} 되면 ${X}에 어떤 수를 넣어도 참이 될 수 없다.`),
    ]) || num(`${X}에 대한 방정식 ${A}${X} ${b < 0 ? M : '+'} ${Math.abs(b)} = ${lin(c, d)}의 해가 없을 때, 상수 ${A}의 값을 구하시오.`, c, `이항하면 (${A} − ${PN(c)})${X} = ${N(d - b)} → 해가 없으려면 ${X}의 계수가 0 → ${A} = ${N(c)}`, '해가 없다 ⇔ 0 × x = (0이 아닌 수) 꼴'); }
    if (t === 1) { const p = R(2, 5), q = R(1, p - 1), r = RS(0, 6), d = p - q; let a = 1; while ((a + r) % d || (a + r) / d < 1) a++;
      return ST(() => [
      SC(`${X}를 ${A}로 나타내면?`, d === 1 ? lin(1, r, A) : fr(lin(1, r, A), d), [d === 1 ? lin(1, -r, A) : fr(lin(1, -r, A), d), d === 1 ? lin(-1, r, A) : fr(lin(1, r, A), p + q), d === 1 ? lin(2, r, A) : lin(d, r, A)], `${L([[p, X], [-q, X]])} = ${lin(1, r, A)}에서 ${X}의 계수로 나눈다.`),
      SN(`${A} = 1을 넣으면 ${lin(1, r, A)}의 값은?`, 1 + r, `${N(1 + r)}${J(1 + r, '이', '가')} ${d === 1 ? '1 이상' : `${d}의 배수이고 1 이상`}인지 본다. 아니면 ${A} = 2, 3, …을 차례로 넣는다.`),
    ]) || num(`${X}에 대한 일차방정식 ${p}${X} − ${A} = ${lin(q, r)}의 해가 자연수가 되도록 하는 가장 작은 자연수 ${A}의 값을 구하시오.`, a,
        `${L([[d, X]])} = ${lin(1, r, A)} → ${X} = ${d === 1 ? lin(1, r, A) : fr(lin(1, r, A), d)} → ${A} = ${a}일 때 ${X} = ${(a + r) / d}`, '해를 a로 나타낸 뒤, 자연수가 되는 a를 작은 것부터 넣어 보자.',
        { v: () => Number.isInteger((a + r) / d) && (a + r) / d >= 1 && range(1, a - 1).every(z => !(Number.isInteger((z + r) / d) && (z + r) / d >= 1)) }); }
    const k = R(2, 4), Nn = k * R(3, 6) + R(0, k - 1), cnt = range(1, 100).filter(a => Nn - k * a >= 1).length;
    return ST(() => [
      SC(`${X}를 ${A}로 나타내면?`, `${X} = ${Nn} − ${k}${A}`, [`${X} = ${Nn} + ${k}${A}`, `${X} = ${k}${A} − ${Nn}`], `${k}${A}를 오른쪽으로 옮기면 부호가 바뀐다.`),
      SN(`${A} = 1이면 ${X}의 값은?`, Nn - k, `${Nn} − ${k} × 1 = ${Nn - k} → 자연수이므로 된다.`),
      SC(`${X}가 자연수이려면 ${k}${A}는 어떤 수여야 할까?`, `${Nn}보다 작은 수`, [`${Nn}보다 큰 수`, `${Nn}${J(Nn, '과', '와')} 같은 수`], `${Nn} − ${k}${A}가 1 이상이어야 한다.`),
    ]) || num(`${X}에 대한 일차방정식 ${X} + ${k}${A} = ${Nn}의 해가 자연수일 때, 자연수 ${A}는 모두 몇 개인지 구하시오.`, cnt, `${X} = ${Nn} − ${k}${A} ≥ 1 → ${A} = 1, 2, …, ${cnt} → ${cnt}개`, 'x를 a로 나타내고, x가 1 이상이 되는 a를 세자.', { unit: '개' });
  });

  // ════════════════ Ⅲ-3 일차방정식의 활용 (mid 6) ════════════════
  const fv = x => toF(x)[0] / toF(x)[1];
  const hm = h => { const t = toF(h), mins = t[0] * 60 / t[1]; const hh = Math.floor(mins / 60), mm = mins % 60; return (hh ? hh + '시간' : '') + (mm ? (hh ? ' ' : '') + mm + '분' : ''); };
  // 01-01 연속하는 자연수
  add(6, '01', 1, 1, () => {
    const t = R(0, 2), mid = R(8, 40);
    if (t === 0) { const ask = pick(['가장 큰', '가장 작은', '가운데']), v = ask === '가장 큰' ? mid + 1 : ask === '가장 작은' ? mid - 1 : mid;
      return ST(() => [
      SC(`가운데 수를 ${X}라 하면 연속하는 세 자연수는?`, `${X} − 1, ${X}, ${X} + 1`, [`${X}, 2${X}, 3${X}`, `${X} − 2, ${X}, ${X} + 2`], '연속하는 자연수는 1씩 커진다.'),
      SC('세 수를 모두 더하면?', `3${X}`, [`3${X} + 3`, sup(X, 3)], '−1과 +1을 더하면 0이 되어 없어진다.'),
      ask !== '가운데' && SN(`가운데 수 ${X}는?`, mid, `3${X} = ${3 * mid} → ${X} = ${mid}. 구하는 것은 ${ask} 수이다.`),
    ]) || num(`연속하는 세 자연수의 합이 ${3 * mid}일 때, ${ask} 수를 구하시오.`, v, `가운데 수를 ${X}라 하면 (${X} − 1) + ${X} + (${X} + 1) = ${3 * mid} → 3${X} = ${3 * mid} → ${X} = ${mid} → ${ask} 수 ${v}`, '가운데 수를 x로 놓으면 식이 간단해진다.'); }
    const ev = t === 1, m = ev ? 2 * R(4, 20) : 2 * R(4, 20) + 1, ask = pick(['가장 큰', '가장 작은']), v = ask === '가장 큰' ? m + 2 : m - 2;
    return ST(() => [
      SC(`가운데 수를 ${X}라 하면 연속하는 세 ${ev ? '짝수' : '홀수'}는?`, `${X} − 2, ${X}, ${X} + 2`, [`${X} − 1, ${X}, ${X} + 1`, `${X}, 2${X}, 3${X}`], `연속하는 ${ev ? '짝수' : '홀수'}는 2씩 커진다.`),
      SN(`세 수의 합이 ${3 * m}일 때, 가운데 수 ${X}는?`, m, `세 수를 더하면 3${X}이므로 3${X} = ${3 * m} → ${X} = ${m}. 구하는 것은 ${ask} 수이다.`),
    ]) || num(`연속하는 세 ${ev ? '짝수' : '홀수'}의 합이 ${3 * m}일 때, ${ask} 수를 구하시오.`, v, `가운데 수를 ${X}라 하면 (${X} − 2) + ${X} + (${X} + 2) = ${3 * m} → ${X} = ${m} → ${ask} 수 ${v}`, '연속하는 짝수(홀수)는 2씩 차이 난다.');
  });
  // 01-02 자릿수
  add(6, '01', 2, 2, () => {
    if (chance(0.5)) {
      for (;;) { const tt = R(1, 9), u = R(0, 9), n = 10 * tt + u, s = tt + u; if (tt === u || n % s) continue; const k = n / s; if (k < 2) continue;
        const d = tt - u, bigTen = d > 0;
        return ST(() => [
      SC(`일의 자리 숫자를 ${X}라 하면 십의 자리 숫자는?`, `${X} ${d > 0 ? '+' : M} ${Math.abs(d)}`, [`${X} ${d > 0 ? M : '+'} ${Math.abs(d)}`, `${Math.abs(d)}${X}`], d > 0 ? `십의 자리 숫자가 ${d}만큼 더 크다.` : `일의 자리 숫자가 ${-d}만큼 더 크므로 십의 자리 숫자는 ${-d}만큼 작다.`),
      SC('이 두 자리 수를 식으로 쓰면?', `10(${X} ${d > 0 ? '+' : M} ${Math.abs(d)}) + ${X}`, [`(${X} ${d > 0 ? '+' : M} ${Math.abs(d)}) + ${X}`, `10${X} + (${X} ${d > 0 ? '+' : M} ${Math.abs(d)})`], '두 자리 수 = 10 × (십의 자리 숫자) + (일의 자리 숫자)'),
      SC(`각 자리 숫자의 합의 ${k}배와 같다는 것을 등식으로 쓰면?`, `10(${X} ${d > 0 ? '+' : M} ${Math.abs(d)}) + ${X} = ${k}(2${X} ${d > 0 ? '+' : M} ${Math.abs(d)})`, [`10(${X} ${d > 0 ? '+' : M} ${Math.abs(d)}) + ${X} = 2${X} ${d > 0 ? '+' : M} ${Math.abs(d)} + ${k}`, `${k}{10(${X} ${d > 0 ? '+' : M} ${Math.abs(d)}) + ${X}} = 2${X} ${d > 0 ? '+' : M} ${Math.abs(d)}`], `각 자리 숫자의 합은 2${X} ${d > 0 ? '+' : M} ${Math.abs(d)}이다.`),
      SN(`일의 자리 숫자 ${X}는?`, u, `11${X} ${d > 0 ? '+' : M} ${10 * Math.abs(d)} = ${2 * k}${X} ${d > 0 ? '+' : M} ${k * Math.abs(d)} → ${X} = ${u}. 이제 두 자리 수를 쓴다.`),
    ]) || num(`${bigTen ? '십' : '일'}의 자리 숫자가 ${bigTen ? '일' : '십'}의 자리 숫자보다 ${Math.abs(d)}만큼 큰 두 자리 자연수가 있다. 이 수는 각 자리 숫자의 합의 ${k}배와 같을 때, 이 수를 구하시오.`, n,
          `일의 자리 숫자를 ${X}라 하면 십의 자리 숫자는 ${X} ${d > 0 ? '+' : M} ${Math.abs(d)}<br>10(${X} ${d > 0 ? '+' : M} ${Math.abs(d)}) + ${X} = ${k}(2${X} ${d > 0 ? '+' : M} ${Math.abs(d)}) → ${X} = ${u} → ${n}`, '두 자리 수 = 10 × (십의 자리) + (일의 자리). 마지막에 그 수를 쓰는 것까지!',
          { v: () => n === k * (tt + u) }); }
    }
    for (;;) { const tt = R(1, 8), u = R(tt + 1, 9), s = tt + u, D = 9 * (u - tt);
      return ST(() => [
      SC(`십의 자리 숫자를 ${X}라 하면 일의 자리 숫자는?`, `${s} − ${X}`, [`${s} + ${X}`, `${X} − ${s}`], `두 숫자의 합이 ${s}이다.`),
      SC('두 숫자를 바꾼 수를 식으로 쓰면?', `10(${s} − ${X}) + ${X}`, [`10${X} + (${s} − ${X})`, `(${s} − ${X}) + ${X}`], `바꾼 수의 십의 자리에는 처음의 일의 자리 숫자 ${s} − ${X}가 온다. 처음 수는 10${X} + (${s} − ${X})이다.`),
      SN(`(바꾼 수) − (처음 수) = ${D}일 때, 십의 자리 숫자 ${X}는?`, tt, `${10 * s} − 9${X} − (9${X} + ${s}) = ${D} → 18${X} = ${9 * s - D} → ${X} = ${tt}`),
    ]) || num(`각 자리 숫자의 합이 ${s}인 두 자리 자연수가 있다. 이 수의 십의 자리 숫자와 일의 자리 숫자를 바꾼 수는 처음 수보다 ${D}만큼 클 때, 처음 수를 구하시오.`, 10 * tt + u,
        `십의 자리 숫자를 ${X}라 하면 처음 수 10${X} + (${s} − ${X}), 바꾼 수 10(${s} − ${X}) + ${X}<br>바꾼 수 − 처음 수 = ${D} → ${X} = ${tt} → 처음 수 ${10 * tt + u}`, '처음 수와 바꾼 수를 모두 식으로 쓰자.'); }
  });
  // 01-03 나이
  add(6, '01', 3, 1, () => {
    for (;;) { const S = R(5, 14), x = R(1, 12), k = R(2, 4), Fa = k * (S + x) - x; if (Fa - S < 22 || Fa > 60) continue;
      const askSon = chance(0.3);
      return ST(() => [
      SC(`${X}년 후 아버지와 아들의 나이는?`, `(${Fa} + ${X})세, (${S} + ${X})세`, [`(${Fa} + ${X})세, ${S}세`, `${Fa}${X}세, ${S}${X}세`], '두 사람 모두 똑같이 나이를 먹는다.'),
      SC(`아버지의 나이가 아들의 나이의 ${k}배라는 등식은?`, `${Fa} + ${X} = ${k}(${S} + ${X})`, [`${k}(${Fa} + ${X}) = ${S} + ${X}`, `${Fa} + ${X} = ${k * S} + ${X}`], `아들의 나이 전체에 ${k}${J(k, '을', '를')} 곱하므로 괄호가 필요하다.`),
      SC('괄호를 풀고 정리하면?', `${L([[k - 1, X]])} = ${Fa - k * S}`, [`${L([[k + 1, X]])} = ${Fa - k * S}`, `${L([[k - 1, X]])} = ${Fa + k * S}`], `${Fa} + ${X} = ${k * S} + ${k}${X}에서 ${X}가 있는 항을 한쪽으로 모은다.`),
      askSon && SN('몇 년 후일까?', x, `${X} = ${x}. 구하는 것은 그때 아들의 나이이다.`, '년 후'),
    ]) || num(`현재 아버지는 ${Fa}세, 아들은 ${S}세이다. ${askSon ? `아버지의 나이가 아들의 나이의 ${k}배가 될 때, 아들은 몇 세인지 구하시오.` : `아버지의 나이가 아들의 나이의 ${k}배가 되는 것은 몇 년 후인지 구하시오.`}`, askSon ? S + x : x,
        `${X}년 후: ${Fa} + ${X} = ${k}(${S} + ${X}) → ${X} = ${x}${askSon ? ` → 아들은 ${S} + ${x} = ${S + x}세` : ''}`, 'x년 후에는 두 사람 모두 x살씩 많아진다.' + (askSon ? ' 구하는 것이 무엇인지 확인!' : ''), { unit: askSon ? '세' : '년 후', v: () => Fa + x === k * (S + x) }); }
  });
  // 01-04 도형
  add(6, '01', 4, 1, () => {
    if (chance(0.5)) { const x = R(3, 20), d = R(1, 8), P = 2 * (2 * x + d);
      return ST(() => [
      SC(`세로의 길이를 ${X} cm라 하면 가로의 길이는?`, `(${X} + ${d}) cm`, [`(${X} − ${d}) cm`, `${d}${X} cm`], `가로가 ${d} cm 더 길다.`),
      SC('둘레의 길이로 등식을 세우면?', `2{${X} + (${X} + ${d})} = ${P}`, [`${X} + (${X} + ${d}) = ${P}`, `${X}(${X} + ${d}) = ${P}`], '둘레 = 2 × (가로 + 세로)'),
      SN(`세로의 길이 ${X}는?`, x, `4${X} + ${2 * d} = ${P} → 4${X} = ${P - 2 * d} → ${X} = ${x}. 구하는 것은 가로이다.`, 'cm'),
    ]) || num(`가로의 길이가 세로의 길이보다 ${d} cm 더 긴 직사각형의 둘레의 길이가 ${P} cm일 때, 가로의 길이를 구하시오.`, x + d, `세로를 ${X} cm라 하면 2{${X} + (${X} + ${d})} = ${P} → ${X} = ${x} → 가로 ${x + d} cm`, '세로를 x로 놓고, 마지막에 가로를 구하자.', { unit: 'cm' }); }
    const x = R(4, 14), d = R(2, 6), h = 2 * R(2, 5), S = (x + x + d) * h / 2;
    return ST(() => [
      SC(`아랫변의 길이를 ${X} cm라 하면 윗변의 길이는?`, `(${X} − ${d}) cm`, [`(${X} + ${d}) cm`, `${d}${X} cm`], `윗변이 ${d} cm 더 짧다.`),
      SC('사다리꼴의 넓이를 구하는 공식은?', '(윗변 + 아랫변) × 높이 ÷ 2', ['윗변 × 아랫변 ÷ 2', '(윗변 + 아랫변) × 높이'], '마지막에 2로 나누는 것을 잊지 말자.'),
      SN('윗변과 아랫변의 길이의 합은?', 2 * S / h, `(합) × ${h} ÷ 2 = ${S} → 합 = ${S} × 2 ÷ ${h} = ${2 * S / h}. 그래서 2${X} − ${d} = ${2 * S / h}이다.`, 'cm'),
    ]) || num(`윗변의 길이가 아랫변의 길이보다 ${d} cm 짧고 높이가 ${h} cm인 사다리꼴의 넓이가 ${S} cm²일 때, 아랫변의 길이를 구하시오.`, x + d, `아랫변을 ${X} cm라 하면 ${fr(1, 2)} × {(${X} − ${d}) + ${X}} × ${h} = ${S} → ${X} = ${x + d}`, '사다리꼴의 넓이 = (윗변 + 아랫변) × 높이 ÷ 2', { unit: 'cm' });
  });
  // 01-05 과부족
  add(6, '01', 5, 2, () => {
    const x = R(5, 15), a = R(2, 5), b = a + R(1, 2), r1 = R(1, 8), r2 = R(1, 8), total = a * x + r1;
    if (b * x - r2 !== total) { const r2b = b * x - total; if (r2b < 1) return GEN_RETRY; return mk55(x, a, b, r1, r2b); }
    return mk55(x, a, b, r1, r2);
  });
  function mk55(x, a, b, r1, r2) {
    const total = a * x + r1, askC = chance(0.4);
    return ST(() => [
      SC(`학생 수를 ${X}라 하자. ${a}개씩 주면 ${r1}개가 남을 때, 사탕의 수는?`, `${a}${X} + ${r1}`, [`${a}${X} − ${r1}`, `${a}(${X} + ${r1})`], `나누어 준 ${a}${X}개에 남은 ${r1}개를 더한다.`),
      SC(`${b}개씩 주면 ${r2}개가 모자랄 때, 사탕의 수는?`, `${b}${X} − ${r2}`, [`${b}${X} + ${r2}`, `${b}(${X} − ${r2})`], `필요한 ${b}${X}개보다 ${r2}개 적다.`),
      SC('두 식이 같다고 놓고 정리하면?', `${L([[b - a, X]])} = ${r1 + r2}`, [`${L([[a + b, X]])} = ${r1 + r2}`, `${L([[b - a, X]])} = ${Math.abs(r1 - r2)}`], `${a}${X} + ${r1} = ${b}${X} − ${r2}. 사탕의 수는 변하지 않는다.`),
      askC && SN('학생은 몇 명일까?', x, `${X} = ${x}. 구하는 것은 사탕의 수이다.`, '명'),
    ]) || num(`학생들에게 사탕을 나누어 주는데, 한 학생에게 ${a}개씩 주면 ${r1}개가 남고, ${b}개씩 주면 ${r2}개가 모자란다. ${askC ? '사탕은 모두 몇 개인지' : '학생은 몇 명인지'} 구하시오.`, askC ? total : x,
      `학생 수를 ${X}라 하면 ${a}${X} + ${r1} = ${b}${X} − ${r2} → ${X} = ${x}${askC ? ` → 사탕 ${a} × ${x} + ${r1} = ${total}개` : ''}`, '어떻게 나누어 주든 사탕 전체의 개수는 같다.' + (askC ? ' 학생 수를 구한 뒤 사탕 수까지!' : ''),
      { unit: askC ? '개' : '명', v: () => a * x + r1 === b * x - r2 });
  }
  // 01-06 증가, 감소
  add(6, '01', 6, 2, () => {
    if (chance(0.55)) { const p = pick([5, 10, 15, 20, 25]), up = chance(0.6); let Lp; do { Lp = R(4, 30) * 20; } while ((Lp * p) % 100); const now = Lp + (up ? 1 : -1) * Lp * p / 100;
      return ST(() => [
      SC(`무엇을 ${X}로 놓으면 좋을까?`, '작년 학생 수', ['올해 학생 수', '늘거나 줄어든 학생 수'], `'작년보다'라고 했으므로 작년이 기준이다.`),
      SC('올해 학생 수를 식으로 쓰면?', `${X} ${up ? '+' : M} ${fr(p, 100)}${X}`, [`${X} ${up ? M : '+'} ${fr(p, 100)}${X}`, `${X} ${up ? '+' : M} ${p}`], `작년 ${X}명의 ${p}%만큼 ${up ? '늘었다' : '줄었다'}.`),
      SN('올해 학생 수는 작년의 몇 %일까?', up ? 100 + p : 100 - p, `100 ${up ? '+' : '−'} ${p} = ${up ? 100 + p : 100 - p} (%) → ${fr(up ? 100 + p : 100 - p, 100)}${X} = ${now}`, '%'),
    ]) || num(`어느 학교의 올해 학생 수는 작년보다 ${p}% ${up ? '증가' : '감소'}하여 ${now}명이다. 작년 학생 수를 구하시오.`, Lp, `작년 학생 수를 ${X}라 하면 ${X} ${up ? '+' : M} ${fr(p, 100)}${X} = ${now} → ${X} = ${Lp}`, '증가·감소의 기준은 작년! 작년을 x로 놓자.', { unit: '명' }); }
    for (;;) { const bys = R(10, 30) * 10, gls = R(10, 30) * 10, p = pick([5, 10, 15, 20]), q = pick([5, 10, 15, 20]), up = chance(0.5);
      const dB = bys * p / 100, dG = gls * q / 100; if (!Number.isInteger(dB) || !Number.isInteger(dG)) continue;
      const ch = (up ? dB : -dB) + (up ? -dG : dG); if (!ch) continue;
      const askNow = chance(0.6), v = askNow ? bys + (up ? dB : -dB) : bys;
      return ST(() => [
      SC(`작년 남학생 수를 ${X}라 하면 작년 여학생 수는?`, `${bys + gls} − ${X}`, [`${bys + gls} + ${X}`, `${X} − ${bys + gls}`], `작년 전체 학생 수가 ${bys + gls}명이다.`),
      SC('남학생 수는 얼마나 변했을까?', `${up ? '+' : M}${fr(p, 100)}${X}`, [`${up ? M : '+'}${fr(p, 100)}${X}`, `${up ? '+' : M}${p}`], `작년 남학생의 ${p}%만큼 ${up ? '늘었다' : '줄었다'}.`),
      SC('여학생 수는 얼마나 변했을까?', `${up ? M : '+'}${fr(q, 100)}(${bys + gls} − ${X})`, [`${up ? M : '+'}${fr(q, 100)}${X}`, `${up ? '+' : M}${fr(q, 100)}(${bys + gls} − ${X})`], `두 변화를 더하면 전체 변화 ${ch > 0 ? '+' : M}${Math.abs(ch)}${J(Math.abs(ch), '이', '가')} 된다.`),
      askNow && SN('작년 남학생은 몇 명일까?', bys, `양변에 100을 곱해서 풀면 ${X} = ${bys}. 구하는 것은 올해 남학생 수이다.`, '명'),
    ]) || num(`어느 중학교의 작년 학생 수는 ${bys + gls}명이었다. 올해는 작년보다 남학생이 ${p}% ${up ? '증가' : '감소'}하고 여학생이 ${q}% ${up ? '감소' : '증가'}하여 전체 학생 수가 ${Math.abs(ch)}명 ${ch > 0 ? '늘었다' : '줄었다'}. ${askNow ? '올해' : '작년'} 남학생 수를 구하시오.`, v,
        `작년 남학생을 ${X}명이라 하면 ${up ? '' : M}${fr(p, 100)}${X} ${up ? M : '+'} ${fr(q, 100)}(${bys + gls} − ${X}) = ${N(ch)} → ${X} = ${bys}${askNow ? ` → 올해 ${bys} ${up ? '+' : M} ${dB} = ${v}명` : ''}`,
        '변화량끼리 식을 세우고, 마지막에 올해인지 작년인지 확인!', { unit: '명', v: () => (up ? 1 : -1) * bys * p / 100 + (up ? -1 : 1) * gls * q / 100 === ch }); }
  });
  // 01-07 원가, 정가
  add(6, '01', 7, 2, () => {
    if (chance(0.5)) { const p = pick([10, 20, 25, 30, 40, 50]); let C; do { C = R(10, 90) * 100; } while ((C * p) % 100);
      return ST(() => [
      SC(`원가를 ${X}원이라 하면 이익은?`, `${fr(p, 100)}${X}원`, [`${p}원`, `${p}${X}원`], `원가 ${X}원의 ${p}%이다.`),
      SC('정가는 어떻게 구할까?', '원가 + 이익', ['원가 − 이익', '원가 × 이익'], '원가에 이익을 붙인 값이 정가이다.'),
      SN('정가는 원가의 몇 %일까?', 100 + p, `100 + ${p} = ${100 + p} (%) → ${fr(100 + p, 100)}${X} = ${C + C * p / 100}`, '%'),
    ]) || num(`어떤 물건의 원가에 ${p}%의 이익을 붙여 정가를 정했더니 정가가 ${C + C * p / 100}원이었다. 이 물건의 원가를 구하시오.`, C, `원가를 ${X}원이라 하면 ${X} + ${fr(p, 100)}${X} = ${C + C * p / 100} → ${X} = ${C}`, '정가 = 원가 + 이익 = 원가 × (1 + 이익률)', { unit: '원' }); }
    for (;;) { const C = pick([1000, 2000, 2500, 4000, 5000]), q = pick([10, 20]), D = pick([100, 200, 300, 400, 500]), x = q + 100 * D / C; if (!Number.isInteger(x) || x > 60) continue;
      return ST(() => [
      SN(`실제 이익은 원가의 ${q}%이다. 몇 원일까?`, C * q / 100, `${C} × ${fr(q, 100)} = ${C * q / 100} (원)`, '원'),
      SC(`원가 ${C}원에 ${X}%의 이익을 붙인 정가는?`, `(${C} + ${C / 100}${X})원`, [`(${C} + ${X})원`, `${C}${X}원`], `${C} × ${fr(X, 100)} = ${C / 100}${X}`),
      SC('실제 이익을 식으로 쓰면?', `${C / 100}${X} − ${D}`, [`${C / 100}${X} + ${D}`, `${C} + ${C / 100}${X} − ${D}`], `이익 = 판매 가격 − 원가 = (${C} + ${C / 100}${X} − ${D}) − ${C}. 이것이 ${C * q / 100}원과 같다.`),
    ]) || num(`원가가 ${C}원인 물건에 ${X}%의 이익을 붙여 정가를 정했다가, 정가에서 ${D}원을 할인하여 팔았더니 원가의 ${q}%만큼 이익을 얻었다. ${X}의 값을 구하시오.`, x,
        `판매 가격 = ${C}(1 + ${fr(X, 100)}) − ${D}, 이익 = 판매 가격 − 원가 = ${C * q / 100} → ${C / 100}${X} − ${D} = ${C * q / 100} → ${X} = ${x}`, '이익 = 판매 가격 − 원가. 원가·정가·판매 가격을 세 줄로 정리하자.', { v: () => C * (100 + x) - 100 * D - 100 * C === C * q }); }
  });
  // 01-08 일
  add(6, '01', 8, 2, () => {
    if (chance(0.5)) { const [a, b] = pick([[3, 6], [4, 12], [6, 12], [10, 15], [12, 24], [20, 30], [5, 20], [8, 24], [9, 18], [6, 3], [12, 4], [15, 10]]), v = a * b / (a + b);
      return ST(() => [
      SC('전체 일의 양을 1이라 하면 A가 하루에 하는 양은?', fr(1, a), [String(a), fr(1, a + b)], `A는 ${a}일 걸리므로 하루에 ${fr(1, a)}씩 한다. B는 하루에 ${fr(1, b)}씩 한다.`),
      SF('둘이 함께 하면 하루에 하는 양은?', fa([1, a], [1, b]), `${fr(1, a)} + ${fr(1, b)} = ${Q(fa([1, a], [1, b]))}`),
      SC('걸리는 날수는 어떻게 구할까?', `1 ÷ ${Q(fa([1, a], [1, b]))}`, [`1 × ${Q(fa([1, a], [1, b]))}`, `${a} + ${b}`], '전체 일의 양 1을 하루에 하는 양으로 나눈다.'),
    ]) || num(`어떤 일을 혼자 하면 A는 ${a}일, B는 ${b}일이 걸린다. 이 일을 A와 B가 함께 하면 며칠 만에 끝낼 수 있는지 구하시오.`, v, `전체 일의 양을 1이라 하면 하루에 A는 ${fr(1, a)}, B는 ${fr(1, b)}<br>(${fr(1, a)} + ${fr(1, b)})${X} = 1 → ${X} = ${v}`, '전체 일의 양을 1로 놓자. 하루에 하는 양 = 1 ÷ 걸리는 날수', { unit: '일' }); }
    for (;;) { const a = pick([4, 6, 8, 10, 12]), b = pick([6, 8, 12, 15, 24]), k = R(1, 3); if (a === b) continue;
      const t = fd(fs([1, 1], [k, a]), fa([1, a], [1, b])); if (t[1] !== 1 || t[0] < 1) continue;
      return ST(() => [
      SC(`전체 일의 양을 1이라 하면 A가 먼저 ${k}일 동안 한 양은?`, fr(k, a), [String(k), fr(a, k + 1)], `A는 하루에 ${fr(1, a)}씩 하므로 ${fr(1, a)} × ${k} = ${fr(k, a)}`),
      SF('남은 일의 양은?', fs([1, 1], [k, a]), `1 − ${fr(k, a)} = ${Q(fs([1, 1], [k, a]))}`),
      SF('둘이 함께 하면 하루에 하는 양은?', fa([1, a], [1, b]), `${fr(1, a)} + ${fr(1, b)} = ${Q(fa([1, a], [1, b]))}. 남은 일의 양을 이것으로 나눈다.`),
    ]) || num(`어떤 일을 혼자 하면 A는 ${a}일, B는 ${b}일이 걸린다. 이 일을 A가 먼저 ${k}일 동안 하고, 나머지를 A와 B가 함께 하여 끝냈다. A와 B가 함께 일한 날수를 구하시오.`, t[0],
        `${fr(k, a)} + (${fr(1, a)} + ${fr(1, b)})${X} = 1 → ${X} = ${t[0]}`, '먼저 한 일의 양과 함께 한 일의 양을 더하면 1.', { unit: '일' }); }
  });
  // 02-01 속력이 바뀌는 경우
  add(6, '02', 1, 2, () => {
    for (let i = 0; i < 500; i++) {
      if (chance(0.5)) { const [v1, v2] = pick([[3, 6], [4, 6], [2, 3], [3, 5], [4, 5], [3, 4], [2, 4], [6, 9]]), L_ = R(1, 12), T = fa([L_, v1], [L_, v2]);
        if (T[0] * 60 % T[1] || fv(T) > 3 || fv(T) < 0.5) continue;
        return ST(() => [
      SC('걸린 시간을 구하는 공식은?', '거리 ÷ 속력', ['거리 × 속력', '속력 ÷ 거리'], `거리가 ${X} km이면 갈 때 ${fr(X, v1)}시간, 올 때 ${fr(X, v2)}시간이다.`),
      T[1] !== 1 && SF(`${hm(T)}은 몇 시간일까? (분수로)`, T, `60분이 1시간이므로 ${T[0] * 60 / T[1]}분 = ${Q(T)}시간`, '시간'),
      SC('걸린 시간으로 등식을 세우면?', `${fr(X, v1)} + ${fr(X, v2)} = ${Q(T)}`, [`${v1}${X} + ${v2}${X} = ${Q(T)}`, `${fr(X, v1 + v2)} = ${Q(T)}`], '갈 때 걸린 시간과 올 때 걸린 시간을 더한다.'),
      SN('분모를 없애려면 양변에 어떤 수를 곱할까?', [v1, v2, T[1]].reduce(lcm), DEN([v1, v2, T[1]])),
    ]) || num(`집에서 도서관까지 갈 때는 시속 ${v1} km로, 올 때는 같은 길을 시속 ${v2} km로 걸었더니 모두 ${hm(T)}이 걸렸다. 집에서 도서관까지의 거리를 구하시오.`, L_,
          `거리를 ${X} km라 하면 ${fr(X, v1)} + ${fr(X, v2)} = ${Q(T)}${T[1] === 1 ? '' : ` (${hm(T)} = ${Q(T)}시간)`} → ${X} = ${L_}`, '시간 = 거리 ÷ 속력. 분은 시간으로 바꿔 단위를 맞추자!', { unit: 'km', v: () => feq(fa(F(L_, v1), F(L_, v2)), T) }); }
      const [v1, v2] = pick([[4, 6], [3, 5], [2, 4], [4, 8], [5, 10], [3, 6]]), x = R(1, 8), y = R(1, 8), D = x + y, T = fa([x, v1], [y, v2]);
      if (T[0] * 60 % T[1] || fv(T) > 3) continue;
      return ST(() => [
      SC(`시속 ${v1} km로 걸은 거리를 ${X} km라 하면, 시속 ${v2} km로 걸은 거리는?`, `(${D} − ${X}) km`, [`(${D} + ${X}) km`, `${X} km`], `전체 거리가 ${D} km이다.`),
      T[1] !== 1 && SF(`${hm(T)}은 몇 시간일까? (분수로)`, T, `60분이 1시간이므로 ${T[0] * 60 / T[1]}분 = ${Q(T)}시간`, '시간'),
      SC('걸린 시간으로 등식을 세우면?', `${fr(X, v1)} + ${fr(`${D} − ${X}`, v2)} = ${Q(T)}`, [`${fr(X, v1)} + ${fr(X, v2)} = ${Q(T)}`, `${v1}${X} + ${v2}(${D} − ${X}) = ${Q(T)}`], '시간 = 거리 ÷ 속력. 두 구간의 시간을 더한다.'),
    ]) || num(`A 지점에서 ${D} km 떨어진 B 지점까지 가는데, 처음에는 시속 ${v1} km로 걷다가 도중에 시속 ${v2} km로 걸어 모두 ${hm(T)}이 걸렸다. 시속 ${v1} km로 걸은 거리를 구하시오.`, x,
        `시속 ${v1} km로 걸은 거리를 ${X} km라 하면 ${fr(X, v1)} + ${fr(`${D} − ${X}`, v2)} = ${Q(T)} → ${X} = ${x}`, '두 구간의 시간을 더하면 전체 시간. 표로 정리하자.', { unit: 'km', v: () => feq(fa(F(x, v1), F(D - x, v2)), T) });
    }
  });
  // 02-02 시간 차를 두고 출발하는 경우
  add(6, '02', 2, 2, () => {
    const t = R(0, 2);
    if (t === 0) { for (;;) { const v1 = pick([40, 50, 60, 70, 80]), v2 = v1 + pick([20, 30, 40, 50, 60]), k = pick([5, 6, 8, 10, 12, 15]); if ((v1 * k) % (v2 - v1)) continue; const x = v1 * k / (v2 - v1); if (x > 40) continue;
      return ST(() => [
      SC('형이 동생을 만날 때, 집에서부터 간 거리는?', '두 사람이 같다', ['형이 더 길다', '동생이 더 길다'], '같은 곳에서 출발해 같은 곳에서 만난다.'),
      SC(`형이 출발한 지 ${X}분 후에 만난다면, 동생이 걸은 시간은?`, `(${X} + ${k})분`, [`${X}분`, `(${X} − ${k})분`], `동생은 ${k}분 먼저 출발했다.`),
      SC('간 거리로 등식을 세우면?', `${v2}${X} = ${v1}(${X} + ${k})`, [`${v2}(${X} + ${k}) = ${v1}${X}`, `${v2}${X} = ${v1}${X} + ${k}`], '거리 = 속력 × 시간. 형이 간 거리 = 동생이 간 거리'),
    ]) || num(`동생이 집을 출발한 지 ${k}분 후에 형이 같은 길로 동생을 따라 나섰다. 동생은 분속 ${v1} m, 형은 분속 ${v2} m로 걸을 때, 형이 출발한 지 몇 분 후에 동생을 만나는지 구하시오.`, x,
        `형이 출발한 지 ${X}분 후: ${v2}${X} = ${v1}(${X} + ${k}) → ${X} = ${x}`, '만날 때까지 두 사람이 간 거리는 같다. 동생은 k분 더 걸었다!', { unit: '분', v: () => v2 * x === v1 * (x + k) }); } }
    if (t === 1) { for (;;) { const v1 = pick([3, 4, 5]), v2 = v1 + pick([1, 2, 3]), km = pick([10, 15, 20, 30]), h = F(v1 * km, 60 * (v2 - v1)), m = h[0] * 60 / h[1]; if (!Number.isInteger(m)) continue;
      return ST(() => [
      SF(`${km}분은 몇 시간일까? (분수로)`, [km, 60], `${km} ÷ 60 = ${Q([km, 60])}. 속력이 시속이므로 시간으로 바꾼다.`, '시간'),
      SC(`형이 출발한 지 ${X}시간 후에 만난다면 등식은?`, `${v2}${X} = ${v1}(${X} + ${Q([km, 60])})`, [`${v2}(${X} + ${Q([km, 60])}) = ${v1}${X}`, `${v2}${X} = ${v1}(${X} + ${km})`], '두 사람이 간 거리는 같고, 동생이 더 오래 걸었다.'),
      SF(`${X}의 값은?`, h, `${L([[v2 - v1, X]])} = ${Q(fm([v1, 1], [km, 60]))} → ${X} = ${Q(h)} (시간). 이제 분으로 바꾼다.`, '시간'),
    ]) || num(`동생이 시속 ${v1} km로 집을 출발한 지 ${km}분 후에 형이 같은 길을 시속 ${v2} km로 따라갔다. 형이 출발한 지 몇 분 후에 동생을 만나는지 구하시오.`, m,
        `${km}분 = ${Q([km, 60])}시간. 형이 출발한 지 ${X}시간 후: ${v2}${X} = ${v1}(${X} + ${Q([km, 60])}) → ${X} = ${Q(h)}시간 = ${m}분`, '속력이 시속이면 시간도 "시간" 단위로! 마지막에 분으로 바꾸자.', { unit: '분' }); } }
    for (;;) { const v1 = pick([50, 60, 70, 80]), v2 = pick([40, 60, 90, 100, 120]), Lk = (v1 + v2) * R(4, 12);
      return ST(() => [
      SC('반대 방향으로 걸어 처음 만날 때, 두 사람이 걸은 거리의 합은?', '호수의 둘레와 같다', ['호수의 둘레의 2배이다', '0이다'], '두 사람이 걸은 길을 이으면 딱 한 바퀴가 된다.'),
      SN('두 사람이 1분 동안 걷는 거리의 합은?', v1 + v2, `${v1} + ${v2} = ${v1 + v2} (m). ${X}분 동안 ${v1 + v2}${X} m를 걷는다.`, 'm'),
    ]) || num(`둘레의 길이가 ${Lk} m인 호수의 둘레를 A는 분속 ${v1} m, B는 분속 ${v2} m로 같은 지점에서 동시에 출발하여 서로 반대 방향으로 걸었다. 두 사람이 처음으로 만나는 것은 출발한 지 몇 분 후인지 구하시오.`, Lk / (v1 + v2),
        `${X}분 후 두 사람이 걸은 거리의 합 = 둘레 → ${v1}${X} + ${v2}${X} = ${Lk} → ${X} = ${Lk / (v1 + v2)}`, '반대 방향으로 돌면 두 사람이 걸은 거리의 합이 둘레가 될 때 만난다.', { unit: '분' }); }
  });
  // 02-03 물을 넣거나 증발시키는 경우
  add(6, '02', 3, 2, () => {
    for (let i = 0; i < 400; i++) {
      const t = R(0, 2), p = pick([4, 5, 6, 8, 10, 12, 15, 20]), W = pick([100, 150, 200, 300, 400, 500, 600]), salt = p * W / 100; if (!Number.isInteger(salt)) continue;
      if (t === 0) { const q = pick([2, 3, 4, 5, 6, 8, 10].filter(z => z < p)), x = W * (p - q) / q; if (!Number.isInteger(x) || !x) continue;
        return ST(() => [
      SN('처음 소금물에 들어 있는 소금은 몇 g일까?', salt, `${fr(p, 100)} × ${W} = ${salt} (g)`, 'g'),
      SC('물을 더 넣으면 소금의 양은?', '그대로이다', ['늘어난다', '줄어든다'], '물만 늘어나고 소금은 변하지 않는다.'),
      SN(`소금 ${salt} g으로 ${q}%가 되려면 소금물은 모두 몇 g이어야 할까?`, W + x, `${fr(q, 100)} × (소금물) = ${salt} → 소금물 = ${salt} × 100 ÷ ${q} = ${W + x} (g). 처음 ${W} g에서 얼마나 늘었는지 구한다.`, 'g'),
    ]) || num(`${p}%의 소금물 ${W} g에 물을 더 넣어 ${q}%의 소금물을 만들려고 한다. 더 넣어야 하는 물의 양을 구하시오.`, x, `소금의 양은 그대로: ${salt} = ${fr(q, 100)}(${W} + ${X}) → ${X} = ${x}`, '물을 넣어도 소금의 양은 변하지 않는다!', { unit: 'g', v: () => salt * 100 === q * (W + x) }); }
      if (t === 1) { const q = pick([6, 8, 10, 12, 15, 16, 20, 24, 25].filter(z => z > p)), x = W * (q - p) / q; if (!Number.isInteger(x) || x <= 0 || x >= W) continue;
        return ST(() => [
      SN('처음 소금물에 들어 있는 소금은 몇 g일까?', salt, `${fr(p, 100)} × ${W} = ${salt} (g)`, 'g'),
      SC('물을 증발시키면 소금의 양은?', '그대로이다', ['늘어난다', '줄어든다'], '물만 날아가고 소금은 그대로 남는다.'),
      SN(`소금 ${salt} g으로 ${q}%가 되려면 소금물은 몇 g이어야 할까?`, W - x, `${fr(q, 100)} × (소금물) = ${salt} → 소금물 = ${salt} × 100 ÷ ${q} = ${W - x} (g). 처음 ${W} g에서 얼마나 줄었는지 구한다.`, 'g'),
    ]) || num(`${p}%의 소금물 ${W} g에서 물을 증발시켜 ${q}%의 소금물을 만들려고 한다. 증발시켜야 하는 물의 양을 구하시오.`, x, `소금의 양은 그대로: ${salt} = ${fr(q, 100)}(${W} − ${X}) → ${X} = ${x}`, '증발시켜도 소금의 양은 그대로다. 소금물의 양만 줄어든다.', { unit: 'g', v: () => salt * 100 === q * (W - x) }); }
      const q = pick([10, 12, 15, 20, 25].filter(z => z > p)), x = W * (q - p) / (100 - q); if (!Number.isInteger(x) || !x) continue;
      return ST(() => [
      SN('처음 소금물에 들어 있는 소금은 몇 g일까?', salt, `${fr(p, 100)} × ${W} = ${salt} (g)`, 'g'),
      SC(`소금 ${X} g을 더 넣으면?`, `소금 (${salt} + ${X}) g, 소금물 (${W} + ${X}) g`, [`소금 (${salt} + ${X}) g, 소금물 ${W} g`, `소금 ${salt} g, 소금물 (${W} + ${X}) g`], '소금이 늘어난 만큼 소금물 전체도 늘어난다.'),
      SC('소금의 양으로 등식을 세우면?', `${salt} + ${X} = ${fr(q, 100)}(${W} + ${X})`, [`${salt} + ${X} = ${fr(q, 100)} × ${W}`, `${salt} = ${fr(q, 100)}(${W} + ${X})`], '소금의 양 = 농도 ÷ 100 × 소금물의 양. 양변에 100을 곱하면 쉽다.'),
    ]) || num(`${p}%의 소금물 ${W} g에 소금을 더 넣어 ${q}%의 소금물을 만들려고 한다. 더 넣어야 하는 소금의 양을 구하시오.`, x, `${salt} + ${X} = ${fr(q, 100)}(${W} + ${X}) → ${X} = ${x}`, '소금을 넣으면 소금의 양과 소금물의 양이 모두 늘어난다.', { unit: 'g', v: () => (salt + x) * 100 === q * (W + x) });
    }
  });
  // 02-04 농도가 다른 두 소금물을 섞는 경우
  add(6, '02', 4, 2, () => {
    for (let i = 0; i < 400; i++) {
      if (chance(0.5)) { const p1 = pick([3, 4, 5, 6, 8]), p2 = pick([10, 12, 15, 20]), q = R(p1 + 1, p2 - 1), W1 = pick([100, 200, 300, 400]), x = W1 * (q - p1) / (p2 - q); if (!Number.isInteger(x) || x % 10) continue;
        return ST(() => [
      SN(`${p1}%의 소금물 ${W1} g에 들어 있는 소금은 몇 g일까?`, p1 * W1 / 100, `${fr(p1, 100)} × ${W1} = ${p1 * W1 / 100} (g)`, 'g'),
      SC('섞기 전과 섞은 후에 변하지 않는 것은?', '소금의 양의 합', ['농도의 합', '두 소금물의 농도의 평균'], '소금은 없어지지 않는다. 농도끼리 더하면 안 된다.'),
      SC(`${p2}%의 소금물을 ${X} g 섞으면, 섞은 후 소금의 양은?`, `${fr(q, 100)}(${W1} + ${X})`, [`${fr(q, 100)}${X}`, `${fr(q, 100)} × ${W1}`], `소금물이 모두 (${W1} + ${X}) g이다. 그래서 ${p1 * W1 / 100} + ${fr(p2, 100)}${X} = ${fr(q, 100)}(${W1} + ${X})`),
    ]) || num(`${p1}%의 소금물 ${W1} g에 ${p2}%의 소금물을 섞어 ${q}%의 소금물을 만들려고 한다. ${p2}%의 소금물을 몇 g 섞어야 하는지 구하시오.`, x,
          `${fr(p1, 100)} × ${W1} + ${fr(p2, 100)}${X} = ${fr(q, 100)}(${W1} + ${X}) → ${X} = ${x}`, '섞기 전 소금의 양의 합 = 섞은 후 소금의 양. 농도끼리 더하면 안 된다!', { unit: 'g', v: () => p1 * W1 + p2 * x === q * (W1 + x) }); }
      const p1 = pick([4, 5, 6, 8]), p2 = pick([10, 12, 14, 15, 20]), q = R(p1 + 1, p2 - 1), T = pick([300, 400, 500, 600]), x = T * (p2 - q) / (p2 - p1); if (!Number.isInteger(x) || x % 10) continue;
      return ST(() => [
      SC(`${p1}%의 소금물을 ${X} g이라 하면 ${p2}%의 소금물은?`, `(${T} − ${X}) g`, [`(${T} + ${X}) g`, `${X} g`], `섞어서 모두 ${T} g이 된다.`),
      SN(`${q}%의 소금물 ${T} g에 들어 있는 소금은 몇 g일까?`, q * T / 100, `${fr(q, 100)} × ${T} = ${q * T / 100} (g)`, 'g'),
      SC('소금의 양으로 등식을 세우면?', `${fr(p1, 100)}${X} + ${fr(p2, 100)}(${T} − ${X}) = ${q * T / 100}`, [`${fr(p1, 100)}${X} + ${fr(p2, 100)}${X} = ${q * T / 100}`, `${fr(p1 + p2, 100)} × ${T} = ${q * T / 100}`], '두 소금물에 든 소금을 더하면 섞은 소금물의 소금이 된다.'),
    ]) || num(`${p1}%의 소금물과 ${p2}%의 소금물을 섞어 ${q}%의 소금물 ${T} g을 만들려고 한다. ${p1}%의 소금물은 몇 g 섞어야 하는지 구하시오.`, x,
        `${p1}% 소금물을 ${X} g이라 하면 ${fr(p1, 100)}${X} + ${fr(p2, 100)}(${T} − ${X}) = ${fr(q, 100)} × ${T} → ${X} = ${x}`, '두 소금물의 양을 x와 (전체 − x)로 놓고 소금의 양으로 식을 세우자.', { unit: 'g', v: () => p1 * x + p2 * (T - x) === q * T });
    }
  });

  // ════════════════ Ⅳ-1 좌표와 그래프 (mid 7) ════════════════
  const QUADS = ['제1사분면', '제2사분면', '제3사분면', '제4사분면', '어느 사분면에도 속하지 않는다'];
  const quadOf = (x, y) => (x && y ? (x > 0 ? (y > 0 ? 1 : 4) : (y > 0 ? 2 : 3)) : 0);
  const sgnS = v => (v > 0 ? '+' : v < 0 ? M : '0');
  const pt = (x, y) => `(${N(x)}, ${N(y)})`;
  // 01-01 순서쌍
  add(7, '01', 1, 1, () => {
    const t = R(0, 2);
    if (t === 0) { const s = R(3, 11), ps = range(1, 6).filter(a => s - a >= 1 && s - a <= 6);
      return ST(() => [
      SC('주사위 눈의 수가 될 수 있는 것은?', '1부터 6까지의 자연수', ['0부터 6까지의 정수', '모든 자연수'], '주사위에는 1부터 6까지만 있다.'),
      SN(`${A}가 될 수 있는 가장 작은 수는?`, ps[0], ps[0] === 1 ? `${A} = 1이면 ${B} = ${s - 1}이므로 될 수 있다.` : `${B}는 6까지이므로 ${A}는 ${s} − 6 = ${s - 6}보다 작을 수 없다.`),
      SN(`${A}가 될 수 있는 가장 큰 수는?`, ps[ps.length - 1], `${A} = ${ps[ps.length - 1]}이면 ${B} = ${s - ps[ps.length - 1]}이다. 이제 ${A} = ${ps[0]}부터 ${ps[ps.length - 1]}까지 차례로 센다.`),
    ]) || num(`서로 다른 두 주사위를 던져 나온 눈의 수를 각각 ${A}, ${B}라 할 때, ${A} + ${B} = ${s}인 순서쌍 (${A}, ${B})는 모두 몇 개인지 구하시오.`, ps.length, `${ps.map(a => `(${a}, ${s - a})`).join(', ')} → ${ps.length}개`, '(1, 2)와 (2, 1)은 서로 다른 순서쌍이다!', { unit: '개' }); }
    if (t === 1) { const k = pick([2, 3]), n = R(9, 20), ls = range(1, 20).filter(y => n - k * y >= 1);
      return ST(() => [
      SN(`${Y} = 1일 때 ${X}의 값은?`, n - k, `${X} + ${k} × 1 = ${n} → ${X} = ${n - k}. 순서쌍 (${n - k}, 1)`),
      SN(`${Y} = 2일 때 ${X}의 값은?`, n - 2 * k, `${X} + ${k} × 2 = ${n} → ${X} = ${n - 2 * k}. ${Y}가 1 커질 때마다 ${X}는 ${k}씩 작아진다.`),
      SC(`${Y} = ${ls.length + 1}이면 ${X} = ${N(n - k * (ls.length + 1))}이다. 이 순서쌍도 세어야 할까?`, '세지 않는다', ['세어야 한다'], `${X}는 자연수여야 한다. 0과 음수는 자연수가 아니다.`),
    ]) || num(`${X}, ${Y}가 자연수일 때, ${X} + ${k}${Y} = ${n}${J(n, '을', '를')} 만족시키는 순서쌍 (${X}, ${Y})는 모두 몇 개인지 구하시오.`, ls.length, `${ls.map(y => `(${n - k * y}, ${y})`).join(', ')} → ${ls.length}개`, 'y에 1부터 차례로 넣어 x가 자연수인지 확인하자.', { unit: '개' }); }
    const n = pick([12, 18, 20, 24, 30, 36]), d = divisors(n);
    return ST(() => [
      SC(`${X}가 될 수 있는 수는 ${n}의 무엇일까?`, '약수', ['배수', '소인수'], `${X} × ${Y} = ${n}이므로 ${X}는 ${n}${J(n, '을', '를')} 나누어떨어지게 하는 수이다.`),
      SN(`${X} = 2일 때 ${Y}의 값은?`, n / 2, `${n} ÷ 2 = ${n / 2} → 순서쌍 (2, ${n / 2})`),
      OX(`(2, ${n / 2})${J(n / 2, '과', '와')} (${n / 2}, 2)는 같은 순서쌍이다.`, false, '순서쌍은 순서가 다르면 서로 다르다. 둘 다 세어야 한다.'),
    ]) || num(`${X}, ${Y}가 자연수일 때, ${X}${Y} = ${n}${J(n, '을', '를')} 만족시키는 순서쌍 (${X}, ${Y})는 모두 몇 개인지 구하시오.`, d.length, `${d.map(a => `(${a}, ${n / a})`).join(', ')} → ${d.length}개`, '약수를 짝으로 찾자. (2, 6)과 (6, 2)는 다른 순서쌍!', { unit: '개' });
  });
  // 01-02 좌표평면 위의 점의 좌표
  add(7, '01', 2, 1, () => {
    const pts = [], labs = ['A', 'B', 'C', 'D']; let axis = chance(0.4);
    while (pts.length < 4) { const x = R(-4, 4), y = R(-4, 4); if (!x && !y) continue; if ((!x || !y) && !axis) continue; if (!x || !y) axis = false; if (pts.some(p => p.x === x && p.y === y)) continue; pts.push({ x, y, lab: labs[pts.length] }); }
    const p = pick(pts);
    return ST(() => [
      SC('점의 좌표는 어떤 순서로 쓸까?', `(${X}좌표, ${Y}좌표)`, [`(${Y}좌표, ${X}좌표)`], '가로 위치가 먼저, 세로 위치가 나중이다.'),
      SN(`점 ${p.lab}의 ${X}좌표는? (${X}축의 눈금을 읽자.)`, p.x, p.x === 0 ? `점 ${p.lab}는 ${Y}축 위에 있으므로 ${X}좌표가 0이다.` : `원점에서 ${p.x > 0 ? '오른쪽' : '왼쪽'}으로 ${Math.abs(p.x)}칸이다.`),
      SN(`점 ${p.lab}의 ${Y}좌표는? (${Y}축의 눈금을 읽자.)`, p.y, p.y === 0 ? `점 ${p.lab}는 ${X}축 위에 있으므로 ${Y}좌표가 0이다.` : `원점에서 ${p.y > 0 ? '위로' : '아래로'} ${Math.abs(p.y)}칸이다.`),
    ]) || prq(`좌표평면 위의 점 ${p.lab}의 좌표를 구하시오.${svgPL(-5, 5, { pts })}`, [p.x, p.y], `점 ${p.lab}에서 ${X}축 눈금 ${N(p.x)}, ${Y}축 눈금 ${N(p.y)} → ${p.lab}${pt(p.x, p.y)}`, 'x좌표 먼저, y좌표 나중에! (x, y) 순서를 지키자.');
  });
  // 01-03 x축 또는 y축 위의 점의 좌표
  add(7, '01', 3, 1, () => {
    const t = R(0, 2), k = RS(1, 9);
    if (t === 0) return ST(() => [
      SN(`${X}축 위에 있는 점의 ${Y}좌표는 항상 얼마일까?`, 0, `${X}축은 위로도 아래로도 가지 않은 곳이다.`),
      SC(`${X}좌표 ${N(k)}${J(k, '은', '는')} 순서쌍의 어느 자리에 쓸까?`, '앞자리', ['뒷자리'], `순서쌍은 (${X}좌표, ${Y}좌표)이다.`),
    ]) || prq(`${X}축 위에 있고, ${X}좌표가 ${N(k)}인 점의 좌표를 구하시오.`, [k, 0], `${X}축 위의 점은 ${Y}좌표가 0 → ${pt(k, 0)}`, 'x축 위의 점은 y좌표가 0, y축 위의 점은 x좌표가 0이다.');
    if (t === 1) return ST(() => [
      SN(`${Y}축 위에 있는 점의 ${X}좌표는 항상 얼마일까?`, 0, `${Y}축은 왼쪽으로도 오른쪽으로도 가지 않은 곳이다.`),
      SC(`${Y}좌표 ${N(k)}${J(k, '은', '는')} 순서쌍의 어느 자리에 쓸까?`, '뒷자리', ['앞자리'], `순서쌍은 (${X}좌표, ${Y}좌표)이다.`),
    ]) || prq(`${Y}축 위에 있고, ${Y}좌표가 ${N(k)}인 점의 좌표를 구하시오.`, [0, k], `${Y}축 위의 점은 ${X}좌표가 0 → ${pt(0, k)}`, 'x축 위의 점은 y좌표가 0, y축 위의 점은 x좌표가 0이다.');
    const onY = chance(0.5), r = onY ? pt(0, k) : pt(k, 0);
    return ST(() => [
      SN(`${onY ? Y : X}축 위에 있는 점은 ${onY ? X : Y}좌표가 항상 얼마일까?`, 0, onY ? `${Y}축은 왼쪽으로도 오른쪽으로도 가지 않은 곳이다.` : `${X}축은 위로도 아래로도 가지 않은 곳이다.`),
      SC('그럼 순서쌍에서 0이 있어야 하는 자리는?', onY ? '앞자리' : '뒷자리', [onY ? '뒷자리' : '앞자리'], `순서쌍은 (${X}좌표, ${Y}좌표)이고, 0이 되는 것은 ${onY ? X : Y}좌표이다.`),
    ]) || cho(`다음 중 ${onY ? Y : X}축 위에 있는 점은?`, r, [onY ? pt(k, 0) : pt(0, k), pt(k, k), pt(-k, k), pt(k, -k)], `${onY ? `${Y}축 위 → ${X}좌표가 0` : `${X}축 위 → ${Y}좌표가 0`}`, 'x축 위의 점은 y좌표가 0이다. 이름이 반대라 헷갈리기 쉽다!');
  });
  // 01-04 x축 또는 y축 위의 점
  add(7, '01', 4, 2, () => {
    if (chance(0.6)) {
      const onY = chance(0.5), k = RS(1, 4), a0 = RS(1, 6), r = -k * a0, other = [RS(1, 3), RS(1, 6)];
      const zero = lin(k, r, A), oth = lin(other[0], other[1], A);
      return ST(() => [
      SC(`${onY ? Y : X}축 위에 있는 점에서 0이 되는 것은?`, `${onY ? X : Y}좌표`, [`${onY ? Y : X}좌표`], onY ? `${Y}축은 왼쪽으로도 오른쪽으로도 가지 않은 곳이다.` : `${X}축은 위로도 아래로도 가지 않은 곳이다.`),
      SC('그럼 풀어야 할 방정식은?', `${zero} = 0`, [`${oth} = 0`, `${zero} = ${oth}`, `${zero} = 1`], `순서쌍의 ${onY ? '앞' : '뒷'}자리가 ${onY ? X : Y}좌표이다.`),
      k !== 1 && SN(`상수항을 이항하면 ${lin(k, 0, A)}의 값은?`, -r, `${lin(k, 0, A)} = ${N(-r)}`),
    ]) || num(`점 (${onY ? zero : oth}, ${onY ? oth : zero})${onY ? J(other[1], '이', '가') : J(r, '이', '가')} ${onY ? Y : X}축 위에 있을 때, ${A}의 값을 구하시오.`, a0,
        `${onY ? Y : X}축 위의 점은 ${onY ? X : Y}좌표가 0 → ${zero} = 0 → ${A} = ${N(a0)}`, 'y축 위 → x좌표 = 0, x축 위 → y좌표 = 0. 0이 되는 쪽을 고르자.', { v: () => k * a0 + r === 0 });
    }
    const a0 = RS(1, 5), b0 = RS(1, 5), k1 = RS(1, 3), k2 = RS(1, 3);
    return ST(() => [
      SC(`${Y}축 위의 점과 ${X}축 위의 점에서 0이 되는 것을 차례로 쓰면?`, `${X}좌표, ${Y}좌표`, [`${Y}좌표, ${X}좌표`], `${Y}축 위 → ${X}좌표가 0, ${X}축 위 → ${Y}좌표가 0`),
      SN(`첫째 점에서 ${lin(k1, -k1 * a0, A)} = 0이다. ${A}의 값은?`, a0, `${k1 === 1 ? '' : `${lin(k1, 0, A)} = ${N(k1 * a0)} → `}${A} = ${N(a0)}`),
      SN(`둘째 점에서 ${lin(k2, -k2 * b0, B)} = 0이다. ${B}의 값은?`, b0, `${k2 === 1 ? '' : `${lin(k2, 0, B)} = ${N(k2 * b0)} → `}${B} = ${N(b0)}. 이제 ${A} + ${B}를 구한다.`),
    ]) || num(`점 (${lin(k1, -k1 * a0, A)}, ${lin(1, 3, A)})이 ${Y}축 위에 있고, 점 (${lin(1, 2, B)}, ${lin(k2, -k2 * b0, B)})${J(k2 * b0, '이', '가')} ${X}축 위에 있을 때, ${A} + ${B}의 값을 구하시오.`, a0 + b0,
      `${Y}축 위 → ${lin(k1, -k1 * a0, A)} = 0 → ${A} = ${N(a0)}<br>${X}축 위 → ${lin(k2, -k2 * b0, B)} = 0 → ${B} = ${N(b0)}`, '두 점을 따로 생각하자.');
  });
  // 01-05 좌표평면 위의 도형의 넓이
  add(7, '01', 5, 1, () => {
    let x1, y1, x2, y2; do { x1 = R(-4, 2); x2 = R(x1 + 2, 5); y1 = R(-4, 2); y2 = R(y1 + 2, 5); } while (((x2 - x1) * (y2 - y1)) % 2);
    const S = (x2 - x1) * (y2 - y1) / 2, fig = chance(0.55);
    const pts = [{ x: x1, y: y2, lab: 'A' }, { x: x1, y: y1, lab: 'B' }, { x: x2, y: y1, lab: 'C' }];
    return ST(() => [
      SN(`변 AB는 세로 방향이다. AB의 길이는?`, y2 - y1, `${Y}좌표의 차 → ${N(y2)} − ${PN(y1)} = ${y2 - y1}`),
      SN(`변 BC는 가로 방향이다. BC의 길이는?`, x2 - x1, `${X}좌표의 차 → ${N(x2)} − ${PN(x1)} = ${x2 - x1}`),
      SC('삼각형의 넓이를 구하는 식은?', `${fr(1, 2)} × ${x2 - x1} × ${y2 - y1}`, [`${x2 - x1} × ${y2 - y1}`, `${fr(1, 2)} × (${x2 - x1} + ${y2 - y1})`], '삼각형의 넓이는 (밑변) × (높이)의 절반이다.'),
    ]) || num(`세 점 A${pt(x1, y2)}, B${pt(x1, y1)}, C${pt(x2, y1)}${J(y1, '을', '를')} 꼭짓점으로 하는 삼각형 ABC의 넓이를 구하시오.${fig ? svgPL(-5, 5, { pts, poly: [[x1, y2], [x1, y1], [x2, y1]] }) : ''}`, S,
      `AB = ${N(y2)} − ${PN(y1)} = ${y2 - y1}, BC = ${N(x2)} − ${PN(x1)} = ${x2 - x1} → ${fr(1, 2)} × ${x2 - x1} × ${y2 - y1} = ${S}`, '좌표평면에 점을 찍고, 변의 길이는 좌표의 차로 구하자.');
  });
  add(7, '01', 5, 2, () => {
    let x1, x2, y1, y2; do { x1 = R(-5, 1); x2 = R(x1 + 2, 5); y1 = R(-5, 1); y2 = R(y1 + 2, 5); } while (!(x1 < 0 && x2 > 0) && chance(0.5));
    const S = (x2 - x1) * (y2 - y1);
    return ST(() => [
      x1 < 0 && SC('가로의 길이를 구하는 식은?', `${N(x2)} − ${PN(x1)}`, [`${N(x2)} − ${-x1}`, `${PN(x1)} − ${PN(x2)}`], '오른쪽 좌표에서 왼쪽 좌표를 뺀다. 음수는 괄호를 꼭 쓴다.'),
      SN('가로의 길이는?', x2 - x1, `${N(x2)} − ${PN(x1)} = ${x2 - x1}`),
      SN('세로의 길이는?', y2 - y1, `${Y}좌표의 차 → ${N(y2)} − ${PN(y1)} = ${y2 - y1}`),
    ]) || num(`네 점 A${pt(x1, y2)}, B${pt(x1, y1)}, C${pt(x2, y1)}, D${pt(x2, y2)}${J(y2, '을', '를')} 꼭짓점으로 하는 사각형 ABCD의 넓이를 구하시오.`, S,
      `가로 ${N(x2)} − ${PN(x1)} = ${x2 - x1}, 세로 ${N(y2)} − ${PN(y1)} = ${y2 - y1} → ${S}`, '직사각형이다. 음수 좌표의 차를 조심!');
  });
  // 01-06 사분면
  add(7, '01', 6, 1, () => {
    let x, y; if (chance(0.2)) { if (chance(0.5)) { x = 0; y = RS(1, 7); } else { x = RS(1, 7); y = 0; } } else { x = RS(1, 7); y = RS(1, 7); }
    const qd = quadOf(x, y), r = QUADS[qd ? qd - 1 : 4];
    return ST(() => [
      SC(`${X}좌표와 ${Y}좌표의 부호를 차례로 쓰면?`, `(${sgnS(x)}, ${sgnS(y)})`, [`(${sgnS(y)}, ${sgnS(x)})`, `(${sgnS(-x)}, ${sgnS(-y)})`, `(${sgnS(-x)}, ${sgnS(y)})`, `(${sgnS(x)}, ${sgnS(-y)})`], '부호만 보면 된다. 0은 부호가 없다.'),
      qd ? SC('원점에서 보면 이 점은 어느 쪽에 있을까?', ['오른쪽 위', '왼쪽 위', '왼쪽 아래', '오른쪽 아래'][qd - 1], ['왼쪽 위', '오른쪽 아래', '왼쪽 아래', '오른쪽 위'], '오른쪽 위가 제1사분면이고, 시계 반대 방향으로 제2, 3, 4사분면이다.') : SC(`${x ? Y : X}좌표가 0이면 이 점은 어디에 있을까?`, `${x ? X : Y}축 위`, [`${x ? Y : X}축 위`, '원점'], '축 위의 점은 사분면 안에 들어가지 않는다.'),
    ]) || cho(`점 ${pt(x, y)}${J(y, '은', '는')} 어느 사분면 위의 점인가?`, r, [], `(${sgnS(x)}, ${sgnS(y)}) → ${r}`, '(+, +) 제1, (−, +) 제2, (−, −) 제3, (+, −) 제4. 축 위의 점은 어느 사분면에도 속하지 않는다.', { fixed: QUADS });
  });
  add(7, '01', 6, 2, () => {
    const qd = R(1, 4), items = []; let ok = 0;
    while (items.length < 5) { let x = RS(1, 7), y = RS(1, 7); if (chance(0.15)) x = 0; const q = quadOf(x, y), good = q === qd; if (good && ok >= 3) continue; if (!good && items.length - ok >= 3) continue; if (items.some(i => i[0] === pt(x, y))) continue; if (good) ok++; items.push([pt(x, y), good]); }
    if (!ok) return GEN_RETRY;
    return ST(() => [
      SC(`제${qd}사분면 위의 점의 부호는?`, `(${['+, +', '−, +', '−, −', '+, −'][qd - 1]})`, ['(+, −)', '(−, +)', '(−, −)', '(+, +)'], `제${qd}사분면은 원점의 ${['오른쪽 위', '왼쪽 위', '왼쪽 아래', '오른쪽 아래'][qd - 1]}이다.`),
      ...items.filter(i => !i[1]).slice(0, 1).map(i => { const [u, w] = i[0].replace(/−/g, '-').match(/-?\d+/g).map(Number); return OX(`점 ${i[0]}${J(w, '은', '는')} 제${qd}사분면 위의 점이다.`, false, u ? `부호가 (${sgnS(u)}, ${sgnS(w)})이므로 제${quadOf(u, w)}사분면 위의 점이다.` : `${X}좌표가 0이므로 ${Y}축 위의 점이다. 어느 사분면에도 속하지 않는다.`); }),
    ]) || mul(`다음 중 <b>제${qd}사분면</b> 위의 점을 모두 고르시오.`, items, `제${qd}사분면: (${['+, +', '−, +', '−, −', '+, −'][qd - 1]})`, '부호만 보자. 0이 있으면 축 위의 점!');
  });
  // 01-07 점 (a, b)가 속한 사분면이 주어진 경우
  add(7, '01', 7, 2, () => {
    const qd = R(1, 4), sa = qd === 1 || qd === 4 ? 1 : -1, sb = qd <= 2 ? 1 : -1;
    const EX = [[A, sa], [B, sb], [`${M}${A}`, -sa], [`${M}${B}`, -sb], [`${A}${B}`, sa * sb], [`${M}${A}${B}`, -sa * sb], [fr(A, B), sa * sb], [`${A} − ${B}`, sa !== sb ? sa : 0], [`${B} − ${A}`, sa !== sb ? sb : 0], [`${A} + ${B}`, sa === sb ? sa : 0], [sup(A, 2), 1]];
    const ok = EX.filter(e => e[1]), e1_ = pick(ok), e2_ = pick(ok.filter(e => e !== e1_));
    const q2 = quadOf(e1_[1], e2_[1]), direct = chance(0.4);
    const cond = direct ? `${A} ${sa > 0 ? '&gt;' : '&lt;'} 0, ${B} ${sb > 0 ? '&gt;' : '&lt;'} 0일 때` : `점 (${A}, ${B})가 제${qd}사분면 위의 점일 때`;
    return ST(() => [
      ...(why => [!direct && SC(`점 (${A}, ${B})가 제${qd}사분면 위에 있으면 ${A}, ${B}의 부호는?`, `(${sgn(sa)}, ${sgn(sb)})`, [`(${sgn(sb)}, ${sgn(sa)})`, `(${sgn(-sa)}, ${sgn(-sb)})`, `(${sgn(-sa)}, ${sgn(sb)})`], '(+, +)는 제1, (−, +)는 제2, (−, −)는 제3, (+, −)는 제4사분면이다.'),
        SC(`${e1_[0]}의 부호는?`, sgn(e1_[1]), [sgn(-e1_[1])], why(e1_)), SC(`${e2_[0]}의 부호는?`, sgn(e2_[1]), [sgn(-e2_[1])], why(e2_))])(e => { const j = EX.indexOf(e), sm = sa === sb; return j < 2 ? `${e[0]} ${e[1] > 0 ? '&gt;' : '&lt;'} 0이다.` : j < 4 ? '−를 붙이면 부호가 반대로 바뀐다.' : j === 4 || j === 6 ? `두 수의 부호가 ${sm ? '같으므로 +' : '다르므로 −'}이다.` : j === 5 ? `${A}${B}의 부호는 ${sm ? '+' : M}이고, 앞에 −가 붙으면 반대가 된다.` : j < 9 ? (e[1] > 0 ? '(양수) − (음수)는 양수이다.' : '(음수) − (양수)는 음수이다.') : j === 9 ? '부호가 같은 두 수의 합은 그 부호 그대로이다.' : '0이 아닌 수의 제곱은 언제나 양수이다.'; }),
    ]) || cho(`${cond}, 점 (${e1_[0]}, ${e2_[0]})${e2_ === EX[10] ? '은' : '는'} 어느 사분면 위의 점인가?`, QUADS[q2 - 1], [], `${A} ${sa > 0 ? '&gt;' : '&lt;'} 0, ${B} ${sb > 0 ? '&gt;' : '&lt;'} 0 → ${e1_[0]} ${e1_[1] > 0 ? '&gt;' : '&lt;'} 0, ${e2_[0]} ${e2_[1] > 0 ? '&gt;' : '&lt;'} 0 → ${QUADS[q2 - 1]}`,
      '부호표를 만들자. 음수 × 음수 = 양수, 음수 − 양수 = 음수.', { fixed: QUADS.slice(0, 4) });
  });
  // 01-08 대칭인 점의 좌표
  add(7, '01', 8, 2, () => {
    const x = RS(1, 7), y = RS(1, 7), t = pick(['x축', 'y축', '원점']), ans = t === 'x축' ? [x, -y] : t === 'y축' ? [-x, y] : [-x, -y];
    return ST(() => [
      SC(`${t === '원점' ? '원점' : V(t[0]) + '축'}에 대하여 대칭이면 부호가 바뀌는 것은?`, t === 'x축' ? `${Y}좌표만` : t === 'y축' ? `${X}좌표만` : '두 좌표 모두', [`${X}좌표만`, `${Y}좌표만`, '두 좌표 모두'], t === 'x축' ? `${X}축을 접는 선으로 생각하면 위아래만 바뀐다.` : t === 'y축' ? `${Y}축을 접는 선으로 생각하면 왼쪽, 오른쪽만 바뀐다.` : '원점의 정반대 쪽이므로 위아래와 왼쪽, 오른쪽이 모두 바뀐다.'),
      SN(`대칭인 점의 ${X}좌표는?`, ans[0], ans[0] === x ? `${X}좌표는 그대로 ${N(x)}이다.` : `${N(x)}의 부호를 바꾸면 ${N(-x)}이다.`),
    ]) || prq(`점 ${pt(x, y)}${J(y, '과', '와')} ${t === '원점' ? '원점' : V(t[0]) + '축'}에 대하여 대칭인 점의 좌표를 구하시오.`, ans,
      `${t} 대칭 → ${t === 'x축' ? 'y좌표의 부호만' : t === 'y축' ? 'x좌표의 부호만' : '두 좌표의 부호 모두'} 바뀐다 → ${pt(ans[0], ans[1])}`, 'x축 대칭: y좌표 부호만, y축 대칭: x좌표 부호만, 원점 대칭: 둘 다 바뀐다. (교과서 밖 보충 내용)');
  });
  add(7, '01', 8, 3, () => {
    const a0 = RS(1, 6), b0 = RS(1, 6), t = pick(['x축', 'y축', '원점']);
    // (a0, k) 와 (m, b0) 가 대칭
    const p2 = t === 'x축' ? [a0, -b0] : t === 'y축' ? [-a0, b0] : [-a0, -b0];
    return ST(() => [
      SC(`${t === '원점' ? '원점' : V(t[0]) + '축'}에 대하여 대칭인 두 점의 좌표는?`, t === 'x축' ? `${X}좌표는 같고 ${Y}좌표는 부호가 반대` : t === 'y축' ? `${X}좌표는 부호가 반대이고 ${Y}좌표는 같다` : '두 좌표 모두 부호가 반대', [`${X}좌표는 같고 ${Y}좌표는 부호가 반대`, `${X}좌표는 부호가 반대이고 ${Y}좌표는 같다`, '두 좌표 모두 부호가 반대'], t === 'x축' ? '위아래만 바뀐다.' : t === 'y축' ? '왼쪽, 오른쪽만 바뀐다.' : '위아래와 왼쪽, 오른쪽이 모두 바뀐다.'),
      SN(`${X}좌표끼리 비교하면 ${A}의 값은?`, a0, t === 'x축' ? `${X}좌표가 같으므로 ${A} = ${N(a0)}` : `${N(p2[0])}${J(p2[0], '과', '와')} 부호가 반대이므로 ${A} = ${N(a0)}`),
      SN(`${Y}좌표끼리 비교하면 ${B}의 값은?`, b0, t === 'y축' ? `${Y}좌표가 같으므로 ${B} = ${N(b0)}` : `${N(-b0)}${J(b0, '과', '와')} 부호가 반대이므로 ${B} = ${N(b0)}`),
    ]) || num(`두 점 (${A}, ${N(t === 'y축' ? b0 : -b0)}), (${N(p2[0])}, ${B})가 ${t === '원점' ? '원점' : V(t[0]) + '축'}에 대하여 대칭일 때, ${A} − ${B}의 값을 구하시오.`, a0 - b0,
      `${t} 대칭이므로 ${A} = ${N(a0)}, ${B} = ${N(b0)} → ${A} − ${B} = ${N(a0 - b0)}`, '대칭인 두 점의 좌표는 부호만 다르거나 같다. 하나씩 맞춰 보자.');
  });
  // 02-01 상황을 그래프로 나타내기
  const SHP = { up: 'M10 64 L90 12', down: 'M10 12 L90 64', upFlatUp: 'M10 64 L36 40 L60 40 L86 16', upFlatDown: 'M10 64 L35 24 L60 24 L86 64', upFast: 'M10 64 Q22 14 90 12', upSlow: 'M10 64 Q80 62 90 10', downFlatDown: 'M10 12 L35 34 L60 34 L86 60', upDown: 'M10 64 L50 14 L90 64' };
  const SIT = [
    ['원기둥 모양의 빈 물통에 일정한 빠르기로 물을 넣을 때, 시간에 따른 물의 높이', 'up', ['down', 'upFast', 'upFlatUp']],
    ['물이 가득 찬 물통에서 일정한 빠르기로 물을 빼낼 때, 시간에 따른 물의 높이', 'down', ['up', 'downFlatDown', 'upDown']],
    ['물통에 일정한 빠르기로 물을 넣다가 잠시 멈춘 뒤, 다시 같은 빠르기로 넣을 때 시간에 따른 물의 높이', 'upFlatUp', ['upFlatDown', 'up', 'upSlow']],
    ['집에서 출발하여 일정한 속력으로 걷다가 공원에서 쉰 뒤, 같은 속력으로 집에 돌아올 때 시간에 따른 집으로부터의 거리', 'upFlatDown', ['upFlatUp', 'upDown', 'downFlatDown']],
    ['아래는 넓고 위로 갈수록 좁아지는 그릇에 일정한 빠르기로 물을 넣을 때, 시간에 따른 물의 높이', 'upSlow', ['upFast', 'up', 'upFlatUp']],
    ['아래는 좁고 위로 갈수록 넓어지는 그릇에 일정한 빠르기로 물을 넣을 때, 시간에 따른 물의 높이', 'upFast', ['upSlow', 'up', 'down']],
    ['일정한 속력으로 멀어졌다가 같은 속력으로 바로 돌아올 때, 시간에 따른 출발점으로부터의 거리', 'upDown', ['upFlatDown', 'up', 'down']],
  ];
  add(7, '02', 1, 1, () => {
    const [d, r, w] = pick(SIT);
    return ST(() => [
      ...({
        up: () => [SC('시간이 지날수록 물의 높이는?', '높아진다', ['낮아진다', '그대로이다'], '그래프는 오른쪽 위로 올라간다.'), SC('높아지는 빠르기는?', '일정하다', ['점점 빨라진다', '점점 느려진다'], '통의 굵기가 똑같고 물도 일정하게 넣으므로 곧은 선이 된다.')],
        down: () => [SC('처음(0분) 물의 높이는?', '가장 높다', ['0이다'], '물이 가득 차 있으므로 그래프는 위쪽에서 시작한다.'), SC('물을 일정하게 빼면 높이는?', '일정하게 낮아진다', ['일정하게 높아진다', '낮아지다가 다시 높아진다'], '그래프는 오른쪽 아래로 내려가는 곧은 선이 된다.')],
        upFlatUp: () => [SC('물 넣기를 멈춘 동안 물의 높이는?', '그대로이다', ['낮아진다', '높아진다'], '그래프는 옆으로 평평한 선이 된다.'), SC('다시 물을 넣으면 높이는?', '처음과 같은 빠르기로 높아진다', ['낮아진다', '그대로이다'], '평평한 부분 다음에 다시 올라간다.')],
        upFlatDown: () => [SC('공원에서 쉬는 동안 집으로부터의 거리는?', '그대로이다', ['늘어난다', '줄어든다'], '그래프는 옆으로 평평한 선이 된다.'), SC('집으로 돌아오는 동안 집으로부터의 거리는?', '줄어든다', ['늘어난다', '그대로이다'], '집에 가까워지므로 그래프는 0까지 내려간다.')],
        upSlow: () => [SC('그릇의 넓은 아래쪽에서 물의 높이는?', '천천히 높아진다', ['빠르게 높아진다', '변하지 않는다'], '넓은 곳에서는 물이 넓게 퍼진다.'), SC('위로 갈수록 그릇이 좁아지면 높아지는 빠르기는?', '점점 빨라진다', ['점점 느려진다', '일정하다'], '처음에는 완만하다가 점점 가파르게 올라간다.')],
        upFast: () => [SC('그릇의 좁은 아래쪽에서 물의 높이는?', '빠르게 높아진다', ['천천히 높아진다', '변하지 않는다'], '좁은 곳은 물이 금방 찬다.'), SC('위로 갈수록 그릇이 넓어지면 높아지는 빠르기는?', '점점 느려진다', ['점점 빨라진다', '일정하다'], '처음에는 가파르다가 점점 완만하게 올라간다.')],
        upDown: () => [SC('멀어지는 동안 출발점으로부터의 거리는?', '일정하게 늘어난다', ['일정하게 줄어든다', '그대로이다'], '그래프는 오른쪽 위로 올라간다.'), SC('쉬지 않고 바로 돌아왔다. 그래프에 평평한 부분이 있을까?', '없다', ['있다'], '꼭대기에서 바로 꺾여 내려온다.')],
      })[r](),
    ]) || cho(`다음 상황을 나타낸 그래프로 알맞은 것은?${eq(d)}`, svgMini(SHP[r]), w.map(k => svgMini(SHP[k])), '그래프가 오른쪽 위로 → 증가, 수평 → 변화 없음, 오른쪽 아래로 → 감소. 굽은 정도는 변하는 빠르기를 나타낸다.',
      '시간에 따라 세로축의 양이 늘어나는지, 그대로인지, 줄어드는지 구간별로 말해 보자.', { grid: true });
  });
  // 02-02 경과 시간에 따른 그래프의 해석
  add(7, '02', 2, 1, () => {
    if (chance(0.6)) {
      const t1 = pick([10, 15, 20]), t2 = pick([5, 10, 15, 20]), t3 = pick([10, 15, 20, 25]), dk = pick([1, 2, 3]), T = t1 + t2 + t3;
      const xt = range(0, T / 5).map(k => k * 5), yt = range(0, dk * 2 + 1).map(k => k / 2), ask = R(0, 3);
      const fig = svgTG([[0, 0], [t1, dk], [t1 + t2, dk], [T, 0]], xt, yt, '시간(분)', '거리(km)', xt.filter(v => v % 10 === 0), yt.filter(v => Number.isInteger(v)));
      const Qs = [['공원에 머문 시간은 몇 분인가?', t2, '분', `${t1}분부터 ${t1 + t2}분까지 거리가 변하지 않음 → ${t2}분`], ['공원에서 집으로 돌아오는 데 걸린 시간은 몇 분인가?', t3, '분', `${t1 + t2}분부터 ${T}분까지 → ${t3}분`],
        ['집에서 공원까지의 거리는 몇 km인가?', dk, 'km', `그래프의 가장 높은 곳 → ${dk} km`], ['집을 출발한 지 몇 분 후에 공원을 떠났는가?', t1 + t2, '분', `수평 구간이 끝나는 때 → ${t1 + t2}분 후`]];
      const [qq, a, u, ex] = Qs[ask];
      return ST(() => [
      ...[() => [SC('공원에 머무는 동안 집으로부터의 거리는?', '변하지 않는다', ['늘어난다', '줄어든다'], '그래프에서 평평한 부분이 공원에 머문 시간이다.'), SN('평평한 부분은 몇 분에 시작할까?', t1, `거리가 ${dk} km가 된 때이다.`, '분'), SN('평평한 부분은 몇 분에 끝날까?', t1 + t2, '그래프가 내려가기 시작하는 때이다. 두 시각의 차가 머문 시간이다.', '분')],
        () => [SC('집으로 돌아오는 동안 그래프는?', '오른쪽 아래로 내려간다', ['오른쪽 위로 올라간다', '평평하다'], '집에 가까워지므로 거리가 줄어든다.'), SN('그래프는 몇 분에 내려가기 시작할까?', t1 + t2, '평평한 부분이 끝나는 때이다.', '분'), SN('집에 도착한 때는 몇 분일까?', T, '거리가 다시 0이 되는 때이다. 두 시각의 차를 구한다.', '분')],
        () => [SC('이 그래프의 세로축이 나타내는 것은?', '집으로부터의 거리', ['걸린 시간', '걷는 속력'], '세로축에 거리(km)라고 쓰여 있다.'), SC('수아가 공원에 있는 때는 그래프의 어느 부분일까?', '평평한 부분', ['올라가는 부분', '내려가는 부분'], '공원에 있으면 거리가 변하지 않는다. 그 높이를 세로축에서 읽는다.')],
        () => [SC('공원을 떠나는 때는 그래프의 어느 곳일까?', '평평한 부분이 끝나는 곳', ['평평한 부분이 시작하는 곳', '그래프가 끝나는 곳'], '공원을 떠나면 거리가 줄어들기 시작한다.'), SC('몇 분 후인지는 어느 축에서 읽을까?', '가로축', ['세로축'], '가로축이 시간이다. 그 점에서 아래로 내려가 눈금을 읽는다.')]][ask](),
    ]) || num(`수아가 집에서 출발하여 공원에 갔다가 돌아왔다. 아래 그래프는 시간에 따른 집으로부터의 거리를 나타낸 것이다. ${qq}${fig}`, a, ex, '세로축이 거리일 때 수평 구간은 멈춰 있는 시간이다. 눈금 한 칸의 크기를 먼저 확인!', { unit: u });
    }
    const a1 = pick([4, 5, 6]), v1 = pick([10, 20, 30]), h = pick([2, 3, 4]), a2 = pick([2, 3, 4, 5]), v2 = pick([5, 10, 15]);
    if (v2 >= v1) return GEN_RETRY;
    const T = a1 + h + a2, xt = range(0, T), yt = range(0, v1 / 5 + 1).map(k => k * 5), ask = R(0, 2);
    const fig = svgTG([[0, 0], [a1, v1], [a1 + h, v1], [T, v1 - v2]], xt, yt, '시간(분)', '물의 양(L)', xt.filter(v => v % 2 === 0 || v === T), yt.filter(v => v % 10 === 0));
    const Qs = [[`처음 ${a1}분 동안 넣은 물은 몇 L인가?`, v1, 'L', `0분에서 ${a1}분까지 0 L → ${v1} L`], ['물의 양이 변하지 않은 시간은 몇 분인가?', h, '분', `${a1}분부터 ${a1 + h}분까지 수평 → ${h}분`], [`마지막 ${a2}분 동안 줄어든 물은 몇 L인가?`, v2, 'L', `${v1} L에서 ${v1 - v2} L로 → ${v2} L`]];
    const [qq, a, u, ex] = Qs[ask];
    return ST(() => [
      ...[() => [SN('0분일 때 물의 양은 몇 L일까?', 0, '그래프가 0에서 시작한다. 빈 물통이었다.', 'L'), SC(`0분부터 ${a1}분까지 그래프는?`, '오른쪽 위로 올라간다', ['평평하다', '오른쪽 아래로 내려간다'], `물을 넣고 있다. ${a1}분일 때의 높이를 세로축에서 읽는다.`)],
        () => [SC('물의 양이 변하지 않는 부분은?', '평평한 부분', ['올라가는 부분', '내려가는 부분'], '넣지도 빼지도 않으면 높이가 그대로이다.'), SN('평평한 부분은 몇 분에 시작할까?', a1, `물의 양이 ${v1} L가 된 때이다.`, '분'), SN('평평한 부분은 몇 분에 끝날까?', a1 + h, '그래프가 내려가기 시작하는 때이다. 두 시각의 차를 구한다.', '분')],
        () => [SN('물이 줄어들기 시작할 때 물의 양은 몇 L일까?', v1, '평평한 부분의 높이이다.', 'L'), SN(`마지막 ${T}분일 때 물의 양은 몇 L일까?`, v1 - v2, '그래프가 끝나는 곳의 높이이다. 두 양의 차를 구한다.', 'L')]][ask](),
    ]) || num(`아래 그래프는 물통에 들어 있는 물의 양을 시간에 따라 나타낸 것이다. ${qq}${fig}`, a, ex, '구간을 나누어 "무엇이 얼마나 변했는지" 한 문장씩 말해 보자.', { unit: u });
  });
  // 02-03 주기적 변화를 나타내는 그래프의 해석
  add(7, '02', 3, 1, () => {
    const P = pick([4, 6, 8]), H = pick([8, 10, 12, 16]), h0 = pick([1, 2]), reps = P === 8 ? 2 : 3, T = P * reps, pts = [];
    for (let k = 0; k <= reps * 2; k++) pts.push([k * P / 2, k % 2 ? H : h0]);
    const xt = range(0, T), yt = range(0, H + 2), ask = R(0, 3);
    const fig = svgTG(pts, xt, yt, '시간(분)', '높이(m)', xt.filter(v => v % (P / 2) === 0), yt.filter(v => v === h0 || v === H || v % 4 === 0));
    const Qs = [['한 바퀴 도는 데 걸리는 시간은 몇 분인가?', P, '분', `같은 모양이 ${P}분마다 반복 → ${P}분`], ['가장 높을 때의 높이는 몇 m인가?', H, 'm', `그래프의 가장 높은 곳 → ${H} m`],
      ['출발한 뒤 처음으로 가장 높은 곳에 도착하는 것은 몇 분 후인가?', P / 2, '분', `처음 꼭대기 → ${P / 2}분`], [`0분부터 ${T}분까지 가장 높은 곳에 몇 번 갔는가?`, reps, '번', `꼭대기가 ${reps}번 → ${reps}번`]];
    const [qq, a, u, ex] = Qs[ask];
    return ST(() => [
      ...[() => [SC('한 바퀴를 돌면 높이는 어떻게 될까?', '처음 높이로 돌아온다', ['가장 높은 곳에 있다', '0 m가 된다'], '가장 낮은 곳에서 출발해서 다시 가장 낮은 곳으로 온다.'), SN('처음으로 가장 높은 곳에 가는 때는 몇 분일까?', P / 2, '첫 번째 꼭대기이다. 여기서 다시 가장 낮은 곳까지 내려와야 한 바퀴이다.', '분')],
        () => [SC('이 그래프의 세로축이 나타내는 것은?', '높이', ['시간', '속력'], '세로축에 높이(m)라고 쓰여 있다.'), SC('가장 높을 때는 그래프의 어느 곳일까?', '꼭대기', ['가장 아래', '그래프가 시작하는 곳'], '꼭대기에서 왼쪽으로 가서 세로축의 눈금을 읽는다.')],
        () => [SC('처음으로 가장 높은 곳에 가는 때는 그래프의 어느 곳일까?', '첫 번째 꼭대기', ['두 번째 꼭대기', '첫 번째로 가장 낮은 곳'], '그래프가 가장 높이 올라간 곳이다.'), SC('몇 분 후인지는 어느 축에서 읽을까?', '가로축', ['세로축'], '가로축이 시간이다. 꼭대기에서 아래로 내려가 눈금을 읽는다.')],
        () => [SC('가장 높은 곳에 간 횟수는 무엇을 세면 될까?', '꼭대기의 개수', ['눈금의 개수', '가장 낮은 곳의 개수'], '꼭대기 하나가 가장 높은 곳에 한 번 간 것이다.'), SN('한 바퀴 도는 데 걸리는 시간은 몇 분일까?', P, `${P}분마다 꼭대기가 한 번씩 나온다.`, '분')]][ask](),
    ]) || num(`아래 그래프는 대관람차의 한 칸이 일정한 속력으로 돌 때, 시간에 따른 높이를 나타낸 것이다. ${qq}${fig}`, a, ex, '같은 모양이 반복되는 간격이 주기(한 바퀴 시간)다.', { unit: u });
  });

  // ════════════════ Ⅳ-2 정비례와 반비례 (mid 8) ════════════════
  // 01-01 정비례 관계
  const PROP = [[`${Y} = 3${X}`, true], [`${Y} = ${fr(X, 4)}`, true], [`${Y} = ${M}2${X}`, true], [`${Y} = ${X} + 2`, false], [`${X}${Y} = 6`, false], [`${Y} = ${fr(4, X)}`, false], [`${fr(Y, X)} = 5`, true], [`${Y} = 2${X} − 1`, false],
    [`한 개에 500원인 공책 ${X}권의 값 ${Y}원`, true], [`넓이가 20 cm²인 직사각형의 가로의 길이 ${X} cm와 세로의 길이 ${Y} cm`, false], [`1분에 3 L씩 물을 넣을 때 ${X}분 동안 넣은 물의 양 ${Y} L`, true], [`100쪽인 책을 ${X}쪽 읽었을 때 남은 쪽수 ${Y}쪽`, false]];
  add(8, '01', 1, 1, () => {
    const k = R(2, 3), items = [...sample(PROP.filter(i => i[1]), k), ...sample(PROP.filter(i => !i[1]), 5 - k)];
    return ST(() => [
      SC(`${Y}가 ${X}에 정비례할 때의 식은?`, `${Y} = ${A}${X} (${A} ≠ 0)`, [`${Y} = ${fr(A, X)} (${A} ≠ 0)`, `${Y} = ${X} + ${A}`], `${X}가 2배, 3배가 되면 ${Y}도 2배, 3배가 된다.`),
      ...(ix => [9, 11, 8, 10, 4, 6, 1, 7, 3, 2, 5, 0].filter(j => ix.includes(j)).slice(0, 2).map(j => { const q = PROP[j][0], W = w => `이것을 ${Y} = … 꼴로 쓰면?<div class="eq">${w}</div>`; return [
        () => OX(`${q}는 정비례 관계이다.`, true, `${Y} = ${A}${X}에서 ${A} = 3인 꼴이다.`),
        () => SC(W(q), `${Y} = ${fr(1, 4)}${X}`, [`${Y} = 4${X}`, `${Y} = ${fr(4, X)}`], `4로 나누는 것은 ${fr(1, 4)}을 곱하는 것과 같다. ${Y} = ${A}${X} 꼴이다.`),
        () => OX(`${q}는 정비례 관계이다.`, true, `${A} = ${M}2인 꼴이다. ${A}는 음수여도 된다.`),
        () => OX(`${q}는 정비례 관계이다.`, false, `${X} = 1, 2일 때 ${Y} = 3, 4이다. ${X}가 2배가 되어도 ${Y}는 2배가 되지 않는다.`),
        () => SC(W(q), `${Y} = ${fr(6, X)}`, [`${Y} = 6${X}`, `${Y} = ${fr(X, 6)}`], `양변을 ${X}로 나눈다. ${X}가 분모에 있으므로 정비례가 아니다.`),
        () => OX(`${q}는 정비례 관계이다.`, false, `${X}가 분모에 있다. ${X}가 2배가 되면 ${Y}는 ${fr(1, 2)}배가 된다.`),
        () => SC(W(q), `${Y} = 5${X}`, [`${Y} = ${fr(5, X)}`, `${Y} = ${X} + 5`], `양변에 ${X}를 곱한다. ${Y} = ${A}${X} 꼴이다.`),
        () => OX(`${q}은 정비례 관계이다.`, false, `${X} = 1, 2일 때 ${Y} = 1, 3이다. ${X}가 2배가 되어도 ${Y}는 2배가 되지 않는다.`),
        () => SC(W(q), `${Y} = 500${X}`, [`${Y} = ${X} + 500`, `${Y} = ${fr(500, X)}`], `(값) = 500 × (권수)이므로 ${Y} = ${A}${X} 꼴이다.`),
        () => SC(W(q), `${Y} = ${fr(20, X)}`, [`${Y} = 20${X}`, `${Y} = 20 − ${X}`], `(가로) × (세로) = 20이다. ${X}가 분모에 있으므로 정비례가 아니다.`),
        () => SC(W(q), `${Y} = 3${X}`, [`${Y} = ${X} + 3`, `${Y} = ${fr(3, X)}`], `(물의 양) = 3 × (시간)이므로 ${Y} = ${A}${X} 꼴이다.`),
        () => SC(W(q), `${Y} = 100 − ${X}`, [`${Y} = 100${X}`, `${Y} = ${fr(100, X)}`], `전체에서 읽은 쪽수를 뺀다. ${Y} = ${A}${X} 꼴이 아니다.`)][j](); }))(items.map(i => PROP.indexOf(i))),
    ]) || mul(`다음 중 ${Y}가 ${X}에 <b>정비례</b>하는 것을 모두 고르시오.`, items, 'y = ax (a ≠ 0) 꼴이면 정비례. y/x = 5는 y = 5x. 상황은 식으로 바꿔 보자.', 'x가 2배, 3배가 될 때 y도 2배, 3배가 되는지, y/x가 일정한지 확인하자.');
  });
  // 01-02 정비례 관계의 식 구하기
  add(8, '01', 2, 1, () => {
    const a = chance(0.5) ? F(RS(1, 5)) : rq([2, 3, 4], 2), x0 = a[1] * RS(1, 3), y0 = a[0] * x0 / a[1];
    if (chance(0.4)) return ST(() => [
      SC('정비례할 때 항상 일정한 것은?', `${fr(Y, X)}의 값`, [`${X}${Y}의 값`, `${X} + ${Y}의 값`], `${Y} = ${A}${X}의 양변을 ${X}로 나누면 ${fr(Y, X)} = ${A}이다.`),
      SC('주어진 값을 대입한 식은?', `${N(y0)} = ${A} × ${PN(x0)}`, [`${N(x0)} = ${A} × ${PN(y0)}`, `${N(y0)} = ${A} + ${PN(x0)}`], `${Y} 자리에 ${N(y0)}, ${X} 자리에 ${N(x0)}${J(x0, '을', '를')} 넣는다.`),
      Math.abs(x0) > 1 && SN(`${A}를 구하려면 양변을 어떤 수로 나눌까?`, x0, `${A} = ${N(y0)} ÷ ${PN(x0)}`),
    ]) || frq(`${Y}가 ${X}에 정비례하고, ${X} = ${N(x0)}일 때 ${Y} = ${N(y0)}이다. ${X}와 ${Y} 사이의 관계식을 ${Y} = ${A}${X}라 할 때, ${A}의 값을 구하시오.`, a, `${N(y0)} = ${A} × ${PN(x0)} → ${A} = ${Q(a)}`, 'y = ax에 주어진 x, y를 대입하자.');
    let x1; do { x1 = a[1] * RS(1, 4); } while (x1 === x0);
    const y1 = a[0] * x1 / a[1];
    return ST(() => [
      SF(`${Y} = ${A}${X}에 ${X} = ${N(x0)}, ${Y} = ${N(y0)}${J(y0, '을', '를')} 대입하면 ${A}의 값은?`, a, `${N(y0)} = ${A} × ${PN(x0)} → ${A} = ${Q(a)}`),
      SC('그럼 관계식은?', `${Y} = ${L([[a, X]])}`, [`${Y} = ${L([[inv1(a), X]])}`, `${Y} = ${L([[neg1(a), X]])}`, `${Y} = ${X} + ${PN(x0)}`], `이제 ${X} = ${N(x1)}${J(x1, '을', '를')} 대입한다.`),
    ]) || num(`${Y}가 ${X}에 정비례하고, ${X} = ${N(x0)}일 때 ${Y} = ${N(y0)}이다. ${X} = ${N(x1)}일 때 ${Y}의 값을 구하시오.`, y1, `${Y} = ${A}${X}에서 ${A} = ${Q(a)} → ${Y} = ${L([[a, X]])}에 ${X} = ${N(x1)} 대입 → ${N(y1)}`, '먼저 a를 구해 관계식을 완성하자.');
  });
  // 01-03 정비례 관계 y = ax의 활용
  add(8, '01', 3, 2, () => {
    const t = R(0, 2);
    if (t === 0) { const r = R(2, 6), k = R(4, 15); return ST(() => [
      SN(`1분 후에는 ${r} L, 2분 후에는 ${2 * r} L이다. 3분 후에는 몇 L일까?`, 3 * r, `1분마다 ${r} L씩 늘어난다. ${r} × 3 = ${3 * r}`, 'L'),
      SC(`${X}와 ${Y} 사이의 관계식은?`, `${Y} = ${r}${X}`, [`${Y} = ${X} + ${r}`, `${Y} = ${fr(r, X)}`], `(물의 양) = ${r} × (시간)`),
      SC(`물 ${r * k} L는 어디에 대입할까?`, `${Y} = ${r * k}`, [`${X} = ${r * k}`], `${Y}가 물의 양, ${X}가 시간이다.`),
    ]) || num(`빈 물통에 1분에 ${r} L씩 물을 넣는다. ${X}분 동안 넣은 물의 양을 ${Y} L라 할 때, ${r * k} L를 넣는 데 걸리는 시간은 몇 분인지 구하시오.`, k, `${Y} = ${r}${X} → ${r * k} = ${r}${X} → ${X} = ${k}`, '관계식을 먼저 세우고, 주어진 값을 대입하자.', { unit: '분' }); }
    if (t === 1) { const r = pick([12, 14, 15, 16, 18]), k = R(2, 8); return ST(() => [
      SN('휘발유 2 L로 갈 수 있는 거리는 몇 km일까?', 2 * r, `${r} × 2 = ${2 * r}`, 'km'),
      SC(`${X}와 ${Y} 사이의 관계식은?`, `${Y} = ${r}${X}`, [`${Y} = ${X} + ${r}`, `${Y} = ${fr(r, X)}`], `(거리) = ${r} × (휘발유의 양)`),
      SC(`거리 ${r * k} km는 어디에 대입할까?`, `${Y} = ${r * k}`, [`${X} = ${r * k}`], `${Y}가 거리, ${X}가 휘발유의 양이다.`),
    ]) || num(`휘발유 1 L로 ${r} km를 가는 자동차가 있다. 휘발유 ${X} L로 갈 수 있는 거리를 ${Y} km라 할 때, ${r * k} km를 가는 데 필요한 휘발유는 몇 L인지 구하시오.`, k, `${Y} = ${r}${X} → ${r * k} = ${r}${X} → ${X} = ${k}`, '관계식 y = ax를 세우고 대입!', { unit: 'L' }); }
    const p = pick([300, 400, 500, 600, 800]), k = R(3, 9);
    return ST(() => [
      SN('리본 2 m의 값은 얼마일까?', 2 * p, `${p} × 2 = ${2 * p}`, '원'),
      SC(`${X}와 ${Y} 사이의 관계식은?`, `${Y} = ${p}${X}`, [`${Y} = ${X} + ${p}`, `${Y} = ${fr(p, X)}`], `(값) = ${p} × (길이)`),
      SC(`${p * k}원은 어디에 대입할까?`, `${Y} = ${p * k}`, [`${X} = ${p * k}`], `${Y}가 리본의 값, ${X}가 리본의 길이이다.`),
    ]) || num(`1 m에 ${p}원인 리본 ${X} m의 값을 ${Y}원이라 할 때, ${p * k}원으로 살 수 있는 리본은 몇 m인지 구하시오.`, k, `${Y} = ${p}${X} → ${p * k} = ${p}${X} → ${X} = ${k}`, 'y = ax 꼴로 세우자.', { unit: 'm' });
  });
  // 01-04 정비례 관계 y = ax의 그래프
  add(8, '01', 4, 1, () => {
    if (chance(0.5)) { const a = chance(0.5) ? F(RS(1, 4)) : rq([2, 3], 2), pos = a[0] > 0;
      return ST(() => [
      SN(`${X} = ${a[1]}일 때 ${Y}의 값은?`, a[0], `${Q(a)} × ${a[1]} = ${N(a[0])} → 점 ${pt(a[1], a[0])}${J(a[0], '을', '를')} 지난다.`),
      SC(`점 ${pt(a[1], a[0])}${J(a[0], '은', '는')} 제몇 사분면 위에 있을까?`, pos ? '제1사분면' : '제4사분면', ['제1사분면', '제2사분면', '제4사분면'], `원점을 지나는 직선이므로 원점 반대쪽의 제${pos ? 3 : 2}사분면도 지난다.`),
    ]) || cho(`정비례 관계 ${Y} = ${L([[a, X]])}의 그래프가 지나는 사분면은?`, pos ? '제1, 3사분면' : '제2, 4사분면', [pos ? '제2, 4사분면' : '제1, 3사분면', '제1, 2사분면', '제3, 4사분면'], `${A} ${pos ? '&gt;' : '&lt;'} 0 → ${pos ? '제1, 3사분면' : '제2, 4사분면'}`, 'a > 0이면 오른쪽 위로(제1, 3), a < 0이면 오른쪽 아래로(제2, 4).',
      { fixed: ['제1, 3사분면', '제2, 4사분면', '제1, 2사분면', '제3, 4사분면'] }); }
    const [p, q] = pick([[3, 2], [2, 3], [1, 2], [2, 1], [1, 3], [3, 1], [4, 1], [1, 4], [4, 3], [3, 4]]), sg = chance(0.5) ? 1 : -1, a = F(sg * q, p);
    const opts = [a, F(sg * p, q), F(-sg * q, p), F(-sg * p, q)];
    return ST(() => [
      SC(`${A} = ${Q(a)}이므로 그래프의 방향은?`, sg > 0 ? '오른쪽 위로 향한다' : '오른쪽 아래로 향한다', ['오른쪽 위로 향한다', '오른쪽 아래로 향한다'], `${A} ${sg > 0 ? '&gt;' : '&lt;'} 0이면 ${X}가 커질수록 ${Y}는 ${sg > 0 ? '커진다' : '작아진다'}.`),
      SN(`${X} = ${p}일 때 ${Y}의 값은?`, sg * q, `${Q(a)} × ${p} = ${N(sg * q)}. 원점과 점 ${pt(p, sg * q)}${J(sg * q, '을', '를')} 지나는 직선을 찾는다.`),
    ]) || cho(`다음 중 정비례 관계 ${Y} = ${L([[a, X]])}의 그래프는?`, svgMP('line', a), opts.slice(1).map(o => svgMP('line', o)), `${X} = ${p}일 때 ${Y} = ${N(sg * q)} → 원점과 점 ${pt(p, sg * q)}${J(sg * q, '을', '를')} 지나는 직선`, '원점이 아닌 점 하나를 찾자. x에 분모를 넣으면 정수 점이 나온다.', { grid: true });
  });
  // 01-05 정비례 관계 y = ax의 그래프가 지나는 점
  add(8, '01', 5, 1, () => {
    const t = R(0, 2);
    if (t === 0) { const a = RS(1, 5), x = RS(1, 4); return ST(() => [
      SC(`점 ${pt(x, a * x)}${J(a * x, '을', '를')} 지난다는 것은 무슨 뜻일까?`, `${X} = ${N(x)}일 때 ${Y} = ${N(a * x)}`, [`${X} = ${N(a * x)}일 때 ${Y} = ${N(x)}`, `${X} = 0일 때 ${Y} = ${N(a * x)}`], `순서쌍은 (${X}좌표, ${Y}좌표)이다.`),
      SC('대입한 식은?', `${N(a * x)} = ${A} × ${PN(x)}`, [`${N(x)} = ${A} × ${PN(a * x)}`, `${N(a * x)} = ${A} + ${PN(x)}`], `${Y} = ${A}${X}의 ${Y} 자리와 ${X} 자리에 각각 넣는다.`),
    ]) || num(`정비례 관계 ${Y} = ${A}${X}의 그래프가 점 ${pt(x, a * x)}${J(a * x, '을', '를')} 지날 때, 상수 ${A}의 값을 구하시오.`, a, `${N(a * x)} = ${A} × ${PN(x)} → ${A} = ${N(a)}`, '점의 좌표를 x, y에 대입하자.'); }
    const a = rq([2, 3, 4, 5], 2), k = RS(1, 3), x = a[1] * k, y = a[0] * k;
    if (t === 1) return ST(() => [
      SC(`점 (${A}, ${N(y)})${J(y, '을', '를')} 대입한 식은?`, `${N(y)} = ${L([[a, A]])}`, [`${A} = ${Q(a)} × ${PN(y)}`, `${N(y)} = ${A} + ${QP(a)}`], `${A}는 ${X}좌표, ${N(y)}${J(y, '은', '는')} ${Y}좌표이다.`),
      SC(`양변에 어떤 수를 곱하면 ${A}만 남을까?`, Q(inv1(a)), [Q(a), Q(neg1(inv1(a)))], `${A}의 계수의 역수를 곱한다. ${A} = ${N(y)} × ${QP(inv1(a))}`),
    ]) || num(`정비례 관계 ${Y} = ${L([[a, X]])}의 그래프가 점 (${A}, ${N(y)})${J(y, '을', '를')} 지날 때, ${A}의 값을 구하시오.`, x, `${N(y)} = ${L([[a, A]])} → ${A} = ${N(x)}`, 'y = ax에 점의 좌표를 대입!');
    return ST(() => [
      SC(`점 (${N(x)}, ${B})를 대입한 식은?`, `${B} = ${Q(a)} × ${PN(x)}`, [`${N(x)} = ${Q(a)} × ${B}`, `${B} = ${Q(a)} + ${PN(x)}`], `${N(x)}${J(x, '은', '는')} ${X}좌표, ${B}는 ${Y}좌표이다.`),
      SN(`${PN(x)}${J(x, '을', '를')} 분모 ${a[1]}${JR(a[1])} 약분하면?`, k, `${N(x)} ÷ ${a[1]} = ${N(k)}. 남은 식은 ${N(a[0])} × ${PN(k)}이다.`),
    ]) || num(`정비례 관계 ${Y} = ${L([[a, X]])}의 그래프가 점 (${N(x)}, ${B})를 지날 때, ${B}의 값을 구하시오.`, y, `${B} = ${Q(a)} × ${PN(x)} = ${N(y)}`, 'x좌표를 대입해 y좌표를 구하자.');
  });
  // 01-06 정비례 관계 y = ax의 그래프의 성질
  add(8, '01', 6, 2, () => {
    const [p, q] = pick([[4, 3], [3, 2], [2, 1], [3, 1], [4, 1], [2, 3], [3, 4]]), sg = chance(0.5) ? 1 : -1, a = F(sg * q, p), big = q > p;
    const T = [`원점을 지나는 직선이다.`, `점 ${pt(p, sg * q)}${J(sg * q, '을', '를')} 지난다.`, `제${sg > 0 ? '1, 3' : '2, 4'}사분면을 지난다.`, `${X}의 값이 증가하면 ${Y}의 값은 ${sg > 0 ? '증가' : '감소'}한다.`, `${Y} = ${sg > 0 ? '' : M}${X}의 그래프보다 ${big ? Y : X}축에 더 가깝다.`];
    const Fb = [`점 ${pt(q, sg * p)}${J(sg * p, '을', '를')} 지난다.`, `제${sg > 0 ? '2, 4' : '1, 3'}사분면을 지난다.`, `${X}의 값이 증가하면 ${Y}의 값은 ${sg > 0 ? '감소' : '증가'}한다.`, `${Y} = ${sg > 0 ? '' : M}${X}의 그래프보다 ${big ? X : Y}축에 더 가깝다.`, '원점을 지나지 않는다.'];
    const wf = chance(0.6), right = wf ? pick(Fb) : pick(T), wr = sample(wf ? T : Fb, 3);
    return ST(() => [
      SC(`${A} = ${Q(a)}이므로 그래프가 지나는 사분면은?`, `제${sg > 0 ? '1, 3' : '2, 4'}사분면`, ['제1, 3사분면', '제2, 4사분면'], `${A} ${sg > 0 ? '&gt;' : '&lt;'} 0이므로 ${X}가 증가하면 ${Y}는 ${sg > 0 ? '증가' : '감소'}한다.`),
      SN(`${X} = ${p}일 때 ${Y}의 값은?`, sg * q, `${Q(a)} × ${p} = ${N(sg * q)} → 점 ${pt(p, sg * q)}${J(sg * q, '을', '를')} 지난다.`),
      SC(`${A}의 절댓값이 클수록 그래프는 어느 축에 가까울까?`, `${Y}축`, [`${X}축`], `${AV(A)} ${big ? '&gt;' : '&lt;'} 1이므로 ${Y} = ${sg > 0 ? '' : M}${X}의 그래프보다 ${big ? Y : X}축에 더 가깝다.`),
    ]) || cho(`정비례 관계 ${Y} = ${L([[a, X]])}의 그래프에 대한 설명으로 ${wf ? '<b>옳지 않은</b>' : '<b>옳은</b>'} 것은?`, right, wr, `${A} = ${Q(a)} ${sg > 0 ? '&gt;' : '&lt;'} 0, ${AV(A)} ${big ? '&gt;' : '&lt;'} 1 → 원점을 지나고 제${sg > 0 ? '1, 3' : '2, 4'}사분면, ${big ? 'y' : 'x'}축에 더 가깝다.`,
      `${A}의 부호 → 사분면과 증가·감소, ${AV(A)}의 크기 → ${Y}축에 가까운 정도.`);
  });
  // 01-07 정비례 관계의 그래프가 주어진 경우 식 구하기
  add(8, '01', 7, 2, () => {
    const [p, q] = pick([[3, 2], [2, 3], [4, 1], [1, 3], [2, 1], [3, 4], [4, 3], [3, 1]]), sg = chance(0.5) ? 1 : -1, a = F(sg * q, p);
    return ST(() => [
      SP('그래프에 표시된 점의 좌표는?', [p, sg * q], `가로 ${p}칸, ${sg > 0 ? '위로' : '아래로'} ${q}칸이므로 ${pt(p, sg * q)}`),
      SC(`이 점을 ${Y} = ${A}${X}에 대입하면?`, `${N(sg * q)} = ${A} × ${p}`, [`${p} = ${A} × ${PN(sg * q)}`, `${N(sg * q)} = ${A} + ${p}`], `${X}좌표는 ${X} 자리에, ${Y}좌표는 ${Y} 자리에 넣는다. 이제 양변을 ${p}${JR(p)} 나눈다.`),
    ]) || frq(`아래 그래프가 나타내는 식을 ${Y} = ${A}${X}라 할 때, 상수 ${A}의 값을 구하시오.${svgPL(-5, 5, { lines: [a], pts: [{ x: p, y: sg * q }] })}`, a, `점 ${pt(p, sg * q)}${J(sg * q, '을', '를')} 지나므로 ${N(sg * q)} = ${A} × ${p} → ${A} = ${Q(a)}`, '그래프가 지나는 점 중 좌표가 정수인 점을 찾아 대입하자.');
  });
  // 01-08 정비례 관계 y = ax의 그래프와 도형의 넓이
  add(8, '01', 8, 3, () => {
    let a, x; do { a = R(1, 4); x = R(2, 6); } while ((a * x * x) % 2);
    const y = a * x, S = x * y / 2;
    return ST(() => [
      SN(`점 P의 ${Y}좌표는?`, y, a === 1 ? `${Y} = ${X}이므로 ${X}좌표와 같다.` : `${Y} = ${a} × ${x} = ${y}`),
      SP('점 Q의 좌표는?', [x, 0], `점 P에서 ${X}축까지 곧게 내려오면 ${X}좌표는 그대로이고 ${Y}좌표가 0이 된다.`),
      SC('삼각형 POQ의 넓이를 구하는 식은?', `${fr(1, 2)} × ${x} × ${y}`, [`${x} × ${y}`, `${fr(1, 2)} × (${x} + ${y})`], `밑변은 OQ = ${x}, 높이는 PQ = ${y}이다.`),
    ]) || num(`정비례 관계 ${Y} = ${a === 1 ? '' : a}${X}의 그래프 위의 점 P의 ${X}좌표가 ${x}이다. 점 P에서 ${X}축에 수선을 그어 ${X}축과 만나는 점을 Q라 할 때, 삼각형 POQ의 넓이를 구하시오. (단, O는 원점)`, S,
      `P${pt(x, y)}, Q${pt(x, 0)} → 밑변 OQ = ${x}, 높이 PQ = ${y} → ${fr(1, 2)} × ${x} × ${y} = ${S}`, '점 P의 y좌표를 먼저 구하자. 그림을 그려 보면 쉽다.');
  });
  // 02-01 반비례 관계
  const INV = [[`${Y} = ${fr(6, X)}`, true], [`${X}${Y} = ${M}8`, true], [`${Y} = ${fr(X, 6)}`, false], [`${Y} = ${M}${fr(12, X)}`, true], [`${Y} = 6 − ${X}`, false], [`${fr(Y, X)} = 3`, false],
    [`넓이가 24 cm²인 직사각형의 가로의 길이 ${X} cm와 세로의 길이 ${Y} cm`, true], [`시속 ${X} km로 120 km를 갈 때 걸리는 시간 ${Y}시간`, true], [`한 변의 길이가 ${X} cm인 정사각형의 둘레의 길이 ${Y} cm`, false], [`하루 24시간 중 낮의 길이 ${X}시간과 밤의 길이 ${Y}시간`, false]];
  add(8, '02', 1, 1, () => {
    const k = R(2, 3), items = [...sample(INV.filter(i => i[1]), k), ...sample(INV.filter(i => !i[1]), 5 - k)];
    return ST(() => [
      SC(`${Y}가 ${X}에 반비례할 때의 식은?`, `${Y} = ${fr(A, X)} (${A} ≠ 0)`, [`${Y} = ${A}${X} (${A} ≠ 0)`, `${Y} = ${A} − ${X}`], `${X}가 2배, 3배가 되면 ${Y}는 ${fr(1, 2)}배, ${fr(1, 3)}배가 된다. ${X}${Y}의 값이 일정하다.`),
      ...(ix => [9, 7, 6, 8, 4, 2, 5, 1, 3, 0].filter(j => ix.includes(j)).slice(0, 2).map(j => { const q = INV[j][0], W = w => `이것을 ${Y} = … 꼴로 쓰면?<div class="eq">${w}</div>`; return [
        () => OX(`${q}는 반비례 관계이다.`, true, `${X}${Y} = 6으로 일정하다.`),
        () => SC(W(q), `${Y} = ${M}${fr(8, X)}`, [`${Y} = ${M}8${X}`, `${Y} = ${M}${fr(X, 8)}`], `양변을 ${X}로 나눈다. ${Y} = ${fr(A, X)} 꼴이다.`),
        () => OX(`${q}는 반비례 관계이다.`, false, `${X}가 분자에 있다. ${Y} = ${fr(1, 6)}${X}이므로 정비례 관계이다.`),
        () => OX(`${q}는 반비례 관계이다.`, true, `${X}${Y} = ${M}12로 일정하다. ${A}는 음수여도 된다.`),
        () => OX(`${q}는 반비례 관계이다.`, false, `${X} = 1, 2일 때 ${Y} = 5, 4이다. ${X}가 2배가 되어도 ${Y}는 ${fr(1, 2)}배가 되지 않는다.`),
        () => SC(W(q), `${Y} = 3${X}`, [`${Y} = ${fr(3, X)}`, `${Y} = ${X} + 3`], `양변에 ${X}를 곱한다. 정비례 관계이다.`),
        () => SC(W(q), `${Y} = ${fr(24, X)}`, [`${Y} = 24${X}`, `${Y} = 24 − ${X}`], '(가로) × (세로) = 24로 일정하다.'),
        () => SC(W(q), `${Y} = ${fr(120, X)}`, [`${Y} = 120${X}`, `${Y} = ${fr(X, 120)}`], '(시간) = (거리) ÷ (속력)이다. (속력) × (시간) = 120으로 일정하다.'),
        () => SC(W(q), `${Y} = 4${X}`, [`${Y} = ${fr(4, X)}`, `${Y} = ${X} + 4`], '정사각형은 네 변의 길이가 모두 같다. 정비례 관계이다.'),
        () => SC(W(q), `${Y} = 24 − ${X}`, [`${Y} = ${fr(24, X)}`, `${Y} = 24${X}`], `낮과 밤의 길이를 더하면 24시간이다. ${X}${Y}가 일정한 것은 아니므로 반비례가 아니다.`)][j](); }))(items.map(i => INV.indexOf(i))),
    ]) || mul(`다음 중 ${Y}가 ${X}에 <b>반비례</b>하는 것을 모두 고르시오.`, items, 'y = a/x (a ≠ 0) 꼴, 즉 xy가 일정하면 반비례. x가 늘 때 y가 준다고 모두 반비례는 아니다(y = 6 − x).', 'x가 2배, 3배가 될 때 y가 1/2배, 1/3배가 되는지, xy가 일정한지 확인하자.');
  });
  // 02-02 반비례 관계의 식 구하기
  add(8, '02', 2, 1, () => {
    const a = RS(2, 6) * pick([2, 3, 4]), ds = divisors(Math.abs(a)).filter(d => d > 1 && d < Math.abs(a)), x0 = pick(ds) * (chance(0.5) ? 1 : -1), y0 = a / x0;
    if (chance(0.4)) return ST(() => [
      SC('반비례할 때 항상 일정한 것은?', `${X}${Y}의 값`, [`${fr(Y, X)}의 값`, `${X} + ${Y}의 값`], `${Y} = ${fr(A, X)}의 양변에 ${X}를 곱하면 ${X}${Y} = ${A}이다.`),
      SC(`${A}를 구하는 식은?`, `${PN(x0)} × ${PN(y0)}`, [`${PN(y0)} ÷ ${PN(x0)}`, `${PN(x0)} + ${PN(y0)}`], `${A} = ${X}${Y}에 ${X} = ${N(x0)}, ${Y} = ${N(y0)}${J(y0, '을', '를')} 넣는다.`),
      SSg(a),
    ]) || num(`${Y}가 ${X}에 반비례하고, ${X} = ${N(x0)}일 때 ${Y} = ${N(y0)}이다. ${X}와 ${Y} 사이의 관계식을 ${Y} = ${fr(A, X)}라 할 때, ${A}의 값을 구하시오.`, a, `${A} = ${X}${Y} = ${PN(x0)} × ${PN(y0)} = ${N(a)}`, '반비례에서 xy = a로 일정하다.');
    let x1; do { x1 = pick(ds.concat([1])) * (chance(0.5) ? 1 : -1); } while (x1 === x0);
    return ST(() => [
      SN(`반비례에서는 ${A} = ${X}${Y}이다. ${A}의 값은?`, a, `${A} = ${PN(x0)} × ${PN(y0)} = ${N(a)}`),
      SC('그럼 관계식은?', `${Y} = ${a > 0 ? '' : M}${fr(Math.abs(a), X)}`, [`${Y} = ${N(a)}${X}`, `${Y} = ${a > 0 ? M : ''}${fr(Math.abs(a), X)}`], `이제 ${X} = ${N(x1)}${J(x1, '을', '를')} 대입한다. ${N(a)} ÷ ${PN(x1)}`),
    ]) || num(`${Y}가 ${X}에 반비례하고, ${X} = ${N(x0)}일 때 ${Y} = ${N(y0)}이다. ${X} = ${N(x1)}일 때 ${Y}의 값을 구하시오.`, a / x1, `${A} = ${PN(x0)} × ${PN(y0)} = ${N(a)} → ${Y} = ${fr(N(a), X)}에 ${X} = ${N(x1)} 대입 → ${N(a / x1)}`, '먼저 a = xy를 구해 관계식을 완성하자.');
  });
  // 02-03 반비례 관계 y = a/x의 활용
  add(8, '02', 3, 2, () => {
    const t = R(0, 2);
    if (t === 0) { const D = pick([120, 180, 240]), v = pick(divisors(D).filter(d => d >= 20 && d <= 80)); return ST(() => [
      SC('속력이 달라져도 변하지 않는 것은?', `거리 ${D} km`, ['걸리는 시간', '1시간 동안 가는 거리'], '(속력) × (시간) = (거리)이고, 거리가 일정하다.'),
      SC(`${X}와 ${Y} 사이의 관계식은?`, `${Y} = ${fr(D, X)}`, [`${Y} = ${D}${X}`, `${Y} = ${fr(X, D)}`], `(시간) = (거리) ÷ (속력)이다. 이제 ${X} = ${v}${J(v, '을', '를')} 대입한다.`),
    ]) || num(`${D} km를 시속 ${X} km로 갈 때 걸리는 시간을 ${Y}시간이라 할 때, 시속 ${v} km로 가면 몇 시간이 걸리는지 구하시오.`, D / v, `${X}${Y} = ${D} → ${Y} = ${fr(D, X)} → ${X} = ${v}일 때 ${Y} = ${D / v}`, '(속력) × (시간) = (거리)가 일정 → 반비례', { unit: '시간' }); }
    if (t === 1) { const Sq = pick([24, 36, 48, 60]), w = pick(divisors(Sq).filter(d => d > 1 && d < Sq)); return ST(() => [
      SC('가로의 길이가 달라져도 변하지 않는 것은?', `넓이 ${Sq} cm²`, ['세로의 길이', '둘레의 길이'], '(가로) × (세로) = (넓이)이고, 넓이가 일정하다.'),
      SC(`${X}와 ${Y} 사이의 관계식은?`, `${Y} = ${fr(Sq, X)}`, [`${Y} = ${Sq}${X}`, `${Y} = ${Sq} − ${X}`], `(세로) = (넓이) ÷ (가로)이다. 이제 ${X} = ${w}${J(w, '을', '를')} 대입한다.`),
    ]) || num(`넓이가 ${Sq} cm²인 직사각형의 가로의 길이를 ${X} cm, 세로의 길이를 ${Y} cm라 할 때, 가로의 길이가 ${w} cm이면 세로의 길이는 몇 cm인지 구하시오.`, Sq / w, `${X}${Y} = ${Sq} → ${Y} = ${fr(Sq, X)} → ${Sq / w}`, '가로 × 세로 = 넓이(일정) → 반비례', { unit: 'cm' }); }
    const tA = pick([20, 24, 30, 36]), rA = pick([2, 3, 4, 5, 6]), P = tA * rA, xB = pick(divisors(P).filter(d => d >= 10 && d <= 60 && d !== tA));
    return ST(() => [
      SN('톱니바퀴 A에서 1분 동안 맞물리는 톱니는 모두 몇 개일까?', P, `톱니 ${tA}개가 ${rA}바퀴 → ${tA} × ${rA} = ${P} (개)`, '개'),
      SC('맞물려 도는 두 톱니바퀴에서 서로 같은 것은?', '맞물리는 톱니의 수', ['회전수', '톱니바퀴 하나의 톱니 수'], '이가 하나씩 서로 맞물리므로 지나간 톱니의 수가 같다.'),
      SC(`톱니바퀴 B에 대한 식은?`, `${X}${Y} = ${P}`, [`${Y} = ${P}${X}`, `${X} + ${Y} = ${P}`], `톱니 ${X}개가 ${Y}바퀴 → ${X}${Y}개이다. 이제 ${X} = ${xB}${J(xB, '을', '를')} 대입한다.`),
    ]) || num(`톱니가 ${tA}개인 톱니바퀴 A가 1분에 ${rA}바퀴 돌 때, A와 맞물려 도는 톱니바퀴 B의 톱니 수를 ${X}, 1분 동안 회전수를 ${Y}라 하자. B의 톱니가 ${xB}개일 때, B는 1분에 몇 바퀴 도는지 구하시오.`, P / xB,
      `맞물린 톱니 수가 같다: ${tA} × ${rA} = ${X}${Y} → ${Y} = ${fr(P, X)} → ${P / xB}바퀴`, '(톱니 수) × (회전수)가 일정 → 반비례', { unit: '바퀴' });
  });
  // 02-04 반비례 관계 y = a/x의 그래프
  add(8, '02', 4, 1, () => {
    if (chance(0.5)) { const a = RS(2, 12), pos = a > 0;
      return ST(() => [
      SN(`${X} = 1일 때 ${Y}의 값은?`, a, `점 ${pt(1, a)}${J(a, '을', '를')} 지난다.`),
      SN(`${X} = ${M}1일 때 ${Y}의 값은?`, -a, `점 ${pt(-1, -a)}${J(a, '을', '를')} 지난다.`),
      SC(`점 ${pt(1, a)}${J(a, '은', '는')} 제몇 사분면 위에 있을까?`, pos ? '제1사분면' : '제4사분면', ['제1사분면', '제2사분면', '제4사분면'], `${pt(-1, -a)}${J(a, '은', '는')} 제${pos ? 3 : 2}사분면 위에 있다. 그래프는 두 사분면에 하나씩 있는 한 쌍의 곡선이다.`),
    ]) || cho(`반비례 관계 ${Y} = ${pos ? '' : M}${fr(Math.abs(a), X)}의 그래프가 지나는 사분면은?`, pos ? '제1, 3사분면' : '제2, 4사분면', [], `${A} = ${N(a)} ${pos ? '&gt;' : '&lt;'} 0 → ${pos ? '제1, 3사분면' : '제2, 4사분면'}`, 'a > 0이면 제1, 3사분면, a < 0이면 제2, 4사분면. 좌표축과는 만나지 않는다.',
      { fixed: ['제1, 3사분면', '제2, 4사분면', '제1, 2사분면', '제3, 4사분면'] }); }
    const [p, q] = pick([[1, 4], [2, 2], [1, 3], [2, 3], [3, 2], [4, 1]]), a = p * q * (chance(0.5) ? 1 : -1);
    const others = [-a, a === 4 || a === -4 ? (a > 0 ? 9 : -9) : (a > 0 ? 4 : -4), a > 0 ? 1 : -1].filter(v => v !== a);
    return ST(() => [
      SC(`${A} = ${N(a)}이므로 그래프가 지나는 사분면은?`, a > 0 ? '제1, 3사분면' : '제2, 4사분면', ['제1, 3사분면', '제2, 4사분면'], a > 0 ? `${A} &gt; 0이면 ${X}와 ${Y}의 부호가 같다.` : `${A} &lt; 0이면 ${X}와 ${Y}의 부호가 다르다.`),
      SN(`${X} = ${p}일 때 ${Y}의 값은?`, a / p, `${N(a)} ÷ ${p} = ${N(a / p)}. 점 ${pt(p, a / p)}${J(a / p, '을', '를')} 지나는 곡선을 찾는다.`),
    ]) || cho(`다음 중 반비례 관계 ${Y} = ${a > 0 ? '' : M}${fr(Math.abs(a), X)}의 그래프는?`, svgMP('hyp', a), others.map(o => svgMP('hyp', o)), `점 ${pt(p, a / p)}${J(a / p, '을', '를')} 지나는 한 쌍의 곡선 (${a > 0 ? '제1, 3' : '제2, 4'}사분면)`, '사분면을 먼저 확인하고, 지나는 정수 점을 하나 찾자.', { grid: true });
  });
  // 02-05 반비례 관계 y = a/x의 그래프가 지나는 점
  add(8, '02', 5, 2, () => {
    const t = R(0, 2);
    if (t === 0) { const x = RS(1, 4), y = RS(1, 6), a = x * y; return ST(() => [
      SC('반비례 그래프 위의 점에서 항상 일정한 것은?', `${X}${Y}의 값`, [`${fr(Y, X)}의 값`, `${X} + ${Y}의 값`], `${Y} = ${fr(A, X)}의 양변에 ${X}를 곱하면 ${X}${Y} = ${A}이다.`),
      SC(`점 ${pt(x, y)}${J(y, '을', '를')} 넣어 ${A}를 구하는 식은?`, `${PN(x)} × ${PN(y)}`, [`${PN(y)} ÷ ${PN(x)}`, `${PN(x)} + ${PN(y)}`], `${A} = (${X}좌표) × (${Y}좌표)`),
    ]) || num(`반비례 관계 ${Y} = ${fr(A, X)}의 그래프가 점 ${pt(x, y)}${J(y, '을', '를')} 지날 때, 상수 ${A}의 값을 구하시오.`, a, `${A} = ${X}${Y} = ${PN(x)} × ${PN(y)} = ${N(a)}`, '반비례 그래프 위의 점은 xy = a를 만족한다.'); }
    if (t === 1) { const a = RS(2, 6) * pick([2, 3]), y = pick(divisors(Math.abs(a)).filter(d => d > 1)) * (chance(0.5) ? 1 : -1);
      return ST(() => [
      SC('이 그래프 위의 점이 만족시키는 식은?', `${X}${Y} = ${N(a)}`, [`${fr(Y, X)} = ${N(a)}`, `${X} + ${Y} = ${N(a)}`], `양변에 ${X}를 곱하면 ${X}${Y} = ${N(a)}이다.`),
      SC(`점 (${A}, ${N(y)})${J(y, '을', '를')} 대입하면?`, `${A} × ${PN(y)} = ${N(a)}`, [`${A} × ${PN(a)} = ${N(y)}`, `${A} + ${PN(y)} = ${N(a)}`], `${A} = ${N(a)} ÷ ${PN(y)}`),
    ]) || num(`반비례 관계 ${Y} = ${a > 0 ? '' : M}${fr(Math.abs(a), X)}의 그래프가 점 (${A}, ${N(y)})${J(y, '을', '를')} 지날 때, ${A}의 값을 구하시오.`, a / y, `${N(y)} = ${fr(N(a), A)} → ${A} = ${N(a / y)}`, '점의 좌표를 대입하자.'); }
    const n = pick([6, 8, 10, 12, 16, 18, 20]), nat = chance(0.4), c = nat ? ndiv(n) : 2 * ndiv(n);
    return ST(() => [
      nat ? SC(`${X}좌표와 ${Y}좌표가 모두 자연수이려면 ${X}는?`, `${n}의 약수`, [`${n}의 배수`, `${n}보다 작은 모든 자연수`], `${n} ÷ ${X}가 나누어떨어져야 한다.`) : SC(`${X}좌표와 ${Y}좌표가 모두 정수이려면 ${X}는?`, `${n}의 약수와 그 약수에 −를 붙인 수`, [`${n}의 약수만`, `${n}의 배수`], `${X}가 음수이면 ${Y}도 음수가 되어 정수이다.`),
      SN(`${X} = 2일 때 ${Y}의 값은?`, n / 2, `점 (2, ${n / 2})이다. 점 (${n / 2}, 2)는 다른 점이므로 따로 센다.`),
      !nat && SN(`${n}의 약수는 모두 몇 개일까?`, ndiv(n), `${divisors(n).join(', ')} → ${ndiv(n)}개. −를 붙인 수도 같은 개수만큼 있다.`, '개'),
    ]) || num(`반비례 관계 ${Y} = ${fr(n, X)}의 그래프 위의 점 중에서 ${X}좌표와 ${Y}좌표가 모두 ${nat ? '자연수' : '정수'}인 점은 모두 몇 개인지 구하시오.`, c,
      `${X}는 ${n}의 약수${nat ? '' : '(음수 포함)'}: ${divisors(n).join(', ')}${nat ? '' : `${J(n, '과', '와')} ${divisors(n).map(d => N(-d)).join(', ')}`} → ${c}개`, '약수를 짝으로 빠짐없이! 정수라면 음수 약수도 센다.', { unit: '개' });
  });
  // 02-06 반비례 관계 y = a/x의 그래프의 성질
  add(8, '02', 6, 2, () => {
    const a = RS(2, 12), pos = a > 0, ya = `${Y} = ${pos ? '' : M}${fr(Math.abs(a), X)}`;
    const T = ['좌표축과 만나지 않는다.', `점 ${pt(1, a)}${J(a, '을', '를')} 지난다.`, `제${pos ? '1, 3' : '2, 4'}사분면을 지난다.`, '한 쌍의 매끄러운 곡선이다.', `각 사분면에서 ${X}의 값이 증가하면 ${Y}의 값은 ${pos ? '감소' : '증가'}한다.`];
    const Fb = ['원점을 지난다.', `점 ${pt(a, 2)}${J(2, '을', '를')} 지난다.`, `제${pos ? '2, 4' : '1, 3'}사분면을 지난다.`, '직선이다.', `${X}축과 한 점에서 만난다.`];
    const wf = chance(0.6), right = wf ? pick(Fb) : pick(T), wr = sample(wf ? T : Fb, 3);
    return ST(() => [
      SC(`${A} = ${N(a)}이므로 그래프가 지나는 사분면은?`, `제${pos ? '1, 3' : '2, 4'}사분면`, ['제1, 3사분면', '제2, 4사분면'], pos ? `${X}와 ${Y}의 부호가 같다.` : `${X}와 ${Y}의 부호가 다르다.`),
      SN(`${X} = 1일 때 ${Y}의 값은?`, a, `점 ${pt(1, a)}${J(a, '을', '를')} 지난다.`),
      SC(`${X}에 0을 넣을 수 있을까?`, '넣을 수 없다', ['넣을 수 있다'], '0으로 나눌 수 없다. 그래서 원점을 지나지 않고 좌표축과도 만나지 않는다.'),
      [right, ...wr].some(s => s.includes('증가하면')) && SC(`각 사분면에서 ${X}의 값이 증가하면 ${Y}의 값은?`, pos ? '감소한다' : '증가한다', ['감소한다', '증가한다'], `${X} = 1, 2일 때 ${Y} = ${N(a)}, ${Q(F(a, 2))}이다.`),
    ]) || cho(`반비례 관계 ${ya}의 그래프에 대한 설명으로 ${wf ? '<b>옳지 않은</b>' : '<b>옳은</b>'} 것은?`, right, wr, `${A} = ${N(a)} → 제${pos ? '1, 3' : '2, 4'}사분면을 지나는 한 쌍의 곡선, 원점·좌표축과는 만나지 않는다.`, 'x = 0은 넣을 수 없고, y = 0도 될 수 없다.');
  });
  // 02-07 반비례 관계의 그래프가 주어진 경우 식 구하기
  add(8, '02', 7, 2, () => {
    const [p, q] = pick([[1, 4], [2, 2], [1, 3], [2, 3], [3, 2], [4, 1], [2, 1], [1, 2]]), sg = chance(0.5) ? 1 : -1, a = sg * p * q;
    return ST(() => [
      SP('그래프에 표시된 점의 좌표는?', [p, sg * q], `가로 ${p}칸, ${sg > 0 ? '위로' : '아래로'} ${q}칸이므로 ${pt(p, sg * q)}`),
      SC(`${A}를 구하는 식은?`, `${p} × ${PN(sg * q)}`, [`${PN(sg * q)} ÷ ${p}`, `${p} + ${PN(sg * q)}`], `반비례에서는 ${A} = ${X}${Y}이다.`),
    ]) || num(`아래 그래프가 나타내는 식을 ${Y} = ${fr(A, X)}라 할 때, 상수 ${A}의 값을 구하시오.${svgPL(-5, 5, { hyps: [a], pts: [{ x: p, y: sg * q }] })}`, a, `점 ${pt(p, sg * q)}${J(sg * q, '을', '를')} 지나므로 ${A} = ${p} × ${PN(sg * q)} = ${N(a)}`, '그래프 위의 정수 점을 찾아 a = xy로 구하자.');
  });
  // 02-08 정비례 관계와 반비례 관계의 그래프가 만나는 점
  add(8, '02', 8, 3, () => {
    const t = R(0, 2);
    if (t === 0) { const x = RS(1, 3), a = RS(1, 4), y = a * x, b = x * y;
      return ST(() => [
      SN(`정비례 식 ${Y} = ${A}${X}에 점 ${pt(x, y)}${J(y, '을', '를')} 대입하면 ${A}의 값은?`, a, `${N(y)} = ${A} × ${PN(x)} → ${A} = ${N(a)}`),
      SN(`반비례 식 ${Y} = ${fr(B, X)}에 점 ${pt(x, y)}${J(y, '을', '를')} 대입하면 ${B}의 값은?`, b, `${B} = ${X}${Y} = ${PN(x)} × ${PN(y)} = ${N(b)}. 이제 ${A} + ${B}를 구한다.`),
    ]) || num(`정비례 관계 ${Y} = ${A}${X}와 반비례 관계 ${Y} = ${fr(B, X)}의 그래프가 점 ${pt(x, y)}에서 만날 때, 상수 ${A}, ${B}에 대하여 ${A} + ${B}의 값을 구하시오.`, a + b, `${N(y)} = ${A} × ${PN(x)} → ${A} = ${N(a)}, ${B} = ${PN(x)} × ${PN(y)} = ${N(b)} → ${N(a + b)}`, '만나는 점은 두 그래프 위에 모두 있다. 두 식에 각각 대입!'); }
    if (t === 1) { const k = R(1, 4), x = R(1, 4), a = k * x * x;
      return ST(() => [
      SN(`만나는 점의 ${X}좌표가 ${x}이다. 정비례 식에 대입하면 ${Y}좌표는?`, k * x, k === 1 ? `${Y} = ${X}이므로 ${Y} = ${x}` : `${Y} = ${k} × ${x} = ${k * x}`),
      SC('만나는 점은 반비례 그래프 위에도 있다. 무슨 뜻일까?', `점 (${x}, ${k * x})${J(k * x, '을', '를')} ${Y} = ${fr(A, X)}에 대입해도 된다`, [`점 (${x}, ${k * x})${J(k * x, '은', '는')} 정비례 식에만 대입할 수 있다`], '두 그래프가 만나는 점은 두 식을 모두 만족시킨다.'),
    ]) || num(`정비례 관계 ${Y} = ${k === 1 ? '' : k}${X}와 반비례 관계 ${Y} = ${fr(A, X)}의 그래프가 ${X}좌표가 ${x}인 점에서 만날 때, 상수 ${A}의 값을 구하시오.`, a, `${X} = ${x}일 때 ${Y} = ${k * x} → ${A} = ${x} × ${k * x} = ${a}`, '정비례 식으로 만나는 점의 y좌표를 먼저 구하자.'); }
    const k = R(1, 4), m = R(1, 4), y = k * m, a = m * y;
    return ST(() => [
      SC(`점 (${V('m')}, ${y})${J(y, '을', '를')} 먼저 대입할 식은?`, `정비례 식 ${Y} = ${k === 1 ? '' : k}${X}`, [`반비례 식 ${Y} = ${fr(A, X)}`], `모르는 문자가 ${V('m')} 하나뿐인 식부터 푼다.`),
      SN(`${V('m')}의 값은?`, m, k === 1 ? `${y} = ${V('m')}` : `${y} = ${k} × ${V('m')} → ${V('m')} = ${m}`),
    ]) || num(`반비례 관계 ${Y} = ${fr(A, X)}와 정비례 관계 ${Y} = ${k === 1 ? '' : k}${X}의 그래프가 점 (${V('m')}, ${y})에서 만날 때, 상수 ${A}의 값을 구하시오.`, a, `${y} = ${k === 1 ? '' : k + ' × '}${V('m')} → ${V('m')} = ${m} → ${A} = ${m} × ${y} = ${a}`, '정비례 식에서 m을 먼저 구하고, 반비례 식에 대입!');
  });

  // ════════════════ 뽑기 ════════════════
  // 문제마다 씨앗(seed)을 정해 두어, 같은 씨앗이면 언제 다시 만들어도 같은 문제가 나온다 (치료실에서 틀린 문제를 다시 꺼낼 때)
  const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const seeded = (seed, f) => { const org = Math.random; Math.random = mulberry(seed); try { return f(); } finally { Math.random = org; } };
  const make = (s, seed = Math.floor(Math.random() * 1e9)) => {
    const p = seeded(seed, () => { for (let t = 0; t < 30; t++) { STP = null; const q = s.f(); if (q) return q; } return null; });
    if (!p) throw new Error('문제 생성 실패: ' + s.id);
    const f = STP; STP = null;
    p.mid = s.mid; p.sub = s.sub; p.core = s.core; p.lv = s.lv; p.sid = s.id; p.seed = seed; p.idea = p.idea || s.idea;
    p.steps = () => (f ? seeded(seed + 1, () => f().filter(Boolean)) : []);
    return p;
  };
  const list = (mid, sub) => SK.filter(s => s.mid === mid && (!sub || s.sub === sub));
  return { SK, make, list };
})();
if (typeof module !== 'undefined') module.exports = GEN;
