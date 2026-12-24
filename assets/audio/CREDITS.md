# Sound effect sources

These compact derivatives were prepared from files supplied by the project owner.
The original download names are retained here so their source pages and licence
terms can be checked before public release.

| Project file | Supplied source file |
| --- | --- |
| `book-pull.ogg` | `freesound_community-pulling-books-from-a-bookcase-102456.mp3` |
| `page-turn.ogg` | `mixkit-single-book-paging-1101.wav` |
| `door-open.ogg` | `soundreality-opening-door-411632.mp3` |
| `secret-door.ogg` | `tanweraman-old-door-sound-night-time-505140.mp3` |
| `machine-flap.ogg` | `split-flap-display-announcement-pragotron-solariboard-barcelona-airport-crooner.mp3` |
| `train-rumble-distant.ogg` | `vadim_makes_sound-underground-subway-station-distant-train-rumble-1-546578.mp3` |
| `train-carriage-loop.ogg` | `209972__jrosin__wales-steam-train.flac` (Freesound sound 209972 by jrosin) |
| `train-whistle.ogg` | same recording, the whistle at 3:02 |
| `painting-passage.ogg` | Kenney Impact Sounds: `impactWood_heavy_000.ogg` |
| `rocket-launch.ogg` | Kenney Sci-Fi Sounds: `thrusterFire_001.ogg` |

### Surface footsteps

The files in `footsteps/` are compact original Ogg files from Kenney's CC0
**Impact Sounds** pack:

| Project files | Kenney source files |
| --- | --- |
| `wood-000.ogg`–`wood-002.ogg` | `footstep_wood_000.ogg`–`footstep_wood_002.ogg` |
| `concrete-000.ogg`–`concrete-002.ogg` | `footstep_concrete_000.ogg`–`footstep_concrete_002.ogg` |
| `carpet-000.ogg`–`carpet-002.ogg` | `footstep_carpet_000.ogg`–`footstep_carpet_002.ogg` |
| `floorboard-creak.ogg` | `impactPlank_medium_000.ogg` |

They are used quietly and selected at runtime according to timber, stone,
carpet, stair, platform, and carriage surfaces. The heavier plank sound is an
occasional environmental creak rather than part of every step.

Processing: trimmed to the useful action, mono, high-pass filtered where
appropriate, loudness normalised, faded at clip boundaries, and encoded as Opus
in an Ogg container at 40–48 kb/s.

`painting-passage.ogg` is the original compact Ogg from Kenney's **Impact
Sounds** pack. `rocket-launch.ogg` is a 2.8-second, faded derivative of Kenney's
**Sci-Fi Sounds** thruster recording. Both source packs are dedicated to the
public domain under Creative Commons Zero (CC0 1.0):

- https://kenney.nl/assets/impact-sounds
- https://kenney.nl/assets/sci-fi-sounds
- https://creativecommons.org/publicdomain/zero/1.0/

The concealed-passage routing now distinguishes hinged doors, moving paintings,
glass cases, and heavy stone or shelf mechanisms so each uses an appropriate
effect.

Source verified 2026-09-16: TanwerAman, “Old Door Sound Night Time”,
https://pixabay.com/sound-effects/household-old-door-sound-night-time-505140/
Available under the Pixabay Content License:
https://pixabay.com/service/license-summary/

`train-carriage-loop.ogg` is a 40-second seamless loop cut from the steady
running section (0:38–1:18) of jrosin's “Wales Steam Train” recording on
Freesound (https://freesound.org/s/209972/), mixed to mono, high-passed at
30 Hz, crossfaded at the loop point and encoded as Opus at about 40 kb/s.
Its licence has not yet been checked against the Freesound page; confirm it
(and add the required attribution if it is CC BY) before public release.

`train-whistle.ogg` is the two-second whistle from the same recording
(3:02–3:04), faded out and encoded as Opus. It plays as the carriage departs;
the steam sigh on arrival is synthesised in `game.js`.

### Clio's meows

Clio's three short voices replaced a single long, falling meow that sounded plaintive. Both sources are dedicated to
the public domain under CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/):

| Project file | Source |
| --- | --- |
| `cat-meow-0.ogg` | Tsester, “2015-11-24.νιαούρισμα.Νιάου.noise_reduced.flac”, Wikimedia Commons: a cat called Νιάου answering a touch of the hand with a rising chirrup (0:00.12–0:01.04). https://commons.wikimedia.org/wiki/File:2015-11-24.%CE%BD%CE%B9%CE%B1%CE%BF%CF%8D%CF%81%CE%B9%CF%83%CE%BC%CE%B1.%CE%9D%CE%B9%CE%AC%CE%BF%CF%85.noise_reduced.flac |
| `cat-meow-1.ogg`, `cat-meow-2.ogg` | Joseph Sardin, “Small mewing of a cat” (#0098), BigSoundBank: the third and fourth of its four mews. https://bigsoundbank.com/small-mewing-of-a-cat-s0098.html |

Processing: cut, high-passed at 180 Hz, faded, loudness normalised and encoded as Opus at 48 kb/s.

### Burns Room window rain

`rain-window.ogg` is a 2:23 mono loop made from Eryliaa's “Gentle Rain on Window” (Pixabay sound effect 350529): https://pixabay.com/sound-effects/nature-gentle-rain-on-window-350529/. The source is available under the Pixabay Content License: https://pixabay.com/service/license-summary/. It is downmixed to mono, resampled to 24 kHz, and encoded as Opus at 48 kb/s. The last four seconds are crossfaded into the first four seconds so the loop joins quietly. It is fetched only when the Burns Room is entered and is not fetched in low-bandwidth mode.

### Island sounds from Wikimedia Commons

Fetched, cut and encoded by `scripts/fetch-sounds.mjs` (Room sounds workflow), which records each source in
`sounds.json`. Mono, 48 kHz, high-passed at 60 Hz, loudness normalised to −20 LUFS and encoded as Opus at 40 kb/s.
Each is fetched only when its room is entered and never in low-bandwidth mode.

| Project file | Source |
| --- | --- |
| `pitcairn-surf.ogg` | Luftrum, “Oceanwavescrushing.ogg”, Wikimedia Commons (from Freesound sound 48412), CC BY 3.0: waves on a stony shore at Røsnæs, Denmark (0:20–1:08, its end crossfaded into its start as a loop). https://commons.wikimedia.org/wiki/File:Oceanwavescrushing.ogg |
| `galapagos-sea-lion.ogg` | New Zealand Department of Conservation, “Arctocephalus forsteri - sound.ogg”, Wikimedia Commons, CC BY 4.0: New Zealand fur seals resting on Stephens Island (0:00–0:30). Commons has no recording of the Galápagos's own sea lions or fur seals. https://commons.wikimedia.org/wiki/File:Arctocephalus_forsteri_-_sound.ogg |

### Room sounds from Wikimedia Commons (11 December 2026)

Cut, filtered and encoded as above; for a long recording with pauses the script takes its busiest stretch.

| Project file | Source |
| --- | --- |
| `canada-loon.ogg` | NPS & MSU Acoustic Atlas/Jennifer Jerrett, “Yellowstone sound library - Common Loon - 001.mp3”, Wikimedia Commons, Public domain: common loons’ tremolo calls on Yellowstone Lake (US National Park Service and Montana State University Acoustic Atlas) (1:28–1:42). https://commons.wikimedia.org/wiki/File:Yellowstone_sound_library_-_Common_Loon_-_001.mp3 |
| `walden-whippoorwill.ogg` | G. McGrane, “Whip-poor-will.ogg”, Wikimedia Commons, Public domain: a whip-poor-will in Wilkes County, North Carolina (0:19–0:31). https://commons.wikimedia.org/wiki/File:Whip-poor-will.ogg |
| `forest-owl.ogg` | W.carter, “Tawny owl calling at night in Tuntorp, Brastad, Sweden.ogg”, Wikimedia Commons, CC BY 4.0: a tawny owl calling at night at Tuntorp, Brastad, Sweden (5:10–5:22). https://commons.wikimedia.org/wiki/File:Tawny_owl_calling_at_night_in_Tuntorp,_Brastad,_Sweden.ogg |
| `roof-nightingale.ogg` | Membeth, “Nachtigall.ogg”, Wikimedia Commons, CC0: a nightingale singing (1:11–1:27). https://commons.wikimedia.org/wiki/File:Nachtigall.ogg |
| `dickinson-robin.ogg` | G. McGrane, “American Robin.ogg”, Wikimedia Commons, Public domain: American robins in North Carolina (0:32–0:44). https://commons.wikimedia.org/wiki/File:American_Robin.ogg |
| `nemo-whale.ogg` | Stimpert A, Peavey L, Friedlaender A, Nowacek D, “Humpback-Whale-Song-and-Foraging-Behavior-on-an-Antarctic-Feeding-Ground-pone.0051214.s001.oga”, Wikimedia Commons, CC BY 2.5: humpback whale song phrases from an Antarctic feeding ground (PLOS ONE 7(12): e51214, supporting file S1) (0:23–0:43). https://commons.wikimedia.org/wiki/File:Humpback-Whale-Song-and-Foraging-Behavior-on-an-Antarctic-Feeding-Ground-pone.0051214.s001.oga |
| `faroe-oystercatcher.ogg` | Unknown author, “Eurasian Oystercatcher (Haematopus ostralegus) (W HAEMATOPUS OSTRALEGUS R4 C7).ogg”, Wikimedia Commons, CC BY 4.0: Eurasian oystercatchers calling at Loch Fleet, Scotland (0:08–0:18). https://commons.wikimedia.org/wiki/File:Eurasian_Oystercatcher_(Haematopus_ostralegus)_(W_HAEMATOPUS_OSTRALEGUS_R4_C7).ogg |
| `australia-kookaburra.ogg` | Kuco, “LaughingKookaburra.ogg”, Wikimedia Commons, Public domain: a laughing kookaburra in south-west Australia (0:06–0:20). https://commons.wikimedia.org/wiki/File:LaughingKookaburra.ogg |
| `nz-morepork.ogg` | Unknown author, “Morepork-song.wav”, Wikimedia Commons, CC BY 4.0: a morepork (ruru) calling, New Zealand (0:10–0:22). https://commons.wikimedia.org/wiki/File:Morepork-song.wav |
| `railway-steam.ogg` | aradlaw, “Steam engine.ogg”, Wikimedia Commons, Public domain: a steam engine (PDSounds 632) (0:12–0:28). https://commons.wikimedia.org/wiki/File:Steam_engine.ogg |
| `scrooge-bells.ogg` | Helge Klaus Rieder, “AllSaintsChurchKirkbymoorsideCarrlion.ogg”, Wikimedia Commons, CC0: the bells of All Saints, Kirkbymoorside, North Yorkshire (0:51–1:07). https://commons.wikimedia.org/wiki/File:AllSaintsChurchKirkbymoorsideCarrlion.ogg |
| `celsus-cicadas.ogg` | DavidDelon, “Cicada orni.ogg”, Wikimedia Commons, Public domain: Cicada orni by the Hérault, France, 9 July 2006 (0:10–0:30, its end crossfaded into its start as a loop). https://commons.wikimedia.org/wiki/File:Cicada_orni.ogg |
| `mountain-cowbells.ogg` | florianreichelt, “457569 florianreichelt peaceful-sound-of-a-herd-of-cows-in-the-swiss-alps.wav”, Wikimedia Commons, CC0: a herd of cows with bells in the Dolomites (0:03–0:25, its end crossfaded into its start as a loop). https://commons.wikimedia.org/wiki/File:457569_florianreichelt_peaceful-sound-of-a-herd-of-cows-in-the-swiss-alps.wav |
| `nights-fountain.ogg` | aldor, “Fountain in toulouse.ogg”, Wikimedia Commons, Public domain: the Fontaine de la Trinité, Toulouse (0:10–0:30, its end crossfaded into its start as a loop). https://commons.wikimedia.org/wiki/File:Fountain_in_toulouse.ogg |
| `crusoe-surf.ogg` | earthcalling, “On a pebble beach.ogg”, Wikimedia Commons, Public domain: waves on a pebble beach (0:05–0:27, its end crossfaded into its start as a loop). https://commons.wikimedia.org/wiki/File:On_a_pebble_beach.ogg |

### Other readers, from Wikimedia Commons (11 December 2026)

Heard now and then in the Grand Hall, the gallery, the wings and the reading rooms; cut and encoded as above. The footsteps
crossing overhead are the library's own `footsteps/wood-000.ogg`, `wood-001.ogg` and `wood-002.ogg` (Kenney, CC0, above), muffled.

| Project file | Source |
| --- | --- |
| `readers-pages.ogg` | cori, “Old book.ogg”, Wikimedia Commons, Public domain: leafing through an old book (0:53–1:03). https://commons.wikimedia.org/wiki/File:Old_book.ogg |
| `readers-chair.ogg` | chocoholic, “Creaky wooden swivel chair.ogg”, Wikimedia Commons, Public domain: a creaky wooden swivel chair (0:00–0:06). https://commons.wikimedia.org/wiki/File:Creaky_wooden_swivel_chair.ogg |
| `readers-pencil.ogg` | gypsygirl, “Pencil scratchings.ogg”, Wikimedia Commons, Public domain: a pencil scratching on paper (0:39–0:45). https://commons.wikimedia.org/wiki/File:Pencil_scratchings.ogg |
| `readers-dictionary.ogg` | ezwa, “Looking up a word in the dictionary.ogg”, Wikimedia Commons, Public domain: looking up a word in a dictionary (0:10–0:22). https://commons.wikimedia.org/wiki/File:Looking_up_a_word_in_the_dictionary.ogg |
| `reading-room-air.ogg` | el_mar, “20121112 TU Delft Library, quiet study room - general ambience - SoundCloud - el mar.ogg”, Wikimedia Commons, CC BY 3.0: a quiet study room in the library of TU Delft, the Netherlands, 12 November 2012 (1:00–1:30, its end crossfaded into its start as a loop). https://commons.wikimedia.org/wiki/File:20121112_TU_Delft_Library,_quiet_study_room_-_general_ambience_-_SoundCloud_-_el_mar.ogg |
| `tahiti-ute.ogg` | Tefanake, Reia and Moratai, “Ute (1950).ogg”, Mareva record no. 115 (via the Free Music Archive), Wikimedia Commons, Public domain: a traditional song of Tahiti (0:04–0:49). https://commons.wikimedia.org/wiki/File:Ute_(1950).ogg |

Walden's distant whistle is `train-whistle.ogg` (above), heard through a low-pass filter. The Arctic Room's ice is
synthesised in `room-ambience.js`.

### The library ladder (13 December 2026)

Commons has no recording of a library ladder; these were chosen from a survey of it by their spectrograms.

| Project file | Source |
| --- | --- |
| `ladder-roll.ogg` | Work With Sounds / Konrad Gutkowski, “WWS Handleverrailtrolley.ogg”, Wikimedia Commons, CC BY 4.0: the wheels of a hand-lever rail trolley in a railway depot (0:13–0:22), played a little faster for the ladder's ride along its rail. https://commons.wikimedia.org/wiki/File:WWS_Handleverrailtrolley.ogg |
| `ladder-squeal.ogg` | MKFI, “Squeaky door hinge.ogg”, Wikimedia Commons, Public domain: a squeaky storage locker door hinge (0:02–0:05), for the ladder stopping at the end of the rail. https://commons.wikimedia.org/wiki/File:Squeaky_door_hinge.ogg |

### Christmas (24 December 2026)

Played only in the Christmas season (`christmas-sounds.js`). The church bells are `scrooge-bells.ogg` (above), heard
through a low-pass filter. All from Wikimedia Commons.

| Project file | Source |
| --- | --- |
| `carol-wenceslas.ogg` | Chorus of the U.S. Army Band “Pershing's Own”, “U.S. Army Band - Good King Wenceslaus.ogg”, Public domain (a work of the U.S. federal government). https://commons.wikimedia.org/wiki/File:U.S._Army_Band_-_Good_King_Wenceslaus.ogg |
| `carol-wassail.ogg` | Chorus of the U.S. Army Band “Pershing's Own”, “U.S. Army Band - Here We Come A-wassailing.ogg”, Public domain (as above). https://commons.wikimedia.org/wiki/File:U.S._Army_Band_-_Here_We_Come_A-wassailing.ogg |
| `carol-angels.ogg` | The U.S. Army Band, “U.S. Army Band - Angels We Have Heard on High.ogg”, sung a cappella, Public domain (as above). https://commons.wikimedia.org/wiki/File:U.S._Army_Band_-_Angels_We_Have_Heard_on_High.ogg |
| `carol-rose.ogg` | Chorus of the U.S. Army Band “Pershing's Own”, “U.S. Army Band - Lo How a Rose.ogg”, Public domain (as above). https://commons.wikimedia.org/wiki/File:U.S._Army_Band_-_Lo_How_a_Rose.ogg |
| `carol-silent-night.ogg` | From the U.S. Army Band's album Christmas With The Chorus, “Silent Night (choral).ogg”, Public domain (as above). https://commons.wikimedia.org/wiki/File:Silent_Night_(choral).ogg |
| `christmas-sleigh.ogg` | The Midnite Wolf, “Sleigh bells.wav”, CC0. https://commons.wikimedia.org/wiki/File:Sleigh_bells.wav |
| `record-god-rest.ogg` | “The Carol Singers”, “God Rest You Merry, Gentlemen.ogg”, Edison Blue Amberol 3346, Public domain. https://commons.wikimedia.org/wiki/File:God_Rest_You_Merry,_Gentlemen.ogg |
| `record-stille-nacht.ogg` | Ernestine Schumann-Heink, “Gruber - Schumann-Heink - Stille Nacht.ogg”, Public domain. https://commons.wikimedia.org/wiki/File:Gruber_-_Schumann-Heink_-_Stille_Nacht.ogg |
| `record-symphony.ogg` | Prince's Orchestra, “Christmas symphony (1912 sound recording).mp3”, from the Library of Congress National Jukebox, Public domain. https://commons.wikimedia.org/wiki/File:Christmas_symphony_(1912_sound_recording).mp3 |
| `record-shchedryk.ogg` | Ukrainian choir conducted by Oleksandr Koshyts, New York, “Shchedryk's "Carol of the Bells" (1922).oga”, Public domain. https://commons.wikimedia.org/wiki/File:Shchedryk%27s_%22Carol_of_the_Bells%22_(1922).oga |
