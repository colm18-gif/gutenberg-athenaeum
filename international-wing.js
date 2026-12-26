// The International Wing: behind a door on the Grand Hall's south wall, beside the visitors' book. Its rooms hold
// classics in their own languages, face-out on racks above a dado of tiles, each book with a librarian's note in
// that language (data/new-books-wing.js, rooms 'spanish', 'portuguese', 'chinese', 'french', 'latin', 'italian' and
// 'ukrainian'), and one on
// the lectern each night:
//   the Sala de lectura en español, entered from the Grand Hall;
//   the Sala de leitura em português, through the green door in the Spanish room's east wall;
//   the Salle de lecture en français, through the blue door between them;
//   the 中文閱覽室 (the Chinese Reading Room), through the red door;
//   the Latin Reading Room (Conclave Latinum), through the stone door in the Spanish room's south wall. Its notes
//   are in English: Latin's readers today read it from every other language;
//   the Sala di lettura in italiano (the Italian Reading Room), through its own green door in the Spanish room's south
//   wall, under a glazed roundel in the manner of the della Robbia, or through a second such door in the Latin room's
//   east wall: from Virgil's Latin to Dante's Italian;
//   the Українська читальня (the Ukrainian Reading Room), through the blue door beside it with an embroidered rushnyk
//   over the lintel. Its books come from Ukrainian Wikisource (scripts/wikisource.mjs), as Gutenberg has none.
//
// Like the other rooms behind doors, each room is built only when the reader walks up to it and freed a little
// while after they leave. The wing's two lamps are moved to whichever room the reader is in, so the number of
// lights in the scene (and with it every shader) stays the same.
(function(){
  'use strict';
  const CJK='"Noto Serif TC","Songti TC","PMingLiU","Noto Serif CJK TC",serif';

  // The Ukrainian room's shelf of the Executed Renaissance, and the little book in Shevchenko's boot: these stand apart
  // from its main shelves (data/new-books-wing.js gives them, with the room's other books).
  // The children's shelf: tales and verse for the youngest readers, on a low bookcase under the Petrykivka painting.
  // The Ukrainian room's stacks: wall cases on its west wall either side of the window, for the books from Wikisource's
  // proofread and validated indexes (20 November 2026, on Wikimedia Ukraine's advice) that the north racks could not
  // hold: z from the room's centre, `len` along the wall, `cols` columns, four tiers. North of the window they start past
  // the north racks; south of it they end short of the south wall.
  const STACKS=[{z:-6.45,len:5.3,cols:5},{z:6.78,len:5.9,cols:6}];
  const STACKS_CARD=['З Вікіджерел · From Wikisource','Ці книжки вичитали й перевірили, сторінку за сторінкою, волонтери Українських Вікіджерел: кожна — окрема надрукована книжка, від першого «Кобзаря» 1840 року до Антонича й Ольжича. Бібліотека знайшла їх за порадою Вікімедіа Україна. (These books were proofread and checked page by page by the volunteers of Ukrainian Wikisource, each one a printed book of its own, from the first Kobzar of 1840 to Antonych and Olzhych. The library found them on Wikimedia Ukraine’s advice.)'];
  const CHILDREN=['Рукавичка','Пан Коцький','Котигорошко','Кирило Кожум\'яка','Українські народні казки','Коли ще звірі говорили','Лис Микита','Байки','Біда навчить','До української дитини','Харитя','Ялинка','Грицева шкільна наука'];
  // The letter hunt: six wooden letter blocks hidden about the Ukrainian room spell КАЛИНА, each with a word for children.
  const LETTERS=[['К','кіт','a cat'],['А','аїст','a stork'],['Л','лисичка','a little fox'],['И','индик','a turkey'],['Н','небо','the sky'],['А','абетка','the alphabet']];
  // What the window shows, in Shevchenko's words (the library's Kobzar, where the poem is called «Вечір»; checked by a test).
  const WINDOW='За вікном українське село весняної ночі: біла хата під стріхою, у вікні світло, вишневий садок у цвіту, тин із глечиками, лелека на гнізді, тополі й Дніпро під місяцем. «Садок вишневий коло хати, хрущі над вишнями гудуть» (Тарас Шевченко). (Through the window, a Ukrainian village on a spring night: a whitewashed cottage under thatch with a lamp in the window, the cherry orchard in blossom, a wattle fence hung with clay jugs, a stork on its nest, poplars, and the Dnipro under the moon. “A cherry orchard by the cottage, cockchafers humming over the cherries.”)';
  // «Рукавичка», told by paper cut-outs round a mitten on a snowy rug: each press brings the next animal in the tale's own
  // words (the library's text, book 952693, from the 1918 children's collection Баю-баю; checked by a test).
  const MITTEN=[
    ['mouse','Мишка-шкряботушка','«Був собі дід, ішов лісом та загубив рукавичку. От біжить мишка, улізла в ту рукавичку та й каже: „Тут я буду жити.“» (A grandfather walking in the forest dropped his mitten. A mouse ran up, crept in and said: “I shall live here.”)'],
    ['frog','Жабка-скрекотушка','«— А хто, хто в цій рукавичці? — Мишка шкряботушка. А ти хто? — Жабка скрекотушка. Пусти й мене!» (“Who, who lives in this mitten?” “The scratchy mouse. And who are you?” “The croaky frog. Let me in too!”)'],
    ['hare','Зайчик-побігайчик','«— А я зайчик-побігайчик. Пустіть і мене!» (“I am the runaway hare. Let me in too!”)'],
    ['fox','Лисичка-сестричка','«— А я лисичка-сестричка. Пустіть і мене!» (“I am the little sister fox. Let me in too!”)'],
    ['wolf','Вовчик-братік','«— Та я вовчик-братік. Пустіть і мене!» (“I am the little brother wolf. Let me in too!”)'],
    ['boar','Кабан-іклан','«— Хро-хро-хро! А я кабан-іклан. Пустіть і мене!» (“Oink, oink, oink! I am the tusky boar. Let me in too!”)'],
    ['bear','Ведмідь-набрідь','«— Гу-гу-гу! Якого вас багато! А я ведмідь-набрідь. Пустіть і мене!» … «семеро стало, та так же тісно, що рукавичка ось-ось розірветься.» (“Grr! How many of you there are! I am the wandering bear. Let me in too!” Now there were seven, and so squashed that the mitten was about to burst.)'],
    ['dog','Собачка','«Собачка тоді: „Гав-гав-гав!“ Вони як злякаються, як вирвуться з рукавички, — та усі й порозбігалися лісом. Прийшов дід та й забрав рукавичку.» (Then the little dog: “Woof, woof, woof!” They were so frightened they burst out of the mitten and ran off into the forest. And the grandfather came and took his mitten.)']];
  const MEMORIAL=['Місто','Я (Романтика)','Камена','Мина Мазайло','На Золотих Богів','Дні','Проростень','Подорож ученого доктора Леонардо'];
  // The Unwritten (Недописані): beside the Executed Renaissance, blank spines for the books that Ukraine's writers killed by
  // Russia since 2014 did not live to write. Every claim is from Chytomo's report of 6 November 2026, which the plaque opens.
  const UNWRITTEN={title:'Недописані · The Unwritten',
    card:'«Розстріляне відродження» не закінчилося в 1937 році. (The Executed Renaissance did not end in 1937.) Since Russia began its war against Ukraine in 2014, the Unwritten Project, Недописані, has recorded more than three hundred members of Ukraine’s literary community killed by Russia: poets, prose writers, translators, editors. Among them are Victoria Amelina and Maksym Kryvtsov. Its volunteers, under its founders, the poet and paramedic Olena Herasymiuk and the soldier and writer Yevhen Lir, look for manuscripts, piece together lives, and keep the work that was left unfinished.',
    spines:'Книжки, яких уже ніхто не допише. (Books that no one will now finish writing.)',
    url:'https://chytomo.com/en/ukraine-s-unwritten-memorial-project-adds-20-names-to-list-of-literary-figures-killed-by-russia/'};
  // The chronicle frieze along the top of the Ukrainian room's south wall (22 November 2026): Ukraine's long history in
  // thirteen painted panels, read left to right from inside the room (east to west), each with a card. Keep every card
  // to what is firmly attested; Ukrainian first, English after.
  // The documents a panel opens large (HISTORY's `doc`, assets/pictures/<key>.jpg, fetched by scripts/fetch-maps.mjs and
  // looked at before use), with a caption and the credit.
  const HISTORY_DOCS={
    'ua-pectoral':{caption:'Золота пектораль з кургану Товста Могила. (The gold pectoral from the Tovsta Mohyla barrow.)',credit:'Museum of Historical Treasures of Ukraine, Kyiv. Photograph on Wikimedia Commons, public domain.'},
    'ua-ostroh-bible-1581':{caption:'Титульна сторінка Острозької Біблії. (The Ostroh Bible’s title page.)',credit:'Printed by Ivan Fedorovych at Ostroh, 1581. Wikimedia Commons, public domain.'},
    'ua-orlyk-1710':{caption:'Перша сторінка оригіналу, писаного тогочасною українською мовою. (The first page of the original, written in the Ukrainian of its day.)',credit:'Photograph on Wikimedia Commons, public domain.'},
    'ua-valuev-1863':{caption:'Валуєвський циркуляр, надісланий Київському цензурному комітетові 18 липня 1863 року, з підписом Валуєва. (The Valuev circular as sent to the Kyiv Censorship Committee on 18 July 1863, signed by Valuev.)',credit:'Wikimedia Commons, public domain.'},
    'ua-universal-1918':{caption:'Четвертий Універсал Української Центральної Ради, друкований аркуш. (The Fourth Universal of the Ukrainian Central Rada, as printed.)',credit:'Ukrainian Central Rada, 1918. Wikimedia Commons, public domain.'},
    'ua-independence-1991':{caption:'Акт проголошення незалежності України з підписом. (The Act of Declaration of Independence of Ukraine, signed.)',credit:'Verkhovna Rada, 24 August 1991. Wikimedia Commons, public domain.'}};
  const HISTORY=[
    {kind:'pot',years:'бл. 5400–2700 до н. е.',name:'Трипілля',card:'Трипільська культура: хлібороби, що розписували глиняний посуд спіралями й будували поселення, одні з найбільших у тогочасній Європі. (The Trypillia culture: farmers who painted their pottery with spirals and built some of the largest settlements in Europe of their time.)'},
    {kind:'pectoral',doc:'ua-pectoral',years:'IV ст. до н. е.',name:'Скіфи',card:'Золота пектораль, нагрудна прикраса скіфського царя, з тваринами й людьми у три яруси. Її знайшов археолог Борис Мозолевський 1971 року в кургані Товста Могила; тепер вона в Музеї історичних коштовностей України в Києві. (The gold pectoral, a Scythian king’s breast ornament with animals and people in three tiers, found by the archaeologist Borys Mozolevsky in 1971 in the Tovsta Mohyla barrow; it is now in the Museum of Historical Treasures of Ukraine in Kyiv.)'},
    {kind:'sophia',years:'XI ст.',name:'Київ',card:'За Ярослава Мудрого в Києві постав Софійський собор. Літопис розповідає, що Ярослав зібрав багато писарів, які перекладали й переписували книжки, і поклав ті книжки в Софії. (Under Yaroslav the Wise, St Sophia’s Cathedral rose in Kyiv. The chronicle tells that Yaroslav gathered many scribes who translated and copied books, and placed the books in St Sophia.)'},
    {kind:'gospel',years:'1556–1561',name:'Пересопницьке Євангеліє',card:'Євангеліє, перекладене тогочасною українською книжною мовою; на ньому складають присягу президенти України. Його факсиміле лежить у цій читальні під склом. (A Gospel translated into the Ukrainian book language of its day; the presidents of Ukraine take their oath on it. Its facsimile lies under glass in this room.)'},
    {kind:'bible',doc:'ua-ostroh-bible-1581',years:'1581',name:'Острозька Біблія',card:'Перша повна друкована Біблія церковнослов’янською мовою, видана в Острозі Іваном Федоровичем під опікою князя Костянтина Острозького. (The first complete printed Bible in Church Slavonic, printed at Ostroh by Ivan Fedorovych under the patronage of Prince Kostiantyn Ostrozkyi.)'},
    {kind:'scroll',doc:'ua-orlyk-1710',years:'1710',name:'Конституція Пилипа Орлика',card:'5 квітня 1710 року в Бендерах гетьман Пилип Орлик і козацька старшина уклали «Пакти й Конституції прав і вольностей Війська Запорозького», що обмежували владу гетьмана. Їх часто називають однією з перших конституцій Європи. (On 5 April 1710 at Bendery, Hetman Pylyp Orlyk and the Cossack officers agreed the Pacts and Constitutions of the Rights and Freedoms of the Zaporozhian Host, which limited the hetman’s power. They are often called one of the first constitutions in Europe.)'},
    {kind:'quill',years:'1798',name:'«Енеїда»',card:'Іван Котляревський переказав Вергілієву «Енеїду» живою українською мовою, і з неї починається нова українська література. Її перше видання стоїть на полицях цієї читальні. (Ivan Kotliarevsky retold Virgil’s Aeneid in living Ukrainian, and modern Ukrainian literature begins with it. Its first edition is on this room’s shelves.)'},
    {kind:'kobza',years:'1840',name:'«Кобзар»',card:'Перший «Кобзар» Тараса Шевченка, вісім поезій, вийшов у Петербурзі. Він теж стоїть на полицях цієї читальні. (Taras Shevchenko’s first Kobzar, eight poems, came out in St Petersburg. It too is on this room’s shelves.)'},
    {kind:'chain',doc:'ua-valuev-1863',years:'1863 · 1876',name:'Заборони',card:'Валуєвський циркуляр 1863 року заборонив друкувати українською шкільні й релігійні книжки, а Емський указ 1876 року — майже все, навіть ввозити українські книжки з-за кордону. Українська книжка жила попри це. (The Valuev circular of 1863 banned school and religious books in Ukrainian; the Ems decree of 1876 banned almost all of it, even bringing Ukrainian books in from abroad. Ukrainian books lived on regardless.)'},
    {kind:'universal',doc:'ua-universal-1918',years:'1918',name:'Українська Народна Республіка',card:'22 січня 1918 року Четвертим Універсалом Центральна Рада проголосила Українську Народну Республіку незалежною. Рівно за рік, 22 січня 1919 року, Акт Злуки об’єднав її із Західноукраїнською Народною Республікою. (On 22 January 1918 the Central Rada’s Fourth Universal declared the Ukrainian People’s Republic independent. A year later to the day, the Act of Unity joined it with the West Ukrainian People’s Republic.)'},
    {kind:'wheat',years:'1932–1937',name:'Голодомор · Розстріляне відродження',card:'1932–1933 року радянська влада заморила голодом мільйони українців: це Голодомор. У 1930-х розстріляли й замучили покоління письменників, Розстріляне відродження; їхні книжки стоять у ніші біля дверей. (In 1932–1933 the Soviet regime starved millions of Ukrainians to death: the Holodomor. In the 1930s a generation of writers was shot or worked to death, the Executed Renaissance; their books stand in the bay by the door.)'},
    {kind:'flag',doc:'ua-independence-1991',years:'1991',name:'Незалежність',card:'24 серпня 1991 року Верховна Рада ухвалила Акт проголошення незалежності України, а 1 грудня його підтримали на референдумі понад 90 відсотків тих, хто голосував. (On 24 August 1991 the Verkhovna Rada adopted the Act of Declaration of Independence of Ukraine; on 1 December it was approved in a referendum by more than 90 per cent of those who voted.)'},
    {kind:'sunflower',years:'з 2013',name:'Гідність і війна',card:'Узимку 2013–2014 року на Майдані відбулася Революція гідності. 2014 року Росія окупувала Крим і почала війну на сході України, а 24 лютого 2022 року — повномасштабне вторгнення. Україна боронить себе, свою мову й свої книжки; у ніші біля дверей — «Недописані». (In the winter of 2013–2014 came the Revolution of Dignity on the Maidan. In 2014 Russia occupied Crimea and began the war in the east of Ukraine; on 24 February 2022, the full-scale invasion. Ukraine defends itself, its language and its books; in the bay by the door are the Unwritten.)'}];
  // Chytomo, the Ukrainian magazine about books and reading, wrote about this room on 10 November 2026: its article hangs
  // framed on the east wall, between Kateryna and the arch, and opens in a dialog with a real link (as the Unwritten does).
  const CHYTOMO={title:'«В Ірландії бібліотекар створив віртуальну Українську читальню»',date:'10.11.2026',
    card:'Читомо, видання про книжки й читання, написало про цю читальню 10 листопада 2026 року. (Chytomo, the Ukrainian magazine about books and reading, wrote about this room on 10 November 2026: “In Ireland, a librarian has created a virtual Ukrainian Reading Room”.)',
    url:'https://chytomo.com/v-irlandii-bibliotekar-stvoryv-virtualnu-ukrainsku-chytalniu/',
    en:{url:'https://chytomo.com/en/irish-librarian-creates-virtual-ukrainian-reading-room-with-literary-classics-and-memorial-shelves/',label:'In English · Англійською'}};
  // Vysokyi Zamok, the Lviv newspaper, wrote about this room on 18 November 2026 (its own piece, not a retelling of
  // Chytomo's): framed on the east wall across the arch from Chytomo's, between the arch and the drawing of Raim.
  const ZAMOK={title:'«Ірландець за тисячі кілометрів від України відчинив двері в Українську читальню»',date:'18.11.2026',
    card:'Львівська газета «Високий Замок» написала про цю читальню 18 листопада 2026 року. (Vysokyi Zamok, the Lviv newspaper, wrote about this room on 18 November 2026: “An Irishman thousands of kilometres from Ukraine has opened the door to a Ukrainian Reading Room”.)',
    url:'https://wz.lviv.ua/statti/562164-irlandets-za-tysiachi-kilometriv-vid-ukrainy-vidchynyv-dveri-v-ukrainsku-chytalniu'};
  // The Experiment (md-eksperiment.org) published an interview with the room's maker on 4 December 2026, its own piece:
  // framed on the east wall at the south end, past the Antarctic postcard. The headline is the article's English one.
  const EXPERIMENT={title:'An Irish librarian opens a digital door to Ukrainian literature',date:'04.12.2026',
    card:'Видання The Experiment опублікувало 4 грудня 2026 року розмову з бібліотекарем, який створив цю читальню: як він відкрив для себе українську літературу і куди читальня піде далі. (The Experiment published an interview with the librarian who made this room on 4 December 2026: how he came to Ukrainian literature, and where the room goes next. “An Irish librarian opens a digital door to Ukrainian literature”.)',
    url:'https://md-eksperiment.org/en/post/20261204-an-irish-librarian-opens-a-digital-door-to-ukrainian-literature'};
  // Five more told the story in November 2026, mostly retelling Chytomo's: smaller cuttings framed on the west wall,
  // north of the window, as PROSVITA's sheet is south of it. Ukrinform's framed on its own across the arch until 20
  // November 2026; the owner wanted it kept, so it heads the cuttings (21 November). Their exact dates could not be read
  // from here, so the cards give the month.
  const RETOLD=[
    {name:'Укрінформ',kicker:'ДІАСПОРА · ЛИСТОПАД 2026',title:'«В Ірландії бібліотекар створив віртуальну Українську читальню»',
      card:'Національне інформаційне агентство України «Укрінформ» написало про цю читальню в листопаді 2026 року. (Ukrinform, Ukraine’s national news agency, wrote about this room in November 2026: “In Ireland, a librarian has created a virtual Ukrainian Reading Room”.)',
      url:'https://ukrinform.ua/rubric-diaspora/4185152-v-irlandii-bibliotekar-stvoriv-virtualnu-ukrainsku-citalnu.html',label:'Читати в Укрінформі · Read it on Ukrinform'},
    {name:'ТиКиїв',kicker:'КИЇВ · ЛИСТОПАД 2026',title:'«Ірландський розробник створив віртуальну Українську читальню з інтерактивними книжками»',
      card:'Київське видання «ТиКиїв» розповіло про цю читальню в листопаді 2026 року, за Читомо. (TyKyiv, the Kyiv news site, told the story of this room in November 2026, after Chytomo: “An Irish developer has created a virtual Ukrainian Reading Room with interactive books”.)',
      url:'https://tykyiv.com/news/v-irlandiyi-ziavilasia-virtualna-ukrayinska-chitalnia/',label:'Читати на «ТиКиїв» · Read it on TyKyiv'},
    {name:'Шотам',kicker:'ЛИСТОПАД 2026 · ФОТО',title:'«Ірландський бібліотекар відкрив віртуальну українську читальню»',
      card:'Сайт «Шотам» розповів про цю читальню в листопаді 2026 року, зі світлинами, за Читомо. (Shotam told the story of this room in November 2026, with pictures, after Chytomo: “An Irish librarian has opened a virtual Ukrainian reading room”.)',
      url:'https://shotam.info/irlandskyy-bibliotekar-vidkryv-virtualnu-ukrainsku-chytalniu-foto/',label:'Читати на «Шотам» · Read it on Shotam'},
    {name:'Inkorr',kicker:'IN ENGLISH · NOVEMBER 2026',title:'Irish Librarian Launches Virtual Ukrainian Reading Room Featuring Classics',
      card:'Inkorr розповів про цю читальню англійською в листопаді 2026 року. (Inkorr told the story of this room in English in November 2026: “Irish Librarian Launches Virtual Ukrainian Reading Room Featuring Classics”.)',
      url:'https://inkorr.com/en/irlandskij-bibliotekar-stvoriv-virtualnu-ukrainsku-citalnu-z-klasikou-ta-memorialnimi-policami-355563',label:'Read it on Inkorr · Читати на Inkorr'},
    {name:'Foro3D',kicker:'EN ESPAÑOL · NOVIEMBRE 2026',title:'«Crea una sala de lectura ucraniana virtual en The Library After Dark»',
      card:'Іспаномовний сайт Foro3D, про тривимірну графіку, написав про цю читальню в листопаді 2026 року. (Foro3D, a Spanish-language site about 3D graphics, wrote about this room in November 2026: “… creates a virtual Ukrainian reading room in The Library After Dark”.)',
      url:'https://foro3d.com/2026/noviembre/colm-o-connor-crea-una-sala-de-lectura-ucraniana-virtual-en-the-librar.html',label:'Leer en Foro3D · Read it on Foro3D'}];
  // A postcard from Ukraine's Antarctic station, pinned on the west wall between the window's rushnyk and the cuttings: it
  // tells the way to the polar hut, where the station's picture hangs (antipodes.js, VERNADSKY).
  const POSTCARD={title:'Листівка з Антарктиди · A postcard from Antarctica',
    card:'Вітання з української антарктичної станції «Академік Вернадський» на острові Галіндез. Її картина висить у полярній хатині бібліотеки: пройдіть крізь великий глобус у Великій залі до Антиподів, а в Новозеландській кімнаті поверніть компас на шафі з морськими картами — корабель відпливе до криги. (Greetings from Ukraine’s Antarctic station, Akademik Vernadsky, on Galindez Island. Its picture hangs in the library’s polar hut: go through the great globe in the Grand Hall to the Antipodes, and in the New Zealand Room turn the compass on the sea-chart cabinet; the ship sails for the ice.)'};
  // Beauplan's general map of Ukraine (Delineatio Generalis Camporum Desertorum vulgo Ukraina, engraved by Willem
  // Hondius at Gdańsk in 1648; the Library of Congress's copy on Commons, `ua-beauplan-1648` in scripts/fetch-maps.mjs),
  // laid on a sloping map table in front of the north racks. It is drawn with the south at the top. The library has
  // marked on it, in red ink, towns Beauplan names where writers on these shelves were born, lived or lie (`at`: the
  // place on the 2048-pixel image, found by eye on Beauplan's own spelling); a brass pin in each lights their books
  // (`authors`: any word of a book's author) wherever they stand in the room. Cards say only what is well attested.
  const BEAUPLAN={size:[2048,1593],
    card:['Карта Боплана · Beauplan’s map, 1648','Гійом Левассер де Боплан, французький військовий інженер, багато років служив польській короні в Україні й склав першу докладну її карту; цей генеральний аркуш вигравіював Віллем Гондіус у Ґданську 1648 року. Південь на ній угорі: Чорне море вгорі, Київ унизу. Червоні кола й латунні шпильки додала бібліотека: це міста, де народилися, жили чи спочивають письменники з цих полиць. Торкніться шпильки, і їхні книжки засвітяться. (Guillaume Le Vasseur de Beauplan, a French military engineer, served the Polish crown in Ukraine for many years and made the first detailed map of it; Willem Hondius engraved this general sheet at Gdańsk in 1648. South is at the top: the Black Sea above, Kyiv below. The red rings and brass pins are the library’s: towns where writers on these shelves were born, lived or lie. Touch a pin and their books light up.)'],
    credit:'Library of Congress, via Wikimedia Commons; public domain.',
    places:[
      {name:'Канів',at:[892,852],label:[-1,0],authors:['Шевченко','Shevchenko'],
        card:'Канів. Тараса Шевченка поховано 1861 року на Чернечій горі над Дніпром біля Канева. (Kaniv: Taras Shevchenko was buried in 1861 on Chernecha Hill above the Dnipro, by Kaniv.)'},
      {name:'Київ',at:[1043,1070],label:[1,0],authors:['Грушевський','Зеров','Драй-Хмара','Плужник','Косинка','Підмогильний'],
        card:'Київ. Тут Михайло Грушевський очолював Центральну Раду 1917–1918 років, а в 1920-х писали неокласики Микола Зеров і Михайло Драй-Хмара та письменники «Ланки» Валер’ян Підмогильний, Григорій Косинка й Євген Плужник. (Kyiv: Mykhailo Hrushevsky led the Central Rada here in 1917–1918; in the 1920s the Neoclassicists Zerov and Drai-Khmara and the Lanka writers Pidmohylny, Kosynka and Pluzhnyk wrote here.)'},
      {name:'Стеблів',at:[1015,766],label:[1,-1],authors:['Нечуй'],
        card:'Стеблів, над Россю. Тут 1838 року народився Іван Нечуй-Левицький. (Stebliv, on the Ros, where Ivan Nechui-Levytsky was born in 1838.)'},
      {name:'Вінниця',at:[1398,820],label:[1,0],authors:['Коцюбинський'],
        card:'Вінниця. Тут 1864 року народився Михайло Коцюбинський. (Vinnytsia, where Mykhailo Kotsiubynsky was born in 1864.)'},
      {name:'Чернігів',at:[836,1305],label:[-1,0],authors:['Коцюбинський','Глібов'],
        card:'Чернігів. Коцюбинський прожив тут останні п’ятнадцять років життя, тут його й поховано; тут жив і помер байкар Леонід Глібов. (Chernihiv: Kotsiubynsky’s home for the last fifteen years of his life, and his grave; the fabulist Leonid Hlibov lived and died here too.)'},
      {name:'Полтава',at:[517,750],label:[-1,0],authors:['Котляревський','Мирний'],
        card:'Полтава. Тут народився, жив і помер Іван Котляревський, автор «Енеїди»; тут жив і помер Панас Мирний. (Poltava: Ivan Kotliarevsky, who wrote the Eneida, was born, lived and died here; so did Panas Myrny live and die here.)'},
      {name:'Миргород',at:[645,857],label:[1,1],authors:['Мирний'],
        card:'Миргород. Тут 1849 року народився Панас Мирний. (Myrhorod, where Panas Myrny was born in 1849.)'},
      {name:'Звягель',at:[1445,1190],label:[-1,0],authors:['Українка'],
        card:'Звягель, тобто Новоград-Волинський. Тут 1871 року народилася Леся Українка. 2022 року місту повернули давню назву, ту, що на карті Боплана. (Zviahel, long called Novohrad-Volynskyi, where Lesia Ukrainka was born in 1871. In 2022 the town took back its old name, the one on Beauplan’s map.)'},
      {name:'Львів',at:[1968,968],label:[-1,0],authors:['Франко','Антонич'],
        card:'Львів. Іван Франко вчився у Львівському університеті, прожив у Львові більшу частину життя й помер тут 1916 року; тут учився й помер 1937 року Богдан-Ігор Антонич. На карті Боплана Львів ледве вмістився, на самому краю. (Lviv: Ivan Franko studied at its university, lived here most of his life and died here in 1916; Bohdan-Ihor Antonych studied and died here in 1937. On Beauplan’s map Lviv only just fits, at the very edge.)'}]};
  // PROSVITA DIGITAL (ПРОСВІТА ЦИФРОВА), which carries on the Prosvita society's work and keeps the digital archive of the
  // newspaper Slovo Prosvity, links to this room; the room links back (November 2026). Framed on the west wall, south of
  // the window, where the wall is clear; its card opens the site, in Ukrainian or in English.
  const PROSVITA={title:'ПРОСВІТА ЦИФРОВА · PROSVITA DIGITAL',
    card:'Товариство «Просвіта» від 1868 року відкривало для українців читальні й бібліотеки. ПРОСВІТА ЦИФРОВА продовжує його справу: тут цифровий архів газети «Слово Просвіти» від 1995 року з повнотекстовим пошуком, українською та в машинному перекладі англійською, іспанською, німецькою й польською; Світлиця, сторінки видатних українців і їхньої спадщини; і Толока, покажчик українських організацій світу. (From 1868 the Prosvita society opened reading rooms and libraries for Ukrainians. PROSVITA DIGITAL carries on its work: the digital archive of the newspaper Slovo Prosvity since 1995, searchable in full, with machine translations into English, Spanish, German and Polish; Svitlytsia, pages on notable Ukrainians and their heritage; and Toloka, an index of Ukrainian organisations around the world.)',
    url:'https://prosvita.digital/',
    en:{url:'https://prosvita.digital/en',label:'In English · Англійською'}};
  // The reading desk under the PROSVITA sheet: articles from the «Слово Просвіти» archive, chosen with Oleh Vasylenko of
  // PROSVITA DIGITAL (December 2026). Two to begin with, both on Lesia Ukrainka, whose Forest Song is already in this room
  // in Lukash's sopilka: one that puts her in Prosvita itself, one that walks her Hutsul paths. They lie on the desk rather
  // than hang on the walls, and the desk takes what comes next — the Forest Song, the Executed Renaissance — without filling them.
  const SLOVO={title:'«Слово Просвіти» · From the Slovo Prosvity archive',
    card:'На столі — вирізки з цифрового архіву газети «Слово Просвіти», дібрані до книжок цієї читальні. Поки що дві статті про Лесю Українку, чия «Лісова пісня» живе тут у сопілці Лукаша; згодом будуть інші. Торкніться вирізки, щоб її прочитати. (On the desk, cuttings from the digital archive of the newspaper Slovo Prosvity, chosen to go with the books in this room: for now two articles on Lesia Ukrainka, whose Forest Song lives here in Lukash’s sopilka, with more to come. Touch a cutting to read it.)',
    items:[
      {name:'Слово Просвіти',kicker:'ЛЕСЯ УКРАЇНКА · 2013',
        title:'Леся Українка з сестрою Ольгою — просвітяни',
        card:'Леся Українка та її сестра Ольга Косач-Кривинюк належали до київської «Просвіти»; цю розвідку «Слово Просвіти» надрукувало 2013 року. Звідси видно, чому ця читальня й ПРОСВІТА ЦИФРОВА стоять поруч. (Lesia Ukrainka and her sister Olha Kosach-Kryvyniuk belonged to the Kyiv Prosvita; Slovo Prosvity printed this account in 2013. It shows why this reading room and PROSVITA DIGITAL stand side by side.)',
        url:'https://prosvita.digital/spadshchyna/Slovo-30-2013/9',
        en:{url:'https://prosvita.digital/en/spadshchyna/Slovo-30-2013/9',label:'In English · Англійською'},
        label:'Читати у «Слові Просвіти» · Read it in Slovo Prosvity'},
      {name:'Слово Просвіти',kicker:'ГУЦУЛЬЩИНА · 2021',
        title:'Стежками Лесі Українки на Гуцульщині',
        card:'Стежки, якими Леся Українка ходила на Гуцульщині, і місця, що лишилися по ній: «Слово Просвіти», 2021 рік. Неподалік на стіні висить сопілка Лукаша з «Лісової пісні». (The paths Lesia Ukrainka walked in the Hutsul region, and the places that remain: Slovo Prosvity, 2021. Lukash’s sopilka from The Forest Song hangs on the wall close by.)',
        url:'https://prosvita.digital/spadshchyna/Slovo-08-2021/13',
        en:{url:'https://prosvita.digital/en/spadshchyna/Slovo-08-2021/13',label:'In English · Англійською'},
        label:'Читати у «Слові Просвіти» · Read it in Slovo Prosvity'}]};
  // The children's room, Дитяча кімната: through a painted arch in the Ukrainian Reading Room's east wall, the two rooms
  // sharing that wall, so the room beyond, lit warmly, is seen from anywhere in the reading room. Its two low shelves:
  // the youngest readers' tales (CHILDREN, kept off the main racks) and, for older readers, stories from the room's own
  // list (OLDER, which also stand on the main racks). A small yellow door in the lobby leads straight in.
  // Every book on both shelves was read for a child's shelf (8 November 2026). Starytsky's Облога Буші stays on the main
  // racks only: one of its heroes is nicknamed for killing Jews, and it ends in a mass death by gunpowder.
  // Franko's Малий Мирон (it ends foretelling the boy's ruin) and Marko Vovchok's Дев'ять братів і десята сестриця Галя
  // (Halia ends in the Dnipro) were read too, and stand on the main racks only.
  const OLDER=['Коли ще звірі говорили','Лис Микита','Олеся','Захар Беркут','За сестрою','Харитя','Ялинка','Грицева шкільна наука'];
  // The lobby's and the Ukrainian room's walls, light by channel, as the stone is warm (25 December 2026; they were brick red).
  // They are in room-refit.js's LOOKS.
  const CHILDREN_ROOM={w:18,d:15,h:5,cx:-509,cz:100},ARCH={half:1.8,h:3.4};
  // The Ukrainian room was made 5 m deeper to the south on 22 November 2026 (its north wall, the arch and everything on
  // its east wall stayed where they were: the arch is at the children's room's middle, CHILDREN_ROOM.cz, not the reading
  // room's). In its new south wall, east of the door, a bay set back from the room for its two memorials: the Executed
  // Renaissance on its west side, the Unwritten on its east, the candle between them on its back wall, a bench before it.
  // x0 and x1 are from the room's middle, depth from its south wall; h is the bay's own lower ceiling.
  const BAY={x0:2.6,x1:9.4,depth:4.2,h:4.4};
  // A slide in the children's room's south-west quarter, along x: six steps up from the west, a platform, and a chute
  // down to the east. Its heights are the floor there, so the steps are climbed one at a time (allowed) and the chute
  // carries the reader down when they slide.
  const SLIDE={z:104.8,half:.42,x0:-516.3,step:.27,rise:.27,steps:6,deck:.8,chute:3.2};
  SLIDE.top=SLIDE.steps*SLIDE.rise;SLIDE.xDeck=SLIDE.x0+SLIDE.steps*SLIDE.step;SLIDE.xChute=SLIDE.xDeck+SLIDE.deck;SLIDE.xEnd=SLIDE.xChute+SLIDE.chute;
  const slideHeight=(x,z)=>{if(Math.abs(z-SLIDE.z)>SLIDE.half||x<SLIDE.x0||x>SLIDE.xEnd)return null;
    if(x<SLIDE.xDeck)return (Math.floor((x-SLIDE.x0)/SLIDE.step)+1)*SLIDE.rise;if(x<SLIDE.xChute)return SLIDE.top;return SLIDE.top*(1-(x-SLIDE.xChute)/SLIDE.chute)};
  const KITTEN='«Котику сіренький, котику біленький, котку волохатий, не ходи по хаті»';
  // Its secret: a pea rolls along the skirting. Picked up, it brings Kotyhoroshko's mace, and his tale, into the corner
  // (athenaeum-kotyhoroshko-pea; ?pea shows it). The words are the tale's own, from the library's Котигорошко (959103).
  const KOTYHOROSHKO={
    pea:'«От одного разу пішла жінка на річку прати, коли ж котиться горошина по дорозі. Жінка взяла горошину та й з\'їла. Згодом народився в неї син. Назвали його Котигорошком.» (One day a woman went down to the river to do the washing, and a pea came rolling along the road. She picked it up and ate it, and soon afterwards she had a son, and they called him Kotyhoroshko, Roll-the-Pea.)',
    mace:'«Як почав коваль кувати, то скував таку булаву, що насилу з кузні винесли.» (The smith set to forging, and forged a mace so big they could hardly carry it out of the smithy.)'};
  // Pictures from old public-domain editions for the children's books, shown from the reader (game.js) by title. Each is
  // fetched from Wikimedia Commons by scripts/fetch-maps.mjs into assets/pictures, and was looked at before it was used.
  // The case of Ukrainian books in English (Україна англійською), on the Ukrainian room's south wall: its card, and the
  // reader's links between a book and its translation, by id both ways (a Ukrainian book's id is its stable Wikisource
  // number). The reader shows a button for each (game.js); a link's label says which way it goes.
  const ENGLISH_SHELF='Українські книжки англійською: переклади, які читали перші англомовні читачі Шевченка й української пісні, і книжки про наших письменників. Відкрийте книжку, і кнопка в читалці поведе до українського оригіналу на полицях цієї кімнати, а з оригіналу назад. (Ukrainian books in English: the translations through which English readers first met Shevchenko and Ukrainian song, and books about its writers. Open one, and a button in the reader takes you to the Ukrainian original on the racks of this room, and back again.)';
  const TRANSLATIONS={
    // The Kobzar (1876, volume 1) and Shevchenko in English: Hunter's verse of 1922 and Manning's selection of 1945.
    962510:[{id:68486,label:'In English (Hunter, 1922) · Англійською'},{id:78316,label:'In English (Manning, 1945) · Англійською'}],
    68486:[{id:962510,label:'Українською · In Ukrainian: Кобзар'}],
    78316:[{id:962510,label:'Українською · In Ukrainian: Кобзар'}],
    // Пан Коцький is Bain's The Fox and the Cat: the link opens his book at the tale.
    960736:[{id:29672,label:'In English (Bain) · Англійською',at:'In a certain forest there once lived a fox, and near to the fox lived'}],
    29672:[{id:960736,label:'Українською · In Ukrainian: Пан Коцький'}],
    // Pan Tadeusz (the first edition, Paris 1834) and Noyes's prose of 1917; The Peasants, whose first volume is Autumn.
    984640:[{id:28240,label:'In English (Noyes, 1917) · Po angielsku'}],
    28240:[{id:984640,label:'Po polsku · In Polish: Pan Tadeusz'}],
    986376:[{id:75846,label:'In English: Autumn · Po angielsku: Jesień'}],
    75846:[{id:986376,label:'Po polsku · In Polish: Chłopi'}]
  };
  const BOOK_PICTURES={
    'Пан Коцький':[{src:'assets/pictures/kids-pan-kotsky-1922.jpg',kicker:'«Пан Коцький» · Pan Kotsky',title:'Пан Коцький за столом',
      caption:'Кіт Коцький і Лисичка за столом, а звірі ховаються в кущах і на дереві. (Pan Kotsky the cat at table with the Fox, while the other animals hide in the bushes and up the tree.)',
      credit:'El Lissitzky, 1922, for Ukraynishe Folkmayses, Ukrainian folk tales in Yiddish. Public domain, from Wikimedia Commons.'}]};
  // The room's seasons: St Nicholas's pillow in December, and bunting on Children's Day.
  const mykolaiDays=(date=new Date())=>date.getMonth()===11&&date.getDate()<=19;
  const childrensDay=(date=new Date())=>date.getMonth()===5&&date.getDate()===1;
  // 27 October, the Day of Ukrainian Writing and Language, on the feast of Nestor the Chronicler (9 November until
  // the church calendar changed in 2023). The Eneida stays on the lectern from that day to 9 November, the old date.
  const writingDay=(date=new Date())=>date.getMonth()===9&&date.getDate()===27;
  const eneidaDays=(date=new Date())=>date.getMonth()===9&&date.getDate()>=27||date.getMonth()===10&&date.getDate()<=9;
  // The Day of Remembrance of the Victims of the Holodomor: the fourth Saturday of November. The candle stands in the
  // room for the week up to it (?holodomor shows it on any day).
  const holodomorDay=year=>{const first=new Date(year,10,1),saturday=1+(6-first.getDay()+7)%7;return new Date(year,10,saturday+21)};
  const holodomorWeek=(date=new Date())=>{const day=holodomorDay(date.getFullYear()),d=new Date(date.getFullYear(),date.getMonth(),date.getDate()),start=new Date(day);start.setDate(day.getDate()-6);return d>=start&&d<=day};
  const isHolodomorDay=(date=new Date())=>{const day=holodomorDay(date.getFullYear());return date.getMonth()===10&&date.getDate()===day.getDate()};
  const askedFor=word=>typeof location!=='undefined'&&new RegExp(`(?:^|[?&])${word}(?:[=&]|$)`).test(location.search||'');
  const ROOMS={
    // The wing's own lobby, through the Grand Hall's door: no shelves, but a great globe with the eight languages marked,
    // an atlas, pennants in every room's colours, and a door to each reading room. The Ukrainian door faces the way in.
    hub:{cx:-470,cz:66,w:24,d:18,h:7,hub:true,sign:'THE INTERNATIONAL WING',sub:'Bienvenidos · Bem-vindos · Bienvenue · 歡迎 · Salvete · Benvenuti · Witajcie · Ласкаво просимо',font:`Georgia,${CJK}`,
      card:['The International Wing','Eight reading rooms, eight languages, a door to each: Spanish, Polish, Ukrainian and French on the north wall, Portuguese and Latin to the west, Chinese and Italian to the east. Every book in them has a note from the librarian in its own language.'],
      shade:0x6a4a2a,tiles:'roman',
      welcome:()=>'The International Wing. Eight doors, eight languages: the Ukrainian Reading Room straight ahead between the sunflowers, the Polish to the left of it under a paper cut-out, the Spanish and French at either end, the Portuguese and Latin to your left, the Chinese and Italian to your right.',
      note:'The librarian’s note',seat:['A chair','Sit a while.']},
    spanish:{cx:-410,cz:100,w:24,d:15,h:6,language:'es',sign:'SALA DE LECTURA EN ESPAÑOL',sub:'The Spanish Reading Room · El ala internacional',
      card:['Sala de lectura en español','Clásicos de España, de América y de Filipinas, cada uno con una nota de la bibliotecaria. El libro de la noche está en el atril. (The Spanish Reading Room: classics from Spain, the Americas and the Philippines.)'],
      lectern:'EL LIBRO DE LA NOCHE',shade:0x2c5592,tiles:'andalusian',
      welcome:pick=>`Sala de lectura en español. Bienvenidos: clásicos en español, cada uno con una nota de la bibliotecaria.${pick?` En el atril esta noche: ${pick.title}.`:''} (The International Wing: the Spanish Reading Room.)`,
      note:'La nota de la bibliotecaria',seat:['Una silla junto a la mesa','Siéntese a leer un libro de esta sala. (Sit and read a book from this room.)']},
    portuguese:{cx:-410,cz:132,w:24,d:15,h:6,language:'pt',sign:'SALA DE LEITURA EM PORTUGUÊS',sub:'The Portuguese Reading Room · A ala internacional',
      card:['Sala de leitura em português','Clássicos do Brasil, de Portugal e de além-mar, cada um com uma nota da bibliotecária. O livro da noite está no atril. (The Portuguese Reading Room: classics from Brazil, Portugal and beyond.)'],
      lectern:'O LIVRO DA NOITE',shade:0x2f6b4a,tiles:'lisbon',
      welcome:pick=>`Sala de leitura em português. Bem-vindos: clássicos em português, cada um com uma nota da bibliotecária.${pick?` No atril esta noite: ${pick.title}.`:''} (The International Wing: the Portuguese Reading Room.)`,
      note:'A nota da bibliotecária',seat:['Uma cadeira junto à mesa','Sente-se e leia um livro desta sala. (Sit and read a book from this room.)']},
    chinese:{cx:-470,cz:100,w:24,d:15,h:6,language:'zh',sign:'中文閱覽室',sub:'The Chinese Reading Room · 國際館',font:CJK,
      card:['中文閱覽室','古典小說、詩詞、戲曲、諸子和魯迅，每一本都附有館員的短評。今晚的書在書台上。(The Chinese Reading Room: novels, poetry, drama and philosophy, each with a note from the librarian.)'],
      lectern:'今夜之書',shade:0x8a2a1e,tiles:'lattice',
      welcome:pick=>`中文閱覽室，歡迎光臨：中文經典，每一本都附有館員的短評。${pick?`今晚書台上的是《${pick.title}》。`:''} (The International Wing: the Chinese Reading Room.)`,
      note:'館員的話',seat:['書桌旁的椅子','坐下來，讀一本這間閱覽室的書。(Sit and read a book from this room.)']},
    french:{cx:-470,cz:132,w:24,d:15,h:6,language:'fr',sign:'SALLE DE LECTURE EN FRANÇAIS',sub:'The French Reading Room · L’aile internationale',
      card:['Salle de lecture en français','Des classiques de France et de toute la francophonie, chacun avec une note de la bibliothécaire. Le livre du soir est sur le lutrin. (The French Reading Room: classics from France and the French-speaking world.)'],
      lectern:'LE LIVRE DU SOIR',shade:0x2a3f6e,tiles:'toile',
      welcome:pick=>`Salle de lecture en français. Bienvenue : des classiques en français, chacun avec une note de la bibliothécaire.${pick?` Sur le lutrin ce soir : ${pick.title}.`:''} (The International Wing: the French Reading Room.)`,
      note:'La note de la bibliothécaire',seat:['Une chaise près de la table','Asseyez-vous et lisez un livre de cette salle. (Sit and read a book from this room.)'],
      // A small case of its own on the east wall: writers born in Switzerland or who lived there, and books set there.
      corner:{ids:[65434,13861,26818,60810,32808,28523,17696],sign:'LE RAYON SUISSE',sub:'Genève · Lausanne · Neuchâtel · Coppet',flag:true,
        card:['Le rayon suisse','Des écrivains nés en Suisse ou qui y ont vécu, et des livres qui s’y passent : Rousseau, citoyen de Genève ; Benjamin Constant, né à Lausanne ; Madame de Staël, à Coppet ; Isabelle de Charrière, à Colombier ; Senancour, dans les Alpes. (The Swiss shelf.)']}},
    latin:{cx:-470,cz:164,w:24,d:15,h:6,language:'la',sign:'CONCLAVE LATINVM',sub:'The Latin Reading Room · Ala Internationalis',
      card:['Conclave Latinum','The Latin Reading Room: Virgil, Ovid, Caesar, Cicero and the rest, in the words they wrote, each with a note from the librarian. Tonight’s book is on the lectern. (Salvete, lectores.)'],
      lectern:'LIBER NOCTIS',shade:0x7a5a2a,tiles:'roman',
      welcome:pick=>`Salvete! The Latin Reading Room: the Romans in their own words, each with a note from the librarian.${pick?` On the lectern tonight: ${pick.title}.`:''}`,
      note:'The librarian’s note',seat:['Sella ad mensam','Sit and read a book from this room.']},
    italian:{cx:-530,cz:132,w:24,d:15,h:6,language:'it',sign:'SALA DI LETTURA IN ITALIANO',sub:'The Italian Reading Room · L’ala internazionale',
      card:['Sala di lettura in italiano','Classici italiani, da Dante e Ariosto a Manzoni, Leopardi e Pirandello, ciascuno con una nota della bibliotecaria. Il libro della sera è sul leggio. (The Italian Reading Room: classics from Dante to Pirandello.)'],
      lectern:'IL LIBRO DELLA SERA',shade:0x2f5a34,tiles:'maiolica',
      welcome:pick=>`Sala di lettura in italiano. Benvenuti: classici in italiano, ciascuno con una nota della bibliotecaria.${pick?` Sul leggio stasera: ${pick.title}.`:''} (The International Wing: the Italian Reading Room.)`,
      note:'La nota della bibliotecaria',seat:['Una sedia accanto al tavolo','Si sieda e legga un libro di questa sala. (Sit and read a book from this room.)']},
    // The Polish Reading Room (25 December 2026, the owner's wish): polish-room.js has what is in it.
    polish:{cx:-530,cz:164,w:24,d:15,h:6,language:'pl',sign:'CZYTELNIA POLSKA',sub:'The Polish Reading Room · Skrzydło międzynarodowe',
      card:['Czytelnia polska','Klasyka po polsku, od Kochanowskiego i Mickiewicza po Reymonta i Schulza, każda książka z notatką bibliotekarki po polsku i po angielsku. A na ścianie i na półkach: Irlandia. (The Polish Reading Room: classics in Polish, each with a note in Polish and English, and what Poland and Ireland have had to do with one another.)'],
      lectern:'KSIĄŻKA WIECZORU',lecternSub:'Tonight’s book',shade:0x9a3a44,tiles:'wycinanka',window:true,english:'polish-english',
      welcome:pick=>`Czytelnia polska. Witajcie: klasyka po polsku, każda książka z notatką bibliotekarki.${pick?` Na pulpicie dziś wieczorem: ${pick.title}.`:''} (The Polish Reading Room, in Kraków on a winter night. The window opens, and on the wall across from it are the Irish in Poland and the Poles in Ireland.)`,
      note:'Notatka bibliotekarki',seat:['Krzesło przy stole','Usiądź i poczytaj książkę z tej czytelni. (Sit and read a book from this room.)']},
    ukrainian:{cx:-530,cz:102.5,w:24,d:20,h:6,language:'uk',sign:'УКРАЇНСЬКА ЧИТАЛЬНЯ',sub:'The Ukrainian Reading Room · Міжнародне крило',
      card:['Українська читальня','Класика українською мовою, від Котляревського й Шевченка до Лесі Українки, Франка й Коцюбинського, кожна книжка з приміткою бібліотекарки. Тексти з Вікіджерел, суспільне надбання. (The Ukrainian Reading Room.)'],
      lectern:'КНИЖКА ВЕЧОРА',lecternSub:'Tonight’s book',shade:0x2b5aa8,tiles:'vyshyvanka',memorial:MEMORIAL,boot:'Княжна',children:CHILDREN,older:OLDER,annex:CHILDREN_ROOM,bay:BAY,visitors:[11,1],window:true,stacks:STACKS,
      welcome:pick=>`Українська читальня. Ласкаво просимо: класика українською мовою, кожна книжка з приміткою бібліотекарки.${writingDay()?' Сьогодні День української писемності та мови.':''}${isHolodomorDay()?' Сьогодні День пам’яті жертв голодоморів.':''}${pick?` На пюпітрі сьогодні: ${pick.title}.`:''} (The Ukrainian Reading Room: Ukrainian classics, each with a librarian’s note in Ukrainian and English.${writingDay()?' Today is the Day of Ukrainian Writing and Language.':''}${isHolodomorDay()?' Today is the Day of Remembrance of the Victims of the Holodomor.':''}${pick?' Tonight’s book is on the lectern.':''})`,
      note:'Примітка бібліотекарки',seat:['Стілець біля столу','Сідайте й читайте книжку з цієї читальні. (Sit and read a book from this room.)']}
  };

  window.createInternationalWing=Object.assign(function(options){
    const {placeVisitorsBook=null,THREE,scene,MAT,player,interactables,canvasTexture,bookMaterial,findBook,arrivals=()=>[],showNotice,playSample,move,analytics,isHolding=()=>false,today=()=>new Date(),
      wallMaterial=null,wallTint=null,refit=null,furnishing=null,finishWalls=null,registerSeat=null,doorKit=null,tone=null,gospel=null,forestSong=null,carpathians=null,openLink=null,showPicture=null,purr=null,storage=window.localStorage}=options;   // the library's own stone walls and contact shadows (wall-finish.js), when game.js offers them
    const DOOR={x:8.6,z:30.45,yaw:Math.PI};
    // The doors in the lobby's walls, one to each reading room, and a second door to the Italian in the Latin room's east
    // wall (room: the room a door opens on, when it is not its key; from: the room a door is in, when it is not the lobby).
    const ROOM=ROOMS.hub,HUB=ROOMS.hub,NORTH=HUB.cz-HUB.d/2+.2,WEST=HUB.cx-HUB.w/2+.2,EAST=HUB.cx+HUB.w/2-.2,
      // A door's `yaw` is the way a reader faces coming back out of it; `wall` says which wall of the lobby it is hung in.
      ROOM_DOORS={ukrainian:{x:HUB.cx,z:NORTH,yaw:Math.PI,wall:'north'},polish:{x:HUB.cx-4.3,z:NORTH,yaw:Math.PI,wall:'north'},spanish:{x:HUB.cx-7.4,z:NORTH,yaw:Math.PI,wall:'north'},french:{x:HUB.cx+7,z:NORTH,yaw:Math.PI,wall:'north'},
        portuguese:{x:WEST,z:HUB.cz-3.6,yaw:Math.PI/2,wall:'west'},latin:{x:WEST,z:HUB.cz+3.6,yaw:Math.PI/2,wall:'west'},
        chinese:{x:EAST,z:HUB.cz-3.6,yaw:-Math.PI/2,wall:'east'},italian:{x:EAST,z:HUB.cz+3.6,yaw:-Math.PI/2,wall:'east'},
        'italian-latin':{room:'italian',from:'latin',x:ROOMS.latin.cx+ROOMS.latin.w/2-.2,z:ROOMS.latin.cz,yaw:-Math.PI/2}};
    const outOf=door=>ROOM_DOORS[door]?.from||'hub',opensOn=door=>ROOM_DOORS[door]?.room||door;
    // The door each room was last entered by, so its way out leads back the way the reader came (the Italian has two).
    const via={};
    const PRELOAD=7,KEEP=25;
    let time=0,lamps=null;
    const languageRooms=furnishing&&window.createLanguageRooms?.({THREE,canvasTexture,showNotice,tone,registerSeat,storage,cjk:CJK,...furnishing})||null;
    const built={},lastNeeded=Object.fromEntries(Object.keys(ROOMS).map(key=>[key,-1e9]));
    const doorData={type:'intl-door',title:'The International Wing',author:'Clásicos en español · Clássicos em português · Classiques en français · 中文經典 · Libri Latini · Classici italiani · Klasyka polska · Українська класика. Each book with a note from the librarian in its own language.',action:'ENTER'};
    function add(geometry,material,x,y,z,parent){const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m}
    // Sunflowers in a tall blue-glazed jar, standing on the floor: by the Grand Hall's door to the wing and either side of the
    // Ukrainian room's door, so the way there can be seen from across the hall. Materials and geometry are shared and kept.
    let flowerKit=null;
    function sunflowerJar(parent,x,z,seed=0){
      if(!flowerKit){const map=canvasTexture((c,W,H)=>{c.clearRect(0,0,W,H);c.fillStyle='#f2b81c';for(let k=0;k<22;k++){c.save();c.translate(W/2,H/2);c.rotate(k/22*Math.PI*2);c.beginPath();c.ellipse(0,-W*.33,W*.06,W*.16,0,0,Math.PI*2);c.fill();c.restore()}
          c.fillStyle='#4a2c12';c.beginPath();c.arc(W/2,H/2,W*.2,0,Math.PI*2);c.fill();c.fillStyle='#6b4420';for(let k=0;k<60;k++){const a=k*2.4,r=Math.sqrt(k/60)*W*.18;c.fillRect(W/2+Math.cos(a)*r-2,H/2+Math.sin(a)*r-2,4,4)}},128,128);
        flowerKit={head:new THREE.CircleGeometry(.16,16),stem:new THREE.CylinderGeometry(.01,.013,1,5),
          jar:new THREE.LatheGeometry([[.001,0],[.13,0],[.2,.12],[.21,.34],[.15,.52],[.11,.58],[.13,.62]].map(([px,py])=>new THREE.Vector2(px,py)),18),
          headMat:new THREE.MeshStandardMaterial({map,transparent:true,alphaTest:.4,roughness:.8,side:THREE.DoubleSide,emissive:0x5a3a00,emissiveMap:map,emissiveIntensity:.35}),
          stemMat:new THREE.MeshStandardMaterial({color:0x3f6a2a,roughness:.9}),jarMat:new THREE.MeshStandardMaterial({color:0x1f4f9a,roughness:.35,metalness:.05})}}
      const k=flowerKit,group=new THREE.Group(),dummy=new THREE.Object3D(),n=5;group.position.set(x,0,z);parent.add(group);
      const jar=add(k.jar,k.jarMat,0,0,0,group),heads=new THREE.InstancedMesh(k.head,k.headMat,n),stems=new THREE.InstancedMesh(k.stem,k.stemMat,n);
      [[0,1.32,0,.12],[.12,1.16,1,.3],[-.12,1.1,-1,.28],[.06,.98,2.3,.4],[-.06,1.24,-2.4,.2]].forEach(([dx,hgt,yaw,tilt],i)=>{yaw+=seed;
        const hx=dx+Math.sin(yaw)*tilt*.35,hz=Math.cos(yaw)*tilt*.35,y0=.6;
        dummy.position.set(hx/2,(y0+hgt)/2,hz/2);dummy.lookAt(hx,hgt,hz);dummy.rotateX(Math.PI/2);dummy.scale.set(1,Math.hypot(hx,hgt-y0,hz),1);dummy.updateMatrix();stems.setMatrixAt(i,dummy.matrix);
        dummy.scale.set(1,1,1);dummy.position.set(hx,hgt,hz);dummy.rotation.set(-tilt*.6,yaw,0,'YXZ');dummy.updateMatrix();heads.setMatrixAt(i,dummy.matrix)});
      group.add(stems,heads);return {group,jar,heads}}
    // ---------- the doors ----------
    // Every door in the wing is hung in the library's own kit (library-doors.js), and looks the same from both sides:
    // navy to the Spanish room, green with Lisbon tiles to the Portuguese, blue with an iron grille to the French,
    // red lacquer with brass studs under a tiled eave to the Chinese, stone under a Roman arch to the Latin, and
    // Florentine green under a della Robbia roundel to the Italian.
    const DOOR_LOOKS={spanish:{color:0x1f3350,glazed:true,fanColor:0xd9923a},portuguese:{color:0x1f4a33,glazed:true,fanColor:0xffc978},
      french:{color:0x1f3160,glazed:true,fanColor:0xffd48a},chinese:{color:0x5a1c1a,plain:true,fanlight:false,cornice:false},latin:{color:()=>stone('leaf',0x8c8272),fanlight:false,cornice:false},
      ukrainian:{color:0x1f4f9a,glazed:true,fanColor:0xffc93a},italian:{color:0x2b4a2c,fanlight:false},polish:{color:0xc9c2ac,plain:true,fanColor:0xffc978},hub:{color:0x3b2616,glazed:true,fanColor:0xd9923a}};
    const EXIT_LABELS={hub:'THE GRAND HALL',spanish:'EL ALA INTERNACIONAL',portuguese:'A ALA INTERNACIONAL',french:'L’AILE INTERNATIONALE',chinese:'國際館',latin:'EXITVS',italian:'USCITA',polish:'WYJŚCIE',ukrainian:'МІЖНАРОДНЕ КРИЛО'};
    let lacquer=null;const stones={},stone=(key,color)=>stones[key]||(stones[key]=new THREE.MeshStandardMaterial({color,roughness:.9}));
    const FRAMES={chinese:()=>lacquer||(lacquer=new THREE.MeshStandardMaterial({color:0x2a0d0a,roughness:.45})),latin:()=>stone('dressed',0xa89b84)};
    const through=(data,go)=>doorKit&&data.kit?doorKit.pass(data.kit,data,go):go();
    // Letters cut into stone: a light edge below, the shadowed cut above it.
    function carved(text,W,H,font='Georgia',bg='#8e8472',at=.5,fill=.92){return canvasTexture((c)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);for(let k=0;k<W*H/300;k++){c.fillStyle=`rgba(${Math.random()<.5?'255,255,255':'0,0,0'},${Math.random()*.06})`;c.fillRect(Math.random()*W,Math.random()*H,2+Math.random()*6,2+Math.random()*4)}
      c.textAlign='center';c.textBaseline='middle';let size=Math.round(H*.5);do{c.font=`bold ${size}px ${font}`;size-=2}while(c.measureText(text).width>W*fill&&size>10);c.fillStyle='rgba(235,225,205,.55)';c.fillText(text,W/2+2,H*at+3);c.fillStyle='#342a20';c.fillText(text,W/2,H*at)},W,H)}
    function hangWing(parent,key,{data,mark,x=0,z=0,yaw=0,label='',own=thing=>thing,...extra}){
      const frame=FRAMES[key]?.(),look={...DOOR_LOOKS[key]};if(typeof look.color==='function')look.color=look.color();
      const door=doorKit?.hang(parent,{data,mark,x,z,yaw,label,style:'painted',width:1.9,height:3.1,...look,...(frame?{frame}:{}),...extra});
      if(door)dressDoor(key,door,own);return door}
    function dressDoor(key,door,own){
      const {group,leaf}=door,part=(geometry,material,x,y,z,parent=group)=>add(own(geometry),material,x,y,z,parent);
      if(key==='portuguese'){// Blue-and-white azulejos up both sides, above the dado.
        const tile=own(tileTexture('lisbon'));tile.wrapS=tile.wrapT=THREE.RepeatWrapping;tile.repeat.set(2,10);const tiles=own(new THREE.MeshStandardMaterial({map:tile,roughness:.35}));
        for(const side of [-1,1]){part(new THREE.PlaneGeometry(.55,2.78),tiles,side*1.46,2.56,.03);part(new THREE.BoxGeometry(.63,.06,.06),MAT.darkWood,side*1.46,3.97,.03)}}
      if(key==='french'){// A wrought-iron grille of scrolls over the glass, as on a Paris street door.
        const grille=own(canvasTexture((c,W,H)=>{c.clearRect(0,0,W,H);c.strokeStyle='#141414';c.lineCap='round';c.lineWidth=7;c.strokeRect(6,6,W-12,H-12);c.beginPath();c.moveTo(W/2,6);c.lineTo(W/2,H-6);c.stroke();c.lineWidth=5;
          for(const sx of [-1,1])for(const y of [H*.28,H*.72]){c.beginPath();c.arc(W/2+sx*W*.2,y,W*.17,0,Math.PI*2);c.stroke();c.beginPath();c.arc(W/2+sx*W*.2,y,W*.07,0,Math.PI*2);c.stroke()}
          c.fillStyle='#141414';for(const y of [H*.5]){c.beginPath();c.arc(W/2,y,9,0,Math.PI*2);c.fill()}},128,192)),iron=own(new THREE.MeshStandardMaterial({map:grille,transparent:true,alphaTest:.4,color:0x5a5a5a,metalness:.6,roughness:.45,side:THREE.DoubleSide}));
        for(const pane of door.panes){const {width=.6,height=.8}=pane.geometry.parameters||{};for(const zz of [-.066,.066])part(new THREE.PlaneGeometry(width-.02,height-.04),iron,pane.position.x,pane.position.y,zz,leaf)}}
      if(key==='chinese'){// Rows of brass door nails and a ring knocker on the lacquer; a lattice transom; a tiled eave above.
        const spots=[];for(let r=0;r<5;r++)for(let k=0;k<5;k++){const x=-.62+k*.31,y=.62+r*.52;if(x>.5&&y<1.4)continue;spots.push([x,y])}
        const nails=new THREE.InstancedMesh(own(new THREE.SphereGeometry(.042,8,6)),MAT.brass,spots.length*2),m=new THREE.Matrix4();spots.forEach(([x,y],i)=>{nails.setMatrixAt(i*2,m.makeTranslation(x,y,.055));nails.setMatrixAt(i*2+1,m.makeTranslation(x,y,-.055))});leaf.add(nails);
        for(const side of [-1,1]){const boss=part(new THREE.CylinderGeometry(.1,.1,.03,16),MAT.brass,0,1.62,side*.06,leaf);boss.rotation.x=Math.PI/2;part(new THREE.TorusGeometry(.085,.014,6,16),MAT.brass,0,1.5,side*.085,leaf)}
        const frame=FRAMES.chinese(),lattice=own(tileTexture('lattice'));lattice.wrapS=THREE.RepeatWrapping;lattice.repeat.set(3,1);
        part(new THREE.BoxGeometry(2.34,.14,.22),frame,0,3.17,.05);part(new THREE.PlaneGeometry(1.9,.58),own(new THREE.MeshStandardMaterial({map:lattice,roughness:.5,emissive:0x3a0c06,emissiveIntensity:.35})),0,3.53,.03);
        for(const side of [-1,1])part(new THREE.BoxGeometry(.22,.8,.18),frame,side*1.06,3.55,.04);part(new THREE.BoxGeometry(2.6,.16,.26),frame,0,3.9,.06);
        const roof=own(canvasTexture((c,W,H)=>{c.fillStyle='#26332f';c.fillRect(0,0,W,H);for(let x=0;x<W;x+=16){const g=c.createLinearGradient(x,0,x+16,0);g.addColorStop(0,'#1b2522');g.addColorStop(.5,'#4a5e57');g.addColorStop(1,'#1b2522');c.fillStyle=g;c.fillRect(x,0,16,H)}},256,64));roof.wrapS=THREE.RepeatWrapping;roof.repeat.set(3,1);
        const tiles=own(new THREE.MeshStandardMaterial({map:roof,roughness:.4,metalness:.1})),eave=part(new THREE.BoxGeometry(3.3,.1,.82),tiles,0,4.12,.4);eave.rotation.x=.38;part(new THREE.BoxGeometry(3.4,.14,.16),tiles,0,4.27,.05);
        for(const side of [-1,1]){const tip=part(new THREE.BoxGeometry(.4,.09,.12),tiles,side*1.72,4.04,.74);tip.rotation.z=side*.45}
        const ends=new THREE.InstancedMesh(own(new THREE.CylinderGeometry(.055,.055,.05,10)),tiles,11),q=new THREE.Matrix4().makeRotationX(Math.PI/2);for(let i=0;i<11;i++)ends.setMatrixAt(i,m.makeTranslation(-1.5+i*.3,3.97,.79).multiply(q));group.add(ends)}
      if(key==='latin'){// A Roman arch over the door, with its keystone, and INTRATE (come in) cut in the stone beneath it.
        const band=new THREE.Shape();band.absarc(0,0,1.32,0,Math.PI,false);band.lineTo(-.98,0);band.absarc(0,0,.98,Math.PI,0,true);band.lineTo(1.32,0);
        const dressed=FRAMES.latin();part(new THREE.ExtrudeGeometry(band,{depth:.26,bevelEnabled:false,curveSegments:20}),dressed,0,3.1,-.04);part(new THREE.BoxGeometry(.3,.46,.34),dressed,0,4.36,.1);
        for(const side of [-1,1])part(new THREE.BoxGeometry(.46,.14,.32),dressed,side*1.15,3.13,.08);
        const word=own(carved('INTRATE',512,256,'Georgia','#8e8472',.72,.6));const face=part(new THREE.CircleGeometry(.98,24,0,Math.PI),own(new THREE.MeshStandardMaterial({map:word,roughness:.9})),0,3.1,.02);
        // The half disc covers only the upper half of its texture coordinates; stretch the whole word over it.
        word.repeat.set(1,2);word.offset.set(0,-1)}
      if(key==='ukrainian'){// A rushnyk, the embroidered linen towel of a Ukrainian home, draped along the cornice and hanging down both sides.
        const band=own(canvasTexture((c,W,H)=>{c.fillStyle='#f1e9d6';c.fillRect(0,0,W,H);const u=8;for(let i=0;i<W/u;i++){const k=i%8,row=Math.abs(k-3.5);for(let j=0;j<H/u;j++){const d=Math.abs(j-3.5)+row;const colour=d<1.2?'#1c1c1c':d>=2.5&&d<3.5?'#b3202a':null;if(colour)stitch(c,i*u,j*u,u,colour)}}},512,64));
        const tail=own(canvasTexture((c,W,H)=>{c.fillStyle='#f1e9d6';c.fillRect(0,0,W,H);const u=8;for(let i=0;i<W/u;i++)for(let j=0;j<10;j++){const y=H-24-j*u-u,d=Math.abs(i-3.5)+Math.abs(j-4.5);const colour=d<1.2?'#b3202a':d>=2.5&&d<3.6?'#1c1c1c':d>=4.5&&d<5.5?'#b3202a':null;if(colour)stitch(c,i*u,y,u,colour)}
          c.strokeStyle='#b3202a';c.lineWidth=2;for(let x=3;x<W;x+=5){c.beginPath();c.moveTo(x,H-22);c.lineTo(x+(x%3)-1,H-2);c.stroke()}},64,256));
        const linen=own(new THREE.MeshStandardMaterial({map:band,roughness:.95,side:THREE.DoubleSide})),ends=own(new THREE.MeshStandardMaterial({map:tail,roughness:.95,side:THREE.DoubleSide}));
        part(new THREE.PlaneGeometry(3.0,.26),linen,0,4.02,.39);
        for(const side of [-1,1]){const t=part(new THREE.PlaneGeometry(.32,1.28),ends,side*1.36,3.4,.36);t.rotation.z=side*.05}}
      if(key==='italian'){// A glazed terracotta roundel over the pediment, in the manner of the della Robbia workshop in Florence: a
        // garland of leaves, lemons and pine cones round the white lily of Florence on blue.
        const roundel=own(canvasTexture((c,W,H)=>{const R=W/2;c.clearRect(0,0,W,H);c.fillStyle='#e9e2cf';c.beginPath();c.arc(R,R,R-2,0,Math.PI*2);c.fill();
          for(let k=0;k<28;k++){const a=k/28*Math.PI*2,x=R+Math.cos(a)*R*.8,y=R+Math.sin(a)*R*.8;c.save();c.translate(x,y);c.rotate(a+Math.PI/2+.5);c.fillStyle=k%2?'#3d7a3a':'#2c5e2e';c.beginPath();c.ellipse(0,0,R*.06,R*.15,0,0,Math.PI*2);c.fill();c.restore()}
          for(let k=0;k<8;k++){const a=(k+.5)/8*Math.PI*2,x=R+Math.cos(a)*R*.8,y=R+Math.sin(a)*R*.8;c.fillStyle=k%2?'#e8b422':'#9a5a2a';c.beginPath();c.ellipse(x,y,R*.085,R*.065,a,0,Math.PI*2);c.fill()}
          c.fillStyle='#2c5aa0';c.beginPath();c.arc(R,R,R*.64,0,Math.PI*2);c.fill();
          // The lily of Florence: a tall middle petal, two curling side petals, a band and the stamens between them.
          c.save();c.translate(R,R+R*.04);c.scale(R/60,R/60);c.fillStyle='#f4f1e8';c.beginPath();c.moveTo(0,-34);c.bezierCurveTo(10,-18,9,-4,0,4);c.bezierCurveTo(-9,-4,-10,-18,0,-34);c.fill();
          for(const s of [-1,1]){c.beginPath();c.moveTo(s*3,2);c.bezierCurveTo(s*26,-4,s*30,-26,s*16,-26);c.bezierCurveTo(s*22,-14,s*14,-2,s*3,8);c.fill();c.lineWidth=3;c.strokeStyle='#f4f1e8';c.beginPath();c.moveTo(s*5,-4);c.lineTo(s*12,-30);c.stroke()}
          c.fillRect(-14,4,28,6);c.beginPath();c.moveTo(-6,10);c.lineTo(6,10);c.lineTo(0,26);c.closePath();c.fill();c.restore()},256,256));
        part(new THREE.CircleGeometry(.36,28),own(new THREE.MeshStandardMaterial({map:roundel,roughness:.35})),0,4.3,.06);
        part(new THREE.TorusGeometry(.37,.035,6,28),own(new THREE.MeshStandardMaterial({color:0xb8865a,roughness:.6})),0,4.3,.05)}
      if(key==='polish')window.ATHENAEUM_POLISH_ROOM?.door({THREE,canvasTexture,own,part,leaf});
      if(key!=='spanish'&&key!=='portuguese'&&key!=='ukrainian'&&key!=='italian')doorKit.drawAfterPortal(leaf)}
    const dayNumber=()=>Math.floor(Date.parse(today().toISOString().slice(0,10)+'T12:00:00Z')/86400000);
    function plaque(text,sub,w,h,dark='#1d2a3d',font='Georgia'){return canvasTexture((c,W,H)=>{c.fillStyle=dark;c.fillRect(0,0,W,H);c.strokeStyle='#d7ae60';c.lineWidth=6;c.strokeRect(5,5,W-10,H-10);c.fillStyle='#ffe2a0';c.textAlign='center';
      let size=Math.round(H*(sub?.3:.36));do{c.font=`bold ${size}px ${font}`;size-=2}while(c.measureText(text).width>W-40&&size>12);c.fillText(text,W/2,sub?H*.46:H/2+H*.12);if(sub){c.font=`italic ${Math.round(H*.19)}px Georgia`;c.fillText(sub,W/2,H*.8)}},w,h)}
    // Cross-stitch, as on a vyshyvanka shirt or a rushnyk: red and black stitches on linen, each one an X.
    function stitch(c,x,y,u,colour){c.strokeStyle=colour;c.lineWidth=Math.max(2,u*.42);c.lineCap='round';c.beginPath();c.moveTo(x+u*.18,y+u*.18);c.lineTo(x+u*.82,y+u*.82);c.moveTo(x+u*.82,y+u*.18);c.lineTo(x+u*.18,y+u*.82);c.stroke()}
    function stitchMotif(c,W,H,{u=8,linen='#efe6d2'}={}){c.fillStyle=linen;c.fillRect(0,0,W,H);const n=Math.round(W/u),mid=(n-1)/2;
      // A red rhombus round a black one, with a red heart, and black quarter-rhombi in the corners that meet the next tile's.
      for(let i=0;i<n;i++)for(let j=0;j<n;j++){const d=Math.abs(i-mid)+Math.abs(j-mid),corner=Math.min(i+j,(n-1-i)+j,i+(n-1-j),(n-1-i)+(n-1-j));
        const colour=d<1?'#b3202a':d>=2&&d<3?'#1c1c1c':d>=5&&d<6.5?'#b3202a':corner<2.5&&corner>=1?'#1c1c1c':null;if(colour)stitch(c,i*u,j*u,u,colour)}}
    // One tile of each pattern, repeated along the dado: an Andalusian patio for Spain, a Lisbon façade for Portugal,
    // for France a gold fleur-de-lis on French blue, and for China a red lacquer panel with a gold key-fret border and a
    // round window.
    function tileTexture(kind){return canvasTexture((c,W,H)=>{
      if(kind==='vyshyvanka'){stitchMotif(c,W,H);return}
      if(kind==='wycinanka'){window.ATHENAEUM_POLISH_ROOM?.tile(c,W,H);return}
      if(kind==='maiolica'){c.fillStyle='#f3ead2';c.fillRect(0,0,W,H);c.strokeStyle='#23457a';c.lineWidth=5;c.strokeRect(3,3,W-6,H-6);
        // Maiolica, as from Deruta or Faenza: four ochre petals edged in blue, round a blue heart, with green leaves between.
        c.save();c.translate(W/2,H/2);for(let k=0;k<4;k++){c.rotate(Math.PI/2);c.fillStyle='#e0a02a';c.strokeStyle='#23457a';c.lineWidth=3;c.beginPath();c.ellipse(0,-W*.2,W*.11,W*.19,0,0,Math.PI*2);c.fill();c.stroke();
          c.save();c.rotate(Math.PI/4);c.fillStyle='#3f7a3a';c.beginPath();c.ellipse(0,-W*.25,W*.05,W*.12,0,0,Math.PI*2);c.fill();c.restore()}
        c.fillStyle='#23457a';c.beginPath();c.arc(0,0,W*.09,0,Math.PI*2);c.fill();c.fillStyle='#c4462a';c.beginPath();c.arc(0,0,W*.04,0,Math.PI*2);c.fill();c.restore();
        c.fillStyle='#23457a';for(const [x,y] of [[0,0],[W,0],[0,H],[W,H]]){c.beginPath();c.arc(x,y,W*.12,0,Math.PI*2);c.fill()}return}
      if(kind==='roman'){c.fillStyle='#d9c7a0';c.fillRect(0,0,W,H);c.strokeStyle='#7a2e18';c.fillStyle='#7a2e18';c.lineWidth=7;
        // A running meander along top and bottom, and a rosette of eight petals in the middle, as on a Roman floor.
        for(const y of [14,H-14]){c.beginPath();for(let x=0;x<W;x+=32){const s=y<H/2?1:-1;c.moveTo(x,y+6*s);c.lineTo(x,y-8*s);c.lineTo(x+22,y-8*s);c.lineTo(x+22,y+2*s);c.lineTo(x+10,y+2*s);c.lineTo(x+10,y-2*s)}c.stroke()}
        c.save();c.translate(W/2,H/2);for(let k=0;k<8;k++){c.rotate(Math.PI/4);c.beginPath();c.ellipse(0,-21,8,18,0,0,Math.PI*2);c.fill()}c.fillStyle='#c79a3a';c.beginPath();c.arc(0,0,9,0,Math.PI*2);c.fill();c.restore();return}
      if(kind==='toile'){c.fillStyle='#24386a';c.fillRect(0,0,W,H);c.strokeStyle='#d6b35a';c.fillStyle='#d6b35a';c.lineWidth=4;c.strokeRect(5,5,W-10,H-10);
        // A fleur-de-lis: a tall middle petal, two curling side petals and a band across.
        const lily=(x,y,k)=>{c.save();c.translate(x,y);c.scale(k,k);c.beginPath();c.moveTo(0,-26);c.bezierCurveTo(9,-14,8,-2,0,6);c.bezierCurveTo(-8,-2,-9,-14,0,-26);c.fill();
          for(const s of [-1,1]){c.beginPath();c.moveTo(s*2,4);c.bezierCurveTo(s*22,-2,s*24,-20,s*12,-18);c.bezierCurveTo(s*18,-10,s*12,0,s*2,8);c.fill()}
          c.fillRect(-12,6,24,5);c.beginPath();c.moveTo(-5,11);c.lineTo(5,11);c.lineTo(0,22);c.closePath();c.fill();c.restore()};
        lily(W/2,H/2-4,1.9);return}
      if(kind==='lattice'){c.fillStyle='#7a1f16';c.fillRect(0,0,W,H);c.strokeStyle='#d6a64a';c.lineWidth=4;c.strokeRect(6,6,W-12,H-12);
        c.lineWidth=3;for(const [x,y,sx,sy] of [[14,14,1,1],[W-14,14,-1,1],[14,H-14,1,-1],[W-14,H-14,-1,-1]]){c.beginPath();c.moveTo(x,y+sy*22);c.lineTo(x,y);c.lineTo(x+sx*22,y);c.lineTo(x+sx*22,y+sy*14);c.lineTo(x+sx*8,y+sy*14);c.lineTo(x+sx*8,y+sy*8);c.stroke()}
        c.beginPath();c.arc(W/2,H/2,W*.26,0,Math.PI*2);c.stroke();c.lineWidth=2;for(const k of [-1,0,1]){c.beginPath();c.moveTo(W/2+k*W*.09,H/2-W*.24);c.lineTo(W/2+k*W*.09,H/2+W*.24);c.stroke();c.beginPath();c.moveTo(W/2-W*.24,H/2+k*W*.09);c.lineTo(W/2+W*.24,H/2+k*W*.09);c.stroke()}return}c.fillStyle='#e9e1cc';c.fillRect(0,0,W,H);c.strokeStyle='#23457a';c.fillStyle='#2c5592';c.lineWidth=5;c.strokeRect(3,3,W-6,H-6);
      if(kind==='lisbon'){c.lineWidth=4;for(let k=0;k<4;k++){c.save();c.translate(W/2,H/2);c.rotate(k*Math.PI/2);c.beginPath();c.moveTo(0,-8);c.bezierCurveTo(W*.18,-H*.2,W*.1,-H*.42,0,-H*.46);c.bezierCurveTo(-W*.1,-H*.42,-W*.18,-H*.2,0,-8);c.fill();c.restore()}
        c.fillStyle='#e9e1cc';c.beginPath();c.arc(W/2,H/2,W*.09,0,Math.PI*2);c.fill();c.fillStyle='#2c5592';c.beginPath();c.arc(W/2,H/2,W*.05,0,Math.PI*2);c.fill();
        for(const [x,y] of [[0,0],[W,0],[0,H],[W,H]]){c.beginPath();c.arc(x,y,W*.1,0,Math.PI*2);c.stroke()}return}
      c.beginPath();c.moveTo(W/2,10);c.lineTo(W-10,H/2);c.lineTo(W/2,H-10);c.lineTo(10,H/2);c.closePath();c.stroke();
      c.beginPath();c.arc(W/2,H/2,W*.16,0,Math.PI*2);c.fill();c.fillStyle='#d99a2b';c.beginPath();c.arc(W/2,H/2,W*.07,0,Math.PI*2);c.fill();
      c.fillStyle='#2c5592';for(const [x,y] of [[0,0],[W,0],[0,H],[W,H]]){c.beginPath();c.arc(x,y,W*.14,0,Math.PI*2);c.fill()}},128,128)}

    // ---------- the Ukrainian room's own things ----------
    // Two blue-and-yellow flags either side of the sign, a Petrykivka painting on the east wall with a rushnyk over it,
    // sunflowers in a clay jug and a bowl of pysanky on the reading table. Canvas textures and a few instanced parts;
    // the wing's own two lamps light them.
    // ---------- the lobby ----------
    // Where each language is spoken, marked on the lobby's globe in the colour of its room's door: [label, lon, lat, colour].
    const SPOKEN=[['Español',-3.7,40.4,'#c8102e'],['Español',-99,19.4,'#c8102e'],['Español',-58.4,-34.6,'#c8102e'],['Español',-74,4.7,'#c8102e'],['Español',121,14.6,'#c8102e'],
      ['Português',-9.1,38.7,'#2f8f4e'],['Português',-47,-15.8,'#2f8f4e'],['Português',32.6,-25.9,'#2f8f4e'],['Français',2.35,48.85,'#2a5bd7'],['Français',-71.2,46.8,'#2a5bd7'],['Français',-17.4,14.7,'#2a5bd7'],
      ['中文',112,33,'#c0392b'],['Latina',12.5,41.9,'#8a6a2a'],['Italiano',11.25,44.5,'#2b8a3e'],['Polski',19.9,50.06,'#b03040'],['Українська',30.5,50.45,'#1f4f9a']];
    // Each door off the lobby: its sign (text, sub-line, font) and its card.
    const HUB_DOORS={
      ukrainian:['УКРАЇНСЬКА ЧИТАЛЬНЯ','Заходьте · The Ukrainian Reading Room','Georgia','Українська читальня','Класика українською мовою, кожна книжка з приміткою бібліотекарки українською й англійською. (The Ukrainian Reading Room: every note in Ukrainian and English.)'],
      spanish:['SALA DE LECTURA EN ESPAÑOL','Pasen · The Spanish Reading Room','Georgia','Sala de lectura en español','Clásicos en español, cada uno con una nota de la bibliotecaria. (The Spanish Reading Room.)'],
      french:['SALLE DE LECTURE EN FRANÇAIS','Entrez · The French Reading Room','Georgia','Salle de lecture en français','Des classiques en français, chacun avec une note de la bibliothécaire. (The French Reading Room.)'],
      portuguese:['SALA DE LEITURA EM PORTUGUÊS','Entre · The Portuguese Reading Room','Georgia','Sala de leitura em português','Clássicos em português, cada um com uma nota da bibliotecária. (The Portuguese Reading Room.)'],
      latin:['CONCLAVE LATINVM','Intrate · The Latin Reading Room','Georgia','Conclave Latinum','The Latin Reading Room: the Romans in their own words. (Intrate.)'],
      chinese:['中文閱覽室','請進 · The Chinese Reading Room',CJK,'中文閱覽室','中文經典，每一本都附有館員的短評。(The Chinese Reading Room.)'],
      italian:['SALA DI LETTURA IN ITALIANO','Entrate · The Italian Reading Room','Georgia','Sala di lettura in italiano','Classici in italiano, ciascuno con una nota della bibliotecaria. (The Italian Reading Room.)'],
      polish:['CZYTELNIA POLSKA','Zapraszamy · The Polish Reading Room','Georgia','Czytelnia polska','Klasyka po polsku, każda książka z notatką bibliotekarki. (The Polish Reading Room: Kraków on a winter night, and what Poland and Ireland have had to do with one another.)']};
    function buildHub({cx,cz,w,d,h,box,own,mark,root,block,room}){
      const FACING={north:0,west:Math.PI/2,east:-Math.PI/2},INTO={north:[0,1],west:[1,0],east:[-1,0]};
      for(const [key,[text,sub,font,title,author]] of Object.entries(HUB_DOORS)){
        const door=ROOM_DOORS[key],yaw=FACING[door.wall],[ix,iz]=INTO[door.wall],data={type:'intl-go',room:key,door:key,title,author,action:'ENTER'};
        if(!hangWing(root,key,{data,mark,x:door.x,z:door.z,yaw,own})){const slab=box(1.9,3.1,.16,own(new THREE.MeshStandardMaterial({color:typeof DOOR_LOOKS[key].color==='number'?DOOR_LOOKS[key].color:0x8c8272,roughness:.7})),door.x,1.55,door.z);slab.rotation.y=yaw;mark(slab,data)}
        const board=add(own(new THREE.PlaneGeometry(2.6,.5)),own(new THREE.MeshStandardMaterial({map:own(plaque(text,sub,780,150,'#23170e',font)),roughness:.8,emissive:0x5a3a18,emissiveIntensity:.25})),door.x+ix*.14,4.95,door.z+iz*.14,root);board.rotation.y=yaw;mark(board,data);
        block(door.x+ix*.3,door.z+iz*.3,iz?2.4:.6,iz?.6:2.4)}
      // The Ukrainian door, straight ahead of the way in: sunflowers either side, and the flag above each jar.
      {const door=ROOM_DOORS.ukrainian,data={type:'intl-go',room:'ukrainian',door:'ukrainian',title:HUB_DOORS.ukrainian[3],author:HUB_DOORS.ukrainian[4],action:'ENTER'};
        const flagMap=own(canvasTexture((c,W,H)=>{c.fillStyle='#0057b7';c.fillRect(0,0,W,H/2);c.fillStyle='#ffd700';c.fillRect(0,H/2,W,H/2)},64,64));
        const flagMat=own(new THREE.MeshStandardMaterial({map:flagMap,roughness:.8,emissive:0xffffff,emissiveMap:flagMap,emissiveIntensity:.18,side:THREE.DoubleSide}));
        const flagCard={type:'intl-card',title:'Прапор України',author:'Синє небо над жовтим полем пшениці. (The flag of Ukraine: a blue sky over a yellow field of wheat.)',action:'LOOK'};
        for(const side of [-1,1]){const f=sunflowerJar(root,door.x+side*1.75,door.z+.5,side);f.group.scale.setScalar(1.15);mark(f.jar,data);mark(f.heads,data);block(door.x+side*1.75,door.z+.5,.55,.55);
          box(.04,1.5,.04,MAT.brass,door.x+side*1.75,3.1,door.z+.08);mark(add(own(new THREE.PlaneGeometry(.95,.64)),flagMat,door.x+side*1.75+side*.5,3.45,door.z+.1,root),flagCard)}
        // A small yellow door between the flags and the French door: straight into the children's room.
        const kd={type:'intl-children',title:'Дитяча кімната · The Children’s Room',author:'Маленькі двері просто до дитячої кімнати: казки, рукавичка й захована горошина. (A little door straight into the Children’s Room.)',action:'ENTER'},kx=door.x+4.2;
        if(!doorKit?.hang(root,{data:kd,mark,x:kx,z:door.z,yaw:0,own,...CHILD_DOOR,label:'ДИТЯЧА КІМНАТА'}))mark(box(1.05,2.1,.14,own(new THREE.MeshStandardMaterial({color:CHILD_DOOR.color,roughness:.7})),kx,1.05,door.z),kd);
        const kidSign=add(own(new THREE.PlaneGeometry(1.5,.36)),own(new THREE.MeshStandardMaterial({map:own(plaque('ДИТЯЧА КІМНАТА','The Children’s Room',520,124,'#1f4f9a')),roughness:.8,emissive:0x2a3a58,emissiveIntensity:.35})),kx,2.55,door.z+.14,root);mark(kidSign,kd);
        block(kx,door.z+.3,1.4,.6)}
      // The great globe, to the left of the way in (so nothing stands between the reader and the Ukrainian door), on a
      // wooden stand under a brass meridian, turning slowly, the eight languages marked.
      const gx=cx-5,gz=cz+1.4,R=1.05,land=window.ATHENAEUM_LAND||[];
      const globeMap=own(canvasTexture((c,W,H)=>{const sea=c.createLinearGradient(0,0,0,H);sea.addColorStop(0,'#4e6670');sea.addColorStop(.5,'#5f7a80');sea.addColorStop(1,'#4b6068');c.fillStyle=sea;c.fillRect(0,0,W,H);
        const at=([lon,lat])=>[(lon+180)/360*W,(90-lat)/180*H];
        c.strokeStyle='rgba(235,220,180,.2)';c.lineWidth=2;for(let lon=-180;lon<=180;lon+=30){c.beginPath();c.moveTo(...at([lon,90]));c.lineTo(...at([lon,-90]));c.stroke()}for(let lat=-60;lat<=60;lat+=30){c.beginPath();c.moveTo(...at([-180,lat]));c.lineTo(...at([180,lat]));c.stroke()}
        for(const shape of land){c.beginPath();shape.forEach((pt,i)=>i?c.lineTo(...at(pt)):c.moveTo(...at(pt)));c.closePath();c.fillStyle='#dccb9e';c.fill();c.strokeStyle='#7a6440';c.lineWidth=2.5;c.stroke()}
        c.textAlign='center';c.textBaseline='bottom';
        for(const [label,lon,lat,colour] of SPOKEN){const [x,y]=at([lon,lat]),big=label==='Українська';
          c.fillStyle=colour;c.beginPath();c.arc(x,y,big?13:9,0,Math.PI*2);c.fill();if(big){c.fillStyle='#ffd700';c.beginPath();c.arc(x,y,13,0,Math.PI);c.fill()}
          c.strokeStyle='#2a1c10';c.lineWidth=2;c.beginPath();c.arc(x,y,big?13:9,0,Math.PI*2);c.stroke();
          c.font=`bold ${big?34:26}px Georgia, ${CJK}`;c.lineWidth=6;c.strokeStyle='rgba(245,236,210,.9)';const dy=label==='Latina'?34:label==='Polski'?-46:-14;c.strokeText(label,x,y+dy);c.fillStyle='#2a1c10';c.fillText(label,x,y+dy)}
      },2048,1024));
      box(.5,.12,.5,MAT.darkWood,gx,.06,gz);add(own(new THREE.CylinderGeometry(.07,.12,.82,10)),MAT.darkWood,gx,.53,gz,root);
      add(own(new THREE.CylinderGeometry(1.25,1.25,.06,36,1,true)),MAT.brass,gx,1.9,gz,root);
      const tilt=new THREE.Group();tilt.position.set(gx,1.9,gz);tilt.rotation.z=.41;root.add(tilt);
      const globeCard={type:'intl-card',title:'The globe',author:'The eight languages of the wing, marked where they are spoken: Español, Português, Français, 中文, Latina, Italiano, Polski, Українська. A door for each of them stands round this room.',action:'LOOK'};
      mark(add(own(new THREE.TorusGeometry(R+.07,.03,6,40)),MAT.brass,0,0,0,tilt),globeCard);
      const spin=new THREE.Group();tilt.add(spin);spin.rotation.y=-1.1;
      mark(add(own(new THREE.SphereGeometry(R,40,24)),own(new THREE.MeshStandardMaterial({map:globeMap,roughness:.5,metalness:.05})),0,0,0,spin),globeCard);
      room.ticks.push(t=>{spin.rotation.y=-1.1+t*.06});block(gx,gz,2.6,2.6);
      // A compass rose inlaid in the floor round the globe.
      const rose=own(canvasTexture((c,W,H)=>{c.clearRect(0,0,W,H);c.translate(W/2,H/2);c.strokeStyle='#c9a45a';c.lineWidth=6;c.beginPath();c.arc(0,0,W*.46,0,Math.PI*2);c.stroke();c.lineWidth=2;c.beginPath();c.arc(0,0,W*.42,0,Math.PI*2);c.stroke();
        for(let k=0;k<16;k++){c.save();c.rotate(k*Math.PI/8);const long=k%4===0,mid=k%2===0;c.beginPath();c.moveTo(0,-W*(long?.44:mid?.32:.24));c.lineTo(W*.035,0);c.lineTo(-W*.035,0);c.closePath();c.fillStyle=k%4===0?'#c9a45a':'#8a6a3a';c.fill();c.restore()}
        c.fillStyle='#e8d6a6';c.font='bold 46px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillText('N',0,-W*.38+0);c.fillText('S',0,W*.38);c.fillText('E',W*.38,0);c.fillText('W',-W*.38,0)},512,512));
      const roseMesh=add(own(new THREE.PlaneGeometry(5,5)),own(new THREE.MeshStandardMaterial({map:rose,transparent:true,roughness:.6,depthWrite:false})),gx,.012,gz,root);roseMesh.rotation.x=-Math.PI/2;
      // An atlas open on a stand by the way in, at the world and at a page of welcomes.
      const ax=cx+5,az=cz+3.2,atlas=new THREE.Group();atlas.position.set(ax,0,az);atlas.rotation.y=Math.PI*.82;root.add(atlas);
      box(.5,1.0,.4,MAT.darkWood,0,.5,0,atlas);const top=box(1.3,.05,.8,MAT.darkWood,0,1.05,0,atlas);top.rotation.x=-.28;
      const welcome=own(canvasTexture((c,W,H)=>{c.fillStyle='#efe4c8';c.fillRect(0,0,W,H);c.fillStyle='#3a2a18';c.textAlign='center';c.font='bold 30px Georgia';c.fillText('THE INTERNATIONAL WING',W/2,60);
        c.font=`28px Georgia, ${CJK}`;['Bienvenidos','Bem-vindos','Bienvenue','歡迎','Salvete','Benvenuti','Witajcie','Ласкаво просимо'].forEach((word,i)=>c.fillText(word,W/2,124+i*47));c.font='italic 22px Georgia';c.fillText('eight doors, eight languages',W/2,H-36)},512,560));
      const atlasCard={type:'intl-card',title:'An atlas',author:'Open at the world, and at a page that says welcome in each of the wing’s languages: Bienvenidos, Bem-vindos, Bienvenue, 歡迎, Salvete, Benvenuti, Witajcie, Ласкаво просимо.',action:'READ'};
      const page=(map,x)=>{const m=add(own(new THREE.PlaneGeometry(.58,.66)),own(new THREE.MeshStandardMaterial({map,roughness:.85,side:THREE.DoubleSide})),x,1.085,.02,atlas);m.rotation.x=-Math.PI/2-.28;mark(m,atlasCard)};
      page(globeMap,-.3);page(welcome,.3);block(ax,az,1.2,1.2);
      // Pennants strung across the lobby in the colours of the seven rooms' doors.
      const tri=own(new THREE.BufferGeometry());tri.setAttribute('position',new THREE.Float32BufferAttribute([-.17,0,0,.17,0,0,0,-.42,0],3));tri.computeVertexNormals();
      const colours=['#c8102e','#ffc400','#2f8f4e','#2a5bd7','#c0392b','#8a6a2a','#2b8a3e','#0057b7','#ffd700'],per=22,lines=[cz+1,cz+5.5];
      const pennants=own(new THREE.InstancedMesh(tri,own(new THREE.MeshStandardMaterial({roughness:.8,side:THREE.DoubleSide})),per*lines.length)),dummy=new THREE.Object3D(),colour=new THREE.Color();
      lines.forEach((lz,line)=>{for(let i=0;i<per;i++){const f=(i+.5)/per,x=cx-w/2+.4+f*(w-.8),y=h-.5-Math.sin(f*Math.PI)*.7;dummy.position.set(x,y,lz);dummy.rotation.set(0,0,0);dummy.updateMatrix();pennants.setMatrixAt(line*per+i,dummy.matrix);pennants.setColorAt(line*per+i,colour.set(colours[(i+line*4)%colours.length]))}});
      root.add(pennants);
      // The way back to the Grand Hall, in the south wall behind the way in.
      const exit={type:'intl-exit',title:'Back to the Grand Hall',author:'The visitors’ book is just outside.',action:'RETURN'};
      if(!hangWing(root,'hub',{data:exit,mark,x:cx,z:cz+d/2-.2,yaw:Math.PI,label:EXIT_LABELS.hub,own})){const slab=box(1.9,3.1,.16,own(new THREE.MeshStandardMaterial({color:DOOR_LOOKS.hub.color,roughness:.7})),cx,1.55,cz+d/2-.2);mark(slab,exit)}
      room.exit=exit;
    }
    function dressUkrainian({cx,cz,w,d,box,own,mark,root,block,placeBook,list,room,def}){
      furnishUkrainian({cx,cz,w,d,box,own,mark,root,block,placeBook,list,room,def});
      const Z=cz-d/2+.26,EX=cx+w/2-.19,AZ=def.annex.cz;
      // The flags, with a little fold in the cloth, each on a brass rod.
      const flagMap=own(canvasTexture((c,W,H)=>{c.fillStyle='#0057b7';c.fillRect(0,0,W,H/2);c.fillStyle='#ffd500';c.fillRect(0,H/2,W,H/2)},96,64));
      const flagGeo=own(new THREE.PlaneGeometry(1.2,.8,12,1)),pos=flagGeo.attributes.position;for(let i=0;i<pos.count;i++)pos.setZ(i,Math.sin(pos.getX(i)*7)*.025+.03);flagGeo.computeVertexNormals();
      const flagMat=own(new THREE.MeshStandardMaterial({map:flagMap,roughness:.85,side:THREE.DoubleSide})),rod=own(new THREE.CylinderGeometry(.018,.018,1.34,6)),knob=own(new THREE.SphereGeometry(.04,8,6));
      const flagCard={type:'intl-card',title:'Прапор України',author:'Синій і жовтий: небо над пшеничним полем, як його часто пояснюють. (The flag of Ukraine.)',action:'READ'};
      for(const side of [-1,1]){const x=cx+side*4.2;mark(add(flagGeo,flagMat,x,5.18,Z,root),flagCard);const r=add(rod,MAT.brass,x,5.6,Z+.05,root);r.rotation.z=Math.PI/2;for(const e of [-1,1])add(knob,MAT.brass,x+e*.68,5.6,Z+.05,root)}
      // The Petrykivka painting: brush-stroke flowers, leaves and kalyna berries on cream, in the manner of the village of Petrykivka.
      const paint=own(canvasTexture((c,W,H)=>{c.fillStyle='#f2e8cf';c.fillRect(0,0,W,H);
        const leaf=(x,y,len,a,wid,col)=>{c.save();c.translate(x,y);c.rotate(a);c.fillStyle=col;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(len*.45,-wid,len,0);c.quadraticCurveTo(len*.45,wid*.35,0,0);c.fill();c.restore()};
        const flower=(x,y,r,petal,heart)=>{for(let k=0;k<9;k++){const a=k/9*Math.PI*2;leaf(x,y,r,a,r*.42,petal)}for(let k=0;k<9;k++){const a=(k+.5)/9*Math.PI*2;leaf(x,y,r*.62,a,r*.3,heart)}c.fillStyle='#f4c430';c.beginPath();c.arc(x,y,r*.22,0,Math.PI*2);c.fill()};
        const berries=(x,y)=>{for(const [dx,dy] of [[0,0],[20,-8],[-19,-10],[8,17],[-11,15],[28,11],[-3,-25]]){c.fillStyle='#c0141c';c.beginPath();c.arc(x+dx,y+dy,12,0,Math.PI*2);c.fill();c.fillStyle='#fff3e0';c.beginPath();c.arc(x+dx-3,y+dy-3,2.2,0,Math.PI*2);c.fill()}};
        c.strokeStyle='#2f5d2a';c.lineWidth=11;c.lineCap='round';
        const stem=(x0,y0,x1,y1,bx,by)=>{c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(bx,by,x1,y1);c.stroke()};
        stem(W/2,H-20,W/2,H*.3,W/2-40,H*.6);stem(W/2,H*.72,W*.24,H*.38,W*.3,H*.7);stem(W/2,H*.72,W*.76,H*.38,W*.7,H*.7);stem(W/2,H*.85,W*.12,H*.7,W*.3,H*.9);stem(W/2,H*.85,W*.88,H*.7,W*.7,H*.9);
        for(let k=0;k<14;k++){const t=k/13,x=W/2+(k%2?1:-1)*(18+t*10),y=H-40-t*(H*.55);leaf(x,y,96-t*30,(k%2?-.5:Math.PI+.5),24,k%3?'#3f7a33':'#2a5a27')}
        for(const [x0,y0,x1,y1] of [[W/2,H*.72,W*.24,H*.38],[W/2,H*.72,W*.76,H*.38],[W/2,H*.85,W*.12,H*.7],[W/2,H*.85,W*.88,H*.7]])for(let k=1;k<5;k++){const t=k/5,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t-Math.sin(t*Math.PI)*40,a=Math.atan2(y1-y0,x1-x0);leaf(x,y,58,a-1.1,15,'#3f7a33');leaf(x,y,52,a+1.1,14,'#2a5a27')}
        for(const [x,y,s] of [[W*.2,H*.62,1],[W*.8,H*.62,-1],[W*.33,H*.86,1],[W*.67,H*.86,-1]])for(let k=0;k<5;k++)leaf(x,y,84,(s>0?Math.PI:0)+s*(-.9+k*.45),20,'#3f7a33');
        flower(W/2,H*.25,112,'#c62a1f','#e8742a');flower(W*.24,H*.36,78,'#1f4f9a','#5a8fd6');flower(W*.76,H*.36,78,'#1f4f9a','#5a8fd6');flower(W*.12,H*.66,62,'#e8742a','#f4c430');flower(W*.88,H*.66,62,'#e8742a','#f4c430');
        berries(W*.37,H*.52);berries(W*.63,H*.52);berries(W*.42,H*.76);berries(W*.58,H*.76);
        c.strokeStyle='#7a1a12';c.lineWidth=6;c.strokeRect(14,14,W-28,H-28)},1024,620));
      // It hangs in the children's room, on the north wall over the two low shelves; its rushnyk stays over the arch.
      const K=def.annex,KN=K.cz-K.d/2+.15;
      const panel=add(own(new THREE.PlaneGeometry(3.4,2.06)),own(new THREE.MeshStandardMaterial({map:paint,roughness:.8})),K.cx,3.2,KN+.03,root);
      mark(panel,{type:'intl-card',title:'Петриківський розпис',author:'Квіти, листя й калина, мальовані пензлем і пальцем, як у селі Петриківка на Дніпропетровщині. 2013 року ЮНЕСКО внесло петриківський розпис до списку нематеріальної культурної спадщини людства. (Petrykivka painting, on UNESCO’s list of the intangible heritage of humanity.)',action:'READ'});
      for(const s of [-1,1]){box(3.6,.1,.08,MAT.darkWood,K.cx,3.2+s*1.08,KN+.04);box(.1,2.26,.08,MAT.darkWood,K.cx+s*1.75,3.2,KN+.04)}
      // The rushnyk over it: an embroidered linen towel laid along the top and falling at both sides, as over an icon or a portrait in a Ukrainian home.
      const band=own(canvasTexture((c,W,H)=>stitchMotif(c,W,H),512,64));band.wrapS=THREE.RepeatWrapping;band.repeat.set(3,1);
      const tail=own(canvasTexture((c,W,H)=>{c.fillStyle='#efe6d2';c.fillRect(0,0,W,H);const u=8;for(let j=0;j<9;j++)for(let i=0;i<W/u;i++){const dd=Math.abs(i-(W/u-1)/2)+Math.abs(j-4);const col=dd<1.5?'#b3202a':dd>=3&&dd<4?'#1c1c1c':dd>=5&&dd<6?'#b3202a':null;if(col)stitch(c,i*u,H-40-(j+1)*u,u,col)}
        c.strokeStyle='#e6dcc3';c.lineWidth=2;for(let x=2;x<W;x+=5){c.beginPath();c.moveTo(x,H-16);c.lineTo(x,H);c.stroke()}},64,256));
      const linen=own(new THREE.MeshStandardMaterial({map:band,roughness:.9,side:THREE.DoubleSide})),hang=own(new THREE.MeshStandardMaterial({map:tail,roughness:.9,side:THREE.DoubleSide}));
      const top=add(own(new THREE.PlaneGeometry(4.9,.32)),linen,EX-.05,ARCH.h+.42,AZ,root);top.rotation.y=-Math.PI/2;
      for(const s of [-1,1]){const t=add(own(new THREE.PlaneGeometry(.32,1.5)),hang,EX-.06,ARCH.h-.42,AZ+s*2.35,root);t.rotation.y=-Math.PI/2}
      // The window in the west wall, where a bookcase stood: a Ukrainian village on a spring night, painted on one texture
      // that glows a little (no light of its own): a whitewashed хата under thatch with a lamp in its window, the cherry
      // orchard in blossom, a wattle fence hung with clay jugs, a stork on its nest, poplars, and the Dnipro under the moon.
      {const WX=cx-w/2+.16,wy=2.85,ww=6,wh=3;
        const view=own(canvasTexture((c,W,H)=>{const rand=(()=>{let k=7;return()=>{k=(k*16807)%2147483647;return k/2147483647}})();
          const sky=c.createLinearGradient(0,0,0,H*.62);sky.addColorStop(0,'#0a1330');sky.addColorStop(.7,'#1c2d58');sky.addColorStop(1,'#3b4c70');c.fillStyle=sky;c.fillRect(0,0,W,H);
          for(let i=0;i<340;i++){c.fillStyle=`rgba(255,250,235,${.3+rand()*.7})`;const r=rand()<.1?2.2:1.2;c.beginPath();c.arc(rand()*W,rand()*H*.5,r,0,7);c.fill()}
          const mx=W*.79,my=H*.17,halo=c.createRadialGradient(mx,my,0,mx,my,W*.16);halo.addColorStop(0,'rgba(240,232,200,.55)');halo.addColorStop(1,'rgba(240,232,200,0)');c.fillStyle=halo;c.fillRect(0,0,W,H*.6);
          c.fillStyle='#f6eed2';c.beginPath();c.arc(mx,my,W*.04,0,7);c.fill();
          // The far bank, the river with the moon's path on it, and a little mist.
          c.fillStyle='#16242e';c.beginPath();c.moveTo(0,H*.6);for(let x=0;x<=W;x+=32)c.lineTo(x,H*(.585+.018*Math.sin(x/170)+.01*Math.sin(x/53)));c.lineTo(W,H*.64);c.lineTo(0,H*.64);c.fill();
          c.fillStyle='#22344e';c.fillRect(0,H*.625,W,H*.06);
          for(let i=0;i<70;i++){const y=H*(.63+rand()*.05),half=W*(.006+rand()*.03)*(1-(y-H*.63)/(H*.06)*.3);c.fillStyle=`rgba(236,228,196,${.35+rand()*.45})`;c.fillRect(mx-half+(rand()-.5)*W*.03,y,half*2,2)}
          const mist=c.createLinearGradient(0,H*.6,0,H*.72);mist.addColorStop(0,'rgba(180,195,215,0)');mist.addColorStop(.5,'rgba(180,195,215,.18)');mist.addColorStop(1,'rgba(180,195,215,0)');c.fillStyle=mist;c.fillRect(0,H*.6,W,H*.12);
          // The meadow on this side.
          const field=c.createLinearGradient(0,H*.68,0,H);field.addColorStop(0,'#182a1c');field.addColorStop(1,'#0c160e');c.fillStyle=field;c.fillRect(0,H*.68,W,H*.32);
          // Poplars along the left.
          for(const [x,top] of [[.05,.16],[.1,.12],[.145,.2],[.9,.3],[.95,.26]]){c.fillStyle='#0c1a12';c.beginPath();c.ellipse(W*x,H*(.68+top)/2+H*.02,W*.022,H*(.68-top)/2,0,0,7);c.fill()}
          // The хата: white walls in the moonlight, a hipped roof of thatch, the lamp in its window, the door.
          const hx=W*.27,hw=W*.25,ground=H*.84,wallTop=H*.7;
          c.fillStyle='#d9dde2';c.fillRect(hx,wallTop,hw,ground-wallTop);c.fillStyle='#b9bec6';c.fillRect(hx+hw*.78,wallTop,hw*.22,ground-wallTop);
          c.fillStyle='#7a5c2c';c.beginPath();c.moveTo(hx-W*.025,wallTop+4);c.lineTo(hx+hw*.18,H*.585);c.lineTo(hx+hw*.82,H*.585);c.lineTo(hx+hw+W*.025,wallTop+4);c.fill();
          c.strokeStyle='rgba(40,28,12,.5)';c.lineWidth=2;for(let i=0;i<46;i++){const x=hx-W*.02+i*(hw+W*.04)/46;c.beginPath();c.moveTo(x,wallTop+2);c.lineTo(x+(hx+hw/2-x)*.25,H*.59);c.stroke()}
          const glow=c.createRadialGradient(hx+hw*.3,H*.765,0,hx+hw*.3,H*.765,W*.05);glow.addColorStop(0,'rgba(255,210,120,.55)');glow.addColorStop(1,'rgba(255,210,120,0)');c.fillStyle=glow;c.fillRect(hx,wallTop,hw*.6,ground-wallTop);
          c.fillStyle='#ffcf6a';c.fillRect(hx+hw*.24,H*.735,hw*.12,H*.06);c.fillStyle='#5a3a1a';c.fillRect(hx+hw*.295,H*.735,3,H*.06);c.fillRect(hx+hw*.24,H*.762,hw*.12,3);
          c.fillStyle='#3a2a1a';c.fillRect(hx+hw*.58,H*.74,hw*.1,ground-H*.74);
          // The cherry orchard beside it, in blossom.
          for(const [x,y,r] of [[.56,.66,.045],[.63,.64,.05],[.7,.665,.042],[.6,.71,.04],[.67,.705,.046],[.75,.69,.04]]){c.fillStyle='#1d2b1c';c.fillRect(W*x-4,H*y,8,H*.84-H*y);c.fillStyle='#22341f';c.beginPath();c.arc(W*x,H*y,W*r,0,7);c.fill();
            for(let i=0;i<90;i++){const a=rand()*7,d=Math.sqrt(rand())*W*r;c.fillStyle=`rgba(250,240,245,${.5+rand()*.5})`;c.fillRect(W*x+Math.cos(a)*d,H*y+Math.sin(a)*d*.9,3,3)}}
          // A stork on its nest, high on a pole by the orchard.
          const sx=W*.81,sy=H*.5;c.fillStyle='#1a1410';c.fillRect(sx-3,sy,6,H*.84-sy);c.fillStyle='#4a3a26';c.beginPath();c.ellipse(sx,sy,W*.022,H*.014,0,0,7);c.fill();
          c.fillStyle='#e8e6e0';c.beginPath();c.ellipse(sx,sy-H*.03,W*.009,H*.024,.2,0,7);c.fill();c.fillStyle='#111';c.beginPath();c.ellipse(sx+W*.004,sy-H*.02,W*.006,H*.012,.3,0,7);c.fill();
          c.strokeStyle='#e8e6e0';c.lineWidth=4;c.beginPath();c.moveTo(sx,sy-H*.05);c.lineTo(sx+W*.004,sy-H*.07);c.stroke();c.strokeStyle='#d0542a';c.beginPath();c.moveTo(sx+W*.004,sy-H*.07);c.lineTo(sx+W*.016,sy-H*.064);c.stroke();
          // The wattle fence in front, with clay jugs upside down on its stakes.
          c.strokeStyle='#4a3420';c.lineWidth=3;for(let row=0;row<4;row++){c.beginPath();for(let x=W*.18;x<=W*.64;x+=12)c.lineTo(x,H*(.855+row*.012)+Math.sin(x/9+row)*2);c.stroke()}
          for(let x=W*.18;x<=W*.64;x+=W*.046){c.fillStyle='#3a2816';c.fillRect(x-3,H*.83,6,H*.08);if(Math.round(x/W/.046)%2===0){c.fillStyle='#8a3e22';c.beginPath();c.ellipse(x,H*.825,W*.009,H*.016,0,0,7);c.fill()}}
          // Long grass at the very front.
          c.strokeStyle='#0a140c';c.lineWidth=2;for(let i=0;i<260;i++){const x=rand()*W,h=H*(.03+rand()*.06);c.beginPath();c.moveTo(x,H);c.quadraticCurveTo(x+(rand()-.5)*20,H-h*.6,x+(rand()-.5)*30,H-h);c.stroke()}
        },2048,1024));
        const pane=add(own(new THREE.PlaneGeometry(ww,wh)),own(new THREE.MeshStandardMaterial({map:view,emissive:0xffffff,emissiveMap:view,emissiveIntensity:.55,roughness:.25})),WX,wy,cz,root);pane.rotation.y=Math.PI/2;
        const frame=own(new THREE.MeshStandardMaterial({color:0xece4d2,roughness:.6}));
        for(const [fw,fh,y,z] of [[ww+.36,.18,wy+wh/2+.09,cz],[ww+.36,.12,wy-wh/2-.06,cz],[.18,wh,wy,cz-ww/2-.09],[.18,wh,wy,cz+ww/2+.09],[.08,wh,wy,cz-ww/6],[.08,wh,wy,cz+ww/6],[ww,.07,wy+wh/6,cz]]){const b=box(.12,fh,fw,frame,WX+.06,y,z)}
        box(.4,.08,ww+.5,frame,WX+.2,wy-wh/2-.12,cz);
        // An embroidered рушник laid along the top of the window and falling at both ends, as over a window at home.
        const band=own(canvasTexture((c,W,H)=>stitchMotif(c,W,H),512,64));band.wrapS=THREE.RepeatWrapping;band.repeat.set(5,1);
        const linen=own(new THREE.MeshStandardMaterial({map:band,roughness:.9,side:THREE.DoubleSide}));
        const top=add(own(new THREE.PlaneGeometry(ww+.7,.3)),linen,WX+.15,wy+wh/2+.22,cz,root);top.rotation.y=Math.PI/2;
        for(const sgn of [-1,1]){const t=add(own(new THREE.PlaneGeometry(.3,1.6)),linen,WX+.16,wy+wh/2-.62,cz+sgn*(ww/2+.42),root);t.rotation.y=Math.PI/2}
        mark(pane,{type:'intl-card',title:'Вікно',author:WINDOW,action:'LOOK'})}

      // Sunflowers in a clay jug, and pysanky in a bowl, on the reading table.
      const tx=cx+1.5,tz=cz+1.2,ty=.82,dummy=new THREE.Object3D();
      const jug=add(own(new THREE.LatheGeometry([[.001,0],[.1,0],[.14,.08],[.13,.2],[.07,.3],[.08,.36]].map(([x,y])=>new THREE.Vector2(x,y)),14)),own(new THREE.MeshStandardMaterial({color:0x9a4a26,roughness:.7})),tx+1.55,ty,tz-.1,root);
      const headMap=own(canvasTexture((c,W,H)=>{c.clearRect(0,0,W,H);c.fillStyle='#f2b81c';for(let k=0;k<22;k++){c.save();c.translate(W/2,H/2);c.rotate(k/22*Math.PI*2);c.beginPath();c.ellipse(0,-W*.33,W*.06,W*.16,0,0,Math.PI*2);c.fill();c.restore()}
        c.fillStyle='#4a2c12';c.beginPath();c.arc(W/2,H/2,W*.2,0,Math.PI*2);c.fill();c.fillStyle='#6b4420';for(let k=0;k<60;k++){const a=k*2.4,r=Math.sqrt(k/60)*W*.18;c.fillRect(W/2+Math.cos(a)*r-2,H/2+Math.sin(a)*r-2,4,4)}},128,128));
      const heads=own(new THREE.InstancedMesh(own(new THREE.CircleGeometry(.12,16)),own(new THREE.MeshStandardMaterial({map:headMap,transparent:true,alphaTest:.4,roughness:.8,side:THREE.DoubleSide})),5));
      const stems=own(new THREE.InstancedMesh(own(new THREE.CylinderGeometry(.008,.01,1,5)),own(new THREE.MeshStandardMaterial({color:0x3f6a2a,roughness:.9})),5));
      [[0,.62,0,.2],[.09,.52,.9,.35],[-.09,.5,-.8,.3],[.05,.44,2.2,.45],[-.05,.58,-2.4,.25]].forEach(([dx,hgt,yaw,tilt],i)=>{
        const bx=tx+1.55,bz=tz-.1,y0=ty+.34,hx=bx+dx+Math.sin(yaw)*tilt*.25,hz=bz+Math.cos(yaw)*tilt*.25,hy=y0+hgt;
        dummy.position.set((bx+hx)/2,(y0+hy)/2,(bz+hz)/2);dummy.lookAt(hx,hy,hz);dummy.rotateX(Math.PI/2);dummy.scale.set(1,Math.hypot(hx-bx,hy-y0,hz-bz),1);dummy.updateMatrix();stems.setMatrixAt(i,dummy.matrix);
        dummy.scale.set(1,1,1);dummy.position.set(hx,hy,hz);dummy.rotation.set(-tilt*.8,yaw,0,'YXZ');dummy.updateMatrix();heads.setMatrixAt(i,dummy.matrix)});
      root.add(stems,heads);
      const eggMap=own(canvasTexture((c,W,H)=>{c.fillStyle='#ffffff';c.fillRect(0,0,W,H);c.fillStyle='#161210';for(const y of [H*.32,H*.5,H*.68])c.fillRect(0,y-3,W,6);
        c.strokeStyle='#161210';c.lineWidth=3;for(const [y0,y1] of [[H*.32,H*.5],[H*.5,H*.68]]){c.beginPath();for(let x=0;x<=W;x+=16)c.lineTo(x,(x/16)%2?y1-6:y0+6);c.stroke()}
        c.fillStyle='#f6e7b0';for(let x=8;x<W;x+=16){c.beginPath();c.arc(x,H*.2,3,0,Math.PI*2);c.fill();c.beginPath();c.arc(x,H*.8,3,0,Math.PI*2);c.fill()}},128,128));
      const eggGeo=own(new THREE.SphereGeometry(.042,14,10));eggGeo.scale(1,1.3,1);
      const eggs=own(new THREE.InstancedMesh(eggGeo,own(new THREE.MeshStandardMaterial({map:eggMap,roughness:.4})),6)),colour=new THREE.Color();
      [[0,0,0xc0141c],[.07,.03,0xf2b81c],[-.06,.04,0x1f4f9a],[.03,-.07,0xc0141c],[-.05,-.05,0x2f6d2a],[.08,-.05,0xd9772a]].forEach(([dx,dz,col],i)=>{dummy.position.set(tx-1.1+dx,ty+.06,tz+.1+dz);dummy.rotation.set(1.25,i*1.1,0);dummy.updateMatrix();eggs.setMatrixAt(i,dummy.matrix);eggs.setColorAt(i,colour.setHex(col))});
      root.add(eggs);
      const bowl=add(own(new THREE.LatheGeometry([[.001,0],[.1,0],[.15,.04],[.17,.08]].map(([x,y])=>new THREE.Vector2(x,y)),16)),own(new THREE.MeshStandardMaterial({color:0xe9dcc0,roughness:.5,side:THREE.DoubleSide})),tx-1.1,ty,tz+.1,root);
      mark(bowl,{type:'intl-card',title:'Писанки',author:'Яйця, розписані воском і фарбами до Великодня: смуги, хвилі й крапки, кожна писанка своя. (Pysanky, Easter eggs written in wax and dye.)',action:'READ'});
      mark(jug,{type:'intl-card',title:'Соняшники',author:'Соняшники в глиняному глечику, як на українському столі наприкінці літа. (Sunflowers in a clay jug.)',action:'READ'});
    }

    // ---------- the Italian room's own things ----------
    // A lemon tree in a terracotta pot in the south-east corner: its leaves and lemons two instanced meshes, lit by the
    // wing's own two lamps.
    function dressItalian({cx,cz,w,d,own,mark,block,root}){
      const px=cx+w/2-1.3,pz=cz+d/2-1.5,dummy=new THREE.Object3D();
      const pot=add(own(new THREE.LatheGeometry([[.001,0],[.26,0],[.3,.06],[.36,.52],[.42,.56],[.42,.64],[.001,.64]].map(([x,y])=>new THREE.Vector2(x,y)),18)),own(new THREE.MeshStandardMaterial({color:0xa8552e,roughness:.85})),px,0,pz,root);
      add(own(new THREE.CylinderGeometry(.045,.07,1.1,7)),own(new THREE.MeshStandardMaterial({color:0x5a4330,roughness:.9})),px,1.15,pz,root);
      const leaves=own(new THREE.InstancedMesh(own(new THREE.IcosahedronGeometry(.2,0)),own(new THREE.MeshStandardMaterial({color:0x2f6a2c,roughness:.7,flatShading:true})),26));
      const lemons=own(new THREE.InstancedMesh(own(new THREE.SphereGeometry(.055,10,8).scale(1,1,1.35)),own(new THREE.MeshStandardMaterial({color:0xf2d13a,roughness:.5})),11));
      // The same tree every night: a golden-angle spiral over a ball of leaves.
      for(let i=0;i<26;i++){const t=(i+.5)/26,a=i*2.4,r=Math.sqrt(1-(2*t-1)**2)*.55;dummy.position.set(px+Math.cos(a)*r,2.05+(2*t-1)*.42,pz+Math.sin(a)*r);dummy.rotation.set(a,a*.7,0);dummy.scale.setScalar(.8+(i%5)*.12);dummy.updateMatrix();leaves.setMatrixAt(i,dummy.matrix)}
      for(let i=0;i<11;i++){const t=(i+.5)/11,a=i*2.4+1,r=Math.sqrt(1-(2*t-1)**2)*.6;dummy.position.set(px+Math.cos(a)*r,2.0+(2*t-1)*.4,pz+Math.sin(a)*r);dummy.rotation.set(0,a,.4);dummy.scale.setScalar(1);dummy.updateMatrix();lemons.setMatrixAt(i,dummy.matrix)}
      root.add(leaves,lemons);block(px,pz,1,1);
      const card={type:'intl-card',title:'Il limone',author:'Un limone in un vaso di terracotta, come quelli che d’inverno si riparano nelle limonaie dei giardini toscani. (A lemon tree in a terracotta pot.)',action:'READ'};
      for(const thing of [pot,leaves,lemons])mark(thing,card);
    }

    // ---------- more of the Ukrainian room ----------
    // The memorial bay, with the Executed Renaissance and the Unwritten either side of a candle; three pictures (assets/pictures, fetched by
    // scripts/fetch-maps.mjs); Shevchenko's boot, with the little book he hid in it, found once and kept; a bandura that
    // plays Leontovych's Shchedryk; and, from Christmas Eve to Vodokhreshche, a didukh. No lights of their own.
    const BOOT_KEY='athenaeum-shevchenko-boot';
    const bootFound=()=>{try{return storage?.getItem(BOOT_KEY)==='1'}catch(e){return false}};
    const SLAVA_KEY='athenaeum-slava-ukraini',LETTERS_KEY='athenaeum-kalyna-letters',PEA_KEY='athenaeum-kotyhoroshko-pea';
    // The children's room's small yellow doors, in the lobby and in its own south wall.
    const CHILD_DOOR={style:'painted',color:0xf2b81c,fanColor:0x8ec0f0,width:1.05,height:2.1,cornice:false};
    const lettersFound=()=>{try{return new Set(JSON.parse(storage?.getItem(LETTERS_KEY)||'[]'))}catch(e){return new Set()}};
    const slavaFound=()=>{try{return storage?.getItem(SLAVA_KEY)==='1'}catch(e){return false}};
    let shchedrykUntil=0;
    // The pictures on the chronicle frieze's panels, drawn in a flat, folk-painted manner round the origin (about
    // 100 px across): one small drawing for each kind in HISTORY.
    function drawHistory(c,kind){
      const gold='#e2bf5c',cream='#f3e6c0',red='#c0392b',ink='#1a120c',blue='#2a6bd1',yellow='#f2c230';
      const circle=(x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
      c.lineCap='round';c.lineJoin='round';
      if(kind==='pot'){c.fillStyle='#c98a4b';c.beginPath();c.moveTo(-22,-40);c.quadraticCurveTo(-55,-5,-30,35);c.lineTo(30,35);c.quadraticCurveTo(55,-5,22,-40);c.closePath();c.fill();
        c.strokeStyle=ink;c.lineWidth=4;for(const sx of [-16,16]){c.beginPath();for(let a=0;a<12;a+=.3){const r=a*1.4;c.lineTo(sx+Math.cos(a)*r,Math.sin(a)*r)}c.stroke()}
        c.strokeStyle=red;c.lineWidth=3;c.beginPath();c.moveTo(-36,-22);c.lineTo(36,-22);c.moveTo(-34,24);c.lineTo(34,24);c.stroke()}
      else if(kind==='pectoral'){c.strokeStyle=gold;for(const [r,lw] of [[46,5],[36,3],[26,3],[16,5]]){c.lineWidth=lw;c.beginPath();c.arc(0,-18,r,.15*Math.PI,.85*Math.PI);c.stroke()}
        for(let k=0;k<7;k++){const a=(.2+k*.1)*Math.PI;circle(Math.cos(a)*41,-18+Math.sin(a)*41,3.5,gold);circle(Math.cos(a)*21,-18+Math.sin(a)*21,3,gold)}
        for(let k=0;k<5;k++){const a=(.25+k*.125)*Math.PI;c.fillStyle=gold;c.beginPath();c.ellipse(Math.cos(a)*31,-18+Math.sin(a)*31,6,3,a,0,7);c.fill()}}
      else if(kind==='sophia'){c.fillStyle=cream;c.fillRect(-46,0,92,36);c.fillStyle='#9fb7c9';c.fillRect(-30,-14,60,16);
        for(const [x,y,r] of [[0,-30,13],[-24,-16,8],[24,-16,8],[-40,-4,6],[40,-4,6]]){c.fillStyle=cream;c.fillRect(x-r*.7,y,r*1.4,16);c.fillStyle=gold;c.beginPath();c.moveTo(x-r,y);c.quadraticCurveTo(x-r,y-r*1.2,x,y-r*1.7);c.quadraticCurveTo(x+r,y-r*1.2,x+r,y);c.fill();c.fillRect(x-1,y-r*2.3,2,r*.7)}
        c.fillStyle=ink;for(const x of [-30,-10,10,30])c.fillRect(x-4,12,8,14)}
      else if(kind==='gospel'||kind==='bible'||kind==='quill'||kind==='kobza'){
        c.fillStyle=cream;c.beginPath();c.moveTo(-50,-30);c.quadraticCurveTo(-25,-38,0,-30);c.lineTo(0,34);c.quadraticCurveTo(-25,26,-50,34);c.fill();c.beginPath();c.moveTo(50,-30);c.quadraticCurveTo(25,-38,0,-30);c.lineTo(0,34);c.quadraticCurveTo(25,26,50,34);c.fill();
        c.strokeStyle='rgba(26,18,12,.55)';c.lineWidth=2;for(let y=-18;y<26;y+=7)for(const s of [-1,1]){c.beginPath();c.moveTo(s*8,y);c.lineTo(s*44,y);c.stroke()}
        if(kind==='gospel'){c.fillStyle=red;c.fillRect(-44,-24,12,14);c.fillStyle=gold;c.fillRect(12,-24,30,10)}
        if(kind==='bible'){c.fillStyle=ink;c.font='bold 13px Georgia';c.textAlign='center';c.fillText('1581',-25,-14);c.fillStyle=red;c.fillRect(12,-24,30,6)}
        if(kind==='quill'){c.strokeStyle=cream;c.lineWidth=3;c.beginPath();c.moveTo(18,30);c.lineTo(52,-44);c.stroke();c.fillStyle=cream;c.beginPath();c.moveTo(52,-44);c.quadraticCurveTo(30,-30,26,8);c.quadraticCurveTo(44,-10,52,-44);c.fill()}
        if(kind==='kobza'){c.fillStyle='#8a5426';c.beginPath();c.ellipse(0,6,20,26,0,0,7);c.fill();c.fillRect(-4,-46,8,30);c.strokeStyle=cream;c.lineWidth=1.2;for(let k=-3;k<=3;k++){c.beginPath();c.moveTo(k*2.5,-44);c.lineTo(k*4,26);c.stroke()}}}
      else if(kind==='scroll'){c.fillStyle=cream;c.fillRect(-36,-36,72,66);c.fillStyle='#d9c79a';for(const y of [-40,30]){c.beginPath();c.ellipse(0,y+3,40,7,0,0,7);c.fill()}
        c.strokeStyle='rgba(26,18,12,.6)';c.lineWidth=2;for(let y=-26;y<16;y+=7){c.beginPath();c.moveTo(-28,y);c.lineTo(28,y);c.stroke()}circle(22,18,9,red);
        c.strokeStyle=gold;c.lineWidth=4;c.beginPath();c.moveTo(-52,40);c.lineTo(-30,-30);c.stroke();circle(-28,-34,8,gold)}
      else if(kind==='chain'){c.fillStyle='#6b4a2a';c.fillRect(-30,-36,60,72);c.fillStyle=gold;c.fillRect(-22,-26,44,6);
        c.strokeStyle='#9aa0a6';c.lineWidth=5;for(let k=-3;k<=3;k++){c.beginPath();c.ellipse(k*14,4+(k%2)*3,8,5,0,0,7);c.stroke()}
        c.strokeStyle=red;c.lineWidth=7;c.beginPath();c.moveTo(-44,-44);c.lineTo(44,44);c.moveTo(44,-44);c.lineTo(-44,44);c.stroke()}
      else if(kind==='universal'||kind==='flag'){c.fillStyle='#6b4a2a';c.fillRect(-40,-46,5,92);c.fillStyle=blue;c.fillRect(-35,-44,74,24);c.fillStyle=yellow;c.fillRect(-35,-20,74,24);
        if(kind==='universal'){c.fillStyle=cream;c.fillRect(-6,10,52,34);c.strokeStyle='rgba(26,18,12,.6)';c.lineWidth=2;for(let y=17;y<40;y+=6){c.beginPath();c.moveTo(0,y);c.lineTo(40,y);c.stroke()}c.fillStyle=ink;c.font='bold 11px Georgia';c.textAlign='center';c.fillText('IV',20,24)}}
      else if(kind==='wheat'){c.fillStyle=cream;c.fillRect(-7,-12,14,40);c.fillStyle='#ffc060';c.beginPath();c.moveTo(0,-34);c.quadraticCurveTo(9,-20,0,-14);c.quadraticCurveTo(-9,-20,0,-34);c.fill();
        c.strokeStyle=gold;c.lineWidth=2.5;for(const s of [-1,1]){c.beginPath();c.moveTo(s*14,36);c.quadraticCurveTo(s*22,0,s*30,-30);c.stroke();for(let k=0;k<6;k++){const y=-26+k*8;c.fillStyle=gold;c.beginPath();c.ellipse(s*(29-k*1.4)-3,y,3,6,-s*.5,0,7);c.fill();c.beginPath();c.ellipse(s*(29-k*1.4)+3,y,3,6,s*.5,0,7);c.fill()}}}
      else if(kind==='sunflower'){c.strokeStyle='#3f6a2a';c.lineWidth=5;c.beginPath();c.moveTo(0,46);c.lineTo(0,0);c.stroke();
        for(let k=0;k<18;k++){c.save();c.rotate(k/18*Math.PI*2);c.fillStyle=yellow;c.beginPath();c.ellipse(0,-30,6,14,0,0,7);c.fill();c.restore()}circle(0,0,18,'#4a2c12');
        c.fillStyle=blue;c.fillRect(-52,30,26,10);c.fillStyle=yellow;c.fillRect(-52,40,26,10)}
    }
    function furnishUkrainian({cx,cz,w,d,box,own,mark,root,block,placeBook,list,room,def}){
      const S=cz+d/2,EX=cx+w/2-.19,AZ=def.annex.cz,byTitle=title=>list.find(book=>book.title===title);
      const frameMat=own(new THREE.MeshStandardMaterial({color:0x6b4a22,roughness:.55,metalness:.25}));
      // A picture in a frame, its image loaded from assets/pictures (a plain canvas until it comes).
      const picture=(key,x,y,z,yaw,pw,ph,card)=>{
        const mat=own(new THREE.MeshStandardMaterial({color:0x3a3026,roughness:.8}));
        const face=add(own(new THREE.PlaneGeometry(pw,ph)),mat,x,y,z,root);face.rotation.y=yaw;
        const back=add(own(new THREE.BoxGeometry(pw+.22,ph+.22,.06)),frameMat,x-Math.sin(yaw)*.04,y,z-Math.cos(yaw)*.04,root);back.rotation.y=yaw;
        new THREE.TextureLoader().load(`assets/pictures/${key}-wall.jpg`,texture=>{if(!built.ukrainian)return texture.dispose();texture.colorSpace=THREE.SRGBColorSpace;own(texture);mat.map=texture;mat.color.set(0xffffff);mat.needsUpdate=true});
        mark(face,{type:'intl-card',title:card[0],author:card[1],action:'READ'});mark(back,face.userData);return face};
      picture('shevchenko-kateryna',EX,2.95,AZ-4.9,-Math.PI/2,1.48,2,['Тарас Шевченко. «Катерина», 1842','Картину Шевченко намалював за власною поемою: Катерина прощається з москалем, що від’їжджає геть. Шевченко був не лише поетом, а й художником, учнем Карла Брюллова в Петербурзькій академії мистецтв. (Taras Shevchenko’s painting Kateryna, 1842, after his own poem.)']);
      picture('shevchenko-1848',EX,2.95,AZ+4.9,-Math.PI/2,2.2,1.5,['Тарас Шевченко. «Укріплення Раїм. Вид з верфі на Сир-Дар’ї», 1848','Шевченко намалював це в червні 1848 року, на засланні, коли його взяли художником до Аральської експедиції: на верфі під Раїмом складали шхуну «Костянтин», а вдалині на горі видно укріплення. Писати й малювати йому заборонив цар. (Taras Shevchenko, Raim Fortification: View from the Shipyard on the Syr Darya, 1848, drawn in exile on the Aral expedition.)']);
      picture('pymonenko-night',cx-7.2,3,S-.2,Math.PI,2.3,1.77,['Микола Пимоненко. «Українська ніч», 1905','Пимоненко все життя малював українське село: його свята, роботу й вечори. Він навчався й викладав у Києві. (Mykola Pymonenko, Ukrainian Night, 1905.)']);

      // The memorial bay (BAY), set back from the room in its south wall east of the door, under a lintel and a lower
      // ceiling: the shelf of the Executed Renaissance on its west wall, the Unwritten on its east wall, the candle on its
      // back wall between them, and a bench before the candle.
      const B=bayBox(def),B0=B.cx-B.w/2,B1=B.cx+B.w/2,BS=B.cz+B.d/2,held=(def.memorial||[]).map(byTitle).filter(Boolean);
      const memorialCard={type:'intl-card',title:'Розстріляне відродження',author:'Письменники 1920-х років, яких у 1930-х розстріляли, замучили в таборах чи довели до смерті: Підмогильний, Хвильовий, Зеров, Куліш, Косинка, Плужник, Драй-Хмара, Йогансен. Восени 1937 року в урочищі Сандармох у Карелії розстріляли Зерова, Підмогильного, Куліша й Леся Курбаса разом із сотнями інших в’язнів Соловків. Назву «Розстріляне відродження» дала їм антологія Юрія Лавріненка 1959 року. (The Executed Renaissance: Ukrainian writers of the 1920s, shot or worked to death in the camps in the 1930s.)',action:'READ'};
      // The Executed Renaissance: two tiers of four on the bay's west wall, facing east across it, under its board.
      {const len=3.6,zc=S+.3+len/2,pitch=len/4,z0=zc-len/2;
        box(.06,2.5,len-.1,MAT.darkWood,B0+.24,2.3,zc);box(.46,.14,len+.1,MAT.darkWood,B0+.36,3.55,zc);
        for(let i=0;i<=4;i++)box(.4,2.5,.07,MAT.darkWood,B0+.38,2.3,z0+i*pitch);
        for(let row=0;row<2;row++)box(.36,.05,len-.1,MAT.darkWood,B0+.36,1.1+row*1.12,zc);block(B0+.4,zc,.8,len+.1);
        held.slice(0,8).forEach((book,i)=>placeBook(book,{x:B0+.42,y:1.62+Math.floor(i/4)*1.12,z:z0+pitch/2+(i%4)*pitch,yaw:Math.PI/2}));
        const board=add(own(new THREE.PlaneGeometry(3.4,.5)),own(new THREE.MeshStandardMaterial({map:own(plaque('РОЗСТРІЛЯНЕ ВІДРОДЖЕННЯ','The Executed Renaissance · 1920–1937',1000,148,'#151515')),roughness:.8,emissive:0x5a3a18,emissiveIntensity:.2})),B0+.18,3.95,zc,root);board.rotation.y=Math.PI/2;mark(board,memorialCard)}
      // The candle, on a small shelf on the back wall between the two, with a faint glow on the wall behind it (drawn: no light).
      const candle=add(own(new THREE.CylinderGeometry(.045,.05,.26,12)),own(new THREE.MeshStandardMaterial({color:0xefe4c8,roughness:.6})),B.cx,1.61,BS-.34,root);mark(candle,memorialCard);
      const flame=add(own(new THREE.ConeGeometry(.028,.09,10)),own(new THREE.MeshStandardMaterial({color:0xffc060,emissive:0xff9a30,emissiveIntensity:2.2,transparent:true,opacity:.92})),B.cx,1.79,BS-.34,root);
      {const ledge=box(.7,.06,.32,MAT.darkWood,B.cx,1.45,BS-.31);mark(ledge,memorialCard);box(.06,.22,.06,MAT.darkWood,B.cx,1.31,BS-.2);
        const halo=own(canvasTexture((c,W,H)=>{const g=c.createRadialGradient(W/2,H/2,0,W/2,H/2,W/2);g.addColorStop(0,'rgba(255,190,110,.55)');g.addColorStop(.4,'rgba(255,160,80,.18)');g.addColorStop(1,'rgba(255,150,70,0)');c.fillStyle=g;c.fillRect(0,0,W,H)},128,128));
        const glow=add(own(new THREE.PlaneGeometry(1.3,1.3)),own(new THREE.MeshBasicMaterial({map:halo,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})),B.cx,1.85,BS-.16,root);glow.rotation.y=Math.PI;
        room.ticks.push(t=>{const k=1+Math.sin(t*9.1)*.08+Math.sin(t*23.7)*.05;flame.scale.set(1/k,k,1/k);flame.position.x=B.cx+Math.sin(t*5.3)*.004;glow.scale.setScalar(.96+(k-1)*.5)})}
      // A plain bench facing the candle: one of the library's seats, opening one of the Executed Renaissance's books.
      {const g=new THREE.Group();g.position.set(B.cx,0,S+1.75);root.add(g);
        const seat=box(1.8,.08,.42,MAT.darkWood,0,.46,0,g);for(const [lx,lz] of [[-.8,-.15],[.8,-.15],[-.8,.15],[.8,.15]])box(.07,.42,.07,MAT.darkWood,lx,.21,lz,g);
        block(B.cx,S+1.75,1.9,.55);const ids=held.map(book=>book.id);
        if(registerSeat&&ids.length){registerSeat([seat],g,new THREE.Vector3(0,1.28,.02),Math.PI,{title:'Лава · A bench',author:'Посидьте біля свічки й почитайте одного з письменників Розстріляного відродження. (Sit by the candle and read one of the writers of the Executed Renaissance.)',bookIds:ids,wingRoom:'ukrainian'});room.ours.push(seat)}}
      // The Unwritten, on the bay's east wall at eye level: its plaque, and two shelves with fifteen blank spines on the
      // upper one and the rest of the shelves left empty, for the books Ukraine's writers killed by Russia since 2014 did
      // not live to write (more than three hundred: the empty shelf says so without a number).
      {const n=15,len=2.2,zc=BS-.25-len/2,sx=B1-.42;
        box(.05,1.3,len,MAT.darkWood,B1-.24,1.15,zc);for(const y of [.72,1.32])box(.3,.04,len,MAT.darkWood,sx,y,zc);for(const e of [-1,1])box(.3,1.3,.05,MAT.darkWood,sx,1.15,zc+e*len/2);block(sx,zc,.6,len+.1);
        const spine=own(new THREE.BoxGeometry(.22,1,.07)),spines=new THREE.InstancedMesh(spine,own(new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9})),n),m=new THREE.Matrix4(),tint=new THREE.Color();
        // The mesh stands where the spines do (its instances are placed from there): the game looks for things to pick by
        // each object's own position, and one left at the origin would never be found.
        const run=(n-1)*.08,s0=zc-len/2+.12+run/2;
        spines.position.set(sx,1.34,s0);
        for(let i=0;i<n;i++){const h=.3+((i*7)%5)*.022;m.makeScale(1,h,1);m.setPosition(0,h/2,-run/2+i*.08);spines.setMatrixAt(i,m);spines.setColorAt?.(i,tint.setHex([0x15100c,0x1c1611,0x120e0b,0x19130f,0x17110d][(i*3)%5]))}
        root.add(spines);own(spines);
        const tag=add(own(new THREE.PlaneGeometry(1.1,.42)),own(new THREE.MeshStandardMaterial({map:own(plaque('НЕДОПИСАНІ','The Unwritten · since 2014',520,200,'#151515')),roughness:.8,emissive:0x5a3a18,emissiveIntensity:.2})),B1-.16,1.95,S+.95,root);
        // The spines and the plaque are one memorial: either opens its card, with the link to the report.
        const link={type:'intl-link',title:UNWRITTEN.title,author:`${UNWRITTEN.spines} ${UNWRITTEN.card}`,url:UNWRITTEN.url,kicker:'УКРАЇНСЬКА ЧИТАЛЬНЯ · THE UKRAINIAN READING ROOM',label:'Read Chytomo’s report',action:'READ'};
        tag.rotation.y=-Math.PI/2;mark(tag,link);mark(spines,{...link})}
      // The chronicle frieze (HISTORY): thirteen painted panels in a band along the top of the south wall, over the door,
      // the bay's lintel and the cases, between two embroidered borders. One texture for all of them and one material, so
      // the batcher can draw them together; each panel is its own mesh (its own part of the texture) with its own card.
      {const n=HISTORY.length,PW=300,PH=188,len=w-.8,pitch=len/n,fy=5.25,fh=1,fw=pitch-.12;
        const atlas=own(canvasTexture((c,W,H)=>{c.fillStyle='#1a120c';c.fillRect(0,0,W,H);
          const grounds=['#1f3a6b','#6b2a1f','#2f4f2a'];
          HISTORY.forEach((h,i)=>{const x0=i*PW,ground=grounds[i%3];c.save();c.translate(x0,0);
            c.fillStyle=ground;c.fillRect(4,4,PW-8,PH-8);c.strokeStyle='#d9b048';c.lineWidth=3;c.strokeRect(9,9,PW-18,PH-18);
            c.save();c.translate(PW/2,58);c.scale(.9,.9);drawHistory(c,h.kind);c.restore();
            c.textAlign='center';c.fillStyle='#f3e6c0';c.font='bold 26px Georgia';c.fillText(h.years,PW/2,134);
            let size=24;c.font=`${size}px Georgia`;while(c.measureText(h.name).width>PW-24&&size>12){size--;c.font=`${size}px Georgia`}
            c.fillStyle='#e8c860';c.fillText(h.name,PW/2,166);c.restore()})},n*PW,PH));
        const mat=own(new THREE.MeshStandardMaterial({map:atlas,roughness:.8,emissive:0xffffff,emissiveMap:atlas,emissiveIntensity:.28}));
        HISTORY.forEach((h,i)=>{const geo=own(new THREE.PlaneGeometry(fw,fh)),uv=geo.attributes.uv;
          for(let k=0;k<uv.count;k++)uv.setX(k,(i+uv.getX(k))/n);
          const x=cx+len/2-(i+.5)*pitch,panel=add(geo,mat,x,fy,S-.16,root);panel.rotation.y=Math.PI;
          // High on the wall, so a panel is read from farther than most things (game.js's focus honours `reach`).
          mark(panel,{type:h.doc?'intl-history':'intl-card',reach:7.4,index:i,title:`${h.name} · ${h.years}`,author:h.card,action:h.doc?'LOOK CLOSELY':'READ'})});
        // The embroidered borders above and below, as a rushnyk.
        const band=own(canvasTexture((c,W,H)=>stitchMotif(c,W,H),512,64));band.wrapS=THREE.RepeatWrapping;band.repeat.set(24,1);
        const linen=own(new THREE.MeshStandardMaterial({map:band,roughness:.9}));
        for(const y of [fy+fh/2+.1,fy-fh/2-.1]){const b=add(own(new THREE.PlaneGeometry(len+.2,.16)),linen,cx,y,S-.165,root);b.rotation.y=Math.PI}}

      // Україна англійською (Ukraine in English): a small case on the south wall, west of the door, of Ukrainian books in
      // English translation and English books about them (the shelf ukrainian-english in data/new-books.js). Each one
      // in the reader links to its Ukrainian original on the racks, and the original back to it (TRANSLATIONS).
      {const ex=cx-3.6,held=shelf('ukrainian-english').slice(0,6);
        box(3.5,2.3,.06,MAT.darkWood,ex,2.2,S-.2);box(3.7,.14,.46,MAT.darkWood,ex,3.35,S-.36);
        for(let i=0;i<=3;i++)box(.07,2.3,.4,MAT.darkWood,ex-1.7+i*1.133,2.2,S-.38);
        for(let row=0;row<2;row++)box(3.4,.05,.36,MAT.darkWood,ex,1.1+row*1.12,S-.36);block(ex,S-.4,3.7,.8);
        held.forEach((book,i)=>{const mesh=placeBook(book,{x:ex-1.133+(i%3)*1.133,y:1.62+Math.floor(i/3)*1.12,z:S-.42,yaw:Math.PI});mesh.userData.wingRoom='ukrainian-english'});
        const card={type:'intl-card',title:'Україна англійською',author:ENGLISH_SHELF,action:'READ'};
        const sign=add(own(new THREE.PlaneGeometry(3.1,.5)),own(new THREE.MeshStandardMaterial({map:own(plaque('УКРАЇНА АНГЛІЙСЬКОЮ','Ukraine in English',900,145,'#1f3a6b')),roughness:.8,emissive:0x5a3a18,emissiveIntensity:.2})),ex,3.75,S-.18,root);
        sign.rotation.y=Math.PI;mark(sign,card)}

      // Shevchenko's boot under his drawing of Raim, beside a small trunk; the little book on the trunk once it is found.
      const bx=EX-.55,bz=AZ+4.5,leather=own(new THREE.MeshStandardMaterial({color:0x1d1611,roughness:.55}));
      const shaft=add(own(new THREE.CylinderGeometry(.085,.075,.46,14,1,true)),leather,bx,.31,bz,root),foot=add(own(new THREE.BoxGeometry(.13,.1,.3)),leather,bx,.05,bz+.08,root);
      const heel=add(own(new THREE.BoxGeometry(.12,.04,.08)),own(new THREE.MeshStandardMaterial({color:0x3a2a1a,roughness:.7})),bx,.02,bz-.06,root);
      const trunk=box(.5,.46,.8,MAT.wood,bx,.23,AZ+3.55);box(.52,.04,.82,MAT.darkWood,bx,.47,AZ+3.55);block(bx,AZ+4,.9,1.7);
      const bootCard=()=>bootFound()?{type:'intl-card',title:'Солдатський чобіт',author:'Порожній. Те, що Шевченко ховав за халявою, тепер лежить на скрині поруч. (Empty now: what Shevchenko hid in it lies on the trunk beside it.)',action:'READ'}
        :{type:'intl-boot',title:'Солдатський чобіт',author:'Старий солдатський чобіт. За халявою щось є. (An old soldier’s boot. Something is tucked inside the top of it.)',action:'LOOK'};
      for(const part of [shaft,foot,heel])mark(part,bootCard());
      const showBook=()=>{const book=byTitle(def.boot);if(!book||room.bootBook)return;const mesh=placeBook(book,{x:bx,y:.5,z:AZ+3.55,yaw:-Math.PI/2});mesh.scale.set(.42,.42,1);mesh.rotation.x=-Math.PI/2;mesh.userData.home.quaternion.copy(mesh.quaternion);room.bootBook=mesh};
      room.bootParts=[shaft,foot,heel];room.showBootBook=showBook;room.bootCard=bootCard;
      if(bootFound())showBook();

      // At the east end of the north racks' middle tier, past the last book, one thin volume stands pushed in crooked.
      // Pulled, it tips out, and carved into the back of the shelf behind it is «Слава Україні!». Found once, kept.
      {const vx=cx+w/2-1.17,vz=cz-d/2+.4,vy=2.56;
        const spineMap=own(canvasTexture((c,W,H)=>{c.fillStyle='#1f3a6b';c.fillRect(0,0,W,H);c.fillStyle='#d9b048';for(const y of [H*.08,H*.13,H*.87,H*.92])c.fillRect(0,y,W,H*.018);
          c.fillStyle='#e8c860';c.fillRect(W*.2,H*.45,W*.6,H*.1)},32,256));
        const volume=add(own(new THREE.BoxGeometry(.05,.62,.34)),own(new THREE.MeshStandardMaterial({map:spineMap,roughness:.7})),vx,vy,vz,root);
        const carving=own(canvasTexture((c,W,H)=>{c.fillStyle='#120b06';c.fillRect(0,0,W,H);c.textAlign='center';c.textBaseline='middle';c.font=`bold ${Math.round(H*.56)}px Georgia`;
          c.fillStyle='rgba(0,0,0,.6)';c.fillText('Слава Україні!',W/2+2,H/2+2);c.fillStyle='#e2bf5c';c.fillText('Слава Україні!',W/2,H/2)},512,96));
        const words=add(own(new THREE.PlaneGeometry(.5,.11)),own(new THREE.MeshStandardMaterial({map:carving,roughness:.8,emissive:0xffffff,emissiveMap:carving,emissiveIntensity:.45})),vx-.12,vy+.08,cz-d/2+.24,root);
        const tilted=()=>{volume.rotation.set(0,0,-.34);volume.position.set(vx+.08,vy-.02,vz+.16);words.visible=true};
        const crooked={type:'intl-slava',title:'Книжка, поставлена криво',author:'Тонкий томик у синій оправі стоїть трохи криво, наче його поспіхом засунули назад. (A thin blue volume pushed in crooked, as if put back in a hurry.)',action:'PULL'};
        const found={type:'intl-card',title:'Слава Україні!',author:'Хтось вирізав на задній стінці полиці: «Слава Україні!» Відповідь знає кожен: «Героям слава!» (Someone has carved into the back of the shelf: “Glory to Ukraine!” Everyone knows the answer: “Glory to the heroes!”)',action:'READ'};
        volume.rotation.set(0,0,-.06);words.visible=false;mark(volume,crooked);mark(words,found);
        room.revealSlava=()=>{tilted();volume.userData=found};if(slavaFound())room.revealSlava()}

      // The children's room, Дитяча кімната, through the arch in this room's east wall (ARCH): pale yellow walls over a
      // painted dado, a sunburst rug, a warm lamp of its own that shows through the arch, and a low bench of cushions.
      const K=def.annex,KX=cx+w/2,KW=K.cx-K.w/2,KE=K.cx+K.w/2,KN=K.cz-K.d/2,KS=K.cz+K.d/2;
      {const yellow=own(new THREE.MeshStandardMaterial({color:0xf3e2ab,roughness:.95}));
        box(K.w,.3,K.d,MAT.wood,K.cx,-.15,K.cz);box(K.w,.2,K.d,own(new THREE.MeshStandardMaterial({color:0xf8eed2,roughness:1})),K.cx,K.h+.1,K.cz);
        box(K.w,K.h,.3,yellow,K.cx,K.h/2,KN);box(K.w,K.h,.3,yellow,K.cx,K.h/2,KS);box(.3,K.h,K.d,yellow,KE,K.h/2,K.cz);
        // Its west wall is this room's east wall, arch and all: painted yellow on the children's side either side of the
        // arch and over it, as the room's other walls are.
        {const L=K.d/2-ARCH.half;for(const sg of [-1,1]){const p=add(own(new THREE.PlaneGeometry(L,K.h)),yellow,KX+.16,K.h/2,K.cz+sg*(ARCH.half+L/2),root);p.rotation.y=Math.PI/2}
          const top=add(own(new THREE.PlaneGeometry(ARCH.half*2,K.h-ARCH.h)),yellow,KX+.16,ARCH.h+(K.h-ARCH.h)/2,K.cz,root);top.rotation.y=Math.PI/2}
        const band=own(canvasTexture((c,W,H)=>{c.fillStyle='#1f4f9a';c.fillRect(0,0,W,H);c.fillStyle='#f2c230';c.fillRect(0,H*.78,W,H*.22);
          for(let x=16;x<W;x+=64){c.fillStyle='#f2c230';c.beginPath();c.arc(x,H*.42,11,0,7);c.fill();c.fillStyle='#c62a1f';c.beginPath();c.arc(x+32,H*.42,8,0,7);c.fill();c.fillStyle='#3f7a33';c.beginPath();c.ellipse(x+16,H*.42,10,4,.6,0,7);c.fill()}},256,64));
        band.wrapS=THREE.RepeatWrapping;
        for(const [x,z,bw,bd,len] of [[K.cx,KN+.17,K.w-.4,.05,K.w],[K.cx,KS-.17,K.w-.4,.05,K.w],[KE-.17,K.cz,.05,K.d-.4,K.d]]){const t=own(band.clone());t.repeat.set(Math.round(len/1.2),1);box(bw,.9,bd,own(new THREE.MeshStandardMaterial({map:t,roughness:.7})),x,.45,z);box(bw,.06,bd+.05,MAT.darkWood,x,.93,z)}
        const sun=own(canvasTexture((c,W,H)=>{c.fillStyle='#1f4f9a';c.fillRect(0,0,W,H);c.translate(W/2,H/2);for(let k=0;k<24;k++){c.rotate(Math.PI/12);c.fillStyle=k%2?'#f2c230':'#e8a21a';c.beginPath();c.moveTo(0,W*.18);c.lineTo(W*.04,W*.47);c.lineTo(-W*.04,W*.47);c.fill()}
          c.fillStyle='#f2c230';c.beginPath();c.arc(0,0,W*.2,0,7);c.fill()},256,256));
        const rug=add(own(new THREE.CircleGeometry(2.6,40)),own(new THREE.MeshStandardMaterial({map:sun,roughness:.95})),K.cx+3.4,.014,K.cz+.6,root);rug.rotation.x=-Math.PI/2;
        // The lamp: a paper sun hung from the ceiling. Its light is the wing's second lamp, which comes here from the
        // reading table whenever the Ukrainian room is lit (placeLamps), warm enough to show through the arch.
        add(own(new THREE.SphereGeometry(.32,16,12)),own(new THREE.MeshStandardMaterial({color:0xffe08a,emissive:0xffc040,emissiveIntensity:1.4,roughness:.6})),K.cx,K.h-.55,K.cz,root);
        // Over the arch on the reading room's side, and inside on the north wall, the room's name.
        const welcome={type:'intl-card',title:'Дитяча кімната',author:'Кімната для дітей: казки для найменших, повісті для старших, рукавичка, у яку можна покликати звірів, і шість захованих літер. А ще кажуть, що десь тут котиться горошина. (The Children’s Room: tales for the youngest, stories for older readers, a mitten to call the animals to, and six hidden letters. They say a pea is rolling about in here somewhere, too.)',action:'READ'};
        const name=own(plaque('ДИТЯЧА КІМНАТА','The Children’s Room',900,170,'#1f4f9a'));
        const over=add(own(new THREE.PlaneGeometry(3.4,.64)),own(new THREE.MeshStandardMaterial({map:name,roughness:.8,emissive:0xffffff,emissiveMap:name,emissiveIntensity:.35})),EX-.06,ARCH.h+1.06,AZ,root);over.rotation.y=-Math.PI/2;mark(over,welcome);
        const inside=add(own(new THREE.PlaneGeometry(3.4,.64)),own(new THREE.MeshStandardMaterial({map:name,roughness:.8,emissive:0xffffff,emissiveMap:name,emissiveIntensity:.25})),K.cx,4.6,KN+.17,root);mark(inside,welcome);
        // The arch's painted surround, on both faces: a vine of flowers and kalyna up the jambs and over the top.
        const vine=own(canvasTexture((c,W,H)=>{c.fillStyle='#f2e8cf';c.fillRect(0,0,W,H);c.strokeStyle='#2f5d2a';c.lineWidth=7;c.beginPath();for(let y=0;y<=H;y+=8)c.lineTo(W/2+Math.sin(y/26)*W*.22,y);c.stroke();
          for(let y=30;y<H;y+=82){const x=W/2+Math.sin(y/26)*W*.22;c.fillStyle='#3f7a33';c.beginPath();c.ellipse(x+18,y-10,16,6,.7,0,7);c.fill();c.beginPath();c.ellipse(x-18,y+14,16,6,-.7,0,7);c.fill();
            c.fillStyle=(y/82|0)%2?'#c62a1f':'#1f4f9a';for(let k=0;k<6;k++){c.beginPath();c.arc(x+Math.cos(k)*13,y+40+Math.sin(k)*13,9,0,7);c.fill()}c.fillStyle='#f4c430';c.beginPath();c.arc(x,y+40,7,0,7);c.fill()}
          c.strokeStyle='#7a1a12';c.lineWidth=5;c.strokeRect(3,3,W-6,H-6)},96,512));
        const vineMat=own(new THREE.MeshStandardMaterial({map:vine,roughness:.8,side:THREE.DoubleSide}));
        for(const face of [-1,1])for(const sgn of [-1,1]){const j=add(own(new THREE.PlaneGeometry(.36,ARCH.h)),vineMat,KX+face*.17,ARCH.h/2,AZ+sgn*(ARCH.half+.18),root);j.rotation.y=-Math.PI/2}
        for(const face of [-1,1]){const t=add(own(new THREE.PlaneGeometry(.36,ARCH.half*2+.72)),vineMat,KX+face*.17,ARCH.h+.18,AZ,root);t.rotation.set(0,-Math.PI/2,Math.PI/2)}
        // The bench of cushions along the east wall: two seats, each opening one of the room's books.
        const cushionCols=[0xc62a1f,0x1f4f9a,0xf2c230,0x3f7a33],bench=own(new THREE.MeshStandardMaterial({color:0x6b4a2a,roughness:.7}));
        box(.6,.36,4.4,bench,KE-.5,.18,K.cz+.6);block(KE-.5,K.cz+.6,.8,4.6);
        const kidIds=()=>room.books.filter(m=>m.userData.childrenRoom).map(m=>m.userData.book.id);
        [-1,1].forEach((sgn,i)=>{const g=new THREE.Group();g.position.set(KE-.5,0,K.cz+.6+sgn*1.1);root.add(g);
          const seat=box(.58,.16,1.8,own(new THREE.MeshStandardMaterial({color:cushionCols[i],roughness:.95})),0,.44,0,g),back=box(.16,.62,1.8,own(new THREE.MeshStandardMaterial({color:cushionCols[i+2],roughness:.95})),.24,.78,0,g);
          if(registerSeat){const data=registerSeat([seat,back],g,new THREE.Vector3(-.05,1.1,0),Math.PI/2,{title:'Лавка з подушками · A cushioned bench',author:'Сядь і почитай одну з дитячих книжок. (Sit and read one of the children’s books.)',bookIds:[],wingRoom:'ukrainian'});
            if(data)Object.defineProperty(data,'bookIds',{get:kidIds,configurable:true});room.ours.push(seat,back)}});
        // A small yellow door in its south wall, the other side of the lobby's: the way back to the International Wing.
        const out={type:'intl-children-out',title:'The International Wing',author:'Назад до Міжнародного крила. (Back to the International Wing.)',action:'RETURN'};
        if(!doorKit?.hang(root,{data:out,mark,x:K.cx+3,z:KS-.2,yaw:Math.PI,own,...CHILD_DOOR,label:'МІЖНАРОДНЕ КРИЛО'}))mark(box(1.05,2.1,.14,own(new THREE.MeshStandardMaterial({color:CHILD_DOOR.color,roughness:.7})),K.cx+3,1.05,KS-.2),out);
        block(K.cx+3,KS-.4,1.6,.6)}

      // Two letters of Heorhiy Narbut's Ukrainian alphabet, framed either side of the arch on the children's room's side:
      // «З» (Зіма, зірки, заєць: winter, stars, a hare) and «И» (Ива, іграшки: a willow, toys). Narbut's «А» was looked at
      // and left out (its figure is a caricature).
      picture('kids-narbut-z',KW+.2,2.55,K.cz-4,Math.PI/2,1.03,1.5,['Георгій Нарбут. «Українська абетка», літера З, 1919','«Зіма, зірки, заєць»: зимова ніч, сніг на старому дереві, зорі над дерев’яною церквою й заєць на снігу. Нарбут малював свою абетку в Києві. (Heorhiy Narbut’s Ukrainian Alphabet, the letter З, 1919: winter, stars and a hare.)']);
      picture('kids-narbut-y',KW+.2,2.55,K.cz+4,Math.PI/2,1.03,1.46,['Георгій Нарбут. «Українська абетка», літера И','«Ива, іграшки»: купа іграшок під вербами — ляльки, ведмедик, коник, м’ячик. (Heorhiy Narbut’s Ukrainian Alphabet, the letter И: a willow, and toys.)']);

      // A window in the children's room's east wall, over the bench: one painted view that glows a little (no light of its
      // own), and follows the season. November to February, a snowy evening: children sledging, a snowman by a lit хата,
      // and a red mitten dropped at the edge of the wood. The rest of the year, a summer evening: sunflowers, a stork on its
      // nest, a cherry tree, and children flying a kite. (?winter or ?summer shows either.)
      {const month=today().getMonth(),winter=askedFor('winter')||!askedFor('summer')&&(month>=10||month<=1);
        const ww=3.6,wh=2,wy=2.75,wz=K.cz+.6,WX=KE-.16;
        const view=own(canvasTexture((c,W,H)=>{const rand=(()=>{let k=11;return()=>{k=(k*16807)%2147483647;return k/2147483647}})();
          const kid=(x,y,s,coat,hat)=>{c.fillStyle=coat;c.beginPath();c.moveTo(x-s*.35,y);c.lineTo(x+s*.35,y);c.lineTo(x+s*.22,y-s*.9);c.lineTo(x-s*.22,y-s*.9);c.fill();
            c.fillStyle='#f1d3b3';c.beginPath();c.arc(x,y-s*1.12,s*.24,0,7);c.fill();c.fillStyle=hat;c.beginPath();c.arc(x,y-s*1.2,s*.25,Math.PI,0);c.fill();
            c.fillStyle='#2a1c12';c.fillRect(x-s*.28,y,s*.16,s*.3);c.fillRect(x+s*.12,y,s*.16,s*.3)};
          const hata=(x,y,w,h,roof,lamp)=>{c.fillStyle='#f4f1ea';c.fillRect(x,y-h,w,h);c.fillStyle=roof;c.beginPath();c.moveTo(x-w*.12,y-h+4);c.lineTo(x+w*.2,y-h*1.75);c.lineTo(x+w*.8,y-h*1.75);c.lineTo(x+w*1.12,y-h+4);c.fill();
            c.fillStyle=lamp;c.fillRect(x+w*.18,y-h*.68,w*.2,h*.32);c.fillRect(x+w*.62,y-h*.68,w*.2,h*.32);c.fillStyle='#5a3a1a';c.fillRect(x+w*.27,y-h*.68,3,h*.32);c.fillRect(x+w*.71,y-h*.68,3,h*.32);c.fillStyle='#7a4a24';c.fillRect(x+w*.43,y-h*.6,w*.14,h*.6)};
          if(winter){
            const sky=c.createLinearGradient(0,0,0,H*.7);sky.addColorStop(0,'#1b2c5c');sky.addColorStop(1,'#5a6fa8');c.fillStyle=sky;c.fillRect(0,0,W,H);
            for(let i=0;i<160;i++){c.fillStyle=`rgba(255,255,240,${.4+rand()*.6})`;c.fillRect(rand()*W,rand()*H*.45,2,2)}
            c.fillStyle='#fff6d8';c.beginPath();c.arc(W*.82,H*.16,W*.045,0,7);c.fill();
            // The far wood, the hill, the snowfield.
            c.fillStyle='#1d3a2c';for(let x=0;x<W;x+=W*.03){const h=H*(.1+rand()*.08);c.beginPath();c.moveTo(x,H*.56);c.lineTo(x+W*.018,H*.56-h);c.lineTo(x+W*.036,H*.56);c.fill()}
            c.fillStyle='#f5f8ff';c.beginPath();c.moveTo(0,H*.6);c.quadraticCurveTo(W*.25,H*.3,W*.55,H*.62);c.lineTo(W,H*.58);c.lineTo(W,H);c.lineTo(0,H);c.fill();
            c.fillStyle='#e2e9f6';c.beginPath();c.moveTo(0,H*.8);c.quadraticCurveTo(W*.5,H*.7,W,H*.82);c.lineTo(W,H);c.lineTo(0,H);c.fill();
            hata(W*.62,H*.66,W*.16,H*.12,'#e8eef8','#ffcf6a');
            // A snowman, with a carrot nose and a bucket hat.
            const sx=W*.86,sy=H*.78;c.fillStyle='#ffffff';c.strokeStyle='#9fb3d6';c.lineWidth=4;for(const [r,dy] of [[.045,0],[.033,-.065],[.024,-.115]]){c.beginPath();c.arc(sx,sy+dy*H*1.6,W*r,0,7);c.stroke();c.fill()}
            c.fillStyle='#e8762a';c.beginPath();c.moveTo(sx,sy-H*.184);c.lineTo(sx+W*.03,sy-H*.18);c.lineTo(sx,sy-H*.176);c.fill();c.fillStyle='#3a5a9a';c.fillRect(sx-W*.016,sy-H*.24,W*.032,H*.03);
            c.fillStyle='#111';for(const dx of [-.008,.008]){c.beginPath();c.arc(sx+W*dx,sy-H*.195,3,0,7);c.fill()}
            // Children sledging down the hill, and two more at the top.
            c.save();c.translate(W*.36,H*.5);c.rotate(.32);c.fillStyle='#8a4a22';c.fillRect(-W*.04,0,W*.08,H*.012);kid(-W*.012,0,H*.07,'#c62a1f','#f2c230');kid(W*.022,0,H*.06,'#1f4f9a','#c62a1f');c.restore();
            kid(W*.2,H*.38,H*.07,'#2f6d2a','#c62a1f');kid(W*.24,H*.385,H*.06,'#f2c230','#1f4f9a');
            // The red mitten, dropped in the snow at the edge of the wood.
            c.fillStyle='#b3202a';c.beginPath();c.ellipse(W*.1,H*.63,W*.02,H*.022,.3,0,7);c.fill();c.beginPath();c.ellipse(W*.118,H*.62,W*.007,H*.012,.9,0,7);c.fill();
            for(let i=0;i<220;i++){c.fillStyle='rgba(255,255,255,.85)';c.beginPath();c.arc(rand()*W,rand()*H,1+rand()*2.2,0,7);c.fill()}
          }else{
            const sky=c.createLinearGradient(0,0,0,H*.65);sky.addColorStop(0,'#4f7fc8');sky.addColorStop(.6,'#f2b77a');sky.addColorStop(1,'#f7d590');c.fillStyle=sky;c.fillRect(0,0,W,H);
            c.fillStyle='#ffe9a8';c.beginPath();c.arc(W*.2,H*.5,W*.06,0,7);c.fill();
            for(const [x,y] of [[.6,.12],[.75,.2],[.4,.08]]){c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.ellipse(W*x,H*y,W*.07,H*.03,0,0,7);c.fill()}
            c.fillStyle='#4f7a3a';c.beginPath();c.moveTo(0,H*.58);c.quadraticCurveTo(W*.5,H*.5,W,H*.6);c.lineTo(W,H);c.lineTo(0,H);c.fill();
            // The sunflower field, row behind row.
            for(let row=0;row<4;row++){const y=H*(.62+row*.09),r=W*(.008+row*.006);for(let x=r;x<W*.58;x+=r*3.2){c.strokeStyle='#3f6a2a';c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x,y+r*2);c.stroke();
              c.fillStyle='#f2b81c';c.beginPath();c.arc(x,y,r,0,7);c.fill();c.fillStyle='#5a3a12';c.beginPath();c.arc(x,y,r*.45,0,7);c.fill()}}
            hata(W*.66,H*.66,W*.17,H*.13,'#9a7a3a','#ffd88a');
            // A cherry tree by the house, and a stork on its nest on a pole.
            c.fillStyle='#4a3020';c.fillRect(W*.88,H*.56,6,H*.12);c.fillStyle='#3f7a33';c.beginPath();c.arc(W*.885,H*.53,W*.05,0,7);c.fill();c.fillStyle='#c0141c';for(let i=0;i<24;i++){c.beginPath();c.arc(W*.885+(rand()-.5)*W*.08,H*.53+(rand()-.5)*H*.08,3,0,7);c.fill()}
            const kx=W*.6;c.fillStyle='#3a2a1a';c.fillRect(kx-3,H*.3,6,H*.3);c.fillStyle='#6a4a2a';c.beginPath();c.ellipse(kx,H*.3,W*.025,H*.014,0,0,7);c.fill();
            c.fillStyle='#f4f4f0';c.beginPath();c.ellipse(kx,H*.27,W*.01,H*.025,.2,0,7);c.fill();c.fillStyle='#111';c.beginPath();c.ellipse(kx+W*.005,H*.28,W*.006,H*.012,.3,0,7);c.fill();c.strokeStyle='#d0542a';c.lineWidth=3;c.beginPath();c.moveTo(kx+W*.004,H*.248);c.lineTo(kx+W*.02,H*.254);c.stroke();
            // Children flying a kite from the meadow.
            kid(W*.74,H*.86,H*.08,'#1f4f9a','#f2c230');kid(W*.79,H*.87,H*.07,'#c62a1f','#3f7a33');
            const ktx=W*.9,kty=H*.18;c.strokeStyle='rgba(60,40,20,.7)';c.lineWidth=1.5;c.beginPath();c.moveTo(W*.745,H*.76);c.quadraticCurveTo(W*.86,H*.5,ktx,kty+H*.05);c.stroke();
            c.fillStyle='#f2c230';c.beginPath();c.moveTo(ktx,kty-H*.05);c.lineTo(ktx+W*.025,kty);c.lineTo(ktx,kty+H*.05);c.lineTo(ktx-W*.025,kty);c.fill();c.fillStyle='#1f4f9a';c.beginPath();c.moveTo(ktx,kty-H*.05);c.lineTo(ktx+W*.025,kty);c.lineTo(ktx,kty);c.fill();c.beginPath();c.moveTo(ktx,kty+H*.05);c.lineTo(ktx-W*.025,kty);c.lineTo(ktx,kty);c.fill();
          }},1536,854));
        const pane=add(own(new THREE.PlaneGeometry(ww,wh)),own(new THREE.MeshStandardMaterial({map:view,emissive:0xffffff,emissiveMap:view,emissiveIntensity:.45,roughness:.3})),WX,wy,wz,root);pane.rotation.y=-Math.PI/2;
        const frame=own(new THREE.MeshStandardMaterial({color:0xf6f2e6,roughness:.6}));
        for(const [fh,fw,y,z] of [[.14,ww+.3,wy+wh/2+.07,wz],[.1,ww+.3,wy-wh/2-.05,wz],[wh,.14,wy,wz-ww/2-.07],[wh,.14,wy,wz+ww/2+.07],[wh,.06,wy,wz],[.06,ww,wy+wh/6,wz]])box(.1,fh,fw,frame,WX-.04,y,z);
        box(.34,.07,ww+.5,frame,WX-.17,wy-wh/2-.12,wz);
        mark(pane,{type:'intl-card',title:'Вікно · A window',author:winter
          ?'За вікном зимовий вечір: діти катаються на санчатах з горба, біля хати стоїть сніговик, а на узліссі хтось загубив червону рукавичку. (Outside, a winter evening: children sledging down the hill, a snowman by the house, and at the edge of the wood someone has dropped a red mitten.)'
          :'За вікном літній вечір: соняшники в полі, лелека на гнізді, вишня біля хати, а діти пускають повітряного змія. (Outside, a summer evening: sunflowers in the field, a stork on its nest, a cherry tree by the house, and children flying a kite.)',action:'LOOK',season:winter?'winter':'summer'})}

      // The slide: red steps up from the west between yellow rails, a little blue platform, and a yellow chute down to the
      // east. Climb the steps; at the top, the slide (or anything on it) sends the reader down the chute.
      {const red=own(new THREE.MeshStandardMaterial({color:0xc62a1f,roughness:.6})),yellow=own(new THREE.MeshStandardMaterial({color:0xf2c230,roughness:.35,metalness:.1})),blue=own(new THREE.MeshStandardMaterial({color:0x1f4f9a,roughness:.6}));
        const card={type:'intl-slide',title:'Гірка · The slide',author:'Нагору сходами, а вниз — з гірки! (Up the steps, and down the slide!)',action:'SLIDE DOWN'};
        const parts=[];
        for(let i=0;i<SLIDE.steps;i++){const top=(i+1)*SLIDE.rise;parts.push(box(SLIDE.step,.06,SLIDE.half*2,red,SLIDE.x0+(i+.5)*SLIDE.step,top-.03,SLIDE.z))}
        parts.push(box(SLIDE.deck,.1,SLIDE.half*2+.1,blue,SLIDE.xDeck+SLIDE.deck/2,SLIDE.top-.05,SLIDE.z));
        for(const sz of [-1,1]){const z=SLIDE.z+sz*(SLIDE.half+.05);
          const rail=box(Math.hypot(SLIDE.xDeck-SLIDE.x0,SLIDE.top),.06,.06,yellow,(SLIDE.x0+SLIDE.xDeck)/2,SLIDE.top/2+.6,z);rail.rotation.z=Math.atan2(SLIDE.top,SLIDE.xDeck-SLIDE.x0);
          for(const x of [SLIDE.x0+.05,SLIDE.xDeck,SLIDE.xChute])box(.08,x===SLIDE.x0+.05?.7:SLIDE.top+.7,.08,blue,x,(x===SLIDE.x0+.05?.7:SLIDE.top+.7)/2,z);
          box(SLIDE.deck,.06,.06,yellow,SLIDE.xDeck+SLIDE.deck/2,SLIDE.top+.65,z);
          const side=box(Math.hypot(SLIDE.chute,SLIDE.top),.22,.05,red,(SLIDE.xChute+SLIDE.xEnd)/2,SLIDE.top/2+.08,z);side.rotation.z=-Math.atan2(SLIDE.top,SLIDE.chute);parts.push(side)}
        const chute=box(Math.hypot(SLIDE.chute,SLIDE.top),.06,SLIDE.half*2,yellow,(SLIDE.xChute+SLIDE.xEnd)/2,SLIDE.top/2,SLIDE.z);chute.rotation.z=-Math.atan2(SLIDE.top,SLIDE.chute);parts.push(chute);
        for(const part of parts)mark(part,card);
        // A ride down the chute: the reader is carried from the platform to the bottom in a little over a second.
        let ride=null;room.slide=()=>{const {x,z}=player.pos;if(ride)return true;
          if((slideHeight(x,z)??0)<SLIDE.top-.05){showNotice('Спершу нагору сходами! (Up the steps first!)',4);return false}
          ride={t:0};tone?.(784,0,.18,.05,'piano');tone?.(659,.12,.18,.05,'piano');tone?.(523,.24,.3,.05,'piano');return true};
        let last=null;room.ticks.push(t=>{const dt=last==null?0:Math.min(.1,t-last);last=t;if(!ride)return;ride.t+=dt;const k=Math.min(1,ride.t/1.2);
          player.pos.x=SLIDE.xChute-.05+(SLIDE.xEnd+.6-SLIDE.xChute)*k*k;player.pos.z=SLIDE.z;if(k>=1)ride=null})}

      // The kitten from the lullaby, «Котику сіренький»: a little grey cat who pads from place to place about the children's
      // room and, every so often, curls up asleep in her basket by the south wall. No light; a few meshes in one group.
      {const grey=own(new THREE.MeshStandardMaterial({color:0x8d8d93,roughness:.9})),pale=own(new THREE.MeshStandardMaterial({color:0xe9e6e0,roughness:.9})),pink=own(new THREE.MeshStandardMaterial({color:0xe8a0a8,roughness:.8})),dark=own(new THREE.MeshStandardMaterial({color:0x111111,roughness:.4}));
        const basket={x:K.cx+6,z:KS-2.1};
        const wicker=own(new THREE.MeshStandardMaterial({color:0xb08850,roughness:.95}));
        add(own(new THREE.CylinderGeometry(.36,.3,.18,18,1,true)),wicker,basket.x,.09,basket.z,root).material.side=THREE.DoubleSide;add(own(new THREE.CircleGeometry(.3,18)),own(new THREE.MeshStandardMaterial({color:0xc62a1f,roughness:.95})),basket.x,.03,basket.z,root).rotation.x=-Math.PI/2;
        block(basket.x,basket.z,.75,.75);
        const cat=new THREE.Group();root.add(cat);
        const body=add(own(new THREE.SphereGeometry(.13,14,10)),grey,0,.14,0,cat);body.scale.set(1,.85,1.5);
        const chest=add(own(new THREE.SphereGeometry(.07,10,8)),pale,0,.13,.15,cat);
        const head=new THREE.Group();head.position.set(0,.25,.2);cat.add(head);
        add(own(new THREE.SphereGeometry(.09,14,10)),grey,0,0,0,head);
        for(const sx of [-1,1]){const ear=add(own(new THREE.ConeGeometry(.035,.07,6)),grey,sx*.05,.08,-.01,head);ear.rotation.z=-sx*.25;add(own(new THREE.ConeGeometry(.02,.04,6)),pink,sx*.05,.075,.005,head).rotation.z=-sx*.25;
          add(own(new THREE.SphereGeometry(.014,8,6)),dark,sx*.035,.015,.08,head)}
        add(own(new THREE.SphereGeometry(.012,6,5)),pink,0,-.015,.09,head);
        const legs=[];for(const [lx,lz] of [[-.06,.12],[.06,.12],[-.06,-.12],[.06,-.12]])legs.push(add(own(new THREE.CylinderGeometry(.025,.025,.1,6)),grey,lx,.05,lz,cat));
        const tail=add(own(new THREE.CylinderGeometry(.018,.012,.28,6)),grey,0,.22,-.26,cat);tail.rotation.x=-.9;
        const awake={type:'intl-kitten',title:'Котик сіренький · The little grey kitten',author:`Котик із колискової, яку співають українським дітям: ${KITTEN}. (The kitten from the lullaby Ukrainian children are sung to sleep with.)`,action:'STROKE'};
        const asleep={type:'intl-kitten',title:'Котик спить · The kitten is asleep',author:`Котик спить у кошику. Тихенько! ${KITTEN}. (The kitten is asleep in her basket. Shh!)`,action:'LOOK'};
        const catParts=[body,chest,...head.children,...legs,tail];for(const part of catParts)mark(part,awake);
        // Her scratching post in the north-west corner, a rope-wound post on a base with a little platform, and a tin of
        // treats on a stool by her basket: shaken, it brings her at a run, three times in five minutes (as Clio's does).
        const post={x:KW+1.3,z:K.cz-5},rope=own(new THREE.MeshStandardMaterial({color:0xc9a66a,roughness:1})),carpet=own(new THREE.MeshStandardMaterial({color:0x1f4f9a,roughness:1}));
        const postParts=[box(.5,.06,.5,carpet,post.x,.03,post.z),add(own(new THREE.CylinderGeometry(.07,.07,.75,12)),rope,post.x,.43,post.z,root),box(.36,.05,.36,carpet,post.x,.83,post.z)];
        const postCard={type:'intl-card',title:'Кігтеточка · A scratching post',author:'Тут котик точить кігтики, щоб не дерти лавку з подушками. (The kitten sharpens her claws here, so as not to scratch the cushioned bench.)',action:'LOOK'};
        for(const part of postParts)mark(part,postCard);block(post.x,post.z,.6,.6);
        const tin={x:basket.x-.9,z:basket.z+.2};box(.34,.36,.34,own(new THREE.MeshStandardMaterial({color:0x6b4a2a,roughness:.7})),tin.x,.18,tin.z);
        const tinBody=add(own(new THREE.CylinderGeometry(.07,.07,.12,16)),own(new THREE.MeshStandardMaterial({color:0xc62a1f,roughness:.35,metalness:.4})),tin.x,.42,tin.z,root);
        add(own(new THREE.CylinderGeometry(.072,.072,.02,16)),MAT.brass,tin.x,.49,tin.z,root);block(tin.x,tin.z,.45,.45);
        mark(tinBody,{type:'intl-treats',title:'Ласощі для котика · Treats for the kitten',author:'Бляшанка з ласощами. Потруси — і котик прибіжить. (A tin of treats. Give it a shake and the kitten will come running.)',action:'SHAKE'});
        const spots=[[K.cx-1,K.cz-4.5],[post.x+.42,post.z],[K.cx+4.5,K.cz-3.6],[K.cx+4,K.cz+.4],[K.cx-.5,K.cz+2.6],[K.cx-5.6,K.cz-1.8],[K.cx+1.6,K.cz-1.2]],POST=1;
        const kitten={x:K.cx+1.6,z:K.cz-1.2,yaw:0,goal:0,wait:2,sleep:0,since:0};cat.position.set(kitten.x,0,kitten.z);
        const figure=options.kitten?.('grey',{cat,head,body,tail,legs});if(figure)own(figure);// residents.js draws her over these shapes
        const setCard=card=>{for(const part of catParts)part.userData=card};
        // Stroked, she purrs (game.js's own purr, made from pulsed noise; softly in her sleep).
        let now=0,scratching=0,meetAt=null;const treats=[];
        const withClio={...asleep,title:'Котик спить біля Кліо · The kitten is asleep against Clio',author:`Котик згорнувся клубочком біля бібліотечної кішки. (The kitten has curled up against the library cat.) ${KITTEN}.`};
        room.kitten={figure,get asleep(){return kitten.sleep>0},
          // Clio, come over from the Grand Hall to sleep here: the kitten trots over and curls up against her.
          meet:(x,z)=>{if(kitten.sleep>0){kitten.sleep=0;body.scale.set(1,.85,1.5);head.position.set(0,.25,.2);head.rotation.set(0,0,0);tail.rotation.set(-.9,0,0);for(const l of legs)l.visible=true}meetAt={x,z};kitten.goal=-4;kitten.wait=0},get x(){return kitten.x},get z(){return kitten.z},basket,post,tin,nap:()=>{kitten.goal=-1;kitten.wait=0},
          stroke:()=>{if(kitten.sleep>0){purr?.(2.5,.12);return false}kitten.wait=Math.max(kitten.wait,3);purr?.(3.2,.26);return true},
          shake:()=>{tone?.(1320,0,.04,.03,'piano');tone?.(1180,.07,.04,.03,'piano');tone?.(1320,.14,.04,.03,'piano');
            while(treats.length&&now-treats[0]>300)treats.shift();if(treats.length>=3)return false;treats.push(now);
            if(kitten.sleep>0){kitten.sleep=0;body.scale.set(1,.85,1.5);head.position.set(0,.25,.2);head.rotation.set(0,0,0);tail.rotation.set(-.9,0,0);for(const l of legs)l.visible=true;setCard(awake)}
            kitten.goal=-2;kitten.wait=0;return true}};
        let last=null;room.ticks.push(t=>{const dt=last==null?0:Math.min(.1,t-last);last=t;now=t;
          if(kitten.sleep>0){kitten.sleep-=dt;body.scale.set(1.25,.6+.03*Math.sin(t*1.6),1.25);head.position.set(.14,.12,.12);head.rotation.set(.5,0,0);tail.rotation.set(-1.5,0,.9);for(const l of legs)l.visible=false;
            if(kitten.sleep<=0){body.scale.set(1,.85,1.5);head.position.set(0,.25,.2);head.rotation.set(0,0,0);tail.rotation.set(-.9,0,0);for(const l of legs)l.visible=true;setCard(awake);kitten.goal=0;kitten.wait=1.5}return}
          if(kitten.wait>0){kitten.wait-=dt;tail.rotation.z=Math.sin(t*2.2)*.35;
            // At the post she stretches up and scratches; at the treats she eats, head down.
            if(scratching>0){scratching-=dt;cat.rotation.x=-.9;body.position.y=.22;head.position.set(0,.34+Math.abs(Math.sin(t*10))*.03,.24);legs[0].rotation.x=legs[1].rotation.x=-1.2+Math.sin(t*14)*.4;if(scratching<=0){cat.rotation.x=0;body.position.y=.14;head.position.set(0,.25,.2)}}
            return}
          const target=kitten.goal===-1?basket:kitten.goal===-2?{x:tin.x-.4,z:tin.z}:kitten.goal===-4?meetAt:{x:spots[kitten.goal][0],z:spots[kitten.goal][1]};const dx=target.x-kitten.x,dz=target.z-kitten.z,dist=Math.hypot(dx,dz);
          if(dist<.06){if(kitten.goal===-1){kitten.sleep=45;kitten.x=basket.x;kitten.z=basket.z;cat.position.set(basket.x,.04,basket.z);setCard(asleep);return}
            if(kitten.goal===-4){kitten.sleep=40;kitten.goal=0;cat.position.set(kitten.x,.02,kitten.z);setCard(withClio);return}
            if(kitten.goal===-2){kitten.wait=4;cat.rotation.y=Math.PI/2;head.rotation.set(.6,0,0);setTimeout?.(()=>head.rotation.set(0,0,0),4000);purr?.(3,.22);kitten.goal=0;return}
            if(kitten.goal===POST){scratching=3;cat.rotation.y=-Math.PI/2}
            kitten.since++;kitten.goal=kitten.since%5===0?-1:(kitten.goal+1)%spots.length;kitten.wait=2+((kitten.since*7)%5);return}
          const step=Math.min(dist,(kitten.goal===-2?1.6:kitten.goal===-4?1:.45)*dt);kitten.x+=dx/dist*step;kitten.z+=dz/dist*step;kitten.yaw=Math.atan2(dx,dz);
          cat.position.set(kitten.x,Math.abs(Math.sin(t*9))*.012,kitten.z);cat.rotation.y=kitten.yaw;legs.forEach((l,i)=>{l.rotation.x=Math.sin(t*9+(i%3?Math.PI:0))*.5});tail.rotation.z=Math.sin(t*4)*.2});
        if(figure){let before=null;room.ticks.push(t=>{figure.tick(t,before==null?0:Math.min(.1,t-before));before=t})}}

      // Picture covers for the children's room's own copies: each a painted scene from its book under the title, drawn
      // here (no image files). The game's real-cover swap leaves them be (userData.pictureCover).
      const coverArt=(c,W,H,title)=>{const ell=(x,y,rx,ry,f,a=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x*W,y*H,rx*W,ry*H,a,0,7);c.fill()};
        const poly=(pts,f)=>{c.fillStyle=f;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x*W,y*H):c.moveTo(x*W,y*H));c.fill()};
        const snow=()=>{c.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<40;i++){c.beginPath();c.arc((i*53%97)/97*W,(i*31%89)/89*H*.9,2,0,7);c.fill()}};
        const sky=(a,b)=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,W,H)};
        const fox=(x,y,s,col='#d9702a')=>{poly([[x-.16*s,y-.05*s],[x-.12*s,y-.24*s],[x-.03*s,y-.09*s]],col);poly([[x+.16*s,y-.05*s],[x+.12*s,y-.24*s],[x+.03*s,y-.09*s]],col);
          poly([[x-.2*s,y-.08*s],[x+.2*s,y-.08*s],[x,y+.18*s]],col);poly([[x-.06*s,y+.07*s],[x+.06*s,y+.07*s],[x,y+.18*s]],'#fff4e4');ell(x,y+.17*s,.025*s,.02*s,'#222');ell(x-.07*s,y-.02*s,.02*s,.025*s,'#222');ell(x+.07*s,y-.02*s,.02*s,.025*s,'#222')};
        switch(title){
          case 'Рукавичка':sky('#2c4a7a','#dfe9f5');ell(.5,.95,.8,.2,'#f4f8ff');ell(.5,.66,.26,.2,'#b3202a');ell(.71,.6,.08,.12,'#b3202a',.5);c.fillStyle='#f3ead6';c.fillRect(.33*W,.78*H,.34*W,.06*H);
            for(let i=0;i<6;i++)poly([[.36+i*.05,.62],[.385+i*.05,.58],[.41+i*.05,.62],[.385+i*.05,.66]],'#f3ead6');snow();break;
          case 'Пан Коцький':sky('#f6e2b0','#e8b86a');ell(.5,.62,.3,.28,'#8a8a92');poly([[.24,.5],[.28,.22],[.42,.4]],'#8a8a92');poly([[.76,.5],[.72,.22],[.58,.4]],'#8a8a92');
            ell(.4,.56,.05,.07,'#f2d65c');ell(.6,.56,.05,.07,'#f2d65c');ell(.4,.56,.015,.05,'#111');ell(.6,.56,.015,.05,'#111');poly([[.47,.68],[.53,.68],[.5,.72]],'#e8a0a8');
            c.strokeStyle='#222';c.lineWidth=2;for(const [a,b] of [[-1,-.02],[-1,.02],[1,-.02],[1,.02]]){c.beginPath();c.moveTo((.5+a*.06)*W,.7*H);c.lineTo((.5+a*.28)*W,(.68+b*3)*H);c.stroke()}
            ell(.5,.25,.08,.04,'#c62a1f');break;
          case 'Котигорошко':sky('#cfe8b8','#7fb35a');poly([[.18,.62],[.5,.42],[.84,.56],[.52,.74]],'#4f9a3a');for(let i=0;i<5;i++)ell(.3+i*.11,.58-i*.006,.05,.05,'#9ad35a');
            c.fillStyle='#555';c.fillRect(.66*W,.18*H,.03*W,.3*H);ell(.675,.17,.07,.06,'#3a3a3e');break;
          case 'Кирило Кожум\'яка':sky('#f0d9a8','#c98a4a');ell(.62,.6,.26,.12,'#3f7a33');poly([[.4,.56],[.2,.4],[.26,.6]],'#3f7a33');for(let i=0;i<5;i++)poly([[.46+i*.08,.5],[.5+i*.08,.38],[.54+i*.08,.5]],'#2a5a27');
            ell(.22,.43,.06,.05,'#3f7a33');ell(.2,.41,.012,.012,'#f2c230');poly([[.86,.62],[.98,.52],[.94,.68]],'#3f7a33');break;
          case 'Українські народні казки':sky('#16244a','#4a5f90');ell(.78,.18,.07,.07,'#fff3c8');for(let i=0;i<20;i++)ell((i*37%97)/97,(i*23%41)/100,.006,.006,'#fff');
            c.fillStyle='#f4f1ea';c.fillRect(.25*W,.58*H,.5*W,.24*H);poly([[.2,.6],[.5,.38],[.8,.6]],'#9a7a3a');c.fillStyle='#ffcf6a';c.fillRect(.32*W,.64*H,.1*W,.08*H);c.fillRect(.58*W,.64*H,.1*W,.08*H);
            ell(.5,.92,.7,.1,'#2f5d2a');break;
          case 'Байки':// «Жаба і Віл»: the frog puffs herself up beside the ox.
            sky('#e9f0d0','#9fc06a');ell(.5,.92,.7,.12,'#6a9a4a');ell(.62,.52,.3,.16,'#8a5a32');ell(.36,.44,.11,.1,'#8a5a32');poly([[.3,.36],[.24,.28],[.33,.34]],'#e9dcc6');poly([[.42,.36],[.48,.28],[.39,.34]],'#e9dcc6');
            for(const x of [.42,.52,.72,.82])c.fillRect(x*W,.62*H,.04*W,.18*H);ell(.32,.44,.015,.015,'#111');
            ell(.2,.8,.12,.1,'#4f9a3a');ell(.16,.74,.025,.025,'#fff');ell(.24,.74,.025,.025,'#fff');ell(.16,.74,.012,.012,'#111');ell(.24,.74,.012,.012,'#111');break;
          case 'Біда навчить':sky('#bfe0f5','#f5e7c0');c.strokeStyle='#6a4a2a';c.lineWidth=6;c.beginPath();c.moveTo(.05*W,.72*H);c.lineTo(.95*W,.66*H);c.stroke();
            ell(.5,.55,.17,.12,'#8a6a42');ell(.38,.46,.09,.08,'#8a6a42');ell(.36,.44,.015,.015,'#111');poly([[.29,.47],[.24,.49],[.29,.5]],'#3a2a1a');ell(.53,.58,.1,.07,'#e9dcc6');poly([[.65,.5],[.82,.42],[.78,.56]],'#6a4a2a');break;
          case 'Коли ще звірі говорили':sky('#f5e7c0','#a8c97a');fox(.32,.48,1);ell(.7,.6,.12,.14,'#c8b8a0');ell(.66,.36,.035,.13,'#c8b8a0');ell(.75,.36,.035,.13,'#c8b8a0');ell(.68,.58,.015,.015,'#111');ell(.74,.58,.015,.015,'#111');break;
          case 'Лис Микита':sky('#7a1a12','#c62a1f');fox(.5,.56,1.6,'#e07a2a');poly([[.38,.24],[.42,.14],[.46,.22],[.5,.12],[.54,.22],[.58,.14],[.62,.24]],'#f2c230');break;
          case 'Олеся':sky('#f2c27a','#7a9a6a');for(let i=0;i<14;i++){c.strokeStyle='#3f6a2a';c.lineWidth=3;c.beginPath();c.moveTo((.05+i*.07)*W,.95*H);c.lineTo((.07+i*.07)*W,(.62+(i%3)*.05)*H);c.stroke()}
            ell(.5,.36,.07,.08,'#f1d3b3');poly([[.38,.82],[.62,.82],[.56,.44],[.44,.44]],'#c62a1f');c.fillStyle='#8a5a22';c.fillRect(.55*W,.38*H,.03*W,.3*H);ell(.5,.28,.08,.04,'#f2c230');break;
          case 'Захар Беркут':sky('#9fc0e8','#e8eef5');poly([[0,.8],[.3,.32],[.55,.7],[.75,.4],[1,.8]],'#4a6a5a');poly([[.22,.45],[.3,.32],[.38,.45]],'#fff');poly([[.69,.5],[.75,.4],[.81,.5]],'#fff');ell(.5,.92,.7,.12,'#3f6a2a');ell(.82,.18,.06,.06,'#f2c230');break;
          case 'Харитя':sky('#f7d58a','#e8b04a');for(let i=0;i<9;i++){c.strokeStyle='#c99a2a';c.lineWidth=5;c.beginPath();c.moveTo(.5*W,.85*H);c.lineTo((.3+i*.05)*W,.3*H);c.stroke();ell(.3+i*.05,.3,.02,.05,'#e8c040')}
            c.fillStyle='#b3202a';c.fillRect(.4*W,.6*H,.2*W,.05*H);c.strokeStyle='#666';c.lineWidth=5;c.beginPath();c.arc(.75*W,.7*H,.1*W,Math.PI*1.1,Math.PI*1.9);c.stroke();break;
          case 'Ялинка':sky('#1b2c5c','#5a6fa8');ell(.5,.95,.8,.2,'#f5f8ff');for(let k=0;k<3;k++)poly([[.5,.2+k*.16],[.26-k*.03,.5+k*.15],[.74+k*.03,.5+k*.15]],'#2f6d3a');c.fillStyle='#5a3a1a';c.fillRect(.47*W,.8*H,.06*W,.08*H);ell(.5,.18,.03,.03,'#f2c230');snow();break;
          case 'Грицева шкільна наука':sky('#cfe8b8','#8fb86a');ell(.5,.62,.24,.15,'#fbfbf6');ell(.36,.38,.06,.06,'#fbfbf6');c.fillStyle='#fbfbf6';c.fillRect(.33*W,.4*H,.06*W,.22*H);poly([[.3,.37],[.2,.4],[.3,.42]],'#e8762a');ell(.34,.36,.012,.012,'#111');
            c.fillStyle='#3a2a1a';c.fillRect(.62*W,.2*H,.26*W,.16*H);c.fillStyle='#fff';c.font=`${Math.round(H*.05)}px Georgia`;c.fillText('а б в',.64*W,.3*H);break;
          // Lesia Ukrainka's title poem: the grey-winged dove that flies free over the fields.
          case 'До української дитини':sky('#9fd0f0','#eaf5df');ell(.5,.98,.9,.26,'#6fa84a');ell(.2,.9,.4,.12,'#8fc35a');ell(.8,.2,.07,.07,'#f6d65a');
            ell(.5,.44,.13,.06,'#eef0f6');poly([[.44,.43],[.3,.26],[.5,.4]],'#c9cfdd');poly([[.56,.43],[.7,.24],[.5,.4]],'#dfe3ec');ell(.63,.41,.04,.035,'#eef0f6');poly([[.66,.41],[.7,.42],[.66,.43]],'#e0a030');break;
          // Pavlus rides across the steppe towards the Crimean hills to bring his sister home.
          case 'За сестрою':sky('#f2b56a','#f7e4b8');poly([[0,.66],[.2,.5],[.35,.6],[.55,.44],[.75,.58],[1,.5],[1,.7],[0,.72]],'#9a7a8a');ell(.5,.95,.9,.28,'#c9a85a');
            ell(.42,.66,.12,.05,'#3a2a1e');for(const lx of [.33,.37,.47,.51])poly([[lx,.68],[lx+.015,.68],[lx+.01,.78],[lx-.005,.78]],'#3a2a1e');poly([[.52,.64],[.6,.56],[.6,.62]],'#3a2a1e');
            ell(.42,.57,.03,.06,'#3a2a1e');ell(.42,.5,.025,.025,'#3a2a1e');poly([[.4,.48],[.42,.44],[.45,.48]],'#b3202a');break;
          default:sky('#1f4f9a','#f2c230')}};
      const coverCache=new Map(),pictureCover=book=>{if(!coverCache.has(book.title))coverCache.set(book.title,own(canvasTexture((c,W,H)=>{
          c.fillStyle='#1f4f9a';c.fillRect(0,0,W,H);c.save();c.beginPath();c.rect(12,12,W-24,H*.66);c.clip();c.translate(12,12);coverArt(c,W-24,H*.66,book.title);c.restore();
          c.strokeStyle='#f2c230';c.lineWidth=4;c.strokeRect(12,12,W-24,H*.66);c.fillStyle='#fff8e8';c.textAlign='center';
          const words=book.title.split(' '),lines=[];let line='';c.font=`bold ${Math.round(H*.065)}px Georgia`;for(const word of words){const t=line?line+' '+word:word;if(c.measureText(t).width>W-28&&line){lines.push(line);line=word}else line=t}lines.push(line);
          lines.slice(0,3).forEach((l,i)=>c.fillText(l,W/2,H*.76+i*H*.07));c.font=`italic ${Math.round(H*.045)}px Georgia`;c.fillStyle='#f2c230';c.fillText(book.author.replace('Українська народна казка','Народна казка'),W/2,H*.95)},256,352)));return coverCache.get(book.title)};
      const withPicture=mesh=>{const map=pictureCover(mesh.userData.book);mesh.material=own(new THREE.MeshStandardMaterial({map,roughness:.7}));mesh.userData.pictureCover=true;return mesh};

      // The two low shelves on the children's room's north wall, under the Petrykivka painting: the youngest readers'
      // tales to the west, the older readers' stories to the east, face-out on two tiers at a child's height.
      const lowShelf=(x,books,shelfName,sub,card,colour)=>{const z=KN+.36,paint=own(new THREE.MeshStandardMaterial({color:colour,roughness:.7}));
        box(4.2,.95,.42,paint,x,.475,z);for(const y of [.08,.5,.97])box(4.22,.04,.44,MAT.darkWood,x,y,z+.01);// the top board sits on the body, not level with it (level, their faces flickered)
        books.slice(0,10).forEach((book,i)=>{const mesh=withPicture(placeBook(book,{x:x-1.6+(i%5)*.8,y:.33+Math.floor(i/5)*.42,z:z+.2,yaw:0}));mesh.scale.set(.42,.38,1);mesh.userData.childrenRoom=true});
        const sign=add(own(new THREE.PlaneGeometry(1.5,.3)),own(new THREE.MeshStandardMaterial({map:own(plaque(shelfName,sub,520,104,colour===0x3f7a33?'#2f5d2a':'#1f4f9a')),roughness:.8,emissive:0x2a3a18,emissiveIntensity:.3})),x,1.45,KN+.17,root);
        mark(sign,{type:'intl-card',title:card[0],author:card[1],action:'READ'});block(x,z,4.3,.6);return {x,z}};
      const young=(def.children||[]).filter(title=>!(def.older||[]).includes(title)).map(byTitle).filter(Boolean),older=(def.older||[]).map(byTitle).filter(Boolean);
      room.childrenShelf=lowShelf(K.cx-3.3,young,'ДЛЯ НАЙМЕНШИХ','Казки й байки · For the youngest',['Для найменших','Казки й байки для найменших читачів: «Рукавичка», «Котигорошко», «Пан Коцький», «Кирило Кожум’яка», байки Глібова. А ще в цій кімнаті сховалося шість дерев’яних літер. Знайдеш їх усі? (Tales and fables for the youngest readers. Six wooden letters are hidden in this room too. Can you find them all?)'],0x3f7a33);
      lowShelf(K.cx+3.3,older,'ДЛЯ СТАРШИХ','Повісті й казки · For older readers',['Для старших','Для старших читачів: Франкові казки про звірів, його «Лис Микита» й «Грицева шкільна наука», «Олеся» Бориса Грінченка, «Захар Беркут» Івана Франка, «Харитя» і «Ялинка» Михайла Коцюбинського. (For older readers: Franko’s animal tales, his Fox Mykyta and Hryts’s Schooling, Hrinchenko’s Olesia, Franko’s Zakhar Berkut, and Kotsiubynsky’s Kharytia and The Fir Tree.)'],0x1f4f9a);

      // The letter hunt: six wooden blocks, each a letter of КАЛИНА, tucked about the children's room; each found one
      // tells its word, and once all six are found they stand in a row on top of the youngest readers' shelf.
      {const spots=[[KW+1.2,.08,KN+.9],[KE-.7,.08,KS-.7],[K.cx-1.2,.08,KS-.45],[KE-.5,.44,K.cz+3.1],[K.cx+6.2,.08,KN+.7],[K.cx-6.8,.08,KS-.6]];
        const colours=['#c62a1f','#1f4f9a','#e8a21a','#2f6d2a','#c62a1f','#1f4f9a'];room.letters=[];
        LETTERS.forEach(([letter,word,english],i)=>{const face=own(canvasTexture((c,W,H)=>{c.fillStyle='#e9d6b0';c.fillRect(0,0,W,H);c.fillStyle=colours[i];c.fillRect(6,6,W-12,H-12);c.fillStyle='#fff8e8';c.textAlign='center';c.textBaseline='middle';c.font=`bold ${Math.round(H*.7)}px Georgia`;c.fillText(letter,W/2,H/2+4)},96,96));
          const cube=add(own(new THREE.BoxGeometry(.16,.16,.16)),own(new THREE.MeshStandardMaterial({map:face,roughness:.6})),spots[i][0],spots[i][1],spots[i][2],root);cube.rotation.y=i*.7;
          room.letters.push(cube);mark(cube,{type:'intl-letter',index:i,title:`Літера ${letter}`,author:`${letter} — ${word} (${english})`,action:'PICK UP'})});
        room.showLetters=()=>{const found=lettersFound(),all=found.size===LETTERS.length,k=room.childrenShelf;
          room.letters.forEach((cube,i)=>{if(all&&k){cube.position.set(k.x-.45+i*.18,1.07,k.z);cube.rotation.set(0,0,0);cube.visible=true;cube.userData={type:'intl-card',title:'КАЛИНА',author:'Калина: червоні ягоди біля кожної української хати, у піснях і на рушниках. (Kalyna, the guelder rose: its red berries grow by Ukrainian homes and in their songs and embroidery.)',action:'READ'}}
            else cube.visible=!found.has(i)})};
        room.showLetters()}

      // The seasons. From 1 to 19 December, a pillow on the bench with a present under its corner: St Nicholas's night,
      // the 6th since 2023 (the 19th before, and still in many homes). On 1 June, Children's Day, bunting.
      if(mykolaiDays(today())||askedFor('mykolai')){
        const pillow=box(.5,.14,.7,own(new THREE.MeshStandardMaterial({color:0xf6f0e2,roughness:.95})),KE-.45,.6,K.cz+2.55),gift=box(.22,.12,.22,own(new THREE.MeshStandardMaterial({color:0xc62a1f,roughness:.6})),KE-.62,.58,K.cz+2.3);
        box(.23,.125,.04,MAT.brass,KE-.62,.58,K.cz+2.3);box(.04,.125,.23,MAT.brass,KE-.62,.58,K.cz+2.3);
        const card={type:'intl-card',title:'Святий Миколай',author:'У ніч на 6 грудня святий Миколай кладе дітям подарунки під подушку, а неслухняним, кажуть, різочку. До 2023 року в Україні його день святкували 19 грудня. (On the night before 6 December St Nicholas leaves presents under children’s pillows, and, they say, a little switch for the naughty ones. Until 2023 Ukraine kept his day on 19 December.)',action:'LOOK'};
        mark(pillow,card);mark(gift,card)}
      if(childrensDay(today())||askedFor('bunting')){
        const flag=own(new THREE.BufferGeometry());flag.setAttribute('position',new THREE.Float32BufferAttribute([-.16,0,0,.16,0,0,0,-.3,0],3));flag.computeVertexNormals?.();
        const n=40,flags=new THREE.InstancedMesh(flag,own(new THREE.MeshStandardMaterial({color:0xffffff,roughness:.8,side:THREE.DoubleSide})),n),m=new THREE.Matrix4(),tint=new THREE.Color();own(flags);
        for(let i=0;i<n;i++){const along=i<20?i/19:(i-20)/19,z=i<20?KN+2.2:KS-2.2,x=KW+.6+along*(K.w-1.2);m.makeTranslation(x,K.h-.55-Math.sin(along*Math.PI)*.45,z);flags.setMatrixAt(i,m);flags.setColorAt?.(i,tint.setHex(i%2?0xf2c230:0x1f4f9a))}
        root.add(flags);mark(flags,{type:'intl-card',title:'День захисту дітей',author:'1 червня, Міжнародний день захисту дітей. (1 June, International Children’s Day.)',action:'LOOK'})}

      // The secret: a pea rolling slowly up and down along the south wall's skirting. Picked up, it is gone, and in the
      // south-east corner stands Kotyhoroshko's mace, with his tale at its foot. Found once, found for good.
      {const peaFound=()=>{try{return storage?.getItem(PEA_KEY)==='1'||askedFor('pea')}catch(e){return false}};
        const iron=own(new THREE.MeshStandardMaterial({color:0x3a3a3e,roughness:.45,metalness:.7})),mace=new THREE.Group();mace.position.set(KE-.7,0,KS-.7);mace.rotation.set(.18,0,-.22);root.add(mace);
        const handle=add(own(new THREE.CylinderGeometry(.05,.06,1.7,10)),iron,0,.85,0,mace),head=add(own(new THREE.SphereGeometry(.24,16,12)),iron,0,1.8,0,mace);
        const spike=own(new THREE.ConeGeometry(.05,.16,8));for(let k=0;k<10;k++){const a=k/10*Math.PI*2,up=k%2?.08:-.08,sp=add(spike,iron,Math.cos(a)*.24,1.8+up,Math.sin(a)*.24,mace);sp.rotation.set(0,-a,-Math.PI/2)}
        const maceCard={type:'intl-card',title:'Булава Котигорошка · Kotyhoroshko’s mace',author:KOTYHOROSHKO.mace,action:'LOOK'};mace.visible=false;
        const pea=new THREE.Group();pea.position.set(K.cx,0,KS-.42);root.add(pea);
        add(own(new THREE.SphereGeometry(.035,12,8)),own(new THREE.MeshStandardMaterial({color:0x7fb33c,roughness:.5})),0,.035,0,pea);
        const hit=add(own(new THREE.SphereGeometry(.2,8,6)),own(new THREE.MeshBasicMaterial({visible:false})),0,.12,0,pea);
        mark(hit,{type:'intl-pea',title:'Горошина',author:'Маленька зелена горошина котиться попід стіною. (A little green pea, rolling along by the wall.)',action:'PICK UP'});
        let shown=false;room.peaFound=peaFound;
        room.showMace=()=>{if(shown)return;shown=true;pea.visible=false;mace.visible=true;for(const part of [handle,head])mark(part,maceCard);block(KE-.7,KS-.7,.7,.7);
          const tale=byTitle('Котигорошко');if(tale){const mesh=withPicture(placeBook(tale,{x:KE-1.35,y:.03,z:KS-.75,yaw:0}));mesh.scale.set(.42,.42,1);mesh.rotation.x=-Math.PI/2;mesh.userData.home.quaternion.copy(mesh.quaternion);mesh.userData.childrenRoom=true}};
        room.ticks.push(t=>{if(shown)return;const a=Math.sin(t*.11);pea.position.x=K.cx+a*6.4;pea.rotation.z=-a*6.4/.035});
        if(peaFound())room.showMace()}

      // «Рукавичка»: a red woollen mitten on a round snowy rug in front of the children's shelf, and the tale's animals as
      // painted paper cut-outs, which come one press at a time and crowd round it; the dog's bark scatters them all.
      {const mx=K.cx-3.4,mz=K.cz,snow=own(canvasTexture((c,W,H)=>{c.fillStyle='#eef2f6';c.fillRect(0,0,W,H);for(let i=0;i<400;i++){c.fillStyle=i%3?'#ffffff':'#d8e2ec';c.fillRect(Math.random()*W,Math.random()*H,2,2)}},128,128));
        const rug=add(own(new THREE.CircleGeometry(.95,32)),own(new THREE.MeshStandardMaterial({map:snow,roughness:.95})),mx,.012,mz,root);rug.rotation.x=-Math.PI/2;
        const wool=own(canvasTexture((c,W,H)=>{c.fillStyle='#b3202a';c.fillRect(0,0,W,H);c.fillStyle='#f3ead6';for(let y=8;y<H;y+=26)for(let x=(y/26%2)*10;x<W;x+=20){c.beginPath();c.moveTo(x,y);c.lineTo(x+6,y+8);c.lineTo(x,y+16);c.lineTo(x-6,y+8);c.fill()}},128,128));
        const woolMat=own(new THREE.MeshStandardMaterial({map:wool,roughness:.95})),mitten=new THREE.Group();mitten.position.set(mx,0,mz);mitten.rotation.y=-Math.PI/2;root.add(mitten);
        const palm=add(own(new THREE.SphereGeometry(.3,18,12)),woolMat,0,.14,0,mitten);palm.scale.set(1,.45,1.35);
        const thumb=add(own(new THREE.SphereGeometry(.12,12,8)),woolMat,.26,.12,.12,mitten);thumb.scale.set(1.3,.6,.8);
        const cuff=add(own(new THREE.CylinderGeometry(.22,.24,.18,16,1,true)),own(new THREE.MeshStandardMaterial({color:0xf3ead6,roughness:.95,side:THREE.DoubleSide})),0,.14,-.42,mitten);cuff.rotation.x=Math.PI/2;
        const draw=kind=>own(canvasTexture((c,W,H)=>{c.clearRect(0,0,W,H);const col={mouse:'#8a8a8a',frog:'#4f9a3a',hare:'#c8b8a0',fox:'#d9702a',wolf:'#6e6e78',boar:'#6a4a32',bear:'#7a4e2a',dog:'#c9a24a'}[kind];
          const ell=(x,y,rx,ry,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x*W,y*H,rx*W,ry*H,0,0,7);c.fill()},tri=(a,b,d,f)=>{c.fillStyle=f;c.beginPath();c.moveTo(a[0]*W,a[1]*H);c.lineTo(b[0]*W,b[1]*H);c.lineTo(d[0]*W,d[1]*H);c.fill()};
          c.lineWidth=6;c.strokeStyle='#2a1c12';
          if(kind==='frog'){ell(.5,.66,.36,.24,col);ell(.33,.38,.12,.12,col);ell(.67,.38,.12,.12,col);ell(.33,.38,.06,.06,'#fff');ell(.67,.38,.06,.06,'#fff');ell(.33,.39,.03,.03,'#111');ell(.67,.39,.03,.03,'#111');c.beginPath();c.arc(.5*W,.62*H,.16*W,.15,Math.PI-.15);c.stroke();return}
          ell(.5,.7,.3,.22,col);// body
          if(kind==='hare'){ell(.4,.12,.05,.18,col);ell(.56,.12,.05,.18,col)}
          if(kind==='mouse'||kind==='bear'){ell(.36,.24,.09,.09,col);ell(.64,.24,.09,.09,col)}
          if(kind==='fox'||kind==='wolf'||kind==='dog'){tri([.3,.36],[.34,.12],[.46,.3],col);tri([.7,.36],[.66,.12],[.54,.3],col)}
          if(kind==='boar'){tri([.34,.3],[.3,.18],[.44,.26],col);tri([.66,.3],[.7,.18],[.56,.26],col)}
          ell(.5,.4,.2,.17,col);// head
          if(kind==='fox'){ell(.82,.78,.14,.08,col);ell(.92,.8,.05,.05,'#fff');ell(.5,.48,.08,.06,'#fff')}
          if(kind==='boar'){ell(.5,.48,.08,.06,'#c98a7a');tri([.42,.5],[.39,.38],[.45,.48],'#fff');tri([.58,.5],[.61,.38],[.55,.48],'#fff')}
          if(kind==='dog'){ell(.32,.36,.06,.12,'#8a6a2a');ell(.68,.36,.06,.12,'#8a6a2a')}
          if(kind==='mouse'){c.beginPath();c.moveTo(.78*W,.78*H);c.quadraticCurveTo(.98*W,.7*H,.92*W,.5*H);c.stroke()}
          ell(.43,.37,.03,.03,'#111');ell(.57,.37,.03,.03,'#111');ell(.5,.45,.035,.025,'#111')},128,128));
        const sizes={mouse:.3,frog:.32,hare:.5,fox:.55,wolf:.62,boar:.66,bear:.85,dog:.5},places=[[.1,.05],[-.25,.3],[.3,.42],[-.45,-.15],[.5,-.3],[-.2,-.55],[.62,.12],[-.75,.5]];
        const figures=MITTEN.map(([kind,name],i)=>{const size=sizes[kind],fig=add(own(new THREE.PlaneGeometry(size,size)),own(new THREE.MeshStandardMaterial({map:draw(kind),transparent:true,alphaTest:.3,side:THREE.DoubleSide,roughness:.9})),mx-.25-places[i][1]*.4,size/2,mz+places[i][0],root);
          fig.rotation.y=-Math.PI/2;fig.visible=false;return fig});
        const mittenCard=step=>({type:'intl-mitten',title:'Рукавичка',author:step===0?'Червона вовняна рукавичка лежить на снігу. Хтось її загубив. Може, в ній хтось захоче жити? (A red woollen mitten lies in the snow. Someone has dropped it. Perhaps someone will want to live in it?)':'Хто ще прийде до рукавички? (Who will come to the mitten next?)',action:step===0?'LOOK':'WHO COMES NEXT?'});
        let step=0;const fill=()=>{const swell=1+Math.min(step,7)*.06;palm.scale.set(swell,.45*swell,1.35*swell);for(const part of [palm,thumb,cuff,rug])part.userData=mittenCard(step)};
        for(const part of [palm,thumb,cuff,rug])mark(part,mittenCard(0));block(mx,mz,.8,.9);
        const shown=new Set();
        room.mittenNext=()=>{if(step===0)for(const f of figures)f.visible=false;const [kind,name,words]=MITTEN[step];const fig=figures[step];fig.visible=true;
          if(!shown.has(step)){shown.add(step);mark(fig,{type:'intl-card',title:name,author:words,action:'READ'})}
          if(kind==='dog'){setTimeout(()=>{for(const f of figures.slice(0,7))f.visible=false;step=0;fill()},2600)}else step++;
          fill();return {kind,name,words}};
        room.mittenReset=()=>{for(const f of figures)f.visible=false;step=0;fill()}
        // In the reading room, either side of the arch, four of the mitten's animals as paper cut-outs on their way in.
        const walking={type:'intl-card',title:'До рукавички',author:'Мишка, жабка, зайчик і лисичка йдуть до дитячої кімнати, до рукавички. (The mouse, the frog, the hare and the fox are on their way to the Children’s Room, and the mitten.)',action:'LOOK'};
        for(const [kind,z] of [['mouse',AZ-2.15],['frog',AZ-2.55],['hare',AZ+2.3],['fox',AZ+2.85]]){const size=sizes[kind],fig=add(own(new THREE.PlaneGeometry(size,size)),own(new THREE.MeshStandardMaterial({map:draw(kind),transparent:true,alphaTest:.3,side:THREE.DoubleSide,roughness:.9})),EX-.45,size/2,z,root);
          fig.rotation.y=-Math.PI/2;mark(fig,walking)}}

      // The bandura, leaning on the south wall under Pymonenko's picture.
      const ux=cx-7.2,uz=S-.45,bandura=new THREE.Group();bandura.position.set(ux,0,uz);bandura.rotation.set(-.16,Math.PI,0);root.add(bandura);
      const woodBody=own(new THREE.MeshStandardMaterial({color:0x8a5426,roughness:.45}));
      const body=add(own(new THREE.SphereGeometry(.5,20,14)),woodBody,0,.72,0,bandura);body.scale.set(.62,.95,.16);
      const strings=own(canvasTexture((c,W,H)=>{c.clearRect(0,0,W,H);c.strokeStyle='rgba(235,225,200,.85)';c.lineWidth=1.4;for(let i=0;i<22;i++){const x=W*.18+i*W*.03;c.beginPath();c.moveTo(x,H*.08);c.lineTo(W*.3+i*W*.018,H*.95);c.stroke()}
        c.fillStyle='#e8c46a';c.beginPath();c.arc(W*.5,H*.62,W*.07,0,Math.PI*2);c.fill();c.fillStyle='#2a160a';c.beginPath();c.arc(W*.5,H*.62,W*.05,0,Math.PI*2);c.fill()},128,256));
      const face=add(own(new THREE.PlaneGeometry(.6,.9)),own(new THREE.MeshStandardMaterial({map:strings,transparent:true,alphaTest:.05,roughness:.5,side:THREE.DoubleSide})),0,.74,.085,bandura);
      const neck=add(own(new THREE.BoxGeometry(.09,.42,.07)),woodBody,-.18,1.32,0,bandura);neck.rotation.z=.32;
      const banduraCard={type:'intl-bandura',title:'Бандура',author:'Бандура, інструмент кобзарів. Торкніться струн, і вона заграє «Щедрик» Миколи Леонтовича: його вперше заспівав хор Київського університету 1916 року, 1922 року хор Олександра Кошиця заспівав його в нью-йоркському Карнегі-холі, а 1936 року Пітер Вільговський написав до нього англійські слова, і світ почув «Carol of the Bells». (A bandura: it plays Leontovych’s Shchedryk, the carol the world knows as Carol of the Bells.)',action:'PLAY'};
      for(const part of [body,face,neck])mark(part,banduraCard);block(ux,uz,.9,.6);

      // Lukash's reed pipe, laid on two pegs across a linen towel in the south-west corner, under a plaque: play it, and
      // the reader is in the forest of Lesia Ukrainka's Forest Song (forest-song.js).
      if(forestSong){const px=cx-w/2+1.75,pz=S-.17;
        const towel=own(canvasTexture((c,W,H)=>{c.fillStyle='#efe6d2';c.fillRect(0,0,W,H);for(let y=24;y<H-20;y+=64){c.fillStyle='#2f6d2a';for(let i=0;i<5;i++)c.fillRect(W/2-6-i*6,y+i*6,12+i*12,5);c.fillStyle='#b3202a';c.fillRect(W*.18,y+36,W*.64,5)}
          c.strokeStyle='#e6dcc3';c.lineWidth=2;for(let x=2;x<W;x+=5){c.beginPath();c.moveTo(x,H-14);c.lineTo(x,H);c.stroke()}},64,320));
        const linen=add(own(new THREE.PlaneGeometry(.5,2.2)),own(new THREE.MeshStandardMaterial({map:towel,roughness:.9})),px,2.75,pz,root);linen.rotation.y=Math.PI;
        for(const dx of [-.32,.32]){const peg=add(own(new THREE.CylinderGeometry(.018,.018,.12,6)),MAT.darkWood,px+dx,2.3,pz-.06,root);peg.rotation.x=Math.PI/2}
        const reed=own(new THREE.MeshStandardMaterial({color:0xc9a76a,roughness:.55}));
        const pipe=add(own(new THREE.CylinderGeometry(.02,.024,.84,10)),reed,px,2.34,pz-.1,root);pipe.rotation.z=Math.PI/2;
        for(let i=0;i<6;i++)add(own(new THREE.CircleGeometry(.009,8)),MAT.darkWood,px-.16+i*.07,2.36,pz-.122,root).rotation.y=Math.PI;
        const sign=add(own(new THREE.PlaneGeometry(1.3,.32)),own(new THREE.MeshStandardMaterial({map:own(plaque('ЛІСОВА ПІСНЯ','Леся Українка · The Forest Song',520,128,'#1f3a22')),roughness:.8,emissive:0x2a3a18,emissiveIntensity:.3})),px,1.5,pz,root);sign.rotation.y=Math.PI;
        const data={type:'intl-sopilka',title:'Сопілка',author:'Сопілка Лукаша з «Лісової пісні» Лесі Українки (1911). Заграйте на ній, і почнеться весна в старому лісі на Волині. (Lukash’s reed pipe from Lesia Ukrainka’s Forest Song. Play it, and spring begins in an old forest in Volyn.)',action:'PLAY'};
        for(const part of [pipe,linen,sign])mark(part,data)}

      // The press about the room, cut out and framed on the east wall either side of the arch, clear of the mitten's
      // cut-outs below: Chytomo's between Kateryna and the arch's painted jamb (its card opens the article in Ukrainian or
      // in English), Vysokyi Zamok's between the jamb and the drawing of Raim. (Ukrinform's piece hung there until 20
      // November 2026; since 21 November it heads the cuttings on the west wall.)
      const clipping=(name,kicker,title)=>own(canvasTexture((c,W,H)=>{c.fillStyle='#f1ead8';c.fillRect(0,0,W,H);c.fillStyle='#1b1b1b';c.textAlign='left';
          c.font=`bold ${Math.round(W*.13)}px Georgia`;c.fillText(name,W*.08,H*.13);c.fillRect(W*.08,H*.16,W*.84,3);
          c.font=`${Math.round(W*.045)}px Georgia`;c.fillStyle='#b3202a';c.fillText(kicker,W*.08,H*.215);
          c.fillStyle='#1b1b1b';c.font=`bold ${Math.round(W*.068)}px Georgia`;
          const words=title.replace(/[«»]/g,'').split(' '),lines=[];let line='';for(const w of words){const t=line?line+' '+w:w;if(c.measureText(t).width>W*.84){lines.push(line);line=w}else line=t}lines.push(line);
          lines.forEach((l,i)=>c.fillText(l,W*.08,H*.3+i*H*.065));
          const top=H*.3+lines.length*H*.065+H*.02;c.fillStyle='#8a8478';for(let y=top;y<H*.94;y+=H*.022)for(const x0 of [.08,.52])c.fillRect(W*x0,y,W*.4*(y%7<5?1:.7),3)},512,720));
      const framed=(paper,pz,link)=>{const py=2.35;
        const face=add(own(new THREE.PlaneGeometry(.66,.93)),own(new THREE.MeshStandardMaterial({map:paper,roughness:.9})),EX-.03,py,pz,root);face.rotation.y=-Math.PI/2;
        const frame=add(own(new THREE.BoxGeometry(.04,1.07,.8)),MAT.darkWood,EX+.0,py,pz,root);
        mark(face,link);mark(frame,{...link})};
      {const link={type:'intl-link',title:CHYTOMO.title,author:CHYTOMO.card,url:CHYTOMO.url,also:CHYTOMO.en,kicker:'УКРАЇНСЬКА ЧИТАЛЬНЯ · THE UKRAINIAN READING ROOM',label:'Читати на Читомо · Read it on Chytomo',action:'READ'};
        framed(clipping('Читомо','ЕКСКЛЮЗИВ · '+CHYTOMO.date,CHYTOMO.title),AZ-3.25,link)}
      {const link={type:'intl-link',title:ZAMOK.title,author:ZAMOK.card,url:ZAMOK.url,kicker:'УКРАЇНСЬКА ЧИТАЛЬНЯ · THE UKRAINIAN READING ROOM',label:'Читати у «Високому Замку» · Read it in Vysokyi Zamok',action:'READ'};
        framed(clipping('Високий Замок','ЛЬВІВ · '+ZAMOK.date,ZAMOK.title),AZ+3.25,link)}
      {const link={type:'intl-link',title:EXPERIMENT.title,author:EXPERIMENT.card,url:EXPERIMENT.url,kicker:'УКРАЇНСЬКА ЧИТАЛЬНЯ · THE UKRAINIAN READING ROOM',label:'Read it in The Experiment · Читати в The Experiment',action:'READ'};
        framed(clipping('The Experiment','ІНТЕРВ’Ю · INTERVIEW · '+EXPERIMENT.date,EXPERIMENT.title),AZ+11.3,link)}
      // The press, the Prosvita sheet and the postcard hang on the east wall south of the drawing of Raim (until 22 November
      // 2026 they were either side of the window, where the Wikisource cases now stand): PROSVITA DIGITAL's sheet first.
      {const WW=EX,py=2.35,pz=AZ+7,link={type:'intl-link',title:PROSVITA.title,author:PROSVITA.card,url:PROSVITA.url,also:PROSVITA.en,kicker:'УКРАЇНСЬКА ЧИТАЛЬНЯ · THE UKRAINIAN READING ROOM',label:'Відвідати · Visit prosvita.digital',action:'VISIT'};
        const face=add(own(new THREE.PlaneGeometry(.66,.93)),own(new THREE.MeshStandardMaterial({map:clipping('Просвіта','ПРОСВІТА ЦИФРОВА · PROSVITA.DIGITAL','«Слово Просвіти»: цифровий архів від 1995 року'),roughness:.9})),WW-.03,py,pz,root);face.rotation.y=-Math.PI/2;
        const frame=add(own(new THREE.BoxGeometry(.04,1.07,.8)),MAT.darkWood,WW,py,pz,root);
        mark(face,link);mark(frame,{...link})}
      // The reading desk under the PROSVITA sheet, where the cuttings from its archive lie open (December 2026): the desk,
      // not the walls, is where these go, and where the next ones will go.
      {const dx=EX-.5,dz=AZ+7.9,data={type:'intl-card',title:SLOVO.title,author:SLOVO.card,action:'READ'};
        const top=box(.8,.06,1.56,MAT.darkWood,dx,.79,dz),under=box(.72,.04,1.4,MAT.wood,dx,.5,dz),legs=[];
        for(const [ox,oz] of [[-.32,-.72],[.32,-.72],[-.32,.72],[.32,.72]])legs.push(box(.08,.76,.08,MAT.darkWood,dx+ox,.38,dz+oz));
        const sign=add(own(new THREE.PlaneGeometry(.92,.27)),own(new THREE.MeshStandardMaterial({map:own(plaque('СЛОВО ПРОСВІТИ','З архіву · From the archive',420,124,'#5a1a1e')),roughness:.8,emissive:0x2a0a0c,emissiveIntensity:.3})),EX-.03,1.3,dz,root);sign.rotation.y=-Math.PI/2;
        for(const part of [top,under,sign,...legs])mark(part,data);
        SLOVO.items.forEach((item,i)=>{const link={type:'intl-link',title:item.title,author:item.card,url:item.url,also:item.en,kicker:'«СЛОВО ПРОСВІТИ» · THE SLOVO PROSVITY ARCHIVE',label:item.label,action:'READ'};
          const page=add(own(new THREE.PlaneGeometry(.34,.48)),own(new THREE.MeshStandardMaterial({map:clipping(item.name,item.kicker,item.title),roughness:.9})),dx+.02,.826,dz+(i?.4:-.4),root);
          page.rotation.set(-Math.PI/2,0,i?.06:-.05);mark(page,link)});
        block(dx,dz,.95,1.72)}
      // The five retellings in one frame, three over two: each cutting opens its own article; the frame's card names all five.
      {const WW=EX,py=2.35,pz=AZ+8.7;
        const frame=add(own(new THREE.BoxGeometry(.04,1.66,1.3)),MAT.darkWood,WW,py,pz,root);
        const mount=add(own(new THREE.PlaneGeometry(1.2,1.56)),own(new THREE.MeshStandardMaterial({color:0x2b2620,roughness:.95})),WW-.025,py,pz,root);mount.rotation.y=-Math.PI/2;
        mark(frame,{type:'intl-card',title:'Про цю читальню писали · Also written about this room',author:'Про цю читальню розповіли в листопаді 2026 року ще «Укрінформ», «ТиКиїв» і «Шотам» українською, Inkorr англійською, Foro3D іспанською. Торкніться вирізки, щоб її прочитати. (Ukrinform, TyKyiv and Shotam in Ukrainian, Inkorr in English and Foro3D in Spanish also told the story of this room in November 2026. Touch a cutting to read it.)',action:'READ'});
        RETOLD.forEach((r,i)=>{const link={type:'intl-link',title:r.title,author:r.card,url:r.url,kicker:'УКРАЇНСЬКА ЧИТАЛЬНЯ · THE UKRAINIAN READING ROOM',label:r.label,action:'READ'};
          const face=add(own(new THREE.PlaneGeometry(.37,.52)),own(new THREE.MeshStandardMaterial({map:clipping(r.name,r.kicker,r.title),roughness:.9})),WW-.03,py+(i<3?.3:-.3),pz+(i<3?[-.4,0,.4][i]:[-.2,.2][i-3]),root);face.rotation.y=-Math.PI/2;
          mark(face,link)})}

      // The postcard from Akademik Vernadsky, pinned to the east wall south of the cuttings.
      {const WW=EX,face=own(canvasTexture((c,W,H)=>{c.fillStyle='#f4eedc';c.fillRect(0,0,W,H);
          const sky=c.createLinearGradient(0,0,0,H*.62);sky.addColorStop(0,'#2b4a7a');sky.addColorStop(1,'#e7b98f');c.fillStyle=sky;c.fillRect(10,10,W-20,H*.62-10);
          c.fillStyle='#eef3f6';c.beginPath();c.moveTo(10,H*.5);for(let x=10;x<=W-10;x+=W/10)c.lineTo(x,H*(.3+.1*Math.abs(Math.sin(x*.03))));c.lineTo(W-10,H*.62);c.lineTo(10,H*.62);c.fill();
          c.fillStyle='#c9c2b4';c.fillRect(W*.36,H*.44,W*.3,H*.1);c.fillStyle='#5a6a7a';c.fillRect(W*.35,H*.42,W*.32,H*.025);
          c.strokeStyle='#222';c.lineWidth=2;c.beginPath();c.moveTo(W*.7,H*.54);c.lineTo(W*.7,H*.3);c.stroke();c.fillStyle='#1f5fbf';c.fillRect(W*.7,H*.3,W*.1,H*.04);c.fillStyle='#f2c230';c.fillRect(W*.7,H*.34,W*.1,H*.04);
          for(const x of [.16,.22,.86]){c.fillStyle='#1a1a1a';c.beginPath();c.ellipse(W*x,H*.56,W*.018,H*.04,0,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.ellipse(W*x+2,H*.565,W*.009,H*.026,0,0,7);c.fill()}
          c.fillStyle='#1d2a44';c.textAlign='center';c.font=`bold ${Math.round(H*.085)}px Georgia`;c.fillText('ВІТАННЯ З АНТАРКТИДИ',W/2,H*.76);
          c.font=`italic ${Math.round(H*.06)}px Georgia`;c.fillText('«Академік Вернадський» · Greetings from Antarctica',W/2,H*.87)},384,256)),
        data={type:'intl-card',title:POSTCARD.title,author:POSTCARD.card,action:'READ'};
        const card=add(own(new THREE.PlaneGeometry(.36,.24)),own(new THREE.MeshStandardMaterial({map:face,roughness:.85})),WW-.03,1.7,AZ+10.2,root);card.rotation.y=-Math.PI/2;card.rotation.z=.04;mark(card,data);
        add(own(new THREE.SphereGeometry(.012,6,4)),MAT.brass,WW-.04,1.81,AZ+10.2,root)}

      // A trembita, the Hutsuls' long wooden horn bound in birch bark, standing in the north-east corner between the racks'
      // end and Kateryna, under a small plaque: blow it, and the reader is on the polonyna of Kotsiubynsky's Shadows of
      // Forgotten Ancestors (carpathians.js).
      if(carpathians){const tx=EX-.32,tz=cz-d/2+1.02;
        const bark=own(canvasTexture((c,W,H)=>{c.fillStyle='#d8cfb8';c.fillRect(0,0,W,H);for(let y=0;y<H;y+=10){c.fillStyle='rgba(60,40,24,.6)';c.fillRect(0,y,W,2)}c.fillStyle='#7a5636';c.fillRect(0,H-12,W,12)},16,256));
        const horn=add(own(new THREE.CylinderGeometry(.022,.06,3.2,10)),own(new THREE.MeshStandardMaterial({map:bark,roughness:.8})),tx,1.62,tz,root);horn.rotation.set(-.06,0,-.07);
        const foot=add(own(new THREE.CylinderGeometry(.05,.06,.07,10)),MAT.darkWood,tx-.004,.04,tz+.004,root);
        const sign=add(own(new THREE.PlaneGeometry(.95,.3)),own(new THREE.MeshStandardMaterial({map:own(plaque('ТРЕМБІТА','Тіні забутих предків · The polonyna',420,132,'#3a2412')),roughness:.8,emissive:0x2a1a0a,emissiveIntensity:.3})),EX-.03,1.6,tz+.62,root);sign.rotation.y=-Math.PI/2;
        const reach=add(own(new THREE.BoxGeometry(.6,2.2,.6)),own(new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false})),tx,1.1,tz,root);
        const data={type:'intl-trembita',title:'Трембіта',author:'Трембіта, довга гуцульська труба з дерева, обвита берестом. Нею перегукуються в Карпатах і сповіщають горам про радість і смерть. Затрубіть, і ви на полонині з «Тіней забутих предків» Михайла Коцюбинського (1911). (A trembita, the Hutsuls’ long wooden horn bound in birch bark, with which the Carpathians call to each other and tell the mountains of joy and of death. Blow it, and you are on the mountain pasture of Kotsiubynsky’s Shadows of Forgotten Ancestors.)',action:'BLOW'};
        for(const part of [horn,foot,sign,reach])mark(part,data);block(tx,tz,.5,.5)}

      // The Peresopnytsia Gospel under glass in the middle of the west side (peresopnytsia-book.js): a plinth, the
      // facsimile open in a cradle at Mark's portrait and the first page of his Gospel, which face each other in the book.
      if(gospel){const gx=cx-6,gz=cz-.5,g=new THREE.Group();g.position.set(gx,0,gz);root.add(g);
        const leaves=gospel.folios?Object.keys(gospel.folios).length:10;
        const data={type:'intl-gospel',title:'Пересопницьке Євангеліє',author:`Факсиміле Пересопницького Євангелія (1556–1561), на якому складають присягу президенти України, розгорнуте на початку Євангелія від Марка. (The Peresopnytsia Gospel, a facsimile: ${leaves} of its pages, on board leaves.)`,action:'OPEN'};
        const wood=MAT.darkWood,brass=MAT.brass;
        const plinth=add(own(new THREE.BoxGeometry(1.5,.95,1.05)),wood,0,.475,0,g);add(own(new THREE.BoxGeometry(1.6,.06,1.15)),wood,0,.97,0,g);
        const pageW=.5,pageH=.5*1820/1190;
        const page=(key,side)=>{const mat=own(new THREE.MeshStandardMaterial({color:0xd8cdb6,roughness:.9,emissive:0xffffff,emissiveIntensity:.1}));
          new THREE.TextureLoader().load(`assets/peresopnytsia/${key}-case.jpg`,texture=>{if(!built.ukrainian)return texture.dispose();texture.colorSpace=THREE.SRGBColorSpace;own(texture);mat.map=texture;mat.emissiveMap=texture;mat.needsUpdate=true});
          const hinge=new THREE.Group();hinge.position.set(side*.01,1.09,0);hinge.rotation.z=side*-.16;g.add(hinge);
          const m=add(own(new THREE.PlaneGeometry(pageW,pageH)),mat,side*pageW/2,0,0,hinge);m.rotation.x=-Math.PI/2;return m};
        const left=page('mark',-1),right=page('l129',1);
        for(const side of [-1,1]){const wedge=add(own(new THREE.BoxGeometry(.54,.08,pageH+.03)),wood,side*.27,.95,0,g);wedge.rotation.z=side*-.16}
        const glass=own(new THREE.MeshStandardMaterial({color:0xdfeee8,transparent:true,opacity:.045,roughness:.05,depthWrite:false}));
        const pane=add(own(new THREE.BoxGeometry(1.42,.5,1.05)),glass,0,1.25,0,g);
        const post=own(new THREE.BoxGeometry(.03,.5,.03));for(const [sx,sz] of [[-1,-1],[1,-1],[-1,1],[1,1]])add(post,brass,sx*.71,1.25,sz*.525,g);
        for(const sz of [-1,1])add(own(new THREE.BoxGeometry(1.45,.03,.03)),brass,0,1.5,sz*.525,g);
        const label=add(own(new THREE.PlaneGeometry(1.05,.3)),own(new THREE.MeshStandardMaterial({map:own(plaque('ПЕРЕСОПНИЦЬКЕ ЄВАНГЕЛІЄ','The Peresopnytsia Gospel · 1556–1561 · a facsimile',560,160,'#1d2a3d')),roughness:.85,emissive:0x3a2a12,emissiveIntensity:.3})),0,.7,.53,g);
        for(const part of [plinth,pane,left,right,label])mark(part,data);block(gx,gz,1.8,1.4)}

      // Beauplan's map (BEAUPLAN) on a sloping map table in front of the north racks, south at the top, the library's red
      // rings drawn on it and a brass pin in each; a pin lights its writers' books in the room for a while (a pale glow
      // behind each, one shared material; no light), and the map itself opens large in the picture card.
      {const MX=cx,MZ=cz-4.9,MW=1.6,MH=MW*BEAUPLAN.size[1]/BEAUPLAN.size[0],tilt=.44,cy=1.05,g=new THREE.Group();
        g.position.set(MX,cy,MZ);g.rotation.x=-(Math.PI/2-tilt);root.add(g);
        const mapMat=own(new THREE.MeshStandardMaterial({color:0xd8cdb6,roughness:.85,emissive:0xffffff,emissiveIntensity:.03}));
        const map=add(own(new THREE.PlaneGeometry(MW,MH)),mapMat,0,0,.035,g);
        const [IW,IH]=BEAUPLAN.size,local=([px,py])=>[(px/IW-.5)*MW,(.5-py/IH)*MH];
        new THREE.TextureLoader().load('assets/pictures/ua-beauplan-1648.jpg',photo=>{const img=photo.image;photo.dispose();if(!built.ukrainian)return;
          const tex=own(canvasTexture((c,W,H)=>{c.drawImage(img,0,0,W,H);c.lineWidth=7;c.font='italic bold 46px Georgia, serif';c.textBaseline='middle';
            for(const p of BEAUPLAN.places){const [x,y]=p.at,[lx,ly]=p.label;c.strokeStyle='rgba(160,20,10,.95)';c.beginPath();c.arc(x,y,26,0,Math.PI*2);c.stroke();
              c.textAlign=lx<0?'right':'left';const tx=x+lx*38,ty=y+ly*38;c.lineWidth=10;c.strokeStyle='rgba(240,228,200,.92)';c.strokeText(p.name,tx,ty);c.fillStyle='#9a1508';c.fillText(p.name,tx,ty);c.lineWidth=7}},IW,IH));
          mapMat.map=tex;mapMat.emissiveMap=tex;mapMat.color.set(0xcfc2a6);mapMat.needsUpdate=true});
        const top=add(own(new THREE.BoxGeometry(MW+.16,MH+.16,.06)),MAT.darkWood,0,0,-.01,g);
        // Legs to the floor under each corner of the sloping top.
        const rise=Math.sin(tilt)*MH/2,run=Math.cos(tilt)*MH/2;
        for(const sx of [-1,1])for(const sz of [-1,1]){const hgt=cy-sz*rise-.06;box(.07,hgt,.07,MAT.darkWood,MX+sx*(MW/2-.02),hgt/2,MZ+sz*run*.9)}
        box(MW,.05,.05,MAT.darkWood,MX,.22,MZ);block(MX,MZ,MW+.3,run*2+.3);
        const label=add(own(new THREE.PlaneGeometry(.9,.24)),own(new THREE.MeshStandardMaterial({map:own(plaque('УКРАЇНА БОПЛАНА','Beauplan’s Ukraine · 1648 · south at the top',560,150,'#1d2a3d')),roughness:.85,emissive:0x3a2a12,emissiveIntensity:.3})),MX,cy-rise-.17,MZ+run+.05,root);
        const card={type:'intl-beauplan',title:BEAUPLAN.card[0],author:BEAUPLAN.card[1],action:'LOOK CLOSELY'};
        for(const part of [map,top,label])mark(part,card);
        // The pins: a brass head on each ring, and a clear disc round it to touch.
        const head=own(new THREE.SphereGeometry(.016,10,8)),disc=own(new THREE.CircleGeometry(.06,16)),clear=own(new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,colorWrite:false}));
        BEAUPLAN.places.forEach((p,index)=>{const [x,y]=local(p.at),data={type:'intl-beauplan',index,title:p.name,author:p.card,action:'TOUCH THE PIN'};
          add(own(new THREE.CylinderGeometry(.003,.003,.04,4)),MAT.brass,x,y,.055,g).rotation.x=Math.PI/2;
          mark(add(head,MAT.brass,x,y,.075,g),data);mark(add(disc,clear,x,y,.08,g),data)});
        // The glow behind a lit book, faded in and out over GLOW seconds.
        const GLOW=16,glowGeo=own(new THREE.PlaneGeometry(1.04,1.32)),glowMat=own(new THREE.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));
        let glows=[],since=-1e9;
        room.beauplan=index=>{for(const m of glows)m.removeFromParent();glows=[];const words=BEAUPLAN.places[index].authors;
          for(const mesh of room.books){const author=mesh.userData.book?.author||'',home=mesh.userData.home;if(!home||!words.some(w=>author.includes(w)))continue;
            const glow=new THREE.Mesh(glowGeo,glowMat);glow.position.copy(home.position);glow.quaternion.copy(home.quaternion);glow.translateZ(-.04);root.add(glow);glows.push(glow)}
          since=time;return glows.length};
        room.ticks.push(t=>{if(!glows.length)return;const age=t-since;if(age>GLOW){for(const m of glows)m.removeFromParent();glows=[];glowMat.opacity=0;return}
          glowMat.opacity=Math.min(1,age*2,(GLOW-age)/3)*(.6+.25*Math.sin(age*3))})}

      // A didukh, the sheaf of the Christmas table, from Christmas Eve (24 December) to Vodokhreshche (19 January, by the old calendar).
      const now=today(),md=now.getMonth()*100+now.getDate();
      if(md>=1124||md<=19){const dx=EX-.45,dz=AZ-3.05,dummy=new THREE.Object3D();
        const straw=own(new THREE.MeshStandardMaterial({color:0xd8b24a,roughness:.8}));
        const N=72,stalks=own(new THREE.InstancedMesh(own(new THREE.CylinderGeometry(.007,.009,1,4)),straw,N)),ears=own(new THREE.InstancedMesh(own(new THREE.SphereGeometry(.024,6,5).scale(1,3.2,1)),straw,N));
        for(let i=0;i<N;i++){const a=i*2.4,r=.03+(i%7)*.016,lean=.1+(i%5)*.05,top=new THREE.Vector3(dx+Math.cos(a)*(r+lean*.9),1.18+(i%4)*.05,dz+Math.sin(a)*(r+lean*.9));
          const base=new THREE.Vector3(dx+Math.cos(a)*r*.6,.12,dz+Math.sin(a)*r*.6),mid=base.clone().add(top).multiplyScalar(.5);
          dummy.position.copy(mid);dummy.lookAt(top);dummy.rotateX(Math.PI/2);dummy.scale.set(1,base.distanceTo(top),1);dummy.updateMatrix();stalks.setMatrixAt(i,dummy.matrix);
          dummy.position.copy(top);dummy.scale.set(1,1,1);dummy.updateMatrix();ears.setMatrixAt(i,dummy.matrix)}
        root.add(stalks,ears);const tie=add(own(new THREE.TorusGeometry(.075,.018,6,16)),own(new THREE.MeshStandardMaterial({color:0xb3202a,roughness:.6})),dx,.62,dz,root);tie.rotation.x=Math.PI/2;
        const didukh={type:'intl-card',title:'Дідух',author:'Сніп із колосків, який на Святвечір ставлять на покуті, на почесному місці в хаті. За давнім звичаєм, у ньому на свята гостюють духи предків. (A didukh, the sheaf of wheat set in the place of honour on Christmas Eve.)',action:'READ'};
        for(const thing of [stalks,ears,tie])mark(thing,didukh);block(dx,dz,.6,.6)}

      // For the Day of Remembrance of the Victims of the Holodomor: a candle in a glass with ears of wheat, on a small
      // stand where the didukh stands at Christmas (the two are never out together). The reader lights it.
      if(holodomorWeek(now)||askedFor('holodomor')){const hx=EX-.45,hz=AZ-3.05;
        const stand=box(.5,.9,.5,MAT.darkWood,hx,.45,hz);box(.56,.04,.56,MAT.darkWood,hx,.92,hz);
        const glass=add(own(new THREE.CylinderGeometry(.075,.07,.2,14,1,true)),own(new THREE.MeshStandardMaterial({color:0xe8f0f0,transparent:true,opacity:.25,roughness:.1,side:THREE.DoubleSide})),hx,1.04,hz,root);
        const candle=add(own(new THREE.CylinderGeometry(.05,.05,.16,12)),own(new THREE.MeshStandardMaterial({color:0xf2ead6,roughness:.6})),hx,1.02,hz,root);
        const flame=add(own(new THREE.ConeGeometry(.024,.08,10)),own(new THREE.MeshStandardMaterial({color:0xffc060,emissive:0xff9a30,emissiveIntensity:2.2,transparent:true,opacity:.92})),hx,1.15,hz,root);flame.visible=false;
        const wheat=own(new THREE.MeshStandardMaterial({color:0xd8b24a,roughness:.8}));
        for(let i=0;i<7;i++){const a=(i-3)*.16,len=.5,stalk=add(own(new THREE.CylinderGeometry(.005,.006,len,4)),wheat,hx+.13+Math.sin(a)*len/2,.94+Math.cos(a)*len/2,hz+(i%2?.04:-.04),root);stalk.rotation.z=-a;
          const ear=add(own(new THREE.SphereGeometry(.018,6,5)),wheat,hx+.13+Math.sin(a)*len,.94+Math.cos(a)*len+.03,hz+(i%2?.04:-.04),root);ear.scale.set(1,3,1);ear.rotation.z=-a}
        const words='У четверту суботу листопада Україна вшановує пам’ять жертв голодоморів, насамперед Голодомору 1932–1933 років, коли радянська влада штучним голодом убила мільйони українців. О 16:00 в Україні й по всьому світу запалюють у вікнах свічки. (On the fourth Saturday of November Ukraine remembers the victims of the Holodomor of 1932–1933, the famine by which the Soviet regime killed millions of Ukrainians. At four in the afternoon, candles are lit in windows in Ukraine and around the world.)';
        const unlit={type:'intl-holodomor',title:'Запали свічку',author:words,action:'LIGHT A CANDLE'},lit={type:'intl-card',title:'Свічка пам’яті',author:words,action:'READ'};
        const parts=[stand,glass,candle];for(const part of parts)mark(part,unlit);block(hx,hz,.6,.6);
        room.lightCandle=()=>{flame.visible=true;for(const part of parts)part.userData=lit};
        room.ticks.push(t=>{if(!flame.visible)return;const k=1+Math.sin(t*8.3)*.08+Math.sin(t*21.1)*.05;flame.scale.set(1/k,k,1/k)})}
    }

    // ---------- the books ----------
    function shelf(key){return [...new Set(arrivals(key))].map(id=>findBook(id)).filter(Boolean)}
    // One book is out on each lectern each night, a different one tomorrow.
    const apart=(def,book)=>!!def&&((def.memorial||[]).includes(book.title)||(def.children||[]).includes(book.title)||book.title===def.boot);
    function featured(key='spanish',list=shelf(key)){list=list.filter(book=>!apart(ROOMS[key],book));
      // From the Day of Ukrainian Writing and Language to 9 November, Kotliarevsky's Eneida, the first book in the modern literary language.
      if(key==='ukrainian'&&eneidaDays(today())){const eneida=list.find(book=>book.title==='Енеїда');if(eneida)return eneida}
      return list.length?list[((dayNumber()%list.length)+list.length)%list.length]:null}

    // ---------- the door, beside the visitors' book ----------
    function buildDoor(){
      const g=new THREE.Group();g.name='international-door';g.position.set(DOOR.x,0,DOOR.z);g.rotation.y=DOOR.yaw;scene.add(g);
      const mark=(object,data)=>{object.userData=data;interactables.push(object);return object};
      // A stone doorcase round the navy door, its lintel cut with the word for books in each of the wing's languages.
      if(hangWing(g,'spanish',{data:doorData,mark,...(doorKit?.readingRoom?.('THE INTERNATIONAL WING','Eight languages, eight reading rooms')||{}),fanlight:true,fanColor:0x9a6a3a})){
        for(const side of [-1,1]){add(new THREE.BoxGeometry(.36,4.1,.3),MAT.stone,side*1.52,2.05,.1,g);add(new THREE.BoxGeometry(.5,.18,.38),MAT.stone,side*1.52,4.18,.12,g);add(new THREE.BoxGeometry(.5,.32,.38),MAT.stone,side*1.52,.16,.12,g)}
        add(new THREE.BoxGeometry(3.5,.66,.34),MAT.stone,0,4.6,.12,g);add(new THREE.BoxGeometry(3.8,.12,.44),MAT.stone,0,4.99,.14,g);
        mark(add(new THREE.PlaneGeometry(3.3,.46),new THREE.MeshStandardMaterial({map:carved('LIBROS · LIVROS · LIVRES · 書 · LIBRI · КНИЖКИ',1024,144,`Georgia,${CJK}`),roughness:.9}),0,4.6,.295,g),doorData)}
      else mark(add(new THREE.BoxGeometry(1.9,3.1,.14),new THREE.MeshStandardMaterial({color:DOOR_LOOKS.spanish.color,roughness:.75}),0,1.55,.08,g),doorData);
      // The way to the Ukrainian Reading Room, beside the wing's door: a blue board with a sunflower, and sunflowers in a jar.
      // Either one takes the reader through the wing and straight into the room.
      const ukrainianSign=canvasTexture((c,W,H)=>{c.fillStyle='#1f4f9a';c.fillRect(0,0,W,H*.62);c.fillStyle='#f2c230';c.fillRect(0,H*.62,W,H*.38);
        c.strokeStyle='#d7ae60';c.lineWidth=12;c.strokeRect(6,6,W-12,H-12);c.textAlign='center';c.textBaseline='middle';
        c.fillStyle='#ffd54a';c.font='bold 58px Georgia';c.fillText('УКРАЇНСЬКА',W/2,H*.17);c.fillText('ЧИТАЛЬНЯ',W/2,H*.32);
        c.fillStyle='#ffffff';c.font='italic 38px Georgia';c.fillText('The Ukrainian Reading Room',W/2,H*.49);
        c.fillStyle='#1f2a44';c.font='34px Georgia';c.fillText('Заходьте · Come in →',W/2,H*.8)},640,420);
      const signData={type:'intl-ukraine',title:'Українська читальня',author:'Класика українською мовою, від Котляревського й Шевченка до Лесі Українки, Франка й Коцюбинського. Заходьте! (The Ukrainian Reading Room, through the International Wing: Ukrainian classics, each with a librarian’s note in Ukrainian and English. Come in!)',action:'ENTER'};
      add(new THREE.BoxGeometry(1.58,1.08,.04),MAT.darkWood||MAT.stone,2.6,1.95,.1,g);
      mark(add(new THREE.PlaneGeometry(1.48,.98),new THREE.MeshStandardMaterial({map:ukrainianSign,emissive:0xffffff,emissiveMap:ukrainianSign,emissiveIntensity:.6,roughness:.8}),2.6,1.95,.125,g),signData);
      const flowers=sunflowerJar(g,2.6,.45,.4);flowers.group.scale.setScalar(1.25);mark(flowers.jar,signData);mark(flowers.heads,signData);
      const l=new THREE.PointLight(0xffc27a,1.1,5,2);l.position.set(0,3.9,1.1);g.add(l);
    }

    // ---------- a room ----------
    function buildRoom(key){
      const def=ROOMS[key],{cx,cz,w,d,h}=def,root=new THREE.Group();root.name=`international-${key}`;
      const room=built[key]={root,owned:[],ours:[],books:[],blockers:[],ticks:[]};
      const own=thing=>{room.owned.push(thing);return thing};
      const box=(bw,bh,bd,material,x,y,z,parent=root)=>add(own(new THREE.BoxGeometry(bw,bh,bd)),material,x,y,z,parent);
      const mark=(object,data)=>{object.userData=data;interactables.push(object);room.ours.push(object);return object};
      const block=(x,z,bw,bd)=>room.blockers.push({minX:x-bw/2,maxX:x+bw/2,minZ:z-bd/2,maxZ:z+bd/2});
      // A language room has walls, woods, a floor and a ceiling of its own (language-rooms.js).
      const look=languageRooms?.look(key,own,w,d),mats=look?{...MAT,darkWood:look.wood}:MAT;
      const wall=wallTint?.(look?look.wall:window.createRoomRefit?.LOOKS[key]?.wall||[1,1.2,1.4])||wallMaterial||own(new THREE.MeshStandardMaterial({color:look?0xc8bfa8:0x7a5236,roughness:.92})),tiles=own(tileTexture(def.tiles));tiles.wrapS=tiles.wrapT=THREE.RepeatWrapping;
      box(w,.3,d,look?.floor||MAT.wood,cx,-.15,cz);box(w,.25,d,look?.ceiling||mats.darkWood,cx,h+.12,cz);
      const N=cz-d/2,S=cz+d/2,walls=[[box(w,h,.3,wall,cx,h/2,N),w,h,.3],[box(.3,h,d,wall,cx-w/2,h/2,cz),.3,h,d]];
      const dado=[[cx,N+.17,w-.4,.05,w],[cx-w/2+.17,cz,.05,d-.4,d]];
      // A room with a bay (the Ukrainian room's memorials) has an opening in its south wall under a lintel, and the bay
      // behind it: its own floor, lower ceiling, three walls and dado.
      if(def.bay){const B=bayBox(def),b0=B.cx-B.w/2,b1=B.cx+B.w/2,BS=S+B.d,bh=def.bay.h;
        for(const [x0,x1] of [[cx-w/2,b0],[b1,cx+w/2]]){const len=x1-x0,in0=Math.max(x0,cx-w/2+.2),in1=Math.min(x1,cx+w/2-.2);
          walls.push([box(len,h,.3,wall,(x0+x1)/2,h/2,S),len,h,.3]);dado.push([(in0+in1)/2,S-.17,in1-in0,.05,in1-in0])}
        walls.push([box(B.w,h-bh,.3,wall,B.cx,bh+(h-bh)/2,S),B.w,h-bh,.3]);box(B.w+.3,.24,.42,mats.darkWood,B.cx,bh-.12,S);
        box(B.w,.3,B.d,MAT.wood,B.cx,-.15,B.cz);box(B.w,.25,B.d,mats.darkWood,B.cx,bh+.12,B.cz);
        walls.push([box(.3,bh,B.d,wall,b0,bh/2,B.cz),.3,bh,B.d],[box(.3,bh,B.d,wall,b1,bh/2,B.cz),.3,bh,B.d],[box(B.w+.3,bh,.3,wall,B.cx,bh/2,BS),B.w+.3,bh,.3]);
        dado.push([b0+.17,B.cz,.05,B.d-.2,B.d],[b1-.17,B.cz,.05,B.d-.2,B.d],[B.cx,BS-.17,B.w-.4,.05,B.w])}
      else{walls.push([box(w,h,.3,wall,cx,h/2,S),w,h,.3]);dado.push([cx,S-.17,w-.4,.05,w])}
      // A room with an annex (the Ukrainian room's children's room) has an open arch in its east wall, in the middle of
      // the annex's wall, which need not be the middle of the room's.
      if(def.annex){const AZ=def.annex.cz,ln=AZ-ARCH.half-N,ls=S-AZ-ARCH.half;
        for(const [len,z,dl,dz] of [[ln,N+ln/2,ln-.2,N+.2+(ln-.2)/2],[ls,S-ls/2,ls-.2,S-.2-(ls-.2)/2]]){walls.push([box(.3,h,len,wall,cx+w/2,h/2,z),.3,h,len]);dado.push([cx+w/2-.17,dz,.05,dl,dl])}
        walls.push([box(.3,h-ARCH.h,ARCH.half*2,wall,cx+w/2,ARCH.h+(h-ARCH.h)/2,AZ),.3,h-ARCH.h,ARCH.half*2])}
      else{walls.push([box(.3,h,d,wall,cx+w/2,h/2,cz),.3,h,d]);dado.push([cx+w/2-.17,cz,.05,d-.4,d])}
      finishWalls?.(walls);
      // The tiled dado, 1.1 m high all round, capped with a wooden rail.
      for(const [x,z,sw,sd,len] of dado){
        const t=own(tiles.clone());t.repeat.set(Math.round(len/.55),2);box(sw,1.1,sd,own(new THREE.MeshStandardMaterial({map:t,roughness:.45})),x,.55,z);box(sw,.07,sd+.06,mats.darkWood,x,1.13,z)}
      const sign=add(own(new THREE.PlaneGeometry(def.hub?9.5:6,def.hub?1.1:.86)),own(new THREE.MeshStandardMaterial({map:own(plaque(def.sign,def.sub,def.hub?1500:1100,def.hub?174:158,'#1d2a3d',def.font)),roughness:.8,emissive:0x5a3a18,emissiveIntensity:.3})),cx,def.hub?h-.8:5.28,cz-d/2+.24,root);
      mark(sign,{type:'intl-card',title:def.card[0],author:def.card[1],action:'READ'});
      // Every national-language room, and the central lobby, shares the library's visitors' book.
      placeVisitorsBook?.({parent:root,x:cx+(def.visitors?.[0]??8),z:cz+d/2-(def.visitors?.[1]??3.5),mark,own,language:def.language||'en'});
      if(def.hub){buildHub({cx,cz,w,d,h,box,own,mark,root,block,room});scene.add(root);refit?.(root,'hub',{size:[w,d]});return}
      // Books face-out on sloping racks: three tiers along the north wall, three along the west wall.
      // A room with a window in its west wall (def.window) has racks on the north wall only, so they are set closer: twelve
      // columns to a tier instead of ten.
      const spots=[],cols=def.window?12:10,pitch=22/cols;
      for(let row=0;row<3;row++)for(let i=0;i<cols;i++)spots.push({x:cx-11+pitch/2+i*pitch,z:cz-d/2+.42,y:1.62+row*1.12,yaw:0});
      if(!def.window)for(let row=0;row<3;row++)for(let i=0;i<6;i++)spots.push({x:cx-w/2+.42,z:cz-5.5+i*2.05,y:1.62+row*1.12,yaw:Math.PI/2});
      // Dark wooden bookcases behind the racks, with uprights between the columns and a cornice along the top.
      box(22.6,3.45,.06,mats.darkWood,cx,2.84,cz-d/2+.2);box(22.8,.14,.46,mats.darkWood,cx,4.6,cz-d/2+.36);
      for(let i=0;i<=cols;i++)box(.07,3.45,.4,mats.darkWood,cx-11+i*pitch,2.84,cz-d/2+.38);
      for(let row=0;row<3;row++)box(22.4,.05,.36,mats.darkWood,cx,1.1+row*1.12,cz-d/2+.36);
      block(cx,cz-d/2+.4,w,.8);
      if(!def.window){box(.06,3.45,12.8,mats.darkWood,cx-w/2+.2,2.84,cz);box(.46,.14,13,mats.darkWood,cx-w/2+.36,4.6,cz);
        for(let i=0;i<=6;i++)box(.4,3.45,.07,mats.darkWood,cx-w/2+.38,2.84,cz-6.52+i*2.05);
        for(let row=0;row<3;row++)box(.36,.05,12.6,mats.darkWood,cx-w/2+.36,1.1+row*1.12,cz);
        block(cx-w/2+.4,cz,.8,d)}else block(cx-w/2+.25,cz,.5,d);
      const list=shelf(key),geometry=own(new THREE.BoxGeometry(.78,1.04,.05));
      const placeBook=(book,spot)=>{const mesh=add(geometry,own(bookMaterial(book)),spot.x,spot.y,spot.z,root);mesh.rotation.order='YXZ';mesh.rotation.y=spot.yaw;mesh.rotation.x=-.1;
        mesh.userData={type:'book',book,loaded:false,international:true,wingRoom:key,home:{position:mesh.position.clone(),quaternion:mesh.quaternion.clone(),parent:root}};
        interactables.push(mesh);room.ours.push(mesh);room.books.push(mesh);return mesh};
      const corner=def.corner,inCorner=book=>!!corner&&corner.ids.includes(book.id);
      const racked=list.filter(book=>!inCorner(book)&&!apart(def,book));
      racked.slice(0,spots.length).forEach((book,i)=>placeBook(book,spots[i]));
      // The stacks (def.stacks): wall cases on the west wall either side of the window (until 22 November 2026 they were
      // two freestanding double-sided cases in the middle of the room; the owner wanted them on a wall) for the books
      // beyond the north racks: each `cols` columns and four tiers, books facing into the room, under a sign.
      if(def.stacks){const more=racked.slice(spots.length),stackSpots=[],ROWS=[.82,1.94,3.06,4.18],WX=cx-w/2,H=4.8;
        const sign=own(plaque('З ВІКІДЖЕРЕЛ','From Wikisource · перевірені книжки',1100,158,'#1d2a3d',def.font));
        for(const st of def.stacks){const z=cz+st.z,z0=z-st.len/2,pitch=st.len/st.cols;
          box(.06,H,st.len,mats.darkWood,WX+.27,H/2,z);box(.5,.14,st.len+.1,mats.darkWood,WX+.45,H+.07,z);box(.46,.1,st.len,mats.darkWood,WX+.45,.05,z);
          for(const y of ROWS)box(.36,.05,st.len,mats.darkWood,WX+.47,y-.52,z);
          for(let i=0;i<=st.cols;i++)box(.4,H,.07,mats.darkWood,WX+.46,H/2,z0+i*pitch);
          const p=add(own(new THREE.PlaneGeometry(st.len-.4,.5)),own(new THREE.MeshStandardMaterial({map:sign,roughness:.8,emissive:0x5a3a18,emissiveIntensity:.3})),WX+.31,H+.45,z,root);
          p.rotation.y=Math.PI/2;mark(p,{type:'intl-card',title:STACKS_CARD[0],author:STACKS_CARD[1],action:'READ'});
          block(WX+.45,z,.9,st.len+.1);
          for(const y of ROWS)for(let i=0;i<st.cols;i++)stackSpots.push({x:WX+.52,z:z0+pitch/2+i*pitch,y,yaw:Math.PI/2})}
        // Tier by tier from the bottom, the cases taking turns, so neither is bare while the other is full.
        stackSpots.sort((s,t)=>s.y-t.y);more.slice(0,stackSpots.length).forEach((book,i)=>placeBook(book,stackSpots[i]))}
      // A room's own corner shelf (the French room's Rayon suisse): a short case of two tiers on the east wall.
      if(corner){const ex=cx+w/2,held=corner.ids.map(id=>list.find(book=>book.id===id)).filter(Boolean);
        box(.06,2.4,8.8,mats.darkWood,ex-.2,2.3,cz);box(.46,.14,9,mats.darkWood,ex-.36,3.52,cz);for(let i=0;i<=4;i++)box(.4,2.4,.07,mats.darkWood,ex-.38,2.3,cz-4.4+i*2.2);
        for(let row=0;row<2;row++)box(.36,.05,8.6,mats.darkWood,ex-.36,1.1+row*1.12,cz);block(ex-.4,cz,.8,9);
        held.slice(0,8).forEach((book,i)=>placeBook(book,{x:ex-.42,z:cz-3.3+(i%4)*2.2,y:1.62+Math.floor(i/4)*1.12,yaw:-Math.PI/2}));
        const board=add(own(new THREE.PlaneGeometry(3.4,.6)),own(new THREE.MeshStandardMaterial({map:own(plaque(corner.sign,corner.sub,900,160,'#23170e')),roughness:.8,emissive:0x5a3a18,emissiveIntensity:.25})),ex-.18,4.15,cz,root);board.rotation.y=-Math.PI/2;
        mark(board,{type:'intl-card',title:corner.card[0],author:corner.card[1],action:'READ'});
        if(corner.flag){// The white cross on red, beside the sign.
          const flag=own(canvasTexture((c,W,H)=>{c.fillStyle='#d52b1e';c.fillRect(0,0,W,H);c.fillStyle='#ffffff';c.fillRect(W*.41,H*.19,W*.18,H*.62);c.fillRect(W*.19,H*.41,W*.62,H*.18)},64,64));
          const mesh=add(own(new THREE.PlaneGeometry(.5,.5)),own(new THREE.MeshStandardMaterial({map:flag,roughness:.7})),ex-.18,4.15,cz-2.1,root);mesh.rotation.y=-Math.PI/2}}
      if(key==='ukrainian')dressUkrainian({cx,cz,w,d,box,own,mark,root,block,placeBook,list,room,def});
      if(key==='italian')dressItalian({cx,cz,w,d,own,mark,block,root});
      // Door signs, and the Latin room's door in its east wall to the Italian.
      const doorSign=(signText,signSub,font,x,z,yaw,data)=>{const board=add(own(new THREE.PlaneGeometry(2.6,.5)),own(new THREE.MeshStandardMaterial({map:own(plaque(signText,signSub,780,150,'#23170e',font)),roughness:.8,emissive:0x5a3a18,emissiveIntensity:.25})),x,4.95,z,root);board.rotation.y=yaw;mark(board,data)};
      const plainDoor=(x,z,yaw,color,data)=>{const slab=box(1.9,3.1,.16,own(new THREE.MeshStandardMaterial({color,roughness:.7})),x,1.55,z);slab.rotation.y=yaw;mark(slab,data)};
      const eastDoor=(z,wing,data,signText,signSub,font='Georgia')=>{const x=cx+w/2-.2;
        if(!hangWing(root,wing,{data,mark,x,z,yaw:-Math.PI/2,own}))plainDoor(x,z,Math.PI/2,DOOR_LOOKS[wing].color,data);
        doorSign(signText,signSub,font,x-.14,z,-Math.PI/2,data);block(x-.3,z,.6,2.4)};
      // From Virgil to Dante: the Latin room's east wall opens on the Italian.
      if(key==='latin')eastDoor(ROOM_DOORS['italian-latin'].z,'italian',{type:'intl-go',room:'italian',door:'italian-latin',title:'Sala di lettura in italiano',author:'Classici in italiano, ciascuno con una nota della bibliotecaria. (The Italian Reading Room.)',action:'ENTER'},'SALA DI LETTURA IN ITALIANO','Entrate · The Italian Reading Room');
      // The reading table, with a lamp, and the lectern by the door with tonight's book.
      box(4.2,.08,1.6,mats.darkWood,cx+1.5,.78,cz+1.2);for(const [dx,dz] of [[-1.9,-.6],[1.9,-.6],[-1.9,.6],[1.9,.6]])box(.1,.74,.1,mats.darkWood,cx+1.5+dx,.39,cz+1.2+dz);block(cx+1.5,cz+1.2,4.4,1.8);
      const leather=own(new THREE.MeshStandardMaterial({color:look?.seat??0x5b2418,roughness:.75}));
      // The four chairs can be sat in: the library's own seats (game.js), which open one of this room's books.
      const bookIds=list.filter(book=>book.title!==def.boot).map(book=>book.id);
      for(const [dx,dz,yaw] of [[-1,-1.35,0],[1,-1.35,0],[-1,1.35,Math.PI],[1,1.35,Math.PI]]){const chair=new THREE.Group();chair.position.set(cx+1.5+dx,0,cz+1.2+dz);chair.rotation.y=yaw;root.add(chair);const seat=box(.5,.08,.5,leather,0,.46,0,chair),back=box(.5,.6,.08,leather,0,.78,-.24,chair);for(const [lx,lz] of [[-.2,-.2],[.2,-.2],[-.2,.2],[.2,.2]])box(.05,.44,.05,mats.darkWood,lx,.22,lz,chair);
        if(registerSeat&&bookIds.length){registerSeat([seat,back],chair,new THREE.Vector3(0,1.28,.08),yaw+Math.PI,{title:def.seat[0],author:def.seat[1],bookIds,wingRoom:key});room.ours.push(seat,back)}}
      box(.1,.5,.1,MAT.brass,cx+1.5,1.07,cz+1.2);add(own(new THREE.CylinderGeometry(.16,.3,.24,14,1,true)),own(new THREE.MeshStandardMaterial({color:def.shade,emissive:def.shade,emissiveIntensity:.7,roughness:.5,side:THREE.DoubleSide})),cx+1.5,1.38,cz+1.2,root);
      if(look)languageRooms.dress(key,{cx,cz,w,d,h,own,mark,root,block,room,bookIds,placeBook,held:name=>shelf(name),titled:title=>[...list,...['polish-irish','polish-short','polish-english'].flatMap(shelf)].find(b=>b.title===title),
        wall:(src,mat,own)=>{if(typeof document==='undefined')return;new THREE.TextureLoader().load(src,texture=>{if(!built[key])return texture.dispose();texture.colorSpace=THREE.SRGBColorSpace;own(texture);mat.map=mat.emissiveMap=texture;mat.color.set(0xb8b2a6);mat.emissive?.set?.(0xffffff);mat.emissiveIntensity=.16;mat.needsUpdate=true})}});
      const pick=featured(key,list);
      if(pick){const lx=cx-4,lz=cz+d/2-2.6;box(.5,1.05,.4,mats.darkWood,lx,.52,lz);const top=box(.8,.05,.6,mats.darkWood,lx,1.1,lz);top.rotation.x=.3;block(lx,lz,.8,.7);
        const card=own(plaque(def.lectern,def.lecternSub||'',420,def.lecternSub?96:70,'#1d2a3d',def.font));const label=add(own(new THREE.PlaneGeometry(.8,def.lecternSub?.18:.14)),own(new THREE.MeshStandardMaterial({map:card,roughness:.8,emissive:0xffffff,emissiveMap:card,emissiveIntensity:.3})),lx,1.34,lz-.2,root);label.rotation.x=-.2;
        const mesh=placeBook(pick,{x:lx,y:1.42,z:lz-.02,yaw:0});mesh.rotation.x=-1.05;mesh.userData.home.quaternion.copy(mesh.quaternion);mesh.userData.featured=true}
      // The way out, back to the lobby (the Italian, back to whichever room the reader came in from: see italianExit).
      const exit=key==='italian'?italianExit({type:'intl-go',action:'RETURN'})
        :{type:'intl-go',room:'hub',back:key,title:'The International Wing',author:({spanish:'Volver al ala internacional. ',portuguese:'Voltar à ala internacional. ',chinese:'回到國際館。',french:'Retour à l’aile internationale. ',latin:'Redi. ',polish:'Z powrotem do skrzydła międzynarodowego. ',ukrainian:'Назад до Міжнародного крила. '}[key]||'')+'Back to the International Wing.',action:'RETURN'};
      if(!hangWing(root,key,{data:exit,mark,x:cx,z:cz+d/2-.2,yaw:Math.PI,label:EXIT_LABELS[key],own}))plainDoor(cx,cz+d/2-.2,0,DOOR_LOOKS[key].color,exit);
      room.exit=exit;scene.add(root);if(!look)refit?.(root,key,{size:[w,d]});
    }
    // The Italian room's way out goes back through the door the reader came in by: to the Latin room, or the Spanish.
    function italianExit(exit){
      const door=via.italian==='italian-latin'?'italian-latin':'italian';
      return Object.assign(exit,{room:outOf(door),back:door},door==='italian-latin'
        ?{title:'Conclave Latinum',author:'Torna alla sala latina. Back to the Latin Reading Room.'}
        :{title:'The International Wing',author:'Torna all’ala internazionale. Back to the International Wing.'})}

    // The wing's two lamps, moved to the room the reader is in: one overhead, one on the reading table.
    function placeLamps(key){
      if(!lamps){lamps=[new THREE.PointLight(0xffe2b0,7,16,2),new THREE.PointLight(0xfff0d0,2.4,5,2)];for(const l of lamps)scene.add(l)}
      const {cx,cz,h,annex}=ROOMS[key];lamps[0].intensity=languageRooms?.LOOKS[key]?11:7;lamps[0].distance=languageRooms?.LOOKS[key]?22:16;lamps[0].position.set(cx,h-.4,cz-1);
      // A room with an annex (the Ukrainian room's children's room) sends its second lamp there; its table lamp glows anyway.
      if(annex){lamps[1].position.set(annex.cx,annex.h-.75,annex.cz);lamps[1].intensity=10;lamps[1].distance=20;lamps[1].color?.setHex?.(0xffd9a0)}
      else{lamps[1].position.set(cx+1.5,1.5,cz+1.2);lamps[1].intensity=2.4;lamps[1].distance=5;lamps[1].color?.setHex?.(0xfff0d0)}
    }

    // ---------- walking ----------
    const inBox=(b,x,z)=>x>b.cx-b.w/2&&x<b.cx+b.w/2&&z>b.cz-b.d/2&&z<b.cz+b.d/2;
    // A room's bay (def.bay): its box, from the room's middle and its south wall.
    function bayBox(def){const {x0,x1,depth}=def.bay;return {cx:def.cx+(x0+x1)/2,cz:def.cz+def.d/2+depth/2,w:x1-x0,d:depth}}
    const inRoom=(def,x,z)=>inBox(def,x,z)||!!def.annex&&inBox(def.annex,x,z)||!!def.bay&&inBox(bayBox(def),x,z);
    const roomAt=(x,z)=>Object.keys(ROOMS).find(key=>inRoom(ROOMS[key],x,z))||null;
    function contains(x,z){return !!roomAt(x,z)}
    function floorAt(x,z){return contains(x,z)?slideHeight(x,z)??0:null}
    function allowed(x,z){
      const key=roomAt(x,z);if(!key)return false;const def=ROOMS[key],r=player.radius||.42;
      // In the room or its annex: the walls are the walls of whichever the reader is in, but not across the arch.
      // In its bay: the bay's own three walls; from the room, into the bay only through the opening.
      const bay=def.bay&&bayBox(def),b=def.annex&&inBox(def.annex,x,z)?def.annex:def;
      if(bay&&inBox(bay,x,z)){if(x-r<bay.cx-bay.w/2+.45||x+r>bay.cx+bay.w/2-.45||z+r>bay.cz+bay.d/2-.45)return false}
      else{const arch=!!def.annex&&Math.abs(z-def.annex.cz)<ARCH.half-r;
        const opening=!!bay&&b===def&&x-r>bay.cx-bay.w/2+.45&&x+r<bay.cx+bay.w/2-.45;
        if(x-r<b.cx-b.w/2+.45&&!(arch&&b===def.annex)||x+r>b.cx+b.w/2-.45&&!(arch&&b===def)||z-r<b.cz-b.d/2+.45||z+r>b.cz+b.d/2-.45&&!opening)return false}
      // On the slide a change of floor is one step at a time: no climbing on from the side, no stepping off the top.
      if(b===def.annex){const here=floorAt(player.pos.x,player.pos.z)??0,there=slideHeight(x,z)??0;if(Math.abs(there-here)>.45)return false;if(there>0)return true}
      return !(built[key]?.blockers||[]).some(b=>x+r>b.minX&&x-r<b.maxX&&z+r>b.minZ&&z-r<b.maxZ);
    }

    // ---------- doing things ----------
    function enterChildren(){const K=CHILDREN_ROOM;via.ukrainian='ukrainian';activate('ukrainian');placeLamps('ukrainian');move(K.cx+3,K.cz+K.d/2-1.4,0);playSample?.('doorOpen',.8,1.1);
      showNotice('Дитяча кімната. Казки для найменших і повісті для старших, рукавичка й шість захованих літер. За аркою — Українська читальня. (The Children’s Room. Through the arch is the Ukrainian Reading Room.)',10);
      analytics?.track('Room Explored',{room:'international-wing-ukrainian'})}
    function enter(key='hub',door=key){
      const def=ROOMS[key]||ROOMS.hub;key=ROOMS[key]?key:'hub';
      via[key]=ROOM_DOORS[door]&&opensOn(door)===key?door:key;if(key==='italian'&&built.italian)italianExit(built.italian.exit);
      activate(key);placeLamps(key);move(def.cx,def.cz+def.d/2-1.4,0);playSample?.('doorOpen',.8,.96);
      showNotice(def.welcome(featured(key)),9);
      analytics?.track('Room Explored',{room:key==='hub'?'international-wing':`international-wing-${key}`});
    }
    // Leontovych's Shchedryk on the bandura: its four-note figure (B flat, A, B flat, G) in bars of three, eight times,
    // with the bass stepping down from G to D in the second four bars.
    function playShchedryk(){const beat=.34,Bb=466.16,A=440,G=392,bass=[0,0,0,0,196,174.61,155.56,146.83];let at=0;
      for(let bar=0;bar<8;bar++){for(const [freq,beats] of [[Bb,1],[A,.5],[Bb,.5],[G,1]]){tone(freq,at,beats*beat+.5,.06,'bandura');at+=beats*beat}
        if(bass[bar])tone(bass[bar],at-3*beat,3*beat+.4,.05,'bandura')}
      return at+1}
    function interact(object){
      const data=object?.userData;if(!data||typeof data.type!=='string'||!data.type.startsWith('intl-'))return false;
      if(data.type==='intl-room')return !!languageRooms?.interact(object);
      if(data.type==='intl-door'){through(data,()=>enter('hub'));return true}
      if(data.type==='intl-ukraine'){through(doorData,()=>enter('ukrainian'));return true}
      if(data.type==='intl-go'){
        // Back from another room: out through its door, into the room it opens from (the lobby, or the Latin room).
        through(data,()=>{if(data.back){const from=ROOM_DOORS[data.back]||ROOM_DOORS.portuguese,into=outOf(data.back);activate(into);placeLamps(into);move(from.x-Math.sin(-from.yaw)*1.8,from.z-Math.cos(from.yaw)*1.8,from.yaw);playSample?.('doorOpen',.8,1);showNotice(`${ROOMS[into].card[0]}.`,3)}
        else enter(data.room,data.door)});
        return true;
      }
      if(data.type==='intl-exit'){through(data,()=>{move(DOOR.x+Math.sin(DOOR.yaw)*1.9,DOOR.z+Math.cos(DOOR.yaw)*1.9,DOOR.yaw+Math.PI);playSample?.('doorOpen',.8,1);showNotice('The Grand Hall again, beside the visitors’ book.',3)});return true}
      if(data.type==='intl-card'){showNotice(`${data.title}: ${data.author}`,9);return true}
      if(data.type==='intl-children'){through(data,()=>enterChildren());return true}
      if(data.type==='intl-children-out'){through(data,()=>{const kx=ROOM_DOORS.ukrainian.x+4.2;activate('hub');placeLamps('hub');move(kx,ROOM_DOORS.ukrainian.z+1.6,Math.PI);playSample?.('doorOpen',.8,1.1);showNotice('Міжнародне крило. (The International Wing.)',4)});return true}
      if(data.type==='intl-slide'){built.ukrainian?.slide?.();return true}
      if(data.type==='intl-kitten'){const k=built.ukrainian?.kitten;if(k?.stroke())showNotice(`Котик муркоче. (The kitten purrs.) ${data.author}`,8);else showNotice(`${data.title}: ${data.author}`,8);return true}
      if(data.type==='intl-treats'){const k=built.ukrainian?.kitten;showNotice(k?.shake()?'Шурх-шурх! Котик біжить по ласощі. (Shake, shake! The kitten comes running for a treat.)':'Котик уже наївся ласощів. Спробуй згодом. (The kitten has had enough treats for now. Try again later.)',6);return true}
      if(data.type==='intl-pea'){const room=built.ukrainian;if(!room?.showMace)return true;
        try{storage?.setItem(PEA_KEY,'1')}catch(e){}room.showMace();
        showNotice(`Горошина! ${KOTYHOROSHKO.pea} А в кутку тепер стоїть його булава. (And in the corner now stands his mace.)`,16);
        analytics?.track('Secret Found',{secret:'kotyhoroshko-pea'});return true}
      // A card that opens a page elsewhere: in a new tab, leaving the library where it was.
      if(data.type==='intl-history'){const h=HISTORY[data.index],doc=h&&HISTORY_DOCS[h.doc];if(doc&&showPicture){showPicture({kicker:'УКРАЇНСЬКА ЧИТАЛЬНЯ · THE UKRAINIAN READING ROOM',title:data.title,src:`assets/pictures/${h.doc}.jpg`,caption:`${doc.caption} ${h.card}`,credit:doc.credit});return true}showNotice(`${data.title}: ${data.author}`,14);return true}
      if(data.type==='intl-link'){if(openLink)openLink({kicker:data.kicker||'',title:data.title,text:data.author,url:data.url,label:data.label||'Read more',also:data.also});else showNotice(`${data.title}: ${data.author}`,12);return true}
      if(data.type==='intl-mitten'){const room=built.ukrainian;if(!room?.mittenNext)return true;const {kind,words}=room.mittenNext();
        if(tone){if(kind==='dog')for(const [i,f] of [196,196,174.6].entries())tone(f,i*.22,.18,.08,'piano');else tone(880+Math.random()*220,0,.12,.03,'bandura')}
        showNotice(words,kind==='dog'||kind==='bear'?14:9);
        if(kind==='dog'){let first=true;try{first=storage?.getItem('athenaeum-rukavychka')!=='1';storage?.setItem('athenaeum-rukavychka','1')}catch(e){}if(first)analytics?.track('Secret Found',{secret:'rukavychka'})}return true}
      if(data.type==='intl-letter'){const found=lettersFound();found.add(data.index);try{storage?.setItem(LETTERS_KEY,JSON.stringify([...found]))}catch(e){}
        built.ukrainian?.showLetters?.();playSample?.('pageTurn',.5,1.4);const all=found.size===LETTERS.length;
        showNotice(all?`${data.author}. Усі шість! К-А-Л-И-Н-А: КАЛИНА. Літери чекають на дитячій полиці. (All six! They spell КАЛИНА, kalyna, the guelder rose, and wait for you on the children’s shelf.)`:`${data.author}. Знайдено ${found.size} з ${LETTERS.length}. (Found ${found.size} of ${LETTERS.length}.)`,all?12:6);
        if(all)analytics?.track('Secret Found',{secret:'kalyna-letters'});return true}
      if(data.type==='intl-slava'){const first=!slavaFound();try{storage?.setItem(SLAVA_KEY,'1')}catch(e){}built.ukrainian?.revealSlava?.();playSample?.('pageTurn',.6,.8);
        showNotice('Книжка подається, і за нею на задній стінці полиці вирізано: «Слава Україні!» — «Героям слава!» (The book tips out, and carved into the back of the shelf behind it: “Glory to Ukraine!” “Glory to the heroes!”)',12);
        if(first)analytics?.track('Secret Found',{secret:'slava-ukraini'});return true}
      if(data.type==='intl-boot'){const room=built.ukrainian;try{storage?.setItem(BOOT_KEY,'1')}catch(e){}
        if(room){const card=room.bootCard();for(const part of room.bootParts)part.userData=card;room.showBootBook()}
        showNotice('За халявою — маленька саморобна книжечка, списана дрібним почерком. На засланні Шевченкові заборонили писати й малювати, і він ховав вірші в чоботі. (Tucked in the boot: a tiny handmade notebook of poems, as Shevchenko hid his in exile. It lies on the trunk now.)',10);
        playSample?.('pageTurn',.7,.9);analytics?.track('Secret Found',{secret:'shevchenko-boot'});return true}
      if(data.type==='intl-beauplan'){
        if(data.index==null){if(showPicture)showPicture({kicker:'УКРАЇНСЬКА ЧИТАЛЬНЯ · THE UKRAINIAN READING ROOM',title:data.title,src:'assets/pictures/ua-beauplan-1648.jpg',large:'assets/pictures/ua-beauplan-1648-large.jpg',caption:data.author,credit:BEAUPLAN.credit});else showNotice(`${data.title}: ${data.author}`,16);return true}
        const n=built.ukrainian?.beauplan?.(data.index)||0;playSample?.('pageTurn',.35,1.6);
        showNotice(`${data.author} ${n?`На полицях засвітилося книжок: ${n}. (${n} book${n===1?'':'s'} light${n===1?'s':''} up on the shelves.)`:''}`,14);return true}
      if(data.type==='intl-gospel'){if(gospel)gospel.open();return true}
      if(data.type==='intl-trembita'){if(carpathians){if(tone)for(const [i,f] of [392,490,588,784].entries())tone(f,i*.5,.9,.06,'trembita');setTimeout(()=>carpathians(),1900)}return true}
      if(data.type==='intl-sopilka'){if(forestSong){if(tone)for(const [i,f] of [587.33,659.25,698.46,880].entries())tone(f,i*.3,.5,.05,'flute');setTimeout(()=>forestSong(),1100)}return true}
      if(data.type==='intl-holodomor'){built.ukrainian?.lightCandle?.();playSample?.('pageTurn',.4,.7);showNotice(`Свічка горить. ${data.author}`,16);return true}
      if(data.type==='intl-bandura'){showNotice(`${data.title}: ${data.author}`,12);if(tone&&time>=shchedrykUntil)shchedrykUntil=time+playShchedryk();return true}
      return false;
    }

    // ---------- lifecycle ----------
    function activate(key){if(!built[key])buildRoom(key);lastNeeded[key]=time}
    function unload(key){
      const room=built[key];if(!room)return;room.root.removeFromParent();room.root.traverse(o=>{if(o.isLight)o.userData.freed=true});delete built[key];
      for(let i=interactables.length-1;i>=0;i--)if(room.ours.includes(interactables[i]))interactables.splice(i,1);
      for(const thing of room.owned)thing.dispose?.();
      if(!Object.keys(built).length&&lamps){for(const l of lamps)l.removeFromParent();lamps=null}
    }
    function update(t){
      time=t;const {x,z}=player.pos,here=roomAt(x,z);
      if(here){activate(here);placeLamps(here);for(const tick of built[here].ticks)tick(t)}
      if(Math.hypot(x-DOOR.x,z-DOOR.z)<PRELOAD)activate('hub');
      for(const [key,door] of Object.entries(ROOM_DOORS))if(here===outOf(key)&&Math.hypot(x-door.x,z-door.z)<PRELOAD)activate(opensOn(key));
      for(const key of Object.keys(built)){const room=built[key];
        if(key!==here&&t-lastNeeded[key]>KEEP&&!isHolding()&&!room.books.some(b=>b.parent!==room.root))unload(key)}
    }
    buildDoor();
    return {contains,floorAt,allowed,interact,update,enter,usesOf:key=>built[key],unload:()=>{for(const key of Object.keys(built))unload(key)},featured,roomAt,door:DOOR,room:ROOM,rooms:ROOMS,children:CHILDREN_ROOM,get kitten(){return built.ukrainian?.kitten},
      get built(){return !!built.hub},isBuilt:key=>!!built[key],
      // A back way (passages.js, the Stoa) builds a room and brings the wing's lamps to it before the reader steps in.
      activateRoom:key=>{if(!ROOMS[key])return;activate(key);placeLamps(key)},get books(){return Object.values(built).flatMap(room=>room.books)},zoneAt:(x,z)=>contains(x,z)?'international-wing':null};
  },{BOOK_PICTURES,TRANSLATIONS});
})();
