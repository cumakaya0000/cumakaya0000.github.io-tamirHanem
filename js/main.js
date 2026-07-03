/* ============================================
   Tamiranem - Main JavaScript
   Navigation, scroll effects, accessibility
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  // ── Reading Progress Bar ──
  const progressBar = document.querySelector('.reading-progress');
  if (progressBar) {
    window.addEventListener('scroll', () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      progressBar.style.width = progress + '%';
    }, { passive: true });
  }

  // ── Navbar Scroll Effect ──
  const navbar = document.querySelector('.navbar');
  if (navbar) {
    let lastScroll = 0;
    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY;
      if (scrollY > 60) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
      lastScroll = scrollY;
    }, { passive: true });
  }

  // ── Mobile Menu ──
  const hamburger = document.querySelector('.hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      mobileMenu.classList.toggle('open');
      document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
      hamburger.setAttribute('aria-expanded', mobileMenu.classList.contains('open'));
    });

    // Close on link click
    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        mobileMenu.classList.remove('open');
        document.body.style.overflow = '';
        hamburger.setAttribute('aria-expanded', 'false');
      });
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
        hamburger.classList.remove('active');
        mobileMenu.classList.remove('open');
        document.body.style.overflow = '';
        hamburger.setAttribute('aria-expanded', 'false');
        hamburger.focus();
      }
    });
  }

  // ── Theme Toggle ──
  const themeToggle = document.getElementById('theme-toggle');
  const themeIcon = document.getElementById('theme-icon');
  
  if (themeToggle && themeIcon) {
    // Check saved theme
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
      themeIcon.textContent = '☀️';
    } else {
      // Default is light
      document.documentElement.removeAttribute('data-theme');
      themeIcon.textContent = '🌙';
    }

    themeToggle.addEventListener('click', () => {
      if (document.documentElement.getAttribute('data-theme') === 'dark') {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('theme', 'light');
        themeIcon.textContent = '🌙';
      } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('theme', 'dark');
        themeIcon.textContent = '☀️';
      }
    });
  }

  // ── Scroll Reveal (Intersection Observer) ──
  const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');
  if (revealElements.length > 0 && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    revealElements.forEach(el => revealObserver.observe(el));
  }

  // ── Counter Animation ──
  const counters = document.querySelectorAll('[data-count]');
  if (counters.length > 0 && 'IntersectionObserver' in window) {
    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(el => counterObserver.observe(el));
  }

  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-count'), 10);
    const suffix = el.getAttribute('data-suffix') || '';
    const prefix = el.getAttribute('data-prefix') || '';
    const duration = 1800;
    const start = performance.now();

    function update(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(target * eased);
      el.textContent = prefix + current.toLocaleString('tr-TR') + suffix;
      if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  }

  // ── Smooth Scroll for Anchor Links ──
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        // Update URL hash
        history.pushState(null, '', href);
      }
    });
  });

  // ── Hero Carousel Controls ──
  const heroCarousel = document.querySelector('.hero-image-wrap');
  const heroCarouselImage = heroCarousel?.querySelector('.hero-carousel-img');
  const heroCarouselItems = heroCarousel?.querySelectorAll('.hero-carousel-data [data-src]') || [];
  const heroPrevBtn = heroCarousel?.querySelector('.hero-carousel-prev');
  const heroNextBtn = heroCarousel?.querySelector('.hero-carousel-next');

  if (heroCarousel && heroCarouselImage && heroCarouselItems.length > 0 && heroPrevBtn && heroNextBtn) {
    const heroImages = Array.from(heroCarouselItems).map(item => item.dataset.src).filter(Boolean);
    let currentHeroIndex = parseInt(heroCarousel.dataset.currentIndex, 10) || 0;

    const updateHeroImage = (index) => {
      currentHeroIndex = ((index % heroImages.length) + heroImages.length) % heroImages.length;
      heroCarousel.dataset.currentIndex = currentHeroIndex;
      heroCarouselImage.src = heroImages[currentHeroIndex];
      heroCarouselImage.alt = `Servis görseli ${currentHeroIndex + 1}`;
    };

    const startHeroAutoAdvance = () => {
      return window.setInterval(() => {
        updateHeroImage(currentHeroIndex + 1);
      }, 1500);
    };

    let heroAutoAdvance = startHeroAutoAdvance();

    const resetHeroAutoAdvance = () => {
      window.clearInterval(heroAutoAdvance);
      heroAutoAdvance = startHeroAutoAdvance();
    };

    heroPrevBtn.addEventListener('click', () => {
      updateHeroImage(currentHeroIndex - 1);
      resetHeroAutoAdvance();
    });

    heroNextBtn.addEventListener('click', () => {
      updateHeroImage(currentHeroIndex + 1);
      resetHeroAutoAdvance();
    });
  }

  // ── Active Nav Link Highlight ──
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href && (href === currentPath || (currentPath === '' && href === 'index.html'))) {
      link.classList.add('active');
    }
  });

  // ── Cookie Banner ──
  const cookieBanner = document.getElementById('cookie-banner');
  if (cookieBanner) {
    if (!localStorage.getItem('tamiranem-cookies-accepted')) {
      setTimeout(() => cookieBanner.classList.add('show'), 1500);
    }
  }

  const cookieAccept = document.getElementById('cookie-accept');
  if (cookieAccept) {
    cookieAccept.addEventListener('click', () => {
      localStorage.setItem('tamiranem-cookies-accepted', 'true');
      cookieBanner.classList.remove('show');
    });
  }

  const cookieReject = document.getElementById('cookie-reject');
  if (cookieReject) {
    cookieReject.addEventListener('click', () => {
      localStorage.setItem('tamiranem-cookies-accepted', 'minimal');
      cookieBanner.classList.remove('show');
    });
  }

  // ── Contact Form Validation ──
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
      e.preventDefault();
      let valid = true;

      // Clear previous errors
      this.querySelectorAll('.form-error').forEach(err => err.remove());
      this.querySelectorAll('.form-control.error').forEach(el => el.classList.remove('error'));

      // Required fields
      this.querySelectorAll('[required]').forEach(field => {
        if (!field.value.trim()) {
          valid = false;
          field.classList.add('error');
          const error = document.createElement('span');
          error.className = 'form-error';
          error.textContent = 'Bu alan zorunludur.';
          field.parentNode.appendChild(error);
        }
      });

      // Email validation
      const emailField = this.querySelector('[type="email"]');
      if (emailField && emailField.value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailField.value)) {
          valid = false;
          emailField.classList.add('error');
          const error = document.createElement('span');
          error.className = 'form-error';
          error.textContent = 'Geçerli bir e-posta adresi girin.';
          emailField.parentNode.appendChild(error);
        }
      }

      // Phone validation
      const phoneField = this.querySelector('[type="tel"]');
      if (phoneField && phoneField.value) {
        const phoneRegex = /^[\d\s\+\-\(\)]{10,}$/;
        if (!phoneRegex.test(phoneField.value)) {
          valid = false;
          phoneField.classList.add('error');
          const error = document.createElement('span');
          error.className = 'form-error';
          error.textContent = 'Geçerli bir telefon numarası girin.';
          phoneField.parentNode.appendChild(error);
        }
      }

      if (valid) {
        const btn = this.querySelector('button[type="submit"]');
        const originalText = btn.innerHTML;
        btn.innerHTML = '✓ Mesajınız Gönderildi!';
        btn.disabled = true;
        btn.style.background = 'linear-gradient(135deg, #10b981, #059669)';
        setTimeout(() => {
          btn.innerHTML = originalText;
          btn.disabled = false;
          btn.style.background = '';
          this.reset();
        }, 3000);
      }
    });
  }

  // ── Mark Today in Hours ──
  const hourRows = document.querySelectorAll('.hour-row');
  if (hourRows.length > 0) {
    const days = ['pazar', 'pazartesi', 'sali', 'carsamba', 'persembe', 'cuma', 'cumartesi'];
    const today = days[new Date().getDay()];
    hourRows.forEach(row => {
      if (row.getAttribute('data-day') === today) {
        row.classList.add('today');
      }
    });
  }

  // ── Back to Top Button ──
  const backToTop = document.getElementById('back-to-top');
  if (backToTop) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 600) {
        backToTop.style.opacity = '1';
        backToTop.style.pointerEvents = 'auto';
      } else {
        backToTop.style.opacity = '0';
        backToTop.style.pointerEvents = 'none';
      }
    }, { passive: true });

    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ── Social Share Buttons ──
  document.querySelectorAll('.share-btn[data-share]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const type = btn.getAttribute('data-share');
      const url = encodeURIComponent(window.location.href);
      const title = encodeURIComponent(document.title);
      let shareUrl = '';

      switch (type) {
        case 'twitter':
          shareUrl = `https://twitter.com/intent/tweet?url=${url}&text=${title}`;
          break;
        case 'facebook':
          shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${url}`;
          break;
        case 'linkedin':
          shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
          break;
        case 'whatsapp':
          shareUrl = `https://wa.me/?text=${title}%20${url}`;
          break;
        case 'copy':
          navigator.clipboard.writeText(window.location.href).then(() => {
            btn.innerHTML = '✓';
            setTimeout(() => { btn.innerHTML = '🔗'; }, 2000);
          });
          return;
      }

      if (shareUrl) {
        window.open(shareUrl, '_blank', 'width=600,height=400');
      }
    });
  });

  // ── Reading Time Estimator ──
  const readingTimeEls = document.querySelectorAll('[data-reading-time]');
  readingTimeEls.forEach(el => {
    const article = document.querySelector('.article-content') || document.querySelector('main');
    if (article) {
      const text = article.textContent || '';
      const wordCount = text.trim().split(/\s+/).length;
      const readingTime = Math.ceil(wordCount / 200);
      el.textContent = readingTime + ' dk okuma';
    }
  });

  // ── Floating Contact Menu Toggle for Mobile ──
  const floatingToggle = document.getElementById('floating-toggle');
  const floatingContact = document.getElementById('floating-contact');
  if (floatingToggle && floatingContact) {
    floatingToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const isExpanded = floatingToggle.getAttribute('aria-expanded') === 'true';
      floatingToggle.setAttribute('aria-expanded', !isExpanded);
      floatingContact.classList.toggle('active');
    });

    document.addEventListener('click', () => {
      floatingToggle.setAttribute('aria-expanded', 'false');
      floatingContact.classList.remove('active');
    });
  }

});

