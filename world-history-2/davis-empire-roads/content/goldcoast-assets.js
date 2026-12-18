/* Round 3 Africa art slots; prompts generated from the supplied handover. */
(function(){
const list = [
  {
    "file": "map-goldcoast.png",
    "size": "1536x1024",
    "part": "Gold Coast 1900: Cozy map",
    "use": "The layout in Part 2: castle on the rocks at the upper right, sandy street, market, cocoa store, school, telegraph poles, Nana Ama’s compound, beach and canoes along the bottom. Bright coastal sun.",
    "prompt": "Cozy three-quarter top-down pixel-art game map matching the supplied Manchester reference: crisp clean HD pixels, warm colors, gentle shadows, coherent full-map view. No people or animals. The layout in Part 2: castle on the rocks at the upper right, sandy street, market, cocoa store, school, telegraph poles, Nana Ama’s compound, beach and canoes along the bottom. Bright coastal sun. Exact 3:2 whole-map layout for a 48x32-tile game: Cape Coast Castle whitewashed walls on a rocky headland in upper right x66%-97%,y2%-36%, arched south-facing gate x78%-83%,y32%-37%; sea at right beyond the rocks. Broad sandy main street across x0%-95%,y44%-55%, connected to gate. School with bell x4%-20%,y15%-37%; telegraph office with wire poles x27%-40%,y19%-37%; cocoa buyer store with sacks/scales veranda x46%-61%,y24%-41%. Cloth/fish/kenkey/palm-oil market stalls x61%-91%,y56%-70%. Nana Ama compound with open courtyard and brass-weight bench under a shade tree x4%-28%,y61%-82%. Beach with fishing canoes/nets y84%-93%; Atlantic surf at bottom y94%-100%. Buildings do not cover roads. Leave broad walkable paths and open courtyards. No text or people. Bright coastal sun. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "map-goldcoast-evening.png",
    "size": "1536x1024",
    "part": "Gold Coast 1900: Cozy map",
    "use": "The same layout at dusk, with lamps in the windows and an orange sea.",
    "prompt": "Cozy three-quarter top-down pixel-art game map matching the supplied Manchester reference: crisp clean HD pixels, warm colors, gentle shadows, coherent full-map view. No people or animals. The same layout at dusk, with lamps in the windows and an orange sea. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "castle-1.png",
    "size": "1536x1024",
    "part": "Gold Coast 1900: Panel",
    "use": "Courtyard: whitewashed walls, sea wall with old cannons, barrels and sacks, a table under an arch.",
    "prompt": "Warm painted storybook adventure-game background matching the supplied mill reference. Eye-level side view, clear level walking strip across bottom fifth. No people or animals. Courtyard: whitewashed walls, sea wall with old cannons, barrels and sacks, a table under an arch. Intended as one of three adjoining 810x540 game panels. Keep level ground at 93% height across every panel and doorways aligned. Empty space along the bottom for overlaid characters. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "castle-2.png",
    "size": "1536x1024",
    "part": "Gold Coast 1900: Panel",
    "use": "Telegraph room: a cool office, a brass telegraph key, wires along the ceiling, a wall map, a window to the sea. Flows from castle-1.",
    "prompt": "Warm painted storybook adventure-game background matching the supplied mill reference. Eye-level side view, clear level walking strip across bottom fifth. No people or animals. Telegraph room: a cool office, a brass telegraph key, wires along the ceiling, a wall map, a window to the sea. Flows from castle-1. Intended as one of three adjoining 810x540 game panels. Keep level ground at 93% height across every panel and doorways aligned. Empty space along the bottom for overlaid characters. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "castle-3.png",
    "size": "1536x1024",
    "part": "Gold Coast 1900: Panel",
    "use": "The dungeon passage: dim stone, a low arched doorway of light toward the sea at the right. Empty and quiet, with no people. Flows from castle-2.",
    "prompt": "Warm painted storybook adventure-game background matching the supplied mill reference. Eye-level side view, clear level walking strip across bottom fifth. No people or animals. The dungeon passage: dim stone, a low arched doorway of light toward the sea at the right. Empty and quiet, with no people. Flows from castle-2. Intended as one of three adjoining 810x540 game panels. Keep level ground at 93% height across every panel and doorways aligned. Empty space along the bottom for overlaid characters. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "fb-ama-1.png",
    "size": "1536x1024",
    "part": "Gold Coast 1900: Anime",
    "use": "Kumasi about 1845: a busy market in front of the king’s palace, gold traders, kente, the Golden Stool carried under a great umbrella in a procession.",
    "prompt": "Cinematic warm hand-painted anime historical illustration matching the supplied Martha reference, clean linework, soft cel shading, respectful and historically grounded. Kumasi about 1845: a busy market in front of the king’s palace, gold traders, kente, the Golden Stool carried under a great umbrella in a procession. A young Nana Ama watches the procession. The Golden Stool is a small curved gold-covered Asante ceremonial stool carried respectfully under a large umbrella; nobody sits on it. Woven narrow-strip kente and Asante courtyard architecture. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "fb-ama-2.png",
    "size": "1536x1024",
    "part": "Gold Coast 1900: Anime",
    "use": "Cape Coast Castle seen from canoes on the sea at dusk; an old woman tells a child the story. Calm and sorrowful, with no captives shown.",
    "prompt": "Cinematic warm hand-painted anime historical illustration matching the supplied Martha reference, clean linework, soft cel shading, respectful and historically grounded. Cape Coast Castle seen from canoes on the sea at dusk; an old woman tells a child the story. Calm and sorrowful, with no captives shown. Grandmother and young Nana Ama sit safely together in a canoe, clothed, not captives. Cape Coast Castle has whitewashed walls, arched galleries, rocky coast. No dramatic threat. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "fb-ama-3.png",
    "size": "1536x1024",
    "part": "Gold Coast 1900: Anime",
    "use": "1874: families on a road with bundles and children, smoke far away over hills. No soldiers fighting.",
    "prompt": "Cinematic warm hand-painted anime historical illustration matching the supplied Martha reference, clean linework, soft cel shading, respectful and historically grounded. 1874: families on a road with bundles and children, smoke far away over hills. No soldiers fighting. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "fb-ama-4.png",
    "size": "1536x1024",
    "part": "Gold Coast 1900: Anime",
    "use": "Split scene: European men in a grand Berlin hall around a big map of Africa (seen from behind); and a quiet Asante courtyard with an empty seat where the king sat.",
    "prompt": "Cinematic warm hand-painted anime historical illustration matching the supplied Martha reference, clean linework, soft cel shading, respectful and historically grounded. Split scene: European men in a grand Berlin hall around a big map of Africa (seen from behind); and a quiet Asante courtyard with an empty seat where the king sat. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "fb-ama-5.png",
    "size": "1536x1024",
    "part": "Gold Coast 1900: Anime",
    "use": "Dusk: Nana Ama and Davis on a bench in her courtyard, goldweights on a cloth. Small inset: Yaa Asantewaa, a dignified older woman in dark cloth, standing before a crowd. No weapons raised.",
    "prompt": "Cinematic warm hand-painted anime historical illustration matching the supplied Martha reference, clean linework, soft cel shading, respectful and historically grounded. Dusk: Nana Ama and Davis on a bench in her courtyard, goldweights on a cloth. Small inset: Yaa Asantewaa, a dignified older woman in dark cloth, standing before a crowd. No weapons raised. Nana Ama: Asante trader aged about sixty, dark brown skin, gray close-cropped hair, gold earrings, kente cloth wrapped over one shoulder as a toga-style dress. Woven narrow-strip geometric kente in gold, red and green; real woven patterns, never random printed stripes. Davis is a Black teenage boy, sixteen, short tightly curled hair, warm brown skin, orange hoodie, blue jeans, white sneakers, brown canvas crossbody satchel. Keep exactly his reference identity. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "spr-ama.png",
    "size": "1024x1024",
    "part": "Gold Coast 1900: Top sprite",
    "use": "Nana Ama, facing down.",
    "prompt": "One isolated full-body cozy pixel-art game sprite matching the supplied Martha reference. Three-quarter top-down, facing down, readable chunky pixels, complete head and feet, minimal margins, transparent background, no ground or shadow. Nana Ama, facing down. Nana Ama: Asante trader aged about sixty, dark brown skin, gray close-cropped hair, gold earrings, kente cloth wrapped over one shoulder as a toga-style dress. Woven narrow-strip geometric kente in gold, red and green; real woven patterns, never random printed stripes. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "spr-kofi.png",
    "size": "1024x1024",
    "part": "Gold Coast 1900: Top sprite",
    "use": "Kofi with a ledger.",
    "prompt": "One isolated full-body cozy pixel-art game sprite matching the supplied Martha reference. Three-quarter top-down, facing down, readable chunky pixels, complete head and feet, minimal margins, transparent background, no ground or shadow. Kofi with a ledger. Kofi: Ghanaian man aged about twenty-five, dark brown skin, short neat black hair, white shirt and woven cloth wrapper, holding a small ledger, cocoa buyer’s assistant. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "spr-esi.png",
    "size": "1024x1024",
    "part": "Gold Coast 1900: Top sprite",
    "use": "Esi in a school dress with a slate.",
    "prompt": "One isolated full-body cozy pixel-art game sprite matching the supplied Martha reference. Three-quarter top-down, facing down, readable chunky pixels, complete head and feet, minimal margins, transparent background, no ground or shadow. Esi in a school dress with a slate. Esi: Ghanaian schoolgirl aged eleven, dark brown skin, neat black braids, modest late-Victorian school dress, slate under her arm. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "spr-mosquito.png",
    "size": "1024x1024",
    "part": "Gold Coast 1900: Top sprite",
    "use": "A cute, round, cartoon mosquito with big eyes and a tiny nose-needle. Not gross.",
    "prompt": "One isolated full-body cozy pixel-art game sprite matching the supplied Martha reference. Three-quarter top-down, facing down, readable chunky pixels, complete head and feet, minimal margins, transparent background, no ground or shadow. A cute, round, cartoon mosquito with big eyes and a tiny nose-needle. Not gross. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "spr-mosquito-frames.png",
    "size": "2 horizontal frames",
    "part": "Gold Coast 1900: Top sprite",
    "use": "The mosquito: wings up, wings down.",
    "prompt": "One isolated full-body cozy pixel-art game sprite matching the supplied Martha reference. Three-quarter top-down, facing down, readable chunky pixels, complete head and feet, minimal margins, transparent background, no ground or shadow. The mosquito: wings up, wings down. Exactly two equal-sized square cells side by side, one complete creature per cell, same individual, same scale and foot baseline, centered in each half, no divider. Poses as specified, no other subjects. Transparent alpha. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "spr-crab.png",
    "size": "1024x1024",
    "part": "Gold Coast 1900: Top sprite",
    "use": "A cheeky orange sand crab, claws raised.",
    "prompt": "One isolated full-body cozy pixel-art game sprite matching the supplied Martha reference. Three-quarter top-down, facing down, readable chunky pixels, complete head and feet, minimal margins, transparent background, no ground or shadow. A cheeky orange sand crab, claws raised. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "spr-crab-frames.png",
    "size": "2 horizontal frames",
    "part": "Gold Coast 1900: Top sprite",
    "use": "The crab: claws up, scuttling sideways.",
    "prompt": "One isolated full-body cozy pixel-art game sprite matching the supplied Martha reference. Three-quarter top-down, facing down, readable chunky pixels, complete head and feet, minimal margins, transparent background, no ground or shadow. The crab: claws up, scuttling sideways. Exactly two equal-sized square cells side by side, one complete creature per cell, same individual, same scale and foot baseline, centered in each half, no divider. Poses as specified, no other subjects. Transparent alpha. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "spr-quayson-side.png",
    "size": "1024x1536",
    "part": "Gold Coast 1900: Side character",
    "use": "Mr. Quayson, facing left.",
    "prompt": "One isolated painted full-body character matching the supplied painted character reference, facing left, standing, complete head to feet, filling height with minimal margins. Transparent background, no ground or shadow. Mr. Quayson, facing left. Mr. Quayson: Fante clerk aged forty, dark brown skin, short hair, dark jacket, white shirt, spectacles, store book; composed and capable. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "spr-hammond-side.png",
    "size": "1024x1536",
    "part": "Gold Coast 1900: Side character",
    "use": "Mr. Hammond, facing left.",
    "prompt": "One isolated painted full-body character matching the supplied painted character reference, facing left, standing, complete head to feet, filling height with minimal margins. Transparent background, no ground or shadow. Mr. Hammond, facing left. Mr. Hammond: British telegraph officer aged thirty, light skin, short brown hair, small mustache, khaki uniform, tired and polite. Sun helmet belongs on the office desk, not on his head. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "face-ama.png",
    "size": "1024x1024",
    "part": "Gold Coast 1900: Face",
    "use": "Nana Ama",
    "prompt": "Warm anime head-and-shoulders dialogue portrait matching the supplied Martha portrait reference, plain soft warm background, individual dignified face. Nana Ama Nana Ama: Asante trader aged about sixty, dark brown skin, gray close-cropped hair, gold earrings, kente cloth wrapped over one shoulder as a toga-style dress. Woven narrow-strip geometric kente in gold, red and green; real woven patterns, never random printed stripes. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "face-kofi.png",
    "size": "1024x1024",
    "part": "Gold Coast 1900: Face",
    "use": "Kofi",
    "prompt": "Warm anime head-and-shoulders dialogue portrait matching the supplied Martha portrait reference, plain soft warm background, individual dignified face. Kofi Kofi: Ghanaian man aged about twenty-five, dark brown skin, short neat black hair, white shirt and woven cloth wrapper, holding a small ledger, cocoa buyer’s assistant. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "face-esi.png",
    "size": "1024x1024",
    "part": "Gold Coast 1900: Face",
    "use": "Esi",
    "prompt": "Warm anime head-and-shoulders dialogue portrait matching the supplied Martha portrait reference, plain soft warm background, individual dignified face. Esi Esi: Ghanaian schoolgirl aged eleven, dark brown skin, neat black braids, modest late-Victorian school dress, slate under her arm. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "face-quayson.png",
    "size": "1024x1024",
    "part": "Gold Coast 1900: Face",
    "use": "Mr. Quayson",
    "prompt": "Warm anime head-and-shoulders dialogue portrait matching the supplied Martha portrait reference, plain soft warm background, individual dignified face. Mr. Quayson Mr. Quayson: Fante clerk aged forty, dark brown skin, short hair, dark jacket, white shirt, spectacles, store book; composed and capable. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "face-hammond.png",
    "size": "1024x1024",
    "part": "Gold Coast 1900: Face",
    "use": "Mr. Hammond",
    "prompt": "Warm anime head-and-shoulders dialogue portrait matching the supplied Martha portrait reference, plain soft warm background, individual dignified face. Mr. Hammond Mr. Hammond: British telegraph officer aged thirty, light skin, short brown hair, small mustache, khaki uniform, tired and polite. Sun helmet belongs on the office desk, not on his head. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "item-goldweight.png",
    "size": "1024x1024",
    "part": "Gold Coast 1900: Icon",
    "use": "A small brass Akan goldweight shaped like a bird.",
    "prompt": "One isolated warm storybook-painted inventory object, centered, filling 80% of frame, transparent background, no shadow or border. A small brass Akan goldweight shaped like a bird. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "item-cocoa.png",
    "size": "1024x1024",
    "part": "Gold Coast 1900: Icon",
    "use": "Two ripe yellow-orange cocoa pods in a small basket.",
    "prompt": "One isolated warm storybook-painted inventory object, centered, filling 80% of frame, transparent background, no shadow or border. Two ripe yellow-orange cocoa pods in a small basket. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "item-quinine.png",
    "size": "1024x1024",
    "part": "Gold Coast 1900: Icon",
    "use": "A small brown glass medicine bottle with a cork (no readable label).",
    "prompt": "One isolated warm storybook-painted inventory object, centered, filling 80% of frame, transparent background, no shadow or border. A small brown glass medicine bottle with a cork (no readable label). No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "item-telegram.png",
    "size": "1024x1024",
    "part": "Gold Coast 1900: Icon",
    "use": "A folded telegraph slip with lines that can’t be read.",
    "prompt": "One isolated warm storybook-painted inventory object, centered, filling 80% of frame, transparent background, no shadow or border. A folded telegraph slip with lines that can’t be read. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "item-atlas.png",
    "size": "1024x1024",
    "part": "Gold Coast 1900: Icon",
    "use": "An old atlas page of Africa divided into colored blocks (no words).",
    "prompt": "One isolated warm storybook-painted inventory object, centered, filling 80% of frame, transparent background, no shadow or border. An old atlas page of Africa divided into colored blocks (no words). No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  }
];
G.ASSET_SPEC.push(...list);G.ASSETS.push(...list.map(a=>a.file));
})();
