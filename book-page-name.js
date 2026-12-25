// The address of a book's own page (/book/<id>-<slug>.html), shared by scripts/book-pages.mjs, which writes the
// pages, and the library, whose reader links each book to its page rather than out to Project Gutenberg.
// Chinese and Arabic titles keep their characters (/book/24264-紅樓夢.html): a page name of pinyin would mean
// nothing to their readers. Ukrainian titles and names are written in Latin letters in addresses, by Ukraine's
// official system (2010).
(function(root){
  'use strict';
  const UK_LATIN={а:'a',б:'b',в:'v',г:'h',ґ:'g',д:'d',е:'e',є:'ie',ж:'zh',з:'z',и:'y',і:'i',ї:'i',й:'i',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'kh',ц:'ts',ч:'ch',ш:'sh',щ:'shch',ь:'',ю:'iu',я:'ia'},UK_FIRST={є:'ye',ї:'yi',й:'y',ю:'yu',я:'ya'};
  const ukrainianLatin=text=>String(text).toLowerCase().replace(/зг/g,'zgh').replace(/[’'ʼ]/g,'').replace(/[а-щьюяєіїґ]/g,(ch,i,all)=>(i===0||!/[а-щьюяєіїґ]/.test(all[i-1]))&&UK_FIRST[ch]||UK_LATIN[ch]);
  function slug(text){return (/[а-щьюяєіїґ]/i.test(text)?ukrainianLatin(text):String(text).replace(/ł/g,'l').replace(/Ł/g,'L')).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’']/g,'').replace(/&/g,' and ').replace(/[^a-z0-9\p{Script=Han}\p{Script=Arabic}]+/gu,'-').replace(/^-+|-+$/g,'').slice(0,60).replace(/-+$/,'')||'book'}
  const pageName=book=>`${book.id}-${slug(book.title)}.html`;
  const api={ukrainianLatin,slug,pageName};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.AthenaeumBookPage=api;
})(typeof self!=='undefined'?self:this);
