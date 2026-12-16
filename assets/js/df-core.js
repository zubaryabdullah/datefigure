/* DateFigure core: date maths, US holidays and seasons. Works in the browser (window.DF) and in Node (globalThis.DF). */
(function (G) {
  'use strict';
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  function noon(o) { return new Date(Date.UTC(o.y, o.m - 1, o.d, 12)); }
  function ymd(y, m, d) { var t = new Date(Date.UTC(y, m - 1, d, 12)); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }; }
  function add(o, n) { return ymd(o.y, o.m, o.d + n); }
  function addMonths(o, n) { var last = ymd(o.y, o.m + n + 1, 0); return ymd(o.y, o.m + n, Math.min(o.d, last.d)); }
  function dow(o) { return noon(o).getUTCDay(); }
  function iso(o) { return o.y + '-' + pad(o.m) + '-' + pad(o.d); }
  function cmp(a, b) { return (a.y - b.y) || (a.m - b.m) || (a.d - b.d); }
  function diffDays(a, b) { return Math.round((noon(b) - noon(a)) / 864e5); }
  function parseIso(s) { var p = String(s).split('-').map(Number); return p.length === 3 && p[0] ? { y: p[0], m: p[1], d: p[2] } : null; }
  function dayOfYear(o) { return diffDays({ y: o.y, m: 1, d: 1 }, o) + 1; }
  function isLeap(y) { return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; }
  function isoWeek(o) { var t = noon(o); var day = (t.getUTCDay() + 6) % 7; t.setUTCDate(t.getUTCDate() - day + 3); var first = new Date(Date.UTC(t.getUTCFullYear(), 0, 4, 12)); return 1 + Math.round(((t - first) / 864e5 - 3 + ((first.getUTCDay() + 6) % 7)) / 7); }
  // Today's date in a time zone (default: the visitor's own)
  function todayIn(tz, now) {
    var f = new Intl.DateTimeFormat('en-US', { timeZone: tz || undefined, year: 'numeric', month: 'numeric', day: 'numeric' });
    var p = {}; f.formatToParts(now || new Date()).forEach(function (x) { p[x.type] = +x.value; });
    return { y: p.year, m: p.month, d: p.day };
  }
  // Local midnight of a date (visitor's time zone) for countdowns
  function localMidnight(o) { return new Date(o.y, o.m - 1, o.d, 0, 0, 0); }

  // ---------- rules ----------
  function easter(y) { var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1; return { y: y, m: month, d: day }; }
  function nthWeekday(y, m, wd, n) {
    if (n > 0) { var first = { y: y, m: m, d: 1 }; var off = (wd - dow(first) + 7) % 7; return ymd(y, m, 1 + off + (n - 1) * 7); }
    var last = ymd(y, m + 1, 0); var back = (dow(last) - wd + 7) % 7; return ymd(y, m, last.d - back);
  }
  // Solar seasons (Meeus, ch. 27). Returns a UTC Date.
  function season(y, k) {
    var Y = (y - 2000) / 1000, J0;
    if (k === 0) J0 = 2451623.80984 + 365242.37404 * Y + 0.05169 * Y * Y - 0.00411 * Y * Y * Y - 0.00057 * Y * Y * Y * Y;
    if (k === 1) J0 = 2451716.56767 + 365241.62603 * Y + 0.00325 * Y * Y + 0.00888 * Y * Y * Y - 0.00030 * Y * Y * Y * Y;
    if (k === 2) J0 = 2451810.21715 + 365242.01767 * Y - 0.11575 * Y * Y + 0.00337 * Y * Y * Y + 0.00078 * Y * Y * Y * Y;
    if (k === 3) J0 = 2451900.05952 + 365242.74049 * Y - 0.06223 * Y * Y - 0.00823 * Y * Y * Y + 0.00032 * Y * Y * Y * Y;
    var T = (J0 - 2451545.0) / 36525, W = 35999.373 * T - 2.47, r = Math.PI / 180, dl = 1 + 0.0334 * Math.cos(W * r) + 0.0007 * Math.cos(2 * W * r);
    var A = [485, 203, 199, 182, 156, 136, 77, 74, 70, 58, 52, 50, 45, 44, 29, 18, 17, 16, 14, 12, 12, 12, 9, 8], B = [324.96, 337.23, 342.08, 27.85, 73.14, 171.52, 222.54, 296.72, 243.58, 119.81, 297.17, 21.02, 247.54, 325.15, 60.93, 155.12, 288.79, 198.04, 199.76, 95.39, 287.11, 320.81, 227.73, 15.45], C = [1934.136, 32964.467, 20.186, 445267.112, 45036.886, 22518.443, 65928.934, 3034.906, 9037.513, 33718.147, 150.678, 2281.226, 29929.562, 31555.956, 4443.417, 67555.328, 4562.452, 62894.029, 31436.921, 14577.848, 31931.756, 34777.259, 1222.114, 16859.074];
    var S = 0; for (var i = 0; i < 24; i++) S += A[i] * Math.cos((B[i] + C[i] * T) * r);
    var JDE = J0 + 0.00001 * S / dl;
    var deltaT = (62.92 + 0.32217 * (y - 2000) + 0.005589 * (y - 2000) * (y - 2000)) / 86400;
    return new Date((JDE - deltaT - 2440587.5) * 864e5);
  }
  // Season date in US Eastern time (the date most US calendars print)
  function seasonET(y, k) { return todayIn('America/New_York', season(y, k)); }
  function F(m, d) { return function (y) { return { y: y, m: m, d: d }; }; }
  function N(m, wd, n, off) { return function (y) { return add(nthWeekday(y, m, wd, n), off || 0); }; }

  // US federal holidays with the observed-day rule (Saturday -> Friday, Sunday -> Monday)
  function observed(o) { var w = dow(o); return w === 6 ? add(o, -1) : w === 0 ? add(o, 1) : o; }
  function federalHolidays(y) {
    var list = [
      ["New Year's Day", F(1, 1)(y), true], ['Martin Luther King Jr. Day', nthWeekday(y, 1, 1, 3)], ["Washington's Birthday (Presidents' Day)", nthWeekday(y, 2, 1, 3)],
      ['Memorial Day', nthWeekday(y, 5, 1, -1)], ['Juneteenth', F(6, 19)(y), true], ['Independence Day', F(7, 4)(y), true], ['Labor Day', nthWeekday(y, 9, 1, 1)],
      ['Columbus Day', nthWeekday(y, 10, 1, 2)], ['Veterans Day', F(11, 11)(y), true], ['Thanksgiving Day', nthWeekday(y, 11, 4, 4)], ['Christmas Day', F(12, 25)(y), true],
    ];
    return list.map(function (h) { return { name: h[0], date: h[1], observed: h[2] ? observed(h[1]) : h[1] }; });
  }
  var fedCache = {};
  function isFederalHoliday(o) {
    var out = null;
    [o.y, o.y + 1].forEach(function (y) { (fedCache[y] = fedCache[y] || federalHolidays(y)).forEach(function (h) { if (cmp(h.observed, o) === 0) out = h; }); });
    return out;
  }
  function isBusinessDay(o) { var w = dow(o); return w !== 0 && w !== 6 && !isFederalHoliday(o); }
  function addBusinessDays(o, n) { var x = o, step = n < 0 ? -1 : 1, left = Math.abs(n); while (left > 0) { x = add(x, step); if (isBusinessDay(x)) left--; } return x; }
  function businessDaysBetween(a, b) { var n = 0, x = a; while (cmp(x, b) < 0) { x = add(x, 1); if (isBusinessDay(x)) n++; } return n; }

  var EVENTS = [
    { slug: 'new-years-day', name: "New Year's Day", short: 'New Year', when: F(1, 1), fed: 1 },
    { slug: 'valentines-day', name: "Valentine's Day", short: "Valentine's", when: F(2, 14) },
    { slug: 'first-day-of-spring', name: 'First Day of Spring', short: 'Spring', when: function (y) { return seasonET(y, 0); }, season: 0 },
    { slug: 'easter', name: 'Easter Sunday', short: 'Easter', when: function (y) { return easter(y); } },
    { slug: 'mothers-day', name: "Mother's Day", short: "Mother's Day", when: N(5, 0, 2) },
    { slug: 'memorial-day', name: 'Memorial Day', short: 'Memorial Day', when: N(5, 1, -1), fed: 1 },
    { slug: 'fathers-day', name: "Father's Day", short: "Father's Day", when: N(6, 0, 3) },
    { slug: 'first-day-of-summer', name: 'First Day of Summer', short: 'Summer', when: function (y) { return seasonET(y, 1); }, season: 1 },
    { slug: 'fourth-of-july', name: 'Fourth of July', short: 'July 4th', when: F(7, 4), fed: 1 },
    { slug: 'labor-day', name: 'Labor Day', short: 'Labor Day', when: N(9, 1, 1), fed: 1 },
    { slug: 'first-day-of-fall', name: 'First Day of Fall', short: 'Fall', when: function (y) { return seasonET(y, 2); }, season: 2 },
    { slug: 'halloween', name: 'Halloween', short: 'Halloween', when: F(10, 31) },
    { slug: 'thanksgiving', name: 'Thanksgiving', short: 'Thanksgiving', when: N(11, 4, 4), fed: 1 },
    { slug: 'black-friday', name: 'Black Friday', short: 'Black Friday', when: N(11, 4, 4, 1) },
    { slug: 'first-day-of-winter', name: 'First Day of Winter', short: 'Winter', when: function (y) { return seasonET(y, 3); }, season: 3 },
    { slug: 'christmas', name: 'Christmas Day', short: 'Christmas', when: F(12, 25), fed: 1 },
  ];
  var bySlug = {}; EVENTS.forEach(function (e) { bySlug[e.slug] = e; });
  function next(ev, today) { var t = today || todayIn(); for (var y = t.y; y <= t.y + 1; y++) { var o = ev.when(y); if (o && cmp(o, t) >= 0) return o; } return null; }

  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var WK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var fmt = {
    long: function (o) { return WK[dow(o)] + ', ' + MON[o.m - 1] + ' ' + o.d + ', ' + o.y; },
    md: function (o) { return MON[o.m - 1] + ' ' + o.d; },
    mdy: function (o) { return MON[o.m - 1] + ' ' + o.d + ', ' + o.y; },
    short: function (o) { return MON[o.m - 1].slice(0, 3) + ' ' + o.d + ', ' + o.y; },
    num: function (o) { return pad(o.m) + '/' + pad(o.d) + '/' + o.y; },
    wk: function (o) { return WK[dow(o)]; },
    wkShort: function (o) { return WK[dow(o)].slice(0, 3); },
    month: function (o) { return MON[o.m - 1]; },
  };
  function split(ms) { if (ms < 0) ms = 0; var s = Math.floor(ms / 1000); return { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 }; }

  G.DF = { pad: pad, ymd: ymd, add: add, addMonths: addMonths, dow: dow, iso: iso, cmp: cmp, diffDays: diffDays, parseIso: parseIso, dayOfYear: dayOfYear, isLeap: isLeap, isoWeek: isoWeek, todayIn: todayIn, localMidnight: localMidnight, easter: easter, nthWeekday: nthWeekday, season: season, seasonET: seasonET, federalHolidays: federalHolidays, isFederalHoliday: isFederalHoliday, isBusinessDay: isBusinessDay, addBusinessDays: addBusinessDays, businessDaysBetween: businessDaysBetween, EVENTS: EVENTS, bySlug: bySlug, next: next, fmt: fmt, split: split, MON: MON, WK: WK };
})(typeof window !== 'undefined' ? window : globalThis);
