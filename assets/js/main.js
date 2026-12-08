/**
 * CyberShield Core Application Script
 * Handles theme/RTL persistence, navigation states, scroll animations,
 * interactive explorers, filters, modals, countdown, and 404 route search.
 */
(function () {
  'use strict';

  var THEME_KEY = 'cybershield_theme';
  var DIR_KEY = 'cybershield_dir';
  var BS_LTR = 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css';
  var BS_RTL = 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.rtl.min.css';

  /* ------------------------------------------------------------------------
     1. Theme & Direction Controls (Dark/Light + LTR/RTL Persistence)
     ------------------------------------------------------------------------ */
  function updateThemeUI(theme) {
    var btn = document.getElementById('theme-toggle');
    if (!btn) return;
    var isDark = theme === 'dark';
    btn.setAttribute('aria-pressed', String(!isDark));
    btn.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    btn.setAttribute('title', isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode');
    var sunIcon = btn.querySelector('.cs-icon-sun');
    var moonIcon = btn.querySelector('.cs-icon-moon');
    if (sunIcon && moonIcon) {
      sunIcon.classList.toggle('d-none', !isDark);
      moonIcon.classList.toggle('d-none', isDark);
    }
  }

  function applyTheme(theme) {
    var root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.setAttribute('data-bs-theme', theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) {}
    updateThemeUI(theme);
  }

  function updateDirUI(dir) {
    var btn = document.getElementById('rtl-toggle');
    if (!btn) return;
    var isRtl = dir === 'rtl';
    btn.setAttribute('aria-pressed', String(isRtl));
    btn.setAttribute('aria-label', isRtl ? 'Switch layout to Left-to-Right' : 'Switch layout to Right-to-Left');
    btn.setAttribute('title', isRtl ? 'Switch to LTR Layout' : 'Switch to RTL Layout');
    var label = btn.querySelector('.cs-dir-label');
    if (label) {
      label.textContent = 'RTL';
    }
  }

  function applyDirection(dir) {
    var root = document.documentElement;
    root.setAttribute('dir', dir);
    var bsLink = document.getElementById('bs-stylesheet');
    if (bsLink) {
      var targetHref = dir === 'rtl' ? BS_RTL : BS_LTR;
      if (bsLink.getAttribute('href') !== targetHref) {
        bsLink.setAttribute('href', targetHref);
      }
    }
    try {
      localStorage.setItem(DIR_KEY, dir);
    } catch (e) {}
    updateDirUI(dir);
  }

  function initGlobalToggles() {
    var currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    var currentDir = document.documentElement.getAttribute('dir') || 'ltr';
    updateThemeUI(currentTheme);
    updateDirUI(currentDir);

    var themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', function () {
        var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(next);
      });
    }

    var rtlBtn = document.getElementById('rtl-toggle');
    if (rtlBtn) {
      rtlBtn.addEventListener('click', function () {
        var next = document.documentElement.getAttribute('dir') === 'rtl' ? 'ltr' : 'rtl';
        applyDirection(next);
      });
    }
  }

  /* ------------------------------------------------------------------------
     2. Active Nav State & Scroll Animations
     ------------------------------------------------------------------------ */
  function initActiveNav() {
    var path = window.location.pathname.split('/').pop() || 'index.html';
    var navLinks = document.querySelectorAll('.cs-navbar a[href]');
    navLinks.forEach(function (link) {
      var href = link.getAttribute('href').split('?')[0];
      if (href === path) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
        var parentDropdown = link.closest('.dropdown');
        if (parentDropdown) {
          var toggle = parentDropdown.querySelector('.dropdown-toggle');
          if (toggle) toggle.classList.add('active');
        }
      }
    });
  }

  function initRevealObserver() {
    var items = document.querySelectorAll('.cs-reveal');
    if (!items.length) return;

    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

    items.forEach(function (el) { observer.observe(el); });
  }

  function initCounters() {
    var counters = document.querySelectorAll('.cs-counter[data-target]');
    if (!counters.length) return;

    function animateCounter(el) {
      if (el.dataset.done) return;
      el.dataset.done = '1';
      var target = parseFloat(el.dataset.target);
      var decimals = parseInt(el.dataset.decimals || '0', 10);
      var prefix = el.dataset.prefix || '';
      var suffix = el.dataset.suffix || '';
      var duration = 900;
      var start = performance.now();

      function tick(now) {
        var progress = Math.min((now - start) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        var val = (target * eased).toFixed(decimals);
        el.textContent = prefix + val + suffix;
        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          el.textContent = prefix + target.toFixed(decimals) + suffix;
        }
      }
      requestAnimationFrame(tick);
    }

    if (!('IntersectionObserver' in window)) {
      counters.forEach(animateCounter);
      return;
    }

    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.25 });

    counters.forEach(function (c) { obs.observe(c); });
  }

  /* ------------------------------------------------------------------------
     3. Home 1 & Home 2 & About Interactive Explorers
     ------------------------------------------------------------------------ */
  function initTabSwitchers() {
    // Generic data-tab-group switcher used across Home 1, Home 2, About, Solutions
    document.querySelectorAll('[data-cs-tabs]').forEach(function (group) {
      var buttons = group.querySelectorAll('[data-cs-tab-target]');
      var containerSelector = group.getAttribute('data-cs-tabs');
      var panelRoot = document.querySelector(containerSelector);
      if (!panelRoot) return;

      buttons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var targetId = btn.getAttribute('data-cs-tab-target');
          buttons.forEach(function (b) {
            b.classList.remove('active');
            b.setAttribute('aria-selected', 'false');
          });
          btn.classList.add('active');
          btn.setAttribute('aria-selected', 'true');

          panelRoot.querySelectorAll('[data-cs-tab-panel]').forEach(function (panel) {
            var match = panel.getAttribute('data-cs-tab-panel') === targetId;
            panel.classList.toggle('d-none', !match);
          });
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. Filterable Grids (Services, Case Studies, Resources, Blog)
     ------------------------------------------------------------------------ */
  function initFilterableCatalog(config) {
    var container = document.getElementById(config.gridId);
    if (!container) return;

    var cards = Array.from(container.querySelectorAll(config.cardSelector));
    var filterBtns = document.querySelectorAll(config.filterBtnSelector);
    var searchInput = config.searchInputId ? document.getElementById(config.searchInputId) : null;
    var countBadge = config.countId ? document.getElementById(config.countId) : null;
    var emptyState = config.emptyId ? document.getElementById(config.emptyId) : null;
    var activeFilter = 'all';

    function applyFilters() {
      var query = searchInput ? searchInput.value.trim().toLowerCase() : '';
      var visibleCount = 0;

      cards.forEach(function (card) {
        var categories = (card.getAttribute('data-category') || '').toLowerCase();
        var text = card.textContent.toLowerCase();
        var matchesCat = activeFilter === 'all' || categories.indexOf(activeFilter) !== -1;
        var matchesQuery = !query || text.indexOf(query) !== -1;
        var show = matchesCat && matchesQuery;
        card.classList.toggle('d-none', !show);
        if (show) visibleCount += 1;
      });

      if (countBadge) {
        countBadge.textContent = visibleCount + (visibleCount === 1 ? ' item' : ' items');
      }
      if (emptyState) {
        emptyState.classList.toggle('d-none', visibleCount > 0);
      }
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeFilter = btn.getAttribute('data-filter') || 'all';
        filterBtns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        applyFilters();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', applyFilters);
    }
    applyFilters();
  }

  /* ------------------------------------------------------------------------
     5. Dynamic Service Details Loader (service-details.html)
     ------------------------------------------------------------------------ */
  function initServiceDetails() {
    var root = document.getElementById('service-details-root');
    if (!root || !window.CS_DATA || !window.CS_DATA.services) return;

    var params = new URLSearchParams(window.location.search);
    var initialKey = params.get('service') || 'pentest';
    if (!window.CS_DATA.services[initialKey]) initialKey = 'pentest';

    function renderService(key) {
      var svc = window.CS_DATA.services[key];
      if (!svc) return;

      document.querySelectorAll('[data-service-switch]').forEach(function (btn) {
        btn.classList.toggle('active', btn.getAttribute('data-service-switch') === key);
      });

      document.getElementById('sd-badge').textContent = svc.badge;
      document.getElementById('sd-title').textContent = svc.title;
      document.getElementById('sd-subtitle').textContent = svc.subtitle;
      document.getElementById('sd-sla').textContent = svc.sla;
      document.getElementById('sd-breadcrumb').textContent = svc.title;

      var heroImg = document.getElementById('sd-hero-img');
      if (heroImg) {
        heroImg.src = svc.img;
        heroImg.alt = svc.imgAlt;
      }

      var ctaLink = document.getElementById('sd-book-link');
      if (ctaLink) {
        ctaLink.href = 'consultation.html?service=' + encodeURIComponent(key);
      }

      // Render Scope Vectors
      var scopeEl = document.getElementById('sd-vectors-grid');
      if (scopeEl) {
        scopeEl.innerHTML = svc.vectors.map(function (v) {
          return '<div class="col-md-6"><div class="cs-card p-4 h-100">' +
            '<h3 class="h5 fw-bold mb-2">' + v.title + '</h3>' +
            '<p class="mb-0 small">' + v.desc + '</p>' +
            '</div></div>';
        }).join('');
      }

      // Render Execution Phases
      var phaseEl = document.getElementById('sd-phases-list');
      if (phaseEl) {
        phaseEl.innerHTML = svc.phases.map(function (p) {
          return '<div class="col-md-6 col-lg-3"><div class="cs-card p-4 h-100">' +
            '<div class="d-flex justify-content-between align-items-center mb-3">' +
            '<span class="cs-eyebrow">' + p.step + '</span>' +
            '<span class="cs-mono small text-info">' + p.time + '</span></div>' +
            '<h3 class="h5 fw-bold mb-2">' + p.name + '</h3>' +
            '<p class="small mb-0">' + p.detail + '</p></div></div>';
        }).join('');
      }

      // Render Standards & CVSS Bars
      var stdEl = document.getElementById('sd-standards-list');
      if (stdEl) {
        stdEl.innerHTML = svc.standards.map(function (s) {
          return '<span class="cs-badge-cyber">' + s + '</span>';
        }).join('');
      }

      var cvssEl = document.getElementById('sd-cvss-bars');
      if (cvssEl && svc.cvssSplit) {
        var rows = [
          { label: 'Critical Findings', pct: svc.cvssSplit.critical, cls: 'bg-danger' },
          { label: 'High Risk Exposures', pct: svc.cvssSplit.high, cls: 'bg-warning' },
          { label: 'Medium Controls', pct: svc.cvssSplit.medium, cls: 'bg-info' },
          { label: 'Low / Informational', pct: svc.cvssSplit.low, cls: 'bg-primary' }
        ];
        cvssEl.innerHTML = rows.map(function (r) {
          return '<div class="mb-3"><div class="d-flex justify-content-between small mb-1">' +
            '<span>' + r.label + '</span><span class="cs-mono">' + r.pct + '%</span></div>' +
            '<div class="cs-progress-track"><div class="cs-progress-fill ' + r.cls + '" style="width:' + r.pct + '%"></div></div></div>';
        }).join('');
      }

      // Render FAQs
      var faqEl = document.getElementById('sd-faq-accordion');
      if (faqEl) {
        faqEl.innerHTML = svc.faqs.map(function (f, idx) {
          var open = idx === 0;
          return '<div class="accordion-item">' +
            '<h3 class="accordion-header" id="sdFaqH' + idx + '">' +
            '<button class="accordion-button ' + (open ? '' : 'collapsed') + '" type="button" data-bs-toggle="collapse" data-bs-target="#sdFaqC' + idx + '" aria-expanded="' + open + '">' +
            f.q + '</button></h3>' +
            '<div id="sdFaqC' + idx + '" class="accordion-collapse collapse ' + (open ? 'show' : '') + '" data-bs-parent="#sd-faq-accordion">' +
            '<div class="accordion-body">' + f.a + '</div></div></div>';
        }).join('');
      }
    }

    document.querySelectorAll('[data-service-switch]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-service-switch');
        renderService(key);
        if (window.history && window.history.replaceState) {
          window.history.replaceState({}, '', '?service=' + encodeURIComponent(key));
        }
      });
    });

    renderService(initialKey);
  }

  /* ------------------------------------------------------------------------
     6. Dynamic Blog Details Loader (blog-details.html)
     ------------------------------------------------------------------------ */
  function initBlogDetails() {
    var root = document.getElementById('blog-details-root');
    if (!root || !window.CS_DATA || !window.CS_DATA.blogPosts) return;

    var params = new URLSearchParams(window.location.search);
    var postKey = params.get('post') || 'lotl-ransomware-forensics';
    var post = window.CS_DATA.blogPosts[postKey] || window.CS_DATA.blogPosts['lotl-ransomware-forensics'];

    document.getElementById('bd-category').textContent = post.category;
    document.getElementById('bd-title').textContent = post.title;
    document.getElementById('bd-breadcrumb').textContent = post.category;
    document.getElementById('bd-author').textContent = post.author;
    document.getElementById('bd-author-role').textContent = post.authorRole;
    document.getElementById('bd-date').textContent = post.date;
    document.getElementById('bd-readtime').textContent = post.readTime;
    var bioAuthor = document.getElementById('bd-bio-name');
    if (bioAuthor) bioAuthor.textContent = post.author;
    var bioRole = document.getElementById('bd-bio-role');
    if (bioRole) bioRole.textContent = post.authorRole;

    var img = document.getElementById('bd-hero-img');
    if (img) {
      var imgOverride = params.get('img');
      var altOverride = params.get('alt');
      img.src = imgOverride || post.img;
      img.alt = altOverride || post.imgAlt;
    }

    var takeawaysEl = document.getElementById('bd-takeaways');
    if (takeawaysEl) {
      takeawaysEl.innerHTML = post.takeaways.map(function (t) {
        return '<li class="mb-2">' + t + '</li>';
      }).join('');
    }

    var sectionsEl = document.getElementById('bd-sections');
    if (sectionsEl) {
      sectionsEl.innerHTML = post.sections.map(function (s) {
        return '<div class="mb-4"><h3 class="h4 fw-bold mb-2">' + s.heading + '</h3><p class="mb-0">' + s.body + '</p></div>';
      }).join('');
    }

    var codeTitle = document.getElementById('bd-code-title');
    var codeSnippet = document.getElementById('bd-code-snippet');
    if (codeTitle) codeTitle.textContent = post.codeTitle;
    if (codeSnippet) codeSnippet.textContent = post.codeSnippet;

    function fillList(id, arr) {
      var el = document.getElementById(id);
      if (!el) return;
      el.innerHTML = arr.map(function (item, i) {
        return '<label class="d-flex align-items-start gap-2 mb-2 cursor-pointer">' +
          '<input class="form-check-input mt-1 flex-shrink-0" type="checkbox" id="' + id + '_' + i + '">' +
          '<span class="small">' + item + '</span></label>';
      }).join('');
    }
    fillList('bd-mit-immediate', post.mitigations.immediate);
    fillList('bd-mit-short', post.mitigations.shortTerm);
    fillList('bd-mit-long', post.mitigations.longTerm);

    var copyBtn = document.getElementById('bd-copy-link');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        if (navigator.clipboard) {
          navigator.clipboard.writeText(window.location.href).catch(function () {});
        }
        copyBtn.textContent = 'Link Copied';
        setTimeout(function () { copyBtn.textContent = 'Copy Advisory Link'; }, 2200);
      });
    }
  }

  /* ------------------------------------------------------------------------
     7. Case Studies Modal & Resources Preview & Hygiene Score
     ------------------------------------------------------------------------ */
  function initModalsAndWidgets() {
    // Case Study Brief Modal
    var caseModalEl = document.getElementById('caseBriefModal');
    if (caseModalEl && window.CS_DATA && window.CS_DATA.caseStudies) {
      document.querySelectorAll('[data-case-id]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var cs = window.CS_DATA.caseStudies[btn.getAttribute('data-case-id')];
          if (!cs) return;
          document.getElementById('cm-code').textContent = cs.code;
          document.getElementById('cm-title').textContent = cs.title;
          document.getElementById('cm-challenge').textContent = cs.challenge;
          document.getElementById('cm-approach').textContent = cs.approach;
          document.getElementById('cm-solution').textContent = cs.solution;
          document.getElementById('cm-outcomes').innerHTML = cs.outcomes.map(function (o) {
            return '<li class="mb-1">' + o + '</li>';
          }).join('');
        });
      });
    }

    // Resource Preview Modal
    var resModalEl = document.getElementById('resourcePreviewModal');
    if (resModalEl && window.CS_DATA && window.CS_DATA.resources) {
      document.querySelectorAll('[data-resource-id]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var res = window.CS_DATA.resources[btn.getAttribute('data-resource-id')];
          if (!res) return;
          document.getElementById('rm-type').textContent = res.type;
          document.getElementById('rm-title').textContent = res.title;
          document.getElementById('rm-summary').textContent = res.summary;
          document.getElementById('rm-highlights').innerHTML = res.highlights.map(function (h) {
            return '<li class="mb-2">' + h + '</li>';
          }).join('');
        });
      });
    }

    // Interactive Security Hygiene Checklist (resources.html)
    var hygieneChecklist = document.getElementById('hygiene-checklist');
    if (hygieneChecklist) {
      var boxes = hygieneChecklist.querySelectorAll('input[type="checkbox"]');
      var bar = document.getElementById('hygiene-score-bar');
      var label = document.getElementById('hygiene-score-label');
      var status = document.getElementById('hygiene-score-status');

      function updateHygiene() {
        var checked = Array.from(boxes).filter(function (b) { return b.checked; }).length;
        var pct = Math.round((checked / boxes.length) * 100);
        if (bar) bar.style.width = pct + '%';
        if (label) label.textContent = pct + '%';
        if (status) {
          if (pct >= 80) status.textContent = 'Hardened Posture â€” Schedule annual validation pentest.';
          else if (pct >= 50) status.textContent = 'Moderate Posture â€” Prioritize remaining identity & backup controls.';
          else status.textContent = 'Elevated Exposure â€” Immediate baseline security audit recommended.';
        }
      }
      boxes.forEach(function (b) { b.addEventListener('change', updateHygiene); });
      updateHygiene();
    }

    // Copy PGP Fingerprint (contact.html)
    document.querySelectorAll('[data-copy-text]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var text = btn.getAttribute('data-copy-text');
        if (navigator.clipboard) {
          navigator.clipboard.writeText(text).catch(function () {});
        }
        var orig = btn.textContent;
        btn.textContent = 'Copied to Clipboard';
        setTimeout(function () { btn.textContent = orig; }, 2000);
      });
    });

    // Readiness Checklist Calculator (home-2.html)
    var irChecks = document.querySelectorAll('.cs-ir-check');
    if (irChecks.length) {
      var irScoreText = document.getElementById('ir-readiness-score');
      function updateIr() {
        var count = Array.from(irChecks).filter(function (c) { return c.checked; }).length;
        var score = Math.round((count / irChecks.length) * 100);
        if (irScoreText) irScoreText.textContent = score + '% Ready';
      }
      irChecks.forEach(function (c) { c.addEventListener('change', updateIr); });
      updateIr();
    }
  }

  /* ------------------------------------------------------------------------
     8. 404 Route Search & Coming Soon Countdown
     ------------------------------------------------------------------------ */
  function init404Search() {
    var input = document.getElementById('error-route-search');
    var results = document.getElementById('error-route-results');
    if (!input || !results || !window.CS_DATA) return;

    function renderRoutes(q) {
      var term = (q || '').trim().toLowerCase();
      var matches = window.CS_DATA.pagesDirectory.filter(function (p) {
        return !term || p.title.toLowerCase().indexOf(term) !== -1 || p.desc.toLowerCase().indexOf(term) !== -1;
      }).slice(0, 6);

      if (!matches.length) {
        results.innerHTML = '<div class="col-12"><div class="cs-card p-3 text-center small">No matching routes found. Try "Services", "Forensics", or "Consultation".</div></div>';
        return;
      }

      results.innerHTML = matches.map(function (m) {
        return '<div class="col-md-6"><a href="' + m.url + '" class="cs-card cs-card-hover p-3 d-block text-decoration-none">' +
          '<div class="d-flex justify-content-between align-items-center mb-1">' +
          '<span class="fw-bold text-reset">' + m.title + '</span>' +
          '<span class="cs-mono small text-info">/' + m.url + '</span></div>' +
          '<p class="small mb-0">' + m.desc + '</p></a></div>';
      }).join('');
    }

    input.addEventListener('input', function () { renderRoutes(input.value); });
    renderRoutes('');
  }

  function initCountdown() {
    var daysEl = document.getElementById('cd-days');
    if (!daysEl) return;
    var hoursEl = document.getElementById('cd-hours');
    var minsEl = document.getElementById('cd-mins');
    var secsEl = document.getElementById('cd-secs');

    // Deterministic launch target: +14 days from page load baseline
    var target = Date.now() + (14 * 24 * 60 * 60 * 1000) + (6 * 60 * 60 * 1000);

    function pad(n) { return n < 10 ? '0' + n : String(n); }

    function tick() {
      var diff = Math.max(0, target - Date.now());
      var d = Math.floor(diff / 86400000);
      var h = Math.floor((diff % 86400000) / 3600000);
      var m = Math.floor((diff % 3600000) / 60000);
      var s = Math.floor((diff % 60000) / 1000);
      daysEl.textContent = pad(d);
      if (hoursEl) hoursEl.textContent = pad(h);
      if (minsEl) minsEl.textContent = pad(m);
      if (secsEl) secsEl.textContent = pad(s);
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ------------------------------------------------------------------------
     9. Initialize Everything Safely
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', function () {
    initGlobalToggles();
    initActiveNav();
    initRevealObserver();
    initCounters();
    initTabSwitchers();
    initServiceDetails();
    initBlogDetails();
    initModalsAndWidgets();
    init404Search();
    initCountdown();

    // Initialize Filterable Grids across pages
    initFilterableCatalog({
      gridId: 'services-grid',
      cardSelector: '[data-category]',
      filterBtnSelector: '[data-service-filter]',
      countId: 'services-count'
    });
    initFilterableCatalog({
      gridId: 'cases-grid',
      cardSelector: '[data-category]',
      filterBtnSelector: '[data-case-filter]',
      countId: 'cases-count',
      emptyId: 'cases-empty'
    });
    initFilterableCatalog({
      gridId: 'resources-grid',
      cardSelector: '[data-category]',
      filterBtnSelector: '[data-resource-filter]',
      searchInputId: 'resources-search',
      countId: 'resources-count',
      emptyId: 'resources-empty'
    });
    initFilterableCatalog({
      gridId: 'blog-grid',
      cardSelector: '[data-category]',
      filterBtnSelector: '[data-blog-filter]',
      searchInputId: 'blog-search',
      countId: 'blog-count',
      emptyId: 'blog-empty'
    });
  });
})();

