const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require('node:path').join(__dirname, 'analytics.js'), 'utf8');

// Runs analytics.js on a host. `loaded` stands in for Umami's script having loaded already (window.umami present).
function run(hostname, loaded = true, token = '') {
  const appended = [], events = [];
  const context = {
    location: { hostname },
    window: loaded ? { umami: { track: (...args) => events.push(args) } } : {},
    document: { createElement: () => ({ setAttribute(k, v) { this[k] = v; } }), head: { appendChild: el => appended.push(el) } }
  };
  vm.runInNewContext(source.replace(/const CLOUDFLARE_BEACON_TOKEN = '[^']*';/, `const CLOUDFLARE_BEACON_TOKEN = '${token}';`), context);
  return { context, appended, events };
}

// Off the live site nothing is loaded or sent.
const preview = run('localhost');
preview.context.window.libraryAnalytics.track('Library Entered');
preview.context.window.libraryAnalytics.allowRooms(['x']);
assert.equal(preview.appended.length, 0);
assert.equal(preview.events.length, 0);

const active = run('libraryafterdark.space');
assert.equal(active.appended.length, 1);
assert.equal(active.appended[0].src, 'https://cloud.umami.is/script.js');
assert.match(active.appended[0]['data-website-id'], /^[0-9a-f-]{36}$/);
assert.equal(active.appended[0]['data-domains'], 'libraryafterdark.space');
const a = active.context.window.libraryAnalytics;
a.track('Library Entered');
a.track('Room Explored', { room: 'main-library' });
a.track('Room Explored', { room: 'invented-room' });
a.track('Room Explored', { room: 'visitor@example.com' });
a.track('Unapproved Event');
assert.equal(active.events.length, 2);
assert.equal(active.events[0][0], 'Library Entered');
assert.equal(active.events[1][1].room, 'main-library');
a.track('Support Box Opened');
a.track('Stripe Support Opened');
assert.equal(active.events.length, 4);
assert.equal(active.events[2][0], 'Support Box Opened');
assert.equal(active.events[3][0], 'Stripe Support Opened');

// Events before Umami's script has loaded are queued and sent when it loads; none if it fails.
const queued = run('libraryafterdark.space', false);
queued.context.window.libraryAnalytics.track('Library Entered');
queued.context.window.libraryAnalytics.track('Unapproved Event');
const sentLater = [];
queued.context.window.umami = { track: (...args) => sentLater.push(args) };
queued.appended[0].onload();
assert.equal(sentLater.length, 1);
assert.equal(sentLater[0][0], 'Library Entered');
const failing = run('libraryafterdark.space', false);
failing.appended[0].onerror();
failing.context.window.libraryAnalytics.track('Library Entered');
const afterFail = [];
failing.context.window.umami = { track: (...args) => afterFail.push(args) };
failing.appended[0].onload();
assert.equal(afterFail.length, 0);

// Later rooms are registered by the library; which book was opened is sent as its Gutenberg number.
const later = run('libraryafterdark.space');
const t = later.context.window.libraryAnalytics;
t.track('Room Explored', { room: 'crusoe-island' });
assert.equal(later.events.length, 0);
t.allowRooms(['crusoe-island', 'Not A Room', 'x@y.z']);
t.track('Room Explored', { room: 'crusoe-island' });
t.track('Room Explored', { room: 'x@y.z' });
assert.equal(later.events.length, 1);
t.track('Book Opened', { book: 345 });
assert.equal(later.events[1][0], 'Book Opened');
assert.equal(later.events[1][1].book, '345');
t.track('Book Opened', { book: 'someone@example.com' });
assert.equal(JSON.stringify(later.events[2][1]), '{}', 'an unexpected value is dropped, the event itself is kept');
t.track('Journey Taken', { journey: 'crusoe-island' });
t.track('Secret Found', { secret: 'Visitor Name' });
t.track('Quote Shared', { how: 'share', note: 'free text' });
assert.equal(later.events[3][1].journey, 'crusoe-island');
assert.equal(JSON.stringify(later.events[4][1]), '{}');
assert.equal(JSON.stringify(later.events[5][1]), '{"how":"share"}');

// Rooms go as page views at /room/<place>, once each time the reader settles somewhere new; a bad place or title
// sends nothing of its own, and views made before Umami has loaded are sent when it does.
const viewing = run('libraryafterdark.space');
const v = viewing.context.window.libraryAnalytics;
v.view('irish-room', 'The Irish Room');
v.view('irish-room', 'The Irish Room');
v.view('Not A Place', 'x');
v.view('poe-room', 'someone@example.com');
assert.equal(viewing.events.length, 2);
const sent = viewing.events.map(([f]) => f({ website: 'w', url: '/', title: 'The Library After Dark', referrer: 'r' }));
assert.equal(sent[0].url, '/room/irish-room');
assert.equal(sent[0].title, 'The Irish Room · The Library After Dark');
assert.equal(sent[0].referrer, 'r', 'the rest of the page view is Umami\'s own');
assert.equal(sent[1].url, '/room/poe-room');
assert.equal(sent[1].title, 'poe-room · The Library After Dark', 'an unexpected title falls back to the place id');
v.view('irish-room');
assert.equal(viewing.events.length, 3, 'coming back to a room is a new page view');
const early = run('libraryafterdark.space', false);
early.context.window.libraryAnalytics.view('main-library', 'The Grand Hall');
early.context.window.libraryAnalytics.track('Library Entered');
const flushed = [];
early.context.window.umami = { track: (...args) => flushed.push(args) };
early.appended[0].onload();
assert.equal(flushed.length, 2);
assert.equal(flushed[0][0]({}).url, '/room/main-library');
assert.equal(flushed[1][0], 'Library Entered');
run('localhost').context.window.libraryAnalytics.view('main-library');
const game = fs.readFileSync(require('node:path').join(__dirname, 'game.js'), 'utf8');
assert.match(game, /libraryAnalytics\?\.view\?\.\(room/, 'the library sends the room it has settled in');

// The Cloudflare beacon loads only on the live site with a well-formed token, beside Umami.
const cfToken = '0123456789abcdef0123456789abcdef';
assert.equal(run('localhost', true, cfToken).appended.length, 0);
assert.equal(run('libraryafterdark.space', true, 'not-a-token').appended.length, 1);
const both = run('libraryafterdark.space', true, cfToken);
assert.equal(both.appended.length, 2);
assert.equal(both.appended[0].src, 'https://static.cloudflareinsights.com/beacon.min.js');
assert.equal(JSON.parse(both.appended[0]['data-cf-beacon']).token, cfToken);
console.log('Analytics guard and event tests passed');

// Settings names the services that are really used, and says that book numbers are sent.
{
  const note = fs.readFileSync('index.html', 'utf8').match(/Visits and broad library[\s\S]*?<\/p>/)[0];
  assert.match(note, />Umami</);assert.match(note, /Cloudflare Web Analytics/);
  assert.doesNotMatch(note, /plausible/i);
  assert.match(note, /catalogue number of a book/);
}
