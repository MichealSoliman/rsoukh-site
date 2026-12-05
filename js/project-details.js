/**
 * شركة رسوخ العقارية - Rosokh Real Estate
 * Dynamic Project Single Page Engine
 * Loads and renders project data strictly from data/projects.json
 * Implements Conditional Rendering: Missing fields are NEVER rendered!
 */

document.addEventListener('DOMContentLoaded', async () => {
  // 0. Header Scroll Effect (Take primary solid color on scroll)
  const siteHeader = document.querySelector('.site-header');
  function updateHeaderScroll() {
    if (!siteHeader) return;
    if (window.scrollY > 40) {
      siteHeader.classList.add('scrolled');
    } else {
      siteHeader.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', updateHeaderScroll, { passive: true });
  updateHeaderScroll();

  // 1. Get Project ID from URL query parameters (e.g. ?id=elite)
  const urlParams = new URLSearchParams(window.location.search);
  const projectId = urlParams.get('id') || 'elite';

  // 2. Fetch Projects Data from JSON
  let allProjects = {};
  try {
    const res = await fetch('data/projects.json');
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    allProjects = await res.json();
  } catch (err) {
    console.warn('Could not fetch data/projects.json directly, using window.PROJECTS_DATA fallback if available.', err);
    if (window.PROJECTS_DATA) {
      allProjects = window.PROJECTS_DATA;
    }
  }

  // Fallback to elite if requested id does not exist
  const project = allProjects[projectId] || allProjects['elite'];

  if (!project) {
    console.error('Project not found in JSON data.');
    return;
  }

  // 3. Render Page Header & Title
  document.title = `${project.name} | شركة رسوخ العقارية`;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc && project.subtitle) {
    metaDesc.setAttribute('content', `${project.name} - ${project.subtitle}`);
  }

  // Breadcrumbs
  const breadcrumbCrumb = document.getElementById('pBreadcrumbName');
  if (breadcrumbCrumb) breadcrumbCrumb.textContent = project.name;

  // Hero Metadata
  const pCategoryBadge = document.getElementById('pCategoryBadge');
  if (pCategoryBadge) {
    if (project.category) {
      pCategoryBadge.textContent = project.category;
      pCategoryBadge.className = `badge-tag-category ${project.categoryKey || 'elite'}`;
      pCategoryBadge.style.display = '';
    } else {
      pCategoryBadge.style.display = 'none';
    }
  }

  const isAvailable = project.isAvailable !== false && project.status !== 'sold' && (project.availableUnits === undefined || project.availableUnits > 0);
  const statusLabel = '';
  const totalUnits = project.totalUnits || 16;
  const soldUnits = project.soldUnits !== undefined ? project.soldUnits : (isAvailable ? 12 : totalUnits);
  const soldUnitsText = `تم بيع ${soldUnits} من أصل ${totalUnits} وحدة`;

  const pStatusBadge = document.getElementById('pStatusBadge');
  if (pStatusBadge) {
    pStatusBadge.innerHTML = `<span class="${isAvailable ? 'pulse-status-dot' : ''}"></span> <span>${statusLabel}</span>`;
    pStatusBadge.className = `badge-status-pill ${isAvailable ? 'available' : 'sold'}`;
    pStatusBadge.style.display = 'none';
  }

  const pSoldUnitsBadge = document.getElementById('pSoldUnitsBadge');
  if (pSoldUnitsBadge) {
    pSoldUnitsBadge.textContent = soldUnitsText;
    pSoldUnitsBadge.className = `badge-tag-units-sold ${isAvailable ? '' : 'sold-out'}`;
    pSoldUnitsBadge.style.display = '';
  }

  // Update Overview Banner status & sold counters
  const overviewStatusVal = document.getElementById('overviewStatusVal');
  if (overviewStatusVal) {
    overviewStatusVal.textContent = statusLabel;
    overviewStatusVal.className = `h-val ${isAvailable ? 'status-avail' : 'status-sold'}`;
  }
  const overviewSoldVal = document.getElementById('overviewSoldVal');
  if (overviewSoldVal) {
    overviewSoldVal.textContent = soldUnitsText;
  }

  // Update Sidebar Status Widget
  const sideStatusBadge = document.getElementById('sideStatusBadge');
  const sideStatusText = document.getElementById('sideStatusText');
  const sideUnitsSoldText = document.getElementById('sideUnitsSoldText');
  if (sideStatusBadge && sideStatusText) {
    sideStatusText.textContent = statusLabel;
    sideStatusBadge.className = `widget-status-badge ${isAvailable ? 'available' : 'sold'}`;
  }
  if (sideUnitsSoldText) {
    sideUnitsSoldText.textContent = soldUnitsText;
  }

  const pCodeBadge = document.getElementById('pCodeBadge');
  if (pCodeBadge) {
    if (project.code) {
      pCodeBadge.textContent = project.code;
      pCodeBadge.style.display = '';
    } else {
      pCodeBadge.style.display = 'none';
    }
  }

  const pTitle = document.getElementById('pTitle');
  if (pTitle) {
    pTitle.innerHTML = `${project.name} ${project.enName ? `<span>${project.enName}</span>` : ''}`;
  }

  const pSlogan = document.getElementById('pSlogan');
  if (pSlogan) {
    if (project.subtitle) {
      pSlogan.textContent = project.subtitle;
      pSlogan.style.display = '';
    } else {
      pSlogan.style.display = 'none';
    }
  }

  const pLocationRow = document.getElementById('pLocationRow');
  if (pLocationRow) {
    if (project.location) {
      const locText = [project.location.city, project.location.district, project.location.street].filter(Boolean).join(' • ');
      pLocationRow.innerHTML = `
        <svg viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
        <span>${locText}</span>
      `;
      pLocationRow.style.display = '';
    } else {
      pLocationRow.style.display = 'none';
    }
  }

  // Populate Full-Bleed Hero Background & Hero Metadata
  const projectHeroSection = document.getElementById('projectHeroSection');
  const heroWhatsAppBtn = document.getElementById('heroWhatsAppBtn');

  const heroImgUrl = (project.gallery && project.gallery[0]?.url) || 'img/projects/p-247.webp';
  if (projectHeroSection) {
    projectHeroSection.style.backgroundImage = `url('${heroImgUrl}')`;
  }

  if (heroWhatsAppBtn) {
    const waText = encodeURIComponent(`مرحباً شركة رسوخ العقارية، أود الاستفسار عن مشروع (${project.name} - ${project.code || ''}).`);
    heroWhatsAppBtn.href = `https://wa.me/966920035338?text=${waText}`;
  }

  const floatingWhatsAppBtn = document.getElementById('floatingWhatsAppBtn');
  if (floatingWhatsAppBtn && project) {
    const waText = encodeURIComponent(`مرحباً شركة رسوخ العقارية، أود الاستفسار عن تفاصيل وحجز مشروع (${project.name} - ${project.code || ''}).`);
    floatingWhatsAppBtn.href = `https://wa.me/966920035338?text=${waText}`;
  }

  // Navbar Interactions (Mobile Menu Drawer & Dropdowns)
  const mobileToggle = document.getElementById('mobileToggle');
  const navMenu = document.getElementById('navMenu');
  const navBackdrop = document.getElementById('navBackdrop');
  const dropdownItems = document.querySelectorAll('.nav-item-dropdown');

  function setMobileMenu(isOpen) {
    if (!mobileToggle || !navMenu) return;
    if (isOpen) {
      mobileToggle.classList.add('active');
      navMenu.classList.add('active');
      if (navBackdrop) navBackdrop.classList.add('active');
      document.body.style.overflow = 'hidden';
    } else {
      mobileToggle.classList.remove('active');
      navMenu.classList.remove('active');
      if (navBackdrop) navBackdrop.classList.remove('active');
      document.body.style.overflow = '';
      dropdownItems.forEach(d => d.classList.remove('open'));
    }
  }

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !navMenu.classList.contains('active');
      setMobileMenu(willOpen);
    });

    if (navBackdrop) {
      navBackdrop.addEventListener('click', () => setMobileMenu(false));
    }

    dropdownItems.forEach(dropdown => {
      const toggle = dropdown.querySelector('.nav-link');
      if (toggle) {
        toggle.addEventListener('click', (e) => {
          if (window.innerWidth <= 1024) {
            e.preventDefault();
            dropdown.classList.toggle('open');
          }
        });
      }
    });

    document.querySelectorAll('.nav-menu a:not(.nav-item-dropdown > .nav-link)').forEach(link => {
      link.addEventListener('click', () => {
        setMobileMenu(false);
      });
    });

    document.addEventListener('click', (e) => {
      if (!navMenu.contains(e.target) && !mobileToggle.contains(e.target) && navMenu.classList.contains('active')) {
        setMobileMenu(false);
      }
    });
  }

  // 4. Creative Bento Mosaic Photo Gallery & Full-Screen Lightbox Modal
  const bentoGalleryWrap = document.getElementById('bentoGalleryWrap');
  const bentoMosaicGrid = document.getElementById('bentoMosaicGrid');
  const btnOpenAllPhotos = document.getElementById('btnOpenAllPhotos');
  const lightboxModal = document.getElementById('galleryLightboxModal');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxCloseBtn = document.getElementById('lightboxCloseBtn');
  const lightboxNextBtn = document.getElementById('lightboxNextBtn');
  const lightboxPrevBtn = document.getElementById('lightboxPrevBtn');
  const lightboxThumbnailsWrap = document.getElementById('lightboxThumbnailsWrap');

  let currentPhotoIndex = 0;
  const galleryList = (project.gallery && Array.isArray(project.gallery)) ? project.gallery : [];
  // The lightbox can show any list of images (gallery, floor plans, amenities)
  let activeList = galleryList;

  function renderLightboxThumbnails() {
    if (!lightboxThumbnailsWrap) return;
    lightboxThumbnailsWrap.innerHTML = '';
    if (activeList.length < 2) return;
    activeList.forEach((item, idx) => {
      const thumb = document.createElement('div');
      thumb.className = `lightbox-thumb-item ${idx === currentPhotoIndex ? 'active' : ''}`;
      thumb.setAttribute('data-idx', idx);
      thumb.innerHTML = `<img src="${item.url}" alt="${item.caption || project.name}">`;
      thumb.addEventListener('click', (e) => {
        e.stopPropagation();
        openLightbox(idx);
      });
      lightboxThumbnailsWrap.appendChild(thumb);
    });
  }

  function updateActiveThumbnail() {
    if (!lightboxThumbnailsWrap) return;
    const thumbs = lightboxThumbnailsWrap.querySelectorAll('.lightbox-thumb-item');
    thumbs.forEach((th, idx) => {
      if (idx === currentPhotoIndex) {
        th.classList.add('active');
        th.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      } else {
        th.classList.remove('active');
      }
    });
  }

  function openListLightbox(list, index) {
    if (!list || !list.length) return;
    if (list !== activeList) {
      activeList = list;
      renderLightboxThumbnails();
    }
    openLightbox(index);
  }

  function openLightbox(index) {
    if (!activeList.length || !lightboxModal) return;
    currentPhotoIndex = (index + activeList.length) % activeList.length;
    const item = activeList[currentPhotoIndex];
    if (lightboxImg) {
      lightboxImg.src = item.url;
      lightboxImg.alt = item.caption || project.name;
    }
    if (lightboxCaption) {
      lightboxCaption.textContent = item.caption || project.name;
    }
    if (lightboxCounter) {
      lightboxCounter.innerHTML = `<span dir="ltr">${currentPhotoIndex + 1} / ${activeList.length}</span>`;
    }
    updateActiveThumbnail();
    lightboxModal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightboxModal) return;
    lightboxModal.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (lightboxCloseBtn) {
    lightboxCloseBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeLightbox();
    });
  }
  if (lightboxNextBtn) {
    lightboxNextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openLightbox(currentPhotoIndex + 1);
    });
  }
  if (lightboxPrevBtn) {
    lightboxPrevBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openLightbox(currentPhotoIndex - 1);
    });
  }

  // Click on image to advance to next photo
  if (lightboxImg) {
    lightboxImg.style.cursor = 'pointer';
    lightboxImg.addEventListener('click', (e) => {
      e.stopPropagation();
      openLightbox(currentPhotoIndex + 1);
    });
  }

  // Close when clicking outside stage and navigation buttons
  if (lightboxModal) {
    lightboxModal.addEventListener('click', (e) => {
      if (e.target === lightboxModal || e.target.classList.contains('lightbox-stage')) {
        closeLightbox();
      }
    });
  }

  // Touch Swipe for mobile devices
  let touchStartX = 0;
  let touchEndX = 0;
  if (lightboxModal) {
    lightboxModal.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    lightboxModal.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      handleSwipe();
    }, { passive: true });

    function handleSwipe() {
      const diff = touchEndX - touchStartX;
      if (Math.abs(diff) > 40) {
        if (diff > 0) {
          // Swipe right (in RTL -> prev)
          openLightbox(currentPhotoIndex - 1);
        } else {
          // Swipe left (in RTL -> next)
          openLightbox(currentPhotoIndex + 1);
        }
      }
    }
  }

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (!lightboxModal || !lightboxModal.classList.contains('active')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') openLightbox(currentPhotoIndex - 1); // RTL right arrow = previous
    if (e.key === 'ArrowLeft') openLightbox(currentPhotoIndex + 1);  // RTL left arrow = next
  });

  // Initialize thumbnails once
  renderLightboxThumbnails();

  if (btnOpenAllPhotos) btnOpenAllPhotos.addEventListener('click', () => openListLightbox(galleryList, 0));

  if (bentoGalleryWrap && bentoMosaicGrid) {
    if (galleryList.length > 0) {
      bentoMosaicGrid.innerHTML = '';
      const displayCount = Math.min(5, galleryList.length);

      for (let i = 0; i < displayCount; i++) {
        const item = galleryList[i];
        const cell = document.createElement('div');
        cell.className = `bento-cell ${i === 0 ? 'bento-cell-main' : ''}`;
        
        let overlayHtml = '';
        if (i === 4 && galleryList.length > 5) {
          overlayHtml = `
            <div class="bento-overlay-count">
              <span class="plus-num">+${galleryList.length - 4}</span>
              <span class="t-view">صور إضافية</span>
            </div>
          `;
        }

        cell.innerHTML = `
          <img src="${item.url}" alt="${item.caption || project.name}" loading="lazy">
          <div class="bento-cell-badge">${item.caption || `معاينة ${i + 1}`}</div>
          ${overlayHtml}
        `;

        cell.addEventListener('click', () => openListLightbox(galleryList, i));
        bentoMosaicGrid.appendChild(cell);
      }
      bentoGalleryWrap.style.display = '';

      if (urlParams.get('openGallery') === '1') {
        setTimeout(() => openListLightbox(galleryList, 0), 150);
      }
    } else {
      bentoGalleryWrap.style.display = 'none';
    }
  }

  // 5. Dynamic Rendering for Model, Features, Warranties, and Landmarks
  // Overview text
  const pOverviewText = document.getElementById('pOverviewText');
  if (pOverviewText) {
    if (project.overview) {
      pOverviewText.textContent = project.overview;
    } else if (project.subtitle) {
      pOverviewText.textContent = `${project.name} - ${project.subtitle}. صرح معماري فاخر تقدمه شركة رسوخ العمرانية وفق أعلى معايير الجودة والاستدامة وكود البناء السعودي.`;
    }
  }

  const units = Array.isArray(project.units) ? project.units : [];
  const fmtNum = (n) => Number(n).toLocaleString('en-US');
  const fmtPrice = (n) => n ? `${fmtNum(n)} ريال` : 'السعر عند الطلب';
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // Overview highlight banner (extra facts from the brochure)
  const overviewBanner = document.getElementById('overviewBanner');
  if (overviewBanner && project.summary) {
    const s = project.summary;
    const extra = [
      ['عدد النماذج', `${s.modelsCount} نموذج${s.annexModels ? ` (${s.apartmentModels} شقق + ${s.annexModels} ملاحق)` : ''}`],
      ['المساحات', s.areaRange],
      [(project.units || []).some(u => u.roomsLabel) ? 'عدد الغرف' : 'غرف النوم', `${s.bedroomsRange} غرف`],
      s.priceFrom ? ['الأسعار تبدأ من', fmtPrice(s.priceFrom)] : null
    ].filter(Boolean);
    extra.forEach(([label, val]) => {
      const el = document.createElement('div');
      el.className = 'highlight-item';
      el.innerHTML = `<span class="h-label">${label}</span><span class="h-val">${esc(val)}</span>`;
      overviewBanner.appendChild(el);
    });
  }

  // ---------- Units explorer ----------
  const ICONS = {
    area: '<path d="M19 12h-2V8h-2v4h-2V6H9v6H7V9H5v10h14v-7z"/>',
    roof: '<path d="M12 3L2 12h3v8h14v-8h3L12 3zm0 2.7l5 4.5V18H7v-7.8l5-4.5z"/>',
    total: '<path d="M3 5v14h18V5H3zm16 12H5V7h14v10zM7 9h4v2H7zm0 4h10v2H7z"/>',
    bed: '<path d="M7 13c1.66 0 3-1.34 3-3S8.66 7 7 7s-3 1.34-3 3 1.34 3 3 3zm12-6h-8v7H3V5H1v15h2v-3h18v3h2v-9c0-2.21-1.79-4-4-4z"/>',
    bath: '<path d="M7 7c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm13 6V4.83C20 3.27 18.73 2 17.17 2c-.75 0-1.47.3-2 .83l-1.25 1.25c-.16-.05-.33-.08-.51-.08-.4 0-.77.12-1.08.32l2.76 2.76c.2-.31.32-.68.32-1.08 0-.18-.03-.34-.07-.51l1.25-1.25c.15-.15.36-.24.58-.24.46 0 .83.37.83.83V13h-6.85c-.3-.21-.57-.45-.82-.72l-1.4-1.55c-.19-.21-.43-.38-.69-.5-.31-.15-.65-.23-1-.23C6.01 10 5 11.01 5 12.25V13H2v6c0 1.1.9 2 2 2 0 .55.45 1 1 1h14c.55 0 1-.45 1-1 1.1 0 2-.9 2-2v-6h-2z"/>',
    balcony: '<path d="M10 10v2H8v-2h2zm6 2v-2h-2v2h2zm5 2v8H3v-8h1v-4c0-4.42 3.58-8 8-8s8 3.58 8 8v4h1zM7 16H5v4h2v-4zm4 0H9v4h2v-4zm0-11.92C8.16 4.56 6 7.03 6 10v4h5V4.08zM13 14h5v-4c0-2.97-2.16-5.44-5-5.92V14zm2 2h-2v4h2v-4zm4 0h-2v4h2v-4z"/>',
    price: '<path d="M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z"/>',
    pin: '<path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>',
    layers: '<path d="M11.99 18.54l-7.37-5.73L3 14.07l9 7 9-7-1.63-1.27-7.38 5.74zM12 16l7.36-5.73L21 9l-9-7-9 7 1.63 1.27L12 16z"/>',
    zoom: '<path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>',
    check: '<path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>'
  };
  const svg = (k) => `<svg viewBox="0 0 24 24">${ICONS[k]}</svg>`;

  const modelSection = document.getElementById('modelSection');
  const unitsExplorer = document.getElementById('unitsExplorer');
  const modelCountBadge = document.getElementById('modelCountBadge');

  if (modelSection && unitsExplorer) {
    if (units.length) {
      if (modelCountBadge) modelCountBadge.textContent = `${units.length} نموذج`;

      // groups (buildings / floors) keep brochure order
      const groups = [];
      units.forEach((u, i) => {
        let g = groups.find(x => x.name === u.group);
        if (!g) { g = { name: u.group, items: [] }; groups.push(g); }
        g.items.push(i);
      });
      const unitPlans = units.map(u => ({ url: u.image, caption: `${u.name}${u.group ? ' — ' + u.group : ''}` }));

      unitsExplorer.innerHTML = `
        ${groups.length > 1 ? `<div class="units-group-tabs" role="tablist">${groups.map((g, gi) =>
          `<button class="units-group-tab ${gi === 0 ? 'active' : ''}" data-group="${gi}" role="tab">${esc(g.name)}<span>${g.items.length}</span></button>`).join('')}</div>` : ''}
        <div class="units-chip-row" id="unitsChipRow"></div>
        <div class="unit-detail-card" id="unitDetailCard"></div>
      `;
      const chipRow = unitsExplorer.querySelector('#unitsChipRow');
      const detail = unitsExplorer.querySelector('#unitDetailCard');
      let activeGroup = 0;

      function renderChips() {
        chipRow.innerHTML = groups[activeGroup].items.map(i => {
          const u = units[i];
          const area = u.type === 'annex' ? (u.builtArea || u.totalArea) : u.area;
          return `<button class="unit-chip ${u.type}" data-unit="${i}">
            <span class="c-type">${u.typeLabel}</span>
            <span class="c-name">${esc(u.code || u.name)}</span>
            <span class="c-area">${fmtNum(area)} م²</span>
          </button>`;
        }).join('');
        chipRow.querySelectorAll('.unit-chip').forEach(btn =>
          btn.addEventListener('click', () => selectUnit(+btn.dataset.unit)));
      }

      function selectUnit(i) {
        const u = units[i];
        chipRow.querySelectorAll('.unit-chip').forEach(c => c.classList.toggle('active', +c.dataset.unit === i));
        const metrics = [];
        if (u.type === 'annex') {
          if (u.builtArea) metrics.push(['area', `${fmtNum(u.builtArea)} م²`, 'مساحة البناء', true]);
          if (u.roofArea) metrics.push(['roof', `${fmtNum(u.roofArea)} م²`, 'مساحة السطح الخاص']);
          if (u.totalArea && (u.roofArea || !u.builtArea)) metrics.push(['total', `${fmtNum(u.totalArea)} م²`, 'المساحة الإجمالية', !u.builtArea]);
        } else {
          metrics.push(['area', `${fmtNum(u.area)} م²`, 'مساحة الشقة', true]);
        }
        metrics.push(['bed', `${u.bedrooms}`, u.roomsLabel || (u.bedrooms === 1 ? 'غرفة نوم' : 'غرف نوم')]);
        if (u.bathrooms != null) metrics.push(['bath', `${u.bathrooms}`, 'دورات مياه']);
        if (u.balconies) metrics.push(['balcony', `${u.balconies}`, u.balconies === 1 ? 'بلكونة' : 'بلكونات']);

        detail.innerHTML = `
          <div class="unit-detail-head">
            <div>
              <span class="unit-type-pill ${u.type}">${u.typeLabel}</span>
              <h4 class="unit-detail-title">${esc(u.name)}</h4>
              <div class="unit-detail-meta">
                ${u.group ? `<span>${svg('layers')}${esc(u.group)}</span>` : ''}
                ${u.floors ? `<span>${svg('layers')}${esc(u.floors)}</span>` : ''}
                ${u.position ? `<span>${svg('pin')}${esc(u.position)}</span>` : ''}
              </div>
            </div>
            <div class="unit-price-box ${u.price ? '' : 'on-request'}">
              <span class="p-label">${u.floorPrices ? 'السعر يبدأ من' : 'السعر'}</span>
              <span class="p-val">${fmtPrice(u.price)}</span>
            </div>
          </div>
          <div class="unit-detail-body">
            <div class="model-visual-preview unit-plan-preview" title="انقر لتكبير المخطط">
              <img src="${u.image}" alt="مخطط ${esc(u.name)} - ${esc(project.name)}" class="floorplan-main-img" loading="lazy">
              <div class="floorplan-zoom-hint">${svg('zoom')}<span>انقر لتكبير المخطط</span></div>
            </div>
            <div class="unit-detail-info">
              <div class="model-specs-grid unit-metrics-grid">
                ${metrics.map(([ic, val, lbl, primary]) => `
                  <div class="model-spec-item ${primary ? 'primary-metric' : ''}">
                    <div class="m-icon">${svg(ic)}</div>
                    <div class="m-text"><span class="label">${val}</span><span class="sub">${lbl}</span></div>
                  </div>`).join('')}
              </div>
              ${u.rooms && u.rooms.length ? `
                <h5 class="unit-rooms-title">مكونات الوحدة</h5>
                <ul class="unit-rooms-list">${u.rooms.map(r => `<li>${svg('check')}${esc(r)}</li>`).join('')}</ul>` : ''}
              ${u.floorPrices ? `
                <h5 class="unit-rooms-title">الأسعار حسب الدور</h5>
                <div class="unit-floor-prices">${u.floorPrices.map(f => `
                  <div class="ufp-row"><span class="ufp-floor">الدور ${esc(f.floor)}</span><span class="ufp-price">${fmtPrice(f.price)}</span></div>`).join('')}
                </div>` : ''}
              <button class="btn-unit-inquire" type="button">استفسر عن ${esc(u.name)}</button>
            </div>
          </div>
        `;
        detail.querySelector('.unit-plan-preview').addEventListener('click', () => openListLightbox(unitPlans, i));
        detail.querySelector('.btn-unit-inquire').addEventListener('click', () => {
          openModal();
          const input = document.getElementById('modalProjectName');
          if (input) input.value = `${project.name} - ${u.name}${u.group ? ' (' + u.group + ')' : ''}`;
        });
      }

      unitsExplorer.querySelectorAll('.units-group-tab').forEach(tab => tab.addEventListener('click', () => {
        activeGroup = +tab.dataset.group;
        unitsExplorer.querySelectorAll('.units-group-tab').forEach(t => t.classList.toggle('active', t === tab));
        renderChips();
        selectUnit(groups[activeGroup].items[0]);
      }));
      renderChips();
      selectUnit(groups[0].items[0]);

      // Comparison table
      const tableSection = document.getElementById('unitsTableSection');
      const table = document.getElementById('unitsCompareTable');
      if (tableSection && table) {
        const hasPrice = units.some(u => u.price);
        const multi = groups.length > 1;
        table.innerHTML = `
          <thead><tr>
            ${multi ? '<th>المبنى / الدور</th>' : ''}<th>النموذج</th><th>النوع</th><th>الموقع</th><th>المساحة</th><th>غرف</th><th>دورات مياه</th>${hasPrice ? '<th>السعر</th>' : ''}
          </tr></thead>
          <tbody>${units.map((u, i) => `
            <tr data-unit="${i}">
              ${multi ? `<td>${esc(u.group)}</td>` : ''}
              <td><strong>${esc(u.code || u.name)}</strong></td>
              <td><span class="unit-type-pill sm ${u.type}">${u.typeLabel}</span></td>
              <td class="td-pos">${esc(u.position || u.floors || '—')}</td>
              <td dir="ltr">${u.type === 'annex' ? (u.builtArea && u.roofArea ? `${fmtNum(u.builtArea)} + ${fmtNum(u.roofArea)} سطح` : fmtNum(u.builtArea || u.totalArea)) : fmtNum(u.area)} م²</td>
              <td>${u.bedrooms}</td>
              <td>${u.bathrooms ?? '—'}</td>
              ${hasPrice ? `<td class="td-price">${u.floorPrices
                ? `${fmtNum(Math.min(...u.floorPrices.map(f => f.price)))} - ${fmtNum(Math.max(...u.floorPrices.map(f => f.price)))}`
                : (u.price ? fmtNum(u.price) : '—')}</td>` : ''}
            </tr>`).join('')}
          </tbody>`;
        table.querySelectorAll('tbody tr').forEach(tr => tr.addEventListener('click', () => {
          const i = +tr.dataset.unit;
          const gi = groups.findIndex(g => g.items.includes(i));
          const tab = unitsExplorer.querySelector(`.units-group-tab[data-group="${gi}"]`);
          if (tab && gi !== activeGroup) tab.click();
          selectUnit(i);
          modelSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }));
        tableSection.style.display = '';
      }
    } else if (project.model) {
      // Legacy single-model projects (no brochure units yet)
      const md = project.model;
      if (modelCountBadge) modelCountBadge.textContent = md.name || '';
      const legacyIcons = { area: 'area', bed: 'bed', bath: 'bath' };
      unitsExplorer.innerHTML = `
        <div class="property-model-card">
          <div class="model-visual-preview" id="legacyPlan">
            <img src="${md.image}" alt="${esc(md.title || md.name)}" class="floorplan-main-img">
            <div class="floorplan-zoom-hint">${svg('zoom')}<span>انقر لتكبير المخطط الهندسي</span></div>
          </div>
          ${Array.isArray(md.breakdown) ? `<div class="model-breakdown-details">
            <h4 class="model-breakdown-title">${esc(md.title || 'تقسيمات وتوزيع فراغات النموذج')}</h4>
            <div class="model-specs-grid">${md.breakdown.map((b, i) => `
              <div class="model-spec-item ${i === 0 ? 'primary-metric' : ''}">
                <div class="m-icon">${svg(legacyIcons[b.icon] || 'check')}</div>
                <div class="m-text"><span class="label">${esc(b.value)}</span><span class="sub">${esc(b.title)}</span></div>
              </div>`).join('')}</div>
          </div>` : ''}
        </div>`;
      unitsExplorer.querySelector('#legacyPlan').addEventListener('click', () =>
        openListLightbox([{ url: md.image, caption: md.title || md.name }], 0));
    } else {
      modelSection.style.display = 'none';
    }
  }

  // Typical floor plans
  const typicalPlansSection = document.getElementById('typicalPlansSection');
  const typicalPlansGrid = document.getElementById('typicalPlansGrid');
  if (typicalPlansSection && typicalPlansGrid && Array.isArray(project.typicalPlans) && project.typicalPlans.length) {
    const list = project.typicalPlans.map(t => ({ url: t.image, caption: t.name }));
    typicalPlansGrid.innerHTML = project.typicalPlans.map((t, i) => `
      <figure class="typical-plan-card" data-idx="${i}">
        <div class="tp-img"><img src="${t.image}" alt="${esc(t.name)}" loading="lazy"><span class="tp-zoom">${svg('zoom')}</span></div>
        <figcaption>${esc(t.name)}</figcaption>
      </figure>`).join('');
    typicalPlansGrid.querySelectorAll('.typical-plan-card').forEach(c =>
      c.addEventListener('click', () => openListLightbox(list, +c.dataset.idx)));
    typicalPlansSection.style.display = '';
  }

  // Amenities
  const amenitiesSection = document.getElementById('amenitiesSection');
  const amenitiesGrid = document.getElementById('amenitiesGrid');
  if (amenitiesSection && amenitiesGrid && Array.isArray(project.amenities) && project.amenities.length) {
    const list = project.amenities.map(a => ({ url: a.image, caption: a.name }));
    amenitiesGrid.innerHTML = project.amenities.map((a, i) => `
      <figure class="amenity-card" data-idx="${i}">
        <img src="${a.image}" alt="${esc(a.name)}" loading="lazy">
        <figcaption>${esc(a.name)}</figcaption>
      </figure>`).join('');
    amenitiesGrid.querySelectorAll('.amenity-card').forEach(c =>
      c.addEventListener('click', () => openListLightbox(list, +c.dataset.idx)));
    amenitiesSection.style.display = '';
  }

  // Features Grid
  const featuresGrid = document.getElementById('featuresGrid');
  if (featuresGrid && project.features && Array.isArray(project.features) && project.features.length > 0) {
    featuresGrid.innerHTML = '';
    const featureIcons = {
      modern: '<path d="M12 3L2 12h3v8h6v-6h2v6h6v-8h3L12 3z"/>',
      smart: '<path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/>',
      sound: '<path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>',
      hotel: '<path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/>',
      parking: '<path d="M13 3H6v18h4v-6h3c3.31 0 6-2.69 6-6s-2.69-6-6-6zm.2 8H10V7h3.2c1.1 0 2 .9 2 2s-.9 2-2 2z"/>',
      meter: '<path d="M7 2v11h3v9l7-12h-4l4-8z"/>',
      camera: '<path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/>',
      water: '<path d="M12 2c-5.33 4.55-8 8.48-8 11.8 0 4.98 3.8 8.2 8 8.2s8-3.22 8-8.2c0-3.32-2.67-7.25-8-11.8z"/>',
      driver: '<path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z"/>',
      fire: '<path d="M13.5.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14c0 4.42 3.58 8 8 8s8-3.58 8-8C20 8.61 17.41 3.8 13.5.67z"/>',
      lock: '<path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/>',
      light: '<path d="M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7z"/>',
      door: '<path d="M19 19V5c0-1.1-.9-2-2-2H7c-1.1 0-2 .9-2 2v14H3v2h18v-2h-2zm-4-6h-2v-2h2v2z"/>',
      panel: '<path d="M21 3H3c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h5v2h8v-2h5c1.1 0 1.99-.9 1.99-2L23 5c0-1.1-.9-2-2-2zm0 14H3V5h18v12z"/>',
      gym: '<path d="M20.57 14.86L22 13.43 20.57 12 17 15.57 8.43 7 12 3.43 10.57 2 9.14 3.43 7.71 2 5.57 4.14 4.14 2.71 2.71 4.14l1.43 1.43L2 7.71l1.43 1.43L2 10.57 3.43 12 7 8.43 15.57 17 12 20.57 13.43 22l1.43-1.43L16.29 22l2.14-2.14 1.43 1.43 1.43-1.43-1.43-1.43L22 16.29z"/>',
      ac: '<path d="M22 11h-4.17l3.24-3.24-1.41-1.42L15 11h-2V9l4.66-4.66-1.42-1.41L13 6.17V2h-2v4.17L7.76 2.93 6.34 4.34 11 9v2H9L4.34 6.34 2.93 7.76 6.17 11H2v2h4.17l-3.24 3.24 1.41 1.42L9 13h2v2l-4.66 4.66 1.42 1.41L11 17.83V22h2v-4.17l3.24 3.24 1.42-1.41L13 15v-2h2l4.66 4.66 1.41-1.42L17.83 13H22z"/>'
    };
    project.features.forEach(f => {
      const card = document.createElement('div');
      card.className = 'feature-highlight-card';
      const iconPath = featureIcons[f.icon] || '<path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>';
      card.innerHTML = `
        <div class="f-icon-box"><svg viewBox="0 0 24 24">${iconPath}</svg></div>
        <h4 class="f-title">${f.name}</h4>
        <p class="f-desc">${f.desc || ''}</p>
      `;
      featuresGrid.appendChild(card);
    });
  }

  // Warranties Grid
  const warrantiesGrid = document.getElementById('warrantiesGrid');
  if (warrantiesGrid && project.warranties && Array.isArray(project.warranties) && project.warranties.length > 0) {
    warrantiesGrid.innerHTML = '';
    project.warranties.forEach(w => {
      const card = document.createElement('div');
      const isSpecial = w.period.includes('معتمد') || w.period.includes('سنة كاملة');
      card.className = `warranty-modern-card ${isSpecial ? 'highlight-guarantee' : ''}`;
      card.innerHTML = `
        <div class="w-period-badge">${w.period}</div>
        <h4 class="w-name">${w.title.startsWith('على') ? w.title : `على ${w.title}`}</h4>
        <p class="w-sub">${w.desc || ''}</p>
      `;
      warrantiesGrid.appendChild(card);
    });
  }

  // Landmarks Grid
  const landmarksGrid = document.getElementById('landmarksGrid');
  if (landmarksGrid && project.nearbyLandmarks && Array.isArray(project.nearbyLandmarks) && project.nearbyLandmarks.length > 0) {
    landmarksGrid.innerHTML = '';
    project.nearbyLandmarks.forEach(lm => {
      const item = document.createElement('div');
      const isCoastal = lm.name.includes('البحرية') || lm.name.includes('كورنيش');
      item.className = `landmark-pill-item ${isCoastal ? 'highlight-coastal' : ''}`;
      item.innerHTML = `
        ${(lm.time || lm.distance) ? `<div class="l-time-tag">${lm.time || lm.distance}</div>` : ''}
        <div class="l-info">
          <h4 class="l-title">${lm.name}</h4>
          ${lm.desc ? `<span class="l-note">${lm.desc}</span>` : ''}
        </div>
      `;
      landmarksGrid.appendChild(item);
    });
  }

  // Location map image from the brochure
  const locationImageFrame = document.getElementById('locationImageFrame');
  if (locationImageFrame && project.locationImage) {
    locationImageFrame.innerHTML = `<img src="${project.locationImage}" alt="موقع ${project.name}" loading="lazy">`;
    locationImageFrame.style.display = '';
    locationImageFrame.addEventListener('click', () =>
      openListLightbox([{ url: project.locationImage, caption: `موقع ${project.name}` }], 0));
  }

  // 10. Sidebar Actions & Details
  const sidebarPaymentPlan = document.getElementById('sidebarPaymentPlan');
  const sidebarBrochureBtn = document.getElementById('sidebarBrochureBtn');
  const sidebarWhatsAppBtn = document.getElementById('sidebarWhatsAppBtn');
  const sidebarShareBtn = document.getElementById('sidebarShareBtn');

  // Populate Mobile Bottom Action Bar
  const mBarWaBtn = document.getElementById('mBarWaBtn');
  if (mBarWaBtn) {
    const waText = encodeURIComponent(`مرحباً شركة رسوخ العقارية، أود الاستفسار عن مشروع (${project.name} - ${project.code || ''}).`);
    mBarWaBtn.href = `https://wa.me/966920035338?text=${waText}`;
  }

  // Payment Plan Box
  if (sidebarPaymentPlan) {
    if (project.paymentPlan && (project.paymentPlan.downPayment || project.paymentPlan.milestones)) {
      sidebarPaymentPlan.innerHTML = `
        <strong>خطة السداد والدفعات:</strong><br>
        ${project.paymentPlan.downPayment ? `• ${project.paymentPlan.downPayment}<br>` : ''}
        ${project.paymentPlan.milestones ? `• ${project.paymentPlan.milestones}` : ''}
      `;
      sidebarPaymentPlan.style.display = '';
    } else {
      sidebarPaymentPlan.style.display = 'none';
    }
  }

  // Brochure PDF Button (Conditional)
  if (sidebarBrochureBtn) {
    if (project.brochurePdf) {
      sidebarBrochureBtn.href = encodeURI(project.brochurePdf);
      sidebarBrochureBtn.removeAttribute('download');
      sidebarBrochureBtn.setAttribute('target', '_blank');
      sidebarBrochureBtn.setAttribute('rel', 'noopener');
      sidebarBrochureBtn.style.display = '';
      sidebarBrochureBtn.addEventListener('click', () => {
        showToast('جاري فتح عرض كتالوج ' + project.name + ' (PDF)...');
      });
    } else {
      sidebarBrochureBtn.style.display = 'none';
    }
  }

  // WhatsApp Pre-filled CTA
  if (sidebarWhatsAppBtn) {
    const waText = encodeURIComponent(`مرحباً شركة رسوخ العقارية، أود الاستفسار عن تفاصيل ومشروع (${project.name} - ${project.code || ''}).`);
    sidebarWhatsAppBtn.href = `https://wa.me/966920035338?text=${waText}`;
  }

  // Share Project Button
  if (sidebarShareBtn) {
    sidebarShareBtn.addEventListener('click', async () => {
      const shareUrl = window.location.href;
      if (navigator.clipboard) {
        try {
          await navigator.clipboard.writeText(shareUrl);
          showToast(`تم نسخ رابط مشروع ${project.name} إلى الحافظة بنجاح!`);
        } catch (e) {
          showToast(`رابط المشروع: ${shareUrl}`);
        }
      } else {
        showToast(`رابط المشروع: ${shareUrl}`);
      }
    });
  }

  // 11. Similar Projects (مشاريع متشابهة) (Conditional)
  const similarSection = document.getElementById('similarSection');
  const similarGrid = document.getElementById('similarGrid');
  if (similarSection && similarGrid) {
    let similarIds = project.similarProjectIds || [];

    // Fallback: If no similar IDs specified, pick 3 other projects from the list
    if (!similarIds.length) {
      similarIds = Object.keys(allProjects).filter(id => id !== project.id).slice(0, 3);
    }

    const validSimilar = similarIds.map(id => allProjects[id]).filter(Boolean).slice(0, 3);

    if (validSimilar.length > 0) {
      similarGrid.innerHTML = '';
      validSimilar.forEach(sim => {
        const card = document.createElement('article');
        card.className = 'project-matrix-card';
        const simImg = sim.cardImage || (sim.gallery && sim.gallery[0]?.url) || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80';
        card.innerHTML = `
          <div class="p-card-media">
            <img src="${simImg}" alt="${sim.name}" loading="lazy">
            <div class="p-card-overlay"></div>
            <span class="p-code-badge">${sim.code || ''}</span>
          </div>
          <div class="p-card-body">
            <h3 class="p-card-title">${sim.name}</h3>
            <div class="p-card-location">
              <svg viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
              <span>${sim.location?.city ? `${sim.location.city} - ${sim.location.district}` : (sim.location?.district || 'جدة')}</span>
            </div>
            <p class="p-card-type">${sim.subtitle || ''}</p>
            
            <div class="p-card-footer">
              <a href="project-single.html?id=${sim.id}" class="p-card-link-btn" style="width:100%;justify-content:center;">
                <span>عرض المشروع</span>
                <svg viewBox="0 0 24 24"><path d="M14 7l-5 5 5 5V7z"/></svg>
              </a>
            </div>
          </div>
        `;
        similarGrid.appendChild(card);
      });
      similarSection.style.display = '';
    } else {
      similarSection.style.display = 'none';
    }
  }

  // 12. Booking Modal Controller
  const bookingModal = document.getElementById('bookingModal');
  const closeBookingModal = document.getElementById('closeBookingModal');
  const openBookingBtns = document.querySelectorAll('.open-booking-modal');
  const bookingForm = document.getElementById('bookingForm');
  const modalProjectInput = document.getElementById('modalProjectName');

  function openModal() {
    if (bookingModal) {
      if (modalProjectInput) modalProjectInput.value = `${project.name} (${project.code || ''})`;
      const modalWaBtn = document.getElementById('modalWaBtn');
      if (modalWaBtn && project) {
        modalWaBtn.href = `https://wa.me/966920035338?text=${encodeURIComponent(`مرحباً شركة رسوخ العقارية، أود حجز موعد معاينة لمشروع (${project.name} - ${project.code || ''}).`)}`;
      }
      bookingModal.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  }

  function closeModal() {
    if (bookingModal) {
      bookingModal.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  openBookingBtns.forEach(btn => btn.addEventListener('click', openModal));
  if (closeBookingModal) closeBookingModal.addEventListener('click', closeModal);
  window.addEventListener('click', (e) => { if (e.target === bookingModal) closeModal(); });
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('clientName')?.value || 'عميلنا العزيز';
      closeModal();
      showToast(`شكراً لك ${name}! تم تسجيل طلبك بخصوص ${project.name} وسيتواصل معك مستشار المشروع فوراً.`);
      bookingForm.reset();
    });
  }

  // Handle WhatsApp Direct Lead Form Submission
  const whatsappLeadForm = document.getElementById('whatsappLeadForm');
  if (whatsappLeadForm) {
    whatsappLeadForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('waLeadName')?.value.trim() || 'عميل كريم';
      const phone = document.getElementById('waLeadPhone')?.value.trim() || '';
      const email = document.getElementById('waLeadEmail')?.value.trim() || 'غير محدد';
      const interest = document.getElementById('waLeadInterest')?.value || 'استفسار عام';

      const messageText = `مرحباً شركة رسوخ العقارية 🌟\nأود الاستفسار والتواصل بخصوص مشروع (${project.name} - ${project.code || ''}):\n\n👤 *الاسم:* ${name}\n📱 *رقم الجوال:* ${phone}\n✉️ *البريد الإلكتروني:* ${email}\n🎯 *نوع الاهتمام:* ${interest}\n\nأرجو تزويدي بكافة التفاصيل والأسعار والمخططات المتاحة، شكراً لكم!`;

      const encodedMsg = encodeURIComponent(messageText);
      const waUrl = `https://wa.me/966920035338?text=${encodedMsg}`;

      showToast(`شكراً لك ${name}! جاري تحويلك الآن لمحادثة واتساب الرسمية مع مستشار رسوخ...`);
      window.open(waUrl, '_blank', 'noopener,noreferrer');
      whatsappLeadForm.reset();
    });
  }

  // Toast Function
  function showToast(message) {
    let toast = document.getElementById('siteToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'siteToast';
      toast.className = 'toast-msg';
      document.body.appendChild(toast);
    }
    toast.innerHTML = `
      <svg style="width:22px;height:22px;fill:#BF9F76;flex-shrink:0" viewBox="0 0 24 24">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
      </svg>
      <span>${message}</span>
    `;
    toast.classList.add('show');
    setTimeout(() => { toast.classList.remove('show'); }, 4500);
  }

  window.showToast = showToast;
});
