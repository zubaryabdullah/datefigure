/* DateFigure client: updates every date to the visitor's own "today", runs countdowns and calculators. Needs df-core.js. */
(function () {
  'use strict';
  var D = window.DF, $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var today = D.todayIn();
  function shift(o, n, unit) { return unit === 'm' ? D.addMonths(o, n) : unit === 'w' ? D.add(o, n * 7) : unit === 'b' ? D.addBusinessDays(o, n) : D.add(o, n); }
  function put(el, o) { var f = el.getAttribute('data-f') || 'long'; el.textContent = f === 'iso' ? D.iso(o) : f === 'doy' ? D.dayOfYear(o) : f === 'week' ? D.isoWeek(o) : f === 'year' ? o.y : D.fmt[f](o); }

  // 1. Relative dates: data-off="30" data-unit="d|w|m|b"
  $$('[data-off]').forEach(function (el) { put(el, shift(today, +el.getAttribute('data-off'), el.getAttribute('data-unit') || 'd')); });
  $$('[data-today]').forEach(function (el) { put(el, today); });

  // 2. Start-date tables: table[data-start-table] data-n data-unit
  $$('table[data-start-table]').forEach(function (tb) {
    var n = +tb.getAttribute('data-n'), unit = tb.getAttribute('data-unit') || 'd', rows = +tb.getAttribute('data-rows') || 14, body = tb.tBodies[0], html = '';
    for (var i = 0; i < rows; i++) { var s = D.add(today, i), r = shift(s, n, unit); html += '<tr' + (i === 0 ? ' class="hl"' : '') + '><td>' + (i === 0 ? 'Today, ' : '') + D.fmt.short(s) + '</td><td>' + D.fmt.wkShort(r) + ', ' + D.fmt.short(r) + '</td></tr>'; }
    body.innerHTML = html;
  });

  // 3. Event dates and day counts
  $$('[data-ev]').forEach(function (el) {
    var ev = D.bySlug[el.getAttribute('data-ev')]; if (!ev) return; var o = D.next(ev, today); if (!o) return;
    var k = el.getAttribute('data-k');
    if (k === 'days') el.textContent = D.diffDays(today, o);
    else if (k === 'weeks') { var d = D.diffDays(today, o); var w = Math.floor(d / 7); el.textContent = w + ' week' + (w === 1 ? '' : 's') + ' and ' + (d % 7) + ' day' + (d % 7 === 1 ? '' : 's'); }
    else if (k === 'bdays') el.textContent = D.businessDaysBetween(today, o);
    else if (k === 'sleeps') el.textContent = D.diffDays(today, o);
    else put(el, o);
  });

  // 4. Live countdowns: .cd[data-cd]
  var cds = $$('.cd[data-cd]').map(function (el) {
    var ev = D.bySlug[el.getAttribute('data-cd')]; var o = ev && D.next(ev, today); if (!o) return null;
    return { el: el, t: D.localMidnight(o).getTime(), o: o, u: { d: $('[data-u=d]', el), h: $('[data-u=h]', el), m: $('[data-u=m]', el), s: $('[data-u=s]', el) } };
  }).filter(Boolean);
  function tick() { var now = Date.now(); cds.forEach(function (c) { var s = D.split(c.t - now); ['d', 'h', 'm', 's'].forEach(function (k) { if (c.u[k]) c.u[k].textContent = k === 'd' ? s[k] : D.pad(s[k]); }); if (D.cmp(c.o, today) === 0) c.el.setAttribute('data-done', ''); }); }
  if (cds.length) { tick(); setInterval(tick, 1000); }

  // 5. Calculators
  function val(f, n) { var el = f.querySelector('[name=' + n + ']'); return el ? el.value : ''; }
  $$('form[data-calc]').forEach(function (f) {
    var mode = f.getAttribute('data-calc'), out = $('.out', f);
    $$('input[type=date]', f).forEach(function (i) { if (!i.value) i.value = D.iso(i.hasAttribute('data-plus') ? D.add(today, +i.getAttribute('data-plus')) : today); });
    $$('.tabs button', f).forEach(function (b) { b.addEventListener('click', function () { mode = b.getAttribute('data-mode'); $$('.tabs button', f).forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); }); $$('[data-for]', f).forEach(function (p) { p.hidden = p.getAttribute('data-for').split(' ').indexOf(mode) < 0; }); run(); }); });
    function run() {
      var a = D.parseIso(val(f, 'start')); if (!a) return;
      if (mode === 'between') {
        var b = D.parseIso(val(f, 'end')); if (!b) return; var d = D.diffDays(a, b), lo = d < 0 ? b : a, hi = d < 0 ? a : b;
        out.innerHTML = '<b>' + Math.abs(d).toLocaleString('en-US') + ' day' + (Math.abs(d) === 1 ? '' : 's') + '</b><span>' + Math.floor(Math.abs(d) / 7) + ' weeks and ' + (Math.abs(d) % 7) + ' days · ' + D.businessDaysBetween(lo, hi) + ' business days (weekdays, excluding US federal holidays) · end date not counted</span>';
        return;
      }
      var n = parseInt(val(f, 'n'), 10); if (!isFinite(n)) return; var unit = val(f, 'unit') || 'd', sign = mode === 'sub' ? -1 : 1, r = shift(a, sign * n, unit);
      var label = { d: 'day', w: 'week', m: 'month', b: 'business day' }[unit];
      out.innerHTML = '<b>' + D.fmt.long(r) + '</b><span>' + n + ' ' + label + (n === 1 ? '' : 's') + (sign > 0 ? ' after ' : ' before ') + D.fmt.mdy(a) + ' · day ' + D.dayOfYear(r) + ' of ' + r.y + ' · week ' + D.isoWeek(r) + '</span>';
    }
    f.addEventListener('input', run); f.addEventListener('change', run); run();
  });

  // 6. Mobile menu
  var mb = $('.menu'), nav = $('#nav'); if (mb && nav) mb.addEventListener('click', function () { var o = nav.classList.toggle('open'); mb.setAttribute('aria-expanded', o ? 'true' : 'false'); });
  // 7. Privacy choices link (Google consent message)
  var cmp = $('#cmp-link'); if (cmp) cmp.addEventListener('click', function (e) { e.preventDefault(); window.googlefc = window.googlefc || {}; window.googlefc.callbackQueue = window.googlefc.callbackQueue || []; window.googlefc.callbackQueue.push(function () { window.googlefc.showRevocationMessage(); }); });
})();
