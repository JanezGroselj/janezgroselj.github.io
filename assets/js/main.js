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

  // 2. Native background video controller for mobile & desktop
  //    Plays only the visible panel video and pauses off-screen videos
  //    so Android Chrome / iOS Safari never hit hardware decoder limits.
  const panelVideos = Array.from(document.querySelectorAll('video.panel-video'));
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (panelVideos.length > 0 && !prefersReducedMotion) {
    const hydrateVideo = (video) => {
      if (video.dataset.hydrated) return;
      const sources = video.querySelectorAll('source[data-src]');
      if (sources.length > 0) {
        sources.forEach((source) => {
          source.src = source.dataset.src;
          source.removeAttribute('data-src');
        });
        video.load();
      }
      video.dataset.hydrated = 'true';
    };

    const safePlay = (video) => {
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      const p = video.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {});
      }
    };

    const visibleVideos = new Set();

    if ('IntersectionObserver' in window) {
      const videoObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const video = entry.target;
            if (entry.isIntersecting) {
              visibleVideos.add(video);
              hydrateVideo(video);
              safePlay(video);
            } else {
              visibleVideos.delete(video);
              if (!video.paused) {
                video.pause();
              }
            }
          });
        },
        { rootMargin: '150px 0px', threshold: 0.15 }
      );

      panelVideos.forEach((video) => {
        video.muted = true;
        video.defaultMuted = true;
        videoObserver.observe(video);
      });
    } else {
      panelVideos.forEach((video) => {
        hydrateVideo(video);
        safePlay(video);
      });
    }

    // Fallback: if mobile browser waits for first user gesture, start visible video immediately
    const resumeVisible = () => {
      visibleVideos.forEach((video) => {
        if (video.paused) safePlay(video);
      });
    };
    window.addEventListener('touchstart', resumeVisible, { passive: true, once: true });
    window.addEventListener('click', resumeVisible, { passive: true, once: true });
  }

  // 3. Lazy-load any remaining data-src iframes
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

  // 4. Subtle fade-in reveal for editorial content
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
