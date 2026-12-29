/* Md Hassan · portfolio interactions
   theme · mobile menu · scroll spy · command palette · keyboard shortcuts · diagram · contact form */
(function () {
  'use strict';

  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Pages in sub-folders (e.g. /photonics/) set data-base="../" on <html>.
  var BASE = document.documentElement.getAttribute('data-base') || '';
  var EMAIL = 'mhassan26@iitk.ac.in';

  /* ---------- profile: the research (CS) and photonics pages never link to each other.
     Shared pages (updates, sports) show only the profile the visitor came from. ---------- */
  var PROFILE = root.getAttribute('data-profile');
  try {
    if (PROFILE) localStorage.setItem('profile', PROFILE);
    else PROFILE = localStorage.getItem('profile') || 'research';
  } catch (e) { PROFILE = PROFILE || 'research'; }
  var HOME = PROFILE === 'photonics' ? 'photonics/' : '';
  $$('a[data-profile]').forEach(function (a) { a.hidden = a.getAttribute('data-profile') !== PROFILE; });
  $$('[data-home]').forEach(function (a) { a.setAttribute('href', BASE + HOME + (a.getAttribute('data-hash') ? '#' + a.getAttribute('data-hash') : '')); });

  /* ---------- theme ---------- */
  function setTheme(t) {
    root.setAttribute('data-theme', t);
    localStorage.setItem('theme', t);
    var meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'dark' ? '#171c1a' : '#f7f5ef');
  }
  function toggleTheme() { setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'); }
  $('#themeBtn').addEventListener('click', toggleTheme);

  /* ---------- mobile menu ---------- */
  var sidebar = $('#sidebar');
  var menuBtn = $('#menuBtn');
  function closeMenu() { sidebar.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }
  menuBtn.addEventListener('click', function () {
    var open = sidebar.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  $$('.tree a').forEach(function (a) { a.addEventListener('click', closeMenu); });

  /* ---------- scroll spy + gentle reveal ---------- */
  var sections = $$('main [data-file]');
  var tabName = $('#tabName');
  var links = $$('.tree a[href^="#"]');
  var activeId = null;
  function setActive(id, file) {
    if (id === activeId) return;
    activeId = id;
    if (tabName) tabName.textContent = file;
    links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + id); });
  }
  var revealEls = (!reduceMotion && 'IntersectionObserver' in window) ? $$('.block, .case') : [];
  if (revealEls.length) {
    revealEls.forEach(function (el) { el.classList.add('reveal'); });
  }
  function syncScroll() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.round((window.scrollY / max) * 100) : 0;
    pos.textContent = Math.max(0, Math.min(100, p)) + '%';

    // Reveal any element already at or above the viewport (handles fast jumps).
    if (revealEls.length) {
      var cutoff = window.innerHeight * 0.96;
      for (var r = revealEls.length - 1; r >= 0; r--) {
        if (revealEls[r].getBoundingClientRect().top <= cutoff) {
          revealEls[r].classList.add('in');
          revealEls.splice(r, 1);
        }
      }
    }

    // Active section based on scroll position + bottom-of-page fallback.
    if (!sections.length) return;
    if (window.scrollY < 60) {
      setActive(sections[0].id, sections[0].getAttribute('data-file'));
      return;
    }
    if (max > 0 && window.scrollY >= max - 4) {
      var last = sections[sections.length - 1];
      setActive(last.id, last.getAttribute('data-file'));
      return;
    }
    var marker = Math.max(120, window.innerHeight * 0.35);
    var cur = sections[0];
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].getBoundingClientRect().top <= marker) cur = sections[i];
    }
    setActive(cur.id, cur.getAttribute('data-file'));
  }

  var pos = $('#scrollPos');
  var scrollTick = false;
  function onScroll() {
    if (scrollTick) return;
    scrollTick = true;
    requestAnimationFrame(function () { scrollTick = false; syncScroll(); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  window.addEventListener('hashchange', function () { setTimeout(syncScroll, 60); });
  syncScroll();

  /* ---------- command palette ---------- */
  var palette = $('#palette');
  var input = $('#paletteInput');
  var list = $('#paletteList');
  var out = $('#paletteOut');
  var selected = 0;
  var lastFocus = null;

  function go(id) { return function () { closePalette(); var el = document.getElementById(id); if (!el) { window.location.href = BASE + HOME + '#' + id; return; } el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' }); history.replaceState(null, '', '#' + id); }; }
  function page(path) { return function () { closePalette(); window.location.href = BASE + path; }; }
  function say(text) { return function () { out.textContent = text; input.value = ''; render(); input.focus(); }; }

  var commands = [
    { label: 'readme', hint: 'top of page', run: go('readme') },
    { label: 'now', hint: 'what I\'m doing', run: go('now') },
    { label: 'about', hint: 'background', run: go('about') },
    { label: 'research interests', hint: 'g r', run: go('research') },
    { label: 'publications', hint: 'paper under review', run: go('publications') },
    { label: 'case studies', hint: 'g p', run: go('projects') },
    { label: 'case: TeachCheck', hint: 'video generation research', run: go('teachcheck') },
    { label: 'case: VPN traffic detection', hint: 'project', run: go('vpn') },
    { label: 'case: intrusion detection', hint: 'project', run: go('ids') },
    { label: 'case: phishing detection', hint: 'project', run: go('phishing') },
    { label: 'more projects', hint: 'M-ACT, Learn2Play…', run: go('more-projects') },
    { label: 'experience', hint: 'g e', run: go('experience') },
    { label: 'qualifications', hint: 'GATE, UGC NET', run: go('qualifications') },
    { label: 'education', hint: 'IIT Kanpur, MANUU', run: go('education') },
    { label: 'toolbox', hint: 'languages & tools', run: go('toolbox') },
    { label: 'contact', hint: 'g c', run: go('contact') },
    { label: 'page: home', hint: 'main profile page', run: page(HOME) },
    { label: 'page: updates', hint: 'photos & news', run: page('updates/') },
    { label: 'page: sports', hint: 'cricket, table tennis & more', run: page('sports/') },
    { label: 'copy email', hint: EMAIL, run: function () {
        var done = say('copied ' + EMAIL + ' to clipboard');
        if (navigator.clipboard) navigator.clipboard.writeText(EMAIL).then(done, say(EMAIL));
        else say(EMAIL)();
      } },
    { label: 'github', hint: 'MohdHassaan12', run: function () { closePalette(); window.open('https://github.com/MohdHassaan12', '_blank', 'noopener'); } },
    { label: 'linkedin', hint: '12mdhassan', run: function () { closePalette(); window.open('https://www.linkedin.com/in/12mdhassan', '_blank', 'noopener'); } },
    { label: 'toggle theme', hint: 't', run: function () { toggleTheme(); say('theme → ' + root.getAttribute('data-theme'))(); } },
    { label: 'whoami', hint: '', run: say('md hassan · m.tech @ iit kanpur · computer vision, generative AI, photonics') },
    { label: 'help', hint: 'shortcuts', run: say('/ or ⌘K  open this palette\ng then r/p/e/c  research, projects, experience, contact\nt  toggle theme\nesc  close') }
  ];
  // These two case studies are only on the research page.
  if (PROFILE === 'photonics') commands = commands.filter(function (c) { return !/intrusion|phishing/.test(c.label); });
  // Hidden commands: only match when typed in full.
  var hidden = [
    { label: 'sudo hire hassan', run: say('permission granted. next step: ' + EMAIL) },
    { label: 'ls', run: say('profile/  updates/  sports/') },
    { label: 'exit', run: function () { closePalette(); } }
  ];

  function matches(q) {
    q = q.trim().toLowerCase();
    if (!q) return commands;
    var exact = hidden.filter(function (c) { return c.label === q; });
    var words = q.split(/\s+/);
    var found = commands.filter(function (c) {
      var hay = (c.label + ' ' + c.hint).toLowerCase();
      return words.every(function (w) { return hay.indexOf(w) !== -1; });
    });
    return exact.concat(found);
  }

  var current = commands;
  function render() {
    current = matches(input.value);
    if (selected >= current.length) selected = 0;
    list.innerHTML = '';
    if (!current.length) {
      var li = document.createElement('li');
      li.innerHTML = '<span>no match. try “help”</span><span></span>';
      list.appendChild(li);
      return;
    }
    current.forEach(function (c, i) {
      var li = document.createElement('li');
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', String(i === selected));
      var a = document.createElement('span'); a.textContent = c.label;
      var b = document.createElement('span'); b.textContent = c.hint || '';
      li.appendChild(a); li.appendChild(b);
      li.addEventListener('mousemove', function () { if (selected !== i) { selected = i; mark(); } });
      li.addEventListener('click', function () { c.run(); });
      list.appendChild(li);
    });
  }
  function mark() {
    $$('li', list).forEach(function (li, i) { li.setAttribute('aria-selected', String(i === selected)); });
    var el = list.children[selected];
    if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
  }
  function openPalette() {
    lastFocus = document.activeElement;
    palette.hidden = false;
    input.value = ''; out.textContent = ''; selected = 0;
    render();
    input.focus();
  }
  function closePalette() {
    palette.hidden = true;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  $('#paletteBtn').addEventListener('click', openPalette);
  palette.addEventListener('click', function (e) { if (e.target === palette) closePalette(); });
  input.addEventListener('input', function () { selected = 0; out.textContent = ''; render(); });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); selected = (selected + 1) % Math.max(current.length, 1); mark(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); selected = (selected - 1 + current.length) % Math.max(current.length, 1); mark(); }
    else if (e.key === 'Enter') { e.preventDefault(); if (current[selected]) current[selected].run(); }
    else if (e.key === 'Escape') { e.preventDefault(); closePalette(); }
  });

  /* ---------- global keyboard shortcuts ---------- */
  var gPending = false, gTimer = null;
  var gMap = { r: 'research', p: 'projects', e: 'experience', c: 'contact', h: 'readme' };
  document.addEventListener('keydown', function (e) {
    var typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || document.activeElement.isContentEditable;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      palette.hidden ? openPalette() : closePalette();
      return;
    }
    if (typing || e.metaKey || e.ctrlKey || e.altKey || !palette.hidden) return;
    if (e.key === '/') { e.preventDefault(); openPalette(); return; }
    if (e.key === 'Escape') { closeMenu(); return; }
    if (gPending && gMap[e.key]) { go(gMap[e.key])(); gPending = false; return; }
    if (e.key === 'g') { gPending = true; clearTimeout(gTimer); gTimer = setTimeout(function () { gPending = false; }, 900); return; }
    if (e.key === 't') toggleTheme();
  });

  /* ---------- pipeline diagram: packets travel through the stages ---------- */
  var svg = $('.diagram svg');
  if (svg && !reduceMotion) {
    // Route: packets → parse → features → ML+DPI → one of two outputs.
    var common = [[56, 60], [480, 60]];
    var toVpn = common.concat([[498, 46], [516, 34], [560, 34]]);
    var toOk = common.concat([[498, 74], [516, 86], [560, 86]]);
    var pkts = $$('.pk', svg);
    var routes = [toOk, toVpn, toOk]; // the orange one ends up flagged as VPN
    var dur = 3600;
    function lerpRoute(route, t) {
      var lens = [], total = 0;
      for (var i = 1; i < route.length; i++) {
        var l = Math.hypot(route[i][0] - route[i - 1][0], route[i][1] - route[i - 1][1]);
        lens.push(l); total += l;
      }
      var d = t * total;
      for (var j = 0; j < lens.length; j++) {
        if (d <= lens[j]) {
          var k = lens[j] ? d / lens[j] : 0;
          return [route[j][0] + (route[j + 1][0] - route[j][0]) * k, route[j][1] + (route[j + 1][1] - route[j][1]) * k];
        }
        d -= lens[j];
      }
      return route[route.length - 1];
    }
    var visible = false;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(svg);
    } else { visible = true; }
    var start = performance.now();
    (function frame(now) {
      if (visible) {
        pkts.forEach(function (p, i) {
          var t = ((now - start) / dur + i / pkts.length) % 1;
          var xy = lerpRoute(routes[i], t);
          p.setAttribute('cx', xy[0].toFixed(1));
          p.setAttribute('cy', xy[1].toFixed(1));
          p.style.opacity = t < 0.05 ? t / 0.05 : t > 0.92 ? (1 - t) / 0.08 : 1;
        });
      }
      requestAnimationFrame(frame);
    })(start);
  }

  /* ---------- project preview: demo media from content/projects.json + live README ---------- */
  var pv = $('#pv');
  function asset(p) { return /^https?:/.test(p) ? p : BASE + String(p || '').replace(/^\//, ''); }
  var mediaP = null;
  function loadMedia() {
    if (!mediaP) mediaP = fetch(BASE + 'content/projects.json').then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; });
    return mediaP;
  }
  function esc(t) { var d = document.createElement('div'); d.textContent = t == null ? '' : t; return d.innerHTML; }
  function cleanReadme(html, repo) {
    var doc = new DOMParser().parseFromString(html, 'text/html');
    $$('script, style, iframe, object, embed, form', doc).forEach(function (n) { n.remove(); });
    $$('*', doc).forEach(function (n) {
      Array.prototype.slice.call(n.attributes).forEach(function (a) { if (/^on/i.test(a.name)) n.removeAttribute(a.name); });
    });
    $$('img', doc).forEach(function (img) {
      var src = img.getAttribute('src') || '';
      if (src && !/^(https?:|data:)/.test(src)) img.setAttribute('src', 'https://raw.githubusercontent.com/' + repo + '/HEAD/' + src.replace(/^\.?\//, ''));
      img.setAttribute('loading', 'lazy');
    });
    $$('a', doc).forEach(function (a) {
      var h = a.getAttribute('href') || '';
      if (h && !/^(https?:|mailto:|#)/.test(h)) a.setAttribute('href', 'https://github.com/' + repo + '/blob/HEAD/' + h.replace(/^\.?\//, ''));
      a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener');
    });
    return doc.body.innerHTML;
  }
  var readmeCache = {};
  var pvToken = 0;
  var pvAbort = null;
  var README_STORE_PREFIX = 'gh-readme:v1:';
  function readStoredReadme(repo) {
    try { return sessionStorage.getItem(README_STORE_PREFIX + repo); } catch (e) { return null; }
  }
  function writeStoredReadme(repo, html) {
    try { sessionStorage.setItem(README_STORE_PREFIX + repo, html); } catch (e) {}
  }
  function showReadme(repo, body, token) {
    if (token !== pvToken) return;
    if (pvAbort) { pvAbort.abort(); pvAbort = null; }
    var cached = readmeCache[repo] || readStoredReadme(repo);
    if (cached) {
      readmeCache[repo] = cached;
      body.innerHTML = '<article class="pv-readme">' + cleanReadme(cached, repo) + '</article>';
      return;
    }
    body.innerHTML = '<p class="pv-note">loading README from GitHub…</p>';
    var ctrl = ('AbortController' in window) ? new AbortController() : null;
    pvAbort = ctrl;
    fetch('https://api.github.com/repos/' + repo + '/readme', {
      headers: { Accept: 'application/vnd.github.html+json' },
      signal: ctrl ? ctrl.signal : undefined
    })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (html) {
        if (pvAbort === ctrl) pvAbort = null;
        readmeCache[repo] = html;
        writeStoredReadme(repo, html);
        if (token !== pvToken) return;
        body.innerHTML = '<article class="pv-readme">' + cleanReadme(html, repo) + '</article>';
      })
      .catch(function (err) {
        if (pvAbort === ctrl) pvAbort = null;
        if ((err && err.name === 'AbortError') || token !== pvToken) return;
        body.innerHTML = '<p class="pv-note">Couldn\'t load the README right now. <a href="https://github.com/' + esc(repo) + '" target="_blank" rel="noopener">Open it on GitHub ↗</a></p>';
      });
  }
  function showMedia(m, body) {
    if (m.live) { body.innerHTML = '<iframe src="' + esc(m.live) + '" title="Live demo" loading="lazy" sandbox="allow-scripts allow-same-origin allow-forms allow-popups"></iframe>'; return; }
    var src = asset(m.demo);
    var cap = m.caption ? '<p class="pv-note" style="padding:12px 0 0;color:#9aa">' + esc(m.caption) + '</p>' : '';
    body.innerHTML = '<div class="pv-media"><div>' + (/\.(mp4|webm)$/i.test(src)
      ? '<video src="' + esc(src) + '" autoplay muted loop playsinline controls></video>'
      : '<img src="' + esc(src) + '" alt="Demo of ' + esc(m.name || 'the project') + '">') + cap + '</div></div>';
  }
  var pvLast = null;
  function openPreview(btn) {
    var id = btn.getAttribute('data-preview'), repo = btn.getAttribute('data-repo'), name = btn.getAttribute('data-name');
    var token = ++pvToken;
    if (pvAbort) { pvAbort.abort(); pvAbort = null; }
    pvLast = btn;
    $('#pvTitle').textContent = name;
    $('#pvOpen').href = 'https://github.com/' + repo;
    var tabs = $('#pvTabs'), body = $('#pvBody');
    tabs.innerHTML = ''; body.innerHTML = '';
    pv.hidden = false; document.body.style.overflow = 'hidden';
    $('#pvClose').focus();
    loadMedia().then(function (list) {
      if (token !== pvToken) return;
      var m = (list || []).filter(function (x) { return x && x.id === id && (x.demo || x.live); })[0];
      var views = [];
      if (m) { m.name = name; views.push([m.live ? 'live demo' : 'demo', function () { if (pvAbort) { pvAbort.abort(); pvAbort = null; } showMedia(m, body); if (m.live) $('#pvOpen').href = m.live; }]); }
      views.push(['README', function () { $('#pvOpen').href = 'https://github.com/' + repo; showReadme(repo, body, token); }]);
      views.forEach(function (v, i) {
        var b = document.createElement('button');
        b.type = 'button'; b.setAttribute('role', 'tab'); b.textContent = v[0];
        b.addEventListener('click', function () {
          $$('button', tabs).forEach(function (x) { x.setAttribute('aria-selected', String(x === b)); });
          v[1]();
        });
        tabs.appendChild(b);
        if (i === 0) b.click();
      });
    });
  }
  function closePreview() {
    if (!pv || pv.hidden) return;
    pvToken++;
    if (pvAbort) { pvAbort.abort(); pvAbort = null; }
    pv.hidden = true; document.body.style.overflow = ''; $('#pvTabs').innerHTML = ''; $('#pvBody').innerHTML = '';
    if (pvLast) pvLast.focus();
  }
  if (pv) {
    $$('.pv-btn').forEach(function (b) { b.addEventListener('click', function () { openPreview(b); }); });
    $('#pvClose').addEventListener('click', closePreview);
    pv.addEventListener('click', function (e) { if (e.target === pv) closePreview(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePreview(); });
  }

  /* ---------- contact form (Formspree) ---------- */
  var form = $('#contactForm');
  if (form) {
    var status = $('#formStatus');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var fields = [
        ['name', function (v) { return v.trim().length >= 2; }],
        ['email', function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); }],
        ['message', function (v) { return v.trim().length >= 10; }]
      ];
      var ok = true;
      fields.forEach(function (f) {
        var el = document.getElementById(f[0]);
        var good = f[1](el.value);
        el.classList.toggle('invalid', !good);
        if (!good) ok = false;
      });
      if (!ok) { status.textContent = 'please fill in each field (message: 10+ characters)'; return; }

      var btn = $('#submitBtn');
      btn.disabled = true; status.textContent = 'sending…';
      fetch('https://formspree.io/f/xykdodby', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          name: $('#name').value.trim(),
          email: $('#email').value.trim(),
          message: $('#message').value.trim()
        })
      })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function () { form.reset(); status.textContent = 'sent. thank you.'; })
        .catch(function () { status.textContent = 'couldn\'t send. please email ' + EMAIL + ' instead.'; })
        .then(function () { btn.disabled = false; });
    });
  }
})();
