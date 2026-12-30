/* 몬스터 큐브 — 앱으로 쓰기. 앱 주소로 올린 판에만 들어간다 (클로드 링크 판에는 없다).
   하는 일: 홈 화면에 설치하는 안내, 카톡 안에서 열렸을 때 진짜 브라우저로 보내기, 인터넷 없이 열기와 새 판 받기, 휴대폰의 뒤로 가기 단추. */
window.MCAPP = (() => {
  'use strict';
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), and = /Android/.test(ua);
  const inst = matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true;   // 홈 화면 아이콘으로 열었다
  const kakao = /KAKAOTALK/i.test(ua), inapp = kakao || /Instagram|FBAN|FBAV|NAVER\(|Line\/|DaumApps|; wv\)/i.test(ua), sam = /SamsungBrowser/i.test(ua), home = location.href.split(/[?#]/)[0];
  const ipad = /iPad/.test(ua) || (ios && /Macintosh/.test(ua)), sf = +(ua.match(/Version\/(\d+)/) || [])[1] || 0, cri = /CriOS/.test(ua);   // sf: 사파리 판. 26부터는 iPhone OS 숫자가 18에 멈춰 있어서 이 숫자로 안다
  let G = null, ask = null, done = false;   // G: 게임이 넘겨준 것, ask: 안드로이드의 설치 창

  // ── 카톡 안에서 열리면 바로 사파리나 크롬으로 보낸다. 카톡 안에서는 설치가 안 되고 기록도 따로 쌓인다 ──
  const outside = () => { if (kakao) location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(home); };
  if (kakao && !inst) addEventListener('load', () => setTimeout(() => { try { if (sessionStorage.getItem('mc.out')) return; sessionStorage.setItem('mc.out', '1'); } catch (e) { /* 저장 못 함 */ } outside(); }, 400));   // 다 불러온 뒤에 보낸다. 불러오는 중에 보내면 게임이 뜨다가 멈춘다

  // ── 그림 ──
  const I = 'fill="none" stroke="#1c6fe0" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"', sv = s => `<svg class="ici" viewBox="0 0 28 28" aria-hidden="true">${s}</svg>`;
  const share = sv(`<path d="M9 11H6.500v13h15V11H19M14 16.500V3.500M9.500 7.500L14 3l4.500 4.500" ${I}/>`), dots = sv('<circle cx="14" cy="14" r="11.500" fill="#fff" stroke="#8b93ab" stroke-width="1.600"/><g fill="#232742"><circle cx="8.500" cy="14" r="1.900"/><circle cx="14" cy="14" r="1.900"/><circle cx="19.500" cy="14" r="1.900"/></g>'), kebab = sv('<g fill="#232742"><circle cx="14" cy="6.500" r="2.300"/><circle cx="14" cy="14" r="2.300"/><circle cx="14" cy="21.500" r="2.300"/></g>');
  const burger = sv('<path d="M5 8h18M5 14h18M5 20h18" fill="none" stroke="#232742" stroke-width="2.600" stroke-linecap="round"/>'), plus = sv(`<rect x="4.500" y="4.500" width="19" height="19" rx="5" ${I}/><path d="M14 9.500v9M9.500 14h9" ${I}/>`), icon = '<img class="ici big" src="icons/icon-192.png" alt="">';
  const li = L => `<ol class="ins">${L.map(x => `<li>${x}</li>`).join('')}</ol>`, last = `홈 화면에 생긴 ${icon} <b>몬스터 큐브</b>를 눌러서 연다. 끝!`;
  const close = '<button class="btn w" style="width:100%;margin-top:10px" data-a="closeOv">닫기</button>', keep = '<p class="insn">기록은 <b>아이콘으로 연 앱</b>에 따로 쌓인다. 먼저 설치하고 시작하자.</p>';
  const sheet = () => {
    if (done) return `<h3>설치했다!</h3><p style="text-align:center;margin:12px 0">${icon}</p><p>홈 화면에서 이 아이콘을 찾아 누르면 앱이 열린다. 이제 이 창은 닫아도 된다.</p>${close}`;
    if (inapp) return `<h3>브라우저로 열기</h3><p>${kakao ? '카톡' : '이 앱'} 안에서는 설치할 수 없다. ${ios ? '사파리' : '크롬이나 삼성 인터넷'}에서 열어야 한다.</p>${kakao ? '<button class="btn" style="width:100%;margin:4px 0 12px" data-a="appOut">브라우저로 열기</button><p class="insn">눌러도 안 열리면 화면 구석의 점 세 개나 공유 단추에서 <b>다른 브라우저로 열기</b>를 누른다.</p>' : '<p class="insn">화면 구석의 점 세 개를 누르고 <b>다른 브라우저로 열기</b>를 고른다.</p>'}${close}`;
    if (ask) return `<h3>앱으로 설치하기</h3><p>한 번만 설치하면 아이콘을 눌러 바로 열 수 있다. 인터넷이 없어도 된다.</p><button class="btn" style="width:100%;margin-top:6px" data-a="appAsk">설치하기</button>${close}`;
    if (ios) {   // 아이폰은 판마다 공유 단추의 자리가 다르다 (26은 주소 오른쪽 점 세 개, 27은 주소 왼쪽 세 줄)
      const seen = `화면에 ${share} 단추가 바로 보이면 그것부터 누른다.`, one = cri ? `주소 오른쪽의 <b>공유</b> ${share} 단추를 누른다.` : ipad ? `위쪽 주소 옆의 <b>공유</b> ${share} 단추를 누른다. 안 보이면 ${burger} 단추나 ${dots} 단추 안에 있다.` : sf >= 27 ? `주소 왼쪽의 ${burger} 단추를 누르고 <b>공유</b> ${share} 단추를 누른다. ${seen}` : sf === 26 ? `주소 오른쪽의 ${dots} 단추를 누르고 <b>공유</b> ${share} 단추를 누른다. ${seen}` : `화면 아래의 <b>공유</b> ${share} 단추를 누른다.`;
      return `<h3>앱으로 설치하기</h3>${li([one, `<b>홈 화면에 추가</b> ${plus} 단추를 누른다. 안 보이면 목록을 내리거나 <b>더 보기</b>를 누른다.`, `${sf >= 26 ? '<b>웹 앱으로 열기</b>를 켜 둔 채로 ' : ''}<b>추가</b>를 누른다.`, last])}${keep}${close}`;
    }
    if (and) return `<h3>앱으로 설치하기</h3>${li(sam ? [`화면 아래의 메뉴 ${burger} 단추를 누른다.`, `<b>현재 페이지 추가</b>를 누르고 <b>홈 화면</b>을 고른다.`, '<b>추가</b>를 누른다.', last] : [`오른쪽 위의 ${kebab} 단추를 누른다.`, `<b>홈 화면에 추가</b>를 누르고 <b>설치</b>를 고른다.`, last])}${close}`;
    return `<h3>앱으로 설치하기</h3>${li(['휴대폰이나 태블릿에서 이 주소를 열면 홈 화면에 설치할 수 있다.', '컴퓨터의 크롬에서는 주소창 오른쪽의 설치 단추를, 맥의 사파리에서는 <b>파일</b> 메뉴의 <b>Dock에 추가</b>를 누른다.'])}${close}`;
  };
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; if (G) G.again(); });
  addEventListener('appinstalled', () => { ask = null; done = true; if (G) G.open(sheet()); });

  // ── 인터넷 없이 열기. 새 판은 뒤에서 받아 두고, 첫 화면에 있을 때만 갈아 끼운다 (하던 배틀이 끊기지 않게) ──
  if ('serviceWorker' in navigator && window.isSecureContext) {
    const sw = navigator.serviceWorker, had = !!sw.controller; let fresh = false;
    const swap = () => { if (fresh && (G ? G.calm() : performance.now() > 6000)) { fresh = false; location.reload(); } };   // 게임이 아예 안 떴다면 새 판이 고쳐 줄 수 있으니 그냥 바꾼다
    sw.addEventListener('controllerchange', () => { if (had) { fresh = true; swap(); } });   // 처음 설치한 때(had가 아님)는 이미 새 판이다
    setInterval(swap, 1500);
    sw.register('sw.js').then(reg => document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); }), () => { /* 저장 공간이 없는 브라우저에서는 그냥 인터넷으로 연다 */ });
  }
  if (inst && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});   // 기록을 함부로 지우지 말아 달라고 부탁한다

  // ── 안드로이드의 뒤로 가기: 앱이 꺼지는 대신 창을 닫거나 앞 화면으로 간다 ──
  if (inst && and && Math.min(screen.width, screen.height) < 600) try { screen.orientation.lock('portrait').catch(() => {}); } catch (e) { /* 못 잠그는 브라우저 */ }
  let guard = false; const put = () => { if (!guard) { guard = true; try { history.pushState({ g: 1 }, ''); } catch (e) { guard = false; } } };
  if (inst && and) {
    document.addEventListener('click', put, true);
    addEventListener('popstate', () => { guard = false; if (G && G.back()) put(); else if (G) G.toast('한 번 더 누르면 앱이 꺼진다'); });
  }
  const paint = dark => { const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = dark ? '#2a3158' : '#4fb8e8'; };   // 맨 위 시계 줄의 색
  return { inst, ios, and, inapp, phone: ios || and, paint, sheet, hook: g => { G = g; }, out: outside, ask: () => { if (!ask) return; const a = ask; ask = null; a.prompt(); a.userChoice.then(r => { if (r.outcome !== 'accepted' && G) G.open(sheet()); }, () => {}); } };
})();
