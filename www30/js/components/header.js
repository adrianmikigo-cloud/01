/**
 * BETBOARD — Header & Navigation
 * Sticky header, mobile menu, scroll effects
 */

(function() {
  'use strict';

  const header = document.getElementById('siteHeader');
  const menuToggle = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileNavList = document.getElementById('mobileNavList');
  const navLinks = mobileNavList ? mobileNavList.querySelectorAll('.mobile-menu__link') : [];

  // --- Sticky header scroll effect ---
  function handleScroll() {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
      header.setAttribute('data-state', 'scrolled');
    } else {
      header.classList.remove('scrolled');
      header.setAttribute('data-state', 'top');
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });

  // --- Mobile menu toggle ---
  function toggleMobileMenu(open) {
    const isOpen = open !== undefined ? open : !mobileMenu.classList.contains('active');

    mobileMenu.classList.toggle('active', isOpen);
    menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    mobileMenu.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
    document.body.classList.toggle('menu-open', isOpen);
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', function(e) {
      e.stopPropagation();
      toggleMobileMenu();
    });
  }

  // --- Mobile menu link click ---
  if (navLinks.length) {
    navLinks.forEach(function(link) {
      link.addEventListener('click', function() {
        toggleMobileMenu(false);
      });
    });
  }

  // --- Close mobile menu on escape ---
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && mobileMenu.classList.contains('active')) {
      toggleMobileMenu(false);
      menuToggle.focus();
    }
  });

  // --- Close mobile menu on backdrop click ---
  mobileMenu.addEventListener('click', function(e) {
    if (e.target === mobileMenu) {
      toggleMobileMenu(false);
    }
  });

  // --- Active nav link on scroll ---
  const sections = document.querySelectorAll('section[id]');
  const primaryNavLinks = document.querySelectorAll('.site-nav__link');

  function updateActiveNav() {
    let currentSection = '';

    sections.forEach(function(section) {
      const top = section.offsetTop - 100;
      const bottom = top + section.offsetHeight;

      if (window.scrollY >= top && window.scrollY < bottom) {
        currentSection = section.getAttribute('id');
      }
    });

    if (currentSection) {
      primaryNavLinks.forEach(function(link) {
        link.classList.remove('is-active');
        link.removeAttribute('aria-current');

        if (link.getAttribute('href') === '#' + currentSection) {
          link.classList.add('is-active');
          link.setAttribute('aria-current', 'true');
        }
      });
    }
  }

  window.addEventListener('scroll', updateActiveNav, { passive: true });
  window.addEventListener('resize', updateActiveNav, { passive: true });

  // --- Smooth scroll for nav links ---
  document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const headerHeight = header.offsetHeight;
        const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight - 20;

        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });

        // Update URL hash without jumping
        if (history.pushState) {
          history.pushState(null, '', targetId);
        }
      }
    });
  });

  // --- Initial state ---
  handleScroll();
  updateActiveNav();
})();
