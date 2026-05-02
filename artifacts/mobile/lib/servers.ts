export interface StreamServer {
  id: string;
  name: string;
  getMovieUrl: (id: number, title?: string) => string;
  getTVUrl: (id: number, season: number, episode: number, title?: string) => string;
  hasAds?: boolean;
}

export const STREAM_SERVERS: StreamServer[] = [
  {
    id: "fast",
    name: "FAST",
    getMovieUrl: (id) => `https://vidfast.pro/movie/${id}`,
    getTVUrl: (id, s, e) => `https://vidfast.pro/tv/${id}/${s}/${e}`,
  },
  {
    id: "eybt",
    name: "EYBT",
    getMovieUrl: (id) =>
      `https://vidrock.net/movie/${id}?autoplay=true&autonext=true&theme=FF0000&download=false&lang=ar`,
    getTVUrl: (id, s, e) =>
      `https://vidrock.net/tv/${id}/${s}/${e}?autoplay=true&autonext=true&theme=FF0000&download=false&lang=ar`,
  },
  {
    id: "light",
    name: "LIGHT",
    getMovieUrl: (id) => `https://vidsrcme.ru/embed/movie?tmdb=${id}`,
    getTVUrl: (id, s, e) =>
      `https://vidsrcme.ru/embed/tv?tmdb=${id}&season=${s}&episode=${e}`,
  },
  {
    id: "multi",
    name: "MULTI",
    getMovieUrl: (id) => `https://player.videasy.net/movie/${id}`,
    getTVUrl: (id, s, e) => `https://player.videasy.net/tv/${id}/${s}/${e}`,
  },
  {
    id: "visasy",
    name: "VISASY",
    getMovieUrl: (id) => `https://vidsrc.cc/v2/embed/movie/${id}`,
    getTVUrl: (id, s, e) => `https://vidsrc.cc/v2/embed/tv/${id}/${s}/${e}`,
  },
  {
    id: "vpro",
    name: "VPRO",
    getMovieUrl: (id) => `https://vidlink.pro/movie/${id}`,
    getTVUrl: (id, s, e) => `https://vidlink.pro/tv/${id}/${s}/${e}`,
  },
  {
    id: "legend",
    name: "LEGEND",
    getMovieUrl: (id, title = "") =>
      `https://legacy.aether.mom/media/tmdb-movie-${id}-${encodeURIComponent(title)}`,
    getTVUrl: (id, s, e, title = "") =>
      `https://legacy.aether.mom/media/tmdb-tv-${id}-${encodeURIComponent(title)}/${s}/${e}`,
  },
  {
    id: "backup",
    name: "BACKUP",
    getMovieUrl: (id) => `https://111movies.com/movie/${id}`,
    getTVUrl: (id, s, e) => `https://111movies.com/tv/${id}/${s}/${e}`,
  },
  {
    id: "easy",
    name: "EASY",
    getMovieUrl: (id) => `https://player.vidzee.wtf/embed/movie/${id}`,
    getTVUrl: (id, s, e) => `https://player.vidzee.wtf/embed/tv/${id}/${s}/${e}`,
  },
  {
    id: "kdrama",
    name: "K-DRAMA",
    getMovieUrl: (id) => `https://mapple.uk/watch/movie/${id}`,
    getTVUrl: (id, s, e) => `https://mapple.uk/watch/tv/${id}-${s}-${e}`,
  },
  {
    id: "backad",
    name: "BACK(AD)",
    hasAds: true,
    getMovieUrl: (id) => `https://www.nontongo.win/embed/movie/${id}`,
    getTVUrl: (id, s, e) => `https://www.nontongo.win/embed/tv/${id}/${s}/${e}`,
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

  // Remove ad/overlay elements
  function removeAds() {
    const adSelectors = [
      '[id*="ad"]', '[class*="overlay"]', '[id*="overlay"]',
      '[class*="popup"]', '[id*="popup"]', '[class*="banner"]',
      '.adsbygoogle', '#google_ads', '[class*="sponsor"]',
      'a[href*="click"]', 'a[href*="track"]', 'a[href*="redirect"]',
    ];
    adSelectors.forEach(sel => {
      try {
        document.querySelectorAll(sel).forEach(el => {
          if (el.tagName === 'VIDEO' || el.tagName === 'IFRAME') return;
          const style = window.getComputedStyle(el);
          if (style.position === 'fixed' || style.position === 'absolute') {
            const z = parseInt(style.zIndex, 10);
            if (!isNaN(z) && z > 100) el.remove();
          }
        });
      } catch(e) {}
    });
  }

  // Block external redirects
  document.addEventListener('click', function(e) {
    const anchor = e.target && e.target.closest ? e.target.closest('a') : null;
    if (!anchor) return;
    const href = anchor.getAttribute('href') || '';
    try {
      const dest = new URL(href, window.location.href);
      if (dest.hostname !== window.location.hostname) {
        const isMedia = anchor.closest('video') !== null ||
          href.includes('.m3u8') || href.includes('.mp4');
        if (!isMedia) { e.preventDefault(); e.stopPropagation(); }
      }
    } catch(e) {}
  }, true);

  // Prevent new tab/window navigations
  const origOpen = window.open;
  window.open = function(url) {
    if (url && (url.includes('.m3u8') || url.includes('.mp4'))) return origOpen(url);
    return null;
  };

  removeAds();
  setInterval(removeAds, 2000);
  new MutationObserver(removeAds).observe(document.documentElement, { childList: true, subtree: true });

  console.log('[Cinema] Ad-block active');
})();
`;
