/* 몬스터 큐브 — 강아지 캐릭터. 네모난 캐릭터(game.js의 avatar)와 같은 자리(머리 18~82, 10~66)에 그려서 모자, 직업 옷, 장비가 그대로 맞는다.
   견종을 늘리려면 L에 한 줄을 더한다: f 털색, d 귀·꼬리의 진한 색, w 밝은 털색, ear 귀 모양, mark 얼굴 무늬, tail 꼬리 모양 */
const DOG = (() => {
  'use strict';
  const INK = '#232742', K = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  const two = s => `${s}<g transform="translate(100 0) scale(-1 1)">${s}</g>`;                       // 왼쪽 그림을 오른쪽에도
  const puff = (cs, c) => cs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + 1.5}" fill="${INK}"/>`).join('') + cs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r - 1.4}" fill="${c}"/>`).join('');   // 뭉게뭉게 곱슬 털
  const L = [
    { id: 'shiba', n: '시바견', f: '#f3a953', d: '#d98a35', w: '#fff6e6', ear: 'up', mark: 'cheek', tail: 'curl' },
    { id: 'poodle', n: '푸들', f: '#cf9263', d: '#b0744a', w: '#e8bd97', ear: 'puff', mark: 'snout', tail: 'pom' },
    { id: 'maltese', n: '말티즈', f: '#ffffff', d: '#e9edf5', w: '#ffffff', ear: 'long', mark: 'bow', tail: 'fluff' },
    { id: 'beagle', n: '비글', f: '#cf8748', d: '#8b5429', w: '#fffaf2', ear: 'flop', mark: 'blaze', tail: 'tip' },
    { id: 'husky', n: '허스키', f: '#7d8ba8', d: '#5c6884', w: '#ffffff', ear: 'up', mark: 'mask', tail: 'curl', eye: '#7cc8ff' },
    { id: 'corgi', n: '웰시코기', f: '#f2a04a', d: '#d5812c', w: '#ffffff', ear: 'big', mark: 'blaze', tail: 'bun' },
    { id: 'golden', n: '리트리버', f: '#f6cd84', d: '#dda656', w: '#ffebc6', ear: 'flop', mark: 'snout', tail: 'fluff' },
    { id: 'dachs', n: '닥스훈트', f: '#5b4038', d: '#3f2b26', w: '#e3a869', ear: 'flop', mark: 'dots', tail: 'thin' }];
  const by = {}; L.forEach(b => (by[b.id] = b));
  // 귀. under: 머리보다 먼저 그리는 귀(선 귀), over: 머리 위에 덮는 귀(늘어진 귀)
  const ears = (b, back) => {
    const inn = back ? '' : 1;
    if (b.ear === 'up') return { under: two(`<path d="M21 26L20-3Q21-10 27-6L46 12Z" fill="${b.f}" ${K}/>${inn && `<path d="M27 17L26 3L37 13Z" fill="#ffb3b8"/>`}`), over: '' };
    if (b.ear === 'big') return { under: two(`<path d="M19 26Q10 4 17-9Q31-8 43 12Z" fill="${b.f}" ${K}/>${inn && `<path d="M24 17Q19 5 21-1Q29 2 35 13Z" fill="#ffb3b8"/>`}`), over: '' };
    if (b.ear === 'puff') return { under: puff([[36, 8, 11], [50, 3, 12.5], [64, 8, 11]], b.f), over: two(puff([[15, 29, 9.5], [11, 40, 10.5], [15, 51, 9.5]], b.d)) };
    if (b.ear === 'long') return { under: '', over: two(`<path d="M24 12Q5 20 6 50Q6 63 14 63Q23 62 25 46Q27 28 32 18Z" fill="${b.d}" ${K}/><path d="M13 36Q12 48 14 57M19 33Q18 45 19 54" fill="none" stroke="#c3cbdb" stroke-width="2" stroke-linecap="round"/>`) };
    return { under: '', over: two(`<path d="M29 11Q8 9 6 36Q5 55 14 55Q24 54 25 38Q26 23 34 14Z" fill="${b.d}" ${K}/>`) };
  };
  const marks = b => ({
    cheek: `<path d="M20 42Q30 37 38 45Q50 34 62 45Q70 37 80 42V50Q80 64 66 64.400H34Q20 64 20 50Z" fill="${b.w}"/><ellipse cx="37" cy="27.500" rx="4.600" ry="3.200" fill="${b.w}"/><ellipse cx="63" cy="27.500" rx="4.600" ry="3.200" fill="${b.w}"/>`,
    snout: `<ellipse cx="50" cy="52" rx="17" ry="12" fill="${b.w}"/>`,
    bow: '<path d="M20 30Q28 24 36 29M80 30Q72 24 64 29" fill="none" stroke="#d5dbe8" stroke-width="2.400" stroke-linecap="round"/><ellipse cx="50" cy="52" rx="15" ry="10.500" fill="#f3f6fb"/>',
    blaze: `<path d="M44.500 11.500H55.500Q54 26 59 36Q75 42 71 56Q67 64.400 50 64.400Q33 64.400 29 56Q25 42 41 36Q46 26 44.500 11.500Z" fill="${b.w}"/>`,
    mask: `<path d="M21 46Q21 27 36 27Q47 28 50 17Q53 28 64 27Q79 27 79 46V50Q79 64 66 64.400H34Q21 64 21 50Z" fill="${b.w}"/>`,
    dots: `<ellipse cx="50" cy="53" rx="16" ry="11" fill="${b.w}"/><ellipse cx="38" cy="26.500" rx="4.400" ry="3" fill="${b.w}"/><ellipse cx="62" cy="26.500" rx="4.400" ry="3" fill="${b.w}"/>`,
  }[b.mark] || '');
  const eye = (b, x) => (b.eye ? `<circle cx="${x}" cy="38" r="5.800" fill="${b.eye}" stroke="${INK}" stroke-width="2.200"/><ellipse cx="${x}" cy="38.400" rx="2.700" ry="3.400" fill="${INK}"/><circle cx="${x - 1.600}" cy="36" r="1.500" fill="#fff"/>` : `<ellipse cx="${x}" cy="38" rx="4.400" ry="5.700" fill="${INK}"/><circle cx="${x - 1.500}" cy="35.800" r="1.700" fill="#fff"/>`);
  const face = b => marks(b) + eye(b, 37) + eye(b, 63) + `<ellipse cx="27" cy="49" rx="4.600" ry="2.900" fill="#ff8fa3" opacity=".6"/><ellipse cx="73" cy="49" rx="4.600" ry="2.900" fill="#ff8fa3" opacity=".6"/><path d="M46.600 56.500h6.800v3.200q0 4-3.400 4t-3.400-4z" fill="#ff7f96" stroke="${INK}" stroke-width="1.800" stroke-linejoin="round"/><path d="M41 54.500Q45.500 59.500 50 55.200Q54.500 59.500 59 54.500M50 50V55" fill="none" stroke="${INK}" stroke-width="2.600" stroke-linecap="round"/><path d="M43.600 46.600Q50 42.600 56.400 46.600Q56 52 50 52.600Q44 52 43.600 46.600Z" fill="${INK}"/><ellipse cx="48" cy="46.900" rx="1.900" ry="1" fill="#fff" opacity=".8"/>`;
  // 꼬리: 앞모습에서는 몸 뒤 오른쪽, 뒷모습에서는 등 가운데
  const tailOf = b => ({
    curl: `<path d="M4 20Q-3 2 9-5Q23-11 27 1Q29 12 19 13Q13 13 14 6" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M4 20Q-3 2 9-5Q23-11 27 1Q29 12 19 13Q13 13 14 6" fill="none" stroke="${b.f}" stroke-width="9.500" stroke-linecap="round"/><path d="M19 13Q13 13 14 6" fill="none" stroke="${b.w}" stroke-width="9.500" stroke-linecap="round"/>`,
    pom: `<path d="M3 20L14 2" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M3 20L14 2" stroke="${b.f}" stroke-width="4" stroke-linecap="round"/>${puff([[14, -4, 9], [22, 0, 7], [9, 2, 6]], b.f)}`,
    fluff: `<path d="M2 21Q2 2 18-7Q32-10 27 5Q30 16 14 21Z" fill="${b.f}" ${K}/><path d="M11 15Q12 6 20 0M18 15Q21 11 22 7" fill="none" stroke="${b.d}" stroke-width="2.600" stroke-linecap="round"/>`,
    tip: `<path d="M3 20Q17 16 17-6" fill="none" stroke="${INK}" stroke-width="12.500" stroke-linecap="round"/><path d="M3 20Q17 16 17-6" fill="none" stroke="${b.f}" stroke-width="7" stroke-linecap="round"/><path d="M17 1V-6" stroke="${b.w}" stroke-width="7" stroke-linecap="round"/>`,
    bun: `<circle cx="8" cy="16" r="8" fill="${b.f}" ${K}/><circle cx="10" cy="18" r="3.600" fill="${b.w}"/>`,
    thin: `<path d="M3 21Q21 20 23-3" fill="none" stroke="${INK}" stroke-width="10.500" stroke-linecap="round"/><path d="M3 21Q21 20 23-3" fill="none" stroke="${b.f}" stroke-width="5" stroke-linecap="round"/>`,
  }[b.tail] || '');
  const tail = (b, back) => `<g transform="translate(${back ? '44 72' : '72 70'})"><g class="dtail">${tailOf(b)}</g></g>`;
  // avatar()에 넣을 조각들. bare: 모자를 하나도 안 썼는지 (리본은 그때만)
  const part = (id, back, bare) => {
    const b = by[id] || L[0], e = ears(b, back);
    return { fur: b.f, tail: tail(b, back), under: e.under, over: e.over + (b.mark === 'bow' && bare && !back ? `<g transform="translate(50 9)"><path d="M0 0L-13-8Q-16 0-13 8Z" fill="#ff7f9d" ${K}/><path d="M0 0L13-8Q16 0 13 8Z" fill="#ff7f9d" ${K}/><circle r="4" fill="#ffb3c4" stroke="${INK}" stroke-width="2.400"/></g>` : ''), face: back ? '' : face(b),
      hand: q => `<rect x="${q}" y="81" width="14" height="12" rx="5.500" fill="${b.f}" ${K}/>`, foot: q => `<path d="M${q - 1} 107h15q5 0 5 5v3h-20z" fill="${b.f}" ${K}/>` };
  };
  return { L, by, part };
})();
if (typeof module !== 'undefined') module.exports = DOG;
