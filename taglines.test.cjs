// The cover's line under the title rotates among a few (index.html, #tagline): it begins with one at random, moves on
// while the cover is up, stops once the library is entered, and keeps the library's own first line among them.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs');
const html=fs.readFileSync('index.html','utf8');
test('the cover rotates its line under the title',()=>{
  assert.match(html,/<p id="tagline">A library of books that have outlived their first readers\.<\/p>/,'the first line stays for readers without scripts');
  const lines=JSON.parse(html.match(/const LINES=(\[[\s\S]*?\]);/)[1].replace(/'/g,'"'));
  assert.ok(lines.length>=6);assert.ok(lines.includes('A library of books that have outlived their first readers.'));
  assert.equal(new Set(lines).size,lines.length,'no line twice');
  for(const l of lines)assert.ok(l.length<=60,`short enough for a phone: ${l}`);
  assert.match(html,/classList\.contains\('leaving'\)[\s\S]*clearInterval/,'it stops once the library is entered');
  assert.match(html,/reduced-motion/,'a reader who asks for less motion gets no fade');
});
