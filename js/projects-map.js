/**
 * Rosokh – Projects Locations Map (home page)
 * Reads window.PROJECTS_DATA (location.lat / lng / googleMapsLink) and draws
 * a pin + name for every project. Pins that would overlap are spread apart
 * (with a thin leader line back to the real point). Project info is shown in
 * one fixed card on the map. Clicking a pin opens its Google Maps location.
 */
(function () {
  const mapEl = document.getElementById('rosokhProjectsMap');
  const infoEl = document.getElementById('rmapInfo');
  if (!mapEl || !window.PROJECTS_DATA) return;

  // Site root relative to this page (works for /index.html and /about/index.html)
  const scriptSrc = (document.currentScript && document.currentScript.getAttribute('src')) || 'js/projects-map.js';
  const BASE = scriptSrc.replace(/js\/projects-map\.js.*$/, '');
  const fromRoot = (u) => (!u || /^(https?:|data:|\/)/.test(u)) ? u : BASE + u;

  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const isTouch = window.matchMedia('(hover: none)').matches;

  const projects = Object.values(window.PROJECTS_DATA)
    .filter(p => p.location && typeof p.location.lat === 'number' && typeof p.location.lng === 'number')
    .map(p => ({
      id: p.id,
      name: p.name,
      district: [p.location.city, p.location.district].filter(Boolean).join(' - '),
      sold: p.status === 'sold',
      link: p.location.googleMapsLink || `https://www.google.com/maps/search/?api=1&query=${p.location.lat},${p.location.lng}`,
      lat: p.location.lat,
      lng: p.location.lng,
      img: fromRoot(p.cardImage || (p.gallery && p.gallery[0] ? p.gallery[0].url : '')),
      subtitle: p.subtitle || ''
    }));

  const countEl = document.getElementById('rmapCount');
  if (countEl) countEl.textContent = projects.length;
  if (!projects.length) return;

  const openLocation = (p) => window.open(p.link, '_blank', 'noopener');

  // ---------- Fixed info card ----------
  function showHint() {
    if (!infoEl) return;
    infoEl.classList.remove('has-project');
    infoEl.innerHTML = `
      <div class="rmap-info-hint">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/></svg>
        <span>${isTouch ? 'اضغط' : 'مرّر'} على أي دبوس لعرض بيانات المشروع</span>
      </div>`;
  }
  function showProject(p) {
    if (!infoEl) return;
    infoEl.classList.add('has-project');
    infoEl.innerHTML = `
      ${p.img ? `<img src="${esc(p.img)}" alt="${esc(p.name)}">` : ''}
      <div class="rmap-info-body">
        <div class="rmap-info-top">
          <strong>${esc(p.name)}</strong>
          
        </div>
        <span class="rmap-info-district">${esc(p.district)}</span>
        <div class="rmap-info-actions">
          <a href="${esc(p.link)}" target="_blank" rel="noopener" class="rmap-act-loc">افتح الموقع</a>
          <a href="${BASE}project-single.html?id=${encodeURIComponent(p.id)}" class="rmap-act-details">التفاصيل</a>
        </div>
      </div>`;
  }
  showHint();

  // ---------- Fallback when Leaflet could not load (offline / blocked CDN) ----------
  if (typeof window.L === 'undefined') {
    mapEl.classList.add('rmap-fallback');
    mapEl.innerHTML = `<div class="rmap-fallback-inner">
      <p>تعذّر تحميل الخريطة حالياً، يرجى المحاولة لاحقاً.</p></div>`;
    return;
  }

  const L = window.L;
  // On touch screens one finger must scroll the page, not move/zoom the map:
  // dragging + double-tap zoom are off, pinch (two fingers) still zooms.
  const map = L.map(mapEl, {
    zoomControl: false,
    scrollWheelZoom: false,
    attributionControl: true,
    dragging: !isTouch,
    doubleClickZoom: !isTouch,
    touchZoom: true,
    bounceAtZoomLimits: false
  });
  if (isTouch) {
    const hint = document.createElement('div');
    hint.className = 'rmap-touch-hint';
    hint.textContent = 'استخدم إصبعين لتحريك الخريطة وتكبيرها';
    mapEl.parentNode.appendChild(hint);
    let hintTimer;
    let startY = 0;
    mapEl.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        startY = e.touches[0].clientY;
      } else {
        hint.classList.remove('show');
        map.dragging.enable();
      }
    }, { passive: true });
    mapEl.addEventListener('touchmove', (e) => {
      if (e.touches.length === 1 && Math.abs(e.touches[0].clientY - startY) > 12) {
        hint.classList.add('show');
        clearTimeout(hintTimer);
        hintTimer = setTimeout(() => hint.classList.remove('show'), 1200);
      }
    }, { passive: true });
    mapEl.addEventListener('touchend', (e) => {
      if (e.touches.length === 0) map.dragging.disable();
    }, { passive: true });
  }
  L.control.zoom({ position: 'bottomleft' }).addTo(map);

  // Esri street basemap (free, no API key). Falls back to OpenStreetMap if Esri fails.
  const esri = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 19,
    attribution: 'Tiles &copy; Esri'
  }).addTo(map);
  let tileErrors = 0;
  esri.on('tileerror', () => {
    if (++tileErrors === 4) {
      map.removeLayer(esri);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
      }).addTo(map);
    }
  });

  // Enable scroll zoom only after the user clicks into the map (keeps page scrolling smooth)
  if (!isTouch) mapEl.addEventListener('click', () => map.scrollWheelZoom.enable(), { once: true });

  const HOUSE_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3L2 12h3v8h6v-6h2v6h6v-8h3L12 3z"/></svg>';

  let activeId = null;
  function setActive(id) {
    if (activeId && markers[activeId]) {
      const old = markers[activeId].getElement();
      if (old) old.querySelector('.rmap-pin').classList.remove('is-active');
      markers[activeId].setZIndexOffset(0);
    }
    activeId = id;
    const m = markers[id];
    if (!m) return;
    const el = m.getElement();
    if (el) el.querySelector('.rmap-pin').classList.add('is-active');
    m.setZIndexOffset(1000);
  }

  const markers = {};
  const guides = {};
  projects.forEach(p => {
    const icon = L.divIcon({
      className: 'rmap-marker-wrap',
      html: `<div class="rmap-pin ${p.sold ? 'is-sold' : 'is-available'}" data-id="${esc(p.id)}">
               <span class="rmap-pin-label">${esc(p.name)}</span>
               <span class="rmap-pin-head">${HOUSE_SVG}</span>
             </div>`,
      iconSize: [0, 0],
      iconAnchor: [0, 0]
    });
    const m = L.marker([p.lat, p.lng], { icon, title: p.name, keyboard: true }).addTo(map);
    const select = () => { setActive(p.id); showProject(p); };
    m.on('mouseover', select);
    m.on('click', () => {
      // touch: first tap shows the card, the card has the location button
      if (isTouch && activeId !== p.id) { select(); return; }
      openLocation(p);
    });
    m.on('keypress', (e) => { if (e.originalEvent.key === 'Enter') openLocation(p); });
    markers[p.id] = m;
    // real-location dot + leader line live in a lower pane (always under the pins)
    guides[p.id] = L.marker([p.lat, p.lng], {
      pane: 'shadowPane',
      interactive: false,
      keyboard: false,
      icon: L.divIcon({ className: 'rmap-guide', html: '<span class="rmap-leader"></span><span class="rmap-anchor"></span>', iconSize: [0, 0], iconAnchor: [0, 0] })
    }).addTo(map);
  });

  // ---------- Spread overlapping pins apart (pixel space) ----------
  const GAP = 8;           // minimum space between two pins
  function spreadPins() {
    const size = map.getSize();
    const TOP = size.x < 576 ? 56 : 68;   // keep clear of the filter bar
    const items = projects
      .filter(p => map.hasLayer(markers[p.id]) && markers[p.id].getElement())
      .map(p => {
        const el = markers[p.id].getElement();
        const pin = el.querySelector('.rmap-pin');
        const label = pin.querySelector('.rmap-pin-label');
        const pt = map.latLngToContainerPoint(markers[p.id].getLatLng());
        return { el: guides[p.id].getElement(), pin, x: pt.x, y: pt.y, ox: pt.x, oy: pt.y, w: Math.max(label.offsetWidth, 40) + GAP, h: pin.offsetHeight + GAP };
      });

    for (let iter = 0; iter < 200; iter++) {
      let moved = false;
      for (let i = 0; i < items.length; i++) {
        for (let j = i + 1; j < items.length; j++) {
          const a = items[i], b = items[j];
          const ox = (a.w + b.w) / 2 - Math.abs(a.x - b.x);
          const oy = (a.h + b.h) / 2 - Math.abs(a.y - b.y);
          if (ox <= 0 || oy <= 0) continue;
          moved = true;
          // push along the axis needing the smaller move
          if (ox < oy) {
            const s = (a.x <= b.x ? -1 : 1) * (ox / 2 + 0.5);
            a.x += s; b.x -= s;
          } else {
            const s = (a.y <= b.y ? -1 : 1) * (oy / 2 + 0.5);
            a.y += s; b.y -= s;
          }
        }
      }
      // keep pins inside the visible map
      items.forEach(it => {
        it.x = Math.min(Math.max(it.x, it.w / 2 + 4), size.x - it.w / 2 - 4);
        it.y = Math.min(Math.max(it.y, TOP + it.h), size.y - 24);
      });
      if (!moved) break;
    }

    items.forEach(it => {
      const dx = Math.round(it.x - it.ox);
      const dy = Math.round(it.y - it.oy);
      it.pin.style.left = dx + 'px';
      it.pin.style.bottom = (-dy) + 'px';
      const displaced = Math.hypot(dx, dy) > 4;
      it.el.classList.toggle('is-displaced', displaced);
      const leader = it.el.querySelector('.rmap-leader');
      if (displaced) {
        leader.style.width = Math.hypot(dx, dy) + 'px';
        leader.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
      }
    });
  }

  const bounds = L.latLngBounds(projects.map(p => [p.lat, p.lng]));
  const fitAll = () => map.fitBounds(bounds, { padding: [90, 90], maxZoom: 14 });
  map.on('zoomend viewreset', spreadPins);
  fitAll();
  setTimeout(spreadPins, 60);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(spreadPins);

  const resetBtn = document.getElementById('rmapResetBtn');
  if (resetBtn) resetBtn.addEventListener('click', fitAll);

  // ---------- Filters (on the map) ----------
  document.querySelectorAll('.rmap-filter-btn').forEach(btn => btn.addEventListener('click', () => {
    const filter = btn.dataset.filter;
    document.querySelectorAll('.rmap-filter-btn').forEach(b => b.classList.toggle('active', b === btn));
    projects.forEach(p => {
      const show = filter === 'all' || (filter === 'sold' ? p.sold : !p.sold);
      const m = markers[p.id];
      if (show && !map.hasLayer(m)) m.addTo(map);
      if (!show && map.hasLayer(m)) map.removeLayer(m);
      if (show && !map.hasLayer(guides[p.id])) guides[p.id].addTo(map);
      if (!show && map.hasLayer(guides[p.id])) map.removeLayer(guides[p.id]);
    });
    if (activeId && !map.hasLayer(markers[activeId])) { activeId = null; showHint(); }
    else if (activeId) setActive(activeId);
    setTimeout(spreadPins, 30);
  }));
})();
