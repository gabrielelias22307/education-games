/* Africa episode: generated from tools/congo-copy.tsv and congo-runtime.js. Fictional people; verified historical setting. */
(function(){
const G=window.G,S=G.S,T=40;
const C={
  "place": "Boma, Congo River · 1897",
  "boat": "Congo river steamboat · 1897",
  "storyTitle": "Imperialism in Africa: the Congo (Unit 4.3)",
  "journalTitle": "Imperialism in Africa: the Congo",
  "startGoal": "Meet Mama Nsimba by the wharf.",
  "lukeniGoal": "Ask Lukeni about his rubber ball.",
  "agentGoal": "Show the rubber ball to Mr. Van Acker at the trading house.",
  "captainGoal": "Take the bicycle advertisement to Captain Bangura in the steamboat wheelhouse.",
  "clerkGoal": "Take the river chart to the clerk by the cargo-hold entrance.",
  "backGoal": "Bring the copied quota page to Mama Nsimba.",
  "doneGoal": "The Congo story is complete. Go back to the world map.",
  "arrive": "Boma, beside a wide river. Rubber and ivory wait at the wharf. I need to hear whose work brought them here.",
  "nsimbaIntro1": "I am Mama Nsimba. I sell cassava bread here. Upriver, my home village must bring in rubber for the state’s agents.",
  "nsimbaIntro2": "Lukeni wonders why his rubber ball interests the traders. Ask him, then follow what the traders exchange. Bring back what you learn.",
  "nsimbaWait": "A list of goods cannot tell you how people were treated. Ask questions, and look at what the cargo book records.",
  "nsimbaBack": "This page records quotas, not free choices. Sit beside me, Davis. I will explain what the trade means for our villages.",
  "nsimbaDone": "Remember it. Write it down. That is what witnesses do.",
  "lukeniNeed": "Please talk to my grandmother first. She is selling cassava bread by the wharf.",
  "lukeniTrade": "I made this from vine rubber. You may take it to the trader. Why does something I play with matter to him?",
  "lukeniDone": "I want to know what happens after the rubber leaves our river.",
  "agentNeed": "Rubber is valuable now. If you have a sample, I can show you what buyers overseas want it for.",
  "agentTrade": "Rubber is money. Bicycle tires need it. Here is an advertisement in exchange for that ball; take it to the pilot.",
  "agentDone": "Overseas demand raises the value of rubber. That tells you its price, not whether the people collecting it are treated fairly.",
  "captainNeed": "I pilot this river, but I am from Sierra Leone. Have you seen a picture of the new bicycles?",
  "captainTrade": "I am saving for a bicycle. Thank you. Take this chart to the cargo clerk; river knowledge keeps the boat moving.",
  "captainDone": "Crews bring skill from many places. Explorers did not discover an empty river; people already lived, traded, and traveled here.",
  "clerkNeed": "The hold is closed until the pilot’s chart is returned. Captain Bangura has it in the wheelhouse.",
  "clerkTrade1": "The chart is back. This cargo book records rubber quotas imposed on villages. The numbers do not show what collecting them costs people.",
  "clerkTrade2": "You may copy this page. Ask Mama Nsimba what a quota means to the families upriver.",
  "clerkDone": "Keep the copy. A careful record can help someone else understand what is happening.",
  "wrongNsimba": "Mama Nsimba needs the copied quota page to explain the rubber trade. Your item stays with you.",
  "wrongLukeni": "Lukeni offers his own ball willingly. He does not need this item in exchange.",
  "wrongAgent": "Mr. Van Acker wants a rubber sample, not this item. Keep it.",
  "wrongCaptain": "Captain Bangura is interested in the bicycle advertisement. This item stays in your satchel.",
  "wrongClerk": "The clerk needs the pilot’s river chart. Keep this item for another task.",
  "wrongPlace": "That item does not help with this cargo. It stays in your satchel.",
  "exitBoat": "Back to Boma",
  "wheelhouse": "Steamboat wheelhouse",
  "hold": "Cargo hold",
  "holdGate": "Cargo-hold door",
  "wharf": "River wharf",
  "tradingHouse": "Trading house",
  "stateOffice": "Congo Free State offices",
  "school": "Mission school",
  "village": "Village and cassava gardens",
  "boatDoor": "Steamboat gangplank",
  "ballName": "Rubber ball",
  "rawWord": "Raw materials",
  "rawDef": "natural things used to make products. European factories wanted African rubber, copper, palm oil, and ivory.",
  "ballLook": "Lukeni’s handmade ball of vine rubber. He lends it willingly so Davis can ask about the trade.",
  "advertName": "Bicycle tire advertisement",
  "demandWord": "Demand",
  "demandDef": "how much people want to buy something. Bicycles and later cars increased demand for rubber tires.",
  "advertLook": "A picture of a cyclist and pneumatic tires. A small advertisement connects this river with distant factories and buyers.",
  "chartName": "Pilot’s river chart",
  "explorationWord": "Exploration",
  "explorationDef": "travel to learn about places. Stanley mapped routes on the Congo for Leopold, using existing African knowledge and labor.",
  "chartLook": "A working river chart showing channels and bends. It belongs with the steamboat’s records.",
  "ledgerName": "Copied quota page",
  "exploitationWord": "Exploitation",
  "exploitationDef": "using people or land unfairly for profit. Rubber quotas forced villages to work for Leopold’s agents.",
  "ledgerLook": "Davis’s copy of a cargo-book page. Its quota columns need to be understood alongside people’s testimony.",
  "notebookName": "Witness notebook",
  "reformWord": "Reform",
  "reformDef": "changes intended to correct injustice. Witness reports and protest helped force Belgium to take the Congo from Leopold in 1908.",
  "notebookLook": "A notebook for careful observations. Remembering witnesses does not make Davis the person who changes the past.",
  "band1": "The Kongo kingdom and the river trade",
  "b1a": "Our river has connected people for centuries. Canoes carried cloth, salt, fish, copper, and ivory between markets.",
  "b1b": "We had kingdoms, skilled workers, and trading networks long before Europeans claimed the river as theirs.",
  "b1q1": "How old is your kingdom?",
  "b1r1": "The Kingdom of Kongo is centuries old. Its kings wrote to Portuguese rulers in the 1500s. This was never an empty land.",
  "b1q2": "What did people trade?",
  "b1r2": "Cloth, salt, copper, ivory, fish, and other goods. River travelers brought knowledge as well as cargo.",
  "band2": "About 1879–1884 · Stanley’s agreements",
  "b2a": "Then Stanley came for Leopold. He collected agreements from chiefs, claiming land and labor in words many signers did not understand.",
  "b2b": "Some chiefs were told the papers meant friendship. Really, the papers gave away their land and their work.",
  "b2q1": "What did the papers say?",
  "b2r1": "They gave Leopold’s men rights over the land and the people’s work. The chiefs thought they were promising friendship.",
  "b2q2": "Who was Leopold?",
  "b2r2": "King Leopold II of Belgium. He wanted a colony controlled personally by him, not by the people living there.",
  "band3": "1884–1885 · Recognition in Europe",
  "b3a": "In Berlin, European leaders agreed that the Congo belonged to Leopold. No Africans were at the table.",
  "b3b": "In 1885, the Congo Free State became his personal colony. Its name promised freedom, while its rulers denied people control over their own lives.",
  "b3q1": "Why did they agree?",
  "b3r1": "Leopold promised free trade and an end to slave raiding. Other powers accepted his claims as part of their own rivalries and bargains.",
  "b3q2": "Did he keep his promise?",
  "b3r2": "Listen to the next part.",
  "band4": "The 1890s · Rubber quotas",
  "b4a": "Agents demand wild rubber under quotas. They take women as hostages until men bring it in, and punish people who fall short.",
  "b4b": "Food growing and family life suffer. This is forced labor, not free trade between equal partners.",
  "b4q1": "What happened to people who could not meet the quota?",
  "b4r1": "Terrible punishments. I won’t say more to a child.",
  "b4r1b": "Historians estimate that millions of people died from violence, hunger and disease under Leopold’s rule.",
  "b4q2": "Why rubber?",
  "b4r2": "Factories need tires for bicycles and new motor cars. Growing demand brings profit to owners while villages bear the cost.",
  "band5": "Boma, 1897 · Witnesses and records",
  "b5a": "People are writing things down. Missionaries take notes and photographs. Their reports show the world what officials hide.",
  "b5b": "In 1890, George Washington Williams, a Black American visitor, wrote an open letter to Leopold exposing abuses. We need people to listen.",
  "b5q1": "Did anyone listen?",
  "b5r1": "Some are beginning to listen. A record can travel farther than a single voice. The recap will explain what happened after our meeting.",
  "b5q2": "What can I do?",
  "b5r2": "Remember it. Write it down. That’s what witnesses do.",
  "idea1": "The Congo Free State was Leopold II’s personal colony from 1885 to 1908, not a government chosen by Congolese people.",
  "idea2": "The rubber boom connected overseas demand with forced labor and exploitation. Quotas, hostage-taking, and violence harmed communities.",
  "idea3": "Africans resisted and told what happened. Williams, missionaries and other witnesses wrote it down, and their reports helped force change.",
  "idea4": "Belgium took the colony from Leopold in 1908 after international pressure. That was a change of colonial rule, not Congolese independence.",
  "tStanley": "Stanley obtains agreements for Leopold.",
  "t1885": "The Congo Free State becomes Leopold’s personal colony.",
  "t1888": "Pneumatic bicycle tires help increase demand for rubber.",
  "t1890": "George Washington Williams writes his open letter.",
  "t1908": "Belgium takes the colony from Leopold after pressure and protest.",
  "forcedLabor": "Forced labor",
  "forcedDef": "work demanded under threats or punishment rather than freely chosen.",
  "witness": "Witness",
  "witnessDef": "a person who observes events and can give an account of them.",
  "cq1": "Who controlled the Congo Free State from 1885 to 1908?",
  "c1a": "The people of the Congo",
  "c1b": "King Leopold II of Belgium, as his personal property",
  "c1c": "Britain",
  "c1why": "Leopold controlled the Congo Free State personally. Belgium took over the colony in 1908.",
  "cq2": "Why did demand for rubber rise in the 1890s?",
  "c2a": "Europe needed tires for bicycles and later cars.",
  "c2b": "Rubber replaced money throughout Europe.",
  "c2c": "Africans stopped growing food by choice.",
  "c2why": "Pneumatic tires increased demand. Rubber’s value to distant buyers did not make forced labor fair.",
  "cq3": "How did Leopold’s agents force people to collect rubber?",
  "c3a": "They paid everyone high wages.",
  "c3b": "They imposed quotas and used hostage-taking and violence.",
  "c3c": "They asked communities to vote freely.",
  "c3why": "Food growing and family life suffer. This is forced labor, not free trade between equal partners.",
  "cq4": "What did George Washington Williams do in 1890?",
  "c4a": "He explored the Congo River for Leopold.",
  "c4b": "He wrote an open letter exposing abuses.",
  "c4c": "He signed the Berlin Conference treaty.",
  "c4why": "Williams’s open letter told the world about Leopold’s abuses. African witnesses also spoke out.",
  "cq5": "What happened in 1908?",
  "c5a": "The Congo became independent.",
  "c5b": "After international pressure, Belgium took the colony from Leopold.",
  "c5c": "Leopold gave the colony to Britain.",
  "c5why": "International campaigning helped force a transfer to Belgian rule. Independence came much later, in 1960.",
  "reward": "A witness notebook and journal page record what you learned. A new sprout grows in the terrarium.",
  "toast": "📓 The Congo story is recorded. Canton is open on the map.",
  "locked": "Finish the Gold Coast to open the Congo River.",
  "cantonTitle": "Canton, China",
  "cantonLocked": "Finish the Congo to open Canton.",
  "cantonTrade": "China sold to foreigners at only one port, Canton, and China wanted little that Britain made. The trade was all one way.",
  "cantonWar": "When China’s government seized and destroyed the opium in 1839, Britain went to war. Britain won the <b>Opium War</b>, and in 1842 China had to give up Hong Kong and open more ports to foreign trade.",
  "reflection": "Rubber demand links distant factories to forced labor. Witnesses and resistance challenge imperial claims.",
  "hintMama1": "Someone by the wharf knows the villages upriver.",
  "hintMama2": "Mama Nsimba sells cassava bread near the river landing.",
  "hintMama3": "Talk to Mama Nsimba before following the rubber trade.",
  "hintLukeni1": "A child’s toy begins the trail.",
  "hintLukeni2": "Lukeni is near the village, holding a rubber ball.",
  "hintLukeni3": "Talk to Lukeni after meeting his grandmother. He willingly lends the ball.",
  "hintAgent1": "A trading agent wants rubber.",
  "hintAgent2": "Mr. Van Acker stands by the trading-house veranda.",
  "hintAgent3": "Select Rubber ball and speak to Mr. Van Acker. He trades a bicycle advertisement for it.",
  "hintCaptain1": "A river pilot has another connection to bicycles.",
  "hintCaptain2": "Enter the steamboat by the wharf. Captain Bangura is in its middle wheelhouse panel.",
  "hintCaptain3": "Select the bicycle advertisement and speak to Captain Bangura. Take his river chart to the cargo clerk.",
  "hintClerk1": "The cargo records are beyond a closed door.",
  "hintClerk2": "The clerk waits just before the cargo hold at the right of the boat.",
  "hintClerk3": "Show the pilot’s chart to the clerk. He opens the hold and lets you copy the quota page.",
  "hintBack1": "A list needs a witness to explain it.",
  "hintBack2": "Return from the boat to Mama Nsimba by the wharf.",
  "hintBack3": "Select Copied quota page and speak to Mama Nsimba to hear her story.",
  "hintDone1": "Your notebook keeps the witness’s story.",
  "hintDone2": "Return to the world map by the road at the left.",
  "hintDone3": "Choose Canton on the world map, or go to another open place.",
  "cargoGoal": "Go into the hold and copy a quota page from the cargo ledger.",
  "hintCargo2": "The cargo hold is the boat’s right-hand room.",
  "fb": {
    "id": "congo",
    "who": "Mama Nsimba",
    "song": "flashback",
    "backTo": "Congo River",
    "beats": [
      {
        "img": "fb-nsimba-1.png",
        "band": "The Kongo kingdom and the river trade",
        "lines": [
          "Our river has connected people for centuries. Canoes carried cloth, salt, fish, copper, and ivory between markets.",
          "We had kingdoms, skilled workers, and trading networks long before Europeans claimed the river as theirs."
        ],
        "asks": [
          {
            "q": "How old is your kingdom?",
            "a": [
              "The Kingdom of Kongo is centuries old. Its kings wrote to Portuguese rulers in the 1500s. This was never an empty land."
            ]
          },
          {
            "q": "What did people trade?",
            "a": [
              "Cloth, salt, copper, ivory, fish, and other goods. River travelers brought knowledge as well as cargo."
            ]
          }
        ]
      },
      {
        "img": "fb-nsimba-2.png",
        "band": "About 1879–1884 · Stanley’s agreements",
        "lines": [
          "Then Stanley came for Leopold. He collected agreements from chiefs, claiming land and labor in words many signers did not understand.",
          "Some chiefs were told the papers meant friendship. Really, the papers gave away their land and their work."
        ],
        "asks": [
          {
            "q": "What did the papers say?",
            "a": [
              "They gave Leopold’s men rights over the land and the people’s work. The chiefs thought they were promising friendship."
            ]
          },
          {
            "q": "Who was Leopold?",
            "a": [
              "King Leopold II of Belgium. He wanted a colony controlled personally by him, not by the people living there."
            ]
          }
        ]
      },
      {
        "img": "fb-nsimba-3.png",
        "band": "1884–1885 · Recognition in Europe",
        "lines": [
          "In Berlin, European leaders agreed that the Congo belonged to Leopold. No Africans were at the table.",
          "In 1885, the Congo Free State became his personal colony. Its name promised freedom, while its rulers denied people control over their own lives."
        ],
        "asks": [
          {
            "q": "Why did they agree?",
            "a": [
              "Leopold promised free trade and an end to slave raiding. Other powers accepted his claims as part of their own rivalries and bargains."
            ]
          },
          {
            "q": "Did he keep his promise?",
            "a": [
              "Listen to the next part."
            ]
          }
        ]
      },
      {
        "img": "fb-nsimba-4.png",
        "band": "The 1890s · Rubber quotas",
        "lines": [
          "Agents demand wild rubber under quotas. They take women as hostages until men bring it in, and punish people who fall short.",
          "Food growing and family life suffer. This is forced labor, not free trade between equal partners."
        ],
        "asks": [
          {
            "q": "What happened to people who could not meet the quota?",
            "a": [
              "Terrible punishments. I won’t say more to a child.",
              "Historians estimate that millions of people died from violence, hunger and disease under Leopold’s rule."
            ]
          },
          {
            "q": "Why rubber?",
            "a": [
              "Factories need tires for bicycles and new motor cars. Growing demand brings profit to owners while villages bear the cost."
            ]
          }
        ]
      },
      {
        "img": "fb-nsimba-5.png",
        "band": "Boma, 1897 · Witnesses and records",
        "lines": [
          "People are writing things down. Missionaries take notes and photographs. Their reports show the world what officials hide.",
          "In 1890, George Washington Williams, a Black American visitor, wrote an open letter to Leopold exposing abuses. We need people to listen."
        ],
        "asks": [
          {
            "q": "Did anyone listen?",
            "a": [
              "Some are beginning to listen. A record can travel farther than a single voice. The recap will explain what happened after our meeting."
            ]
          },
          {
            "q": "What can I do?",
            "a": [
              "Remember it. Write it down. That’s what witnesses do."
            ]
          }
        ]
      }
    ],
    "recap": {
      "title": "Imperialism in Africa: the Congo (Unit 4.3)",
      "ideas": [
        "The Congo Free State was Leopold II’s personal colony from 1885 to 1908, not a government chosen by Congolese people.",
        "The rubber boom connected overseas demand with forced labor and exploitation. Quotas, hostage-taking, and violence harmed communities.",
        "Africans resisted and told what happened. Williams, missionaries and other witnesses wrote it down, and their reports helped force change.",
        "Belgium took the colony from Leopold in 1908 after international pressure. That was a change of colonial rule, not Congolese independence."
      ],
      "timeline": [
        [
          "1879–84",
          "Stanley obtains agreements for Leopold."
        ],
        [
          "1885",
          "The Congo Free State becomes Leopold’s personal colony."
        ],
        [
          "1888",
          "Pneumatic bicycle tires help increase demand for rubber."
        ],
        [
          "1890",
          "George Washington Williams writes his open letter."
        ],
        [
          "1908",
          "Belgium takes the colony from Leopold after pressure and protest."
        ]
      ],
      "terms": [
        [
          "Exploitation",
          "using people or land unfairly for profit. Rubber quotas forced villages to work for Leopold’s agents."
        ],
        [
          "Forced labor",
          "work demanded under threats or punishment rather than freely chosen."
        ],
        [
          "Raw materials",
          "natural things used to make products. European factories wanted African rubber, copper, palm oil, and ivory."
        ],
        [
          "Demand",
          "how much people want to buy something. Bicycles and later cars increased demand for rubber tires."
        ],
        [
          "Reform",
          "changes intended to correct injustice. Witness reports and protest helped force Belgium to take the Congo from Leopold in 1908."
        ],
        [
          "Witness",
          "a person who observes events and can give an account of them."
        ]
      ]
    },
    "check": [
      {
        "q": "Who controlled the Congo Free State from 1885 to 1908?",
        "opts": [
          "The people of the Congo",
          "King Leopold II of Belgium, as his personal property",
          "Britain"
        ],
        "ok": 1,
        "why": "Leopold controlled the Congo Free State personally. Belgium took over the colony in 1908."
      },
      {
        "q": "Why did demand for rubber rise in the 1890s?",
        "opts": [
          "Europe needed tires for bicycles and later cars.",
          "Rubber replaced money throughout Europe.",
          "Africans stopped growing food by choice."
        ],
        "ok": 0,
        "why": "Pneumatic tires increased demand. Rubber’s value to distant buyers did not make forced labor fair."
      },
      {
        "q": "How did Leopold’s agents force people to collect rubber?",
        "opts": [
          "They paid everyone high wages.",
          "They imposed quotas and used hostage-taking and violence.",
          "They asked communities to vote freely."
        ],
        "ok": 1,
        "why": "Food growing and family life suffer. This is forced labor, not free trade between equal partners."
      },
      {
        "q": "What did George Washington Williams do in 1890?",
        "opts": [
          "He explored the Congo River for Leopold.",
          "He wrote an open letter exposing abuses.",
          "He signed the Berlin Conference treaty."
        ],
        "ok": 1,
        "why": "Williams’s open letter told the world about Leopold’s abuses. African witnesses also spoke out."
      },
      {
        "q": "What happened in 1908?",
        "opts": [
          "The Congo became independent.",
          "After international pressure, Belgium took the colony from Leopold.",
          "Leopold gave the colony to Britain."
        ],
        "ok": 1,
        "why": "International campaigning helped force a transfer to Belgian rule. Independence came much later, in 1960."
      }
    ],
    "rewardHtml": "<h3>Rewards</h3><p>A witness notebook and journal page record what you learned. A new sprout grows in the terrarium.</p>"
  }
};
const f=k=>!!S.f[k],set=k=>{S.f[k]=1;G.save();};
const say=(who,lines,done)=>G.say(lines.map(text=>({who,text})),done);
const item=(id,name,word,def,look,icon)=>G.ITEMS[id]={name,word,def,look,icon,img:'item-'+id+'.png'};
item('ball',C.ballName,C.rawWord,C.rawDef,C.ballLook,'⚫');item('advert',C.advertName,C.demandWord,C.demandDef,C.advertLook,'🚲');
item('chart',C.chartName,C.explorationWord,C.explorationDef,C.chartLook,'🗺️');item('ledger',C.ledgerName,C.exploitationWord,C.exploitationDef,C.ledgerLook,'📃');item('notebook',C.notebookName,C.reformWord,C.reformDef,C.notebookLook,'📓');
Object.assign(G.FACES,{'Mama Nsimba':'face-nsimba.png',Lukeni:'face-lukeni.png','Mr. Van Acker':'face-vanacker.png','Captain Bangura':'face-bangura.png',Clerk:'face-clerk.png'});
if(f('congoBall')&&!f('congoAdvert')&&!G.has('ball'))G.give('ball',true);
if(f('congoAdvert')&&!f('congoChart')&&!G.has('advert'))G.give('advert',true);
if(f('congoChart')&&!f('congoHoldOpen')&&!G.has('chart'))G.give('chart',true);
if(f('congoLedger')&&!f('congoDone')&&!f('congoFbPending')&&!G.has('ledger'))G.give('ledger',true);
if(f('congoDone')&&!G.has('notebook'))G.give('notebook',true);
function step(){return f('congoDone')?'done':f('congoLedger')?'back':f('congoHoldOpen')?'cargo':f('congoChart')?'clerk':f('congoAdvert')?'captain':f('congoBall')?'agent':f('congoStarted')?'lukeni':'mama';}
const goals={mama:C.startGoal,lukeni:C.lukeniGoal,agent:C.agentGoal,captain:C.captainGoal,clerk:C.clerkGoal,cargo:C.cargoGoal,back:C.backGoal,done:C.doneGoal},refresh=()=>G.setGoal(goals[step()]);
function useOn(accepted,action,wrong){return id=>{if(id===accepted){action();return true;}say('Davis',[wrong]);return true;};}
function nsimba(){if(f('congoDone'))return G.storyAgain('Mama Nsimba',G.NSIMBA_FB,()=>say('Mama Nsimba',[C.nsimbaDone]));if(f('congoLedger')&&G.has('ledger')){G.take('ledger');return say('Mama Nsimba',[C.nsimbaBack],startFlashback);}if(!f('congoStarted')){set('congoStarted');refresh();return say('Mama Nsimba',[C.nsimbaIntro1,C.nsimbaIntro2]);}say('Mama Nsimba',[C.nsimbaWait]);}
function lukeni(){if(!f('congoStarted'))return say('Lukeni',[C.lukeniNeed]);if(f('congoBall'))return say('Lukeni',[C.lukeniDone]);set('congoBall');G.give('ball');refresh();say('Lukeni',[C.lukeniTrade]);}
function agent(){if(f('congoAdvert'))return say('Mr. Van Acker',[C.agentDone]);if(!G.has('ball'))return say('Mr. Van Acker',[C.agentNeed]);G.take('ball');set('congoAdvert');G.give('advert');refresh();say('Mr. Van Acker',[C.agentTrade]);}
function captain(){if(f('congoChart'))return say('Captain Bangura',[C.captainDone]);if(!G.has('advert'))return say('Captain Bangura',[C.captainNeed]);G.take('advert');set('congoChart');G.give('chart');refresh();say('Captain Bangura',[C.captainTrade]);}
function clerk(){if(f('congoLedger'))return say('Clerk',[C.clerkDone]);if(f('congoHoldOpen'))return say('Clerk',[C.cargoGoal]);if(!G.has('chart'))return say('Clerk',[C.clerkNeed]);G.take('chart');set('congoHoldOpen');refresh();say('Clerk',[C.clerkTrade1,C.cargoGoal]);}
function copyLedger(){if(!f('congoHoldOpen'))return say('Clerk',[C.clerkNeed]);if(f('congoLedger'))return say('Clerk',[C.clerkDone]);set('congoLedger');G.give('ledger');refresh();say('Clerk',[C.clerkTrade2]);}
const rects=[
 {t:'t',x:0,y:0,w:48,h:3},{t:'b',x:2,y:5,w:3,h:3,label:C.village,look:'A village near the river. People here fish, farm and trade.'},
 {t:'b',x:4,y:4,w:3,h:3},{t:'b',x:6,y:3,w:3,h:3},{t:'b',x:8,y:6,w:4,h:3},{t:'b',x:11,y:3,w:3,h:3},{t:'b',x:13,y:5,w:3,h:2},
 {t:'z',x:16,y:4,w:6,h:5,label:C.village,look:'Gardens behind the village. Families grow cassava, a root that they cook every day.'},
 {t:'b',x:3,y:9,w:10,h:6,label:C.school,look:'A mission school. Teachers came here from Europe and America.'},{t:'b',x:16,y:8,w:10,h:7,label:C.stateOffice,look:'The office of the Congo Free State. King Leopold of Belgium says this land is his, but he never came here.'},
 {t:'b',x:28,y:7,w:18,h:8,label:C.tradingHouse,look:'The company keeps rubber and ivory here. Ships take them to Europe.'},
 {t:'r',x:0,y:16,w:48,h:3},{t:'r',x:35,y:18,w:4,h:6},
 {t:'s',x:12,y:20,w:9,h:4,label:C.wharf,look:'The wharf. Workers load rubber onto the steamboat here.'},{t:'p',x:21,y:23,w:26,h:4,label:C.wharf,look:'The wharf. Workers load rubber onto the steamboat here.'},
 {t:'w',x:0,y:27,w:48,h:5},{t:'D',x:37,y:25,w:2,h:1,label:C.boatDoor},
 {t:'x',x:0,y:3,w:1,h:13},{t:'x',x:0,y:19,w:1,h:8},
 {t:'x',x:24,y:25,w:13,h:2},{t:'x',x:39,y:25,w:8,h:2},{t:'x',x:37,y:26,w:2,h:1} // the posts under the wharf
];
G.scenes.congo=G.makeTopdown({id:'congo',name:C.place,art:'map-congo.png',eveningArt:'map-congo-evening.png',eveningWhen:()=>f('congoDone'),song:'realm4',charH:78,w:1920,h:1280,rects,boxes:[{x:262,y:862,w:112,h:98}],goal:()=>goals[step()],
 spawns:{start:[60,700,'right'],west:[60,700,'right'],boat:[1520,980,'up']},
 foes:[{type:'mosquito',x:14,y:17},{type:'mosquito',x:31,y:21},{type:'croc',x:8,y:26},{type:'croc',x:17,y:26}],
 zones:[{x:0,y:16,w:1,h:3,fn:()=>{S.node='congo';G.go('world');}},{x:37,y:25,w:2,h:1,fn:()=>G.go('boat','fresh')}],
 npcs:[
 {id:'nsimba',name:'Mama Nsimba',x:21,y:24,reach:76,spr:'spr-nsimba.png',pal:{skin:'#593623',hair:'#262020',top:'#674b83',bottom:'#854836'},mark:()=>!f('congoStarted')||(f('congoLedger')&&!f('congoDone')),talk:nsimba,accepts:['ledger'],use:useOn('ledger',nsimba,C.wrongNsimba),look:C.nsimbaIntro1},
 {id:'lukeni',name:'Lukeni',x:13,y:8,reach:64,spr:'spr-lukeni.png',pal:{skin:'#623c25',hair:'#201c18',top:'#c0944a',bottom:'#3f4b46'},talk:lukeni,look:C.lukeniDone,use:id=>{say('Davis',[C.wrongLukeni]);return true;}},
 {id:'vanacker',name:'Mr. Van Acker',x:36,y:15,reach:72,spr:'spr-vanacker.png',pal:{skin:'#d5b292',hair:'#6f5440',top:'#eee6d2',bottom:'#ddd3bc'},talk:agent,accepts:['ball'],use:useOn('ball',agent,C.wrongAgent),look:C.agentDone}
 ],onEnter(){S.node='congo';if(f('congoFbPending')&&!f('congoDone'))return startFlashback();if(!f('seenCongo')){set('seenCongo');say('Davis',[C.arrive]);}}
});
const painted=(file,x,h=184)=>(c)=>G.sprite(c,file,x,500,h*.62,h,k=>G.sidePerson(k,{skin:'#68432d',hair:'#221b18',top:'#4b6375',bottom:'#4b4438'},h,0,{}));
G.scenes.boat=G.makeSide({id:'boat',name:C.boat,panels:['boat-1.png','boat-2.png','boat-3.png'],panelW:810,groundY:500,davisH:190,startX:140,minX:60,maxX:2360,song:'realm4',goal:()=>goals[step()],lookAround:C.boat,noUse:()=>C.wrongPlace,
 barriers:[{at:1610,open:()=>f('congoHoldOpen'),onBlock:()=>say('Clerk',[C.clerkNeed])}],
 hotspots:[
 {id:'exit',name:C.exitBoat,x:0,y:140,w:100,h:380,at:70,act:()=>G.go('congo','boat'),look:C.exitBoat},
 {id:'captain',name:'Captain Bangura',x:1160,y:300,w:90,h:200,at:1110,draw:painted('spr-bangura-side.png',1205),act:captain,use:useOn('advert',captain,C.wrongCaptain),look:C.captainDone},
 {id:'clerk',name:'Clerk',hidden:()=>f('congoHoldOpen'),x:1550,y:300,w:90,h:200,at:1500,draw:c=>{if(!f('congoHoldOpen'))painted('spr-clerk-side.png',1595)(c);},act:clerk,use:useOn('chart',clerk,C.wrongClerk),look:C.clerkDone},
 {id:'hold',name:C.holdGate,x:1640,y:180,w:110,h:300,at:1540,act:()=>say('Clerk',[f('congoHoldOpen')?C.cargoGoal:C.clerkNeed]),use:useOn('chart',clerk,C.wrongClerk),look:C.hold},
 {id:'cargo',get name(){return f('congoHoldOpen')?'Clerk':C.hold;},x:2010,y:180,w:400,h:300,at:1980,act:copyLedger,use:id=>{say('Davis',[C.wrongClerk]);return true;},draw:c=>{if(f('congoHoldOpen'))painted('spr-clerk-side.png',2150)(c);},look:C.clerkTrade1}
 ]});
G.NSIMBA_FB=C.fb;
function startFlashback(){set('congoFbPending');G.flashback(C.fb,()=>{delete S.f.congoFbPending;set('congoDone');G.give('notebook');if(!S.journal.some(p=>p.title===C.journalTitle))S.journal.push({title:C.journalTitle,html:'<ul>'+C.fb.recap.ideas.map(x=>'<li>'+x+'</li>').join('')+'</ul>'});G.save();refresh();G.toast(C.toast,4500);});}
G.teacherFlashbackCongo=()=>{G.go('congo','west');G.closePanel();startFlashback();};
Object.assign(G.WORLD.nodes.congo,{open:()=>f('gcDone'),done:()=>f('congoDone'),lockText:C.locked,enter:()=>G.go('congo','west')});
// Canton is a history card, like Port Said and Tokyo. Both facts are Mira's own words from the Tea Hills.
Object.assign(G.WORLD.nodes.canton,{open:()=>f('congoDone'),lockText:C.cantonLocked,enter:()=>G.panel('<h2>🏮 '+C.cantonTitle+'</h2><p>'+C.cantonTrade+'</p><p>'+C.cantonWar+'</p>')});
const oldReflection=G.WORLD.reflection;G.WORLD.reflection=()=>f('congoDone')?C.reflection:oldReflection?.();
const hints={mama:[C.hintMama1,C.hintMama2,C.hintMama3],lukeni:[C.hintLukeni1,C.hintLukeni2,C.hintLukeni3],agent:[C.hintAgent1,C.hintAgent2,C.hintAgent3],captain:[C.hintCaptain1,C.hintCaptain2,C.hintCaptain3],clerk:[C.hintClerk1,C.hintClerk2,C.hintClerk3],cargo:[C.nsimbaWait,C.hintCargo2,C.cargoGoal],back:[C.hintBack1,C.hintBack2,C.hintBack3],done:[C.hintDone1,C.hintDone2,C.hintDone3]};
const oldHint=G.hint;let hintKey='',hintLevel=0;G.hint=()=>{if(!['congo','boat'].includes(G.sceneName))return oldHint();const key=G.sceneName+':'+step();if(key!==hintKey){hintKey=key;hintLevel=0;}const i=Math.min(hintLevel++,2);say('Davis',['<span class="muted">Hint '+(i+1)+' of 3</span><br>'+hints[step()][i]]);};
const oldGuide=G.guideTarget;G.guideTarget=()=>{if(G.sceneName==='congo'){if(step()==='mama'||step()==='back')return{x:860,y:996,label:'Mama Nsimba'};if(step()==='lukeni')return{x:540,y:356,label:'Lukeni'};if(step()==='agent')return{x:1460,y:636,label:'Mr. Van Acker'};if(step()==='done')return{x:20,y:700,label:'World map'};return{x:1520,y:1020,label:C.boatDoor};}if(G.sceneName==='boat'){const id=step()==='captain'?'captain':step()==='clerk'?'clerk':step()==='cargo'?'cargo':'exit',h=G.scenes.boat.def.hotspots.find(h=>h.id===id);return{x:h.x+h.w/2,y:h.y+h.h/2,label:h.name};}return oldGuide?.();};
const oldMenu=G.menu;G.menu=()=>{const panel=G.panel;G.panel=(html,btns)=>{G.panel=panel;btns.splice(Math.max(0,btns.length-1),0,{text:'Congo River',alt:true,fn:()=>G.go('congo')},{text:C.boat,alt:true,fn:()=>G.go('boat')},{text:'Mama Nsimba flashback',alt:true,fn:G.teacherFlashbackCongo});panel(html,btns);};try{oldMenu();}finally{G.panel=panel;}};
const hub=G.scenes.hub.def,oldDraw=hub.drawOver;hub.drawOver=(c,t)=>{oldDraw?.(c,t);if(!f('congoDone'))return;const n=hub.npcs.find(n=>n.id==='terr');c.fillStyle='#9ad569';c.fillRect(n.px+6,n.py-31,2,14);c.beginPath();c.ellipse(n.px+3,n.py-30,5,2,-.5,0,7);c.ellipse(n.px+11,n.py-34,5,2,.5,0,7);c.fill();};

})();
