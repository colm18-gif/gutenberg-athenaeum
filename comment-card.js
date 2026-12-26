// The easel by the rug (first the decorators', 23 December 2026; since 26 December, the owner's wish, about the new Clio and
// librarian): a sign with their portraits asks readers what they think. It opens a short comment card, sent privately to the
// librarian by the visitors' book's own letters (`write` in visitors-book.js), so nothing on it is ever shown to other readers.
// To ask about something else, change ASK, the sign's words and the picture. No lights.
(function(){
  'use strict';
  // On the rug's east side, across from the visitors' book, turned to where readers come in (x 0, z 24).
  const EASEL={x:3.5,z:19.5,yaw:Math.atan2(-3.5,4.5)};
  const ASK=[['clio','Clio'],['librarian','The librarian']],VERDICTS=['Love the new look','Like it','Not sure yet','Preferred the old one'],HEADING='COMMENT CARD: the new Clio and librarian',SENT_KEY='athenaeum-comment-card-residents',TITLE='Clio and the librarian have a new look';
  // The letter the librarian gets: what was ticked, then what was written.
  const compose=(verdicts,words)=>[HEADING,ASK.filter(([key])=>verdicts[key]).map(([key,name])=>`${name}: ${verdicts[key]}`).join('\n'),String(words||'').trim()].filter(Boolean).join('\n\n');
  window.createCommentCard=function({picture=null,THREE,scene,interactables,canvasTexture,collider,write,showNotice,onOpen=()=>{},onClose=()=>{},storage=null,document:doc=document,window:win=window}){
    const get=()=>{try{return storage?.getItem(SENT_KEY)}catch(e){return null}},keep=()=>{try{storage?.setItem(SENT_KEY,'1')}catch(e){}};
    const root=new THREE.Group();root.position.set(EASEL.x,0,EASEL.z);root.rotation.y=EASEL.yaw;scene.add(root);collider?.(EASEL.x,EASEL.z,1.5,.9);
    const data={type:'comment-card',title:TITLE,author:get()?'Thank you for your card. There are more if you need one.':'What do you think of them?',action:'FILL IN A CARD'};
    const std=(color,more={})=>new THREE.MeshStandardMaterial({color,roughness:.8,...more});
    const part=(geometry,material,x,y,z,pick=false)=>{const o=new THREE.Mesh(geometry,material);o.position.set(x,y,z);root.add(o);if(pick){o.userData=data;interactables.push(o)}return o};
    const wood=std(0x8a6a48);
    for(const x of [-.36,.36]){const leg=part(new THREE.BoxGeometry(.045,1.95,.045),wood,x,.95,-.04);leg.rotation.x=-.1;leg.rotation.z=x<0?-.07:.07}
    const prop=part(new THREE.BoxGeometry(.045,1.85,.045),wood,0,.88,-.36);prop.rotation.x=.3;part(new THREE.BoxGeometry(1,.05,.12),wood,0,.72,.07);
    const map=canvasTexture((c,W,H)=>{c.fillStyle='#e6dabb';c.fillRect(0,0,W,H);c.strokeStyle='#2f4668';c.lineWidth=W*.02;c.strokeRect(W*.04,H*.03,W*.92,H*.94);c.strokeStyle='#b8944a';c.lineWidth=W*.006;c.strokeRect(W*.07,H*.052,W*.86,H*.896);
      c.textAlign='center';c.fillStyle='#1c150d';c.font=`bold ${W*.092}px Georgia,serif`;['Clio and','the librarian','have a new look.'].forEach((l,i)=>c.fillText(l,W/2,H*(.155+i*.075)));
      c.font=`italic bold ${W*.082}px Georgia,serif`;c.fillStyle='#6a1f1c';['What do you think','of them?'].forEach((l,i)=>c.fillText(l,W/2,H*(.835+i*.068)))},512,680);
    const board=part(new THREE.BoxGeometry(.92,1.22,.03),[wood,wood,wood,wood,new THREE.MeshStandardMaterial({color:0x9d968a,map,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.08,roughness:.9}),wood],0,1.36,.05,true);board.rotation.x=-.1;
    // Their portraits, on the sign.
    const plate=picture?.();if(plate){const o=new THREE.Mesh(new THREE.PlaneGeometry(.72,.45),new THREE.MeshStandardMaterial({map:plate,color:0x9d968a,emissive:0xffffff,emissiveMap:plate,emissiveIntensity:.08,roughness:.9}));o.position.set(0,-.065,.0165);o.raycast=()=>{};board.add(o)}

    let dialog=null,form=null,open=false,busy=false;const at=s=>dialog.querySelector(s);
    function build(){
      dialog=doc.createElement('div');dialog.id='commentCard';dialog.className='hidden';dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-labelledby','commentTitle');
      dialog.innerHTML=`<section class="letter-card"><small>COMMENT CARD</small><h2 id="commentTitle">${TITLE}</h2><p class="card-intro">They have both been sculpted afresh. What do you think of them?</p>
        <form novalidate>${ASK.map(([key,name])=>`<fieldset class="card-verdicts"><legend>${name}</legend>${VERDICTS.map(v=>`<label><input type="radio" name="${key}" value="${v}"><span>${v}</span></label>`).join('')}</fieldset>`).join('')}
          <label for="cardWords">Anything you would keep or change? <span>(optional)</span></label><textarea id="cardWords" name="words" rows="2" maxlength="1500"></textarea>
          <div class="card-pair"><div><label for="cardName">Your name <span>(optional)</span></label><input id="cardName" name="name" maxlength="60" autocomplete="name"></div>
          <div><label for="cardReply">Your email, for a reply <span>(optional)</span></label><input id="cardReply" name="reply" type="email" maxlength="254" autocomplete="email"></div></div>
          <p class="letter-note">Only the librarian reads this. It is never shown to other readers.</p><p class="card-status" role="status" aria-live="polite"></p>
          <div class="letter-actions"><button class="primary" type="submit">Hand it in</button><button class="ghost card-close" type="button">Return to the library</button></div></form>
        <div class="card-thanks hidden"><p>Your card is with the librarian.</p><p>Clio has not filled in a card. She considers the question settled.</p><div class="letter-actions"><button class="ghost card-close" type="button">Return to the library</button></div></div></section>`;
      doc.body.appendChild(dialog);form=at('form');form.addEventListener('submit',e=>{e.preventDefault();send()});
      dialog.addEventListener('click',e=>{if(e.target===dialog||e.target.closest('.card-close'))close()})}
    const thanks=on=>{form.classList.toggle('hidden',on);at('.card-intro').classList.toggle('hidden',on);at('#commentTitle').textContent=on?'Thank you':TITLE;at('.card-thanks').classList.toggle('hidden',!on)};
    async function send(){
      if(busy)return;const status=at('.card-status'),verdicts=Object.fromEntries(ASK.map(([key])=>[key,form.elements[key].value])),words=form.elements.words.value.trim();
      if(!words&&!ASK.some(([key])=>verdicts[key])){status.textContent='Please choose one, or write a few words.';return}
      busy=true;const button=at('button[type=submit]');button.disabled=true;status.textContent='Sending…';
      let result;try{result=await write({name:form.elements.name.value,reply:form.elements.reply.value,text:compose(verdicts,words)})}catch(e){result={error:'The card could not be sent just now.'}}
      busy=false;button.disabled=false;if(!result||result.error){status.textContent=result?.error||'The card could not be sent just now.';return}
      status.textContent='';form.reset();keep();data.author='Thank you for your card. There are more if you need one.';thanks(true);if(open)at('.card-thanks .card-close').focus();else showNotice?.('Your card is with the librarian. Thank you.',5)}
    function show(){if(!dialog)build();thanks(false);at('.card-status').textContent='';open=true;dialog.classList.remove('hidden');onOpen();setTimeout(()=>{if(open)form.querySelector('input').focus()},50)}
    function close(){if(!open)return;open=false;dialog.classList.add('hidden');onClose()}
    // While the card is open, keys belong to it: typing never walks, Escape closes it and Tab stays on it.
    win.addEventListener?.('keydown',e=>{if(!open)return;e.stopImmediatePropagation();if(e.key==='Escape'){e.preventDefault();close();return}
      if(e.key==='Tab'){const all=[...dialog.querySelectorAll('input,textarea,button')].filter(o=>o.offsetParent),first=all[0],last=all.at(-1);if(e.shiftKey&&doc.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&doc.activeElement===last){e.preventDefault();first.focus()}}},true);
    win.addEventListener?.('keyup',e=>{if(open)e.stopImmediatePropagation()},true);
    return {root,open:show,close,interact(o){if(o?.userData?.type!==data.type)return false;show();return true},get isOpen(){return open},data};
  };
  Object.assign(window.createCommentCard,{EASEL,ASK,VERDICTS,HEADING,compose});
})();
