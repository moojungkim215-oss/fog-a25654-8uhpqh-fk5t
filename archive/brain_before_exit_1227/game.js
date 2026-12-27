// 두뇌 게임방: 손가락으로 눌러서 하는 게임. 문제는 bank.js, 그림은 pics.js, 틀린 그림 장면은 scenes.js
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const R = n => Math.floor(Math.random() * n), rnd = (a, b) => a + R(b - a + 1), one = a => a[R(a.length)];
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const some = (a, n) => mix(a).slice(0, n), josa = (w, a, b) => w + ((w.charCodeAt(w.length - 1) - 0xAC00) % 28 ? a : b);
const LV = ['쉬움', '보통', '어려움', '아주 어려움'], COL = ['#187048', '#1c69aa', '#a8500f', '#a5282d'], STAR = ['★☆☆☆', '★★☆☆', '★★★☆', '★★★★'];
const LVD = ['그림 고르기, 동물 소리', '간단한 계산과 속담', '구구단과 사자성어', '거울 시계와 추리'];
const GAME = ['', '틀린 그림 찾기', '사라진 것 찾기', '순서 기억하기', '그림 세기', '더하기 빼기', '곱하기 나누기', '규칙 찾기', '속담과 낱말', '시간과 날짜', '추리하기'];
const ICON = ['', '나비', '펭귄', '사자', '딸기', '귤', '문어', '꿀벌', '호랑이', '닭', '부엉이'];
const ANI = '개 고양이 토끼 곰 여우 사자 호랑이 원숭이 코끼리 기린 돼지 소 말 양 닭 오리 펭귄 부엉이 개구리 거북이 판다 코알라 사슴 악어 고래 문어 게 나비 꿀벌 달팽이'.split(' ');
const PLA = '사과 바나나 포도 딸기 수박 귤 복숭아 레몬 체리 파인애플 당근 오이 가지 옥수수 토마토 감자 고추 버섯 장미 튤립 해바라기 벚꽃'.split(' ');
const WIN = '눈사람 장갑 목도리 스케이트 썰매 눈송이 외투 양말 밤 만두 군고구마 소나무 종 장화 찻잔 펭귄 양 귤 토끼 부엉이'.split(' ');
const CHEER = ['딩동댕!', '잘하셨어요!', '정답입니다!', '최고예요!', '대단해요!', '멋져요!', '훌륭해요!'], MAS = '토끼 판다 여우 펭귄 코알라 병아리 원숭이 고양이 다람쥐 곰'.split(' ');
const NTH = ['', '첫', '두', '세', '네', '다섯', '여섯', '일곱'];

// ---------- 그림
const urls = {}, svgUrl = s => URL.createObjectURL(new Blob([s], { type: 'image/svg+xml' }));
const src = n => urls[n] ||= svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="512" height="512" viewBox="0 0 ${PICS[n][1]} ${PICS[n][2]}">${PICS[n][0]}</svg>`);
const img = (n, c = '', alt = '') => `<img class="${c}" src="${src(n)}" alt="${alt}" draggable="false">`;

// ---------- 소리
let ac, sound = true;
try { sound = localStorage.getItem('sound') !== '0'; } catch {}
const tone = (f, t = 0, len = .5, v = .16) => { if (!sound) return; try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t; o.frequency.value = f; g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.001, s + len); o.connect(g).connect(ac.destination); o.start(s); o.stop(s + len); } catch {} };
const ding = () => { tone(880); tone(1175, .16); tone(1760, .32, .9); }, pip = () => tone(990, 0, .25, .12), low = () => tone(240, 0, .22, .1);

// ---------- 두 손가락으로 크게 보기. panes가 둘이면 함께 움직입니다.
function zoomer(panes, ratio, onTap) {
  let z = 1, cz = 1, x = 0, y = 0, g = null, moved = false, multi = false; const pts = new Map(), ins = panes.map(p => $('.in', p));
  const base = () => { const W = panes[0].clientWidth, H = panes[0].clientHeight; let w = W, h = H; if (ratio) W / H > ratio ? w = H * ratio : h = W / ratio; return { W, H, w, h }; };
  const draw = live => {
    const b = base(), fit = (v, s, S) => s <= S ? (S - s) / 2 : Math.min(0, Math.max(S - s, v));
    x = fit(x, b.w * z, b.W); y = fit(y, b.h * z, b.H); if (!live) cz = z;
    for (const e of ins) { e.style.width = b.w * cz + 'px'; e.style.height = b.h * cz + 'px'; e.style.transform = `translate(${x}px,${y}px) scale(${z / cz})`; }
  };
  const to = (nz, mx, my) => { nz = Math.min(5, Math.max(1, nz)); x = mx - (mx - x) * nz / z; y = my - (my - y) * nz / z; z = nz; };
  const start = p => { const r = p.getBoundingClientRect(), a = [...pts.values()]; g = { r, z, x, y, a: a.map(q => ({ ...q })) }; };
  for (const p of panes) {
    p.addEventListener('pointerdown', e => { if (!pts.size) moved = multi = false; pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { p.setPointerCapture(e.pointerId); } catch {} if (pts.size > 1) multi = true; start(p); });
    p.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId) || !g) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); const a = [...pts.values()], b = g.a;
      if (a.length > 1 && b.length > 1) {
        const d = (u, v) => Math.hypot(u.x - v.x, u.y - v.y), k = d(a[0], a[1]) / Math.max(20, d(b[0], b[1])), nz = Math.min(5, Math.max(1, g.z * k));
        const mx0 = (b[0].x + b[1].x) / 2 - g.r.left, my0 = (b[0].y + b[1].y) / 2 - g.r.top, mx = (a[0].x + a[1].x) / 2 - g.r.left, my = (a[0].y + a[1].y) / 2 - g.r.top;
        z = nz; x = mx - (mx0 - g.x) * nz / g.z; y = my - (my0 - g.y) * nz / g.z; draw(true);
      } else if (a.length === 1) { const dx = a[0].x - b[0].x, dy = a[0].y - b[0].y; if (Math.hypot(dx, dy) > 12) moved = true; if (z > 1 && moved && !multi) { x = g.x + dx; y = g.y + dy; draw(true); } }
    });
    const up = e => {
      if (!pts.delete(e.pointerId)) return; if (pts.size) return start(p); draw();
      if (!moved && !multi && e.type === 'pointerup') { const r = $('.in', p).getBoundingClientRect(); onTap((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, p, r.width, document.elementFromPoint(e.clientX, e.clientY)); }
    };
    p.addEventListener('pointerup', up); p.addEventListener('pointercancel', up);
    p.addEventListener('gesturestart', e => e.preventDefault());
    p.addEventListener('wheel', e => { e.preventDefault(); const r = p.getBoundingClientRect(); to(z * (e.deltaY < 0 ? 1.15 : 1 / 1.15), e.clientX - r.left, e.clientY - r.top); draw(); }, { passive: false });
  }
  const ro = new ResizeObserver(() => draw()); ro.observe(panes[0]); draw();
  return { step: k => { const b = base(); to(z * k, b.W / 2, b.H / 2); draw(); }, get z() { return z; } };
}
const toolbar = (zm, extra) => { const t = document.createElement('div'); t.className = 'tools'; t.innerHTML = '<button>＋ 크게</button><button>－ 작게</button>'; const b = $$('button', t); b[0].onclick = () => zm.step(1.6); b[1].onclick = () => zm.step(1 / 1.6); if (extra) { const h = document.createElement('button'); h.className = 'f'; h.textContent = extra[0]; h.onclick = extra[1]; t.append(h); } return t; };

// ---------- 놀이 진행
let S = null, tipped = false; const body = $('#body'), C = (l, c = 'qt', t = 'div') => `<${t} class="${c}">${l}</${t}>`;
const blank = s => s.replace(/\(\s+\)/g, '<u></u>');
function start(title, col, qs, home, key) { S = { title, col, qs, i: 0, first: 0, home, key }; $('#play').style.setProperty('--c', col); $('#gt').textContent = title; next(true); }
function next(init) {
  $('.sheet')?.remove(); clearTimeout(S.tm); if (!init) S.i++; if (S.i >= S.qs.length) return finish();
  $('#no').hidden = false; $('#no').textContent = `${S.i + 1} / ${S.qs.length}`; S.miss = 0; S.done = false; body.innerHTML = ''; body.scrollTop = 0; body.style.display = ''; const q = S.qs[S.i]; SHOW[q.type](q);
}
const wrong = () => { S.miss++; low(); };
function win(text, wait = 650) {
  if (S.done) return; S.done = true; if (!S.miss) S.first++; ding(); const me = S, i = S.i;
  S.tm = setTimeout(() => { if (S !== me || S.i !== i) return; const d = document.createElement('div'); d.className = 'sheet'; d.innerHTML = `<div class="m">${img(one(MAS))}<strong>${one(CHEER)}</strong></div><p></p><button class="go">${S.i + 1 < S.qs.length ? '다음 문제' : '끝내기'}</button>`; $('p', d).textContent = text || ''; $('p', d).hidden = !text; $('.go', d).onclick = () => next(); $('#play').append(d); }, wait);
}
function finish() {
  $('#no').hidden = true; body.style.display = 'none'; $('.end')?.remove(); const e = document.createElement('div'); e.className = 'end'; const n = S.qs.length; try { localStorage.setItem('done-' + S.key, '1'); } catch {}
  e.innerHTML = `<div class="row">${some(MAS, 3).map(m => img(m)).join('')}</div><h2>참 잘<br>하셨습니다!</h2><p>${n}문제를 모두 푸셨습니다.${S.first ? `<br>한 번에 맞힌 문제: ${S.first}개` : ''}</p><button class="go">한 번 더 하기</button><button class="go w">다른 게임 하기</button>`;
  const b = $$('.go', e), s = S; b[0].onclick = () => { e.remove(); route(true); }; b[1].onclick = () => { e.remove(); location.hash = s.home; }; $('#play').append(e); ding();
}
// 보기 누르기 (맞는 보기가 여러 개일 수도 있음)
function options(q, box) {
  const w = q.ok || 1, o = mix(q.o.map((t, i) => ({ t: String(t), ok: i < w }))), long = o.some(x => x.t.length > (q.pic ? 99 : 6)), d = document.createElement('div'); let left = w;
  d.className = 'ops ' + (q.pic ? 'pic ' : '') + (o.length === 3 && !long ? 'c3' : long ? '' : 'c2');
  for (const x of o) { const b = document.createElement('button'); b.innerHTML = q.pic ? img(x.t) + '<span></span>' : '<span></span>'; $('span', b).textContent = x.t; b.dataset.ok = x.ok ? 1 : 0;
    b.onclick = () => { if (S.done || b.className) return; if (x.ok) { b.className = 'ok'; if (!--left) { q.after?.(); win(q.why ?? ''); } else pip(); } else { wrong(); b.className = 'x'; body.classList.remove('shake'); void body.offsetWidth; body.classList.add('shake'); } }; d.append(b); }
  box.append(d);
}
const cell = (p, i, name, st = '') => `<button data-i="${i}" aria-label="${p}" style="${st}">${p === '?' ? '<span style="font-size:14cqw;color:#8a97a5">?</span>' : img(p)}${name && p !== '?' ? `<span>${p}</span>` : ''}</button>`;
const board = (ps, cols, name, f) => `<div class="in"><div class="bd ${name ? 'n' : ''}" style="grid-template:repeat(${Math.ceil(ps.length / cols)},minmax(0,1fr))/repeat(${cols},minmax(0,1fr))">${ps.map((p, i) => cell(p, i, name, f?.(i))).join('')}</div></div>`;
const pane = html => { const p = document.createElement('div'); p.className = 'pane'; p.innerHTML = html; return p; };
const wide = () => innerWidth > innerHeight;
const keyTap = (p, f) => p.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b && e.detail === 0) f(b); });

const SHOW = {
  choice(q) {
    const s = document.createElement('div'); s.className = 'st'; s.innerHTML = (q.t ? C(q.t, 'qt') : '') + (q.vis || '') + (q.q?.length ? C(blank(q.q.join(' ')).replace(/([.?]) /g, '$1<br>'), q.big ? 'qt big' : 'qt s') : ''); body.append(s);
    if (q.hint) hints(q, s); options(q, body);
  },
  // 틀린 그림 찾기
  spot(q) {
    const sc = q.sc, A = svgUrl(sc.svg), B = svgUrl([...q.d].sort((a, b) => b.p[0] - a.p[0]).reduce((t, d) => t.slice(0, d.p[0]) + d.p[2] + t.slice(d.p[1]), sc.svg)), left = new Set(q.d), pr = document.createElement('div'); pr.className = 'pair';
    const ps = [A, B].map(u => pane(`<div class="in"><img src="${u}" alt="${sc.name}" draggable="false"></div>`)); pr.append(...ps);
    const top = document.createElement('div'); top.className = 'row'; top.style.fontSize = '22px'; const upd = () => top.innerHTML = `<span>${sc.name}</span><span class="dots" style="color:var(--red)" aria-label="남은 곳 ${left.size}군데">${'●'.repeat(q.d.length - left.size)}${'○'.repeat(left.size)}</span><span>${left.size ? `${left.size}군데 남음` : '다 찾았어요'}</span>`; upd();
    const mark = (d, c, k = 1.12) => ps.map(p => { const m = document.createElement('i'); m.className = 'mk ' + c; const r = Math.min(120, d.r) * k; m.style.cssText = `left:${Math.min(885, Math.max(45, d.x)) / 9.3}%;top:${Math.min(855, Math.max(45, d.y)) / 9}%;width:${r * 2 / 9.3}%`; $('.in', p).append(m); return m; });
    const zm = zoomer(ps, 930 / 900, (nx, ny, p, w) => {
      if (S.done || nx < 0 || ny < 0 || nx > 1 || ny > 1) return; const X = nx * 930, Y = ny * 900, tol = 26 * 930 / w; let hit = null, bd = 1e9;
      for (const d of q.d) { const e = Math.hypot(d.x - X, d.y - Y); if (e < Math.max(d.r * 1.12, 40) + tol * .5 && e < bd) { bd = e; hit = d; } }
      if (hit) { if (left.delete(hit)) { $$('.mk.h').forEach(e => e.remove()); mark(hit, ''); upd(); left.size ? pip() : win(`다른 곳 ${q.d.length}군데를 모두 찾으셨습니다.`, 1100); } }
      else { low(); const n = document.createElement('i'); n.className = 'no'; n.textContent = '×'; n.style.cssText = `left:${nx * 100}%;top:${ny * 100}%`; $('.in', p).append(n); setTimeout(() => n.remove(), 1000); }
    });
    if (!tipped) { tipped = true; const t = document.createElement('div'); t.className = 'tip'; t.innerHTML = '다른 곳을 손가락으로 누르세요.<br>두 손가락을 벌리면 크게 보입니다.'; pr.style.position = 'relative'; pr.append(t); setTimeout(() => t.remove(), 4600); }
    body.append(top, pr, toolbar(zm, ['힌트', () => { if (S.done || $('.mk.h')) return; S.miss++; const m = mark([...left][0], 'h', 1.7); setTimeout(() => m.forEach(e => e.remove()), 3500); }]));
  },
  // 그림판에서 눌러 찾기. two가 있으면 아래 그림과 견주어 찾습니다.
  tap(q) {
    body.innerHTML = C(q.t, 'qt'); const need = new Set(q.a), pr = document.createElement('div'); pr.className = 'pair'; const cols = q.two ? 4 : wide() ? q.wc || q.cols : q.cols, ps = [pane(board(q.ps, cols))]; if (q.two) { ps.push(pane(board(q.two, cols))); ps[0].style.border = '4px solid var(--c)'; }
    const f = (b, p) => { if (!b || S.done || p !== ps[0]) return; const i = +b.dataset.i; if (need.delete(i)) { b.classList.add('ok'); need.size ? pip() : win(q.why); } else if (!q.a.includes(i)) { wrong(); b.classList.add('bad'); } };
    pr.append(...ps); body.append(pr); const zm = zoomer(ps, null, (a, b, p, w, el) => f(el?.closest('[data-i]'), p)); keyTap(ps[0], b => f(b, ps[0]));
    body.append(toolbar(zm, ['힌트', () => { if (S.done) return; S.miss++; const b = $(`[data-i="${[...need][0]}"]`, ps[0]); b.animate([{ background: '#ffe27a' }, { background: 'transparent' }], { duration: 700, iterations: 3 }); }]));
  },
  // 하나씩 눌러 세기
  count(q) {
    body.innerHTML = C(q.t, 'qt') + C('하나씩 눌러 가며 세어 보세요', '', 'p').replace('<p', '<p style="text-align:center;font-weight:700"'); const cols = wide() ? q.wc : q.cols, n = {}, ps = [pane(board(q.ps, cols, false, i => `rotate:${q.rot ? q.rot[i] : 0}deg`))];
    const f = b => { if (!b || S.done || b.querySelector('b')) return; const p = q.ps[+b.dataset.i], k = q.hl.indexOf(p); if (k < 0) { low(); b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 400); return; } n[p] = (n[p] || 0) + 1; pip(); b.insertAdjacentHTML('beforeend', `<b class="${k % 2 ? 't' : ''}">${n[p]}</b>`); };
    body.append(...ps); const zm = zoomer(ps, null, (a, b, p, w, el) => f(el?.closest('[data-i]'))); keyTap(ps[0], f); if (!q.few) body.append(toolbar(zm, ['다시 세기', () => { $$('.bd b').forEach(e => e.remove()); for (const k in n) delete n[k]; }])); options(q, body);
  },
  // 외웠다가 사라진 것 찾기
  miss(q) {
    const see = again => { body.innerHTML = C('잘 기억하세요!', 'qt'); const p = pane(board(q.ps, wide() ? Math.ceil(q.ps.length / 2) : 2, true)); body.append(p); zoomer([p], null, () => {}); const b = document.createElement('button'); b.className = 'go'; b.textContent = '다 외웠어요'; b.onclick = ask; body.append(b); };
    const ask = () => { body.innerHTML = C(q.a.length > 1 ? '사라진 두 가지는 무엇일까요?' : '사라진 것은 무엇일까요?', 'qt'); const r = [...mix(q.ps.filter(x => !q.a.includes(x))), ...q.a.map(() => '?')], p = pane(board(r, wide() ? r.length : q.ps.length > 6 ? 4 : r.length > 4 ? 3 : 2, true)); body.append(p); zoomer([p], null, () => {}); options({ o: [...q.a, ...q.x], ok: q.a.length, pic: true, why: '사라진 것: ' + q.a.join(', ') }, body); };
    see();
  },
  // 차례로 보고 순서대로 누르기
  order(q) {
    const play = () => { let i = 0; const me = S, at = S.i; const step = () => { if (S !== me || S.i !== at) return; if (i >= q.seq.length) return ask(); pip(); body.innerHTML = C(`${i + 1}번째`, 'qt') + `<div class="st">${img(q.seq[i], 'solo')}<div class="qt big">${q.seq[i]}</div></div>` + `<div class="row dots" style="color:var(--c)">${'●'.repeat(i + 1)}${'○'.repeat(q.seq.length - i - 1)}</div>`; i++; S.tm = setTimeout(step, 1900); }; step(); };
    const again = () => { const b = document.createElement('button'); b.className = 'go'; b.style.cssText = 'background:var(--gold);color:var(--ink)'; b.textContent = '순서 다시 보기'; b.onclick = () => { if (S.done) return; S.miss++; play(); }; return b; };
    const ask = () => {
      const why = '순서: ' + q.seq.join(' → '); if (q.one) { body.innerHTML = `<div class="st">${C(q.one.t, 'qt')}</div>`; options({ ...q.one, pic: true, why }, body); return body.append(again()); }
      const want = q.back ? [...q.seq].reverse() : q.seq, all = mix([...q.seq, ...(q.x || [])]); let k = 0; body.innerHTML = C(q.back ? '거꾸로 눌러 보세요<br><small style="font-size:.72em;color:var(--ink)">마지막에 나온 것부터</small>' : '나온 순서대로 눌러 보세요', 'qt');
      const p = pane(board(all, wide() ? Math.min(all.length, 4) : 2, true)), f = b => { if (!b || S.done || b.classList.contains('ok')) return; if (all[+b.dataset.i] === want[k]) { k++; b.classList.add('ok'); b.insertAdjacentHTML('beforeend', `<b>${k}</b>`); k === want.length ? win(why) : pip(); } else { wrong(); b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 400); } };
      body.append(p); zoomer([p], null, (a, b, c, w, el) => f(el?.closest('[data-i]'))); keyTap(p, f); body.append(again());
    };
    body.innerHTML = `<div class="st">${C('그림이 하나씩 나옵니다.<br>순서를 잘 기억하세요.', 'qt')}</div>`; const b = document.createElement('button'); b.className = 'go'; b.textContent = '시작'; b.onclick = play; body.append(b);
  }
};
function hints(q, box) {
  let n = 1; const d = document.createElement('div'); d.className = 'st'; d.style.cssText = 'width:100%;gap:8px;flex:none'; box.prepend(d); box.insertAdjacentHTML('afterbegin', C('나는 누구일까요?', 'qt'));
  const draw = () => { d.innerHTML = q.hint.slice(0, n).map(h => `<div class="hint">${h}</div>`).join('') + (n < 3 ? '<button class="hint off">힌트 더 보기</button>' : ''); const b = $('button', d); if (b) b.onclick = () => { n++; pip(); draw(); }; }; draw();
}

// ---------- 그림으로 보여 주는 문제
const clockSvg = (h, m, mir) => { let t = ''; for (let n = 1; n < 13; n++) { const a = n * Math.PI / 6; t += `<text x="${100 + 74 * Math.sin(a)}" y="${100 - 74 * Math.cos(a)}" dy=".35em" text-anchor="middle" font-size="20" font-weight="900" fill="#1b2430">${n}</text>`; } const L = (a, l, w, c) => `<line x1="100" y1="100" x2="${100 + l * Math.sin(a)}" y2="${100 - l * Math.cos(a)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`; return `<svg viewBox="0 0 200 200" class="solo" style="${mir ? 'transform:scaleX(-1);background:#d6ecf6;border-radius:18px;border:8px solid #96693c' : ''}" role="img" aria-label="시계"><circle cx="100" cy="100" r="94" fill="#fff" stroke="#18548c" stroke-width="7"/>${t}${L((h % 12 + m / 60) * Math.PI / 6, 42, 9, '#d63a2f')}${L(m * Math.PI / 30, 62, 6, '#18548c')}<circle cx="100" cy="100" r="7" fill="#1b2430"/></svg>`; };
const im = (n, x, y, z) => `<image href="${src(n)}" x="${x - z / 2}" y="${y - z / 2}" width="${z}" height="${z}"/>`;
const scaleSvg = (a, na, b, nb) => { const pan = (x, p, n) => { let s = `<path d="M100 26 L${x - 44} 92 M${x} 26 L${x - 44} 92 M${x} 26 L${x + 44} 92" stroke="#1b2430" stroke-width="3" fill="none"/>`.replace('M100 26 L' + (x - 44) + ' 92 ', ''); if (!n) s += `<text x="${x - 14}" y="86" font-size="42" font-weight="900" fill="#d63a2f" text-anchor="middle">?</text>` + im(p, x + 20, 74, 32); else { const z = n < 3 ? 40 : n < 4 ? 32 : 27, c = n < 4 ? n : 3; for (let j = 0; j < n; j++) { const r = Math.floor(j / c), m = Math.min(c, n - r * c); s += im(p, x + (j % c - (m - 1) / 2) * z * .95, 92 - z / 2 - r * z * .85, z); } } return s + `<path d="M${x - 50} 90 Q${x} 122 ${x + 50} 90Z" fill="#c8d2e0" stroke="#1b2430" stroke-width="3"/>`; };
  return `<svg viewBox="0 0 240 150" style="width:min(100%,44dvh);max-height:26dvh" role="img" aria-label="양쪽 무게가 같은 저울"><path d="M108 146 L132 146 L125 26 L115 26Z" fill="#8c6038" stroke="#1b2430" stroke-width="3"/><path d="M60 26 L180 26" stroke="#1b2430" stroke-width="6" stroke-linecap="round"/><circle cx="120" cy="26" r="7" fill="#ffd23f" stroke="#1b2430" stroke-width="3"/>${pan(60, a, na)}${pan(180, b, nb)}</svg>`; };
const near = (a, n, sp = 4, lo = 0) => [a, ...some([...Array(sp * 2 + 1).keys()].map(i => a - sp + i).filter(v => v !== a && v >= lo), n - 1)];
const ops = (a, u = '') => [a, ...some([...new Set([a - 10, a + 10, a - 1, a + 1, a - 2, a + 2])].filter(v => v >= 0 && v !== a), 3)].map(v => v + u);
const picRow = (ps, z) => `<div class="row">${ps.map(p => p.length === 1 && !PICS[p] || /^[+=×?\d]+$/.test(p) ? `<span>${p}</span>` : `<img src="${src(p)}" alt="" style="width:${z};height:${z}">`).join('')}</div>`;
const T1 = m => { m = (m % 720 + 720) % 720 || 720; const h = Math.floor(m / 60) || 12, k = m % 60; return `${h}시${k ? ` ${k}분` : ''}`; };

// 자료 → 문제
const conv = d => {
  if (d.seq) return { type: 'choice', t: '다음에 올 숫자는?', vis: `<div class="row">${d.seq.map(n => `<span class="bx">${n}</span>`).join('')}<span class="bx q">?</span></div>`, o: d.a ? near(d.a, 4, d.a < 30 ? 4 : 6) : [0, 1, 2, 3], why: `정답 ${d.a}. ${d.w}` };
  if (d.box) return { type: 'choice', t: '요술 상자의 비밀은?', vis: `<div class="magic">${d.box.map(([a, b]) => `<span>${a}</span><i>★ →</i><span>${b}</span>`).join('')}<span class="l">${d.n}</span><i>★ →</i><span class="l">?</span></div>`, o: near(d.a, 4, 5), why: `정답 ${d.a}. ${d.w}` };
  if (d.shadow) return { type: 'choice', t: '누구의 그림자일까요?', vis: img(d.shadow, 'solo shadow'), o: d.o, why: d.shadow };
  if (d.hint) return { type: 'choice', hint: d.hint, o: d.o, pic: true, why: d.o[0] };
  const s = d.q.join(' '); return { type: 'choice', t: d.t, q: d.q, big: s.length < 17, o: d.o, pic: !!d.pic, why: d.w || (d.q[0].includes('(') ? s.replace(/\(\s+\)/, d.o[0]) : '정답: ' + d.o[0]) };
};
const GEN = {
  spot(L, n, ids) {
    const pool = ids ? mix(ids) : some([...new Set(SCENES.map(s => s.id))], n);
    return pool.map(id => {
      const sc = one(SCENES.filter(s => s.id === id)), need = L + 2, min = [380, 180, 110, 85][L]; let best = null;
      for (let cut = min; !best || best.length < need; cut -= 25) for (let t = 0; t < 60; t++) { const c = []; for (const d of mix(sc.d)) if (d.px >= cut && c.length < need && c.every(e => Math.hypot(d.x - e.x, d.y - e.y) > d.r + e.r + 14 && (d.p[1] <= e.p[0] || e.p[1] <= d.p[0]) && d.p[0] !== e.p[0])) c.push(d); if (!best || c.length > best.length) best = c; if (best.length === need || cut < 20 && t > 40) { if (cut < 0) return { type: 'spot', sc, d: best }; break; } }
      return { type: 'spot', sc, d: best };
    });
  },
  miss(L, n, pool) { return [...Array(n)].map((_, i) => { const P = pool || (i % 2 ? ANI : PLA), k = [4, 6, 8, 8][L], m = L === 3 ? 2 : 1, s = some(P, k + 4), ps = s.slice(0, k); return { type: 'miss', ps, a: some(ps, m), x: s.slice(k, k + (L ? 4 : 3) - m) }; }); },
  gone(L, n) { return [...Array(n)].map(() => { const k = [8, 8, 12, 16][L], m = L > 1 ? 2 : 1, ps = some([...ANI, ...PLA], k), a = some([...ps.keys()], m); return { type: 'tap', t: `위에는 있고 아래에는 없는 것 ${m === 2 ? '두 가지를' : '하나를'} 눌러 보세요`.replace('위에는', wide() ? '왼쪽에는' : '위에는').replace('아래에는', wide() ? '오른쪽에는' : '아래에는'), ps, two: mix(ps.filter((_, i) => !a.includes(i))), a, why: '없는 것: ' + a.map(i => ps[i]).join(', ') }; }); },
  odd(prs, n, cols, wc) { return prs.map(([a, b]) => { const ps = Array(n).fill(a), k = R(n); ps[k] = b; return { type: 'tap', t: '다른 그림 하나를 눌러 보세요', ps, cols, wc, a: [k], why: '정답: ' + b }; }); },
  order(L, n) { const k = L + 3; return [...Array(n)].map((_, i) => { const s = some(i % 3 === 0 ? ANI : i % 3 === 1 ? PLA : [...ANI, ...PLA], k + 3), seq = s.slice(0, k), x = s.slice(k); if (i % 2 === 0 || !L) return { type: 'order', seq, x: L > 1 ? x.slice(0, L - 1 + (k + L - 1) % 2) : L ? x.slice(0, k % 2) : [x[0]], back: L === 3 && i % 4 === 0 };
    const j = rnd(1, k - 2), ty = L === 1 ? one(['nth', 'next', 'none']) : one(['back', 'next', 'prev', 'none']), oth = (...e) => some(seq.filter(v => !e.includes(v)), 3).concat(x).slice(0, 3);
    return { type: 'order', seq, one: { nth: { t: `${NTH[j + 1]} 번째로 나온 것은?`, o: [seq[j], ...oth(seq[j])] }, back: { t: `뒤에서 ${NTH[k - j]} 번째로 나온 것은?`, o: [seq[j], ...oth(seq[j])] }, next: { t: `${seq[j]} 바로 다음에 나온 것은?`, o: [seq[j + 1], ...oth(seq[j], seq[j + 1])] }, prev: { t: `${seq[j]} 바로 앞에 나온 것은?`, o: [seq[j - 1], ...oth(seq[j], seq[j - 1])] }, none: { t: '나오지 않은 것은?', o: [x[0], ...some(seq, 3)] } }[ty] }; }); },
  count(L, n, pool) { const N = [9, 20, 24, 30][L], P = pool || '토끼 닭 고양이 오리 사과 바나나 딸기 수박 귤 당근 오이 가지 옥수수 장미 튤립 해바라기 나비 버섯 펭귄 돼지'.split(' ');
    return [...Array(n)].map((_, i) => { const [a, b, c, d] = some(P, 4), two = L > 1, sub = L === 3 && i % 2; let na = [rnd(3, 5), rnd(5, 8), rnd(5, 8), rnd(7, 9)][L], nb = two ? rnd(3, 5) : 0; const ps = [...Array(na).fill(a), ...Array(nb).fill(b)]; while (ps.length < N) ps.push(one(two ? [c, d] : L ? [b, c] : [b])); const u = !two && ANI.includes(a) ? '마리' : '개', ans = sub ? na - nb : na + nb;
      return { type: 'count', t: sub ? `${josa(a, '은', '는')} ${b}보다<br>몇 개 더 많을까요?` : two ? `${josa(a, '과', '와')} ${josa(b, '을', '를')}<br>더하면 몇 개일까요?` : `${josa(a, '은', '는')} 몇 ${u}일까요?`, ps: mix(ps), hl: two ? [a, b] : [a], cols: [3, 4, 4, 5][L], wc: [9, 10, 8, 10][L], few: !L, rot: L > 1 ? ps.map(() => rnd(-22, 22)) : null, o: near(ans, 4, 3, 1).map(v => v + u), why: two ? `${a} ${na}개, ${b} ${nb}개. 정답 ${ans}개` : `${a} ${na}${u}` }; }); },
  algebra(L) { return EXTRA.algebra[L].map(r => { let R_, tg, ans, why; if (L === 1) { const [x, y, a, b] = r; R_ = [[x, '+', x, '=', '' + 2 * a], [x, '+', y, '=', '' + (a + b)]]; tg = [y]; ans = b; why = `${x} ${a}, ${y} ${b}`; } else { const [x, y, z, a, b, c] = r; R_ = [[x, '+', x, '=', '' + 2 * a], [x, '+', y, '=', '' + (a + b)], [y, '+', z, '=', '' + (b + c)]]; tg = L === 2 ? [z] : [x, '+', z]; ans = L === 2 ? c : a + c; why = `${x} ${a}, ${y} ${b}, ${z} ${c}`; }
    return { type: 'choice', t: '그림마다 숨은 숫자가 있어요', vis: `<div class="pt">${R_.map(x => picRow(x, '54px')).join('')}</div>` + picRow([...tg, '=', '?'], '76px'), o: near(ans, 4, 4, 1), why }; }); },
  scale(L) { return EXTRA.scale[L].map(r => { let v, ans, why, A = r[0], B = r[1], k = 1, Z; if (L === 1) { const [, , , n, m] = r; ans = n * m; k = m; Z = B; v = scaleSvg(A, 1, B, n) + scaleSvg(A, m, B, 0); why = `${A} 1개는 ${B} ${n}개, ${A} ${m}개는 ${B} ${ans}개`; } else { Z = r[2]; const m = L === 2 ? 1 : r[3], x = L === 2 ? r[3] : r[4], y = L === 2 ? r[4] : r[5]; ans = x * y / m; v = scaleSvg(A, m, B, x) + scaleSvg(B, 1, Z, y); why = `${A} 1개는 ${B} ${x / m}개, ${B} 1개는 ${Z} ${y}개`; } return { type: 'choice', t: `${A} ${k}개는<br>${Z} 몇 개와 무게가 같을까요?`, vis: v, o: near(ans, 4, 3, 1).map(n => n + '개'), why }; }); },
  legs(L) { return EXTRA.legs[L].map(D => { const e = Object.entries(D), n = e.reduce((s, [a, c]) => s + EXTRA.legn[a] * c, 0), ps = e.flatMap(([a, c]) => Array(c).fill(a)); return { type: 'choice', t: '다리는 모두 몇 개일까요?', vis: picRow(ps, ps.length > 6 ? '68px' : '84px'), o: [n, ...some([n - 6, n - 4, n - 2, n + 2, n + 4, n + 6].filter(v => v > 0), 3)].map(v => v + '개'), why: e.map(([a, c]) => `${a} ${EXTRA.legn[a]} × ${c} = ${EXTRA.legn[a] * c}`).join(', ') + (e.length > 1 ? `. 모두 ${n}개` : '') }; }); },
  clocks(L) { return [...Array(6)].map((_, i) => { const h = rnd(1, 12); if (!L) { const m = i % 2 ? 30 : 0, a = h * 60 + m; return { type: 'choice', t: '몇 시일까요?', vis: clockSvg(h, m), o: [a, a + 60, a - 120].map(T1), why: `${T1(a)}입니다. 짧은 바늘이 시, 긴 바늘이 분이에요` }; }
    if (L === 3) { let a = h * 60 + one([0, 10, 20, 30, 40, 50]); const mir = 720 - a % 720; if (mir % 720 === a % 720) a += 10; return { type: 'choice', t: '거울에 비친 시계예요.<br>진짜 시간은?', vis: clockSvg(Math.floor(a / 60), a % 60, true), o: [...new Set([a, 720 - a % 720, a + 60, a - 60, a + 10].map(T1))].slice(0, 4), why: `진짜 시간은 ${T1(a)}입니다` }; }
    const m = one([0, 10, 20, 30, 40, 50]), dl = L === 1 ? one([10, 20, 30, 60]) : one([40, 50, 70, 90, -20, -40]), a = h * 60 + m + dl, ab = Math.abs(dl), s = (ab >= 60 ? '1시간' : '') + (ab > 60 ? ' ' : '') + (ab % 60 ? ab % 60 + '분' : ''); return { type: 'choice', t: `이 시계에서 ${s} ${dl > 0 ? '뒤는' : '전은'}<br>몇 시일까요?`, vis: clockSvg(h, m), o: [a, a + 60, a - 60, a + 20].map(T1), why: `지금 ${T1(h * 60 + m)}, ${s} ${dl > 0 ? '뒤는' : '전은'} ${T1(a)}` }; }); },
  sums(L) { return [...Array(6)].map((_, i) => { let s, a; if (L === 1) { const x = rnd(11, 39), y = rnd(5, 19); i % 2 ? (s = `${x} + ${y}`, a = x + y) : (s = `${x + y} − ${y}`, a = x); } else if (L === 2) { const x = rnd(25, 59), y = rnd(16, 38); i % 2 ? (s = `${x} + ${y}`, a = x + y) : (s = `${x + y} − ${y}`, a = x); } else { const x = 5 * rnd(6, 12), y = 5 * rnd(3, 6), w = 5 * rnd(2, 5); i % 2 ? (s = `${x} + ${y} − ${w}`, a = x + y - w) : (s = `${x} − ${y} + ${w}`, a = x - y + w); } return { type: 'choice', q: [s + ' = ?'], big: true, o: ops(a), why: `${s} = ${a}` }; }); },
  easySum() { return [...Array(10)].map((_, i) => { const p = one(PLA), a = rnd(1, 5), b = rnd(1, 4), n = a + b; return i % 3 === 2 && a > 1 ? { type: 'choice', t: `${n}개에서 ${b}개를 먹었어요.<br>몇 개 남았을까요?`, vis: picRow(Array(n).fill(p), '66px'), o: near(a, 3, 2, 0).map(v => v + '개'), why: `${n} − ${b} = ${a}` } : { type: 'choice', t: '모두 몇 개일까요?', vis: picRow([...Array(a).fill(p), '+', ...Array(b).fill(p)], '66px'), o: near(n, 3, 2, 1).map(v => v + '개'), why: `${a} + ${b} = ${n}` }; }); },
  easyMul() { return [...Array(10)].map((_, i) => { const p = one(PLA), k = rnd(2, 3), n = rnd(2, k === 2 ? 5 : 4); if (i % 2) return { type: 'choice', t: `${k * n}개를 ${k}명이 똑같이 나누면<br>한 사람에 몇 개일까요?`, vis: picRow(Array(k * n).fill(p), '58px'), o: near(n, 3, 2, 1).map(v => v + '개'), why: `한 사람에 ${n}개씩입니다` }; return { type: 'choice', t: `${n}개씩 ${k}접시예요.<br>모두 몇 개일까요?`, vis: Array(k).fill(`<div class="pt">${picRow(Array(n).fill(p), '46px')}</div>`).join(''), o: near(k * n, 3, 3, 1).map(v => v + '개'), why: Array(k).fill(n).join(' + ') + ` = ${k * n}` }; }); },
  easyPat() { return [...Array(10)].map((_, i) => { const [a, b, c] = some(i % 2 ? ANI : PLA, 3), P = [[a, b, a, b, a], [a, a, b, a, a], [a, b, c, a, b], [a, b, b, a, b]][i % 4], n = [b, b, c, b][i % 4]; return { type: 'choice', t: '다음에 올 그림은?', vis: picRow([...P, '?'], 'min(17vw,96px)'), o: [n, ...[a, b, c].filter(x => x !== n)], pic: true, why: '정답: ' + n }; }); },
  zodiac() { const Z = '쥐 소 호랑이 토끼 용 뱀 말 양 원숭이 닭 개 돼지'.split(' '); return [...Array(4)].map((_, i) => { const k = (R(12) + i) % 12, n = Z[(k + 1) % 12]; return { type: 'choice', t: `열두 띠에서<br>${Z[k]} 다음은 누구일까요?`, vis: img(Z[k], 'solo'), o: [n, ...some(Z.filter(z => z !== n && z !== Z[k]), 2)], pic: true, why: `${Z[k]} 다음은 ${n}입니다` }; }); }
};
// 여러 묶음에서 고르게 뽑기
const blend = (n, ...gs) => { gs = gs.map(mix).filter(g => g.length); const r = []; while (r.length < n && gs.some(g => g.length)) for (const g of gs) if (g.length && r.length < n) r.push(g.pop()); return mix(r); };
const bank = (L, k) => (BANK[L][k] || []).map(conv);
const DAY = d => /요일|며칠|몇 월|일 뒤/.test(d.q?.join(''));
function make(L, k) {
  switch (k) {
    case 1: return GEN.spot(L, 5);
    case 2: return L ? blend(10, GEN.miss(L, 6), GEN.gone(L, 5)) : blend(10, GEN.miss(0, 6), GEN.gone(0, 4));
    case 3: return GEN.order(L, 8);
    case 4: return GEN.count(L, 8);
    case 5: return L ? blend(10, bank(L, 5).filter(q => !q.big), GEN.sums(L), GEN.algebra(L)) : GEN.easySum();
    case 6: return L ? blend(10, bank(L, 6).filter(q => q.big), bank(L, 6).filter(q => !q.big), GEN.legs(L)) : GEN.easyMul();
    case 7: return L ? blend(10, bank(L, 7).filter(q => q.t.startsWith('다음')), bank(L, 7).filter(q => !q.t.startsWith('다음'))) : GEN.easyPat();
    case 8: return blend(10, bank(L, 8).filter(q => q.pic), bank(L, 8).filter(q => !q.pic));
    case 9: return L ? blend(10, GEN.clocks(L), bank(L, 9).filter(DAY), bank(L, 9).filter(q => !DAY(q))) : blend(8, GEN.clocks(0), GEN.zodiac());
    case 10: return L ? blend(10, bank(L, 10).filter(q => q.hint), bank(L, 10).filter(q => !q.hint && !q.pic), bank(L, 10).filter(q => q.pic && !q.hint), GEN.scale(L)) : blend(10, bank(0, 10).filter(q => q.pic), bank(0, 10).filter(q => !q.pic));
  }
}
const JAN = [
  { name: '틀린 그림 찾기', sub: '겨울 풍경 6장', make: () => GEN.spot(1, 6, [21, 22, 23, 24, 25, 26]), pic: () => svgUrl(SCENES.find(s => s.id === 26).svg) },
  { name: '겨울 그림 퀴즈', sub: '찾고, 기억하고, 세기', p: 1, make: () => [...GEN.odd([['눈송이', '별'], ['장갑', '양말'], ['군고구마', '감자'], ['양', '염소'], ['밤', '양파']], 20, 4, 7), ...GEN.miss(0, 2, WIN), ...GEN.miss(1, 3, WIN), ...GEN.count(1, 5, ['귤', '눈사람', '장갑', '양', '군고구마', '밤', '만두', '펭귄', '양말'])], pic: () => src('눈사람') },
  { name: '옛날 이야기 퀴즈', bar: '옛날 이야기', sub: '그 시절 겨울과 새해', make: () => JAN_STORY.map(d => conv({ ...d, w: d.w || '정답: ' + d.o[0] })), pic: () => svgUrl(SCENES.find(s => s.id === 23).svg) }
];

// ---------- 화면 바꾸기 (주소 끝의 #으로)
function route(again) {
  const h = location.hash.slice(1), m = h.match(/^(lv|g|jan)-(\d)(?:-(\d+))?$/); if (S) clearTimeout(S.tm); S = null; $$('.sheet,.end').forEach(e => e.remove()); const show = id => { for (const i of ['home', 'pick', 'play']) $('#' + i).hidden = i !== id; if (!again) scrollTo(0, 0); };
  if (m?.[1] === 'lv' && LV[m[2]]) {
    const L = +m[2]; show('pick'); $('#pick').style.setProperty('--c', COL[L]); $('#ptitle').textContent = LV[L]; $('#pstar').textContent = STAR[L]; $('#pg').innerHTML = GAME.slice(1).map((g, i) => { let d = false; try { d = localStorage.getItem(`done-g-${L}-${i + 1}`); } catch {} return `<button data-g="${i + 1}">${img(ICON[i + 1])}${g}${d ? '<em>했어요</em>' : ''}</button>`; }).join(''); return;
  }
  if (m?.[1] === 'g' && LV[m[2]] && GAME[m[3]]) { show('play'); return start(GAME[m[3]], COL[m[2]], make(+m[2], +m[3]), 'lv-' + m[2], h); }
  if (m?.[1] === 'jan' && JAN[m[2] - 1]) { const j = JAN[m[2] - 1]; show('play'); return start(j.bar || j.name, '#18548c', j.make(), '', h); }
  show('home');
}
$('#heroimg').src = svgUrl(SCENES.find(s => s.id === 21).svg);
$('#mg').innerHTML = JAN.map((j, i) => `<button data-h="jan-${i + 1}"><img class="${j.p ? 'p' : ''}" src="${j.pic()}" alt=""><div><b>${j.name}</b><span>${j.sub}</span></div></button>`).join('');
$('#lv').innerHTML = LV.map((l, i) => `<button data-h="lv-${i}" style="--c:${COL[i]}"><div><b>${l}</b>${LVD[i]}</div><i>${STAR[i]}</i></button>`).join('');
document.addEventListener('click', e => { const b = e.target.closest('[data-h],[data-g]'); if (b) location.hash = b.dataset.h || 'g-' + location.hash.slice(4) + '-' + b.dataset.g; });
$('#pback').onclick = () => location.hash = ''; $('#back').onclick = () => location.hash = S?.home ?? '';
const sl = () => $('#snd').textContent = sound ? '소리 켬' : '소리 끔'; sl(); $('#snd').onclick = () => { sound = !sound; sl(); try { localStorage.setItem('sound', sound ? '1' : '0'); } catch {} pip(); };
$('#site').hidden = !/firstonegroup|github\.io|127\.0/.test(location.hostname);
addEventListener('hashchange', () => route()); route();
window.__game = { get S() { return S; }, make, JAN }; // 점검용
}
