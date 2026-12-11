// Click to move is on trial: off unless a browser has been given ?clickmove, and alongside the keys, never in their place.
const test=require('node:test'),assert=require('node:assert');const fs=require('fs');
const game=fs.readFileSync(__dirname+'/game.js','utf8');
test('click to move is off unless asked for',()=>{
  const m=game.match(/const clickMove=\(\(\)=>\{([\s\S]*?)\}\)\(\);/);assert.ok(m,'clickMove flag');
  const make=(search,stored)=>{const store=new Map(stored?[['athenaeum-clickmove','1']]:[]);
    const localStorage={getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
    const on=new Function('location','localStorage','URLSearchParams',m[1])({search},localStorage,URLSearchParams);return {on,store}};
  assert.equal(make('').on,false);assert.equal(make('?room=irish').on,false);
  const tried=make('?clickmove');assert.equal(tried.on,true);assert.equal(tried.store.get('athenaeum-clickmove'),'1');
  assert.equal(make('',true).on,true);const off=make('?clickmove=0',true);assert.equal(off.on,false);assert.equal(off.store.has('athenaeum-clickmove'),false);
});
test('the keys still walk, and a click on the floor is tried only after anything that answers',()=>{
  assert.match(game,/return approachAt\(clientX,clientY\)\|\|\(clickMove&&walkToFloor\(clientX,clientY\)\)/);
  assert.match(game,/'KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'\]\.some\(k=>keys\[k\]\)[^\n]*approach=null;clickMarker\.visible=false/);
  assert.match(game,/if\(touchMode\|\|!mouseLook\|\|clickMove\)return;/,'the pointer is not locked, so the view is dragged');
  assert.match(game,/if\(reducedMotion&&!clickFade\)/,'Reduce motion fades rather than glides');
});
