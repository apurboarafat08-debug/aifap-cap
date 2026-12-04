/* =========================================================
   Certified Accounting Professional (CAP) Scheme
   Interactive Controls, Charts & Scroll Sync
   ========================================================= */
(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Scroll Progress Bar & Go-To-Top ---------- */
  var progressBar = document.getElementById('capProgress');
  var topBtn = document.getElementById('capTopBtn');

  function updateScrollUI() {
    var doc = document.documentElement;
    var scrollTop = window.scrollY || doc.scrollTop || 0;
    var maxScroll = (doc.scrollHeight - doc.clientHeight) || 1;
    var pct = Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100));
    if (progressBar) {
      progressBar.style.width = pct.toFixed(2) + '%';
    }
    if (topBtn) {
      topBtn.classList.toggle('show', scrollTop > 360);
    }
  }

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  if (topBtn) {
    topBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
  }

  /* ---------- 2. Active Section Highlighting (Navbar, Drawer & Rail) ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('#cap-nav-links .nav-link'));
  var drawerLinks = Array.prototype.slice.call(document.querySelectorAll('.cap-drawer-links a'));
  var railLinks = Array.prototype.slice.call(document.querySelectorAll('#capRail a'));
  var sections = Array.prototype.slice.call(document.querySelectorAll('main > section[id]'));

  function setActiveSection(id) {
    var href = '#' + id;
    navLinks.forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('href') === href);
    });
    drawerLinks.forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('href') === href);
    });
    railLinks.forEach(function (a) {
      a.classList.toggle('cap-on', a.getAttribute('href') === href);
    });
  }

  if ('IntersectionObserver' in window && sections.length) {
    var secObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    }, { rootMargin: '-28% 0px -60% 0px', threshold: 0.01 });

    sections.forEach(function (sec) {
      secObserver.observe(sec);
    });
  }

  /* ---------- 3. Section 2: JTA Level Highlight Selection ---------- */
  var jtaButtons = Array.prototype.slice.call(document.querySelectorAll('[data-jta-filter]'));
  var jtaTable = document.getElementById('capJtaTable');

  jtaButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var mode = btn.getAttribute('data-jta-filter');
      jtaButtons.forEach(function (b) { b.classList.toggle('cap-on', b === btn); });
      if (!jtaTable) return;
      jtaTable.classList.remove('is-focus-l1', 'is-focus-l2');
      if (mode === 'l1') jtaTable.classList.add('is-focus-l1');
      if (mode === 'l2') jtaTable.classList.add('is-focus-l2');
    });
  });

  /* ---------- 4. Section 3: Domain Weights Level Toggle + SVG Donut ---------- */
  var weightButtons = Array.prototype.slice.call(document.querySelectorAll('[data-cap-level]'));
  var weightBars = Array.prototype.slice.call(document.querySelectorAll('#capWeightBars .cap-wbar'));
  var donutSvg = document.getElementById('capDonutSvg');
  var donutLabel = document.getElementById('capDonutLabel');
  var donutColors = ['#ff8ad8', '#22D3EE', '#FF4D5E', '#FFC93C', '#2EE6A6', '#C6F432'];
  var donutCircles = [];

  if (donutSvg) {
    var radius = 46;
    var circumference = 2 * Math.PI * radius;
    weightBars.forEach(function (_, idx) {
      var circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', '60');
      circle.setAttribute('cy', '60');
      circle.setAttribute('r', String(radius));
      circle.setAttribute('stroke', donutColors[idx % donutColors.length]);
      circle.setAttribute('stroke-dasharray', '0 ' + circumference.toFixed(2));
      circle.setAttribute('stroke-dashoffset', '0');
      donutSvg.appendChild(circle);
      donutCircles.push(circle);
    });
  }

  function renderWeights(levelIdx) {
    var values = weightBars.map(function (row) {
      var parts = (row.getAttribute('data-cap-w') || '0,0').split(',');
      return parseFloat(parts[levelIdx]) || 0;
    });

    var maxVal = Math.max.apply(null, values) || 25;

    weightBars.forEach(function (row, idx) {
      var val = values[idx];
      var fill = row.querySelector('.cap-wbar__fill');
      var label = row.querySelector('.cap-wbar__v');
      if (fill) {
        fill.style.width = ((val / maxVal) * 100).toFixed(1) + '%';
      }
      if (label) {
        label.textContent = val + '%';
      }
    });

    if (donutCircles.length) {
      var radius = 46;
      var circumference = 2 * Math.PI * radius;
      var cumulative = 0;
      values.forEach(function (val, idx) {
        var segLen = (val / 100) * circumference;
        var gap = Math.max(0, segLen - 1.5);
        donutCircles[idx].setAttribute('stroke-dasharray', gap.toFixed(2) + ' ' + circumference.toFixed(2));
        donutCircles[idx].setAttribute('stroke-dashoffset', (-cumulative).toFixed(2));
        cumulative += segLen;
      });
    }

    if (donutLabel) {
      donutLabel.textContent = levelIdx === 0 ? 'Advanced (L-1)' : 'Professional (L-2)';
    }
  }

  weightButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var idx = parseInt(btn.getAttribute('data-cap-level'), 10) || 0;
      weightButtons.forEach(function (b) { b.classList.toggle('cap-on', b === btn); });
      renderWeights(idx);
    });
  });

  if (weightBars.length) {
    renderWeights(0);
  }

  /* ---------- 5. Section 4: Prerequisites Level Filter ---------- */
  var prereqButtons = Array.prototype.slice.call(document.querySelectorAll('[data-prereq-filter]'));
  var prereqGroups = Array.prototype.slice.call(document.querySelectorAll('[data-prereq-group]'));

  prereqButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var filter = btn.getAttribute('data-prereq-filter');
      prereqButtons.forEach(function (b) { b.classList.toggle('cap-on', b === btn); });
      prereqGroups.forEach(function (grp) {
        var grpId = grp.getAttribute('data-prereq-group');
        var show = (filter === 'all' || filter === grpId);
        grp.style.display = show ? '' : 'none';
      });
    });
  });

  /* ---------- 6. Section 5: Interactive Domain Criteria Tabs ---------- */
  var domButtons = Array.prototype.slice.call(document.querySelectorAll('[data-cap-dom]'));
  var domPanels = Array.prototype.slice.call(document.querySelectorAll('.cap-dpanel'));

  domButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var targetId = 'cap-dp-' + btn.getAttribute('data-cap-dom');
      domButtons.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle('cap-on', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      domPanels.forEach(function (panel) {
        panel.classList.toggle('cap-on', panel.id === targetId);
      });
      if (window.ScrollTrigger) {
        window.ScrollTrigger.refresh();
      }
    });
  });

  /* ---------- 7. Section 6: Remote Examination Swiper ---------- */
  if (window.Swiper) {
    var remSwiper = document.querySelector('.cap-swiper--remote');
    if (remSwiper) {
      new window.Swiper(remSwiper, {
        slidesPerView: 1.05,
        spaceBetween: 14,
        grabCursor: true,
        pagination: {
          el: remSwiper.querySelector('.swiper-pagination'),
          clickable: true
        },
        navigation: {
          prevEl: '.cap-rem-prev',
          nextEl: '.cap-rem-next'
        },
        breakpoints: {
          420: { slidesPerView: 1.35, spaceBetween: 16 },
          576: { slidesPerView: 2.05, spaceBetween: 18 },
          992: { slidesPerView: 3.1, spaceBetween: 20 }
        }
      });
    }
  }

  /* ---------- 8. Counters & Timeline Progress ---------- */
  function animateCount(el) {
    var target = parseFloat(el.getAttribute('data-cap-count'));
    if (isNaN(target) || !window.gsap || reduce) {
      el.textContent = target;
      return;
    }
    var state = { v: 0 };
    window.gsap.to(state, {
      v: target,
      duration: 1.1,
      ease: 'power2.out',
      onUpdate: function () {
        el.textContent = Math.round(state.v);
      }
    });
  }

  var counters = Array.prototype.slice.call(document.querySelectorAll('[data-cap-count]'));
  if ('IntersectionObserver' in window && counters.length) {
    var cntObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          cntObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (c) { cntObserver.observe(c); });
  }

  /* ---------- 9. GSAP Motion Enhancements (Non-blocking) ---------- */
  if (!window.gsap || reduce) {
    var lifeFallback = document.querySelector('.cap-life');
    if (lifeFallback) lifeFallback.style.setProperty('--cap-p', '1');
    return;
  }

  var gsap = window.gsap;
  if (window.ScrollTrigger) {
    gsap.registerPlugin(window.ScrollTrigger);
  }

  gsap.from('.cap-hin', {
    y: 28,
    opacity: 0,
    duration: 0.7,
    stagger: 0.08,
    ease: 'power3.out',
    clearProps: 'transform,opacity'
  });

  if (window.ScrollTrigger) {
    var life = document.querySelector('.cap-life');
    if (life) {
      window.ScrollTrigger.create({
        trigger: life,
        start: 'top 75%',
        end: 'bottom 60%',
        scrub: true,
        onUpdate: function (st) {
          life.style.setProperty('--cap-p', st.progress.toFixed(3));
        }
      });
    }
  }
})();
