/* Africa episode: generated from tools/goldcoast-copy.tsv and goldcoast-runtime.js. Fictional people; verified historical setting. */
(function(){
const G=window.G,S=G.S,T=40;
const C={
  "place": "Cape Coast, Gold Coast · 1900",
  "castle": "Cape Coast Castle · 1900",
  "storyTitle": "Imperialism in Africa: the Gold Coast (Unit 4.3)",
  "journalTitle": "Imperialism in Africa: the Gold Coast",
  "startGoal": "Meet Nana Ama in her courtyard.",
  "kofiGoal": "Take the brass goldweight to Kofi by the cocoa store.",
  "quaysonGoal": "Take the cocoa to Mr. Quayson in the castle courtyard.",
  "hammondGoal": "Use the screened passage to reach Mr. Hammond and the telegraph.",
  "backGoal": "Bring the telegram back to Nana Ama.",
  "doneGoal": "The Gold Coast is complete. The Congo River path is open.",
  "arrive": "Traders, fishing canoes, and a castle. An older woman is watching the road. She looks worried.",
  "amaLook": "An older woman in a courtyard, beside a bench of small brass weights. She is watching the road.",
  "amaIntro1": "I am Nana Ama. My sister lives in Kumasi. Her letters have stopped, and I am afraid.",
  "amaIntro2": "My brass weights once measured gold dust. Take this bird weight to my nephew Kofi at the cocoa store. He can help.",
  "amaWait": "Follow the trade from Kofi to the castle. If news arrives from Kumasi, please bring it to me.",
  "amaBack": "So there is fighting in Kumasi. It says nothing about my sister. Sit with me. I will tell you how this began.",
  "amaDone": "Remember our work and our resistance, as well as the lines outsiders drew on their maps.",
  "kofiNeed": "Have you met Nana Ama? Go and see her first. She has a little brass bird, and I will know it.",
  "kofiBird": "Nana Ama’s bird! She wants news from Kumasi. The telegraph is in the castle.",
  "kofiTrade": "Now cocoa brings money to farmers and traders. Take these pods to Mr. Quayson at the castle store. Then you can go in.",
  "kofiDone": "A cash crop is grown mainly to sell. Its price and the people controlling trade affect the grower’s income.",
  "esiTip": "Mr. Quayson works in the castle courtyard. The telegraph room is beyond the mosquito screen. Ask him about that passage.",
  "quaysonNeed": "The cocoa buyer is sending samples. Speak with Kofi first; the store cannot receive a delivery you do not have.",
  "quaysonTrade1": "These pods are for the store. Here is quinine, a medicine from cinchona bark, historically used against malaria.",
  "quaysonTrade2": "Quinine does not repel mosquitoes. I will open the screened passage to the telegraph room. Keep the bottle in your satchel.",
  "quaysonDone": "The screened passage is open. Mr. Hammond can tell you how the telegraph connects the coast with inland offices.",
  "gate": "Mosquito screen",
  "gateBlocked": "Mosquitoes crowd the open passage. Ask Mr. Quayson, the castle storekeeper, for help with the screened route.",
  "gateOpen": "The screen keeps mosquitoes outside; quinine is medicine, not an insect repellent.",
  "hammondNeed": "Please use the screened passage after speaking with Mr. Quayson. The mosquitoes outside make this office difficult enough.",
  "hammondTrade": "A message from Kumasi. The governor demanded the Golden Stool, and Yaa Asantewaa is leading resistance. Take this news to Nana Ama.",
  "hammondDone": "Wires carry messages quickly. The same technology serves trade, families, and colonial control.",
  "wrongAma": "Nana Ama needs news from Kumasi, not this item. It stays in your satchel.",
  "wrongKofi": "Kofi needs Nana Ama’s bird-shaped goldweight. Keep this item for another task.",
  "wrongEsi": "Esi is here to offer directions. This item stays in your satchel.",
  "wrongQuayson": "Mr. Quayson is waiting for Kofi’s cocoa sample. This item is not that delivery.",
  "wrongHammond": "Mr. Hammond has news to deliver. He does not need this item; keep it.",
  "wrongPlace": "That item does not help here. It remains in your satchel.",
  "memorial": "The dungeon passage · a place to remember",
  "memorial1": "For about two hundred years, captured Africans were held in rooms like this before being forced onto ships across the Atlantic.",
  "memorial2": "Britain ended its slave trade in 1807. The rooms are still here.",
  "memorial3": "I’m just going to stand here a minute.",
  "memorialNoUse": "This is a place to remember people. There are no objects to use or rewards to collect here. Your item stays with you.",
  "exitCastle": "Back to Cape Coast",
  "courtyard": "Castle courtyard",
  "telegraphRoom": "Telegraph room",
  "school": "Methodist school",
  "cocoaStore": "Cocoa buyer’s store",
  "market": "Coastal market",
  "amaCompound": "Nana Ama’s courtyard",
  "beach": "Fishing beach",
  "castleDoor": "Castle gate",
  "goldweightName": "Brass goldweight",
  "tradeWord": "Trade",
  "tradeDef": "buying and selling goods; traders weighed gold dust with small brass weights on the Gold Coast.",
  "goldweightLook": "A small brass bird used as a weight for gold dust.",
  "cocoaName": "Cocoa pods",
  "cashcropWord": "Cash crop",
  "cashcropDef": "a crop grown mainly to sell, often for export. Tetteh Quarshie helped spread cocoa growing on the Gold Coast after 1879.",
  "cocoaLook": "Ripe cocoa pods in a small basket, a sample for the castle store.",
  "quinineName": "Quinine bottle",
  "quinineWord": "Quinine",
  "quinineDef": "medicine from cinchona bark, historically used to prevent and treat malaria. It helped Europeans expand inland; it does not repel mosquitoes.",
  "quinineLook": "A corked brown medicine bottle. Davis keeps it as evidence of the technology of empire, without taking any medicine.",
  "telegramName": "Telegraph slip",
  "telegraphWord": "Telegraph",
  "telegraphDef": "technology that sends messages along wires quickly; colonial governments used it to control distant territories.",
  "telegramLook": "News from Kumasi, copied onto a telegraph slip for Nana Ama.",
  "atlasName": "Atlas page: Africa after Berlin",
  "scrambleWord": "Scramble for Africa",
  "scrambleDef": "European powers’ rush, about 1880–1914, to claim most of Africa as colonies, opposed by African resistance.",
  "atlasLook": "An atlas page showing colonial claims. Borders on a map do not tell the whole story of the people living there.",
  "band1": "Kumasi, about 1845 · Nana Ama’s childhood",
  "b1a": "As a child, I knew Kumasi as a rich Asante capital. Traders brought gold, cloth, salt, and news from many roads.",
  "b1b": "The Golden Stool held the spirit of our nation. It was not a chair for a governor, or even for our king.",
  "b1q1": "What is the Golden Stool?",
  "b1r1": "A sacred symbol of the Asante people. Nobody sits on it, not even the king.",
  "b1q2": "Where did the gold go?",
  "b1r2": "Through trade routes to the coast. Traders exchanged it for cloth, guns, salt, and other goods.",
  "band2": "The coastal castles · A grandmother’s memory",
  "b2a": "My grandmother told me about the coastal forts. Captured people were held there before being forced across the Atlantic.",
  "b2b": "Britain ended its slave trade in 1807. That did not immediately end slavery, or slave trading by everyone else.",
  "b2q1": "Who was taken?",
  "b2r1": "Millions of Africans over centuries. European traders, Asante rulers, and other African states took part. We must tell that truth honestly.",
  "b2q2": "What changed after 1807?",
  "b2r2": "Britain’s legal coastal trade turned increasingly toward gold, palm oil, and later cocoa. The forts and their memories remained.",
  "band3": "1874 · Kumasi and the Gold Coast Colony",
  "b3a": "In 1874, British soldiers reached Kumasi and burned the city. My family left with what we could carry. I settled on the coast.",
  "b3b": "Britain made the coast the Gold Coast Colony that year. Military power and trade changed who ruled and who collected customs money.",
  "b3q1": "Why did Britain want control?",
  "b3r1": "Gold, trade routes, markets, and political power. Customs duties on coastal trade also mattered.",
  "b3q2": "How did they win?",
  "b3r2": "Their armies had better rifles and supplies. Quinine helped Europeans survive malaria. Later, Maxim machine guns, invented in 1884, were used too.",
  "band4": "1884–1896 · Berlin and Prempeh I",
  "b4a": "In 1884–85, powers met in Berlin and agreed rules for colonial claims in Africa. No African representatives were invited.",
  "b4b": "In 1896, the British arrested our king, Prempeh I. They sent him away. Claiming land on a map did not make people accept conquest.",
  "b4q1": "How could people in Berlin decide about Africa?",
  "b4r1": "They made rules among themselves for claiming land. They never asked the people who lived there.",
  "b4q2": "What happened to the king?",
  "b4r2": "He was sent to Sierra Leone. Exile removed a leader; it did not erase a nation.",
  "band5": "Cape Coast, 1900 · News of Yaa Asantewaa",
  "b5a": "Now the governor demands the Golden Stool. Yaa Asantewaa, queen mother of Ejisu, leads resistance. Our people have not simply stood aside.",
  "b5b": "Farmers plant cocoa while war news travels to the coast. Trade, conquest, and resistance are part of the same changing world.",
  "b5q1": "Will they win?",
  "b5r1": "I do not know what will happen. But the Golden Stool is hidden. Our people defend more than an object: they defend belonging.",
  "b5q2": "What happens to the Gold Coast later?",
  "b5r2": "That future is not mine to tell. Keep listening to the people here; the recap can connect our story with later history.",
  "idea1": "Imperialism means a strong country taking control of other lands and peoples. Empires wanted raw materials, markets and power, and claimed they were “civilizing” others.",
  "idea2": "The Berlin Conference set rules for colonial claims without African representation. It did not draw every African border in one meeting.",
  "idea3": "Steamships, telegraphs, quinine, and later Maxim guns supported imperial expansion. African people traded, negotiated, and resisted.",
  "idea4": "Britain annexed Asante in 1901, but did not capture the Golden Stool. The Gold Coast became independent Ghana in 1957.",
  "t1807": "Britain ends its slave trade.",
  "t1874": "Kumasi burned; Gold Coast Colony established.",
  "t1879": "Tetteh Quarshie helps spread cocoa growing.",
  "tBerlin": "Berlin Conference: rules for colonial claims.",
  "t1896": "Prempeh I arrested and exiled. Later, his exile continued in the Seychelles.",
  "t1900": "Yaa Asantewaa leads resistance in the War of the Golden Stool.",
  "t1957": "Ghana becomes independent.",
  "imperialism": "Imperialism",
  "imperialismDef": "extending a country’s power over other lands and peoples.",
  "colony": "Colony",
  "colonyDef": "a territory directly ruled by a foreign power.",
  "protectorate": "Protectorate",
  "protectorateDef": "a territory where local rulers remain but a foreign power controls important decisions.",
  "resistance": "Resistance",
  "resistanceDef": "actions opposing conquest or outside control.",
  "berlinTerm": "Berlin Conference",
  "berlinDef": "the 1884–85 meeting that set rules for colonial claims in Africa without African representatives.",
  "cq1": "What was the Berlin Conference of 1884–85?",
  "c1a": "Powers set rules for colonial claims in Africa, without African representatives.",
  "c1b": "African kings met to plan trade.",
  "c1c": "A treaty ended the slave trade everywhere.",
  "c1why": "The powers agreed colonial rules among themselves. African peoples were excluded from decisions about their own lands.",
  "cq2": "Why was quinine important to imperialism?",
  "c2a": "It was a cash crop sold in Europe.",
  "c2b": "It helped protect Europeans from malaria, supporting inland expansion.",
  "c2c": "It made steamships faster.",
  "c2why": "Quinine was used against malaria. It was not a mosquito repellent and did not power ships.",
  "cq3": "Who led Asante resistance in 1900 when the British demanded the Golden Stool?",
  "c3a": "King Leopold II",
  "c3b": "Yaa Asantewaa",
  "c3c": "Tetteh Quarshie",
  "c3why": "Yaa Asantewaa, queen mother of Ejisu, led resistance to the British demand for the Golden Stool.",
  "cq4": "What is a cash crop?",
  "c4a": "A crop grown mainly to sell, often for export, like cocoa.",
  "c4b": "A crop used only to pay taxes in gold.",
  "c4c": "Food grown only for the farmer’s family.",
  "c4why": "Cash crops connect growers to markets. Prices and the control of trade influence who benefits.",
  "cq5": "How did the telegraph help empires?",
  "c5a": "It carried soldiers inland.",
  "c5b": "It sent messages quickly, helping governments control distant colonies.",
  "c5c": "It replaced money in trade.",
  "c5why": "Messages along wires linked offices across long distances. Fast communication supported colonial control as well as other uses.",
  "reward": "An atlas page and a journal entry are yours. A new sprout grows in the terrarium. The Congo River path is open.",
  "toast": "🛶 A new path is open: Gold Coast to the Congo River.",
  "worldGoal": "Pick a place: Delhi in Asia, Manchester in Europe, or the Gold Coast in Africa.",
  "worldDone": "Congo is open. Delhi and Manchester remain available too.",
  "reflection": "Gold, cocoa, medicine, and messages connect coastal trade with conquest and resistance.",
  "hintAma1": "Someone in the shaded courtyard knows the town’s history.",
  "hintAma2": "Nana Ama sits below the main road, on the left.",
  "hintAma3": "Talk to Nana Ama by her brass-weight bench to receive the bird-shaped weight.",
  "hintKofi1": "The weight belongs at a trading store.",
  "hintKofi2": "Find Kofi outside the cocoa buyer’s store near the main road.",
  "hintKofi3": "Select the brass goldweight and talk to Kofi. He will give you the cocoa sample.",
  "hintCastle1": "The delivery belongs to the castle store.",
  "hintCastle2": "Enter the castle gate at the upper right. Mr. Quayson is in the courtyard.",
  "hintCastle3": "Select Cocoa pods and speak to Mr. Quayson. He gives quinine and opens the screened passage.",
  "hintWire1": "A wire carries the next part of the story.",
  "hintWire2": "The telegraph officer is in the middle castle panel.",
  "hintWire3": "After Mr. Quayson opens the screen, walk right to Mr. Hammond and ask for the message.",
  "hintBack1": "News belongs with someone waiting to hear it.",
  "hintBack2": "Return from the castle to Nana Ama’s courtyard.",
  "hintBack3": "Select the Telegraph slip and talk to Nana Ama to hear her story.",
  "hintDone1": "Your atlas page opens a new journey.",
  "hintDone2": "The world-map exit is at the left end of the main road.",
  "hintDone3": "Leave by the left road, choose the Congo River dot, then enter it.",
  "terrChoice": "Three routes glow: Delhi, Manchester, and the Gold Coast.",
  "titleIntro": "The glowing terrarium opens a world map. Choose Delhi, Manchester, or the Gold Coast, and listen to the people whose work shaped an age of empires.",
  "genericOuch": "Ouch! That slowed you down. Press Space (or 👜 Swing) to chase them off.",
  "fb": {
    "id": "goldcoast",
    "who": "Nana Ama",
    "song": "flashback",
    "backTo": "Gold Coast",
    "beats": [
      {
        "img": "fb-ama-1.png",
        "band": "Kumasi, about 1845 · Nana Ama’s childhood",
        "lines": [
          "As a child, I knew Kumasi as a rich Asante capital. Traders brought gold, cloth, salt, and news from many roads.",
          "The Golden Stool held the spirit of our nation. It was not a chair for a governor, or even for our king."
        ],
        "asks": [
          {
            "q": "What is the Golden Stool?",
            "a": [
              "A sacred symbol of the Asante people. Nobody sits on it, not even the king."
            ]
          },
          {
            "q": "Where did the gold go?",
            "a": [
              "Through trade routes to the coast. Traders exchanged it for cloth, guns, salt, and other goods."
            ]
          }
        ]
      },
      {
        "img": "fb-ama-2.png",
        "band": "The coastal castles · A grandmother’s memory",
        "lines": [
          "My grandmother told me about the coastal forts. Captured people were held there before being forced across the Atlantic.",
          "Britain ended its slave trade in 1807. That did not immediately end slavery, or slave trading by everyone else."
        ],
        "asks": [
          {
            "q": "Who was taken?",
            "a": [
              "Millions of Africans over centuries. European traders, Asante rulers, and other African states took part. We must tell that truth honestly."
            ]
          },
          {
            "q": "What changed after 1807?",
            "a": [
              "Britain’s legal coastal trade turned increasingly toward gold, palm oil, and later cocoa. The forts and their memories remained."
            ]
          }
        ]
      },
      {
        "img": "fb-ama-3.png",
        "band": "1874 · Kumasi and the Gold Coast Colony",
        "lines": [
          "In 1874, British soldiers reached Kumasi and burned the city. My family left with what we could carry. I settled on the coast.",
          "Britain made the coast the Gold Coast Colony that year. Military power and trade changed who ruled and who collected customs money."
        ],
        "asks": [
          {
            "q": "Why did Britain want control?",
            "a": [
              "Gold, trade routes, markets, and political power. Customs duties on coastal trade also mattered."
            ]
          },
          {
            "q": "How did they win?",
            "a": [
              "Their armies had better rifles and supplies. Quinine helped Europeans survive malaria. Later, Maxim machine guns, invented in 1884, were used too."
            ]
          }
        ]
      },
      {
        "img": "fb-ama-4.png",
        "band": "1884–1896 · Berlin and Prempeh I",
        "lines": [
          "In 1884–85, powers met in Berlin and agreed rules for colonial claims in Africa. No African representatives were invited.",
          "In 1896, the British arrested our king, Prempeh I. They sent him away. Claiming land on a map did not make people accept conquest."
        ],
        "asks": [
          {
            "q": "How could people in Berlin decide about Africa?",
            "a": [
              "They made rules among themselves for claiming land. They never asked the people who lived there."
            ]
          },
          {
            "q": "What happened to the king?",
            "a": [
              "He was sent to Sierra Leone. Exile removed a leader; it did not erase a nation."
            ]
          }
        ]
      },
      {
        "img": "fb-ama-5.png",
        "band": "Cape Coast, 1900 · News of Yaa Asantewaa",
        "lines": [
          "Now the governor demands the Golden Stool. Yaa Asantewaa, queen mother of Ejisu, leads resistance. Our people have not simply stood aside.",
          "Farmers plant cocoa while war news travels to the coast. Trade, conquest, and resistance are part of the same changing world.",
          ["Davis", "Who pays for an empire?"],
          "British soldiers burned my city. Then Britain told us to pay for the war, in gold.",
          "They took our king, too. But they do not have the Golden Stool."
        ],
        "asks": [
          {
            "q": "Will they win?",
            "a": [
              "I do not know what will happen. But the Golden Stool is hidden. Our people defend more than an object: they defend belonging."
            ]
          },
          {
            "q": "What happens to the Gold Coast later?",
            "a": [
              "That future is not mine to tell. Keep listening to the people here; the recap can connect our story with later history."
            ]
          }
        ]
      }
    ],
    "recap": {
      "title": "Imperialism in Africa: the Gold Coast (Unit 4.3)",
      "ideas": [
        "Imperialism means a strong country taking control of other lands and peoples. Empires wanted raw materials, markets and power, and claimed they were “civilizing” others.",
        "The Berlin Conference set rules for colonial claims without African representation. It did not draw every African border in one meeting.",
        "Steamships, telegraphs, quinine, and later Maxim guns supported imperial expansion. African people traded, negotiated, and resisted.",
        "Britain annexed Asante in 1901, but did not capture the Golden Stool. The Gold Coast became independent Ghana in 1957.",
        "<b>Who paid?</b> The Asante lost their city and their king. Britain also made them promise 50,000 ounces of gold."
      ],
      "timeline": [
        [
          "1807",
          "Britain ends its slave trade."
        ],
        [
          "1874",
          "Kumasi burned; Gold Coast Colony established."
        ],
        [
          "1879",
          "Tetteh Quarshie helps spread cocoa growing."
        ],
        [
          "1884–85",
          "Berlin Conference: rules for colonial claims."
        ],
        [
          "1896",
          "Prempeh I arrested and exiled. Later, his exile continued in the Seychelles."
        ],
        [
          "1900",
          "Yaa Asantewaa leads resistance in the War of the Golden Stool."
        ],
        [
          "1957",
          "Ghana becomes independent."
        ]
      ],
      "terms": [
        [
          "Imperialism",
          "extending a country’s power over other lands and peoples."
        ],
        [
          "Colony",
          "a territory directly ruled by a foreign power."
        ],
        [
          "Protectorate",
          "a territory where local rulers remain but a foreign power controls important decisions."
        ],
        [
          "Scramble for Africa",
          "European powers’ rush, about 1880–1914, to claim most of Africa as colonies, opposed by African resistance."
        ],
        [
          "Berlin Conference",
          "the 1884–85 meeting that set rules for colonial claims in Africa without African representatives."
        ],
        [
          "Cash crop",
          "a crop grown mainly to sell, often for export. Tetteh Quarshie helped spread cocoa growing on the Gold Coast after 1879."
        ],
        [
          "Quinine",
          "medicine from cinchona bark, historically used to prevent and treat malaria. It helped Europeans expand inland; it does not repel mosquitoes."
        ],
        [
          "Resistance",
          "actions opposing conquest or outside control."
        ]
      ]
    },
    "check": [
      {
        "q": "What was the Berlin Conference of 1884–85?",
        "opts": [
          "Powers set rules for colonial claims in Africa, without African representatives.",
          "African kings met to plan trade.",
          "A treaty ended the slave trade everywhere."
        ],
        "ok": 0,
        "why": "The powers agreed colonial rules among themselves. African peoples were excluded from decisions about their own lands."
      },
      {
        "q": "Why was quinine important to imperialism?",
        "opts": [
          "It was a cash crop sold in Europe.",
          "It helped protect Europeans from malaria, supporting inland expansion.",
          "It made steamships faster."
        ],
        "ok": 1,
        "why": "Quinine was used against malaria. It was not a mosquito repellent and did not power ships."
      },
      {
        "q": "Who led Asante resistance in 1900 when the British demanded the Golden Stool?",
        "opts": [
          "King Leopold II",
          "Yaa Asantewaa",
          "Tetteh Quarshie"
        ],
        "ok": 1,
        "why": "Yaa Asantewaa, queen mother of Ejisu, led resistance to the British demand for the Golden Stool."
      },
      {
        "q": "What is a cash crop?",
        "opts": [
          "A crop grown mainly to sell, often for export, like cocoa.",
          "A crop used only to pay taxes in gold.",
          "Food grown only for the farmer’s family."
        ],
        "ok": 0,
        "why": "Cash crops connect growers to markets. Prices and the control of trade influence who benefits."
      },
      {
        "q": "How did the telegraph help empires?",
        "opts": [
          "It carried soldiers inland.",
          "It sent messages quickly, helping governments control distant colonies.",
          "It replaced money in trade."
        ],
        "ok": 1,
        "why": "Messages along wires linked offices across long distances. Fast communication supported colonial control as well as other uses."
      }
    ],
    "rewardHtml": "<h3>Rewards</h3><p>An atlas page and a journal entry are yours. A new sprout grows in the terrarium. The Congo River path is open.</p>"
  }
};
const f=k=>!!S.f[k],set=k=>{S.f[k]=1;G.save();};
const say=(who,lines,done)=>G.say(lines.map(text=>({who,text})),done);
const item=(id,name,word,def,look,icon)=>G.ITEMS[id]={name,word,def,look,icon,img:'item-'+id+'.png'};
item('goldweight',C.goldweightName,C.tradeWord,C.tradeDef,C.goldweightLook,'🐦');
item('cocoa',C.cocoaName,C.cashcropWord,C.cashcropDef,C.cocoaLook,'🧺');
item('quinine',C.quinineName,C.quinineWord,C.quinineDef,C.quinineLook,'🧴');
item('telegram',C.telegramName,C.telegraphWord,C.telegraphDef,C.telegramLook,'📨');
item('atlas',C.atlasName,C.scrambleWord,C.scrambleDef,C.atlasLook,'🗺️');
Object.assign(G.FACES,{'Nana Ama':'face-ama.png',Kofi:'face-kofi.png',Esi:'face-esi.png','Mr. Quayson':'face-quayson.png','Mr. Hammond':'face-hammond.png'});
// Recover atomic deliveries if an older save was interrupted between flag and gift.
if(f('gcStarted')&&!f('gcWeightReturned')&&!G.has('goldweight'))G.give('goldweight',true);
if(f('gcWeightReturned')&&!f('gcCocoaDelivered')&&!G.has('cocoa'))G.give('cocoa',true);
if(f('gcCocoaDelivered')&&!G.has('quinine'))G.give('quinine',true);
if(f('gcTelegram')&&!f('gcDone')&&!f('gcFbPending')&&!G.has('telegram'))G.give('telegram',true);
if(f('gcDone')&&!G.has('atlas'))G.give('atlas',true);
function step(){return f('gcDone')?'done':f('gcTelegram')?'back':f('gcCocoaDelivered')?'wire':f('gcWeightReturned')?'castle':f('gcStarted')?'kofi':'ama';}
const goals={ama:C.startGoal,kofi:C.kofiGoal,castle:C.quaysonGoal,wire:C.hammondGoal,back:C.backGoal,done:C.doneGoal};
const refresh=()=>G.setGoal(goals[step()]);
function useOn(accepted,action,wrong){return id=>{if(id===accepted){action();return true;}say('Davis',[wrong]);return true;};}
function ama(){
 if(f('gcDone'))return G.placeOwed('goldcoast')?G.placeEnd('goldcoast'):G.storyAgain('Nana Ama',G.AMA_FB,()=>say('Nana Ama',[C.amaDone]));
 if(f('gcTelegram')&&G.has('telegram')){G.take('telegram');return say('Nana Ama',[C.amaBack],startFlashback);}
 if(!f('gcStarted')){set('gcStarted');G.give('goldweight');refresh();return say('Nana Ama',[C.amaIntro1,C.amaIntro2]);}
 say('Nana Ama',[C.amaWait]);
}
function kofi(){
 if(f('gcWeightReturned'))return say('Kofi',[C.kofiDone]);
 if(!G.has('goldweight'))return say('Kofi',[C.kofiNeed]);
 G.take('goldweight');set('gcWeightReturned');G.give('cocoa');refresh();say('Kofi',[C.kofiBird,C.kofiTrade]);
}
function quayson(){
 if(f('gcCocoaDelivered'))return say('Mr. Quayson',[C.quaysonDone]);
 if(!G.has('cocoa'))return say('Mr. Quayson',[C.quaysonNeed]);
 G.take('cocoa');set('gcCocoaDelivered');G.give('quinine');refresh();say('Mr. Quayson',[C.quaysonTrade1,C.quaysonTrade2]);
}
function hammond(){
 if(!f('gcCocoaDelivered'))return say('Mr. Hammond',[C.hammondNeed]);
 if(f('gcTelegram'))return say('Mr. Hammond',[C.hammondDone]);
 set('gcTelegram');G.give('telegram');refresh();say('Mr. Hammond',[C.hammondTrade]);
}
const rects=[
 {t:'t',x:0,y:0,w:27,h:3},{t:'b',x:1,y:3,w:9,h:9,label:C.school,look:'A mission school. Children learn to read and write in English here.'},
 {t:'b',x:12,y:6,w:7,h:6,label:C.telegraphRoom,look:'The telegraph room. A message can travel from here to London by wire.'},
 {t:'b',x:21,y:6,w:11,h:7,label:C.cocoaStore,look:'Sacks of cocoa beans. Farmers here grow them, and ships take them to Europe.'},
 {t:'b',x:27,y:0,w:20,h:11,label:C.castle,look:'Cape Coast Castle. Long ago, enslaved Africans were held here before ships took them away. Now British officials work here.'},
 {t:'D',x:38,y:10,w:2,h:1,label:C.castleDoor},
 {t:'r',x:37,y:11,w:4,h:4},{t:'r',x:0,y:14,w:48,h:3},
 {t:'b',x:2,y:17,w:18,h:4,label:C.amaCompound,look:'Nana Ama’s home. A big family lives together around one yard.'},
 {t:'b',x:1,y:18,w:6,h:5},{t:'f',x:1,y:23,w:10,h:2},{t:'f',x:14,y:23,w:7,h:2},
 {t:'f',x:20,y:17,w:1,h:6},{t:'D',x:11,y:23,w:3,h:2},
 {t:'s',x:26,y:17,w:19,h:5,label:C.market,look:'The market: cloth, fish, fruit and pots.'},
 {t:'w',x:0,y:29,w:48,h:3,label:C.beach,look:'The beach. Each fishing canoe is cut from one big tree.'},
 {t:'x',x:0,y:3,w:1,h:11},{t:'x',x:0,y:17,w:1,h:12},
 {t:'x',x:41,y:11,w:7,h:2},{t:'x',x:45,y:13,w:3,h:1},{t:'x',x:44,y:27,w:4,h:2},{t:'x',x:47,y:25,w:1,h:2} // the rocks and the sea
];
G.scenes.goldcoast=G.makeTopdown({id:'goldcoast',name:C.place,art:'map-goldcoast.png',eveningArt:'map-goldcoast-evening.png',eveningWhen:()=>f('gcDone'),song:'realm4',charH:78,w:1920,h:1280,rects,
 spawns:{start:[60,620,'right'],west:[60,620,'right'],castle:[1560,490,'down']},
 foes:[{type:'mosquito',x:19,y:13},{type:'mosquito',x:34,y:23},{type:'crab',x:8,y:26},{type:'crab',x:33,y:26}],goal:()=>goals[step()],
 zones:[{x:0,y:14,w:1,h:3,fn:()=>{S.node='goldcoast';G.go('world');}},{x:38,y:10,w:2,h:1,fn:()=>G.go('castle','fresh')}],
 npcs:[
 {id:'ama',name:'Nana Ama',x:14,y:22,reach:76,spr:'spr-ama.png',pal:{skin:'#663e25',hair:'#bbb4a1',top:'#b67425',bottom:'#995c2b'},mark:()=>!f('gcStarted')||(f('gcTelegram')&&!f('gcDone')),look:C.amaLook,talk:ama,accepts:['telegram'],use:useOn('telegram',ama,C.wrongAma)},
 {id:'kofi',name:'Kofi',x:28,y:13,reach:70,spr:'spr-kofi.png',pal:{skin:'#704829',hair:'#241a14',top:'#f3ead3',bottom:'#956828'},look:C.kofiDone,talk:kofi,accepts:['goldweight'],use:useOn('goldweight',kofi,C.wrongKofi)},
 {id:'esi',name:'Esi',x:10,y:13,spr:'spr-esi.png',pal:{skin:'#714329',hair:'#221a18',top:'#446594',bottom:'#34587c'},look:C.esiTip,talk:()=>say('Esi',[C.esiTip]),use:id=>{say('Davis',[C.wrongEsi]);return true;}}
 ],onEnter(){S.node='goldcoast';if(f('gcFbPending')&&!f('gcDone'))return startFlashback();if(!f('seenGc')){set('seenGc');say('Davis',[C.arrive]);}}
});
const painted=(file,x,h=184)=>(c)=>G.sprite(c,file,x,500,h*.62,h,k=>G.sidePerson(k,{skin:'#70462b',hair:'#211a17',top:'#4b4c51',bottom:'#33383b'},h,0,{}));
G.scenes.castle=G.makeSide({id:'castle',name:C.castle,panels:['castle-1.png','castle-2.png','castle-3.png'],panelW:810,groundY:500,davisH:190,startX:140,minX:60,maxX:2360,song:'realm4',goal:()=>goals[step()],lookAround:C.castle,noUse:()=>C.wrongPlace,
 barriers:[{at:790,open:()=>f('gcCocoaDelivered'),onBlock:()=>say('Davis',[C.gateBlocked])}],
 regions:[{from:1620,to:2430,quiet:true,noUse:C.memorialNoUse}],
 hotspots:[
 {id:'exit',name:C.exitCastle,x:0,y:140,w:100,h:380,at:70,act:()=>G.go('goldcoast','castle'),look:C.exitCastle},
 {id:'quayson',name:'Mr. Quayson',x:480,y:300,w:90,h:200,at:440,draw:painted('spr-quayson-side.png',525),act:quayson,use:useOn('cocoa',quayson,C.wrongQuayson),look:C.quaysonDone},
 {id:'screen',name:C.gate,x:710,y:145,w:100,h:350,at:680,act:()=>say('Davis',[f('gcCocoaDelivered')?C.gateOpen:C.gateBlocked]),look:C.gateOpen,
  draw(c,t){if(f('gcCocoaDelivered'))return;for(let i=0;i<5;i++){const x=752+Math.sin(t*2+i*2)*26,y=260+i*30+Math.cos(t*3+i)*8;G.sprite(c,'spr-mosquito.png',x,y,30,34,k=>G.drawFoe(k,'soot',t+i,false));}}},
 {id:'hammond',name:'Mr. Hammond',x:1210,y:300,w:90,h:200,at:1170,draw:painted('spr-hammond-side.png',1255),act:hammond,use:id=>{say('Davis',[C.wrongHammond]);return true;},look:C.hammondDone},
 {id:'memorial',name:C.memorial,x:1810,y:140,w:430,h:340,at:1870,look:C.memorial,act:()=>G.say([{who:'Narrator',text:C.memorial1},{who:'Narrator',text:C.memorial2},{who:'Davis',text:C.memorial3}])}
 ]
});
G.AMA_FB=C.fb;
function startFlashback(){set('gcFbPending');G.flashback(C.fb,()=>{delete S.f.gcFbPending;set('gcDone');G.give('atlas');if(!S.journal.some(p=>p.title===C.journalTitle))S.journal.push({title:C.journalTitle,html:'<ul>'+C.fb.recap.ideas.map(x=>'<li>'+x+'</li>').join('')+'</ul>'});G.save();refresh();G.placeEnd('goldcoast',()=>G.toast(C.toast,4500));});}
G.teacherFlashbackGoldcoast=()=>{G.go('goldcoast','west');G.closePanel();startFlashback();};
Object.assign(G.WORLD.nodes.goldcoast,{open:()=>true,done:()=>f('gcDone'),enter:()=>G.go('goldcoast','west')});
Object.assign(G.WORLD.nodes.congo,{open:()=>f('gcDone'),lockText:'Finish the Gold Coast to open the Congo River.'});
const oldGoal=G.WORLD.goal;G.WORLD.goal=()=>!f('gcDone')?(f('manDone')||f('fbDone')||f('rode')?newest():C.worldGoal):!f('congoDone')?G.openPlaces():oldGoal();
// after Delhi or Manchester, name the road that just opened instead of the first choice again
function newest(){return f('manDone')||f('fbDone')||f('teaFbDone')?G.openPlaces():C.worldGoal;}
const oldReflection=G.WORLD.reflection;G.WORLD.reflection=()=>f('gcDone')?C.reflection:oldReflection?.();
const hints={ama:[C.hintAma1,C.hintAma2,C.hintAma3],kofi:[C.hintKofi1,C.hintKofi2,C.hintKofi3],castle:[C.hintCastle1,C.hintCastle2,C.hintCastle3],wire:[C.hintWire1,C.hintWire2,C.hintWire3],back:[C.hintBack1,C.hintBack2,C.hintBack3],done:[C.hintDone1,C.hintDone2,C.hintDone3]};
const oldHint=G.hint;let hintKey='',hintLevel=0;
G.hint=()=>{if(G.sceneName==='world'&&!f('gcDone')&&!f('fbDone')&&!f('manDone'))return say('Davis',[C.worldGoal]);if(!['goldcoast','castle'].includes(G.sceneName))return oldHint();const key=G.sceneName+':'+step();if(key!==hintKey){hintKey=key;hintLevel=0;}const i=Math.min(hintLevel++,2);say('Davis',['<span class="muted">Hint '+(i+1)+' of 3</span><br>'+hints[step()][i]]);};
const oldGuide=G.guideTarget;G.guideTarget=()=>{if(G.sceneName==='goldcoast'){if(step()==='ama'||step()==='back')return{x:580,y:916,label:'Nana Ama'};if(step()==='kofi')return{x:1140,y:556,label:'Kofi'};if(step()==='done')return{x:20,y:620,label:'World map'};return{x:1560,y:420,label:C.castleDoor};}if(G.sceneName==='castle'){const id=step()==='castle'?'quayson':step()==='wire'?'hammond':'exit',h=G.scenes.castle.def.hotspots.find(h=>h.id===id);return{x:h.x+h.w/2,y:h.y+h.h/2,label:h.name};}return oldGuide?.();};
const oldMenu=G.menu;G.menu=()=>{const panel=G.panel;G.panel=(html,btns)=>{G.panel=panel;btns.splice(Math.max(0,btns.length-1),0,{text:'Gold Coast',alt:true,fn:()=>G.go('goldcoast')},{text:C.castle,alt:true,fn:()=>G.go('castle')},{text:'Nana Ama flashback',alt:true,fn:G.teacherFlashbackGoldcoast});panel(html,btns);};try{oldMenu();}finally{G.panel=panel;}};
// A content-owned sprout overlay, without replacing the original terrarium picture.
const hub=G.scenes.hub.def,oldDraw=hub.drawOver;hub.drawOver=(c,t)=>{oldDraw?.(c,t);if(!f('gcDone'))return;const n=hub.npcs.find(n=>n.id==='terr');c.fillStyle='#6cce6a';c.fillRect(n.px-8,n.py-29,2,12);c.beginPath();c.ellipse(n.px-11,n.py-28,5,2,-.5,0,7);c.ellipse(n.px-4,n.py-32,5,2,.5,0,7);c.fill();};

})();
