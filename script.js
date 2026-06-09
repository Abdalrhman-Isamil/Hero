/**
 * PixelCraft – script.js
 * Landing Page Interactions & Animations
 */

'use strict';

/* ================================================
   UTILITY: Debounce
   ================================================ */
function debounce(fn, wait) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), wait);
  };
}

/* ================================================
   UTILITY: easeOutQuart
   ================================================ */
function easeOutQuart(t) {
  return 1 - Math.pow(1 - t, 4);
}

/* ================================================
   MODULE: Navbar
   - Adds scrolled class on scroll
   - Active link highlighting based on scroll position
   ================================================ */
(function initNavbar() {
  const navbar    = document.getElementById('navbar');
  const navLinks  = document.querySelectorAll('.nav-link');
  const sections  = document.querySelectorAll('section[id]');
  const hamburger = document.getElementById('hamburger');
  const navMenu   = document.getElementById('nav-links');

  if (!navbar) return;

  // Scrolled state
  function updateNavbar() {
    const scrolled = window.scrollY > 20;
    navbar.classList.toggle('scrolled', scrolled);
  }

  // Active section highlighting
  function updateActiveLink() {
    const scrollMid = window.scrollY + window.innerHeight / 2;

    let activeSectionId = null;
    sections.forEach((section) => {
      const top    = section.offsetTop;
      const bottom = top + section.offsetHeight;
      if (scrollMid >= top && scrollMid < bottom) {
        activeSectionId = section.id;
      }
    });

    navLinks.forEach((link) => {
      const href = link.getAttribute('href');
      if (href && activeSectionId && href === `#${activeSectionId}`) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  }

  // Hamburger toggle
  if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
      const isOpen = hamburger.classList.toggle('open');
      navMenu.classList.toggle('open', isOpen);
      hamburger.setAttribute('aria-expanded', String(isOpen));
    });

    // Close menu on nav link click
    navMenu.querySelectorAll('.nav-link').forEach((link) => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('open');
        navMenu.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
      });
    });

    // Close menu on outside click
    document.addEventListener('click', (e) => {
      if (!navbar.contains(e.target)) {
        hamburger.classList.remove('open');
        navMenu.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  window.addEventListener('scroll', debounce(updateActiveLink, 50), { passive: true });
  window.addEventListener('scroll', updateNavbar, { passive: true });
  updateNavbar();
  updateActiveLink();
})();

/* ================================================
   MODULE: Smooth Scrolling
   - Intercepts all anchor clicks and smoothly scrolls
   ================================================ */
(function initSmoothScroll() {
  document.addEventListener('click', (e) => {
    const anchor = e.target.closest('a[href^="#"]');
    if (!anchor) return;

    const targetId = anchor.getAttribute('href');
    if (targetId === '#') return;

    const target = document.querySelector(targetId);
    if (!target) return;

    e.preventDefault();

    const navHeight = parseInt(
      getComputedStyle(document.documentElement).getPropertyValue('--nav-height'),
      10
    ) || 72;

    const targetTop = target.getBoundingClientRect().top + window.scrollY - navHeight - 16;

    window.scrollTo({ top: targetTop, behavior: 'smooth' });
  });
})();

/* ================================================
   MODULE: Scroll Reveal
   - Animates elements into view using IntersectionObserver
   ================================================ */
(function initScrollReveal() {
  const revealEls = document.querySelectorAll(
    '.feature-card, .pricing-card, .section-header, .cta-content'
  );

  if (!revealEls.length) return;

  // Add reveal class and stagger delays
  revealEls.forEach((el, i) => {
    el.classList.add('reveal');
    // Stagger cards within grids
    const parent = el.parentElement;
    if (parent) {
      const siblings = Array.from(parent.children);
      const idx = siblings.indexOf(el);
      if (idx > 0) {
        el.classList.add(`reveal-delay-${Math.min(idx, 3)}`);
      }
    }
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  revealEls.forEach((el) => observer.observe(el));
})();

/* ================================================
   MODULE: Counter Animation
   - Animates stat numbers from 0 to their target value
   ================================================ */
(function initCounters() {
  const counters = document.querySelectorAll('.stat-number[data-target]');
  if (!counters.length) return;

  const DURATION = 1800; // ms

  function animateCounter(el) {
    const target   = parseInt(el.dataset.target, 10);
    const start    = performance.now();

    function update(now) {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / DURATION, 1);
      const value    = Math.round(easeOutQuart(progress) * target);

      el.textContent = value.toLocaleString();

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        el.textContent = target.toLocaleString();
      }
    }

    requestAnimationFrame(update);
  }

  // Trigger only when stats scroll into view
  const heroStats = document.querySelector('.hero-stats');
  if (!heroStats) return;

  const statsObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          counters.forEach((counter) => animateCounter(counter));
          statsObserver.disconnect();
        }
      });
    },
    { threshold: 0.5 }
  );

  statsObserver.observe(heroStats);
})();

/* ================================================
   MODULE: Scroll To Top Button
   ================================================ */
(function initScrollTop() {
  const btn = document.getElementById('scroll-top-btn');
  if (!btn) return;

  function toggleVisibility() {
    btn.classList.toggle('visible', window.scrollY > 400);
  }

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  window.addEventListener('scroll', debounce(toggleVisibility, 50), { passive: true });
  toggleVisibility();
})();

/* ================================================
   MODULE: Button Ripple Effect
   - Creates a material-style ripple on button click
   ================================================ */
(function initRipple() {
  const buttons = document.querySelectorAll('.btn');

  buttons.forEach((btn) => {
    btn.addEventListener('click', function (e) {
      // Create ripple element
      const ripple   = document.createElement('span');
      const rect     = btn.getBoundingClientRect();
      const size     = Math.max(rect.width, rect.height) * 2;
      const x        = e.clientX - rect.left - size / 2;
      const y        = e.clientY - rect.top  - size / 2;

      ripple.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.25);
        left: ${x}px;
        top: ${y}px;
        pointer-events: none;
        transform: scale(0);
        animation: rippleAnim 0.55s ease-out forwards;
        z-index: 0;
      `;

      // Inject keyframes once
      if (!document.getElementById('ripple-style')) {
        const style = document.createElement('style');
        style.id = 'ripple-style';
        style.textContent = `
          @keyframes rippleAnim {
            to { transform: scale(1); opacity: 0; }
          }
        `;
        document.head.appendChild(style);
      }

      btn.appendChild(ripple);
      setTimeout(() => ripple.remove(), 600);
    });
  });
})();

/* ================================================
   MODULE: Pricing Card Hover Glow
   - Adds a subtle glow track effect on mouse move
   ================================================ */
(function initCardGlow() {
  const cards = document.querySelectorAll('.pricing-card:not(.pricing-card--recommended), .feature-card');

  cards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect  = card.getBoundingClientRect();
      const x     = ((e.clientX - rect.left) / rect.width)  * 100;
      const y     = ((e.clientY - rect.top)  / rect.height) * 100;

      card.style.setProperty('--glow-x', `${x}%`);
      card.style.setProperty('--glow-y', `${y}%`);
      card.style.background = `
        radial-gradient(
          circle at ${x}% ${y}%,
          rgba(37, 99, 235, 0.05) 0%,
          var(--color-white) 60%
        )
      `;
    });

    card.addEventListener('mouseleave', () => {
      card.style.background = '';
    });
  });
})();

/* ================================================
   MODULE: Feature Card Tilt
   - Subtle 3D tilt effect on feature cards
   ================================================ */
(function initTilt() {
  // Only on non-touch devices
  if (window.matchMedia('(hover: none)').matches) return;

  const cards = document.querySelectorAll('.feature-card');
  const MAX_TILT = 6;

  cards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const cx   = rect.left + rect.width  / 2;
      const cy   = rect.top  + rect.height / 2;
      const dx   = (e.clientX - cx) / (rect.width  / 2);
      const dy   = (e.clientY - cy) / (rect.height / 2);

      const tiltX = -dy * MAX_TILT;
      const tiltY =  dx * MAX_TILT;

      card.style.transform = `perspective(800px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-6px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();

/* ================================================
   MODULE: Keyboard accessibility
   - Allows Enter/Space on focusable cards
   ================================================ */
(function initCardKeyboard() {
  const cards = document.querySelectorAll('.feature-card[tabindex], .pricing-card[tabindex]');

  cards.forEach((card) => {
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const link = card.querySelector('a.btn');
        if (link) link.click();
      }
    });
  });
})();
