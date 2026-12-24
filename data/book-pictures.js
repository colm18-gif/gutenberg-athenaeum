// Pictures for the reader's Pictures button, by book number: the pictures printed in an old public-domain edition of the
// book, from Project Gutenberg's illustrated HTML (scripts/fetch-book-illustrations.mjs, Book illustrations workflow,
// into assets/illustrations/<id>), each looked at before it was listed. `printed` is the caption the edition printed under
// the picture, word for word as Gutenberg transcribed it (a test checks it against the survey); `caption` is the
// library's own, and says only what the book and the edition say.
window.ATHENAEUM_BOOK_PICTURES=(()=>{
  const carol='John Leech, for the first edition (Chapman & Hall, December 1843): four hand-coloured etchings and four wood engravings. From the library’s own edition, Project Gutenberg eBook #46. Public domain.';
  const holmes='Sidney Paget, drawn for the Strand Magazine (July 1891 to June 1892), from Project Gutenberg’s illustrated edition, eBook #48320. Public domain.';
  const alice='Arthur Rackham’s colour plates for William Heinemann’s edition (London, 1907), from Project Gutenberg’s illustrated edition, eBook #28885. Public domain.';
  const island='Louis Rhead (1857–1926), named as illustrator in the library’s own edition, Project Gutenberg eBook #120. Public domain.';
  const p=(id,file,title,caption,credit,printed)=>({src:`assets/illustrations/${id}/${file}`,kicker:'',title,caption,credit,...(printed?{printed}:{})});
  const looking='John Tenniel’s drawings of 1871, as printed in Macmillan’s edition (London, 1907): whole pages of the copy in Polona, the National Library of Poland’s digital library, on Wikimedia Commons. Public domain.';
  // A page photographed whole, fetched from Commons by scripts/fetch-maps.mjs into assets/pictures (pictures.json).
  const t=(key,title,caption)=>({src:`assets/pictures/tenniel-${key}.jpg`,kicker:'',title,caption,credit:looking,commons:true});
  const smit='Joseph Smit, for H. N. Hutchinson’s Extinct Monsters (Chapman & Hall, fifth edition), from the library’s own edition, Project Gutenberg eBook #42584. Public domain.';
  const park='A wood engraving from Richard Owen’s guide of 1854 to the monsters at the Crystal Palace, the library’s own edition, Project Gutenberg eBook #62414. Public domain.';
  const list={
    11:[
      p(11,'f0002-image.jpg','Alice','The frontispiece: Rackham’s Alice, signed and dated 1907.',alice),
      p(11,'p0022-insert2.jpg','The Pool of Tears','Chapter II. Alice swims in the pool of her own tears, among the creatures that have fallen into it.',alice),
      p(11,'p0028-insert2.jpg','A Caucus-Race and a Long Tale','Chapter III. When the Dodo calls the race over, “they all crowded round it, panting, and asking, ‘But who has won?’”',alice),
      p(11,'p0036-insert2.jpg','The Rabbit Sends in a Little Bill','Chapter IV. The White Rabbit takes Alice for his housemaid: “Why, Mary Ann, what are you doing out here?”',alice),
      p(11,'p0050-insert2.jpg','Advice from a Caterpillar','Chapter V. The Caterpillar on his mushroom, with his hookah.',alice),
      p(11,'p0070-insert2.jpg','Pig and Pepper','Chapter VI. In the Duchess’s kitchen, “an unusually large saucepan flew close by it, and very nearly carried it off.”',alice),
      p(11,'p0074-insert2.jpg','Pig and Pepper','Chapter VI. The Duchess’s baby “grunted again, so violently, that she looked down into its face in some alarm.”',alice),
      p(11,'p0084-insert2.jpg','A Mad Tea-Party','Chapter VII. The Hatter, the March Hare and the Dormouse at the long table under the tree.',alice),
      p(11,'p0100-insert2.jpg','The Queen’s Croquet-Ground','Chapter VIII. “The Queen turned angrily away from him, and said to the Knave ‘Turn them over!’”',alice),
      p(11,'p0116-insert2.jpg','The Queen’s Croquet-Ground','Chapter VIII. “The Queen never left off quarrelling with the other players, and shouting ‘Off with his head!’”',alice),
      p(11,'p0132-insert2.jpg','The Lobster Quadrille','Chapter X. Alice with the Gryphon and the Mock Turtle on the shore.',alice),
      p(11,'p0140-insert2.jpg','Who Stole the Tarts?','Chapter XI. The King and Queen of Hearts on their throne, and the court assembled for the trial.',alice),
      p(11,'p0158-insert2.jpg','Alice’s Evidence','Chapter XII. “At this the whole pack rose up into the air, and came flying down upon her.”',alice)],
    12:[
      t('frontispiece','The White Knight','The frontispiece: the White Knight, from Chapter VIII, with Alice beside his horse.'),
      t('glass','Through the glass','Chapter I, Looking-Glass House. Alice on the chimney-piece, going through the glass.'),
      t('jabberwock','Jabberwocky','Chapter I. The poem Alice finds in a Looking-glass book: “The Jabberwock, with eyes of flame” comes whiffling through the tulgey wood. The verse under the picture is printed backwards, as Alice first saw it.'),
      t('flowers','The Garden of Live Flowers','Chapter II. Alice talks with the Tiger-lily and the Rose.'),
      t('running','Faster! Faster!','Chapter II. The Red Queen runs Alice along, and still cries “Faster! Faster!”, and they stay in the same place.'),
      t('railway','Looking-Glass Insects','Chapter III. Alice in the railway carriage, with the gentleman dressed in white paper, and the Guard at the window.'),
      t('tweedles','Tweedledum and Tweedledee','Chapter IV. The two brothers, side by side, in the wood.'),
      t('walrus','The Walrus and the Carpenter','Chapter IV. Tweedledee’s recitation: the Walrus and the Carpenter among the Oysters on the beach.'),
      t('sheep','Wool and Water','Chapter V. The Sheep at her knitting, in the little dark shop.'),
      t('humpty','Humpty Dumpty','Chapter VI. Humpty Dumpty on his wall, and Alice below.'),
      t('knights','The Rules of Battle','Chapter VIII. The Red Knight and the White Knight fight for Alice, who watches from behind a tree: “You will observe the Rules of Battle, of course?”'),
      t('white-knight','It’s my own invention','Chapter VIII. Alice walks beside the White Knight and his horse, hung about with his inventions.'),
      t('crown','A golden crown','Chapter IX. Alice reaches the eighth square and finds something on her head: “It was a golden crown.”'),
      t('queen-alice','Queen Alice','Chapter IX. At the arched doorway marked QUEEN ALICE, the Frog comes to answer.'),
      t('kitten','Waking','Chapter XI, all of it on one page: “—and it really was a kitten, after all.”')],
    46:[
      p(46,'titlepage.jpg','The title page','A Christmas Carol in Prose, Being a Ghost Story of Christmas, as it came out in December 1843.',carol),
      p(46,'01.jpg','Marley’s Ghost','Stave One. Marley’s ghost comes through the heavy door into Scrooge’s room, wrapped in the chain he forged in life.',carol),
      p(46,'02.jpg','Ghosts of Departed Usurers','Stave One. At the window, the air full of phantoms wandering and moaning, every one of them in chains.',carol),
      p(46,'03.jpg','Mr. Fezziwig’s Ball','Stave Two. The Ghost of Christmas Past shows Scrooge the Christmas Eve dance at the warehouse where he was apprenticed.',carol),
      p(46,'04.jpg','Scrooge Extinguishes the First of the Three Spirits','Stave Two. Scrooge presses the extinguisher-cap down on the Ghost of Christmas Past, and cannot hide its light.',carol),
      p(46,'05.jpg','Scrooge’s Third Visitor','Stave Three. The Ghost of Christmas Present, in a green robe bordered with fur, on a throne of good things to eat.',carol),
      p(46,'06.jpg','Ignorance and Want','Stave Three. The two children the Ghost of Christmas Present keeps under its robe: “This boy is Ignorance. This girl is Want.”',carol),
      p(46,'07.jpg','The Last of the Spirits','Stave Four. The Ghost of Christmas Yet to Come points Scrooge to a neglected grave.',carol),
      p(46,'08.jpg','Scrooge and Bob Cratchit','Stave Five. A changed Scrooge tells Bob he will raise his salary, and they will talk it over that afternoon over a Christmas bowl of smoking bishop.',carol)],
    120:[
      p(120,'0028.jpg','The map','Flint’s chart of the island as Rhead drew it, in a carved border, with its compass rose and a ship at anchor.',island),
      p(120,'0041a.jpg','Black Dog Appears and Disappears','Chapter II, at the door of the Admiral Benbow: “the next instant I saw Black Dog in full flight, and the captain hotly pursuing.”',island),
      p(120,'0114m.jpg','What I Heard in the Apple-Barrel','Chapter XI. Rhead’s head-piece for the chapter: the barrel on the Hispaniola where Jim overhears Silver.',island),
      p(120,'0153.jpg','The Man of the Island','Chapter XV. “I’m poor Ben Gunn, I am.”',island),
      p(120,'0201.jpg','The Attack','Chapter XXI. “The boarders swarmed over the fence like monkeys.”',island),
      p(120,'0226m.jpg','The Cruise of the Coracle','Chapter XXIV. Rhead’s head-piece: Jim in Ben Gunn’s coracle, with the Hispaniola ahead.',island),
      p(120,'0219.jpg','Israel Hands','Chapter XXVI, a colour plate: up in the cross-trees with Jim, “the coxswain loosed his grasp upon the shrouds and plunged head first into the water.”',island),
      p(120,'0251m.jpg','“Pieces of Eight”','Chapter XXVII. Rhead’s head-piece: Jim wading ashore from the beached Hispaniola.',island),
      p(120,'0301.jpg','The Treasure-hunt: The Voice Among the Trees','Chapter XXXII. Out of the trees, a voice like Flint’s: “Darby M’Graw.”',island),
      p(120,'0317.jpg','And Last','Chapter XXXIV. “I was kept busy all day in the cave packing the minted money into bread-bags.”',island)],
    1661:[
      p(1661,'frontispiece.jpg','A Scandal in Bohemia','Holmes, disguised as a groom, is pressed into witnessing Irene Adler’s wedding.',holmes,'“THE GENTLEMAN IN THE PEW HANDED IT UP TO HER”'),
      p(1661,'illus040a.jpg','The Red-Headed League','Jabez Wilson finds the League’s office shut, and a card on the door.',holmes,'“THE DOOR WAS SHUT AND LOCKED”'),
      p(1661,'illus060a.jpg','A Case of Identity','Miss Mary Sutherland comes to Baker Street about her vanished bridegroom.',holmes,'“SHERLOCK HOLMES WELCOMED HER”'),
      p(1661,'illus080a.jpg','The Boscombe Valley Mystery','Charles McCarthy is found dead by the Boscombe Pool.',holmes,'“THEY FOUND THE BODY”'),
      p(1661,'illus122a.jpg','The Five Orange Pips','Watson reads the news of John Openshaw in the morning paper.',holmes,'“‘HOLMES,’ I CRIED, ‘YOU ARE TOO LATE’”'),
      p(1661,'illus172a.jpg','The Adventure of the Blue Carbuncle','James Ryder, the thief, on his knees on the hearth-rug at Baker Street.',holmes,'“‘HAVE MERCY!’ HE SHRIEKED”'),
      p(1661,'illus196a.jpg','The Adventure of the Speckled Band','Holmes leaves Helen Stoner at Stoke Moran before the night’s watch.',holmes,'“‘GOOD-BYE, AND BE BRAVE’”'),
      p(1661,'illus214a.jpg','The Adventure of the Engineer’s Thumb','Colonel Lysander Stark swears Victor Hatherley to secrecy.',holmes,'“‘NOT A WORD TO A SOUL’”'),
      p(1661,'illus250a.jpg','The Adventure of the Noble Bachelor','Lord St. Simon takes his leave of the supper Holmes has laid.',holmes,'“‘I WILL WISH YOU ALL A VERY GOOD NIGHT.’”'),
      p(1661,'illus278a.jpg','The Adventure of the Beryl Coronet','Holmes confronts Sir George Burnwell over the missing stones.',holmes,'“I CLAPPED A PISTOL TO HIS HEAD”'),
      p(1661,'illus292a.jpg','The Adventure of the Copper Beeches','Violet Hunter meets Holmes and Watson at Winchester.',holmes,'“‘I AM SO DELIGHTED THAT YOU HAVE COME’”')],
    42584:[
      p(42584,'plate_xi.jpg','Triceratops','The horned dinosaur of the American West, on legs that sprawl a little.',smit,'A GIGANTIC HORNED DINOSAUR, TRICERATOPS PRORSUS. Length about 25 feet.'),
      p(42584,'plate_ii.jpg','Ichthyosaurus','The fish-lizards at sea. Smit redrew this plate for a later edition, to give them the tail-fin that had been found in the meantime.',smit,'FISH-LIZARDS. Ichthyosaurus communis.'),
      p(42584,'plate_iii.jpg','Plesiosaurus','The long-necked sea-lizard, with pterodactyls going over at sunrise.',smit,'PTERODACTYLS. LONG-NECKED SEA-LIZARD. CUTTLE-FISH OR BELEMNITE. Plesiosaurus dolichodeirus. Length 22 feet.'),
      p(42584,'plate_iv.jpg','Brontosaurus','One on the bank and one in the water, where it was then thought to need to be.',smit,'A GIGANTIC DINOSAUR, BRONTOSAURUS EXCELSUS. Length nearly 60 feet.'),
      p(42584,'plate_vi.jpg','Megalosaurus','At its dinner, with its tail on the ground. At the Crystal Palace it had walked on four legs.',smit,'A CARNIVOROUS DINOSAUR, MEGALOSAURUS BUCKLANDI. Length about 25 feet.'),
      p(42584,'plate_vii.jpg','Iguanodon','Up on its hind legs since the finds at Bernissart, and with its horn moved to its thumb.',smit,'A GIGANTIC DINOSAUR, IGUANODON BERNISSARTENSIS. Length about 30 feet.'),
      p(42584,'plate_ix.jpg','Scelidosaurus','The armoured dinosaur of Dorset, sitting up. It is now thought to have gone on all fours.',smit,'AN ARMOURED DINOSAUR, SCELIDOSAURUS HARRISONI. Length 12 feet or more.'),
      p(42584,'plate_x.jpg','Stegosaurus','With one row of plates down its back. It had two, set alternately.',smit,'A GIGANTIC ARMOURED DINOSAUR, STEGOSAURUS UNGULATUS. Length about 30 feet.')],
    62414:[
      p(62414,'p00.jpg','A plan of the islands','The Geological Islands in the lake at the Crystal Palace, with the ages of the earth laid out along the shore.',park),
      p(62414,'p00b.jpg','The Secondary Island','The monsters on their island, with the Crystal Palace on the hill behind.',park),
      p(62414,'p02.jpg','Megalosaurus','The beast on four legs, with the few bones that were known drawn in where they were thought to go.',park),
      p(62414,'p03.jpg','Plesiosaurus','The sea-lizard with its skeleton inside it.',park),
      p(62414,'p05.jpg','Labyrinthodon','The creature Owen took for something like a giant frog. Kipps and Ann sit by it in Wells’s novel.',park)]
  };
  return list;
})();
