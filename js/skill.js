/* 몬스터 큐브 — 스킬 배틀에 쓰는 것들: 원소 상성, 스킬 숫자, 아이콘, 번쩍이는 효과, 보스의 개념 공격 문제.
   화면과 차례는 game.js가 맡고, 여기는 글·그림·숫자만 있다. 세기를 바꿀 때는 P만 고치면 된다. */
const SKILL = (() => {
  'use strict';
  const INK = '#232742', { R, pick, shuffle, chance, N, X, J, fr, gcd } = MK, f1 = v => Math.round(v * 10) / 10;

  // ════════ 원소 ════════
  // beat: 잘 통하는 상대. 게임 화면에서는 누가 누구에게 강한지 알려 주지 않는다 (스스로 알아내는 재미). 글이나 표시를 새로 넣을 때도 말하지 않기
  const EL = {
    f: { n: '불', c: '#ff6b3d', l: '#ffc46b', d: '#c93d17', sk: '불꽃 폭발', s: '계속 태우기', big: '불덩이 던지기', beat: 'i', t: '맞은 뒤에도 두 차례 동안 불이 붙어 있다.' },
    w: { n: '물', c: '#3f8cff', l: '#a9d1ff', d: '#1f5fd0', sk: '치유의 물결', s: '체력 회복', big: '물대포', beat: 'f', t: '때리면서 우리 편 체력을 30% 채운다.' },
    t: { n: '번개', c: '#f2b705', l: '#fff3a6', d: '#a87400', sk: '번개 창', s: '한 방에 집중', big: '벼락', beat: 'w', t: '힘을 한 방에 모아 내리꽂는다.' },
    e: { n: '대지', c: '#b07a43', l: '#e8bd86', d: '#7a4e22', sk: '바위 방패', s: '다음 공격 막기', big: '돌덩이 굴리기', beat: 't', t: '때리고 바위 방패를 세운다. 큰 공격을 막으면 상대에게 빈틈이 생긴다.' },
    i: { n: '얼음', c: '#35b9dd', l: '#d9f7ff', d: '#1a86a8', sk: '얼음 가시', s: '큰 공격 늦추기', big: '눈덩이 던지기', beat: 'e', t: '상대가 모으던 큰 공격을 한 칸 뒤로 민다.' },
  };
  const ELS = ['f', 'w', 't', 'e', 'i'];
  // 숫자. 공격력 1을 기준으로 한 배수다 (모의 실험으로 맞춘 값)
  const P = { adv: 1.5, weak: 0.7, mate: 1.2, open: 2, hint: 0.6, el: { f: 0.9, w: 0.6, t: 1.25, e: 0.6, i: 0.8 }, burn: 0.25, burnT: 2, heal: 0.3, ult: 2.5, gauge: 3,
    wrong: 0.3, big: 0.45, all: 0.2, pat: 0.35, wildHp: 4.2, wildMin: 2.8, bossHp: 12.5, patHp: 14.5, castW: 3, castB: 3, castP: 2, rest: 1, restJ: 3, restC: 2 };
  const adv = (a, d) => (!a || !d ? 1 : EL[a].beat === d ? P.adv : EL[d].beat === a ? P.weak : 1);
  const JOB = {
    sword: { n: '연속 베기', s: '두 번, 콤보면 세 번', t: '두 번 벤다. 콤보가 3부터는 세 번 벤다.', c: '#ff6b5b' },
    mage: { n: '원소 폭발', s: '다섯 원소를 한꺼번에', t: '다섯 원소를 모아 한꺼번에 터뜨린다.', c: '#7b6cf6' },
    guard: { n: '수호의 빛', s: '막기 + 모두 회복', t: '다음 공격을 막고 우리 편 모두의 체력을 25% 채운다.', c: '#3f8fe0' },
    scout: { n: '빈틈 찾기', s: '다음 공격 2배', t: '상대의 빈틈을 찾아내고 코인도 줍는다. 다음 공격이 2배!', c: '#1fbf94' } };
  // 개념 카드 스킬: 비석을 되살려 받은 카드가 배틀에서도 힘을 낸다. 효과가 곧 그 개념의 뜻이다
  const CARD = {
    sign: { n: '부호 뒤집기', s: '피해를 회복으로', t: '−를 뒤집으면 +! 다음에 받을 피해가 회복으로 바뀐다.' },
    int: { n: '한 칸 뒤로', s: '큰 공격 늦추기', t: '정수는 한 칸씩! 상대의 큰 공격을 한 칸 뒤로 민다.' },
    rat: { n: '조각 베기', s: '남은 체력의 일부를', t: '전체를 똑같이 나눈 것 가운데 하나만큼 벤다.' },
    line: { n: '수직선 질주', s: '콤보만큼 멀리', t: '콤보 수만큼 칸을 달려가 부딪친다. 멀리 달릴수록 세다.' },
    abs: { n: '거리 화살', s: '양쪽을 한꺼번에', t: '0에서 같은 거리인 곳은 양쪽에 하나씩! 화살 두 개가 나간다.' },
    cmp: { n: '큰 수 뽑기', s: '더 큰 수의 힘으로', t: '두 수를 뽑아 수직선에서 더 오른쪽에 있는 수의 힘으로 때린다.' },
    ineq: { n: '이하 방패', s: '피해를 작게 막기', t: '다음 두 번은 받는 피해가 정해진 수 이하가 된다.' } };

  // ════════ 아이콘 (48×48) ════════
  const K = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`, sv = (s, vb = '0 0 48 48') => `<svg viewBox="${vb}" aria-hidden="true">${s}</svg>`;
  const EG = {
    f: `<path d="M25 3C26 12 40 16 40 30A16 15.500 0 0 1 8 30C8 22 13 18 16 12C17 17 19 19 22 20C25 15 26 9 25 3Z" fill="#ff6b3d" ${K}/><path d="M24.500 24C29 28 32 31 32 35.500A7.800 7.800 0 0 1 16.400 35.500C16.400 31 20 28 24.500 24Z" fill="#ffd23f"/>`,
    w: `<path d="M24 3C33 15 40 22 40 30.500A16 15 0 0 1 8 30.500C8 22 15 15 24 3Z" fill="#4d96ff" ${K}/><path d="M14.500 30.500Q15 38 22 39.500" fill="none" stroke="#fff" stroke-width="3.600" stroke-linecap="round"/><path d="M24 12Q29 19 31 23" fill="none" stroke="#a9d1ff" stroke-width="3.400" stroke-linecap="round"/>`,
    t: `<path d="M29 2L8 27H20.500L15.500 46L40 19.500H27Z" fill="#ffd23f" ${K}/><path d="M26 9L16 22" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"/>`,
    e: `<path d="M5 35L10 17L22 7L37 12L44 29L37 42H12Z" fill="#b98049" ${K}/><path d="M10 17L23 22L37 12L22 7Z" fill="#e3b67e"/><path d="M10 17L23 22L37 12M23 22L20 41M23 22L43 29" fill="none" stroke="${INK}" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"/><path d="M5 35L10 17L22 7L37 12L44 29L37 42H12Z" fill="none" ${K}/>`,
    i: `<path d="M11 45L4 28L11 17L18 28Z" fill="#a4e8fa" ${K}/><path d="M37 45L30 28L37 17L44 28Z" fill="#7fd6f0" ${K}/><path d="M24 45L14 21L24 3L34 21Z" fill="#d9f7ff" ${K}/><path d="M24 3V45M14 21H34" stroke="${INK}" stroke-width="1.800" opacity=".45"/><path d="M20 15L23 9" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
  };
  const elIcon = e => sv(EG[e]);
  const ICON = {
    ult: sv(`<path d="M3 39L16 13L29 39Z" fill="#ff8fab" ${K}/><path d="M19 39L32 13L45 39Z" fill="#7fb2ff" ${K}/><path d="M24 29.500L29 39H19Z" fill="#fff"/><path d="M24 29.500L29 39H19Z" fill="none" ${K}/><path d="M24 1l2 5 5 .8-3.800 3.600 1 5.200-4.200-2.600-4.200 2.600 1-5.200L17 6.800 22 6z" fill="#ffd23f" stroke="${INK}" stroke-width="2.200" stroke-linejoin="round"/>`),
    sword: sv(`<path d="M6 34Q26 30 40 6Q34 32 10 40Z" fill="#fff" ${K}/><path d="M12 44Q32 40 45 20Q40 41 18 47Z" fill="#ffb3a8" ${K}/><path d="M3 23Q18 20 28 3Q24 23 6 29Z" fill="#ffd23f" ${K}/>`),
    mage: sv(`<circle cx="24" cy="24" r="12" fill="#b9a8ff" ${K}/><path d="M24 15l2.600 6 6.400.6-4.900 4.200 1.600 6.300L24 28.700l-5.700 3.400 1.600-6.300-4.900-4.200 6.400-.6z" fill="#fff"/>${[['f', 0], ['w', 72], ['t', 144], ['e', 216], ['i', 288]].map(([e, a]) => `<circle cx="${f1(24 + 18.500 * Math.sin(a * Math.PI / 180))}" cy="${f1(24 - 18.500 * Math.cos(a * Math.PI / 180))}" r="4.600" fill="${EL[e].c}" stroke="${INK}" stroke-width="2.200"/>`).join('')}`),
    guard: sv(`<path d="M24 3L42 9Q43 33 24 45Q5 33 6 9Z" fill="#8fc6ff" ${K}/><path d="M24 9L36.500 13Q37 30 24 38.500Z" fill="#c9e5ff"/><path d="M24 33C17 28 14.500 24.800 14.500 21.200A5 5 0 0 1 24 19.200A5 5 0 0 1 33.500 21.200C33.500 24.800 31 28 24 33Z" fill="#ff7f9d" stroke="${INK}" stroke-width="2.400" stroke-linejoin="round"/>`),
    scout: sv(`<circle cx="21" cy="21" r="16" fill="#d8fbef" ${K}/><circle cx="21" cy="21" r="9" fill="none" stroke="#1fbf94" stroke-width="3"/><circle cx="21" cy="21" r="3" fill="#ff6b5b"/><path d="M21 1V10M21 32V41M1 21H10M32 21H41" ${K}/><path d="M33 33L44 44" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M33 33L44 44" stroke="#ffd23f" stroke-width="3.400" stroke-linecap="round"/>`),
  };
  // ════════ 번쩍이는 효과 (가운데가 0,0인 120칸 그림) ════════
  const fv = (s, cls = '') => `<svg class="${cls}" viewBox="-60 -60 120 120" overflow="visible">${s}</svg>`, dl = t => `style="animation-delay:${t}s"`;
  const ring = (c, t = 0) => `<circle class="fx-ring" r="26" fill="none" stroke="${c}" stroke-width="9" ${dl(t)}/>`;
  const burst = (c, l, t = 0, k = 0.62) => `<g transform="scale(${k})"><path class="fx-pop" ${dl(t)} d="M0-46L10-17L38-31L22-5L50 8L20 13L26 42L1 23L-24 42L-19 13L-49 9L-22-6L-37-32L-10-17Z" fill="${l}" stroke="${c}" stroke-width="9" stroke-linejoin="round"/></g>`;
  const FX = {
    slash: n => fv(Array.from({ length: n }, (_, i) => { const d = ['M-44-34Q8-22 42 40', 'M44-34Q-8-22-42 40', 'M-50 6Q0-14 50 4'][i % 3]; return `<path class="fx-sl" pathLength="1" d="${d}" fill="none" stroke="${INK}" stroke-width="17" stroke-linecap="round" ${dl(i * 0.16)}/><path class="fx-sl" pathLength="1" d="${d}" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" ${dl(i * 0.16)}/>`; }).join('')),
    f: () => fv(ring('#ff8a3d') + [[-34, 26, 1], [32, 28, 1.05], [-14, 34, 1.35], [16, 36, 1.3], [0, 40, 1.75]].map(([x, y, s], i) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="fx-flame" ${dl(i * 0.05)}><path d="M0 0C-16 0-19-14-11-25C-9-19-6-17-3-17C-3-27-1-34 6-41C6-29 17-24 17-11C17-4 10 0 0 0Z" fill="#ff6b3d" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M0-2C-8-2-8-10 0-18C8-10 9-2 0-2Z" fill="#ffd23f"/></g></g>`).join('')),
    w: () => fv(ring('#7fbcff') + `<g class="fx-wave"><path d="M-58 40Q-50-6-14-22Q18-36 34-12Q18-16 14-1Q30-2 38 10Q52 24 58 40Z" fill="#4d96ff" stroke="${INK}" stroke-width="3.400" stroke-linejoin="round"/><path d="M-44 34Q-36 2-10-9M-26 34Q-20 14-4 6" fill="none" stroke="#cfe6ff" stroke-width="5" stroke-linecap="round"/></g>` + [[-46, -26], [-18, -46], [22, -50], [48, -24], [54, 4]].map(([x, y], i) => `<circle class="fx-drop" cx="${x}" cy="${y}" r="${6 - i % 2 * 2}" fill="#a9d1ff" stroke="${INK}" stroke-width="2.400" ${dl(0.12 + i * 0.03)}/>`).join('')),
    t: () => fv(ring('#ffe14d', 0.1) + `<path class="fx-bolt" d="M18-150L-26-46H-2L-26 6H-6L-20 52L36-20H12L34-64H12L40-150Z" fill="#ffe14d" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path class="fx-bolt" d="M20-138L-12-54H10L-12-4" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`),
    e: () => fv([[-28, 30, 0.85, 0], [30, 32, 0.8, 0.1], [0, 26, 1.35, 0.05]].map(([x, y, s, t]) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="fx-rock" ${dl(t)}><path d="M-22 10L-19-10L-6-22L12-18L22-1L16 12Z" fill="#b98049" stroke="${INK}" stroke-width="3.400" stroke-linejoin="round"/><path d="M-19-10L-2-4L12-18L-6-22Z" fill="#e3b67e"/><path d="M-2-4L-6 11" stroke="${INK}" stroke-width="2"/></g></g>`).join('') + [[-46, 40], [46, 40], [-20, 47], [22, 47]].map(([x, y], i) => `<circle class="fx-drop" cx="${x}" cy="${y}" r="8" fill="#e8d4b8" ${dl(0.2 + i * 0.02)}/>`).join('')),
    i: () => fv(ring('#bff0ff') + [[-34, 46, 0.8, -14, 0], [34, 46, 0.8, 14, 0.04], [-15, 48, 1.15, -6, 0.07], [17, 48, 1.1, 6, 0.1], [0, 50, 1.6, 0, 0.13]].map(([x, y, s, r, t]) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><g class="fx-spike" ${dl(t)}><path d="M-12 0L-8-34L0-58L8-34L12 0Z" fill="#c9f3ff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M0-52V-4" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g></g>`).join('')),
    ult: () => fv(`<g class="fx-triL"><path d="M-52 34L-18-34L16 34Z" fill="#ff8fab" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></g><g class="fx-triR"><path d="M-16 34L18-34L52 34Z" fill="#7fb2ff" stroke="${INK}" stroke-width="5" stroke-linejoin="round" fill-opacity=".9"/></g>` + burst('#ffd23f', '#fff', 0.3, 0.9) + ring('#ffd23f', 0.32) + ring('#fff', 0.42)),
    hit: (c = '#ffd23f') => fv(burst(c, '#fff') + ring(c, 0.05)),
    sup: () => fv(ring('#fff') + ring('#ff5a36', 0.08) + Array.from({ length: 10 }, (_, i) => `<g transform="rotate(${i * 36 + 8})"><path class="fx-ray" d="M-4-24L0-58L4-24Z" fill="${i % 2 ? '#ffd23f' : '#ff7a3c'}" stroke="${INK}" stroke-width="2.200" stroke-linejoin="round" ${dl(0.02 * (i % 3))}/></g>`).join('')),
    nova: () => fv(ELS.map((e, i) => `<g transform="rotate(${i * 72})"><g class="fx-in" ${dl(i * 0.05)}><g transform="rotate(${-i * 72}) scale(.62) translate(-24 -24)">${EG[e]}</g></g></g>`).join('') + ELS.map((e, i) => ring(EL[e].c, 0.52 + i * 0.06)).join('') + burst('#7b6cf6', '#fff', 0.52, 0.95)),
    heal: () => fv([[-34, 26], [30, 30], [-8, 6], [14, -14], [-28, -20]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><path class="fx-up" ${dl(i * 0.07)} d="M-4-12h8v8h8v8h-8v8h-8v-8h-8v-8h8z" fill="#5fe0a0" stroke="${INK}" stroke-width="2.600" stroke-linejoin="round"/></g>`).join('')),
    block: () => fv(`<circle class="fx-bub" r="50" fill="rgba(180,225,255,.4)" stroke="#fff" stroke-width="5"/><g class="fx-pop"><path d="M0-30L25-21Q26 13 0 30Q-26 13-25-21Z" fill="#8fc6ff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M-10-1l7 8 14-16" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>`),
    claw: () => fv([-24, 0, 24].map((x, i) => `<path class="fx-sl" pathLength="1" d="M${x + 16}-46Q${x + 8} 4 ${x - 14} 44" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round" ${dl(i * 0.05)}/><path class="fx-sl" pathLength="1" d="M${x + 16}-46Q${x + 8} 4 ${x - 14} 44" fill="none" stroke="#d9f7ff" stroke-width="9" stroke-linecap="round" ${dl(i * 0.05)}/>`).join('')),
    arrows: () => fv(`<g class="fx-arL"><path d="M-120 0H-24" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M-120 0H-24" stroke="#ffd23f" stroke-width="6" stroke-linecap="round"/><path d="M-6 0L-32-14V14Z" fill="#ff6b5b" stroke="${INK}" stroke-width="3.400" stroke-linejoin="round"/></g><g class="fx-arR"><path d="M120 0H24" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M120 0H24" stroke="#ffd23f" stroke-width="6" stroke-linecap="round"/><path d="M6 0L32-14V14Z" fill="#4d96ff" stroke="${INK}" stroke-width="3.400" stroke-linejoin="round"/></g>`),
  };

  // ════════ 보스의 개념 공격 (영하늑대) ════════
  // 한 문제: { id, c(쓰는 개념), n(공격 이름), shout, ask, sub, kind, items…, ok(고른 것), win(글), lose(글), pic }
  // kind: line 수직선에서 설 자리 고르기 · pick 네 마리 중 하나 · shield 방패 셋 중 하나 · multi 구슬 모두 고르기
  const NOTE = {
    lt: { w: n => `${n}보다 작은`, f: (a, n) => a < n, s: '<' }, le: { w: n => `${n} 이하인`, f: (a, n) => a <= n, s: '≤' },
    gt: { w: n => `${n}보다 큰`, f: (a, n) => a > n, s: '>' }, ge: { w: n => `${n} 이상인`, f: (a, n) => a >= n, s: '≥' } };
  const stormPic = (op, n, v) => {   // 얼어붙은 곳을 하늘색으로 칠한 수직선
    const inn = op === 'lt' || op === 'le', dot = op === 'le' || op === 'ge';
    const a = IDEA.nl(-5, 5, { y: 58, arcs: [], pts: [] }), x = a.x, bar = (p, q) => `<rect x="${Math.min(p, q)}" y="34" width="${Math.abs(q - p)}" height="24" fill="#8fdcf5" opacity=".75"/>`;
    const zone = inn ? bar(x(-n), x(n)) : bar(x(-5) - 14, x(-n)) + bar(x(n), x(5) + 14);
    const edge = [-n, n].map(q => `<circle cx="${x(q)}" cy="58" r="7" fill="${dot ? '#35b9dd' : '#fff'}" stroke="${INK}" stroke-width="2.600"/>`).join('');
    const me = v === undefined ? '' : `<path d="M${x(v)} 33l-8-13h16z" fill="${op && NOTE[op].f(Math.abs(v), n) ? '#ff6b5b' : '#1fbf94'}" stroke="${INK}" stroke-width="2.400" stroke-linejoin="round"/><text x="${x(v)}" y="15" font-size="14" text-anchor="middle" fill="${INK}">나</text>`;
    return IDEA.svg(94, zone + a.s + edge + me, '얼어붙은 곳을 칠한 수직선');
  };
  const storm = () => {
    const op = pick(['lt', 'lt', 'le', 'gt', 'ge']), n = R(2, 4), O = NOTE[op], iced = v => O.f(Math.abs(v), n), inn = op === 'lt' || op === 'le';
    const why = v => { const a = Math.abs(v), same = a === n; return !v ? '0은 제자리라서 절댓값이 0이다.' : `${N(v)}${J(v, '은', '는')} 0에서 ${same ? '딱 ' : ''}${a}칸 떨어진 곳이라 절댓값이 ${a}${J(a, '이다', '다')}.`; };
    const end = v => { const a = Math.abs(v), same = a === n, hit = iced(v);
      if (op === 'lt') return hit ? `${n}보다 작아서 얼어붙었다.` : same ? `${n}${J(n, '은', '는')} ${n}보다 작지 않으니까 안전!` : `${n}보다 작지 않으니까 안전!`;
      if (op === 'gt') return hit ? `${n}보다 커서 얼어붙었다.` : same ? `${n}${J(n, '은', '는')} ${n}보다 크지 않으니까 안전!` : `${n}보다 크지 않으니까 안전!`;
      if (op === 'le') return hit ? (same ? `${n} 이하에는 ${n}도 들어가서 얼어붙었다.` : `${n} 이하라서 얼어붙었다.`) : `${n} 이하가 아니니까 안전!`;
      return hit ? (same ? `${n} 이상에는 ${n}도 들어가서 얼어붙었다.` : `${n} 이상이라서 얼어붙었다.`) : `${n} 이상이 아니니까 안전!`; };
    return { id: 'storm', c: 'abs', n: '눈보라', shout: '아우우~ 전부 얼려 주마!', ask: `절댓값이 <b>${O.w(n)}</b> 곳이 모두 얼어붙는다!`, sub: '얼지 않는 자리를 누르고 버티자.', kind: 'line', lo: -5, hi: 5, start: inn ? 0 : pick([-5, 5]), iced, op, k: n,
      ok: v => !iced(v), win: v => `${why(v)} ${end(v)}`, lose: v => `${why(v)} ${end(v)}`, pic: v => stormPic(op, n, v) };
  };
  // 정수, 분수, 소수가 섞인 수 네 개
  const num = k => {
    if (k === 'i') { const v = R(-9, 9); return { v, h: N(v) }; }
    if (k === 'd') { let t; do t = R(-65, 65); while (t % 10 === 0); return { v: t / 10, h: MK.dec(t, 1) }; }
    let n, d; do { d = pick([2, 2, 3, 4, 5]); n = R(1, 4 * d); } while (gcd(n, d) !== 1); const s = chance(0.55) ? -1 : 1; return { v: s * n / d, h: (s < 0 ? '−' : '') + fr(n, d) };
  };
  const clone = () => {
    const q = pick(['min', 'min', 'max', 'far', 'near']), far = q === 'far' || q === 'near', key = x => (far ? Math.abs(x.v) : x.v);
    let L; do { L = shuffle([num('i'), num('i'), num('f'), num('d')]); } while (L.filter(x => x.v < 0).length < 2 || L.filter(x => x.v < 0).length > 3 || L.some((a, i) => L.some((b, j) => i < j && Math.abs(key(a) - key(b)) < 0.45)));
    const ord = L.map((x, i) => i).sort((a, b) => key(L[a]) - key(L[b])), a = q === 'min' || q === 'near' ? ord[0] : ord[3], t = { min: '가장 작은 수', max: '가장 큰 수', far: '절댓값이 가장 큰 수', near: '절댓값이 가장 작은 수' }[q];
    const line = far ? ord.map(i => `<span class="nb">|${L[i].h}| = ${L[i].h.replace('−', '')}</span>`).join(', ') : ord.map(i => L[i].h).join(' &lt; ');
    const body = far ? `0에서의 거리를 재 보면 ${line}` : `수직선의 왼쪽부터 늘어놓으면 <span class="nb">${line}</span>`;
    return { id: 'clone', c: far ? 'abs' : 'cmp', n: '그림자 분신', shout: '진짜 나를 찾을 수 있을까?', ask: `<b>${t}</b>를 든 늑대가 진짜다!`, sub: '진짜 늑대를 눌러 공격하자.', kind: 'pick', items: L.map(x => x.h), vals: L.map(x => x.v), q, a,
      ok: i => i === a, win: () => `${body}. 그래서 ${t}는 ${L[a].h}!`, lose: () => `${body}. 그래서 ${t}는 <b>${L[a].h}</b>.` };
  };
  const LO = { ge: ['이상', 1], gt: ['초과', 0], big: ['보다 크고', 0], nsm: ['보다 작지 않고', 1] }, HI = { le: ['이하', 1], lt: ['미만', 0], sm: ['보다 작은', 0], nbg: ['보다 크지 않은', 1] };
  const ineqH = (a, b, l, r) => `<span class="nb">${N(a)} ${l ? '≤' : '&lt;'} ${X} ${r ? '≤' : '&lt;'} ${N(b)}</span>`;
  const breath = () => {
    const a = R(-7, 1), b = a + R(3, 7), [p, q] = pick([['ge', 'lt'], ['gt', 'le'], ['ge', 'le'], ['big', 'sm'], ['nsm', 'sm'], ['big', 'nbg'], ['nsm', 'nbg']]), l = LO[p][1], r = HI[q][1];
    const short = p === 'ge' || p === 'gt', w = short ? `${N(a)} ${LO[p][0]} ${N(b)} ${HI[q][0]}` : `${N(a)}${LO[p][0]} ${N(b)}${HI[q][0]}`;
    const combos = [[1, 1], [1, 0], [0, 1], [0, 0]].filter(([x, y]) => x !== l || y !== r), items = shuffle([[l, r], ...(l !== r ? [[r, l], pick(combos.filter(([x, y]) => x !== r || y !== l))] : shuffle(combos).slice(0, 2))]), i0 = items.findIndex(([x, y]) => x === l && y === r);
    const T = { ge: '이상은 같아도 되니까 ≤', gt: '초과는 같으면 안 되니까 &lt;', big: '‘보다 크다’는 같으면 안 되니까 &lt;', nsm: '‘작지 않다’는 크거나 같다는 말이라 ≤', le: '이하는 같아도 되니까 ≤', lt: '미만은 같으면 안 되니까 &lt;', sm: '‘보다 작다’는 같으면 안 되니까 &lt;', nbg: '‘크지 않다’는 작거나 같다는 말이라 ≤' };
    return { id: 'breath', c: 'ineq', n: '얼음 숨결', shout: '내 숨결을 막아 봐라!', ask: `온도 ${X}가 <b>${w}</b>${short ? '인' : ''} 찬 바람이 온다!`, sub: '꼭 맞는 방패를 골라 막자.', kind: 'shield', items: items.map(([x, y]) => ineqH(a, b, x, y)), a: i0, raw: { a, b, l, r, w, items },
      ok: i => i === i0, win: () => `${T[p]}, ${T[q]}. 딱 맞는 방패였다!`, lose: () => `${T[p]}, ${T[q]}. 그래서 맞는 방패는 <b>${ineqH(a, b, l, r)}</b>.` };
  };
  const orb = () => {
    const q = pick(['int', 'int', 'nint', 'rat', 'neg', 'pos']), T = { int: ['정수', 'int'], nint: ['음의 정수', 'int'], rat: ['정수가 아닌 유리수', 'rat'], neg: ['음수', 'sign'], pos: ['양수', 'sign'] }[q];
    const mk = k => { const s = chance(0.5) ? -1 : 1, g = s < 0 ? '−' : ''; if (k === 'z') return { v: 0, h: '0', k }; if (k === 'i') { const n = R(1, 9); return { v: s * n, h: g + n, k }; } if (k === 'r') { const d = R(2, 5), m = R(1, 4); return { v: s * m, h: g + fr(m * d, d), k, m: g + m }; } if (k === 'd') { let t; do t = R(1, 69); while (t % 10 === 0); return { v: s * t / 10, h: g + MK.dec(t, 1), k }; } let n, d; do { d = R(2, 5); n = R(1, 9); } while (gcd(n, d) !== 1); return { v: s * n / d, h: g + fr(n, d), k: 'f' }; };
    const is = x => ({ int: Number.isInteger(x.v), nint: Number.isInteger(x.v) && x.v < 0, rat: !Number.isInteger(x.v), neg: x.v < 0, pos: x.v > 0 }[q]);
    let L, a; do { L = shuffle([mk('z'), mk('r'), mk('i'), mk('i'), mk('f'), mk('d')]); a = L.map((x, i) => (is(x) ? i : -1)).filter(i => i >= 0); } while (a.length < 2 || a.length > 4 || new Set(L.map(x => x.v)).size < 6);
    // 약분하면 정수가 되는 분수와 0은 자주 헷갈려서 한마디 덧붙인다 (분수는 분자까지 읽고 조사를 고른다)
    const rd = L.find(x => x.k === 'r'), top = +rd.h.match(/<span>(\d+)<\/span>/)[1], red = q === 'neg' || q === 'pos' ? '' : ` ${rd.h}${J(top, '은', '는')} 약분하면 ${rd.m}${J(Math.abs(rd.v), '이라서', '라서')} 정수다.`, zero = q === 'neg' || q === 'pos' ? ' 0은 기준이라 양수도 음수도 아니다.' : q === 'int' ? ' 0도 정수다.' : '';
    const list = a.map(i => L[i].h).join(', ');
    return { id: 'orb', c: T[1], n: '얼음 구슬', shout: '이 구슬을 받아라!', ask: `<b>${T[0]}</b>가 적힌 구슬만 깨야 한다!`, sub: '맞는 구슬을 모두 누르고 깨자.', kind: 'multi', items: L.map(x => x.h), vals: L.map(x => x.v), q, a,
      ok: v => v.length === a.length && [...v].sort((x, y) => x - y).every((x, i) => x === a[i]), win: () => `${T[0]}는 ${list}!${red}${zero}`, lose: () => `${T[0]}는 <b>${list}</b>.${red}${zero}` };
  };
  const PAT = { storm, clone, breath, orb };
  return { EL, ELS, P, adv, JOB, CARD, EG, elIcon, ICON, FX, PAT, sv };
})();
if (typeof module !== 'undefined') module.exports = SKILL;
