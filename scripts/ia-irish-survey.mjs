// Surveys the Internet Archive's older books in Irish, to choose a few for the Irish Room's shelf in Irish.
// Run by the Irish texts survey workflow (the cloud sessions cannot reach archive.org). It changes nothing in the
// repository: it prints a ranked report in the log and writes it to survey/irish-archive.md (kept as the run's artifact).
//
// For each book published in 1929 or earlier whose language the Archive gives as Irish (or Gaelic, or Irish with
// English), it reads the start of the text the Archive made from the scan (its _djvu.txt) and measures it:
//   irish    the share of words that are common Irish words (agus, an, na, ar, bhí…)
//   english  the share that are common English words (the, and, of…), for bilingual or English books
//   scots    a hint of Scottish Gaelic (gu, air, tha, bha) rather than Irish
//   noise    the share of characters that are neither letters, spaces nor ordinary punctuation, and of one-letter
//            "words" that are not Irish words, which is how badly read Gaelic type usually shows
// and gives a sample from the middle of the stretch read. Nothing here settles copyright: a book printed in 1929 or
// earlier is public domain in the United States, but in Ireland a book is in copyright until 70 years after its
// author's death, so each candidate's author must still be checked by hand.
//
// node scripts/ia-irish-survey.mjs [--max 200] [--from 1500] [--to 1929]

import {writeFileSync,mkdirSync} from 'node:fs';

const arg=(name,d)=>{const i=process.argv.indexOf('--'+name);return i>0?process.argv[i+1]:d};
const MAX=+arg('max',200),FROM=+arg('from',1500),TO=+arg('to',1929);
const UA={'User-Agent':'library-after-dark-survey/1.0 (public-domain texts survey)'};
const LANGS=['Irish','irish','gle','ga','Gaelic','gaelic','Irish Gaelic','English/Irish','Irish/English','Irish: Seanchló Nua','Irish; English','English; Irish'];

const IRISH=new Set(('agus an na ar do go is le sé sí siad bhí tá níl ag ann ach gan nach mar ó óna ina sin seo iad '+
  'mé tú sinn sibh é í dhó dhe air uirthi orthu leis léi leo dhom dhuit fé faoi chun ní níor gur gurb cad cé conas '+
  'cá bhfuil raibh mbeadh beidh bheadh dúirt arsa aige aici acu agam agat uaidh uaithi amach isteach suas síos anois '+
  'riamh choíche chomh mór beag maith fear bean lá oíche tigh teach dtí go dtí éirinn éireann gaedhilge gaeilge '+
  'gaedhealg ghaedhilge ann annsin annsoin ansin ionnas mbeidh fuair chuaidh tháinig dubhairt adubhairt ndubhairt '+
  'nuair do bhí ní raibh ná nó idir dá bhfuil budh ba ab mhaith an-').split(/\s+/).filter(Boolean));
const ENGLISH=new Set('the and of to in that it was he for with his as on be at by this had not are but from or have which'.split(' '));
const SCOTS=new Set('gu tha bha anns air ach cha chan agam thu iad dhomh orm'.split(' '));
const SCOTS_ONLY=new Set(['gu','tha','bha','anns','cha','chan']);

async function get(url,opts={},tries=3){
  for(let t=0;t<tries;t++){
    try{const r=await fetch(url,{...opts,headers:{...UA,...(opts.headers||{})},signal:AbortSignal.timeout(30000)});
      if(r.ok||r.status===206)return r;if(r.status===404)return null}catch(e){}
    await new Promise(r=>setTimeout(r,2000*(t+1)))}
  return null}

async function search(){
  const langs=LANGS.map(l=>`language:"${l}"`).join(' OR ');
  const q=`mediatype:texts AND (${langs}) AND year:[${FROM} TO ${TO}]`;
  const fl=['identifier','title','creator','year','language','downloads','licenseurl','collection'];
  const all=[];
  for(let page=1;page<=20;page++){
    const u='https://archive.org/advancedsearch.php?q='+encodeURIComponent(q)+fl.map(f=>'&fl[]='+f).join('')+
      '&sort[]=downloads+desc&rows=500&page='+page+'&output=json';
    const r=await get(u);if(!r)break;const j=await r.json();const docs=j.response?.docs||[];
    all.push(...docs);if(docs.length<500)break}
  return all}

const flat=v=>Array.isArray(v)?v.join('; '):(v??'');

async function sample(id){
  const r=await get(`https://archive.org/metadata/${encodeURIComponent(id)}`);if(!r)return {error:'no metadata'};
  const m=await r.json();const files=m.files||[];
  const txt=files.find(f=>/_djvu\.txt$/.test(f.name))||files.find(f=>/\.txt$/.test(f.name)&&!/_meta|_files/.test(f.name));
  if(!txt)return {error:'no text file'};
  // Skip the front matter: read from about 40 kB in, 60 kB of it (the whole file if it is smaller).
  const size=+txt.size||0,start=size>120000?40000:0;
  const t=await get(`https://archive.org/download/${encodeURIComponent(id)}/${encodeURIComponent(txt.name)}`,
    {headers:{Range:`bytes=${start}-${start+60000}`}});
  if(!t)return {error:'text not served'};
  const text=Buffer.from(await t.arrayBuffer()).toString('utf8');
  return {text,file:txt.name,size,pages:+(m.metadata?.imagecount||0)||null}}

function measure(text){
  const words=(text.toLowerCase().normalize('NFC').match(/\p{L}+/gu)||[]);
  const n=words.length||1;
  const irish=words.filter(w=>IRISH.has(w)).length/n;
  const english=words.filter(w=>ENGLISH.has(w)).length/n;
  const scotsOnly=words.filter(w=>SCOTS_ONLY.has(w)).length/n;
  const singles=words.filter(w=>w.length===1&&!['a','i','ó','é','í','á'].includes(w)).length/n;
  const chars=[...text.replace(/\s/g,'')];
  const odd=chars.filter(c=>!/[\p{L}0-9.,;:!?'"’‘“”()\-–—]/u.test(c)).length/(chars.length||1);
  const dotted=(text.match(/[ḃċḋḟġṁṗṡṫ]/gi)||[]).length;
  const noise=odd+singles;
  let verdict;
  if(words.length<300)verdict='too little text';
  else if(scotsOnly>0.01&&scotsOnly*3>irish)verdict='Scottish Gaelic?';
  else if(irish<0.06&&english>0.1)verdict='mostly English';
  else if(irish<0.06)verdict='not readable as Irish';
  else if(noise>0.12)verdict='Irish, badly read';
  else if(english>0.06)verdict='Irish with English';
  else if(noise>0.06)verdict='Irish, fair reading';
  else verdict='Irish, clean reading';
  const score=words.length<300?0:irish*(1-Math.min(1,noise*4))*(english>0.06?0.6:1);
  const mid=text.slice(Math.floor(text.length/2)).replace(/\s+/g,' ').trim().slice(0,220);
  return {words:words.length,irish,english,scotsOnly,singles,odd,noise,dotted,verdict,score,mid}}

async function pool(items,n,fn){const out=new Array(items.length);let i=0;
  await Promise.all(Array.from({length:n},async()=>{while(i<items.length){const k=i++;out[k]=await fn(items[k],k)}}));return out}

const pct=x=>(100*x).toFixed(1)+'%';
const cell=s=>String(s).replace(/\|/g,'/').replace(/\s+/g,' ').trim();

const found=await search();
console.log(`The Archive lists ${found.length} texts in Irish or Gaelic from ${FROM} to ${TO}; sampling the ${Math.min(MAX,found.length)} most downloaded.`);
const chosen=found.slice(0,MAX);
const rows=await pool(chosen,4,async(d,k)=>{
  const s=await sample(d.identifier);
  const row={id:d.identifier,title:flat(d.title),creator:flat(d.creator),year:flat(d.year),language:flat(d.language),
    downloads:d.downloads||0,licence:flat(d.licenseurl),...s};
  if(s.text)Object.assign(row,measure(s.text));else row.verdict=s.error,row.score=0;
  delete row.text;
  if((k+1)%25===0)console.log(`  ${k+1} sampled`);
  return row});
rows.sort((a,b)=>b.score-a.score);

const counts={};for(const r of rows)counts[r.verdict]=(counts[r.verdict]||0)+1;
const lines=[];
lines.push(`# Irish texts on the Internet Archive, ${FROM}–${TO}`,'',
  `Listed: ${found.length}. Sampled: ${rows.length} (the most downloaded). Run ${new Date().toISOString().slice(0,10)}.`,'',
  'Verdicts: '+Object.entries(counts).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`${k} ${v}`).join(', ')+'.','',
  'Copyright is not settled here: check each author\'s death date (Ireland: life plus 70 years).','',
  '| # | verdict | Irish | English | noise | words | year | title | author | identifier | sample |',
  '|---|---|---|---|---|---|---|---|---|---|---|');
rows.forEach((r,i)=>lines.push(`| ${i+1} | ${r.verdict} | ${r.irish!=null?pct(r.irish):''} | ${r.english!=null?pct(r.english):''} | ${r.noise!=null?pct(r.noise):''} | ${r.words??''} | ${cell(r.year)} | ${cell(r.title).slice(0,90)} | ${cell(r.creator).slice(0,50)} | ${r.id} | ${cell(r.mid||'').slice(0,160)} |`));
const report=lines.join('\n')+'\n';
mkdirSync('survey',{recursive:true});
writeFileSync('survey/irish-archive.md',report);
writeFileSync('survey/irish-archive.json',JSON.stringify(rows,null,1));
console.log('\n'+report);
