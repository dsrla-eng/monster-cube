/* 몬스터 큐브 — 게임 본체 */
{
'use strict';
const app = document.getElementById('app'), ov = document.getElementById('ov'), toastEl = document.getElementById('toast');
const { R, pick, shuffle, chance } = MK;
const APP = window.MCAPP || null;                  // 앱 주소로 연 판에만 있다 (js/app.js). 클로드 링크 판에서는 null
const KEY = 'monstercube.save.v1';
const ROMAN = ['Ⅰ', 'Ⅰ', 'Ⅱ', 'Ⅱ', 'Ⅲ', 'Ⅲ', 'Ⅲ', 'Ⅳ', 'Ⅳ'];
const REG = [
  { n: '소수의 숲', c1: '#bff29f', c2: '#38a85a', d: 'forest' }, { n: '공약수 계곡', c1: '#c4f6e8', c2: '#239e81', d: 'valley' },
  { n: '부호 설원', c1: '#f1fbff', c2: '#6fb8e6', d: 'snow' }, { n: '계산 화산', c1: '#ffdcae', c2: '#ec5f35', d: 'volcano' },
  { n: '문자 동굴', c1: '#dfe3ff', c2: '#5865d8', d: 'cave' }, { n: '등식 신전', c1: '#fff2c4', c2: '#d99d22', d: 'temple' },
  { n: '활용 항구', c1: '#cdeeff', c2: '#2b7fd0', d: 'harbor' }, { n: '좌표 하늘섬', c1: '#eaf7ff', c2: '#4fb0f7', d: 'sky' },
  { n: '비례의 탑', c1: '#dbe3ff', c2: '#3a56d4', d: 'tower' }];
const ISL = [{ n: 'Ⅰ 소인수분해 섬', r: [0, 1] }, { n: 'Ⅱ 정수와 유리수 섬', r: [2, 3] }, { n: 'Ⅲ 문자와 식 섬', r: [4, 5, 6] }, { n: 'Ⅳ 좌표평면과 그래프 섬', r: [7, 8] }];
const RL = k => 2 + 3 * k;                         // 지역별 추천 레벨
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = () => ymd(new Date());
const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return ymd(d); };
const pct = (c, a) => (a ? Math.round(c / a * 100) : 0);

// ── 아이콘 ──
const IC = {
  town: '<svg viewBox="0 0 28 28"><path d="M5.5 13v11h17V13" fill="#fff1d6" stroke="#232742" stroke-width="2.2" stroke-linejoin="round"/><path d="M2.6 14L14 4l11.4 10z" fill="#ff8f6b" stroke="#232742" stroke-width="2.2" stroke-linejoin="round"/><path d="M11 24v-6.2a3 3 0 0 1 6 0V24z" fill="#c98f52" stroke="#232742" stroke-width="2" stroke-linejoin="round"/></svg>',
  forge: '<svg viewBox="0 0 28 28"><path d="M3 13.5h16q4.6 0 6-2.6v6h-6.4q-1.4 3 .9 5.6H9.2q2.4-2.6.8-5.6Q4 17 3 13.5z" fill="#9aa6c2" stroke="#232742" stroke-width="2.2" stroke-linejoin="round"/><path d="M6.5 3.5h9.4v5H6.5z" fill="#ff9f43" stroke="#232742" stroke-width="2" stroke-linejoin="round"/><path d="M15.9 6h6.4" stroke="#232742" stroke-width="2.6" stroke-linecap="round"/></svg>',
  clinic: '<svg viewBox="0 0 28 28"><path d="M14 24.4C6.2 18.8 3 14.9 3 10.5A5.7 5.7 0 0 1 14 8.2a5.7 5.7 0 0 1 11 2.3c0 4.4-3.2 8.3-11 13.9z" fill="#ff8fa9" stroke="#232742" stroke-width="2.2" stroke-linejoin="round"/><path d="M14 10.4v7.6M10.2 14.2h7.6" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>',
  coin: '<svg class="ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" fill="#ffd23f" stroke="#232742" stroke-width="2"/><circle cx="12" cy="12" r="5.6" fill="none" stroke="#e0a800" stroke-width="2"/></svg>',
  cube: '<svg class="ico" viewBox="0 0 24 24"><path d="M12 2.5l8.5 4.6v9.8L12 21.5l-8.5-4.6V7.1z" fill="#d9a066" stroke="#232742" stroke-width="2" stroke-linejoin="round"/><path d="M12 11.8l8.5-4.7v9.8L12 21.5z" fill="#b97a3c"/><path d="M12 2.5l8.5 4.6L12 11.8 3.5 7.1z" fill="#f2d0a0"/><path d="M12 2.5l8.5 4.6v9.8L12 21.5l-8.5-4.6V7.1zM3.5 7.1L12 11.8l8.5-4.7M12 11.8v9.7" fill="none" stroke="#232742" stroke-width="2" stroke-linejoin="round"/></svg>',
  hero: '<svg viewBox="0 0 28 28"><rect x="6" y="4" width="16" height="14" rx="4.5" fill="#ffdcbf" stroke="#232742" stroke-width="2.2"/><path d="M6 10Q6 4 14 4Q22 4 22 10Q18 7.4 14 7.4Q10 7.4 6 10Z" fill="#6b4226" stroke="#232742" stroke-width="2" stroke-linejoin="round"/><circle cx="11" cy="12" r="1.3" fill="#232742"/><circle cx="17" cy="12" r="1.3" fill="#232742"/><path d="M8 18h12v4.4q0 2-2 2H10q-2 0-2-2z" fill="#ff6b5b" stroke="#232742" stroke-width="2.2" stroke-linejoin="round"/></svg>',
  heart: '<svg class="ico" viewBox="0 0 24 24"><path d="M12 20.5C5 15.6 3 12.2 3 8.9A4.7 4.7 0 0 1 12 7a4.7 4.7 0 0 1 9 1.9c0 3.3-2 6.7-9 11.6z" fill="#ff6b5b" stroke="#232742" stroke-width="2" stroke-linejoin="round"/></svg>',
  heart0: '<svg class="ico" viewBox="0 0 24 24"><path d="M12 20.5C5 15.6 3 12.2 3 8.9A4.7 4.7 0 0 1 12 7a4.7 4.7 0 0 1 9 1.9c0 3.3-2 6.7-9 11.6z" fill="#dfe5ef" stroke="#9aa3bb" stroke-width="2" stroke-linejoin="round"/></svg>',
  flame: '<svg class="ico" viewBox="0 0 24 24"><path d="M12 2.5c1 3.6 5.8 5.6 5.8 10.8A5.8 5.8 0 0 1 6.2 13.3c0-2.6 1.4-4 2.4-5.2.4 1.6 1.1 2.6 2.2 3C10.3 8 11 5 12 2.5z" fill="#ff8a3d" stroke="#232742" stroke-width="2" stroke-linejoin="round"/><path d="M12 12.5c1.6 1.4 2.6 2.4 2.6 4a2.6 2.6 0 0 1-5.2 0c0-1.4 1.2-2.6 2.6-4z" fill="#ffd23f"/></svg>',
  map: '<svg viewBox="0 0 28 28"><path d="M3 7l7-3 8 3 7-3v17l-7 3-8-3-7 3z" fill="#bff29f" stroke="#232742" stroke-width="2.2" stroke-linejoin="round"/><path d="M10 4v17M18 7v17" stroke="#232742" stroke-width="2"/><circle cx="14" cy="12" r="2.4" fill="#ff6b5b"/></svg>',
  mon: '<svg viewBox="0 0 28 28"><rect x="4" y="7" width="20" height="17" rx="6" fill="#4d96ff" stroke="#232742" stroke-width="2.2"/><path d="M6 9L7 3l5 4M22 9l-1-6-5 4" fill="#4d96ff" stroke="#232742" stroke-width="2.2" stroke-linejoin="round"/><circle cx="10.5" cy="14" r="2" fill="#232742"/><circle cx="17.5" cy="14" r="2" fill="#232742"/><path d="M11 18.5q3 2 6 0" fill="none" stroke="#232742" stroke-width="2" stroke-linecap="round"/></svg>',
  quest: '<svg viewBox="0 0 28 28"><rect x="5" y="3" width="18" height="22" rx="3" fill="#fff3c4" stroke="#232742" stroke-width="2.2"/><path d="M9 9h10M9 14h10M9 19h6" stroke="#232742" stroke-width="2.2" stroke-linecap="round"/></svg>',
  shop: '<svg viewBox="0 0 28 28"><path d="M5 10h18l-1.5 14h-15z" fill="#ff9f43" stroke="#232742" stroke-width="2.2" stroke-linejoin="round"/><path d="M10 10V8a4 4 0 0 1 8 0v2" fill="none" stroke="#232742" stroke-width="2.2"/></svg>',
  gear: '<svg viewBox="0 0 28 28"><circle cx="14" cy="14" r="5" fill="#fff" stroke="#232742" stroke-width="2.2"/><path d="M14 3v4M14 21v4M3 14h4M21 14h4M6.2 6.2l2.8 2.8M19 19l2.8 2.8M6.2 21.8L9 19M19 9l2.8-2.8" stroke="#232742" stroke-width="2.6" stroke-linecap="round"/></svg>',
  back: '<svg class="ico" viewBox="0 0 24 24"><path d="M15 4l-8 8 8 8" fill="none" stroke="#232742" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  safe: '<svg viewBox="0 0 28 28"><path d="M14 3l9 3.2v7.3c0 5.6-3.7 9.4-9 11.5-5.3-2.1-9-5.9-9-11.5V6.2z" fill="#8fd3ff" stroke="#232742" stroke-width="2.2" stroke-linejoin="round"/><path d="M9.8 13.8l3 3 5.4-5.8" fill="none" stroke="#232742" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  lock: '<svg class="ico" viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="3" fill="#c7cfdd" stroke="#232742" stroke-width="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="#232742" stroke-width="2"/></svg>',
  star: '<svg class="ico" viewBox="0 0 24 24"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" fill="#ffd23f" stroke="#232742" stroke-width="2" stroke-linejoin="round"/></svg>',
  bulb: '<svg class="ico" viewBox="0 0 24 24"><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5.9 1.1.9 1.8V17h5.2v-1.3c0-.7.3-1.3.9-1.8A6 6 0 0 0 12 3z" fill="#fff3c4" stroke="#232742" stroke-width="2"/><path d="M9.6 20h4.8" stroke="#232742" stroke-width="2" stroke-linecap="round"/></svg>',
  jelly: '<svg class="ico" viewBox="0 0 24 24"><path d="M5 18c0-7 3-12 7-12s7 5 7 12z" fill="#69db7c" stroke="#232742" stroke-width="2" stroke-linejoin="round"/><ellipse cx="9.5" cy="11" rx="1.6" ry="2.4" fill="#fff" opacity=".8"/></svg>',
};
const ico = (k, n) => `<span class="pill">${IC[k]}${n}</span>`;
const cubeSVG = (cls = '') => `<svg class="cubeT ${cls}" viewBox="0 0 100 100"><path d="M50 8l38 20v44L50 92 12 72V28z" fill="#7fd3ff" stroke="#232742" stroke-width="5" stroke-linejoin="round"/><path d="M12 28l38 21 38-21M50 49v43" fill="none" stroke="#232742" stroke-width="5" stroke-linejoin="round"/><path d="M17 33l30 17v34L17 67z" fill="#4fb0f7"/><path d="M53 50l30-17v34L53 84z" fill="#a8e4ff"/><circle cx="50" cy="40" r="6" fill="#fff" stroke="#232742" stroke-width="3"/></svg>`;

// ── 아바타 (네모난 캐릭터) ──
const SKIN = ['#ffdcbf', '#f2c391', '#d49a6a', '#9a6744'];
const HAIR = ['#2b2b3a', '#6b4226', '#d9a441', '#ff7aa8', '#5b8cff'];
const SHIRT = ['#ff6b5b', '#4d96ff', '#1fbf94', '#ffd23f', '#a78bfa', '#ff9f43', '#232742', '#ffffff'];
const SHIRT_P = 60;
const HATS = [{ id: 'none', n: '없음', p: 0 }, { id: 'cap', n: '야구모자', p: 120 }, { id: 'beanie', n: '비니', p: 120 }, { id: 'flower', n: '꽃 머리띠', p: 150 }, { id: 'cat', n: '고양이 귀', p: 180 },
  { id: 'phones', n: '헤드폰', p: 200 }, { id: 'wizard', n: '마법사 모자', p: 250 }, { id: 'helmet', n: '우주 헬멧', p: 350 }, { id: 'crown', n: '왕관', p: 400 }];
const hatSVG = id => ({
  cap: '<path d="M22 26Q24 6 50 6Q76 6 78 26Z" fill="#ff6b5b" stroke="#232742" stroke-width="3"/><path d="M50 24H92Q88 30 76 30H50Z" fill="#e0503f" stroke="#232742" stroke-width="3" stroke-linejoin="round"/>',
  beanie: '<path d="M20 30Q20 2 50 2Q80 2 80 30Z" fill="#4d96ff" stroke="#232742" stroke-width="3"/><rect x="18" y="24" width="64" height="10" rx="4" fill="#2f6fdb" stroke="#232742" stroke-width="3"/><circle cx="50" cy="2" r="6" fill="#fff" stroke="#232742" stroke-width="3"/>',
  flower: '<path d="M22 24Q50 6 78 24" fill="none" stroke="#1fbf94" stroke-width="5" stroke-linecap="round"/>' + [[30, 16, '#ff8fab'], [50, 10, '#ffd23f'], [70, 16, '#a78bfa']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="7" fill="${c}" stroke="#232742" stroke-width="2.5"/><circle cx="${x}" cy="${y}" r="2.5" fill="#fff"/>`).join(''),
  cat: '<path d="M20 28L24 2L42 18Z" fill="#2b2b3a" stroke="#232742" stroke-width="3" stroke-linejoin="round"/><path d="M80 28L76 2L58 18Z" fill="#2b2b3a" stroke="#232742" stroke-width="3" stroke-linejoin="round"/><path d="M25 22L27 9L36 17Z M75 22L73 9L64 17Z" fill="#ff8fab"/>',
  phones: '<path d="M16 44Q14 6 50 6Q86 6 84 44" fill="none" stroke="#232742" stroke-width="6"/><rect x="8" y="36" width="14" height="22" rx="6" fill="#ff6b5b" stroke="#232742" stroke-width="3"/><rect x="78" y="36" width="14" height="22" rx="6" fill="#ff6b5b" stroke="#232742" stroke-width="3"/>',
  wizard: '<path d="M18 28L50 -10L82 28Z" fill="#5865d8" stroke="#232742" stroke-width="3" stroke-linejoin="round"/><path d="M12 28H88" stroke="#232742" stroke-width="7" stroke-linecap="round"/><path d="M12 28H88" stroke="#5865d8" stroke-width="3" stroke-linecap="round"/><path d="M50 4l2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1z" fill="#ffd23f"/>',
  helmet: '<path d="M10 52Q8 0 50 0Q92 0 90 52Z" fill="rgba(180,225,255,.45)" stroke="#232742" stroke-width="3"/><path d="M20 20Q30 8 44 8" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>',
  keeper: '<path d="M20 28Q20 5 50 5Q80 5 80 28Z" fill="#1fbf94" stroke="#232742" stroke-width="3"/><path d="M14 28Q50 18 86 28Q82 36 50 33Q18 36 14 28Z" fill="#128a6a" stroke="#232742" stroke-width="3" stroke-linejoin="round"/><path d="M50 9l7 4v7l-7 4-7-4v-7z" fill="#ffd23f" stroke="#232742" stroke-width="2" stroke-linejoin="round"/>',
  smith: '<path d="M17 31Q18 4 50 4Q82 4 83 31Q50 17 17 31Z" fill="#ff6b5b" stroke="#232742" stroke-width="3" stroke-linejoin="round"/><path d="M82 26l12 1-6 5 5 8-12-7z" fill="#ff6b5b" stroke="#232742" stroke-width="3" stroke-linejoin="round"/><circle cx="36" cy="15" r="2.6" fill="#fff"/><circle cx="50" cy="11" r="2.6" fill="#fff"/><circle cx="64" cy="15" r="2.6" fill="#fff"/><path d="M34 52Q36 64 50 65Q64 64 66 52Q58 57 50 55Q42 57 34 52Z" fill="#2b2b3a" stroke="#232742" stroke-width="2.4" stroke-linejoin="round"/>',
  nurse: '<path d="M24 25L29 3Q50 -6 71 3L76 25Q50 15 24 25Z" fill="#fff" stroke="#232742" stroke-width="3" stroke-linejoin="round"/><path d="M50 18C44.500 13.800 41.500 11 41.500 7.600A4.400 4.400 0 0 1 50 6a4.400 4.400 0 0 1 8.500 1.600C58.500 11 55.500 13.800 50 18z" fill="#ff7f9d" stroke="#232742" stroke-width="2" stroke-linejoin="round"/>',
  chief: '<path d="M30 21Q29 -5 50 -5Q71 -5 70 21Z" fill="#f2cf7d" stroke="#232742" stroke-width="3"/><path d="M30.500 15Q50 21 69.500 15V21H30.500Z" fill="#ff6b5b"/><ellipse cx="50" cy="22" rx="42" ry="7.500" fill="#f2cf7d" stroke="#232742" stroke-width="3"/><path d="M30.500 16Q50 23 69.500 16" fill="none" stroke="#232742" stroke-width="2.200"/><path d="M30 49Q28 74 50 77Q72 74 70 49Q60 55 50 51Q40 55 30 49Z" fill="#fff" stroke="#232742" stroke-width="2.600" stroke-linejoin="round"/>',
  crown: '<path d="M24 26L26 2L38 14L50 -2L62 14L74 2L76 26Z" fill="#ffd23f" stroke="#232742" stroke-width="3" stroke-linejoin="round"/><circle cx="50" cy="14" r="4" fill="#ff6b5b"/>',
}[id] || '');
const avatar = (a, x = {}) => {   // x: { job, job2, w, s, b, c(장비 등급), back(뒷모습) }
  const col = (A, v) => (/^#[0-9a-f]{6}$/i.test(v) ? v : A[v] || A[0]), sk = col(SKIN, a.skin), hr = col(HAIR, a.hair), sh = col(SHIRT, a.shirt), L = 'stroke="#232742" stroke-width="3" stroke-linejoin="round"';
  const J = x.job, gold = x.job2 ? '#ffd23f' : '#fff', has = v => v !== undefined && v !== null;
  const capeC = { sword: '#ff6b5b', mage: '#7b6cf6' }[J], cape = capeC ? `<path d="M27 63Q14 84 ${x.back ? 17 : 11} 106Q50 ${x.back ? 114 : 109} ${x.back ? 83 : 89} 106Q86 84 73 63Z" fill="${capeC}" ${L}/><path d="M${x.back ? 19 : 14} 101Q50 ${x.back ? 109 : 104} ${x.back ? 81 : 86} 101" fill="none" stroke="${gold}" stroke-width="3.4"/>` : '';
  const pack = J === 'scout' ? `<rect x="${x.back ? 26 : 17}" y="58" width="${x.back ? 48 : 66}" height="38" rx="11" fill="#b9834a" ${L}/>${x.back ? `<rect x="35" y="74" width="30" height="16" rx="5" fill="#d9a066" ${L}/><circle cx="50" cy="75" r="3" fill="${gold}" stroke="#232742" stroke-width="2"/>` : ''}` : '';
  const foot = has(x.b) ? GCOL[x.b] : null, shoe = q => (foot ? `<path d="M${q - 2} 106h17q5 0 5 5v4h-22z" fill="${foot.b}" ${L}/><path d="M${q} 115h19" stroke="${foot.l}" stroke-width="2"/>` : '');
  const wp = has(x.w) ? `<g class="wp"><g transform="translate(${x.back ? -16 : 57} 44) scale(.84)">${gearArt('w', x.w, x.back ? -12 : 12)}</g></g>` : '';
  const shd = has(x.s) ? `<g transform="translate(${x.back ? 62 : -1} 62) scale(.6)">${gearArt('s', x.s)}</g>` : '';
  const pads = J === 'guard' ? [20, 80].map(q => `<path d="M${q - 11} 76Q${q - 11} 61 ${q} 61Q${q + 11} 61 ${q + 11} 76Z" fill="#cfd9ea" ${L}/><path d="M${q - 6} 69Q${q} 64 ${q + 6} 69" fill="none" stroke="${gold}" stroke-width="2.6"/>`).join('') : '';
  const charm = has(x.c) && !x.back ? `<path d="M38 64Q50 77 62 64" fill="none" stroke="#232742" stroke-width="2.4"/><circle cx="50" cy="76" r="5.6" fill="${GCOL[x.c].b}" stroke="#232742" stroke-width="2.4"/><circle cx="48.4" cy="74.4" r="1.6" fill="#fff"/>` : '';
  const scarf = J === 'scout' ? `<path d="M26 63Q50 74 74 63V70Q50 81 26 70Z" fill="#1fbf94" ${L}/>` : '';
  const face = x.back ? `<rect x="18" y="10" width="64" height="50" rx="16" fill="${hr}" ${L}/><path d="M32 24Q36 40 33 55M50 22V56M68 24Q64 40 67 55" fill="none" stroke="#232742" stroke-width="2" opacity=".25"/>`
    : `<path d="M18 34Q16 8 50 8Q84 8 82 34Q72 22 50 22Q30 22 18 34Z" fill="${hr}" ${L}/><ellipse cx="38" cy="40" rx="4" ry="5.5" fill="#232742"/><ellipse cx="62" cy="40" rx="4" ry="5.5" fill="#232742"/><circle cx="36.6" cy="38" r="1.5" fill="#fff"/><circle cx="60.6" cy="38" r="1.5" fill="#fff"/>
  <ellipse cx="29" cy="50" rx="5" ry="3" fill="#ff8fa3" opacity=".6"/><ellipse cx="71" cy="50" rx="5" ry="3" fill="#ff8fa3" opacity=".6"/><path d="M44 50Q50 56 56 50" fill="none" stroke="#232742" stroke-width="3" stroke-linecap="round"/>`;
  const dog = a.dog && DOG.by[a.dog] ? DOG.part(a.dog, x.back, a.hat === 'none' && !J) : null;
  const none = a.hat === 'none', head = !none ? hatSVG(a.hat) : J === 'sword' ? `<path d="M18 30Q50 20 82 30" fill="none" stroke="#232742" stroke-width="10"/><path d="M18 30Q50 20 82 30" fill="none" stroke="#ff6b5b" stroke-width="5.4"/><path d="M82 30l11 -5-2 9 5 6-13-3z" fill="#ff6b5b" ${L}/>` : J === 'mage' ? hatSVG('wizard') : J === 'guard' ? `<path d="M17 30Q17 5 50 5Q83 5 83 30Q50 21 17 30Z" fill="#cfd9ea" ${L}/><path d="M50 5V-6M44 -5Q50 -13 58 -8" fill="none" stroke="#3f8fe0" stroke-width="6" stroke-linecap="round"/><path d="M50 6V23" stroke="${gold}" stroke-width="3.4"/>` : J === 'scout' ? `<path d="M17 24H83" stroke="#232742" stroke-width="7"/><circle cx="37" cy="22" r="9" fill="#a8e4ff" ${L}/><circle cx="63" cy="22" r="9" fill="#a8e4ff" ${L}/><path d="M33 19l4 -3M59 19l4 -3" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>` : '';
  const legs = `<rect x="32" y="92" width="14" height="22" rx="4" fill="#3d4466" ${L}/><rect x="54" y="92" width="14" height="22" rx="4" fill="#3d4466" ${L}/>${foot || !dog ? shoe(30) + shoe(52) : dog.foot(30) + dog.foot(52)}`;
  const arm = q => `<rect x="${q}" y="66" width="14" height="26" rx="6" fill="${sh}" ${L}/>${dog ? dog.hand(q) : ''}`, body = `<rect x="24" y="62" width="52" height="36" rx="10" fill="${sh}" ${L}/>`, skull = `${dog ? dog.under : ''}<rect x="18" y="10" width="64" height="56" rx="16" fill="${dog ? dog.fur : sk}" ${L}/>`, fc = dog ? dog.face + dog.over : face, tl = dog ? dog.tail : '';
  return `<svg viewBox="0 -12 100 132" overflow="visible" role="img" aria-label="${esc(a.n || '내 캐릭터')}">${x.back ? legs + wp + shd + arm(14) + arm(72) + body + pack + cape + tl + pads + skull + fc + head : tl + cape + pack + legs + wp + arm(14) + arm(72) + body + scarf + charm + pads + shd + skull + fc + head}</svg>`;
};

// ── 지역 배경 그림 ──
const deco = (k, w = 400, h = 250) => {
  const r = REG[k], g = 'dg' + k + '_' + (++decoN);
  let s = `<svg class="bgd" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${r.c1}"/><stop offset="1" stop-color="${r.c2}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#${g})"/>`;
  const hill = (y, c, a = 1) => `<path d="M0 ${y}Q${w * .25} ${y - 40} ${w * .5} ${y - 10}T${w} ${y - 20}V${h}H0Z" fill="${c}" opacity="${a}"/>`;
  const tree = (x, y, sc, c) => `<g transform="translate(${x} ${y}) scale(${sc})"><rect x="-4" y="0" width="8" height="18" fill="#7a5230"/><circle cx="0" cy="-8" r="16" fill="${c}" stroke="#232742" stroke-width="2"/></g>`;
  const d = r.d;
  if (d === 'forest') s += hill(h * .62, '#7fd36b') + tree(40, h * .5, 1.2, '#3fae5d') + tree(90, h * .55, .9, '#56c26a') + tree(w - 60, h * .48, 1.3, '#3fae5d') + tree(w - 20, h * .56, .9, '#56c26a') + hill(h * .82, '#58b85a');
  if (d === 'valley') s += `<path d="M0 ${h * .4}L${w * .3} ${h * .1}L${w * .55} ${h * .45}L${w * .8} ${h * .15}L${w} ${h * .4}V${h}H0Z" fill="#7cc9b5"/>` + hill(h * .8, '#3db893') + `<path d="M${w * .4} ${h}Q${w * .5} ${h * .7} ${w * .62} ${h * .62}" fill="none" stroke="#9fe0ff" stroke-width="16"/>`;
  if (d === 'snow') s += `<path d="M0 ${h * .5}L${w * .2} ${h * .2}L${w * .4} ${h * .5}L${w * .65} ${h * .12}L${w} ${h * .5}V${h}H0Z" fill="#cfeaf8"/><path d="M${w * .2} ${h * .2}l-18 14h36zM${w * .65} ${h * .12}l-22 17h44z" fill="#fff"/>` + hill(h * .82, '#ffffff') + [[60, 40], [180, 70], [300, 30], [350, 90], [120, 110]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#fff"/>`).join('');
  if (d === 'volcano') s += `<path d="M${w * .25} ${h * .78}L${w * .45} ${h * .22}H${w * .58}L${w * .78} ${h * .78}Z" fill="#8c4a3a" stroke="#232742" stroke-width="2"/><path d="M${w * .45} ${h * .22}Q${w * .5} ${h * .34} ${w * .58} ${h * .22}" fill="#ff8a3d"/><circle cx="${w * .5}" cy="${h * .12}" r="14" fill="#b9b2ae" opacity=".7"/><circle cx="${w * .56}" cy="${h * .05}" r="10" fill="#b9b2ae" opacity=".5"/>` + hill(h * .86, '#c75b3c');
  if (d === 'cave') s += `<path d="M0 0H${w}V${h * .3}Q${w * .5} ${h * .02} 0 ${h * .3}Z" fill="#3b438f"/>` + [[50, 40], [120, 30], [290, 36], [350, 50]].map(([x, y]) => `<path d="M${x - 8} 0L${x} ${y}L${x + 8} 0Z" fill="#2d3473"/>`).join('') + hill(h * .84, '#4651a8') + [[70, h * .72], [330, h * .7]].map(([x, y]) => `<path d="M${x - 9} ${y}L${x} ${y - 26}L${x + 9} ${y}Z" fill="#9fd9ff" stroke="#232742" stroke-width="2"/>`).join('');
  if (d === 'temple') s += `<rect x="${w * .2}" y="${h * .3}" width="${w * .6}" height="${h * .45}" fill="#f6dd96" stroke="#232742" stroke-width="2"/><path d="M${w * .15} ${h * .3}L${w * .5} ${h * .1}L${w * .85} ${h * .3}Z" fill="#e9c25c" stroke="#232742" stroke-width="2"/>` + [0, 1, 2, 3].map(i => `<rect x="${w * (.25 + i * .15)}" y="${h * .36}" width="${w * .06}" height="${h * .39}" fill="#fff1c7" stroke="#232742" stroke-width="2"/>`).join('') + hill(h * .86, '#e6b54a');
  if (d === 'harbor') s += `<rect y="${h * .55}" width="${w}" height="${h * .45}" fill="#3a95e8"/><path d="M0 ${h * .6}q20 -8 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0" fill="none" stroke="#bfe6ff" stroke-width="4"/><path d="M${w * .72} ${h * .52}h60l-10 14h-40z" fill="#fff" stroke="#232742" stroke-width="2"/><path d="M${w * .78} ${h * .52}V${h * .22}L${w * .86} ${h * .48}Z" fill="#ff6b5b" stroke="#232742" stroke-width="2"/>`;
  if (d === 'sky') s += [[70, 60, 1], [300, 40, 1.3], [200, 110, .8]].map(([x, y, c]) => `<g transform="translate(${x} ${y}) scale(${c})"><ellipse cx="0" cy="0" rx="34" ry="14" fill="#fff"/><ellipse cx="-16" cy="-8" rx="16" ry="12" fill="#fff"/><ellipse cx="12" cy="-10" rx="18" ry="14" fill="#fff"/></g>`).join('') + `<path d="M${w * .58} ${h * .72}h120l-30 40h-60z" fill="#8a6a4a" stroke="#232742" stroke-width="2"/><rect x="${w * .58}" y="${h * .66}" width="120" height="14" rx="6" fill="#69db7c" stroke="#232742" stroke-width="2"/>`;
  if (d === 'tower') s += `<rect x="${w * .62}" y="${h * .12}" width="${w * .16}" height="${h * .7}" fill="#8aa0ff" stroke="#232742" stroke-width="2"/><path d="M${w * .6} ${h * .12}L${w * .7} ${-h * .02}L${w * .8} ${h * .12}Z" fill="#ff6b5b" stroke="#232742" stroke-width="2"/>` + [0, 1, 2].map(i => `<rect x="${w * .675}" y="${h * (.22 + i * .17)}" width="${w * .05}" height="${h * .08}" rx="4" fill="#fff3c4" stroke="#232742" stroke-width="1.5"/>`).join('') + hill(h * .88, '#5b73e0');
  return s + '</svg>';
};
let decoN = 0;

// ── 저장 ──
const fresh = () => ({
  v: 1, t: Date.now(), name: '', started: false, coins: 100, cubes: 5, jelly: 0,
  mons: [], party: [], nextU: 1, dex: { seen: {}, caught: {} },
  boss: Array(9).fill(false), over: Array(9).fill(null),
  stats: {}, wrong: [], log: {}, daily: null, streak: { n: 0, last: '', best: 0, got: {} },
  tot: { q: 0, c: 0, wins: 0, battles: 0, caught: 0, hints: 0, boss: 0 },
  avatar: { skin: 0, hair: 0, shirt: 1, hat: 'none', ownHat: ['none'], ownShirt: [1] },
  set: { sound: true }, pin: '7413', hw: { cur: null, hist: [], stamps: 0, draft: null },
  hero: { lv: 1, xp: 0, job: null, job2: 0 },                                             // 모험가 레벨과 직업
  gear: { own: ['w0'], eq: { w: 'w0', s: null, b: null, c: null }, plus: { w: 0, s: 0, b: 0, c: 0 } },   // 장비. 강화 단계는 칸(무기·방패·신발·부적)에 남는다
  cube: { s: 0, g: 0, r: 0 },                                                             // 은·금·무지개 큐브 (나무 큐브는 cubes)
  keep: { t: 0, q: 0 },                                                                   // 이어하기 코드를 마지막으로 복사한 때와 그때까지 푼 문제 수
  bagN: 12, bagS: 'new',                                                                  // 몬스터 가방 칸 수와 정렬
  clinic: { no: 0, chart: [], hurt: null, cured: 0 },                                     // 치료실 차트(틀린 문제), 다친 몬스터가 있으면 hurt
  idea: {},                                                                               // 개념 비석과 개념 카드 기록
  fld: { date: '', ch: {} }, tip: {},                                                     // 오늘 연 보물상자, 한 번만 보여 주는 안내
});
let S = fresh();
const migrate = o => {
  const f = fresh(), old = o.hero === undefined, noBag = o.bagN === undefined, noCl = o.clinic === undefined; for (const k in f) if (o[k] === undefined) o[k] = f[k];
  if (old && o.started) {   // 예전 기록: 지금까지 맞힌 문제만큼 모험가 레벨을 올려 준다
    let x = ((o.tot && o.tot.c) || 0) * 5; while (x >= heroNeed(o.hero.lv) && o.hero.lv < 60) x -= heroNeed(o.hero.lv++);
    o.hero.xp = x; o.cube.s += 2;
  }
  if (noBag) o.bagN = Math.max(12, Math.ceil(o.mons.filter(m => !o.party.includes(m.u)).length / 4) * 4);   // 이미 모은 몬스터는 모두 들어가게
  clinicFix(o, noCl);
  return o;
};
const heroNeed = lv => 30 + 15 * lv;
const load = () => { try { const t = localStorage.getItem(KEY); return t ? migrate(JSON.parse(t)) : null; } catch (e) { return null; } };
const save = () => { S.t = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* 저장 불가: 메모리로만 진행 */ } };
const unlocked = k => (S.over[k] !== null ? S.over[k] : k === 0 || S.boss[k - 1]);
const monOf = u => S.mons.find(m => m.u === u);
const spOf = m => MONS.byId[m.sp];
const leader = () => monOf(S.party[0]);
const addMon = (sp, lv) => {
  const m = { u: S.nextU++, sp, lv, xp: 0, t: Date.now() };
  S.mons.push(m); S.dex.caught[sp] = 1; S.dex.seen[sp] = 1;
  if (S.party.length < 4) S.party.push(m.u);
  return m;
};

// ── 소리 (WebAudio로 짧게 합성) ──
let AC = null;
const noise = (f0, f1, d, v) => {
  const n = Math.floor(AC.sampleRate * d), b = AC.createBuffer(1, n, AC.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1;
  const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(), t = AC.currentTime; s.buffer = b; f.type = 'bandpass'; f.Q.value = 0.8;
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(f).connect(g).connect(AC.destination); s.start(t);
};
const sfx = kind => {
  if (!S.set.sound) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
    const seq = { ok: [[660, .08], [880, .08], [1180, .12]], bark: [[430, .04], [620, .04], [330, .08], [60, .05], [450, .04], [640, .04], [320, .1]], bad: [[220, .14], [170, .2]], hit: [[300, .05], [180, .08]], hit2: [[520, .05], [260, .06], [130, .16]], tok: [[240, .03]], lv: [[523, .1], [659, .1], [784, .1], [1047, .22]], cap: [[784, .1], [988, .1], [1175, .2]], tap: [[600, .03]], coin: [[988, .05], [1319, .1]], meet: [[392, .09], [392, .09], [587, .16]], win: [[523, .12], [659, .12], [784, .12], [1047, .3]], warp: [[440, .07], [554, .07], [659, .07], [880, .07], [1109, .16]], door: [[523, .06], [392, .08]], heal: [[659, .1], [784, .1], [1047, .1], [1319, .22]], block: [[440, .05], [880, .16]], warn: [[330, .12], [262, .12], [330, .12], [262, .2]], bolt: [[1568, .04], [1175, .04], [784, .06], [392, .1]], ult: [[523, .07], [659, .07], [784, .07], [1047, .07], [1319, .22]] }[kind] || [];
    let t = AC.currentTime;
    for (const [f, d] of seq) {
      const o = AC.createOscillator(), g = AC.createGain();
      o.type = kind === 'bad' ? 'sawtooth' : 'square'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + 0.02); t += d * 0.9;
    }
    const z = { hit: [420, 120, .14, .16], hit2: [900, 90, .34, .3], slash: [5200, 1400, .15, .12], fire: [700, 260, .5, .16], wave: [500, 1600, .5, .12], bolt: [3000, 200, .4, .2], rock: [160, 60, .42, .3], ice: [6500, 3200, .35, .1], ult: [240, 70, .6, .3] }[kind]; if (z) noise(...z);   // 치익, 쿵 같은 소리
  } catch (e) { /* 소리 없이 진행 */ }
};

// ── 화면 틀 ──
let V = { s: 'title' };
const SCR = {}, AFTER = {}, ACT = {};
const go = (s, o = {}) => { closeOv(); V = { s, ...o }; render(); keepNudge(); };
const render = () => { app.innerHTML = SCR[V.s](); if (AFTER[V.s]) AFTER[V.s](); if (APP) APP.paint(V.s === 'battle'); };
const stay = () => { const y = (app.querySelector('.scroll') || {}).scrollTop || 0; render(); const s = app.querySelector('.scroll'); if (s) s.scrollTop = y; };   // 다시 그려도 보던 자리 그대로
const openOv = (html, cls = '') => { ov.innerHTML = `<div class="sheet ${cls}" role="dialog" aria-modal="true">${html}</div>`; };
const closeOv = () => { ov.innerHTML = ''; };
const toast = t => { const d = document.createElement('div'); d.textContent = t; toastEl.appendChild(d); setTimeout(() => d.remove(), 2500); };
const handle = e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const f = ACT[b.dataset.a]; if (!f) return;
  if (!b.matches('.kp button')) sfx('tap');
  f(b.dataset.v, b, e);
};
app.addEventListener('click', handle); ov.addEventListener('click', handle);
ov.addEventListener('click', e => { if (e.target === ov && !V.lockOv) closeOv(); });

const topBar = () => `<div class="top"><button class="me" data-a="nav" data-v="hero" aria-label="내 캐릭터 보기">${avatar(S.avatar, look())}<span>${esc(S.name || '모험가')}</span><i class="lvt">Lv ${S.hero.lv}</i></button>${ico('coin', S.coins)}${cubePill()}<button class="pill gearp" data-a="nav" data-v="set" aria-label="설정">${IC.gear}</button></div>`;
// 던전(포탈 안)에서 쓰는 위쪽 줄. 아래 메뉴가 없으니 상점·대장간·치료실은 마을로 돌아가야 갈 수 있다
const dunBar = (a, t, title) => `<div class="top ftop"><button class="btn w s" data-a="${a}">${IC.back} ${t}</button><b class="fnm">${title}</b><span id="fcoin">${ico('coin', S.coins)}</span>${cubePill()}</div>`;
const townDot = id => (id === 'quest' ? !!hwLeft() || !S.daily || S.daily.date !== today() || !S.daily.on || S.daily.q.some(q => q.p >= q.g && !q.got) : id === 'hero' ? jobReady() : id === 'clinic' ? hurtOn() || chartOpen().length > 0 : false);
const navBar = on => `<nav class="nav n7">${[['town', '마을'], ['hero', '캐릭터'], ['mons', '몬스터'], ['quest', '퀘스트'], ['shop', '상점'], ['forge', '대장간'], ['clinic', '치료실']].map(([s, t]) => `<button data-a="nav" data-v="${s}" class="${on === s ? 'on' : ''} ${townDot(s) ? 'dot' : ''}" aria-label="${t}">${IC[s === 'mons' ? 'mon' : s]}${t}</button>`).join('')}</nav>`;
ACT.nav = s => go(s);
const frame = (on, inner) => `${topBar()}<div class="scroll">${inner}</div>${navBar(on)}`;

// ── 타이틀 ──
SCR.title = () => {
  const has = S.started;
  return `<div class="title"><div class="sun"></div><div class="cl" style="width:120px;height:34px;left:14px;top:120px"></div><div class="cl" style="width:90px;height:26px;right:30px;top:200px"></div>
  <div class="logo"><h1>몬스터 큐브</h1><p>중1 수학 모험</p></div>
  <div class="hero">${MONS.draw(MONS.byId.semo)}${MONS.draw(MONS.byId.nemo)}${MONS.draw(MONS.byId.dong)}<span class="cubeF">${cubeSVG()}</span></div>
  <div class="tbtns">${APP && !APP.inst ? '<button class="btn b" data-a="inst">앱으로 설치하기</button>' : ''}${has ? `<button class="btn" data-a="cont">이어서 하기</button><p class="muted" style="text-align:center;margin:-4px 0 0;font:15px var(--fd)">${esc(S.name)} · 도감 ${Object.keys(S.dex.caught).length}/${MONS.SP.length}</p>` : `<button class="btn" data-a="newgame">모험 시작하기</button><button class="btn w s" data-a="restore">하던 기록 이어하기</button>`}
  <button class="btn w s" data-a="howto">게임 방법</button><button class="lnk" data-a="teacher">선생님 화면</button></div></div>`;
};
ACT.cont = () => { ensureDaily(); toTown(); };
ACT.newgame = () => go('start', { pick: null });
const HOWTO = `<h3>게임 방법</h3><ol class="help">
<li><b>마을</b>에서는 화면을 콕 누르거나 방향 버튼으로 걸어 다닌다. 건물 문에 닿으면 안으로 들어간다. 아래 메뉴로 바로 가도 된다.</li>
<li><b>퀘스트 게시판</b>에서 오늘의 퀘스트를 받고, <b>던전 포탈</b>로 들어가 지역을 고른다. 던전에서 몬스터에 닿거나 풀숲을 걸으면 배틀!</li>
<li>던전 길가에 오래된 <b>비석</b>이 있으면 부딪혀 보자. 그 개념이 왜 나왔는지, 무슨 뜻인지, 그래서 어떻게 푸는지, 어디에 쓰는지 만나고 <b>개념 카드</b>를 받는다. 지금은 '정수와 유리수' 던전에 7개가 있다.</li>
<li>배틀에서는 먼저 <b>스킬</b>을 고르고 문제를 푼다. 맞히면 스킬이 나가고, 틀리면 스킬이 흩어져 반격을 당한다. 3문제를 연속으로 맞히면 <b>콤보</b>로 더 세게!</li>
<li>원소마다 잘 통하는 상대가 다르다. 무엇이 통하는지는 비밀! 직접 써 보며 알아내자. 상대가 모으는 칸이 다 차면 <b>큰 공격</b>이 오니까 대지로 막자. <button class="lnk" data-a="skInfo">스킬 설명 보기</button></li>
<li>배틀에서 지면 몬스터들이 다친다. <b>치료실</b>에서 틀린 문제를 단계별로 풀고, 비슷한 새 문제까지 혼자 풀면 회복한다.</li>
<li>이긴 배틀에서 틀린 문제도 치료실 차트에 모인다. 스스로 고치면 코인을 받는다.</li>
<li>이기면 <b>큐브</b>를 던질 수 있다. ★이 많은 몬스터일수록 포획 문제가 많고 코인도 많이 준다. 은·금·무지개 큐브를 쓰면 문제가 줄어든다.</li>
<li>파티 4마리가 차면 새로 잡은 몬스터는 <b>몬스터 가방</b>에 들어간다. 칸이 모자라면 코인으로 늘리거나 몬스터를 놓아준다.</li>
<li>문제를 맞히면 <b>모험가 레벨</b>이 오른다. Lv 5에 전직 시험, Lv 15에 2차 전직 시험을 볼 수 있다.</li>
<li><b>장비</b>는 상점, 보물상자, 보스에게서 얻고 <b>대장간</b>에서 강화한다. 강화 문제를 맞히면 반드시 강해지고, 틀려도 깨지거나 약해지지 않는다. 상점, 대장간, 치료실은 마을에서만 쓸 수 있다.</li>
<li>몬스터는 레벨이 오르면 <b>진화</b>한다. 지역 <b>보스</b>를 이기면 다음 던전이 열린다. 보스전에서는 장비와 직업의 공격 보너스가 3분의 1만 통한다.</li>
<li><b>숙제 퀘스트</b>를 끝내고 선생님께 보고하면 도장을 받는다. 도장을 모으면 숙제로만 만나는 몬스터가!</li>
<li>하루에 10문제 이상 맞히면 <b>연속 출석</b>이 이어진다. 7일 연속이면 특별한 몬스터가!</li>
<li>그만할 때는 <b>기록 지키기</b>로 이어하기 코드를 복사해 두자. 기록이 지워져도 그대로 이어서 할 수 있다.</li></ol><button class="btn" style="width:100%" data-a="closeOv">알겠어!</button>`;
ACT.howto = () => openOv(HOWTO);
ACT.closeOv = () => closeOv();

// ── 새로 시작 ──
SCR.start = () => `<div class="scroll start"><div class="pad">
  <h2 style="font-size:30px;margin:6px 0 12px">모험가 등록</h2>
  <div class="card"><label for="nm" style="font:17px var(--fd)">이름</label>
  <input id="nm" class="field" maxlength="8" placeholder="이름을 써 줘" value="${esc(V.name || '')}" autocomplete="off">
  <p style="font:19px var(--fd);margin:16px 0 0">내 모습을 골라 줘</p>${whoGrid({ skin: 0, hair: 0, shirt: 1, hat: 'none', dog: V.dog }, 'startDog')}
  <p style="font:19px var(--fd);margin:16px 0 0">첫 번째 몬스터를 골라 줘</p>
  <div class="stg">${MONS.starters.map(id => { const sp = MONS.byId[id]; return `<button data-a="pickst" data-v="${id}" class="${V.pick === id ? 'on' : ''}">${MONS.draw(sp)}${sp.name}</button>`; }).join('')}</div>
  <p class="muted" style="min-height:48px;margin:0 0 12px">${V.pick ? esc(MONS.byId[V.pick].desc) + ' 레벨 10, 20에 진화해서 입체도형이 된다.' : '세 친구 모두 레벨이 오르면 평면도형에서 입체도형으로 진화한다.'}</p>
  <button class="btn" style="width:100%" data-a="begin" ${V.pick ? '' : 'disabled'}>이 친구로 시작!</button></div>
  <button class="btn w s" style="margin-top:14px" data-a="toTitle">${IC.back} 처음으로</button></div></div>`;
ACT.pickst = id => { V.name = (document.getElementById('nm') || {}).value || V.name || ''; V.pick = id; stay(); };
ACT.startDog = id => { V.name = (document.getElementById('nm') || {}).value || V.name || ''; V.dog = id; if (id) sfx('bark'); stay(); };
ACT.toTitle = () => go('title');
ACT.begin = () => {
  const nm = ((document.getElementById('nm') || {}).value || '').trim();
  if (!nm) { toast('이름을 먼저 써 줘!'); return; }
  const keep = { pin: S.pin, set: S.set, hw: S.hw };
  S = fresh(); Object.assign(S, keep);
  S.name = nm.slice(0, 8); S.started = true; S.tip.news = S.tip.rpg = 1; if (V.dog) S.avatar.dog = V.dog; TP = null; addMon(V.pick, 3); ensureDaily(); save();
  openOv(`<div class="win"><h3>모험 시작!</h3>${MONS.draw(MONS.byId[V.pick])}<p style="font:18px var(--fd)">${MONS.byId[V.pick].name}${jo(MONS.byId[V.pick].name, '과', '와')} 함께 출발!</p><p class="muted">나무 큐브 5개, 100코인, 나무 연필검을 받았다. 마을에서 퀘스트를 받고, <b>던전 포탈</b>로 첫 던전 <b>소수의 숲</b>에 가 보자.</p><button class="btn" style="width:100%" data-a="goTown">마을로 가기</button></div>`, 'mid');
};

// ── 진행도 계산 ──
const tagOf = p => `${p.mid}-${p.sub}-${p.core}`;
const subStat = (mid, sub) => { let a = 0, c = 0; for (const k in S.stats) { const [m, s] = k.split('-'); if (+m === mid && (!sub || s === sub)) { a += S.stats[k].a; c += S.stats[k].c; } } return { a, c }; };
const mastery = (mid, sub) => {   // 0~1: 맞힌 문제 수와 정답률을 함께 본다
  const subs = sub ? [sub] : REF[mid].subs.map(s => s.code);
  let sum = 0;
  for (const sc of subs) { const { a, c } = subStat(mid, sc); const acc = a ? c / a : 0; sum += Math.min(1, c / 12) * (0.4 + 0.6 * acc); }
  return sum / subs.length;
};
const refText = (mid, sub, core) => {
  const m = REF[mid], s = m && m.subs.find(x => x.code === sub), c = s && s.cores.find(x => x[0] === core);
  if (!c) return '';
  return `${m.code} ${s.code} ${s.title} · 핵심 ${String(core).padStart(2, '0')} ${c[1]} (개념원리 p.${c[2]} · RPM ${c[3]}쪽)`;
};

// ── 지도 ──
SCR.map = () => {
  let h = '<div class="pad"><p class="ptxt">포탈이 열렸다. 어느 던전으로 갈까?</p>';
  ISL.forEach(isl => {
    h += `<section class="isl">${deco(isl.r[0], 400, 320)}<header><h2>${isl.n}</h2></header>`;
    isl.r.forEach(k => {
      const m = REF[k], open = unlocked(k), bs = MONS.boss(k), ms = Math.round(mastery(k) * 100);
      const icon = S.boss[k] ? MONS.draw(bs) : open ? MONS.draw(MONS.regionWild(k)[0]) : MONS.draw(bs, { cls: 'sil' });
      h += `<button class="stage ${open ? '' : 'lock'}" data-a="${open ? 'region' : 'locked'}" data-v="${k}"><span class="mi" style="background:${REG[k].c1}">${icon}</span><span style="flex:1;min-width:0"><b>${REG[k].n}</b><span class="sb">${m.code} ${m.title} · 추천 Lv ${RL(k)}</span><span class="bar"><i style="width:${ms}%"></i></span></span>
        <span class="st">${!open ? IC.lock + '<br>잠김' : S.boss[k] ? `${IC.star}<br>보스 격파` : `<span class="badge">${ms}%</span>`}</span></button>`;
    });
    h += '</section>';
  });
  return `${dunBar('toTown', '마을로', '던전 포탈')}<div class="scroll pbg">${h}</div></div>`;
};
ACT.locked = k => toast(`${REG[+k - 1] ? REG[+k - 1].n + ' 보스를 이기면' : '앞 지역을 깨면'} 열린다!`);
ACT.region = k => go('region', { k: +k });

// ── 지역 ──
SCR.region = () => {
  const k = V.k, m = REF[k], bs = MONS.boss(k), r = REG[k];
  const lead = leader(), lv = lead ? lead.lv : 1;
  const subs = m.subs.map(s => { const st = subStat(k, s.code), ms = Math.round(mastery(k, s.code) * 100);
    return `<div class="row"><div class="t"><b>${s.code} ${s.title}</b><small>개념원리 p.${Array.isArray(s.pages) ? s.pages.join('~') : s.pages} · ${st.a}문제 ${st.a ? pct(st.c, st.a) + '%' : ''}</small><div class="bar" style="height:8px;border:1.5px solid var(--ink);border-radius:9px;background:#e9eef6;overflow:hidden;margin-top:4px"><i style="display:block;height:100%;width:${ms}%;background:var(--mint)"></i></div></div><button class="btn w s" data-a="train" data-v="${s.code}">훈련</button></div>`; }).join('');
  const mons = MONS.regionAll(k).map(sp => { const c = S.dex.caught[sp.id], sn = S.dex.seen[sp.id]; return `<div class="m">${MONS.draw(sp, { cls: c ? '' : 'sil' })}${c || sn ? sp.name : '???'}${sp.boss ? '' : `<br><i class="stars">${'★'.repeat(starOf(sp))}</i>`}</div>`; }).join('');
  return `<div class="rhead" style="background:linear-gradient(${r.c1},${r.c2})">${deco(k, 400, 200)}<div class="rbar"><button class="btn w s back" data-a="nav" data-v="map">${IC.back} 다른 던전</button><button class="btn w s back" data-a="toTown">마을로</button></div>
    <h2>${r.n}</h2><p>${m.code} ${m.title} · 개념원리 p.${m.pages[0]}~${m.pages[1]}</p>${MONS.draw(bs, { cls: (S.boss[k] ? '' : 'sil') + ' boss' })}</div>
    <div class="scroll"><div class="pad">
    <div class="acts"><button class="btn m" data-a="fieldGo">던전 입장<small>추천 Lv ${RL(k)}</small></button>
    <button class="btn ${gateShut(k) ? 'w' : 'c'}" data-a="bossgo">${gateShut(k) ? IC.lock : ''}보스 도전<small>${gateShut(k) ? '비석을 모두 되살리면 열린다' : `${bs.name} · 12문제 안에`}</small></button></div>
    <p style="text-align:center;margin:-8px 0 6px"><button class="lnk" data-a="explore">걷지 않고 바로 배틀하기</button></p>
    ${IDEA.of(k).length ? `<div class="card stc"><b>개념 비석 ${ideaDone(k)} / ${IDEA.of(k).length}</b>${stoneRow(k)}<p>${ideaLeft(k).length ? `던전 길가의 비석에서 글을 되살리자.${gateShut(k) ? ' 모두 되살리면 <b>보스 문</b>이 열린다!' : ''}` : '모든 비석을 되살렸다! 카드는 몬스터 메뉴의 개념에 있다.'}</p></div>` : ''}
    ${lv < RL(k) - 2 ? `<p class="muted" style="margin:-4px 0 10px">내 대장 몬스터는 Lv ${lv}. 이 지역은 조금 어려울 수 있다!</p>` : ''}
    <div class="card subs" style="padding:4px 0"><div style="padding:10px 12px 0;font:19px var(--fd)">소단원 훈련</div>${subs}</div>
    <div class="card" style="padding:12px;margin-top:14px"><div style="font:19px var(--fd)">이 지역의 몬스터</div><div class="rmons">${mons}</div><p class="muted" style="margin:8px 0 0;font-size:13px">★ 5개짜리 <b>던전 몬스터</b>는 걸어 다닐 때만 가끔 나타난다.</p></div>
    </div></div>`;
};
ACT.explore = () => startBattle('wild', V.k, null);
ACT.train = sub => startBattle('wild', V.k, sub);
ACT.bossgo = () => {
  if (needCure()) return;
  if (gateShut(V.k)) return gateAsk(V.k);
  const bs = MONS.boss(V.k);
  openOv(`<h3>보스 도전</h3><div class="big">${MONS.draw(bs)}</div><p><b>${bs.name}</b>에게 도전한다. <b>12문제 안에</b> 이겨야 하고, 모든 소단원에서 골고루 나온다.</p><p>${elChip(bs.el)}원소를 쓰는 보스다.${BOSSPAT[V.k] ? `<br><b>${PATN.storm}</b>처럼 특별한 공격은 <b>개념의 뜻</b>을 떠올려야 피할 수 있다.` : ''}</p><p class="muted">틀린 문제는 풀이를 보고 다시 도전하면 된다. 이기면 ${S.boss[V.k] ? '코인을 받는다.' : '다음 지역이 열리고 보스가 동료가 된다!'}</p><div class="row2"><button class="btn w" data-a="closeOv">다음에</button><button class="btn c" data-a="bossStart">도전!</button></div>`);
};
ACT.bossStart = () => { const hw = V.hwb; startBattle('boss', V.k, null); if (B && hw) B.hw = 1; };

// ════════════════ 배틀 ════════════════
const jo = (w, a, b) => { const c = String(w).charCodeAt(String(w).length - 1) - 0xac00; return c >= 0 && c <= 11171 ? (c % 28 && !(a === '으로' && c % 28 === 8) ? a : b) : b; };
let B = null, EVOQ = [], NOTE = [];
const plain = h => String(h).replace(/<svg[\s\S]*?<\/svg>/g, ' [그림] ')
  .replace(/<span class="fr"><span>([\s\S]*?)<\/span><span>([\s\S]*?)<\/span><\/span>/g, (m, a, b) => { const A = a.replace(/<[^>]+>/g, ''), Bb = b.replace(/<[^>]+>/g, ''); return (/[ +−-]/.test(A.trim()) ? `(${A})` : A) + '/' + (/[ +−-]/.test(Bb.trim()) ? `(${Bb})` : Bb); })
  .replace(/<sup>(.*?)<\/sup>/g, '^$1').replace(/<br\s*\/?>/g, ' / ').replace(/<div class="eq">/g, ' ').replace(/<[^>]+>/g, '')
  .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const ansHTML = p => (p.type === 'num' ? MK.N(p.a) + (p.unit ? ' ' + p.unit : '') : p.type === 'frac' ? MK.Q(p.a) + (p.unit ? ' ' + p.unit : '') : p.type === 'pair' ? `(${MK.N(p.a[0])}, ${MK.N(p.a[1])})` : p.type === 'choice' ? p.ch[p.a] : p.a.map(i => p.ch[i]).join(', &nbsp;'));
const parseNum = s => { s = s.replace(/−/g, '-'); return /^-?\d+$/.test(s) ? parseInt(s, 10) : null; };
const parseFrac = s => {
  s = s.replace(/−/g, '-'); let m;
  if ((m = s.match(/^(-?\d+)\/(-?\d+)$/))) return +m[2] ? MK.F(+m[1], +m[2]) : null;
  if ((m = s.match(/^(-?)(\d*)\.(\d+)$/))) return MK.F(parseInt((m[2] || '0') + m[3], 10) * (m[1] ? -1 : 1), 10 ** m[3].length);
  return /^-?\d+$/.test(s) ? MK.F(+s, 1) : null;
};
const parsePair = s => { const m = s.replace(/−/g, '-').match(/^(-?\d+),(-?\d+)$/); return m ? [+m[1], +m[2]] : null; };

const pickWild = k => {
  const lv = (leader() || { lv: 1 }).lv;
  if (chance(0.12) && lv >= RL(k)) { const evo = MONS.SP.filter(s => s.reg === k && s.stage === 2 && !s.boss && !s.dun); if (evo.length) return pick(evo); }
  if (k > 0 && chance(0.1)) return pick(MONS.regionWild(R(0, k - 1)));
  return pick(MONS.regionWild(k));
};
const wildLv = (k, sp) => Math.max(1, RL(k) + R(-1, 1) + (sp.stage === 2 ? 3 : 0));
const bossPlan = k => { const subs = REF[k].subs.map(s => s.code), plan = []; while (plan.length < 12) plan.push(...shuffle(subs)); return plan.slice(0, 12); };
const pickSkill = () => {
  if (B.kind === 'cap' || B.kind === 'quiz') return quizSkill();
  if (B.retry) return retrySkill();
  const md = B.kind;
  const c = B.sk === 'card' && B.card ? IDEA.by[B.card] : null, my = c && c.m === B.k && (!B.sub || B.sub === c.sub) ? c : null, at = my && B.plan ? B.plan.indexOf(my.sub) : -1;
  const sub = at >= 0 ? B.plan.splice(at, 1)[0] : B.plan && B.plan.length ? B.plan.shift() : B.sub || (my && my.sub);
  const all = GEN.list(B.k, sub), same = my ? all.filter(s => s.idea && s.idea[0] === my.id) : [], list = same.length ? same : all, lvw = B.sk === 'ult' ? [0.15, 0.8, 3] : B.sk === 'w' || B.sk === 'e' ? [1.4, 1, 0.5] : [1, 1, 1];
  const w = list.map(s => {
    const st = S.stats[`${s.mid}-${s.sub}-${s.core}`] || { a: 0, c: 0 };
    let x = 0.6 + 2.2 * (1 - (st.c + 1) / (st.a + 2)) + (st.a ? 0 : 0.6);
    if (md === 'wild') x *= s.lv === 3 ? 0.35 : 1;
    if (md === 'boss') x *= s.lv === 1 ? 0.45 : s.lv === 3 ? 1.3 : 1;
    x *= lvw[s.lv - 1];
    if (B.recent.includes(s.id)) x *= 0.12;
    return x;
  });
  let r = Math.random() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < list.length; i++) { r -= w[i]; if (r <= 0) return list[i]; }
  return list[list.length - 1];
};

const startBattle = (kind, k, sub, o = {}) => {
  if (!S.party.length) { toast('파티에 몬스터가 없어!'); return; }
  if (needCure()) return;
  const team = S.party.map(u => { const m = monOf(u), st = MONS.stats(spOf(m), m.lv); return { u, hp: st.hp, max: st.hp }; });
  const lead = monOf(team[0].u), lst = MONS.stats(spOf(lead), lead.lv);
  let sp, lv, hp;
  if (kind === 'boss') { sp = MONS.boss(k); lv = RL(k) + 2; hp = Math.round(lst.atk * (BOSSPAT[k] ? SKP.patHp : SKP.bossHp)); questProg('boss', 1); hwBoss(k, false); }
  else { sp = o.sp ? MONS.byId[o.sp] : pickWild(k); lv = o.lv || wildLv(k, sp); hp = Math.round(Math.max(MONS.stats(sp, lv).atk * SKP.wildHp, lst.atk * SKP.wildMin)); }   // 내가 훨씬 세도 두세 문제는 풀게
  S.dex.seen[sp.id] = 1; S.tot.battles++;
  B = { kind, k, sub, sp, lv, hp, max: hp, team, act: 0, qn: 0, limit: kind === 'boss' ? 12 : 0, combo: 0, best: 0, right: 0, wrongN: 0, recent: [], phase: 'wait', inp: '', sel: [], hint: false, xp: 0, coins: 0, plan: kind === 'boss' ? bossPlan(k) : null, fl: V.s === 'field' ? 1 : 0, fe: o.fe || 0, out: null };
  skInit(); save(); closeOv(); V = { s: 'battle' }; render(); renderPick(); sfx('meet');
  if (kind === 'boss') { const a = document.getElementById('arena'), d = document.createElement('div'); d.className = 'bint'; d.innerHTML = `<small>${REG[k].n}의 주인</small><b>${sp.name}</b>`; a.appendChild(d); later(350, () => shout(BOSSSAY[k])); setTimeout(() => d.remove(), 2000); }
  later(kind === 'boss' ? 1900 : 700, pickPhase);
};

SCR.battle = () => {
  if (B.kind === 'quiz') return quizHTML();
  if (B.kind === 'heal') return healHTML();
  const k = B.k;
  return `<div class="bt pk ${B.kind === 'boss' ? 'bs' : ''} ${B.team.length < 2 ? 'solo' : ''}"><div class="arena" id="arena">${deco(k)}
    <div class="bbar"><button class="btn w s" data-a="run">${B.kind === 'boss' ? '포기' : '도망'}</button><span class="t" id="btitle">${B.kind === 'boss' ? '보스 등장!' : B.sp.name + ' 등장!'}</span>${cubePill()}</div>
    <div class="plat pE"></div><div class="plat pP"></div>
    <div class="pips" id="pips"></div><div class="mE enter" id="mE">${MONS.draw(B.sp)}</div>
    <div class="hro" id="hro">${avatar(S.avatar, look())}</div><div class="mP" id="mP"></div><div class="hpbox hpE" id="hpE"></div><div class="hpbox hpP" id="hpP"></div><div class="cst" id="cst"></div><div id="mech"></div></div>
    <div class="qwrap"><div class="qcard" id="qcard"></div><div id="ans"></div></div><div class="skw off" id="skw"></div></div>`;
};
const hpCls = r => (r > 0.5 ? '' : r > 0.2 ? 'mid' : 'low');
const updE = () => {
  const el = document.getElementById('hpE'); if (!el) return;
  const r = B.hp / B.max;
  const c = B.cast, i = c ? Math.max(0, c.i) : 0, hot = c && B.phase !== 'end' && danger();
  el.innerHTML = `<b><span>${B.el ? elChip(B.el) : ''}${B.sp.name}</span><span>${B.kind === 'boss' ? '' : `<i class="stars">★${starOf(B.sp)}</i> `}Lv ${B.lv}</span></b><div class="hp"><i class="${hpCls(r)}" style="width:${Math.max(0, r * 100)}%"></i></div>${c ? `<div class="ecs ${hot ? 'hot' : ''}"><span>${castNm()}</span>${Array.from({ length: c.n }, (_, j) => `<i class="${j < i ? 'on' : ''}"></i>`).join('')}</div>` : ''}${B.open || B.burn ? `<div class="bfs">${B.open ? '<i class="bo">빈틈! 2배</i>' : ''}${B.burn ? `<i class="bu">${SKILL.elIcon('f')}${B.burn.n}</i>` : ''}</div>` : ''}`;
  const m = document.getElementById('mE'); if (m) { m.classList.toggle('dizzy', !!B.open); m.classList.toggle('rage', !!hot); }
};
const updP = (enter) => {
  const t = B.team[B.act], m = monOf(t.u), sp = spOf(m), r = t.hp / t.max, need = MONS.xpNeed(m.lv);
  const mp = document.getElementById('mP');
  if (mp) { mp.innerHTML = MONS.draw(sp); if (enter) { mp.classList.remove('faint'); anim('mP', 'enter'); } }
  const el = document.getElementById('hpP');
  if (el) el.innerHTML = `<b><span>${B.el ? elChip(sp.el) : ''}${sp.name}</span><span>Lv ${m.lv}</span></b><div class="hp"><i class="${hpCls(r)}" style="width:${Math.max(0, r * 100)}%"></i></div><div class="n">${Math.max(0, t.hp)} / ${t.max}</div><div class="xpbar" style="height:6px;margin:2px 0 0;border-width:1.5px"><i style="width:${Math.min(100, m.xp / need * 100)}%"></i></div>${B.shield || B.flip || B.cap ? `<div class="bfs">${B.shield ? '<i class="bs">막기</i>' : ''}${B.flip ? '<i class="bs">±</i>' : ''}${B.cap ? `<i class="bs">≤ ${B.cap.v}</i>` : ''}</div>` : ''}`;
  if (mp) mp.classList.toggle('shd', !!(B.shield || B.flip));
};
AFTER.battle = () => { if (B.kind === 'heal') return; if (B.kind === 'quiz') return pipsUpd(); updE(); updP(); };
const anim = (id, cls) => {
  const el = document.getElementById(id); if (!el) return;
  el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
  if (cls !== 'faint') setTimeout(() => el.classList.remove(cls), 700);
};
const floatText = (id, txt, crit) => {
  const a = document.getElementById('arena'), el = document.getElementById(id); if (!a || !el) return;
  const ar = a.getBoundingClientRect(), r = el.getBoundingClientRect(), d = document.createElement('div');
  d.className = 'dmg' + (crit ? ' ' + (crit === true ? 'crit' : crit) : ''); d.textContent = txt;
  d.style.left = (r.left - ar.left + r.width * (0.3 + Math.random() * 0.3)) + 'px'; d.style.top = (r.top - ar.top + r.height * (0.1 + Math.random() * 0.2)) + 'px';
  a.appendChild(d); setTimeout(() => d.remove(), 1050);
};
const banner = txt => { const a = document.getElementById('arena'); if (!a) return; const d = document.createElement('div'); d.className = 'combo pop'; d.textContent = txt; a.appendChild(d); setTimeout(() => d.remove(), 900); };

// ════════ 스킬 배틀: 스킬 고르기 → 문제 풀기 → 스킬이 나감 → 상대 차례 ════════
// B.phase: 'pick' 스킬 고르기 · 'q' 문제 · 'mech' 보스의 개념 공격 · 'busy' 움직이는 중 · 'end' 끝. 원소·스킬·보스 공격의 글과 숫자는 skill.js에 있다
const EL = SKILL.EL, SKP = SKILL.P;
const BOSSBIG = ['거듭 내려치기', '한꺼번에 울리기', '얼음 발톱', '먹물 네 방', '괄호 조이기', '수수께끼 벼락', '전속력 박치기', '꺾은선 급강하', '두 배 벼락'];
const BOSSSAY = ['내 힘은 거듭할수록 커진다!', '두 시계가 함께 울릴 때를 조심해라!', '영하의 세계에 온 걸 환영한다!', '더하고 빼고 곱하고 나눠 주마!', '괄호 안에 가둬 주지!', '수수께끼를 풀어야 지나갈 수 있다!', '나보다 빠를 수 있겠느냐?', '내가 날아간 길을 읽어 봐라!', '여기까지 오다니, 두 배로 상대해 주마!'];
const BOSSPAT = { 2: () => ['storm', 'big', ...shuffle(['clone', 'breath', 'orb']).flatMap(x => [x, 'big'])] };   // 개념 공격이 있는 보스
const PATN = { storm: '눈보라', clone: '그림자 분신', breath: '얼음 숨결', orb: '얼음 구슬' };
const later = (ms, f) => { const b = B; setTimeout(() => { if (b && B === b && V.s === 'battle' && B.phase !== 'end') f(); }, ms); };
const elChip = e => `<i class="elc" style="--c:${EL[e].c}">${SKILL.elIcon(e)}${EL[e].n}</i>`;
const nowMon = () => monOf(B.team[B.act].u), myEl = () => spOf(nowMon()).el;
const cardsGot = () => IDEA.L.filter(c => ideaGot(c.id) && SKILL.CARD[c.id]).map(c => c.id);   // 스킬이 정해진 개념만
const drawCard = not => { const L = cardsGot(), M = L.filter(x => x !== not), id = M.length ? pick(M) : L[0] || null; B.card = id; B.frac = B.kind === 'boss' ? pick([5, 6]) : pick([3, 4]); return id; };
const skInit = () => {   // 배틀을 시작할 때 스킬 쪽 상태
  const pat = B.kind === 'boss' && BOSSPAT[B.k];
  Object.assign(B, { el: B.sp.el, sk: null, cds: {}, open: 0, shield: 0, flip: 0, cap: null, burn: null, turn: 0, log: '', cast: { i: 0, k: 0, n: pat ? SKP.castP : B.kind === 'boss' ? SKP.castB : SKP.castW, q: pat ? pat() : ['big'] } }); drawCard();
};
const castId = () => B.cast.q[B.cast.k % B.cast.q.length], castNm = () => (castId() === 'big' ? (B.kind === 'boss' ? BOSSBIG[B.k] : EL[B.el].big) : PATN[castId()]);
const mode = m => { const b = document.querySelector('.bt'); if (!b) return; b.classList.toggle('pk', m !== 'q'); b.classList.toggle('mc', m === 'mc'); if (m !== 'q') b.classList.remove('cmp'); };
const skAll = () => {
  const g = Math.min(SKP.gauge, S.hero.g || 0), J = S.hero.job && SKILL.JOB[S.hero.job], c = B.card && IDEA.by[B.card], C = c && SKILL.CARD[c.id], capv = Math.max(5, Math.round(B.team[B.act].max * 0.1));
  const L = SKILL.ELS.map(e => ({ id: e, n: EL[e].n, full: EL[e].sk, s: EL[e].s, c: EL[e].c, ic: SKILL.elIcon(e) }));
  L.push({ id: 'ult', n: '합동 공격', full: '합동 공격', s: g < SKP.gauge ? '별 3개를 모으자' : `어려운 문제, ${SKP.ult}배!`, c: '#ffc21a', ic: SKILL.ICON.ult, g, lock: g < SKP.gauge && `문제를 ${SKP.gauge - g}번 더 맞히면 쓸 수 있다!` });
  L.push(J ? { id: 'job', n: J.n, full: J.n, s: J.s, c: J.c, ic: SKILL.ICON[S.hero.job] } : { id: 'job', n: '직업 스킬', s: '전직하면 열린다', c: '#a9b2c8', ic: IC.lock, lock: '모험가 Lv 5에 전직하면 직업 스킬을 쓸 수 있다!' });
  L.push(C ? { id: 'card', n: C.n, full: C.n, s: c.id === 'rat' ? `체력의 ${MK.fr(1, B.frac)}` : c.id === 'ineq' ? `피해를 ${capv} 이하로` : C.s, c: c.c, ic: `<span class="cdg ${c.id === 'int' ? 'sm' : ''}">${c.g}</span>`, capv } : { id: 'card', n: '개념 카드', s: '비석을 되살리면', c: '#a9b2c8', ic: IC.lock, lock: '던전의 개념 비석을 되살리면 그 개념이 스킬이 된다!' });
  for (const x of L) x.rest = Math.max(0, (B.cds[x.id] || 0) - (B.phase === 'pick' ? 0 : 1)); return L;
};
const skOf = id => skAll().find(x => x.id === id);
const danger = () => B.cast.i + 1 >= B.cast.n;
const pickTip = () => (danger() ? (castId() === 'big' ? `이번 차례가 끝나면 <b>${castNm()}</b>! ${B.shield || B.flip ? '막을 준비가 됐다.' : B.cds.e ? '체력을 살피자.' : '<b>대지</b>로 막으면 빈틈이 생긴다.'}` : `이번 차례가 끝나면 <b>${castNm()}</b>! 뜻을 떠올려 피하자.`) : B.log || `${B.sp.name}${jo(B.sp.name, '은', '는')} <b>${EL[B.el].n}</b> 원소다. 어떤 스킬이 잘 통할까?`);
const partyRow = () => (B.team.length < 2 ? '' : `<div class="ptr">${B.team.map((t, i) => { const sp = spOf(monOf(t.u)), r = Math.max(0, t.hp / t.max); return `<button class="pf ${i === B.act ? 'on' : ''} ${t.hp <= 0 ? 'ko' : ''}" data-a="swap" data-v="${i}" aria-label="${sp.name}${i === B.act ? ' 싸우는 중' : ' 앞으로 부르기'}"><span class="pm">${MONS.draw(sp)}</span><span class="pb"><i class="${hpCls(r)}" style="width:${r * 100}%"></i></span><i class="pe" style="--c:${EL[sp.el].c}">${SKILL.elIcon(sp.el)}</i></button>`; }).join('')}</div>`);
const renderPick = () => {
  const el = document.getElementById('skw'); if (!el || !B.cast) return;
  const L = skAll(), btn = x => `<button class="skb ${x.lock ? 'lk' : ''} ${x.rest ? 'rs' : ''} ${x.id === 'ult' && !x.lock ? 'rdy' : ''}" style="--c:${x.c}" data-a="sk" data-v="${x.id}" aria-label="${x.full || x.n}. ${plain(x.s)}${x.rest ? `. ${x.rest}차례 쉬는 중` : ''}"><span class="si">${x.ic}</span><b>${x.n}</b>${x.id === 'ult' ? `<span class="gst">${[0, 1, 2].map(i => `<i class="${i < x.g ? 'on' : ''}">★</i>`).join('')}</span>` : ''}<small>${x.s}</small>${x.rest ? `<i class="rt">${x.rest}</i>` : ''}</button>`;
  el.innerHTML = `<div class="slog ${danger() && B.phase === 'pick' ? 'hot' : ''}"><p>${pickTip()}</p><button class="qm" data-a="skInfo" aria-label="스킬 설명 보기">?</button></div>${partyRow()}<div class="els">${L.slice(0, 5).map(btn).join('')}</div><div class="sps">${L.slice(5).map(btn).join('')}</div>`;
  el.classList.toggle('off', B.phase !== 'pick');
};
const pickPhase = () => {
  if (!B || B.phase === 'end') return;
  B.phase = 'pick'; B.sk = null; if (B.turn++) for (const k in B.cds) if (B.cds[k] > 0) B.cds[k]--;
  setTitle(); mode('pk'); updE(); updP(); renderPick(); anim('skw', 'skin');
  if (!S.tip.skill) { S.tip.skill = 1; save(); ACT.skInfo(); }
};
const skDesc = () => { const J = S.hero.job && SKILL.JOB[S.hero.job]; return `<div class="skl">${SKILL.ELS.map(e => `<div><span class="si" style="--c:${EL[e].c}">${SKILL.elIcon(e)}</span><p><b>${EL[e].sk}</b> ${EL[e].t}</p></div>`).join('')}<div><span class="si" style="--c:#ffc21a">${SKILL.ICON.ult}</span><p><b>합동 공격</b> 문제를 3번 맞히면 쓸 수 있다. 조금 어려운 문제를 맞히면 ${SKP.ult}배!</p></div>${J ? `<div><span class="si" style="--c:${J.c}">${SKILL.ICON[S.hero.job]}</span><p><b>${J.n}</b> ${J.t}</p></div>` : ''}${cardsGot().map(id => `<div><span class="si" style="--c:${IDEA.by[id].c}"><span class="cdg ${id === 'int' ? 'sm' : ''}">${IDEA.by[id].g}</span></span><p><b>${SKILL.CARD[id].n}</b> ${SKILL.CARD[id].t}</p></div>`).join('')}</div>`; };
ACT.skInfo = () => openOv(`<h3>스킬로 싸우는 법</h3><ul class="help sk"><li><b>스킬을 고르고 문제를 맞히면</b> 스킬이 나간다. 틀리면 스킬이 흩어지고 반격을 당한다.</li><li>원소마다 <b>잘 통하는 상대</b>가 다르다. 무엇이 통하는지는 비밀! 여러 스킬을 써 보며 직접 알아내자.</li><li>방금 쓴 원소는 한 번 쉰다. 골고루 쓰자.</li><li>상대의 <b>빨간 칸</b>이 다 차면 큰 공격이 온다. <b>대지</b>로 막으면 빈틈이 생겨 다음 공격이 2배!</li></ul>${skDesc()}<button class="btn" style="width:100%;margin-top:12px" data-a="closeOv">좋아, 싸우자!</button>`);
ACT.swap = i => {
  i = +i; if (!B || B.phase !== 'pick' || i === B.act || !B.team[i]) return; const t = B.team[i], n = spOf(monOf(t.u)).name; if (t.hp <= 0) return toast(`${n}${jo(n, '은', '는')} 지쳐서 쉬고 있다`);
  B.act = i; B.log = `<b>${n}</b>, 앞으로!`; updP(true); renderPick();
};
ACT.sk = id => {
  if (!B || B.phase !== 'pick') return; const x = skOf(id); if (!x) return;
  if (x.lock) return toast(x.lock); if (x.rest) return toast(`${x.n}${jo(x.n, '은', '는')} 쉬는 중! ${x.rest}차례 뒤에 쓸 수 있다`);
  B.sk = id; B.log = ''; B.cds[id] = id === 'ult' ? 0 : 1 + (id === 'job' ? SKP.restJ : id === 'card' ? SKP.restC : SKP.rest);
  nextQ();
};
// ── 번쩍이는 효과 ──
const fx = (id, html, o = {}) => {
  const a = document.getElementById('arena'), el = document.getElementById(id); if (!a || !el) return;
  const ar = a.getBoundingClientRect(), r = el.getBoundingClientRect(), d = document.createElement('div'), w = Math.min(r.width, r.height) * (o.k || 1.1);
  d.className = 'fx ' + (o.c || ''); d.style.cssText = `left:${r.left - ar.left + r.width / 2}px;top:${r.top - ar.top + r.height * (o.y || 0.56)}px;width:${w}px;height:${w}px`; d.innerHTML = html; a.appendChild(d); setTimeout(() => d.remove(), o.t || 1000);
};
const flash = (c = '#fff') => { const a = document.getElementById('arena'); if (!a) return; const d = document.createElement('div'); d.className = 'flsh'; d.style.background = c; a.appendChild(d); setTimeout(() => d.remove(), 420); };
const shout = t => { const a = document.getElementById('arena'); if (!a || !t) return; const d = document.createElement('div'); d.className = 'shout'; d.textContent = t; a.appendChild(d); setTimeout(() => d.remove(), 2100); };
const callout = (t, sub = '', c = '') => { const a = document.getElementById('arena'); if (!a) return; a.querySelectorAll('.cout').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'cout ' + c; d.innerHTML = `<b>${t}</b>${sub ? `<small>${sub}</small>` : ''}`; a.appendChild(d); setTimeout(() => d.remove(), 1250); };
const yip = () => { if (!S.avatar.dog) return; const a = document.getElementById('arena'), h = document.getElementById('hro'); if (!a || !h) return; const ar = a.getBoundingClientRect(), r = h.getBoundingClientRect(), d = document.createElement('div'); d.className = 'yip'; d.textContent = '멍!'; d.style.left = r.left - ar.left + r.width * 0.72 + 'px'; d.style.top = r.top - ar.top - 14 + 'px'; a.appendChild(d); sfx('bark'); setTimeout(() => d.remove(), 1000); };   // 강아지는 신나면 짖는다
const healAll = r => { let mine = 0; B.team.forEach((t, i) => { if (t.hp <= 0) return; const h = Math.min(t.max - t.hp, Math.round(t.max * r * (B.hint && !jobIs('mage') ? SKP.hint : 1))); t.hp += h; if (i === B.act) mine = h; }); fx('mP', SKILL.FX.heal()); sfx('heal'); if (mine) floatText('mP', '+' + mine, 'heal'); updP(); renderPick(); };
const castBack = () => { const was = B.cast.i; B.cast.i = Math.max(-1, B.cast.i - 1); updE(); return was; };
// ── 맞혔을 때: 스킬이 나간다 ──
const castOK = note => {
  sfx('ok'); B.combo++; B.best = Math.max(B.best, B.combo); B.right++; if (B.combo >= 5) questProg('combo', 1, true);
  if (note) toast(note);
  S.hero.g = B.sk === 'ult' ? 0 : Math.min(SKP.gauge, (S.hero.g || 0) + 1); save();
  later(300, () => { mode('pk'); renderPick(); later(280, doCast); });
};
const doCast = () => {
  const id = B.sk, x = skOf(id), P = SKP, F = SKILL.FX, bs = B.kind === 'boss', t = B.team[B.act], m = nowMon(), st = MONS.stats(spOf(m), m.lv), job = S.hero.job;
  const crit = B.combo >= (jobIs('sword') && !bs ? 2 : 3) && !B.hint, el = EL[id] ? id : null, a = SKILL.adv(el, B.el), mate = el && myEl() === el ? P.mate : 1, open = B.open;
  const base = () => st.atk * (0.9 + Math.random() * 0.2) * (1 + atkUp(bs)) * (crit ? critMul(bs) : 1) * (B.hint && !jobIs('mage') ? P.hint : 1);
  let sum = 0; const hit = (mul, raw) => { const d = Math.max(1, Math.round((raw || base() * mul * a * mate) * (open && !raw ? P.open : 1))); sum += d; B.hp = Math.max(0, B.hp - d); if (!raw) B.open = 0; anim('mE', a > 1 ? 'hitS' : a < 1 ? 'hitW' : 'hitE'); sfx(a > 1 ? 'hit2' : a < 1 ? 'tok' : 'hit'); floatText('mE', d, [a > 1 ? 'sup' : a < 1 ? 'low' : '', (crit || open) && 'crit'].filter(Boolean).join(' ')); updE(); };
  B.xp += crit ? 14 : 10; B.coins += 2;
  callout(`${x.full}!`, [crit && `콤보 ${B.combo}`, open && '빈틈 2배'].filter(Boolean).join(' · ') || (B.hint ? '힌트를 써서 조금 약하다' : ''), 'me');
  anim('hro', 'sw'); let end = 1150; const L = [];
  if (jobIs('guard', 2) && t.hp < t.max) { t.hp = Math.min(t.max, t.hp + Math.round(t.max * 0.06)); updP(); }
  const after = f => later(end - 150, f);
  if (EL[id]) {
    later(150, () => { fx('mE', F[id](), { k: 1.25 }); sfx({ f: 'fire', w: 'wave', t: 'bolt', e: 'rock', i: 'ice' }[id]); if (id === 't') flash('#fffbe0'); });
    later(430, () => { hit(P.el[id]); if (a > 1) { anim('arena', 'shk'); fx('mE', F.sup(), { k: 1.5 }); } });
    if (mate > 1) later(120, () => anim('mP', 'join'));   // 앞에 선 몬스터와 같은 원소면 같이 뛰어든다
    if (id === 'f') after(() => { B.burn = { n: P.burnT, d: Math.max(1, Math.round(base() * P.burn * a)), new: 1 }; updE(); });
    if (id === 'w') { after(() => healAll(P.heal)); end += 350; }
    if (id === 'e') after(() => { B.shield = 1; fx('mP', F.block()); sfx('block'); updP(); });
    if (id === 'i') after(() => castBack());
    L.push(`<b>${EL[id].sk}</b>!`, { f: '불이 붙어 계속 타오른다.', w: '우리 편 체력이 차올랐다.', t: '번개가 번쩍 내리꽂혔다.', e: '바위 방패를 세웠다. 다음 공격을 막는다.', i: '상대의 큰 공격이 한 칸 늦어졌다.' }[id]);
  } else if (id === 'ult') {
    anim('mP', 'dash'); end = 1500; later(260, () => { flash(); fx('mE', F.ult(), { k: 1.05, t: 1200 }); sfx('ult'); }); later(700, () => { hit(P.ult); anim('arena', 'shk2'); }); later(1050, yip);
    L.push(`<b>합동 공격</b>! ${esc(S.name || '모험가')}${jo(S.name || '모험가', '과', '와')} ${spOf(m).name}${jo(spOf(m).name, '이', '가')} 힘을 합쳤다.`);
  } else if (id === 'job') {
    if (job === 'sword') { const n = crit ? 3 : 2; later(120, () => { fx('mE', F.slash(n), { k: 1.3 }); }); for (let i = 0; i < n; i++) later(220 + i * 170, () => { sfx('slash'); hit(0.65); }); B.keepOpen = 1; end += 200; L.push(`<b>연속 베기</b>로 ${n}번 벴다!`); }
    if (job === 'mage') { later(100, () => { fx('mE', F.nova(), { k: 1.35, t: 1200 }); sfx('ult'); }); later(620, () => { flash(); hit(1.2); anim('arena', 'shk2'); }); end += 200; L.push('<b>원소 폭발</b>! 다섯 원소가 한꺼번에 터졌다.'); }
    if (job === 'guard') { later(150, () => fx('mE', F.hit('#8fc6ff'))); later(330, () => hit(0.5)); after(() => { B.shield = 1; fx('mP', F.block()); sfx('block'); healAll(0.25); }); end += 350; L.push('<b>수호의 빛</b>! 모두 회복하고 다음 공격을 막는다.'); }
    if (job === 'scout') { later(150, () => fx('mE', F.hit('#5fe0c0'))); later(330, () => hit(0.75)); after(() => { B.open = 1; B.coins += 6; sfx('coin'); updE(); }); L.push('<b>빈틈 찾기</b>! 빈틈이 생겼다. 다음 공격이 2배!'); }
  } else if (id === 'card') {
    const c = IDEA.by[B.card], cid = c.id, C = SKILL.CARD[cid]; end = 1650; cardPop(c); sfx('cap'); const go1 = f => later(720, f);
    if (cid === 'sign') { go1(() => { fx('mE', F.hit(c.c)); hit(0.5); }); after(() => { B.flip = 1; fx('mP', F.block()); sfx('block'); updP(); }); L.push('부호를 뒤집었다! 다음에 받을 피해(−)가 회복(+)이 된다.'); }
    if (cid === 'int') { go1(() => { fx('mE', F.hit(c.c)); hit(1); }); after(() => castBack()); L.push('정수처럼 딱 한 칸! 상대의 큰 공격을 뒤로 밀었다.'); }
    if (cid === 'rat') { const h = B.hp, n = B.frac, d = Math.max(1, Math.round(h / n)); go1(() => { fx('mE', F.slash(1), { k: 1.3 }); sfx('slash'); hit(0, d); }); L.push(`남은 체력 ${h}${h % n ? `의 ${MK.fr(1, n)}${n === 3 || n === 6 ? '은' : '은'} 약 ${d}` : `의 ${MK.fr(1, n)}은 ${d}`}! 그만큼 벴다.`); }
    if (cid === 'line') { const s = Math.min(4, B.combo); go1(() => { anim('mP', 'dash'); later(200, () => { fx('mE', F.hit(c.c)); hit(0.5 + 0.25 * s); anim('arena', 'shk'); }); }); L.push(`0에서 ${s}칸을 달려가 부딪쳤다!${s < 4 ? ' 콤보가 쌓이면 더 멀리 달린다.' : ''}`); }
    if (cid === 'abs') { go1(() => { fx('mE', F.arrows(), { k: 1.2 }); sfx('slash'); later(170, () => { const o = B.open; hit(0.75); B.open = o; later(150, () => hit(0.75)); }); }); L.push('0에서 같은 거리인 곳은 양쪽에 하나씩! 둘 다 맞혔다.'); }
    if (cid === 'cmp') { let p = R(-5, 9), q; do q = R(-5, 9); while (q === p); const M = Math.max(p, q); go1(() => { fx('mE', F.hit(c.c)); hit((10 + M) / 10); }); L.push(`${MK.N(p)}${MK.J(p, '과', '와')} ${MK.N(q)}${MK.J(q, '을', '를')} 뽑았다. 더 오른쪽에 있는 ${MK.N(M)}의 힘!`); }
    if (cid === 'ineq') { go1(() => { fx('mE', F.hit(c.c)); hit(0.6); }); after(() => { B.cap = { n: 2, v: x.capv }; fx('mP', F.block()); sfx('block'); updP(); }); L.push(`이제 두 번은 피해가 ${x.capv} 이하다. (피해 ≤ ${x.capv})`); }
    drawCard(cid);
  }
  B.log = L.join(' '); later(end, () => turnEnd());
};
const cardPop = c => { const a = document.getElementById('arena'); if (!a) return; const d = document.createElement('div'); d.className = 'cpop'; d.style.setProperty('--c', c.c); d.innerHTML = `<span class="gly"><span>${c.g}</span></span><b>${c.n}</b><small>${c.mean}</small>`; a.appendChild(d); setTimeout(() => d.remove(), 1500); };
// ── 틀렸을 때: 스킬이 흩어지고 반격을 당한다. 곧 큰 공격이 올 차례면 반격은 하지 않는다 ──
const castFail = () => {
  sfx('bad'); B.combo = 0; B.wrongN++; B.log = '';
  callout('스킬이 흩어졌다…', '', 'sad'); anim('hro', 'fzl');
  if (danger()) return later(800, () => feedback());
  later(420, () => { anim('mE', 'lungeE'); later(230, () => takeHit(SKP.wrong)); }); later(1150, () => feedback());
};
// 우리 편이 맞는다. r: 최대 체력의 몇 배, big: 큰 공격인지, all: 쉬는 몬스터도 조금 다치는지
const takeHit = (r, o = {}) => {
  const cur = B.team[B.act], raw = B.kind === 'boss' ? cur.max * r : (24 + 6 * B.lv) * r; let d = Math.max(1, Math.round(raw * dmgCut()));
  if (B.shield) { B.shield = 0; fx('mP', SKILL.FX.block()); sfx('block'); callout('막았다!', o.big ? '빈틈이 생겼다! 다음 공격 2배' : '', 'good'); if (o.big) B.open = 1; updP(); updE(); return 'block'; }
  if (B.flip) { B.flip = 0; const h = Math.min(cur.max - cur.hp, d); cur.hp += h; fx('mP', SKILL.FX.heal()); sfx('heal'); callout('부호 뒤집기!', `−${d}이 +${d}로 바뀌었다`, 'good'); floatText('mP', '+' + (h || d), 'heal'); updP(); return 'flip'; }
  if (B.cap) { if (d > B.cap.v) { d = B.cap.v; callout('이하 방패!', `피해가 ${d} 이하로 줄었다`, 'good'); } if (--B.cap.n <= 0) B.cap = null; }
  cur.hp = Math.max(0, cur.hp - d); if (o.all) B.team.forEach((t, i) => { if (i !== B.act && t.hp > 0) t.hp = Math.max(1, t.hp - Math.round(t.max * SKP.all * dmgCut())); });
  anim('mP', cur.hp <= 0 ? 'faint' : 'hitP'); anim('hro', 'hitP'); sfx('hit'); floatText('mP', d, o.big ? 'red' : ''); updP(); renderPick(); return 'hit';
};
const swapIn = () => {   // 지친 몬스터 대신 다음 몬스터가 나선다. 아무도 없으면 false
  if (B.team[B.act].hp > 0) return true; const nx = B.team.findIndex(t => t.hp > 0); if (nx < 0) return false;
  const old = spOf(monOf(B.team[B.act].u)).name; B.act = nx; updP(true); toast(`${old}${jo(old, '이', '가')} 지쳤다! ${spOf(monOf(B.team[nx].u)).name} 출동!`); return true;
};
// ── 차례 끝: 불타기 → 지친 몬스터 바꾸기 → 상대가 큰 공격을 모으거나 쏜다 ──
const turnEnd = () => {
  if (!B || B.phase === 'end') return; B.phase = 'busy';
  if (B.hp <= 0) return victory();
  if (B.burn && B.burn.new) B.burn.new = 0;
  else if (B.burn) { const d = B.burn.d; B.hp = Math.max(0, B.hp - d); fx('mE', SKILL.FX.f(), { k: 0.9 }); sfx('fire'); floatText('mE', d, 'burn'); if (--B.burn.n <= 0) B.burn = null; updE(); return later(620, () => (B.hp <= 0 ? victory() : turnEnd2())); }
  turnEnd2();
};
const turnEnd2 = () => {
  if (!swapIn()) return defeat('faint');
  if (B.kind === 'boss' && B.qn >= B.limit) return defeat('limit');
  B.cast.i++; updE(); if (B.cast.i < B.cast.n) return pickPhase();
  later(260, () => { const id = castId(); B.cast.k++; B.cast.i = 0; if (SKILL.PAT[id]) mechStart(id); else bigHit(); });
};
const bigHit = () => {
  const nm = B.kind === 'boss' ? BOSSBIG[B.k] : EL[B.el].big; callout(`${nm}!`, '', 'bad'); sfx('warn'); anim('mE', 'charge');
  later(520, () => { const r = takeHit(SKP.big, { big: 1, all: B.kind === 'boss' }); if (r !== 'block') { fx('mP', B.kind === 'boss' && B.k === 2 ? SKILL.FX.claw() : SKILL.FX[B.el](), { k: 1.2 }); anim('arena', 'shk2'); } B.log = r === 'block' ? `<b>${nm}</b>${jo(nm, '을', '를')} 막았다! 빈틈이 생겨서 다음 공격이 2배!` : r === 'flip' ? '피해가 회복으로 바뀌었다!' : `<b>${nm}</b>에 맞았다. 다음에는 <b>대지</b>로 막아 보자.`; updE(); });
  later(1450, afterBig);
};
const afterBig = () => { if (!swapIn()) return defeat('faint'); updE(); pickPhase(); };
// ── 보스의 개념 공격: 뜻을 알면 피하고, 빈틈이 생긴다 ──
const mechStart = id => {
  const p = SKILL.PAT[id](); B.phase = 'mech'; B.m = { p, v: p.kind === 'line' ? p.start : p.kind === 'multi' ? [] : null, mean: 0 };
  sfx('warn'); mode('mc'); updE(); mechDraw(); mechPanel(); callout(`${p.n}!`, '', 'bad'); later(950, () => { if (B.phase === 'mech') shout(p.shout); });
};
const mechDraw = () => {
  const box = document.getElementById('mech'), { p, v } = B.m; if (!box) return; const bt = document.querySelector('.bt'); bt.dataset.m = p.kind;
  if (p.kind === 'line') box.innerHTML = `<div class="mln"><div class="mcols">${Array.from({ length: p.hi - p.lo + 1 }, (_, i) => { const q = p.lo + i; return `<button data-a="mTap" data-v="${q}" class="${q === v ? 'on' : ''} ${q ? '' : 'z'}" aria-label="${MK.N(q)}"><span class="ice">${SKILL.elIcon('i')}</span><i></i><b>${MK.N(q)}</b></button>`; }).join('')}</div><div class="mme" id="mme" style="left:${(v - p.lo + 0.5) / (p.hi - p.lo + 1) * 100}%"><span>${avatar(S.avatar, look())}</span></div></div>`;
  if (p.kind === 'pick') box.innerHTML = `<div class="mcl">${p.items.map((h, i) => `<button data-a="mTap" data-v="${i}" style="animation-delay:${i * 0.07}s">${MONS.draw(B.sp)}<b>${h}</b></button>`).join('')}</div>`;
  if (p.kind === 'shield') box.innerHTML = `<div class="mbr"><i></i><i></i><i></i><i></i></div>`;
  if (p.kind === 'multi') box.innerHTML = `<div class="morb">${p.items.map((h, i) => `<button data-a="mTap" data-v="${i}" aria-pressed="false" style="animation-delay:${i * 0.06}s">${h}</button>`).join('')}</div>`;
};
const mechPanel = () => {
  const el = document.getElementById('skw'), { p, mean } = B.m, c = IDEA.by[p.c]; if (!el) return; el.classList.remove('off');
  el.innerHTML = `<div class="mpn"><p class="maq">${p.ask}</p><p class="msb">${p.sub}</p>${mean ? meanBar(c) : `<button class="lnk" data-a="mMean">'${c.n}'의 뜻 보기</button>`}${p.kind === 'shield' ? `<div class="mshs">${p.items.map((h, i) => `<button data-a="mTap" data-v="${i}"><svg viewBox="0 0 32 36"><path d="M16 2L30 7Q31 26 16 34Q1 26 2 7Z" fill="${['#8fc6ff', '#a8e6c4', '#d9c2ff'][i]}" stroke="#232742" stroke-width="2.6" stroke-linejoin="round"/></svg><span>${h}</span></button>`).join('')}</div>` : p.kind === 'pick' ? '' : `<button class="btn c" data-a="mOk">${p.kind === 'line' ? '여기서 버티기!' : '이 구슬 깨기!'}</button>`}</div>`;
};
ACT.mMean = () => { if (!B || B.phase !== 'mech') return; B.m.mean = 1; mechPanel(); };
ACT.mTap = (v, el) => {
  if (!B || B.phase !== 'mech') return; v = +v; const { p } = B.m, box = document.getElementById('mech');
  if (p.kind === 'line') { if (B.m.v === v) return; B.m.v = v; box.querySelectorAll('.mcols button').forEach(b => b.classList.toggle('on', +b.dataset.v === v)); const me = document.getElementById('mme'); me.style.left = `${(v - p.lo + 0.5) / (p.hi - p.lo + 1) * 100}%`; anim('mme', 'hopm'); return; }
  if (p.kind === 'multi') { B.m.v = B.m.v.includes(v) ? B.m.v.filter(x => x !== v) : [...B.m.v, v]; el.classList.toggle('on', B.m.v.includes(v)); el.setAttribute('aria-pressed', B.m.v.includes(v)); return; }
  B.m.v = v; mechJudge();
};
ACT.mOk = () => { if (!B || B.phase !== 'mech') return; if (B.m.p.kind === 'multi' && !B.m.v.length) return toast('깰 구슬을 먼저 눌러 줘!'); mechJudge(); };
const mechJudge = () => {
  const { p, v } = B.m, ok = p.ok(v), r = ideaRec(p.c), box = document.getElementById('mech'), skw = document.getElementById('skw'); B.phase = 'busy'; r[ok ? 'g' : 'b'] = (r[ok ? 'g' : 'b'] || 0) + 1; save(); skw.classList.add('off');
  const say = { storm: '피했다!', clone: '진짜를 찾았다!', breath: '막았다!', orb: '모두 깼다!' }[p.id]; let t = 900;
  if (p.kind === 'line') { flash('#d9f7ff'); sfx('ice'); box.querySelectorAll('.mcols button').forEach(b => b.classList.toggle('iced', p.iced(+b.dataset.v))); if (!ok) document.getElementById('mme').classList.add('frz'); t = 1100; }
  if (p.kind === 'pick') { box.querySelectorAll('.mcl button').forEach((b, i) => b.classList.add(i === p.a ? 'real' : 'fake')); if (ok) later(250, () => { sfx('slash'); anim('hro', 'sw'); }); }
  if (p.kind === 'shield') { skw.querySelectorAll('.mshs button').forEach((b, i) => b.classList.add(i === p.a ? 'right' : i === v ? 'wrong' : 'dim')); box.querySelector('.mbr').classList.add('go'); sfx('ice'); if (ok) later(350, () => { fx('mP', SKILL.FX.block(), { k: 1.3 }); sfx('block'); }); }
  if (p.kind === 'multi') { box.querySelectorAll('.morb button').forEach((b, i) => b.classList.add(p.a.includes(i) ? 'right' : v.includes(i) ? 'wrong' : 'dim')); if (ok) sfx('ice'); }
  later(420, () => { if (ok) { sfx('ok'); callout(say, '빈틈이 생겼다! 다음 공격 2배', 'good'); if (p.kind === 'pick' || p.kind === 'shield') later(300, yip); } else { callout('맞았다!', '', 'sad'); sfx('bad'); } });
  later(t, () => {
    if (ok) { B.open = 1; B.xp += 10; B.coins += 3; B.log = `<b>${p.n}</b>! ${p.win(v)}`; return later(p.kind === 'line' ? 500 : 700, mechOut); }
    mechClear(); const g = takeHit(SKP.pat, { all: 1 }); later(900, () => { V.lockOv = true; openOv(`<div class="fb"><h3>${g === 'block' ? '방패가 지켜 줬다!' : g === 'flip' ? '부호를 뒤집어 버텼다!' : p.id === 'storm' ? '얼어붙었다!' : p.id === 'clone' ? '가짜였다!' : p.id === 'breath' ? '방패가 안 맞았다!' : '구슬이 터졌다!'}</h3><p class="mq2">${p.ask}</p>${meanBar(IDEA.by[p.c])}<div class="ex">${p.pic ? p.pic(v) : ''}${p.lose(v)}</div><button class="btn" style="width:100%;margin-top:14px" data-a="mNext">알겠어, 다음!</button></div>`); });
  });
};
const mechClear = () => { const box = document.getElementById('mech'), bt = document.querySelector('.bt'); if (box) box.innerHTML = ''; if (bt) delete bt.dataset.m; mode('pk'); renderPick(); };
const mechOut = () => { mechClear(); B.m = null; afterBig(); };
ACT.mNext = () => { V.lockOv = false; closeOv(); if (B && B.m) { B.log = ''; mechOut(); } };

const nextQ = () => {
  if (!B || B.phase === 'end') return;
  const s = pickSkill(); B.recent = [s.id, ...B.recent].slice(0, 3);
  B.p = GEN.make(s); B.qn++; B.inp = ''; B.sel = []; B.hint = false; B.phase = 'q'; B.t0 = Date.now();
  renderQ();
};
const subTitle = (mid, sub) => (REF[mid].subs.find(s => s.code === sub) || {}).title || '';
const setTitle = () => { const t = document.getElementById('btitle'); if (t) t.textContent = B.kind === 'boss' ? `보스전 ${B.qn} / ${B.limit}` : B.kind === 'quiz' ? B.z.title : B.kind === 'cap' ? '포획 챌린지' : B.retry ? '틀린 문제 다시 풀기' : B.sub ? `${subTitle(B.k, B.sub)} 훈련` : REG[B.k].n; };
const renderQ = () => {
  const p = B.p, cs = document.getElementById('cst'), sk = B.sk && B.kind !== 'cap' ? skOf(B.sk) : null, ar = document.getElementById('arena'), h0 = ar ? ar.offsetHeight : 0; setTitle(); mode('q');
  if (cs) cs.innerHTML = sk ? `<span class="si" style="--c:${sk.c}">${sk.ic}</span><b>${sk.full}</b>` : '';   // 외우는 중인 스킬
  const stars = '★'.repeat(p.lv) + '☆'.repeat(3 - p.lv);
  document.getElementById('qcard').innerHTML = `<div class="tag"><span class="badge">${REF[p.mid].code} · ${p.sub} ${subTitle(p.mid, p.sub)}</span><span style="color:#e0a800">${stars}</span>${B.kind === 'cap' || B.kind === 'quiz' ? `<span class="badge g">${tryNeed() - B.got}개 더 맞히면 ${B.kind === 'cap' ? '포획' : '성공'}!</span>` : ''}</div><div>${p.q}</div><div id="hintbox"></div>`;
  document.getElementById('qcard').scrollTop = 0;
  const hb = B.kind === 'quiz' && B.z.noHint ? '<span class="badge" style="flex:none">힌트 없음</span>' : `<button class="btn w s" data-a="hint" aria-label="힌트">${IC.bulb}힌트</button>`;
  document.getElementById('ans').innerHTML = ansArea(p, hb);
  updDisp(); const bt = document.querySelector('.bt'), qc = document.getElementById('qcard'); if (!bt || !ar) return;
  const svg = /<svg/.test(p.q) || !!p.ch && p.ch.some(c => c.includes('<svg')); ar.style.transition = 'none'; bt.classList.toggle('cmp', svg);
  if (!svg && qc.scrollHeight > qc.clientHeight + 3) bt.classList.add('cmp');   // 문제가 길어서 가려지면 싸움터를 줄인다
  ar.style.height = ar.style.minHeight = h0 + 'px'; void ar.offsetHeight; ar.style.transition = ''; ar.style.height = ar.style.minHeight = '';
};
// 답을 넣는 자리: 숫자판이나 보기 버튼. hb는 왼쪽에 놓을 단추(힌트 등)
const ansArea = (p, hb) => {
  let h = '';
  if (p.type === 'num' || p.type === 'frac' || p.type === 'pair') {
    const on = { '/': p.type === 'frac', '.': p.type === 'frac', ',': p.type === 'pair' };
    const keys = ['7', '8', '9', 'del', '4', '5', '6', '−', '1', '2', '3', '/', '0', '.', ',', 'ok'];
    h = `<div class="ansbar">${hb}<div class="disp" id="disp"></div></div><div class="kp">${keys.map(k => {
      if (k === 'del') return '<button class="del" data-a="k" data-v="del" aria-label="지우기">⌫</button>';
      if (k === 'ok') return '<button class="ok" data-a="k" data-v="ok">확인</button>';
      const off = k in on && !on[k];
      return `<button class="${/\d/.test(k) ? '' : 'op'} ${off ? 'off' : ''}" data-a="k" data-v="${k}" ${off ? 'tabindex="-1" aria-hidden="true"' : ''}>${k}</button>`;
    }).join('')}</div>`;
  } else {
    const grid = p.ch.some(c => c.includes('<svg')), two = !grid && p.ch.every(c => plain(c).length <= 11);
    h = `<div class="ansbar" style="justify-content:flex-start">${hb}<span class="muted" style="font:14px var(--fd)">${p.type === 'multi' ? '맞는 것을 모두 고른 뒤 확인!' : '답을 눌러 줘'}</span></div>
      <div class="chs ${grid || two ? 'two' : ''} ${grid ? 'grid' : ''}">${p.ch.map((c, i) => `<button data-a="ch" data-v="${i}"><span class="k">${i + 1}</span><span style="flex:1;min-width:0">${c}</span></button>`).join('')}${p.type === 'multi' ? '<button class="go" data-a="mok">확인</button>' : ''}</div>`;
  }
  return h;
};
const updDisp = () => {
  const d = document.getElementById('disp'); if (!d) return;
  const p = B.p, v = B.inp;
  const body = v ? esc(p.type === 'pair' ? `(${v.replace(',', ', ')})` : v) : `<span class="ph">${p.type === 'pair' ? '(x, y) → 3,−2처럼' : p.type === 'frac' ? '분수는 3/4, 소수도 OK' : '수를 입력'}</span>`;
  d.innerHTML = body + (p.unit && v ? `<span class="u">${esc(p.unit)}</span>` : '');
};
ACT.k = v => {
  if (!B || B.phase !== 'q') return;
  sfx('tap');
  if (v === 'ok') return submit();
  if (v === 'del') B.inp = B.inp.slice(0, -1);
  else if (B.inp.length < 12) {
    if (v === '−') { const l = B.inp.slice(-1); if (B.inp === '' || l === '/' || l === ',') B.inp += '−'; else if (l === '−') B.inp = B.inp.slice(0, -1); }
    else if (v === ',' && B.inp.includes(',')) return;
    else if (v === '/' && (B.inp.includes('/') || B.inp.includes('.'))) return;
    else if (v === '.' && (B.inp.includes('.') || B.inp.includes('/'))) return;
    else B.inp += v;
  }
  updDisp();
};
document.addEventListener('keydown', e => {
  if (V.s !== 'battle' || !B || ov.innerHTML) return;
  if (B.phase === 'pick') { const x = skAll()[+e.key - 1]; if (x) ACT.sk(x.id); return; }
  if (B.phase === 'mech' && e.key === 'Enter' && (B.m.p.kind === 'line' || B.m.p.kind === 'multi')) return ACT.mOk();
  if (B.phase !== 'q') return; const p = B.p;
  if (p.type === 'choice' || p.type === 'multi') { const n = +e.key; if (n >= 1 && n <= p.ch.length) ACT.ch(String(n - 1)); if (e.key === 'Enter' && p.type === 'multi') ACT.mok(); return; }
  const map = { Backspace: 'del', Enter: 'ok', '-': '−', '/': '/', '.': '.', ',': ',' };
  const k = /^\d$/.test(e.key) ? e.key : map[e.key];
  if (k) { e.preventDefault(); ACT.k(k); }
});
ACT.ch = i => {
  if (!B || B.phase !== 'q') return; i = +i;
  const bs = document.querySelectorAll('.chs button[data-a="ch"]');
  if (B.p.type === 'multi') { B.sel = B.sel.includes(i) ? B.sel.filter(x => x !== i) : [...B.sel, i]; bs.forEach((b, j) => b.classList.toggle('on', B.sel.includes(j))); return; }
  B.sel = [i]; bs.forEach((b, j) => b.classList.toggle('on', j === i)); submit();
};
ACT.mok = () => { if (B && B.phase === 'q') submit(); };
ACT.hint = () => {
  if (!B || B.phase !== 'q' || B.hint) return;
  if (B.kind === 'heal') return healHint();
  B.hint = true; S.tot.hints++;
  const hb = document.getElementById('hintbox'); if (hb) hb.innerHTML = `${meanBar(ideaOf(B.p))}<div class="hintbox">${IC.bulb} ${B.p.hint}<br><span class="muted" style="font-size:13px">${B.kind === 'cap' || B.kind === 'quiz' ? '힌트를 봐도 괜찮다. 천천히 풀어 보자.' : jobIs('mage') ? '마법사는 힌트를 봐도 스킬이 약해지지 않는다!' : '힌트를 쓰면 이번 스킬은 약해진다.'}</span></div>`;
  const qc = document.getElementById('qcard'), bt = document.querySelector('.bt'); if (!qc || !bt || qc.scrollHeight <= qc.clientHeight + 4) return;
  bt.classList.add('cmp'); setTimeout(() => { if (qc.isConnected) qc.scrollTo({ top: qc.scrollTop + hb.getBoundingClientRect().top - qc.getBoundingClientRect().top - 6, behavior: 'smooth' }); }, 320);   // 힌트가 가려지면 싸움터를 줄여 자리를 만든다
};
const badInput = () => { const d = document.getElementById('disp'); if (d) { d.classList.remove('bad'); void d.offsetWidth; d.classList.add('bad'); } toast(B.inp ? '답의 모양을 확인해 줘!' : '답을 먼저 입력해 줘!'); };
const yourAns = () => { const p = B.p; return p.type === 'choice' || p.type === 'multi' ? B.sel.map(i => plain(p.ch[i])).join(', ') || '(선택 안 함)' : B.inp; };

const submit = () => {
  const p = B.p; let ok = false, note = '';
  if (p.type === 'num') { const v = parseNum(B.inp); if (v === null) return badInput(); ok = v === p.a; }
  else if (p.type === 'frac') {
    const v = parseFrac(B.inp); if (!v) return badInput(); ok = MK.feq(v, p.a);
    if (ok && B.inp.includes('/')) { const [n, d] = B.inp.replace(/−/g, '-').split('/').map(Number); if (MK.gcd(n, d) !== 1) note = `정답! 기약분수로 쓰면 ${plain(MK.Q(p.a))}`; }
  } else if (p.type === 'pair') { const v = parsePair(B.inp); if (!v) return badInput(); ok = v[0] === p.a[0] && v[1] === p.a[1]; }
  else if (p.type === 'choice') ok = B.sel[0] === p.a;
  else { if (!B.sel.length) { toast('하나 이상 골라 줘!'); return; } const s = [...B.sel].sort((a, b) => a - b); ok = s.length === p.a.length && s.every((x, i) => x === p.a[i]); }
  B.phase = 'busy';
  if (B.kind === 'heal') return healResult(ok, note);
  record(p, ok);
  if (p.type === 'choice' || p.type === 'multi') {
    const bs = document.querySelectorAll('.chs button[data-a="ch"]');
    bs.forEach((b, j) => { if ((p.type === 'choice' ? [p.a] : p.a).includes(j)) b.classList.add('right'); else if (B.sel.includes(j)) b.classList.add('wrong'); });
  }
  if (B.kind === 'cap' || B.kind === 'quiz') return tryResult(ok);
  if (ok) castOK(note); else castFail();
};
const record = (p, ok) => {
  const tg = tagOf(p), st = S.stats[tg] || (S.stats[tg] = { a: 0, c: 0 });
  st.a++; S.tot.q++; const d = today(), lg = S.log[d] || (S.log[d] = [0, 0]); lg[0]++;
  if (ok) {
    st.c++; S.tot.c++; lg[1]++; heroXP(B.kind === 'boss' ? 7 : 5);
    questProg('cor', 1); if (!B.hint) questProg('nohint', 1);
    if (S.daily) for (const q of S.daily.q) if (q.id === 'weak' && q.key === `${p.mid}-${p.sub}` && !q.got) q.p = Math.min(q.g, q.p + 1);
    if (lg[1] === 10) updStreak();
  } else {
    S.wrong.unshift({ t: Date.now(), tg, q: plain(p.q).slice(0, 180), y: yourAns().slice(0, 60), a: plain(ansHTML(p)).slice(0, 60) });
    S.wrong = S.wrong.slice(0, 60);
    if (B.kind !== 'heal') clinicAdd(p);
  }
  st.t = Date.now(); hwRecord(p, ok); save();
};
const updStreak = () => {
  const t = today(); if (S.streak.last === t) return;
  S.streak.n = S.streak.last === yesterday() ? S.streak.n + 1 : 1; S.streak.last = t; S.streak.best = Math.max(S.streak.best, S.streak.n);
  toast(`오늘 10문제 성공! 연속 ${S.streak.n}일`);
  const n = S.streak.n, rw = { 3: 'c3', 7: 'mon', 14: 'c5', 30: 'coin' }[n];
  if (rw && !S.streak.got[n]) {
    S.streak.got[n] = 1;
    if (rw === 'c3') { S.cubes += 3; NOTE.push(`연속 3일 보상: 큐브 3개!`); }
    if (rw === 'c5') { S.cubes += 5; S.coins += 300; NOTE.push(`연속 14일 보상: 큐브 5개와 300코인!`); }
    if (rw === 'coin') { S.coins += 500; NOTE.push(`연속 30일 보상: 500코인!`); }
    if (rw === 'mon' && !S.dex.caught.gaegeun) { addMon('gaegeun', 10); NOTE.push('mon:gaegeun'); }
  }
};

const feedback = (after = 'fbNext') => {
  const p = B.p, ref = refText(p.mid, p.sub, p.core);
  V.lockOv = true;
  openOv(`<div class="fb"><h3>아쉬워!</h3><div class="muted" style="font-size:14px">내 답: ${esc(yourAns())}</div><div class="ans">정답: <b>${ansHTML(p)}</b></div>${meanBar(ideaOf(p))}<div class="ex">${p.ex}</div><div class="ref">다시 볼 곳 ▸ ${ref}</div>
    <button class="btn" style="width:100%;margin-top:14px" data-a="${after}">알겠어, 다음!</button></div>`);
};
ACT.fbNext = () => { V.lockOv = false; closeOv(); if (!B) return; mode('pk'); renderPick(); later(250, turnEnd); };
const giveXP = (m, amt) => {
  const out = { m, from: m.lv, xp0: m.xp, amt };
  m.xp += amt;
  while (m.lv < 50 && m.xp >= MONS.xpNeed(m.lv)) { m.xp -= MONS.xpNeed(m.lv); m.lv++; }
  if (m.lv >= 50) m.xp = 0;
  out.to = m.lv;
  let sp = spOf(m);
  while (sp.next && m.lv >= sp.evoLv) { EVOQ.push({ u: m.u, from: sp.id, to: sp.next }); m.sp = sp.next; sp = spOf(m); }
  return out;
};
const victory = () => {
  B.phase = 'end'; B.out = 'win'; sfx('win'); anim('mE', 'faint'); setTimeout(yip, 150);
  S.tot.wins++; questProg('win', 1); if (B.fl && B.kind === 'wild') questProg('field', 1);
  const boss = B.kind === 'boss', first = boss && !S.boss[B.k];
  const xpWin = boss ? 60 : 15 + B.lv, coinWin = boss ? (first ? 150 : 40) : 10;
  B.xp = xpUp(B.xp + xpWin); B.coins = coinUp(B.coins + coinWin); S.coins += B.coins; heroXP(boss ? (first ? 40 : 15) : 8);
  B.gear = first ? giveGear(BOSSGEAR[B.k]) : null;
  const evoBefore = EVOQ.length;
  const res = B.team.map((t, i) => giveXP(monOf(t.u), i === B.act ? B.xp : xpUp(Math.round(xpWin / 2))));
  let joined = false, opened = false;
  if (boss) {
    hwBoss(B.k, true);
    S.boss[B.k] = true; S.tot.boss++;
    if (first && B.k < 8 && S.over[B.k + 1] === null) opened = true;
    if (!S.dex.caught[B.sp.id]) { addMon(B.sp.id, B.lv); joined = true; }
  }
  save();
  setTimeout(() => showWin(res, { first, joined, opened, evo: EVOQ.length > evoBefore }), 700);
};
const resLines = res => res.map(r => { const sp = spOf(r.m), need = MONS.xpNeed(r.m.lv);
  return `<div style="display:flex;align-items:center;gap:8px;text-align:left;margin:6px 0">${MONS.draw(MONS.byId[sp.id]).replace('class="mon"', 'class="mon" style="width:60px;height:60px;flex:none"')}<div style="flex:1"><b style="font:16px var(--fd)">${sp.name} Lv ${r.to}</b> <span class="muted" style="font-size:13px">+${r.amt} XP</span>${r.to > r.from ? ` <span class="lvup">레벨 업!</span>` : ''}<div class="xpbar"><i style="width:${Math.min(100, r.m.xp / need * 100)}%"></i></div></div></div>`; }).join('');
const showWin = (res, o) => {
  V.lockOv = true;
  const canCap = B.kind === 'wild';
  const head = B.kind === 'boss' ? `<h3>보스 격파!</h3>${MONS.draw(B.sp)}` : `<h3>승리!</h3>`;
  const extra = [o.first ? '<p style="font:18px var(--fd);margin:6px 0">첫 격파 보너스!</p>' : '', o.opened ? `<p class="badge g" style="font-size:15px;padding:4px 12px">${REG[B.k + 1].n} 열림!</p>` : '', o.joined ? `<p style="margin:6px 0"><b>${B.sp.name}</b>${jo(B.sp.name, '이', '가')} 동료가 되었다!</p>` : '', B.gear ? `<div class="gotg">${gearSVG(B.gear)}<p style="margin:0"><b>${gearName(B.gear)}</b>${jo(gearName(B.gear), '을', '를')} 얻었다!<br><small class="muted">캐릭터 화면에서 장착할 수 있다.</small></p></div>` : ''].join('');
  const btns = canCap ? capBox()
    : `<button class="btn" style="width:100%;margin-top:12px" data-a="endB">계속하기</button>`;
  openOv(`<div class="win ${canCap ? 'slim' : ''}">${head}${extra}<div class="gain">${ico('coin', '+' + B.coins)}<span class="pill">맞힌 문제 ${B.right}개</span>${B.best >= 3 ? `<span class="pill">최고 콤보 ${B.best}</span>` : ''}</div>${resLines(res)}${btns}</div>`);
};
const defeat = why => {
  B.phase = 'end'; B.out = why; if (why !== 'run') hurtBy(B);
  const res = B.xp ? [giveXP(monOf(B.team[B.act].u), xpUp(Math.round(B.xp * 0.7)))] : [];
  S.coins += coinUp(B.coins); save();
  V.lockOv = true;
  const hurt = why !== 'run' && hurtOn(), n = hurt ? S.clinic.hurt.ids.length : 0;
  openOv(`<div class="win"><h3 class="sad" style="font-size:30px">${why === 'limit' ? `${B.sp.name}${jo(B.sp.name, '이', '가')} 버텼다!` : why === 'run' ? '무사히 도망쳤다' : '모두 지쳤다…'}</h3>
    ${hurt ? `<div class="pts">${patients()}</div>` : ''}<p>${why === 'limit' ? `12문제 안에 이기지 못했다. 맞힌 문제 ${B.right}개.` : why === 'run' ? '맞힌 문제만큼 경험치는 받았다.' : hurt ? '' : '쉬었더니 다시 힘이 났다. 풀이를 떠올리며 다시 도전!'}${hurt ? ` 몬스터들이 다쳤다. 치료실에서 <b>틀린 문제 ${n}개</b>를 단계별로 고치면 다시 싸울 수 있다.` : ''}</p>
    ${res.length ? resLines(res) : ''}<button class="btn ${hurt ? 'm' : ''}" style="width:100%;margin-top:12px" data-a="endB">${hurt ? '치료실로 가기' : '돌아가기'}</button></div>`);
};
ACT.run = () => {
  if (!B || B.phase === 'end') return;
  if (B.kind === 'heal') return healQuitAsk();
  if (B.kind === 'cap' || B.kind === 'quiz') return openOv(`<h3>그만할까?</h3><p>${B.kind === 'cap' ? `지금 그만두면 ${B.sp.name}${jo(B.sp.name, '은', '는')} 도망친다. 던진 큐브는 돌아오지 않는다.` : '지금 그만두면 이번 도전은 실패로 끝난다.'}</p><div class="row2"><button class="btn w" data-a="closeOv">계속 풀기</button><button class="btn c" data-a="tryQuit">그만하기</button></div>`);
  openOv(`<h3>${B.kind === 'boss' ? '포기할까?' : '도망칠까?'}</h3><p>지금까지 맞힌 문제만큼 경험치는 받는다.</p><div class="row2"><button class="btn w" data-a="closeOv">계속 싸우기</button><button class="btn c" data-a="runYes">${B.kind === 'boss' ? '포기' : '도망'}</button></div>`);
};
ACT.runYes = () => { closeOv(); defeat('run'); };
ACT.endB = () => endBattle();
const endBattle = () => {
  V.lockOv = false; closeOv();
  const b = B || { k: 0 }; B = null; save();
  nextEvo(() => nextNote(() => {
    if (hurtOn() && (b.out === 'faint' || b.out === 'limit')) { TP = T_CLINIC; return go('clinic'); }   // 지면 치료실로
    b.hw ? go('quest') : b.fl ? fieldBack(b) : go('region', { k: b.k });
  }));
};
const nextEvo = done => {
  const e = EVOQ.shift(); if (!e) return done();
  const a = MONS.byId[e.from], b = MONS.byId[e.to];
  S.dex.seen[b.id] = 1; S.dex.caught[b.id] = 1; save(); sfx('lv');
  V.lockOv = true;
  ov.innerHTML = `<div class="evo" role="dialog" aria-modal="true"><p style="font:20px var(--fd)">${a.name}${jo(a.name, '이', '가')} 빛나기 시작했다!</p><div class="stagebox"><div class="glow"></div><div class="a1">${MONS.draw(a)}</div><div class="a2">${MONS.draw(b)}</div></div><h3 id="evT" style="opacity:0;transition:opacity .4s">${a.name}${jo(a.name, '이', '가')} ${b.name}${jo(b.name, '으로', '로')} 진화했다!</h3><button class="btn" id="evB" style="opacity:0;transition:opacity .4s" data-a="evoOk">멋지다!</button></div>`;
  setTimeout(() => { const t = document.getElementById('evT'), bt = document.getElementById('evB'); if (t) t.style.opacity = 1; if (bt) bt.style.opacity = 1; sfx('win'); }, 3100);
  ACT.evoOk = () => { V.lockOv = false; closeOv(); nextEvo(done); };
};
const nextNote = done => {
  const n = NOTE.shift(); if (!n) return done();
  V.lockOv = true;
  if (n.startsWith('hlv:')) openOv(heroLvHTML(+n.slice(4)), 'mid');
  else if (n.startsWith('mon:')) { const sp = MONS.byId[n.slice(4)]; openOv(`<div class="win"><h3>전설의 몬스터!</h3>${MONS.draw(sp)}<p style="font:19px var(--fd)">7일 연속 모험 보상으로 <b>${sp.name}</b>${jo(sp.name, '이', '가')} 찾아왔다!</p><button class="btn" style="width:100%" data-a="noteOk">고마워!</button></div>`, 'mid'); }
  else openOv(`<div class="win"><h3>보상!</h3><p style="font:19px var(--fd)">${esc(n)}</p><button class="btn" style="width:100%" data-a="noteOk">좋아!</button></div>`, 'mid');
  ACT.noteOk = () => { V.lockOv = false; closeOv(); nextNote(done); };
};

// ════════════════ 일일 퀘스트 · 연속 출석 ════════════════
const QPOOL = [
  { id: 'cor', g: 20, t: '문제 20개 맞히기', r: { coin: 50 } }, { id: 'combo', g: 1, t: '5문제 연속으로 맞히기', r: { cube: 1 } },
  { id: 'win', g: 3, t: '몬스터 3마리 이기기', r: { coin: 40 } }, { id: 'nohint', g: 10, t: '힌트 없이 10문제 맞히기', r: { coin: 40 } },
  { id: 'cap', g: 1, t: '몬스터 1마리 잡기', r: { coin: 40 } }, { id: 'boss', g: 1, t: '보스에게 도전하기', r: { coin: 50 } },
  { id: 'field', g: 3, t: '던전에서 걸어 다니며 몬스터 3마리 이기기', r: { coin: 50 } }, { id: 'chest', g: 2, t: '보물상자 2개 열기', r: { cube: 1, coin: 20 } }];
const weakestSub = () => {
  let best = null;
  for (let k = 0; k < 9; k++) { if (!unlocked(k)) continue; for (const s of REF[k].subs) { const st = subStat(k, s.code); if (st.a < 4) continue; const acc = st.c / st.a; if (!best || acc < best.acc) best = { acc, key: `${k}-${s.code}`, title: s.title }; } }
  return best && best.acc < 0.9 ? best : null;
};
const ensureDaily = () => {
  if (S.daily && S.daily.date === today()) return;
  const q = [{ ...QPOOL[0], p: 0 }], w = weakestSub(), pool = QPOOL.slice(1).concat(chartOpen().length ? [{ id: 'heal', g: 1, t: '치료실에서 틀린 문제 1개 고치기', r: { coin: 50 } }] : []);
  q.push(w ? { id: 'weak', g: 5, t: `약점 훈련: ${w.title} 5문제 맞히기`, key: w.key, r: { cube: 1, coin: 30 }, p: 0 } : { ...QPOOL[2], p: 0 });
  q.push({ ...pick(pool.filter(x => !q.some(y => y.id === x.id))), p: 0 });
  S.daily = { date: today(), q, on: 0 }; save();   // on: 게시판에서 받았는지. 받기 전에 한 것도 진행으로 쳐 준다
};
const questProg = (id, n, set) => { if (!S.daily || S.daily.date !== today()) return; for (const q of S.daily.q) if (q.id === id && !q.got) q.p = Math.min(q.g, set ? Math.max(q.p, n) : q.p + n); };
const rwText = r => [r.coin ? `${IC.coin}${r.coin}` : '', r.cube ? `${IC.cube}${r.cube}` : ''].join(' ');
SCR.quest = () => {
  ensureDaily();
  const on = S.daily.on;
  const qs = S.daily.q.map((q, i) => (on ? `<div class="card q"><div class="t"><b>${esc(q.t)}</b><div class="xpbar"><i style="width:${q.p / q.g * 100}%"></i></div><small class="muted">${q.p} / ${q.g} · 보상 ${rwText(q.r)}</small></div>${q.got ? '<span class="badge g">완료</span>' : `<button class="btn s ${q.p >= q.g ? '' : 'w'}" data-a="claim" data-v="${i}" ${q.p >= q.g ? '' : 'disabled'}>받기</button>`}</div>`
    : `<div class="paper p${i}"><i></i><b>${esc(q.t)}</b><small>보상 ${rwText(q.r)}</small></div>`)).join('');
  const days = []; for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const k = ymd(d), lg = S.log[k]; days.push(`<div class="${lg && lg[1] >= 10 ? 'on' : ''}">${'일월화수목금토'[d.getDay()]}<br>${lg ? lg[1] : 0}</div>`); }
  const lg = S.log[today()] || [0, 0];
  const day = `<h2 class="sec" style="margin-top:0">오늘의 퀘스트</h2>${on ? qs : `<div class="board">${qs}</div><button class="btn" style="width:100%;margin:2px 0 20px" data-a="qTake">오늘의 퀘스트 받기</button>`}`;   // 숙제가 있으면 숙제부터 보여 준다
  return frame('quest', `<div class="pad"><h2 class="ttl">퀘스트 게시판</h2>${npcHead('quest', questTalk())}${keepCard()}
    ${hwLeft() ? hwSection() + day : day + hwSection()}
    <div class="card" style="padding:14px;margin-top:6px"><div style="display:flex;align-items:center;gap:8px;font:20px var(--fd)">${IC.flame} 연속 출석 ${S.streak.n}일 <span class="muted" style="font-size:14px">(최고 ${S.streak.best}일)</span></div>
    <p class="muted" style="margin:6px 0 0">하루에 10문제 이상 맞히면 하루가 채워진다. 오늘 ${lg[1]} / 10</p><div class="days">${days.join('')}</div>
    <p style="margin:0;font-size:14px">연속 3일 큐브 3개 · <b>7일 전설의 몬스터</b> · 14일 큐브 5개와 300코인 · 30일 500코인</p></div></div>`);
};
ACT.qTake = () => { ensureDaily(); S.daily.on = 1; save(); sfx('cap'); const e = app.querySelector('.scroll'), y = e ? e.scrollTop : 0; render(); if (app.querySelector('.scroll')) app.querySelector('.scroll').scrollTop = y; toast('오늘의 퀘스트를 받았다! 던전 포탈로 출발!'); };
ACT.claim = i => {
  const q = S.daily.q[+i]; if (!q || q.got || q.p < q.g || !S.daily.on) return;
  q.got = 1; S.coins += q.r.coin || 0; S.cubes += q.r.cube || 0; save(); sfx('cap'); toast('보상을 받았다!'); render();
};

// ════════════════ 몬스터 · 도감 ════════════════
SCR.mons = () => {
  const tab = V.tab || 'party';
  const row = m => { const sp = spOf(m), need = MONS.xpNeed(m.lv), st = MONS.stats(sp, m.lv), lead = S.party[0] === m.u;
    return `<button class="card mrow ${lead ? 'lead' : ''}" data-a="mon" data-v="${m.u}">${MONS.draw(sp)}<span class="t"><b>${sp.name}</b> <span class="badge">Lv ${m.lv}</span> ${lead ? '<span class="badge g">대장</span>' : ''}${hurtOn() ? ' <span class="badge r">다침</span>' : ''}<br><small class="muted">체력 ${st.hp} · 공격 ${st.atk}${sp.next ? ` · Lv ${sp.evoLv}에 진화` : ''}</small><span class="xpbar" style="display:block"><i style="width:${Math.min(100, m.xp / need * 100)}%"></i></span></span></button>`; };
  let body = '';
  if (tab === 'party') body = `<p class="muted" style="margin:0 0 10px">파티는 4마리까지. 맨 위 <b>대장</b>이 먼저 싸우고 경험치를 가장 많이 받는다.</p><div class="mlist">${S.party.map(u => row(monOf(u))).join('')}</div>`;
  if (tab === 'box') body = bagHTML();
  if (tab === 'idea') body = ideaTab();
  if (tab === 'dex') body = `<p class="muted" style="margin:0 0 10px">잡은 몬스터 ${Object.keys(S.dex.caught).length} / ${MONS.SP.length}</p><div class="dex">${MONS.SP.map(sp => { const c = S.dex.caught[sp.id], sn = S.dex.seen[sp.id];
    return `<button class="${c ? '' : 'un'}" data-a="dexd" data-v="${sp.id}">${MONS.draw(sp, { cls: c ? '' : 'sil' })}<span class="no">No.${String(sp.no).padStart(3, '0')}</span>${c || sn ? sp.name : '???'}</button>`; }).join('')}</div>`;
  return frame('mons', `<div class="pad"><div class="tabs t4">${[['party', '파티'], ['box', `가방 ${bagUsed()}/${S.bagN}`], ['dex', '도감'], ['idea', '개념']].map(([k, t]) => `<button class="${tab === k ? 'on' : ''}" data-a="mtab" data-v="${k}">${t}</button>`).join('')}</div>${body}</div>`);
};
ACT.mtab = t => { V.tab = t; render(); };
ACT.mon = u => {
  const m = monOf(+u); if (!m) return;
  const sp = spOf(m), st = MONS.stats(sp, m.lv), need = MONS.xpNeed(m.lv), inP = S.party.includes(m.u), nx = sp.next && MONS.byId[sp.next];
  openOv(`<div class="big">${MONS.draw(sp)}<h3>${sp.name} <span class="badge">Lv ${m.lv}</span></h3><p class="muted" style="margin:4px 0">${esc(sp.desc)}</p></div>
    <div class="xpbar"><i style="width:${Math.min(100, m.xp / need * 100)}%"></i></div><p class="muted" style="margin:0;font-size:13px;text-align:right">다음 레벨까지 ${need - m.xp} XP</p>
    <dl class="kv"><dt>원소</dt><dd>${elChip(sp.el)}</dd><dt>종류</dt><dd>${sp.type} · ${sp.boss ? '보스' : sp.dun ? '던전 몬스터' : sp.stage + '단계'}</dd><dt>체력</dt><dd>${st.hp}</dd><dt>공격</dt><dd>${st.atk}</dd><dt>진화</dt><dd>${nx ? (S.dex.seen[nx.id] ? `Lv ${sp.evoLv}에 ${nx.name}${jo(nx.name, '으로', '로')} 진화` : `Lv ${sp.evoLv}에 진화 (어떤 모습일까?)`) : '마지막 모습'}</dd></dl>
    <div class="row2" style="flex-wrap:wrap">${inP ? (S.party[0] !== m.u ? `<button class="btn s" data-a="setLead" data-v="${m.u}">대장으로</button>` : '') + (S.party.length > 1 ? `<button class="btn w s" data-a="unparty" data-v="${m.u}">파티에서 빼기</button>` : '') : `<button class="btn s" data-a="toparty" data-v="${m.u}">파티에 넣기</button>`}
    <button class="btn m s" data-a="feed" data-v="${m.u}" ${S.jelly ? '' : 'disabled'}>${IC.jelly} 젤리 주기 (${S.jelly})</button></div>${inP ? '' : freeOk(m) ? `<button class="lnk" style="display:block;margin:6px auto -6px" data-a="freeAsk" data-v="${m.u}">놓아주고 ${freeCoin(sp, m.lv)}코인 받기</button>` : '<p class="muted" style="margin:10px 0 0;font-size:13px">특별한 친구라서 놓아줄 수 없다.</p>'}`);
};
ACT.setLead = u => { u = +u; S.party = [u, ...S.party.filter(x => x !== u)]; save(); closeOv(); render(); toast('대장이 바뀌었다!'); };
ACT.unparty = u => { if (S.party.length <= 1) return; if (bagFull()) { closeOv(); toast('가방이 꽉 찼다! 자리를 먼저 만들자.'); return; } S.party = S.party.filter(x => x !== +u); save(); closeOv(); render(); };
ACT.toparty = u => { if (S.party.length >= 4) return partySwap(+u); S.party.push(+u); save(); closeOv(); render(); };
ACT.feed = u => {
  const m = monOf(+u); if (!m || !S.jelly) return;
  S.jelly--; const r = giveXP(m, 120); save(); closeOv(); sfx('lv');
  toast(`${spOf(m).name} +120 XP${r.to > r.from ? ` · Lv ${r.to}!` : ''}`);
  nextEvo(() => render());
};
ACT.dexd = id => {
  const sp = MONS.byId[id], c = S.dex.caught[id], sn = S.dex.seen[id];
  if (!sn) { toast('아직 만나지 못한 몬스터다.'); return; }
  const where = sp.reg === -1 ? '처음 고르는 친구' : sp.reg === 99 ? '7일 연속 출석 보상' : sp.reg === 98 ? '숙제 도장 보상' : `${REG[sp.reg].n} (${REF[sp.reg].code} ${REF[sp.reg].title})${sp.boss ? ' 보스' : sp.dun ? '<br>걸어 다닐 때만 가끔 나타난다' : ''}`;
  openOv(`<div class="big">${MONS.draw(sp, { cls: c ? '' : 'sil' })}<h3>No.${String(sp.no).padStart(3, '0')} ${sp.name}</h3><p class="muted" style="margin:4px 0">${c ? esc(sp.desc) : '아직 잡지 못했다.'}</p></div><dl class="kv"><dt>원소</dt><dd>${elChip(sp.el)}</dd><dt>종류</dt><dd>${sp.type}</dd><dt>포획</dt><dd>${sp.boss || sp.reg < 0 || sp.reg > 8 ? '큐브로는 못 잡는다' : `<i class="stars">${'★'.repeat(starOf(sp))}</i> 문제 ${starOf(sp)}개 · ${CAPC[starOf(sp)]}코인`}</dd><dt>사는 곳</dt><dd>${where}</dd>${sp.next ? `<dt>진화</dt><dd>Lv ${sp.evoLv}에 진화</dd>` : ''}</dl><button class="btn w" style="width:100%" data-a="closeOv">닫기</button>`);
};

// ════════════════ 상점 · 꾸미기 ════════════════
// 내 모습: 사람이나 강아지 8종(dog.js). S.avatar.dog에 견종이 들어가고, 없으면 사람이다. 모자, 직업 옷, 장비는 그대로 입는다
const whoGrid = (a, act) => `<div class="whos">${[{ id: '', n: '사람' }, ...DOG.L].map(d => { const on = (a.dog || '') === d.id; return `<button class="${on ? 'on' : ''}" data-a="${act}" data-v="${d.id}" aria-pressed="${on}">${avatar({ ...a, n: d.n, dog: d.id })}<span>${d.n}</span></button>`; }).join('')}</div>`;
ACT.who = () => openOv(`<h3>어떤 모습이 될까?</h3><p class="muted" style="margin:0 0 10px">언제든 공짜로 바꿀 수 있다. 모자와 직업 옷, 장비는 그대로 입는다.</p>${whoGrid(S.avatar, 'whoSet')}<button class="btn" style="width:100%;margin-top:14px" data-a="closeOv">이 모습으로!</button>`);
ACT.whoSet = id => {
  S.avatar.dog = DOG.by[id] ? id : ''; save(); if (S.avatar.dog) sfx('bark');
  ov.querySelectorAll('.whos button').forEach(b => { const on = b.dataset.v === S.avatar.dog; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  if (V.s !== 'town' && V.s !== 'field') return stay();
  drawMe(); const m = app.querySelector('.top .me svg'); if (m) m.outerHTML = avatar(S.avatar, look());
};
ACT.av = v => {
  const [k, i] = v.split(':'), n = +i, a = S.avatar;
  if (k === 'shirt' && !a.ownShirt.includes(n)) { if (S.coins < SHIRT_P) { toast('코인이 모자라!'); return; } S.coins -= SHIRT_P; a.ownShirt.push(n); toast('새 옷을 샀다!'); }
  a[k] = n; save(); stay();
};
ACT.hat = id => {
  const h = HATS.find(x => x.id === id), a = S.avatar;
  if (!a.ownHat.includes(id)) { if (S.coins < h.p) { toast('코인이 모자라!'); return; } S.coins -= h.p; a.ownHat.push(id); toast(`${h.n}${jo(h.n, '을', '를')} 샀다!`); }
  a.hat = id; save(); stay();
};

// ════════════════ 설정 ════════════════
SCR.set = () => frame('set', `<div class="pad"><h2 style="font-size:28px;margin:4px 0 12px">설정</h2><div class="card set">
  <div class="row"><div class="t"><b>소리</b><br><small class="muted">맞히고 틀릴 때 나는 효과음</small></div><button class="btn s ${S.set.sound ? '' : 'w'}" data-a="snd">${S.set.sound ? '켜짐' : '꺼짐'}</button></div>
  <div class="row"><div class="t"><b>이름 바꾸기</b><br><small class="muted">지금: ${esc(S.name)}</small></div><button class="btn w s" data-a="rename">바꾸기</button></div>
  <div class="row"><div class="t"><b>게임 방법</b></div><button class="btn w s" data-a="howto">보기</button></div>${APP && !APP.inst ? '\n  <div class="row"><div class="t"><b>앱으로 설치하기</b><br><small class="muted">아이콘을 눌러 바로 열 수 있다</small></div><button class="btn b s" data-a="inst">설치</button></div>' : ''}
  <div class="row"><div class="t"><b>기록 지키기</b><br><small class="muted">${S.keep.t ? `마지막 이어하기 코드: ${mdw(ymd(new Date(S.keep.t)))}` : '이어하기 코드를 아직 안 만들었다'}</small></div><button class="btn w s" data-a="backup">코드 복사</button></div>
  <div class="row"><div class="t"><b>이어하기 코드로 불러오기</b></div><button class="btn w s" data-a="restore">불러오기</button></div>
  <div class="row"><div class="t"><b>선생님 화면</b><br><small class="muted">선생님 PIN이 필요하다</small></div><button class="btn s" data-a="teacher">열기</button></div>
  </div><p class="muted" style="font-size:13px;margin-top:14px">기록은 ${APP && APP.inst ? '이 앱' : '이 기기의 이 브라우저'}에만 있다. ${keepWhy()} 이어하기 코드를 복사해 두면 안전하다.</p></div>`);
ACT.snd = () => { S.set.sound = !S.set.sound; save(); render(); };
ACT.rename = () => openOv(`<h3>이름 바꾸기</h3><input id="rn" class="field" maxlength="8" value="${esc(S.name)}" autocomplete="off"><div class="row2"><button class="btn w" data-a="closeOv">취소</button><button class="btn" data-a="renameOk">바꾸기</button></div>`);
ACT.renameOk = () => { const v = (document.getElementById('rn').value || '').trim(); if (!v) return; S.name = v.slice(0, 8); save(); closeOv(); render(); };
const b64e = s => { const b = new TextEncoder().encode(s); let t = ''; b.forEach(x => (t += String.fromCharCode(x))); return btoa(t); };
const b64d = s => { const t = atob(s), b = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i); return new TextDecoder().decode(b); };
const copyText = txt => { try { navigator.clipboard.writeText(txt).then(() => toast('복사했다!'), () => toast('글자를 길게 눌러 복사해 줘')); } catch (e) { toast('글자를 길게 눌러 복사해 줘'); } };
const sendBtn = () => (APP && navigator.share ? '<button class="btn m" style="width:100%;margin-top:10px" data-a="sendTo">카톡으로 바로 보내기</button>' : '');   // 휴대폰의 공유 창을 연다
ACT.sendTo = () => { navigator.share({ text: V.copy || '' }).then(() => { if (/MC[12]:/.test(V.copy)) markKept(); const b = document.getElementById('hsent'); if (b) b.disabled = false; }, () => { /* 공유 창을 그냥 닫았다 */ }); };
ACT.copy = () => { const el = document.getElementById('cd'); if (el) el.select(); copyText(V.copy || ''); };
// ── 이어하기 코드: 브라우저가 기록을 지워도(특히 아이폰·아이패드) 이어서 할 수 있게 기록을 글자로 바꾼다 ──
const canStore = (() => { try { localStorage.setItem('mc.try', '1'); localStorage.removeItem('mc.try'); return true; } catch (e) { return false; } })();
const APPLE = !(APP && APP.inst) && /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent) && !/Chrome\/|Firefox\//.test(navigator.userAgent);
const keepDue = n => S.started && S.tot.q - S.keep.q >= (n || (!canStore ? 5 : APPLE ? 10 : 150));
const keepWhy = () => !canStore ? '이 브라우저에는 기록이 저장되지 않는다. 창을 닫으면 처음부터 다시 해야 한다.' : APP && APP.inst ? '앱을 지우면 기록도 같이 지워진다.' : APPLE ? '이 기기에서는 브라우저를 닫으면 기록이 지워질 수 있다.' : '기기를 바꾸거나 기록이 지워져도 이 코드로 이어서 할 수 있다.';
const keepCard = () => keepDue() ? `<button class="card hwb kps" data-a="backup">${IC.safe}<span class="t"><b>그만하기 전에 기록 지키기</b><small>${keepWhy()}</small></span><span class="badge g">복사</span></button>` : '';
const markKept = () => { S.keep = { t: Date.now(), q: S.tot.q }; save(); };
const keepSlim = () => {   // 카톡 한 번에 들어가게 오래된 오답과 지난 숙제의 자세한 기록은 뺀다
  const o = JSON.parse(JSON.stringify(S)), r = x => { if (x && x.t) x.t = Math.round(x.t / 6e5) * 6e5; };
  o.wrong = o.wrong.slice(0, 15); o.hw.hist = o.hw.hist.slice(0, 6); o.hw.hist.forEach(h => (h.q || []).forEach(q => { if (q.w) q.w = []; }));
  o.clinic.chart = clinicTrim(o.clinic, 12, 10); o.clinic.chart.forEach(c => { delete c.q; r(c); });   // 문제 글은 씨앗으로 다시 만든다
  o.wrong.forEach(r); o.mons.forEach(r); Object.values(o.stats).forEach(r); return o;
};
const zipBy = async (b, st) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(st)).arrayBuffer());
const b64of = b => { let t = ''; b.forEach(x => (t += String.fromCharCode(x))); return btoa(t); };
const of64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const keepPack = async () => {
  const b = new TextEncoder().encode(JSON.stringify(keepSlim()));
  try { return 'MC2:' + b64of(await zipBy(b, new CompressionStream('deflate-raw'))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') + '.'; }
  catch (e) { return 'MC1:' + b64of(b); }   // 압축을 모르는 옛날 브라우저
};
const keepRead = async txt => {   // 메시지를 통째로 붙여 넣어도 코드만 찾는다. 여러 개면 마지막 것
  const t = String(txt).replace(/\s+/g, ''), z = [...t.matchAll(/MC2:([\w-]+)\./g)].pop(), n = t.match(/MC1:([A-Za-z0-9+/]+=*)/);
  const b = z ? await zipBy(of64(z[1].replace(/-/g, '+').replace(/_/g, '/')), new DecompressionStream('deflate-raw')) : n ? of64(n[1]) : null;
  const o = b && JSON.parse(new TextDecoder().decode(b));
  return o && o.started && Array.isArray(o.mons) && Array.isArray(o.boss) && o.tot ? migrate(o) : null;
};
const keepTail = () => V.kc ? `\n\n[이어하기 코드] 기록이 지워지면 이 메시지를 통째로 복사해서 게임 첫 화면 > 하던 기록 이어하기에 붙여 넣기\n${V.kc}` : '';
ACT.backup = async () => {
  const code = await keepPack(); V.copy = `[몬스터 큐브 이어하기 코드] ${S.name} · ${mdw(today())} · 모험가 Lv ${S.hero.lv}\n이 메시지를 통째로 복사해서 게임 첫 화면 > 하던 기록 이어하기에 붙여 넣기\n${code}`;
  openOv(`<h3>기록 지키기</h3><p style="margin:0 0 8px">${keepWhy()} 아래 코드를 복사해서 <b>카톡 나에게 보내기</b>에 붙여 두자.</p><textarea class="code" id="cd" readonly>${esc(V.copy)}</textarea><div class="row2"><button class="btn w" data-a="closeOv">닫기</button><button class="btn" data-a="keepCopy">복사하기</button></div>${sendBtn()}`);
};
let nudged = 0;   // 기록이 지워질 수 있는 기기에서만, 30문제마다 한 번 먼저 띄운다
const keepNudge = () => {
  if ((canStore && !APPLE) || !['town', 'map', 'region', 'field', 'quest'].includes(V.s) || !keepDue(30) || S.tot.q - nudged < 30) return;
  const s = V.s; setTimeout(() => { if (V.s === s && !ov.innerHTML) { nudged = S.tot.q; ACT.backup(); } }, 900);
};
ACT.keepCopy = () => { ACT.copy(); markKept(); render(); };
ACT.restore = () => openOv(`<h3>하던 기록 이어하기</h3><p class="muted">카톡에 붙여 둔 이어하기 코드나 숙제 보고 메시지를 통째로 복사해서 붙여 넣으면 된다.</p>${APP && navigator.clipboard && navigator.clipboard.readText ? '<button class="btn b" style="width:100%;margin-bottom:10px" data-a="rpaste">복사한 메시지 붙여 넣기</button>' : ''}<textarea class="code" id="rc" placeholder="여기에 붙여 넣기"></textarea><div class="row2"><button class="btn w" data-a="closeOv">취소</button><button class="btn" data-a="restoreOk">이어하기</button></div>`);
ACT.rpaste = () => navigator.clipboard.readText().then(t => { const x = document.getElementById('rc'); if (!x) return; x.value = t; if (/MC[12]:/.test(t)) ACT.restoreOk(); else toast('복사한 것이 이어하기 메시지가 아니다.'); }, () => toast('붙여 넣지 못했다. 아래 칸을 길게 눌러서 붙여 넣어 줘.'));
ACT.restoreOk = async () => {
  let o = null; try { o = await keepRead(document.getElementById('rc').value || ''); } catch (e) { /* 중간에 잘린 코드 */ }
  if (!o) { toast('이어하기 코드를 읽지 못했다. 카톡 메시지를 처음부터 끝까지 복사해 줘.'); return; }
  ACT.restoreGo = () => { S = o; TP = null; markKept(); ensureDaily(); toTown(); toast(`${S.name}의 기록을 불러왔다!`); };
  if (S.started && S.tot.q > o.tot.q) { openOv(`<h3>지금 기록이 더 앞서 있다</h3><p>지금 기록은 ${S.tot.q}문제, 코드의 기록은 ${o.tot.q}문제까지 풀었다. 그래도 코드의 기록으로 바꿀까?</p><div class="row2"><button class="btn w" data-a="closeOv">그대로 두기</button><button class="btn c" data-a="restoreGo">바꾸기</button></div>`); return; }
  ACT.restoreGo();
};

// ════════════════ 선생님 화면 ════════════════
ACT.teacher = () => { V.pin = ''; openOv(pinHTML()); };
const pinHTML = () => `<h3 style="text-align:center">선생님 PIN</h3><div class="pin">${[0, 1, 2, 3].map(i => `<i class="${V.pin.length > i ? 'on' : ''}"></i>`).join('')}</div>
  <div class="kp pinpad">${['1', '2', '3', '4', '5', '6', '7', '8', '9', 'x', '0', 'del'].map(k => k === 'x' ? '<button data-a="closeOv" class="del">닫기</button>' : k === 'del' ? '<button class="del" data-a="pin" data-v="del">⌫</button>' : `<button data-a="pin" data-v="${k}">${k}</button>`).join('')}</div>`;
ACT.pin = v => {
  if (v === 'del') V.pin = V.pin.slice(0, -1); else if (V.pin.length < 4) V.pin += v;
  if (V.pin.length === 4) { if (V.pin === S.pin) { closeOv(); go('teach'); return; } toast('PIN이 다르다'); V.pin = ''; }
  ov.querySelector('.sheet').innerHTML = pinHTML();
};
const coreRows = () => {
  const rows = [];
  REF.forEach((m, mi) => m.subs.forEach(s => s.cores.forEach(c => { const st = S.stats[`${mi}-${s.code}-${c[0]}`]; if (st && st.a) rows.push({ mi, sub: s.code, core: c[0], a: st.a, c: st.c, acc: st.c / st.a }); })));
  return rows;
};
SCR.teach = () => {
  const tot = S.tot, days = Object.keys(S.log).filter(d => S.log[d][0] > 0).length, last = Object.keys(S.log).sort().pop() || '-';
  const mids = REF.map((m, mi) => { const st = subStat(mi); const subs = m.subs.map(s => { const x = subStat(mi, s.code); return `<tr><td style="padding-left:18px">${s.code} ${s.title}</td><td class="n">${x.a}</td><td class="n" style="width:30%">${x.a ? pct(x.c, x.a) + '%' : '-'}${x.a ? `<div class="mbar"><i class="${x.c / x.a < 0.6 ? 'lo' : x.c / x.a < 0.8 ? 'md' : ''}" style="width:${pct(x.c, x.a)}%"></i></div>` : ''}</td></tr>`; }).join('');
    return `<tr><th colspan="1" style="color:var(--ink);font-size:15px">${m.code} ${m.title} ${S.boss[mi] ? '<span class="badge g">보스 ✓</span>' : ''}</th><td class="n"><b>${st.a}</b></td><td class="n"><b>${st.a ? pct(st.c, st.a) + '%' : '-'}</b></td></tr>${subs}`; }).join('');
  const weak = coreRows().filter(r => r.a >= 3).sort((x, y) => x.acc - y.acc || y.a - x.a).slice(0, 6);
  const wr = S.wrong.slice(0, 20).map(w => { const [mi, sub, core] = w.tg.split('-'); const d = new Date(w.t);
    return `<div class="wr"><div class="meta">${d.getMonth() + 1}/${d.getDate()} · ${REF[+mi].code} ${sub} 핵심 ${String(core).padStart(2, '0')}</div>${esc(w.q)}<br><span style="color:var(--cor)">입력: ${esc(w.y)}</span> · <b>정답: ${esc(w.a)}</b></div>`; }).join('') || '<p class="muted">아직 틀린 문제가 없다.</p>';
  const locks = REF.map((m, k) => `<div class="tog"><span>${m.code} ${REG[k].n} <small class="muted">(${unlocked(k) ? '열림' : '잠김'})</small></span><span class="opt">${[[null, '자동'], [true, '열기'], [false, '잠금']].map(([v, t]) => `<button class="${S.over[k] === v ? 'on' : ''}" data-a="lockset" data-v="${k}:${v}">${t}</button>`).join('')}</span></div>`).join('');
  return `<div class="top"><button class="btn w s" data-a="${S.started ? 'nav' : 'toTitle'}" data-v="set">${IC.back} ${S.started ? '설정' : '처음으로'}</button><div class="me" style="justify-content:flex-end">선생님 화면</div></div>
  <div class="scroll tch"><div class="pad">
  ${hwTeach()}<h3>기록</h3>
  <div class="kpi"><div><b>${tot.q}</b><small>푼 문제</small></div><div><b>${pct(tot.c, tot.q)}%</b><small>정답률</small></div><div><b>${days}</b><small>플레이한 날</small></div>
  <div><b>${S.streak.n}</b><small>연속 출석 (최고 ${S.streak.best})</small></div><div><b>${S.boss.filter(Boolean).length}/9</b><small>보스 격파</small></div><div><b>${tot.hints}</b><small>힌트 사용</small></div></div>
  <p class="muted" style="font-size:13px">마지막으로 푼 날: ${last} · 잡은 몬스터 ${Object.keys(S.dex.caught).length}종</p>
  <div class="row2"><button class="btn" data-a="rcode">기록 코드 복사</button><claude-share></claude-share></div>
  <p class="muted" style="font-size:13px;margin-top:6px">기록 코드를 Claude에게 붙여 넣으면 오답 분석과 다음 수업 계획을 받을 수 있다.</p>
  <h3>약한 핵심문제</h3>${weak.length ? `<ol class="weak">${weak.map(r => `<li>${refText(r.mi, r.sub, r.core)} — <b>${r.c}/${r.a} (${pct(r.c, r.a)}%)</b></li>`).join('')}</ol>` : '<p class="muted">한 핵심문제를 3번 이상 풀면 여기에 나온다.</p>'}
  <h3>중단원별 정답률</h3><div class="card" style="padding:4px 10px;overflow-x:auto"><table><tr><th>단원</th><th class="n">문제</th><th class="n">정답률</th></tr>${mids}</table></div>
  ${ideaTeach()}
  ${clinicTeach()}
  <h3>최근 오답</h3><div class="card" style="padding:4px 12px">${wr}</div>
  <h3>지역 열기 · 잠그기</h3><div class="card" style="padding:4px 12px">${locks}<p class="muted" style="font-size:13px">자동: 앞 지역 보스를 이기면 열림. 진도보다 먼저 열거나, 아직 안 배운 지역을 잠글 때 쓴다.</p></div>
  <h3>관리</h3><div class="card set"><div class="row"><div class="t"><b>선생님 PIN 바꾸기</b></div><button class="btn w s" data-a="pinchg">바꾸기</button></div>
  <div class="row"><div class="t"><b>코인 · 큐브 선물</b><br><small class="muted">수업 보상으로 줄 때</small></div><button class="btn w s" data-a="gift">선물</button></div>
  <div class="row"><div class="t"><b>처음부터 다시</b><br><small class="muted">모든 기록이 지워진다</small></div><button class="btn c s" data-a="reset">지우기</button></div></div>
  </div></div>`;
};
ACT.lockset = v => { const [k, x] = v.split(':'); S.over[+k] = x === 'null' ? null : x === 'true'; save(); render(); };
ACT.pinchg = () => openOv(`<h3>새 PIN (숫자 4자리)</h3><input id="np" class="field" inputmode="numeric" maxlength="4" autocomplete="off"><div class="row2"><button class="btn w" data-a="closeOv">취소</button><button class="btn" data-a="pinOk">저장</button></div>`);
ACT.pinOk = () => { const v = (document.getElementById('np').value || '').trim(); if (!/^\d{4}$/.test(v)) { toast('숫자 4자리로 써 줘'); return; } S.pin = v; save(); closeOv(); toast('PIN을 바꿨다'); };
ACT.gift = () => openOv(`<h3>선물하기</h3><div class="row2"><button class="btn s" data-a="giftDo" data-v="coin">${IC.coin} 100</button><button class="btn s" data-a="giftDo" data-v="cube">${IC.cube} 3</button><button class="btn s" data-a="giftDo" data-v="silver">${cubeIco('s')} 1</button><button class="btn s" data-a="giftDo" data-v="jelly">${IC.jelly} 1</button></div><button class="btn w" style="width:100%;margin-top:12px" data-a="closeOv">닫기</button>`);
ACT.giftDo = k => { if (k === 'coin') S.coins += 100; if (k === 'cube') S.cubes += 3; if (k === 'silver') S.cube.s += 1; if (k === 'jelly') S.jelly += 1; save(); toast('선물을 보냈다!'); };
ACT.reset = () => openOv(`<h3>정말 지울까?</h3><p>모든 몬스터, 기록, 코인이 사라지고 처음부터 시작한다. 되돌릴 수 없다.</p><div class="row2"><button class="btn w" data-a="closeOv">취소</button><button class="btn c" data-a="resetOk">모두 지우기</button></div>`);
ACT.resetOk = () => { const pin = S.pin; S = fresh(); S.pin = pin; save(); closeOv(); go('title'); };
const recordCode = () => {
  const d = new Date(), tot = S.tot, days = Object.keys(S.log).filter(k => S.log[k][0] > 0).length;
  const L = [`[몬스터 큐브 기록] ${ymd(d)} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} 기준`,
    `이름 ${S.name} | 플레이한 날 ${days}일 | 연속 출석 ${S.streak.n}일(최고 ${S.streak.best}) | 총 ${tot.q}문제, 정답 ${tot.c} (${pct(tot.c, tot.q)}%) | 힌트 ${tot.hints}번`,
    `모험가 Lv ${S.hero.lv} ${jobName() || '(직업 없음)'} | 장비 ${Object.keys(GEAR).map(q => (S.gear.eq[q] ? `${gearName(S.gear.eq[q])} +${S.gear.plus[q]}` : `${GEAR[q].n} 없음`)).join(', ')}`,
    `보스: ${REF.map((m, k) => `${m.code} ${S.boss[k] ? '✓' : '·'}`).join('  ')}`, '', '[중단원별]'];
  REF.forEach((m, mi) => { const st = subStat(mi); if (!st.a) return; L.push(`${m.code} ${m.title}: ${st.a}문제 ${pct(st.c, st.a)}% (` + m.subs.map(s => { const x = subStat(mi, s.code); return `${s.code} ${s.title} ${x.a}문제${x.a ? ' ' + pct(x.c, x.a) + '%' : ''}`; }).join(' / ') + ')'); });
  L.push('', '[핵심문제별 (3문제 이상, 정답률 낮은 순)]');
  coreRows().filter(r => r.a >= 3).sort((x, y) => x.acc - y.acc).slice(0, 15).forEach((r, i) => L.push(`${i + 1}. ${refText(r.mi, r.sub, r.core)}: ${r.c}/${r.a} (${pct(r.c, r.a)}%)`));
  L.push(...ideaLines(), ...clinicLines(0));
  L.push('', '[최근 오답]');
  S.wrong.slice(0, 25).forEach(w => { const [mi, sub, core] = w.tg.split('-'), t = new Date(w.t); L.push(`${t.getMonth() + 1}/${t.getDate()} ${REF[+mi].code} ${sub} 핵심${String(core).padStart(2, '0')} | ${w.q} | 입력: ${w.y} | 정답: ${w.a}`); });
  return L.join('\n');
};
ACT.rcode = () => { V.copy = recordCode(); openOv(`<h3>기록 코드</h3><p class="muted">아래 글을 복사해서 카톡으로 보내거나 Claude에게 붙여 넣으면 된다.</p><textarea class="code" id="cd" readonly>${esc(V.copy)}</textarea><div class="row2"><button class="btn w" data-a="closeOv">닫기</button><button class="btn" data-a="copy">복사하기</button></div>${sendBtn()}`); };

// ════════════════ 숙제 퀘스트 ════════════════
// 숙제 하나 = { id, name, due, memo, q: [항목], made, sent, at }.  항목 종류(t): g 게임 문제 · b 교재 쪽 · w 틀린 문제 다시 · o 보스
const HWB = { R: 'RPM 1-1', G: '개념원리 1-1' };
const HW_PLAN = [['0-01', '0-02'], ['1-01', '1-02'], ['2-01', '2-02'], ['3-01'], ['3-02', '3-03'], ['4-01', '4-02'], ['4-03', '5-01'], ['5-02'], ['6-01'], ['6-02'], ['7-01', '7-02'], ['8-01', '8-02'], []];   // 회차별 소단원 (중1-1 진도 계획)
const HW_BOSS = [0, 1, 2, null, 3, null, 4, 5, null, 6, 7, 8, 8];   // 그 회차에 끝나는 중단원의 보스
const HW_MON = { 3: 'dojang', 6: 'yeonpil', 10: 'chamjal' };
const HW_CARD = 10;
const subOf = key => { const [m, s] = key.split('-'); return REF[+m] && REF[+m].subs.find(x => x.code === s); };
const pageR = p => (Array.isArray(p) ? p.join('~') : p);
const rpmPages = key => { const v = subOf(key).cores.flatMap(c => String(c[3]).split('~').map(Number)); return [Math.min(...v), Math.max(...v)]; };
const mdw = s => { const d = new Date(s + 'T00:00:00'); return isNaN(d) ? '' : `${d.getMonth() + 1}/${d.getDate()}(${'일월화수목금토'[d.getDay()]})`; };
const dday = s => { const n = Math.round((new Date(s + 'T00:00:00') - new Date(today() + 'T00:00:00')) / 864e5); return n > 0 ? `D-${n}` : n === 0 ? '오늘까지' : `${-n}일 지남`; };
const hwDone = q => (q.t === 'b' ? !!q.ok : q.t === 'o' ? !!q.p : q.p >= q.n);
const hwAll = h => h.q.every(hwDone);
const hwLeft = () => S.hw.cur && !S.hw.cur.sent;
const hwTitle = q => q.t === 'g' ? `${subOf(q.key).title} ${q.n}문제 맞히기`
  : q.t === 'b' ? `${HWB[q.b]} ${q.pg}쪽` : q.t === 'w' ? `틀린 문제 다시 풀기 ${q.n}개` : `보스 ${MONS.boss(q.k).name} 이기기`;
const hwSub = q => q.t === 'g' ? `${REF[+q.key[0]].code} ${q.key.slice(2)} · 개념원리 p.${pageR(subOf(q.key).pages)}`
  : q.t === 'b' ? (q.note || '책에 풀고 채점까지') : q.t === 'w' ? '틀렸던 유형이 숫자만 바뀌어 나온다' : `${REG[q.k].n} · 12문제 안에`;

// 밖에서 온 숙제(코드)는 모양을 확인하고 필요한 값만 옮긴다
const hwClean = o => {
  const str = (v, n) => String(v ?? '').slice(0, n), num = (v, a, b) => Math.min(b, Math.max(a, Math.round(+v) || a));
  if (!o || !Array.isArray(o.q)) return null;
  const q = o.q.slice(0, 12).map(x => {
    if (x.t === 'g' && /^[0-8]-0\d$/.test(x.key) && subOf(x.key)) return { t: 'g', key: x.key, n: num(x.n, 1, 50), p: 0, a: 0, h: 0, s: 0, w: [] };
    if (x.t === 'b' && HWB[x.b] && str(x.pg, 20).trim()) return { t: 'b', b: x.b, pg: str(x.pg, 20).trim(), note: str(x.note, 60).trim(), ok: 0, tot: '', right: '', hard: '' };
    if (x.t === 'w') return { t: 'w', n: num(x.n, 1, 30), p: 0, a: 0, h: 0, s: 0, w: [] };
    if (x.t === 'o' && Number.isInteger(x.k) && x.k >= 0 && x.k < 9) return { t: 'o', k: x.k, p: 0, a: 0 };
    return null;
  }).filter(Boolean);
  return q.length && o.id ? { id: str(o.id, 20), name: str(o.name, 20) || '숙제', due: /^\d{4}-\d\d-\d\d$/.test(o.due) ? o.due : '', memo: str(o.memo, 100).trim(), q, made: Date.now(), sent: 0 } : null;
};
const hwPack = h => 'MCH1:' + b64e(JSON.stringify({ id: h.id, name: h.name, due: h.due, memo: h.memo, q: h.q.map(({ t, key, n, b, pg, note, k }) => ({ t, key, n, b, pg, note, k })) }));
const hwUnpack = txt => { const m = String(txt).replace(/\s+/g, ' ').match(/MCH1:([A-Za-z0-9+/=]+)/); if (!m) return null; try { return hwClean(JSON.parse(b64d(m[1]))); } catch (e) { return null; } };
const hwGive = h => {
  const old = S.hw.cur;
  if (old) S.hw.hist = [old, ...S.hw.hist].slice(0, 30);
  S.hw.cur = h;
  for (const q of h.q) { const k = q.t === 'g' ? +q.key[0] : q.t === 'o' ? q.k : -1; if (k >= 0 && !unlocked(k)) S.over[k] = true; }   // 숙제가 있는 지역은 열어 준다
  save();
};

// ── 진행 기록 (record · startBattle · victory에서 부른다) ──
const hwNote = q => { if (hwDone(q)) toast(hwAll(S.hw.cur) ? '숙제 퀘스트를 모두 끝냈다! 보고하러 가자' : '숙제 퀘스트 하나 완료!'); };
const hwRecord = (p, ok) => {
  if (!hwLeft()) return;
  for (const q of S.hw.cur.q) {
    if (hwDone(q) || !(q.t === 'g' ? q.key === `${p.mid}-${p.sub}` : q.t === 'w' && (B.retry || B.kind === 'heal'))) continue;
    q.a++; q.s += Math.min(300, Math.round((Date.now() - B.t0) / 1000)); if (B.hint) q.h++;
    if (ok) { q.p++; hwNote(q); }
    else if (q.w.length < 10) q.w.push({ tg: tagOf(p), q: plain(p.q).slice(0, 140), y: yourAns().slice(0, 40), a: plain(ansHTML(p)).slice(0, 40) });
  }
};
const hwBoss = (k, won) => { if (!hwLeft()) return; for (const q of S.hw.cur.q) if (q.t === 'o' && q.k === k && !hwDone(q)) { if (won) { q.p = 1; hwNote(q); } else q.a++; } };
// 다시 풀 유형: 최근에 틀린 핵심문제 → 없으면 숙제 소단원 → 그것도 없으면 열린 지역 전체
const retryTags = () => {
  const has = t => { const [m, s, c] = t.split('-'); return GEN.list(+m, s).some(x => x.core === +c); };
  let t = [...new Set(S.wrong.map(w => w.tg))].filter(has).slice(0, 12);
  if (t.length) return t;
  const keys = S.hw.cur ? S.hw.cur.q.filter(q => q.t === 'g').map(q => q.key) : [];
  const sk = keys.length ? keys.flatMap(k => GEN.list(+k[0], k.slice(2))) : REF.flatMap((m, k) => (unlocked(k) ? GEN.list(k) : []));
  return [...new Set(sk.map(tagOf))];
};
const retrySkill = () => {
  if (!B.tags.length) B.tags = shuffle(retryTags());
  const [m, s, c] = B.tags.shift().split('-');
  return pick(GEN.list(+m, s).filter(x => x.core === +c));
};
ACT.hwgo = i => {
  const q = S.hw.cur.q[+i];
  if (q.t === 'b') return hwBook(+i);
  if (q.t === 'o') { V.k = q.k; V.hwb = 1; return ACT.bossgo(); }
  if (q.t === 'g') { startBattle('wild', +q.key[0], q.key.slice(2)); if (B) B.hw = 1; return; }
  const tags = shuffle(retryTags());
  startBattle('wild', +tags[0][0], null); if (B) { B.hw = 1; B.retry = 1; B.tags = tags; }
};

// ── 학생 화면 ──
const HW_IC = { g: () => IC.cube, b: () => IC.quest, w: () => IC.bulb, o: () => IC.star };
const hwRow = (q, i, sent) => {
  const d = hwDone(q);
  const st = q.t === 'b' ? (d ? `${q.tot}문제 중 ${q.right}개 맞음` : '다 풀면 기록하기') : q.t === 'o' ? (d ? '격파!' : q.a ? `${q.a}번 도전` : '아직 도전 전') : `${Math.min(q.p, q.n)} / ${q.n}`;
  const r = q.t === 'b' || q.t === 'o' ? (d ? 1 : 0) : Math.min(1, q.p / q.n);
  return `<div class="hwq ${d ? 'ok' : ''}"><span class="hi">${HW_IC[q.t]()}</span><div class="t"><b>${esc(hwTitle(q))}</b><small>${esc(hwSub(q))}</small><div class="xpbar"><i style="width:${r * 100}%"></i></div><small>${esc(st)}</small></div>${d ? (q.t === 'b' && !sent ? `<button class="btn w s" data-a="hwgo" data-v="${i}">고치기</button>` : '<span class="badge g">완료</span>') : sent ? '' : `<button class="btn s ${q.t === 'b' ? 'w' : 'm'}" data-a="hwgo" data-v="${i}">${q.t === 'b' ? '기록' : '출발'}</button>`}</div>`;
};
const hwStamps = () => {
  const n = S.hw.stamps, nx = Object.keys(HW_MON).map(Number).find(x => x > n);
  const cells = Array.from({ length: HW_CARD }, (_, i) => { const id = HW_MON[i + 1], on = n > i;
    return `<div class="${on ? 'on' : ''}">${id ? MONS.draw(MONS.byId[id], { cls: S.dex.caught[id] ? '' : 'sil' }) : on ? '<b>참<br>잘함</b>' : i + 1}</div>`; }).join('');
  return `<div class="card" style="padding:14px;margin-bottom:20px"><div style="font:20px var(--fd)">숙제 도장판 <span class="muted" style="font-size:15px">${n}개</span></div><p class="muted" style="margin:4px 0 0;font-size:14px">숙제를 끝내고 보고하면 도장 1개. ${nx ? `${nx - n}개 더 모으면 숙제로만 만날 수 있는 몬스터가 온다!` : '도장 5개마다 경험치 젤리 3개를 받는다.'}</p><div class="stamps">${cells}</div></div>`;
};
const hwSection = () => {
  const h = S.hw.cur;
  const code = `<button class="btn w s" style="width:100%;margin-top:10px" data-a="hwcode">숙제 코드 넣기</button>`;
  if (!h) return `<h2 style="font-size:28px;margin:4px 0 12px">숙제 퀘스트</h2><div class="card" style="padding:14px;margin-bottom:14px"><p style="margin:0">아직 받은 숙제가 없다. 선생님이 카톡으로 보낸 숙제 코드를 넣으면 퀘스트가 열린다.</p>${code}</div>${hwStamps()}`;
  const n = h.q.filter(hwDone).length, all = n === h.q.length;
  return `<h2 style="font-size:28px;margin:4px 0 12px">숙제 퀘스트</h2><div class="card hwc"><div class="hh"><b>${esc(h.name)}</b>${h.due ? `<span class="badge ${!h.sent && h.due < today() ? 'r' : ''}">${mdw(h.due)}까지${h.sent ? '' : ' · ' + dday(h.due)}</span>` : ''}<span class="badge g">${n}/${h.q.length}</span></div>
    ${h.memo ? `<p class="hm">선생님: ${esc(h.memo)}</p>` : ''}${h.q.map((q, i) => hwRow(q, i, h.sent)).join('')}
    <div style="padding:12px">${h.sent ? `<p style="margin:0 0 8px;text-align:center;font:18px var(--fd)">보고 완료! 도장을 받았다.</p><button class="btn w s" style="width:100%" data-a="hwrep">보고서 다시 보기</button>${code}` : `<button class="btn ${all ? '' : 'w'}" style="width:100%" data-a="hwrep">${all ? '선생님께 보고하기' : '여기까지 한 것 보내기'}</button>${all ? '' : '<p class="muted" style="margin:6px 0 0;font-size:13px;text-align:center">도장은 퀘스트를 모두 끝내고 보고하면 받는다.</p>'}`}</div></div>
    ${h.sent ? '' : `<p style="text-align:center;margin:-4px 0 14px"><button class="lnk" data-a="hwcode">새 숙제 코드 넣기</button></p>`}${hwStamps()}`;
};
ACT.hwcode = () => openOv(`<h3>숙제 코드 넣기</h3><p class="muted">선생님이 보낸 카톡 메시지를 통째로 복사해서 붙여 넣으면 된다.</p><textarea class="code" id="hc" style="min-height:110px" placeholder="여기에 붙여 넣기"></textarea><div class="row2"><button class="btn w" data-a="closeOv">취소</button><button class="btn" data-a="hwcodeOk">숙제 받기</button></div>`);
ACT.hwcodeOk = () => {
  const h = hwUnpack((document.getElementById('hc') || {}).value || '');
  if (!h) { toast('숙제 코드를 찾지 못했다. 메시지를 처음부터 끝까지 복사해 줘.'); return; }
  if ([S.hw.cur, ...S.hw.hist].some(x => x && x.id === h.id)) { toast('이미 받은 숙제다!'); return; }
  hwAsk(h, () => { sfx('cap'); go('quest'); toast('새 숙제 퀘스트 도착!'); });
};
// 보고하지 않은 숙제가 있으면 한 번 확인하고 바꾼다
const hwAsk = (h, done) => {
  if (!hwLeft()) { hwGive(h); return done(); }
  ACT.hwSwap = () => { hwGive(h); done(); };
  openOv(`<h3>숙제를 바꿀까?</h3><p>아직 보고하지 않은 숙제 <b>${esc(S.hw.cur.name)}</b>${jo(S.hw.cur.name, '이', '가')} 있다. 새 숙제를 받으면 그 숙제는 지난 숙제로 넘어가고 도장은 받을 수 없다.</p><div class="row2"><button class="btn w" data-a="closeOv">그대로 두기</button><button class="btn c" data-a="hwSwap">새 숙제로 바꾸기</button></div>`);
};
const hwBook = i => {
  const q = S.hw.cur.q[i]; V.bi = i;
  openOv(`<h3>${esc(hwTitle(q))}</h3><p class="muted" style="margin:0 0 10px">${esc(hwSub(q))}</p>
    <div class="f2"><label>푼 문제 수<input id="bt" class="field" inputmode="numeric" maxlength="3" data-hb="tot" value="${esc(q.tot)}" autocomplete="off"></label><label>맞은 문제 수<input id="br" class="field" inputmode="numeric" maxlength="3" data-hb="right" value="${esc(q.right)}" autocomplete="off"></label></div>
    <label class="fl">틀리거나 어려웠던 번호<input id="bh" class="field" maxlength="80" data-hb="hard" placeholder="예: 45, 52 (없으면 비워 두기)" value="${esc(q.hard)}" autocomplete="off"></label>
    <div class="row2"><button class="btn w" data-a="closeOv">나중에</button><button class="btn" data-a="hwbookOk">다 했어!</button></div>`);
};
ACT.hwbookOk = () => {
  const q = S.hw.cur.q[V.bi], t = +q.tot, r = +q.right;
  if (!/^\d+$/.test(q.tot) || !/^\d+$/.test(q.right) || !t) { toast('푼 문제 수와 맞은 문제 수를 숫자로 써 줘!'); return; }
  if (r > t) { toast('맞은 문제가 푼 문제보다 많다. 다시 확인해 줘!'); return; }
  const was = q.ok; q.ok = 1; save(); sfx('cap'); closeOv(); render(); if (!was) hwNote(q);
};
ov.addEventListener('input', e => {
  const c = S.hw.cur, f = e.target.dataset.hb; if (!f || !c) return;
  if (f === 'say') { c.say = e.target.value; save(); const t = document.getElementById('cd'); V.copy = hwReport(c) + keepTail(); if (t) t.value = V.copy; return; }
  c.q[V.bi][f] = e.target.value.trim(); save();
});

// ── 보고서 ──
const hwReport = h => {
  const d = new Date(h.sent || Date.now()), n = h.q.filter(hwDone).length;
  const L = [`[몬스터 큐브 숙제 보고] ${mdw(ymd(d))} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`,
    `${S.name} · ${h.name}${h.due ? ` · 마감 ${mdw(h.due)}` : ''} · ${n}/${h.q.length} 완료${n < h.q.length ? ' (하는 중)' : ''}`, ''];
  const wrong = [];
  h.q.forEach((q, i) => {
    let s = `${i + 1}. [${hwDone(q) ? '완료' : '아직'}] ${hwTitle(q)}`;
    if (q.t === 'b') s += q.ok ? `\n   ${q.tot}문제 중 ${q.right}개 맞음 (${pct(+q.right, +q.tot)}%)${q.hard ? `\n   틀리거나 어려웠던 번호: ${q.hard}` : ''}` : '';
    else if (q.t === 'o') s += q.a ? `\n   ${q.a}번 도전${q.p ? ' 끝에 이김' : ''}` : '';
    else if (q.a) {
      s += `\n   ${q.a}문제 풀어서 ${q.p}개 맞힘 (${pct(q.p, q.a)}%) · 힌트 ${q.h}번 · ${Math.max(1, Math.round(q.s / 60))}분`;
      const c = {}; q.w.forEach(w => { c[w.tg] = (c[w.tg] || 0) + 1; if (!wrong.some(x => x.q === w.q && x.y === w.y)) wrong.push(w); });
      Object.entries(c).sort((x, y) => y[1] - x[1]).forEach(([tg, k]) => { const [m, sb, co] = tg.split('-'); s += `\n   다시 볼 곳(${k}번 틀림): ${refText(+m, sb, +co)}`; });
    }
    L.push(s);
  });
  L.push(...ideaLines(), ...clinicLines(h.made || 0));
  if (h.say && h.say.trim()) L.push('', `하고 싶은 말: ${h.say.trim()}`);
  if (wrong.length) { L.push('', '[게임에서 틀린 문제]'); wrong.slice(0, 12).forEach(w => { const [m, sb, co] = w.tg.split('-'); L.push(`- ${REF[+m].code} ${sb} 핵심${co.padStart(2, '0')} | ${w.q} | 입력: ${w.y} | 정답: ${w.a}`); }); }
  return L.join('\n');
};
ACT.hwrep = async () => {
  V.kc = await keepPack(); const h = S.hw.cur, all = hwAll(h); V.copy = hwReport(h) + keepTail();
  openOv(`<h3>${h.sent ? '보낸 보고서' : all ? '선생님께 보고하기' : '중간 보고'}</h3>
    ${h.sent ? '' : `<label class="fl">하고 싶은 말 (안 써도 돼)<input id="hs" class="field" style="font-size:18px" maxlength="100" data-hb="say" placeholder="어려웠던 점이나 질문" value="${esc(h.say || '')}" autocomplete="off"></label>`}
    <textarea class="code" id="cd" readonly>${esc(V.copy)}</textarea><p class="muted" style="margin:8px 0 0;font-size:14px">복사하기를 누르고, 카톡에서 선생님 채팅방에 붙여 넣어 보내면 된다.</p>
    <div class="row2"><button class="btn w" data-a="closeOv">닫기</button><button class="btn b" data-a="hwcopy">복사하기</button></div>${sendBtn()}
    ${all && !h.sent ? '<button class="btn" id="hsent" style="width:100%;margin-top:10px" data-a="hwsent" disabled>카톡으로 보냈어! 도장 받기</button>' : ''}`);
};
ACT.hwcopy = () => { ACT.copy(); markKept(); const b = document.getElementById('hsent'); if (b) b.disabled = false; };
ACT.hwsent = () => {
  const h = S.hw.cur; if (!h || h.sent || !hwAll(h)) return;
  h.sent = Date.now(); const n = ++S.hw.stamps; S.coins += 100; S.cubes += 2;
  let sp = null, extra = '';
  if (HW_MON[n] && !S.dex.caught[HW_MON[n]]) { sp = MONS.byId[HW_MON[n]]; addMon(sp.id, [0, 8, 12, 18][Object.keys(HW_MON).indexOf(String(n)) + 1]); }
  else if (n > HW_CARD && n % 5 === 0) { S.jelly += 3; extra = '<p>도장 5개 보너스로 경험치 젤리 3개!</p>'; }
  save(); sfx('win'); render();
  openOv(`<div class="win"><h3>숙제 완료!</h3>${sp ? `<div class="pop">${MONS.draw(sp)}</div><p style="font:19px var(--fd);margin:4px 0">도장 ${n}개 보상! <b>${sp.name}</b>${jo(sp.name, '이', '가')} 찾아왔다!</p><p class="muted">${esc(sp.desc)}</p>` : `<div class="stp pop">참<br>잘함</div><p style="font:19px var(--fd);margin:6px 0">도장 ${n}개째!</p>${extra}`}<div class="gain">${ico('coin', '+100')}${ico('cube', '+2')}</div><button class="btn" style="width:100%" data-a="closeOv">좋아!</button></div>`, 'mid');
};

// ── 선생님: 숙제 내기 ──
const plusDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return ymd(d); };
const hwPreset = r => {
  const subs = HW_PLAN[r], b = HW_BOSS[r], q = subs.map(key => ({ t: 'g', key, n: 10 }));
  if (subs.length) {
    const pg = subs.map(rpmPages); q.push({ t: 'b', b: 'R', pg: `${Math.min(...pg.map(x => x[0]))}~${Math.max(...pg.map(x => x[1]))}`, note: '채점하고 틀린 문제 다시 풀기' });
    subs.forEach(key => q.push({ t: 'b', b: 'G', pg: pageR(subOf(key).pages), note: '핵심문제 남은 것 + 이런 문제가 시험에 나온다' }));
  }
  if (r) q.push({ t: 'w', n: subs.length ? 5 : 15 });
  if (b !== null) q.push({ t: 'o', k: b });
  return { r, name: `${r + 1}회차 숙제`, due: plusDays(7), memo: '', q };
};
const D = () => S.hw.draft || (S.hw.draft = hwPreset(Math.min(12, S.hw.cur ? (parseInt(S.hw.cur.name) || 0) : 0)));
const opts = (l, v) => l.map(([k, t]) => `<option value="${k}" ${String(k) === String(v) ? 'selected' : ''}>${esc(t)}</option>`).join('');
const SUBOPT = REF.flatMap((m, mi) => m.subs.map(s => [`${mi}-${s.code}`, `${m.code} ${s.code} ${s.title}`]));
SCR.hwmake = () => {
  const d = D();
  const rows = d.q.map((q, i) => {
    const del = `<button class="x" data-a="hwdel" data-v="${i}" aria-label="빼기">×</button>`, cnt = l => `<select id="hn${i}" data-hd="${i}:n" aria-label="문제 수">${opts(l.map(n => [n, n + '문제']), q.n)}</select>`;
    if (q.t === 'g') return `<div class="hr"><b>게임 문제</b>${del}<select id="hk${i}" data-hd="${i}:key" aria-label="소단원">${opts(SUBOPT, q.key)}</select>${cnt([5, 10, 15, 20, 30])}</div>`;
    if (q.t === 'b') return `<div class="hr"><b>교재</b>${del}<select id="hb${i}" data-hd="${i}:b" aria-label="교재">${opts(Object.entries(HWB), q.b)}</select><input id="hp${i}" data-hd="${i}:pg" value="${esc(q.pg)}" maxlength="20" placeholder="쪽 (예: 10~14)" aria-label="쪽" autocomplete="off"><input id="ho${i}" class="w" data-hd="${i}:note" value="${esc(q.note || '')}" maxlength="60" placeholder="안내 (예: 짝수 번만)" aria-label="안내" autocomplete="off"></div>`;
    if (q.t === 'w') return `<div class="hr"><b>틀린 문제 다시 풀기</b>${del}${cnt([5, 10, 15, 20])}</div>`;
    return `<div class="hr"><b>보스 도전</b>${del}<select id="hz${i}" class="w" data-hd="${i}:k" aria-label="보스">${opts(REF.map((m, k) => [k, `${m.code} ${MONS.boss(k).name}`]), q.k)}</select></div>`;
  }).join('') || '<p class="muted" style="padding:12px;margin:0">아래에서 숙제를 추가해 줘.</p>';
  return `<div class="top"><button class="btn w s" data-a="toTeach">${IC.back} 선생님 화면</button><div class="me" style="justify-content:flex-end">숙제 내기</div></div>
  <div class="scroll tch hwm"><div class="pad">
    <label class="fl">회차 (고르면 아래가 진도에 맞춰 채워짐)<select id="hr" data-hd="r">${opts(HW_PLAN.map((s, i) => [i, `${i + 1}회차 · ${s.length ? s.map(k => `${REF[+k[0]].code} ${k.slice(2)}`).join(', ') : '1-1 총정리'}`]), d.r)}</select></label>
    <div class="f2"><label class="fl">숙제 이름<input id="hnm" data-hd="name" maxlength="20" value="${esc(d.name)}" autocomplete="off"></label><label class="fl">마감<input id="hdu" type="date" data-hd="due" value="${esc(d.due)}"></label></div>
    <div class="card" style="margin:4px 0 10px">${rows}</div>
    <div class="adds">${[['g', '게임 문제'], ['b', '교재'], ['w', '다시 풀기'], ['o', '보스']].filter(([t]) => t !== 'w' || !d.q.some(q => q.t === 'w')).map(([t, n]) => `<button data-a="hwadd" data-v="${t}">+ ${n}</button>`).join('')}</div>
    <label class="fl">한마디 (퀘스트 위에 보임)<input id="hme" data-hd="memo" maxlength="100" value="${esc(d.memo)}" placeholder="예: 제곱인 수 문제는 지수가 홀수인지 꼭 보기" autocomplete="off"></label>
    <button class="btn" style="width:100%;margin-top:6px" data-a="hwsend">카톡으로 보낼 코드 만들기</button>
    ${S.started ? '<button class="btn w" style="width:100%;margin-top:10px" data-a="hwhere">이 기기에 바로 내기</button>' : ''}
    <p class="muted" style="font-size:13px">내 폰에서는 코드를 만들어 보내고, 학생 기기에서는 바로 내면 된다. 숙제가 있는 지역이 잠겨 있으면 자동으로 열린다.</p>
  </div></div>`;
};
const reDraw = () => { const s = app.querySelector('.scroll'), y = s ? s.scrollTop : 0; save(); render(); const n = app.querySelector('.scroll'); if (n) n.scrollTop = y; };
const hwEdit = e => {
  const p = e.target.dataset.hd; if (!p) return;
  const v = e.target.value, d = D();
  if (p === 'r') { if (e.type !== 'change') return; const keep = d.memo; S.hw.draft = { ...hwPreset(+v), memo: keep }; return reDraw(); }
  const [i, f] = p.split(':');
  if (f) d.q[+i][f] = f === 'n' || f === 'k' ? +v : v; else d[p] = v;
  save();
};
app.addEventListener('input', hwEdit); app.addEventListener('change', hwEdit);
ACT.toTeach = () => go('teach');
ACT.hwmake = () => go('hwmake');
ACT.hwdel = i => { D().q.splice(+i, 1); reDraw(); };
ACT.hwadd = t => {
  const d = D(), key = (d.q.find(q => q.t === 'g') || {}).key || HW_PLAN[d.r][0] || '0-01';
  if (d.q.length >= 12) { toast('숙제는 12개까지 넣을 수 있다'); return; }
  d.q.push({ g: { t: 'g', key, n: 10 }, b: { t: 'b', b: 'R', pg: '', note: '' }, w: { t: 'w', n: 5 }, o: { t: 'o', k: +key[0] } }[t]); reDraw();
};
const hwBuild = () => {
  const d = D();
  if (!d.q.length) { toast('숙제를 하나 이상 넣어 줘'); return null; }
  if (d.q.some(q => q.t === 'b' && !String(q.pg).trim())) { toast('교재 쪽수를 써 줘'); return null; }
  return hwClean({ ...d, id: Date.now().toString(36) });
};
ACT.hwsend = () => {
  const h = hwBuild(); if (!h) return;
  V.copy = `[몬스터 큐브 숙제] ${h.name}${h.due ? ` · ${mdw(h.due)}까지` : ''}\n${h.q.map((q, i) => `${i + 1}. ${hwTitle(q)}`).join('\n')}${h.memo ? `\n${h.memo}` : ''}\n\n이 메시지를 통째로 복사해서 게임 > 퀘스트 > 숙제 코드 넣기에 붙여 넣기!\n${hwPack(h)}`;
  openOv(`<h3>숙제 메시지</h3><p class="muted">복사해서 학생에게 카톡으로 보내면 된다.</p><textarea class="code" id="cd" readonly>${esc(V.copy)}</textarea><div class="row2"><button class="btn w" data-a="closeOv">닫기</button><button class="btn" data-a="copy">복사하기</button></div>${sendBtn()}`);
};
ACT.hwhere = () => { const h = hwBuild(); if (h) hwAsk(h, () => { S.hw.draft = null; save(); go('quest'); toast('숙제를 냈다!'); }); };
const hwTeach = () => {
  const c = S.hw.cur, line = h => { const n = h.q.filter(hwDone).length; return `<div class="wr"><b>${esc(h.name)}</b> <span class="badge ${h.sent ? 'g' : ''}">${h.sent ? '보고함' : `${n}/${h.q.length} 완료`}</span><div class="meta">${h.due ? `마감 ${mdw(h.due)}` : ''}${h.sent ? ` · 보고 ${mdw(ymd(new Date(h.sent)))}` : ''}</div>${h.q.map(q => `${hwDone(q) ? '✓' : '·'} ${esc(hwTitle(q))}${q.a && q.t !== 'o' ? ` <small class="muted">(${pct(q.p, q.a)}%)</small>` : q.t === 'b' && q.ok ? ` <small class="muted">(${esc(q.right)}/${esc(q.tot)})</small>` : ''}`).join('<br>')}</div>`; };
  return `<h3 style="margin-top:4px">숙제</h3><button class="btn m" style="width:100%" data-a="hwmake">숙제 내기</button>
    ${S.started ? `<div class="card" style="padding:4px 12px;margin-top:10px">${c ? line(c) + S.hw.hist.slice(0, 5).map(line).join('') : '<p class="muted">이 기기에서 받은 숙제가 없다.</p>'}<p class="muted" style="font-size:13px">도장 ${S.hw.stamps}개</p></div>` : ''}`;
};


// ════════════════ 모험가: 큐브 · 장비 · 직업 ════════════════
// 나무 → 은 → 금 → 무지개. 큐브와 장비가 같은 네 등급을 쓴다.
const TIER = ['나무', '은', '금', '무지개'];
const GCOL = [{ b: '#d9a066', l: '#f5d9ae', d: '#a86a30', k: '#5c3a1c' }, { b: '#cbd5e3', l: '#f6f9fd', d: '#8fa0bb', k: '#3a4761' }, { b: '#ffd045', l: '#fff2bd', d: '#e39a1a', k: '#7a4f0e' }, { b: '#ff9ac2', l: '#fff0a8', d: '#7f8cff', k: '#3b2f7a' }];

// ── 큐브 4종 ──
const CUBES = {
  w: { n: '나무 큐브', p: 30, cut: 0, c: ['#f2d0a0', '#d9a066', '#b97a3c'], d: '기본 큐브' },
  s: { n: '은 큐브', p: 80, cut: 1, c: ['#f6f9fd', '#cbd5e3', '#97a6be'], d: '포획 문제 1개 적게' },
  g: { n: '금 큐브', p: 160, cut: 2, c: ['#fff2bd', '#ffd045', '#e39a1a'], d: '포획 문제 2개 적게' },
  r: { n: '무지개 큐브', p: 400, cut: 9, c: ['#ffe27a', '#ff9ac2', '#8fc8ff'], d: '어떤 몬스터든 문제 1개' },
};
const cubeN = t => (t === 'w' ? S.cubes : S.cube[t]);
const cubeAdd = (t, n) => { if (t === 'w') S.cubes += n; else S.cube[t] += n; };
const cubeAll = () => Object.keys(CUBES).reduce((a, t) => a + cubeN(t), 0);
const cubeIco = t => { const c = CUBES[t].c; return `<svg class="ico" viewBox="0 0 24 24"><path d="M3.5 7.1L12 11.8v9.7l-8.5-4.6z" fill="${c[1]}"/><path d="M12 11.8l8.5-4.7v9.8L12 21.5z" fill="${c[2]}"/><path d="M12 2.5l8.5 4.6L12 11.8 3.5 7.1z" fill="${c[0]}"/><path d="M12 2.5l8.5 4.6v9.8L12 21.5l-8.5-4.6V7.1zM3.5 7.1L12 11.8l8.5-4.7M12 11.8v9.7" fill="none" stroke="#232742" stroke-width="2" stroke-linejoin="round"/></svg>`; };
const cubeArt = (t, cls = '') => { const c = CUBES[t].c, m = { w: '<path d="M18 44l26 14M18 56l26 14M82 44L58 57M82 56L58 69" stroke="#8a5526" stroke-width="2.4" opacity=".45"/>', s: '<path d="M20 40v20M27 44v22" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>', g: '<path d="M31 56l3-9 3 9 9 3-9 3-3 9-3-9-9-3z" fill="#fff" opacity=".85"/>', r: '<path d="M31 56l3-9 3 9 9 3-9 3-3 9-3-9-9-3zM69 55l2.4-7 2.4 7 7 2.4-7 2.4-2.4 7-2.4-7-7-2.4z" fill="#fff" opacity=".9"/>' }[t];
  return `<svg class="cubeT ${cls}" viewBox="0 0 100 100"><path d="M12 28l38 21v43L12 72z" fill="${c[1]}"/><path d="M50 49l38-21v44L50 92z" fill="${c[2]}"/><path d="M50 8l38 20-38 21-38-21z" fill="${c[0]}"/>${m}<path d="M50 8l38 20v44L50 92 12 72V28zM12 28l38 21 38-21M50 49v43" fill="none" stroke="#232742" stroke-width="5" stroke-linejoin="round"/><circle cx="50" cy="30" r="6" fill="#fff" stroke="#232742" stroke-width="3"/></svg>`; };
const cubePill = () => `<button class="pill" id="cubePill" data-a="bag" aria-label="큐브 주머니 열기">${IC.cube}${cubeAll()}</button>`;
ACT.bag = () => openOv(`<h3>큐브 주머니</h3><div class="bagl">${Object.keys(CUBES).map(t => `<div>${cubeArt(t)}<span class="t"><b>${CUBES[t].n}</b><small class="muted">${CUBES[t].d}</small></span><b class="n">${cubeN(t)}개</b></div>`).join('')}<div><svg class="cubeT" viewBox="0 0 24 24">${IC.jelly.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg><span class="t"><b>경험치 젤리</b><small class="muted">몬스터 화면에서 먹인다 (120 XP)</small></span><b class="n">${S.jelly}개</b></div></div><p class="muted" style="font-size:14px;margin:10px 0 0">마을 상점에서 사거나 던전의 보물상자, 퀘스트에서 얻는다.</p><button class="btn w" style="width:100%;margin-top:12px" data-a="closeOv">닫기</button>`);

// ── 별 등급과 포획 ──
const CAPC = [0, 40, 80, 150, 250, 400];                 // ★별 포획 코인 (처음 잡으면 +50)
const starOf = sp => { if (sp.boss || sp.dun || sp.reg < 0 || sp.reg > 8) return 5; const i = MONS.regionWild(sp.reg).findIndex(x => x.id === sp.id || x.next === sp.id); return (sp.stage === 1 ? 1 : 3) + Math.max(0, i); };
const capNeed = (sp, t) => Math.max(1, starOf(sp) - CUBES[t].cut - (jobIs('scout') ? 1 : 0));
const capBox = () => {
  const sp = B.sp, st = starOf(sp), got = S.dex.caught[sp.id], c = coinUp(CAPC[st]);
  return `<div class="capb"><div class="ch">${MONS.draw(sp)}<p><b>${sp.name}</b> <i class="stars">${'★'.repeat(st)}</i><br><span class="muted">${got ? '이미 도감에 있다. 또 잡아서 가방에 넣을 수도 있다.' : `지쳐 있다. 어떤 큐브를 던질까?`}</span></p></div>
    <div class="cbs">${Object.keys(CUBES).map(t => { const n = cubeN(t); return `<button data-a="throwCube" data-v="${t}" ${n ? '' : 'disabled'}>${cubeArt(t)}<b>${CUBES[t].n}</b><small>문제 ${capNeed(sp, t)}개</small><span class="badge">${n}</span></button>`; }).join('')}</div>
    <p class="muted" style="font-size:14px;margin:8px 0 0">기회는 2번. 잡으면 <b>${c}코인</b>${got ? '' : ', 처음 잡으면 <b>50코인 더</b>'}!${cubeAll() ? '' : ' 큐브가 없다. 마을 상점이나 보물상자에서 얻자.'}</p>
    <button class="btn w" style="width:100%;margin-top:10px" data-a="endB">그냥 가기</button></div>`;
};
ACT.throwCube = t => {
  if (!B || !CUBES[t] || cubeN(t) <= 0) return;
  cubeAdd(t, -1); save(); V.lockOv = false; closeOv();
  Object.assign(B, { kind: 'cap', phase: 'wait', recent: [], plan: null, retry: 0, sk: null, burn: null, open: 0, shield: 0, flip: 0, cap: null, cube: t, got: 0, need: capNeed(B.sp, t), lives: 2 });
  const mE = document.getElementById('mE'); if (mE) { mE.classList.remove('faint'); mE.innerHTML = cubeArt(t, 'throw'); }
  const hb = document.getElementById('hpE'); if (hb) hb.style.display = 'none'; if (mE) mE.classList.remove('dizzy', 'rage');
  const cp = document.getElementById('cubePill'); if (cp) cp.outerHTML = cubePill();
  updP(); pipsUpd(); setTimeout(() => { if (B && B.kind === 'cap') nextQ(); }, 800);
};
// 잡은 뒤: 처음 잡은 몬스터는 바로 파티나 가방으로, 이미 있는 몬스터는 넣을지 놓아줄지 고른다
const caught = () => {
  const sp = B.sp, st = starOf(sp), first = !S.dex.caught[sp.id], c = coinUp(CAPC[st]) + (first ? 50 : 0), lv = B.lv;
  const inParty = S.party.length < 4, room = inParty || !bagFull(), m = first && room ? addMon(sp.id, lv) : null, fc = freeCoin(sp, lv);
  S.dex.caught[sp.id] = S.dex.seen[sp.id] = 1;
  S.tot.caught++; S.coins += c; B.out = 'win'; questProg('cap', 1); heroXP(4 + 4 * st); save(); V.lockOv = true;
  const it = `${sp.name}${jo(sp.name, '을', '를')}`;
  const foot = m ? `<p>${inParty ? '파티에 들어왔다!' : `몬스터 가방에 들어갔다. (${bagUsed()}/${S.bagN}칸)`} 도감 ${Object.keys(S.dex.caught).length}/${MONS.SP.length}</p><button class="btn" style="width:100%;margin-top:10px" data-a="endB">좋아!</button>`
    : room ? `<p>${it} ${inParty ? '파티에' : `가방에(${bagUsed()}/${S.bagN}칸)`} 넣을까?</p><div class="row2"><button class="btn w" data-a="capFree">놓아주고 +${fc}코인</button><button class="btn" data-a="capKeep">${inParty ? '파티에 넣기' : '가방에 넣기'}</button></div>`
    : `<p><b>몬스터 가방이 꽉 찼다!</b> (${bagUsed()}/${S.bagN}칸) ${it} 데려가려면 가방에서 한 마리를 놓아줘야 한다.</p><div class="row2"><button class="btn w" data-a="capFree">${it} 놓아주기 +${fc}</button><button class="btn" data-a="capSwap">자리 만들기</button></div>`;
  openOv(`<div class="win"><h3>${first ? '잡았다!' : '또 잡았다!'}</h3><div class="pop">${MONS.draw(sp)}</div><p style="font:19px var(--fd);margin:4px 0">${sp.name} Lv ${lv} <i class="stars">${'★'.repeat(st)}</i></p><div class="gain">${ico('coin', '+' + c)}</div>${first ? `<p class="muted">${esc(sp.desc)}</p>` : ''}${foot}</div>`);
};
ACT.capKeep = () => { if (!B || B.kept) return; B.kept = 1; addMon(B.sp.id, B.lv); save(); sfx('coin'); toast(`${B.sp.name}${jo(B.sp.name, '이', '가')} 들어왔다!`); endBattle(); };
ACT.capFree = () => { if (!B || B.kept) return; B.kept = 1; const c = freeCoin(B.sp, B.lv); S.coins += c; save(); sfx('coin'); toast(`${B.sp.name}${jo(B.sp.name, '은', '는')} 고맙다며 ${c}코인을 주고 돌아갔다.`); endBattle(); };
ACT.capSwap = () => {
  const L = bagMons().filter(freeOk); if (!L.length) { toast('놓아줄 수 있는 몬스터가 없다. 마을에서 가방을 늘리자.'); return; }
  openOv(`<h3>누구를 놓아줄까?</h3><p class="muted" style="margin:0 0 10px">고른 몬스터를 놓아주고 <b>${B.sp.name} Lv ${B.lv}</b>${jo(B.sp.name, '을', '를')} 가방에 넣는다.</p><div class="bagg">${L.map(m => bagCell(m, 'swapFree')).join('')}</div><button class="btn w" style="width:100%;margin-top:12px" data-a="capFree">그만두고 ${B.sp.name} 놓아주기</button>`);
};
ACT.swapFree = u => { const m = monOf(+u); if (!B || B.kept || !m || !freeOk(m)) return; const c = freeMon(m); toast(`${spOf(m).name} 안녕! +${c}코인`); ACT.capKeep(); };
const capFlee = () => { V.lockOv = false; closeOv(); B.phase = 'end'; B.out = 'win'; const mE = document.getElementById('mE'); if (mE) mE.innerHTML = MONS.draw(B.sp); anim('mE', 'faint'); toast(`${B.sp.name}${jo(B.sp.name, '이', '가')} 큐브에서 빠져나와 도망쳤다!`); setTimeout(endBattle, 800); };

// ── 장비 16종 (칸 4개 × 등급 4개). 강화 단계는 칸에 남아서 새 장비로 바꿔도 이어진다 ──
const GEAR = {
  w: { n: '무기', eff: '공격력', sign: '+', base: [4, 9, 15, 22], step: 1.5, names: ['나무 연필검', '은빛 자검', '황금 컴퍼스창', '무지개 파이검'], note: '보스전에서는 3분의 1만 통한다' },
  s: { n: '방패', eff: '받는 피해', sign: '−', base: [5, 10, 16, 24], step: 1.5, names: ['나무 지우개방패', '은빛 각도기방패', '황금 삼각자방패', '무지개 무한방패'], note: '틀렸을 때 덜 아프다' },
  b: { n: '신발', eff: '얻는 코인', sign: '+', base: [6, 14, 24, 36], step: 3, names: ['나무 나막신', '은빛 운동화', '황금 날개신', '무지개 별신발'], note: '좋은 신발일수록 빨리 걷는다' },
  c: { n: '부적', eff: '얻는 경험치', sign: '+', base: [5, 10, 18, 28], step: 2, names: ['나무 주사위', '은빛 계산기', '황금 공식집', '무지개 수정'], note: '몬스터와 모험가 모두에게' },
};
const GP = [120, 450, 1200, 2800], GLV = [1, 5, 10, 20], PLUS_MAX = 10;
const BOSSGEAR = ['w1', 's1', 'b1', 'c1', 'w2', 's2', 'b2', 'c2', 'w3'];   // 지역 보스를 처음 이기면
const f1 = v => String(Math.round(v * 10) / 10);
const gearName = id => GEAR[id[0]].names[+id[1]];
const gearPow = (q, tier, plus) => GEAR[q].base[tier] + GEAR[q].step * plus;
const gearVal = q => { const id = S.gear.eq[q]; return id ? gearPow(q, +id[1], S.gear.plus[q]) : 0; };
const effText = (q, v) => `${GEAR[q].eff} ${GEAR[q].sign}${f1(v)}%`;
const giveGear = id => { if (!id || S.gear.own.includes(id)) return null; S.gear.own.push(id); const q = id[0], e = S.gear.eq[q]; if (!e || +e[1] < +id[1]) S.gear.eq[q] = id; return id; };
const gearArt = (q, t, rot = 40) => {
  const c = GCOL[t], L = `stroke="${c.k}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"`;
  if (q === 'w') return `<g transform="rotate(${rot} 32 32)">` + [
    `<path d="M26 17L32 4l6 13z" fill="#fbe3c0" ${L}/><path d="M30 8.6L32 4l2 4.6z" fill="#3b3b4a"/><rect x="26" y="17" width="12" height="25" fill="#ffd45f" ${L}/><path d="M30 18v23M34 18v23" stroke="#d99a2b" stroke-width="1.4"/><rect x="28" y="46" width="8" height="11" rx="2" fill="${c.d}" ${L}/><rect x="19" y="41" width="26" height="6" rx="3" fill="${c.b}" ${L}/><rect x="27" y="56" width="10" height="5.4" rx="2.7" fill="#ff9db0" ${L}/>`,
    `<path d="M26 42V10l6-6 6 6v32z" fill="${c.b}" ${L}/><path d="M34.8 11v28" stroke="${c.l}" stroke-width="2.6" stroke-linecap="round"/><path d="M26 15h5M26 20h3.4M26 25h5M26 30h3.4M26 35h5" stroke="${c.k}" stroke-width="1.6"/><rect x="28.4" y="46" width="7.2" height="14" rx="3.4" fill="#8a5a2e" ${L}/><rect x="18" y="41" width="28" height="6" rx="3" fill="#6f8fd6" ${L}/><circle cx="32" cy="44" r="2.5" fill="#ff8fa3"/>`,
    `<rect x="29.8" y="28" width="4.6" height="33" rx="2.3" fill="#a86a30" ${L}/><path d="M30.6 29L19 9l3.4-6L33.6 25z" fill="${c.b}" ${L}/><path d="M33.4 29L45 9l-3.4-6L30.4 25z" fill="${c.d}" ${L}/><path d="M24 16Q32 10 40 16" fill="none" ${L}/><circle cx="32" cy="29" r="5.6" fill="${c.l}" ${L}/><circle cx="32" cy="29" r="1.8" fill="${c.k}"/><rect x="24.6" y="38" width="15" height="5" rx="2.5" fill="#ff8fa3" ${L}/>`,
    `<path d="M25 41V13L32 3l7 10v28z" fill="#ff9ac2"/><path d="M25 22h14v9.6H25z" fill="#ffe27a"/><path d="M25 31.4h14V41H25z" fill="#8fe0ff"/><path d="M32 9v29" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".85"/><path d="M25 41V13L32 3l7 10v28z" fill="none" ${L}/><rect x="29" y="44" width="6" height="15" rx="3" fill="#7f8cff" ${L}/><path d="M17 45Q18 41 23 41H48M25 42v7q0 3-3 4M39 42v7q0 4 4 4" fill="none" stroke="${c.k}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M17 45Q18 41 23 41H48M25 42v7q0 3-3 4M39 42v7q0 4 4 4" fill="none" stroke="#c9b6ff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="32" cy="60" r="3" fill="#ffe27a" ${L}/>`][t] + '</g>';
  if (q === 's') return [
    `<rect x="8" y="5" width="48" height="54" rx="17" fill="${c.b}" ${L}/><rect x="14" y="11" width="36" height="42" rx="11" fill="#ffb3c4" ${L}/><path d="M14 31h36v11q0 11-11 11H25q-11 0-11-11z" fill="#7fb2ff" ${L}/><path d="M15 37h34" stroke="#fff" stroke-width="3"/><path d="M21 18q3-2.6 8-2.6" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/>`,
    `<circle cx="32" cy="32" r="26" fill="${c.b}" ${L}/><circle cx="32" cy="32" r="18.5" fill="${c.l}" stroke="${c.d}" stroke-width="1.8"/>${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<path d="M${f1(32 + 24 * Math.cos(a))} ${f1(32 + 24 * Math.sin(a))}L${f1(32 + 20.4 * Math.cos(a))} ${f1(32 + 20.4 * Math.sin(a))}" stroke="${c.k}" stroke-width="1.8"/>`; }).join('')}<path d="M18 37a14 14 0 0 1 28 0z" fill="#8fc1ff" ${L}/><path d="M32 37l8-9" ${L}/><circle cx="32" cy="37" r="2.2" fill="${c.k}"/>`,
    `<path d="M7 9H57Q55 44 32 61Q9 44 7 9Z" fill="${c.b}" ${L}/><path d="M13 14h38" stroke="${c.l}" stroke-width="3" stroke-linecap="round"/><path d="M18 20H46L32 45Z" fill="#fffaf0" ${L}/><path d="M26.4 25h11.2L32 35.4z" fill="${c.d}" ${L}/>`,
    `<path d="M32 3L57 12Q58 43 32 61Q6 43 7 12Z" fill="#7f8cff" ${L}/><path d="M32 10L50.6 16.6Q51 40 32 53.4Q13 40 13.4 16.6Z" fill="#ff9ac2"/><path d="M32 17L45 21.6Q45 38 32 47Q19 38 19 21.6Z" fill="#fff0a8"/><path d="M32 31c-3-5-10-5-10 0s7 5 10 0c3-5 10-5 10 0s-7 5-10 0z" fill="none" ${L.replace('2.4', '3.2')}/>`][t];
  if (q === 'b') return [
    `<rect x="14" y="41" width="10" height="13" rx="2" fill="${c.d}" ${L}/><rect x="40" y="41" width="10" height="13" rx="2" fill="${c.d}" ${L}/><path d="M7 35Q20 26 40 31L57 37V43H7Z" fill="${c.b}" ${L}/><path d="M18 32Q27 17 40 31" fill="none" stroke="${c.k}" stroke-width="7.4" stroke-linecap="round"/><path d="M18 32Q27 17 40 31" fill="none" stroke="#ff8fa3" stroke-width="3.4" stroke-linecap="round"/>`,
    `<path d="M10 16H27Q28 28 38 31L52 35Q57 37 56 46H10Z" fill="${c.b}" ${L}/><path d="M15 41l8-13M22 42l7-11" stroke="#6f8fd6" stroke-width="3.4" stroke-linecap="round"/><path d="M27 23l7-4M31 28l7-5M36 32l6-5" stroke="#6f8fd6" stroke-width="2.8" stroke-linecap="round"/><path d="M8 45H57V51q0 4-4 4H12q-4 0-4-4z" fill="#fff" ${L}/>`,
    `<path d="M20 8H38V31L52 37Q57 40 56 48H20Z" fill="${c.b}" ${L}/><path d="M20 15h18" stroke="${c.l}" stroke-width="3.4"/><path d="M18 48H57V55H18Z" fill="${c.d}" ${L}/><path d="M22 18Q5 10 3 24Q9 23 10 27Q5 31 9 35Q15 33 22 36Z" fill="#fff" ${L}/><path d="M20 24q-7-4-11-2M20 30q-5-2-9 0" fill="none" stroke="${c.d}" stroke-width="1.8"/>`,
    `<path d="M10 14H28Q29 27 39 30L52 34Q57 36 56 44H10Z" fill="#ff9ac2" ${L}/><path d="M8 43H57V47.4H8z" fill="#ffe27a"/><path d="M8 47.4H57V52q0 4-4 4H12q-4 0-4-4z" fill="#7f8cff"/><path d="M8 43H57V52q0 4-4 4H12q-4 0-4-4z" fill="none" ${L}/><path d="M23 21l2.6 5.4 6 .8-4.4 4 1.2 5.8-5.4-3-5.4 3 1.2-5.8-4.4-4 6-.8z" fill="#fff0a8" ${L}/>`][t];
  const cord = `<path d="M18 4Q32 30 46 4" fill="none" stroke="${c.k}" stroke-width="3" stroke-linecap="round"/>`;
  return cord + [
    `<rect x="14" y="21" width="36" height="36" rx="10" fill="${c.b}" ${L}/><path d="M20 27q3-2.4 8-2.4" stroke="${c.l}" stroke-width="3" fill="none" stroke-linecap="round"/>${[[24, 32], [40, 32], [32, 39], [24, 47], [40, 47]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="${c.k}"/>`).join('')}`,
    `<rect x="15" y="17" width="34" height="42" rx="7" fill="${c.b}" ${L}/><rect x="20.4" y="22" width="23.2" height="9.6" rx="2.6" fill="#bff0d4" stroke="${c.k}" stroke-width="2"/><path d="M36 27h4.4" stroke="${c.k}" stroke-width="2" stroke-linecap="round"/>${[0, 1, 2].map(r => [0, 1, 2].map(x => `<rect x="${20.6 + x * 8.2}" y="${35 + r * 7}" width="6.2" height="5" rx="1.6" fill="${x === 2 ? '#ff8fa3' : '#fff'}" stroke="${c.k}" stroke-width="1.3"/>`).join('')).join('')}`,
    `<path d="M11 22Q22 17 32 23Q42 17 53 22V55Q42 50 32 56Q22 50 11 55Z" fill="${c.b}" ${L}/><path d="M15 25.4Q24 22 32 27Q40 22 49 25.4V50Q40 46.6 32 51Q24 46.6 15 50Z" fill="#fffaf0" stroke="${c.k}" stroke-width="1.8"/><path d="M32 27v24" stroke="${c.k}" stroke-width="1.8"/><path d="M20 34h7M23.5 30.5v7M20 43h7M37.6 31.6l5.6 5.6M43.2 31.6l-5.6 5.6M37 41.6h7M37 45h7" stroke="${c.d}" stroke-width="2.2" stroke-linecap="round"/>`,
    `<path d="M32 17L52 32L32 61L12 32Z" fill="#ff9ac2"/><path d="M12 32L32 17L52 32Z" fill="#ffe27a"/><path d="M23 32h18L32 61z" fill="#8fe0ff"/><path d="M41 32h11L32 61z" fill="#7f8cff"/><path d="M32 17L52 32L32 61L12 32ZM12 32h40M23 32l9 29 9-29M23 32l9-15 9 15" fill="none" ${L}/><path d="M18 27.4l8-6" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>`][t];
};
const gearSVG = (id, cls = '') => `<svg class="gs ${cls}" viewBox="0 0 64 64" aria-hidden="true">${gearArt(id[0], +id[1])}</svg>`;
const look = () => { const e = S.gear.eq, t = q => (e[q] ? +e[q][1] : null); return { job: S.hero.job, job2: S.hero.job2, w: t('w'), s: t('s'), b: t('b'), c: t('c') }; };

// ── 직업 ──
const JOBS = {
  sword: { n: ['검사', '빛의 검사'], c: '#ff6b5b', t: '몰아치는 연속 공격', p: ['야생 배틀에서 콤보가 2문제 연속부터 터진다 (원래 3문제)', '콤보 공격이 더 세진다 (1.6배 → 1.9배)'] },
  mage: { n: ['마법사', '대마법사'], c: '#7b6cf6', t: '차분한 마법', p: ['힌트를 봐도 스킬이 약해지지 않는다', '힌트 없이 맞히면 공격력 +20%'] },
  guard: { n: ['수호자', '대수호자'], c: '#3f8fe0', t: '든든한 방어', p: ['틀렸을 때 받는 피해 30% 감소', '맞힐 때마다 싸우는 몬스터 체력 6% 회복'] },
  scout: { n: ['탐험가', '대탐험가'], c: '#1fbf94', t: '잡고 모으기', p: ['포획 문제 1개 적게, 얻는 코인 +20%', '지역마다 보물상자 1개 더, 얻는 코인 +40%'] },
};
const jobIs = (j, t = 1) => S.hero.job === j && (t < 2 || !!S.hero.job2);
const jobName = () => (S.hero.job ? JOBS[S.hero.job].n[S.hero.job2 ? 1 : 0] : '');
const jobReady = () => (S.hero.lv >= 5 && !S.hero.job) || (S.hero.lv >= 15 && !!S.hero.job && !S.hero.job2);
// 능력 계산. 보스전은 '이해해야 통과'가 되도록 공격 보너스를 3분의 1만 준다
const atkUp = boss => { const v = gearVal('w') / 100 + (jobIs('mage', 2) && B && !B.hint ? 0.2 : 0); return boss ? v / 3 : v; };
const critMul = boss => { const v = jobIs('sword', 2) ? 0.4 : jobIs('sword') ? 0.1 : 0; return 1.5 + (boss ? v / 3 : v); };
const dmgCut = () => (1 - gearVal('s') / 100) * (jobIs('guard') ? 0.7 : 1);
const coinUp = n => Math.round(n * (1 + gearVal('b') / 100 + (jobIs('scout', 2) ? 0.4 : jobIs('scout') ? 0.2 : 0)));
const xpUp = n => Math.round(n * (1 + gearVal('c') / 100));
const heroXP = n => {
  const h = S.hero; if (h.lv >= 60) return;
  h.xp += xpUp(n);
  while (h.xp >= heroNeed(h.lv) && h.lv < 60) { h.xp -= heroNeed(h.lv); h.lv++; S.coins += 30; if (h.lv % 5 === 0) S.cube.s += 1; NOTE.push('hlv:' + h.lv); }
};
const heroLvHTML = lv => `<div class="win"><h3>모험가 레벨 업!</h3><div class="ava">${avatar(S.avatar, look())}</div><p style="font:24px var(--fd);margin:4px 0">Lv ${lv}</p><div class="gain">${ico('coin', '+30')}${lv % 5 ? '' : `<span class="pill">${cubeIco('s')}은 큐브 +1</span>`}</div>${lv === 5 ? '<p><b>전직 시험</b>을 볼 수 있다! 마을에서 <b>캐릭터</b>를 눌러 보자.</p>' : lv === 15 ? '<p><b>2차 전직 시험</b>이 열렸다! 마을에서 <b>캐릭터</b>를 눌러 도전하자.</p>' : ''}<button class="btn" style="width:100%" data-a="noteOk">좋아!</button></div>`;

// ════════ 문제 도전: 강화 · 전직 시험 · 보물상자 (배틀 화면의 문제 칸을 같이 쓴다) ════════
// z: { title, icon, msg, need: 맞힐 개수, lives: 기회, lvs: 난이도, k: 지역(없으면 열린 지역 전체), noHint, win, lose }
const startQuiz = z => {
  B = { kind: 'quiz', k: z.k ?? 0, sub: null, z, got: 0, lives: z.lives, team: [], act: 0, qn: 0, limit: 0, combo: 0, best: 0, right: 0, wrongN: 0, recent: [], phase: 'wait', inp: '', sel: [], hint: false, xp: 0, coins: 0, plan: null, t0: Date.now() };
  closeOv(); V = { s: 'battle' }; render(); setTimeout(() => { if (B && B.kind === 'quiz' && V.s === 'battle') nextQ(); }, 700);
};
const quizHTML = () => { const z = B.z; return `<div class="bt qz"><div class="arena" id="arena">${deco(B.k)}<div class="bbar"><button class="btn w s" data-a="run">그만하기</button><span class="t" id="btitle">${z.title}</span><span style="width:66px"></span></div><div class="zi" id="mE">${z.icon}</div><div class="pips" id="pips"></div></div>
  <div class="qwrap"><div class="qcard" id="qcard"><p style="font:18px var(--fd);text-align:center;margin-top:16px">${z.msg}</p></div><div id="ans"></div></div></div>`; };
const tryNeed = () => (B.kind === 'cap' ? B.need : B.z.need);
const pipsUpd = () => {
  const el = document.getElementById('pips'); if (!el || !B || (B.kind !== 'cap' && B.kind !== 'quiz')) return;
  const n = tryNeed(), full = B.kind === 'cap' ? 2 : B.z.lives;
  el.innerHTML = `<span class="pp">${Array.from({ length: n }, (_, i) => `<i class="${i < B.got ? 'on' : ''}"></i>`).join('')}</span><span class="hh2">${Array.from({ length: full }, (_, i) => (i < B.lives ? IC.heart : IC.heart0)).join('')}</span>`;
};
const quizSkill = () => {
  const cap = B.kind === 'cap', lvs = cap ? (starOf(B.sp) >= 3 ? [2, 3] : [1, 2]) : B.z.lvs, k0 = cap ? B.k : B.z.k;
  const ks = k0 !== null && k0 !== undefined ? [k0] : REF.map((_, k) => k).filter(unlocked), all = ks.flatMap(k => GEN.list(k));
  const some = all.filter(s => lvs.includes(s.lv)), list = some.length ? some : all;
  const w = list.map(s => { const st = S.stats[`${s.mid}-${s.sub}-${s.core}`] || { a: 0, c: 0 }; return (0.6 + 2.2 * (1 - (st.c + 1) / (st.a + 2)) + (st.a ? 0 : 0.3)) * (B.recent.includes(s.id) ? 0.12 : 1); });
  let r = Math.random() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < list.length; i++) { r -= w[i]; if (r <= 0) return list[i]; }
  return list[list.length - 1];
};
const tryResult = ok => {
  const n = tryNeed(), cap = B.kind === 'cap';
  if (ok) {
    B.got++; B.right++; const done = B.got >= n; sfx(done ? 'cap' : 'ok'); pipsUpd(); banner(done ? (cap ? '딸깍!' : '성공!') : `정답! ${B.got} / ${n}`);
    const c = document.querySelector('#mE svg'); if (c) { c.classList.remove('throw', 'wob'); void c.getBoundingClientRect(); c.classList.add('wob'); }
    setTimeout(() => { if (!B) return; if (!done) return nextQ(); B.phase = 'end'; if (cap) caught(); else B.z.win(); }, done ? 1300 : 950);
  } else {
    sfx('bad'); B.lives--; pipsUpd(); anim('mE', 'hitE');
    setTimeout(() => { if (B) feedback('tryNext'); }, 650);
  }
};
ACT.tryNext = () => { V.lockOv = false; closeOv(); if (!B) return; if (B.lives > 0) { toast(`기회가 ${B.lives}번 남았다`); return nextQ(); } if (B.kind === 'cap') capFlee(); else B.z.lose('miss'); };
ACT.tryQuit = () => { closeOv(); if (!B) return; B.phase = 'end'; if (B.kind === 'cap') capFlee(); else B.z.lose('quit'); };
const quizDone = cb => { V.lockOv = false; closeOv(); B = null; save(); nextEvo(() => nextNote(cb)); };
// 도전이 끝난 뒤 결과 창. 버튼마다 할 일을 함수로 받는다
const zEnd = (html, btns) => {
  V.lockOv = true; if (B) B.phase = 'end';
  ACT.zEnd = i => { const f = btns[+i][1]; quizDone(f); };
  openOv(`<div class="win">${html}<div class="row2">${btns.map(([t, , c], i) => `<button class="btn ${c || ''}" data-a="zEnd" data-v="${i}">${t}</button>`).join('')}</div></div>`);
};

// ── 강화 ──
const forgeCost = n => 20 + 15 * n, forgeNeed = n => (n < 3 ? 1 : n < 6 ? 2 : n < 9 ? 3 : 4), forgeLvs = n => (n < 3 ? [1, 2] : n < 6 ? [2] : [2, 3]), forgeLives = n => (n < 3 ? 1 : 2);
const anvil = id => `<svg viewBox="0 0 120 100" class="anv"><path d="M18 62H92Q104 62 110 54V74H78Q74 86 84 92H36Q46 86 42 74H30Q20 74 18 62Z" fill="#7f8aa6" stroke="#232742" stroke-width="3.4" stroke-linejoin="round"/><path d="M24 66H90" stroke="#aeb8cf" stroke-width="3" stroke-linecap="round"/><g transform="translate(30 6) scale(.95)">${gearArt(id[0], +id[1])}</g></svg>`;
ACT.forge = q => {
  const id = S.gear.eq[q]; if (!id) { toast('먼저 장비를 장착해 줘'); return; }
  const n = S.gear.plus[q], t = +id[1];
  if (n >= PLUS_MAX) { openOv(`<div class="big">${gearSVG(id, 'xl')}<h3>${gearName(id)} +${n}</h3></div><p style="text-align:center">가장 높은 단계까지 강화했다! ${effText(q, gearPow(q, t, n))}</p><button class="btn w" style="width:100%" data-a="closeOv">닫기</button>`); return; }
  const cost = forgeCost(n), need = forgeNeed(n);
  openOv(`<div class="big">${gearSVG(id, 'xl')}<h3>${gearName(id)} <span class="plus">+${n}</span> → <span class="plus up">+${n + 1}</span></h3></div>
    <dl class="kv"><dt>효과</dt><dd>${effText(q, gearPow(q, t, n))} → ${GEAR[q].sign}${f1(gearPow(q, t, n + 1))}%</dd><dt>강화 문제</dt><dd>${need}개 맞히기 (기회 ${forgeLives(n)}번)</dd><dt>비용</dt><dd>${cost}코인</dd></dl>
    <p class="muted" style="font-size:14px;margin:0">맞히면 반드시 성공한다. 틀려도 장비는 깨지거나 약해지지 않고, 코인 절반을 돌려받는다. 강화 단계는 새 ${GEAR[q].n}${jo(GEAR[q].n, '으로', '로')} 바꿔도 이어진다.</p>
    <div class="row2"><button class="btn w" data-a="closeOv">나중에</button><button class="btn" data-a="forgeGo" data-v="${q}" ${S.coins >= cost ? '' : 'disabled'}>${IC.coin}${cost} 강화하기</button></div>${S.coins >= cost ? '' : '<p class="err">코인이 모자라다. 몬스터를 잡거나 보물상자를 열어 보자.</p>'}`);
};
ACT.forgeGo = q => {
  const id = S.gear.eq[q], n = S.gear.plus[q], t = +id[1], cost = forgeCost(n); if (S.coins < cost || n >= PLUS_MAX) return;
  S.coins -= cost; save();
  const back = () => go('forge'), again = () => { go('forge'); ACT.forge(q); };
  startQuiz({ title: `${gearName(id)} +${n + 1} 강화`, icon: anvil(id), msg: `강화 문제 ${forgeNeed(n)}개를 맞히면 성공!`, need: forgeNeed(n), lives: forgeLives(n), lvs: forgeLvs(n), k: null,
    win: () => { S.gear.plus[q] = n + 1; heroXP(4); save(); sfx('win'); zEnd(`<h3>강화 성공!</h3><div class="pop">${gearSVG(id, 'xl glow')}</div><p style="font:22px var(--fd);margin:4px 0">${gearName(id)} <span class="plus up">+${n + 1}</span></p><p>${effText(q, gearPow(q, t, n + 1))}</p>`, n + 1 < PLUS_MAX ? [['그만하기', back, 'w'], ['또 강화하기', again]] : [['최고 단계 달성!', back]]); },
    lose: why => { const r = Math.floor(cost / 2); S.coins += r; zEnd(`<h3 class="sad" style="font-size:30px">아쉽다!</h3>${gearSVG(id, 'xl')}<p>${why === 'quit' ? '강화를 그만뒀다.' : '강화 문제를 다 맞히지 못했다.'} 장비는 그대로 <b>+${n}</b>이고, 코인 ${r}개를 돌려받았다.</p>`, [['돌아가기', back, 'w'], ['다시 도전', again]]); } });
};

// ── 장비 고르기 · 사기 ──
ACT.gear = id => {
  const q = id[0], t = +id[1], own = S.gear.own.includes(id), on = S.gear.eq[q] === id, n = S.gear.plus[q], bk = BOSSGEAR.indexOf(id), lvOk = S.hero.lv >= GLV[t];
  openOv(`<div class="big">${gearSVG(id, 'xl')}<h3>${gearName(id)}</h3><p class="muted" style="margin:0">${TIER[t]} 등급 ${GEAR[q].n}</p></div>
    <dl class="kv"><dt>효과</dt><dd>${effText(q, GEAR[q].base[t])}${n ? ` (지금 강화 +${n}이면 ${GEAR[q].sign}${f1(gearPow(q, t, n))}%)` : ''}</dd><dt>특징</dt><dd>${GEAR[q].note}</dd>${own ? '' : `<dt>얻는 법</dt><dd>상점 ${GP[t]}코인 (모험가 Lv ${GLV[t]}부터)${bk >= 0 ? `<br>${REG[bk].n} 보스 첫 격파 보상` : ''}</dd>`}</dl>
    <div class="row2"><button class="btn w" data-a="closeOv">닫기</button>${on ? `<button class="btn" data-a="toForge" data-v="${q}">${V.s === 'forge' ? '강화하기' : '대장간에서 강화'}</button>` : own ? `<button class="btn" data-a="gearOn" data-v="${id}">장착하기</button>` : `<button class="btn" data-a="gearBuy" data-v="${id}" ${lvOk && S.coins >= GP[t] ? '' : 'disabled'}>${lvOk ? `${IC.coin}${GP[t]} 사기` : `Lv ${GLV[t]}부터`}</button>`}</div>`);
};
ACT.gearOn = id => { S.gear.eq[id[0]] = id; save(); sfx('cap'); closeOv(); render(); toast(`${gearName(id)} 장착!`); };
ACT.gearBuy = id => { const t = +id[1]; if (S.gear.own.includes(id) || S.coins < GP[t] || S.hero.lv < GLV[t]) return; S.coins -= GP[t]; giveGear(id); save(); sfx('cap'); closeOv(); render(); toast(`${gearName(id)}${jo(gearName(id), '을', '를')} 샀다!`); };
const gearGrid = () => Object.keys(GEAR).map(q => `<div class="gsec"><div class="gt"><b>${GEAR[q].n}</b><small class="muted">${GEAR[q].eff} ${GEAR[q].sign}</small></div><div class="gg">${TIER.map((tn, t) => { const id = q + t, own = S.gear.own.includes(id), on = S.gear.eq[q] === id; return `<button data-a="gear" data-v="${id}" class="${on ? 'on' : own ? 'own' : ''}" aria-label="${gearName(id)}">${gearSVG(id)}<small>${on ? '장착 중' : own ? '있음' : `${IC.coin}${GP[t]}`}</small></button>`; }).join('')}</div></div>`).join('');

// ── 대장간 ──
const gearSlot = q => { const id = S.gear.eq[q], n = S.gear.plus[q]; return `<div class="gslot"><button class="gi" data-a="${id ? 'gear' : 'gearTab'}" data-v="${id || ''}" aria-label="${GEAR[q].n}">${id ? gearSVG(id) : `<svg class="gs dim" viewBox="0 0 64 64">${gearArt(q, 0)}</svg>`}</button><div class="t"><b>${id ? `${gearName(id)} <span class="plus">+${n}</span>` : `${GEAR[q].n} 없음`}</b><small class="muted">${id ? effText(q, gearVal(q)) : '상점, 보물상자, 보스에게서 얻는다'}</small></div>${id ? `<button class="btn s ${n >= PLUS_MAX || V.s !== 'forge' ? 'w' : ''}" data-a="toForge" data-v="${q}">${n >= PLUS_MAX ? '최고!' : V.s === 'forge' ? `${IC.coin}${forgeCost(n)} 강화` : '강화'}</button>` : `<button class="btn w s" data-a="gearTab">구하기</button>`}</div>`; };
ACT.toForge = q => { if (V.s !== 'forge') go('forge'); ACT.forge(q); };
SCR.forge = () => frame('forge', `<div class="pad"><h2 class="ttl">대장간</h2>${npcHead('forge', forgeTalk())}
  <div class="card">${Object.keys(GEAR).map(gearSlot).join('')}</div>
  <div class="card" style="padding:12px 14px;margin-top:14px"><b style="font:18px var(--fd)">강화하는 법</b><ul class="help" style="margin:6px 0 0;padding-left:20px;font-size:14px"><li>강화 문제를 다 맞히면 <b>반드시</b> 성공한다. 단계가 높을수록 문제가 많아진다.</li><li>틀려도 장비는 깨지거나 약해지지 않고, 코인 절반을 돌려받는다.</li><li>강화 단계는 칸에 남아서 새 장비로 바꿔도 이어진다.</li></ul></div>
  <button class="btn w" style="width:100%;margin-top:14px" data-a="gearTab">상점에서 장비 보기</button></div>`);

// ── 캐릭터 화면 ──
SCR.hero = () => {
  const h = S.hero, need = heroNeed(h.lv), J = h.job && JOBS[h.job];
  const jobCard = J ? `<div class="jobc" style="--jc:${J.c}"><b>${jobName()}</b><small>${J.t}</small><ul><li>${J.p[0]}</li><li class="${h.job2 ? '' : 'off'}">${J.p[1]}${h.job2 ? '' : ' <span class="badge">2차 전직</span>'}</li></ul><div class="jsk"><span class="si" style="--c:${J.c}">${SKILL.ICON[h.job]}</span><p><b>${SKILL.JOB[h.job].n}</b> 배틀 스킬. ${SKILL.JOB[h.job].t}</p></div>${h.job2 ? '' : h.lv >= 15 ? '<button class="btn" style="width:100%" data-a="job2">2차 전직 시험 보기</button>' : `<p class="muted" style="margin:0;font-size:14px">모험가 Lv 15에 2차 전직 시험이 열린다. (지금 Lv ${h.lv})</p>`}<button class="lnk" data-a="jobPick">다른 직업으로 바꾸기</button></div>`
    : `<div class="jobc" style="--jc:#9aa3bb"><b>아직 직업이 없다</b><small>${h.lv >= 5 ? '전직 시험을 볼 수 있다!' : `모험가 Lv 5에 전직 시험이 열린다. (지금 Lv ${h.lv})`}</small><button class="btn ${h.lv >= 5 ? '' : 'w'}" style="width:100%;margin-top:10px" data-a="jobPick">${h.lv >= 5 ? '전직하기' : '직업 미리 보기'}</button></div>`;
  return frame('hero', `<div class="pad"><div class="card hcard"><button class="ava" data-a="who" aria-label="모습 바꾸기">${avatar(S.avatar, look())}<span class="chg">모습 바꾸기</span></button><div class="t"><b class="nm">${esc(S.name)}</b><span class="badge g">Lv ${h.lv}</span>${J ? `<span class="badge" style="background:${J.c};color:#fff">${jobName()}</span>` : ''}
    <div class="xpbar"><i style="width:${Math.min(100, h.xp / need * 100)}%"></i></div><small class="muted">다음 레벨까지 ${need - h.xp} XP · 문제를 맞히면 오른다</small>
    <ul class="abl"><li>공격력 <b>+${f1(gearVal('w'))}%</b></li><li>받는 피해 <b>−${f1((1 - dmgCut()) * 100)}%</b></li><li>코인 <b>+${f1((coinUp(1000) / 10) - 100)}%</b></li><li>경험치 <b>+${f1(gearVal('c'))}%</b></li></ul></div></div>
    <h2 class="sec">직업</h2><div class="card">${jobCard}</div>
    <h2 class="sec">장비</h2><div class="card">${Object.keys(GEAR).map(gearSlot).join('')}</div>
    <button class="btn w" style="width:100%;margin-top:14px" data-a="lookTab">모습, 옷, 모자 꾸미기</button></div>`);
};
ACT.gearTab = () => go('shop', { tab: 'gear' });
ACT.lookTab = () => go('shop', { tab: 'look' });

// ── 전직 ──
const JCHG = 300;
ACT.jobPick = () => {
  const h = S.hero, can = h.lv >= 5;
  openOv(`<h3>${h.job ? '직업 바꾸기' : can ? '어떤 직업이 될까?' : '직업 미리 보기'}</h3>${h.job ? `<p class="muted" style="margin:0">${JCHG}코인을 내고 전직 시험을 다시 통과하면 바꿀 수 있다. ${h.job2 ? '2차 전직도 다시 해야 한다.' : ''}</p>` : ''}
    <div class="jobs">${Object.keys(JOBS).map(j => { const J = JOBS[j]; return `<button class="${h.job === j ? 'on' : ''}" style="--jc:${J.c}" data-a="jobAsk" data-v="${j}" ${h.job === j || !can ? 'disabled' : ''}><span class="ava">${avatar({ ...S.avatar, hat: 'none' }, { ...look(), job: j, job2: 0 })}</span><span class="t"><b>${J.n[0]}</b><small>${J.p[0]}</small><small>배틀 스킬 <b class="jn">${SKILL.JOB[j].n}</b>: ${SKILL.JOB[j].t}</small><small class="muted">2차 ${J.n[1]}: ${J.p[1]}</small></span></button>`; }).join('')}</div>
    <button class="btn w" style="width:100%;margin-top:12px" data-a="closeOv">닫기</button>`);
};
ACT.jobAsk = j => {
  const J = JOBS[j], chg = !!S.hero.job;
  openOv(`<h3>${J.n[0]} 전직 시험</h3><p>문제 <b>4개</b>를 맞히면 합격! 기회는 2번이고, 시험에서는 힌트를 볼 수 없다. 떨어져도 바로 다시 볼 수 있다.</p>${chg ? `<p>직업을 바꾸는 데 ${JCHG}코인이 든다. 합격했을 때만 낸다.</p>` : ''}<div class="row2"><button class="btn w" data-a="jobPick">다시 고르기</button><button class="btn" data-a="jobExam" data-v="${j}" ${chg && S.coins < JCHG ? 'disabled' : ''}>시험 보기</button></div>`);
};
const examIcon = (j, two) => `<div class="ava">${avatar({ ...S.avatar, hat: 'none' }, { ...look(), job: j, job2: two })}</div>`;
ACT.jobExam = j => {
  const J = JOBS[j], chg = !!S.hero.job;
  startQuiz({ title: `${J.n[0]} 전직 시험`, icon: examIcon(j, 0), msg: '4문제를 맞히면 합격!', need: 4, lives: 2, lvs: [1, 2], k: null, noHint: 1,
    win: () => { if (chg) S.coins -= JCHG; S.hero.job = j; S.hero.job2 = 0; save(); sfx('win'); zEnd(`<h3>전직 성공!</h3><div class="pop">${examIcon(j, 0)}</div><p style="font:22px var(--fd);margin:4px 0">이제부터 <b>${J.n[0]}</b>!</p><p>${J.p[0]}</p>`, [['멋지다!', () => go('hero')]]); },
    lose: () => zEnd(`<h3 class="sad" style="font-size:30px">다음에 꼭!</h3><p>전직 시험에 떨어졌다. 풀이를 떠올리며 다시 도전하자. 언제든 다시 볼 수 있다.</p>`, [['돌아가기', () => go('hero'), 'w'], ['다시 보기', () => ACT.jobExam(j)]]) });
};
ACT.job2 = () => {
  const j = S.hero.job, J = JOBS[j]; if (!J || S.hero.lv < 15 || S.hero.job2) return;
  openOv(`<h3>${J.n[1]} 2차 전직 시험</h3><p>조금 어려운 문제 <b>7개</b>를 맞히면 합격! 기회는 3번이고, 힌트는 볼 수 없다.</p><p class="muted">합격하면: ${J.p[1]}</p><div class="row2"><button class="btn w" data-a="closeOv">나중에</button><button class="btn" data-a="job2Go">시험 보기</button></div>`);
};
ACT.job2Go = () => {
  const j = S.hero.job, J = JOBS[j];
  startQuiz({ title: `${J.n[1]} 시험`, icon: examIcon(j, 1), msg: '7문제를 맞히면 합격!', need: 7, lives: 3, lvs: [2, 3], k: null, noHint: 1,
    win: () => { S.hero.job2 = 1; save(); sfx('win'); zEnd(`<h3>2차 전직!</h3><div class="pop">${examIcon(j, 1)}</div><p style="font:22px var(--fd);margin:4px 0"><b>${J.n[1]}</b>${jo(J.n[1], '이', '가')} 되었다!</p><p>${J.p[1]}</p>`, [['최고야!', () => go('hero')]]); },
    lose: () => zEnd(`<h3 class="sad" style="font-size:30px">거의 다 왔다!</h3><p>2차 전직 시험에 떨어졌다. 약한 소단원을 훈련하고 다시 도전하자.</p>`, [['돌아가기', () => go('hero'), 'w'], ['다시 보기', () => ACT.job2Go()]]) });
};

// ════════ 상점 ════════
SCR.shop = () => {
  const a = S.avatar, tab = V.tab || 'item', jelly = `<svg viewBox="0 0 24 24" width="64" height="64">${IC.jelly.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`;
  const item = (id, n, d, p, ic) => `<div class="card item">${ic}<b>${n}</b><small class="muted">${d}</small><button class="btn s" data-a="buy" data-v="${id}" ${S.coins >= p ? '' : 'disabled'}>${IC.coin}${p}</button></div>`;
  let body = '';
  if (tab === 'item') body = `<p class="muted" style="margin:0 0 10px">★이 많은 몬스터는 포획 문제가 많다. 좋은 큐브를 쓰면 문제가 줄어든다.</p><div class="shop">${item('w5', '나무 큐브 5개', '하나씩 사면 30코인', 130, cubeArt('w'))}${Object.keys(CUBES).map(t => item(t + '1', CUBES[t].n, CUBES[t].d, CUBES[t].p, cubeArt(t))).join('')}${item('jelly', '경험치 젤리', '몬스터 하나에게 120 XP', 80, jelly)}${S.bagN < BAG_MAX ? item('bag', '가방 4칸 늘리기', `지금 ${S.bagN}칸 → ${S.bagN + 4}칸`, bagCost(), bagArt) : ''}</div>`;
  if (tab === 'gear') body = `<p class="muted" style="margin:0 0 10px">장비를 누르면 효과를 볼 수 있다. 모험가 Lv ${GLV[1]}부터 은, Lv ${GLV[2]}부터 금, Lv ${GLV[3]}부터 무지개 장비를 살 수 있다.</p><div class="card" style="padding:4px 12px 10px">${gearGrid()}</div>`;
  if (tab === 'look') body = `<div class="card avbox">${avatar(a, look())}<div><b style="font:20px var(--fd)">${esc(S.name)}</b><p class="muted" style="margin:4px 0 0;font-size:14px">모습은 무료, 옷과 모자는 코인으로 산다. 모자를 '없음'으로 하면 직업 모자를 쓴다.</p></div></div>
    <div style="font:17px var(--fd)">모습</div>${whoGrid(a, 'whoSet')}
    ${a.dog ? '' : `<div style="font:17px var(--fd)">피부색</div><div class="sw">${SKIN.map((c, i) => `<button style="background:${c}" class="${a.skin === i ? 'on' : ''}" data-a="av" data-v="skin:${i}" aria-label="피부색 ${i + 1}"></button>`).join('')}</div>
    <div style="font:17px var(--fd)">머리색</div><div class="sw">${HAIR.map((c, i) => `<button style="background:${c}" class="${a.hair === i ? 'on' : ''}" data-a="av" data-v="hair:${i}" aria-label="머리색 ${i + 1}"></button>`).join('')}</div>`}
    <div style="font:17px var(--fd)">옷 색 <span class="muted" style="font-size:14px">(하나에 ${SHIRT_P}코인)</span></div><div class="sw">${SHIRT.map((c, i) => `<button style="background:${c}" class="${a.shirt === i ? 'on' : ''}" data-a="av" data-v="shirt:${i}" aria-label="옷 색 ${i + 1}${a.ownShirt.includes(i) ? '' : ' 잠김'}">${a.ownShirt.includes(i) ? '' : '<span style="font:12px var(--fd);color:' + (i === 6 ? '#fff' : '#232742') + '">' + SHIRT_P + '</span>'}</button>`).join('')}</div>
    <div style="font:17px var(--fd);margin-bottom:6px">모자</div><div class="hats">${HATS.map(h => `<button class="${a.hat === h.id ? 'on' : ''}" data-a="hat" data-v="${h.id}"><svg viewBox="0 -12 100 70">${hatSVG(h.id) || '<text x="50" y="30" text-anchor="middle" font-size="18" fill="#8a90a8">없음</text>'}</svg>${h.n}<br><small class="muted">${a.ownHat.includes(h.id) ? '가지고 있음' : IC.coin + h.p}</small></button>`).join('')}</div>`;
  return frame('shop', `<div class="pad"><h2 class="ttl">상점</h2>${npcHead('shop', shopTalk())}<div class="tabs">${[['item', '큐브'], ['gear', '장비'], ['look', '꾸미기']].map(([k, t]) => `<button class="${tab === k ? 'on' : ''}" data-a="stab" data-v="${k}">${t}</button>`).join('')}</div>${body}</div>`);
};
ACT.stab = t => { V.tab = t; render(); };
ACT.buy = id => {
  if (id === 'bag') return ACT.bagUp();
  const p = id === 'jelly' ? 80 : id === 'w5' ? 130 : CUBES[id[0]] ? CUBES[id[0]].p : 0; if (!p || S.coins < p) return;
  S.coins -= p; if (id === 'jelly') S.jelly += 1; else cubeAdd(id[0], +id[1]);
  save(); sfx('cap'); toast('샀다!'); const y = (app.querySelector('.scroll') || {}).scrollTop || 0; render(); const s = app.querySelector('.scroll'); if (s) s.scrollTop = y;
};

// 처음 마을에 온 사람, 예전부터 하던 사람에게 한 번만
const townTip = old => {
  const first = !S.tip.news; S.tip.news = S.tip.town = 1; save();
  openOv(`<h3>${old ? '마을이 생겼다!' : '마을에 온 걸 환영해!'}</h3><ul class="help"><li>화면을 <b>콕 누르거나</b> 방향 버튼으로 걸어 다닌다. 건물 문에 닿으면 안으로 들어간다. 아래 메뉴로 바로 가도 된다.</li><li><b>퀘스트 게시판</b>에서 오늘의 퀘스트를 받고, <b>던전 포탈</b>로 들어가 모험한다. 상점, 대장간, 치료실은 마을에서만 쓸 수 있다.</li><li>배틀에서 지면 몬스터가 다친다. <b>치료실</b>에서 틀린 문제를 단계별로 풀면 회복한다.</li>${old ? '<li><b>몬스터 가방</b>이 생겼다. 같은 몬스터도 또 데려올 수 있다. 던전마다 새 몬스터가 한 종씩 숨어 있다!</li>' : ''}${old && first ? '<li><b>캐릭터</b>: 모험가 레벨, 직업, 장비와 강화가 생겼다. 지금까지 맞힌 문제만큼 레벨이 올라 있고, 선물로 <b>은 큐브 2개</b>를 넣어 두었다.</li>' : ''}</ul><button class="btn" style="width:100%" data-a="closeOv">좋아!</button>`);
};

// ════════════════ 몬스터 가방 ════════════════
// 파티에 없는 몬스터가 한 칸씩 차지한다. 숙제·출석·보스 보상으로 온 특별한 친구는 꽉 차 있어도 들어오고, 놓아줄 수 없다.
const BAG_MAX = 48;
const bagMons = () => S.mons.filter(m => !S.party.includes(m.u));
const bagUsed = () => bagMons().length;
const bagFull = () => bagUsed() >= S.bagN;
const bagCost = () => 150 + 100 * Math.round((S.bagN - 12) / 4);
const freeOk = m => { const sp = spOf(m); return !sp.boss && sp.reg >= 0 && sp.reg <= 8 && !S.party.includes(m.u); };
const freeCoin = (sp, lv) => coinUp(starOf(sp) * 10 + lv);
const freeMon = m => { const c = freeCoin(spOf(m), m.lv); S.mons = S.mons.filter(x => x !== m); S.coins += c; save(); return c; };
const bagArt = '<svg viewBox="0 0 64 64" width="64" height="64"><path d="M22 20v-5q0-8 10-8t10 8v5" fill="none" stroke="#232742" stroke-width="4"/><rect x="9" y="17" width="46" height="41" rx="13" fill="#ff9f43" stroke="#232742" stroke-width="3.4"/><path d="M10 31Q32 45 54 31" fill="none" stroke="#232742" stroke-width="3"/><rect x="16" y="37" width="32" height="15" rx="5" fill="#ffc27d" stroke="#232742" stroke-width="3"/><rect x="26" y="31" width="12" height="11" rx="3.4" fill="#ffd23f" stroke="#232742" stroke-width="2.6"/></svg>';
const bagSort = L => { const k = { new: (a, b) => b.u - a.u, lv: (a, b) => b.lv - a.lv || b.u - a.u, star: (a, b) => starOf(spOf(b)) - starOf(spOf(a)) || b.lv - a.lv }[S.bagS] || (() => 0); return [...L].sort(k); };
const bagCell = (m, a = 'mon') => { const sp = spOf(m); return `<button data-a="${a}" data-v="${m.u}" aria-label="${sp.name} 레벨 ${m.lv}">${MONS.draw(sp)}<b>${sp.name}</b><small>Lv ${m.lv}${sp.boss || sp.reg < 0 || sp.reg > 8 ? '' : ` <i class="stars">★${starOf(sp)}</i>`}</small></button>`; };
const bagHTML = () => {
  const L = bagSort(bagMons()), n = Math.max(S.bagN, L.length), cost = bagCost();
  return `<div class="bagt"><span class="t"><b>${L.length}</b> / ${S.bagN}칸</span>${[['new', '잡은 순'], ['lv', '레벨'], ['star', '★']].map(([k, t]) => `<button class="${S.bagS === k ? 'on' : ''}" data-a="bagSortBy" data-v="${k}">${t}</button>`).join('')}</div>
    <div class="bagg">${L.map(m => bagCell(m)).join('')}${'<span class="emp"></span>'.repeat(n - L.length)}</div>
    ${S.bagN < BAG_MAX ? `<button class="btn w" style="width:100%;margin-top:14px" data-a="bagUp" ${S.coins >= cost ? '' : 'disabled'}>${IC.coin}${cost} · 4칸 늘리기</button>` : ''}<p class="muted" style="font-size:14px;margin:10px 0 0">파티 4마리가 차면 새로 잡은 몬스터가 여기로 온다. 몬스터를 누르면 파티에 넣거나 놓아줄 수 있다. 놓아줘도 도감에는 그대로 남는다.</p>`;
};
ACT.bagSortBy = k => { S.bagS = k; save(); render(); };
ACT.bagUp = () => {
  const c = bagCost(); if (S.coins < c || S.bagN >= BAG_MAX) return;
  S.coins -= c; S.bagN += 4; save(); sfx('cap'); toast(`가방이 ${S.bagN}칸이 되었다!`);
  const y = (app.querySelector('.scroll') || {}).scrollTop || 0; render(); const s = app.querySelector('.scroll'); if (s) s.scrollTop = y;
};
ACT.freeAsk = u => {
  const m = monOf(+u); if (!m || !freeOk(m)) return; const sp = spOf(m);
  openOv(`<div class="big">${MONS.draw(sp)}<h3>${sp.name}${jo(sp.name, '을', '를')} 놓아줄까?</h3></div><p style="text-align:center">Lv ${m.lv} ${sp.name}${jo(sp.name, '은', '는')} 던전으로 돌아가고 <b>${freeCoin(sp, m.lv)}코인</b>을 받는다. 되돌릴 수 없다.</p><div class="row2"><button class="btn w" data-a="closeOv">취소</button><button class="btn c" data-a="freeDo" data-v="${m.u}">놓아주기</button></div>`);
};
ACT.freeDo = u => { const m = monOf(+u); if (!m || !freeOk(m)) return; const c = freeMon(m); sfx('coin'); closeOv(); render(); toast(`${spOf(m).name} 안녕! +${c}코인`); };
// 파티가 꽉 찼을 때는 한 마리와 자리를 바꾼다
const partySwap = u => {
  const n = spOf(monOf(u)).name; V.swap = u;
  openOv(`<h3>누구와 바꿀까?</h3><p class="muted" style="margin:0 0 10px">파티는 4마리까지다. 고른 몬스터는 가방으로 가고 <b>${n}</b>${jo(n, '이', '가')} 파티에 들어온다.</p><div class="bagg">${S.party.map(x => bagCell(monOf(x), 'swapParty')).join('')}</div><button class="btn w" style="width:100%;margin-top:12px" data-a="closeOv">그만두기</button>`);
};
ACT.swapParty = v => { const i = S.party.indexOf(+v), m = monOf(V.swap); if (i < 0 || !m || S.party.includes(m.u)) return; S.party[i] = m.u; save(); closeOv(); render(); toast(`${spOf(m).name}${jo(spOf(m).name, '이', '가')} 파티에 들어왔다!`); };

// ════════════════ 치료실 ════════════════
// 틀린 문제는 모두 차트에 모인다(같은 유형은 가장 최근 것 하나만). 문제는 유형 번호 s와 씨앗 r로 기억해서 똑같이 다시 만든다.
// 배틀에서 지면 그 배틀에서 틀린 문제를 최대 2개 고쳐야 다시 싸울 수 있다(hurt).
// 고치는 순서: 단계 질문 → 원래 문제 → 숫자를 바꾼 문제를 혼자 풀기 = 완치.  차트 st: 0 고칠 문제, 1 완치, 2 선생님과 함께 보기
const HEAL_COIN = 25, HEAL_MAX = 2;
const BAND = '<svg class="bnd" viewBox="0 0 46 26"><g transform="rotate(-16 23 13)"><rect x="3" y="6" width="40" height="14" rx="7" fill="#ffd9b0" stroke="#232742" stroke-width="2.6"/><rect x="16" y="6" width="14" height="14" fill="#fff1dc" stroke="#232742" stroke-width="1.8"/><circle cx="9.5" cy="13" r="1.3" fill="#c98f52"/><circle cx="36.500" cy="13" r="1.3" fill="#c98f52"/><path d="M20 11h.01M26 11h.01M20 15.500h.01M26 15.500h.01" stroke="#c98f52" stroke-width="2.4" stroke-linecap="round"/></g></svg>';
const chartOpen = () => S.clinic.chart.filter(c => !c.st);
const hurtOn = () => !!S.clinic.hurt;
const chartOf = i => S.clinic.chart.find(c => c.i === i);
const healTag = c => { const [m, s, k] = c.tg.split('-'); return { m: +m, s, k: +k }; };
const coreName = c => { const t = healTag(c), s = REF[t.m].subs.find(x => x.code === t.s), k = s && s.cores.find(x => x[0] === t.k); return (k ? k[1] : s ? s.title : '').replace(/;\s*/g, ' · '); };
const healSkill = c => { const sk = GEN.SK.find(x => x.id === c.s); if (sk && tagOf(sk) === c.tg) return sk; const t = healTag(c), L = GEN.list(t.m, t.s), K = L.filter(x => x.core === t.k); return (K.length ? K : L)[0]; };
const clinicTrim = (C, a = 24, b = 24) => { const keep = new Set(C.hurt ? C.hurt.ids : []); let o = 0, d = 0; return C.chart.filter(c => keep.has(c.i) || (c.st ? d++ < b : o++ < a)); };
// 저장한 기록을 불러올 때: 예전 기록이면 최근에 틀린 유형으로 차트를 채우고, 빠진 문제 글은 씨앗으로 다시 만든다
const clinicFix = (o, first) => {
  try {
    const C = o.clinic;
    if (first && o.started) for (const tg of [...new Set(o.wrong.map(w => w.tg))].slice(0, 5).reverse()) {
      const [m, s, k] = tg.split('-'), L = GEN.list(+m, s).filter(x => x.core === +k); if (!L.length) continue;
      C.chart.unshift({ i: ++C.no, s: pick(L).id, r: R(1, 999999999), tg, y: '', t: Date.now(), st: 0, n: 0, b: [] });
    }
    C.chart = C.chart.filter(c => c && /^[0-8]-0\d-\d+$/.test(c.tg) && healSkill(c));
    C.chart.forEach(c => { const sk = healSkill(c); c.s = sk.id; c.b = Array.isArray(c.b) ? c.b : []; if (!c.q) c.q = plain(GEN.make(sk, +c.r || 1).q).slice(0, 180); });
    if (C.hurt) { C.hurt.ids = C.hurt.ids.filter(i => C.chart.some(c => c.i === i && !c.st)); if (!C.hurt.ids.length) C.hurt = null; }
  } catch (e) { o.clinic = fresh().clinic; }
};
const clinicAdd = p => {
  const C = S.clinic, at = C.chart.findIndex(c => !c.st && c.s === p.sid);
  const e = { i: ++C.no, s: p.sid, r: p.seed, tg: tagOf(p), q: plain(p.q).slice(0, 180), y: yourAns().slice(0, 40), t: Date.now(), st: 0, n: 0, b: [] };
  if (at >= 0) { const [o] = C.chart.splice(at, 1); if (C.hurt) C.hurt.ids = C.hurt.ids.map(i => (i === o.i ? e.i : i)); if (B.miss) B.miss = B.miss.filter(i => i !== o.i); }
  C.chart.unshift(e); C.chart = clinicTrim(C); (B.miss = B.miss || []).unshift(e.i);
};
const hurtBy = b => { const ids = (b.miss || []).filter(i => chartOf(i)).slice(0, HEAL_MAX); if (ids.length) S.clinic.hurt = { ids, t: Date.now() }; };
const patients = () => S.party.map(u => `<span class="pt">${MONS.draw(spOf(monOf(u)))}${hurtOn() ? BAND : ''}</span>`).join('');
// 다친 채로 던전이나 배틀에 가려 하면 치료실로 안내한다
const needCure = () => {
  if (!hurtOn()) return false;
  openOv(`<h3>몬스터들이 다쳤다!</h3><div class="pts">${patients()}</div><p>치료실에서 틀린 문제를 단계별로 고치면 다시 싸울 수 있다.</p><div class="row2"><button class="btn w" data-a="closeOv">나중에</button><button class="btn m" data-a="nav" data-v="clinic">치료실로 가기</button></div>`);
  return true;
};

// ── 치료실 화면 ──
const qTxt = s => esc(s).replace(/\^(-?\d+|[a-z])/g, '<sup>$1</sup>');
const chTag = c => { const t = healTag(c); return `<span class="badge">${REF[t.m].code} · ${subTitle(t.m, t.s)}</span>`; };
SCR.clinic = () => {
  const C = S.clinic, h = C.hurt, ids = h ? h.ids : [], open = chartOpen().filter(c => !ids.includes(c.i)), show = V.more ? open : open.slice(0, 5), done = C.chart.filter(c => c.st === 1), help = C.chart.filter(c => c.st === 2);
  const line = c => `${chTag(c)}<p>${qTxt(c.q)}</p>${c.y ? `<small class="muted">내가 쓴 답: ${esc(c.y)}</small>` : ''}`;
  const left = ids.map(chartOf).filter(c => c && !c.st);
  return frame('clinic', `<div class="pad"><h2 class="ttl">치료실</h2>${npcHead('clinic', clinicTalk())}
    <div class="card ward ${h ? 'h' : ''}"><div class="pts">${patients()}</div>${h ? `<p style="text-align:center"><b>몬스터들이 다쳤다.</b> 아래 문제 ${left.length}개를 고치면 모두 회복한다.</p><button class="btn m" style="width:100%;margin-bottom:14px" data-a="healAll">치료 시작</button>${left.map(c => `<div class="chq">${line(c)}</div>`).join('')}` : '<p style="text-align:center"><b>모두 건강하다!</b></p>'}</div>
    <h2 class="sec">치료실 차트 <span class="muted" style="font-size:16px">고칠 문제 ${open.length}개</span></h2>
    ${open.length ? `<p class="muted" style="margin:0 0 10px;font-size:14px">틀린 문제가 여기에 모인다. 스스로 고치면 하나에 <b>${HEAL_COIN}코인</b>!</p>${show.map(c => `<div class="card chr"><div class="t">${line(c)}</div><button class="btn s" data-a="healOne" data-v="${c.i}">고치기</button></div>`).join('')}${open.length > show.length ? `<button class="btn w s" style="width:100%" data-a="healMore">${open.length - show.length}개 더 보기</button>` : ''}` : '<div class="card" style="padding:14px"><p style="margin:0">고칠 문제가 없다. 배틀에서 틀린 문제가 생기면 여기에 모인다.</p></div>'}
    ${help.length ? `<h2 class="sec">선생님과 함께 볼 유형</h2><div class="card chl">${help.slice(0, 8).map(c => `<div><span class="badge r">같이 보기</span> ${esc(coreName(c))}</div>`).join('')}</div>` : ''}
    ${done.length ? `<h2 class="sec">완치한 유형 <span class="muted" style="font-size:16px">지금까지 ${C.cured}개</span></h2><div class="card chl">${done.slice(0, 8).map(c => `<div><span class="badge g">완치</span> ${esc(coreName(c))}</div>`).join('')}</div>` : ''}
    <div class="card" style="padding:12px 14px;margin-top:16px"><b style="font:18px var(--fd)">어떻게 고칠까?</b><ol class="help" style="margin:6px 0 0;padding-left:20px;font-size:14px"><li>무엇부터 할지 정하고, 작은 질문을 한 단계씩 푼다.</li><li>틀렸던 문제의 답을 다시 구한다.</li><li>비슷한 새 문제를 혼자 풀면 <b>완치!</b></li></ol></div></div>`);
};
ACT.healMore = () => { V.more = 1; render(); };
ACT.healAll = () => { const h = S.clinic.hurt; if (h) startHeal(h.ids.filter(i => { const c = chartOf(i); return c && !c.st; }), 1); };
ACT.healOne = i => { if (chartOf(+i)) startHeal([+i], 0); };

// ── 고치기 ──
const startHeal = (ids, need) => {
  if (!ids.length) { S.clinic.hurt = null; save(); return go('clinic'); }
  B = { kind: 'heal', ids, need, at: 0, team: [], act: 0, k: 0, recent: [], phase: 'wait', inp: '', sel: [], hint: false, limit: 0, qn: 0, combo: 0, best: 0, right: 0, wrongN: 0, xp: 0, coins: 0, t0: Date.now() };
  closeOv(); V = { s: 'battle' }; healLoad(); render(); healShow();
};
const healLoad = () => { B.c = chartOf(B.ids[B.at]); healSet(GEN.make(healSkill(B.c), B.c.r), 1); };
const healIdea = p => {   // 치료실 첫 질문: 어떤 뜻을 쓰는 문제인지. 보기는 같은 단원의 다른 뜻 문장
  const c = ideaOf(p); if (!c) return []; const ch = shuffle([c, ...shuffle(p.idea.slice(1)).slice(0, 2).map(i => IDEA.by[i])]);
  return [{ type: 'choice', q: '어떤 뜻을 쓰는 문제지?', ch: ch.map(x => x.mean), a: ch.indexOf(c), ex: ideaTxt(c.how), hint: '', idea0: c.id }];
};
const healSet = (p, org) => { Object.assign(B, { org: p, first: org, k: p.mid, st: [...(org ? healIdea(p) : []), ...p.steps()], si: 0, done: [] }); B.mode = B.st.length ? 'step' : 'final'; };
const healHTML = () => `<div class="bt hl"><div class="hlb"><button class="btn w s" data-a="run">그만하기</button><b id="btitle"></b><span class="hdots" id="hdots"></span></div>
  <div class="hlt"><span class="ava">${avatar({ ...NPCS[2].a, n: '간호사' })}</span><p class="bub" id="hsay"></p><span class="pt">${MONS.draw(spOf(leader()))}${B.need ? BAND : ''}</span></div>
  <div class="qwrap"><div class="qcard" id="qcard"></div><div id="hstep"></div><div id="ans"></div></div></div>`;
const healSay = t => { const e = document.getElementById('hsay'); if (e) { e.innerHTML = `<span>${t}</span>`; e.classList.remove('in'); void e.offsetWidth; e.classList.add('in'); } };
const healShow = () => {
  const m = B.mode, p = B.p = m === 'step' ? B.st[B.si] : B.org;
  Object.assign(B, { inp: '', sel: [], hint: false, tries: 0, phase: 'q', t0: Date.now() });
  document.getElementById('btitle').textContent = B.ids.length > 1 ? `치료 ${B.at + 1} / ${B.ids.length}` : '문제 고치기';
  const tot = B.st.length + 2, now = m === 'step' ? B.si : m === 'final' ? B.st.length : tot - 1;
  document.getElementById('hdots').innerHTML = Array.from({ length: tot }, (_, i) => `<i class="${i < now ? 'on' : i === now ? 'now' : ''}"></i>`).join('');
  healSay(m === 'solo' ? '비슷한 새 문제야. 이번에는 혼자 풀어 보자!' : m === 'final' ? '좋아! 이제 문제의 답을 구해 보자.' : B.si === 0 ? (B.first ? '틀려도 괜찮아. 한 단계씩 같이 풀어 보자.' : '이 문제도 단계로 나눠서 풀어 보자.') : pick(['잘했어! 다음 단계야.', '그렇지! 다음은?', '좋아, 한 걸음 더!']));
  const st = document.getElementById('hstep');
  st.innerHTML = m === 'solo' ? '' : `<div class="hs"><b class="sn">${m === 'step' ? `${B.si + 1}단계` : '마지막'}</b><div>${m === 'step' ? p.q : '위 문제의 답은?'}</div></div><div id="hintbox"></div>`;
  const hb = m === 'step' ? '' : `<button class="btn w s" data-a="hint">${IC.bulb}${m === 'solo' ? '단계로' : '힌트'}</button>`;
  document.getElementById('ans').innerHTML = ansArea(p, hb); updDisp(); healCard();
};
// 위쪽 카드: 원래 문제와 지금까지 푼 단계
const healCard = () => {
  const p = B.org, el = document.getElementById('qcard'), t = healTag(B.c), solo = B.mode === 'solo';
  const ops = !solo && B.mode !== 'final' && p.ch && !p.ch.some(c => c.includes('<svg')) ? `<ol class="ops">${p.ch.map(c => `<li>${c}</li>`).join('')}</ol>` : '';
  el.innerHTML = solo ? `<div class="tag"><span class="badge">${REF[t.m].code} · ${t.s} ${subTitle(t.m, t.s)}</span><span class="badge g">맞히면 완치!</span></div><div>${p.q}</div>`
    : `<div class="orgq"><small>${B.first ? '틀렸던 문제' : '방금 문제'}</small><div>${p.q}</div>${ops}${B.first && B.c.y ? `<small class="muted">내가 쓴 답: ${esc(B.c.y)}</small>` : ''}</div>${B.done.map((d, i) => `<div class="hd ${d.ok ? '' : 'x'}"><i>${i + 1}</i><div><span class="muted">${d.q}</span> <b>${d.a}</b><p>${d.ex}</p></div></div>`).join('')}`;
  el.classList.toggle('fin', B.mode === 'final'); el.scrollTop = B.mode === 'step' && B.done.length ? el.scrollHeight : 0;
};
const healResult = (ok, note) => {
  const p = B.p, isCh = p.type === 'choice' || p.type === 'multi', bs = document.querySelectorAll('.chs button[data-a="ch"]');
  const mark = right => bs.forEach((b, j) => { const r = (p.type === 'choice' ? [p.a] : p.a).includes(j); if (r && right) b.classList.add('right'); else if (B.sel.includes(j) && !r) b.classList.add('wrong'); });
  if (B.mode === 'solo') return healSolo(ok, note, isCh && mark);
  if (ok) { sfx('ok'); if (isCh) mark(true); if (note) toast(note); healSay(pick(['맞았어!', '정확해!', '바로 그거야!'])); setTimeout(() => { if (B && B.kind === 'heal') healNext(); }, 700); return; }
  sfx('bad');
  if (!B.tries) {   // 한 번은 다시 생각할 기회
    B.tries = 1; if (p.idea0) { ideaRec(p.idea0).h++; save(); } if (p.type === 'choice') mark(false); healSay(p.type === 'multi' ? '빠졌거나 잘못 고른 것이 있어. 하나씩 다시 살펴보자.' : '괜찮아. 천천히 한 번 더 생각해 보자!');
    const d = document.getElementById('disp'); if (d) { d.classList.remove('bad'); void d.offsetWidth; d.classList.add('bad'); }
    setTimeout(() => { if (!B || B.kind !== 'heal') return; B.phase = 'q'; B.inp = ''; B.sel = []; bs.forEach(b => { if (b.classList.contains('wrong')) b.disabled = true; b.classList.remove('on'); }); updDisp(); }, 600); return;
  }
  B.tries = 2; if (isCh) mark(true); if (B.first && B.c.b.length < 3) B.c.b.push(plain(B.mode === 'step' ? p.q : '마지막 답 구하기').slice(0, 46)); save();
  healSay('여기가 어려웠구나. 까닭을 읽어 보자.'); B.phase = 'read';
  setTimeout(() => {
    if (!B || B.kind !== 'heal') return; const st = document.getElementById('hstep'), an = document.getElementById('ans'); if (!st || !an) return;
    st.innerHTML = `<div class="hs"><b class="sn">${B.mode === 'step' ? `${B.si + 1}단계` : '마지막'}</b><div>${B.mode === 'step' ? p.q : '위 문제의 답은?'}</div></div><div class="hans">정답 <b>${ansHTML(p)}</b><p>${p.ex}</p></div>`;
    an.innerHTML = '<div style="padding:4px 10px 14px"><button class="btn" style="width:100%" data-a="healGo">알겠어, 다음!</button></div>';
  }, 800);
};
ACT.healGo = () => { if (B && B.phase === 'read') healNext(); };
const healNext = () => {
  B.done.push({ q: B.mode === 'step' ? B.p.q : '답', a: ansHTML(B.p), ex: B.p.ex, ok: B.tries < 2 });
  if (B.mode === 'step') { if (++B.si >= B.st.length) B.mode = 'final'; return healShow(); }
  V.lockOv = true;
  openOv(`<div class="fb"><h3>${B.tries < 2 ? '문제를 고쳤다!' : '풀이를 정리하자'}</h3><div class="ans">정답 <b>${ansHTML(B.org)}</b></div><div class="ex">${B.org.ex}</div><p style="margin:12px 0 0">이제 <b>비슷한 새 문제</b>를 혼자 풀면 완치다!</p><button class="btn" style="width:100%;margin-top:12px" data-a="healSoloGo">혼자 풀어 보기</button></div>`);
};
// 같은 유형에서 원래 문제와 가장 닮은(숫자만 다른) 문제를 고른다
const healTwin = (sk, org) => {
  const norm = h => plain(h).replace(/[−-]?\d+(?:\.\d+)?/g, '#'), grams = s => { const g = {}; for (let i = 0; i < s.length - 1; i++) { const k = s.slice(i, i + 2); g[k] = (g[k] || 0) + 1; } return g; };
  const full = p => p.q + (p.ch ? ' ' + p.type : ''), A = norm(full(org)), ga = grams(A), q0 = plain(org.q), a0 = plain(ansHTML(org)); let best = null;
  for (let i = 0; i < 60; i++) {
    const p = GEN.make(sk), t = norm(full(p)); if (plain(p.q) === q0) continue;
    const gb = grams(t); let c = 0; for (const k in gb) c += Math.min(gb[k], ga[k] || 0);
    const sc = 2 * c / Math.max(1, A.length + t.length - 2) - (p.type !== org.type ? 0.3 : 0) - (!p.ch && plain(ansHTML(p)) === a0 ? 0.1 : 0);
    if (!best || sc > best.sc) best = { sc, p }; if (sc > 0.985) break;
  }
  return best ? best.p : GEN.make(sk);
};
ACT.healSoloGo = () => { V.lockOv = false; closeOv(); if (!B || B.kind !== 'heal') return; const k = B.st.length; healSet(healTwin(healSkill(B.c), B.org), 0); B.mode = 'solo'; B.st.length = k; healShow(); };
const healHint = () => {
  if (B.mode === 'solo') { healSet(B.org, 0); healShow(); return; }   // 혼자 풀기 어려우면 단계로
  B.hint = true; S.tot.hints++; const hb = document.getElementById('hintbox'); if (hb) hb.innerHTML = `<div class="hintbox" style="margin:0 12px 6px">${IC.bulb} ${B.p.hint}</div>`;
};
const healSolo = (ok, note, mark) => {
  const p = B.p, c = B.c; record(p, ok);   // 혼자 푼 문제만 기록에 남긴다
  if (ok) {
    sfx('heal'); if (mark) mark(true); if (note) toast(note);
    c.st = 1; c.d = Date.now(); S.clinic.cured++; questProg('heal', 1); const coin = B.need ? 0 : HEAL_COIN; S.coins += coin; save(); healSay('완벽해! 혼자 힘으로 해냈어.');
    setTimeout(() => { if (!B || B.kind !== 'heal') return; V.lockOv = true;
      openOv(`<div class="win"><h3>완치!</h3><div class="pop heart">${IC.clinic}</div><p style="font:19px var(--fd);margin:4px 0">${esc(coreName(c))}</p><p>틀렸던 유형을 혼자 힘으로 풀었다!</p>${coin ? `<div class="gain">${ico('coin', '+' + coin)}</div>` : ''}<button class="btn" style="width:100%;margin-top:10px" data-a="healDone">${B.at + 1 < B.ids.length ? '다음 문제 고치기' : '좋아!'}</button></div>`); }, 900);
    return;
  }
  sfx('bad'); if (mark) mark(false); c.n++; const last = c.n >= 2; if (last) { c.st = 2; c.d = Date.now(); } save();
  setTimeout(() => { if (!B || B.kind !== 'heal') return; V.lockOv = true;
    openOv(last ? `<div class="fb"><h3>여기까지 정말 잘했어!</h3><div class="ans">정답 <b>${ansHTML(p)}</b></div><div class="ex">${p.ex}</div><p style="margin:12px 0 0">이 유형은 선생님과 함께 보면 더 쉽다. 선생님 화면에 표시해 두었다.</p><button class="btn" style="width:100%;margin-top:12px" data-a="healDone">알겠어!</button></div>`
      : `<div class="win"><h3 class="sad" style="font-size:30px">거의 다 왔어!</h3><p>어디서 막혔는지 이 문제도 단계로 나눠서 풀어 보자.</p><button class="btn" style="width:100%;margin-top:10px" data-a="healAgain">단계로 풀기</button></div>`); }, 700);
};
ACT.healAgain = () => { V.lockOv = false; closeOv(); if (!B || B.kind !== 'heal') return; healSet(B.org, 0); healShow(); };
ACT.healDone = () => {
  V.lockOv = false; closeOv(); if (!B || B.kind !== 'heal') return;
  const C = S.clinic, need = B.need, all = C.hurt && C.hurt.ids.every(i => (chartOf(i) || { st: 1 }).st);
  if (all) C.hurt = null; save();
  if (++B.at < B.ids.length) { healLoad(); render(); healShow(); return; }
  quizDone(() => {
    go('clinic'); if (!need) { toast(chartOpen().length ? `고칠 문제가 ${chartOpen().length}개 남았다` : '차트를 모두 비웠다! 정말 대단해!'); return; }
    if (!hurtOn()) { sfx('heal'); openOv(`<div class="win"><h3>모두 회복했다!</h3><div class="pts ok">${patients()}</div><p>몬스터들이 다시 힘이 났다. 이제 던전에 갈 수 있다!</p><div class="row2"><button class="btn w" data-a="closeOv">치료실에 있기</button><button class="btn" data-a="portal">던전 포탈로</button></div></div>`); }
  });
};
const healQuitAsk = () => openOv(`<h3>치료를 멈출까?</h3><p>완치한 문제는 그대로 남고, 지금 고치던 문제는 처음부터 다시 한다.</p><div class="row2"><button class="btn w" data-a="closeOv">계속하기</button><button class="btn c" data-a="healQuit">멈추기</button></div>`);
ACT.healQuit = () => quizDone(() => go('clinic'));

// ── 선생님 화면 · 보고서 ──
const clinicTeach = () => {
  const C = S.clinic, o = chartOpen(), d1 = C.chart.filter(c => c.st === 1), d2 = C.chart.filter(c => c.st === 2), md = t => { const d = new Date(t); return `${d.getMonth() + 1}/${d.getDate()}`; };
  const row = (c, b, cls) => { const t = healTag(c); return `<div class="wr"><div class="meta"><span class="badge ${cls}">${b}</span> ${md(c.d || c.t)} · ${REF[t.m].code} ${t.s} 핵심 ${String(t.k).padStart(2, '0')} ${esc(coreName(c))}</div>${qTxt(c.q)}${c.y ? `<br><span style="color:var(--cor)">입력: ${esc(c.y)}</span>` : ''}${c.b.length ? `<br><b>막힌 단계:</b> ${c.b.map(esc).join(' / ')}` : ''}</div>`; };
  return `<h3>치료실</h3><div class="card" style="padding:4px 12px"><p style="margin:8px 0">고칠 문제 <b>${o.length}</b> · 완치 <b>${C.cured}</b> · 도움 필요 <b>${d2.length}</b></p>${C.hurt ? `<div class="row2" style="margin:0 0 10px"><button class="btn w s" data-a="healFree">다친 몬스터 바로 회복시키기</button></div>` : ''}
    ${[...d2.slice(0, 8).map(c => row(c, '도움 필요', 'r')), ...d1.slice(0, 6).map(c => row(c, '완치', 'g')), ...o.slice(0, 6).map(c => row(c, '고칠 문제', ''))].join('') || '<p class="muted">아직 치료실 기록이 없다.</p>'}
    <p class="muted" style="font-size:13px">틀린 문제를 단계 질문으로 고친 뒤 비슷한 새 문제를 혼자 풀면 완치. 혼자 풀기를 2번 틀리면 '도움 필요'로 남는다.</p></div>`;
};
ACT.healFree = () => { S.clinic.hurt = null; save(); render(); toast('몬스터들이 회복했다'); };
const clinicLines = since => {
  const C = S.clinic, L = C.chart.filter(c => (c.d || c.t) >= since), n = k => L.filter(c => c.st === k).length; if (!L.length) return [];
  return ['', `[치료실] 완치 ${n(1)} · 도움 필요 ${n(2)} · 고칠 문제 ${n(0)}`, ...L.filter(c => c.st === 2).concat(L.filter(c => c.st !== 2 && c.b.length)).slice(0, 8).map(c => { const t = healTag(c); return `- ${['고칠 문제', '완치', '도움 필요'][c.st]} | ${REF[t.m].code} ${t.s} 핵심${String(t.k).padStart(2, '0')} ${coreName(c)}${c.b.length ? ` | 막힌 단계: ${c.b.join(' / ')}` : ''}`; })];
};

// ════════════════ 개념 비석 ════════════════
// 개념마다 왜 나왔을까 → 무슨 뜻일까 → 그래서 어떻게 풀까 → 어디에 쓸까. 글과 그림은 idea.js에 있고, 여기는 화면과 기록이다.
// S.idea[개념]: t 되살린 때, p 예상이 맞았는지, m 뜻 빈칸을 틀린 횟수, y 풀이를 틀린 횟수(처음 볼 때만), h 치료실에서 뜻을 헷갈린 횟수
const IDEA_COIN = 20, IDEA_LOCK = 1;                               // LOCK 1: 비석을 모두 되살려야 보스 문이 열린다
const ISTEP = ['왜', '뜻', '풀이', '쓰임'];
const ideaRec = id => S.idea[id] || (S.idea[id] = { t: 0, m: 0, y: 0, h: 0 });
const ideaGot = id => !!(S.idea[id] && S.idea[id].t);
const ideaLeft = k => IDEA.of(k).filter(c => !ideaGot(c.id));
const ideaDone = k => IDEA.of(k).length - ideaLeft(k).length;
const gateShut = k => !!IDEA_LOCK && !S.boss[k] && ideaLeft(k).length > 0;
const ideaOf = p => (p && p.idea ? IDEA.by[p.idea[0]] : null);
const meanBar = c => (c ? `<div class="mn" style="--c:${c.c}"><i>뜻</i><span>${c.mean}</span></div>` : '');
const stoneSVG = (c, ok) => `<svg viewBox="0 0 56 66"><ellipse cx="28" cy="61" rx="25" ry="4.5" fill="#232742" opacity=".16"/><rect x="5" y="50" width="46" height="11" rx="4" fill="${ok ? '#a9b4d0' : '#949db6'}" stroke="#232742" stroke-width="2.8"/><path d="M10 51V23Q10 4 28 4Q46 4 46 23V51Z" fill="${ok ? '#e6ebf8' : '#b7bfd3'}" stroke="#232742" stroke-width="2.8" stroke-linejoin="round"/>${ok ? `<path d="M17 42h22M20 47h16" stroke="${c.c}" stroke-width="2.6" stroke-linecap="round"/><circle cx="28" cy="24" r="12.5" fill="${c.c}" stroke="#232742" stroke-width="2.4"/><path d="M15 21Q16 11 24 9" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>` : '<path d="M17 43h7M31 43h8M20 48h5" stroke="#8a93ad" stroke-width="2.6" stroke-linecap="round"/><path d="M40 13l-6 7 5 5-4 8M12 34l6 2 1 6" fill="none" stroke="#6f7894" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="26" cy="25" r="11" fill="#8a93ad"/>'}<text x="${ok ? 28 : 26}" y="${ok ? 30.5 : 31}" font-size="18" text-anchor="middle" fill="#fff">${c.no}</text></svg>`;

ACT.ideaGo = id => { const from = V.s === 'idea' ? V.back : V.s === 'field' ? 'field' : 'mons'; go('idea', { id, back: from, st: 0, ...ideaClean() }); };
const ideaClean = () => ({ done: 0, sel: [], off: [], msg: '', tries: 0, help: 0, words: null });
SCR.idea = () => { const c = IDEA.by[V.id]; return `<div class="idt"><button class="btn w s" data-a="ideaOut">${IC.back} 나가기</button><b>개념 비석</b><span class="ist" id="ist"></span></div>
  <div class="ids">${deco(c.m, 400, 170)}<div class="slab" id="slab" style="--c:${c.c}"></div></div><div class="scroll idw" id="idw"><div class="idc" id="idc"></div></div><div class="idf" id="idf"></div>`; };
AFTER.idea = () => ideaPaint(1);
const ideaTxt = s => IDEA.show(esc(s).replace(/&quot;/g, '"'));
const ideaRows = (c, on, why) => `<div class="rws" style="--c:${c.c}">${[why || ideaTxt(`${c.why[0]} ${c.why[1]} ${c.why[4]}`), `<b>${c.mean}</b>`, ideaTxt(c.how), ideaTxt(c.use)].map((t, i) => (on.includes(i) ? `<div><i>${ISTEP[i]}</i><p>${t}</p></div>` : '')).join('')}</div>`;
const ideaChips = c => `<span class="ius">${c.use.split(', ').map(t => `<i>${ideaTxt(t)}</i>`).join('')}</span>`;
// 수직선에서 자리를 눌러 답하는 칸
const ideaTapHTML = D => {
  const n = D.hi - D.lo + 1, d = V.done, L = IDEA.nl(D.lo, D.hi, { pad: 8 + 324 / (2 * n), y: 76, arcs: d ? D.arcs || [] : [], pts: D.given || [], more: d ? D.more : undefined });
  const bt = Array.from({ length: n }, (_, i) => { const v = D.lo + i, on = V.sel.includes(v), r = d && D.a.includes(v); return `<button data-a="ideaTap" data-v="${v}" class="${r ? 'right' : on ? 'on' : (D.given || []).some(g => g[0] === v) ? 'giv' : ''}" aria-label="${MK.N(v)}" aria-pressed="${on}" ${d ? 'disabled' : ''}><i></i></button>`; }).join('');
  return `<div class="tnl">${IDEA.svg(110, L.s, '수직선')}<div class="tb" style="grid-template-columns:repeat(${n},1fr)">${bt}</div></div>`;
};
const ideaPaint = top => {
  const c = IDEA.by[V.id], st = V.st, d = V.done, D = c.do, el = i => document.getElementById(i), w = c.why, say = (t, k = '') => (t ? `<p class="irs ${k}">${ideaTxt(t)}</p>` : '');
  el('ist').innerHTML = ISTEP.map((t, i) => `<i class="${i < st || (i === st && d) ? 'on' : i === st ? 'now' : ''}">${t}</i>`).join('');
  const bk = st === 1 && !d ? '<span class="bk">?</span>' : `<em class="${st === 1 ? 'new' : ''}">${c.blank}</em>`;
  el('slab').innerHTML = `<b><i>${c.no}</i>${c.n}</b>${st === 0 ? '<p class="er" aria-label="글이 지워진 비석"><i></i><i></i></p>' : `<p>${c.mean.replace(c.blank, bk)}</p>`}`;
  const opt = (L, cls, right) => `<div class="chs ${cls}">${L.map((t, i) => `<button data-a="ideaPick" data-v="${i}" class="${d && right.includes(i) ? 'right' : V.off.includes(i) ? 'wrong' : V.sel.includes(i) ? 'on' : ''}" ${d || V.off.includes(i) ? 'disabled' : ''}>${ideaTxt(t)}</button>`).join('')}</div>`;
  let h = '', f = '';
  if (st === 0) {
    const hit = V.sel[0] === w[3];
    h = `<h3>왜 나왔을까?</h3><p class="sit">${ideaTxt(w[0])} <b>${ideaTxt(w[1])}</b></p>${c.pic(d)}${opt(w[2], 'two', [w[3]])}${d ? say((hit ? '맞아요! ' : '예상과 달랐죠? ') + w[4], 'ok') : ''}`;
    f = d ? '그래서 무슨 뜻일까?' : '';
    if (!d) f = '<p>먼저 예상해 보세요. 틀려도 괜찮아요!</p>';
  } else if (st === 1) {
    V.words = V.words || shuffle([c.blank, ...c.alt]);
    h = `<h3>무슨 뜻일까?</h3>${c.pic(1)}${d ? '<p class="irs ok">비석의 글이 되살아났어요! 소리 내어 한 번 읽어 보세요.</p>' : `<p class="sit"><b>비석의 빈칸에 들어갈 말은?</b></p>${opt(V.words, 'tri', [])}${say(V.msg)}`}`;
    f = d ? '이 뜻으로 풀어 보자' : '<p>그림에서 답을 찾을 수 있어요.</p>';
  } else if (st === 2) {
    h = `<h3>그래서 어떻게 풀까?</h3><p class="sit"><b>${ideaTxt(D.q)}</b></p>${D.t === 'nl' ? ideaTapHTML(D) : opt(D.o, 'tri', D.a)}${d ? say((V.help ? '같이 볼까요? ' : '') + D.ok, 'ok') + `<div class="ihow"><small>그래서 이렇게 풀어요</small>${ideaTxt(c.how)}</div>` : say(V.msg)}`;
    f = d ? '어디에 쓸까?' : V.sel.length ? '확인' : `<p>${D.t === 'nl' ? (D.multi ? '맞는 자리를 모두 누르고 확인!' : '자리를 누르고 확인!') : '맞는 것을 모두 고르고 확인!'}</p>`;
  } else {
    h = `<h3>어디에 쓸까?</h3><p class="sit">이 뜻을 이런 곳에서 다시 만나요.</p>${ideaChips(c)}<p class="re1">한눈에 다시 보기</p>${ideaRows(c, [0, 1, 2], ideaTxt(`${c.why[1]} ${c.why[4]}`))}`;
    f = ideaGot(c.id) ? '다 봤어!' : '개념 카드 받기';
  }
  el('idc').innerHTML = h; el('idf').innerHTML = f.startsWith('<p>') ? f : `<button class="btn" data-a="${st === 2 && !d ? 'ideaOk' : 'ideaNext'}">${f}</button>`;
  const sc = el('idw'); if (top) sc.scrollTop = 0; else if (d || V.msg) { const m = el('idc').querySelector('.irs'); if (m && m.getBoundingClientRect().bottom > sc.getBoundingClientRect().bottom) sc.scrollTop = sc.scrollHeight; }
};
ACT.ideaPick = i => {
  if (V.done) return; i = +i; const c = IDEA.by[V.id], r = ideaRec(c.id), first = !r.t;
  if (V.st === 0) { V.sel = [i]; V.done = 1; if (first) r.p = +(i === c.why[3]); sfx(i === c.why[3] ? 'ok' : 'coin'); save(); return ideaPaint(); }
  if (V.st === 1) {
    if (V.words[i] === c.blank) { V.done = 1; V.msg = ''; sfx('cap'); } else { V.off.push(i); V.msg = c.tip; if (first) r.m++; save(); sfx('bad'); }
    return ideaPaint();
  }
  V.msg = ''; V.sel = V.sel.includes(i) ? V.sel.filter(x => x !== i) : c.do.multi ? [...V.sel, i] : [i]; ideaPaint();
};
ACT.ideaTap = v => { if (V.done) return; v = +v; V.msg = ''; V.sel = V.sel.includes(v) ? V.sel.filter(x => x !== v) : IDEA.by[V.id].do.multi ? [...V.sel, v] : [v]; ideaPaint(); };
ACT.ideaOk = () => {
  const c = IDEA.by[V.id], D = c.do, r = ideaRec(c.id), v = [...V.sel].sort((a, b) => a - b); if (V.done || !v.length) return;
  if (v.join() === [...D.a].sort((a, b) => a - b).join()) { V.done = 1; V.msg = ''; sfx('ok'); return ideaPaint(); }
  if (!r.t) { r.y++; save(); } sfx('bad'); V.msg = D.no(v);
  if (++V.tries >= 3) { V.done = V.help = 1; V.msg = ''; } ideaPaint();
};
ACT.ideaNext = () => { if (V.st === 3) return ideaEnd(); if (!V.done) return; Object.assign(V, ideaClean(), { st: V.st + 1 }); if (V.st === 3) V.done = 1; ideaPaint(1); };
const ideaLeave = () => { const b = V.back; if (b === 'field' && F && !F.town) return go('field', { k: F.k }); go('mons', { tab: 'idea' }); };
ACT.ideaOut = () => { if (V.st === 3) return ideaEnd(); if (!V.st && !V.done) return ideaLeave(); openOv('<h3>비석을 그만 볼까?</h3><p>지금 나가면 이 비석은 처음부터 다시 본다. 1분이면 끝난다!</p><div class="row2"><button class="btn w" data-a="ideaQuit">나가기</button><button class="btn" data-a="closeOv">계속 보기</button></div>'); };
ACT.ideaQuit = () => ideaLeave();
const ideaEnd = () => {
  const c = IDEA.by[V.id], r = ideaRec(c.id), k = c.m, back = V.back; if (r.t) return ideaLeave();
  r.t = Date.now(); S.coins += IDEA_COIN; heroXP(8); save(); sfx('win'); const n = ideaLeft(k).length, open = !n && !!IDEA_LOCK && !S.boss[k];
  V.lockOv = true; ACT.ideaGet = () => quizDone(() => { V.back = back; ideaLeave(); });
  openOv(`<div class="win"><h3>${n ? '개념 카드!' : '비석 완성!'}</h3><div class="icg one">${ideaMini(c)}</div><p>${n ? `되살린 비석 <b>${ideaDone(k)} / ${IDEA.of(k).length}</b>` : open ? '모든 비석의 글이 되살아났다. <b>보스 문이 열렸다!</b>' : '모든 비석의 글이 되살아났다!'}</p><div class="gain">${ico('coin', '+' + IDEA_COIN)}</div><button class="btn" style="width:100%" data-a="ideaGet">좋아!</button></div>`);
};
// ── 개념 카드: 앞면은 실마리만, 뒤집으면 왜·뜻·풀이·쓰임 ──
const ideaGly = t => `<span class="gly"><span>${t}</span></span>`;
const ideaMini = c => { const ok = ideaGot(c.id); return `<button class="icm ${ok ? '' : 'un'}" style="--c:${c.c}" data-a="ideaCard" data-v="${c.id}"><i>${c.no}</i>${ideaGly(ok ? c.g : '?')}<b>${c.n}</b></button>`; };
const ideaBack = c => `<div class="icb" style="--c:${c.c}"><h4><i>${c.no}</i>${c.n}</h4>${c.pic(1)}${ideaRows(c, [0, 1, 2, 3])}</div>`;
ACT.ideaCard = id => {
  const c = IDEA.by[id]; if (V.s === 'idea') return; if (!ideaGot(id) && V.s !== 'teach') { toast(`${REG[c.m].n}의 비석을 되살리면 받는다!`); return; }
  if (V.s === 'teach') return ACT.ideaFlip(id);
  openOv(`<div class="icf" style="--c:${c.c}"><i>${c.no}</i>${ideaGly(c.g)}<b>${c.n}</b><p>${c.cue}</p></div><p style="text-align:center;margin:12px 0 0">뜻을 <b>소리 내어 말해 보고</b> 뒤집어 보자.</p><div class="row2"><button class="btn w" data-a="closeOv">닫기</button><button class="btn" data-a="ideaFlip" data-v="${id}">뒤집기</button></div>`);
};
ACT.ideaFlip = id => { const c = IDEA.by[id]; sfx('tap'); openOv(`${ideaBack(c)}<div class="row2">${V.s === 'teach' ? '' : `<button class="btn w" data-a="ideaGo" data-v="${id}">처음부터 보기</button>`}<button class="btn" data-a="closeOv">닫기</button></div>`); const s = ov.querySelector('.icb'); if (s) s.classList.add('flip'); };
const ideaTab = () => {
  const ks = [...new Set(IDEA.L.map(c => c.m))];
  return `<p class="muted" style="margin:0 0 10px">던전의 <b>비석</b>을 되살리면 받는 개념 카드. 카드를 누르고 뜻을 말해 보자.</p>${ks.map(k => `<h2 class="sec" style="margin-top:4px">${REF[k].code} ${REF[k].title} <span class="muted" style="font-size:16px">${ideaDone(k)} / ${IDEA.of(k).length}</span></h2><div class="icg">${IDEA.of(k).map(ideaMini).join('')}</div>`).join('')}`;
};
// ── 보스 문과 비석 ──
const stoneRow = k => `<div class="strow">${IDEA.of(k).map(c => `<span>${stoneSVG(c, ideaGot(c.id))}<small>${c.sn || c.n}</small></span>`).join('')}</div>`;
const gateAsk = k => { const n = ideaLeft(k).length; openOv(`<h3>보스 문이 잠겨 있다</h3>${stoneRow(k)}<p>던전의 비석 가운데 <b>${n}개</b>는 아직 글이 지워진 채다. 글을 모두 되살리면 문이 열린다!</p>${V.s === 'field' ? '<button class="btn" style="width:100%" data-a="closeOv">비석 찾으러 가기</button>' : '<div class="row2"><button class="btn w" data-a="closeOv">다음에</button><button class="btn m" data-a="fieldGo">던전 입장</button></div>'}`); };
// ── 선생님 화면 · 기록 코드 ──
const ideaBad = c => { const r = S.idea[c.id]; return r ? r.m + r.h : 0; };
const ideaNote = c => { const r = S.idea[c.id]; return r ? [r.m && `뜻 빈칸 ${r.m}번 틀림`, r.y && `풀이 ${r.y}번 틀림`, r.h && `치료실에서 뜻 ${r.h}번 헷갈림`, r.b && `보스의 개념 공격 ${r.b + (r.g || 0)}번 가운데 ${r.b}번 틀림`].filter(Boolean).join(' · ') : ''; };
const ideaTeach = () => `<h3>개념</h3><div class="card" style="padding:4px 12px">${IDEA.L.map(c => { const r = S.idea[c.id], ok = ideaGot(c.id), n = ideaNote(c); return `<div class="tog itc"><span><i class="ino" style="--c:${c.c}">${c.no}</i><b>${c.n}</b> ${ideaBad(c) ? '<span class="badge r">뜻 헷갈림</span>' : ok ? '<span class="badge g">되살림</span>' : ''}<br><small class="muted">${ok ? `${mdw(ymd(new Date(r.t)))}에 봄` : '아직 안 봄'}${n ? ' · ' + n : ''}</small></span><button class="btn w s" data-a="ideaCard" data-v="${c.id}">카드</button></div>`; }).join('')}<p class="muted" style="font-size:13px">'${REF[2].title}' 던전의 비석에서 왜 나왔는지, 뜻, 풀이, 쓰임을 차례로 본다. 뜻을 헷갈린 개념은 다음 수업에서 먼저 같이 보면 좋다.</p></div>`;
const ideaLines = () => { const L = IDEA.L.filter(c => S.idea[c.id]); if (!L.length) return []; const w = L.filter(c => ideaNote(c)); return ['', `[개념] 되살린 비석 ${IDEA.L.filter(c => ideaGot(c.id)).length} / ${IDEA.L.length}`, ...w.map(c => `- ${c.n} | ${ideaNote(c)}`)]; };

// ════════════════ 걸어 다니는 필드 ════════════════
// 지역마다 정해진 지도(같은 씨앗 → 같은 지도) 위에 몬스터·코인·보물상자를 놓는다. 위치는 저장하지 않고, 오늘 연 상자와 주운 코인 수만 저장한다.
const TS = 48, FW = 15, FH = 17;                                   // 한 칸 48px, 지도 15×17칸
const T_G = 0, T_PATH = 1, T_TALL = 2, T_OBS = 3, T_POOL = 4, T_DECO = 5;
const THEME = [
  { g: '#a9e283', g2: '#97d670', p: '#f2e3b3', p2: '#cfb77a', t: '#5fbf5f', t2: '#2f8f3f', w: '#74c9f7', w2: '#3f97d6', o: ['tree'], c: ['#63ca70', '#a3eaa0', '#8a5a2e'], d: 'flower' },
  { g: '#b9ecd6', g2: '#a3e0c6', p: '#e8dfbd', p2: '#bda97a', t: '#4fc09a', t2: '#1f8264', w: '#7bd0f5', w2: '#3f97d6', o: ['pine', 'rock'], c: ['#3fae86', '#8fe0c2', '#7a5230'], d: 'flower' },
  { g: '#f1f9fe', g2: '#dfeef8', p: '#d5e6f1', p2: '#a9c8dc', t: '#b9def2', t2: '#74aed2', w: '#bdeefc', w2: '#6fc0e6', o: ['snowpine', 'snowpine', 'rock'], c: ['#4f9ec0', '#9ad2ea', '#7a5a44'], d: 'snow' },
  { g: '#dda88b', g2: '#cf9576', p: '#a8735f', p2: '#754a39', t: '#f29a5c', t2: '#b8481f', w: '#ff8f3f', w2: '#d9481c', o: ['lava', 'rock'], c: ['#6d4a44', '#94695f', '#ffb35c'], d: 'ember' },
  { g: '#949ddf', g2: '#858fd4', p: '#c1c8f4', p2: '#6a74c2', t: '#6a76d0', t2: '#3a4596', w: '#5361c4', w2: '#2d3788', o: ['crystal', 'crystal', 'rock'], c: ['#8fd8ff', '#d2f1ff', '#6a74c2'], d: 'shroom' },
  { g: '#f7e8b3', g2: '#eedb98', p: '#e6ca83', p2: '#b8923f', t: '#dcb852', t2: '#9a7320', w: '#93dbef', w2: '#4da8c8', o: ['pillar', 'pillar', 'tree'], c: ['#d8b24a', '#f2dc94', '#8a5a2e'], d: 'rune' },
  { g: '#f8e9bf', g2: '#efdba6', p: '#dfbb83', p2: '#a67f48', t: '#abcd70', t2: '#6b9138', w: '#60b4f4', w2: '#2b7fd0', o: ['palm', 'palm', 'barrel'], c: ['#5cc46a', '#a6e88f', '#a8743c'], d: 'shell' },
  { g: '#c9f2c4', g2: '#b4e8b1', p: '#fff7d9', p2: '#d9c888', t: '#86d690', t2: '#429a55', w: '#d8f1ff', w2: '#8fcdf5', o: ['cloud'], c: ['#ffffff', '#d8ecfa', '#a07a55'], d: 'flower' },
  { g: '#d3dbff', g2: '#c1cbf9', p: '#f4f6ff', p2: '#97a5e4', t: '#93a2f3', t2: '#4a5fd0', w: '#768aec', w2: '#3a50c0', o: ['block', 'crystal'], c: ['#aab8ff', '#e3e8ff', '#6f83ea'], d: 'rune' },
  { g: '#bfe89a', g2: '#b1de8b', p: '#f5e6c6', p2: '#cfb488', t: '#6fc76a', t2: '#5aa24f', w: '#74c9f7', w2: '#3f97d6', o: ['tree'], c: ['#63ca70', '#a3eaa0', '#8a5a2e'], d: 'flower' }];   // 9: 마을
const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

// ── 지도 만들기 ──
const makeMap = k => {
  const r = rng(4242 + k * 131), ri = (a, b) => a + Math.floor(r() * (b - a + 1)), start = [7, FH - 2], gate = [7, 1];
  const m = Array.from({ length: FH }, (_, y) => Array.from({ length: FW }, (_, x) => (x < 1 || y < 1 || x > FW - 2 || y > FH - 2 ? T_OBS : T_G)));
  const put = (x, y, t, only) => { if (x > 0 && y > 0 && x < FW - 1 && y < FH - 1 && (only === undefined || m[y][x] === only)) m[y][x] = t; };
  let x = 7; const row = {};
  for (let y = FH - 2; y >= 1; y--) {
    put(x, y, T_PATH); row[y] = x;
    if (y % 3 === 0 && y > 2 && y < FH - 3) { const nx = y <= 3 ? 7 : ri(3, 11); while (x !== nx) { x += Math.sign(nx - x); put(x, y, T_PATH); } }
  }
  for (const [y, to] of [[ri(10, 11), 2], [ri(7, 8), 12], [ri(4, 5), 2]]) for (let q = row[y]; q !== to; q += Math.sign(to - q)) put(q, y, T_PATH);   // 옆길
  const blob = (cx, cy, rx, ry, t) => { for (let y = 1; y < FH - 1; y++) for (let q = 1; q < FW - 1; q++) if (((q - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 + (r() - 0.5) * 0.3) put(q, y, t, T_G); };
  blob(ri(3, 4), ri(7, 8), 2, 1.3, T_POOL); blob(ri(10, 11), ri(12, 13), 2, 1.4, T_POOL);
  for (const [cx, cy] of [[ri(2, 4), ri(13, 14)], [ri(11, 12), ri(9, 10)], [ri(6, 8), ri(10, 11)], [ri(10, 12), ri(3, 5)], [ri(3, 5), ri(2, 3)], [ri(11, 12), 15]]) blob(cx, cy, 2.3, 1.7, T_TALL);
  for (let y = 1; y < FH - 1; y++) for (let q = 1; q < FW - 1; q++) if (m[y][q] === T_G) {
    const near = Object.values(DIRS).some(([a, b]) => m[y + b][q + a] === T_PATH), v = r();
    if (!near && v < 0.2) m[y][q] = T_OBS; else if (v > 0.8) m[y][q] = T_DECO;
  }
  const ok = (q, y) => m[y] && m[y][q] !== undefined && m[y][q] !== T_OBS && m[y][q] !== T_POOL;
  const reach = block => { const seen = new Set([start.join()]), Q = [start]; while (Q.length) { const [a, b] = Q.shift(); for (const [dx, dy] of Object.values(DIRS)) { const n = [a + dx, b + dy], key = n.join(); if (ok(...n) && !seen.has(key) && !(block && block.has(key))) { seen.add(key); Q.push(n); } } } return seen; };
  let seen = reach();
  for (let y = 1; y < FH - 1; y++) for (let q = 1; q < FW - 1; q++) if (ok(q, y) && !seen.has(q + ',' + y)) m[y][q] = T_OBS;
  // 보물상자 자리 4곳: 네 귀퉁이에서 길과 가장 먼 칸. 막아도 다른 칸이 끊기지 않는 곳만
  const chests = [], blk = new Set();
  for (const [x0, x1, y0, y1] of [[1, 5, 1, 7], [9, 13, 1, 7], [1, 5, 9, 14], [9, 13, 9, 14]]) {
    let best = null;
    for (let y = y0; y <= y1; y++) for (let q = x0; q <= x1; q++) {
      if (!ok(q, y) || m[y][q] === T_PATH) continue;
      let d = 9; for (let yy = 1; yy < FH - 1; yy++) for (let xx = 1; xx < FW - 1; xx++) if (m[yy][xx] === T_PATH) d = Math.min(d, Math.abs(xx - q) + Math.abs(yy - y));
      const sc = d + r() * 0.5; if (best && sc <= best[0]) continue;
      const b2 = new Set(blk); b2.add(q + ',' + y); if (reach(b2).size !== seen.size - b2.size) continue;
      best = [sc, q, y];
    }
    if (best) { chests.push([best[1], best[2]]); blk.add(best[1] + ',' + best[2]); if (m[best[2]][best[1]] === T_TALL) m[best[2]][best[1]] = T_G; }
  }
  const stones = stoneSpots(k, m, ok, reach, seen, start, gate, blk);
  m[FH - 1][start[0]] = T_PATH;   // 맨 아래 칸: 마을로 돌아가는 포탈
  return { m, ok, w: FW, h: FH, start, gate, chests, stones, sp: { [gate.join()]: { t: 'gate' }, [start[0] + ',' + (FH - 1)]: { t: 'home' } }, cells: [...seen].map(s => s.split(',').map(Number)).filter(([a, b]) => ok(a, b)) };
};

// 개념 비석 자리: 마을 쪽에서 보스 문까지 가는 큰길을 똑같이 나누어, 길 바로 옆 칸에 개념 차례대로. 지도를 끊지 않는 칸만
const stoneSpots = (k, m, ok, reach, seen, start, gate, blk) => {
  const n = IDEA.of(k).length, out = []; if (!n) return out;
  const from = { [start.join()]: null }, Q = [start]; while (Q.length) { const [x, y] = Q.shift(); for (const [dx, dy] of Object.values(DIRS)) { const a = x + dx, b = y + dy, key = a + ',' + b; if (key in from || !m[b] || m[b][a] !== T_PATH) continue; from[key] = x + ',' + y; Q.push([a, b]); } }
  const way = []; for (let c = gate.join(); c; c = from[c]) way.unshift(c.split(',').map(Number));
  for (let i = 0; i < n; i++) {
    const at = 2 + Math.round((way.length - 5) * i / (n - 1)); let hit = null;
    for (let d = 0; d < 6 && !hit; d++) for (const j of d ? [at - d, at + d] : [at]) {
      const c = way[j]; if (!c || hit) continue;
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const x = c[0] + dx, y = c[1] + dy, key = x + ',' + y; if (hit || !ok(x, y) || m[y][x] === T_PATH || blk.has(key) || (x === gate[0] && y <= 2) || out.some(o => Math.abs(o[0] - x) + Math.abs(o[1] - y) < 2)) continue;
        const b2 = new Set(blk); b2.add(key); if (reach(b2).size === seen.size - b2.size) hit = [x, y];
      }
    }
    if (hit) { out.push(hit); blk.add(hit.join()); m[hit[1]][hit[0]] = T_G; }
  }
  return out;
};

// ── 지도 그리기 (캔버스 두 장: 바닥, 그리고 나무 윗부분처럼 캐릭터를 가리는 것) ──
const FINK = '#2b3050';
const MAPC = {};
const mapCanvas = k => {
  if (MAPC[k]) return MAPC[k];
  for (const o in MAPC) { for (const c of [MAPC[o].base, MAPC[o].over]) c.width = c.height = 0; delete MAPC[o]; }   // 폰 메모리 아끼기
  const M = k === 9 ? townMap() : makeMap(k), H = THEME[k], r = rng(99 + k * 17), dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
  const mk = () => { const c = document.createElement('canvas'); c.width = M.w * TS * dpr; c.height = M.h * TS * dpr; const g = c.getContext('2d'); g.scale(dpr, dpr); g.lineJoin = g.lineCap = 'round'; return [c, g]; };
  const [base, g] = mk(), [over, g2] = mk();
  const cellsOf = t => { const o = []; for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) if (M.m[y][x] === t) o.push([x, y]); return o; };
  const union = (cells, w, col) => {   // 이어진 칸을 둥근 덩어리로
    const set = new Set(cells.map(c => c.join())), has = (x, y) => set.has(x + ',' + y), C = v => v * TS + TS / 2;
    g.strokeStyle = g.fillStyle = col; g.lineWidth = w; g.beginPath();
    for (const [x, y] of cells) { g.moveTo(C(x), C(y)); g.lineTo(C(x) + 0.01, C(y)); if (has(x + 1, y)) { g.moveTo(C(x), C(y)); g.lineTo(C(x + 1), C(y)); } if (has(x, y + 1)) { g.moveTo(C(x), C(y)); g.lineTo(C(x), C(y + 1)); } }
    g.stroke();
    for (const [x, y] of cells) if (has(x + 1, y) && has(x, y + 1) && has(x + 1, y + 1)) g.fillRect(C(x), C(y), TS, TS);
  };
  const ell = (c, x, y, a, b, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fill(); };
  const pathP = (c, pts, close = true) => { c.beginPath(); pts.forEach((q, i) => (q.length === 4 ? c.quadraticCurveTo(...q) : i ? c.lineTo(...q) : c.moveTo(...q))); if (close) c.closePath(); };
  const fs = (c, fill, w = 2.2, line = FINK) => { if (fill) { c.fillStyle = fill; c.fill(); } if (w) { c.strokeStyle = line; c.lineWidth = w; c.stroke(); } };
  // 바닥
  g.fillStyle = H.g; g.fillRect(0, 0, M.w * TS, M.h * TS);
  g.fillStyle = H.g2; for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) if ((x + y) % 2) { g.beginPath(); g.roundRect ? g.roundRect(x * TS + 2, y * TS + 2, TS - 4, TS - 4, 12) : g.rect(x * TS + 2, y * TS + 2, TS - 4, TS - 4); g.fill(); }
  g.strokeStyle = H.t2; g.globalAlpha = 0.28; g.lineWidth = 2;
  for (let i = 0; i < 150; i++) { const x = r() * M.w * TS, y = r() * M.h * TS; g.beginPath(); g.moveTo(x - 4, y - 4); g.lineTo(x - 1.5, y); g.lineTo(x, y - 6); g.lineTo(x + 1.5, y); g.lineTo(x + 4, y - 4); g.stroke(); }
  g.globalAlpha = 1;
  // 웅덩이
  const pool = cellsOf(T_POOL); union(pool, TS + 10, H.w2); union(pool, TS + 2, H.w);
  g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2.6;
  for (const [x, y] of pool) { const cx = x * TS + 24 + (r() - 0.5) * 14, cy = y * TS + 24 + (r() - 0.5) * 14; g.beginPath(); g.moveTo(cx - 9, cy); g.quadraticCurveTo(cx - 4.5, cy - 5, cx, cy); g.quadraticCurveTo(cx + 4.5, cy + 5, cx + 9, cy); g.stroke(); }
  // 길
  const road = cellsOf(T_PATH); union(road, TS * 0.94, H.p2); union(road, TS * 0.8, H.p);
  for (const [x, y] of road) for (let i = 0; i < 2; i++) ell(g, x * TS + 14 + r() * 20, y * TS + 14 + r() * 20, 2.4 + r() * 1.6, 1.8, H.p2 + '88');
  // 풀숲
  const tall = cellsOf(T_TALL); g.globalAlpha = 0.45; union(tall, TS, H.t); g.globalAlpha = 1;
  for (const [x, y] of tall) for (const [a, b] of [[13, 21], [35, 19], [24, 33], [10, 45], [37, 45]]) tuft(g, x * TS + a + (r() - 0.5) * 3, y * TS + b, 0.86, H);
  // 작은 장식
  for (const [x, y] of cellsOf(T_DECO)) decoAt(g, H.d, x * TS + 12 + r() * 24, y * TS + 16 + r() * 18, r, H, ell, pathP, fs);
  // 나무·바위 (그림자 먼저)
  const obs = M.trees || cellsOf(T_OBS); for (const [x, y] of obs) ell(g, x * TS + 24, y * TS + 43, 19, 7, 'rgba(35,39,66,.16)');
  for (const [x, y] of obs) {
    const type = H.o[Math.floor(r() * H.o.length)], face = r() < 0.16, flip = r() < 0.5 ? -1 : 1, px = x * TS + 24, py = y * TS + 43;
    obsAt(g, type, px, py, H, flip, face, ell, pathP, fs);
    g2.save(); g2.beginPath(); g2.rect(px - 32, py - 82, 64, 82 - 41); g2.clip(); obsAt(g2, type, px, py, H, flip, face, ell, pathP, fs); g2.restore();
  }
  return (MAPC[k] = { M, base, over });
};
const tuft = (g, x, y, s, H) => { g.beginPath(); g.moveTo(x - 7 * s, y); g.quadraticCurveTo(x - 8 * s, y - 8 * s, x - 12 * s, y - 13 * s); g.quadraticCurveTo(x - 4 * s, y - 11 * s, x - 3 * s, y - 5 * s); g.quadraticCurveTo(x - 2 * s, y - 14 * s, x, y - 19 * s); g.quadraticCurveTo(x + 2 * s, y - 14 * s, x + 3 * s, y - 5 * s); g.quadraticCurveTo(x + 4 * s, y - 11 * s, x + 12 * s, y - 13 * s); g.quadraticCurveTo(x + 8 * s, y - 8 * s, x + 7 * s, y); g.closePath(); g.fillStyle = H.t; g.fill(); g.strokeStyle = H.t2; g.lineWidth = 1.9; g.stroke(); };
const decoAt = (g, d, x, y, r, H, ell, pathP, fs) => {
  if (d === 'flower') { const c = ['#ff9ac2', '#ffd45f', '#c9b6ff', '#ffffff'][Math.floor(r() * 4)]; for (let i = 0; i < 5; i++) { const a = i * 1.2566; ell(g, x + 4.6 * Math.cos(a), y + 4.6 * Math.sin(a), 3.6, 3.6, c); } ell(g, x, y, 2.6, 2.6, '#ffb84d'); }
  if (d === 'snow') { g.strokeStyle = '#fff'; g.lineWidth = 2.4; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; g.beginPath(); g.moveTo(x - 6 * Math.cos(a), y - 6 * Math.sin(a)); g.lineTo(x + 6 * Math.cos(a), y + 6 * Math.sin(a)); g.stroke(); } }
  if (d === 'ember') { ell(g, x, y + 3, 7, 3.4, '#8a4b38'); pathP(g, [[x - 4, y + 2], [x - 5, y - 5, x, y - 10], [x + 5, y - 5, x + 4, y + 2]]); fs(g, '#ffb35c', 1.6, '#c4501f'); }
  if (d === 'shroom') { g.fillStyle = '#f4ecff'; g.fillRect(x - 2.6, y - 2, 5.2, 8); pathP(g, [[x - 8, y], [x - 7, y - 9, x, y - 9], [x + 7, y - 9, x + 8, y]]); fs(g, r() < 0.5 ? '#ff9ac2' : '#8fe0ff', 1.8); ell(g, x - 2.6, y - 4.6, 1.6, 1.4, '#fff'); ell(g, x + 2.8, y - 3.2, 1.3, 1.1, '#fff'); }
  if (d === 'shell') { pathP(g, [[x - 7, y + 3], [x - 7, y - 7, x, y - 7], [x + 7, y - 7, x + 7, y + 3], [x, y + 6, x - 7, y + 3]]); fs(g, r() < 0.5 ? '#ffd0dc' : '#fff', 1.7, '#c98a9c'); g.beginPath(); for (const a of [-3, 0, 3]) { g.moveTo(x + a * 0.5, y - 6); g.lineTo(x + a, y + 3); } g.lineWidth = 1.2; g.stroke(); }
  if (d === 'rune') { g.save(); g.translate(x, y); g.rotate((r() - 0.5) * 0.5); g.beginPath(); g.rect(-9, -9, 18, 18); g.fillStyle = H.p; g.fill(); g.strokeStyle = H.p2; g.lineWidth = 2; g.stroke(); g.fillStyle = H.p2; g.font = '800 14px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(['+', '=', 'x', '÷', '−', 'π'][Math.floor(r() * 6)], 0, 1); g.restore(); }
};
const obsAt = (g, t, x, y, H, f, face, ell, pathP, fs) => {
  const [c, l, k] = H.c, box = (a, b, w, h, q, col, lw = 2.2) => { g.beginPath(); g.roundRect ? g.roundRect(a, b, w, h, q) : g.rect(a, b, w, h); fs(g, col, lw); };
  const smile = (cx, cy) => { ell(g, cx - 5.5, cy, 1.9, 2.4, FINK); ell(g, cx + 5.5, cy, 1.9, 2.4, FINK); ell(g, cx - 10, cy + 4, 2.8, 1.8, 'rgba(255,130,160,.7)'); ell(g, cx + 10, cy + 4, 2.8, 1.8, 'rgba(255,130,160,.7)'); g.beginPath(); g.arc(cx, cy + 2, 2.6, 0.3, 2.84); g.strokeStyle = FINK; g.lineWidth = 1.6; g.stroke(); };
  if (t === 'tree' || t === 'cloud') {
    box(x - 5, y - 17, 10, 17, 3, k); const B = [[x - 12, y - 24, 12], [x + 12, y - 24, 12], [x, y - 33, 18]];
    for (const [a, b, q] of B) { g.beginPath(); g.arc(a, b, q + 1.1, 0, 7); g.fillStyle = FINK; g.fill(); } for (const [a, b, q] of B) { g.beginPath(); g.arc(a, b, q - 1.1, 0, 7); g.fillStyle = c; g.fill(); }
    ell(g, x - 7 * f, y - 41, 6.5, 4, l); ell(g, x + 14 * f, y - 27, 3.6, 2.4, l); if (face) smile(x, y - 28);
  }
  if (t === 'pine' || t === 'snowpine') {
    box(x - 4.5, y - 12, 9, 12, 3, k);
    for (const [b, w, h] of [[y - 8, 19, 20], [y - 20, 16, 19], [y - 32, 12, 19]]) { pathP(g, [[x - w, b], [x - w * 0.5, b - h * 0.4, x, b - h], [x + w * 0.5, b - h * 0.4, x + w, b], [x, b + 5, x - w, b]]); fs(g, c); if (t === 'snowpine') { pathP(g, [[x - w * 0.52, b - h * 0.46], [x, b - h * 0.2, x + w * 0.52, b - h * 0.46], [x + w * 0.25, b - h * 0.75, x, b - h], [x - w * 0.25, b - h * 0.75, x - w * 0.52, b - h * 0.46]]); fs(g, '#fff', 0); } }
    if (t === 'pine') ell(g, x - 4 * f, y - 41, 2.6, 4, l); if (face) smile(x, y - 15);
  }
  if (t === 'rock' || t === 'lava') {
    const col = t === 'lava' ? c : H.d === 'ember' ? '#8d625a' : H.d === 'snow' ? '#b7cbd9' : H.d === 'shroom' ? '#7480cc' : '#a9b6b2';
    pathP(g, [[x - 19, y - 1], [x - 22, y - 19, x - 8 * f - 1, y - 28], [x + 10, y - 33, x + 17, y - 16], [x + 22, y - 6, x + 18, y - 1], [x, y + 3, x - 19, y - 1]]); fs(g, col);
    ell(g, x - 6, y - 20, 6.4, 3.8, 'rgba(255,255,255,.35)');
    if (t === 'lava') { g.beginPath(); g.moveTo(x - 9, y - 4); g.lineTo(x - 4, y - 11); g.lineTo(x + 2, y - 8); g.lineTo(x + 6, y - 17); g.moveTo(x + 2, y - 8); g.lineTo(x + 9, y - 4); g.strokeStyle = k; g.lineWidth = 3; g.stroke(); } else if (face) smile(x, y - 13);
  }
  if (t === 'crystal') { for (const [a, w, h, tl] of [[-12, 8, 24, -5], [12, 8, 28, 5], [0, 10, 44, 0]]) { const cx = x + a; pathP(g, [[cx - w, y - 2], [cx - w + tl * 0.4, y - h * 0.7], [cx + tl, y - h], [cx + w + tl * 0.4, y - h * 0.7], [cx + w, y - 2]]); fs(g, c); pathP(g, [[cx - w + 2.6, y - 4], [cx - w + 2.6 + tl * 0.4, y - h * 0.68], [cx + tl, y - h + 5], [cx + tl * 0.5 - 1, y - 4]]); fs(g, l, 0); } }
  if (t === 'pillar') { box(x - 16, y - 8, 32, 9, 3, l); box(x - 11, y - 42, 22, 35, 2, '#fff3cf'); g.beginPath(); for (const a of [-5, 0, 5]) { g.moveTo(x + a, y - 38); g.lineTo(x + a, y - 11); } g.strokeStyle = c; g.lineWidth = 2; g.stroke(); box(x - 16, y - 50, 32, 9, 3, l); if (face) smile(x, y - 27); }
  if (t === 'palm') {
    pathP(g, [[x - 5, y], [x - 5 + 7 * f, y - 20, x + 5 * f - 3, y - 38], [x + 5 * f + 4, y - 38], [x + 5 + 7 * f, y - 20, x + 5, y]]); fs(g, k);
    const tx = x + 5 * f, ty = y - 40; for (const a of [-2.75, -2.1, -1.57, -1.05, -0.4]) { g.save(); g.translate(tx, ty); g.rotate(a); pathP(g, [[0, 0], [12, -9, 25, 1], [12, 5, 0, 0]]); fs(g, a < -1.5 ? c : l, 1.9); g.restore(); }
    ell(g, tx - 3, ty + 3, 3.6, 3.6, '#7a4d26'); ell(g, tx + 4, ty + 3, 3.6, 3.6, '#7a4d26');
  }
  if (t === 'barrel') { box(x - 14, y - 32, 28, 32, 9, '#c98f52'); g.beginPath(); g.moveTo(x - 13.4, y - 23); g.lineTo(x + 13.4, y - 23); g.moveTo(x - 13.4, y - 9); g.lineTo(x + 13.4, y - 9); g.strokeStyle = '#7a8296'; g.lineWidth = 4; g.stroke(); ell(g, x, y - 32, 12, 4.4, '#e6b77c'); g.strokeStyle = FINK; g.lineWidth = 2; g.stroke(); if (face) smile(x, y - 17); }
  if (t === 'block') { const s = 15, h = 25; pathP(g, [[x - s, y - h - 1], [x, y - h + 7], [x, y + 2], [x - s, y - 6]]); fs(g, c); pathP(g, [[x + s, y - h - 1], [x, y - h + 7], [x, y + 2], [x + s, y - 6]]); fs(g, k); pathP(g, [[x, y - h - 9], [x + s, y - h - 1], [x, y - h + 7], [x - s, y - h - 1]]); fs(g, l); if (face) { ell(g, x - 10, y - 15, 1.6, 2.2, FINK); ell(g, x - 4.6, y - 12, 1.6, 2.2, FINK); } }
};

// ── 필드 상태 ──
let F = null, EID = 1;
const fldDay = () => { if (S.fld.date !== today()) S.fld = { date: today(), ch: {}, cn: {} }; if (!S.fld.cn) S.fld.cn = {}; return S.fld; };
const chestMax = () => (jobIs('scout', 2) ? 4 : 3), COIN_DAY = 10;
const opened = k => fldDay().ch[k] || [];
const entAt = (x, y, not) => F.ents.find(e => e !== not && e.x === x && e.y === y);
const noGo = (x, y) => !!F.M.sp[x + ',' + y] || (F.M.gate && x === F.M.gate[0] && y <= 2);   // 문 앞이나 포탈처럼 아무것도 놓지 않는 칸
const freeCell = (far, tall) => {
  const L = F.M.cells.filter(([x, y]) => !entAt(x, y) && !noGo(x, y) && Math.abs(x - F.px) + Math.abs(y - F.py) >= far && (!tall || F.M.m[y][x] !== T_PATH));
  return L.length ? pick(L) : null;
};
// 걸어 다닐 때만 나오는 ★5 던전 몬스터. 한 번에 한 마리만
const dunMon = k => MONS.SP.find(s => s.reg === k && s.dun);
const pickField = k => { const d = dunMon(k); return d && !F.ents.some(e => e.sp === d.id) && chance(S.dex.caught[d.id] ? 0.04 : 0.07) ? d : pickWild(k); };
const spawnMon = far => { const c = freeCell(far, true); if (!c) return null; const sp = pickField(F.k), e = { id: EID++, t: 'mon', sp: sp.id, lv: wildLv(F.k, sp), x: c[0], y: c[1], zz: 0 }; F.ents.push(e); return e; };
const enterField = k => {
  const { M } = mapCanvas(k), op = opened(k);
  clearInterval(F && F.tk);
  F = { k, M, px: M.start[0], py: M.start[1], dir: 'down', lx: M.start[0], ly: M.start[1], ents: [], path: [], hold: null, busy: 0, safe: 3, born: Date.now() };
  M.chests.slice(0, chestMax()).forEach(([x, y], i) => F.ents.push({ id: EID++, t: 'chest', i, x, y, open: op.includes(i) }));
  (M.stones || []).forEach(([x, y], i) => F.ents.push({ id: EID++, t: 'stone', c: IDEA.of(k)[i].id, x, y }));
  for (let i = 0; i < 5; i++) spawnMon(4);
  const n = Math.min(6, COIN_DAY - (S.fld.cn[k] || 0)); for (let i = 0; i < n; i++) { const c = freeCell(2); if (c) F.ents.push({ id: EID++, t: 'coin', x: c[0], y: c[1] }); }
};
ACT.fieldGo = () => {
  const k = V.k; if (!S.party.length) { toast('파티에 몬스터가 없어!'); return; } if (needCure()) return;
  warp(() => {
    enterField(k); go('field', { k });
    const st = F.M.stones && F.M.stones.length, stTip = `<li>길가의 <b>비석</b>은 오래되어 글이 지워졌다. 부딪히면 글을 되살릴 수 있다. 하나에 1분쯤 걸리고, 되살리면 <b>개념 카드</b>를 받는다.${gateShut(k) ? ' 모두 되살리면 <b>보스 문</b>이 열린다!' : ''}</li>`;
    if (S.tip.field && st && !S.tip.stone && ideaLeft(k).length) { S.tip.stone = 1; save(); openOv(`<h3>오래된 비석이 있다!</h3>${stoneRow(k)}<ul class="help">${stTip}</ul><button class="btn" style="width:100%" data-a="closeOv">비석 찾으러 가기</button>`); }
    if (!S.tip.field) { S.tip.field = 1; if (st) S.tip.stone = 1; save(); openOv(`<h3>던전에 들어왔다!</h3><ul class="help"><li><b>방향 버튼</b>을 누르고 있으면 계속 걷는다. 가고 싶은 곳을 <b>콕 눌러도</b> 알아서 걸어간다.</li><li>몬스터에 닿으면 배틀! 이름 위의 ★이 많을수록 잡기 어렵고 코인을 많이 준다.</li><li><b>풀숲</b>을 걸으면 숨어 있던 몬스터가 튀어나온다. ★ 5개짜리 던전 몬스터도 가끔 나타난다.</li><li><b>보물상자</b>는 하루에 ${chestMax()}개. 문제를 맞히면 열린다.</li>${st ? stTip : ''}<li>길 끝의 <b>문</b>에는 보스가 기다린다. 맨 아래 <b>포탈</b>로 들어가면 마을로 돌아간다.</li></ul><button class="btn" style="width:100%" data-a="closeOv">출발!</button>`); }
  });
};
ACT.fExit = () => ACT.toTown();

// ── 필드 화면 ──
const coinSVG = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" fill="#ffd23f" stroke="#232742" stroke-width="2"/><circle cx="12" cy="12" r="5.6" fill="none" stroke="#e0a800" stroke-width="2"/></svg>';
const chestSVG = open => (open ? '<svg viewBox="0 0 64 60"><path d="M10 26Q10 8 32 8Q54 8 54 26Z" fill="#8f6236" stroke="#232742" stroke-width="3" stroke-linejoin="round"/><rect x="8" y="26" width="48" height="28" rx="5" fill="#c08a52" stroke="#232742" stroke-width="3"/><ellipse cx="32" cy="27" rx="20" ry="5" fill="#4a3018"/><path d="M8 40h48" stroke="#8f6236" stroke-width="3"/></svg>'
  : '<svg viewBox="0 0 64 60"><rect x="7" y="26" width="50" height="29" rx="6" fill="#d39a5c" stroke="#232742" stroke-width="3"/><path d="M7 30Q7 9 32 9Q57 9 57 30Z" fill="#e8b877" stroke="#232742" stroke-width="3" stroke-linejoin="round"/><path d="M17 12V54M47 12V54" stroke="#ffd23f" stroke-width="5"/><path d="M14.4 13V54M19.6 11V54M44.4 11V54M49.6 13V54" stroke="#232742" stroke-width="1.6"/><path d="M7 30H57" stroke="#232742" stroke-width="3"/><rect x="25" y="24" width="14" height="15" rx="4" fill="#ffd23f" stroke="#232742" stroke-width="2.6"/><circle cx="32" cy="30" r="2" fill="#232742"/><path d="M32 31v4" stroke="#232742" stroke-width="2.4" stroke-linecap="round"/><path d="M14 20q3-5 9-6" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".8"/></svg>');
const gateSVG = k => { const c = THEME[k], done = S.boss[k]; return `<svg viewBox="0 0 100 96"><path d="M8 94V44Q8 6 50 6Q92 6 92 44V94H74V46Q74 24 50 24Q26 24 26 46V94Z" fill="${c.p}" stroke="#232742" stroke-width="3.4" stroke-linejoin="round"/><path d="M26 94V46Q26 24 50 24Q74 24 74 46V94Z" fill="${done ? c.w : '#2b3050'}"/><path d="M16 50h8M16 66h8M76 50h8M76 66h8M30 15l5 7M70 15l-5 7" stroke="${c.p2}" stroke-width="3" stroke-linecap="round"/><path d="M50 1l4 8 9 1-6.6 6 1.8 9L50 20.4 41.8 25l1.8-9L37 10l9-1z" fill="${done ? '#ffd23f' : '#c7cfdd'}" stroke="#232742" stroke-width="2.6" stroke-linejoin="round"/></svg>`; };
const dpadHTML = cls => `<div class="dpad ${cls}" id="dpad" aria-label="방향 버튼">${Object.keys(DIRS).map(d => `<button data-d="${d}" class="d-${d}" aria-label="${{ up: '위', down: '아래', left: '왼쪽', right: '오른쪽' }[d]}"><svg viewBox="0 0 24 24"><path d="M12 5l8 12H4z" fill="#232742" stroke="#232742" stroke-width="2.4" stroke-linejoin="round" transform="rotate(${{ up: 0, right: 90, down: 180, left: 270 }[d]} 12 12)"/></svg></button>`).join('')}<i></i></div>`;
SCR.field = () => `${dunBar('fExit', '마을로', REG[F.k].n)}
  <div class="fv" id="fv" style="background:${THEME[F.k].g}"><div class="fw" id="fw" style="width:${F.M.w * TS}px;height:${F.M.h * TS}px"><div id="fe"></div></div></div>
  <div class="fp">${dpadHTML('')}<div class="fi" id="fi"></div></div>`;
const fInfo = () => {
  const el = document.getElementById('fi'); if (!el || !F) return;
  const m = leader(), sp = spOf(m), h = S.hero, op = opened(F.k).length, all = F.ents.filter(e => e.t === 'chest').length;
  el.innerHTML = `<div class="frw"><span class="av">${avatar(S.avatar, look())}</span><span class="t"><b>${jobName() || '모험가'} Lv ${h.lv}</b><span class="xpbar"><i style="width:${Math.min(100, h.xp / heroNeed(h.lv) * 100)}%"></i></span></span></div>
    <div class="frw"><span class="av">${MONS.draw(sp)}</span><span class="t"><b>${sp.name} Lv ${m.lv}</b><span class="xpbar"><i style="width:${Math.min(100, m.xp / MONS.xpNeed(m.lv) * 100)}%"></i></span></span></div>
    <p>오늘 연 보물상자 <b>${op} / ${all}</b>${F.M.stones && F.M.stones.length ? `<br>되살린 비석 <b>${ideaDone(F.k)} / ${F.M.stones.length}</b>` : ''}</p>`;
};
const fPos = (el, x, y) => { el.style.transform = `translate(${x * TS}px,${y * TS}px)`; el.style.zIndex = y * 2; };
const entHTML = e => {
  if (e.t === 'coin') return `<span class="ic">${coinSVG}</span>`;
  if (e.t === 'chest') return `<span class="ct">${chestSVG(e.open)}</span>`;
  if (e.t === 'stone') { const c = IDEA.by[e.c], ok = ideaGot(e.c); return `<span class="stn ${ok ? '' : 'un'}">${stoneSVG(c, ok)}</span><b class="stl">${c.sn || c.n}</b>`; }
  if (e.t === 'pet') return `<span class="mb">${MONS.draw(spOf(monOf(e.u)))}${hurtOn() ? BAND : ''}</span>`;
  const sp = MONS.byId[e.sp], st = starOf(sp), got = S.dex.caught[e.sp];
  return `<span class="tagm ${sp.dun ? 'dun' : st >= 3 ? 'rare' : ''}"><i class="stars">${'★'.repeat(st)}</i> Lv ${e.lv}${got ? '' : ' <b>NEW</b>'}</span><span class="mb">${MONS.draw(sp)}</span><span class="zz">Zzz</span>`;
};
const drawEnt = e => { const box = document.getElementById('fe'); if (!box) return null; const d = document.createElement('div'); d.className = `fe ${e.t}`; d.id = 'e' + e.id; d.innerHTML = entHTML(e); fPos(d, e.x, e.y); box.appendChild(d); return d; };
const drawMe = () => { const el = document.getElementById('me'); if (!el) return; el.className = `fe me ${F.dir}`; el.querySelector('.ab').innerHTML = avatar(S.avatar, { ...look(), back: F.dir === 'up' }); };
const placeMe = hop => {
  const el = document.getElementById('me'); if (!el) return; fPos(el, F.px, F.py); el.style.zIndex = F.py * 2 + 1;
  el.classList.toggle('tall', F.M.m[F.py][F.px] === T_TALL);
  const pal = document.getElementById('pal'); if (pal) { fPos(pal, F.lx, F.ly); pal.style.zIndex = F.ly * 2; pal.classList.toggle('left', F.lx < F.px); pal.classList.toggle('hide', F.lx === F.px && F.ly === F.py); if (hop) { const b = pal.querySelector('.mb'); b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); } }
  if (hop) { const a = el.querySelector('.ab'); a.classList.remove('hop'); void a.offsetWidth; a.classList.add('hop'); }
  const v = document.getElementById('fv'), w = document.getElementById('fw'), z = F.z = F.town ? Math.max(0.8, Math.min(1.2, v.clientWidth / (F.M.w * TS))) : 1,
    cl = (p, size, view) => (size * z <= view ? (size * z - view) / 2 : Math.min(size * z - view, Math.max(0, (p * TS + TS / 2) * z - view / 2)));
  if (F.town) TP = [F.px, F.py, F.dir];
  F.cx = cl(F.px, F.M.w * TS, v.clientWidth); F.cy = F.town && F.M.h * TS * z <= v.clientHeight - 60 ? 0 : cl(F.py, F.M.h * TS + (F.town ? 80 : 0), v.clientHeight); w.style.transform = `translate(${-F.cx}px,${-F.cy}px) scale(${z})`;
};
AFTER.field = () => {
  const k = F.k, { base, over } = mapCanvas(k), w = document.getElementById('fw'), box = document.getElementById('fe'), v = document.getElementById('fv');
  over.className = 'fo'; w.insertBefore(base, box); w.appendChild(over);
  if (F.town) townDraw(box); else {
  const hm = document.createElement('div'); hm.className = 'fe home'; hm.innerHTML = padSVG + '<b>마을</b>'; fPos(hm, F.M.start[0], F.M.h - 1); hm.style.zIndex = 1; box.appendChild(hm);
  const gt = document.createElement('div'); gt.className = 'fe gate'; gt.innerHTML = `<span class="gs1">${gateSVG(k)}</span><span class="gb">${MONS.draw(MONS.boss(k), { cls: S.boss[k] ? '' : 'sil' })}</span>${gateShut(k) ? `<b class="glk">${IC.lock}${ideaDone(k)}/${IDEA.of(k).length}</b>` : ''}`; fPos(gt, ...F.M.gate); box.appendChild(gt); }
  F.ents.forEach(drawEnt);
  const me = document.createElement('div'); me.id = 'me'; me.className = 'fe me'; const H = THEME[k];
  me.innerHTML = `<span class="ab"></span><svg class="tf" viewBox="0 0 48 22"><path d="M2 21Q1 13 -1 8Q8 11 9 17Q10 8 12 3Q15 8 16 17Q18 11 24 7Q24 13 25 17Q28 7 32 3Q34 9 34 17Q38 10 47 8Q45 13 45 21Z" fill="${H.t}" stroke="${H.t2}" stroke-width="2" stroke-linejoin="round"/></svg><span class="bang">!</span>`;
  const pal = document.createElement('div'); pal.id = 'pal'; pal.className = 'fe pal'; pal.innerHTML = `<span class="mb">${MONS.draw(spOf(leader()))}${hurtOn() ? BAND : ''}</span>`; box.appendChild(pal);
  box.appendChild(me); w.classList.add('now'); drawMe(); placeMe(); void w.offsetWidth; w.classList.remove('now'); w.style.setProperty('--st', stepMs() + 'ms');
  fInfo();
  // 방향 버튼: 누르고 있으면 계속 걷는다
  const pad = document.getElementById('dpad'), stop = () => { F && (F.hold = null); pad.querySelectorAll('.on').forEach(b => b.classList.remove('on')); };
  const press = e => { const b = document.elementFromPoint(e.clientX, e.clientY), d = b && b.closest && b.closest('#dpad [data-d]'); if (!d) return; if (F.hold === d.dataset.d) return; stop(); d.classList.add('on'); F.hold = d.dataset.d; F.path = []; tryStep(F.hold); };
  pad.addEventListener('pointerdown', e => { e.preventDefault(); F.down = 1; press(e); }); pad.addEventListener('pointermove', e => { if (F && F.down) press(e); });
  for (const n of ['pointerup', 'pointercancel', 'pointerleave']) pad.addEventListener(n, () => { if (F) F.down = 0; stop(); });
  pad.addEventListener('contextmenu', e => e.preventDefault());
  pad.addEventListener('click', e => { const d = e.target.closest('[data-d]'); if (d && e.detail === 0) tryStep(d.dataset.d); });   // 키보드·화면 읽기 도구
  // 화면을 누르면 그곳까지 걷는다
  v.addEventListener('click', e => { if (!F || ov.innerHTML || e.target.closest('#dpad, [data-a]')) return; const q = v.getBoundingClientRect(); walkTo(Math.floor((e.clientX - q.left + F.cx) / TS / F.z), Math.floor((e.clientY - q.top + F.cy) / TS / F.z)); });
  clearInterval(F.tk); F.tk = setInterval(tickField, 850);
};
const stepMs = () => 205 - (S.gear.eq.b ? 14 * (1 + +S.gear.eq.b[1]) : 0);
const walking = () => V.s === 'field' || V.s === 'town';
const spAt = (x, y) => { const s = F.M.sp[x + ',' + y], e = entAt(x, y); return s || (e && (e.t === 'chest' || e.t === 'stone') ? e : null); };   // 부딪히면 일이 생기는 칸: 보스 문, 포탈, 건물 문, 마을 사람, 상자, 비석
const useSpot = s => {
  if (s.t === 'gate') return ACT.bossgo();
  if (s.t === 'home') return ACT.fExit();
  if (s.t === 'chest') return chestAsk(s);
  if (s.t === 'stone') return ideaGot(s.c) ? ACT.ideaCard(s.c) : ACT.ideaGo(s.c);
  if (s.t === 'door') { TP = [F.px, F.py, 'down']; if (s.id === 'portal') return ACT.portal(); sfx('door'); return go(s.id); }
  if (s.t === 'npc') return say(s.p.x, s.p.y, townTalk(s.p.id));
  if (s.t === 'fount') return say(4, 5, '분수에 글씨가 비친다. “' + pick(MTIPS) + '”');
};
const walkTo = (tx, ty) => {
  const M = F.M, z = M.zone && M.zone[tx + ',' + ty]; if (z) [tx, ty] = z;   // 건물은 어디를 눌러도 문으로
  const goal = tx + ',' + ty, can = (x, y) => M.ok(x, y) && !spAt(x, y);
  if (!M.ok(tx, ty) && !spAt(tx, ty)) return;
  const from = { [F.px + ',' + F.py]: null }, Q = [[F.px, F.py]];
  while (Q.length) { const [x, y] = Q.shift(); if (x + ',' + y === goal) break; for (const d in DIRS) { const nx = x + DIRS[d][0], ny = y + DIRS[d][1], key = nx + ',' + ny; if (key in from || !(can(nx, ny) || key === goal)) continue; from[key] = [x + ',' + y, d]; Q.push([nx, ny]); } }
  if (!(goal in from) || !from[goal]) return;
  const path = []; for (let c = goal; from[c]; c = from[c][0]) path.unshift(from[c][1]);
  F.path = path; const box = document.getElementById('fe'), mk = document.createElement('div'); mk.className = 'fe mark'; fPos(mk, tx, ty); mk.style.zIndex = 0; box.appendChild(mk); setTimeout(() => mk.remove(), 700);
  if (!F.busy) nextStep();
};
const nextStep = () => { if (!F || !walking() || F.busy || ov.innerHTML) return; if (F.hold) { const [dx, dy] = DIRS[F.hold], s = spAt(F.px + dx, F.py + dy); if (s && s.t === 'home') { F.hold = null; return; } tryStep(F.hold); } else if (F.path.length) tryStep(F.path.shift()); };
const tryStep = d => {
  if (!F || !walking() || F.busy || ov.innerHTML) return;
  const [dx, dy] = DIRS[d], nx = F.px + dx, ny = F.py + dy, me = document.getElementById('me');
  if (F.dir !== d) { F.dir = d; drawMe(); placeMe(); }
  const s = spAt(nx, ny);
  if (s || !F.M.ok(nx, ny)) {
    F.path = []; const a = me && me.querySelector('.ab'); if (a) { a.style.setProperty('--bx', dx * 6 + 'px'); a.style.setProperty('--by', dy * 6 + 'px'); a.classList.remove('bump'); void a.offsetWidth; a.classList.add('bump'); }
    if (s) { F.hold = null; return useSpot(s); }
    F.busy = 1; setTimeout(() => { if (F) { F.busy = 0; if (F.hold) nextStep(); } }, 170); return;
  }
  F.lx = F.px; F.ly = F.py; F.px = nx; F.py = ny; F.busy = 1; placeMe(true); setTimeout(arrive, stepMs());
};
const arrive = () => {
  if (!F || !walking()) return; F.busy = 0; if (F.safe > 0) F.safe--;
  if (F.town) { const q = F.ents.find(x => x.x === F.px && x.y === F.py); if (q) petSay(q); return nextStep(); }
  const e = entAt(F.px, F.py);
  if (e && e.t === 'coin') {
    F.ents = F.ents.filter(x => x !== e); const el = document.getElementById('e' + e.id); if (el) { el.classList.add('got'); setTimeout(() => el.remove(), 420); }
    S.coins += coinUp(4); fldDay().cn[F.k] = (S.fld.cn[F.k] || 0) + 1; save(); sfx('coin'); const c = document.getElementById('fcoin'); if (c) c.innerHTML = ico('coin', S.coins);
  }
  if (e && e.t === 'mon' && e.zz < Date.now()) return meet(e);
  if (F.M.m[F.py][F.px] === T_TALL && !F.safe && chance(0.11)) { const sp = pickField(F.k); return meet({ id: 0, sp: sp.id, lv: wildLv(F.k, sp) }); }
  nextStep();
};
const meet = e => {
  F.busy = 1; F.hold = null; F.path = []; const me = document.getElementById('me'); if (me) me.classList.add('found'); sfx('meet');
  const fl = document.createElement('div'); fl.className = 'flash'; setTimeout(() => { const v = document.getElementById('fv'); if (v) v.appendChild(fl); }, 420);
  setTimeout(() => { if (F && V.s === 'field') startBattle('wild', F.k, null, { sp: e.sp, lv: e.lv, fe: e.id }); }, 800);
};
const tickField = () => {
  if (!F) return; if (!walking()) { clearInterval(F.tk); return; }
  if (ov.innerHTML || document.hidden) return;
  if (F.town) return tickTown();
  const now = Date.now(), mons = F.ents.filter(e => e.t === 'mon');
  for (const e of mons) {
    const el = document.getElementById('e' + e.id); if (!el) continue; const sleep = e.zz > now; el.classList.toggle('sleep', sleep); if (sleep) continue;
    const dx = F.px - e.x, dy = F.py - e.y, near = Math.abs(dx) + Math.abs(dy) <= 4 && starOf(MONS.byId[e.sp]) >= 2; let d = null;
    if (near && chance(0.6)) d = Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]; else if (chance(0.5)) d = pick(Object.values(DIRS));
    if (!d) continue; const nx = e.x + d[0], ny = e.y + d[1];
    if (!F.M.ok(nx, ny) || noGo(nx, ny) || entAt(nx, ny, e)) continue;
    e.x = nx; e.y = ny; fPos(el, nx, ny); const b = el.querySelector('.mb'); b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop');
    if (nx === F.px && ny === F.py && !F.busy) return meet(e);
  }
  if (mons.length < 5 && now - F.born > 9000) { F.born = now; const e = spawnMon(5); if (e) { const el = drawEnt(e); if (el) el.classList.add('born'); } }
};
// 배틀이 끝나고 같은 자리로
const fieldBack = b => {
  if (!F || F.k !== b.k) enterField(b.k);
  Object.assign(F, { busy: 0, hold: null, path: [], safe: 4, down: 0 });
  const e = b.fe && F.ents.find(x => x.id === b.fe);
  if (e) { if (b.out === 'win') F.ents = F.ents.filter(x => x !== e); else { e.zz = Date.now() + 9000; const c = Object.values(DIRS).map(([dx, dy]) => [F.px + dx, F.py + dy]).find(([x, y]) => F.M.ok(x, y) && !entAt(x, y) && !noGo(x, y)); if (c) [e.x, e.y] = c; } }
  if (b.out === 'faint') { [F.px, F.py] = F.M.start; [F.lx, F.ly] = F.M.start; F.dir = 'down'; toast('입구로 돌아와 쉬었다. 다시 힘이 났다!'); }
  go('field', { k: F.k });
};

// ── 보물상자 ──
const chestAsk = e => {
  if (e.open) { toast('이미 연 상자다. 내일 다시 채워진다!'); return; }
  ACT.chestGo = () => startQuiz({ title: '보물상자 열기', icon: `<span class="chz">${chestSVG(false)}</span>`, msg: '자물쇠 문제를 맞히면 열린다!', need: 1, lives: 2, lvs: [1, 2], k: F.k,
    win: () => {
      const o = opened(F.k); S.fld.ch[F.k] = [...o, e.i]; e.open = true; questProg('chest', 1); heroXP(8);
      const [html, icon] = loot(F.k); save(); sfx('win');
      zEnd(`<h3>상자가 열렸다!</h3><div class="pop lootp">${icon}</div><p style="font:20px var(--fd);margin:6px 0">${html}</p>`, [['좋아!', () => go('field', { k: F.k })]]);
    },
    lose: why => zEnd(`<h3 class="sad" style="font-size:30px">아직 잠겨 있다</h3><span class="chz">${chestSVG(false)}</span><p>${why === 'quit' ? '상자는 그대로 있다. 언제든 다시 열어 보자.' : '문제를 맞히지 못했다. 새 문제로 다시 도전할 수 있다.'}</p>`, [['돌아가기', () => go('field', { k: F.k }), 'w'], ['다시 풀기', () => ACT.chestGo()]]) });
  openOv(`<div class="big"><span class="chz">${chestSVG(false)}</span><h3>보물상자를 찾았다!</h3></div><p style="text-align:center">자물쇠에 문제가 걸려 있다. <b>1문제</b>만 맞히면 열린다. (기회 2번)</p><div class="row2"><button class="btn w" data-a="closeOv">그냥 두기</button><button class="btn" data-a="chestGo">열어 보기</button></div>`);
};
const loot = k => {   // 상자에서 나오는 것
  const x = Math.random(), tMax = S.hero.lv >= 10 ? 2 : S.hero.lv >= 4 ? 1 : 0;
  const miss = Object.keys(GEAR).flatMap(q => [0, 1, 2].filter(t => t <= tMax).map(t => q + t)).filter(id => !S.gear.own.includes(id));
  if (miss.length && x < 0.2) { const id = pick(miss); giveGear(id); return [`<b>${gearName(id)}</b>${jo(gearName(id), '을', '를')} 얻었다!<br><small class="muted">${GEAR[id[0]].eff} ${GEAR[id[0]].sign}${GEAR[id[0]].base[+id[1]]}%</small>`, gearSVG(id, 'xl')]; }
  if (x < 0.55) { const c = coinUp(R(35, 60) + 6 * k); S.coins += c; return [`<b>${c}코인</b>을 얻었다!`, `<span class="lc">${coinSVG}</span>`]; }
  if (x < 0.75) { S.cubes += 2; return ['<b>나무 큐브 2개</b>를 얻었다!', cubeArt('w')]; }
  if (x < 0.89) { S.cube.s += 1; return ['<b>은 큐브</b>를 얻었다!', cubeArt('s')]; }
  if (x < 0.95) { S.jelly += 1; return ['<b>경험치 젤리</b>를 얻었다!', `<svg class="cubeT" viewBox="0 0 24 24">${IC.jelly.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`]; }
  if (x < 0.99) { S.cube.g += 1; return ['<b>금 큐브</b>를 얻었다!', cubeArt('g')]; }
  S.cube.r += 1; return ['반짝반짝! <b>무지개 큐브</b>를 얻었다!', cubeArt('r')];
};
document.addEventListener('keydown', e => {
  if (!walking() || !F || ov.innerHTML) return;
  const d = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' }[e.key];
  if (d) { e.preventDefault(); F.path = []; if (F.hold !== d) { F.hold = d; tryStep(d); } }
});
document.addEventListener('keyup', e => { if (F && /^(Arrow|[wasd]$)/.test(e.key)) F.hold = null; });
window.addEventListener('resize', () => { if (walking() && F) placeMe(); });

// ════════════════ 마을 ════════════════
// 필드와 같은 걷기 엔진을 쓴다. 지도는 정해져 있고(9×13칸), 건물은 SVG로 그려 칸 위에 놓는다.
const TOWN = [   // x, y: 건물 맨 아랫줄의 왼쪽 칸, d: 문 칸, z: 눌러도 그 건물로 가는 칸 [x0, x1, y0, y1]
  { id: 'shop', n: '상점', x: 0, y: 3, d: [1, 3], z: [0, 2, 1, 3] }, { id: 'forge', n: '대장간', x: 6, y: 3, d: [7, 3], z: [6, 8, 1, 3] },
  { id: 'clinic', n: '치료실', x: 0, y: 8, d: [1, 8], z: [0, 2, 6, 8] }, { id: 'quest', n: '퀘스트', x: 6, y: 8, d: [7, 8], z: [6, 8, 6, 8] },
  { id: 'portal', n: '던전 포탈', x: 3, y: 1, d: [4, 1], z: [3, 5, 0, 1] }];
const TROW = ['TTT###TTT', '#########', '###.=.###', '###.=.###', '.=.===.=.', '.f=====f.', '###===###', '###.=.###', '###.=.###', '.=.===.=.', '.f.f=f.f.', 'T.f.=..fT', 'TTTTTTTTT'];
const NPCS = [
  { id: 'shop', n: '상점 주인', x: 2, y: 4, a: { skin: 0, hair: 2, shirt: 3, hat: 'keeper' } }, { id: 'forge', n: '대장장이', x: 6, y: 4, a: { skin: 2, hair: 0, shirt: 5, hat: 'smith' } },
  { id: 'clinic', n: '간호사', x: 2, y: 9, a: { skin: 0, hair: 1, shirt: 7, hat: 'nurse' } }, { id: 'quest', n: '촌장', x: 6, y: 9, a: { skin: 1, hair: '#d9dde8', shirt: 4, hat: 'chief' } }];
const townMap = () => {
  const m = TROW.map(r => [...r].map(c => ({ T: T_OBS, '#': T_OBS, '=': T_PATH, f: T_DECO }[c] ?? T_G))), sp = {}, zone = {};
  for (const b of TOWN) { sp[b.d.join()] = { t: 'door', id: b.id }; for (let y = b.z[2]; y <= b.z[3]; y++) for (let x = b.z[0]; x <= b.z[1]; x++) zone[x + ',' + y] = b.d; }
  for (const p of NPCS) { m[p.y][p.x] = T_G; sp[p.x + ',' + p.y] = { t: 'npc', p }; }
  sp['4,5'] = { t: 'fount' };
  const ok = (x, y) => m[y] && m[y][x] !== undefined && m[y][x] !== T_OBS && m[y][x] !== T_POOL;
  const cells = []; m.forEach((r, y) => r.forEach((_, x) => { if (ok(x, y) && !sp[x + ',' + y]) cells.push([x, y]); }));
  return { m, ok, w: 9, h: 13, start: [4, 7], gate: null, chests: [], cells, sp, zone, trees: TROW.flatMap((r, y) => [...r].map((c, x) => (c === 'T' ? [x, y] : null)).filter(Boolean)) };
};
const bL = 'stroke="#232742" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const bShade = '<ellipse cx="72" cy="143" rx="69" ry="6" fill="#232742" opacity=".15"/>';
const bWin = (x, y, w, h, c = '#bfe9ff') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${c}" ${bL}/><path d="M${x + 5} ${y + h - 6}L${x + w - 8} ${y + 5}" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".75"/>`;
const icAt = (k, x, y, s) => `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 24 24">${IC[k].replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`;
const BLD = {
  shop: () => `<svg viewBox="0 0 144 148">${bShade}<rect x="10" y="62" width="124" height="82" rx="5" fill="#fff1d6" ${bL}/><path d="M11.5 130H132.5V139q0 3.5-3.5 3.5H15q-3.5 0-3.5-3.5z" fill="#e9c893"/>
    <path d="M4 64L23 23Q25 18 31 18H113Q119 18 121 23L140 64Z" fill="#5aa2ff" ${bL}/><path d="M37 20L25 60M61 20L56 60M83 20L88 60M107 20L119 60" stroke="#2f6fdb" stroke-width="3" opacity=".5"/><path d="M30 24H112" stroke="#a9ccff" stroke-width="4" stroke-linecap="round"/>
    ${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${6 + i * 22} 62h22v11q0 9.5-11 9.5t-11-9.5z" fill="${i % 2 ? '#fff' : '#ff6b5b'}" ${bL}/>`).join('')}
    ${bWin(17, 92, 34, 31)}${icAt('cube', 24, 97, 21)}${bWin(93, 92, 34, 31)}${icAt('jelly', 100, 97, 21)}
    <path d="M57 143V101q0-9 9-9h12q9 0 9 9v42z" fill="#c98f52" ${bL}/><path d="M64 118V104q0-4 4-4h8q4 0 4 4v14z" fill="#ffe9bf" ${bL}/><circle cx="80" cy="127" r="2.6" fill="#232742"/>
    <circle cx="72" cy="39" r="18" fill="#fff" ${bL}/>${icAt('cube', 58.5, 25.5, 27)}</svg>`,
  forge: () => `<svg viewBox="0 0 144 148">${bShade}<g class="smk"><circle cx="112" cy="8" r="7" fill="#fff" opacity=".8"/><circle cx="120" cy="1" r="5" fill="#fff" opacity=".6"/></g><rect x="101" y="14" width="22" height="34" rx="3" fill="#8d95ad" ${bL}/><path d="M97 14h30" stroke="#232742" stroke-width="8" stroke-linecap="round"/><path d="M98 14h28" stroke="#b8bfd2" stroke-width="3" stroke-linecap="round"/>
    <rect x="10" y="62" width="124" height="82" rx="5" fill="#c9cfdd" ${bL}/>${[[18, 76, 18], [40, 76, 14], [92, 76, 16], [112, 76, 15], [14, 88, 12], [116, 100, 14], [18, 132, 16], [110, 132, 18]].map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="8" rx="3" fill="#aab2c6"/>`).join('')}
    <path d="M4 66L20 27Q22 22 28 22H116Q122 22 124 27L140 66Z" fill="#6b7391" ${bL}/><path d="M12 53H132M18 38H126" stroke="#4d5474" stroke-width="3" opacity=".6"/><path d="M28 28H100" stroke="#9aa3c0" stroke-width="4" stroke-linecap="round"/>
    <path d="M52 143V104q0-20 20-20t20 20v39z" fill="#3a2430" ${bL}/><path d="M58 143v-22q4-14 9-17 1 8 5 10 1-12 8-17 0 9 4 13 4 6 2 14v19z" fill="#ff8a3d"/><path d="M64 143v-13q3-8 7-10 1 6 5 7 4 4 3 9v7z" fill="#ffd23f"/>
    ${bWin(17, 98, 26, 26, '#ffcf7a')}<path d="M100 124h26q5 0 7-3v8h-8q-2 3 1 7h-18q3-4 1-7-8 0-9-5z" fill="#8f9bb8" ${bL}/><path d="M108 109h14v7h-14z" fill="#c98f52" ${bL}/>
    <circle cx="72" cy="46" r="18" fill="#fff" ${bL}/><g transform="rotate(-38 72 46)"><rect x="69" y="43" width="6" height="18" rx="2.6" fill="#c98f52" stroke="#232742" stroke-width="2.4"/><rect x="61" y="34" width="22" height="11" rx="3" fill="#9aa6c2" stroke="#232742" stroke-width="2.6"/></g></svg>`,
  clinic: () => `<svg viewBox="0 0 144 148">${bShade}<rect x="10" y="62" width="124" height="82" rx="5" fill="#ffffff" ${bL}/><path d="M11.5 130H132.5V139q0 3.5-3.5 3.5H15q-3.5 0-3.5-3.5z" fill="#ffd3df"/>
    <path d="M4 66Q8 26 40 22H104Q136 26 140 66Z" fill="#7fe0c3" ${bL}/><path d="M18 52Q26 32 46 30" fill="none" stroke="#d6fff1" stroke-width="5" stroke-linecap="round"/><path d="M6 60H138" stroke="#3fb594" stroke-width="3" opacity=".55"/>
    ${[17, 95].map(x => `${bWin(x, 84, 32, 30, '#d7f3ff')}<path d="M${x + 2} 86h10q-1 12-10 17zM${x + 30} 86h-10q1 12 10 17z" fill="#ffb8cb"/><rect x="${x - 1}" y="116" width="34" height="8" rx="3" fill="#c98f52" stroke="#232742" stroke-width="2.4"/>${[5, 16, 27].map((d, i) => `<circle cx="${x + d}" cy="114" r="4.6" fill="${['#ff8fab', '#ffd23f', '#c9b6ff'][i]}" stroke="#232742" stroke-width="1.8"/>`).join('')}`).join('')}
    <path d="M54 143V101q0-9 9-9h18q9 0 9 9v42z" fill="#a8e4ff" ${bL}/><path d="M72 93v50" ${bL}/><path d="M61 101v28M80 101v28" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".85"/><circle cx="68" cy="121" r="2" fill="#232742"/><circle cx="76" cy="121" r="2" fill="#232742"/>
    <circle cx="72" cy="41" r="19" fill="#fff" ${bL}/><path d="M72 55C62 48 57 42.5 57 36.5A7.7 7.7 0 0 1 72 34a7.7 7.7 0 0 1 15 2.5C87 42.5 82 48 72 55z" fill="#ff7f9d" stroke="#232742" stroke-width="2.6" stroke-linejoin="round"/><path d="M72 37v10M67 42h10" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/></svg>`,
  quest: () => `<svg viewBox="0 0 144 148">${bShade}<rect x="17" y="56" width="11" height="88" rx="3" fill="#a86a30" ${bL}/><rect x="116" y="56" width="11" height="88" rx="3" fill="#a86a30" ${bL}/>
    <rect x="9" y="56" width="126" height="68" rx="6" fill="#d9a066" ${bL}/><rect x="17" y="63" width="110" height="54" rx="4" fill="#f0cd95"/>
    <path d="M2 58L16 33Q18 29 23 29H121Q126 29 128 33L142 58Z" fill="#ff8f6b" ${bL}/><path d="M28 35H112" stroke="#ffc7b2" stroke-width="4" stroke-linecap="round"/><path d="M8 51H136" stroke="#d9583a" stroke-width="3" opacity=".5"/>
    ${[[23, 68, 27, 34, -4, '#fff', '#ff6b5b'], [57, 66, 30, 40, 2, '#fff3c4', '#4d96ff'], [94, 69, 27, 33, 5, '#e6f7ff', '#1fbf94']].map(([x, y, w, h, r, c, p]) => `<g transform="rotate(${r} ${x + w / 2} ${y})"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2.5" fill="${c}" stroke="#232742" stroke-width="2.4"/><path d="M${x + 5} ${y + 13}h${w - 10}M${x + 5} ${y + 19}h${w - 10}M${x + 5} ${y + 25}h${w - 16}" stroke="#b7bfd3" stroke-width="2.4" stroke-linecap="round"/><circle cx="${x + w / 2}" cy="${y + 4}" r="3.4" fill="${p}" stroke="#232742" stroke-width="1.8"/></g>`).join('')}
    <circle cx="72" cy="27" r="17" fill="#fff" ${bL}/><path d="M72 17v11" stroke="#ff6b5b" stroke-width="6" stroke-linecap="round"/><circle cx="72" cy="36" r="3.4" fill="#ff6b5b"/></svg>`,
  portal: () => `<svg viewBox="0 0 144 100"><ellipse cx="72" cy="95" rx="62" ry="5" fill="#232742" opacity=".18"/><rect x="14" y="84" width="116" height="13" rx="5" fill="#c9cfe6" ${bL}/><rect x="25" y="76" width="94" height="11" rx="4" fill="#dfe4f4" ${bL}/>
    <circle cx="72" cy="44" r="37" fill="#3b2f7a"/><g class="spin">${[0, 1, 2].map(i => `<path d="M72 44m0-30a30 30 0 0 1 26 15" fill="none" stroke="#8fe0ff" stroke-width="7" stroke-linecap="round" transform="rotate(${i * 120} 72 44)"/><path d="M72 44m0-18a18 18 0 0 1 16 10" fill="none" stroke="#c9b6ff" stroke-width="7" stroke-linecap="round" transform="rotate(${i * 120 + 50} 72 44)"/>`).join('')}<circle cx="72" cy="44" r="7" fill="#fff"/></g>
    <circle cx="72" cy="44" r="38" fill="none" stroke="#232742" stroke-width="13"/><circle cx="72" cy="44" r="38" fill="none" stroke="#aab2d6" stroke-width="7.4"/>${Array.from({ length: 8 }, (_, i) => `<path d="M72 2.6v7" stroke="#6a74a8" stroke-width="3" stroke-linecap="round" transform="rotate(${i * 45 + 22.5} 72 44)"/>`).join('')}
    ${[[-52, '#ff6b5b'], [0, '#ffd23f'], [52, '#1fbf94']].map(([r, c]) => `<g transform="rotate(${r} 72 44)"><path d="M72 -1l7 7-7 7-7-7z" fill="${c}" stroke="#232742" stroke-width="2.6" stroke-linejoin="round"/></g>`).join('')}</svg>`,
};
const fountSVG = '<svg viewBox="0 0 72 76"><ellipse cx="36" cy="69" rx="33" ry="5" fill="#232742" opacity=".15"/><path d="M4 48V58Q4 70 36 70Q68 70 68 58V48Z" fill="#c9cfe6" stroke="#232742" stroke-width="3" stroke-linejoin="round"/><ellipse cx="36" cy="48" rx="32" ry="11" fill="#dfe4f4" stroke="#232742" stroke-width="3"/><ellipse cx="36" cy="48" rx="26" ry="7.6" fill="#74c9f7"/><g class="rip"><ellipse cx="36" cy="48" rx="17" ry="4.6" fill="none" stroke="#fff" stroke-width="2" opacity=".9"/></g><rect x="31" y="31" width="10" height="17" rx="2" fill="#aab2d6" stroke="#232742" stroke-width="2.6"/><path d="M36 3l15 8v16l-15 8-15-8V11z" fill="#ffd045" stroke="#232742" stroke-width="3" stroke-linejoin="round"/><path d="M36 19l15-8v16l-15 8z" fill="#e39a1a"/><path d="M36 3l15 8-15 8-15-8z" fill="#fff2bd"/><path d="M36 3l15 8v16l-15 8-15-8V11zM21 11l15 8 15-8M36 19v16" fill="none" stroke="#232742" stroke-width="2.6" stroke-linejoin="round"/></svg>';

// ── 마을 화면 ──
let TP = null;                                                       // 마을에서 서 있던 자리 [x, y, 방향]
const T_GATE = [4, 2, 'down'], T_CLINIC = [1, 9, 'down'];
const enterTown = () => {
  const { M } = mapCanvas(9), [x, y, d] = TP || [...M.start, 'down'];
  clearInterval(F && F.tk);
  F = { town: 1, k: 9, M, px: x, py: y, dir: d, lx: x, ly: y, ents: [], path: [], hold: null, busy: 0, safe: 0, born: Date.now() };
  S.party.slice(1).forEach(u => { const c = freeCell(2); if (c) F.ents.push({ id: EID++, t: 'pet', u, x: c[0], y: c[1] }); });   // 대장 말고 다른 파티 몬스터는 마을에서 논다
};
const rpgTip = () => { S.tip.rpg = 1; save(); openOv(`<h3>새로운 소식!</h3><ul class="help"><li><b>스킬 배틀</b>: 이제 불, 물, 번개, 대지, 얼음 스킬을 골라서 싸운다. 문제를 맞히면 스킬이 나가고, 내 캐릭터도 같이 싸운다! 어떤 원소가 누구에게 잘 통하는지는 비밀. 직접 싸우며 알아내자.</li><li><b>강아지로 변신</b>: 내 모습을 강아지 8종 가운데 고를 수 있다. 캐릭터 화면이나 상점의 꾸미기에서 언제든 바꾼다.</li></ul><div class="row2"><button class="btn w" data-a="closeOv">나중에</button><button class="btn" data-a="who">강아지 고르기</button></div>`); };
const toTown = at => { if (at) TP = at; go('town'); if (!S.tip.town) townTip(S.tot.q > 0); else if (!S.tip.rpg) rpgTip(); };
const warp = cb => {   // 포탈을 지나는 짧은 효과
  sfx('warp'); if (matchMedia('(prefers-reduced-motion:reduce)').matches) return cb();
  V.lockOv = true; ov.innerHTML = '<div class="warp"><i></i><i></i><i></i></div>';
  setTimeout(() => { cb(); const d = document.createElement('div'); d.className = 'warpo'; app.appendChild(d); setTimeout(() => d.remove(), 460); }, 560);
};
ACT.goTown = () => toTown();
ACT.toTown = () => warp(() => toTown(T_GATE));
ACT.portal = () => {
  if (needCure()) return;
  if (S.daily && !S.daily.on && S.tip.ask !== today()) {
    S.tip.ask = today(); save();
    openOv(`<h3>잠깐, 퀘스트는?</h3><p>오늘의 퀘스트를 아직 받지 않았다. 게시판에서 받고 가면 보상을 받을 수 있다!</p><div class="row2"><button class="btn w" data-a="portalGo">그냥 가기</button><button class="btn" data-a="nav" data-v="quest">퀘스트 받기</button></div>`); return;
  }
  ACT.portalGo();
};
ACT.portalGo = () => { closeOv(); warp(() => go('map')); };
const townChip = () => {   // 지도 위 한 줄 알림: 가장 급한 것 하나만
  if (hurtOn()) return `<button class="tchip r" data-a="nav" data-v="clinic">${IC.clinic}몬스터들이 다쳤다! 치료실로</button>`;
  if (hwLeft()) { const c = S.hw.cur, n = c.q.filter(hwDone).length; return `<button class="tchip" data-a="nav" data-v="quest">${IC.quest}${n === c.q.length ? '숙제 끝! 보고하러 가기' : `숙제 ${n}/${c.q.length}${c.due ? ` · ${dday(c.due)}` : ''}`}</button>`; }
  return keepDue() ? `<button class="tchip" data-a="backup">${IC.safe}그만하기 전에 기록 지키기</button>` : '';
};
SCR.town = () => {
  ensureDaily(); enterTown();
  return `${topBar()}<div class="fv tv" id="fv" style="background:${THEME[9].g}"><div class="fw" id="fw" style="width:${F.M.w * TS}px;height:${F.M.h * TS}px"><div id="fe"></div></div>${townChip()}${dpadHTML('mini')}</div>${navBar('town')}`;
};
AFTER.town = () => AFTER.field();
const padSVG = '<svg viewBox="0 0 88 52"><path d="M20 26L12 -34H76L68 26Z" fill="#8fe0ff" opacity=".22"/><ellipse cx="44" cy="28" rx="41" ry="21" fill="#232742"/><ellipse cx="44" cy="27" rx="38" ry="18.5" fill="#aab2d6"/><ellipse cx="44" cy="27" rx="30" ry="13.5" fill="#3b2f7a"/><ellipse cx="44" cy="27" rx="23" ry="9.600" fill="none" stroke="#8fe0ff" stroke-width="3" stroke-dasharray="22 12" class="dsh"/><ellipse cx="44" cy="27" rx="13" ry="5" fill="none" stroke="#c9b6ff" stroke-width="3" stroke-dasharray="14 8" class="dsh"/></svg>';
const townDraw = box => {
  const add = (x, y, cls, html) => { const d = document.createElement('div'); d.className = 'fe ' + cls; d.innerHTML = html; fPos(d, x, y); box.appendChild(d); return d; };
  for (const b of TOWN) { add(b.x, b.y, 'bld b-' + b.id, BLD[b.id]()); const s = add(b.d[0], b.y, `sgn s-${b.id}${townDot(b.id) ? ' dot' : ''}`, `<b>${b.n}</b>`); if (b.id !== 'portal') s.style.zIndex = 62; }
  add(4, 5, 'fnt', fountSVG);
  for (const p of NPCS) add(p.x, p.y, 'npc', `<span class="ab">${avatar({ ...p.a, n: p.n })}</span>`);
};
const say = (x, y, t) => {
  const box = document.getElementById('fe'); if (!box) return; box.querySelectorAll('.say').forEach(d => d.remove());
  const d = document.createElement('div'), w = 236, at = x * TS + TS / 2, l = Math.max(6, Math.min(F.M.w * TS - w - 6, at - w / 2));
  d.className = 'say'; d.textContent = t; d.style.cssText = `left:${l}px;top:${y * TS - 16}px;width:${w}px;--ax:${at - l}px`; box.appendChild(d); sfx('tap'); setTimeout(() => d.remove(), 5200);
};
const petSay = e => { const m = monOf(e.u); if (!m) return; const n = spOf(m).name; say(e.x, e.y, hurtOn() ? `${n}: 아야… 치료실에 데려가 줘.` : `${n}: ${pick(['룰루! 산책은 즐거워.', '다음 던전은 어디야?', '분수 옆이 제일 좋아!', '오늘도 같이 가자!'])}`); };
const tickTown = () => {
  for (const e of F.ents) {
    if (e.t !== 'pet' || !chance(0.4)) continue; const el = document.getElementById('e' + e.id); if (!el) continue;
    const [dx, dy] = pick(Object.values(DIRS)), x = e.x + dx, y = e.y + dy;
    if (!F.M.ok(x, y) || noGo(x, y) || entAt(x, y, e) || (x === F.px && y === F.py)) continue;
    e.x = x; e.y = y; fPos(el, x, y); const b = el.querySelector('.mb'); b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop');
  }
};

// ── 마을 사람들 ──
const npcHead = (id, t) => { const p = NPCS.find(x => x.id === id); return `<div class="npch"><span class="ava">${avatar({ ...p.a, n: p.n })}</span><div class="bub"><b>${p.n}</b><p>${t}</p></div></div>`; };
const MTIPS = ['1은 소수도 아니고 합성수도 아니다.', '짝수인 소수는 2 하나뿐이다.', '서로소인 두 수의 최대공약수는 1이다.', '음수끼리는 절댓값이 클수록 더 작은 수다.', '−1을 짝수 번 곱하면 1, 홀수 번 곱하면 −1이다.', '0으로는 나눌 수 없다.', '괄호 앞이 −이면 괄호를 풀 때 안의 부호가 모두 바뀐다.', '문자와 차수가 모두 같아야 동류항이다.', '등식의 양변에 같은 수를 더해도 등식은 성립한다.', '이항하면 부호가 바뀐다.', '소금물에 물을 더 넣어도 소금의 양은 그대로다.', 'x축 위의 점은 y좌표가 0이다.', '정비례하면 y/x가, 반비례하면 xy가 일정하다.'];
const shopTalk = () => (S.coins < 30 ? '코인이 모자라면 던전에 다녀오렴. 배틀, 퀘스트, 보물상자에서 얻을 수 있단다.' : bagFull() ? '몬스터 가방이 꽉 찼구나! 가방을 늘리면 네 마리를 더 데려올 수 있어.' : pick(['어서 와! 은 큐브를 쓰면 포획 문제가 1개 줄어든단다.', '모험가 레벨이 오르면 더 좋은 장비를 살 수 있어.', '★이 많은 몬스터를 잡으려면 좋은 큐브를 챙겨 가렴.']));
const forgeTalk = () => { const q = Object.keys(GEAR).find(k => S.gear.eq[k] && S.gear.plus[k] < PLUS_MAX && S.coins >= forgeCost(S.gear.plus[k])); return q ? `지금 코인이면 ${gearName(S.gear.eq[q])}${jo(gearName(S.gear.eq[q]), '을', '를')} +${S.gear.plus[q] + 1}로 강화할 수 있겠군! 문제를 맞히면 반드시 강해져.` : '코인을 모아 오면 장비를 더 단단하게 만들어 주지. 틀려도 장비는 깨지지 않아!'; };
const clinicTalk = () => { const n = chartOpen().length; return hurtOn() ? '몬스터들이 다쳤구나! 걱정 마. 틀린 문제를 한 단계씩 고치면 금방 나을 거야.' : n ? `차트에 고칠 문제가 ${n}개 있어. 무엇부터 할지 정하고 한 단계씩 같이 풀어 보자.` : '고칠 문제가 하나도 없네. 정말 멋지다! 틀린 문제가 생기면 언제든 와.'; };
const questTalk = () => { const d = S.daily, h = hwLeft() && S.hw.cur; return h && hwAll(h) ? '숙제를 다 끝냈구나! 선생님께 보고하면 도장을 찍어 주마.' : !d || !d.on ? '오늘의 퀘스트가 붙었단다. 받아 두고 던전으로 떠나렴.' : d.q.some(q => q.p >= q.g && !q.got) ? '퀘스트를 끝냈구나! 보상을 받아 가렴.' : d.q.every(q => q.got) ? '오늘 퀘스트를 모두 끝냈구나. 대단하다! 내일 또 새 퀘스트가 붙는단다.' : h ? '선생님 숙제도 잊지 말고 챙기렴.' : '퀘스트는 하던 만큼 저장된단다. 천천히 해도 괜찮아.'; };
const townTalk = id => ({ shop: shopTalk, forge: forgeTalk, clinic: clinicTalk, quest: questTalk }[id]().replace(/<[^>]+>/g, ''));

// ════════════════ 앱으로 열었을 때 ════════════════
// 설치 안내와 인터넷 없이 열기는 js/app.js가 맡고, 여기서는 게임 쪽 손잡이만 넘겨준다
if (APP) {
  ACT.inst = () => openOv(APP.sheet()); ACT.appAsk = () => { closeOv(); APP.ask(); }; ACT.appOut = () => APP.out();
  const back = () => {   // 휴대폰의 뒤로 가기: 창을 닫거나 앞 화면으로 간다. 더 갈 곳이 없으면 false
    if (ov.innerHTML) { if (!V.lockOv) closeOv(); return true; }
    if (V.s === 'title' || V.s === 'town') return false;
    const b = app.querySelector('[data-a=run],[data-a=ideaOut],.back,.ftop .btn,.top>.btn,[data-a=toTitle]'); if (b) b.click(); else toTown(); return true;
  };
  APP.hook({ back, toast, open: h => { if (V.s === 'title' || /class="ins/.test(ov.innerHTML)) openOv(h); }, again: () => { if (/class="ins/.test(ov.innerHTML)) ACT.inst(); }, calm: () => V.s === 'title' && !ov.innerHTML });
}

// ════════════════ 시작 ════════════════
const boot = data => {
  const local = load(), hs = data && data.save;
  S = hs && hs.started && (!local || (hs.t || 0) > (local.t || 0)) ? migrate(hs) : local || fresh();
  if (S.started) ensureDaily();
  go('title');
  if (APP && !APP.inst && APP.phone) setTimeout(() => { if (V.s === 'title' && !ov.innerHTML) ACT.inst(); }, 700);   // 휴대폰 브라우저로 처음 열면 설치부터 알려 준다
};
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ save: S }));
if (hot && hot.ready) hot.ready(boot); else boot((hot && hot.data) || {});
}
