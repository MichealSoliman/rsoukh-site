#!/usr/bin/env node
/**
 * Rosokh SEO static page generator.
 *
 * Run from the project root:   node tools/build-seo.js
 *
 * Reads data/projects-data.js + tools/seo-config.js and writes:
 *   projects/index.html                 all projects hub
 *   projects/rosokh-{id}/index.html     one static page per project (same design as project-single.html)
 *   jeddah/{district}/index.html        district pages
 *   jeddah/{district}/roof-annex/       roof & annex pages (only districts with roofPage: true)
 *   sitemap.xml, robots.txt, 404.html
 * and refreshes the SEO <head> block (canonical, Open Graph, Twitter, JSON-LD) of the existing pages.
 *
 * Safe to run again after editing the data: every generated file is rewritten,
 * and the head block of existing pages lives between <!-- seo:start --> and <!-- seo:end -->.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const C = require('./seo-config.js');

// ---------- load data ----------
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'data/projects-data.js'), 'utf8'), sandbox);
const P = sandbox.window.PROJECTS_DATA;

// ---------- helpers ----------
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
// width/height attributes from the real file (WebP / PNG / JPEG), to avoid layout shift
function imgDims(src) {
  try {
    const b = fs.readFileSync(path.join(ROOT, decodeURI(src)));
    if (b.toString('ascii', 0, 4) === 'RIFF') {
      const t = b.toString('ascii', 12, 16);
      if (t === 'VP8X') return `width="${1 + b.readUIntLE(24, 3)}" height="${1 + b.readUIntLE(27, 3)}"`;
      if (t === 'VP8L') { const n = b.readUInt32LE(21); return `width="${(n & 0x3FFF) + 1}" height="${((n >> 14) & 0x3FFF) + 1}"`; }
      if (t === 'VP8 ') return `width="${b.readUInt16LE(26) & 0x3FFF}" height="${b.readUInt16LE(28) & 0x3FFF}"`;
    }
    if (b[0] === 0x89) return `width="${b.readUInt32BE(16)}" height="${b.readUInt32BE(20)}"`;
    if (b[0] === 0xFF) { let i = 2; while (i < b.length) { const m = b[i + 1], l = b.readUInt16BE(i + 2); if (m >= 0xC0 && m <= 0xC3) return `width="${b.readUInt16BE(i + 7)}" height="${b.readUInt16BE(i + 5)}"`; i += 2 + l; } }
  } catch (e) { /* fall through */ }
  return '';
}
const write = (f, s) => { const full = path.join(ROOT, f); fs.mkdirSync(path.dirname(full), { recursive: true }); fs.writeFileSync(full, s); };
const abs = (u) => C.SITE + (u.startsWith('/') ? u : '/' + u);
const encPath = (p) => p.split('/').map(encodeURIComponent).join('/');
const absImg = (p) => abs(encPath(p));
const slug = (id) => `rosokh-${id}`;
const projUrl = (id) => `/projects/${slug(id)}/`;
const fmt = (n) => Number(n).toLocaleString('en-US');
const price = (n) => n ? `${fmt(n)} ريال` : '';
const districtOf = (id) => C.DISTRICTS.find(d => d.projects.includes(id));
const plainDistrict = (p) => (p.location && p.location.district) || '';
const jsonld = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;
const sitemapUrls = [];

function unitMinPrice(u) {
  const list = [u.price, ...((u.floorPrices || []).map(f => f.price))].filter(Boolean);
  return list.length ? Math.min(...list) : null;
}
function units(id, type) { return ((P[id] && P[id].units) || []).filter(u => !type || u.type === type); }
function roomsText(u) {
  if (!u.bedrooms) return '—';
  return u.roomsLabel && /شاملة/.test(u.roomsLabel) ? `${u.bedrooms} غرف (شاملة المجالس)` : `${u.bedrooms} غرف`;
}
const ROOM_WORD = (n) => n === 1 ? 'غرفة واحدة' : n === 2 ? 'غرفتين' : `${n} غرف`;

// ---------- SEO head block ----------
function headBlock({ url, title, desc, image, type = 'website', noindex = false, schema = [] }) {
  const img = image ? absImg(image) : absImg('img/logo.webp');
  const lines = [
    '<!-- seo:start -->',
    noindex ? '<meta name="robots" content="noindex, follow">' : '<meta name="robots" content="index, follow, max-image-preview:large">',
    `<link rel="canonical" href="${abs(url)}">`,
    '<link rel="icon" href="/favicon.ico" sizes="48x48">',
    '<link rel="icon" type="image/png" href="/img/favicon-192.png" sizes="192x192">',
    '<link rel="apple-touch-icon" href="/img/apple-touch-icon.png">',
    `<meta property="og:type" content="${type}">`,
    `<meta property="og:site_name" content="${C.BRAND}">`,
    '<meta property="og:locale" content="ar_SA">',
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(desc)}">`,
    `<meta property="og:url" content="${abs(url)}">`,
    `<meta property="og:image" content="${img}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:site" content="@RSOUKH_RS">',
    `<meta name="twitter:title" content="${esc(title)}">`,
    `<meta name="twitter:description" content="${esc(desc)}">`,
    `<meta name="twitter:image" content="${img}">`,
    ...schema.map(jsonld),
    '<script src="https://panel.deraalharam.com/t.js" data-site="c0b111356b65aa14" async></script>',
    '<!-- seo:end -->'
  ];
  return lines.join('\n  ');
}
function setHead(html, opts) {
  html = html.replace(/\s*<!-- seo:start -->[\s\S]*?<!-- seo:end -->/, '');
  if (opts.title) html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(opts.title)}</title>`);
  if (opts.desc) {
    if (/<meta name="description"/.test(html)) html = html.replace(/<meta name="description"\s+content="[^"]*">/, `<meta name="description" content="${esc(opts.desc)}">`);
    else html = html.replace(/<\/title>/, `</title>\n  <meta name="description" content="${esc(opts.desc)}">`);
  }
  html = html.replace(/(<meta name="robots"[^>]*>\s*)/g, '');
  return html.replace(/<\/head>/, '  ' + headBlock(opts) + '\n</head>');
}
const breadcrumb = (items) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it[0], item: abs(it[1]) }))
});
const ORG = {
  '@context': 'https://schema.org',
  '@type': 'RealEstateAgent',
  '@id': C.SITE + '/#organization',
  name: C.BRAND,
  alternateName: C.BRAND_EN,
  url: C.SITE + '/',
  logo: absImg('img/logo.webp'),
  image: absImg('img/projects/card-riwaq.webp'),
  telephone: C.PHONE_INTL,
  email: C.EMAIL,
  address: { '@type': 'PostalAddress', addressLocality: 'جدة', addressRegion: 'منطقة مكة المكرمة', addressCountry: 'SA' },
  geo: { '@type': 'GeoCoordinates', latitude: C.HQ_GEO.lat, longitude: C.HQ_GEO.lng },
  hasMap: C.GBP_URL,
  areaServed: { '@type': 'City', name: 'جدة' },
  parentOrganization: { '@type': 'Organization', name: 'رسوخ القابضة' },
  sameAs: C.SOCIAL
};
const WEBSITE = { '@context': 'https://schema.org', '@type': 'WebSite', '@id': C.SITE + '/#website', name: C.BRAND, url: C.SITE + '/', inLanguage: 'ar', publisher: { '@id': C.SITE + '/#organization' } };

// ---------- shared page shell (taken from project-single.html so the design matches) ----------
const TEMPLATE = read('project-single.html');
const HEADER = TEMPLATE.slice(TEMPLATE.indexOf('<header class="site-header">'), TEMPLATE.indexOf('</header>') + 9);
const FOOTER = TEMPLATE.slice(TEMPLATE.indexOf('<footer class="masterpiece-footer">'), TEMPLATE.indexOf('</footer>') + 9);
const DOCK = TEMPLATE.slice(TEMPLATE.indexOf('<aside class="rosokh-floating-dock"'), TEMPLATE.indexOf('</aside>', TEMPLATE.indexOf('<aside class="rosokh-floating-dock"')) + 8);
const depthBase = (url) => '../'.repeat(url.split('/').filter(Boolean).length) || './';

function shell({ url, title, desc, image, schema, body }) {
  const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">

<head>
  <meta charset="UTF-8">
  <base href="${depthBase(url)}">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Alexandria:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="css/style.css">
  <link rel="stylesheet" href="css/seo-pages.css">
</head>

<body>
  ${HEADER}

  <main class="seo-page">
${body}
  </main>

  ${FOOTER}

  ${DOCK}

  <script src="js/main.js"></script>
</body>

</html>
`;
  return setHead(html, { url, title, desc, image, schema });
}

const WA = (msg) => `https://wa.me/${C.WHATSAPP}?text=${encodeURIComponent(msg)}`;
const ctaBox = (msg) => `
      <section class="seo-cta">
        <div class="container"><div class="seo-cta-inner">
          <div>
            <h2>تواصل مع مستشار المبيعات</h2>
            <p>للاستفسار عن الأسعار والنماذج المتاحة أو حجز معاينة، تواصل معنا مباشرة.</p>
          </div>
          <div class="seo-cta-btns">
            <a class="seo-btn seo-btn-wa" href="${WA(msg)}" target="_blank" rel="noopener">محادثة واتساب</a>
            <a class="seo-btn seo-btn-call" href="tel:${C.PHONE}">اتصال: ${C.PHONE}</a>
          </div>
        </div></div>
      </section>`;

function crumbsHtml(items) {
  return `<nav class="seo-breadcrumb" aria-label="مسار التنقل">${items.map((it, i) =>
    i < items.length - 1 ? `<a href="${it[1].replace(/^\//, '') || './'}">${esc(it[0])}</a><span>/</span>` : `<span aria-current="page">${esc(it[0])}</span>`).join('')}</nav>`;
}

function projectCard(id) {
  const p = P[id];
  const s = p.summary || {};
  const img = p.cardImage || (p.gallery && p.gallery[0] && p.gallery[0].url) || 'img/logo.webp';
  const facts = [];
  if (s.areaRange) facts.push(`<li><span>المساحات</span><strong>${esc(s.areaRange)}</strong></li>`);
  if (s.bedroomsRange) facts.push(`<li><span>الغرف</span><strong>${esc(s.bedroomsRange)}</strong></li>`);
  if (s.modelsCount) facts.push(`<li><span>النماذج</span><strong>${s.modelsCount}${s.annexModels ? ` (منها ${s.annexModels} ملاحق)` : ''}</strong></li>`);
  facts.push(`<li><span>السعر</span><strong>${s.priceFrom ? 'يبدأ من ' + price(s.priceFrom) : 'عند التواصل'}</strong></li>`);
  return `
            <article class="seo-proj-card">
              <a href="${projUrl(id).slice(1)}" class="seo-proj-media"><img src="${esc(img)}" alt="${esc(p.name)} - ${esc(plainDistrict(p))} جدة" loading="lazy" ${imgDims(img)}></a>
              <div class="seo-proj-body">
                <h3><a href="${projUrl(id).slice(1)}">${esc(p.name)}</a></h3>
                <p class="seo-proj-loc">${esc(plainDistrict(p))} – جدة</p>
                <p class="seo-proj-sub">${esc(p.subtitle || '')}</p>
                <ul class="seo-proj-facts">${facts.join('')}</ul>
                <a class="seo-link-more" href="${projUrl(id).slice(1)}">تفاصيل المشروع والمخططات</a>
              </div>
            </article>`;
}

function unitsTable(rows, { annex = false } = {}) {
  const head = annex
    ? '<tr><th>المشروع</th><th>النموذج</th><th>مساحة البناء</th><th>السطح الخاص</th><th>المساحة الإجمالية</th><th>الغرف</th><th>السعر</th></tr>'
    : '<tr><th>المشروع</th><th>النموذج</th><th>المساحة</th><th>الغرف</th><th>دورات المياه</th><th>السعر</th></tr>';
  const body = rows.map(({ id, u }) => {
    const pr = unitMinPrice(u);
    const priceCell = pr ? (u.floorPrices && u.floorPrices.length > 1 ? 'من ' : '') + price(pr) : 'عند التواصل';
    const proj = `<a href="${projUrl(id).slice(1)}">${esc(P[id].name)}</a>`;
    if (annex) {
      return `<tr><td>${proj}</td><td>${esc(u.name)}</td><td>${u.builtArea ? u.builtArea + ' م²' : (u.area ? u.area + ' م²' : '—')}</td><td>${u.roofArea ? u.roofArea + ' م²' : '—'}</td><td>${u.totalArea ? u.totalArea + ' م²' : '—'}</td><td>${roomsText(u)}</td><td>${priceCell}</td></tr>`;
    }
    return `<tr><td>${proj}</td><td>${esc(u.name)}</td><td>${u.area ? u.area + ' م²' : '—'}</td><td>${roomsText(u)}</td><td>${u.bathrooms || '—'}</td><td>${priceCell}</td></tr>`;
  }).join('');
  return `<div class="seo-table-wrap"><table class="seo-table"><thead>${head}</thead><tbody>${body}</tbody></table></div>`;
}

function landmarksHtml(d) {
  const seen = new Set();
  const items = [];
  d.landmarksFrom.forEach(id => (P[id].nearbyLandmarks || []).forEach(n => {
    if (seen.has(n.name)) return; seen.add(n.name);
    items.push(`<li><strong>${esc(n.name)}</strong>${n.distance || n.time ? `<span>${esc(n.distance || n.time)}</span>` : ''}</li>`);
  }));
  if (!items.length) return '';
  return `
          <section class="seo-block">
            <h2>المعالم والخدمات القريبة من مشاريعنا ${esc(d.inName)}</h2>
            <p class="seo-note">بحسب بروشورات المشاريع.</p>
            <ul class="seo-landmarks">${items.join('')}</ul>
          </section>`;
}

function mapHtml(d) {
  const p = P[d.projects[0]];
  if (!p.location || typeof p.location.lat !== 'number') return '';
  const pins = d.projects.map(id => P[id]).filter(x => x.location && x.location.googleMapsLink)
    .map(x => `<a href="${esc(x.location.googleMapsLink)}" target="_blank" rel="noopener">موقع ${esc(x.name)} على خرائط Google</a>`).join('');
  return `
          <section class="seo-block">
            <h2>موقع مشاريع رسوخ ${esc(d.inName)}</h2>
            <div class="seo-map"><iframe src="https://maps.google.com/maps?q=${p.location.lat},${p.location.lng}&amp;hl=ar&amp;z=15&amp;output=embed" loading="lazy" title="خريطة ${esc(d.name)} – ${esc(p.name)}" referrerpolicy="no-referrer-when-downgrade"></iframe></div>
            <div class="seo-map-links">${pins}</div>
          </section>`;
}

function faqHtml(d, apts, annexes) {
  const qa = [];
  const names = d.projects.map(id => P[id].name).join('، ');
  const types = [apts.length ? 'شقق تمليك' : '', annexes.length ? 'ملاحق علوية بأسطح خاصة (روف)' : ''].filter(Boolean).join(' و');
  qa.push([`ما المشاريع التي تطوّرها رسوخ العمرانية ${d.inName}؟`, `${names}. وتضم ${types}.`]);
  const areas = apts.map(r => r.u.area).filter(Boolean);
  if (areas.length) qa.push([`ما مساحات الشقق المتوفرة ${d.inName}؟`, `تتراوح مساحات نماذج الشقق بين ${Math.min(...areas)} و${Math.max(...areas)} م² بحسب المشروع والنموذج.`]);
  const rooms = [...new Set(apts.map(r => r.u.bedrooms).filter(Boolean))].sort((a, b) => a - b);
  if (rooms.length) qa.push([`كم عدد الغرف في شقق رسوخ ${d.inName}؟`, `تتوفر نماذج بعدد غرف: ${rooms.map(ROOM_WORD).join('، ')}.`]);
  if (annexes.length) {
    const tot = annexes.map(r => r.u.totalArea || r.u.builtArea || r.u.area).filter(Boolean);
    qa.push([`هل توجد ملاحق أو روف للبيع ${d.inName}؟`, `نعم، يوجد ${annexes.length} ${annexes.length > 2 ? 'نماذج' : 'نموذج'} ملاحق علوية بأسطح خاصة${tot.length ? `، بمساحات إجمالية حتى ${Math.max(...tot)} م²` : ''}.`]);
  }
  const priced = [...apts, ...annexes].map(r => unitMinPrice(r.u)).filter(Boolean);
  qa.push(['هل الأسعار معلنة؟', priced.length ? `بعض النماذج لها أسعار منشورة تبدأ من ${price(Math.min(...priced))}، والأسعار الأخرى تُقدَّم عند التواصل مع فريق المبيعات.` : 'تُقدَّم الأسعار عند التواصل مع فريق المبيعات عبر الهاتف أو واتساب.']);
  qa.push(['كيف أطلب معاينة أو كتالوج المشروع؟', `تواصل معنا على ${C.PHONE} أو عبر واتساب، ويمكنك فتح كتالوج كل مشروع من صفحته على الموقع.`]);
  return `
          <section class="seo-block">
            <h2>أسئلة شائعة عن عقارات رسوخ ${esc(d.inName)}</h2>
            <div class="seo-faq">${qa.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
          </section>`;
}

function nearLinks(d) {
  const items = d.near.map(s => C.DISTRICTS.find(x => x.slug === s)).filter(Boolean)
    .map(x => `<a href="jeddah/${x.slug}/">${x.primary === 'roof' ? 'روف وملاحق للبيع ' : 'شقق للبيع '}${esc(x.inName)}</a>`);
  return items.length ? `
          <section class="seo-block">
            <h2>أحياء أخرى في جدة</h2>
            <div class="seo-chips">${items.join('')}<a href="projects/">كل مشاريع رسوخ في جدة</a></div>
          </section>` : '';
}

// ---------- district page ----------
function buildDistrict(d) {
  const apts = d.projects.flatMap(id => units(id, 'apartment').map(u => ({ id, u })));
  const annexes = d.projects.flatMap(id => units(id, 'annex').map(u => ({ id, u })));
  const url = `/jeddah/${d.slug}/`;
  const roofUrl = `/jeddah/${d.slug}/roof-annex/`;
  const isRoof = d.primary === 'roof';
  const areas = apts.map(r => r.u.area).filter(Boolean);
  const rooms = [...new Set(apts.map(r => r.u.bedrooms).filter(Boolean))].sort((a, b) => a - b);

  const h1 = isRoof ? `روف وملاحق للبيع ${d.inName} – جدة` : `شقق تمليك للبيع ${d.inName} – جدة`;
  const title = isRoof ? `روف وملاحق للبيع ${d.kwPrefix} جدة | ${C.BRAND}` : `شقق تمليك للبيع ${d.kwPrefix} جدة | ${C.BRAND}`;
  const desc = isRoof
    ? `ملاحق علوية وروف بسطح خاص للبيع ${d.inName} بجدة من مشاريع ${d.projects.map(id => P[id].name).join(' و')}${rooms.length ? `، مع شقق من ${ROOM_WORD(rooms[0])} حتى ${ROOM_WORD(rooms[rooms.length - 1])}` : ''}. مخططات ومساحات حقيقية.`
    : `شقق تمليك جديدة ${d.inName} بجدة${rooms.length ? ` من ${ROOM_WORD(rooms[0])} حتى ${ROOM_WORD(rooms[rooms.length - 1])}` : ''}${areas.length ? ` بمساحات ${Math.min(...areas)}–${Math.max(...areas)} م²` : ''}، من مشاريع ${d.projects.map(id => P[id].name).join(' و')}. مخططات وصور حقيقية.`;

  // apartments grouped by number of rooms (keyword sections: غرفتين / 3 غرف / 4 غرف)
  const groups = rooms.map(n => {
    const rows = apts.filter(r => r.u.bedrooms === n);
    const label = n === 1 ? 'شقق غرفة واحدة' : n === 2 ? 'شقق غرفتين' : `شقق ${n} غرف`;
    const incl = rows.some(r => /شاملة/.test(r.u.roomsLabel || '')) ? ' <small>(بعض النماذج: العدد شامل المجالس)</small>' : '';
    return `
            <div class="seo-subblock" id="rooms-${n}">
              <h3>${label} للبيع ${esc(d.inName)}${incl}</h3>
              ${unitsTable(rows)}
            </div>`;
  }).join('');

  const roofSection = annexes.length ? `
          <section class="seo-block" id="roof-annex">
            <h2>روف وملاحق علوية للبيع ${esc(d.inName)}</h2>
            <p>الملحق العلوي وحدة في الدور الأخير مع سطح خاص بها، ويسميه كثيرون في جدة "روف". في مشاريعنا ${esc(d.inName)} ${annexes.length} ${annexes.length > 2 ? 'نماذج' : 'نموذج'} ملاحق:</p>
            ${unitsTable(annexes, { annex: true })}
            ${d.roofPage ? `<p><a class="seo-link-more" href="${roofUrl.slice(1)}">دليل الروف والملاحق ${esc(d.inName)} بالتفصيل</a></p>` : ''}
          </section>` : '';

  const aptSection = apts.length ? `
          <section class="seo-block" id="apartments">
            <h2>${isRoof ? 'شقق للبيع أيضاً ' + esc(d.inName) : 'الشقق المتوفرة حسب عدد الغرف'}</h2>
            <div class="seo-chips">${rooms.map(n => `<a href="${url.slice(1)}#rooms-${n}">${n === 1 ? 'غرفة واحدة' : n === 2 ? 'غرفتين' : n + ' غرف'}</a>`).join('')}</div>
            ${groups}
          </section>` : '';

  const crumbs = [['الرئيسية', '/'], ['مشاريعنا في جدة', '/projects/'], [d.name, url]];
  const body = `
      <section class="seo-hero">
        <div class="container">
          ${crumbsHtml(crumbs)}
          <h1>${esc(h1)}</h1>
          <p class="seo-hero-lead">${esc(d.intro[0])}</p>
        </div>
      </section>

      <div class="container seo-content">
          <section class="seo-block">
            <h2>عن مشاريع رسوخ ${esc(d.inName)}</h2>
            ${d.intro.slice(1).map(t => `<p>${esc(t)}</p>`).join('\n            ')}
          </section>

          <section class="seo-block">
            <h2>مشاريعنا ${esc(d.inName)}</h2>
            <div class="seo-proj-grid">${d.projects.map(projectCard).join('')}
            </div>
          </section>
${isRoof ? roofSection + aptSection : aptSection + roofSection}
${landmarksHtml(d)}
${mapHtml(d)}
${faqHtml(d, apts, annexes)}
${nearLinks(d)}
      </div>
${ctaBox(`مرحباً رسوخ العمرانية، أود الاستفسار عن العقارات المتاحة ${d.inName}.`)}`;

  const image = P[d.projects[0]].cardImage;
  const schema = [breadcrumb(crumbs), {
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: h1, url: abs(url), inLanguage: 'ar',
    about: { '@type': 'Place', name: `${d.name}، جدة` },
    mainEntity: { '@type': 'ItemList', itemListElement: d.projects.map((id, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(projUrl(id)), name: P[id].name })) },
    publisher: { '@id': C.SITE + '/#organization' }
  }];
  write(`jeddah/${d.slug}/index.html`, shell({ url, title, desc, image, schema, body }));
  sitemapUrls.push({ url, priority: '0.9' });

  // dedicated roof / annex page
  if (d.roofPage && annexes.length) {
    const rh1 = `روف وملاحق للبيع ${d.inName} – جدة`;
    const rtitle = `روف وملاحق للبيع ${d.kwPrefix} جدة | ${C.BRAND}`;
    const totals = annexes.map(r => r.u.totalArea || r.u.builtArea).filter(Boolean);
    const roofs = annexes.map(r => r.u.roofArea).filter(Boolean);
    const rdesc = `${annexes.length} نموذج ملحق علوي وروف بسطح خاص للبيع ${d.inName} بجدة${totals.length ? ` بمساحات إجمالية حتى ${Math.max(...totals)} م²` : ''}، من مشاريع ${[...new Set(annexes.map(r => P[r.id].name))].join(' و')}.`;
    const byProject = [...new Set(annexes.map(r => r.id))];
    const rcrumbs = [['الرئيسية', '/'], ['مشاريعنا في جدة', '/projects/'], [d.name, url], ['روف وملاحق', roofUrl]];
    const rbody = `
      <section class="seo-hero">
        <div class="container">
          ${crumbsHtml(rcrumbs)}
          <h1>${esc(rh1)}</h1>
          <p class="seo-hero-lead">${esc(rdesc)}</p>
        </div>
      </section>

      <div class="container seo-content">
          <section class="seo-block">
            <h2>ما هو الروف أو الملحق العلوي؟</h2>
            <p>الملحق العلوي وحدة سكنية في الدور الأخير من العمارة، تأتي غالباً مع سطح خاص لا يشاركه أحد، ويسميها كثيرون في جدة "روف". تناسب من يبحث عن مساحة أكبر وخصوصية أعلى ومساحة خارجية للجلسات.</p>
            <p>في مشاريع رسوخ ${esc(d.inName)} تختلف الملاحق في مساحة البناء ومساحة السطح وعدد الغرف${roofs.length ? `، وتتراوح مساحة السطح الخاص بين ${Math.min(...roofs)} و${Math.max(...roofs)} م²` : ''}.</p>
          </section>

          <section class="seo-block">
            <h2>جميع نماذج الروف والملاحق ${esc(d.inName)}</h2>
            ${unitsTable(annexes, { annex: true })}
          </section>

          ${byProject.map(id => {
            const list = annexes.filter(r => r.id === id);
            const plans = list.filter(r => r.u.image).slice(0, 4).map(r => `<figure><img src="${esc(r.u.image)}" alt="مخطط ${esc(r.u.name)} - ${esc(P[id].name)} ${esc(d.name)}" loading="lazy" ${imgDims(r.u.image)}><figcaption>${esc(r.u.name)}${r.u.rooms ? ' – ' + esc(r.u.rooms.slice(0, 4).join('، ')) : ''}</figcaption></figure>`).join('');
            return `<section class="seo-block">
            <h2>ملاحق ${esc(P[id].name)}</h2>
            <p>${esc(P[id].subtitle || '')}</p>
            ${plans ? `<div class="seo-plans">${plans}</div>` : ''}
            <p><a class="seo-link-more" href="${projUrl(id).slice(1)}">صفحة ${esc(P[id].name)} الكاملة</a></p>
          </section>`;
          }).join('\n          ')}

          <section class="seo-block">
            <h2>تبحث عن شقة بدلاً من ملحق؟</h2>
            <p><a class="seo-link-more" href="${url.slice(1)}">شقق تمليك للبيع ${esc(d.inName)}</a></p>
          </section>
${nearLinks(d)}
      </div>
${ctaBox(`مرحباً رسوخ العمرانية، أود الاستفسار عن الملاحق والروف المتاحة ${d.inName}.`)}`;
    const rschema = [breadcrumb(rcrumbs), {
      '@context': 'https://schema.org', '@type': 'CollectionPage', name: rh1, url: abs(roofUrl), inLanguage: 'ar',
      about: { '@type': 'Place', name: `${d.name}، جدة` }, publisher: { '@id': C.SITE + '/#organization' }
    }];
    write(`jeddah/${d.slug}/roof-annex/index.html`, shell({ url: roofUrl, title: rtitle, desc: rdesc, image: annexes[0].u.image || image, schema: rschema, body: rbody }));
    sitemapUrls.push({ url: roofUrl, priority: '0.9' });
  }
}

// ---------- projects hub ----------
function buildHub() {
  const url = '/projects/';
  const title = `شقق وملاحق للبيع في جدة | مشاريع ${C.BRAND}`;
  const desc = `جميع مشاريع ${C.BRAND} في جدة: شقق تمليك وملاحق علوية بسطح خاص في ${C.DISTRICTS.map(d => d.name).join(' و')}.`;
  const crumbs = [['الرئيسية', '/'], ['مشاريعنا في جدة', url]];
  const body = `
      <section class="seo-hero">
        <div class="container">
          ${crumbsHtml(crumbs)}
          <h1>مشاريع رسوخ العمرانية في جدة: شقق وملاحق تمليك للبيع</h1>
          <p class="seo-hero-lead">${Object.keys(P).length} مشروعاً سكنياً في ${C.DISTRICTS.length} أحياء ومخططات بجدة. اختر الحي لتصفح الشقق والملاحق المتوفرة فيه.</p>
          <div class="seo-chips seo-chips-dark">${C.DISTRICTS.map(d => `<a href="jeddah/${d.slug}/">${esc(d.name)}</a>`).join('')}</div>
        </div>
      </section>
      <div class="container seo-content">
${C.DISTRICTS.map(d => `
          <section class="seo-block">
            <h2><a href="jeddah/${d.slug}/">${d.primary === 'roof' ? 'روف وملاحق وشقق للبيع' : 'شقق وملاحق للبيع'} ${esc(d.inName)}</a></h2>
            <div class="seo-proj-grid">${d.projects.map(projectCard).join('')}
            </div>
          </section>`).join('')}
      </div>
${ctaBox('مرحباً رسوخ العمرانية، أود الاستفسار عن مشاريعكم في جدة.')}`;
  const schema = [breadcrumb(crumbs), {
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'مشاريع رسوخ العمرانية في جدة', url: abs(url), inLanguage: 'ar',
    mainEntity: { '@type': 'ItemList', itemListElement: Object.keys(P).map((id, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(projUrl(id)), name: P[id].name })) }
  }];
  write('projects/index.html', shell({ url, title, desc, image: 'img/projects/card-riwaq.webp', schema, body }));
  sitemapUrls.push({ url, priority: '0.9' });
}

// ---------- one static page per project (same design + JS as project-single.html) ----------
function buildProject(id) {
  const p = P[id];
  const d = districtOf(id);
  const url = projUrl(id);
  const s = p.summary || {};
  const apts = units(id, 'apartment');
  const annexes = units(id, 'annex');
  const kinds = [apts.length ? 'شقق' : '', annexes.length ? 'ملاحق' : ''].filter(Boolean).join(' و') || 'وحدات سكنية';
  const title = `${p.name} – ${kinds} للبيع ${d ? d.inName : ''} جدة | ${C.BRAND}`.replace(/\s+/g, ' ');
  const desc = p.overview
    ? p.overview.replace(/\s+/g, ' ').slice(0, 158).replace(/\s\S*$/, '') + '…'
    : `${p.name}: ${p.subtitle || 'مشروع سكني'}. مشروع من ${C.BRAND} – تواصل معنا على ${C.PHONE} للاطلاع على النماذج والأسعار.`;
  const crumbs = [['الرئيسية', '/'], ['مشاريعنا في جدة', '/projects/'], ...(d ? [[d.name, `/jeddah/${d.slug}/`]] : []), [p.name, url]];
  const images = (p.gallery || []).slice(0, 6).map(g => absImg(g.url));

  // Static, crawlable summary block inserted before the interactive units section.
  const rows = [...apts.map(u => ({ id, u }))];
  const summary = `
            <!-- seo:summary (generated by tools/build-seo.js) -->
            <div class="project-block-card seo-project-summary">
              <h2 class="seo-ps-title">${esc(kinds)} للبيع في ${esc(p.name)} – ${esc(plainDistrict(p))}، جدة</h2>
              <ul class="seo-ps-facts">
                <li><span>الموقع</span><strong>${esc(plainDistrict(p))}، جدة${p.location && p.location.street && !(C.UNVERIFIED || []).includes(id) ? ' – ' + esc(p.location.street) : ''}</strong></li>
                ${s.modelsCount ? `<li><span>عدد النماذج</span><strong>${s.modelsCount}${s.annexModels ? ` (${s.apartmentModels} شقق + ${s.annexModels} ملاحق)` : ''}</strong></li>` : ''}
                ${s.areaRange ? `<li><span>المساحات</span><strong>${esc(s.areaRange)}</strong></li>` : ''}
                ${s.bedroomsRange ? `<li><span>الغرف</span><strong>${esc(s.bedroomsRange)}</strong></li>` : ''}
                ${s.priceFrom ? `<li><span>الأسعار تبدأ من</span><strong>${price(s.priceFrom)}</strong></li>` : ''}
              </ul>
              ${rows.length ? `<h3 class="seo-ps-sub">نماذج الشقق</h3>${unitsTable(rows)}` : ''}
              ${annexes.length ? `<h3 class="seo-ps-sub">نماذج الملاحق والروف</h3>${unitsTable(annexes.map(u => ({ id, u })), { annex: true })}` : ''}
              ${d ? `<p class="seo-ps-links">تصفح أيضاً: <a href="jeddah/${d.slug}/">${d.primary === 'roof' ? 'روف وملاحق' : 'شقق'} للبيع ${esc(d.inName)}</a>${d.roofPage && annexes.length ? ` · <a href="jeddah/${d.slug}/roof-annex/">روف وملاحق للبيع ${esc(d.inName)}</a>` : ''} · <a href="projects/">كل مشاريع رسوخ في جدة</a></p>` : ''}
            </div>
            <!-- /seo:summary -->
`;

  let html = TEMPLATE;
  html = html.replace('<meta charset="UTF-8">', `<meta charset="UTF-8">\n  <base href="../../">`);
  html = html.replace('<body class="has-mobile-bottom-bar">', `<body class="has-mobile-bottom-bar">\n  <script>window.PROJECT_ID = ${JSON.stringify(id)};</script>`);
  // remove the redirect used only by the legacy template URL
  html = html.replace(/\s*<!-- legacy-redirect -->[\s\S]*?<!-- \/legacy-redirect -->/, '');
  // server-render the key texts (JS fills the same values again after load)
  html = html.replace(/(<h1 class="project-hero-title" id="pTitle">)[\s\S]*?(<\/h1>)/, `$1${esc(p.name)}$2`);
  html = html.replace(/(<p class="project-hero-slogan" id="pSlogan">)[\s\S]*?(<\/p>)/, `$1${esc(p.subtitle || '')}$2`);
  html = html.replace(/(<span class="current-crumb" id="pBreadcrumbName">)[\s\S]*?(<\/span>)/, `$1${esc(p.name)}$2`);
  html = html.replace('<a href="index.html#projects">مشاريعنا</a>', d ? `<a href="jeddah/${d.slug}/">${esc(d.name)}</a>` : '<a href="projects/">مشاريعنا</a>');
  if (p.overview) html = html.replace(/(<p id="pOverviewText" class="overview-paragraph">)[\s\S]*?(<\/p>)/, `$1${esc(p.overview)}$2`);
  html = html.replace(/(\s*<!-- 3\. النماذج والوحدات)/, summary + '$1');
  html = html.replace('<link rel="stylesheet" href="css/project-details.css">', '<link rel="stylesheet" href="css/project-details.css">\n  <link rel="stylesheet" href="css/seo-pages.css">');

  const schema = [breadcrumb(crumbs), {
    '@context': 'https://schema.org',
    '@type': 'ApartmentComplex',
    name: p.name,
    alternateName: p.enName,
    description: p.overview || p.subtitle,
    url: abs(url),
    image: images,
    address: { '@type': 'PostalAddress', addressLocality: 'جدة', addressRegion: 'منطقة مكة المكرمة', addressCountry: 'SA', streetAddress: [plainDistrict(p), !(C.UNVERIFIED || []).includes(id) && p.location && p.location.street].filter(Boolean).join('، ') },
    ...(p.location && typeof p.location.lat === 'number' ? { geo: { '@type': 'GeoCoordinates', latitude: p.location.lat, longitude: p.location.lng } } : {}),
    ...(p.location && p.location.googleMapsLink ? { hasMap: p.location.googleMapsLink } : {}),
    ...(s.modelsCount ? { numberOfAccommodationUnits: s.modelsCount } : {}),
    containedInPlace: { '@type': 'City', name: 'جدة' }
  }];
  html = setHead(html, { url, title, desc, image: (p.gallery && p.gallery[0] && p.gallery[0].url) || p.cardImage, schema });
  write(`projects/${slug(id)}/index.html`, html);
  sitemapUrls.push({ url, priority: '0.8' });
}

// ---------- existing pages ----------
function refreshExisting() {
  for (const pg of C.PAGES) {
    const file = path.join(ROOT, pg.file);
    if (!fs.existsSync(file)) { console.warn('  ! missing', pg.file); continue; }
    let html = fs.readFileSync(file, 'utf8');
    const crlf = html.includes('\r\n');
    html = html.replace(/\r\n/g, '\n');
    let title = pg.title || (html.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || C.BRAND;
    title = title.replace(/\s+/g, ' ').trim();
    let desc = pg.desc || (html.match(/<meta name="description"\s+content="([^"]*)"/) || [])[1] || '';
    const schema = [];
    if (pg.home) schema.push(ORG, WEBSITE);
    if (pg.article) {
      const h = (html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || title;
      schema.push({
        '@context': 'https://schema.org', '@type': 'NewsArticle',
        headline: h.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, 110),
        datePublished: pg.article, dateModified: pg.article,
        image: [absImg(pg.image)], inLanguage: 'ar', mainEntityOfPage: abs(pg.url),
        author: { '@type': 'Organization', name: C.BRAND, url: C.SITE + '/' },
        publisher: { '@type': 'Organization', name: C.BRAND, logo: { '@type': 'ImageObject', url: absImg('img/logo.webp') } }
      });
      schema.push(breadcrumb([['الرئيسية', '/'], ['أخبار رسوخ', '/blog/'], [title.split(' | ')[0], pg.url]]));
    }
    if (!pg.home && !pg.article && !pg.noindex) {
      const mid = /^\/service-/.test(pg.url) ? [['خدماتنا', '/services/']] : [];
      schema.push(breadcrumb([['الرئيسية', '/'], ...mid, [title.split(' | ')[0], pg.url]]));
    }
    html = setHead(html, { url: pg.url, title, desc, image: pg.image, type: pg.article ? 'article' : 'website', noindex: !!pg.noindex, schema });
    if (crlf) html = html.replace(/\n/g, '\r\n');
    fs.writeFileSync(file, html);
    if (!pg.noindex) sitemapUrls.push({ url: pg.url, priority: pg.home ? '1.0' : pg.article ? '0.5' : '0.6' });
  }
}

// ---------- sitemap / robots / 404 ----------
function buildSitemap() {
  const seen = new Set();
  const body = sitemapUrls.filter(u => !seen.has(u.url) && seen.add(u.url))
    .map(u => `  <url>\n    <loc>${abs(u.url)}</loc>\n    <lastmod>${C.LASTMOD}</lastmod>\n    <priority>${u.priority}</priority>\n  </url>`).join('\n');
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`);
  write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /scratch/\nDisallow: /tools/\nDisallow: /pdf-viewer.html\n\nSitemap: ${C.SITE}/sitemap.xml\n`);
}
function build404() {
  const body = `
      <section class="seo-hero">
        <div class="container">
          <h1>الصفحة غير موجودة</h1>
          <p class="seo-hero-lead">ربما تم نقل الصفحة أو تغيير رابطها. يمكنك تصفح مشاريعنا من هنا:</p>
          <div class="seo-chips seo-chips-dark"><a href="./">الرئيسية</a><a href="projects/">كل المشاريع</a>${C.DISTRICTS.map(d => `<a href="jeddah/${d.slug}/">${esc(d.name)}</a>`).join('')}<a href="contact/">تواصل معنا</a></div>
        </div>
      </section>`;
  let html = shell({ url: '/404.html', title: `الصفحة غير موجودة | ${C.BRAND}`, desc: 'الصفحة المطلوبة غير موجودة.', schema: [], body });
  // 404 must use an absolute base because it can be served from any path
  html = html.replace('<base href="../">', '<base href="/">').replace('<base href="./">', '<base href="/">');
  html = html.replace('<meta name="robots" content="index, follow, max-image-preview:large">', '<meta name="robots" content="noindex, follow">');
  write('404.html', html);
}

// ---------- run ----------
refreshExisting();
buildHub();
C.DISTRICTS.forEach(buildDistrict);
Object.keys(P).forEach(buildProject);
buildSitemap();
build404();
console.log(`Done: ${sitemapUrls.length} URLs in sitemap.xml`);
