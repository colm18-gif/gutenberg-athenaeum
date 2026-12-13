// Authors' birthdays (13 December 2026, the owner's wish): on the day a writer was born, every copy of their books in a
// room that is built wears a red ribbon with a bow and has a stub of candle beside it (drawn flame, no light), and the
// first time the reader is in the Grand Hall that day the librarian says whose birthday it is. BIRTHDAYS keeps only
// writers whose books are on the shelves (a test checks each name against the catalogue) and whose day of birth is well
// established (New Style for the Ukrainian writers, as their birthdays are kept); anyone known only by a baptism or a
// tradition is left out (Shakespeare, Defoe, Molière). ?birthday=MM-DD acts as that day.
(function(){
  const BIRTHDAYS=[
    ['Jane Austen','1775-12-16'],['Mary Shelley','1797-08-30'],['Herman Melville','1819-08-01'],['Lewis Carroll','1832-01-27'],
    ['Arthur Conan Doyle','1859-05-22'],['H. G. Wells','1866-09-21'],['H. Rider Haggard','1856-06-22'],['Jules Verne','1828-02-08'],
    ['Charles Dickens','1812-02-07'],['Rudyard Kipling','1865-12-30'],['Rabindranath Tagore','1861-05-07'],['Henry David Thoreau','1817-07-12'],
    ['Іван Франко','1856-08-27'],['Robert Louis Stevenson','1850-11-13'],['Mark Twain','1835-11-30'],['Charles Darwin','1809-02-12'],
    ['Jonathan Swift','1667-11-30'],['Machado de Assis','1839-06-21'],['Eça de Queirós','1845-11-25'],['Edgar Allan Poe','1809-01-19'],
    ['Тарас Шевченко','1814-03-09'],['Victor Hugo','1802-02-26'],['Oscar Wilde','1854-10-16'],['Voltaire','1694-11-21'],
    ['Alexandre Dumas','1802-07-24'],['Nathaniel Hawthorne','1804-07-04'],['Beatrix Potter','1866-07-28'],['Alfred Russel Wallace','1823-01-08'],
    ['Леся Українка','1871-02-25'],['Михайло Коцюбинський','1864-09-17'],['Ольга Кобилянська','1863-11-27'],['Joseph Conrad','1857-12-03'],
    ['G. K. Chesterton','1874-05-29'],['Washington Irving','1783-04-03'],['Agatha Christie','1890-09-15'],['William Makepeace Thackeray','1811-07-18'],
    ['E. Nesbit','1858-08-15'],['Katherine Mansfield','1888-10-14'],['Ralph Waldo Emerson','1803-05-25'],['Émile Zola','1840-04-02'],
    ['魯迅 (Lu Xun)','1881-09-25'],['L. Frank Baum','1856-05-15'],['Henry James','1843-04-15'],['Jack London','1876-01-12'],
    ['Thomas Hardy','1840-06-02'],['L. M. Montgomery','1874-11-30'],['Walter Scott','1771-08-15'],['Jerome K. Jerome','1859-05-02'],
    ['Virginia Woolf','1882-01-25'],['Wilkie Collins','1824-01-08'],['Edith Wharton','1862-01-24'],['D. H. Lawrence','1885-09-11'],
    ['Robert Burns','1759-01-25'],['Thomas Carlyle','1795-12-04'],['Emily Dickinson','1830-12-10'],['James Joyce','1882-02-02'],
    ['Louisa May Alcott','1832-11-29'],['George Eliot','1819-11-22'],['William Morris','1834-03-24'],['W. B. Yeats','1865-06-13'],
    ['J. M. Synge','1871-04-16'],['Gustave Flaubert','1821-12-12'],['Kahlil Gibran','1883-01-06'],['J. Sheridan Le Fanu','1814-08-28'],
    ['George MacDonald','1824-12-10'],['Lord Dunsany','1878-07-24'],['Mohandas K. Gandhi','1869-10-02'],['Miguel de Unamuno','1864-09-29'],
    ['José Rizal','1861-06-19'],['Luigi Pirandello','1867-06-28'],['Charlotte Brontë','1816-04-21'],['Emily Brontë','1818-07-30'],
    ['Kenneth Grahame','1859-03-08'],['J. M. Barrie','1860-05-09'],['Bram Stoker','1847-11-08'],['Hans Christian Andersen','1805-04-02'],
    ['Walt Whitman','1819-05-31'],['Samuel Taylor Coleridge','1772-10-21'],['Elizabeth Gaskell','1810-09-29'],['Anthony Trollope','1815-04-24'],
    ['Mary Wollstonecraft','1759-04-27'],['John Muir','1838-04-21'],['Isabella L. Bird','1831-10-15'],['Elizabeth Barrett Browning','1806-03-06'],
    ['Henry Wadsworth Longfellow','1807-02-27'],['Saki','1870-12-18'],['P. G. Wodehouse','1881-10-15'],['Benito Pérez Galdós','1843-05-10'],
    ['Rubén Darío','1867-01-18'],['Guy de Maupassant','1850-08-05'],['Alphonse Daudet','1840-05-13'],['Pierre Loti','1850-01-14'],
    ['Lady Gregory','1852-03-15'],['Charles W. Chesnutt','1858-06-20'],['Fanny Burney','1752-06-13'],['Edgar Rice Burroughs','1875-09-01'],
    ['Johann Wolfgang von Goethe','1749-08-28'],['Franz Kafka','1883-07-03'],['Algernon Blackwood','1869-03-14'],['Arthur Machen','1863-03-03'],
    ['William Hope Hodgson','1877-11-15'],['Fridtjof Nansen','1861-10-10'],['Frances Hodgson Burnett','1849-11-24'],['Kate Chopin','1850-02-08'],
    ['Charlotte Perkins Gilman','1860-07-03'],['Sinclair Lewis','1885-02-07'],['E. M. Forster','1879-01-01'],['Vicente Blasco Ibáñez','1867-01-29'],
    ['Jean de La Fontaine','1621-07-08'],['Ann Radcliffe','1764-07-09']
  ];
  const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
  // Before six in the morning it is still the night before, as everywhere else in the library.
  function dayOf(date){const d=new Date(date.getTime());if(d.getHours()<6)d.setDate(d.getDate()-1);return d}
  function birthdaysOn(date){const d=dayOf(date),md=String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
    return BIRTHDAYS.filter(([,born])=>born.slice(5)===md).map(([author,born])=>({author,born,year:+born.slice(0,4),age:d.getFullYear()-born.slice(0,4)}))}
  const shortName=author=>author.replace(/\s*\(.*\)$/,'');
  function line(list){if(!list.length)return '';
    const one=b=>`${shortName(b.author)} was born on ${+b.born.slice(8)} ${MONTHS[+b.born.slice(5,7)-1]} ${b.year}, ${b.age} years ago today`;
    if(list.length===1)return `A birthday in the library: ${one(list[0])}. The librarian has tied a ribbon round every one of the books, and lit a candle stub beside them.`;
    return `Birthdays in the library: ${list.map(one).join('; and ')}. The librarian has tied ribbons round their books, and lit candle stubs beside them.`}

  window.ATHENAEUM_BIRTHDAYS=BIRTHDAYS;
  window.createAuthorBirthdays=function({THREE,interactables,showNotice,player,storage=window.localStorage,now=()=>new Date(),inHall=()=>true}={}){
    const params=new URLSearchParams(window.location?.search||'');
    const fixed=params.get('birthday');
    const today=()=>{if(fixed&&/^\d\d-\d\d$/.test(fixed)){const d=new Date(now().getTime());d.setHours(12);d.setMonth(+fixed.slice(0,2)-1,+fixed.slice(3));return d}return now()};
    let list=birthdaysOn(today()),authors=new Set(list.map(b=>b.author)),dayKey=dayOf(today()).toDateString();
    const ribbon=new THREE.MeshStandardMaterial({color:0xa3141d,roughness:.55}),wax=new THREE.MeshStandardMaterial({color:0xe9dcc0,roughness:.8});
    const flameMat=new THREE.MeshBasicMaterial({color:0xffc35a,transparent:true,opacity:.9,depthWrite:false});
    const decorated=new WeakSet(),flames=[];let scanIn=0,told=false;
    function decorate(book){if(decorated.has(book))return;decorated.add(book);
      const g=book.geometry;if(!g.boundingBox)g.computeBoundingBox();const s=new THREE.Vector3();g.boundingBox.getSize(s);
      const group=new THREE.Group();group.userData={birthday:true};
      const band=(w,h,d)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),ribbon);m.userData={birthday:true};group.add(m);return m};
      band(s.x*.11,s.y+.02,s.z+.02);band(s.x+.02,s.y*.07,s.z+.02);
      for(const side of [-1,1]){const loop=band(s.x*.2,s.y*.09,.03);loop.position.set(side*s.x*.1,0,s.z/2+.02);loop.rotation.z=side*.5}
      // The candle stub stands on the shelf beside the book, in the gap before the next one.
      const candle=new THREE.Mesh(new THREE.CylinderGeometry(.045,.05,.16,10),wax);candle.position.set(s.x/2+.12,-s.y/2+.08,-.02);candle.userData={birthday:true};group.add(candle);
      const flame=new THREE.Mesh(new THREE.ConeGeometry(.028,.09,8),flameMat);flame.position.set(s.x/2+.12,-s.y/2+.21,-.02);flame.userData={birthday:true};group.add(flame);flames.push(flame);flame.userData.book=book;flame.userData.candle=candle;
      book.add(group);book.userData.birthday=group}
    function scan(){if(!authors.size)return;for(const o of interactables){const b=o.userData?.type==='book'&&o.userData.book;if(b&&authors.has(b.author)&&o.isMesh)decorate(o)}}
    function update(t,dt){scanIn-=dt;if(scanIn<=0){scanIn=2.5;const key=dayOf(today()).toDateString();if(key!==dayKey){dayKey=key;list=birthdaysOn(today());authors=new Set(list.map(b=>b.author));told=false}scan()}
      for(let i=0;i<flames.length;i++){const f=flames[i];if(!f.parent?.parent){flames.splice(i--,1);continue}const k=1+Math.sin(t*11+i*1.7)*.12+Math.sin(t*23+i)*.06;f.scale.set(1,k,1);
        // Only a book standing in its place has its candle: one carried about leaves it behind on the shelf.
        const b=f.userData.book,home=b.userData.home,there=!home||b.parent===home.parent;f.visible=f.userData.candle.visible=there}
      if(!told&&list.length&&inHall()){told=true;const key='athenaeum-birthday-told';if(storage?.getItem(key)!==dayKey){storage?.setItem(key,dayKey);setTimeout(()=>showNotice?.(line(list),9),2500)}}}
    return {update,get today(){return list.slice()},line:()=>line(list),decorated:o=>decorated.has(o),scan};
  };
  window.createAuthorBirthdays.birthdaysOn=birthdaysOn;window.createAuthorBirthdays.line=line;
})();
