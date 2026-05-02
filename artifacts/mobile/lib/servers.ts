export interface StreamServer {
  id: string;
  name: string;
  logo: string;
  getMovieUrl: (tmdbId: number) => string;
  getTVUrl: (tmdbId: number, season: number, episode: number) => string;
  quality?: string;
  note?: string;
}

export const STREAM_SERVERS: StreamServer[] = [
  {
    id: "vidsrc",
    name: "VidSrc",
    logo: "play-circle",
    getMovieUrl: (id) => `https://vidsrc.cc/v2/embed/movie/${id}`,
    getTVUrl: (id, s, e) => `https://vidsrc.cc/v2/embed/tv/${id}/${s}/${e}`,
    quality: "HD",
  },
  {
    id: "vidlink",
    name: "VidLink",
    logo: "link",
    getMovieUrl: (id) => `https://vidlink.pro/movie/${id}?autoplay=true`,
    getTVUrl: (id, s, e) => `https://vidlink.pro/tv/${id}/${s}/${e}?autoplay=true`,
    quality: "HD",
  },
  {
    id: "vidfast",
    name: "VidFast",
    logo: "zap",
    getMovieUrl: (id) => `https://vidfast.pro/movie/${id}?autoplay=true`,
    getTVUrl: (id, s, e) => `https://vidfast.pro/tv/${id}/${s}/${e}?autoplay=true`,
    quality: "4K",
  },
  {
    id: "embed",
    name: "EmbedSu",
    logo: "film",
    getMovieUrl: (id) => `https://embed.su/embed/movie/${id}`,
    getTVUrl: (id, s, e) => `https://embed.su/embed/tv/${id}/${s}/${e}`,
    quality: "HD",
  },
  {
    id: "autoembed",
    name: "AutoEmbed",
    logo: "tv",
    getMovieUrl: (id) => `https://player.autoembed.cc/embed/movie/${id}`,
    getTVUrl: (id, s, e) => `https://player.autoembed.cc/embed/tv/${id}/${s}/${e}`,
    quality: "HD",
  },
];

export const AD_BLOCK_SCRIPT = `
(function() {
  'use strict';
  
  // Block popup windows
  window.open = function() { return null; };
  window.alert = function() {};
  window.confirm = function() { return false; };
  window.prompt = function() { return null; };
  
  // Remove ad elements
  function removeAds() {
    const adSelectors = [
      '[class*="ad"]', '[id*="ad"]',
      '[class*="popup"]', '[id*="popup"]',
      '[class*="overlay"]', '[id*="overlay"]',
      '[class*="banner"]', '[id*="banner"]',
      'iframe[src*="ads"]',
      '.adsbygoogle', '#google_ads',
      '[class*="sponsor"]',
      'div[style*="z-index: 9999"]',
      'div[style*="z-index:9999"]',
    ];
    adSelectors.forEach(sel => {
      try {
        document.querySelectorAll(sel).forEach(el => {
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 && rect.height === 0) return;
          if (el.tagName === 'VIDEO' || el.tagName === 'IFRAME') return;
          const style = window.getComputedStyle(el);
          if (style.position === 'fixed' || style.position === 'absolute') {
            if (!el.closest('video')) el.remove();
          }
        });
      } catch(e) {}
    });
  }
  
  // Block redirect attempts
  const _pushState = history.pushState.bind(history);
  history.pushState = function(state, title, url) {
    if (url && typeof url === 'string') {
      const current = window.location.hostname;
      try {
        const next = new URL(url, window.location.href).hostname;
        if (next !== current && next !== '' && !url.startsWith('#')) {
          return;
        }
      } catch(e) {}
    }
    return _pushState(state, title, url);
  };

  // Intercept navigation
  document.addEventListener('click', function(e) {
    const target = e.target;
    if (!target) return;
    const anchor = target.closest ? target.closest('a') : null;
    if (anchor) {
      const href = anchor.getAttribute('href') || '';
      if (href.startsWith('http') && !href.includes(window.location.hostname)) {
        const isVideoControl = anchor.closest('video') !== null;
        if (!isVideoControl) {
          e.preventDefault();
          e.stopPropagation();
        }
      }
    }
  }, true);

  // Run ad removal on load and periodically
  removeAds();
  setInterval(removeAds, 1500);
  
  // Observer for dynamic content
  const observer = new MutationObserver(() => removeAds());
  observer.observe(document.documentElement, { childList: true, subtree: true });
  
  // Force video to fullscreen when it plays
  document.addEventListener('play', function(e) {
    const video = e.target;
    if (video && video.tagName === 'VIDEO') {
      video.setAttribute('playsinline', 'true');
      video.setAttribute('controls', 'true');
    }
  }, true);
  
  console.log('[CinemaApp] Ad blocker active');
})();
`;
