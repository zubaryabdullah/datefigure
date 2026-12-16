// DateFigure static site generator. Run: node _build/build.mjs
// Static HTML is built for today's date in US Eastern time; app.js then updates every date to the visitor's own today.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { EXTRA } from './content2.mjs';
import { DEEP_DAYS } from './content3.mjs';
import { DEEP_HOL } from './content4.mjs';
import { MORE_DAYS, MORE_HOL } from './content5.mjs';
import { MORE2 } from './content6.mjs';
import { MORE3 } from './content7.mjs';
import { MORE4 } from './content8.mjs';
import { MORE5 } from './content9.mjs';
import { DAYS, EVENTS_TEXT, HOME_TEXT, HUB_DAYS_TEXT, HUB_HOL_TEXT, ABOUT_TEXT, PRIVACY_TEXT, TERMS_TEXT, DISCLAIMER_TEXT } from './content.mjs';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
require(path.join(ROOT, 'assets/js/df-core.js'));
const D = globalThis.DF;
const SITE = 'https://datefigure.com', NAME = 'DateFigure', EMAIL = 'hello@datefigure.com';
const NOW = process.env.DF_NOW ? new Date(process.env.DF_NOW) : new Date();
const T = D.todayIn('America/New_York', NOW);
const BUILD = D.iso(T);
const pages = [];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const strip = (s) => String(s).replace(/<[^>]+>/g, '');
const hash = (f) => crypto.createHash('md5').update(fs.readFileSync(path.join(ROOT, f))).digest('hex').slice(0, 8);
const write = (rel, html) => { const f = path.join(ROOT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html); };
const V = { css: hash('assets/css/site.css'), core: hash('assets/js/df-core.js'), app: hash('assets/js/app.js') };
const nf = (n) => n.toLocaleString('en-US');
const pl = (n, w) => `${nf(n)} ${w}${n === 1 ? '' : 's'}`;
const wkd = (d) => `${pl(Math.floor(d / 7), 'week')} and ${pl(d % 7, 'day')}`;

const LOGO = '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="3" y="6" width="34" height="31" rx="7" fill="#0f3b3a"/><rect x="3" y="6" width="34" height="9" rx="4" fill="#16514f"/><rect x="10" y="2" width="4" height="9" rx="2" fill="#e9a23b"/><rect x="26" y="2" width="4" height="9" rx="2" fill="#e9a23b"/><path d="M11 25.5l5 5 13-13" fill="none" stroke="#e9a23b" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const NAV = [['Date calculator', '/'], ['Days from today', '/days-from-today/'], ['Holiday countdowns', '/holidays/'], ['About', '/about/']];
const ADS = '<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9418029122617080" crossorigin="anonymous"></script>';

function crumbs(trail) { return `<nav class="crumbs" aria-label="Breadcrumb">${trail.map(([n, u], i) => (i < trail.length - 1 ? `<a href="${u}">${esc(n)}</a><span>/</span>` : `<span aria-current="page" style="margin:0;opacity:1">${esc(n)}</span>`)).join('')}</nav>`; }
const crumbLd = (trail) => ({ '@type': 'BreadcrumbList', itemListElement: trail.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: SITE + u })) });
const faqLd = (faqs) => ({ '@type': 'FAQPage', mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: strip(q), acceptedAnswer: { '@type': 'Answer', text: strip(a) } })) });
const faqHtml = (faqs) => `<div class="faq">${faqs.map(([q, a], i) => `<details${i === 0 ? ' open' : ''}><summary>${q}</summary><div><p>${a}</p></div></details>`).join('')}</div>`;
const tbl = (head, rows, attrs = '') => `<div class="tbl"><table${attrs}><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr${r.hl ? ' class="hl"' : ''}>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const byline = () => `<p class="meta">Last updated ${D.fmt.mdy(T)}. Written and checked by <a href="/about/">Zubary A., editor</a>.</p>`;

function page({ url, title, desc, body, ld = [], active, priority = 0.6, noindex }) {
  if (title.length > 60) console.warn('TITLE >60', title.length, title);
  const graph = [{ '@type': 'WebSite', '@id': SITE + '/#site', name: NAME, url: SITE + '/', inLanguage: 'en-US' }, { '@type': 'Organization', '@id': SITE + '/#org', name: NAME, url: SITE + '/', email: EMAIL, logo: SITE + '/icon-512.png' }, ...ld];
  const html = `<!doctype html>
<html lang="en-US">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${url}">
${noindex ? '<meta name="robots" content="noindex">' : ''}
<meta property="og:type" content="website"><meta property="og:site_name" content="${NAME}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${SITE}${url}">
<meta name="theme-color" content="#0f3b3a">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/icon-512.png">
<link rel="stylesheet" href="/assets/css/site.css?v=${V.css}">
${ADS}
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="hdr"><div class="wrap"><a class="brand" href="/" aria-label="${NAME} home">${LOGO}<span>Date<b>Figure</b></span></a>
<button class="menu" type="button" aria-controls="nav" aria-expanded="false" aria-label="Menu"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
<nav class="nav" id="nav" aria-label="Main">${NAV.map(([t, h]) => `<a href="${h}"${active === h ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav></div></header>
<main id="main">${body}</main>
<footer class="ftr"><div class="wrap"><div class="cols">
<div><h4>DateFigure</h4><p>Free date calculators and US holiday countdowns. Every date updates to your own time zone.</p></div>
<div><h4>Popular</h4><ul>${['30-days-from-today', '90-days-from-today', '60-days-from-today', '6-months-from-today'].map((s) => `<li><a href="/${s}/">${DAYS.find((x) => x.slug === s).title}</a></li>`).join('')}</ul></div>
<div><h4>Countdowns</h4><ul>${['christmas', 'halloween', 'thanksgiving', 'easter'].map((s) => `<li><a href="/days-until-${s}/">Days until ${D.bySlug[s].short}</a></li>`).join('')}</ul></div>
<div><h4>Site</h4><ul><li><a href="/about/">About</a></li><li><a href="/contact/">Contact</a></li><li><a href="/privacy-policy/">Privacy policy</a></li><li><a href="/terms/">Terms</a></li><li><a href="/disclaimer/">Disclaimer</a></li><li><a href="#" id="cmp-link">Privacy choices</a></li></ul></div>
</div><div class="bot"><span>© ${T.y} DateFigure. Dates are calculated for your own time zone.</span><span>US federal holidays follow the OPM schedule.</span></div></div></footer>
<script src="/assets/js/df-core.js?v=${V.core}"></script><script src="/assets/js/app.js?v=${V.app}" defer></script>
</body>
</html>`;
  write(url.endsWith('.html') ? url : path.join(url, 'index.html'), html);
  if (!noindex) pages.push({ url, priority });
}

// ---------- shared pieces ----------
const shiftT = (n, unit) => (unit === 'm' ? D.addMonths(T, n) : unit === 'w' ? D.add(T, n * 7) : D.add(T, n));
const off = (n, unit, f = 'long') => `<span data-off="${n}" data-unit="${unit}" data-f="${f}">${fmtF(shiftT(n, unit), f)}</span>`;
function fmtF(o, f) { return f === 'iso' ? D.iso(o) : f === 'doy' ? D.dayOfYear(o) : f === 'week' ? D.isoWeek(o) : f === 'year' ? o.y : D.fmt[f](o); }
function calcForm(mode = 'add', n = 30, unit = 'd', heading = 'Date calculator') {
  return `<form class="tool" data-calc="${mode}" onsubmit="return false" aria-labelledby="calc-h"><h2 id="calc-h">${heading}</h2>
<div class="tabs" role="tablist"><button type="button" role="tab" data-mode="add" aria-selected="${mode === 'add'}">Add to a date</button><button type="button" role="tab" data-mode="sub" aria-selected="${mode === 'sub'}">Subtract from a date</button><button type="button" role="tab" data-mode="between" aria-selected="${mode === 'between'}">Days between dates</button></div>
<div class="f"><label>Start date<input type="date" name="start"></label>
<label data-for="add sub"${mode === 'between' ? ' hidden' : ''}>How many<input type="number" name="n" value="${n}" min="0" max="100000" inputmode="numeric"></label>
<label data-for="add sub"${mode === 'between' ? ' hidden' : ''}>Unit<select name="unit"><option value="d"${unit === 'd' ? ' selected' : ''}>Calendar days</option><option value="b">Business days</option><option value="w"${unit === 'w' ? ' selected' : ''}>Weeks</option><option value="m"${unit === 'm' ? ' selected' : ''}>Months</option></select></label>
<label data-for="between"${mode === 'between' ? '' : ' hidden'}>End date<input type="date" name="end" data-plus="100"></label></div>
<div class="out" aria-live="polite"><b>&nbsp;</b><span>Pick a date to see the result.</span></div></form>`;
}

function nearbyRows(p) {
  const out = []; const step = p.unit === 'd' ? [-3, -2, -1, 0, 1, 2, 3] : [-2, -1, 0, 1, 2];
  for (const k of step) { const m = p.n + k; if (m <= 0) continue; const x = p.unit === 'm' ? D.addMonths(T, m * p.dir) : D.add(T, m * p.dir * (p.unit === 'w' ? 7 : 1)); const r = [`${m} ${UNIT_WORD[p.unit]}${m === 1 ? '' : 's'}`, D.fmt.mdy(x), D.fmt.wk(x)]; if (k === 0) r.hl = 1; out.push(r); }
  return out;
}
function firstRows(p, n) {
  const out = []; for (let i = 0; i < 12; i++) { const s = D.ymd(T.y, T.m + 1 + i, 1); const x = p.unit === 'm' ? D.addMonths(s, n) : D.add(s, p.unit === 'w' ? n * 7 : n); out.push([D.fmt.mdy(s), D.fmt.mdy(x), D.fmt.wk(x)]); }
  return out;
}
// ---------- DAYS-FROM-TODAY pages ----------
const UNIT_WORD = { d: 'day', w: 'week', m: 'month' };
function daysPage(p) {
  const ago = p.dir < 0, n = p.n * (ago ? -1 : 1), r = shiftT(n, p.unit);
  const label = `${p.n} ${UNIT_WORD[p.unit]}${p.n === 1 ? '' : 's'}`;
  const totalDays = Math.abs(D.diffDays(T, r));
  const bd = ago ? D.businessDaysBetween(r, T) : D.businessDaysBetween(T, r);
  const bdDate = p.unit === 'd' && !ago ? D.addBusinessDays(T, p.n) : null;
  const trail = [['Home', '/'], ['Days from today', '/days-from-today/'], [p.title, `/${p.slug}/`]];
  const startRows = []; for (let i = 0; i < 14; i++) { const s = D.add(T, i), x = p.unit === 'm' ? D.addMonths(s, n) : D.add(s, p.unit === 'w' ? n * 7 : n); const row = [`${i === 0 ? 'Today, ' : ''}${D.fmt.short(s)}`, `${D.fmt.wkShort(x)}, ${D.fmt.short(x)}`]; if (i === 0) row.hl = 1; startRows.push(row); }
  const near = DAYS.filter((x) => x.dir === p.dir && x.slug !== p.slug).slice(0, 8);
  const fedIn = []; const [a, b] = ago ? [r, T] : [T, r]; for (const y of [a.y, a.y + 1, b.y]) for (const h of D.federalHolidays(y)) if (D.cmp(h.observed, a) > 0 && D.cmp(h.observed, b) <= 0 && !fedIn.find((z) => D.cmp(z.observed, h.observed) === 0)) fedIn.push(h);
  const faqs = [
    [`What is the date ${label} ${ago ? 'ago' : 'from today'}?`, `${label.charAt(0).toUpperCase() + label.slice(1)} ${ago ? 'before' : 'from'} today (${D.fmt.mdy(T)}) ${ago ? 'was' : 'is'} <strong>${D.fmt.long(r)}</strong>. The date at the top of this page updates automatically to your own time zone.`],
    [`What day of the week is ${label} ${ago ? 'ago' : 'from today'}?`, `It ${ago ? 'was' : 'is'} a ${D.fmt.wk(r)}. ${p.unit === 'd' && p.n % 7 === 0 ? `Because ${p.n} is a multiple of 7, it always lands on the same weekday as today.` : p.unit === 'w' ? 'A whole number of weeks always lands on the same weekday as today.' : `Each extra day moves the weekday on by one, so the weekday changes depending on when you start.`}`],
    [`How many business days is ${label} ${ago ? 'ago' : 'from today'}?`, `Between today and ${D.fmt.mdy(r)} there are ${pl(bd, 'business day')}, counting weekdays only and skipping US federal holidays (observed dates). Your employer or bank may also close on state holidays.`],
    ...(p.unit !== 'd' ? [[`How many days is ${label}?`, `From today it is exactly ${pl(totalDays, 'day')}. ${p.unit === 'm' ? 'Months have 28 to 31 days, so the number of days changes depending on the start date.' : `${p.n} weeks is always ${p.n * 7} days.`}`]] : [[`Is today counted in ${label} ${ago ? 'ago' : 'from today'}?`, `No. The usual way to count is to start from tomorrow as day 1, so ${label} from today lands on ${D.fmt.mdy(r)}. If a contract or rule says "within ${label}", check whether it counts calendar days or business days and whether the first day is included.`]]),
    ...p.faqs,
    ...((MORE_DAYS[p.slug] || {}).faqs || []),
  ].filter((f, i, arr) => arr.findIndex((g) => g[0] === f[0]) === i);
  const body = `
<section class="hero"><div class="wrap"><div>${crumbs(trail)}
<span class="eyebrow">${ago ? 'Date in the past' : 'Date calculator'}</span>
<h1>${p.h1} <em>is…</em></h1>
<p class="lede">${p.lede}</p></div>
<div class="answer"><div class="k">${label} ${ago ? 'before' : 'after'} <span data-today data-f="mdy">${D.fmt.mdy(T)}</span></div>
<div class="big">${off(n, p.unit)}</div>
<div class="sub">${ago ? 'That was' : 'That is'} ${pl(totalDays, 'day')} ${ago ? 'ago' : 'away'}, or ${pl(bd, 'business day')}.</div>
<div class="row"><span class="chip">Day <b>${off(n, p.unit, 'doy')}</b> of the year</span><span class="chip">Week <b>${off(n, p.unit, 'week')}</b></span><span class="chip">ISO <b>${off(n, p.unit, 'iso')}</b></span></div></div>
</div></section>
<section class="sec"><div class="wrap layout"><article class="prose">
<div class="quick"><h2>Quick answers</h2><ul><li><b>${label.charAt(0).toUpperCase() + label.slice(1)} ${ago ? 'ago' : 'from today'}:</b> ${off(n, p.unit, 'long')}</li><li><b>Total days:</b> ${nf(totalDays)}</li><li><b>Business days:</b> ${nf(bd)} (weekdays minus US federal holidays)</li>${bdDate ? `<li><b>${p.n} business days from today:</b> ${D.fmt.long(bdDate)}</li>` : ''}</ul></div>
${calcForm(ago ? 'sub' : 'add', p.n, p.unit, `Count ${label} from any date`)}
<h2>${label.charAt(0).toUpperCase() + label.slice(1)} ${ago ? 'before' : 'from'} other start dates</h2>
<p>If you are counting from a different day, find your start date below. The table is worked out for your own time zone.</p>
${tbl(['Start date', `${label} ${ago ? 'earlier' : 'later'}`], startRows, ` data-start-table data-n="${n}" data-unit="${p.unit}" data-rows="14"`)}
<h2>How the date is worked out</h2>
${p.how || `<p>${ago ? 'Counting back' : 'Counting forward'} ${label} means ${ago ? 'subtracting' : 'adding'} ${p.unit === 'm' ? `${p.n} to the month number and keeping the same day of the month` : `${p.unit === 'w' ? p.n * 7 : p.n} days to today's date`}. Today is not counted as day 1: ${ago ? 'yesterday is 1 day ago' : 'tomorrow is day 1'}${p.unit === 'd' ? `, so day ${p.n} is ${D.fmt.mdy(r)}` : ''}.${p.unit === 'm' ? ' If the target month is shorter, the date moves back to the last day of that month: for example, one month after January 31 is February 28 (or 29 in a leap year).' : ''}</p>`}
<h3>Worked example</h3>
<p>${p.example || (() => { const s = { y: T.y + (T.m > 6 ? 1 : 0), m: 3, d: 1 }, x = p.unit === 'm' ? D.addMonths(s, n) : D.add(s, p.unit === 'w' ? n * 7 : n); return `Starting on ${D.fmt.long(s)}, ${label} ${ago ? 'earlier' : 'later'} is <strong>${D.fmt.long(x)}</strong>. Between those dates there are ${pl(Math.abs(D.diffDays(s, x)), 'day')} and ${pl(ago ? D.businessDaysBetween(x, s) : D.businessDaysBetween(s, x), 'business day')}.`; })()}</p>
<h2>Nearby counts</h2>
<p>Deadlines are often a day or two either side of a round number. Here are the counts close to ${label} ${ago ? 'ago' : 'from today'}:</p>
${tbl(['Count', `Date ${ago ? '(in the past)' : ''}`.trim(), 'Weekday'], nearbyRows(p))}
<h2>${label.charAt(0).toUpperCase() + label.slice(1)} ${ago ? 'before' : 'after'} the 1st of each month</h2>
<p>Useful for monthly billing cycles, rent and planning a year ahead. Each row starts on the 1st of the month.</p>
${tbl(['Start date', 'Result', 'Weekday'], firstRows(p, n))}
<h2>How to count it by hand</h2>
<ol><li>Write down today's date and the number of days left in this month.</li><li>${ago ? 'Subtract' : 'Take away'} those days from ${p.unit === 'd' ? p.n : p.unit === 'w' ? p.n * 7 : 'the total'}${p.unit === 'm' ? ' (for months, simply move the month number on and keep the same day)' : ''}.</li><li>Keep ${ago ? 'stepping back' : 'moving forward'} whole months, using 31, 30 or 28/29 days for each month, until fewer days are left than the next month has.</li><li>The days left over give the day of the month of the answer.</li></ol>
<p>For example, if today is the 10th of a 30-day month, there are 20 days left in it. Counting 30 days ahead uses those 20 days and 10 more, which lands on the 10th of the next month. Because month lengths differ, the result can be a day or two away from "the same date next month", which is why a calculator is the safer choice for anything important.</p>
<h2>Business days vs calendar days</h2>
<p>Calendar days count every day, including weekends and holidays. Business days count only Monday to Friday and skip public holidays. Deadlines set by banks, courts, shipping companies and government agencies are often written in business days, so ${label} ${ago ? 'ago' : 'from today'} can mean a very different date depending on which is used.</p>
${fedIn.length ? `<p>These US federal holidays fall ${ago ? 'in the period' : 'between today and the target date'} and are skipped in the business-day count:</p>${tbl(['Holiday', 'Observed'], fedIn.map((h) => [h.name, D.fmt.long(h.observed)]))}` : `<p>No US federal holidays fall in this period, so the business-day count only skips weekends.</p>`}
<h2>${p.usesTitle || `What people use ${label} ${ago ? 'ago' : 'from today'} for`}</h2>
${p.uses}
${DEEP_DAYS[p.slug] || ''}
${(MORE_DAYS[p.slug] || {}).html || ''}
${MORE2[p.slug] || ''}
${MORE3[p.slug] || ''}
${MORE4[p.slug] || ''}
${MORE5[p.slug] || ''}
<h2>Frequently asked questions</h2>
${faqHtml(faqs)}
${p.sources ? `<h2>Sources</h2><ul class="srcs">${p.sources.map(([t, u]) => `<li><a href="${u}" rel="noopener" target="_blank">${esc(t)}</a></li>`).join('')}</ul>` : ''}
${byline()}
</article>
<aside class="aside"><div class="box"><h3>More date counts</h3><ul>${near.map((x) => `<li><a href="/${x.slug}/">${x.title}<span>${D.fmt.short(x.unit === 'm' ? D.addMonths(T, x.n * x.dir) : D.add(T, x.n * x.dir * (x.unit === 'w' ? 7 : 1)))}</span></a></li>`).join('')}</ul></div>
<div class="box"><h3>Coming up</h3><ul>${D.EVENTS.map((e) => ({ e, o: D.next(e, T) })).sort((q, w) => D.cmp(q.o, w.o)).slice(0, 5).map(({ e, o }) => `<li><a href="/days-until-${e.slug}/">${e.short}<span>${D.diffDays(T, o)} days</span></a></li>`).join('')}</ul></div></aside>
</div></section>`;
  page({ url: `/${p.slug}/`, title: p.seoTitle, desc: `${label.charAt(0).toUpperCase() + label.slice(1)} ${ago ? 'ago' : 'from today'} ${ago ? 'was' : 'is'} ${D.fmt.long(r)}. ${p.descTail}`, body, ld: [crumbLd(trail), faqLd(faqs), { '@type': 'WebApplication', name: p.title, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', url: `${SITE}/${p.slug}/`, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } }], active: '/days-from-today/', priority: 0.9 });
}

function weekdayPattern(ev, o) {
  const counts = {}; let total = 0; for (let y = o.y; y < o.y + 28; y++) { const x = ev.when(y); if (!x) continue; const w = D.fmt.wk(x); counts[w] = (counts[w] || 0) + 1; total++; }
  const keys = Object.keys(counts);
  if (keys.length === 1) return `<p>${ev.name} always falls on a ${keys[0]}, because its date is set by a weekday rule rather than a fixed date.</p>`;
  return `<p>Over the next ${total} years, ${ev.name} falls on these weekdays:</p>${tbl(['Weekday', 'Years', 'Share'], D.WK.filter((w) => counts[w]).map((w) => [w, String(counts[w]), `${Math.round(counts[w] / total * 100)}%`]))}<p>${ev.season !== undefined ? 'The weekday changes from year to year because both the date and the weekday move with the solar calendar.' : ev.fed ? 'When a fixed-date federal holiday falls on a weekend, federal employees get the nearest weekday off: Friday for a Saturday holiday, Monday for a Sunday holiday.' : 'Because the date is fixed, the weekday moves forward by one day each year, or two after February 29 in a leap year.'}</p>`;
}
// ---------- HOLIDAY countdown pages ----------
function holidayPage(ev) {
  const c = EVENTS_TEXT[ev.slug], o = D.next(ev, T), days = D.diffDays(T, o), bd = D.businessDaysBetween(T, o);
  const trail = [['Home', '/'], ['Holiday countdowns', '/holidays/'], [`Days until ${ev.short}`, `/days-until-${ev.slug}/`]];
  const years = []; for (let y = o.y; y < o.y + 8; y++) { const x = ev.when(y); if (x) years.push(x); }
  const fed = ev.fed ? D.federalHolidays(o.y).find((h) => D.cmp(h.date, o) === 0) : null;
  const faqs = [
    [`How many days until ${c.nameIn}?`, `There are <strong>${days}</strong> days until ${c.nameIn} ${o.y} (${D.fmt.long(o)}), counting from ${D.fmt.mdy(T)}. The countdown at the top of this page updates live in your own time zone.`],
    [`When is ${c.nameIn} ${o.y}?`, `${c.nameCap} ${o.y} is on ${D.fmt.long(o)}. ${years[1] ? `In ${years[1].y} it falls on ${D.fmt.long(years[1])}.` : ''}`],
    [`How many weeks until ${c.nameIn}?`, `${wkd(days)}, which is ${pl(bd, 'business day')} if you only count weekdays and skip federal holidays.`],
    [`Is ${c.nameIn} a federal holiday?`, ev.fed ? `Yes. ${fed ? `${fed.name} is one of the 11 US federal holidays.` : ''}${fed && D.cmp(fed.observed, o) !== 0 ? ` In ${o.y} it falls on a ${D.fmt.wk(o)}, so federal workers get the day off on ${D.fmt.long(fed.observed)}.` : ' Federal offices, banks and most schools close.'}` : c.fedNo],
    ...c.faqs,
    ...((MORE_HOL[ev.slug] || {}).faqs || []),
  ];
  const body = `
<section class="hero"><div class="wrap"><div>${crumbs(trail)}
<span class="eyebrow">${ev.fed ? 'US federal holiday' : ev.season !== undefined ? 'Season' : 'US holiday'}</span>
<h1>How many days until ${c.nameIn} <em>${o.y}?</em></h1>
<p class="lede">${c.nameCap} ${o.y} is on <strong data-ev="${ev.slug}">${D.fmt.long(o)}</strong>${c.ledeTail ? `, ${c.ledeTail}` : ''}.</p></div>
<div class="answer"><div class="k">Countdown to ${esc(ev.short)}</div>
<div class="cd" data-cd="${ev.slug}" role="timer" aria-label="Countdown to ${esc(ev.name)}"><div class="u"><span class="v" data-u="d">${days}</span><span class="l">Days</span></div><div class="u"><span class="v" data-u="h">00</span><span class="l">Hours</span></div><div class="u"><span class="v" data-u="m">00</span><span class="l">Min</span></div><div class="u"><span class="v" data-u="s">00</span><span class="l">Sec</span></div></div>
<div class="row"><span class="chip"><b data-ev="${ev.slug}" data-k="weeks">${wkd(days)}</b></span><span class="chip"><b data-ev="${ev.slug}" data-k="bdays">${bd}</b> business days</span></div></div>
</div></section>
<section class="sec"><div class="wrap layout"><article class="prose">
<div class="quick"><h2>Quick answers</h2><ul><li><b>Date:</b> ${D.fmt.long(o)}</li><li><b>Days to go:</b> <span data-ev="${ev.slug}" data-k="days">${days}</span></li><li><b>Federal holiday:</b> ${ev.fed ? 'Yes' : 'No'}</li><li><b>Rule:</b> ${c.ruleShort}</li></ul></div>
<h2>${c.aboutTitle}</h2>${c.about}
<h2>How the date is set</h2>${c.rule}
<h2>${ev.short} dates for the next ${years.length} years</h2>
${tbl(['Year', 'Date', 'Day of the week'], years.map((x, i) => { const r = [String(x.y), D.fmt.md(x), D.fmt.wk(x)]; if (i === 0) r.hl = 1; return r; }))}
${c.more}
${(EXTRA[ev.slug] || {}).html || ''}
<h2>Countdown milestones</h2>
<p>Handy dates for planning ahead, counted back from ${D.fmt.mdy(o)}:</p>
${tbl(['Milestone', 'Date', 'Weekday'], [100, 60, 30, 14, 7, 1].map((k) => { const x = D.add(o, -k); return [`${k} day${k === 1 ? '' : 's'} to go`, D.cmp(x, T) < 0 ? `${D.fmt.mdy(x)} (passed)` : D.fmt.mdy(x), D.fmt.wk(x)]; }))}
<h2>Which day of the week does it fall on?</h2>
${weekdayPattern(ev, o)}
${(EXTRA[ev.slug] || {}).related ? `<h2>Related dates</h2>${EXTRA[ev.slug].related(o)}` : ''}
${DEEP_HOL[ev.slug] || ''}
${(MORE_HOL[ev.slug] || {}).html || ''}
${MORE2[ev.slug] || ''}
${MORE3[ev.slug] || ''}
${MORE4[ev.slug] || ''}
${MORE5[ev.slug] || ''}
<h2>Frequently asked questions</h2>
${faqHtml(faqs)}
${c.sources ? `<h2>Sources</h2><ul class="srcs">${c.sources.map(([t, u]) => `<li><a href="${u}" rel="noopener" target="_blank">${esc(t)}</a></li>`).join('')}</ul>` : ''}
${byline()}
</article>
<aside class="aside"><div class="box"><h3>Other countdowns</h3><ul>${D.EVENTS.filter((e) => e.slug !== ev.slug).map((e) => ({ e, o: D.next(e, T) })).sort((q, w) => D.cmp(q.o, w.o)).slice(0, 8).map(({ e, o: x }) => `<li><a href="/days-until-${e.slug}/">${e.short}<span>${D.diffDays(T, x)} days</span></a></li>`).join('')}</ul></div>
<div class="box"><h3>Date calculators</h3><ul>${['30-days-from-today', '60-days-from-today', '90-days-from-today', '6-months-from-today'].map((s) => { const x = DAYS.find((d) => d.slug === s); return `<li><a href="/${s}/">${x.title}</a></li>`; }).join('')}</ul></div></aside>
</div></section>`;
  page({ url: `/days-until-${ev.slug}/`, title: c.title(o.y), desc: `${c.nameCap} ${o.y} is on ${D.fmt.long(o)}: ${days} days away. Live countdown, weeks and business days to go, and the date for the next ${years.length} years.`, body, ld: [crumbLd(trail), faqLd(faqs)], active: '/holidays/', priority: 0.8 });
}

// ---------- HOME ----------
function home() {
  const top = ['30-days-from-today', '60-days-from-today', '90-days-from-today', '45-days-from-today', '14-days-from-today', '180-days-from-today', '6-months-from-today', '6-weeks-from-today'].map((s) => DAYS.find((d) => d.slug === s));
  const evs = D.EVENTS.map((e) => ({ e, o: D.next(e, T) })).sort((q, w) => D.cmp(q.o, w.o));
  const body = `
<section class="hero"><div class="wrap"><div>
<span class="eyebrow">Free US date calculator</span>
<h1>Count days, weeks and months <em>from any date.</em></h1>
<p class="lede">Find the date 30, 60 or 90 days from today, count the days between two dates, add business days that skip weekends and US federal holidays, or count down to the next holiday. Everything updates to your own time zone.</p></div>
<div class="answer"><div class="k">Today is</div><div class="big" data-today>${D.fmt.long(T)}</div><div class="sub">Day <b data-today data-f="doy">${D.dayOfYear(T)}</b> of ${T.y} · ISO week <b data-today data-f="week">${D.isoWeek(T)}</b></div>
<div class="row"><span class="chip">Next: <b>${evs[0].e.short}</b> in ${D.diffDays(T, evs[0].o)} days</span></div></div>
</div></section>
<section class="sec"><div class="wrap">${calcForm('add', 30, 'd', 'Date calculator')}</div></section>
<section class="sec alt"><div class="wrap"><h2 class="h">Popular date counts</h2><p class="s">The dates people look up most, worked out for today.</p>
<div class="grid">${top.map((x) => `<a class="card" href="/${x.slug}/"><span class="t">${x.title}</span><div class="d">${off(x.n * x.dir, x.unit, 'long')}</div></a>`).join('')}</div>
<p style="margin-top:16px"><a href="/days-from-today/">All date counts →</a></p></div></section>
<section class="sec"><div class="wrap"><h2 class="h">Holiday countdowns</h2><p class="s">Days to go until the next US holidays and seasons.</p>
<div class="grid">${evs.slice(0, 8).map(({ e, o }) => `<a class="card" href="/days-until-${e.slug}/"><span class="n" data-ev="${e.slug}" data-k="days">${D.diffDays(T, o)}</span><span class="t">${e.name}</span><div class="d">${D.fmt.long(o)}</div></a>`).join('')}</div>
<p style="margin-top:16px"><a href="/holidays/">All holiday countdowns →</a></p></div></section>
<section class="sec alt"><div class="wrap prose">${HOME_TEXT}${byline()}</div></section>`;
  const faqs = [];
  page({ url: '/', title: 'Date Calculator: Days From Today & Holiday Countdowns', desc: 'Free date calculator: find the date 30, 60, 90 or any number of days from today, count days or business days between dates, and count down to US holidays.', body, ld: [{ '@type': 'WebApplication', name: 'DateFigure date calculator', applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', url: SITE + '/', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } }], active: '/', priority: 1.0 });
}

function hubDays() {
  const trail = [['Home', '/'], ['Days from today', '/days-from-today/']];
  const groups = [['Days from today', DAYS.filter((x) => x.dir > 0 && x.unit === 'd')], ['Weeks and months from today', DAYS.filter((x) => x.dir > 0 && x.unit !== 'd')], ['Days ago', DAYS.filter((x) => x.dir < 0)]];
  const body = `<section class="hero"><div class="wrap"><div>${crumbs(trail)}<span class="eyebrow">Date counts</span><h1>Days from today: <em>every count</em></h1><p class="lede">Pick a number to see the exact date, the weekday and how many business days it is. Each page also shows the answer for other start dates.</p></div>
<div class="answer"><div class="k">Today</div><div class="big" data-today>${D.fmt.long(T)}</div></div></div></section>
<section class="sec"><div class="wrap">${groups.map(([h, list]) => `<h2 class="h" style="margin-top:8px">${h}</h2><div class="grid" style="margin-bottom:28px">${list.map((x) => `<a class="card" href="/${x.slug}/"><span class="t">${x.title}</span><div class="d">${off(x.n * x.dir, x.unit, 'long')}</div></a>`).join('')}</div>`).join('')}
${calcForm('add', 30, 'd', 'Count any number of days')}<div class="prose">${HUB_DAYS_TEXT}${byline()}</div></div></section>`;
  page({ url: '/days-from-today/', title: 'Days From Today Calculator: 7 to 180 Days, Weeks, Months', desc: 'What date is 30, 45, 60, 90, 120 or 180 days from today? Every count with the weekday and business days, plus a calculator for any number of days.', body, ld: [crumbLd(trail)], active: '/days-from-today/', priority: 0.9 });
}
function hubHolidays() {
  const trail = [['Home', '/'], ['Holiday countdowns', '/holidays/']];
  const evs = D.EVENTS.map((e) => ({ e, o: D.next(e, T) })).sort((q, w) => D.cmp(q.o, w.o));
  const fed = D.federalHolidays(T.y + (T.m === 12 && T.d > 25 ? 1 : 0)), fed2 = D.federalHolidays(T.y + 1);
  const body = `<section class="hero"><div class="wrap"><div>${crumbs(trail)}<span class="eyebrow">Countdowns</span><h1>US holiday <em>countdowns</em></h1><p class="lede">Days to go until every major US holiday and season, with live countdowns in your own time zone.</p></div>
<div class="answer"><div class="k">Next up</div><div class="big">${evs[0].e.name}</div><div class="sub">${D.fmt.long(evs[0].o)} · <b data-ev="${evs[0].e.slug}" data-k="days">${D.diffDays(T, evs[0].o)}</b> days</div></div></div></section>
<section class="sec"><div class="wrap"><div class="grid">${evs.map(({ e, o }) => `<a class="card" href="/days-until-${e.slug}/"><span class="n" data-ev="${e.slug}" data-k="days">${D.diffDays(T, o)}</span><span class="t">${e.name}</span><div class="d">${D.fmt.long(o)}</div></a>`).join('')}</div>
<div class="prose" style="margin-top:36px"><h2>US federal holidays ${fed2[0].date.y}</h2><p>These are the 11 permanent federal holidays set by law (5 U.S.C. 6103). When a holiday falls on a Saturday, federal employees get the Friday before; when it falls on a Sunday, they get the Monday after.</p>
${tbl(['Holiday', 'Date', 'Observed'], fed2.map((h) => [h.name, D.fmt.long(h.date), D.cmp(h.date, h.observed) ? D.fmt.long(h.observed) : 'Same day']))}
${HUB_HOL_TEXT}${byline()}</div></div></section>`;
  page({ url: '/holidays/', title: `US Holiday Countdowns ${fed2[0].date.y}: Days Until Every Holiday`, desc: `How many days until Christmas, Halloween, Thanksgiving, Easter and every US holiday, plus the ${fed2[0].date.y} federal holiday calendar with observed dates.`, body, ld: [crumbLd(trail)], active: '/holidays/', priority: 0.9 });
}
function simple(url, title, h1, html, desc, noindex) {
  const trail = [['Home', '/'], [h1.replace(/<[^>]+>/g, ''), url]];
  page({ url, title, desc, noindex, body: `<section class="sec"><div class="wrap prose">${url === '/404.html' ? '' : crumbs(trail).replace('class="crumbs"', 'class="crumbs" style="color:var(--ink-3)"')}<h1 style="color:var(--pine)">${h1}</h1>${html}</div></section>`, ld: url === '/404.html' ? [] : [crumbLd(trail)], priority: 0.3 });
}

// ---------- run ----------
home(); hubDays(); hubHolidays();
DAYS.forEach(daysPage);
D.EVENTS.forEach(holidayPage);
simple('/about/', 'About DateFigure', 'About DateFigure', ABOUT_TEXT, 'Who runs DateFigure, how dates and holidays are calculated, and how to report a mistake.');
simple('/contact/', 'Contact DateFigure', 'Contact', `<p>Questions, corrections or ideas for a new calculator? Email <a href="mailto:${EMAIL}"><strong>${EMAIL}</strong></a>. If you are reporting a date, please include the page link and the date you expected, and we will check it quickly.</p>`, 'Contact DateFigure with questions, corrections or suggestions.');
simple('/privacy-policy/', 'Privacy Policy | DateFigure', 'Privacy policy', PRIVACY_TEXT(D.fmt.mdy(T)), 'How DateFigure handles your data, cookies and advertising.');
simple('/terms/', 'Terms of Use | DateFigure', 'Terms of use', TERMS_TEXT, 'The terms for using DateFigure.');
simple('/disclaimer/', 'Disclaimer | DateFigure', 'Disclaimer', DISCLAIMER_TEXT, 'DateFigure calculators are for general information.');
simple('/404.html', 'Page not found | DateFigure', 'Page not found', '<p>That page does not exist. Try the <a href="/">date calculator</a>, <a href="/days-from-today/">days from today</a> or the <a href="/holidays/">holiday countdowns</a>.</p>', 'Page not found', true);

write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `<url><loc>${SITE}${p.url}</loc><lastmod>${BUILD}</lastmod><changefreq>daily</changefreq><priority>${p.priority}</priority></url>`).join('\n')}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /_build/\n\nSitemap: ${SITE}/sitemap.xml\n`);
write('ads.txt', 'google.com, pub-9418029122617080, DIRECT, f08c47fec0942fa0\n');
write('favicon.svg', LOGO.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace(' aria-hidden="true"', ''));
write('.htaccess', 'ErrorDocument 404 /404.html\nRewriteEngine On\nRewriteCond %{HTTPS} off\nRewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]\nRewriteCond %{HTTP_HOST} ^www\\.(.*)$ [NC]\nRewriteRule ^ https://%1%{REQUEST_URI} [L,R=301]\n');
console.log(`Built ${pages.length} pages for ${BUILD} (US Eastern).`);
