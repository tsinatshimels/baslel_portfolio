// ============================================
// BASLEL SHIMELS — PORTFOLIO JAVASCRIPT
// Content comes from works.js — edit that file, not this one.
// ============================================

(() => {
  const DATA = window.PORTFOLIO || { works: [], promos: [], graphics: [] };
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer:fine)').matches;
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const slug = s => String(s || 'other').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const lerp = (a, b, t) => a + (b - a) * t;

  // ---------- YouTube link helpers ----------
  function ytInfo(link) {
    if (!link) return null;
    const s = String(link).trim();
    let m = s.match(/(?:youtube\.com\/shorts\/|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/live\/|[?&]v=)([A-Za-z0-9_-]{11})/);
    if (!m && /^[A-Za-z0-9_-]{11}$/.test(s)) m = [s, s];
    if (!m) return null;
    return { id: m[1], short: /\/shorts\//.test(s) };
  }
  const ytThumb = (id, q = 'maxresdefault') => `https://img.youtube.com/vi/${id}/${q}.jpg`;

  // YouTube returns a tiny 120px grey image (not an error) when maxres is missing — catch both cases
  function smartThumb(img, id) {
    img.addEventListener('error', () => { if (!img.dataset.fb) { img.dataset.fb = 1; img.src = ytThumb(id, 'hqdefault'); } });
    img.addEventListener('load', () => { if (img.naturalWidth <= 120 && !img.dataset.fb) { img.dataset.fb = 1; img.src = ytThumb(id, 'hqdefault'); } });
  }

  const ICON_YT = '<svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8z"/><polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" fill="#000"/></svg>';
  const ICON_PLAY = '<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="6 3 20 12 6 21 6 3"/></svg>';
  const ICON_ZOOM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>';
  const ICON_PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>';

  // ---------- Google Sheet (optional) ----------
  function parseCSV(text) {
    const rows = []; let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
        else if (c === '"') q = false;
        else cell += c;
      } else if (c === '"') q = true;
      else if (c === ',') { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        row.push(cell); rows.push(row); row = []; cell = '';
      } else cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows.filter(r => r.some(v => v.trim()));
  }

  async function loadSheetWorks() {
    if (!DATA.googleSheetCSV) return [];
    try {
      const ctrl = new AbortController(); const to = setTimeout(() => ctrl.abort(), 5000);
      const res = await fetch(DATA.googleSheetCSV, { cache: 'no-store', signal: ctrl.signal });
      clearTimeout(to);
      if (!res.ok) return [];
      const rows = parseCSV(await res.text());
      if (rows.length < 2) return [];
      const head = rows[0].map(h => h.trim().toLowerCase());
      const col = name => head.indexOf(name);
      return rows.slice(1).map(r => {
        const get = n => (col(n) >= 0 ? (r[col(n)] || '').trim() : '');
        const link = get('link');
        const images = get('images');
        if (!get('title') || (!link && !images)) return null;
        return {
          title: get('title'),
          link: link || undefined,
          images: images ? images.split(/[,\n]/).map(s => s.trim()).filter(Boolean) : undefined,
          category: get('category') || 'Other',
          description: get('description'),
          tags: get('tags') ? get('tags').split(',').map(s => s.trim()).filter(Boolean) : [],
          size: get('size').toLowerCase() || undefined,
          promo: /^(yes|y|true|1)$/i.test(get('promo'))
        };
      }).filter(Boolean);
    } catch (e) { console.warn('Google Sheet could not be loaded:', e); return []; }
  }

  // ---------- RENDER: PROMOS ----------
  function renderPromos(list) {
    const stage = $('#promosStage');
    const section = $('#promos');
    if (!stage) return;
    const items = list.map(p => ({ ...p, yt: ytInfo(p.link) })).filter(p => p.yt);
    if (!items.length) { section.style.display = 'none'; $$('a[href="#promos"]').forEach(a => a.parentElement.tagName === 'LI' ? a.parentElement.remove() : a.remove()); return; }

    stage.innerHTML = items.map((p, i) => {
      const vertical = p.yt.short || p.size === 'vertical';
      const tags = (p.tags || []).map(t => `<span>${esc(t)}</span>`).join('');
      const num = String(i + 1).padStart(2, '0');
      if (vertical) {
        return `
        <article class="promo promo--vertical" data-reveal="wipe" data-yt="${p.yt.id}" data-vertical="1" data-title="${esc(p.title)}" data-cursor="Play">
          <div class="phone">
            <div class="phone-notch"></div>
            <div class="phone-screen">
              <img class="promo-img" src="${ytThumb(p.yt.id, 'hqdefault')}" alt="${esc(p.title)}" loading="lazy" />
              <div class="phone-ui">
                <span class="shorts-badge">${ICON_YT} Shorts</span>
                <div class="phone-side"><i></i><i></i><i></i></div>
              </div>
              <div class="promo-play">${ICON_PLAY}</div>
            </div>
          </div>
          <div class="promo-caption">
            <span class="promo-num">${num}</span>
            <h3>${esc(p.title)}</h3>
            <p>${esc(p.description)}</p>
            <div class="project-tags">${tags}</div>
          </div>
        </article>`;
      }
      return `
        <article class="promo promo--wide" data-reveal="wipe" data-yt="${p.yt.id}" data-title="${esc(p.title)}" data-cursor="Play">
          <div class="promo-screen">
            <img class="promo-img kenburns" data-ytid="${p.yt.id}" src="${ytThumb(p.yt.id)}" alt="${esc(p.title)}" loading="lazy" />
            <div class="letterbox lb-top"></div><div class="letterbox lb-bottom"></div>
            <div class="promo-now"><span class="rec-dot"></span> Now Showing</div>
            <div class="promo-play promo-play--big">${ICON_PLAY}</div>
            <div class="promo-scan"></div>
          </div>
          <div class="promo-caption">
            <span class="promo-num">${num}</span>
            <h3>${esc(p.title)}</h3>
            <p>${esc(p.description)}</p>
            <div class="project-tags">${tags}</div>
          </div>
        </article>`;
    }).join('');

    $$('img[data-ytid]', stage).forEach(img => smartThumb(img, img.dataset.ytid));
    $$('.promo', stage).forEach(el => el.addEventListener('click', () => openYtModal(el.dataset.yt, el.dataset.title, !!el.dataset.vertical)));
  }

  // ---------- RENDER: WORKS ----------
  function cardHTML(w, idx) {
    const yt = ytInfo(w.link);
    const images = Array.isArray(w.images) ? w.images.filter(Boolean) : [];
    const cat = w.category || 'Other';
    let size = (w.size || '').toLowerCase();
    if (!size && yt && yt.short) size = 'vertical';
    const cls = ['project-card', 'tilt'];
    if (size === 'wide') cls.push('project-card--wide');
    if (size === 'featured') cls.push('project-card--featured', 'project-card--wide');
    if (size === 'vertical') cls.push('project-card--vertical');
    const tags = (w.tags || []).map(t => `<span>${esc(t)}</span>`).join('');
    const featured = size === 'featured';

    if (yt) {
      const q = yt.short ? 'hqdefault' : 'maxresdefault';
      return `
      <div class="${cls.join(' ')}" data-category="${slug(cat)}" data-yt="${yt.id}" ${yt.short ? 'data-vertical="1"' : ''} data-title="${esc(w.title)}" data-reveal="wipe" data-cursor="Play" style="--i:${idx}">
        <div class="project-thumb">
          <img class="project-yt-thumb" data-ytid="${yt.id}" src="${ytThumb(yt.id, q)}" alt="${esc(w.title)}" loading="lazy" />
          <div class="yt-play-btn ${featured ? 'yt-play-btn--large' : ''}">
            <div class="yt-play-ring"></div>
            <div class="yt-play-core">${ICON_PLAY}</div>
          </div>
          <div class="project-overlay ${featured ? 'project-overlay--featured' : ''}">
            <span class="project-type ${featured ? 'project-type--featured' : ''}">${esc(cat)}</span>
            <span class="yt-badge">${ICON_YT} Watch</span>
          </div>
          <div class="project-lens"></div>
          ${featured ? '<div class="featured-label">Featured Work</div>' : ''}
          <div class="card-glare"></div>
        </div>
        <div class="project-info ${featured ? 'project-info--featured' : ''}">
          <div class="project-info-inner">
            <h3>${esc(w.title)}</h3>
            <p>${esc(w.description)}</p>
            <div class="project-tags">${tags}</div>
          </div>
        </div>
      </div>`;
    }

    if (images.length) {
      const strip = images.length > 1 ? `<div class="tl-strip">${images.map((src, i) => `
            <div class="tl-strip-item ${i === 0 ? 'tl-active' : ''}" data-tl-idx="${i}"><img src="${esc(src)}" alt="${esc(w.title)} ${i + 1}" loading="lazy" /></div>`).join('')}
          </div>` : '';
      return `
      <div class="${cls.join(' ')} project-card--timeline" data-category="${slug(cat)}" data-gallery="${esc(JSON.stringify(images))}" data-title="${esc(w.title)}" data-reveal="wipe" data-cursor="View" style="--i:${idx}">
        <div class="project-thumb">
          <img class="project-yt-thumb tl-main-thumb" src="${esc(images[0])}" alt="${esc(w.title)}" loading="lazy" />
          <div class="timeline-zoom-btn">${ICON_ZOOM}</div>
          ${images.length > 1 ? `<div class="photo-count-badge">${images.length} Photos</div>` : ''}
          <div class="project-overlay">
            <span class="project-type">${esc(cat)}</span>
            <span class="view-badge">View All</span>
          </div>
          <div class="project-lens"></div>
          <div class="card-glare"></div>
        </div>
        <div class="project-info">
          <h3>${esc(w.title)}</h3>
          <p>${esc(w.description)}</p>
          ${strip}
          <div class="project-tags">${tags}</div>
        </div>
      </div>`;
    }
    return '';
  }

  function renderWorks(list) {
    const grid = $('#projectsGrid');
    const tabs = $('#filterTabs');
    if (!grid) return;
    grid.innerHTML = list.map(cardHTML).join('');
    $$('img[data-ytid]', grid).forEach(img => smartThumb(img, img.dataset.ytid));

    // filter tabs, built from the categories used
    const cats = [];
    list.forEach(w => { const c = w.category || 'Other'; if ((w.link || w.images) && !cats.some(x => slug(x) === slug(c))) cats.push(c); });
    $$('.filter-tab', tabs).forEach(t => t.remove());
    const make = (label, val, active) => {
      const b = document.createElement('button');
      b.className = 'filter-tab' + (active ? ' active' : '');
      b.dataset.filter = val; b.textContent = label;
      tabs.appendChild(b);
    };
    make('All', 'all', true);
    cats.forEach(c => make(c, slug(c)));

    bindWorkCards();
    bindFilters();
  }

  function bindWorkCards() {
    $$('.project-card[data-yt]').forEach(card => {
      card.addEventListener('click', () => openYtModal(card.dataset.yt, card.dataset.title, !!card.dataset.vertical));
    });
    $$('.project-card[data-gallery]').forEach(card => {
      const imgs = JSON.parse(card.dataset.gallery).map(src => ({ src, alt: card.dataset.title }));
      card.addEventListener('click', e => {
        const t = e.target.closest('.tl-strip-item');
        openGlbGallery(imgs, t ? +t.dataset.tlIdx : 0, card);
      });
    });
  }

  function bindFilters() {
    const tabs = $('#filterTabs');
    const pill = $('#filterPill');
    const movePill = (tab) => {
      if (!pill || !tab) return;
      pill.style.width = tab.offsetWidth + 'px';
      pill.style.transform = `translateX(${tab.offsetLeft}px)`;
      pill.style.height = tab.offsetHeight + 'px';
      pill.style.top = tab.offsetTop + 'px';
    };
    requestAnimationFrame(() => movePill($('.filter-tab.active', tabs)));
    window.addEventListener('resize', () => movePill($('.filter-tab.active', tabs)));

    $$('.filter-tab', tabs).forEach(tab => {
      tab.addEventListener('click', () => {
        $$('.filter-tab', tabs).forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        movePill(tab);
        const f = tab.dataset.filter;
        const cards = $$('.project-card', $('#projectsGrid'));
        // FLIP-style: fade out, re-layout, stagger in
        cards.forEach(c => c.classList.add('is-hiding'));
        setTimeout(() => {
          let n = 0;
          cards.forEach(c => {
            const match = f === 'all' || c.dataset.category === f;
            c.style.display = match ? '' : 'none';
            c.classList.add('visible', 'revealed');
            if (match) {
              c.style.transitionDelay = (n++ * 70) + 'ms';
              requestAnimationFrame(() => requestAnimationFrame(() => c.classList.remove('is-hiding')));
              setTimeout(() => { c.style.transitionDelay = ''; }, 900);
            }
          });
        }, 280);
      });
    });
  }

  // ---------- RENDER: GRAPHICS ----------
  let graphicItems = [];
  function renderGraphics(list) {
    const grid = $('#graphicsGrid');
    if (!grid) return;
    grid.innerHTML = (list || []).map((g, i) => {
      const src = typeof g === 'string' ? g : g.image;
      const wide = typeof g === 'object' && g.wide;
      return `
      <div class="graphic-item ${wide ? 'graphic-item--wide' : ''}" data-index="${i}" data-reveal="wipe" data-cursor="View" style="--i:${i}">
        <img src="${esc(src)}" alt="${esc((g && g.title) || 'Graphic work ' + (i + 1))}" loading="lazy" />
        <div class="graphic-overlay">
          <button class="graphic-zoom" aria-label="View full size">${ICON_PLUS}</button>
          <span class="graphic-num">${String(i + 1).padStart(2, '0')}</span>
        </div>
      </div>`;
    }).join('');
    graphicItems = $$('.graphic-item', grid);
    const imgs = graphicItems.map(el => ({ src: $('img', el).getAttribute('src'), alt: $('img', el).alt }));
    graphicItems.forEach((el, i) => el.addEventListener('click', () => openGlbGallery(imgs, i)));
  }

  // ---------- YOUTUBE MODAL ----------
  const ytModal = $('#ytModal'), ytIframe = $('#ytIframe'), ytTitle = $('#ytTitle'), ytOpenLink = $('#ytOpenLink');
  function openYtModal(id, title, vertical) {
    ytModal.classList.toggle('yt-modal--vertical', !!vertical);
    ytIframe.src = `https://www.youtube.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
    ytTitle.textContent = title || '';
    ytOpenLink.href = vertical ? `https://youtube.com/shorts/${id}` : `https://youtu.be/${id}`;
    ytModal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeYtModal() {
    if (!ytModal.classList.contains('open')) return;
    ytModal.classList.remove('open');
    document.body.style.overflow = '';
    setTimeout(() => { ytIframe.src = ''; }, 300);
  }
  $('#ytClose')?.addEventListener('click', closeYtModal);
  $('#ytBackdrop')?.addEventListener('click', closeYtModal);

  // ---------- IMAGE LIGHTBOX ----------
  const glb = $('#glb'), glbImg = $('#glbImg'), glbCounter = $('#glbCounter');
  const glbPrev = $('#glbPrev'), glbNext = $('#glbNext');
  let gallery = [], gIdx = 0, gCard = null;
  function showG() {
    const it = gallery[gIdx];
    glbImg.classList.add('swap');
    setTimeout(() => { glbImg.src = it.src; glbImg.alt = it.alt || ''; glbImg.classList.remove('swap'); }, 160);
    glbCounter.textContent = (gIdx + 1) + ' / ' + gallery.length;
    const multi = gallery.length > 1;
    glbPrev.style.visibility = glbNext.style.visibility = multi ? '' : 'hidden';
    if (gCard) {
      $$('.tl-strip-item', gCard).forEach((el, i) => el.classList.toggle('tl-active', i === gIdx));
      const main = $('.tl-main-thumb', gCard); if (main) main.src = it.src;
    }
  }
  function openGlbGallery(images, start, card) {
    gallery = images; gIdx = start || 0; gCard = card || null;
    showG();
    glb.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeGlb() {
    if (!glb.classList.contains('open')) return;
    glb.classList.remove('open');
    document.body.style.overflow = '';
  }
  glbPrev?.addEventListener('click', () => { gIdx = (gIdx - 1 + gallery.length) % gallery.length; showG(); });
  glbNext?.addEventListener('click', () => { gIdx = (gIdx + 1) % gallery.length; showG(); });
  $('#glbClose')?.addEventListener('click', closeGlb);
  $('#glbBackdrop')?.addEventListener('click', closeGlb);
  // swipe on touch
  let tx = 0;
  glb?.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  glb?.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 50 && gallery.length > 1) (dx < 0 ? glbNext : glbPrev).click();
  });

  // ---------- CERTIFICATE LIGHTBOX ----------
  const certLightbox = $('#certLightbox');
  const openCert = () => { certLightbox.classList.add('open'); document.body.style.overflow = 'hidden'; };
  const closeCert = () => { if (!certLightbox.classList.contains('open')) return; certLightbox.classList.remove('open'); document.body.style.overflow = ''; };
  $('#certFrame')?.addEventListener('click', openCert);
  $('#certClose')?.addEventListener('click', closeCert);
  $('#certBackdrop')?.addEventListener('click', closeCert);

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeCert(); closeGlb(); closeYtModal(); }
    if (glb.classList.contains('open')) {
      if (e.key === 'ArrowLeft') glbPrev.click();
      if (e.key === 'ArrowRight') glbNext.click();
    }
  });

  // ---------- TEXT SPLITTING ----------
  function splitLetters(el) {
    const text = el.textContent;
    el.setAttribute('aria-label', text);
    el.innerHTML = [...text].map((ch, i) => `<span class="char" aria-hidden="true" style="--c:${i}">${ch === ' ' ? '&nbsp;' : esc(ch)}</span>`).join('');
  }
  function splitWords(el) {
    // keeps <em> highlight intact
    const walk = (node) => {
      const out = [];
      node.childNodes.forEach(n => {
        if (n.nodeType === 3) {
          n.textContent.split(/(\s+)/).forEach(w => {
            if (!w) return;
            if (/^\s+$/.test(w)) out.push(document.createTextNode(' '));
            else { const s = document.createElement('span'); s.className = 'word'; s.innerHTML = `<span class="word-in">${esc(w)}</span>`; out.push(s); }
          });
        } else if (n.nodeType === 1) {
          const clone = n.cloneNode(false);
          walk(n).forEach(c => clone.appendChild(c));
          out.push(clone);
        }
      });
      return out;
    };
    const parts = walk(el);
    el.innerHTML = '';
    parts.forEach(p => el.appendChild(p));
    $$('.word', el).forEach((w, i) => w.style.setProperty('--w', i));
  }

  // ---------- PRELOADER ----------
  function runPreloader(done) {
    const pre = $('#preloader');
    let seen = false;
    try { seen = sessionStorage.getItem('bs_seen') === '1'; sessionStorage.setItem('bs_seen', '1'); } catch (e) {}
    if (!pre || reduceMotion) { pre && pre.remove(); document.body.classList.remove('is-loading'); done(); return; }
    const count = $('#preCount');
    const steps = seen ? ['1'] : ['3', '2', '1'];
    const stepMs = seen ? 380 : 480;
    let i = 0;
    count.textContent = steps[0];
    pre.classList.add('run');
    const tick = setInterval(() => {
      i++;
      if (i < steps.length) {
        count.textContent = steps[i];
        count.classList.remove('pop'); void count.offsetWidth; count.classList.add('pop');
      } else {
        clearInterval(tick);
        pre.classList.add('done');
        document.body.classList.remove('is-loading');
        done();
        setTimeout(() => pre.remove(), 1100);
      }
    }, stepMs);
  }

  // ---------- SCROLL REVEAL ----------
  function initReveal() {
    // position-based (IntersectionObserver ignores elements hidden by clip-path in some browsers)
    let pending = $$('[data-reveal]');
    const reveal = el => {
      const i = parseInt(el.style.getPropertyValue('--i'), 10) || 0;
      el.style.transitionDelay = ((i % 3) * 90) + 'ms';
      el.classList.add('visible');
      setTimeout(() => { el.style.transitionDelay = ''; el.classList.add('revealed'); }, 1400);
    };
    const check = () => {
      if (!pending.length) return;
      const limit = innerHeight * 0.9;
      pending = pending.filter(el => {
        if (el.offsetParent === null && getComputedStyle(el).position !== 'fixed') return true;
        const r = el.getBoundingClientRect();
        if (r.top < limit && r.bottom > 0) { reveal(el); return false; }
        if (r.bottom <= 0) { el.classList.add('visible', 'revealed'); return false; }
        return true;
      });
    };
    let ticking = false;
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; check(); }); } }, { passive: true });
    window.addEventListener('resize', check);
    check();

    const wordIO = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('words-in'); wordIO.unobserve(e.target); } });
    }, { threshold: 0.3 });
    $$('[data-words]').forEach(el => { splitWords(el); wordIO.observe(el); });

    // generic in-view hook for other animations
    const viewIO = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in-view'); viewIO.unobserve(e.target); } });
    }, { threshold: 0.2 });
    ['.skill-tag', '.highlight', '.workflow-step', '.contact-item'].forEach(sel => $$(sel).forEach((el, i) => el.style.transitionDelay = (i % 12) * 50 + 'ms'));
    $$('.section-label, .workflow-step, .skill-tag, .highlight, .contact-item').forEach(el => viewIO.observe(el));
  }

  // ---------- COUNTERS ----------
  function animateNumber(el, target, dur = 1600, suffix = '') {
    const start = performance.now();
    const step = now => {
      const t = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - t, 4);
      el.textContent = Math.round(target * eased) + suffix;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  function initCounters() {
    const stats = $('.hero-stats');
    if (!stats) return;
    const io = new IntersectionObserver(es => {
      if (es[0].isIntersecting) { $$('[data-target]', stats).forEach(el => animateNumber(el, +el.dataset.target)); io.disconnect(); }
    }, { threshold: 0.5 });
    io.observe(stats);
  }

  // ---------- SKILL BARS ----------
  function initSkills() {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const item = entry.target;
        const fill = $('.skill-fill', item), pct = $('.skill-pct', item);
        const w = +fill.dataset.width;
        fill.style.width = w + '%';
        if (pct) animateNumber(pct, w, 1300, '%');
        io.unobserve(item);
      });
    }, { threshold: 0.4 });
    $$('.skill-item').forEach((el, i) => { $('.skill-fill', el).style.transitionDelay = (i * 80) + 'ms'; io.observe(el); });
  }

  // ---------- TYPEWRITER ROLES ----------
  function initTyper() {
    const el = $('#roleTyper');
    if (!el) return;
    const roles = el.dataset.roles.split('|');
    if (reduceMotion) return;
    let r = 0, c = roles[0].length, deleting = true;
    const loop = () => {
      const word = roles[r];
      if (deleting) {
        c--;
        el.textContent = word.slice(0, c);
        if (c <= 0) { deleting = false; r = (r + 1) % roles.length; }
        setTimeout(loop, 45);
      } else {
        const next = roles[r];
        c++;
        el.textContent = next.slice(0, c);
        if (c >= next.length) { deleting = true; setTimeout(loop, 2000); }
        else setTimeout(loop, 85);
      }
    };
    setTimeout(loop, 2600);
  }

  // ---------- TIMECODE (24fps) ----------
  function initTimecode() {
    const el = $('#timecode');
    if (!el) return;
    const t0 = performance.now();
    const pad = n => String(n).padStart(2, '0');
    const tick = () => {
      const f = Math.floor((performance.now() - t0) / (1000 / 24));
      const fr = f % 24, s = Math.floor(f / 24) % 60, m = Math.floor(f / 1440) % 60, h = Math.floor(f / 86400);
      el.textContent = `${pad(h)}:${pad(m)}:${pad(s)}:${pad(fr)}`;
      setTimeout(tick, 1000 / 24);
    };
    tick();
  }

  // ---------- CURSOR + MAGNETIC + TILT ----------
  function initPointerFX() {
    const cursor = $('#cursor'), follower = $('#cursor-follower'), label = $('#cursorLabel');
    if (!finePointer) { cursor.remove(); follower.remove(); return; }
    document.body.classList.add('has-cursor');
    let mx = innerWidth / 2, my = innerHeight / 2, fx = mx, fy = my;
    document.addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      cursor.style.transform = `translate(${mx}px, ${my}px) translate(-50%,-50%)`;
    }, { passive: true });
    const loop = () => {
      fx = lerp(fx, mx, 0.16); fy = lerp(fy, my, 0.16);
      follower.style.transform = `translate(${fx}px, ${fy}px) translate(-50%,-50%)`;
      requestAnimationFrame(loop);
    };
    loop();
    document.addEventListener('mouseleave', () => document.body.classList.add('cursor-hidden'));
    document.addEventListener('mouseenter', () => document.body.classList.remove('cursor-hidden'));

    // hover states (delegated so newly rendered cards work)
    document.addEventListener('mouseover', e => {
      const lab = e.target.closest('[data-cursor]');
      const hov = e.target.closest('a, button, .tilt, .cert-frame, .skill-tag');
      follower.classList.toggle('is-label', !!lab);
      label.textContent = lab ? lab.dataset.cursor : '';
      document.body.classList.toggle('cursor-hover', !!hov && !lab);
    });
    document.addEventListener('mousedown', () => document.body.classList.add('cursor-down'));
    document.addEventListener('mouseup', () => document.body.classList.remove('cursor-down'));

    if (reduceMotion) return;

    // magnetic buttons
    document.addEventListener('mousemove', e => {
      $$('.magnetic').forEach(btn => {
        const r = btn.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const dx = e.clientX - cx, dy = e.clientY - cy;
        const dist = Math.hypot(dx, dy);
        const range = Math.max(r.width, r.height) * 0.9;
        if (dist < range) btn.style.transform = `translate(${dx * 0.28}px, ${dy * 0.35}px)`;
        else if (btn.style.transform) btn.style.transform = '';
      });
    }, { passive: true });

    // 3D tilt with glare
    document.addEventListener('mousemove', e => {
      const card = e.target.closest('.tilt');
      $$('.tilt.tilting').forEach(c => { if (c !== card) { c.classList.remove('tilting'); c.style.transform = ''; } });
      if (!card) return;
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      const max = card.classList.contains('project-card--wide') ? 4 : 7;
      card.classList.add('tilting');
      card.style.transform = `perspective(1000px) rotateX(${(0.5 - py) * max}deg) rotateY(${(px - 0.5) * max}deg) translateY(-6px)`;
      card.style.setProperty('--gx', (px * 100) + '%');
      card.style.setProperty('--gy', (py * 100) + '%');
    }, { passive: true });
  }

  // ---------- SCROLL-DRIVEN FX (one rAF loop) ----------
  function initScrollFX() {
    const nav = $('#nav'), bar = $('#scrollProgress'), ring = $('#ttRing'), toTop = $('#toTop');
    const ticker = $('#ticker');
    const sections = $$('section[id]');
    const navLinks = $$('.nav-links a');
    const hero = $('.hero');
    const avatar = $('#avatarFrame');
    const orbs = $$('.orb');
    const C = 2 * Math.PI * 21;
    if (ring) { ring.style.strokeDasharray = C; ring.style.strokeDashoffset = C; }

    // duplicate ticker content for seamless loop
    if (ticker) ticker.innerHTML += ticker.innerHTML;

    let lastY = scrollY, velocity = 0, tickerX = 0, mouseX = 0, mouseY = 0, pmx = 0, pmy = 0;
    if (finePointer) document.addEventListener('mousemove', e => { mouseX = e.clientX / innerWidth - 0.5; mouseY = e.clientY / innerHeight - 0.5; }, { passive: true });

    const frame = () => {
      const y = scrollY;
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? y / max : 0;
      const dy = y - lastY;
      velocity = lerp(velocity, dy, 0.1);

      bar.style.transform = `scaleX(${p})`;
      if (ring) ring.style.strokeDashoffset = C * (1 - p);
      toTop.classList.toggle('show', y > 600);

      nav.classList.toggle('scrolled', y > 50);
      if (Math.abs(dy) > 4) nav.classList.toggle('nav-hidden', dy > 0 && y > 400 && !document.body.classList.contains('menu-open'));

      // ticker: base speed + scroll velocity
      if (ticker && !reduceMotion) {
        const w = ticker.scrollWidth / 2;
        tickerX -= 0.6 + Math.min(Math.abs(velocity) * 0.35, 18);
        if (tickerX <= -w) tickerX += w;
        ticker.style.transform = `translate3d(${tickerX}px,0,0) skewX(${Math.max(-12, Math.min(12, -velocity * 0.4))}deg)`;
      }

      // hero parallax (scroll + mouse)
      if (!reduceMotion && hero && y < innerHeight * 1.2) {
        pmx = lerp(pmx, mouseX, 0.06); pmy = lerp(pmy, mouseY, 0.06);
        orbs.forEach(o => {
          const d = +o.dataset.depth || 20;
          o.style.translate = `${pmx * d}px ${pmy * d + y * d * 0.006}px`;
        });
        if (avatar) avatar.style.transform = `translate3d(${pmx * -18}px, ${pmy * -18 + y * 0.12}px, 0) rotateY(${pmx * 10}deg) rotateX(${-pmy * 10}deg)`;
        const hc = $('.hero-content');
        if (hc) { hc.style.transform = `translate3d(0, ${y * 0.18}px, 0)`; hc.style.opacity = Math.max(0, 1 - y / (innerHeight * 0.85)); }
      }

      // big background word in promos
      const pw = $('.promos-word');
      if (pw && !reduceMotion) {
        const r = pw.parentElement.getBoundingClientRect();
        pw.style.transform = `translate3d(${(r.top / innerHeight) * 180}px,0,0)`;
      }

      lastY = y;
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);

    // active nav link
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => io.observe(s));
  }

  // ---------- MENU ----------
  function initMenu() {
    const hamburger = $('#hamburger'), menu = $('#mobileMenu');
    const set = open => {
      document.body.classList.toggle('menu-open', open);
      menu.classList.toggle('open', open);
      hamburger.classList.toggle('open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    };
    hamburger.addEventListener('click', () => set(!menu.classList.contains('open')));
    $$('.mobile-link').forEach(l => l.addEventListener('click', () => set(false)));
    $$('.mobile-link').forEach((l, i) => l.style.setProperty('--m', i));
  }

  // ---------- SMOOTH ANCHORS ----------
  function initAnchors() {
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute('href');
      const target = id.length > 1 && document.querySelector(id);
      if (target) { e.preventDefault(); target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' }); }
    });
  }

  // ---------- TESTIMONIALS ----------
  function initTestimonials() {
    const cards = $$('.testimonial-card'), dots = $$('.t-dot');
    if (!cards.length) return;
    let cur = 0;
    const show = i => {
      cards[cur].classList.remove('active'); cards[cur].classList.add('leaving');
      const prev = cards[cur]; setTimeout(() => prev.classList.remove('leaving'), 600);
      dots.forEach(d => d.classList.remove('active'));
      cur = i; cards[cur].classList.add('active'); dots[cur]?.classList.add('active');
    };
    cards[0].classList.add('active');
    dots.forEach((d, i) => d.addEventListener('click', () => { if (i !== cur) show(i); }));
    let auto = setInterval(() => show((cur + 1) % cards.length), 5000);
    const sec = $('.testimonials');
    sec?.addEventListener('mouseenter', () => clearInterval(auto));
    sec?.addEventListener('mouseleave', () => { clearInterval(auto); auto = setInterval(() => show((cur + 1) % cards.length), 5000); });
  }

  // ---------- CONTACT FORM (really sends now) ----------
  function initForm() {
    const form = $('#contactForm');
    if (!form) return;
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const btn = $('button[type="submit"]', form);
      const fd = new FormData(form);
      const name = `${fd.get('fname') || ''} ${fd.get('lname') || ''}`.trim();
      const success = (msg) => {
        form.parentElement.innerHTML = `
          <div class="form-success">
            <div class="check-circle"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
            <h3>${msg}</h3>
            <p>Thanks for reaching out${name ? ', ' + esc(fd.get('fname')) : ''}. Baslel will get back to you soon.</p>
          </div>`;
      };
      if (DATA.formspreeId) {
        btn.disabled = true; btn.innerHTML = '<span>Sending...</span>';
        try {
          const res = await fetch(`https://formspree.io/f/${DATA.formspreeId}`, { method: 'POST', body: fd, headers: { Accept: 'application/json' } });
          if (res.ok) return success('Message Sent!');
          throw new Error('failed');
        } catch (err) {
          btn.disabled = false; btn.innerHTML = '<span>Could not send — try again or use WhatsApp</span>';
          return;
        }
      }
      // No form service set up: open the visitor's email app with everything filled in
      const subject = `New project inquiry${fd.get('service') ? ' — ' + fd.get('service') : ''}`;
      const body = `Name: ${name}\nEmail: ${fd.get('email')}\nService: ${fd.get('service') || '-'}\n\n${fd.get('message')}`;
      window.location.href = `mailto:${DATA.email || 'baslelshimels@gmail.com'}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      setTimeout(() => success('Almost done — press Send in your email app'), 600);
    });
  }

  // ---------- HERO INTRO ----------
  function initHeroText() { $$('[data-split]').forEach(splitLetters); }
  function playIntro() { document.body.classList.add('intro'); }

  // ---------- BOOT ----------
  document.addEventListener('DOMContentLoaded', async () => {
    const yr = $('#year'); if (yr) yr.textContent = new Date().getFullYear();
    initHeroText();

    // render content from works.js (+ Google Sheet if configured)
    const sheet = await loadSheetWorks();
    const sheetPromos = sheet.filter(w => w.promo);
    const sheetWorks = sheet.filter(w => !w.promo);
    renderPromos([...sheetPromos, ...(DATA.promos || [])]);
    renderWorks([...sheetWorks, ...(DATA.works || [])]);
    renderGraphics(DATA.graphics || []);

    initMenu();
    initAnchors();
    initPointerFX();
    initScrollFX();
    initSkills();
    initTestimonials();
    initForm();
    initTimecode();

    runPreloader(() => {
      playIntro();
      initReveal();
      initCounters();
      initTyper();
    });
  });
})();
