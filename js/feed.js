/* Updates feed and sports profile.
   Content lives in content/updates.json and content/sports.json and is edited
   with Pages CMS (see .pages.yml), so no code changes are needed to post. */
(function () {
  'use strict';
  var BASE = document.documentElement.getAttribute('data-base') || '';
  var $ = function (s, c) { return (c || document).querySelector(s); };

  function esc(t) { var d = document.createElement('div'); d.textContent = t == null ? '' : String(t); return d.innerHTML; }
  function asset(p) { return /^https?:/.test(p) ? p : BASE + String(p || '').replace(/^\//, ''); }
  function photosOf(x) { return (Array.isArray(x) ? x : x ? [x] : []).filter(Boolean); }
  function getJSON(path, fallback) {
    return fetch(BASE + path, { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : fallback; })
      .catch(function () { return fallback; });
  }
  function fmtDate(s) {
    var d = new Date(s);
    if (isNaN(d)) return esc(s || '');
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  /* ---------- lightbox ---------- */
  var lb = $('#lightbox'), lbList = [], lbIdx = 0, lbLast = null;
  function lbShow() {
    var it = lbList[lbIdx];
    $('img', lb).src = asset(it.src); $('img', lb).alt = it.caption || '';
    $('p', lb).textContent = it.caption ? it.caption + (lbList.length > 1 ? '  ·  ' + (lbIdx + 1) + ' / ' + lbList.length : '') : (lbList.length > 1 ? (lbIdx + 1) + ' / ' + lbList.length : '');
    $('.lb-prev', lb).hidden = $('.lb-next', lb).hidden = lbList.length < 2;
  }
  function lbOpen(list, i) { lbLast = document.activeElement; lbList = list; lbIdx = i || 0; lbShow(); lb.hidden = false; $('.lb-x', lb).focus(); }
  function lbClose() { lb.hidden = true; if (lbLast) lbLast.focus(); }
  if (lb) {
    $('.lb-x', lb).addEventListener('click', lbClose);
    $('.lb-prev', lb).addEventListener('click', function () { lbIdx = (lbIdx - 1 + lbList.length) % lbList.length; lbShow(); });
    $('.lb-next', lb).addEventListener('click', function () { lbIdx = (lbIdx + 1) % lbList.length; lbShow(); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lbClose(); });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') lbClose();
      if (e.key === 'ArrowLeft') $('.lb-prev', lb).click();
      if (e.key === 'ArrowRight') $('.lb-next', lb).click();
    });
  }
  function photoCard(photos, caption) {
    if (!photos.length) return '';
    return '<div class="post-photos" tabindex="0" role="button" aria-label="View photos">' +
      '<img src="' + esc(asset(photos[0])) + '" alt="' + esc(caption) + '" loading="lazy">' +
      (photos.length > 1 ? '<span class="count">1 / ' + photos.length + '</span>' : '') + '</div>';
  }
  function wirePhotos(el, photos, caption) {
    var box = $('.post-photos', el);
    if (!box) return;
    var list = photos.map(function (p) { return { src: p, caption: caption }; });
    box.addEventListener('click', function () { lbOpen(list, 0); });
    box.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lbOpen(list, 0); } });
  }

  /* ---------- updates feed ---------- */
  var feed = $('#feedList');
  if (feed) {
    getJSON('content/updates.json', []).then(function (posts) {
      posts = (Array.isArray(posts) ? posts : []).filter(function (p) { return p && (p.title || p.text); });
      posts.sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')); });
      if (!posts.length) {
        feed.outerHTML = '<div class="empty">No updates yet. The first photos and notes will appear here.</div>';
        return;
      }
      var tags = ['All'];
      posts.forEach(function (p) { if (p.tag && tags.indexOf(p.tag) < 0) tags.push(p.tag); });
      var filters = $('#feedFilters');
      function render(tag) {
        feed.innerHTML = '';
        posts.filter(function (p) { return tag === 'All' || p.tag === tag; }).forEach(function (p) {
          var photos = photosOf(p.photos);
          var el = document.createElement('article');
          el.className = 'post';
          el.innerHTML = photoCard(photos, p.title) +
            '<div class="post-body"><p class="post-meta"><span>' + fmtDate(p.date) + '</span>' +
            (p.place ? '<span>· ' + esc(p.place) + '</span>' : '') +
            (p.tag ? '<span class="tag">#' + esc(String(p.tag).toLowerCase()) + '</span>' : '') + '</p>' +
            '<h3>' + esc(p.title) + '</h3>' + (p.text ? '<p>' + esc(p.text) + '</p>' : '') +
            (p.link ? '<p class="mono" style="margin-top:8px;font-size:12px"><a href="' + esc(p.link) + '" target="_blank" rel="noopener">link ↗</a></p>' : '') +
            '</div>';
          wirePhotos(el, photos, p.title);
          feed.appendChild(el);
        });
      }
      if (tags.length > 2) {
        filters.hidden = false;
        tags.forEach(function (t, i) {
          var b = document.createElement('button');
          b.type = 'button'; b.textContent = t; b.setAttribute('aria-pressed', String(i === 0));
          b.addEventListener('click', function () {
            Array.prototype.forEach.call(filters.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); });
            render(t);
          });
          filters.appendChild(b);
        });
      }
      render('All');
    });
  }

  /* ---------- sports profile ---------- */
  if ($('#sportJourney')) {
    getJSON('content/sports.json', {}).then(function (d) {
      d = d || {};
      var intro = $('#sportIntro');
      var sports = (d.sports || []).filter(Boolean);
      intro.innerHTML = d.intro ? esc(d.intro) : 'Sport has been part of my life alongside academics. This page is being filled in: my journey from school to university, the tournaments I have played and the results.';
      if (sports.length) intro.innerHTML += '<br><span class="mono" style="font-size:12px;color:var(--accent)">' + sports.map(esc).join(' · ') + '</span>';

      var stats = (d.stats || []).filter(function (s) { return s && s.value; });
      $('#sportStats').innerHTML = stats.map(function (s) { return '<div class="stat"><b>' + esc(s.value) + '</b><span>' + esc(s.label) + '</span></div>'; }).join('');

      var journey = (d.journey || []).filter(function (j) { return j && (j.team || j.text || j.level); });
      $('#sportJourney').outerHTML = journey.length
        ? '<ol class="timeline">' + journey.map(function (j) {
            return '<li><p class="mono k">' + esc(j.years) + (j.level ? ' · ' + esc(j.level) : '') + '</p><h3>' + esc(j.team) + '</h3>' + (j.text ? '<p>' + esc(j.text) + '</p>' : '') + '</li>';
          }).join('') + '</ol>'
        : '<div class="empty">Coming soon: school, district and state levels through to the university team.</div>';

      var tours = (d.tournaments || []).filter(function (t) { return t && t.name; });
      tours.sort(function (a, b) { return String(b.year || '').localeCompare(String(a.year || '')); });
      function cls(r) { r = String(r || '').toLowerCase(); return r.indexOf('winner') === 0 ? 'won' : r.indexOf('runner') === 0 ? 'runner' : 'other'; }
      $('#sportTournaments').innerHTML = tours.length
        ? '<table class="ledger"><thead><tr><th>Year</th><th>Tournament</th><th>Result</th><th>Played for</th></tr></thead><tbody>' +
          tours.map(function (t) {
            return '<tr><td>' + esc(t.year) + '</td><td>' + esc(t.name) + (t.level ? '<br><span class="mono k">' + esc(t.level) + '</span>' : '') + '</td><td>' +
              (t.result ? '<span class="result ' + cls(t.result) + '">' + esc(t.result) + '</span>' : '') + '</td><td data-label="Played for">' + esc(t.role) + '</td></tr>';
          }).join('') + '</tbody></table>'
        : '<div class="empty">Coming soon: tournaments and results.</div>';

      var details = d.photoDetails || {};
      var hero = d.heroPhoto && d.heroPhoto.src ? d.heroPhoto : null;
      var photos = photosOf(d.photos);
      var lbItems = [];
      if (hero) {
        lbItems.push({
          src: hero.src,
          caption: (hero.title || '') + (hero.meta ? '  ·  ' + hero.meta : '')
        });
      }
      var galleryItems = photos.map(function (p) {
        var src = typeof p === 'string' ? p : (p && p.src ? p.src : '');
        var info = (typeof p === 'object' && p) ? p : (details[src] || {});
        var title = info.title || info.caption || '';
        var meta = info.meta || '';
        var cap = title && meta ? title + '  ·  ' + meta : (title || meta || '');
        return {
          src: src,
          title: title,
          meta: meta,
          alt: info.alt || title || 'Sports photo',
          wide: Boolean(info.wide),
          ratio: info.ratio || '',
          pos: info.pos || '50% 35%',
          caption: cap
        };
      }).filter(function (it) { return Boolean(it.src); });
      galleryItems.forEach(function (it) { lbItems.push({ src: it.src, caption: it.caption }); });

      var heroEl = $('#sportHeroPhoto');
      if (hero && heroEl) {
        heroEl.hidden = false;
        heroEl.innerHTML =
          '<button type="button" class="sport-hero-btn" aria-label="View photo: ' + esc(hero.title || 'Sports highlight') + '">' +
            '<img src="' + esc(asset(hero.src)) + '" alt="' + esc(hero.alt || hero.title || 'Sports photo') + '" fetchpriority="high" />' +
          '</button>' +
          ((hero.meta || hero.title)
            ? '<figcaption>' + (hero.meta ? '<span class="mono">' + esc(hero.meta) + '</span>' : '') + esc(hero.title || '') + '</figcaption>'
            : '');
        $('.sport-hero-btn', heroEl).addEventListener('click', function () { lbOpen(lbItems, 0); });
      }

      var grid = $('#sportPhotos');
      if (!galleryItems.length) { grid.outerHTML = '<div class="empty">Photos coming soon.</div>'; return; }
      var lbOffset = hero ? 1 : 0;
      galleryItems.forEach(function (it, i) {
        var el = document.createElement('figure');
        el.className = 'sport-card' + (it.wide ? ' wide' : '');
        var styleAttr = it.ratio ? ' style="aspect-ratio:' + esc(it.ratio) + '"' : '';
        el.innerHTML =
          '<button type="button" class="sport-card-media"' + styleAttr + ' aria-label="View photo: ' + esc(it.title || 'Sports photo') + '">' +
            '<img src="' + esc(asset(it.src)) + '" alt="' + esc(it.alt) + '" loading="lazy" style="object-position:' + esc(it.pos) + '" />' +
          '</button>' +
          ((it.meta || it.title)
            ? '<figcaption>' +
                (it.meta ? '<p class="sport-card-meta mono">' + esc(it.meta) + '</p>' : '') +
                (it.title ? '<p class="sport-card-title">' + esc(it.title) + '</p>' : '') +
              '</figcaption>'
            : '');
        $('.sport-card-media', el).addEventListener('click', function () { lbOpen(lbItems, lbOffset + i); });
        grid.appendChild(el);
      });
    });
  }
})();
