(() => {
  'use strict';

  const BUNNY_LIBRARY_ID = '396477';
  const BUNNY_CDN_HOST = 'vz-26b33c1a-06d.b-cdn.net';

  // 1. Subtle backdrop blur on fixed header after scrolling
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 32);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // 2. Homepage Background Video Controller
  //    Desktop: Bunny adaptive HLS iframe (up to 4K, pre-mounted ahead of scroll)
  //    Mobile:  Native HTML5 <video> MP4 with single-active-decoder play/pause
  const mediaPanels = Array.from(document.querySelectorAll('.panel-media[data-video-id]'));
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile =
    window.matchMedia && window.matchMedia('(max-width: 900px), (pointer: coarse)').matches;

  if (mediaPanels.length > 0 && !prefersReducedMotion) {
    if (!isMobile) {
      // --- DESKTOP: Adaptive 4K Bunny Stream iframes ---
      const mountDesktopIframe = (container) => {
        if (container.dataset.mounted) return;
        const id = container.dataset.videoId;
        const title = container.dataset.videoTitle || 'Installation background video';

        const frame = document.createElement('div');
        frame.className = 'panel-video-frame';

        const iframe = document.createElement('iframe');
        iframe.src = `https://iframe.mediadelivery.net/embed/${BUNNY_LIBRARY_ID}/${id}?autoplay=true&loop=true&muted=true&preload=true&responsive=false&playsinline=true`;
        iframe.title = title;
        iframe.allow = 'accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;';
        iframe.allowFullscreen = true;

        frame.appendChild(iframe);
        container.appendChild(frame);
        container.dataset.mounted = 'true';
      };

      if ('IntersectionObserver' in window) {
        const desktopObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                mountDesktopIframe(entry.target);
                desktopObserver.unobserve(entry.target);
              }
            });
          },
          { rootMargin: '800px 0px' }
        );

        mediaPanels.forEach((panel) => {
          if (panel.dataset.eager === 'true') {
            mountDesktopIframe(panel);
          } else {
            desktopObserver.observe(panel);
          }
        });
      } else {
        mediaPanels.forEach(mountDesktopIframe);
      }
    } else {
      // --- MOBILE: Native <video> MP4 for reliable Android Chrome & iOS autoplay ---
      const safePlay = (video) => {
        video.muted = true;
        video.defaultMuted = true;
        video.playsInline = true;
        const attempt = video.play();
        if (attempt && typeof attempt.catch === 'function') {
          attempt.catch(() => {});
        }
      };

      const createMobileVideo = (container) => {
        const id = container.dataset.videoId;
        const video = document.createElement('video');
        video.className = 'panel-video';
        video.autoplay = true;
        video.muted = true;
        video.defaultMuted = true;
        video.loop = true;
        video.playsInline = true;
        video.setAttribute('autoplay', '');
        video.setAttribute('muted', '');
        video.setAttribute('loop', '');
        video.setAttribute('playsinline', '');
        video.setAttribute('webkit-playsinline', '');
        video.setAttribute('aria-hidden', 'true');
        video.preload = 'metadata';
        video.poster = `https://${BUNNY_CDN_HOST}/${id}/thumbnail.jpg`;

        const urls = [
          `https://${BUNNY_CDN_HOST}/${id}/play_1080p.mp4`,
          `https://${BUNNY_CDN_HOST}/${id}/play_720p.mp4`,
          `https://${BUNNY_CDN_HOST}/${id}/original`
        ];

        urls.forEach((url) => {
          const source = document.createElement('source');
          source.src = url;
          source.type = 'video/mp4';
          video.appendChild(source);
        });

        // Start playback as soon as enough data is ready if currently in view
        video.addEventListener('canplay', () => {
          if (video.dataset.inView === 'true' && video.paused) {
            safePlay(video);
          }
        });

        container.appendChild(video);
        return video;
      };

      const mobileVideos = mediaPanels.map(createMobileVideo);

      if ('IntersectionObserver' in window) {
        const mobileObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              const video = entry.target;
              if (entry.isIntersecting) {
                video.dataset.inView = 'true';
                safePlay(video);
              } else {
                video.dataset.inView = 'false';
                if (!video.paused) {
                  video.pause();
                }
              }
            });
          },
          { threshold: 0.25 }
        );

        mobileVideos.forEach((video) => mobileObserver.observe(video));
      } else {
        mobileVideos.forEach((video) => {
          video.dataset.inView = 'true';
          safePlay(video);
        });
      }

      // Gentle gesture fallback if Android Chrome pauses until first tap/scroll
      const kickVisibleVideos = () => {
        mobileVideos.forEach((video) => {
          if (video.dataset.inView === 'true' && video.paused) {
            safePlay(video);
          }
        });
      };
      window.addEventListener('touchstart', kickVisibleVideos, { passive: true });
      window.addEventListener('scroll', kickVisibleVideos, { passive: true });
    }
  }

  // 3. Lazy-load any remaining data-src iframes on subpages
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
