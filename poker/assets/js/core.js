/* 德州扑克核心库：牌型评估、起手牌分类、范围解析、胜率计算。
   浏览器中挂到 window.PK；在 Node 中 module.exports。无外部依赖。 */
(function (root) {
  'use strict';
  var RANKS = '23456789TJQKA', SUITS = 'cdhs';
  var GRID = 'AKQJT98765432';
  var CAT_NAMES = ['高牌', '一对', '两对', '三条', '顺子', '同花', '葫芦', '四条', '同花顺'];
  var CAT_EN = ['High card', 'One pair', 'Two pair', 'Trips', 'Straight', 'Flush', 'Full house', 'Quads', 'Straight flush'];

  /* ---------- 预计算表 ---------- */
  var STRAIGHT = new Int8Array(8192), HI = new Int8Array(8192), POP = new Int8Array(8192);
  var TOP5 = new Int32Array(8192), TOP3 = new Int32Array(8192), TOP2 = new Int32Array(8192);
  (function () {
    for (var m = 0; m < 8192; m++) {
      var hi = -1;
      for (var h = 12; h >= 4; h--) { var need = 0x1F << (h - 4); if ((m & need) === need) { hi = h; break; } }
      if (hi < 0 && (m & 0x100F) === 0x100F) hi = 3;
      STRAIGHT[m] = hi;
      var ranks = [];
      for (var r = 12; r >= 0; r--) if (m & (1 << r)) ranks.push(r);
      POP[m] = ranks.length;
      HI[m] = ranks.length ? ranks[0] : -1;
      var t5 = 0; for (var i = 0; i < 5; i++) t5 = (t5 << 4) | (i < ranks.length ? ranks[i] : 0);
      TOP5[m] = t5;
      TOP3[m] = ((ranks[0] || 0) << 8) | ((ranks[1] || 0) << 4) | (ranks[2] || 0);
      TOP2[m] = ((ranks[0] || 0) << 4) | (ranks[1] || 0);
    }
  })();

  /* 评估 7 张（或 5、6 张）牌，返回可直接比较大小的整数：高 4 位为牌型类别 */
  function evalCards(c, n) {
    var m1 = 0, m2 = 0, m3 = 0, m4 = 0, s0 = 0, s1 = 0, s2 = 0, s3 = 0;
    for (var i = 0; i < n; i++) {
      var card = c[i], b = 1 << (card >> 2);
      m4 |= m3 & b; m3 |= m2 & b; m2 |= m1 & b; m1 |= b;
      switch (card & 3) { case 0: s0 |= b; break; case 1: s1 |= b; break; case 2: s2 |= b; break; default: s3 |= b; }
    }
    var fm = POP[s0] >= 5 ? s0 : POP[s1] >= 5 ? s1 : POP[s2] >= 5 ? s2 : POP[s3] >= 5 ? s3 : 0;
    if (fm) {
      var sf = STRAIGHT[fm];
      if (sf >= 0) return (8 << 20) | sf;
      return (5 << 20) | TOP5[fm];
    }
    if (m4) { var q = HI[m4]; return (7 << 20) | (q << 16) | (HI[m1 & ~(1 << q)] << 12); }
    if (m3) {
      var t = HI[m3], rest2 = m2 & ~(1 << t);
      if (rest2) return (6 << 20) | (t << 16) | (HI[rest2] << 12);
    }
    var st = STRAIGHT[m1];
    if (st >= 0) return (4 << 20) | st;
    if (m3) { var t3 = HI[m3]; return (3 << 20) | (t3 << 16) | (TOP2[m1 & ~(1 << t3)] << 8); }
    if (POP[m2] >= 2) {
      var p1 = HI[m2], p2 = HI[m2 & ~(1 << p1)];
      return (2 << 20) | (p1 << 16) | (p2 << 12) | (HI[m1 & ~((1 << p1) | (1 << p2))] << 8);
    }
    if (m2) { var p = HI[m2]; return (1 << 20) | (p << 16) | (TOP3[m1 & ~(1 << p)] << 4); }
    return TOP5[m1];
  }
  function category(v) { return v >> 20; }

  /* ---------- 牌与起手牌 ---------- */
  function card(s) { var r = RANKS.indexOf(s[0].toUpperCase()), u = SUITS.indexOf(s[1].toLowerCase()); return (r < 0 || u < 0) ? -1 : r * 4 + u; }
  function cardStr(c) { return RANKS[c >> 2] + SUITS[c & 3]; }
  function parseCards(str) {
    var out = [], s = (str || '').replace(/[\s,]+/g, '');
    for (var i = 0; i + 1 < s.length; i += 2) { var c = card(s.substr(i, 2)); if (c < 0) return null; out.push(c); }
    return out;
  }
  /* 13x13 网格：i 行 j 列（GRID 顺序），i<j 同花，i>j 杂色，i==j 对子 */
  function gridName(i, j) { return i === j ? GRID[i] + GRID[j] : i < j ? GRID[i] + GRID[j] + 's' : GRID[j] + GRID[i] + 'o'; }
  var CLASSES = [];
  for (var gi = 0; gi < 13; gi++) for (var gj = 0; gj < 13; gj++) CLASSES.push(gridName(gi, gj));
  function classCombos(h) { return h.length === 2 ? 6 : h[2] === 's' ? 4 : 12; }
  /* 某个起手牌类别的所有具体组合 [c1,c2] */
  function combosOf(h) {
    var r1 = RANKS.indexOf(h[0]), r2 = RANKS.indexOf(h[1]), out = [];
    if (h.length === 2) { for (var a = 0; a < 4; a++) for (var b = a + 1; b < 4; b++) out.push([r1 * 4 + a, r1 * 4 + b]); }
    else if (h[2] === 's') { for (var s = 0; s < 4; s++) out.push([r1 * 4 + s, r2 * 4 + s]); }
    else { for (var x = 0; x < 4; x++) for (var y = 0; y < 4; y++) if (x !== y) out.push([r1 * 4 + x, r2 * 4 + y]); }
    return out;
  }
  function classOf(c1, c2) {
    var r1 = c1 >> 2, r2 = c2 >> 2;
    if (r1 < r2) { var t = r1; r1 = r2; r2 = t; }
    if (r1 === r2) return RANKS[r1] + RANKS[r2];
    return RANKS[r1] + RANKS[r2] + (((c1 & 3) === (c2 & 3)) ? 's' : 'o');
  }

  /* ---------- 范围解析 ----------
     支持: AA, TT+, TT-77, AKs, ATs+, A9s-A2s, AKo, AK (同花+杂色), KQ+?（不支持），权重 AKs:0.5，
     具体组合 AhKh，以及 "top 15%"（按对随机牌胜率排序）。返回 {类别: 权重} */
  function expandToken(tok, out, w) {
    tok = tok.trim(); if (!tok) return true;
    var m;
    if ((m = tok.match(/^([2-9TJQKA])\1(\+)?$/i))) {
      var r = RANKS.indexOf(m[1].toUpperCase());
      for (var k = r; k <= (m[2] ? 12 : r); k++) out[RANKS[k] + RANKS[k]] = w;
      return true;
    }
    if ((m = tok.match(/^([2-9TJQKA])\1-([2-9TJQKA])\2$/i))) {
      var a = RANKS.indexOf(m[1].toUpperCase()), b = RANKS.indexOf(m[2].toUpperCase());
      for (var k2 = Math.min(a, b); k2 <= Math.max(a, b); k2++) out[RANKS[k2] + RANKS[k2]] = w;
      return true;
    }
    if ((m = tok.match(/^([2-9TJQKA])([2-9TJQKA])([so])?(\+)?$/i))) {
      var hi = RANKS.indexOf(m[1].toUpperCase()), lo = RANKS.indexOf(m[2].toUpperCase());
      if (hi === lo) return false;
      if (hi < lo) { var t = hi; hi = lo; lo = t; }
      var kinds = m[3] ? [m[3].toLowerCase()] : ['s', 'o'];
      var from = m[4] ? lo : lo, to = m[4] ? hi - 1 : lo;
      for (var x = from; x <= to; x++) kinds.forEach(function (kd) { out[RANKS[hi] + RANKS[x] + kd] = w; });
      return true;
    }
    if ((m = tok.match(/^([2-9TJQKA])([2-9TJQKA])([so])-([2-9TJQKA])([2-9TJQKA])\3$/i))) {
      var h1 = RANKS.indexOf(m[1].toUpperCase()), l1 = RANKS.indexOf(m[2].toUpperCase()), l2 = RANKS.indexOf(m[5].toUpperCase());
      if (m[1].toUpperCase() !== m[4].toUpperCase()) return false;
      for (var y = Math.min(l1, l2); y <= Math.max(l1, l2); y++) if (y !== h1) out[RANKS[h1] + RANKS[y] + m[3].toLowerCase()] = w;
      return true;
    }
    if ((m = tok.match(/^([2-9TJQKA][cdhs])([2-9TJQKA][cdhs])$/i))) {
      out['#' + m[1] + m[2]] = w; return true;
    }
    return false;
  }
  function parseRange(str) {
    var out = {}, ok = true;
    (str || '').split(',').forEach(function (part) {
      part = part.trim(); if (!part) return;
      var w = 1, mm = part.match(/^(.*?):([0-9.]+)$/);
      if (mm) { part = mm[1]; w = Math.max(0, Math.min(1, parseFloat(mm[2]))); }
      var top = part.match(/^top\s*([0-9.]+)%$/i);
      if (top && root.PK && root.PK.RANK_ORDER) {
        var target = parseFloat(top[1]) / 100 * 1326, acc = 0;
        for (var i = 0; i < root.PK.RANK_ORDER.length && acc < target - 0.01; i++) {
          var hc = root.PK.RANK_ORDER[i]; out[hc] = w; acc += classCombos(hc);
        }
        return;
      }
      if (!expandToken(part, out, w)) ok = false;
    });
    return ok ? out : null;
  }
  /* 把 {类别:权重} 展开为具体组合列表 [{c:[a,b], w}] ，排除死牌 */
  function rangeCombos(rmap, dead) {
    var deadMask = {}; (dead || []).forEach(function (d) { deadMask[d] = 1; });
    var list = [];
    Object.keys(rmap).forEach(function (h) {
      var w = rmap[h]; if (!(w > 0)) return;
      var cs = h[0] === '#' ? [[card(h.substr(1, 2)), card(h.substr(3, 2))]] : combosOf(h);
      cs.forEach(function (c) { if (!deadMask[c[0]] && !deadMask[c[1]]) list.push({ c: c, w: w }); });
    });
    return list;
  }
  function rangeSize(rmap) { var t = 0; Object.keys(rmap).forEach(function (h) { t += (h[0] === '#' ? 1 : classCombos(h)) * rmap[h]; }); return t; }

  /* ---------- 随机数（可复现） ---------- */
  function rng(seed) { var s = seed >>> 0 || 0x9E3779B9; return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

  /* ---------- 胜率：多人，每人一个组合列表（可加权），公共牌 0-5 张 ----------
     返回 {eq:[…], win:[…], tie:[…], n} ；精确枚举条件：单一组合且剩余牌面组合数 ≤ maxExact */
  function equity(players, board, opts) {
    opts = opts || {};
    var trials = opts.trials || 20000, R = opts.rand || Math.random, np = players.length;
    board = board || [];
    var need = 5 - board.length;
    var cards = new Int32Array(7), eqs = new Float64Array(np), wins = new Float64Array(np), ties = new Float64Array(np);
    var single = players.every(function (p) { return p.length === 1; });
    function settle(hands, bd) {
      var best = -1, nb = 0, vals = [];
      for (var p = 0; p < np; p++) {
        cards[0] = hands[p][0]; cards[1] = hands[p][1];
        for (var k = 0; k < 5; k++) cards[2 + k] = bd[k];
        var v = evalCards(cards, 7); vals.push(v);
        if (v > best) { best = v; nb = 1; } else if (v === best) nb++;
      }
      for (var p2 = 0; p2 < np; p2++) if (vals[p2] === best) { eqs[p2] += 1 / nb; if (nb === 1) wins[p2]++; else ties[p2]++; }
    }
    var used = new Uint8Array(52);
    board.forEach(function (c) { used[c] = 1; });
    if (single) {
      var hs = players.map(function (p) { return p[0].c; });
      for (var a = 0; a < np; a++) { if (used[hs[a][0]] || used[hs[a][1]]) return null; used[hs[a][0]] = used[hs[a][1]] = 1; }
      var deck = []; for (var d = 0; d < 52; d++) if (!used[d]) deck.push(d);
      var exactCount = binom(deck.length, need);
      if (exactCount <= (opts.maxExact || 60000)) {
        var bd = board.slice(); var idx = [];
        var total = 0;
        (function rec(start, depth) {
          if (depth === need) { settle(hs, bd); total++; return; }
          for (var i = start; i < deck.length; i++) { bd[board.length + depth] = deck[i]; rec(i + 1, depth + 1); }
        })(0, 0);
        return finish(total, true);
      }
      var n = 0, dk = deck.slice();
      for (var t = 0; t < trials; t++) {
        var b2 = board.slice();
        for (var j = 0; j < need; j++) { var r = j + Math.floor(R() * (dk.length - j)); var tmp = dk[j]; dk[j] = dk[r]; dk[r] = tmp; b2.push(dk[j]); }
        settle(hs, b2); n++;
      }
      return finish(n, false);
    }
    /* 有范围：按权重抽样组合，冲突则重抽 */
    var cum = players.map(function (p) { var acc = 0; return p.map(function (x) { acc += x.w; return acc; }); });
    function pick(p) { var arr = cum[p], tot = arr[arr.length - 1], x = R() * tot, lo = 0, hi = arr.length - 1; while (lo < hi) { var mid = (lo + hi) >> 1; if (arr[mid] < x) lo = mid + 1; else hi = mid; } return players[p][lo].c; }
    var n2 = 0, guard = 0;
    while (n2 < trials && guard < trials * 50) {
      guard++;
      var u2 = used.slice(), hands = [], bad = false;
      for (var p = 0; p < np; p++) { var h = pick(p); if (u2[h[0]] || u2[h[1]]) { bad = true; break; } u2[h[0]] = u2[h[1]] = 1; hands.push(h); }
      if (bad) continue;
      var b3 = board.slice();
      while (b3.length < 5) { var c = Math.floor(R() * 52); if (!u2[c]) { u2[c] = 1; b3.push(c); } }
      settle(hands, b3); n2++;
    }
    return finish(n2, false);
    function finish(n, exact) {
      var r = { n: n, exact: exact, eq: [], win: [], tie: [] };
      for (var q = 0; q < np; q++) { r.eq.push(n ? eqs[q] / n : 0); r.win.push(n ? wins[q] / n : 0); r.tie.push(n ? ties[q] / n : 0); }
      return r;
    }
  }
  function binom(n, k) { if (k < 0 || k > n) return 0; var r = 1; for (var i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); }

  var PK = {
    RANKS: RANKS, SUITS: SUITS, GRID: GRID, CLASSES: CLASSES, CAT_NAMES: CAT_NAMES, CAT_EN: CAT_EN,
    evalCards: evalCards, category: category, card: card, cardStr: cardStr, parseCards: parseCards,
    gridName: gridName, classCombos: classCombos, combosOf: combosOf, classOf: classOf,
    parseRange: parseRange, rangeCombos: rangeCombos, rangeSize: rangeSize, equity: equity, rng: rng, binom: binom
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = PK; else root.PK = Object.assign(root.PK || {}, PK);
})(typeof window !== 'undefined' ? window : globalThis);
