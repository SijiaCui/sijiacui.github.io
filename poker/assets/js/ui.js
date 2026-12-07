/* 全站共用界面：导航、主题、13×13 矩阵、分段按钮、SVG 折线图、小工具函数 */
(function () {
  'use strict';
  var PK = window.PK = window.PK || {};
  var NAV = [
    { g: '♠︎', cls: 'sp', name: '基础与理论', items: [['basics.html', '规则、牌型与概率'], ['math.html', '扑克数学'], ['theory.html', '博弈论与 GTO']] },
    { g: '♥︎', cls: 'ht', name: 'GTO 策略', items: [['preflop.html', '翻前策略'], ['postflop.html', '翻后策略']] },
    { g: '♦︎', cls: 'dm', name: '锦标赛', items: [['mtt.html', '推弃、ICM 与赏金']] },
    { g: '♣︎', cls: 'cl', name: '实战与剥削', items: [['players.html', '玩家类型与 HUD'], ['counters.html', '策略克制关系']] },
    { g: '', cls: '', name: '工具与数据', items: [['tools.html', '胜率计算器'], ['data.html', '起手牌数据'], ['bankroll.html', '方差与资金管理'], ['glossary.html', '术语与参考资料']] }
  ];
  PK.NAV = NAV;
  var ORDER = []; NAV.forEach(function (g) { g.items.forEach(function (it) { ORDER.push(it); }); });

  function here() { var p = location.pathname.split('/').pop(); return p === '' ? 'index.html' : p; }
  function el(tag, attrs, html) { var e = document.createElement(tag); if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]); if (html != null) e.innerHTML = html; return e; }
  PK.el = el;
  PK.$ = function (id) { return document.getElementById(id); };

  /* ---------- 主题 ---------- */
  function getTheme() { try { return localStorage.getItem('pk-theme') || 'auto'; } catch (e) { return 'auto'; } }
  function setTheme(t) { try { localStorage.setItem('pk-theme', t); } catch (e) { } applyTheme(t); }
  function applyTheme(t) { if (t === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', t); var b = document.getElementById('themebtn'); if (b) b.textContent = { auto: '外观：跟随系统', light: '外观：浅色', dark: '外观：深色' }[t]; }
  applyTheme(getTheme());

  /* ---------- 框架 ---------- */
  function buildShell() {
    var cur = here(), side = document.getElementById('side');
    if (!side) return;
    var h = '<a class="brand" href="index.html"><b>扑克理论</b><span class="suits"><span class="sp">♠︎</span><span class="ht">♥︎</span><span class="dm">♦︎</span><span class="cl">♣︎</span></span></a>';
    NAV.forEach(function (g) {
      h += '<div class="navgroup"><h4>' + (g.g ? '<span class="' + g.cls + '">' + g.g + '</span>' : '') + g.name + '</h4>';
      g.items.forEach(function (it) { h += '<a href="' + it[0] + '"' + (it[0] === cur ? ' aria-current="page"' : '') + '>' + it[1] + '</a>'; });
      h += '</div>';
    });
    h += '<button class="themebtn" id="themebtn" type="button"></button>';
    h += '<p class="foot">六人桌无限注德州扑克的理论、数据与工具。<br><a href="https://sijiacui.github.io/">sijiacui.github.io</a></p>';
    side.innerHTML = h;
    var tb = document.querySelector('.topbar');
    if (tb) {
      tb.innerHTML = '<a class="brand" href="index.html"><b>扑克理论</b><span class="suits"><span class="sp">♠︎</span><span class="ht">♥︎</span><span class="dm">♦︎</span><span class="cl">♣︎</span></span></a><button class="menubtn" type="button" aria-expanded="false" aria-controls="side">目录</button>';
      var mb = tb.querySelector('.menubtn');
      mb.addEventListener('click', function () { var o = document.body.classList.toggle('navopen'); mb.setAttribute('aria-expanded', o); });
      document.addEventListener('click', function (e) { if (document.body.classList.contains('navopen') && !side.contains(e.target) && !mb.contains(e.target)) { document.body.classList.remove('navopen'); mb.setAttribute('aria-expanded', 'false'); } });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { document.body.classList.remove('navopen'); mb.setAttribute('aria-expanded', 'false'); } });
    }
    var btn = document.getElementById('themebtn');
    applyTheme(getTheme());
    btn.addEventListener('click', function () { var t = getTheme(); setTheme(t === 'auto' ? 'light' : t === 'light' ? 'dark' : 'auto'); });
    /* 上一页 / 下一页 */
    var main = document.querySelector('main .page');
    if (main) {
      var i = -1; ORDER.forEach(function (it, k) { if (it[0] === cur) i = k; });
      if (i >= 0) {
        var pg = el('nav', { class: 'pager', 'aria-label': '翻页' });
        var prev = i > 0 ? ORDER[i - 1] : ['index.html', '首页'], next = i < ORDER.length - 1 ? ORDER[i + 1] : null;
        pg.innerHTML = '<a href="' + prev[0] + '"><span>上一篇</span><b>' + prev[1] + '</b></a>' + (next ? '<a class="next" href="' + next[0] + '"><span>下一篇</span><b>' + next[1] + '</b></a>' : '<span></span>');
        main.appendChild(pg);
      }
      var ft = el('footer', { class: 'pagefoot' });
      ft.innerHTML = '<span>扑克理论 · 内容用于学习研究，不构成赌博建议。请遵守所在地法律。</span><span>最后更新 2026-12-07</span>';
      main.appendChild(ft);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', buildShell); else buildShell();

  /* ---------- 小工具 ---------- */
  PK.esc = function (t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  PK.pct = function (x, d) { return (x * 100).toFixed(d == null ? 1 : d) + '%'; };
  PK.fx = function (x, d) { return (+x).toFixed(d == null ? 2 : d); };
  PK.cardHTML = function (s, cls) { var red = /[hd]/.test(s[1]); var g = { s: '♠︎', h: '♥︎', d: '♦︎', c: '♣︎' }[s[1]]; return '<span class="pc' + (red ? ' r' : '') + (cls ? ' ' + cls : '') + '">' + s[0].replace('T', '10') + '<em>' + g + '</em></span>'; };
  PK.suitHTML = function (str) { return str.replace(/([2-9TJQKA])([shdc])/g, function (m, r, s) { var g = { s: '♠︎', h: '♥︎', d: '♦︎', c: '♣︎' }[s]; return r + '<span class="' + (s === 'h' || s === 'd' ? 'ht' : 'sp') + '">' + g + '</span>'; }); };
  PK.mixBar = function (parts) { return '<span class="mbar">' + parts.map(function (p) { return '<u style="width:' + p[0] + '%;background:' + p[1] + '"></u>'; }).join('') + '</span>'; };

  /* 分段按钮：opts.items [[value,label]], opts.value, onChange */
  PK.seg = function (host, items, value, onChange) {
    host.classList.add('seg'); host.setAttribute('role', 'group');
    function render() { host.innerHTML = items.map(function (it) { return '<button type="button" data-v="' + it[0] + '" aria-pressed="' + (String(it[0]) === String(value)) + '">' + it[1] + '</button>'; }).join(''); }
    render();
    host.addEventListener('click', function (e) { var b = e.target.closest('button[data-v]'); if (!b) return; value = b.dataset.v; render(); onChange(value); });
    return { set: function (v) { value = v; render(); }, get: function () { return value; } };
  };

  /* ---------- 13×13 矩阵 ----------
     opts.get(h) -> [红%, 绿%, 金%]（其余为弃牌灰）；或 opts.heat(h) -> {bg, fg}
     opts.onSelect(h)；opts.sel；opts.label(h) 返回格子内文字；opts.dim(h) */
  PK.grid = function (host, opts) {
    host.classList.add('rg'); if (opts.heat) host.classList.add('heat'); if (opts.small) host.classList.add('small');
    host.setAttribute('role', 'grid'); host.setAttribute('aria-label', opts.aria || '起手牌矩阵');
    var sel = opts.sel || null;
    function render() {
      var h = '';
      for (var i = 0; i < 13; i++) for (var j = 0; j < 13; j++) {
        var n = PK.gridName(i, j), style = '', cls = 'c', lab = opts.label ? opts.label(n) : n.replace('T', 'T');
        if (opts.heat) { var hv = opts.heat(n); style = '--h:' + hv.bg + (hv.fg ? ';--ht:' + hv.fg : ''); }
        else {
          var f = opts.get(n) || [0, 0, 0], a = f[0] || 0, b = a + (f[1] || 0), d = b + (f[2] || 0);
          style = '--a:' + a + '%;--b:' + b + '%;--d:' + d + '%';
          if (d < 50) cls += ' off';
        }
        if (n === sel) cls += ' sel';
        if (opts.dim && opts.dim(n)) cls += ' dim';
        h += '<button type="button" class="' + cls + '" data-h="' + n + '" style="' + style + '" aria-label="' + n + (opts.aria_cell ? ' ' + opts.aria_cell(n) : '') + '">' + lab + '</button>';
      }
      host.innerHTML = h;
    }
    render();
    host.addEventListener('click', function (e) {
      var b = e.target.closest('[data-h]'); if (!b || opts.small || opts.noSelect) return;
      sel = b.dataset.h; host.querySelectorAll('.c.sel').forEach(function (x) { x.classList.remove('sel'); }); b.classList.add('sel');
      if (opts.onSelect) opts.onSelect(sel);
    });
    return { update: render, select: function (h) { sel = h; render(); }, get sel() { return sel; } };
  };
  /* 色阶：0..1 -> 由灰到蓝/红 */
  PK.heatColor = function (t, mode) {
    t = Math.max(0, Math.min(1, t));
    var dark = document.documentElement.getAttribute('data-theme') === 'dark' || (!document.documentElement.getAttribute('data-theme') && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
    var lo = dark ? [37, 45, 56] : [226, 231, 238], hi = mode === 'red' ? (dark ? [228, 92, 110] : [200, 37, 58]) : mode === 'green' ? (dark ? [63, 165, 133] : [30, 107, 87]) : (dark ? [130, 163, 242] : [36, 72, 156]);
    var c = lo.map(function (v, k) { return Math.round(v + (hi[k] - v) * t); });
    var fg = t > 0.55 ? '#fff' : (dark ? '#C9D1DD' : '#3A4252');
    return { bg: 'rgb(' + c.join(',') + ')', fg: fg };
  };

  /* ---------- SVG 折线图 ----------
     cfg: {w,h,xmin,xmax,ymin,ymax,xticks,yticks,fx,fy,xlab,ylab,series:[{pts,cls,label}],marks:[{x,y,label}],vlines:[{x,label}]} */
  PK.lineChart = function (svg, cfg) {
    var W = cfg.w || 640, H = cfg.h || 300, m = { l: 52, r: 16, t: 14, b: 40 };
    var iw = W - m.l - m.r, ih = H - m.t - m.b;
    function X(x) { return m.l + (x - cfg.xmin) / (cfg.xmax - cfg.xmin) * iw; }
    function Y(y) { return m.t + ih - (y - cfg.ymin) / (cfg.ymax - cfg.ymin) * ih; }
    var s = '';
    (cfg.yticks || []).forEach(function (t) { s += '<line class="gridl" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + Y(t) + '" y2="' + Y(t) + '"/><text x="' + (m.l - 8) + '" y="' + (Y(t) + 4) + '" text-anchor="end">' + (cfg.fy ? cfg.fy(t) : t) + '</text>'; });
    (cfg.xticks || []).forEach(function (t) { s += '<text x="' + X(t) + '" y="' + (H - m.b + 18) + '" text-anchor="middle">' + (cfg.fx ? cfg.fx(t) : t) + '</text>'; });
    s += '<line class="ax" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + (m.t + ih) + '" y2="' + (m.t + ih) + '"/>';
    if (cfg.zero != null) s += '<line class="ax" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + Y(cfg.zero) + '" y2="' + Y(cfg.zero) + '" stroke-dasharray="4 3"/>';
    (cfg.vlines || []).forEach(function (v) { s += '<line class="ax" x1="' + X(v.x) + '" x2="' + X(v.x) + '" y1="' + m.t + '" y2="' + (m.t + ih) + '" stroke-dasharray="3 3"/>' + (v.label ? '<text x="' + (X(v.x) + 4) + '" y="' + (m.t + 12) + '">' + v.label + '</text>' : ''); });
    (cfg.series || []).forEach(function (se) {
      var d = se.pts.map(function (p, k) { return (k ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1); }).join('');
      s += '<path class="' + (se.cls || 'l1') + '" d="' + d + '"/>';
      if (se.label && se.pts.length) { var lp = se.pts[se.labelAt != null ? se.labelAt : se.pts.length - 1]; s += '<text x="' + (X(lp[0]) + 4) + '" y="' + (Y(lp[1]) - 6) + '" style="fill:currentColor">' + se.label + '</text>'; }
    });
    (cfg.marks || []).forEach(function (mk) { s += '<circle class="dot" cx="' + X(mk.x) + '" cy="' + Y(mk.y) + '" r="4"/>' + (mk.label ? '<text x="' + (X(mk.x) + 7) + '" y="' + (Y(mk.y) - 7) + '">' + mk.label + '</text>' : ''); });
    if (cfg.xlab) s += '<text x="' + (m.l + iw / 2) + '" y="' + (H - 4) + '" text-anchor="middle">' + cfg.xlab + '</text>';
    if (cfg.ylab) s += '<text x="12" y="' + (m.t + ih / 2) + '" text-anchor="middle" transform="rotate(-90 12 ' + (m.t + ih / 2) + ')">' + cfg.ylab + '</text>';
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.classList.add('chart'); svg.innerHTML = s;
  };

  /* 范围 -> 简写字符串（如 "22+, A2s+, KTo+"） */
  PK.shorthand = function (pred) {
    var R = PK.GRID, out = [];
    function runs(a) { var o = []; a.forEach(function (x) { var l = o[o.length - 1]; if (l && l[1] === x - 1) l[1] = x; else o.push([x, x]); }); return o; }
    var pairs = []; for (var i = 0; i < 13; i++) if (pred(R[i] + R[i])) pairs.push(i);
    runs(pairs).forEach(function (r) { out.push(r[0] === r[1] ? R[r[0]] + R[r[0]] : r[0] === 0 ? R[r[1]] + R[r[1]] + '+' : R[r[0]] + R[r[0]] + '–' + R[r[1]] + R[r[1]]); });
    ['s', 'o'].forEach(function (sf) {
      for (var i = 0; i < 12; i++) {
        var js = []; for (var j = i + 1; j < 13; j++) if (pred(R[i] + R[j] + sf)) js.push(j);
        runs(js).forEach(function (r) { var a = R[i] + R[r[0]] + sf, b = R[i] + R[r[1]] + sf; out.push(r[0] === r[1] ? a : r[0] === i + 1 ? b + '+' : a + '–' + b); });
      }
    });
    return out.length ? out.join(', ') : '无';
  };
  PK.comboCount = function (map) { var t = 0; for (var h in map) t += PK.classCombos(h) * map[h]; return t; };
})();
