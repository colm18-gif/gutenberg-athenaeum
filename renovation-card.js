// The decorators' easel (23 December 2026, the owner's wish): after the library's renovations, a sign by the rug asks
// readers what they think. It opens a short comment card, sent privately to the librarian by the visitors' book's own
// letters (`write` in visitors-book.js), so nothing on it is ever shown to other readers. By the easel, three tins of the
// colours that were used, and Clio, who walked through one of them. No lights.
(function(){
  'use strict';
  // On the rug's east side, across from the visitors' book, turned to where readers come in (x 0, z 24).
  const EASEL={x:3.5,z:19.5,yaw:Math.atan2(-3.5,4.5)};
  const VERDICTS=['I love it','I like it','Not sure yet','I miss the old look'],HEADING='COMMENT CARD: the renovations',SENT_KEY='athenaeum-renovation-card';
  // The letter the librarian gets: what was ticked, then what was written.
  const compose=(verdict,words)=>[HEADING,verdict?`Verdict: ${verdict}`:'',String(words||'').trim()].filter(Boolean).join('\n\n');
  window.createRenovationCard=function({THREE,scene,interactables,canvasTexture,collider,write,showNotice,onOpen=()=>{},onClose=()=>{},storage=null,document:doc=document,window:win=window}){
    const get=()=>{try{return storage?.getItem(SENT_KEY)}catch(e){return null}},keep=()=>{try{storage?.setItem(SENT_KEY,'1')}catch(e){}};
    const root=new THREE.Group();root.position.set(EASEL.x,0,EASEL.z);root.rotation.y=EASEL.yaw;scene.add(root);collider?.(EASEL.x,EASEL.z,1.5,.9);
    const data={type:'renovation-card',title:'The library has undergone some renovations',author:get()?'Thank you for your card. There are more if you need one.':'Let us know what you think.',action:'FILL IN A CARD'};
    const std=(color,more={})=>new THREE.MeshStandardMaterial({color,roughness:.8,...more});
    const part=(geometry,material,x,y,z,pick=false)=>{const o=new THREE.Mesh(geometry,material);o.position.set(x,y,z);root.add(o);if(pick){o.userData=data;interactables.push(o)}return o};
    const wood=std(0x8a6a48),tin=std(0x9aa0a4,{metalness:.6,roughness:.4});
    for(const x of [-.36,.36]){const leg=part(new THREE.BoxGeometry(.045,1.95,.045),wood,x,.95,-.04);leg.rotation.x=-.1;leg.rotation.z=x<0?-.07:.07}
    const prop=part(new THREE.BoxGeometry(.045,1.85,.045),wood,0,.88,-.36);prop.rotation.x=.3;part(new THREE.BoxGeometry(1,.05,.12),wood,0,.72,.07);
    const map=canvasTexture((c,W,H)=>{c.fillStyle='#e6dabb';c.fillRect(0,0,W,H);c.strokeStyle='#2f4668';c.lineWidth=W*.02;c.strokeRect(W*.04,H*.03,W*.92,H*.94);c.strokeStyle='#b8944a';c.lineWidth=W*.006;c.strokeRect(W*.07,H*.052,W*.86,H*.896);
      c.textAlign='center';c.fillStyle='#2f4668';c.font=`bold ${W*.068}px Georgia,serif`;c.fillText('MIND THE PAINT',W/2,H*.16);
      c.fillStyle='#1c150d';c.font=`bold ${W*.098}px Georgia,serif`;['The library has','undergone some','renovations.'].forEach((l,i)=>c.fillText(l,W/2,H*(.3+i*.085)));
      c.font=`italic bold ${W*.092}px Georgia,serif`;c.fillStyle='#6a1f1c';['Let us know','what you think.'].forEach((l,i)=>c.fillText(l,W/2,H*(.61+i*.085)));
      ['#4b6a94','#e0d6ba','#23453a'].forEach((k,i)=>{c.fillStyle=k;c.strokeStyle='#8c7a50';c.lineWidth=W*.004;c.beginPath();c.ellipse(W*(.34+i*.16),H*.84,W*.062,W*.05,-.3,0,7);c.fill();c.stroke()})},512,680);
    const board=part(new THREE.BoxGeometry(.92,1.22,.03),[wood,wood,wood,wood,new THREE.MeshStandardMaterial({color:0x9d968a,map,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.08,roughness:.9}),wood],0,1.36,.05,true);board.rotation.x=-.1;
    // The tins, each with its colour in it, and a brush across the blue one.
    const body=new THREE.CylinderGeometry(.105,.105,.2,18),lid=new THREE.CircleGeometry(.095,18);
    [[-.72,.1,0x4b6a94],[-.5,.32,0xe0d6ba],[.66,.2,0x23453a]].forEach(([x,z,color])=>{part(body,tin,x,.13,z,true);const top=part(lid,std(color,{roughness:.3,emissive:color,emissiveIntensity:.12}),x,.232,z);top.rotation.x=-Math.PI/2});
    const handle=part(new THREE.BoxGeometry(.03,.02,.26),wood,.66,.25,.24);handle.rotation.y=.7;
    // Clio's prints, in ivory, from the tin away towards the fire.
    const prints=canvasTexture((c,W,H)=>{c.clearRect(0,0,W,H);for(let k=0;k<9;k++){const fade=1-k*.085,x=W*(.5+(k%2?.16:-.16)+Math.sin(k*.7)*.12),y=H*(.94-k*.105);c.save();c.translate(x,y);c.rotate(Math.sin(k*.7)*.35);c.globalAlpha=fade;c.fillStyle='#e0d6ba';c.beginPath();c.ellipse(0,0,W*.05,W*.042,0,0,7);c.fill();for(let t=0;t<4;t++){c.beginPath();c.ellipse((t-1.5)*W*.036,-W*(t===0||t===3?.05:.068),W*.017,W*.022,0,0,7);c.fill()}c.restore()}},256,768);
    const trail=new THREE.Mesh(new THREE.PlaneGeometry(.8,2.4),new THREE.MeshStandardMaterial({map:prints,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));trail.rotation.set(-Math.PI/2,0,.5);trail.position.set(EASEL.x-.85,.05,EASEL.z-1.35);trail.raycast=()=>{};trail.userData={noDetailCull:true};scene.add(trail);

    let dialog=null,form=null,open=false,busy=false;const at=s=>dialog.querySelector(s);
    function build(){
      dialog=doc.createElement('div');dialog.id='renovationCard';dialog.className='hidden';dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-labelledby','renovationTitle');
      dialog.innerHTML=`<section class="letter-card"><small>COMMENT CARD</small><h2 id="renovationTitle">The library has undergone some renovations</h2><p class="reno-intro">Blue walls, painted ceilings, new things to find in the rooms. Let us know what you think.</p>
        <form novalidate><fieldset class="reno-verdicts"><legend>So far</legend>${VERDICTS.map(v=>`<label><input type="radio" name="verdict" value="${v}"><span>${v}</span></label>`).join('')}</fieldset>
          <label for="renoWords">Anything you would keep, change or put back? <span>(optional)</span></label><textarea id="renoWords" name="words" rows="2" maxlength="1500"></textarea>
          <div class="reno-pair"><div><label for="renoName">Your name <span>(optional)</span></label><input id="renoName" name="name" maxlength="60" autocomplete="name"></div>
          <div><label for="renoReply">Your email, for a reply <span>(optional)</span></label><input id="renoReply" name="reply" type="email" maxlength="254" autocomplete="email"></div></div>
          <p class="letter-note">Only the librarian reads this. It is never shown to other readers.</p><p class="reno-status" role="status" aria-live="polite"></p>
          <div class="letter-actions"><button class="primary" type="submit">Hand it in</button><button class="ghost reno-close" type="button">Return to the library</button></div></form>
        <div class="reno-thanks hidden"><p>Your card is with the librarian.</p><p>The paw prints are Clio’s. She has not filled in a card, but she has made her view known.</p><div class="letter-actions"><button class="ghost reno-close" type="button">Return to the library</button></div></div></section>`;
      doc.body.appendChild(dialog);form=at('form');form.addEventListener('submit',e=>{e.preventDefault();send()});
      dialog.addEventListener('click',e=>{if(e.target===dialog||e.target.closest('.reno-close'))close()})}
    const thanks=on=>{form.classList.toggle('hidden',on);at('.reno-intro').classList.toggle('hidden',on);at('#renovationTitle').textContent=on?'Thank you':'The library has undergone some renovations';at('.reno-thanks').classList.toggle('hidden',!on)};
    async function send(){
      if(busy)return;const status=at('.reno-status'),verdict=form.elements.verdict.value,words=form.elements.words.value.trim();
      if(!verdict&&!words){status.textContent='Please choose one, or write a few words.';return}
      busy=true;const button=at('button[type=submit]');button.disabled=true;status.textContent='Sending…';
      let result;try{result=await write({name:form.elements.name.value,reply:form.elements.reply.value,text:compose(verdict,words)})}catch(e){result={error:'The card could not be sent just now.'}}
      busy=false;button.disabled=false;if(!result||result.error){status.textContent=result?.error||'The card could not be sent just now.';return}
      status.textContent='';form.reset();keep();data.author='Thank you for your card. There are more if you need one.';thanks(true);if(open)at('.reno-thanks .reno-close').focus();else showNotice?.('Your card is with the librarian. Thank you.',5)}
    function show(){if(!dialog)build();thanks(false);at('.reno-status').textContent='';open=true;dialog.classList.remove('hidden');onOpen();setTimeout(()=>{if(open)form.querySelector('input').focus()},50)}
    function close(){if(!open)return;open=false;dialog.classList.add('hidden');onClose()}
    // While the card is open, keys belong to it: typing never walks, Escape closes it and Tab stays on it.
    win.addEventListener?.('keydown',e=>{if(!open)return;e.stopImmediatePropagation();if(e.key==='Escape'){e.preventDefault();close();return}
      if(e.key==='Tab'){const all=[...dialog.querySelectorAll('input,textarea,button')].filter(o=>o.offsetParent),first=all[0],last=all.at(-1);if(e.shiftKey&&doc.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&doc.activeElement===last){e.preventDefault();first.focus()}}},true);
    win.addEventListener?.('keyup',e=>{if(open)e.stopImmediatePropagation()},true);
    return {root,trail,open:show,close,interact(o){if(o?.userData?.type!==data.type)return false;show();return true},get isOpen(){return open},data};
  };
  Object.assign(window.createRenovationCard,{EASEL,VERDICTS,HEADING,compose});
})();
