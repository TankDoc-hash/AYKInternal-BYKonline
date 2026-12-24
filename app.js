/**
 * Akshar Yoga Kendraa | Bharat Yoga Kranti
 * Navigation, Apply Links, Submission Counter & Scroll Animations
 */

(function () {
  'use strict';

  function trackEvent(eventName, params) {
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, params || {});
    } else {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push(Object.assign({ event: eventName }, params || {}));
    }
  }

  /* ========================================================================
     1. HEADER, MOBILE DRAWER, SMOOTH SCROLL & STICKY BAR
     ======================================================================== */
  function initNavigationAndScroll() {
    const header = document.getElementById('site-header');
    const mobileToggle = document.getElementById('btn-mobile-nav-toggle');
    const mobileClose = document.getElementById('btn-mobile-nav-close');
    const mobileBackdrop = document.getElementById('mobile-nav-backdrop');
    const mobileLinks = document.querySelectorAll('.mobile-nav-item');
    const stickyBar = document.getElementById('sticky-mobile-bar');
    const progressBar = document.getElementById('scroll-progress-bar');

    function closeMobileNav() {
      if (!mobileBackdrop) return;
      mobileBackdrop.classList.remove('open');
      mobileBackdrop.setAttribute('aria-hidden', 'true');
      mobileToggle?.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }

    function openMobileNav() {
      if (!mobileBackdrop) return;
      mobileBackdrop.classList.add('open');
      mobileBackdrop.setAttribute('aria-hidden', 'false');
      mobileToggle?.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    }

    mobileToggle?.addEventListener('click', openMobileNav);
    mobileClose?.addEventListener('click', closeMobileNav);
    mobileBackdrop?.addEventListener('click', e => {
      if (e.target === mobileBackdrop) closeMobileNav();
    });
    mobileLinks.forEach(link => link.addEventListener('click', closeMobileNav));

    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY;

      if (header) {
        header.classList.toggle('scrolled', scrollY > 40);
      }

      if (stickyBar) {
        stickyBar.classList.toggle('visible', scrollY > 450);
      }

      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0 && progressBar) {
        const pct = Math.min(100, Math.max(0, (scrollY / docHeight) * 100));
        progressBar.style.width = pct.toFixed(1) + '%';
      }

      updateActiveNavLink();
    }, { passive: true });

    const navAnchors = Array.from(document.querySelectorAll('.nav-links a[href^="#"], .mobile-nav-links a[href^="#"]'));
    const navSectionIds = [...new Set(navAnchors.map(a => a.getAttribute('href').slice(1)))];
    const navSections = navSectionIds.map(id => document.getElementById(id)).filter(Boolean);

    function updateActiveNavLink() {
      if (!navSections.length) return;
      const scrollMarker = window.scrollY + 140;
      let activeId = '';
      for (const sec of navSections) {
        if (sec.offsetTop <= scrollMarker) {
          activeId = sec.id;
        }
      }
      navAnchors.forEach(a => {
        const isMatch = activeId && a.getAttribute('href') === '#' + activeId;
        a.classList.toggle('active', Boolean(isMatch));
      });
    }
    updateActiveNavLink();

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function (e) {
        const targetId = this.getAttribute('href');
        if (targetId && targetId.length > 1) {
          const targetEl = document.querySelector(targetId);
          if (targetEl) {
            e.preventDefault();
            const headerOffset = (header ? header.offsetHeight : 82) + 6;
            const elementPosition = targetEl.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

            window.scrollTo({
              top: offsetPosition,
              behavior: 'smooth'
            });
          }
        }
      });
    });
  }

  /* ========================================================================
     2. APPLY BUTTONS (links to the external checkout page)
     ======================================================================== */
  function initApplyLinks() {
    document.querySelectorAll('.apply-cta').forEach(link => {
      link.addEventListener('click', () => {
        trackEvent('apply_click', { destination: link.href });
      });
    });
  }

  /* ========================================================================
     4. SCROLL REVEAL & ANIMATED STAT COUNTERS
     ======================================================================== */
  function initStatCounters() {
    const statEls = document.querySelectorAll('[data-count-to]');
    if (!statEls.length) return;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) return;

    function formatValue(val, formatLocale) {
      return formatLocale ? val.toLocaleString(formatLocale) : String(val);
    }

    function runCounter(el) {
      if (el.dataset.counted === '1') return;
      el.dataset.counted = '1';

      const target = parseInt(el.getAttribute('data-count-to'), 10);
      const suffix = el.getAttribute('data-count-suffix') || '';
      const formatLocale = el.getAttribute('data-count-format') || '';
      if (Number.isNaN(target)) return;

      const duration = 1200;
      const startTime = performance.now();

      function tick(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.max(1, Math.round(eased * target));
        el.textContent = formatValue(current, formatLocale) + suffix;

        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          el.textContent = formatValue(target, formatLocale) + suffix;
        }
      }

      el.textContent = '0' + suffix;
      requestAnimationFrame(tick);
    }

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          runCounter(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.35 });

    statEls.forEach(el => observer.observe(el));
  }

  function initScrollReveal() {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const staggerGroups = [
      { selector: '.stats-hygge-grid .stat-hygge-card', variant: 'reveal-scale', stepMs: 75 },
      { selector: '.sage-pillars-grid .sage-pillar-item', variant: '', stepMs: 90 },
      { selector: '.education-cards-stack .eligibility-hygge-card', variant: '', stepMs: 100 },
      { selector: '.batches-hygge-grid .batch-hygge-card', variant: '', stepMs: 100 },
      { selector: '.journey-hygge-grid .journey-hygge-step', variant: '', stepMs: 80 }
    ];

    staggerGroups.forEach(({ selector, variant, stepMs }) => {
      const items = document.querySelectorAll(selector);
      items.forEach((item, idx) => {
        item.classList.add('reveal-child');
        if (variant) item.classList.add(variant);
        item.style.transitionDelay = `${Math.min(idx, 5) * stepMs}ms`;
      });
    });

    const revealEls = document.querySelectorAll('.reveal-on-scroll, .reveal-child');
    if (!revealEls.length) return;

    if (prefersReduced || !('IntersectionObserver' in window)) {
      revealEls.forEach(el => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          el.classList.add('is-visible');
          obs.unobserve(el);
          if (el.style.transitionDelay) {
            setTimeout(() => {
              el.style.transitionDelay = '';
            }, 950);
          }
        }
      });
    }, {
      threshold: 0.08,
      rootMargin: '0px 0px -24px 0px'
    });

    revealEls.forEach(el => observer.observe(el));
  }

  /* ========================================================================
     5. LIVE SUBMISSION COUNTER (TOP RIBBON)
     ======================================================================== */
  function initLiveSubmissionCounter() {
    const BASE_COUNT = 100;
    const counterPills = document.querySelectorAll('.top-bar-counter');
    const countEls = document.querySelectorAll('[data-submission-count]');
    const labelEls = document.querySelectorAll('[data-submission-label]');
    if (!countEls.length) return;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let displayedCount = 0;
    let hasAnimatedInitial = false;
    let activeRaf = null;
    let localFloor = 0;
    let lastTarget = 0;

    function applyText(num) {
      const safeNum = Math.max(0, Math.round(num));
      const formatted = safeNum.toLocaleString('en-IN');
      const label = safeNum === 1 ? 'Application Received' : 'Applications Received';
      countEls.forEach(el => {
        el.textContent = formatted;
      });
      labelEls.forEach(el => {
        el.textContent = label;
      });
    }

    function triggerPulse() {
      if (prefersReduced) return;
      counterPills.forEach(pill => {
        pill.classList.remove('is-updating');
        void pill.offsetWidth;
        pill.classList.add('is-updating');
      });
    }

    function animateTo(targetRaw, durationMs) {
      const target = Math.max(BASE_COUNT, localFloor, parseInt(String(targetRaw), 10) || BASE_COUNT);
      lastTarget = target;

      if (prefersReduced) {
        displayedCount = target;
        applyText(target);
        return;
      }

      if (activeRaf !== null) {
        cancelAnimationFrame(activeRaf);
        activeRaf = null;
      }

      const startValue = displayedCount;
      if (hasAnimatedInitial && startValue === target) return;

      const isIncrement = hasAnimatedInitial && target > startValue;
      const startTime = performance.now();

      function tick(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / durationMs, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(startValue + (target - startValue) * eased);
        displayedCount = current;
        applyText(current);

        if (progress < 1) {
          activeRaf = requestAnimationFrame(tick);
        } else {
          displayedCount = target;
          applyText(target);
          activeRaf = null;
          if (isIncrement) triggerPulse();
        }
      }

      if (!hasAnimatedInitial) {
        hasAnimatedInitial = true;
        triggerPulse();
      }
      activeRaf = requestAnimationFrame(tick);
    }

    async function fetchCount() {
      try {
        const res = await fetch('/api/scholarship/count', {
          method: 'GET',
          cache: 'no-store',
        });
        if (!res.ok) {
          if (!hasAnimatedInitial) animateTo(BASE_COUNT, 1100);
          return;
        }
        const data = await res.json().catch(() => ({}));
        if (data && data.ok && typeof data.count === 'number') {
          animateTo(data.count, hasAnimatedInitial ? 650 : 1100);
        } else if (!hasAnimatedInitial) {
          animateTo(BASE_COUNT, 1100);
        }
      } catch (_err) {
        if (!hasAnimatedInitial) animateTo(BASE_COUNT, 1100);
      }
    }

    window.refreshSubmissionCount = fetchCount;
    // Called right after a successful application: count goes up by 1 at once,
    // then re-syncs with the Google Sheet a few seconds later.
    window.bumpSubmissionCount = () => {
      localFloor = Math.max(lastTarget, displayedCount, BASE_COUNT) + 1;
      animateTo(localFloor, 650);
      setTimeout(fetchCount, 4000);
    };
    animateTo(BASE_COUNT, 1100);
    fetchCount();

    setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchCount();
      }
    }, 30000);
  }

  /* ========================================================================
     INITIALIZATION
     ======================================================================== */
  function init() {
    initNavigationAndScroll();
    initApplyLinks();
    initScrollReveal();
    initStatCounters();
    initLiveSubmissionCounter();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
