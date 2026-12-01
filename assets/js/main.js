(() => {
  'use strict';

  // 1. Subtle backdrop blur on fixed header after scrolling
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 32);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // 2. Lazy-load Bunny CDN background iframes as panels approach viewport
  const lazyIframes = document.querySelectorAll('iframe[data-src]');
  if (lazyIframes.length > 0 && 'IntersectionObserver' in window) {
    const iframeObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const iframe = entry.target;
            iframe.src = iframe.dataset.src;
            iframe.removeAttribute('data-src');
            iframeObserver.unobserve(iframe);
          }
        });
      },
      { rootMargin: '300px 0px' }
    );
    lazyIframes.forEach((iframe) => iframeObserver.observe(iframe));
  } else {
    lazyIframes.forEach((iframe) => {
      iframe.src = iframe.dataset.src;
      iframe.removeAttribute('data-src');
    });
  }

  // 3. Subtle fade-in reveal for editorial content
  const reveals = document.querySelectorAll('.reveal');
  if (reveals.length > 0 && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    reveals.forEach((el) => revealObserver.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }
})();
