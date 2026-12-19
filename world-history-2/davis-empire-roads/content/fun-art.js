/* Davis Unit 4 · optional pictures for the fun layer (2026-12-19).
   Every slot here is OPTIONAL: until the PNG exists in assets/ the game keeps its current drawing
   (code-drawn chibi people, emoji artifact icons, text-only puzzle cards, empty-room lesson pictures).
   Drop a PNG into assets/ with exactly the file name below and it is used on the next reload.
   These slots are loaded quietly, so a missing file never shows a placeholder or changes the
   "All pictures loaded" line. FUN-ART-PROMPTS.md lists the same prompts for ChatGPT. */
(function () {
  const G = window.G;
  const TOP = 'Single cozy pixel-art game character sprite in the style of Stardew Valley (HD version), three-quarter top-down view, full body, chibi proportions (big head), centered, the figure fills the whole height of the image with the head near the top edge and the feet touching the bottom edge, transparent background, no text, no shadow on the ground.';
  const ICON = 'Single game inventory icon, painted in a warm storybook style, the object alone, centered, filling about 80% of the image, transparent background, no text, no border.';
  const CARD = 'Small square picture card for a game puzzle, painted in a warm storybook style like a King’s Quest background, one clear subject close up, simple soft background, no people’s faces in close-up, no text, no labels, no border.';
  const ANIME = 'Anime-style illustration in the art style of the “Davis and the Dispatches” decolonization chapters (warm hand-painted backgrounds like a Studio Ghibli film, clean line art, soft cel shading, cinematic lighting), gentle and respectful tone, historically grounded Manchester, England in 1842, wide 3:2 frame, the lower quarter calm and simple because a caption box covers it, no text, no readable signs.';
  const M = 'Manchester 1842';

  G.FUN_ART = [
    // ---------- event people on the cozy Manchester map ----------
    { file: 'spr-chartist.png', size: '1024x1024', part: M + ': event people', use: 'The Chartist leader in the "rally" event (walks left along the main street; Davis can talk to him).',
      prompt: TOP + ' A Manchester hand-loom weaver in 1842 leading a Chartist march: thin man in his 40s, worn brown coat, cloth cap, red neckerchief, holding a tall wooden pole with a cream cloth banner (the banner is blank, no letters). Facing left, mid-stride.' },
    { file: 'spr-marcher-1.png', size: '1024x1024', part: M + ': event people', use: 'Marcher 1 behind the Chartist leader.',
      prompt: TOP + ' A young woman mill worker marching in 1842: plain gray dress, white apron, shawl, bonnet, one fist raised. Facing left, mid-stride.' },
    { file: 'spr-marcher-2.png', size: '1024x1024', part: M + ': event people', use: 'Marcher 2.',
      prompt: TOP + ' A coal-dusty man in his 30s marching in 1842: rolled shirt sleeves, waistcoat, flat cap, carrying a small rolled petition under one arm. Facing left, mid-stride.' },
    { file: 'spr-marcher-3.png', size: '1024x1024', part: M + ': event people', use: 'Marcher 3.',
      prompt: TOP + ' An older man marching in 1842: long dark coat, gray whiskers, walking stick, top hat that has seen better days. Facing left, mid-stride.' },
    { file: 'spr-pickpocket.png', size: '1024x1024', part: M + ': event people', use: 'The pickpocket who steals coins and runs (Davis chases him).',
      prompt: TOP + ' A skinny street boy of about 13 in 1842 Manchester: oversized patched jacket, cap pulled low, bare feet, grinning, clutching a small cloth coin purse, leaning forward as if running. Cheeky, not scary.' },
    { file: 'spr-ellis.png', size: '1024x1024', part: M + ': event people', use: 'Mrs. Ellis at the water pump (asks Davis a street question).',
      prompt: TOP + ' A kind working-class woman in her 50s in 1842: faded blue dress, knitted shawl, white cap, holding a wooden water bucket. Facing the viewer, standing still.' },
    { file: 'spr-peddler.png', size: '1024x1024', part: M + ': event people', use: 'The peddler with his handcart (sells bread, a pie and a lantern).',
      prompt: TOP + ' A cheerful street peddler in 1842 standing beside a small wooden two-wheeled handcart piled with bread loaves, pies, ribbons and an old brass lantern. Man in his 40s, green waistcoat, soft brown cloth cap. Facing the viewer. The cart is part of the same sprite.' },

    // ---------- the 5 hidden artifacts (Museum shelf) ----------
    { file: 'art-m_handbill.png', size: '1024x1024', part: M + ': hidden artifacts', use: 'Chartist handbill (found by the chapel).',
      prompt: ICON + ' A rain-spotted printed handbill from 1842, cream paper, curling corners, a big bold headline block and columns of tiny print shown only as gray lines (no readable words), pinned with a nail.' },
    { file: 'art-m_cholera.png', size: '1024x1024', part: M + ': hidden artifacts', use: 'Cholera notice (found by the pump).',
      prompt: ICON + ' A torn public health notice from the 1830s–40s, yellowed paper with a black border, a large heading block and lines of print shown only as gray lines (no readable words), stuck to a piece of brick wall.' },
    { file: 'art-m_tenhours.png', size: '1024x1024', part: M + ': hidden artifacts', use: 'Ten Hours leaflet.',
      prompt: ICON + ' A small folded leaflet from the 1840s factory reform campaign, pale blue paper, a simple printed clock face showing ten o’clock on the cover, the rest only gray lines (no readable words).' },
    { file: 'art-m_baletag.png', size: '1024x1024', part: M + ': hidden artifacts', use: 'Cotton bale tag (found on the wharf).',
      prompt: ICON + ' A worn canvas shipping tag on a loop of rough twine, as tied to a raw cotton bale in the 1840s, stamped with a faded ink star and numbers only (no words), a few wisps of white cotton caught in the twine.' },
    { file: 'art-m_bobbin.png', size: '1024x1024', part: M + ': hidden artifacts', use: 'Wooden bobbin (found in the spinning room).',
      prompt: ICON + ' A wooden spinning-mule bobbin from a cotton mill, smooth pale wood, wound with fine white cotton thread, a loose thread end curling away.' },

    // ---------- food ----------
    { file: 'item-bread.png', size: '1024x1024', part: M + ': food', use: 'Bread roll (eat to heal 1 heart).',
      prompt: ICON + ' A plain round crusty bread roll, golden brown, slightly torn open.' },
    { file: 'item-pie.png', size: '1024x1024', part: M + ': food', use: 'Meat pie from the peddler (eat to heal 2 hearts).',
      prompt: ICON + ' A small hand-raised meat pie with a golden crimped crust and a little steam rising.' },

    // ---------- the belt puzzle cards (in order) ----------
    { file: 'puzzle-1.png', size: '1024x1024', part: M + ': power-chain puzzle', use: 'Card 1: Coal burns in the furnace.',
      prompt: CARD + ' The open iron firebox door of a mill boiler, bright orange coal fire inside, a shovel of black coal in front.' },
    { file: 'puzzle-2.png', size: '1024x1024', part: M + ': power-chain puzzle', use: 'Card 2: The fire boils water in the boiler, making steam.',
      prompt: CARD + ' A period single-flue Cornish-type steam boiler set in brickwork, one furnace door, a brass pressure gauge and white steam hissing from a safety valve.' },
    { file: 'puzzle-3.png', size: '1024x1024', part: M + ': power-chain puzzle', use: 'Card 3: Steam pushes the piston, and the big beam rocks.',
      prompt: CARD + ' A tall iron beam engine: a vertical steam cylinder with a polished piston rod pushing up one end of a huge rocking iron beam.' },
    { file: 'puzzle-4.png', size: '1024x1024', part: M + ': power-chain puzzle', use: 'Card 4: The flywheel turns the line shaft along the ceiling.',
      prompt: CARD + ' A giant black iron flywheel turning, connected by gears to a long iron line shaft running along a mill ceiling, motion blur on the spokes.' },
    { file: 'puzzle-5.png', size: '1024x1024', part: M + ': power-chain puzzle', use: 'Card 5: Leather belts carry the power down to the spinning mules.',
      prompt: CARD + ' Several long leather drive belts running down from pulleys on a ceiling shaft to the wheels of wooden spinning mules with many white threads.' },

    // ---------- one story picture per walk-in room lesson (replaces the empty room in the lesson) ----------
    { file: 'fb-room-chapel.png', size: '1536x1024', part: M + ': room lesson pictures', use: 'Chapel schoolroom lesson: Sunday school, the 1833 Factory Act’s two hours of school.',
      prompt: ANIME + ' A Sunday-school class in a plain brick chapel schoolroom: tired mill children of 8–12 on wooden benches sounding out letters from a slate, a young teacher in a dark dress pointing at the chalkboard (no readable writing), rainy windows.' },
    { file: 'fb-room-home-west.png', size: '1536x1024', part: M + ': room lesson pictures', use: 'Home workshop lesson: spinning and weaving at home before the mills.',
      prompt: ANIME + ' A family hand-loom weaver’s room: a father at a wooden handloom, a mother at a spinning wheel, a merchant in a top hat at the door collecting a bolt of finished cloth and handing over raw cotton.' },
    { file: 'fb-room-home-middle.png', size: '1536x1024', part: M + ': room lesson pictures', use: 'City life lesson: crowded homes, no drains, shared water.',
      prompt: ANIME + ' A crowded cellar room in a terraced house: a big family sharing one room, washing hung across, a child fetching water from a shared outdoor pump in a narrow muddy court seen through the door, factory chimneys beyond.' },
    { file: 'fb-room-home-east.png', size: '1536x1024', part: M + ': room lesson pictures', use: 'Workers organize lesson: unions and the 1842 Chartist petition.',
      prompt: ANIME + ' An evening meeting in a small front room lit by one candle: mill workers, men and women, leaning in around a table to sign a very long rolled petition, one reading quietly by the light.' },
    { file: 'fb-room-office.png', size: '1536x1024', part: M + ': room lesson pictures', use: 'Wage office lesson: wages, fines and who owns the machines.',
      prompt: ANIME + ' A mill wage office on pay day: a clerk at a high desk with a big wage book counting coins, a line of workers waiting, a girl looking at the few coins in her hand after a fine.' },
    { file: 'fb-room-coal.png', size: '1536x1024', part: M + ': room lesson pictures', use: 'Coal yard lesson: coal for steam power, smoke and pollution.',
      prompt: ANIME + ' A coal yard beside the canal: men shovelling coal from a barge into carts, a mill chimney pouring dark smoke into a gray sky, soot on everyone’s faces.' },
    { file: 'fb-room-barge.png', size: '1536x1024', part: M + ': room lesson pictures', use: 'Canal barge lesson: canals carry coal and cotton; cotton grown by enslaved people in the American South.',
      prompt: ANIME + ' A canal barge loaded with raw cotton bales gliding into Manchester, pulled by a horse on the towpath; on the left side of the frame, a faded memory-like inset of a cotton field in the American South, shown with respect and without violence.' },
    { file: 'fb-room-railway.png', size: '1536x1024', part: M + ': room lesson pictures', use: 'Railway lesson: Liverpool and Manchester Railway (1830).',
      prompt: ANIME + ' An early steam train of the 1830s–40s pulling open carriages and goods wagons out of a Manchester station, people waving, steam and smoke billowing, iron rails stretching toward the horizon.' },
    { file: 'fb-room-gatehouse.png', size: '1536x1024', part: M + ': room lesson pictures', use: 'Mill gatehouse lesson: the mill clock and the gate.',
      prompt: ANIME + ' Dawn at a cotton mill gate: a crowd of workers, children among them, hurrying under a big clock as the bell rings, a gatekeeper with a ledger watching for late arrivals.' },
    { file: 'fb-room-engine-house.png', size: '1536x1024', part: M + ': room lesson pictures', use: 'Engine house lesson: coal makes steam, steam drives the engine.',
      prompt: ANIME + ' Inside a mill engine house: an engineer in an oily apron oiling a giant rocking beam engine, the huge flywheel turning, a stoker feeding the glowing boiler fire.' },
    { file: 'fb-room-spinning-room.png', size: '1536x1024', part: M + ': room lesson pictures', use: 'Spinning room lesson: the mill clock, child piecers, the Factory Act.',
      prompt: ANIME + ' A long spinning room full of moving mules and white threads, cotton fluff in the air, a small girl piecer reaching under the moving machine to tie a broken thread while an overseer checks his pocket watch.' }
  ];

  G.FUN_ART.push(...(G.FUN_ART_B || []));

  // quiet loader: play copy first (if art:prepare made one), then the original; missing files are ignored
  G.FUN_ART.forEach(a => {
    const n = a.file, im = new Image(); im.slot = n; let retried = false;
    im.onload = () => { G.imgs[n] = im; };
    im.onerror = () => { if (!retried && G.PLAY_ASSETS && G.PLAY_ASSETS[n]) { retried = true; im.src = 'assets/' + n; } };
    im.src = (G.PLAY_ASSETS && G.PLAY_ASSETS[n]) || 'assets/' + n;
  });

  G.artIcon = (a, px) => { const im = G.img('art-' + a.id + '.png'); return im ? `<img src="${im.src}" alt="" style="width:${px}px;height:${px}px">` : a.icon; };
  G.funPic = (el, slot) => { const im = G.img(slot); if (!im) return; const i = document.createElement('img'); i.className = 'fpic'; i.src = im.src; i.alt = ''; el.prepend(i); };
})();
