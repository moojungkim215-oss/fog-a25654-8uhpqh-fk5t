// 오목, 장기, 바둑의 규칙과 컴퓨터 상대 (화면과 따로)
const ENGINE = (() => {
const R = n => Math.floor(Math.random() * n), now = () => performance.now();

// ---------- 오목 (13줄, 다섯 개 이상이면 이김)
const OM = 13, WIN5 = [], ATW = Array.from({ length: OM * OM }, () => []);
for (let y = 0; y < OM; y++) for (let x = 0; x < OM; x++) for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { const ex = x + dx * 4, ey = y + dy * 4; if (ex < 0 || ey < 0 || ex >= OM || ey >= OM) continue; const w = [...Array(5)].map((_, i) => (y + dy * i) * OM + x + dx * i); for (const p of w) ATW[p].push(WIN5.length); WIN5.push(w); }
const V5 = [0, 1, 12, 90, 700, 1e6];
class Omok {
  constructor() { this.b = new Int8Array(OM * OM); this.c = [null, new Int8Array(WIN5.length), new Int8Array(WIN5.length)]; this.s = 0; this.n = 0; }
  val(w) { const a = this.c[1][w], b = this.c[2][w]; return a && b ? 0 : V5[a] - V5[b]; }
  put(p, t) { this.b[p] = t; this.n++; for (const w of ATW[p]) { this.s -= this.val(w); this.c[t][w]++; this.s += this.val(w); } }
  del(p) { const t = this.b[p]; this.b[p] = 0; this.n--; for (const w of ATW[p]) { this.s -= this.val(w); this.c[t][w]--; this.s += this.val(w); } }
  five(p) { const t = this.b[p]; const w = ATW[p].find(w => this.c[t][w] === 5); return w === undefined ? null : WIN5[w]; }
  gain(p, t) { let a = 0, d = 0; for (const w of ATW[p]) { const m = this.c[t][w], o = this.c[3 - t][w]; if (!o) a += V5[m + 1] - V5[m]; if (!m) d += V5[o + 1] - V5[o]; } return [a, d]; }
  cand(t, k) { if (!this.n) return [[1, OM * OM >> 1, 0, 0]]; const r = []; for (let p = 0; p < OM * OM; p++) if (!this.b[p]) { const x = p % OM, y = p / OM | 0; let near = false; for (let j = -2; j <= 2 && !near; j++) for (let i = -2; i <= 2; i++) { const X = x + i, Y = y + j; if (X >= 0 && Y >= 0 && X < OM && Y < OM && this.b[Y * OM + X]) { near = true; break; } } if (!near) continue; const [a, d] = this.gain(p, t); r.push([a * 1.15 + d, p, a, d]); } r.sort((a, b) => b[0] - a[0]); return k ? r.slice(0, k) : r; }
  search(t, dep, al, be, end) {
    if (now() > end) throw 0; const c = this.cand(t, 9); if (!c.length) return 0; if (c.some(m => m[2] > 9e5)) return 5e6 + dep; if (!dep) return (t === 1 ? this.s : -this.s) + 40;
    const must = c.filter(m => m[3] > 9e5); let best = -1e9; for (const m of must.length ? must : c) { this.put(m[1], t); let v; try { v = -this.search(3 - t, dep - 1, -be, -al, end); } finally { this.del(m[1]); } if (v > best) best = v; if (v > al) al = v; if (al >= be) break; } return best;
  }
  think(t, L) {
    const c = this.cand(t); if (c.length < 2) return c[0]?.[1] ?? -1; const win = c.find(m => m[2] > 9e5), must = c.find(m => m[3] > 9e5); if (win && (L || R(10) < 7)) return win[1]; if (must && (L || R(10) < 6)) return must[1];
    if (L < 2) { const z = L ? .28 : .95, r = c.slice(0, L ? 6 : 12).map(m => [m[0] * (1 - z + z * Math.random()) + (L ? 0 : R(60)), m[1]]); return r.sort((a, b) => b[0] - a[0])[0][1]; }
    const end = now() + (L === 2 ? 350 : 1300); let best = c[0][1], list = c.slice(0, 14); for (let d = 1; d <= (L === 2 ? 2 : 9); d++) { let al = -1e9, bm = null, sc = []; try { for (const m of list) { this.put(m[1], t); let v; try { v = -this.search(3 - t, d, -1e9, -al, end); } finally { this.del(m[1]); } sc.push([v, m]); if (v > al) { al = v; bm = m[1]; } } } catch (e) { if (e !== 0) throw e; break; } best = bm; list = sc.sort((a, b) => b[0] - a[0]).map(x => x[1]); if (Math.abs(al) > 4e6) break; } return best;
  }
}

// ---------- 장기. 말: 1궁 2차 3포 4마 5상 6사 7졸, 초(아래) +, 한(위) -
const JV = [0, 20000, 1300, 700, 500, 300, 300, 200], JP = [0, 0, 13, 7, 5, 3, 3, 2], rc = (r, c) => r * 9 + c, inB = (r, c) => r >= 0 && r < 10 && c >= 0 && c < 9;
const inPal = (r, c) => c > 2 && c < 6 && (r < 3 || r > 6), D4 = [[-1, 0], [1, 0], [0, -1], [0, 1]], PADJ = {}, PDIAG = {};
for (const o of [0, 7]) { for (let r = o; r < o + 3; r++) for (let c = 3; c < 6; c++) { const a = []; for (const [y, x] of D4) if (r + y >= o && r + y < o + 3 && c + x > 2 && c + x < 6) a.push(rc(r + y, c + x)); PADJ[rc(r, c)] = a; } const m = rc(o + 1, 4), cs = [[o, 3], [o, 5], [o + 2, 3], [o + 2, 5]].map(p => rc(...p)); PADJ[m].push(...cs); cs.forEach(q => PADJ[q].push(m)); PDIAG[m] = cs.map(q => [q]); cs.forEach((q, i) => PDIAG[q] = [[m, cs[3 - i]]]); }
const SETUP = { '마상상마': [4, 5, 5, 4], '상마마상': [5, 4, 4, 5], '마상마상': [4, 5, 4, 5], '상마상마': [5, 4, 5, 4] };
class Janggi {
  constructor(a = '마상상마', h = '마상상마') { const b = this.b = new Int8Array(90); const side = (s, set) => { const R_ = r => s > 0 ? 9 - r : r, put = (r, c, k) => b[rc(R_(r), c)] = k * s, z = SETUP[set]; put(0, 0, 2); put(0, 8, 2); put(0, 1, z[0]); put(0, 2, z[1]); put(0, 6, z[2]); put(0, 7, z[3]); put(0, 3, 6); put(0, 5, 6); put(1, 4, 1); put(2, 1, 3); put(2, 7, 3); for (const c of [0, 2, 4, 6, 8]) put(3, c, 7); }; side(1, a); side(-1, h); }
  moves(s, caps) {
    const b = this.b, out = [], add = (f, t) => { const q = b[t]; if (q * s > 0 || (caps && !q)) return; out.push(f * 90 + t); };
    for (let f = 0; f < 90; f++) { const k = b[f] * s; if (k <= 0) continue; const r = f / 9 | 0, c = f % 9;
      if (k === 1 || k === 6) for (const t of PADJ[f]) add(f, t);
      else if (k === 2) { for (const [y, x] of D4) for (let i = r + y, j = c + x; inB(i, j); i += y, j += x) { const t = rc(i, j); add(f, t); if (b[t]) break; } for (const l of PDIAG[f] || []) for (const t of l) { add(f, t); if (b[t]) break; } }
      else if (k === 3) { const line = ts => { let j = false; for (const t of ts) { const q = Math.abs(b[t]); if (!j) { if (q) { if (q === 3) return; j = true; } } else { if (q === 3) return; add(f, t); if (q) return; } } }; for (const [y, x] of D4) { const ts = []; for (let i = r + y, j = c + x; inB(i, j); i += y, j += x) ts.push(rc(i, j)); line(ts); } for (const l of PDIAG[f] || []) line(l); }
      else if (k === 4 || k === 5) { for (const [y, x] of D4) { const r1 = r + y, c1 = c + x; if (!inB(r1, c1) || b[rc(r1, c1)]) continue; for (const z of [-1, 1]) { const dy = y || z, dx = x || z, r2 = r1 + dy, c2 = c1 + dx; if (!inB(r2, c2)) continue; if (k === 4) add(f, rc(r2, c2)); else if (!b[rc(r2, c2)] && inB(r2 + dy, c2 + dx)) add(f, rc(r2 + dy, c2 + dx)); } } }
      else { const y = -s; for (const [i, j] of [[r + y, c], [r, c - 1], [r, c + 1]]) if (inB(i, j)) add(f, rc(i, j)); const pal = s > 0 ? r < 3 : r > 6; if (pal && PDIAG[f]) for (const l of PDIAG[f]) if (((l[0] / 9 | 0) - r) * y > 0) add(f, l[0]); }
    } return out;
  }
  king(s) { return this.b.indexOf(s); }
  check(s) { const k = this.king(s); return k < 0 || this.moves(-s, true).some(m => m % 90 === k); }
  go(m) { const f = m / 90 | 0, t = m % 90, q = this.b[t]; this.b[t] = this.b[f]; this.b[f] = 0; return q; }
  back(m, q) { const f = m / 90 | 0, t = m % 90; this.b[f] = this.b[t]; this.b[t] = q; }
  legal(s) { return this.moves(s).filter(m => { const q = this.go(m), ok = !this.check(s); this.back(m, q); return ok; }); }
  facing() { const a = this.king(1), h = this.king(-1); if (a % 9 !== h % 9) return false; for (let p = h + 9; p < a; p += 9) if (this.b[p]) return false; return true; }
  points() { let a = 0, h = 1.5; for (const v of this.b) v > 0 ? a += JP[v] : h += JP[-v]; return [a, h]; }
  key(s) { return this.b.join('') + s; }
  eval(s) { let e = 0; const b = this.b; for (let p = 0; p < 90; p++) { const v = b[p]; if (!v) continue; const k = v > 0 ? v : -v, r = v > 0 ? 9 - (p / 9 | 0) : p / 9 | 0, c = p % 9, ce = 4 - Math.abs(c - 4); let x = JV[k]; if (k === 7) x += (r > 8 ? -30 : Math.min(r, 7) * 4) + ce * 3; else if (k === 4) x += (r ? 14 : 0) + ce * 5 + Math.min(r, 6) * 2; else if (k === 5) x += (r ? 14 : 0) + ce * 3; else if (k === 2) x += ce * 3 + Math.min(r, 6) * 2; else if (k === 3) x += (c === 4 ? 24 : 0) + (r < 3 ? 8 : 0); else if (k === 1) x += r === 0 ? 26 : r === 1 ? 10 : -14; else x += (r < 2 ? 12 : 0) + (c === 4 ? 8 : 0); e += v > 0 ? x : -x; } return e * s; }
  sort(ms, first) { const b = this.b; return ms.map(m => [m === first ? 1e6 : b[m % 90] ? JV[Math.abs(b[m % 90])] * 10 - JV[Math.abs(b[m / 90 | 0])] / 10 + 1000 : (this.h[m] || 0), m]).sort((x, y) => y[0] - x[0]).map(x => x[1]); }
  quiet(s, al, be, d) { this.nodes++; const e = this.eval(s); if (e >= be || !d) return e; if (e > al) al = e; for (const m of this.sort(this.moves(s, true))) { const q = this.b[m % 90]; if (Math.abs(q) === 1) return 19000; if (e + JV[Math.abs(q)] + 150 < al) continue; this.go(m); const v = -this.quiet(-s, -be, -al, d - 1); this.back(m, q); if (v >= be) return v; if (v > al) al = v; } return al; }
  ab(s, d, al, be, ply, end, qd) { if ((this.nodes & 127) === 0 && now() > end) throw 0; if (!d) return this.quiet(s, al, be, qd); this.nodes++; let best = -19500 + ply, any = false; const A = al; for (const m of this.sort(this.moves(s), this.tt[ply])) { const q = this.b[m % 90]; if (q === -s) return 19500 - ply; this.go(m); let v; try { v = -this.ab(-s, d - 1, -be, -al, ply + 1, end, qd); } finally { this.back(m, q); } any = true; if (v > best) { best = v; if (v > al) { al = v; this.tt[ply] = m; } } if (al >= be) { if (!q) this.h[m] = Math.min(900, (this.h[m] || 0) + d * d); break; } }
    if (best < -19000 && !this.check(s)) { const e = this.eval(s) - 60; if (e > best) best = e; } return best; }
  think(s, L, seen = {}) {
    let ms = this.legal(s); if (!ms.length) return null; this.h = {}; this.tt = []; this.nodes = 0; const noise = [260, 70, 14, 4][L], Dm = [1, 2, 3, 8][L], qd = [0, 2, 4, 5][L], end = now() + [400, 700, 1400, 1700][L], bonus = {}; for (const m of ms) { const q = this.go(m); bonus[m] = Math.random() * noise - 170 * (seen[this.key(-s)] || 0); this.back(m, q); } ms = this.sort(ms); let best = ms[0];
    for (let d = 1; d <= Dm; d++) { let al = -1e6, bm = null; const sc = []; try { for (const m of ms) { const q = this.go(m); let v; try { v = -this.ab(-s, d - 1, -1e6, -(al - bonus[m]), 1, end, qd) + bonus[m]; } finally { this.back(m, q); } sc.push([v, m]); if (v > al) { al = v; bm = m; } } } catch (e) { if (e !== 0) throw e; break; } best = bm; ms = sc.sort((x, y) => y[0] - x[0]).map(x => x[1]); if (al > 18000) break; } return best;
  }
}

// ---------- 바둑 (한국식 집 계산, 덤 6집 반)
class Go {
  constructor(n) { this.n = n; this.W = n + 1; const z = this.z = (n + 1) * (n + 2) + 1; this.b = new Uint8Array(z).fill(3); this.head = new Int16Array(z); this.nx = new Int16Array(z); this.cnt = new Int16Array(z); this.sum = new Int32Array(z); this.sq = new Float64Array(z); this.e = new Int16Array(n * n); this.ep = new Int16Array(z); this.ne = 0; this.ko = 0; this.cap = [0, 0, 0]; this.last = 0; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const p = this.at(x, y); this.b[p] = 0; this.ep[p] = this.ne; this.e[this.ne++] = p; } const W = this.W; this.N = [-1, 1, -W, W]; this.X = [-W - 1, -W + 1, W - 1, W + 1]; }
  at(x, y) { return (y + 1) * this.W + x + 1; }
  xy(p) { return [p % this.W - 1, (p / this.W | 0) - 1]; }
  copy(o) { this.b.set(o.b); this.head.set(o.head); this.nx.set(o.nx); this.cnt.set(o.cnt); this.sum.set(o.sum); this.sq.set(o.sq); this.e.set(o.e); this.ep.set(o.ep); this.ne = o.ne; this.ko = o.ko; this.cap = [0, o.cap[1], o.cap[2]]; this.last = o.last; return this; }
  clone() { return new Go(this.n).copy(this); }
  atari(h) { return this.cnt[h] * this.sq[h] === this.sum[h] * this.sum[h]; }
  lib(h) { return this.sum[h] / this.cnt[h]; }
  legal(p, c) { const b = this.b; if (b[p] || p === this.ko) return false; for (let i = 0; i < 4; i++) { const q = p + this.N[i], v = b[q]; if (!v) return true; if (v === 3) continue; const a = this.atari(this.head[q]); if (v === c ? !a : a) return true; } return false; }
  eye(p, c) { const b = this.b; for (let i = 0; i < 4; i++) { const v = b[p + this.N[i]]; if (v !== c && v !== 3) return false; } let bad = 0, w = 0; for (let i = 0; i < 4; i++) { const v = b[p + this.X[i]]; if (v === 3) w = 1; else if (v === 3 - c) bad++; } return bad + w < 2; }
  remove(h) { const { b, head, nx, cnt, sum, sq, N } = this; let s = h, k = 0; do { b[s] = 0; this.ep[s] = this.ne; this.e[this.ne++] = s; for (let i = 0; i < 4; i++) { const q = s + N[i], v = b[q]; if (v === 1 || v === 2) { const g = head[q]; cnt[g]++; sum[g] += s; sq[g] += s * s; } } k++; s = nx[s]; } while (s !== h); return k; }
  play(p, c) {
    this.last = p; if (!p) { this.ko = 0; return 0; } const { b, head, nx, cnt, sum, sq, N, e, ep } = this; b[p] = c; const l = e[--this.ne], i0 = ep[p]; e[i0] = l; ep[l] = i0; head[p] = p; nx[p] = p; cnt[p] = sum[p] = sq[p] = 0; let wasEye = true;
    for (let i = 0; i < 4; i++) { const q = p + N[i], v = b[q]; if (!v) { cnt[p]++; sum[p] += q; sq[p] += q * q; wasEye = false; } else if (v !== 3) { const g = head[q]; cnt[g]--; sum[g] -= p; sq[g] -= p * p; if (v === c) wasEye = false; } }
    for (let i = 0; i < 4; i++) { const q = p + N[i]; if (b[q] !== c) continue; let g = head[q], h = head[p]; if (g === h) continue; cnt[h] += cnt[g]; sum[h] += sum[g]; sq[h] += sq[g]; let s = g; do { head[s] = h; s = nx[s]; } while (s !== g); const t = nx[h]; nx[h] = nx[g]; nx[g] = t; }
    let k = 0, one = 0; for (let i = 0; i < 4; i++) { const q = p + N[i]; if (b[q] === 3 - c && cnt[head[q]] === 0) { k += this.remove(head[q]); one = q; } } this.ko = k === 1 && wasEye ? one : 0; this.cap[c] += k; return k;
  }
  // 끝까지 무작위로 두어 보기
  roll(c, amaf) {
    const { b, head, N } = this, n2 = this.n * this.n; let pass = 0;
    for (let t = 0; t < n2 * 2 && pass < 2; t++) { let mv = 0; const la = this.last; if (la) { for (let i = 0; i < 4 && !mv; i++) { const q = la + N[i]; if (b[q] === c && this.atari(head[q])) { const l = this.lib(head[q]); if (this.legal(l, c)) { let f = 0; for (let j = 0; j < 4; j++) { const v = b[l + N[j]]; if (!v || (v === c && head[l + N[j]] !== head[q] && !this.atari(head[l + N[j]]))) f++; else if (v === 3 - c && this.atari(head[l + N[j]])) f += 2; } if (f > 1) mv = l; } } } if (!mv && b[la] === 3 - c && this.atari(head[la])) { const l = this.lib(head[la]); if (this.legal(l, c)) mv = l; } if (!mv && R(5) < 3) { const s = R(8); for (let i = 0; i < 8 && !mv; i++) { const k = (s + i) % 8, q = la + (k < 4 ? N[k] : this.X[k - 4]); if (!b[q] && this.pat(q, c) && this.legal(q, c)) mv = q; } } }
      if (!mv) { const s = R(this.ne || 1); for (let i = 0; i < this.ne; i++) { let k = s + i; if (k >= this.ne) k -= this.ne; const p = this.e[k]; if (!this.eye(p, c) && this.legal(p, c)) { mv = p; break; } } }
      if (mv) { pass = 0; if (amaf && !amaf[mv]) amaf[mv] = c; } else pass++; this.play(mv, c); c = 3 - c; } return this.area();
  }
  // 젖힘과 끊음 모양
  pat(p, c) { const b = this.b, N = this.N, X = this.X; for (let i = 0; i < 4; i++) { const q = b[p + N[i]]; if (q !== 1 && q !== 2) continue; const sd = i < 2 ? [2, 3] : [0, 1]; for (const s of sd) { const d = b[p + N[i] + N[s]], e = b[p + N[s]]; if (d === 3 - q && !b[p + N[i ^ 1]] && (!e || e === d)) return true; } } let a = 0, o = 0; for (let i = 0; i < 4; i++) { const v = b[p + N[i]]; if (v === c) a++; else if (v === 3 - c) o++; } return a === 2 && o === 2 && (b[p + N[0]] === b[p + N[1]]); }
  area() { let s = 0; const { b, N, n } = this; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const p = this.at(x, y); let v = b[p]; if (!v) { let m = 0; for (let i = 0; i < 4; i++) { const q = b[p + N[i]]; if (q === 1) m |= 1; else if (q === 2) m |= 2; } v = m === 1 ? 1 : m === 2 ? 2 : 0; } this.own && (this.own[p] += v === 1 ? 1 : v === 2 ? -1 : 0); s += v === 1 ? 1 : v === 2 ? -1 : 0; } return s; }
  legals(c) { const r = []; for (let i = 0; i < this.ne; i++) { const p = this.e[i]; if (this.legal(p, c)) r.push(p); } return r; }
  owner(k = 300) { const w = new Go(this.n); w.own = new Float64Array(this.z); for (let i = 0; i < k; i++) { w.copy(this); w.roll(1 + i % 2); } return w.own.map(v => v / k); }
  prior(p, c) { const { b, head, N, n } = this, [x, y] = this.xy(p), ed = Math.min(x, y, n - 1 - x, n - 1 - y); let v = 0, near = 0; for (let i = 0; i < 4; i++) { const q = p + N[i]; if (b[q] === 3 - c && this.atari(head[q])) v += 6; else if (b[q] === c && this.atari(head[q])) v += 4; if (b[q] === 1 || b[q] === 2) near = 1; if (b[p + this.X[i]] === 1 || b[p + this.X[i]] === 2) near = 1; } if (!near) v += ed === 0 ? -6 : ed === 1 ? -3 : ed === 2 || ed === 3 ? 2 : 0; else if (ed === 0) v -= 1; if (this.pat(p, c)) v += 2; if (this.last) { const [a, d] = this.xy(this.last), q = Math.abs(a - x) + Math.abs(d - y); if (q < 4) v += 1.5; } return v; }
  // 조금씩 나누어 생각합니다. done(수, 집 상태)
  think(c, L, komi, done, alive = () => true) {
    const root = this.clone(), w = new Go(this.n), am = new Uint8Array(this.z), big = this.n > 9, max = [90, 500, 2200, 60000][L] * (big ? 1.6 : 1), end = now() + [900, 1500, 2600, this.n > 13 ? 6500 : big ? 5000 : 3600][L]; w.own = new Float64Array(this.z); let sims = 0;
    const mk = (g, c) => { const ks = g.legals(c).filter(p => !g.eye(p, c)); ks.push(0); return { c, n: 0, k: ks.map(p => { const q = p ? g.prior(p, c) : -8; return { p, n: 0, w: 0, rn: 12, rw: 6 + Math.max(-5.5, Math.min(5.5, q * .6)), t: null }; }) }; };
    const tree = mk(root, c);
    const sim = () => {
      w.copy(root); am.fill(0); const path = [], first = new Int32Array(this.z).fill(0); let nd = tree, ps = 0, leaf = false; const seq = [];
      while (!leaf) { let bk = null, bv = -1; for (const k of nd.k) { const be = Math.sqrt(900 / (3 * k.n + 900)), v = (1 - be) * (k.n ? k.w / k.n : .5) + be * (k.rw / k.rn) + .12 * Math.sqrt(Math.log(nd.n + 1) / (k.n + 1)) + Math.random() * 1e-4; if (v > bv) { bv = v; bk = k; } } if (!bk) break; if (bk.p && !w.legal(bk.p, nd.c)) { bk.rw = -9; bk.w = -9e4; bk.n++; continue; } w.play(bk.p, nd.c); seq.push([bk.p, nd.c]); path.push([nd, bk]); ps = bk.p ? 0 : ps + 1; if (ps > 1) { leaf = true; break; } if (!bk.t) { if (bk.n > 2) bk.t = mk(w, 3 - nd.c); leaf = true; } else nd = bk.t; }
      const nc = path.length ? 3 - path[path.length - 1][0].c : c, sc = (ps > 1 ? w.area() : w.roll(nc, am)) - komi, bw = sc > 0 ? 1 : 0;
      for (let i = path.length - 1; i >= 0; i--) { const [nd, k] = path[i], [p, pc] = seq[i]; if (p) am[p] = pc; const r = nd.c === 1 ? bw : 1 - bw; nd.n++; k.n++; k.w += r; for (const s of nd.k) if (s.p && am[s.p] === nd.c) { s.rn++; s.rw += r; } } sims++;
    };
    const fin = () => {
      const own = w.own.map(v => v / sims), n2 = this.n * this.n, late = this.ne < n2 * .62, ks = tree.k.filter(k => k.p).sort((a, b) => b.n - a.n), open = ks.filter(k => Math.abs(own[k.p]) < (L ? .8 : .6)); let lead = -komi; for (const v of own) lead += v; const mine = c === 1 ? lead : -lead;
      if (!ks.length || (late && sims > 60 && (!open.length || (this.last === 0 && this.moves > 20 && mine > 1)))) return done(0, own, sims, mine);
      let m = ks[0]; if (late && open.length && open[0].n * 4 > m.n) m = open[0]; if (L === 0 && R(10) < 4) m = ks[Math.min(ks.length - 1, 1 + R(5))]; else if (L === 1 && R(10) < 2) m = ks[Math.min(ks.length - 1, 1 + R(2))]; done(m.p, own, sims, mine);
    };
    const run = () => { if (!alive()) return; const s = now(); while (now() - s < 24 && sims < max) sim(); if (sims < max && now() < end) setTimeout(run, 0); else fin(); }; run();
  }
  group(p) { const r = []; let s = p; do { r.push(s); s = this.nx[s]; } while (s !== p); return r; }
  // 죽은 돌을 들어낸 뒤 집 세기
  count(dead) { const v = new Map(), { n, N } = this, b = this.b.slice(), pr = [0, this.cap[1], this.cap[2]]; for (const p of dead) { pr[3 - b[p]]++; b[p] = 0; } const te = [0, 0, 0], seen = new Set(); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const p = this.at(x, y); if (b[p] || seen.has(p)) continue; const st = [p], g = []; let m = 0; seen.add(p); while (st.length) { const q = st.pop(); g.push(q); for (const d of N) { const t = q + d; if (b[t] === 3) continue; if (b[t]) m |= b[t]; else if (!seen.has(t)) { seen.add(t); st.push(t); } } } if (m === 1 || m === 2) { te[m] += g.length; g.forEach(q => v.set(q, m)); } } return { te, pr, own: v, b: te[1] + pr[1], w: te[2] + pr[2] }; }
}
return { OM, Omok, Janggi, SETUP, Go };
})();
if (typeof module !== 'undefined') module.exports = ENGINE;
