/* 몬스터 큐브 — 개념 비석과 개념 카드의 글과 그림.
   why·mean·how·use는 수업 노트, 개념 카드(종이)와 똑같은 글이다(뜻문장 파일). 뜻 문장을 바꿀 때는 여기 한 곳만 고치면 게임 전체가 바뀐다.
   why: [상황, 질문, [보기 2개], 답 순번, 까닭] · mean: 뜻 한 문장, blank: 그중 빈칸으로 만들 말 · how: 그래서 어떻게 푸는지 · use: 어디에 쓰는지
   나머지는 게임에서만 쓴다: no·c(종이 카드의 번호와 색) · g(비석 무늬) · sn(좁은 자리에 쓸 짧은 이름) · cue(뜻을 떠올릴 실마리) · alt(빈칸의 다른 보기) · tip(잘못 골랐을 때) · pic(그림, 0 예상 전 / 1 예상 뒤) · do(그 뜻으로 해 보는 일) */
const IDEA = (() => {
  'use strict';
  const { N, X, fr } = MK, INK = '#232742', RED = '#ff6b5b', BLU = '#4d96ff', MNT = '#1fbf94', GRY = '#9aa3bb', W = 340;
  // ── 그림 도구 ──
  const T = (x, y, t, o = {}) => `<text x="${x}" y="${y}" font-size="${o.s || 15}" text-anchor="${o.a || 'middle'}" fill="${o.c || INK}"${o.h === 0 ? '' : ' stroke="#fff" stroke-width="4" paint-order="stroke" stroke-linejoin="round"'}>${t}</text>`;
  const svg = (h, inner, lab) => `<svg class="fig ip" viewBox="0 0 ${W} ${h}" role="img" aria-label="${lab || '그림'}">${inner}</svg>`;
  const frS = (x, y, n, d, c = INK) => T(x, y - 4, n, { s: 16, c }) + `<path d="M${x - 9} ${y}h18" stroke="${c}" stroke-width="2"/>` + T(x, y + 15, d, { s: 16, c });
  // 수직선. o: y 높이, pad 양끝 여백, lab {수: 글}, from·to 실제로 그을 구간, arcs [[a, b, 글, 색, 높이]], pts [[수, 색, 위에 쓸 글]]
  const nl = (lo, hi, o = {}) => {
    const y = o.y || 74, pad = o.pad || 22, x = v => +(pad + (v - lo) / (hi - lo) * (W - 2 * pad)).toFixed(1), a = o.from ?? lo, b = o.to ?? hi, ext = Math.min(14, pad - 5);
    let s = `<path d="M${x(a) - (a === lo ? ext : 0)} ${y}H${x(b) + ext}" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/><path d="M${x(b) + ext + 3} ${y}l-9-5v10z" fill="${INK}"/>${a === lo ? `<path d="M${x(a) - ext - 3} ${y}l9-5v10z" fill="${INK}"/>` : ''}`;
    for (let v = a; v <= b; v++) { const z = v === 0; s += `<path d="M${x(v)} ${y - (z ? 9 : 6)}v${z ? 18 : 12}" stroke="${INK}" stroke-width="${z ? 3 : 2}" stroke-linecap="round"/>`; const t = o.lab ? o.lab[v] : N(v); if (t !== undefined) s += T(x(v), y + 27, t, { s: z ? 17 : 15, h: 0 }); }
    for (const [p, q, t, c, h0] of o.arcs || []) {
      const xa = x(p), xb = x(q), h = h0 || Math.min(38, 13 + 5 * Math.abs(q - p)), m = (xa + xb) / 2, cy = y - 10 - 2 * h, r = Math.atan2(y - 10 - cy, xb - m) * 180 / Math.PI;
      s += `<path class="arc" pathLength="1" d="M${xa} ${y - 10}Q${m} ${cy} ${xb} ${y - 10}" fill="none" stroke="${c}" stroke-width="3.6" stroke-linecap="round"/><path class="tipa" d="M4 0l-11-6v12z" transform="translate(${xb} ${y - 9}) rotate(${r.toFixed(1)})" fill="${c}"/>${t ? T(m, y - 10 - h - 7, t, { s: 15, c: INK }) : ''}`;
    }
    for (const [v, c, t] of o.pts || []) s += `<circle cx="${x(v)}" cy="${y}" r="7.5" fill="${c}" stroke="${INK}" stroke-width="2.4"/>${t ? T(x(v), y - 16, t) : ''}`;
    return { s: s + (o.more ? o.more(x, y) : ''), x, y };
  };
  const line = (lo, hi, o, h = 108) => svg(h, nl(lo, hi, o).s, '수직선');
  const sun = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0-21v-7M0 21v7M-21 0h-7M21 0h7M-15-15l-5-5M15-15l5-5M-15 15l-5 5M15 15l5 5" stroke="#ff9f43" stroke-width="4" stroke-linecap="round"/><circle r="14" fill="#ffd23f" stroke="${INK}" stroke-width="2.6"/></g>`;
  const snow = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0-24V24M-21-12L21 12M-21 12L21-12M-6-20l6 6 6-6M-6 20l6-6 6 6M-20-4l7.500-1.500-2-7.500M20 4l-7.500 1.500 2 7.500M-20 4l7.500 1.500-2 7.500M20-4l-7.500-1.500 2-7.500" fill="none" stroke="${BLU}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  const apple = (x, y, off) => `<g transform="translate(${x} ${y})"${off ? ' opacity=".55"' : ''}><path d="M0-9Q-15-18-15 1Q-14 16-5 16Q0 14 5 16Q14 16 15 1Q15-18 0-9Z" fill="${off ? 'none' : RED}" stroke="${INK}" stroke-width="2.6"${off ? ' stroke-dasharray="5 4"' : ''}/><path d="M0-9Q0-16 5-19" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/></g>`;
  const box = (x, y, w, h, c, r = 8, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${INK}" stroke-width="2.6" ${more}/>`;

  const L = [
    { id: 'sign', m: 2, sub: '01', cores: [1], no: 1, c: '#d9603b', g: '<big>±</big>', n: '양수와 음수', cue: '기준에서 어느 쪽?',
      why: ['어제는 영상 3도, 오늘은 영하 3도예요.', '"오늘 3도야"라고만 말하면?', ['잘 전해진다', '어느 쪽 3도인지 모른다'], 1, '숫자는 같아도 0도에서 어느 쪽인지가 달라요.'],
      mean: '부호는 기준(0)에서 어느 쪽인지 알려 주는 표시다.', blank: '어느 쪽', alt: ['몇 칸', '몇 번째'], tip: '숫자 3은 똑같았어요. 무엇이 달라서 헷갈렸을까요?',
      how: '기준을 찾고 한쪽을 +로 정하면 반대쪽은 −예요. 0은 기준이라 양수도 음수도 아니에요.', use: '기온, 건물의 층, 땅의 높이',
      pic: k => (k ? line(-4, 4, { lab: { '-3': N(-3), 0: '0 (기준)', 3: '+3' }, arcs: [[0, 3, '영상 3도', RED], [0, -3, '영하 3도', BLU]], pts: [[-3, BLU], [3, RED]] })
        : svg(96, snow(48, 48, 0.9) + sun(292, 48, 0.9) + `<path d="M104 14h132q16 0 16 16v24q0 16-16 16H182l-12 14-12-14h-54q-16 0-16-16V30q0-16 16-16z" fill="#fff" stroke="${INK}" stroke-width="2.6"/>` + T(170, 50, '오늘 3도야!', { s: 21 }))),
      do: { t: 'nl', q: '+3은 0에서 오른쪽으로 3칸이에요. 그러면 −2는 어디일까요?', lo: -4, hi: 4, given: [[3, RED]], a: [-2], no: () => '+의 반대쪽을 찾아보세요. 0에서 출발해요.', ok: '−는 +의 반대쪽! 0에서 왼쪽으로 2칸이에요.', arcs: [[0, 3, '+3', RED], [0, -2, N(-2), BLU]] } },

    { id: 'int', m: 2, sub: '01', cores: [2], no: 2, c: '#c98a12', g: '−1 0 1', n: '정수', cue: '0에서 한 칸씩!',
      why: ['자연수만 있는 세상이에요.', '3 − 5를 하면?', ['답이 없다', '답은 0이다'], 0, '0의 왼쪽에도 칸이 있어야 답 −2가 생겨요.'],
      mean: '정수는 0에서 한 칸씩 오른쪽이나 왼쪽으로 걸어서 닿는 수다.', blank: '한 칸씩', alt: ['반 칸씩', '조금씩'], tip: '3에서 −2까지 어떻게 걸어갔는지 떠올려 보세요.',
      how: '오른쪽은 양의 정수, 왼쪽은 음의 정수, 안 걸으면 0이에요. 분수 모양은 약분부터 해요.', use: '사람 수, 층수, 연속하는 수 문제',
      pic: k => (k ? line(-4, 5, { arcs: [[3, -2, '왼쪽으로 5칸', BLU]], pts: [[3, RED], [-2, BLU]] })
        : line(-4, 5, { from: 0, lab: { 0: '0', 1: '1', 2: '2', 3: '3', 4: '4', 5: '5' }, pts: [[3, RED]], more: (x, y) => `<path d="M${x(3)} ${y - 12}H${x(-2)}" stroke="${BLU}" stroke-width="3.6" stroke-dasharray="1 8" stroke-linecap="round"/><path d="M${x(-2) - 7} ${y - 12}l11-6v12z" fill="${BLU}"/>` + T(x(1), y - 25, '5칸 왼쪽으로?', { s: 15 }) + T(x(-2), y + 20, '?', { s: 26, c: GRY }) })),
      do: { t: 'nl', q: `−6/3은 어디에 있을까요?`, lo: -4, hi: 4, a: [-2], no: v => (v[0] === 2 ? '약분은 맞았어요! 부호가 −이면 어느 쪽일까요?' : '먼저 약분해 보세요. 6 ÷ 3은 몇일까요?'), ok: '−6/3 = −2, 왼쪽으로 딱 2칸! 분수 모양이지만 정수예요.', arcs: [[0, -1, '', BLU], [-1, -2, '', BLU]] } },

    { id: 'rat', m: 2, sub: '01', cores: [2], no: 3, c: '#5b8c2a', g: fr(1, 2), n: '유리수', cue: '무엇으로 쓸 수 있는 수?',
      why: ['리본 3m를 2명이 똑같이 나눠요.', '한 명의 길이를 정수로 말할 수 있을까?', ['말할 수 있다', '말할 수 없다'], 1, '3 ÷ 2는 1과 2 사이라서 분수가 필요해요.'],
      mean: '유리수는 (정수) ÷ (0이 아닌 정수), 곧 분수로 쓸 수 있는 수다.', blank: '분수', alt: ['자연수', '음수'], tip: '3 ÷ 2를 어떤 모양으로 썼는지 떠올려 보세요.',
      how: '모양 말고 "분수로 쓸 수 있나?"를 봐요. −3도 −3/1로 쓸 수 있어서 정수는 모두 유리수예요.', use: '반 개, 0.5배, 비율과 농도',
      pic: k => { const a = nl(0, 3, { y: 78, pad: 34, lab: { 0: '0', 1: '1', 2: '2', 3: '3 m' }, pts: k ? [[1.5, '#5b8c2a']] : [] }), x = a.x, h = x(1.5);
        return svg(k ? 126 : 112, (k ? box(x(0), 14, h - x(0) - 4, 26, RED, 5) + box(h + 4, 14, x(3) - h - 4, 26, '#ffd23f', 5) + `<path d="M${h} 44V68" stroke="#5b8c2a" stroke-width="3" stroke-dasharray="4 4"/>` : box(x(0), 14, x(3) - x(0), 26, RED, 5) + `<path d="M${h} 5V49" stroke="${INK}" stroke-width="2.6" stroke-dasharray="6 5"/>` + T(h, 72, '여기는 몇 m?', { s: 15 })) + a.s + (k ? frS(h, 106, 3, 2, '#3f6b14') : ''), '리본 3 m를 똑같이 둘로 나눈 그림'); },
      do: { t: 'ch', multi: 1, q: '분수로 쓸 수 있는 수를 모두 골라 보세요.', o: ['−3', '0.5', '0'], a: [0, 1, 2], no: v => (!v.includes(2) ? '0도 0/1로 쓸 수 있지 않을까요?' : '모양에 속지 마세요. −3 = −3/1처럼 바꿔 쓸 수 있나요?'), ok: '셋 다 돼요! −3 = −3/1, 0.5 = 1/2, 0 = 0/1' } },

    { id: 'line', m: 2, sub: '01', cores: [3, 4], no: 4, c: '#1f8a78', g: '<svg viewBox="0 0 40 24"><path d="M4 12h32M4 12l6-5M4 12l6 5M36 12l-6-5M36 12l-6 5M20 6v12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>', n: '수직선', cue: '수를 무엇으로 바꿀까?',
      why: ['사과 3개는 보여 줄 수 있어요.', '사과로 −3개도 보여 줄 수 있을까?', ['보여 줄 수 있다', '보여 줄 수 없다'], 1, '개수 대신 위치로 바꾸면 음수도 보여요.'],
      mean: '수직선은 수를 위치로 바꾸어 보여 주는 그림이다.', blank: '위치', alt: ['개수', '부호'], tip: '사과로는 안 됐는데, 무엇으로 바꾸니 −3이 보였나요?',
      how: '부호는 방향, 숫자는 0에서 간 칸 수예요. 두 수의 가운데는 사이 칸 수의 절반만큼 간 곳이에요.', use: '절댓값, 크기 비교, 좌표평면',
      pic: k => (k ? line(-4, 4, { arcs: [[0, -3, '왼쪽으로 3칸', BLU]], pts: [[-3, BLU]] })
        : svg(92, [34, 72, 110].map(x => apple(x, 38)).join('') + T(72, 80, '3개', { s: 17, h: 0 }) + `<path d="M170 14v62" stroke="${GRY}" stroke-width="2.4" stroke-dasharray="4 6" stroke-linecap="round"/>` + [230, 268, 306].map(x => apple(x, 38, 1)).join('') + T(268, 80, '−3개?', { s: 17, h: 0 }))),
      do: { t: 'nl', q: '−1과 5의 한가운데를 눌러 보세요.', lo: -2, hi: 6, given: [[-1, RED], [5, RED]], a: [2], no: () => '두 점 사이가 모두 몇 칸인지 세고, 그 절반만큼 가 보세요.', ok: '사이가 6칸이니까 절반은 3칸! −1에서 오른쪽으로 3칸 가면 2예요.', arcs: [[-1, 2, '3칸', RED], [5, 2, '3칸', RED]] } },

    { id: 'abs', m: 2, sub: '02', cores: [1, 2, 3, 4], no: 5, c: '#2a76c4', g: `|${X}|`, n: '절댓값', cue: '0에서부터의 무엇?',
      why: ['−5와 3이 있어요.', '0에서 더 멀리 있는 수는?', ['−5', '3'], 0, '0까지 −5는 5칸, 3은 3칸이에요.'],
      mean: '절댓값은 0에서부터의 거리다.', blank: '거리', alt: ['순서', '부호'], tip: '0까지 몇 칸인지 세었던 것을 떠올려 보세요.',
      how: '거리라서 음수가 될 수 없어요. |x| = 3이면 0의 양쪽으로 3칸, 그래서 3과 −3이에요.', use: '오차, 음수의 크기 비교, 덧셈',
      pic: k => line(-5, 5, { arcs: k ? [[0, -5, '5칸', BLU], [0, 3, '3칸', RED]] : [], pts: [[-5, BLU], [3, RED]] }),
      do: { t: 'nl', multi: 1, q: '|x| = 3인 곳을 모두 눌러 보세요.', lo: -4, hi: 4, a: [-3, 3], no: v => (v.length === 1 && Math.abs(v[0]) === 3 ? '0에서 3칸 떨어진 곳이 한쪽에만 있을까요?' : '0에서 몇 칸 떨어져 있는지 세어 보세요.'), ok: '0에서 3칸인 곳은 양쪽에 하나씩! 그래서 답이 두 개예요.', arcs: [[0, 3, '3칸', RED], [0, -3, '3칸', BLU]] } },

    { id: 'cmp', m: 2, sub: '02', cores: [5], no: 6, c: '#6a55c2', g: '<big>&lt;</big>', n: '수의 크기 비교', sn: '크기 비교', cue: '어느 쪽에 있을수록 클까?',
      why: ['하루는 −2도, 하루는 −5도예요.', '더 따뜻한 날은?', ['−2도', '−5도'], 0, '−2가 수직선에서 더 오른쪽에 있어요.'],
      mean: '수직선에서 오른쪽에 있을수록 큰 수다.', blank: '오른쪽', alt: ['왼쪽', '0에서 먼 쪽'], tip: '더 따뜻했던 −2가 −5의 어느 쪽에 있었나요?',
      how: '음수끼리는 절댓값이 클수록 0에서 왼쪽으로 멀어요. 그래서 더 작아요.', use: '기온, 점수, 순위 비교',
      pic: k => line(-6, 2, { pts: [[-5, BLU, k ? '−5도' : ''], [-2, k ? RED : BLU, k ? '−2도' : '']], more: (x, y) => (k ? `<path class="arc" pathLength="1" d="M${x(-5)} 28H${x(1) + 8}" stroke="${RED}" stroke-width="4" stroke-linecap="round"/><path class="tipa" d="M${x(1) + 16} 28l-11-7v14z" fill="${RED}"/>` + T(x(-2), 19, '오른쪽일수록 따뜻해요', { s: 15 }) : '') }),
      do: { t: 'nl', q: '−4와 −1 중에서 더 작은 수를 눌러 보세요.', lo: -6, hi: 2, given: [[-4, BLU], [-1, BLU]], a: [-4], no: v => (v[0] === -1 ? '오른쪽에 있을수록 커요. 그러면 작은 수는 어느 쪽일까요?' : '−4와 −1 중에서 골라 보세요.'), ok: '−4가 더 왼쪽에 있어요. 0에서 더 멀지만 수는 더 작아요.', arcs: [[0, -4, '4칸', BLU], [0, -1, '1칸', RED, 9]] } },

    { id: 'ineq', m: 2, sub: '02', cores: [6], no: 7, c: '#b8478f', g: '<big>≤</big>', n: '부등호', cue: '어느 쪽이 크고, 같아도 될까?',
      why: ['"키 120cm 이상만 탈 수 있어요."', '딱 120cm인 사람은?', ['탈 수 있다', '탈 수 없다'], 0, '이상은 같은 경우도 들어가요.'],
      mean: '부등호는 어느 쪽이 큰지, 같아도 되는지를 알려 주는 기호다.', blank: '같아도', alt: ['더해도', '바꿔도'], tip: '키가 딱 120cm인 사람은 어떻게 되었나요?',
      how: '"크지 않다"는 큰 경우만 뺀 말이에요. 작은 경우와 같은 경우가 남아서 ≤예요.', use: '키 제한, 나이 제한, 중2 부등식',
      pic: k => line(117, 123, { lab: { 118: '118', 119: '119', 120: '120', 121: '121', 122: '122' }, more: (x, y) => (k ? `<path class="arc" pathLength="1" d="M${x(120)} ${y - 26}H${x(123) + 6}" stroke="${MNT}" stroke-width="5" stroke-linecap="round"/><path class="tipa" d="M${x(123) + 15} ${y - 26}l-12-7v14z" fill="${MNT}"/><path d="M${x(120)} ${y - 26}V${y}" stroke="${MNT}" stroke-width="3"/><circle cx="${x(120)}" cy="${y - 26}" r="7" fill="${MNT}" stroke="${INK}" stroke-width="2.4"/>` + T(x(121.6), y - 40, '탈 수 있어요', { s: 15 }) + T(x(118.4), y - 22, '못 타요', { s: 15, c: '#555d7d' }) : T(x(120), y - 24, '딱 120cm', { s: 16 })) + `<circle cx="${x(120)}" cy="${y}" r="7.5" fill="${k ? MNT : '#ffd23f'}" stroke="${INK}" stroke-width="2.4"/>` }),
      do: { t: 'nl', multi: 1, q: '"2보다 크지 않은" 정수를 모두 눌러 보세요.', lo: -1, hi: 4, a: [-1, 0, 1, 2], no: v => (v.some(x => x > 2) ? '2보다 큰 수가 들어 있어요. 큰 수만 빼 보세요.' : !v.includes(2) ? '2는 2보다 클까요? 크지 않다면 2도 들어가요.' : '2보다 작은 수도 빠짐없이 골라 보세요.'), ok: '큰 수만 뺐더니 2와 같거나 작은 수가 남았어요. 그래서 x ≤ 2!', more: (x, y) => `<path class="arc" pathLength="1" d="M${x(2)} ${y - 30}H${x(-1) - 6}" stroke="${MNT}" stroke-width="5" stroke-linecap="round"/><path class="tipa" d="M${x(-1) - 14} ${y - 30}l12-7v14z" fill="${MNT}"/><path d="M${x(2)} ${y - 30}V${y}" stroke="${MNT}" stroke-width="3"/><circle cx="${x(2)}" cy="${y - 30}" r="7" fill="${MNT}" stroke="${INK}" stroke-width="2.4"/>` + T(x(0.5), y - 43, '2와 같거나 작아요', { s: 15 }) } }];

  const by = {}; L.forEach(c => (by[c.id] = c));
  // 글 속의 3/2는 세로 분수로, |x|와 x ≤ 의 x는 문자 모양으로. 식은 줄 끝에서 잘리지 않게
  const show = s => String(s).replace(/([≤≥−+])(?=[가-힣])/g, '$1\u2060').replace(/(\S+) ([=≤]) (?=\S)/g, '$1\u2060&nbsp;$2&nbsp;').replace(/(\d+)\/(\d+)/g, (m, a, b) => fr(a, b)).replace(/\bx\b/g, X);
  return { L, by, of: m => L.filter(c => c.m === m), nl, svg, show };
})();
if (typeof module !== 'undefined') module.exports = IDEA;
