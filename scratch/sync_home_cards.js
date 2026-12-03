/**
 * Rewrites the text of the home-page project cards (index.html) from
 * data/projects.json so cards always match the project detail pages.
 * Run: node scratch/sync_home_cards.js
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/projects.json'), 'utf8'));
const file = path.join(ROOT, 'index.html');
let html = fs.readFileSync(file, 'utf8');

const shortPrice = (n) => n >= 1e6
  ? `${+(n / 1e6).toFixed(2)} مليون ريال`
  : `${Math.round(n / 1000)} ألف ريال`;

function specsFor(p) {
  const s = p.summary;
  if (s) {
    return [
      ['المساحة', s.areaRange],
      ['الغرف', `${s.bedroomsRange} غرف`],
      s.priceFrom ? ['يبدأ من', shortPrice(s.priceFrom)] : ['النماذج', `${s.modelsCount} نموذج`]
    ];
  }
  const sp = p.specs || {};
  return [
    ['المساحة', sp.landArea || sp.builtArea || '—'],
    ['الغرف', (sp.bedrooms || '—').replace('أجنحة نوم ماستر', 'أجنحة ماستر')],
    ['الضمان', (sp.overallWarranty || '—').replace(/\s*(هيكل إنشائي|شاملة)$/, '')]
  ];
}

let count = 0;
html = html.replace(/<article class="project-matrix-card"[\s\S]*?<\/article>/g, (card) => {
  const m = card.match(/project-single\.html\?id=([a-z0-9]+)/);
  const p = m && DATA[m[1]];
  if (!p) return card;
  const sold = p.status === 'sold';
  const district = p.location?.district || '';
  const city = p.location?.city || 'جدة';

  card = card
    .replace(/data-status="[^"]*"/, `data-status="${sold ? 'sold' : 'available'}"`)
    .replace(/data-district="[^"]*"/, `data-district="${district}"`)
    .replace(/<span class="p-status-pill [^"]*">[\s\S]*?<\/span>\s*<\/span>|<span class="p-status-pill [^"]*"><span class="dot"><\/span>[^<]*<\/span>/,
      `<span class="p-status-pill ${sold ? 'pill-sold' : 'pill-available'}"><span class="dot"></span> ${sold ? 'مباع بالكامل' : 'متاح للحجز'}</span>`)
    .replace(/(<div class="p-card-location">[\s\S]*?<\/svg>\s*<span>)[^<]*(<\/span>)/, `$1${city} - ${district}$2`)
    .replace(/(<p class="p-card-type">)[^<]*(<\/p>)/, `$1${p.subtitle || ''}$2`);

  // the home-card image is the project's image on every other card too (map, similar projects)
  const img = card.match(/<img src="([^"]+)"/);
  if (img) p.cardImage = img[1];

  const specs = specsFor(p);
  let i = 0;
  card = card.replace(/<span class="lbl">[^<]*<\/span>(\s*)<span class="val">[^<]*<\/span>/g, (all, ws) => {
    const s = specs[i++];
    return s ? `<span class="lbl">${s[0]}</span>${ws}<span class="val">${s[1]}</span>` : all;
  });
  count++;
  return card;
});

fs.writeFileSync(file, html, 'utf8');
const json = JSON.stringify(DATA, null, 2);
fs.writeFileSync(path.join(ROOT, 'data/projects.json'), json + '\n', 'utf8');
fs.writeFileSync(path.join(ROOT, 'data/projects-data.js'),
  '// Auto-generated comprehensive projects dataset for Rosokh Real Estate\nwindow.PROJECTS_DATA = ' + json + ';\n', 'utf8');
console.log('cards updated:', count);
