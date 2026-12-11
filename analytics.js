// Umami Cloud website ID supplied by the owner.
const UMAMI_WEBSITE_ID = 'afd81625-f318-4547-888c-835626833d04';
// Site token from Cloudflare's Web Analytics screen (Add a site → libraryafterdark.space). Empty leaves the beacon off.
const CLOUDFLARE_BEACON_TOKEN = '10c90b1abbfe4fe9a38a09f48adbfc7b';

// Cloudflare Web Analytics counts page views only (no cookies, no events); Umami below keeps the library's events.
(() => {
  if (!/^[0-9a-f]{32}$/.test(CLOUDFLARE_BEACON_TOKEN) || location.hostname !== 'libraryafterdark.space') return;
  const beacon = document.createElement('script');
  beacon.defer = true;
  beacon.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  beacon.setAttribute('data-cf-beacon', JSON.stringify({ token: CLOUDFLARE_BEACON_TOKEN }));
  document.head.appendChild(beacon);
})();

(() => {
  if (location.hostname !== 'libraryafterdark.space') {
    window.libraryAnalytics = { track() {}, allowRooms() {} };
    return;
  }
  const pending = [];
  let failed = false;
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://cloud.umami.is/script.js';
  script.setAttribute('data-website-id', UMAMI_WEBSITE_ID);
  script.setAttribute('data-domains', 'libraryafterdark.space');
  script.setAttribute('data-exclude-search', 'true');
  script.setAttribute('data-exclude-hash', 'true');
  script.onload = () => {
    if (typeof window.umami?.track === 'function') {
      for (const [name, data] of pending) window.umami.track(name, data);
    }
    pending.length = 0;
  };
  script.onerror = () => { failed = true; pending.length = 0; };
  // Only fixed event names and finite, non-personal properties are ever sent: room and place names the
  // library itself registers, short fixed labels for journeys and secrets, and Project Gutenberg book numbers.
  const allowed = ['Library Entered', 'Room Explored', 'Book Picked Up', 'Book Opened', 'Book Link Opened', 'Room Link Opened', 'Room Shared', 'Place Resumed', 'Journal Journey',
    'Reading Started', 'Book Returned', 'Book Left at Desk', 'Secret Discovered', 'Secret Found',
    'Journey Taken', 'Journey Started', 'Journey Finished', 'Stair Slide', 'Librarian Talked To', 'Cat Petted', 'Cat Treat', 'Clio Chases Rabbit', 'Rabbit Door Entered',
    'Quote Opened', 'Quote Shared', 'Audiobook Played', 'Audiobook Link Opened',
    'Engaged 5 Minutes', 'Engaged 10 Minutes', 'Support Box Opened', 'Stripe Support Opened',
    'Visitors Book Signed', 'Librarian Written To', 'Map Viewed', 'Whole Book Opened', 'Advent Door Opened', 'First Book Opened'];
  const rooms = new Set(['main-library', 'upper-floor', 'roof-garden', 'west-wing', 'east-wing',
    'restricted-stacks', 'below-catalogue', 'portrait-room', 'tunnel', 'archive',
    'rabbit-room', 'returning', 'quiet', 'unread', 'repository', 'gothic', 'inquiry',
    'chart', 'drawing', 'study', 'garden', 'contested']);
  const label = value => typeof value === 'string' && /^[a-z][a-z0-9-]{1,39}$/.test(value);
  const clean = {
    room: value => label(value) && rooms.has(value),
    journey: label,
    secret: label,
    how: value => ['copy', 'download', 'share', 'fallen', 'found'].includes(value),
    when: value => ['under-30s', 'under-1m', 'under-2m', 'under-5m', 'later'].includes(value),
    map: label,
    whole: label,
    book: value => Number.isInteger(value) && value > 0 && value < 1e6
  };
  window.libraryAnalytics = {
    // The library adds the names of its later rooms (the railway, the staircase, the island...) at startup.
    allowRooms(ids) { for (const id of ids || []) if (label(id)) rooms.add(id); },
    track(name, props) {
      // Validate before sending or buffering early events.
      if (!allowed.includes(name)) return;
      if (name === 'Room Explored' && !clean.room(props?.room)) return;
      const sent = {};
      for (const [key, value] of Object.entries(props || {})) if (clean[key]?.(value)) sent[key] = key === 'book' ? String(value) : value;
      if (typeof window.umami?.track === 'function') window.umami.track(name, sent);
      else if (!failed && pending.length < 100) pending.push([name, sent]);
    }
  };
  document.head.appendChild(script);
})();
