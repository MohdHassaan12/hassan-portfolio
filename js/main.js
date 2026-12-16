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
  var CV = BASE + 'assets/cv/Md_Hassan_CV.pdf';
  var EMAIL = 'mhassan26@iitk.ac.in';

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

  /* ---------- scroll spy: tab name + active file ---------- */
  var sections = $$('main [data-file]');
  var tabName = $('#tabName');
  var links = $$('.tree a[href^="#"]');
  function setActive(id, file) {
    if (tabName) tabName.textContent = file;
    links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + id); });
  }
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && window.scrollY >= 60) setActive(e.target.id, e.target.getAttribute('data-file'));
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
  }
  if (sections[0]) setActive(sections[0].id, sections[0].getAttribute('data-file'));

  var pos = $('#scrollPos');
  function onScroll() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.round((window.scrollY / max) * 100) : 0;
    pos.textContent = p + '%';
    if (window.scrollY < 60 && sections[0]) setActive(sections[0].id, sections[0].getAttribute('data-file'));
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- gentle reveal ---------- */
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var revealEls = $$('.block, .case');
    revealEls.forEach(function (el) { el.classList.add('reveal'); });
    var rv = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); rv.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(function (el) { rv.observe(el); });
  }

  /* ---------- command palette ---------- */
  var palette = $('#palette');
  var input = $('#paletteInput');
  var list = $('#paletteList');
  var out = $('#paletteOut');
  var selected = 0;
  var lastFocus = null;

  function go(id) { return function () { closePalette(); var el = document.getElementById(id); if (!el) { window.location.href = BASE + '#' + id; return; } el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' }); history.replaceState(null, '', '#' + id); }; }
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
    { label: 'page: research', hint: 'AI & vision research', run: page('') },
    { label: 'page: photonics', hint: 'integrated photonics', run: page('photonics/') },
    { label: 'page: updates', hint: 'photos & news', run: page('updates/') },
    { label: 'page: sports', hint: 'football & athletics', run: page('sports/') },
    { label: 'open cv.pdf', hint: 'new tab', run: function () { closePalette(); window.open(CV, '_blank', 'noopener'); } },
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
  // Hidden commands: only match when typed in full.
  var hidden = [
    { label: 'sudo hire hassan', run: say('permission granted. next step: ' + EMAIL) },
    { label: 'ls', run: say('research/  photonics/  updates/  sports/  cv.pdf') },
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

  /* ---------- spectrum: Young's double slit, colour follows wavelength ---------- */
  function wavelengthToRGB(nm) {
    // Piecewise approximation of visible-light colour (after D. Bruton).
    var r = 0, g = 0, b = 0;
    if (nm < 440) { r = -(nm - 440) / 60; b = 1; }
    else if (nm < 490) { g = (nm - 440) / 50; b = 1; }
    else if (nm < 510) { g = 1; b = -(nm - 510) / 20; }
    else if (nm < 580) { r = (nm - 510) / 70; g = 1; }
    else if (nm < 645) { r = 1; g = -(nm - 645) / 65; }
    else { r = 1; }
    var f = nm < 420 ? 0.3 + 0.7 * (nm - 380) / 40 : nm > 700 ? 0.3 + 0.7 * (750 - nm) / 50 : 1;
    return [r * f, g * f, b * f].map(function (v) { return Math.round(255 * Math.pow(Math.max(v, 0), 0.8)); });
  }
  var spec = $('#spectrum');
  var lambdaLabel = $('#lambdaLabel'), lambdaRead = $('#lambdaRead');
  function setBeam(nm) {
    var c = wavelengthToRGB(nm), css = 'rgb(' + c.join(',') + ')';
    root.style.setProperty('--beam', css);
    var t = 'λ = ' + Math.round(nm) + ' nm';
    if (lambdaLabel) lambdaLabel.textContent = t;
    if (lambdaRead) lambdaRead.textContent = 'λ ' + Math.round(nm) + ' nm';
    return c;
  }
  if (spec) {
    var cv = $('canvas', spec), ctx = cv.getContext('2d');
    var lambda = 532, target = null, specVisible = true;
    // Slit separation d, slit width a, screen distance L (metres); screen spans ±10 mm.
    var D = 0.25e-3, A = 0.05e-3, L = 1, HALF = 10e-3;
    function draw(nm) {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = cv.clientWidth, h = cv.clientHeight;
      if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var c = setBeam(nm), lam = nm * 1e-9;
      ctx.fillStyle = '#07090a'; ctx.fillRect(0, 0, w, h);
      var pts = [];
      for (var x = 0; x < w; x++) {
        var y = (x / w * 2 - 1) * HALF;
        var beta = Math.PI * A * y / (lam * L);
        var env = beta === 0 ? 1 : Math.pow(Math.sin(beta) / beta, 2);
        var I = Math.pow(Math.cos(Math.PI * D * y / (lam * L)), 2) * env;
        ctx.fillStyle = 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (I * 0.95).toFixed(3) + ')';
        ctx.fillRect(x, 26, 1, h - 26);
        pts.push(I);
      }
      // intensity profile on top
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1; ctx.beginPath();
      for (var i = 0; i < pts.length; i++) { var yy = 22 - pts[i] * 18; i ? ctx.lineTo(i, yy) : ctx.moveTo(i, yy); }
      ctx.stroke();
      // soft vertical falloff so it reads like light on a screen
      var g = ctx.createLinearGradient(0, 26, 0, h);
      g.addColorStop(0, 'rgba(7,9,10,0.35)'); g.addColorStop(0.5, 'rgba(7,9,10,0)'); g.addColorStop(1, 'rgba(7,9,10,0.45)');
      ctx.fillStyle = g; ctx.fillRect(0, 26, w, h - 26);
    }
    spec.addEventListener('pointermove', function (e) {
      var r = spec.getBoundingClientRect();
      target = 380 + 370 * Math.min(Math.max((e.clientX - r.left) / r.width, 0), 1);
      if (reduceMotion) { lambda = target; draw(lambda); }
    });
    spec.addEventListener('pointerleave', function () { target = null; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { specVisible = en[0].isIntersecting; }).observe(spec);
    window.addEventListener('resize', function () { draw(lambda); });
    draw(lambda);
    if (!reduceMotion) {
      var t0 = performance.now();
      (function loop(now) {
        if (specVisible) {
          // idle: drift slowly through green-to-red; pointer: ease toward the cursor's wavelength
          var goal = target != null ? target : 532 + 90 * Math.sin((now - t0) / 4200);
          lambda += (goal - lambda) * 0.08;
          draw(lambda);
        }
        requestAnimationFrame(loop);
      })(t0);
    }
  } else {
    setBeam(532);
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
  function showReadme(repo, body) {
    body.innerHTML = '<p class="pv-note">loading README from GitHub…</p>';
    var p = readmeCache[repo] || (readmeCache[repo] = fetch('https://api.github.com/repos/' + repo + '/readme', { headers: { Accept: 'application/vnd.github.html+json' } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }));
    p.then(function (html) { body.innerHTML = '<article class="pv-readme">' + cleanReadme(html, repo) + '</article>'; })
      .catch(function () {
        delete readmeCache[repo];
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
    pvLast = btn;
    $('#pvTitle').textContent = name;
    $('#pvOpen').href = 'https://github.com/' + repo;
    var tabs = $('#pvTabs'), body = $('#pvBody');
    tabs.innerHTML = ''; body.innerHTML = '';
    pv.hidden = false; document.body.style.overflow = 'hidden';
    $('#pvClose').focus();
    loadMedia().then(function (list) {
      var m = (list || []).filter(function (x) { return x && x.id === id && (x.demo || x.live); })[0];
      var views = [];
      if (m) { m.name = name; views.push([m.live ? 'live demo' : 'demo', function () { showMedia(m, body); if (m.live) $('#pvOpen').href = m.live; }]); }
      views.push(['README', function () { $('#pvOpen').href = 'https://github.com/' + repo; showReadme(repo, body); }]);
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
    pv.hidden = true; document.body.style.overflow = ''; $('#pvBody').innerHTML = '';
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
