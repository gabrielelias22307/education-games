/* Round 3 Africa art slots; prompts generated from the supplied handover. */
(function(){
const list = [
  {
    "file": "map-congo.png",
    "size": "1536x1024",
    "part": "Congo 1897: Cozy map",
    "use": "The layout in Part 3: river and wharf along the bottom with the steamboat at the lower right, the trading house, the white state office with a flagpole, the mission school, a village and cassava gardens at the forest edge along the top. Hazy, humid light.",
    "prompt": "Cozy three-quarter top-down pixel-art game map matching the supplied Manchester reference: crisp clean HD pixels, warm colors, gentle shadows, coherent full-map view. No people or animals. The layout in Part 3: river and wharf along the bottom with the steamboat at the lower right, the trading house, the white state office with a flagpole, the mission school, a village and cassava gardens at the forest edge along the top. Hazy, humid light. Exact 3:2 whole-map layout for a 48x32-tile game: forest along top y0%-11%; village of round thatched houses/cassava gardens x5%-39%,y12%-30%. Mission school x5%-23%,y32%-43%; Free State white offices and plain blue flag with small gold star, no writing, x37%-52%,y29%-42%; trading-house veranda with baskets/raw rubber and a few ivory tusks x61%-81%,y25%-42%. Broad dirt road across x0%-96%,y45%-56%, exit at left. Clear lane down right to wharf x74%-81%,y54%-74%; market awning near wharf x28%-43%,y66%-78%. Wide brown river along bottom y84%-100%; wooden wharf x58%-96%,y73%-86%; narrow late-1890s river paddle-steamer with low deck, wooden wheelhouse, awning and single smokestack moored lower right x67%-95%,y81%-94%, gangplank joins wharf at x77%-81%,y76%-83%. Do not block streets. Hazy humid daylight. No people or animals. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "map-congo-evening.png",
    "size": "1536x1024",
    "part": "Congo 1897: Cozy map",
    "use": "The same at dusk, with cooking fires and an orange river.",
    "prompt": "Cozy three-quarter top-down pixel-art game map matching the supplied Manchester reference: crisp clean HD pixels, warm colors, gentle shadows, coherent full-map view. No people or animals. The same at dusk, with cooking fires and an orange river. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "boat-1.png",
    "size": "1536x1024",
    "part": "Congo 1897: Panel",
    "use": "Steamboat deck: awning, rubber baskets and ivory tusks stacked, the wide river and forest behind.",
    "prompt": "Warm painted storybook adventure-game background matching the supplied mill reference. Eye-level side view, clear level walking strip across bottom fifth. No people or animals. Steamboat deck: awning, rubber baskets and ivory tusks stacked, the wide river and forest behind. Intended as one of three adjoining 810x540 game panels. Keep level ground at 93% height across every panel and doorways aligned. Empty space along the bottom for overlaid characters. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "boat-2.png",
    "size": "1536x1024",
    "part": "Congo 1897: Panel",
    "use": "Wheelhouse: big wooden wheel, brass speaking tube, charts pinned up, windows on the river. Flows from boat-1.",
    "prompt": "Warm painted storybook adventure-game background matching the supplied mill reference. Eye-level side view, clear level walking strip across bottom fifth. No people or animals. Wheelhouse: big wooden wheel, brass speaking tube, charts pinned up, windows on the river. Flows from boat-1. Intended as one of three adjoining 810x540 game panels. Keep level ground at 93% height across every panel and doorways aligned. Empty space along the bottom for overlaid characters. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "boat-3.png",
    "size": "1536x1024",
    "part": "Congo 1897: Panel",
    "use": "Cargo hold: dim, stacked baskets, a hanging lamp, a small desk with a ledger. Flows from boat-2.",
    "prompt": "Warm painted storybook adventure-game background matching the supplied mill reference. Eye-level side view, clear level walking strip across bottom fifth. No people or animals. Cargo hold: dim, stacked baskets, a hanging lamp, a small desk with a ledger. Flows from boat-2. Intended as one of three adjoining 810x540 game panels. Keep level ground at 93% height across every panel and doorways aligned. Empty space along the bottom for overlaid characters. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "fb-nsimba-1.png",
    "size": "1536x1024",
    "part": "Congo 1897: Anime",
    "use": "The Kongo river trade long ago: canoes loaded with cloth, salt and copper, and a lively bank market.",
    "prompt": "Cinematic warm hand-painted anime historical illustration matching the supplied Martha reference, clean linework, soft cel shading, respectful and historically grounded. The Kongo river trade long ago: canoes loaded with cloth, salt and copper, and a lively bank market. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "fb-nsimba-2.png",
    "size": "1536x1024",
    "part": "Congo 1897: Anime",
    "use": "A calm meeting under a big tree: a European explorer with papers on a folding table, village leaders listening, an interpreter.",
    "prompt": "Cinematic warm hand-painted anime historical illustration matching the supplied Martha reference, clean linework, soft cel shading, respectful and historically grounded. A calm meeting under a big tree: a European explorer with papers on a folding table, village leaders listening, an interpreter. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "fb-nsimba-3.png",
    "size": "1536x1024",
    "part": "Congo 1897: Anime",
    "use": "A grand European conference hall with a huge map of Africa, men in frock coats seen from behind.",
    "prompt": "Cinematic warm hand-painted anime historical illustration matching the supplied Martha reference, clean linework, soft cel shading, respectful and historically grounded. A grand European conference hall with a huge map of Africa, men in frock coats seen from behind. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "fb-nsimba-4.png",
    "size": "1536x1024",
    "part": "Congo 1897: Anime",
    "use": "A quiet village at dawn: empty rubber baskets by a doorway, a woman looking toward the forest. Sad, with no violence shown.",
    "prompt": "Cinematic warm hand-painted anime historical illustration matching the supplied Martha reference, clean linework, soft cel shading, respectful and historically grounded. A quiet village at dawn: empty rubber baskets by a doorway, a woman looking toward the forest. Sad, with no violence shown. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "fb-nsimba-5.png",
    "size": "1536x1024",
    "part": "Congo 1897: Anime",
    "use": "Dusk on the wharf: Mama Nsimba and Davis sitting on crates, Davis writing in a notebook, the steamboat behind them.",
    "prompt": "Cinematic warm hand-painted anime historical illustration matching the supplied Martha reference, clean linework, soft cel shading, respectful and historically grounded. Dusk on the wharf: Mama Nsimba and Davis sitting on crates, Davis writing in a notebook, the steamboat behind them. Mama Nsimba: Kongo market woman aged about fifty, deep brown skin, warm calm watchful face, patterned woven wrapper and matching head-tie in indigo and rust with restrained geometric lozenges. Holds a tray of cassava bread wrapped in leaves. Davis is a Black teenage boy, sixteen, short tightly curled hair, warm brown skin, orange hoodie, blue jeans, white sneakers, brown canvas crossbody satchel. Keep exactly his reference identity. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "spr-nsimba.png",
    "size": "1024x1024",
    "part": "Congo 1897: Top sprite",
    "use": "Mama Nsimba with a tray of cassava bread.",
    "prompt": "One isolated full-body cozy pixel-art game sprite matching the supplied Martha reference. Three-quarter top-down, facing down, readable chunky pixels, complete head and feet, minimal margins, transparent background, no ground or shadow. Mama Nsimba with a tray of cassava bread. Mama Nsimba: Kongo market woman aged about fifty, deep brown skin, warm calm watchful face, patterned woven wrapper and matching head-tie in indigo and rust with restrained geometric lozenges. Holds a tray of cassava bread wrapped in leaves. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "spr-lukeni.png",
    "size": "1024x1024",
    "part": "Congo 1897: Top sprite",
    "use": "Lukeni holding a dark rubber ball.",
    "prompt": "One isolated full-body cozy pixel-art game sprite matching the supplied Martha reference. Three-quarter top-down, facing down, readable chunky pixels, complete head and feet, minimal margins, transparent background, no ground or shadow. Lukeni holding a dark rubber ball. Lukeni: Kongo boy aged nine, deep brown skin, short tightly curled hair, simple ochre cotton shirt and dark knee-length shorts, holding a small dark handmade vine-rubber ball. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "spr-vanacker.png",
    "size": "1024x1024",
    "part": "Congo 1897: Top sprite",
    "use": "Mr. Van Acker in white tropical clothes with a ledger.",
    "prompt": "One isolated full-body cozy pixel-art game sprite matching the supplied Martha reference. Three-quarter top-down, facing down, readable chunky pixels, complete head and feet, minimal margins, transparent background, no ground or shadow. Mr. Van Acker in white tropical clothes with a ledger. Mr. Van Acker: Belgian trading-house agent aged forty, light skin, neatly trimmed beard, white tropical suit, ledger. Busy and practical, neutral expression, never a cartoon villain. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "spr-croc.png",
    "size": "1024x1024",
    "part": "Congo 1897: Top sprite",
    "use": "A small, cute, young crocodile with a big toothy grin. Cheeky, not scary.",
    "prompt": "One isolated full-body cozy pixel-art game sprite matching the supplied Martha reference. Three-quarter top-down, facing down, readable chunky pixels, complete head and feet, minimal margins, transparent background, no ground or shadow. A small, cute, young crocodile with a big toothy grin. Cheeky, not scary. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "spr-croc-frames.png",
    "size": "2 horizontal frames",
    "part": "Congo 1897: Top sprite",
    "use": "The crocodile: resting, then snapping forward.",
    "prompt": "One isolated full-body cozy pixel-art game sprite matching the supplied Martha reference. Three-quarter top-down, facing down, readable chunky pixels, complete head and feet, minimal margins, transparent background, no ground or shadow. The crocodile: resting, then snapping forward. Exactly two equal-sized square cells side by side, one complete creature per cell, same individual, same scale and foot baseline, centered in each half, no divider. Poses as specified, no other subjects. Transparent alpha. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "spr-bangura-side.png",
    "size": "1024x1536",
    "part": "Congo 1897: Side character",
    "use": "Captain Bangura at the wheel, facing left.",
    "prompt": "One isolated painted full-body character matching the supplied painted character reference, facing left, standing, complete head to feet, filling height with minimal margins. Transparent background, no ground or shadow. Captain Bangura at the wheel, facing left. Captain Bangura: Sierra Leonean steamboat pilot aged forty, deep brown skin, navy work cap and blue work shirt, steady competent expression. For the side sprite holds the outer rim of a modest wooden steering wheel; full body visible. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "spr-clerk-side.png",
    "size": "1024x1536",
    "part": "Congo 1897: Side character",
    "use": "The young clerk with a lamp, facing left.",
    "prompt": "One isolated painted full-body character matching the supplied painted character reference, facing left, standing, complete head to feet, filling height with minimal margins. Transparent background, no ground or shadow. The young clerk with a lamp, facing left. The cargo clerk: young Kongo man aged about twenty, deep brown skin, short tightly curled black hair, plain cream cotton shirt, brown trousers and dark suspenders, holding a small oil lamp; thoughtful slightly nervous expression. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "face-nsimba.png",
    "size": "1024x1024",
    "part": "Congo 1897: Face",
    "use": "Mama Nsimba",
    "prompt": "Warm anime head-and-shoulders dialogue portrait matching the supplied Martha portrait reference, plain soft warm background, individual dignified face. Mama Nsimba Mama Nsimba: Kongo market woman aged about fifty, deep brown skin, warm calm watchful face, patterned woven wrapper and matching head-tie in indigo and rust with restrained geometric lozenges. Holds a tray of cassava bread wrapped in leaves. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "face-lukeni.png",
    "size": "1024x1024",
    "part": "Congo 1897: Face",
    "use": "Lukeni",
    "prompt": "Warm anime head-and-shoulders dialogue portrait matching the supplied Martha portrait reference, plain soft warm background, individual dignified face. Lukeni Lukeni: Kongo boy aged nine, deep brown skin, short tightly curled hair, simple ochre cotton shirt and dark knee-length shorts, holding a small dark handmade vine-rubber ball. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "face-vanacker.png",
    "size": "1024x1024",
    "part": "Congo 1897: Face",
    "use": "Mr. Van Acker",
    "prompt": "Warm anime head-and-shoulders dialogue portrait matching the supplied Martha portrait reference, plain soft warm background, individual dignified face. Mr. Van Acker Mr. Van Acker: Belgian trading-house agent aged forty, light skin, neatly trimmed beard, white tropical suit, ledger. Busy and practical, neutral expression, never a cartoon villain. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "face-bangura.png",
    "size": "1024x1024",
    "part": "Congo 1897: Face",
    "use": "Captain Bangura",
    "prompt": "Warm anime head-and-shoulders dialogue portrait matching the supplied Martha portrait reference, plain soft warm background, individual dignified face. Captain Bangura Captain Bangura: Sierra Leonean steamboat pilot aged forty, deep brown skin, navy work cap and blue work shirt, steady competent expression. For the side sprite holds the outer rim of a modest wooden steering wheel; full body visible. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "face-clerk.png",
    "size": "1024x1024",
    "part": "Congo 1897: Face",
    "use": "The clerk",
    "prompt": "Warm anime head-and-shoulders dialogue portrait matching the supplied Martha portrait reference, plain soft warm background, individual dignified face. The clerk The cargo clerk: young Kongo man aged about twenty, deep brown skin, short tightly curled black hair, plain cream cotton shirt, brown trousers and dark suspenders, holding a small oil lamp; thoughtful slightly nervous expression. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "item-ball.png",
    "size": "1024x1024",
    "part": "Congo 1897: Icon",
    "use": "A small dark rubber ball, slightly uneven, made by hand.",
    "prompt": "One isolated warm storybook-painted inventory object, centered, filling 80% of frame, transparent background, no shadow or border. A small dark rubber ball, slightly uneven, made by hand. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "item-advert.png",
    "size": "1024x1024",
    "part": "Congo 1897: Icon",
    "use": "A colorful 1890s poster of a smiling cyclist on a bicycle with fat tires (no words).",
    "prompt": "One isolated warm storybook-painted inventory object, centered, filling 80% of frame, transparent background, no shadow or border. A colorful 1890s poster of a smiling cyclist on a bicycle with fat tires (no words). No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "item-chart.png",
    "size": "1024x1024",
    "part": "Congo 1897: Icon",
    "use": "A rolled river chart tied with string.",
    "prompt": "One isolated warm storybook-painted inventory object, centered, filling 80% of frame, transparent background, no shadow or border. A rolled river chart tied with string. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "item-ledger.png",
    "size": "1024x1024",
    "part": "Congo 1897: Icon",
    "use": "A copied page of columns and tally marks (no readable words).",
    "prompt": "One isolated warm storybook-painted inventory object, centered, filling 80% of frame, transparent background, no shadow or border. A copied page of columns and tally marks (no readable words). No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "item-notebook.png",
    "size": "1024x1024",
    "part": "Congo 1897: Icon",
    "use": "A worn cloth notebook with a pencil.",
    "prompt": "One isolated warm storybook-painted inventory object, centered, filling 80% of frame, transparent background, no shadow or border. A worn cloth notebook with a pencil. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  }
];
G.ASSET_SPEC.push(...list);G.ASSETS.push(...list.map(a=>a.file));
})();
