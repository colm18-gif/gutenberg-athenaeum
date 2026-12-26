const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

// comment-card.js: the easel by the rug, and the comment card readers fill in there.
const THREE=(()=>{const exports={},ctx={exports,module:{exports},console:{warn(){},log(){}},self:{},window:{}};
  vm.runInNewContext(fs.readFileSync('vendor/three@0.160.1/build/three.min.js','utf8'),ctx);return exports})();
const pen=new Proxy(function(){},{get:()=>pen,apply:()=>pen,set:()=>true});
const game=fs.readFileSync('game.js','utf8'),html=fs.readFileSync('index.html','utf8');
// Just enough of a page for the card: elements found by selector, a form with the card's fields, and events.
function element(){const classes=new Set(),on={},kids={};const e={classes,on,kids,disabled:false,textContent:'',setAttribute(){},focus(){e.focused=true},appendChild(){},closest:()=>null,
  classList:{add:c=>classes.add(c),remove:c=>classes.delete(c),toggle:(c,v)=>{v?classes.add(c):classes.delete(c)},contains:c=>classes.has(c)},
  addEventListener:(k,f)=>{on[k]=f},querySelector:s=>kids[s]||=element(),querySelectorAll:()=>[]};return e}
function build(write,kept={}){const window={},listeners={};vm.runInNewContext(fs.readFileSync('comment-card.js','utf8'),{window,document:{},Math,Object,String,setTimeout:f=>f()});
  const scene=new THREE.Scene(),interactables=[],calls={open:0,close:0,notices:[],colliders:[]},dialog=element(),form=dialog.kids.form=element();form.elements={clio:{value:''},librarian:{value:''},words:{value:''},name:{value:''},reply:{value:''}};form.reset=()=>{for(const f of Object.values(form.elements))f.value=''};
  const make=window.createCommentCard,card=make({THREE,scene,interactables,canvasTexture:draw=>{draw(pen,512,680);return new THREE.Texture()},collider:(...a)=>calls.colliders.push(a),write,showNotice:t=>calls.notices.push(t),onOpen:()=>calls.open++,onClose:()=>calls.close++,
    storage:{getItem:k=>kept[k]??null,setItem:(k,v)=>{kept[k]=v}},document:{createElement:()=>dialog,body:{appendChild(){}}},window:{addEventListener:(k,f)=>{listeners[k]=f}}});
  return {make,card,scene,interactables,calls,dialog,form,listeners,kept,submit:async()=>{form.on.submit({preventDefault(){}});await new Promise(r=>setImmediate(r))}}}

test('the easel asks, and opens the card',()=>{
  const o=build(async()=>({sent:true}));let lights=0;o.scene.traverse(m=>{if(m.isLight)lights++});assert.equal(lights,0);
  assert.ok(o.interactables.length&&o.interactables.every(m=>m.userData.type==='comment-card'));assert.equal(o.card.isOpen,false);
  assert.equal(o.card.interact({userData:{type:'book'}}),false);assert.equal(o.card.interact(o.interactables[0]),true);assert.equal(o.card.isOpen,true);assert.equal(o.calls.open,1);
  // Its keys are its own: nothing typed walks the reader about, and Escape closes it.
  let stopped=0,prevented=0;const key=k=>({key:k,stopImmediatePropagation(){stopped++},preventDefault(){prevented++}});o.listeners.keydown(key('w'));assert.equal(stopped,1);assert.equal(prevented,0);o.listeners.keydown(key('Escape'));assert.equal(o.card.isOpen,false);assert.equal(o.calls.close,1);
  o.listeners.keydown(key('w'));assert.equal(stopped,2,'closed, it leaves the keys alone');
});

test('a card goes to the librarian once, with what was ticked and written',async()=>{
  const sent=[],o=build(async v=>{sent.push(v);return {sent:true}});o.card.open();
  await o.submit();assert.equal(sent.length,0,'an empty card is not sent');assert.match(o.dialog.kids['.card-status'].textContent,/choose one/);
  Object.assign(o.form.elements,{clio:{value:'Like it'},librarian:{value:'Not sure yet'},words:{value:'  The whiskers suit her. '},name:{value:'Ann'},reply:{value:''}});
  o.submit();await o.submit();assert.equal(sent.length,1,'pressing twice sends one');
  assert.equal(sent[0].text,'COMMENT CARD: the new Clio and librarian\n\nClio: Like it\nThe librarian: Not sure yet\n\nThe whiskers suit her.');assert.equal(sent[0].name,'Ann');
  assert.ok(o.form.classes.has('hidden')&&!o.dialog.kids['.card-thanks'].classes.has('hidden'));assert.equal(o.kept['athenaeum-comment-card-residents'],'1');
});

test('an opinion of one of them is enough, and the renovations are asked about no more',async()=>{
  const sent=[],o=build(async v=>{sent.push(v);return {sent:true}});o.card.open();o.form.elements.librarian.value='Love the new look';await o.submit();assert.equal(sent[0].text,'COMMENT CARD: the new Clio and librarian\n\nThe librarian: Love the new look');
  assert.ok(fs.statSync('assets/pictures/new-faces.jpg').size<60000);for(const s of [game,html,fs.readFileSync('comment-card.js','utf8')])assert.doesNotMatch(s,/renovationCard|undergone some renovations/);
});

test('a card that could not be sent is kept, and the reader is told why',async()=>{
  for(const write of [async()=>({error:'Please try again in a few minutes.'}),async()=>{throw new Error('offline')}]){const o=build(write);o.card.open();o.form.elements.words.value='Hello';await o.submit();
    assert.ok(o.dialog.kids['.card-status'].textContent.length>10);assert.equal(o.form.elements.words.value,'Hello');assert.ok(!o.form.classes.has('hidden'));assert.equal(o.kept['athenaeum-comment-card-residents'],undefined)}
});

test('the service takes the longest card the form allows',async()=>{
  const {validateMessage}=await import('./worker/visitors-book/worker.js'),{compose,VERDICTS}=build(async()=>({})).make,max=Number(fs.readFileSync('comment-card.js','utf8').match(/name="words" rows="2" maxlength="(\d+)"/)[1]);
  for(const v of ['',...VERDICTS])assert.ok(validateMessage({name:'',reply:'',text:compose({clio:v,librarian:v},'x'.repeat(max))}).message);
});

test('it stands on the rug’s east side, clear of the fallen book, the way in and the reading stand, and is wired in',()=>{
  const o=build(async()=>({})),{x,z}=o.make.EASEL,at=game.match(/const fallenBook=\(\(\)=>\{const AT=\{x:([\d.]+),z:([\d.]+)\}/);
  assert.ok(Math.hypot(x-at[1],z-at[2])>3);assert.ok(x>2.5&&x<5&&z<21);const [cx,cz,w,d]=o.calls.colliders[0];
  // The straight way from the entrance to the fallen book does not pass through it.
  for(let t=0;t<=1;t+=.02){const px=at[1]*t,pz=24+(at[2]-24)*t;assert.ok(Math.abs(px-cx)>w/2+.42||Math.abs(pz-cz)>d/2+.42,`blocked at ${px.toFixed(1)}, ${pz.toFixed(1)}`)}
  assert.ok(html.indexOf("startupScript('comment-card.js')")<html.indexOf("startupScript('game.js')"));assert.match(game,/write:visitorsBook\.write/);assert.match(game,/!commentCard\.isOpen&&preCardActive\(\)/);
});
