// 장기·바둑·오목 놀이방 화면. 규칙과 컴퓨터는 engine.js
window.BOARDROOM = K => {
const { $, el, btns, ding, pip, low, img, one, MAS, LV, COL, shake } = K, { Omok, Janggi, Go, OM, SETUP } = ENGINE, T = $('#tb');
const INFO = {
  omok: { n: '오목', s: '다섯 개를 먼저 나란히', rule: ['번갈아 한 개씩 놓습니다. 검은 돌이 먼저입니다.', '가로, 세로, 비스듬히 <b>다섯 개를 먼저 나란히</b> 놓으면 이깁니다.', '상대가 세 개나 네 개를 이으면 얼른 막으세요.'] },
  janggi: { n: '장기', s: '컴퓨터와, 또는 둘이서', rule: ['내 말을 누르면 <b>갈 수 있는 자리</b>가 점으로 보입니다.', '아래쪽 초나라가 먼저 둡니다. 상대 궁을 꼼짝 못 하게 하면 이깁니다.', '둘 곳이 마땅하지 않으면 <b>한 수 쉬기</b>를 누르세요.', '두 궁이 마주 보면 빅장입니다. 비기기로 끝낼 수 있습니다.'] },
  baduk: { n: '바둑', s: '9줄, 13줄, 19줄', rule: ['검은 돌이 먼저입니다. 줄이 만나는 곳에 놓습니다.', '상대 돌을 빈틈없이 둘러싸면 따냅니다.', '더 둘 곳이 없으면 <b>한 수 쉬기</b>를 누르세요. 둘 다 쉬면 집을 셉니다.', '백은 나중에 두어서 <b>6집 반</b>을 덤으로 받습니다.'] }
};
const opt = { lv: 0, two: false, size: 9, set: '마상상마', han: true }; let G = null;
const sel = (items, cur, f) => { const d = el('seg'); items.forEach(([v, t]) => { const b = el(v === cur ? 'on' : '', t, 'button'); b.onclick = () => { [...d.children].forEach(x => x.classList.toggle('on', x === b)); f(v); }; d.append(b); }); return d; };
const title = (t, back) => { T.innerHTML = ''; const bar = el('bar', `<button>← ${back ? '그만두기' : '게임방 처음'}</button><h2>${t}</h2><span style="width:76px"></span>`); bar.firstChild.onclick = () => back ? open(G.kind) : location.hash = ''; T.append(bar); };

// ---------- 고르기
function open(kind) {
  const I = INFO[kind]; G = null; title(I.n); const m = el('bset'); T.append(m); m.append(el('pv', preview(kind)), el('', `누구와 두시겠어요?`, 'h3'));
  const who = el('who'); LV.forEach((l, i) => { const b = el('', `<b>컴퓨터와</b>${l}`, 'button'); b.style.setProperty('--c', COL[i]); b.onclick = () => { opt.two = false; opt.lv = i; begin(kind); }; who.append(b); }); const t = el('wide', '<b>두 사람이 마주 앉아 두기</b>', 'button'); t.onclick = () => { opt.two = true; begin(kind); }; who.append(t);
  if (kind === 'baduk') { const note = el('note'), say = v => note.textContent = v > 9 ? '칸이 작아서 컴퓨터나 태블릿이 편합니다.' : '처음이시면 9줄이 좋습니다.'; say(opt.size); m.append(sel([[9, '9줄'], [13, '13줄'], [19, '19줄']], opt.size, v => { opt.size = v; say(v); }), note); }
  if (kind === 'janggi') { m.append(sel(Object.keys(SETUP).map(k => [k, k]), opt.set, v => opt.set = v), el('note', '내 마와 상을 놓는 차례입니다.'), sel([[true, '한자 말 (車)'], [false, '한글 말 (차)']], opt.han, v => opt.han = v)); }
  m.append(who, el('rule', `<h3>두는 법</h3>${I.rule.map(r => `<p>${r}</p>`).join('')}`)); scrollTo(0, 0);
}
// ---------- 그리기
const stone = (x, y, c, r = 4.6, ex = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c === 1 ? '#17181b' : '#fdfdfb'}" stroke="${c === 1 ? '#000' : '#8d8a82'}" stroke-width=".35" ${ex}/>` + (ex ? '' : `<ellipse cx="${x - r * .3}" cy="${y - r * .36}" rx="${r * .3}" ry="${r * .2}" fill="#fff" opacity="${c === 1 ? .28 : .9}"/>`);
const gridSvg = (n, inner) => { const M = (n - 1) * 10; let l = ''; for (let i = 0; i < n; i++) l += `M0 ${i * 10}H${M}M${i * 10} 0V${M}`; const s = n === 9 ? [2, 4, 6] : n === 13 ? [3, 6, 9] : [3, 9, 15], dots = s.flatMap(a => s.filter(b => n !== 9 || (a === 4) === (b === 4)).map(b => `<circle cx="${a * 10}" cy="${b * 10}" r="1.1"/>`)).join(''); return `<svg viewBox="-7 -7 ${M + 14} ${M + 14}"><rect x="-7" y="-7" width="${M + 14}" height="${M + 14}" rx="2.5" fill="#e9bd76"/><path d="${l}" stroke="#4a3218" stroke-width=".5" stroke-linecap="square" fill="none"/><g fill="#4a3218">${dots}</g>${inner}</svg>`; };
const HAN = { 1: ['楚', '초'], 2: ['車', '차'], 3: ['包', '포'], 4: ['馬', '마'], 5: ['象', '상'], 6: ['士', '사'], 7: ['卒', '졸'], '-1': ['漢', '한'], '-7': ['兵', '병'] };
const man = (v, x, y, cls = '', turn = false) => { const k = Math.abs(v), r = k === 1 ? 5.1 : k > 5 ? 3.7 : 4.5, a = r * .414, c = v > 0 ? '#0a5f4a' : '#c0251c', t = (HAN[v] || HAN[k])[opt.han ? 0 : 1]; return `<g class="${cls}" transform="translate(${x} ${y})${turn ? ' rotate(180)' : ''}"><path d="M${-a} ${-r}H${a}L${r} ${-a}V${a}L${a} ${r}H${-a}L${-r} ${a}V${-a}Z" fill="#fff6df" stroke="#5b3c1c" stroke-width=".55" stroke-linejoin="round"/><path d="M${-a * .85} ${-r * .84}H${a * .85}L${r * .84} ${-a * .85}V${a * .85}L${a * .85} ${r * .84}H${-a * .85}L${-r * .84} ${a * .85}V${-a * .85}Z" fill="none" stroke="${c}" stroke-width=".35"/><text y="${r * .5}" font-size="${r * 1.38}" font-weight="900" text-anchor="middle" fill="${c}">${t}</text></g>`; };
const janggiSvg = inner => { let l = ''; for (let i = 0; i < 10; i++) l += `M0 ${i * 10}H80`; for (let i = 0; i < 9; i++) l += `M${i * 10} 0V90`; l += 'M30 0L50 20M50 0L30 20M30 70L50 90M50 70L30 90'; return `<svg viewBox="-7 -7 94 104"><rect x="-7" y="-7" width="94" height="104" rx="2.5" fill="#e9bd76"/><path d="${l}" stroke="#4a3218" stroke-width=".5" fill="none"/>${inner}</svg>`; };
function preview(kind) { if (kind === 'janggi') { const j = new Janggi(); return janggiSvg([...j.b].map((v, p) => v ? man(v, p % 9 * 10, (p / 9 | 0) * 10) : '').join('')); } if (kind === 'omok') return gridSvg(9, [[4, 4, 1], [5, 3, 1], [3, 5, 1], [6, 2, 1], [3, 4, 2], [4, 3, 2], [5, 4, 2], [2, 6, 2], [5, 5, 2], [7, 1, 1]].map(([x, y, c]) => stone(x * 10, y * 10, c)).join('')); return gridSvg(9, [[2, 2, 1], [6, 2, 2], [2, 6, 1], [6, 6, 2], [4, 3, 1], [4, 5, 2], [5, 4, 2], [3, 4, 1], [5, 5, 1], [6, 4, 2], [3, 6, 1], [7, 3, 2]].map(([x, y, c]) => stone(x * 10, y * 10, c)).join('')); }

// ---------- 놀이 시작
function begin(kind) {
  const g = G = { kind, two: opt.two, lv: opt.lv, t: 1, over: false, busy: false, hist: [], pick: -1, ghost: -1, last: -1, hint: -1, n: 0, pass: 0 };
  if (kind === 'omok') g.s = new Omok(); else if (kind === 'janggi') { g.s = new Janggi(opt.set, one(Object.keys(SETUP))); g.seen = {}; } else g.s = new Go(opt.size);
  title(INFO[kind].n + (g.two ? '' : ` · ${LV[g.lv]}`), true); $('.bar span', T).replaceWith((() => { const b = el('', '새 판', 'button'); b.onclick = () => ask('새로 시작할까요?', '지금 두던 판은 없어집니다.', ['새로 시작', () => begin(kind)], ['계속 두기', () => {}]); return b; })());
  g.top = el('turn top'); g.bd = el('bdw'); g.bot = el('turn'); g.fn = el('fn'); T.append(...(g.two ? [g.top] : []), g.bd, g.bot, g.fn); g.bd.addEventListener('pointerdown', e => { g.px = [e.clientX, e.clientY]; }); g.bd.addEventListener('click', tap); draw(); tools(); tell();
}
const NAME = g => g.kind === 'janggi' ? ['', '초나라 (초록)', '한나라 (빨강)'] : ['', '검은 돌', '흰 돌'];
function tell(x) { const g = G, me = !g.two && g.t === 1; let s = x || (g.over ? '' : g.two ? `<b>${NAME(g)[g.t]}</b> 차례입니다` : me ? `<b>내 차례</b>입니다 (${g.kind === 'janggi' ? '초록 말' : '검은 돌'})` : '컴퓨터가 생각하고 있어요…'); const cap = g.kind === 'baduk' && !g.count ? `<small>따낸 돌: 흑 ${g.s.cap[1]}개, 백 ${g.s.cap[2]}개</small>` : ''; g.bot.innerHTML = s ? `<div>${s}</div>${cap}` : cap; if (g.two) { g.top.innerHTML = `<div>${s}</div>`; g.top.classList.toggle('me', !g.over && g.t === 2); } g.bot.classList.toggle('me', !g.over && (g.two ? g.t === 1 : me)); }
function tools(a) {
  const g = G, L = a || [['한 수 무르기', undo], ...(g.kind === 'omok' ? [] : [['한 수 쉬기', pass]]), ['힌트', hint, 'f'], ...(g.kind === 'janggi' ? [['점수로 끝내기', () => free() && ask('점수로 끝낼까요?', '남은 말의 점수를 세어 승부를 정합니다.', ['점수 세기', score], ['계속 두기', () => {}])]] : [])]; g.fn.innerHTML = ''; g.fn.append(btns(...L)); g.fn.firstChild.classList.toggle('four', L.length > 3);
}
const free = () => G && !G.busy && !G.over;
function draw() {
  const g = G, s = g.s; let h = ''; const ring = (x, y, c = '#d63a2f', r = 1.5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  if (g.kind === 'janggi') {
    if (g.from >= 0) h += `<circle cx="${g.from % 9 * 10}" cy="${(g.from / 9 | 0) * 10}" r="3" fill="none" stroke="#d63a2f" stroke-width=".7" stroke-dasharray="1.4 1.2"/>`; if (g.last >= 0) h += `<rect x="${g.last % 9 * 10 - 5.4}" y="${(g.last / 9 | 0) * 10 - 5.4}" width="10.8" height="10.8" rx="2" fill="#ffe27a"/>`; const pk = g.hint >= 0 ? g.hint / 90 | 0 : g.pick; if (pk >= 0) h += `<circle cx="${pk % 9 * 10}" cy="${(pk / 9 | 0) * 10}" r="6" fill="#ff9d5c"/>`;
    for (let p = 0; p < 90; p++) if (s.b[p]) h += man(s.b[p], p % 9 * 10, (p / 9 | 0) * 10, '', g.two && s.b[p] < 0); const to = g.hint >= 0 ? [g.hint % 90] : g.pick >= 0 ? g.legal.filter(m => (m / 90 | 0) === g.pick).map(m => m % 90) : []; for (const t of to) { const x = t % 9 * 10, y = (t / 9 | 0) * 10; h += s.b[t] ? `<circle cx="${x}" cy="${y}" r="5.6" fill="none" stroke="#d63a2f" stroke-width="1.1"/>` : `<circle cx="${x}" cy="${y}" r="2.5" fill="#d63a2f" stroke="#fff" stroke-width=".6"/>`; } g.bd.innerHTML = janggiSvg(h); g.bd.className = 'bdw j'; return;
  }
  const n = g.kind === 'omok' ? OM : s.n, xy = p => g.kind === 'omok' ? [p % OM, p / OM | 0] : s.xy(p), all = g.kind === 'omok' ? [...s.b.keys()] : [...s.b.keys()].filter(p => s.b[p] < 3);
  for (const p of all) { const [x, y] = xy(p), v = s.b[p]; if (v) { const d = g.count?.dead.has(p); h += d ? `<g opacity=".38">${stone(x * 10, y * 10, v)}</g>` : stone(x * 10, y * 10, v); if (g.five?.includes(p)) h += `<circle cx="${x * 10}" cy="${y * 10}" r="4.9" fill="none" stroke="#d63a2f" stroke-width="1"/>`; } const o = g.count?.r.own.get(p); if (o) h += `<rect x="${x * 10 - 1.9}" y="${y * 10 - 1.9}" width="3.8" height="3.8" rx=".6" fill="${o === 1 ? '#17181b' : '#fff'}" stroke="#4a3218" stroke-width=".4"/>`; }
  if (g.last >= 0 && s.b[g.last] && !g.count) { const [x, y] = xy(g.last); h += ring(x * 10, y * 10); } if (g.ghost >= 0) { const [x, y] = xy(g.ghost); h += `<path d="M${x * 10} -7V${n * 10 - 3}M-7 ${y * 10}H${n * 10 - 3}" stroke="#d63a2f" stroke-width=".7"/><g opacity=".72">${stone(x * 10, y * 10, g.t)}</g><circle cx="${x * 10}" cy="${y * 10}" r="5.3" fill="none" stroke="#d63a2f" stroke-width=".9"/>`; } if (g.hint >= 0) { const [x, y] = xy(g.hint); h += `<circle class="hp" cx="${x * 10}" cy="${y * 10}" r="4.4" fill="#ffe27a" stroke="#d63a2f" stroke-width="1.1"/>`; } g.bd.className = 'bdw'; g.bd.innerHTML = gridSvg(n, h);
}
function spot(e) { const sv = $('svg', G.bd), m = sv.getScreenCTM(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()), x = Math.round(p.x / 10), y = Math.round(p.y / 10); return [x, y, m.a * 10]; }
function tap(e) {
  const g = G; if (!g || g.busy) return; const [x, y, px] = spot(e);
  if (g.count) { const s = g.s; if (x < 0 || y < 0 || x >= s.n || y >= s.n) return; const p = s.at(x, y); if (s.b[p] !== 1 && s.b[p] !== 2) return; const d = g.count.dead, on = d.has(p); for (const q of s.group(s.head[p])) on ? d.delete(q) : d.add(q); pip(); return counted(); }
  if (g.over || (!g.two && g.t === 2)) return; g.hint = -1;
  if (g.kind === 'janggi') { if (x < 0 || y < 0 || x > 8 || y > 9) return; const p = y * 9 + x, sd = g.t === 1 ? 1 : -1; if (g.s.b[p] * sd > 0) { g.legal = g.s.legal(sd); g.pick = g.pick === p ? -1 : p; if (g.pick >= 0 && !g.legal.some(m => (m / 90 | 0) === p)) { low(); tell('이 말은 지금 갈 곳이 없어요'); } else { pip(); tell(); } return draw(); } if (g.pick >= 0) { const m = g.pick * 90 + p; if (g.legal.includes(m)) return move(m); low(); tell('빨간 점이 있는 곳으로만 갈 수 있어요'); } return draw(); }
  const n = g.kind === 'omok' ? OM : g.s.n; if (x < 0 || y < 0 || x >= n || y >= n) return; const p = g.kind === 'omok' ? y * OM + x : g.s.at(x, y); if (g.s.b[p]) return draw(); if (g.kind === 'baduk' && !g.s.legal(p, g.t)) { low(); tell(p === g.s.ko ? '패입니다. 다른 곳에 한 번 둔 뒤에 따낼 수 있어요' : '여기에는 둘 수 없어요'); g.ghost = -1; return draw(); }
  if (px >= 33 || g.ghost === p) return move(p); g.ghost = p; pip(); draw(); tell('맞으면 <b>여기에 놓기</b>를 누르세요'); tools([['여기에 놓기', () => G === g && g.ghost >= 0 && move(g.ghost), 'f'], ['취소', () => { g.ghost = -1; draw(); tell(); tools(); }]]);
}
function save() { const g = G; g.hist.push({ t: g.t, last: g.last, from: g.from, pass: g.pass, n: g.n, s: g.kind === 'baduk' ? g.s.clone() : g.kind === 'janggi' ? g.s.b.slice() : null }); }
function move(m) {
  const g = G, s = g.s; save(); g.n++; g.pass = 0; const had = g.ghost >= 0; g.ghost = g.pick = g.hint = -1; pip();
  if (g.kind === 'omok') { s.put(m, g.t); g.last = m; const f = s.five(m); if (f) { g.five = f; draw(); return end(g.t, '다섯 개를 나란히 놓았습니다.'); } if (s.n === OM * OM) { draw(); return end(0, '판이 가득 찼습니다.'); } }
  else if (g.kind === 'janggi') { const q = s.go(m); g.from = m / 90 | 0; g.last = m % 90; const o = g.t === 1 ? -1 : 1, k = s.key(o); g.seen[k] = (g.seen[k] || 0) + 1; draw(); const ck = s.check(o); if (!s.legal(o).length && ck) return end(g.t, '외통장군입니다.'); if (had) tools(); return turn(ck ? '<b>장군!</b>' : s.facing() ? '<b>빅장!</b>' : q ? '잡았습니다.' : '', !ck && s.facing()); }
  else { s.play(m, g.t); g.last = m; s.moves = g.n; }
  draw(); tools(); turn();
}
function turn(msg, bik) {
  const g = G; g.t = 3 - g.t; if (g.kind === 'janggi') g.legal = g.s.legal(g.t === 1 ? 1 : -1); tell(); if (msg) tell(msg + ' ' + (g.two ? `<b>${NAME(g)[g.t]}</b> 차례입니다` : g.t === 1 ? '<b>내 차례</b>입니다' : '컴퓨터가 생각하고 있어요…'));
  if (bik && (g.two || g.t === 1)) tools([['빅장으로 비기기', () => free() && end(0, '빅장으로 비겼습니다.')], ['계속 두기', () => tools(), 'f']]); else if (g.kind === 'janggi') tools();
  if (!g.two && g.t === 2) com();
}
function com() {
  const g = G; g.busy = true; const go = m => { if (G !== g) return; g.busy = false; if (m === null || (g.kind === 'baduk' && !m)) return pass(true); move(m); };
  if (g.kind === 'baduk') return setTimeout(() => { if (G !== g) return; g.s.moves = g.n; const t0 = performance.now(); g.s.think(2, g.lv, 6.5, p => setTimeout(() => go(p), Math.max(0, 500 - performance.now() + t0)), () => G === g); }, 60);
  setTimeout(() => { if (G !== g) return; const m = g.kind === 'omok' ? g.s.think(2, g.lv) : g.s.think(-1, g.lv, g.seen); setTimeout(() => go(m), g.kind === 'omok' ? 180 : 120); }, 420);
}
function pass(c) {
  const g = G; if (c !== true && (!free() || (!g.two && g.t === 2))) return; if (g.kind === 'janggi' && g.s.check(g.t === 1 ? 1 : -1)) { low(); return tell('<b>장군</b>입니다. 먼저 막거나 피하세요'); }
  save(); g.pass++; g.n++; g.ghost = g.pick = g.hint = g.last = g.from = -1; if (g.kind === 'baduk') g.s.play(0, g.t); draw(); tools(); if (g.pass > 1) return g.kind === 'baduk' ? count() : score(); const w = g.two ? NAME(g)[g.t] : g.t === 1 ? '나' : '컴퓨터'; turn(`${w === '나' ? '내가' : w + (w === '컴퓨터' ? '가' : w.endsWith(')') ? '가' : '이')} 쉬었습니다.`); if (g.kind === 'baduk' && !g.two && g.t === 1) tell('컴퓨터가 쉬었습니다. 더 둘 곳이 없으면 <b>한 수 쉬기</b>를 누르세요');
}
function undo() {
  const g = G; if (!g || g.busy || g.over || !g.hist.length) return low(); let h; do { h = g.hist.pop(); if (g.kind === 'omok') g.s.del(g.last); else if (g.kind === 'baduk') g.s = h.s; else { const k = g.s.key(g.t === 1 ? 1 : -1); if (g.seen[k]) g.seen[k]--; g.s.b = h.s; } Object.assign(g, { t: h.t, last: h.last, from: h.from, pass: h.pass, n: h.n }); } while (!g.two && g.t === 2 && g.hist.length); g.pick = g.ghost = g.hint = -1; if (g.kind === 'janggi') g.legal = g.s.legal(g.t === 1 ? 1 : -1); pip(); draw(); tell(); tools();
}
function hint() {
  const g = G; if (!free() || (!g.two && g.t === 2)) return; g.busy = true; g.pick = g.ghost = -1; tell('좋은 자리를 찾고 있어요…'); const ok = m => { if (G !== g) return; g.busy = false; if (m === null || (g.kind === 'baduk' && !m)) { tell('더 둘 곳이 없는 것 같아요. <b>한 수 쉬기</b>도 좋습니다'); return; } g.hint = m; draw(); tell(g.kind === 'janggi' ? '이 말을 빨간 점으로 옮기면 어떨까요?' : '노란 자리에 놓으면 어떨까요?'); };
  setTimeout(() => { if (G !== g) return; if (g.kind === 'baduk') { g.s.moves = g.n; g.s.think(g.t, 2, 6.5, ok, () => G === g); } else ok(g.kind === 'omok' ? g.s.think(g.t, 2) : g.s.think(g.t === 1 ? 1 : -1, 2, g.seen)); }, 60);
}
// ---------- 끝내기
const fmt = v => `${Math.floor(v)}${v % 1 ? '집 반' : '집'}`;
function count() { const g = G, s = g.s, o = s.owner(400), dead = new Set(), seen = new Set(); g.over = true; for (let p = 0; p < s.z; p++) { if (s.b[p] !== 1 && s.b[p] !== 2 || seen.has(p)) continue; const gr = s.group(s.head[p]); gr.forEach(q => seen.add(q)); const a = gr.reduce((t, q) => t + o[q], 0) / gr.length; if (s.b[p] === 1 ? a < -.35 : a > .35) gr.forEach(q => dead.add(q)); } g.count = { dead }; g.last = -1; counted(); tools([['더 두기', () => { g.count = null; g.over = false; const h = g.hist.pop(); g.s = h.s; g.t = h.t; g.pass = 0; if (!g.two && g.t === 2 && g.hist.length) { const k = g.hist.pop(); g.s = k.s; g.t = k.t; } draw(); tell(); tools(); }], ['집 세기 끝', () => { const r = g.count.r, d = r.b - r.w - 6.5; end(d > 0 ? 1 : 2, `흑 ${fmt(r.b)}, 백 ${fmt(r.w + 6.5)} (덤 포함).<br>${fmt(Math.abs(d))} 차이입니다.`); }, 'f']]); }
function counted() { const g = G; g.count.r = g.s.count([...g.count.dead]); draw(); const r = g.count.r; tell(`흑 <b>${fmt(r.b)}</b> · 백 <b>${fmt(r.w + 6.5)}</b> (덤 포함)<small>흐린 돌은 죽은 돌입니다. 틀렸으면 눌러서 바꾸세요</small>`); }
function score() { const g = G, [a, h] = g.s.points(); end(a > h ? 1 : 2, `초 ${a}점, 한 ${h}점입니다.<br>한은 나중에 두어서 1점 반을 더 받습니다.`); }
function end(w, why) {
  const g = G; g.over = true; g.busy = false; tell(w ? `<b>${NAME(g)[w]}</b> 승리` : '<b>비겼습니다</b>'); tools([['다시 보기', () => $('.sheet', T)?.remove()], ['한 판 더', () => begin(g.kind), 'f']]); const won = g.two || w === 1; (won || !w ? ding : low)();
  const h = !w ? '비겼습니다' : g.two ? `${g.kind === 'janggi' ? ['', '초나라', '한나라'][w] : NAME(g)[w]} 승리!` : w === 1 ? '이기셨습니다!' : '컴퓨터가 이겼어요'; setTimeout(() => { if (G !== g) return; pop(h, why + (!g.two && w === 2 ? '<br>잘 두셨습니다. 한 판 더 해 보세요.' : ''), ['한 판 더', () => begin(g.kind)], ['판 보기', () => {}]); }, 900);
}
function pop(h, p, ...a) { $('.sheet', T)?.remove(); const d = el('sheet fx', `<div class="m">${img(one(MAS))}<strong>${h}</strong></div><p>${p}</p>`); const r = el('two'); a.forEach(([t, f], i) => { const b = el('go' + (i ? ' w' : ''), t, 'button'); b.onclick = () => { d.remove(); f(); }; r.append(b); }); d.append(r); T.append(d); }
const ask = (h, p, ...a) => { pop(h, p, ...a); };
return { open, preview, INFO, close: () => G = null, get G() { return G; }, move, opt };
};
