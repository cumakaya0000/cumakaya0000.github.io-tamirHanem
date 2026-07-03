/* ============================================
   Tamiranem - Lazy Loading
   Intersection Observer based image lazy load
   with decode async support
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  if (!('IntersectionObserver' in window)) {
    // Fallback: load all images immediately
    document.querySelectorAll('img[data-src]').forEach(img => {
      img.src = img.getAttribute('data-src');
      if (img.hasAttribute('data-srcset')) {
        img.srcset = img.getAttribute('data-srcset');
      }
    });
    return;
  }

  const lazyObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;

        if (el.tagName === 'IMG') {
          // Set src
          if (el.hasAttribute('data-src')) {
            el.src = el.getAttribute('data-src');
            el.removeAttribute('data-src');
          }
          // Set srcset for responsive images
          if (el.hasAttribute('data-srcset')) {
            el.srcset = el.getAttribute('data-srcset');
            el.removeAttribute('data-srcset');
          }
          // Set sizes
          if (el.hasAttribute('data-sizes')) {
            el.sizes = el.getAttribute('data-sizes');
            el.removeAttribute('data-sizes');
          }

          // Decode async if supported
          if ('decode' in el) {
            el.decode().then(() => {
              el.classList.add('loaded');
            }).catch(() => {
              el.classList.add('loaded');
            });
          } else {
            el.classList.add('loaded');
          }
        }

        // Background images
        if (el.hasAttribute('data-bg')) {
          el.style.backgroundImage = `url(${el.getAttribute('data-bg')})`;
          el.removeAttribute('data-bg');
          el.classList.add('loaded');
        }

        // Iframe lazy loading (for maps, videos)
        if (el.tagName === 'IFRAME' && el.hasAttribute('data-src')) {
          el.src = el.getAttribute('data-src');
          el.removeAttribute('data-src');
          el.classList.add('loaded');
        }

        lazyObserver.unobserve(el);
      }
    });
  }, {
    rootMargin: '200px 0px',
    threshold: 0.01
  });

  // Observe all lazy elements
  document.querySelectorAll('img[data-src], [data-bg], iframe[data-src]').forEach(el => {
    lazyObserver.observe(el);
  });
});
