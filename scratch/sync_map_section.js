/**
 * Copies the projects map section from index.html into the other site pages
 * (everything except the services pages), right before the footer, and makes
 * sure each page loads Leaflet + projects data + js/projects-map.js.
 * Safe to run again: it replaces the section if it is already there.
 * Run: node scratch/sync_map_section.js
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

const PAGES = ['about/index.html', 'blog/index.html', 'contact/index.html', 'project-single.html'];

const home = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const start = home.indexOf('<section class="rosokh-map-section"');
const end = home.indexOf('</section>', start) + '</section>'.length;
if (start < 0) throw new Error('map section not found in index.html');
const SECTION = home.slice(start, end);

const LEAFLET_CSS = '<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" crossorigin="">';
const LEAFLET_JS = '<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" crossorigin=""></script>';

for (const rel of PAGES) {
  const file = path.join(ROOT, rel);
  let html = fs.readFileSync(file, 'utf8');
  const base = rel.includes('/') ? '../' : '';

  // 1) section (replace or insert before the footer)
  const s = html.indexOf('<section class="rosokh-map-section"');
  if (s >= 0) {
    const e = html.indexOf('</section>', s) + '</section>'.length;
    html = html.slice(0, s) + SECTION + html.slice(e);
  } else {
    const f = html.search(/<footer[\s>]/);
    if (f < 0) throw new Error('no footer in ' + rel);
    html = html.slice(0, f) + '<!-- Projects locations map -->\n ' + SECTION + '\n\n' + html.slice(f);
  }

  // 2) Leaflet CSS in <head>
  if (!html.includes('leaflet.css')) html = html.replace('</head>', ` ${LEAFLET_CSS}\n</head>`);

  // 3) scripts before </body>
  let scripts = '';
  if (!html.includes('projects-data.js')) scripts += ` <script src="${base}data/projects-data.js"></script>\n`;
  if (!html.includes('leaflet.js')) scripts += ` ${LEAFLET_JS}\n`;
  if (!html.includes('projects-map.js')) scripts += ` <script src="${base}js/projects-map.js"></script>\n`;
  if (scripts) {
    const b = html.lastIndexOf('</body>');
    html = html.slice(0, b) + scripts + html.slice(b);
  }

  fs.writeFileSync(file, html, 'utf8');
  console.log('map section ->', rel);
}
