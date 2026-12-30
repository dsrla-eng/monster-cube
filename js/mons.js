/* 몬스터 큐브 — 몬스터 도감. 모든 몬스터는 이 게임을 위해 새로 만든 오리지널이다(그림은 mochi.js).
   형태(form) 하나가 도감 번호 하나. 같은 계통(line)은 레벨이 오르면 다음 형태로 진화한다. */
const MONS = (() => {
  'use strict';
  const INK = '#232742';
  const SP = [], byId = {};
  const P = (b, l, d) => ({ b, l, d });
  const form = o => { o.no = SP.length + 1; SP.push(o); byId[o.id] = o; return o; };
  // 계통 만들기: base는 공통, forms는 형태별로 덮어쓰기
  const line = (base, forms) => forms.forEach((f, i) => form({ ...base, ...f, stage: f.stage || i + 1, next: forms[i + 1] ? forms[i + 1].id : null, evoLv: forms[i + 1] ? forms[i + 1].at : null }));

  // ── 스타터 (평면도형 → 입체도형으로 진화) ──
  line({ reg: -1, type: '도형', body: 'tri', ears: 'cat', mouth: 'cat', whisk: 1, cheek: 1, feet: 'paw', tail: 'cat', col: P('#ff9f43', '#ffd29a', '#e0702a'), belly: '#fff1dc' }, [
    { id: 'semo', name: '세모냥', sym: '△', desc: '꼭짓점이 3개인 고양이. 귀 끝까지 정확히 세모 모양이다.' },
    { id: 'ppul', name: '뿔냥', at: 10, sym: '▲', head: 'pyr', brow: 1, desc: '평면에서 일어서기 시작했다. 머리 위에 작은 삼각뿔이 솟았다.' },
    { id: 'pyrami', name: '피라미냥', at: 20, sym: '▲', head: 'pyr', big: 1, brow: 1, aura: '#ffd29a', desc: '네 면이 모두 삼각형인 입체가 되었다. 모든 각을 한눈에 꿰뚫어 본다.' }]);
  line({ reg: -1, type: '도형', body: 'cube', ears: 'bear', mouth: 'muzzle', cheek: 1, feet: 'paw', arms: 'nub', col: P('#4d96ff', '#a9ccff', '#2f6fdb'), belly: '#e3efff' }, [
    { id: 'nemo', name: '네모곰', sym: '□', desc: '네 각이 모두 직각인 곰. 줄을 맞춰 서는 것을 좋아한다.' },
    { id: 'block', name: '블록곰', at: 10, sym: '■', pat: 'blocks', brow: 1, desc: '두께가 생겨 블록처럼 차곡차곡 쌓인다.' },
    { id: 'cube', name: '큐브곰', at: 20, sym: '■', iso: 1, brow: 1, aura: '#a9ccff', desc: '여섯 면이 모두 똑같은 정사각형인 정육면체 곰.' }]);
  line({ reg: -1, type: '도형', body: 'round', mouth: 'beak', cheek: 1, feet: 'paw', arms: 'flip', col: P('#2bb3c0', '#9be7ef', '#178a96'), belly: '#ffffff' }, [
    { id: 'dong', name: '동글펭', sym: '○', desc: '어느 쪽에서 봐도 동그란 펭귄.' },
    { id: 'guseul', name: '구슬펭', at: 10, sym: '●', shine: 1, brow: 1, desc: '데굴데굴 굴러다니는 구슬이 되었다.' },
    { id: 'planet', name: '행성펭', at: 20, sym: '●', ring: 1, shine: 1, brow: 1, aura: '#9be7ef', desc: '완전한 구가 되어 스스로 도는 행성이 되었다.' }]);

  // ── 지역 몬스터 (지역 = 개념원리 중단원) ──
  const R = (reg, a, b, boss) => { line(a[0], a[1]); line(b[0], b[1]); form({ reg, boss: 1, stage: 3, ...boss }); };
  R(0,
    [{ reg: 0, type: '소수', body: 'round', pat: 'melon', mouth: 'smile', cheek: 1, feet: 'paw', col: P('#4fc36b', '#a7ecb4', '#2f9a4c'), belly: '#ff7b8a', seeds: 1 },
      [{ id: 'yaksubak', name: '약수박', head: 'leaf', desc: '배에 박힌 씨앗 수가 늘 약수의 개수와 같다. 씨앗을 짝지어 세면 하나도 빠뜨리지 않는다.' },
       { id: 'baesubak', name: '배수박', at: 12, head: 'sprout', brow: 1, desc: '덩굴이 2배, 3배로 끝없이 뻗어 나간다.' }]],
    [{ reg: 0, type: '소수', body: 'cube', mouth: 'beak', wings: 'bird', head: 'crest', feet: 'paw', col: P('#c08b5c', '#f1d2b0', '#8e5d34'), belly: '#fff4e3', sym: 'p' },
      [{ id: 'sosuri', name: '소수리', desc: '1과 자기 자신으로만 나누어지는 깃털을 가졌다. 혼자 나는 것을 좋아한다.' },
       { id: 'hapsuri', name: '합성수리', at: 12, head: 'crystal', brow: 1, desc: '작은 소수리들이 곱해져 태어났다. 깃털을 소인수분해하면 원래 모습이 보인다.' }]],
    { id: 'geodeup', name: '거듭제곰', type: '소수', body: 'cube', ears: 'bear', mouth: 'fang', head: 'crown', eyes: 'sharp', arms: 'nub', feet: 'paw', col: P('#b5523b', '#f0a98f', '#7d3322'), belly: '#ffe1d6', sym: 'aⁿ', aura: '#ffb199', desc: '같은 수를 거듭 곱할수록 강해진다. 배의 작은 숫자가 지수다.' });
  R(1,
    [{ reg: 1, type: '공약', body: 'cube', ears: 'horn', mouth: 'snout', pat: 'spots', feet: 'paw', col: P('#f2f2f2', '#ffffff', '#c9c9cf'), belly: '#ffffff', sym: '1' },
      [{ id: 'seorosong', name: '서로송아지', desc: '두 마리가 늘 붙어 다니지만 공통으로 가진 약수는 1뿐이다.' },
       { id: 'seoroso', name: '서로소', at: 12, brow: 1, bell: 1, desc: '최대공약수가 1이라는 것을 온몸으로 증명하는 소.' }]],
    [{ reg: 1, type: '공약', body: 'cube', ears: 'round', mouth: 'smile', face: 1, tail: 'curl', feet: 'paw', arms: 'nub', col: P('#c9874a', '#f6d6ae', '#8f5a2a'), belly: '#f6d6ae', sym: '÷' },
      [{ id: 'gongyak', name: '공약숭이', desc: '두 무더기 바나나를 똑같이 나눌 수 있는 수를 귀신같이 찾는다.' },
       { id: 'choedae', name: '최대공약숭이', at: 12, head: 'tuft', brow: 1, desc: '공약수 중 가장 큰 송이만 골라 먹는다.' }]],
    { id: 'lcmryong', name: '최소공배룡', type: '공약', body: 'cube', ears: 'horn', wings: 'bat', tail: 'spike', mouth: 'fang', eyes: 'sharp', head: 'crown', feet: 'paw', col: P('#36c2a0', '#9df0d9', '#1d8a70'), belly: '#d8fff3', sym: '×', aura: '#9df0d9', desc: '두 시계가 처음으로 동시에 울리는 순간에만 깨어난다.' });
  R(2,
    [{ reg: 2, type: '부호', body: 'cube', mouth: 'beak', wings: 'bird', head: 'tuft', feet: 'paw', col: P('#5ab8ff', '#c8e9ff', '#2f86d6'), belly: '#eef8ff', sym: '0' },
      [{ id: 'jeongsuri', name: '정수리', desc: '머리 꼭대기 깃털이 0을 기준으로 양쪽으로 갈라진다.' },
       { id: 'yurisuri', name: '유리수리', at: 12, shine: 1, brow: 1, sym: '½', desc: '유리처럼 맑은 분수 날개로 정수 사이의 빈칸까지 날아다닌다.' }]],
    [{ reg: 2, type: '부호', body: 'cube', ears: 'bear', mouth: 'muzzle', whisk: 1, tail: 'cat', feet: 'paw', col: P('#ff8a3d', '#ffd0a6', '#c75a17'), belly: '#fff0e2' },
      [{ id: 'buhorang', name: '부호랑이', pat: 'split', desc: '몸 왼쪽은 음수, 오른쪽은 양수. 둘이 싸우면 0으로 돌아간다.' },
       { id: 'jeoldae', name: '절대호랑이', at: 12, pat: 'stripes', col: P('#ffc233', '#ffe8a3', '#d99a0e'), sym: '| |', brow: 1, desc: '부호를 떼어 내고 원점까지의 거리만 남겼다.' }]],
    { id: 'yeongha', name: '영하늑대', type: '부호', body: 'cube', ears: 'cat', mouth: 'fang', eyes: 'sharp', tail: 'fluffy', head: 'crown', feet: 'paw', col: P('#9fd3f0', '#e8f7ff', '#5f9fc4'), belly: '#ffffff', sym: '−', aura: '#cdefff', desc: '영하의 온도를 −로 다룬다. 울음소리가 수직선 끝까지 울린다.' });
  R(3,
    [{ reg: 3, type: '계산', body: 'wide', ears: 'mini', mouth: 'snout', cheek: 1, feet: 'paw', col: P('#a78bfa', '#ddd0ff', '#7254d8'), belly: '#f1ebff' },
      [{ id: 'deohama', name: '더하마', sym: '+', desc: '같은 수를 계속 더하는 것을 좋아한다.' },
       { id: 'gophama', name: '곱하마', at: 12, sym: '×', brow: 1, desc: '같은 수를 계속 더하다가 곱셈을 깨우쳤다.' }]],
    [{ reg: 3, type: '계산', body: 'tall', mouth: 'beak', wings: 'bird', feet: 'paw', col: P('#f7f7f2', '#ffffff', '#c9cbd6'), belly: '#ffffff' },
      [{ id: 'ppaegi', name: '빼기러기', sym: '−', desc: '하늘을 날며 같은 수를 하나씩 빼 나간다.' },
       { id: 'nanugi', name: '나누기러기', at: 12, sym: '÷', head: 'crest', brow: 1, desc: '같은 수를 계속 빼다 보니 나눗셈이 되었다.' }]],
    { id: 'sachik', name: '사칙문어', type: '계산', body: 'round', feet: 'tent', mouth: 'smile', eyes: 'sharp', head: 'crown', col: P('#ff5d8f', '#ffb3c9', '#c93565'), belly: '#ffe3ec', sym: '+−×÷', aura: '#ffc2d6', desc: '네 다리에 +, −, ×, ÷를 들고 있다. 괄호 안부터 공격한다.' });
  R(4,
    [{ reg: 4, type: '문자', body: 'cube', ears: 'cat', mouth: 'cat', whisk: 1, cheek: 1, feet: 'paw', col: P('#7c6cff', '#c9c2ff', '#5146d8'), belly: '#ece9ff' },
      [{ id: 'xnyang', name: '엑스냥', tail: 'cat', sym: 'x', desc: '값이 정해지지 않은 고양이. 무엇이든 될 수 있다.' },
       { id: 'dahang', name: '다항냥', at: 12, tail: 'multi', sym: 'x+1', brow: 1, desc: '항마다 꼬리가 하나씩. 동류항끼리는 꼬리가 묶여 있다.' }]],
    [{ reg: 4, type: '문자', body: 'jar', head: 'lid', eyes: 'dot', mouth: 'smile', cheek: 1, col: P('#e39b5a', '#f8cfa3', '#b06a2e'), belly: '#ffe8cf' },
      [{ id: 'hangari', name: '항아리', sym: '2x', desc: '같은 문자, 같은 차수끼리만 담는다.' },
       { id: 'dongryu', name: '동류항아리', at: 12, sym: '2x+3x', arms: 'nub', brow: 1, desc: '동류항을 담으면 한 번에 정리해서 내놓는다.' }]],
    { id: 'gwalho', name: '괄호골렘', type: '문자', body: 'cube', pat: 'blocks', eyes: 'glow', mouth: 'line', arms: 'block', head: 'crown', feet: 'paw', col: P('#8d99ae', '#c7cfdd', '#5c6678'), belly: '#dfe4ec', sym: '( )', aura: '#d7deea', desc: '몸이 ( ), { }, [ ] 블록으로 되어 있다. 안쪽 괄호부터 부숴야 한다.' });
  R(5,
    [{ reg: 5, type: '등식', body: 'cube', ears: 'mini', mouth: 'muzzle', whisk: 1, cheek: 1, arms: 'nub', feet: 'paw', col: P('#a0714f', '#f0d9c0', '#6e4a30'), belly: '#f0d9c0', face: 1 },
      [{ id: 'haedal', name: '해달', sym: 'x=', desc: '방정식을 참이 되게 하는 값만 골라 먹는다.' },
       { id: 'haegyeol', name: '해결달', at: 12, sym: '✓', brow: 1, desc: '어떤 방정식이든 대입해서 확인까지 끝낸다.' }]],
    [{ reg: 5, type: '등식', body: 'wide', shell: 1, eyes: 'dot', mouth: 'smile', cheek: 1, feet: 'paw', col: P('#57c785', '#b6f0cb', '#2f9a5c'), belly: '#e6fbe9' },
      [{ id: 'deungsik', name: '등식거북', sym: '=', desc: '등껍질이 양팔 저울처럼 늘 수평을 지킨다.' },
       { id: 'hangdeung', name: '항등거북', at: 12, sym: '≡', brow: 1, desc: '어떤 값을 넣어도 균형이 무너지지 않는다.' }]],
    { id: 'suphinx', name: '수핑크스', type: '등식', body: 'cube', mane: 1, ears: 'cat', mouth: 'smile', eyes: 'sharp', head: 'crown', feet: 'paw', col: P('#f2c14e', '#ffe7a8', '#c08f1c'), belly: '#fff3cf', sym: '?', aura: '#ffe7a8', desc: '신전 입구에서 방정식 수수께끼를 낸다. 답을 대입해 보이면 길을 비켜 준다.' });
  R(6,
    [{ reg: 6, type: '활용', body: 'wide', mouth: 'muzzle', whisk: 1, cheek: 1, arms: 'flip', col: P('#8fb4cc', '#dcebf5', '#5a87a6'), belly: '#f0f7fc', sym: '%' },
      [{ id: 'sogeum', name: '소금물개', desc: '물을 아무리 마셔도 몸속 소금의 양은 그대로다.' },
       { id: 'jinhan', name: '진한물개', at: 12, col: P('#5f86a3', '#b9d3e6', '#3d6280'), head: 'crystal', brow: 1, desc: '소금을 더 모아 농도가 진해졌다.' }]],
    [{ reg: 6, type: '활용', body: 'cube', arms: 'claw', head: 'antenna2', eyes: 'round', mouth: 'smile', feet: 'paw', pat: 'bands', col: P('#ff6b4a', '#ffb7a3', '#c9442a'), belly: '#ffe0d6', sym: '₩' },
      [{ id: 'wonga', name: '원가재', desc: '물건을 처음 들여온 가격을 집게에 꼭 쥐고 있다.' },
       { id: 'jeongga', name: '정가재', at: 12, sym: '₩+', brow: 1, desc: '이익을 붙여 몸값이 올랐다.' }]],
    { id: 'sokryeok', name: '속력고래', type: '활용', body: 'wide', tail: 'fish', head: 'spout', mouth: 'smile', eyes: 'sharp', pat: 'belly', col: P('#3a86ff', '#a8ccff', '#1f5fcf'), belly: '#dfeeff', sym: '→', crown2: 1, aura: '#b7d6ff', desc: '거리 = 속력 × 시간을 외치며 바다를 가른다.' });
  R(7,
    [{ reg: 7, type: '좌표', body: 'cube', ears: 'cat', wings: 'bat', mouth: 'fang', feet: 'paw', col: P('#5b5f97', '#a9addb', '#3a3d6e'), belly: '#e3e5ff' },
      [{ id: 'jeombak', name: '점박쥐', pat: 'dots', desc: '몸의 점 하나하나가 좌표다.' },
       { id: 'jwapyo', name: '좌표박쥐', at: 12, pat: 'grid', sym: '(x,y)', brow: 1, desc: '(x, y) 순서를 절대 헷갈리지 않는다.' }]],
    [{ reg: 7, type: '좌표', body: 'cube', pat: 'quad', ears: 'flop', mouth: 'muzzle', cheek: 1, tail: 'cat', feet: 'paw', col: P('#ffd166', '#fff0c2', '#d9a521'), belly: '#fff7dc' },
      [{ id: 'sabunmeong', name: '사분멍', desc: '몸이 네 부분으로 나뉜 강아지. 축 위에서는 잠이 든다.' },
       { id: 'sabundae', name: '사분대장', at: 12, head: 'cap', brow: 1, desc: '네 사분면을 순찰하는 대장.' }]],
    { id: 'phoenix', name: '꺾은선봉황', type: '좌표', body: 'cube', wings: 'big', head: 'flame', tail: 'zig', mouth: 'beak', eyes: 'sharp', feet: 'paw', col: P('#ff7b39', '#ffd08a', '#d34b16'), belly: '#fff0d6', crown2: 1, aura: '#ffc58a', desc: '날아간 길이 꺾은선그래프로 하늘에 남는다.' });
  R(8,
    [{ reg: 8, type: '비례', body: 'round', mouth: 'smile', cheek: 1, feet: 'paw', col: P('#7bd389', '#c6f3cd', '#3f9e52'), belly: '#ecfbef' },
      [{ id: 'saessak', name: '비례새싹', head: 'sprout', sym: 'y=ax', desc: '하루가 2배가 되면 키도 정확히 2배가 된다.' },
       { id: 'namu', name: '정비례나무', at: 12, head: 'tree', sym: 'y=ax', brow: 1, desc: '원점에서 곧게 뻗은 줄기를 가졌다.' }]],
    [{ reg: 8, type: '비례', body: 'tall', tail: 'snake', mouth: 'tongue', pat: 'scales', eyes: 'round', col: P('#ff8fb1', '#ffd1df', '#d95c85'), belly: '#ffeef3' },
      [{ id: 'gokseon', name: '곡선뱀', sym: 'xy', desc: '곱이 늘 일정하도록 몸을 휜다.' },
       { id: 'ssanggok', name: '쌍곡뱀', at: 12, hood: 1, sym: 'xy=𝑘', brow: 1, desc: '원점을 사이에 두고 두 갈래 몸이 마주 본다.' }]],
    { id: 'birye', name: '비례대왕', type: '비례', body: 'cube', cape: 1, ears: 'mini', mouth: 'smile', eyes: 'sharp', head: 'crown', arms: 'nub', feet: 'paw', col: P('#4361ee', '#a3b4ff', '#2a3fb8'), belly: '#e6ebff', sym: '∝', aura: '#b6c3ff', desc: '정비례와 반비례를 모두 다스리는 1학기의 마지막 수호자.' });
  form({ id: 'gaegeun', name: '개근룡', reg: 99, stage: 3, type: '전설', body: 'cube', ears: 'horn', wings: 'big', tail: 'spike', mouth: 'smile', head: 'halo', pat: 'rainbow', feet: 'paw', col: P('#ff9ec7', '#ffe0ee', '#e0609a'), belly: '#fff6fa', sym: '7', aura: '#ffe08a', desc: '7일 동안 하루도 빠짐없이 모험한 사람에게만 나타난다.' });

  // ── 숙제 도장으로만 만나는 몬스터 (3개·6개·10개) ──
  form({ id: 'dojang', name: '도장토끼', reg: 98, stage: 2, type: '숙제', desc: '숙제를 끝낸 곳마다 깡충 뛰어가 도장을 콩 찍는다.' });
  form({ id: 'yeonpil', name: '연필고슴', reg: 98, stage: 3, type: '숙제', desc: '등에 돋은 연필이 짧아질수록 실력이 늘어난다. 풀이는 꼭 한 줄씩 쓴다.' });
  form({ id: 'chamjal', name: '참잘햇님', reg: 98, stage: 3, type: '숙제', desc: '도장 10개를 모은 사람에게만 떠오르는 해. 배에는 늘 100점이 적혀 있다.' });

  // ── 던전 전용 몬스터 (지역마다 1종, 돌아다니기에서만 만난다. 진화하지 않는다) ──
  const D = (reg, id, name, type, desc) => form({ id, name, reg, dun: 1, stage: 2, type, next: null, evoLv: null, desc });
  D(0, 'soinsa', '소인수사슴', '소수', '뿔이 갈라질 때마다 수가 두 수의 곱으로 쪼개진다. 뿔 끝에는 언제나 소수만 남는다.');
  D(1, 'gongsu', '공약수련', '공약', '두 꽃잎이 겹치는 자리에만 공약수가 모인다. 그 자리에서 가장 큰 수가 최대공약수다.');
  D(2, 'sujik', '수직선인장', '부호', '두 팔을 쭉 뻗으면 수직선이 된다. 배꼽이 원점 0이고, 오른쪽 팔로 갈수록 큰 수다.');
  D(3, 'gyesan', '계산양', '계산', '한쪽 뿔은 +, 다른 쪽 뿔은 −. 뿔을 부딪치기 전에 늘 부호부터 확인한다.');
  D(4, 'dahangs', '다항식빵', '문자', '항을 한 장씩 겹쳐 구운 식빵. 동류항끼리는 노릇하게 한 장으로 합쳐진다.');
  D(5, 'bangjeong', '방정식물', '등식', '머리 위 저울이 늘 평평하다. 왼쪽에 물을 주면 오른쪽에도 꼭 똑같이 준다.');
  D(6, 'nongdo', '농도깨비', '활용', '배 속에서 소금물이 출렁인다. 물을 마셔도 소금의 양은 그대로라 농도만 낮아진다.');
  D(7, 'jwapyob', '좌표범', '좌표', '무늬 하나하나에 순서쌍이 있다. x좌표부터 읽지 않으면 길을 잃는다.');
  D(8, 'banbi', '반비례서판다', '비례', '꼬리가 2배로 길어지면 굵기는 절반이 된다. 얼굴의 두 줄은 반비례 그래프를 닮았다.');

  // ── 원소 (배틀 상성). f 불, w 물, t 번개, e 대지, i 얼음. 한 던전에 서너 가지가 섞여 있다 ──
  const EL = { f: 'semo ppul pyrami geodeup ppaegi nanugi sachik dahangs phoenix banbi dojang chamjal', w: 'dong guseul planet yaksubak baesubak lcmryong gongsu deohama gophama haedal haegyeol bangjeong sogeum jinhan sokryeok gokseon ssanggok',
    t: 'sosuri hapsuri gongyak choedae buhorang jeoldae xnyang dahang suphinx sabunmeong sabundae birye gaegeun', e: 'nemo block cube soinsa seorosong seoroso sujik gyesan hangari dongryu gwalho deungsik hangdeung wonga jeongga jwapyob saessak namu yeonpil', i: 'jeongsuri yurisuri yeongha nongdo jeombak jwapyo' };
  for (const e in EL) for (const id of EL[e].split(' ')) byId[id].el = e;

  // ════════ 그리기: mochi.js('말랑 찹쌀떡' 스타일)가 그린다 ════════
  let uid = 0;
  const MO = () => (typeof MOCHI !== 'undefined' ? MOCHI : require('./mochi.js'));
  function draw(sp, o = {}) { return MO().svg(sp, ++uid, o.cls); }

  // ── 능력치 ──
  const stats = (sp, lv) => {
    const st_ = sp.boss ? 3 : sp.stage;
    return { hp: 24 + lv * 6 + (st_ - 1) * 10, atk: 10 + lv * 2 + (st_ - 1) * 4 };
  };
  const xpNeed = lv => 20 + lv * 10;
  const regionWild = reg => SP.filter(s => s.reg === reg && !s.boss && s.stage === 1);
  const regionAll = reg => SP.filter(s => s.reg === reg);
  const boss = reg => SP.find(s => s.reg === reg && s.boss);
  return { SP, byId, draw, stats, xpNeed, regionWild, regionAll, boss, starters: ['semo', 'nemo', 'dong'] };
})();
if (typeof module !== 'undefined') module.exports = MONS;
