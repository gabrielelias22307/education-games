/* Davis Unit 4 slice · every picture slot the game looks for in assets/.
   Drop a PNG with exactly this file name into assets/ and the game uses it instead of the placeholder.
   tools/make-prompts.js turns this list into ART-PROMPTS.md (the ChatGPT prompt list). */
(function () {
  const DAVIS = 'Davis, a 16-year-old Black teenage boy from Alexandria, Virginia, whose family is from Zimbabwe: short black hair, warm brown skin, orange hoodie, blue jeans, white sneakers, a brown canvas satchel worn across his body';
  const COZY = 'Cozy top-down pixel-art game map in the style of Stardew Valley (HD version): three-quarter top-down view, soft warm colors, crisp clean pixel art at roughly 32-pixel tiles, gentle shadows, no text, no labels, no UI, no people or animals.';
  const TOP = 'Single cozy pixel-art game character sprite in the style of Stardew Valley (HD version), three-quarter top-down view, full body, chibi proportions (big head), centered, the figure fills the whole height of the image with the head near the top edge and the feet touching the bottom edge, transparent background, no text, no ground shadow.';
  const SIDE = 'Painted storybook adventure-game background, side view like a classic King’s Quest point-and-click scene, warm painterly digital painting, eye-level camera, a clear open walking strip of ground along the bottom fifth of the image, no people, no animals, no text or readable signs.';
  const SIDECHAR = 'Painted full-body character for a point-and-click adventure game, side view facing RIGHT, same warm painterly storybook style as a King’s Quest background, standing, whole body from head to feet filling the full height of the image, head near the top edge, feet touching the bottom edge, transparent background, no text, no ground shadow.';
  const ANIME = 'Anime-style illustration in the art style of the “Davis and the Dispatches” decolonization chapters: clean line art, soft cel shading, cinematic lighting, gentle and respectful tone, historically grounded 19th-century North Indian setting with accurate clothing and architecture, no text, no speech bubbles, no captions.';
  const FACE = 'Anime-style bust portrait for a dialogue box, head and shoulders, facing the viewer at a slight angle, friendly expression, clean line art and soft cel shading (the Davis decolonization art style), plain soft warm background, no text.';
  const ICON = 'Single game inventory icon, painted in a warm storybook style, the object alone, centered, filling about 80% of the image, transparent background, no text, no border.';

  G.ASSET_SPEC = [
    // ---------- world map ----------
    { file: 'worldmap-unit4.png', size: '1536x1024', part: 'World map', use: 'The Mario 3-style world map (drawn 960x540; the top and bottom are trimmed a little, so keep important things in the middle).',
      prompt: 'A cheerful world map for a game, in the style of the Super Mario Bros. 3 world map: bold outlines, rounded cartoon continents, bright blue ocean with little wave marks, small hills, trees and tiny buildings as decoration. Layout like a real world map: North America on the far left, Europe at the top just right of center, Africa in the lower middle, South Asia (India) and East Asia (China, Japan) on the right. Leave the land mostly open: the game draws its own dots and paths on top. No text, no labels, no dots, no paths, no characters.' },

    // ---------- Alexandria hub ----------
    { file: 'map-hub-classroom.png', size: '1536x1024', part: 'Alexandria hub', use: 'Earth Science classroom at Alexandria City High School, top-down (drawn 1440x960; walls line up with the game’s wall map).',
      prompt: COZY + ' A modern high school Earth Science classroom seen from above: a whiteboard wall across the top with a world map poster, a teacher desk at the top left, rows of student desks (two-seat lab tables) in the middle, a window wall on the right with a view of a small city (Alexandria, Virginia), shelves with rock samples and plants, a door at the bottom center. One student desk right of center has a small glass terrarium on it. Wooden floor.' },

    // ---------- Delhi cozy map ----------
    { file: 'map-delhi.png', size: '1536x1024', part: 'Delhi cozy map', use: 'Delhi in 1886, top-down (drawn 1920x1280). After it is made, Claude lines up the walls to match the picture.',
      prompt: COZY + ' Old Delhi, India, in the 1880s. Layout: a wide dusty road runs left to right across the middle; at the top center a large Mughal-style bazaar building with a big arched gateway facing the road (the Chandni Chowk bazaar); at the top left a pink-sandstone haveli house; at the lower left a small mud-brick house with a courtyard and a wooden handloom outside; a huge banyan tree in the lower middle, a stone well beside it; small fruit and spice stalls with striped awnings along the road; on the right side a wooden fence with a gate across the road, and beyond it a brick railway station, a platform and railway tracks running top to bottom; the Yamuna river along the bottom edge. Warm afternoon light.' },

    // ---------- bazaar landmark (side view, 3 panels) ----------
    { file: 'bazaar-1.png', size: '1536x1024', part: 'Bazaar landmark (side view)', use: 'Left third of the bazaar scene. The three bazaar pictures sit side by side, so the right edge of this one should flow into the next.',
      prompt: SIDE + ' Inside the Chandni Chowk bazaar in Delhi, 1880s, part 1 of 3 (left). On the far left, a big carved stone archway leading out to the street. In the middle, a chai stall: a wooden counter with a brass kettle on a small charcoal stove, clay cups, sacks of tea. On the right, a striped cloth awning stretched high over a shop front (a monkey will be drawn sitting on it by the game). Busy market feel, hanging lanterns, warm dusty light.' },
    { file: 'bazaar-2.png', size: '1536x1024', part: 'Bazaar landmark (side view)', use: 'Middle third of the bazaar scene; flows from bazaar-1 and into bazaar-3.',
      prompt: SIDE + ' Inside the Chandni Chowk bazaar in Delhi, 1880s, part 2 of 3 (middle), continuing the same street from the left. A cotton trader’s yard: big bales of raw white cotton wrapped in burlap and rope, stacked high on the left and middle; on the right, a large hanging balance scale with two brass pans on a wooden beam, with an empty spot where a brass weight should be. Wooden carts, ropes, warm dusty light.' },
    { file: 'bazaar-3.png', size: '1536x1024', part: 'Bazaar landmark (side view)', use: 'Right third of the bazaar scene; flows from bazaar-2.',
      prompt: SIDE + ' Inside the Chandni Chowk bazaar in Delhi, 1880s, part 3 of 3 (right), continuing the same street. A cloth shop: wooden shelves stacked with neat, identical bolts of plain factory-made cotton cloth in white and soft colors; a low platform with cushions where the merchant sits; on the right wall, a painted shop sign showing a smoking factory chimney (no words). A stone wall closes the street on the far right.' },

    // ---------- flashback (anime) ----------
    { file: 'fb-weaver-1.png', size: '1536x1024', part: 'Flashback: Sushila the weaver', use: 'Beat 1: Sushila’s grandmother weaving, about 1800.',
      prompt: ANIME + ' A young Indian woman weaver in about 1800 sits at a wooden pit handloom in a sunlit courtyard in Delhi, weaving fine white cotton cloth. Finished bolts of patterned cloth are stacked beside her; a little girl watches. Proud, peaceful mood.' },
    { file: 'fb-weaver-2.png', size: '1536x1024', part: 'Flashback: Sushila the weaver', use: 'Beat 2: the early 1800s, Company ships and British mills.',
      prompt: ANIME + ' A split scene. Left: an East India Company sailing ship at a busy Indian harbor being loaded with bales of raw cotton by dock workers. Right: inside a huge smoky British textile mill in Manchester, rows of iron spinning and weaving machines driven by belts, tall chimneys outside the windows. Gray, mechanical mood on the right, warm colors on the left.' },
    { file: 'fb-weaver-3.png', size: '1536x1024', part: 'Flashback: Sushila the weaver', use: 'Beat 3: 1857, the rebellion reaches Delhi. Keep it calm, no violence or blood.',
      prompt: ANIME + ' May 1857: Indian sepoy soldiers in red coats and white trousers, carrying muskets, march across a bridge of boats toward the red sandstone walls of Delhi at dawn, crowds watching from the riverbank. Tense, serious mood, no fighting, no blood, no injuries shown.' },
    { file: 'fb-weaver-4.png', size: '1536x1024', part: 'Flashback: Sushila the weaver', use: 'Beat 4: the British Raj, railways and telegraph.',
      prompt: ANIME + ' India under the British Raj in the 1870s: a steam train crosses a long iron bridge over a river; telegraph poles and wires run beside the track; on the near side, Indian farmers load sacks of cotton and crates of tea onto a goods wagon while a British official in a white suit and sun helmet checks a ledger. Bright but bittersweet mood.' },
    { file: 'fb-weaver-5.png', size: '1536x1024', part: 'Flashback: Sushila the weaver', use: 'Beat 5: Delhi 1886, Sushila tells Davis about the Indian National Congress.',
      prompt: ANIME + ' Delhi, 1886, golden evening. An older Indian woman weaver (gray hair, red sari with a gold border) sits beside a quiet handloom and talks with ' + DAVIS + '. In a small inset in the upper corner: a group of Indian men in 1880s formal dress (coats, turbans) meeting around a table in a Bombay hall. Hopeful mood.' },

    // ---------- top-down sprites ----------
    { file: 'spr-davis-down.png', size: '1024x1024', part: 'Top-down sprites', use: 'Davis walking toward the camera (drawn about 40x56).', prompt: TOP + ' ' + DAVIS + '. Facing down, toward the viewer.' },
    { file: 'spr-davis-up.png', size: '1024x1024', part: 'Top-down sprites', use: 'Davis walking away (back view).', prompt: TOP + ' ' + DAVIS + '. Facing up, away from the viewer: we see his back and the satchel strap.' },
    { file: 'spr-davis-left.png', size: '1024x1024', part: 'Top-down sprites', use: 'Davis walking left.', prompt: TOP + ' ' + DAVIS + '. Facing left, side view.' },
    { file: 'spr-davis-right.png', size: '1024x1024', part: 'Top-down sprites', use: 'Davis walking right.', prompt: TOP + ' ' + DAVIS + '. Facing right, side view.' },
    { file: 'spr-teacher.png', size: '1024x1024', part: 'Top-down sprites', use: 'The Earth Science teacher (Alexandria).', prompt: TOP + ' Ms. Coughlin, a white woman in her fifties with a chin-length brown bob, round thin glasses, an open tan cardigan and a dark green button shirt (match assets/face-teacher.png), brown trousers, holding a clipboard. Facing down.' },
    { file: 'spr-classmate.png', size: '1024x1024', part: 'Top-down sprites', use: 'Jaylen, Davis’s classmate (Alexandria).', prompt: TOP + ' A teenage boy in a purple hoodie and dark jeans with a backpack, curly black hair. Facing down.' },
    { file: 'spr-terrarium.png', size: '1024x1024', part: 'Top-down sprites', use: 'The glowing terrarium on Davis’s desk.', prompt: 'Single cozy pixel-art game object in the style of Stardew Valley (HD version), three-quarter top-down view: a small glass terrarium with moss, a fern and stones inside, glowing with soft green magical light. Centered, bottom edge touching the bottom of the image, transparent background, no text.' },
    { file: 'spr-weaver.png', size: '1024x1024', part: 'Top-down sprites', use: 'Sushila the weaver (storyteller).', prompt: TOP + ' An older Indian woman weaver in 1880s Delhi: gray hair in a bun, red cotton sari with a gold border draped over her head, a spindle in one hand. Facing down.' },
    { file: 'spr-kid.png', size: '1024x1024', part: 'Top-down sprites', use: 'Arjun, a boy in Delhi who gives tips.', prompt: TOP + ' A cheerful Indian boy of about ten in 1880s Delhi: plain cream kurta, brown dhoti, barefoot, short black hair, holding a kite. Facing down.' },
    { file: 'spr-guard.png', size: '1024x1024', part: 'Top-down sprites', use: 'Mr. Singh, the railway gatekeeper.', prompt: TOP + ' An Indian Sikh railway gatekeeper in the 1880s: dark blue uniform coat with brass buttons, dark blue turban, neat beard, holding a ticket punch. Facing down.' },
    { file: 'spr-soot.png', size: '1024x1024', part: 'Top-down sprites', use: 'Enemy: soot sprite, a grumpy puff of coal smoke from the trains.', prompt: TOP.replace('character sprite', 'enemy sprite').replace('full body, chibi proportions (big head), centered, the figure fills the whole height of the image with the head near the top edge and the feet touching the bottom edge', 'centered, filling most of the image') + ' A small, round, grumpy cloud of black coal smoke with glowing yellow eyes and tiny orange ember sparks, cute rather than scary. Floating.' },
    { file: 'spr-monkey.png', size: '1024x1024', part: 'Top-down sprites', use: 'Enemy: a cheeky market monkey that grabs at Davis’s bag.', prompt: TOP.replace('character sprite', 'animal sprite') + ' A cheeky rhesus macaque monkey with brown fur, pink face and a curled tail, crouched and ready to pounce. Facing down.' },

    // ---------- side-view characters (bazaar) ----------
    { file: 'spr-davis-side.png', size: '1024x1536', part: 'Side-view characters', use: 'Davis in the bazaar (drawn about 118x190; flipped for walking left).', prompt: SIDECHAR + ' ' + DAVIS + '.' },
    { file: 'spr-chai.png', size: '1024x1536', part: 'Side-view characters', use: 'The chai seller.', prompt: SIDECHAR.replace('facing RIGHT', 'facing LEFT') + ' A smiling middle-aged Indian woman chai seller in 1880s Delhi: teal cotton sari, yellow shawl, holding a brass kettle and a clay cup.' },
    { file: 'spr-trader.png', size: '1024x1536', part: 'Side-view characters', use: 'The cotton trader.', prompt: SIDECHAR.replace('facing RIGHT', 'facing LEFT') + ' A worried Indian cotton trader in 1880s Delhi: cream kurta and dhoti, red turban, gray mustache, holding an account book.' },
    { file: 'spr-merchant.png', size: '1024x1536', part: 'Side-view characters', use: 'The cloth merchant.', prompt: SIDECHAR.replace('facing RIGHT', 'facing LEFT') + ' A prosperous Indian cloth merchant in 1880s Delhi: purple long coat (achkan), white turban, holding a bolt of plain white factory cloth.' },
    { file: 'spr-monkey-side.png', size: '1024x1024', part: 'Side-view characters', use: 'The monkey sitting on the awning, holding the brass weight.', prompt: SIDECHAR.replace('standing, whole body from head to feet filling the full height of the image, head near the top edge, feet touching the bottom edge', 'sitting, whole body filling most of the image') + ' A cheeky rhesus macaque monkey sitting and hugging a small shiny brass scale weight to its chest.' },

    // ---------- dialogue faces ----------
    { file: 'face-davis.png', size: '1024x1024', part: 'Dialogue faces', use: 'Davis in the talk box.', prompt: FACE + ' ' + DAVIS + '.' },
    { file: 'face-teacher.png', size: '1024x1024', part: 'Dialogue faces', use: 'The Earth Science teacher.', prompt: FACE + ' Ms. Coughlin, a white woman in her fifties with a chin-length brown bob, round thin glasses, an open tan cardigan and a dark green button shirt (match assets/face-teacher.png).' },
    { file: 'face-classmate.png', size: '1024x1024', part: 'Dialogue faces', use: 'Jaylen.', prompt: FACE + ' A teenage boy with curly black hair in a purple hoodie.' },
    { file: 'face-terrarium.png', size: '1024x1024', part: 'Dialogue faces', use: 'The terrarium when it “speaks”.', prompt: 'A small glass terrarium with moss, a fern and stones, glowing with soft green magical light, close-up, anime style with soft cel shading, plain dark background, no text.' },
    { file: 'face-weaver.png', size: '1024x1024', part: 'Dialogue faces', use: 'Sushila the weaver.', prompt: FACE + ' An older Indian woman weaver in 1880s Delhi: gray hair, kind tired eyes, red sari with a gold border over her head.' },
    { file: 'face-kid.png', size: '1024x1024', part: 'Dialogue faces', use: 'Arjun.', prompt: FACE + ' A cheerful Indian boy of about ten in 1880s Delhi, cream kurta, short black hair.' },
    { file: 'face-guard.png', size: '1024x1024', part: 'Dialogue faces', use: 'Mr. Singh, the gatekeeper.', prompt: FACE + ' An Indian Sikh railway gatekeeper in the 1880s: dark blue turban and uniform with brass buttons, neat beard.' },
    { file: 'face-chai.png', size: '1024x1024', part: 'Dialogue faces', use: 'The chai seller.', prompt: FACE + ' A smiling middle-aged Indian woman chai seller in 1880s Delhi, teal sari, yellow shawl.' },
    { file: 'face-trader.png', size: '1024x1024', part: 'Dialogue faces', use: 'The cotton trader.', prompt: FACE + ' A worried Indian cotton trader in 1880s Delhi, red turban, gray mustache.' },
    { file: 'face-merchant.png', size: '1024x1024', part: 'Dialogue faces', use: 'The cloth merchant.', prompt: FACE + ' A prosperous Indian cloth merchant in 1880s Delhi, white turban, purple coat.' },

    // ---------- items (the era's words and technology) ----------
    { file: 'item-chana.png', size: '1024x1024', part: 'Items', use: 'Roasted chana (chickpeas) from the chai seller.', prompt: ICON + ' A small twist of brown paper filled with roasted chickpeas.' },
    { file: 'item-weight.png', size: '1024x1024', part: 'Items', use: 'Brass scale weight (word: export).', prompt: ICON + ' A heavy old brass scale weight with a little handle on top.' },
    { file: 'item-rupee.png', size: '1024x1024', part: 'Items', use: 'Silver rupee from the 1880s (word: Raj).', prompt: ICON + ' A silver Indian rupee coin from the 1880s showing the profile of an old queen wearing a crown (Queen Victoria), slightly worn.' },
    { file: 'item-cloth.png', size: '1024x1024', part: 'Items', use: 'Mill cloth from Manchester (word: manufactured goods).', prompt: ICON + ' A neatly folded bolt of plain white factory-made cotton cloth tied with string, with a small paper tag.' },
    { file: 'item-ticket.png', size: '1024x1024', part: 'Items', use: 'Railway ticket to the tea hills (word: railroad). Opens the path to the next place.', prompt: ICON + ' An old 1880s cardboard railway ticket, cream colored with a punched hole and a tiny printed steam train, no readable words.' }
  ];
  G.ASSETS = G.ASSET_SPEC.map(a => a.file);
})();

// Additional finished art for motion, atmosphere and the title.
(function () {
  const extras = [
    ...['down','up','left','right'].map(d => ({file:'spr-davis-'+d+'-walk.png',size:'4 horizontal frames',part:'Walk animation',prompt:'Four aligned walking poses of Davis facing '+d+', transparent, matching his original pixel sprite.'})),
    {file:'spr-soot-frames.png',size:'2 horizontal frames',part:'Enemy animation',prompt:'Compressed and expanded soot puff, matching the pixel sprite; transparent.'},
    {file:'spr-monkey-frames.png',size:'2 horizontal frames',part:'Enemy animation',prompt:'Crouch and leap poses of the same pixel monkey; transparent.'},
    {file:'map-delhi-evening.png',size:'1536x1024',part:'Delhi after the story',prompt:'Same Delhi map, every object and open gateway unchanged, golden early evening light.'},
    {file:'title-unit4.png',size:'1536x1024',part:'Title',prompt:'Anime Davis holding the glowing terrarium against a wordless world map, quiet space for the title.'},
    {file:'spr-monkey-fed.png',size:'1024x1024',part:'Changed bazaar prop',prompt:'Same painted monkey holding chickpeas instead of the brass weight; transparent.'}
  ];
  G.ASSET_SPEC.push(...extras); G.ASSETS.push(...extras.map(a=>a.file));
})();
(function(){const extras=[
  {file:'tea-station.png',size:'1536x864',part:'Tea Hills',prompt:'Painted 1886 Darjeeling hill railway station, tea gardens, packing shed and crate; clear floor, no people or text.'},
  {file:'spr-raman.png',size:'1024x1536',part:'Tea Hills',prompt:'Painted full-body Raman: young Indian railway worker, cream kurta and trousers, brown waistcoat, short black hair, small mustache, ledger; facing left, transparent.'},
  {file:'face-raman.png',size:'1024x1024',part:'Tea Hills',prompt:'Painted head-and-shoulders portrait of Raman, same cream kurta, brown waistcoat, short black hair and small mustache.'},
  {file:'spr-mira.png',size:'1024x1536',part:'Tea Hills',prompt:'Painted full-body Mira: Indian tea worker in her thirties, dark green sari, rust-red shawl, black hair in a bun; facing right, transparent.'},
  {file:'face-mira.png',size:'1024x1024',part:'Tea Hills',prompt:'Painted portrait of Mira, same dark green sari, rust-red shawl and black hair in a bun.'},
  {file:'item-tea.png',size:'1024x1024',part:'Tea Hills',prompt:'Painted basket of freshly picked tea leaves; transparent inventory icon.'}
];G.ASSET_SPEC.push(...extras);G.ASSETS.push(...extras.map(x=>x.file));})();
