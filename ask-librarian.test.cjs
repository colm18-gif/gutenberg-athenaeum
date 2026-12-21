// Ask the librarian, the reader's link to a book's own page, and listening that never leaves the page
// (21 December 2026, after a library wrote that "Ask the librarian" took no questions, a book sent them out to
// Project Gutenberg and the recordings seemed to lead off to another site).
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

const html=fs.readFileSync('index.html','utf8'),game=fs.readFileSync('game.js','utf8');

test('the library names book pages exactly as the page generator writes them',async()=>{
  const sandbox={self:{}};vm.runInNewContext(fs.readFileSync('book-page-name.js','utf8'),sandbox);
  const browser=sandbox.self.AthenaeumBookPage;assert(browser?.pageName,'book-page-name.js gives the page its name function');
  const {loadCatalogue,pageName}=await import('./scripts/book-pages.mjs');
  const catalogue=loadCatalogue(),list=Array.isArray(catalogue)?catalogue:catalogue.books||[];assert(list.length>1000);
  for(const book of list){const name=browser.pageName(book);assert.equal(name,pageName(book));assert(fs.existsSync(`book/${name}`),`book/${name} is missing`)}
  assert.equal(browser.pageName({id:24264,title:'紅樓夢'}),'24264-紅樓夢.html','Chinese titles keep their characters');
  assert.equal(browser.pageName({id:1,title:'Кобзар'}),'1-kobzar.html','Ukrainian titles are written in Latin letters');
  const order=[...html.matchAll(/startupScript\('([^']+)'\)/g)].map(m=>m[1]);
  assert(order.indexOf('book-page-name.js')>=0&&order.indexOf('book-page-name.js')<order.indexOf('game.js'),'book-page-name.js loads before game.js');
});

test('the reader links a book to its page in the library, and only to a page that is there',()=>{
  assert.match(game,/function bookPageFor\(book\)/);
  assert.match(game,/fetch\(url,\{method:'HEAD'\}\)\.then\(r=>r\.ok\?url:null\)/,'a missing page falls back to the source');
  assert.match(game,/source\.textContent=`About this edition · /);
  assert.match(game,/bookPageFor\(book\)\.then\(page=>\{if\(page&&selected\?\.userData\?\.book===book\)\{source\.href=page/);
});

test('Ask the librarian opens a card that answers, and writes to the librarian',()=>{
  for(const id of ['askCard','askCardTitle','askCardNote','askCardQuestions','askCardReply','askCardWrite','askCardListen','closeAskCard'])assert.match(html,new RegExp(`id="${id}"`),id);
  assert.match(html,/id="askLibrarian">Ask the librarian</);
  assert.match(game,/function askLibrarianAboutBook\(\)\{if\(!selected\)return;const book=selected\.userData\.book;openAskCard\(book\)/);
  for(const q of ['Where does this text come from?','Can I listen to it?','What else does the library have by this author?'])assert(game.includes(`['${q}'`),q);
  assert.match(game,/visitorsBook\.writeToLibrarian\(undefined,\{text:/,'the letter starts with the book');
  assert.match(game,/\$\('#askCard'\)\?\.classList\.add\('hidden'\)/,'closing a card closes this one too');
  assert.match(fs.readFileSync('visitors-book.js','utf8'),/writeToLibrarian\(locale,\{text\}=\{\}\)/);
  assert.match(fs.readFileSync('styles.css','utf8'),/\.hidden#askCard\{display:none\}/);
  // Its words claim only what is so: no promise that every text is kept, nor that a book is free everywhere.
  const block=game.slice(game.indexOf('function askAnswers'),game.indexOf('function openAskCard'));
  assert.match(block,/the rest are fetched from Gutenberg as you read/);assert.match(block,/check the law where you are/);
  assert.doesNotMatch(block,/free everywhere|in every country/i);
});

function player({fails}){
  const sources=[];
  class FakeAudio{constructor(){this.listeners={};this.currentTime=0;this.attrs={}}addEventListener(type,fn){(this.listeners[type]||=[]).push(fn)}removeEventListener(type,fn){this.listeners[type]=(this.listeners[type]||[]).filter(f=>f!==fn)}
    set src(value){this.attrs.src=value;sources.push(value)}get src(){return this.attrs.src}getAttribute(name){return this.attrs[name]}removeAttribute(name){delete this.attrs[name]}load(){}pause(){}
    play(){return sources.length<=fails?Promise.reject(Object.assign(new Error('network'),{name:'NotSupportedError'})):Promise.resolve()}}
  const body={appendChild(){},classList:{toggle(){}}};
  const element=()=>({className:'',classList:{toggle(){},add(){},remove(){}},setAttribute(){},addEventListener(){},set innerHTML(v){},querySelector:()=>element(),querySelectorAll:()=>[],style:{},textContent:'',disabled:false,title:''});
  const window={ATHENAEUM_AUDIOBOOKS:{90:[35454,'Ralph Snelson',2]},addEventListener(){}};
  const chapters={title:'Son of Tarzan',chapters:[{title:'Chapter 01',url:'https://www.archive.org/download/son_of_tarzan_rs_librivox/sonoftarzan_01_burroughs_64kb.mp3',seconds:1130,reader:'Ralph Snelson'},{title:'Chapter 02',url:'http://www.archive.org/download/x/2.mp3',seconds:1286,reader:'Ralph Snelson'}]};
  const context={window,Audio:FakeAudio,document:{createElement:element,body,getElementById:()=>null},navigator:{},localStorage:{getItem:()=>null,setItem(){}},performance:{now:()=>0},setTimeout,clearTimeout,Promise,
    fetch:async()=>({ok:true,json:async()=>chapters})};
  vm.runInNewContext(fs.readFileSync('audiobook-player.js','utf8'),context);
  return {api:window.createAudiobookPlayer({}),sources};
}

test('a recording plays from archive.org directly, is tried once more, and only then owns up',async()=>{
  const ok=player({fails:1});const book={id:90,title:'The Son of Tarzan',author:'Edgar Rice Burroughs'};
  assert.equal(ok.api.about(book).reader,'Ralph Snelson');assert.match(ok.api.about(book).length,/9 h 5\d min/);
  await ok.api.start(book);await new Promise(r=>setTimeout(r,1700));
  assert.deepEqual(ok.sources,Array(2).fill('https://archive.org/download/son_of_tarzan_rs_librivox/sonoftarzan_01_burroughs_64kb.mp3'),'one retry, at the direct address');
  assert(ok.api.playing,'the retry plays');
  const bad=player({fails:9});await bad.api.start(book);await new Promise(r=>setTimeout(r,1700));
  assert.equal(bad.sources.length,2,'tried twice, no more');assert(bad.api.active&&!bad.api.playing,'then the card says so and waits');
  const source=fs.readFileSync('audiobook-player.js','utf8');
  assert.match(source,/Press ▶ to try again/);assert.match(source,/for LibriVox · a volunteer recording in the public domain/);
  assert.doesNotMatch(source,/window\.open|location\.(href|assign)/,'listening never leaves the page');
});
