/* ==========================================================================
   /sports · Native-Theme Controller + Scroll Choreography
   Depends on: window.sportsData (js/sports-data.js)
   ========================================================================== */
(function () {
  'use strict';

  var BASE = document.documentElement.getAttribute('data-base') || '';
  var data = window.sportsData;
  var pane = document.getElementById('sportsPane');
  if (!pane || !data) return;

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  function esc(val) {
    var d = document.createElement('div');
    d.textContent = val == null ? '' : String(val);
    return d.innerHTML;
  }

  function assetUrl(path) {
    var raw = String(path || '').trim();
    if (!raw) return '';
    return /^(https?:|data:|blob:)/.test(raw) ? raw : BASE + raw.replace(/^\//, '');
  }

  /* ---------- Lightbox ---------- */
  var lb = $('#lightbox');
  var lbItems = [];
  var lbIdx = 0;
  var lbLastFocus = null;

  function lbRender() {
    if (!lb || !lbItems.length) return;
    var item = lbItems[lbIdx];
    $('img', lb).src = assetUrl(item.src);
    $('img', lb).alt = item.alt || item.caption || '';
    var counter = lbItems.length > 1 ? '  ·  ' + (lbIdx + 1) + ' / ' + lbItems.length : '';
    $('p', lb).textContent = (item.caption || '') + counter;
    $('.lb-prev', lb).hidden = lbItems.length < 2;
    $('.lb-next', lb).hidden = lbItems.length < 2;
  }

  function lbOpen(index) {
    if (!lb || !lbItems.length) return;
    lbLastFocus = document.activeElement;
    lbIdx = Math.max(0, Math.min(lbItems.length - 1, index));
    lbRender();
    lb.hidden = false;
    $('.lb-x', lb).focus();
  }

  function lbClose() {
    if (!lb || lb.hidden) return;
    lb.hidden = true;
    if (lbLastFocus && lbLastFocus.focus) lbLastFocus.focus();
  }

  if (lb) {
    $('.lb-x', lb).addEventListener('click', lbClose);
    $('.lb-prev', lb).addEventListener('click', function () {
      lbIdx = (lbIdx - 1 + lbItems.length) % lbItems.length;
      lbRender();
    });
    $('.lb-next', lb).addEventListener('click', function () {
      lbIdx = (lbIdx + 1) % lbItems.length;
      lbRender();
    });
    lb.addEventListener('click', function (e) {
      if (e.target === lb) lbClose();
    });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') lbClose();
      if (e.key === 'ArrowLeft') $('.lb-prev', lb).click();
      if (e.key === 'ArrowRight') $('.lb-next', lb).click();
    });
  }

  /* ---------- Overview & Hero Sketch ---------- */
  if (data.eyebrow) $('#spEyebrow').textContent = data.eyebrow;
  if (data.title) $('#spTitle').textContent = data.title;
  if (data.subtitle) $('#spSubtitle').textContent = data.subtitle;

  var summaryEl = $('#spSummary');
  if (summaryEl && Array.isArray(data.summary)) {
    summaryEl.innerHTML = data.summary.map(function (item) {
      return (
        '<div class="sp-summary-item">' +
          '<dt>' + esc(item.label) + '</dt>' +
          '<dd>' + esc(item.value) + '</dd>' +
        '</div>'
      );
    }).join('');
  }

  var heroFig = $('#spHeroFigure');
  var tabChip = null;
  if (data.hero && data.hero.sketchSrc && heroFig) {
    var heroUrl = assetUrl(data.hero.sketchSrc);
    var heroLbIdx = lbItems.length;
    lbItems.push({
      src: data.hero.sketchSrc,
      alt: data.hero.alt,
      caption: data.hero.caption || data.title || 'Sports'
    });

    heroFig.innerHTML =
      '<button type="button" class="sp-hero-btn" aria-label="View sketch: ' + esc(data.hero.caption || 'Portrait') + '">' +
        '<img class="sp-sketch-img" src="' + esc(heroUrl) + '" alt="' + esc(data.hero.alt || 'Hero pen sketch') + '" fetchpriority="high" decoding="async" />' +
      '</button>' +
      (data.hero.caption ? '<figcaption>' + esc(data.hero.caption) + '</figcaption>' : '');

    $('.sp-hero-btn', heroFig).addEventListener('click', function () { lbOpen(heroLbIdx); });

    /* Docked mini-hero chip in the sticky tabbar (glides in once hero scrolls past) */
    var tabMeta = $('#tabMeta');
    if (tabMeta) {
      tabChip = document.createElement('button');
      tabChip.type = 'button';
      tabChip.className = 'sp-tab-chip';
      tabChip.setAttribute('aria-label', 'Back to top of Sports');
      tabChip.innerHTML =
        '<span class="sp-tab-chip-thumb"><img class="sp-sketch-img" src="' + esc(heroUrl) + '" alt="" aria-hidden="true" /></span>' +
        '<span class="sp-tab-chip-label">Top ↑</span>';
      tabChip.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      });
      tabMeta.appendChild(tabChip);
    }
  }

  /* ---------- Gallery ---------- */
  var galleryNote = $('#spGalleryNote');
  if (galleryNote && data.galleryNote) galleryNote.textContent = data.galleryNote;

  var galleryEl = $('#spGallery');
  var gallery = Array.isArray(data.gallery) ? data.gallery : [];
  var wideImgs = [];
  var revealPlates = [];

  if (galleryEl) {
    gallery.forEach(function (item) {
      var url = assetUrl(item.sketchSrc);
      if (!url) return;
      var lbIndex = lbItems.length;
      lbItems.push({
        src: item.sketchSrc,
        alt: item.alt,
        caption: [item.meta, item.caption].filter(Boolean).join('  ·  ')
      });

      var layoutClass = item.layout === 'wide' ? ' is-wide' : item.layout === 'third' ? ' is-third' : '';
      var fig = document.createElement('figure');
      fig.className = 'sk-plate' + layoutClass;
      fig.setAttribute('data-plate-id', item.id || '');
      fig.style.setProperty('--sk-ratio', item.aspectRatio || (item.layout === 'wide' ? '16 / 9' : '4 / 3'));
      fig.style.setProperty('--sk-pos', item.objectPosition || '50% 45%');

      fig.innerHTML =
        '<button type="button" class="sk-frame" aria-label="View sketch: ' + esc(item.caption || item.meta || 'sketch') + '">' +
          '<img class="sp-sketch-img" src="' + esc(url) + '" alt="' + esc(item.alt || item.caption || 'Pen sketch') + '" loading="lazy" decoding="async" />' +
        '</button>' +
        '<figcaption class="sk-meta">' +
          '<p class="sk-caption">' + esc(item.caption || '') + '</p>' +
          (item.meta ? '<span class="sk-date">' + esc(item.meta) + '</span>' : '') +
        '</figcaption>';

      $('.sk-frame', fig).addEventListener('click', function () { lbOpen(lbIndex); });
      galleryEl.appendChild(fig);

      if (!reduceMotion) {
        fig.classList.add('sp-reveal');
        revealPlates.push(fig);
        if (item.layout === 'wide') {
          wideImgs.push({ frame: $('.sk-frame', fig), img: $('img', fig) });
        }
      }
    });
  }

  /* ---------- Background Timeline ---------- */
  var bgEl = $('#spBackground');
  var bgItems = Array.isArray(data.background) ? data.background : [];
  if (bgEl) {
    bgEl.innerHTML = bgItems.map(function (b) {
      return (
        '<li>' +
          '<p class="mono k">' + esc(b.years) + (b.place ? ' · ' + esc(b.place) : '') + '</p>' +
          '<h3>' + esc(b.title) + '</h3>' +
          (b.text ? '<p>' + esc(b.text) + '</p>' : '') +
        '</li>'
      );
    }).join('');
  }

  /* ---------- Participation Table ---------- */
  var partEl = $('#spParticipation');
  var rows = Array.isArray(data.participation) ? data.participation.slice() : [];
  rows.sort(function (a, b) {
    return String(b.year || '').localeCompare(String(a.year || ''));
  });

  if (partEl) {
    partEl.innerHTML =
      '<table class="ledger">' +
        '<thead><tr><th>Year</th><th>Event</th><th>Result</th><th>Team</th></tr></thead>' +
        '<tbody>' +
          rows.map(function (r) {
            return (
              '<tr>' +
                '<td>' + esc(r.year) + '</td>' +
                '<td>' + esc(r.event) + (r.level ? '<br><span class="mono k">' + esc(r.level) + '</span>' : '') + '</td>' +
                '<td>' + (r.outcome ? '<span class="sp-outcome">' + esc(r.outcome) + '</span>' : '') + '</td>' +
                '<td data-label="Team">' + esc(r.team || '') + '</td>' +
              '</tr>'
            );
          }).join('') +
        '</tbody>' +
      '</table>';
  }

  /* ---------- Scroll Choreography (Hero glide + Docked chip + Progress + Parallax) ---------- */
  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  var heroSection = $('#sport-top');
  var tick = false;

  function revealVisiblePlates() {
    if (!revealPlates.length) return;
    var cutoff = window.innerHeight * 0.96;
    for (var i = revealPlates.length - 1; i >= 0; i--) {
      if (revealPlates[i].getBoundingClientRect().top <= cutoff) {
        revealPlates[i].classList.add('in');
        revealPlates.splice(i, 1);
      }
    }
  }

  function updateScrollEffects() {
    var scrollY = window.scrollY || 0;
    var maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    var docProgress = clamp(scrollY / maxScroll, 0, 1);
    pane.style.setProperty('--sp-progress', docProgress.toFixed(4));

    if (tabChip && heroSection) {
      var heroBottom = heroSection.getBoundingClientRect().bottom;
      tabChip.classList.toggle('is-visible', scrollY > 220 && heroBottom < 110);
    }

    if (reduceMotion) return;

    // Hero sketch glides smoothly downward & recedes gently on desktop scroll
    if (heroFig && window.innerWidth > 820) {
      var p = clamp(scrollY / 360, 0, 1);
      heroFig.style.setProperty('--hero-y', (p * 52).toFixed(1) + 'px');
      heroFig.style.setProperty('--hero-scale', (1 - p * 0.09).toFixed(3));
      heroFig.style.setProperty('--hero-opacity', (1 - p * 0.65).toFixed(3));
    } else if (heroFig) {
      heroFig.style.setProperty('--hero-y', '0px');
      heroFig.style.setProperty('--hero-scale', '1');
      heroFig.style.setProperty('--hero-opacity', '1');
    }

    // Subtle inner parallax on wide 16:9 gallery sketches on desktop
    if (window.innerWidth > 820 && wideImgs.length) {
      var vh = window.innerHeight;
      wideImgs.forEach(function (pair) {
        var r = pair.frame.getBoundingClientRect();
        var center = (r.top + r.height * 0.5) / vh; // ~0 top, ~1 bottom
        var offset = clamp((0.5 - center) * 10, -5, 5);
        pair.img.style.setProperty('--parallax-y', offset.toFixed(1) + 'px');
      });
    }

    revealVisiblePlates();
  }

  function onScroll() {
    if (tick) return;
    tick = true;
    requestAnimationFrame(function () {
      tick = false;
      updateScrollEffects();
    });
  }

  if (!reduceMotion && 'IntersectionObserver' in window && revealPlates.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -4% 0px', threshold: 0.04 });
    revealPlates.forEach(function (el) { io.observe(el); });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  updateScrollEffects();
})();
