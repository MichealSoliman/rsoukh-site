/**
 * Project map locations (used by the home-page map section).
 * - link: the project's Google Maps link (put the real maps.app.goo.gl link here)
 * - lat/lng: where the pin is drawn on the map
 * - approx: true = temporary position near the district (replace when the real link arrives)
 * Run: node scratch/set_locations.js
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

const search = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

const LOCATIONS = {
  // ---- real locations (from the Google Maps links provided) ----
  elite:       { lat: 21.5319375, lng: 39.1735625, link: 'https://maps.app.goo.gl/smmtAZ6hoAnpAKut6' },
  residence:   { lat: 21.5033955, lng: 39.2324375, link: 'https://maps.app.goo.gl/bQyRQyF1eFhTb6tAA' },
  darwazah262: { lat: 21.5167708, lng: 39.1849012, link: 'https://maps.app.goo.gl/9enRHD1vbTdayi237' },
  '269':  { lat: 21.5323259, lng: 39.1743441, link: 'https://maps.app.goo.gl/zzcfchtJN9fVzKM86' },
  riwaq:  { lat: 21.5048250, lng: 39.2283874, link: 'https://maps.app.goo.gl/vmd4YLbzU3n2KvKL9' },
  '235':  { lat: 21.5047258, lng: 39.2349721, link: 'https://maps.app.goo.gl/gam1UhehME6xTT4c7' },
  '247':  { lat: 21.5850229, lng: 39.1363089, link: 'https://maps.app.goo.gl/6NMJMmzDovESFXjT9' },
  '248':  { lat: 21.5903122, lng: 39.1376403, link: 'https://maps.app.goo.gl/vPEYkJzQFhyjjrvK6' },
  '257':  { lat: 21.5247245, lng: 39.1839350, link: 'https://maps.app.goo.gl/bZjpeYtrXcXEwRad8' },
  '259':  { lat: 21.5665194, lng: 39.1586107, link: 'https://maps.app.goo.gl/MpFo1TsLdocpMD4d9' },
  '251':  { lat: 21.5372120, lng: 39.1834530, link: 'https://maps.app.goo.gl/FnUviYR22eoSiJXm9' },
  '258':  { lat: 21.5372260, lng: 39.1845360, link: 'https://maps.app.goo.gl/s8TCiT3vmnQ37nRo6' },
  '261':  { lat: 21.5904167, lng: 39.1375000, link: 'https://maps.app.goo.gl/71RpZeTzftzfipKY9' },

  // ---- temporary position (no link yet) ----
  '285':  { lat: 21.5620, lng: 39.2080, approx: true, link: search('رسوخ 285 حي مشرفة جدة') }
};

const jsonPath = path.join(ROOT, 'data/projects.json');
const DATA = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
for (const [id, loc] of Object.entries(LOCATIONS)) {
  const p = DATA[id];
  if (!p) { console.warn('unknown project', id); continue; }
  p.location = { ...(p.location || {}), lat: loc.lat, lng: loc.lng, googleMapsLink: loc.link };
  if (loc.approx) p.location.approx = true; else delete p.location.approx;
}
const missing = Object.keys(DATA).filter(id => !LOCATIONS[id]);
if (missing.length) console.warn('no location for:', missing.join(', '));

const json = JSON.stringify(DATA, null, 2);
fs.writeFileSync(jsonPath, json + '\n', 'utf8');
fs.writeFileSync(path.join(ROOT, 'data/projects-data.js'),
  '// Auto-generated comprehensive projects dataset for Rosokh Real Estate\nwindow.PROJECTS_DATA = ' + json + ';\n', 'utf8');
console.log('locations set for', Object.keys(LOCATIONS).length, 'projects');
