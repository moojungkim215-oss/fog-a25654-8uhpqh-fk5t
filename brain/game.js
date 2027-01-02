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
let ac;
const tone = (f, t = 0, len = .5, v = .16) => { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t; o.frequency.value = f; g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.001, s + len); o.connect(g).connect(ac.destination); o.start(s); o.stop(s + len); } catch {} };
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
function start(title, col, qs, home, key) { S = { title, col, qs, i: 0, first: 0, home, key }; $('#play').style.setProperty('--c', col); $('#gt').textContent = title; $('#no').hidden = true; let at = 0; try { at = +localStorage.getItem('at-' + key) || 0; } catch {}
  if (!(at > 0 && at < qs.length)) return next(true); const me = S; body.style.display = ''; body.innerHTML = `<div class="st">${img(one(MAS), 'solo')}${C(`지난번에 ${at}문제까지<br>하셨어요`, 'qt')}</div>`;
  const b = ['이어서 하기', '처음부터 하기'].map((t, i) => { const e = document.createElement('button'); e.className = 'go'; e.textContent = t; if (i) e.style.cssText = 'background:#fff;color:var(--c);border:4px solid var(--c)'; body.append(e); return e; }); b[0].onclick = () => { if (S !== me) return; S.i = at; S.cont = true; next(true); }; b[1].onclick = () => { if (S === me) next(true); }; }
function next(init) {
  $('.sheet')?.remove(); clearTimeout(S.tm); if (!init) S.i++; try { S.i && S.i < S.qs.length ? localStorage.setItem('at-' + S.key, S.i) : localStorage.removeItem('at-' + S.key); } catch {} if (S.i >= S.qs.length) return finish();
  $('#no').hidden = false; $('#no').textContent = `${S.i + 1} / ${S.qs.length}`; S.miss = 0; S.done = false; body.innerHTML = ''; body.scrollTop = 0; body.style.display = ''; const q = S.qs[S.i]; SHOW[q.type](q);
}
const wrong = () => { S.miss++; low(); };
function win(text, wait = 650) {
  if (S.done) return; S.done = true; if (!S.miss) S.first++; ding(); const me = S, i = S.i;
  S.tm = setTimeout(() => { if (S !== me || S.i !== i) return; const d = document.createElement('div'); d.className = 'sheet'; d.innerHTML = `<div class="m">${img(one(MAS))}<strong>${one(CHEER)}</strong></div><p></p><button class="go">${S.i + 1 < S.qs.length ? '다음 문제' : '끝내기'}</button>`; $('p', d).textContent = text || ''; $('p', d).hidden = !text; $('.go', d).onclick = () => next(); $('#play').append(d); }, wait);
}
function finish() {
  $('#no').hidden = true; body.style.display = 'none'; $('.end')?.remove(); const e = document.createElement('div'); e.className = 'end'; const n = S.qs.length; try { localStorage.setItem('done-' + S.key, '1'); } catch {}
  e.innerHTML = `<div class="row">${some(MAS, 3).map(m => img(m)).join('')}</div><h2>참 잘<br>하셨습니다!</h2><p>${n}문제를 모두 푸셨습니다.${S.first && !S.cont ? `<br>한 번에 맞힌 문제: ${S.first}개` : ''}</p><button class="go">한 번 더 하기</button><button class="go w">다른 게임 하기</button>`;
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
  if (MAKE2[k]) return MAKE2[k](L);
  switch (k) {
    case 1: return GEN.spot(L, 10);
    case 2: return L ? blend(10, GEN.miss(L, 6), GEN.gone(L, 5)) : blend(10, GEN.miss(0, 6), GEN.gone(0, 4));
    case 3: return GEN.order(L, 10);
    case 4: return GEN.count(L, 10);
    case 5: return L ? blend(10, bank(L, 5).filter(q => !q.big), GEN.sums(L), GEN.algebra(L)) : GEN.easySum();
    case 6: return L ? blend(10, bank(L, 6).filter(q => q.big), bank(L, 6).filter(q => !q.big), GEN.legs(L)) : GEN.easyMul();
    case 7: return L ? blend(10, bank(L, 7).filter(q => q.t.startsWith('다음')), bank(L, 7).filter(q => !q.t.startsWith('다음'))) : GEN.easyPat();
    case 8: return blend(10, bank(L, 8).filter(q => q.pic), bank(L, 8).filter(q => !q.pic));
    case 9: return L ? blend(10, GEN.clocks(L), bank(L, 9).filter(DAY), bank(L, 9).filter(q => !DAY(q))) : blend(10, GEN.clocks(0), GEN.zodiac());
    case 10: return L ? blend(10, bank(L, 10).filter(q => q.hint), bank(L, 10).filter(q => !q.hint && !q.pic), bank(L, 10).filter(q => q.pic && !q.hint), GEN.scale(L)) : blend(10, bank(0, 10).filter(q => q.pic), bank(0, 10).filter(q => !q.pic));
  }
}
const JAN = [
  { name: '틀린 그림 찾기', sub: '겨울 풍경 속 다른 곳', make: () => { const w = [21, 22, 23, 24, 25, 26]; return [...GEN.spot(1, 6, w), ...GEN.spot(2, 6, w).slice(0, 4)]; }, pic: () => svgUrl(SCENES.find(s => s.id === 26).svg) },
  { name: '겨울 그림 퀴즈', sub: '찾고, 기억하고, 세기', p: 1, make: () => [...GEN.odd([['눈송이', '별'], ['장갑', '양말'], ['군고구마', '감자'], ['양', '염소'], ['밤', '양파']], 20, 4, 7), ...GEN.miss(0, 2, WIN), ...GEN.miss(1, 3, WIN), ...GEN.count(1, 5, ['귤', '눈사람', '장갑', '양', '군고구마', '밤', '만두', '펭귄', '양말'])], pic: () => src('눈사람') },
  { name: '옛날 이야기 퀴즈', bar: '옛날 이야기', sub: '그 시절 겨울과 새해', make: () => JAN_STORY.map(d => conv({ ...d, w: d.w || '정답: ' + d.o[0] })), pic: () => svgUrl(SCENES.find(s => s.id === 23).svg) }
];

// ---------- 새 게임 8가지 (11~18번)
const NEW = ['단어 찾기', '과일 스도쿠', '장보기 기억', '거스름돈 계산', '길 찾기', '속담 완성하기', '순서 맞추기', '숨은그림찾기'];
GAME.push(...NEW);
{
  const ic = (k, s) => { PICS['새' + k] = [s, 100, 100]; ICON[k] = '새' + k; }, K = '#1b2430', tx = (x, y, t, z = 30, c = K) => `<text x="${x}" y="${y}" font-size="${z}" font-weight="900" text-anchor="middle" fill="${c}" font-family="'Noto Sans KR','Apple SD Gothic Neo',sans-serif">${t}</text>`;
  const sq = (x, y, f, z = 40) => `<rect x="${x}" y="${y}" width="${z}" height="${z}" rx="8" fill="${f}" stroke="${K}" stroke-width="4"/>`;
  ic(11, sq(8, 8, '#ffe27a') + sq(52, 8, '#ffe27a') + sq(8, 52, '#fff') + sq(52, 52, '#fff') + tx(28, 39, '단') + tx(72, 39, '어') + tx(28, 83, '가') + tx(72, 83, '나'));
  ic(12, sq(8, 8, '#fff') + sq(52, 8, '#dff3e4') + sq(8, 52, '#dff3e4') + sq(52, 52, '#fff') + `<circle cx="28" cy="30" r="13" fill="#e8443a"/><path d="M28 18q2-8 9-8" stroke="#3f8a3a" stroke-width="4" fill="none"/><circle cx="72" cy="28" r="13" fill="#f58a1f"/><circle cx="28" cy="72" r="13" fill="#f58a1f"/>` + tx(72, 83, '?', 32, '#d63a2f'));
  ic(13, `<path d="M18 36h64l-7 54H25Z" fill="#f2a65a" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M34 46V28a16 16 0 0 1 32 0v18" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/><path d="M38 68l9 9 17-19" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`);
  ic(14, `<rect x="6" y="18" width="88" height="42" rx="6" fill="#bfe3c0" stroke="${K}" stroke-width="4"/>` + tx(50, 50, '$', 32, '#187048') + `<circle cx="32" cy="74" r="17" fill="#d9dee4" stroke="${K}" stroke-width="4"/><circle cx="68" cy="74" r="17" fill="#e2a06a" stroke="${K}" stroke-width="4"/>` + tx(32, 80, '25', 16) + tx(68, 80, '1', 16));
  ic(15, `<rect x="8" y="8" width="84" height="84" rx="8" fill="#eef7e6" stroke="${K}" stroke-width="5"/><path d="M8 36h46M36 64h56M64 8v34M36 64v28" stroke="${K}" stroke-width="5" fill="none"/><path d="M22 22h30q0 0 0 0M78 24v27H22v27" stroke="#d63a2f" stroke-width="6" stroke-dasharray="1 11" stroke-linecap="round" fill="none"/>`);
  ic(16, `<path d="M10 14h80v50H48L30 84V64H10Z" fill="#fff" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>` + tx(50, 50, '속담', 30, '#7a4a2a'));
  ic(17, [['1', '#ffe27a', 6], ['2', '#b9dcf2', 37], ['3', '#f7c1b8', 68]].map(([n, c, y]) => `<rect x="10" y="${y}" width="80" height="26" rx="8" fill="${c}" stroke="${K}" stroke-width="4"/>` + tx(26, y + 20, n, 20) + `<path d="M42 ${y + 13}h38" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`).join(''));
  ic(18, `<path d="M64 64l24 24" stroke="${K}" stroke-width="13" stroke-linecap="round"/><circle cx="42" cy="42" r="32" fill="#d6ecf6" stroke="${K}" stroke-width="6"/><path d="M42 58s-17-10-17-20a9 9 0 0 1 17-4a9 9 0 0 1 17 4c0 10-17 20-17 20Z" fill="#e8443a"/>`);
}
const el = (c, h = '', t = 'div') => { const e = document.createElement(t); e.className = c; e.innerHTML = h; return e; };
const shake = e => { e.classList.remove('shake'); void e.offsetWidth; e.classList.add('shake'); };
const btns = (...a) => { const t = el('tools'); for (const [n, f, c] of a) { const b = el(c || '', n, 'button'); b.onclick = f; t.append(b); } return t; };
const flash = (e, c = '#ffe27a') => e?.animate([{ background: c }, {}], { duration: 700, iterations: 3 });

// 1. 단어 찾기
const wordGrid = (N, k, L, th) => {
  const dirs = L < 2 ? [[1, 0], [0, 1]] : L < 3 ? [[1, 0], [0, 1], [1, 1]] : [[1, 0], [0, 1], [1, 1], [1, -1]];
  for (let tr = 0; ; tr++) {
    if (!th || tr > 60) th = one(Object.keys(WORDS)); const W = []; for (const w of mix(WORDS[th].split(' '))) if (w.length <= Math.min(N, [3, 4, 5, 5][L]) && W.length < k && !W.some(v => v.includes(w) || w.includes(v))) W.push(w); if (W.length < k) continue;
    const g = Array(N * N).fill(''); let ok = true;
    W.sort((a, b) => b.length - a.length).forEach((w, i) => { if (!ok) return; for (let t = 0; t < 200; t++) { const [dx, dy] = i < dirs.length && t < 60 ? dirs[dirs.length - 1 - i] : one(dirs), x = R(N), y = R(N), ex = x + dx * (w.length - 1), ey = y + dy * (w.length - 1); if (ex < 0 || ey < 0 || ex >= N || ey >= N) continue; const at = [...w].map((_, j) => (y + dy * j) * N + x + dx * j); if (at.some((p, j) => g[p] && g[p] !== w[j])) continue; at.forEach((p, j) => g[p] = w[j]); return; } ok = false; });
    if (!ok) continue; const fill = [...WORDS[th].replace(/ /g, '') + '가나다라마바사아자하고노도로모보소오주지기리이']; return { type: 'words', th, W: mix(W), g: g.map(c => c || one(fill)), N };
  }
};
SHOW.words = q => {
  const { N, g } = q, left = new Set(q.W), hue = ['#ffd76a', '#a9dcf5', '#f9b9ad', '#b9e6a8', '#dcc4f5', '#ffc48a', '#a8e6dc']; let a = null, down = null;
  body.append(el('qt', `<small class="sub">${N > 6 ? '가로, 세로, 비스듬히 숨어 있어요' : '가로와 세로로 숨어 있어요'}</small>${q.th}`), el('chips', q.W.map(w => `<span data-w="${w}">${w}</span>`).join('')));
  const wrap = el('st sq'), G = el('wg', g.map((c, i) => `<button data-i="${i}">${c}</button>`).join('')); G.style.setProperty('--n', N); wrap.append(G); const B = [...G.children];
  const line = (p, r) => { const x = p % N, y = p / N | 0, X = r % N, Y = r / N | 0, n = Math.max(Math.abs(X - x), Math.abs(Y - y)); if (!n || (X !== x && Y !== y && Math.abs(X - x) !== Math.abs(Y - y))) return null; return [...Array(n + 1)].map((_, i) => (y + (Y - y) / n * i) * N + x + (X - x) / n * i); };
  const clear = () => { B.forEach(b => b.classList.remove('sel')); a = null; };
  const check = (p, r) => { const l = line(p, r), s = l?.map(i => g[i]).join(''), t = l && [...left].find(w => w === s || w === [...s].reverse().join('')); clear(); if (!t) { wrong(); shake(G); return; } left.delete(t); const c = hue[q.W.indexOf(t) % hue.length]; l.forEach(i => { B[i].style.background = c; B[i].classList.add('f'); }); const ch = $(`[data-w="${t}"]`); ch.style.background = c; ch.classList.add('f'); left.size ? pip() : win(`${q.W.length}개를 모두 찾으셨습니다.`); };
  const at = e => { const b = document.elementFromPoint(e.clientX, e.clientY)?.closest('.wg [data-i]'); return b ? +b.dataset.i : null; };
  G.addEventListener('pointerdown', e => { if (S.done) return; down = at(e); });
  G.addEventListener('pointermove', e => { if (down === null || S.done) return; const p = at(e); if (p === null || p === down) return; const l = line(down, p); B.forEach((b, i) => b.classList.toggle('sel', !!l?.includes(i) || i === down)); });
  const tap = p => { if (a === null) { a = p; B[p].classList.add('sel'); } else if (a === p) clear(); else check(a, p); };
  addEventListener('pointerup', G.up = e => { if (!G.isConnected) return removeEventListener('pointerup', G.up); if (down === null || S.done) return; const p = at(e), d = down; down = null; if (p === null) return clear(); if (p === d) tap(p); else { a = null; check(d, p); } });
  G.addEventListener('pointercancel', () => { down = null; clear(); }); G.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b && e.detail === 0 && !S.done) tap(+b.dataset.i); });
  body.append(wrap, el('say lo', '첫 글자를 누르고, 끝 글자를 누르세요'), btns(['힌트 보기', () => { if (S.done) return; S.miss++; const w = [...left][0]; for (let i = 0; i < N * N; i++) if (g[i] === w[0]) for (let j = 0; j < N * N; j++) { const l = line(i, j); if (l?.length === w.length && l.map(k => g[k]).join('') === w) { flash($(`[data-w="${w}"]`)); return flash(B[i], '#ff8f6b'); } } }, 'f']));
};

// 2. 과일 스도쿠
const FR = '딸기 바나나 포도 귤 수박 키위'.split(' ');
const sudoku = (n, h, w, blanks) => {
  const ok = (g, i, v) => { const r = i / n | 0, c = i % n, y = (r / h | 0) * h, x = (c / w | 0) * w; for (let k = 0; k < n; k++) if (g[r * n + k] === v || g[k * n + c] === v || g[(y + (k / w | 0)) * n + x + k % w] === v) return false; return true; };
  const count = (g, max) => { let bi = -1, bo = null; for (let i = 0; i < n * n; i++) if (!g[i]) { const o = []; for (let v = 1; v <= n; v++) if (ok(g, i, v)) o.push(v); if (!bo || o.length < bo.length) { bi = i; bo = o; if (o.length < 2) break; } } if (bi < 0) return 1; let s = 0; for (const v of bo) { g[bi] = v; s += count(g, max - s); g[bi] = 0; if (s >= max) break; } return s; };
  const sol = Array(n * n).fill(0), fill = () => { let bi = -1, bo = null; for (let i = 0; i < n * n; i++) if (!sol[i]) { const o = []; for (let v = 1; v <= n; v++) if (ok(sol, i, v)) o.push(v); if (!bo || o.length < bo.length) { bi = i; bo = o; } } if (bi < 0) return true; for (const v of mix(bo)) { sol[bi] = v; if (fill()) return true; } sol[bi] = 0; return false; }; fill();
  const g = [...sol]; let left = blanks; for (const i of mix([...g.keys()])) { if (!left) break; const v = g[i]; g[i] = 0; if (count([...g], 2) > 1) g[i] = v; else left--; }
  return { type: 'sudoku', n, h, w, g, sol };
};
SHOW.sudoku = q => {
  const { n, h, w, sol } = q, g = [...q.g], pic = n < 9, face = v => pic ? img(FR[v - 1], '', FR[v - 1]) : v; let s = g.indexOf(0);
  body.append(el('qt', `<small class="sub">가로줄, 세로줄, 굵은 네모 안에</small>${pic ? '같은 과일이 없게 넣으세요' : '1부터 9까지 한 번씩 넣으세요'}`));
  const wrap = el('st sq'), G = el('sd' + (pic ? ' p' : ''), g.map((v, i) => `<button data-i="${i}" aria-label="${v ? '' : '빈칸'}" class="${v ? 'g' : ''} ${(i % n + 1) % w === 0 && i % n + 1 < n ? 'r' : ''} ${((i / n | 0) + 1) % h === 0 && (i / n | 0) + 1 < n ? 'b' : ''}">${v ? face(v) : ''}</button>`).join('')); G.style.setProperty('--n', n); wrap.append(G); const B = [...G.children], P = el('pal', [...Array(n)].map((_, i) => `<button data-v="${i + 1}" aria-label="${pic ? FR[i] : i + 1}">${face(i + 1)}</button>`).join('')); P.style.setProperty('--n', n < 9 ? n : 9);
  const draw = () => { const r = s / n | 0, c = s % n, k = (r / h | 0) * n + (c / w | 0); B.forEach((b, i) => { const R_ = i / n | 0, C_ = i % n; b.classList.toggle('on', i === s); b.classList.toggle('near', s >= 0 && i !== s && (R_ === r || C_ === c || (R_ / h | 0) * n + (C_ / w | 0) === k)); }); [...P.children].forEach((b, i) => b.classList.toggle('off', g.filter(v => v === i + 1).length === n)); };
  const put = v => { if (S.done) return; if (s < 0 || g[s]) return; if (v !== sol[s]) { wrong(); shake(B[s]); return; } g[s] = v; B[s].innerHTML = face(v); B[s].classList.add('mine'); const at = s; s = g.findIndex((x, i) => !x && i > at); if (s < 0) s = g.indexOf(0); draw(); g.includes(0) ? pip() : win('빈칸을 모두 채우셨습니다.'); };
  G.onclick = e => { const b = e.target.closest('[data-i]'); if (b && !S.done && !g[b.dataset.i]) { s = +b.dataset.i; draw(); } }; P.onclick = e => { const b = e.target.closest('[data-v]'); if (b) put(+b.dataset.v); };
  body.append(wrap, el('say', `빈칸을 누르고, 아래 ${pic ? '과일을' : '숫자를'} 누르세요`), P, btns(['힌트로 한 칸 채우기', () => { if (S.done) return; S.miss++; put(sol[s]); }, 'f'])); draw();
};

// 3. 장보기 기억
const FOOD = '사과 바나나 포도 딸기 수박 귤 복숭아 레몬 체리 파인애플 키위 멜론 당근 오이 가지 옥수수 토마토 감자 고구마 고추 버섯 배추 양파 마늘 브로콜리 밤 배 만두 새우'.split(' ');
const TRIP = ['시장에 갑니다', '마트에 갑니다', '저녁 찬거리를 사러 갑니다', '이웃집 심부름을 합니다', '딸네 집에 가져갈 것을 삽니다', '손님이 오신답니다'];
const shop = L => { const k = [3, 5, 6, 4][L], N = [6, 12, 16, 12][L], ps = some(FOOD, N), list = ps.slice(0, k); return { type: 'shop', t: one(TRIP), list, num: list.map(() => L === 3 ? rnd(1, 4) : 1), ps: mix(ps), L }; };
SHOW.shop = q => {
  const many = q.L === 3, memo = () => q.list.map((p, i) => `<li>${q.L === 2 ? '' : img(p)}<b>${p}</b>${many ? `<em>${q.num[i]}개</em>` : ''}</li>`).join(''), got = {};
  const see = () => { body.innerHTML = ''; const b = el('go', '다 외웠어요', 'button'); b.onclick = ask; body.append(el('qt', `<small class="sub">${q.t}</small>살 물건을 외워 주세요`), el('st', `<ul class="memo ${q.list.length > 4 ? 'two' : ''} ${q.L === 2 ? 'w' : ''}"><h3>장보기 쪽지</h3>${memo()}</ul>`), b); };
  const ask = () => {
    body.innerHTML = ''; const cols = q.ps.length > 12 ? 4 : q.ps.length > 6 ? (wide() ? 4 : 3) : wide() ? 3 : 2, p = pane(board(q.ps, cols, true)), all = q.list.length, bar = el('say'), need = n => q.list.indexOf(n);
    const upd = () => bar.innerHTML = many ? `장바구니에 <b>${Object.values(got).reduce((a, b) => a + b, 0)}</b>개 담았어요` : `<b>${Object.keys(got).length}</b>가지 담았어요. 모두 ${all}가지예요`, done = () => q.list.every((n, i) => got[n] === q.num[i]);
    const f = b => { if (!b || S.done) return; const n = q.ps[+b.dataset.i], i = need(n); if (i < 0) { if (!b.classList.contains('bad')) { wrong(); b.classList.add('bad'); shake(b); } return; } if (got[n] === q.num[i]) { if (many) { wrong(); shake(b); } return; } got[n] = (got[n] || 0) + 1; if (many) { $('b', b)?.remove(); b.insertAdjacentHTML('beforeend', `<b>${got[n]}</b>`); if (got[n] === q.num[i]) b.classList.add('ok'); } else b.classList.add('ok'); upd(); done() ? win('산 물건: ' + q.list.map((n, i) => n + (many ? ` ${q.num[i]}개` : '')).join(', ')) : pip(); };
    for (const b of $$('[data-i]', p)) { const c = got[q.ps[b.dataset.i]]; if (c) { if (!many || c === q.num[need(q.ps[b.dataset.i])]) b.classList.add('ok'); if (many) b.insertAdjacentHTML('beforeend', `<b>${c}</b>`); } }
    body.append(el('qt', many ? '몇 개씩인지 맞춰 담으세요' : '쪽지에 있던 것을 담으세요'), p, bar); zoomer([p], null, (a, b, c, w, e) => f(e?.closest('[data-i]'))); keyTap(p, f); upd(); body.append(btns(['쪽지 다시 보기', () => { if (S.done) return; S.miss++; see(); }, 'f']));
  }; see();
};

// 4. 거스름돈 계산
const won = c => `${c >= 100 ? (c / 100 | 0) + '달러' : ''}${c >= 100 && c % 100 ? ' ' : ''}${c % 100 || !c ? c % 100 + '센트' : ''}`, usd = c => '$' + (c % 100 ? (c / 100).toFixed(2) : c / 100);
const cash = v => v >= 100 ? `<span class="bill b${v / 100}"><i>${v / 100}</i>달러</span>` : `<span class="coin c${v}"><i>${v}</i>센트</span>`;
const goods = (n, lo, hi, st) => some(FOOD, n).map(p => [p, lo + st * R((hi - lo) / st + 1)]);
const tag = (p, c) => `<div class="gd">${img(p)}<b>${p}</b><em>${usd(c)}</em></div>`;
const money = (L, i) => {
  const opt = (a, st) => [a, ...some([a - 2 * st, a - st, a + st, a + 2 * st].filter(v => v > 0), L ? 3 : 2)].map(won);
  if (!L) { if (i % 2) { const [[p, c]] = goods(1, 100, 400, 100), pay = 500; return { type: 'choice', t: `${won(pay)}를 내면<br>거스름돈은 얼마일까요?`, vis: tag(p, c), o: opt(pay - c, 100), why: `${usd(pay)} − ${usd(c)} = ${usd(pay - c)}` }; } const m = mix([...Array(rnd(1, 4)).fill(100), ...(i % 4 ? [500] : []), ...(i % 4 ? [] : [500])]), a = m.reduce((x, y) => x + y, 0); return { type: 'choice', t: '모두 얼마일까요?', vis: `<div class="cash">${m.sort((x, y) => y - x).map(cash).join('')}</div>`, o: opt(a, 100), why: won(a) }; }
  if (L === 1) { if (i % 3 === 0) { const m = [...Array(rnd(1, 3)).fill(100), ...Array(rnd(1, 4)).fill(25)], a = m.reduce((x, y) => x + y, 0); return { type: 'choice', t: '모두 얼마일까요?', vis: `<div class="cash">${m.map(cash).join('')}</div>`, o: opt(a, 25), why: `25센트 네 개가 1달러예요. 모두 ${won(a)}` }; } if (i % 3 === 1) { const g = goods(2, 200, 900, 100), a = g[0][1] + g[1][1]; return { type: 'choice', t: `20달러를 내면<br>거스름돈은 얼마일까요?`, vis: `<div class="cash">${g.map(x => tag(...x)).join('')}</div>`, o: opt(2000 - a, 100), why: `${usd(g[0][1])} + ${usd(g[1][1])} = ${usd(a)}, 거스름돈 ${won(2000 - a)}` }; } const [[p, c]] = goods(1, 300, 900, 50), a = 1000 - c; return { type: 'choice', t: '10달러를 내면<br>거스름돈은 얼마일까요?', vis: tag(p, c), o: opt(a, 50), why: `${usd(1000)} − ${usd(c)} = ${usd(a)}` }; }
  if (L === 2) { if (i % 2 === 0) { const a = rnd(5, 30) * 25; return { type: 'pay', t: '이 금액을 만들어 보세요', big: usd(a), a, sum: true, m: [500, 100, 25] }; } const [[p, c]] = goods(1, 325, 875, 25); return { type: 'pay', t: '10달러를 받았어요.<br>거스름돈을 내주세요', g: [[p, c]], a: 1000 - c, sum: true, m: [500, 100, 25], why: `${usd(1000)} − ${usd(c)} = ${usd(1000 - c)}` }; }
  const g = goods(2, 250, 890, 5), c = g[0][1] + g[1][1]; return { type: 'pay', t: '20달러를 받았어요.<br>거스름돈을 내주세요', g, a: 2000 - c, m: [1000, 500, 100, 25, 10, 5], why: `물건값 ${usd(c)}, 거스름돈 ${usd(2000 - c)}` };
};
SHOW.pay = q => {
  const t = []; const T = el('tray'), P = el('till', q.m.map(v => `<button data-v="${v}">${cash(v)}</button>`).join('')), sum = () => t.reduce((a, b) => a + b, 0), say = el('say');
  const draw = () => { t.sort((a, b) => b - a); T.innerHTML = t.length ? t.map((v, i) => `<button data-k="${i}">${cash(v)}</button>`).join('') : '<p>아래 돈을 누르면 여기에 놓입니다</p>'; say.innerHTML = q.sum ? `지금 <b>${usd(sum())}</b>` : '잘못 놓은 돈은 다시 누르면 빠집니다'; };
  P.onclick = e => { const b = e.target.closest('[data-v]'); if (!b || S.done || t.length > 23) return; t.push(+b.dataset.v); pip(); draw(); };
  T.onclick = e => { const b = e.target.closest('[data-k]'); if (!b || S.done) return; t.splice(+b.dataset.k, 1); draw(); };
  body.append(el('qt', q.t + (q.big ? `<div class="amt">${q.big}</div>` : ''))); if (q.g) body.append(el('cash sm', q.g.map(x => tag(...x)).join(''))); body.append(T, say, P, btns(['다시 놓기', () => { if (S.done) return; t.length = 0; draw(); }], ['다 됐어요', () => { if (S.done) return; const d = q.a - sum(); if (!d) return win((q.why ? q.why + '. ' : '') + `${won(q.a)}, 딱 맞습니다.`); wrong(); shake(T); say.innerHTML = d > 0 ? '<b>조금 모자라요.</b> 더 놓아 보세요' : '<b>조금 많아요.</b> 돈을 눌러 빼 보세요'; }, 'f'])); draw();
};

// 5. 길 찾기
const PALS = [['토끼', '당근', '토끼가 당근을 먹으러 가요'], ['꿀벌', '해바라기', '꿀벌이 해바라기를 찾아가요'], ['원숭이', '바나나', '원숭이가 바나나를 먹으러 가요'], ['병아리', '닭', '병아리가 엄마 닭을 찾아가요'], ['다람쥐', '밤', '다람쥐가 밤을 주우러 가요'], ['강', '집', ''], ['나비', '장미', '나비가 장미를 찾아가요'], ['오리', '백조', '오리가 친구 백조를 만나러 가요'], ['고양이', '물고기', '고양이가 물고기를 찾아가요']].filter(p => PICS[p[0]] && PICS[p[1]] && p[2]);
const maze = L => {
  let [W, H] = [[5, 5], [7, 8], [9, 10], [11, 13]][L]; if (wide()) [W, H] = [Math.round(H * 1.5), W]; const n = W * H, D = [[0, -1], [1, 0], [0, 1], [-1, 0]], open = Array(n).fill(0), seen = new Set([0]), st = [0], nb = (c, d) => { const x = c % W + D[d][0], y = (c / W | 0) + D[d][1]; return x < 0 || y < 0 || x >= W || y >= H ? -1 : y * W + x; };
  while (st.length) { const c = st[st.length - 1], o = [0, 1, 2, 3].filter(d => nb(c, d) >= 0 && !seen.has(nb(c, d))); if (!o.length) { st.pop(); continue; } const d = one(o), t = nb(c, d); open[c] |= 1 << d; open[t] |= 1 << (d + 2) % 4; seen.add(t); st.push(t); }
  const dist = Array(n).fill(-1), qu = [0]; dist[0] = 0; for (const c of qu) for (let d = 0; d < 4; d++) if (open[c] >> d & 1) { const t = nb(c, d); if (dist[t] < 0) { dist[t] = dist[c] + 1; qu.push(t); } }
  const dead = [...Array(n).keys()].filter(c => c && [1, 2, 4, 8].includes(open[c])).sort((a, b) => dist[b] - dist[a]), goal = dead[0], k = Math.max(0, L - 1), items = some(dead.slice(1).filter(c => dist[c] > 4), k), [a, b, t] = one(PALS), its = some(['별', '딸기', '버섯', '무당벌레', '튤립'].filter(x => x !== b), k); return { type: 'maze', W, H, open, goal, a, b, t, items: items.map((c, i) => [c, its[i]]) };
};
SHOW.maze = q => {
  const { W, H, open, goal } = q, U = 40, D = [[0, -1], [1, 0], [0, 1], [-1, 0]], tr = [0], got = new Set(); let on = false; const xy = c => [(c % W + .5) * U, ((c / W | 0) + .5) * U];
  const way = (s, e) => { const pv = { [s]: s }, qu = [s]; for (const c of qu) { if (c === e) break; for (let d = 0; d < 4; d++) if (open[c] >> d & 1) { const t = c + D[d][0] + D[d][1] * W; if (!(t in pv)) { pv[t] = c; qu.push(t); } } } const r = []; for (let c = e; c !== s; c = pv[c]) r.unshift(c); return r; };
  let w = ''; for (let c = 0; c < W * H; c++) { const x = c % W * U, y = (c / W | 0) * U; if (!(open[c] & 2)) w += `M${x + U} ${y}v${U}`; if (!(open[c] & 4)) w += `M${x} ${y + U}h${U}`; } w += `M0 0h${W * U}M0 0v${H * U}`;
  const pc = (n, c, z, id = '') => { const [x, y] = xy(c); return `<image ${id} href="${src(n)}" x="${x - z / 2}" y="${y - z / 2}" width="${z}" height="${z}"/>`; };
  const wrap = el('mz', `<svg viewBox="-4 -4 ${W * U + 8} ${H * U + 8}" aria-label="미로"><rect width="${W * U}" height="${H * U}" fill="#f1f8ea"/><rect x="${xy(goal)[0] - U / 2}" y="${xy(goal)[1] - U / 2}" width="${U}" height="${U}" fill="#ffe27a"/><polyline class="tr" fill="none" stroke="#f28c28" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/><polyline class="ht" fill="none" stroke="#d63a2f" stroke-width="7" stroke-dasharray="1 13" stroke-linecap="round"/><path d="${w}" stroke="#23405c" stroke-width="5" stroke-linecap="round" fill="none"/>${pc(q.b, goal, 34)}${q.items.map(([c, n], i) => pc(n, c, 28, `data-it="${i}"`)).join('')}${pc(q.a, 0, 33, 'class="me"')}</svg>`), sv = $('svg', wrap), me = $('.me', wrap), say = el('say');
  const draw = () => { $('.tr', wrap).setAttribute('points', tr.map(c => xy(c).join()).join(' ')); const [x, y] = xy(tr.at(-1)); me.setAttribute('x', x - 16.5); me.setAttribute('y', y - 16.5); say.innerHTML = q.items.length ? (got.size < q.items.length ? `가는 길에 <b>${q.items.filter((_, i) => !got.has(i)).map(i => i[1]).join(', ')}</b>도 챙기세요` : '모두 챙겼어요. 이제 도착지로 가세요') : '손가락으로 길을 따라 끌어 보세요'; };
  const go = ps => { for (const c of ps) { tr.at(-2) === c ? tr.pop() : tr.push(c); q.items.forEach(([k], i) => { if (k === c && !got.has(i)) { got.add(i); pip(); $(`[data-it="${i}"]`, wrap).style.opacity = .15; } }); if (c === goal) { if (got.size === q.items.length) { draw(); on = false; return win('길을 잘 찾으셨습니다.'); } low(); break; } } $('.ht', wrap).setAttribute('points', ''); draw(); };
  const to = (e, tap) => { if (S.done) return; const r = sv.getScreenCTM().inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(r), x = Math.floor(p.x / U), y = Math.floor(p.y / U); if (x < 0 || y < 0 || x >= W || y >= H) return; const h = tr.at(-1), t = y * W + x; if (t === h) return; const l = way(h, t), line = l.every(c => c % W === h % W) || l.every(c => (c / W | 0) === (h / W | 0)); if (l.length <= 3 || line || tr.includes(t)) go(l); else if (tap) { low(); shake(wrap); } };
  sv.addEventListener('pointerdown', e => { on = true; try { sv.setPointerCapture(e.pointerId); } catch {} to(e, true); }); sv.addEventListener('pointermove', e => on && to(e)); for (const t of ['pointerup', 'pointercancel']) sv.addEventListener(t, () => on = false);
  sv.tabIndex = 0; sv.addEventListener('keydown', e => { const d = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'].indexOf(e.key); if (d < 0 || S.done) return; e.preventDefault(); const h = tr.at(-1); if (open[h] >> d & 1) go([h + D[d][0] + D[d][1] * W]); });
  body.append(el('qt', q.t), wrap, say, btns(['처음부터', () => { if (S.done) return; tr.length = 1; draw(); }], ['힌트 보기', () => { if (S.done) return; S.miss++; const h = tr.at(-1), nx = q.items.find((_, i) => !got.has(i)), l = way(h, nx ? nx[0] : goal).slice(0, 7); $('.ht', wrap).setAttribute('points', [h, ...l].map(c => xy(c).join()).join(' ')); }, 'f'])); draw();
};

// 6, 7. 차례대로 누르기 (속담, 순서)
SHOW.line = q => {
  let k = 0; const o = mix([...q.s, ...(q.x || [])]), out = el('out' + (q.list ? ' l' : ''), q.list ? '' : q.s.map(() => '<span></span>').join('')), B = el('bits' + (q.list ? ' l' : ''), o.map((_, i) => `<button data-i="${i}"></button>`).join('')), bs = [...B.children]; if (q.s.length > 2 && o.every((t, i) => t === q.s[i])) o.reverse(); bs.forEach((b, i) => b.textContent = o[i]);
  const f = b => { if (S.done || b.classList.contains('use')) return; if (b.textContent !== q.s[k]) { wrong(); shake(b); return; } const sp = q.list ? out.appendChild(document.createElement('span')) : out.children[k]; sp.textContent = (q.list ? `${k + 1}. ` : '') + q.s[k]; sp.className = 'ok'; b.classList.add('use'); k++; k === q.s.length ? win(q.why, 1000) : pip(); };
  B.onclick = e => { const b = e.target.closest('button'); if (b) f(b); };
  body.append(el('qt' + (q.list ? '' : ' s'), q.t), el('st', ''), btns(['힌트 보기', () => { if (S.done) return; S.miss++; flash(bs.find(b => !b.classList.contains('use') && b.textContent === q.s[k])); }, 'f'])); $('.st', body).append(out, el('say', q.x?.length ? '안 쓰는 말도 섞여 있어요' : q.list ? '맨 먼저 올 것부터 차례로 누르세요' : '말을 차례대로 누르세요'), B);
};
const DECK = {}, deal = (key, a, n) => { const r = []; while (r.length < n) { if (!DECK[key]?.length) DECK[key] = mix(a); const x = DECK[key].pop(); if (!r.includes(x)) r.push(x); } return r; };

// 8. 숨은그림찾기 (그림은 camo.js가 그때그때 새로 그립니다)
SHOW.hid = q => {
  const m = CAMO.make(q.L, q.th), put = q.put = m.its, left = new Set(put), list = el('find', put.map((p, i) => `<span data-f="${i}">${CAMO.icon(p.n)}${p.n}</span>`).join('')), pn = pane(`<div class="in"><img src="${svgUrl(m.svg)}" alt="${m.n} 그림" draggable="false"></div>`);
  const mark = (p, c, k = 1.08) => { const e = el('mk ' + c, '', 'i'); e.style.cssText = `left:${p.x / 9.3}%;top:${p.y / 9}%;width:${p.r * 2 * k / 9.3}%`; $('.in', pn).append(e); return e; };
  const zm = zoomer([pn], 930 / 900, (nx, ny, _, w) => { if (S.done || nx < 0 || ny < 0 || nx > 1 || ny > 1) return; const X = nx * 930, Y = ny * 900, tol = 8 * 930 / w; let hit = null, bd = 1e9; for (const p of put) { const e = Math.hypot(p.x - X, p.y - Y); if (e < p.r * .88 + tol && e < bd) { bd = e; hit = p; } } if (!hit) { low(); const n = el('no', '×', 'i'); n.style.cssText = `left:${nx * 100}%;top:${ny * 100}%`; $('.in', pn).append(n); setTimeout(() => n.remove(), 1000); return; } if (!left.delete(hit)) return; $$('.mk.h').forEach(e => e.remove()); mark(hit, ''); $(`[data-f="${put.indexOf(hit)}"]`, list).classList.add('ok'); left.size ? pip() : win(`${m.n}에 숨은 ${put.map(p => p.n).join(', ')}, 모두 찾으셨습니다.`, 1500); });
  body.append(el('say', `<b>${m.n}</b>에 숨은 동물 ${['', '한', '두', '세', '네'][put.length]} 마리를 찾으세요`), pn, list, toolbar(zm, ['힌트', () => { if (S.done || $('.mk.h')) return; S.miss++; const p = [...left][0], e = mark(p, 'h', 2.1); flash($(`[data-f="${put.indexOf(p)}"]`, list)); setTimeout(() => e.remove(), 3500); }]));
};
const ten = f => [...Array(10)].map((_, i) => f(i));
const MAKE2 = {
  11: L => { const th = deal('w', Object.keys(WORDS), 10); return ten(i => wordGrid([5, 6, 7, 8][L], [3, 4, 5, 7][L], L, th[i])); },
  12: L => ten(i => !L ? sudoku(4, 2, 2, 5 + (i >> 1)) : L === 1 ? (i < 3 ? sudoku(4, 2, 2, 9 + (i > 1)) : sudoku(6, 2, 3, 8 + i)) : L === 2 ? sudoku(6, 2, 3, 16 + (i >> 1)) : sudoku(9, 3, 3, 32 + i)),
  13: L => ten(() => shop(L)),
  14: L => ten(i => money(L, i)),
  15: L => ten(() => maze(L)),
  16: L => deal('s' + L, SAYING[L], 10).map(d => ({ type: 'line', t: d.w, s: d.s, x: d.x.length || L < 2 ? d.x : [one(SAYING[2].filter(e => e !== d).flatMap(e => e.s).filter(w => !d.s.includes(w)))], why: d.s.join(' ') })),
  17: L => deal('o' + L, STEPS[L], 10).map(d => ({ type: 'line', list: true, t: d.t, s: d.s, why: '순서를 모두 맞히셨습니다.' })),
  18: L => { const t = [...CAMO.TH.keys()], a = mix(t), b = mix(t); if (a.at(-1) === b[0]) b.reverse(); return [...a, ...b].slice(0, 10).map(th => ({ type: 'hid', L, th })); }
};

// ---------- 화면 바꾸기 (주소 끝의 #으로)
const ROOM = BOARDROOM({ $, el, btns, ding, pip, low, img, one, MAS, LV, COL, shake });
$('#bg').innerHTML = ['janggi', 'baduk', 'omok'].map(k => `<button data-h="b-${k}">${ROOM.preview(k)}<div><b>${ROOM.INFO[k].n}</b><span>${ROOM.INFO[k].s}</span></div></button>`).join('');
function route(again) {
  const h = location.hash.slice(1), m = h.match(/^(lv|g|jan)-(\d)(?:-(\d+))?$/), bk = h.match(/^b-(omok|janggi|baduk)$/); if (S) clearTimeout(S.tm); S = null; $$('.sheet,.end').forEach(e => e.remove()); const show = id => { ROOM.close(); for (const i of ['home', 'pick', 'play', 'tb']) $('#' + i).hidden = i !== id; if (!again) scrollTo(0, 0); };
  if (m?.[1] === 'lv' && LV[m[2]]) {
    const L = +m[2]; show('pick'); $('#pick').style.setProperty('--c', COL[L]); $('#ptitle').textContent = LV[L]; $('#pstar').textContent = STAR[L]; const card = k => { let d = false; try { d = localStorage.getItem(`done-g-${L}-${k}`); } catch {} return `<button data-g="${k}">${img(ICON[k])}${GAME[k]}${d ? '<em>했어요</em>' : ''}</button>`; }, nums = GAME.map((_, k) => k).slice(1); $('#pg').innerHTML = '<h3>새로 나온 게임</h3>' + nums.slice(10).map(card).join('') + '<h3>즐겨 하시는 게임</h3>' + nums.slice(0, 10).map(card).join(''); return;
  }
  if (m?.[1] === 'g' && LV[m[2]] && GAME[m[3]]) { show('play'); return start(GAME[m[3]], COL[m[2]], make(+m[2], +m[3]), 'lv-' + m[2], h); }
  if (m?.[1] === 'jan' && JAN[m[2] - 1]) { const j = JAN[m[2] - 1]; show('play'); return start(j.bar || j.name, '#18548c', j.make(), '', h); }
  if (bk) { show('tb'); return ROOM.open(bk[1]); }
  show('home');
}
$('#heroimg').src = svgUrl(SCENES.find(s => s.id === 21).svg);
$('#mg').innerHTML = JAN.map((j, i) => `<button data-h="jan-${i + 1}"><img class="${j.p ? 'p' : ''}" src="${j.pic()}" alt=""><div><b>${j.name}</b><span>${j.sub}</span></div></button>`).join('');
$('#lv').innerHTML = LV.map((l, i) => `<button data-h="lv-${i}" style="--c:${COL[i]}"><div><b>${l}</b>${LVD[i]}</div><i>${STAR[i]}</i></button>`).join('');
document.addEventListener('click', e => { const b = e.target.closest('[data-h],[data-g]'); if (b) location.hash = b.dataset.h || 'g-' + location.hash.slice(4) + '-' + b.dataset.g; });
$('#pback').onclick = () => location.hash = ''; $('#back').onclick = () => location.hash = S?.home ?? '';
$('#site').hidden = !/firstonegroup|github\.io|127\.0/.test(location.hostname);
addEventListener('hashchange', () => route()); route();
window.__game = { get S() { return S; }, make, JAN, ROOM }; // 점검용
}
