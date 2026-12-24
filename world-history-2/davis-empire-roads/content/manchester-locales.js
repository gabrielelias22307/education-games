/* Manchester 1842 expansion: Spanish and Dari text. Machine-drafted by Claude on 2026-12-17:
   needs a native-speaker check before classroom use, like the rest of the ES/Dari text.
   Same format as ui-locales.js: [English exactly as in content/manchester.js, Spanish, Dari]. */
(function () {
  window.DAVIS_TEXT = window.DAVIS_TEXT || {};
  const rows = [
 [
  "Dinner pail",
  "Fiambrera",
  "سطل غذا"
 ],
 [
  "A small tin pail with a lid: bread, a bit of cheese and cold tea. Annie’s dinner.",
  "Un pequeño cubo de lata con tapa: pan, un poco de queso y té frío. La comida de Annie.",
  "یک سطل کوچک حلبی با سرپوش: نان، کمی پنیر و چای سرد. غذای چاشت انی."
 ],
 [
  "Raw cotton sack",
  "Saco de algodón crudo",
  "بوجی پنبهٔ خام"
 ],
 [
  "A sack of raw cotton, still full of seeds and bits of leaf. The bale it came from was stamped “New Orleans.”",
  "Un saco de algodón crudo, todavía lleno de semillas y trocitos de hoja. La paca de la que salió tenía el sello “Nueva Orleans”.",
  "یک بوجی پنبهٔ خام که هنوز پر از تخم و تکه‌های برگ است. بستهٔ بزرگی که از آن آمده مُهر «نیواورلینز» داشت."
 ],
 [
  "natural things used to make products. In 1842 most of Britain’s raw cotton came from the American South, grown by enslaved people.",
  "cosas naturales que se usan para fabricar productos. En 1842 casi todo el algodón crudo de Gran Bretaña venía del sur de Estados Unidos, cultivado por personas esclavizadas.",
  "چیزهای طبیعی که از آن‌ها کالا ساخته می‌شود. در سال ۱۸۴۲ بیشتر پنبهٔ خام بریتانیا از جنوب امریکا می‌آمد و مردمان به‌بردگی‌گرفته‌شده آن را می‌کاشتند."
 ],
 [
  "Oil can",
  "Aceitera",
  "روغن‌دان"
 ],
 [
  "A brass oil can with a long thin spout, for the engine’s moving parts.",
  "Una aceitera de latón con un pico largo y fino, para las piezas que se mueven en la máquina.",
  "روغن‌دان برنجی با نول دراز و باریک، برای قسمت‌های متحرک ماشین."
 ],
 [
  "Steam engine",
  "Máquina de vapor",
  "ماشین بخار"
 ],
 [
  "a machine that burns coal to boil water; the steam pushes parts that turn wheels. James Watt’s improved engines powered factories.",
  "una máquina que quema carbón para hervir agua; el vapor empuja piezas que hacen girar ruedas. Las máquinas mejoradas de James Watt movían las fábricas.",
  "ماشینی که با سوختاندن ذغال سنگ آب را جوش می‌دهد؛ بخار قسمت‌هایی را تیله می‌کند که چرخ‌ها را می‌چرخانند. ماشین‌های بهترشدهٔ جیمز وات فابریکه‌ها را به کار می‌انداختند."
 ],
 [
  "Fines slip",
  "Papeleta de multa",
  "رسید جریمه"
 ],
 [
  "A paper slip from the mill office: “A. Platt, piecer. Talking at work: fined 2d.” Two pennies is a lot when you earn a few shillings a week.",
  "Un papel de la oficina de la fábrica: “A. Platt, empalmadora. Hablar en el trabajo: multa de 2 peniques”. Dos peniques es mucho cuando ganas unos pocos chelines a la semana.",
  "کاغذی از دفتر فابریکه: «ا. پلات، گره‌زن نخ. گپ زدن هنگام کار: ۲ پنی جریمه.» دو پنی برای کسی که در هفته فقط چند شیلنگ می‌گیرد، پول زیادی است."
 ],
 [
  "Factory system",
  "Sistema fabril",
  "نظام فابریکه‌ای"
 ],
 [
  "making goods in large buildings with machines, workers, set hours and strict rules, instead of at home by hand.",
  "fabricar productos en grandes edificios con máquinas, trabajadores, horarios fijos y reglas estrictas, en vez de hacerlo a mano en casa.",
  "ساختن کالا در ساختمان‌های بزرگ با ماشین، کارگر، ساعت‌های معین و قانون‌های سخت، به جای کار دستی در خانه."
 ],
 [
  "Locomotive drawing",
  "Dibujo de locomotora",
  "نقاشی لوکوموتیف"
 ],
 [
  "A folded drawing of a steam locomotive, made by Martha’s son Will. Engines like this were sold across Europe.",
  "Un dibujo doblado de una locomotora de vapor, hecho por Will, el hijo de Martha. Máquinas como esta se vendían por toda Europa.",
  "نقاشی تاشده‌ای از یک لوکوموتیف بخار که ویل، پسر مارتا، کشیده است. ماشین‌هایی مثل این در سراسر اروپا فروخته می‌شدند."
 ],
 [
  "Locomotive",
  "Locomotora",
  "لوکوموتیف"
 ],
 [
  "a steam engine on wheels that pulls a train. The Liverpool and Manchester Railway opened in 1830.",
  "una máquina de vapor sobre ruedas que tira de un tren. El ferrocarril de Liverpool a Mánchester se abrió en 1830.",
  "ماشین بخار روی چرخ که قطار را می‌کشد. خط آهن لیورپول و منچستر در سال ۱۸۳۰ باز شد."
 ],
 [
  "Mr. Pike",
  "Señor Pike",
  "آقای پایک"
 ],
 [
  "Mr. Hughes",
  "Señor Hughes",
  "آقای هیوز"
 ],
 [
  "Find the storyteller in Manchester. Try the older woman by the workers’ houses.",
  "Busca a la narradora en Mánchester. Prueba con la mujer mayor junto a las casas de los obreros.",
  "قصه‌گو را در منچستر پیدا کن. پیش زن مسن کنار خانه‌های کارگران برو."
 ],
 [
  "The mill gate is shut to strangers. Find a reason to go in: try the canal wharf.",
  "La puerta de la fábrica está cerrada a los desconocidos. Busca un motivo para entrar: prueba en el muelle del canal.",
  "دروازهٔ فابریکه به روی بیگانه‌ها بسته است. دلیلی برای داخل شدن پیدا کن: به بندر کانال سر بزن."
 ],
 [
  "Chase two rats away from the cotton bales on the wharf.",
  "Ahuyenta a dos ratas de las pacas de algodón del muelle.",
  "دو موش را از بسته‌های پنبه در بندر دور کن."
 ],
 [
  "Chase one more rat away from the cotton bales on the wharf.",
  "Ahuyenta a una rata más de las pacas de algodón del muelle.",
  "یک موش دیگر را از بسته‌های پنبه در بندر دور کن."
 ],
 [
  "Tell the bargeman the rats are gone.",
  "Dile al barquero que las ratas se han ido.",
  "به کشتی‌وان بگو که موش‌ها رفته‌اند."
 ],
 [
  "Take the raw cotton to Mr. Pike at the mill gate.",
  "Lleva el algodón crudo al señor Pike, en la puerta de la fábrica.",
  "پنبهٔ خام را پیش آقای پایک در دروازهٔ فابریکه ببر."
 ],
 [
  "The machines are shaking. Take the oil can to the engine house.",
  "Las máquinas tiemblan. Lleva la aceitera a la sala de la máquina.",
  "ماشین‌ها تکان می‌خورند. روغن‌دان را به خانهٔ ماشین ببر."
 ],
 [
  "Give Annie her dinner pail in the spinning room.",
  "Dale a Annie su fiambrera en la sala de hilado.",
  "سطل غذای انی را در اتاق ریسندگی به او بده."
 ],
 [
  "Bring Annie’s fines slip back to Martha.",
  "Lleva la papeleta de multa de Annie a Martha.",
  "رسید جریمهٔ انی را پیش مارتا ببر."
 ],
 [
  "Manchester is done. The road to Berlin is open on the world map.",
  "Mánchester está terminado. El camino a Berlín está abierto en el mapa del mundo.",
  "کار منچستر تمام شد. راه برلین روی نقشهٔ جهان باز است."
 ],
 [
  "Someone near the little brick houses is waiting for help.",
  "Alguien cerca de las casitas de ladrillo espera ayuda.",
  "کسی نزدیک خانه‌های کوچک خشتی منتظر کمک است."
 ],
 [
  "Look in the lower left of Manchester, in front of the terraced houses.",
  "Mira en la parte inferior izquierda de Mánchester, frente a las casas en hilera.",
  "در پایین سمت چپ منچستر، روبه‌روی خانه‌های ردیفی را ببین."
 ],
 [
  "Walk to Martha by the terraces and press E, or click her.",
  "Camina hasta Martha junto a las casas en hilera y pulsa E, o haz clic en ella.",
  "تا پیش مارتا کنار خانه‌های ردیفی برو و E را فشار بده، یا روی او کلیک کن."
 ],
 [
  "The mill needs cotton to run. Where does the cotton arrive?",
  "La fábrica necesita algodón para funcionar. ¿Por dónde llega el algodón?",
  "فابریکه برای کار به پنبه نیاز دارد. پنبه از کجا می‌رسد؟"
 ],
 [
  "The canal wharf is at the bottom of the map.",
  "El muelle del canal está en la parte de abajo del mapa.",
  "بندر کانال در پایین نقشه است."
 ],
 [
  "Walk down the lane to the wharf and talk to the bargeman beside the cotton bales.",
  "Baja por el callejón hasta el muelle y habla con el barquero junto a las pacas de algodón.",
  "از کوچه پایین برو تا بندر و با کشتی‌وان کنار بسته‌های پنبه گپ بزن."
 ],
 [
  "Something is nibbling the cotton.",
  "Algo está mordisqueando el algodón.",
  "چیزی پنبه را می‌جود."
 ],
 [
  "The rats run around the wharf near the bales.",
  "Las ratas corren por el muelle cerca de las pacas.",
  "موش‌ها در بندر نزدیک بسته‌ها می‌دوند."
 ],
 [
  "Walk close to a rat and press Space (or 👜 Swing) to chase it off. Two rats will do.",
  "Acércate a una rata y pulsa Espacio (o 👜 Espantar) para ahuyentarla. Con dos ratas basta.",
  "نزدیک یک موش برو و Space (یا 👜 تاب بده) را فشار بده تا فرار کند. دو موش کافی است."
 ],
 [
  "The rats are gone. Someone will be pleased.",
  "Las ratas se han ido. Alguien se pondrá contento.",
  "موش‌ها رفتند. کسی خوشحال خواهد شد."
 ],
 [
  "The bargeman is by the bales on the wharf.",
  "El barquero está junto a las pacas del muelle.",
  "کشتی‌وان کنار بسته‌ها در بندر است."
 ],
 [
  "Talk to the bargeman again. He will give you a sack of cotton for the mill.",
  "Vuelve a hablar con el barquero. Te dará un saco de algodón para la fábrica.",
  "دوباره با کشتی‌وان گپ بزن. او یک بوجی پنبه برای فابریکه به تو می‌دهد."
 ],
 [
  "Mills always need more cotton.",
  "Las fábricas siempre necesitan más algodón.",
  "فابریکه‌ها همیشه پنبهٔ بیشتر می‌خواهند."
 ],
 [
  "Go into the mill through the big door at the top of the map. Mr. Pike stands at the gate.",
  "Entra en la fábrica por la puerta grande de arriba del mapa. El señor Pike está en la entrada.",
  "از دروازهٔ بزرگ بالای نقشه داخل فابریکه شو. آقای پایک کنار دروازه ایستاده است."
 ],
 [
  "In the mill yard, pick the raw cotton sack in your satchel, then click Mr. Pike.",
  "En el patio de la fábrica, elige el saco de algodón crudo en tu bolso y haz clic en el señor Pike.",
  "در حویلی فابریکه، بوجی پنبهٔ خام را از بکس انتخاب کن و روی آقای پایک کلیک کن."
 ],
 [
  "Every machine in the mill is driven by one engine.",
  "Todas las máquinas de la fábrica se mueven con una sola máquina de vapor.",
  "همهٔ ماشین‌های فابریکه را یک ماشین بخار می‌چرخاند."
 ],
 [
  "The engine house is in the middle of the mill scene.",
  "La sala de la máquina está en el centro de la escena de la fábrica.",
  "خانهٔ ماشین در وسط صحنهٔ فابریکه است."
 ],
 [
  "Pick the oil can in your satchel, then click the steam engine (or Mr. Hughes).",
  "Elige la aceitera en tu bolso y haz clic en la máquina de vapor (o en el señor Hughes).",
  "روغن‌دان را از بکس انتخاب کن و روی ماشین بخار (یا آقای هیوز) کلیک کن."
 ],
 [
  "Annie has not eaten since six this morning.",
  "Annie no ha comido desde las seis de la mañana.",
  "انی از ساعت شش صبح چیزی نخورده است."
 ],
 [
  "The spinning room is at the far right of the mill.",
  "La sala de hilado está al fondo a la derecha de la fábrica.",
  "اتاق ریسندگی در آخر سمت راست فابریکه است."
 ],
 [
  "Pick the dinner pail in your satchel, then click Annie.",
  "Elige la fiambrera en tu bolso y haz clic en Annie.",
  "سطل غذا را از بکس انتخاب کن و روی انی کلیک کن."
 ],
 [
  "Martha will want to know how Annie is.",
  "Martha querrá saber cómo está Annie.",
  "مارتا می‌خواهد بداند انی چطور است."
 ],
 [
  "Leave the mill and go to Martha by the terraces.",
  "Sal de la fábrica y ve con Martha junto a las casas en hilera.",
  "از فابریکه بیرون شو و پیش مارتا کنار خانه‌های ردیفی برو."
 ],
 [
  "Walk out of the mill on the left, then talk to Martha. She will take the slip.",
  "Sal de la fábrica por la izquierda y habla con Martha. Ella tomará la papeleta.",
  "از سمت چپ فابریکه بیرون شو و با مارتا گپ بزن. او رسید را می‌گیرد."
 ],
 [
  "The exit is at the left end of the main street.",
  "La salida está en el extremo izquierdo de la calle principal.",
  "راه خروج در آخر سمت چپ سرک عمومی است."
 ],
 [
  "Walk off the left edge of the street, then pick Berlin on the world map.",
  "Sal por el borde izquierdo de la calle y elige Berlín en el mapa del mundo.",
  "از لبهٔ چپ سرک بیرون برو و برلین را روی نقشهٔ جهان انتخاب کن."
 ],
 [
  "Martha",
  "Martha",
  "مارتا"
 ],
 [
  "Bargeman",
  "Barquero",
  "کشتی‌وان"
 ],
 [
  "Rats",
  "Ratas",
  "موش‌ها"
 ],
 [
  "Mill door",
  "Puerta de la fábrica",
  "دروازهٔ فابریکه"
 ],
 [
  "Manchester, England · 1842",
  "Mánchester, Inglaterra · 1842",
  "منچستر، انگلستان · ۱۸۴۲"
 ],
 [
  "Finish Manchester to open the road to Berlin.",
  "Termina Mánchester para abrir el camino a Berlín.",
  "کار منچستر را تمام کن تا راه برلین باز شود."
 ],
 [
  "Pick a place: Delhi in Asia or Manchester in Europe.",
  "Elige un lugar: Delhi en Asia o Mánchester en Europa.",
  "یک جا را انتخاب کن: دهلی در آسیا یا منچستر در اروپا."
 ],
 [
  "Berlin is open. Delhi in Asia is waiting too.",
  "Berlín está abierto. Delhi, en Asia, también te espera.",
  "برلین باز است. دهلی در آسیا هم منتظر است."
 ],
 [
  "Manchester in Europe is waiting.",
  "Mánchester, en Europa, te espera.",
  "منچستر در اروپا منتظر است."
 ],
 [
  "Berlin and the Tea Hills are open. More places open in later slices.",
  "Berlín y las Colinas del té están abiertos. Más lugares se abrirán en próximas partes.",
  "برلین و تپه‌های چای باز هستند. جاهای بیشتر در بخش‌های بعدی باز می‌شوند."
 ],
 [
  "In 1842 there was no single Germany, only many German states. Railways and industry helped tie them together.",
  "En 1842 no existía una sola Alemania, solo muchos estados alemanes. Los ferrocarriles y la industria ayudaron a unirlos.",
  "در سال ۱۸۴۲ یک آلمان واحد وجود نداشت، فقط ایالت‌های آلمانی زیادی بودند. خط آهن و صنعت به یکجا شدن آن‌ها کمک کرد."
 ],
 [
  "Chapel",
  "Capilla",
  "کلیسای کوچک"
 ],
 [
  "A plain stone chapel. On Sundays it is the only quiet place in town; some children learn to read at Sunday school here.",
  "Una sencilla capilla de piedra. Los domingos es el único lugar tranquilo del pueblo; algunos niños aprenden a leer aquí en la escuela dominical.",
  "یک کلیسای سادهٔ سنگی. روزهای یکشنبه تنها جای آرام شهر است؛ بعضی کودکان این‌جا در مکتب یکشنبه خواندن یاد می‌گیرند."
 ],
 [
  "Hartley’s Cotton Mill",
  "Fábrica de algodón Hartley",
  "فابریکهٔ پنبهٔ هارتلی"
 ],
 [
  "Six floors of red brick and rows of windows. Hundreds of people work inside. People call Manchester “Cottonopolis.”",
  "Seis pisos de ladrillo rojo y filas de ventanas. Cientos de personas trabajan dentro. A Mánchester la llaman “Algodonópolis”.",
  "شش منزل خشت سرخ و ردیف‌های کلکین. صدها نفر در داخل کار می‌کنند. مردم منچستر را «شهر پنبه» می‌گویند."
 ],
 [
  "Mill gate (go in)",
  "Puerta de la fábrica (entrar)",
  "دروازهٔ فابریکه (داخل شو)"
 ],
 [
  "Mill chimney",
  "Chimenea de la fábrica",
  "دودکش فابریکه"
 ],
 [
  "The mill chimney. Smoke pours out day and night. The whole town smells of coal.",
  "La chimenea de la fábrica. Echa humo día y noche. Todo el pueblo huele a carbón.",
  "دودکش فابریکه. شب و روز دود بیرون می‌دهد. تمام شهر بوی ذغال سنگ می‌دهد."
 ],
 [
  "Coal yard",
  "Patio del carbón",
  "حویلی ذغال"
 ],
 [
  "Heaps of coal brought in by canal and rail. Coal boils the water that drives the engine.",
  "Montones de carbón traídos por canal y tren. El carbón hierve el agua que mueve la máquina.",
  "توده‌های ذغال سنگ که با کانال و قطار آورده شده‌اند. ذغال آبی را جوش می‌دهد که ماشین را می‌چرخاند."
 ],
 [
  "Railway to Liverpool",
  "Ferrocarril a Liverpool",
  "خط آهن به لیورپول"
 ],
 [
  "The Liverpool and Manchester Railway, opened in 1830: the first railway between two cities where steam trains carried passengers and goods.",
  "El ferrocarril de Liverpool a Mánchester, abierto en 1830: el primer ferrocarril entre dos ciudades con trenes de vapor que llevaban pasajeros y mercancías.",
  "خط آهن لیورپول و منچستر که در سال ۱۸۳۰ باز شد: اولین خط آهن میان دو شهر که قطارهای بخار در آن مسافر و بار می‌بردند."
 ],
 [
  "Workers’ terraced houses",
  "Casas en hilera de los obreros",
  "خانه‌های ردیفی کارگران"
 ],
 [
  "Rows of small brick houses built back to back, quick and cheap, for the mill workers. Whole families share two rooms.",
  "Filas de casitas de ladrillo construidas espalda con espalda, rápidas y baratas, para los obreros de la fábrica. Familias enteras comparten dos habitaciones.",
  "ردیف‌های خانه‌های کوچک خشتی که پشت به پشت، تند و ارزان برای کارگران فابریکه ساخته شده‌اند. تمام یک خانواده در دو اتاق زندگی می‌کند."
 ],
 [
  "Street pump",
  "Bomba de agua",
  "نل آب"
 ],
 [
  "The one water pump for the whole street. In 1832 cholera spread through Manchester from dirty water like this.",
  "La única bomba de agua de toda la calle. En 1832 el cólera se extendió por Mánchester por agua sucia como esta.",
  "تنها نل آب برای تمام کوچه. در سال ۱۸۳۲ مرض وبا از آب کثیف مثل این در منچستر پخش شد."
 ],
 [
  "Mill office",
  "Oficina de la fábrica",
  "دفتر فابریکه"
 ],
 [
  "The mill office. Wages are paid here on Saturdays, minus any fines.",
  "La oficina de la fábrica. Aquí se pagan los salarios los sábados, menos las multas.",
  "دفتر فابریکه. معاش‌ها روزهای شنبه این‌جا پرداخته می‌شود، منهای جریمه‌ها."
 ],
 [
  "Bales of raw cotton just off the barge, stamped “New Orleans.” They crossed the Atlantic to Liverpool, then came up by canal.",
  "Pacas de algodón crudo recién bajadas de la barcaza, con el sello “Nueva Orleans”. Cruzaron el Atlántico hasta Liverpool y luego subieron por el canal.",
  "بسته‌های پنبهٔ خام که تازه از کشتی پایین شده‌اند و مُهر «نیواورلینز» دارند. از اقیانوس اطلس تا لیورپول آمدند و بعد از راه کانال به این‌جا رسیدند."
 ],
 [
  "Crane",
  "Grúa",
  "جرثقیل"
 ],
 [
  "A wooden hand crane for lifting bales off the barges.",
  "Una grúa de madera a mano para bajar las pacas de las barcazas.",
  "جرثقیل دستی چوبی برای پایین کردن بسته‌ها از کشتی‌ها."
 ],
 [
  "The canal",
  "El canal",
  "کانال"
 ],
 [
  "The canal. Since the Bridgewater Canal opened in 1761, barges have brought cheap coal into Manchester. Now they bring cotton too.",
  "El canal. Desde que se abrió el canal de Bridgewater en 1761, las barcazas traen carbón barato a Mánchester. Ahora también traen algodón.",
  "کانال. از وقتی کانال بریجواتر در سال ۱۷۶۱ باز شد، کشتی‌ها ذغال ارزان به منچستر می‌آورند. حالا پنبه هم می‌آورند."
 ],
 [
  "Barge",
  "Barcaza",
  "کشتی باربری"
 ],
 [
  "A long, narrow canal barge, pulled by a horse along the towpath.",
  "Una barcaza larga y estrecha, tirada por un caballo por el camino de sirga.",
  "یک کشتی باربری دراز و باریک که اسپی آن را از راه کنار کانال می‌کشد."
 ],
 [
  "Ouch! Rats and soot sprites slow you down. Press Space (or 👜 Swing) to chase them off.",
  "¡Ay! Las ratas y los duendes de hollín te frenan. Pulsa Espacio (o 👜 Espantar) para ahuyentarlos.",
  "آخ! موش‌ها و روح‌های دوده سرعتت را کم می‌کنند. Space (یا 👜 تاب بده) را فشار بده تا فرار کنند."
 ],
 [
  "A woman of about fifty in a gray shawl, sitting on a doorstep. Her hands are rough and quick.",
  "Una mujer de unos cincuenta años con un chal gris, sentada en un escalón. Tiene las manos ásperas y rápidas.",
  "زنی حدود پنجاه‌ساله با شال خاکستری که روی زینهٔ دروازه نشسته است. دست‌هایش زبر و چابک است."
 ],
 [
  "A big man in a blue jacket and a flat cap, guarding a pile of cotton bales.",
  "Un hombre grande con chaqueta azul y gorra plana, vigilando un montón de pacas de algodón.",
  "مرد درشت‌اندامی با کرتی آبی و کلاه پهن که از یک توده بستهٔ پنبه نگهبانی می‌کند."
 ],
 [
  "Tom",
  "Tom",
  "تام"
 ],
 [
  "A newsboy with a bundle of papers under his arm.",
  "Un niño vendedor de periódicos con un fajo de diarios bajo el brazo.",
  "یک پسر روزنامه‌فروش با بستهٔ روزنامه زیر بغلش."
 ],
 [
  "Coal smoke, rain, and a noise like a thousand sewing machines. Every chimney in town is smoking.",
  "Humo de carbón, lluvia y un ruido como mil máquinas de coser. Todas las chimeneas del pueblo echan humo.",
  "دود ذغال، باران و صدایی مثل هزار ماشین خیاطی. همهٔ دودکش‌های شهر دود می‌کنند."
 ],
 [
  "The terrarium said Manchester, 1842. England, in the middle of the Industrial Revolution. Somebody here has a story.",
  "El terrario dijo Mánchester, 1842. Inglaterra, en plena Revolución Industrial. Alguien aquí tiene una historia.",
  "تراریوم گفت منچستر، ۱۸۴۲. انگلستان، در میانهٔ انقلاب صنعتی. کسی این‌جا قصه‌ای دارد."
 ],
 [
  "Mind how you go, lad. And if you meet Will’s engines on your travels, wave for me.",
  "Ve con cuidado, muchacho. Y si ves las máquinas de Will en tus viajes, salúdalas de mi parte.",
  "با احتیاط برو، بچه. اگر در سفرهایت ماشین‌های ویل را دیدی، از طرف من دست تکان بده."
 ],
 [
  "You saw our Annie? A fines slip… two pennies for talking. Two pennies is bread for a day.",
  "¿Viste a nuestra Annie? Una papeleta de multa… dos peniques por hablar. Dos peniques es el pan de un día.",
  "انی ما را دیدی؟ رسید جریمه… دو پنی برای گپ زدن. دو پنی نان یک روز است."
 ],
 [
  "Sit down, lad. I started in a mill younger than Annie. I’ll tell you how it all came to be, from the village to these chimneys.",
  "Siéntate, muchacho. Yo empecé en una fábrica más joven que Annie. Te contaré cómo pasó todo, desde la aldea hasta estas chimeneas.",
  "بنشین، بچه. من از انی هم کوچک‌تر بودم که در فابریکه شروع به کار کردم. برایت می‌گویم همه‌چیز چطور شد، از قریه تا این دودکش‌ها."
 ],
 [
  "You’re not from round here, love. Nobody in Manchester has shoes that clean.",
  "Tú no eres de por aquí, cielo. Nadie en Mánchester tiene los zapatos tan limpios.",
  "تو اهل این‌جا نیستی، عزیزم. هیچ‌کس در منچستر بوت به این پاکی ندارد."
 ],
 [
  "I’m… visiting. Is everything OK?",
  "Estoy… de visita. ¿Está todo bien?",
  "من… مهمان هستم. همه‌چیز خوب است؟"
 ],
 [
  "My granddaughter Annie went to the mill at six this morning and left her dinner on the table. She’s twelve. She works till seven tonight.",
  "Mi nieta Annie se fue a la fábrica a las seis de la mañana y dejó su comida en la mesa. Tiene doce años. Trabaja hasta las siete de la tarde.",
  "نواسه‌ام انی ساعت شش صبح به فابریکه رفت و غذایش را روی میز ماند. دوازده سال دارد. تا ساعت هفت شب کار می‌کند."
 ],
 [
  "They won’t let me through the gate; I’m too old for the mill now. But they might let a sharp lad in if he has business there. Take her this pail?",
  "No me dejan pasar la puerta; ya soy demasiado vieja para la fábrica. Pero quizá dejen entrar a un muchacho listo si tiene algo que hacer allí. ¿Le llevas esta fiambrera?",
  "مرا از دروازه نمی‌گذارند؛ دیگر برای فابریکه پیر شده‌ام. ولی شاید یک پسر هوشیار را که آن‌جا کاری داشته باشد، داخل بگذارند. این سطل را برایش می‌بری؟"
 ],
 [
  "Annie’s in the spinning room, at the top of the mill. Bless you.",
  "Annie está en la sala de hilado, arriba del todo en la fábrica. Que Dios te bendiga.",
  "انی در اتاق ریسندگی است، در بالای فابریکه. خدا خیرت بدهد."
 ],
 [
  "The gate only opens for workers and deliveries. The cotton comes up the canal; maybe the wharf can help you.",
  "La puerta solo se abre para obreros y entregas. El algodón llega por el canal; quizá el muelle te pueda ayudar.",
  "دروازه فقط برای کارگران و رساندن بار باز می‌شود. پنبه از راه کانال می‌آید؛ شاید بندر به تو کمک کند."
 ],
 [
  "Liverpool and back, every week. This cotton has seen more of the world than I have.",
  "A Liverpool y de vuelta, cada semana. Este algodón ha visto más mundo que yo.",
  "هر هفته تا لیورپول و برگشت. این پنبه از من بیشتر دنیا را دیده است."
 ],
 [
  "Watch yourself, lad, the wharf’s crawling with rats. They nest in the bales and chew the cotton to bits.",
  "Cuidado, muchacho, el muelle está lleno de ratas. Hacen nidos en las pacas y destrozan el algodón a mordiscos.",
  "مواظب باش، بچه، بندر پر از موش است. در بسته‌ها لانه می‌کنند و پنبه را تکه‌تکه می‌جوند."
 ],
 [
  "Where does all this cotton come from?",
  "¿De dónde viene todo este algodón?",
  "این همه پنبه از کجا می‌آید؟"
 ],
 [
  "Across the ocean from New Orleans, in America, to Liverpool. Then up here by canal. Most of the cotton in Manchester comes from the American South.",
  "Cruza el océano desde Nueva Orleans, en América, hasta Liverpool. Luego sube hasta aquí por el canal. La mayor parte del algodón de Mánchester viene del sur de Estados Unidos.",
  "از نیواورلینز در امریکا از اقیانوس می‌گذرد تا لیورپول. بعد از راه کانال تا این‌جا می‌آید. بیشتر پنبهٔ منچستر از جنوب امریکا می‌آید."
 ],
 [
  "Picked by enslaved people, they say. Britain freed the enslaved in its own colonies years ago, but the mills still buy what slavery grows.",
  "Lo recogen personas esclavizadas, dicen. Gran Bretaña liberó a los esclavizados en sus propias colonias hace años, pero las fábricas siguen comprando lo que cultiva la esclavitud.",
  "می‌گویند مردمان به‌بردگی‌گرفته‌شده آن را می‌چینند. بریتانیا چند سال پیش بردگان را در مستعمره‌های خودش آزاد کرد، ولی فابریکه‌ها هنوز چیزی را می‌خرند که بردگی می‌کارد."
 ],
 [
  "Chase off a couple of those rats and I’ll find you a job. Hartley’s mill is waiting on a sample sack.",
  "Ahuyenta a un par de esas ratas y te buscaré un trabajo. La fábrica Hartley espera un saco de muestra.",
  "چند تا از این موش‌ها را دور کن، برایت کاری پیدا می‌کنم. فابریکهٔ هارتلی منتظر یک بوجی نمونه است."
 ],
 [
  "Still two rats at my bales! Give them a swing of that bag.",
  "¡Todavía hay dos ratas en mis pacas! Dales un golpe con esa bolsa.",
  "هنوز دو موش در بسته‌های من است! با آن بکس یک ضربه بزن."
 ],
 [
  "One more rat at my bales! Give it a swing of that bag.",
  "¡Queda una rata más en mis pacas! Dale un golpe con esa bolsa.",
  "یک موش دیگر در بسته‌های من است! با آن بکس یک ضربه بزن."
 ],
 [
  "That’s the last of them. Good lad. Here: a sample sack for Hartley’s mill.",
  "Esa era la última. Buen chico. Toma: un saco de muestra para la fábrica Hartley.",
  "این آخری بود. آفرین بچه. بگیر: یک بوجی نمونه برای فابریکهٔ هارتلی."
 ],
 [
  "Take it to Mr. Pike at the mill gate. He signs for every pound of cotton that goes in.",
  "Llévaselo al señor Pike, en la puerta de la fábrica. Él firma por cada libra de algodón que entra.",
  "آن را پیش آقای پایک در دروازهٔ فابریکه ببر. او برای هر پوند پنبه‌ای که داخل می‌رود امضا می‌کند."
 ],
 [
  "In 1842 most of Britain’s raw cotton came from the American South, grown by enslaved people.",
  "En 1842 casi todo el algodón crudo de Gran Bretaña venía del sur de Estados Unidos, cultivado por personas esclavizadas.",
  "در سال ۱۸۴۲ بیشتر پنبهٔ خام بریتانیا از جنوب امریکا می‌آمد و مردمان به‌بردگی‌گرفته‌شده آن را می‌کاشتند."
 ],
 [
  "Northern Star! Read all about it! Parliament said no to the Charter! Three million names on the petition, and they said no!",
  "¡Northern Star! ¡Lean las noticias! ¡El Parlamento dijo que no a la Carta! ¡Tres millones de nombres en la petición, y dijeron que no!",
  "نادرن استار! همه بخوانید! پارلمان به منشور نه گفت! سه میلیون نام در عریضه بود، و نه گفتند!"
 ],
 [
  "The Chartists want every man to have the vote, not just the rich. My dad signed. He can’t vote, but he can sign.",
  "Los cartistas quieren que todos los hombres puedan votar, no solo los ricos. Mi padre firmó. No puede votar, pero puede firmar.",
  "چارتیست‌ها می‌خواهند هر مرد حق رأی داشته باشد، نه فقط ثروتمندان. پدرم امضا کرد. نمی‌تواند رأی بدهد، ولی می‌تواند امضا کند."
 ],
 [
  "I sell papers so I don’t have to go in the mill. Mind the rats by the canal; they’re as big as cats.",
  "Vendo periódicos para no tener que entrar en la fábrica. Cuidado con las ratas del canal; son grandes como gatos.",
  "روزنامه می‌فروشم تا مجبور نباشم به فابریکه بروم. از موش‌های کنار کانال بترس؛ اندازهٔ پشک هستند."
 ],
 [
  "1842: the Chartists’ petition for votes for all men had over 3 million signatures. Parliament rejected it.",
  "1842: la petición de los cartistas para que todos los hombres votaran tenía más de 3 millones de firmas. El Parlamento la rechazó.",
  "۱۸۴۲: عریضهٔ چارتیست‌ها برای حق رأی همهٔ مردان بیش از ۳ میلیون امضا داشت. پارلمان آن را رد کرد."
 ],
 [
  "Hartley’s Cotton Mill · Manchester, 1842",
  "Fábrica de algodón Hartley · Mánchester, 1842",
  "فابریکهٔ پنبهٔ هارتلی · منچستر، ۱۸۴۲"
 ],
 [
  "Belts, wheels and spinning machines as far as I can see. The noise is so loud people talk with their hands.",
  "Correas, ruedas y máquinas de hilar hasta donde alcanza la vista. El ruido es tan fuerte que la gente habla con las manos.",
  "تا چشم کار می‌کند تسمه، چرخ و ماشین ریسندگی است. صدا آن‌قدر بلند است که مردم با دست‌هایشان گپ می‌زنند."
 ],
 [
  "A walled yard, a clock tower and a gate. Nobody gets in without business here.",
  "Un patio amurallado, una torre con reloj y una puerta. Nadie entra aquí sin un motivo.",
  "یک حویلی دیواردار، یک برج ساعت و یک دروازه. هیچ‌کس بدون کار این‌جا داخل نمی‌شود."
 ],
 [
  "That doesn’t help here. Think about who needs what in the mill.",
  "Eso no sirve aquí. Piensa en quién necesita qué en la fábrica.",
  "این‌جا به درد نمی‌خورد. فکر کن در فابریکه چه کسی به چه چیزی نیاز دارد."
 ],
 [
  "The yard gate back out to the street.",
  "La puerta del patio para volver a la calle.",
  "دروازهٔ حویلی برای برگشتن به کوچه."
 ],
 [
  "Mill clock",
  "Reloj de la fábrica",
  "ساعت فابریکه"
 ],
 [
  "The mill clock. Workers say it runs slow at dinner time and fast in the morning, so the day gets longer. Late by five minutes? Fined.",
  "El reloj de la fábrica. Los obreros dicen que va lento a la hora de comer y rápido por la mañana, para que el día sea más largo. ¿Cinco minutos tarde? Multa.",
  "ساعت فابریکه. کارگران می‌گویند وقت غذا آهسته و صبح تند می‌رود تا روز درازتر شود. پنج دقیقه دیر؟ جریمه."
 ],
 [
  "Mill bell",
  "Campana de la fábrica",
  "زنگ فابریکه"
 ],
 [
  "The bell rings at half past five in the morning to wake the whole street.",
  "La campana suena a las cinco y media de la mañana para despertar a toda la calle.",
  "زنگ ساعت پنج و نیم صبح به صدا می‌آید تا تمام کوچه را بیدار کند."
 ],
 [
  "Mr. Pike, the timekeeper",
  "El señor Pike, el cronometrador",
  "آقای پایک، نگهبان وقت"
 ],
 [
  "A thin man in a black coat with a big pocket watch and a ledger of names and minutes.",
  "Un hombre delgado con abrigo negro, un gran reloj de bolsillo y un libro de nombres y minutos.",
  "مرد لاغری با کورتی سیاه، یک ساعت جیبی بزرگ و دفتری از نام‌ها و دقیقه‌ها."
 ],
 [
  "A sample from the wharf? About time. One sack, signed for.",
  "¿Una muestra del muelle? Ya era hora. Un saco, firmado.",
  "نمونه از بندر؟ وقتش بود. یک بوجی، امضا شد."
 ],
 [
  "You may go in, but make yourself useful. The engine’s been shaking all morning and Mr. Hughes wants oil. Take him this can.",
  "Puedes entrar, pero hazte útil. La máquina lleva toda la mañana temblando y el señor Hughes quiere aceite. Llévale esta aceitera.",
  "می‌توانی داخل شوی، ولی به درد بخور. ماشین تمام صبح تکان خورده و آقای هیوز روغن می‌خواهد. این روغن‌دان را برایش ببر."
 ],
 [
  "Also, I have a dinner pail for Annie Platt.",
  "Además, tengo una fiambrera para Annie Platt.",
  "یک سطل غذا هم برای انی پلات دارم."
 ],
 [
  "Dinner break is not till one. Quick about it, then. The overseer fines for idling.",
  "El descanso para comer no es hasta la una. Date prisa, entonces. El capataz multa por perder el tiempo.",
  "وقفهٔ غذا تا ساعت یک نیست. پس زود باش. سرکارگر برای بیکار ماندن جریمه می‌کند."
 ],
 [
  "🚪 The mill door is open.",
  "🚪 La puerta de la fábrica está abierta.",
  "🚪 دروازهٔ فابریکه باز است."
 ],
 [
  "The mill door is open. The noise pours out.",
  "La puerta de la fábrica está abierta. El ruido sale a borbotones.",
  "دروازهٔ فابریکه باز است. صدا بیرون می‌ریزد."
 ],
 [
  "Heavy wooden doors, locked. A notice lists the rules and the fines.",
  "Pesadas puertas de madera, cerradas. Un aviso enumera las reglas y las multas.",
  "دروازه‌های سنگین چوبی، قفل. یک اعلان قانون‌ها و جریمه‌ها را نوشته است."
 ],
 [
  "In we go.",
  "Vamos dentro.",
  "برویم داخل."
 ],
 [
  "Locked. Mr. Pike decides who gets in.",
  "Cerrado. El señor Pike decide quién entra.",
  "قفل است. آقای پایک تصمیم می‌گیرد چه کسی داخل شود."
 ],
 [
  "The great beam rocks up and down, smooth and steady. One engine drives every machine on six floors.",
  "La gran viga sube y baja, suave y constante. Una sola máquina mueve todas las máquinas de los seis pisos.",
  "شاهتیر بزرگ آرام و یکنواخت بالا و پایین می‌رود. یک ماشین همهٔ ماشین‌های شش منزل را می‌چرخاند."
 ],
 [
  "A huge beam engine, taller than a house. It shudders and squeals; the whole floor shakes.",
  "Una enorme máquina de balancín, más alta que una casa. Se estremece y chirría; todo el suelo tiembla.",
  "یک ماشین شاهتیری بزرگ، بلندتر از یک خانه. می‌لرزد و جیغ می‌کشد؛ تمام فرش تکان می‌خورد."
 ],
 [
  "Running smooth now.",
  "Ahora funciona suave.",
  "حالا آرام کار می‌کند."
 ],
 [
  "It’s squealing like it needs oil. I shouldn’t touch it without the engine man.",
  "Chirría como si necesitara aceite. No debería tocarla sin el maquinista.",
  "طوری جیغ می‌کشد که انگار روغن می‌خواهد. نباید بدون ماشین‌چی به آن دست بزنم."
 ],
 [
  "Mr. Hughes, the engine man",
  "El señor Hughes, el maquinista",
  "آقای هیوز، ماشین‌چی"
 ],
 [
  "The engine man, in a leather apron, covered in grease and coal dust.",
  "El maquinista, con delantal de cuero, cubierto de grasa y polvo de carbón.",
  "ماشین‌چی با پیش‌بند چرمی، پوشیده از گریس و گرد ذغال."
 ],
 [
  "Line shaft and belts",
  "Eje de transmisión y correas",
  "میل انتقال و تسمه‌ها"
 ],
 [
  "An iron shaft runs along the ceiling. Leather belts drop from it to every machine. When the engine turns, everything turns.",
  "Un eje de hierro recorre el techo. De él bajan correas de cuero hasta cada máquina. Cuando la máquina gira, todo gira.",
  "یک میل آهنی در امتداد سقف می‌رود. تسمه‌های چرمی از آن تا هر ماشین پایین می‌آیند. وقتی ماشین بخار می‌چرخد، همه‌چیز می‌چرخد."
 ],
 [
  "Spinning mules",
  "Hiladoras mule",
  "ماشین‌های ریسندگی میول"
 ],
 [
  "Spinning mules: each machine spins hundreds of threads at once. One spinner and a few children run a pair of them.",
  "Hiladoras mule: cada máquina hila cientos de hilos a la vez. Un hilandero y unos cuantos niños manejan un par de ellas.",
  "ماشین‌های ریسندگی میول: هر ماشین صدها نخ را یکجا می‌ریسد. یک ریسنده و چند کودک یک جفت از آن‌ها را اداره می‌کنند."
 ],
 [
  "Annie",
  "Annie",
  "انی"
 ],
 [
  "A girl of twelve, barefoot on the oily floor, darting in to tie broken threads while the machine moves.",
  "Una niña de doce años, descalza sobre el suelo aceitoso, que se lanza a atar hilos rotos mientras la máquina se mueve.",
  "دختر دوازده‌ساله‌ای پابرهنه روی فرش روغنی که می‌دود و نخ‌های کنده را گره می‌زند، در حالی که ماشین حرکت می‌کند."
 ],
 [
  "Not now! The threads keep snapping. If I stop, I’m fined. Can’t someone fix that shaking?",
  "¡Ahora no! Los hilos no paran de romperse. Si me detengo, me multan. ¿Nadie puede arreglar ese temblor?",
  "حالا نه! نخ‌ها پشت سر هم کنده می‌شوند. اگر بایستم، جریمه می‌شوم. کسی نمی‌تواند این لرزش را درست کند؟"
 ],
 [
  "My dinner! Gran sent you? Thank you!",
  "¡Mi comida! ¿Te envió la abuela? ¡Gracias!",
  "غذایم! مادرکلانم تو را فرستاد؟ تشکر!"
 ],
 [
  "The engine’s quiet now, so the threads aren’t snapping and the overseer’s calmed down. I can eat at one.",
  "La máquina ya está tranquila, así que los hilos no se rompen y el capataz se ha calmado. Podré comer a la una.",
  "حالا ماشین آرام است، نخ‌ها کنده نمی‌شوند و سرکارگر هم آرام شده. ساعت یک می‌توانم غذا بخورم."
 ],
 [
  "Give Gran this, will you? It’s my fines slip. Two pennies for talking. She keeps them all in a tin; she says one day someone will want to read them.",
  "Dale esto a la abuela, ¿quieres? Es mi papeleta de multa. Dos peniques por hablar. Las guarda todas en una lata; dice que algún día alguien querrá leerlas.",
  "این را به مادرکلانم بده، خوب؟ رسید جریمه‌ام است. دو پنی برای گپ زدن. او همه را در یک قطی نگه می‌دارد؛ می‌گوید یک روز کسی می‌خواهد آن‌ها را بخواند."
 ],
 [
  "Mill workers were fined for being late, talking, or a broken thread. Fines came out of their wages.",
  "A los obreros de las fábricas los multaban por llegar tarde, por hablar o por un hilo roto. Las multas se descontaban de su salario.",
  "کارگران فابریکه برای دیر آمدن، گپ زدن یا یک نخ کنده جریمه می‌شدند. جریمه‌ها از معاششان کم می‌شد."
 ],
 [
  "The overseer",
  "El capataz",
  "سرکارگر"
 ],
 [
  "The overseer, with a watch in one hand and a strap in his belt. He walks the rows all day.",
  "El capataz, con un reloj en una mano y una correa en el cinturón. Recorre las filas todo el día.",
  "سرکارگر، با ساعتی در یک دست و یک تسمه در کمربندش. تمام روز میان ردیف‌ها قدم می‌زند."
 ],
 [
  "Notice of fines",
  "Aviso de multas",
  "اعلان جریمه‌ها"
 ],
 [
  "RULES: Doors locked at 6 o’clock. Late: fined. Talking, whistling, or opening a window: fined. Leaving without notice: lose a week’s wages.",
  "REGLAS: Puertas cerradas a las 6 en punto. Tarde: multa. Hablar, silbar o abrir una ventana: multa. Irse sin avisar: pierde el salario de una semana.",
  "قانون‌ها: دروازه‌ها ساعت ۶ قفل می‌شوند. دیر: جریمه. گپ زدن، شُشپَلَک زدن یا باز کردن کلکین: جریمه. رفتن بدون خبر: از دست دادن معاش یک هفته."
 ],
 [
  "The oil! Pass it here, lad.",
  "¡El aceite! Pásamelo, muchacho.",
  "روغن! بده این‌جا، بچه."
 ],
 [
  "…There. Hear that? Smooth as a hymn. When this engine shakes, the shaft shakes, and every thread upstairs snaps.",
  "…Ya está. ¿Lo oyes? Suave como un himno. Cuando esta máquina tiembla, el eje tiembla, y todos los hilos de arriba se rompen.",
  "…حالا شد. می‌شنوی؟ مثل یک سرود نرم است. وقتی این ماشین می‌لرزد، میل می‌لرزد و همهٔ نخ‌های بالا کنده می‌شوند."
 ],
 [
  "Mr. Watt’s engine: coal boils the water, steam pushes the piston, the beam rocks, the flywheel turns. One engine, a thousand spindles.",
  "La máquina del señor Watt: el carbón hierve el agua, el vapor empuja el pistón, la viga se balancea, el volante gira. Una máquina, mil husos.",
  "ماشین آقای وات: ذغال آب را جوش می‌دهد، بخار پیستون را تیله می‌کند، شاهتیر تکان می‌خورد، چرخ بزرگ می‌چرخد. یک ماشین، هزار دوک."
 ],
 [
  "One steam engine turned a line shaft that drove every machine in the mill.",
  "Una sola máquina de vapor movía un eje que hacía funcionar todas las máquinas de la fábrica.",
  "یک ماشین بخار میلی را می‌چرخاند که همهٔ ماشین‌های فابریکه را به کار می‌انداخت."
 ],
 [
  "Thirty-two late this week. Fined, every one. Time is money, young man.",
  "Treinta y dos tardanzas esta semana. Multados, todos. El tiempo es dinero, jovencito.",
  "این هفته سی و دو نفر دیر آمدند. همه جریمه شدند. وقت پول است، جوان."
 ],
 [
  "Halt. Workers only. The doors were locked at six.",
  "Alto. Solo obreros. Las puertas se cerraron a las seis.",
  "ایست. فقط کارگران. دروازه‌ها ساعت شش قفل شدند."
 ],
 [
  "I just need to bring something to a girl named Annie.",
  "Solo tengo que llevarle algo a una niña llamada Annie.",
  "فقط باید چیزی را به دختری به نام انی برسانم."
 ],
 [
  "No business, no entry. If you were bringing cotton, now, that would be business.",
  "Sin asunto no hay entrada. Si trajeras algodón, eso sí sería un asunto.",
  "بدون کار، داخل شدن نیست. اگر پنبه می‌آوردی، آن کار حساب می‌شد."
 ],
 [
  "My son’s apprenticed at the locomotive works. Same idea as this engine, but on wheels. That’s the future, lad.",
  "Mi hijo es aprendiz en la fábrica de locomotoras. La misma idea que esta máquina, pero sobre ruedas. Ese es el futuro, muchacho.",
  "پسرم در کارخانهٔ لوکوموتیف شاگرد است. همان فکر این ماشین، ولی روی چرخ. آینده همین است، بچه."
 ],
 [
  "Is that oil? Give it here, quick!",
  "¿Eso es aceite? ¡Dámelo, rápido!",
  "این روغن است؟ زود بده!"
 ],
 [
  "She’s squealing for oil and Pike’s got the can.",
  "Chirría pidiendo aceite y Pike tiene la lata.",
  "جیغ می‌کشد و روغن می‌خواهد، و قطی دست پایک است."
 ],
 [
  "Before engines, mills had to sit beside fast rivers to turn a water wheel. Steam means you can build a mill anywhere there’s coal.",
  "Antes de las máquinas de vapor, las fábricas tenían que estar junto a ríos rápidos para mover una rueda hidráulica. Con el vapor puedes construir una fábrica en cualquier sitio donde haya carbón.",
  "پیش از ماشین بخار، فابریکه‌ها باید کنار دریاهای تند می‌بودند تا چرخ آبی را بچرخانند. با بخار می‌توانی هر جا که ذغال باشد فابریکه بسازی."
 ],
 [
  "Tell Gran I’m all right. Twelve hours, then home. Under the new law I’m only meant to work nine, but who’s counting?",
  "Dile a la abuela que estoy bien. Doce horas y a casa. Con la nueva ley solo debería trabajar nueve, pero ¿quién lo cuenta?",
  "به مادرکلانم بگو که خوب هستم. دوازده ساعت، بعد خانه. با قانون نو باید فقط نُه ساعت کار کنم، ولی کی حساب می‌کند؟"
 ],
 [
  "Can’t talk, I’ll be fined! I’m a piecer: when a thread breaks, I tie it while the machine’s still moving.",
  "¡No puedo hablar, me multarán! Soy empalmadora: cuando se rompe un hilo, lo ato mientras la máquina sigue moviéndose.",
  "نمی‌توانم گپ بزنم، جریمه می‌شوم! من گره‌زن نخ هستم: وقتی نخی کنده می‌شود، تا ماشین هنوز در حرکت است آن را گره می‌زنم."
 ],
 [
  "It’s calmer now. Have you got something for me?",
  "Ahora está más tranquilo. ¿Tienes algo para mí?",
  "حالا آرام‌تر است. چیزی برایم داری؟"
 ],
 [
  "And the whole room is shaking today. The threads won’t stop snapping.",
  "Y hoy toda la sala tiembla. Los hilos no paran de romperse.",
  "امروز تمام اتاق می‌لرزد. نخ‌ها از کنده شدن باز نمی‌ایستند."
 ],
 [
  "Overseer",
  "Capataz",
  "سرکارگر"
 ],
 [
  "Machines are running smooth. Good. Back to work, everyone.",
  "Las máquinas funcionan bien. Bien. A trabajar, todos.",
  "ماشین‌ها آرام کار می‌کنند. خوب است. همه برگردید سر کار."
 ],
 [
  "Broken threads, broken threads! Every one costs Mr. Hartley money.",
  "¡Hilos rotos, hilos rotos! Cada uno le cuesta dinero al señor Hartley.",
  "نخ کنده، نخ کنده! هر کدامش برای آقای هارتلی پول تمام می‌شود."
 ],
 [
  "Since the Factory Act, inspectors come round checking the children’s ages and hours. Four inspectors for all the mills in England. They can’t be everywhere.",
  "Desde la Ley de Fábricas vienen inspectores a revisar la edad y las horas de los niños. Cuatro inspectores para todas las fábricas de Inglaterra. No pueden estar en todas partes.",
  "از وقت قانون فابریکه، مفتشان می‌آیند و سن و ساعت کار کودکان را بررسی می‌کنند. چهار مفتش برای همهٔ فابریکه‌های انگلستان. نمی‌توانند همه‌جا باشند."
 ],
 [
  "The Factory Act of 1833 limited children’s hours in textile mills and sent inspectors to check.",
  "La Ley de Fábricas de 1833 limitó las horas de los niños en las fábricas textiles y envió inspectores a revisar.",
  "قانون فابریکهٔ ۱۸۳۳ ساعت کار کودکان را در فابریکه‌های نساجی محدود کرد و مفتشان را برای بررسی فرستاد."
 ],
 [
  "Manchester",
  "Mánchester",
  "منچستر"
 ],
 [
  "A Lancashire village, about 1797 · Martha as a little girl",
  "Una aldea de Lancashire, hacia 1797 · Martha de niña",
  "قریه‌ای در لنکشر، حدود ۱۷۹۷ · مارتا در کودکی"
 ],
 [
  "When I was small, we lived in a village. Mam spun thread at a wheel by the fire, and Dad wove it into cloth on a loom in our cottage.",
  "Cuando era pequeña vivíamos en una aldea. Mamá hilaba en una rueca junto al fuego, y papá lo tejía en tela en un telar de nuestra casita.",
  "وقتی کوچک بودم در یک قریه زندگی می‌کردیم. مادرم کنار آتش با چرخ نخ می‌ریسید، و پدرم آن را در دستگاه بافندگی خانهٔ ما به تکه می‌بافت."
 ],
 [
  "A merchant brought the raw cotton and paid us for the cloth. Work and home were the same place. We call that the <b>cottage industry</b> now.",
  "Un comerciante traía el algodón crudo y nos pagaba por la tela. El trabajo y la casa eran el mismo lugar. Ahora lo llamamos <b>industria doméstica</b>.",
  "یک تاجر پنبهٔ خام را می‌آورد و پول تکه را به ما می‌داد. کار و خانه یک جا بود. حالا این را <b>صنعت خانگی</b> می‌گوییم."
 ],
 [
  "Why did your family leave?",
  "¿Por qué se fue tu familia?",
  "چرا خانواده‌ات رفتند؟"
 ],
 [
  "The landowners fenced off the common fields where we grazed our cow. It was all legal; Parliament passed the acts. We call it <b>enclosure</b>.",
  "Los terratenientes cercaron los campos comunes donde pastaba nuestra vaca. Todo era legal; el Parlamento aprobó las leyes. Lo llamamos <b>cercamiento</b>.",
  "زمین‌داران کشتزارهای مشترک را که گاو ما در آن می‌چرید، دیوار گرفتند. همه‌اش قانونی بود؛ پارلمان قانون‌ها را تصویب کرد. این را <b>محصور کردن زمین</b> می‌گوییم."
 ],
 [
  "Big farms with new methods grew more food with fewer hands. So the hands went to the towns.",
  "Las granjas grandes con métodos nuevos producían más comida con menos manos. Así que las manos se fueron a las ciudades.",
  "مزرعه‌های بزرگ با روش‌های نو با دست‌های کمتر غذای بیشتر می‌ساختند. پس دست‌ها به شهرها رفتند."
 ],
 [
  "Was village life better?",
  "¿Era mejor la vida en la aldea?",
  "زندگی در قریه بهتر بود؟"
 ],
 [
  "Harder than you’d think, and poorer. But we kept our own hours. Nobody rang a bell at us.",
  "Más dura de lo que crees, y más pobre. Pero teníamos nuestro propio horario. Nadie nos tocaba una campana.",
  "سخت‌تر از آنچه فکر می‌کنی، و فقیرتر. ولی ساعت کار ما دست خودمان بود. هیچ‌کس برای ما زنگ نمی‌زد."
 ],
 [
  "Manchester, about 1800 · The mills rise",
  "Mánchester, hacia 1800 · Surgen las fábricas",
  "منچستر، حدود ۱۸۰۰ · فابریکه‌ها بالا می‌روند"
 ],
 [
  "Then came the machines. The spinning jenny, then <b>Arkwright’s water frame</b> in 1769, then <b>Crompton’s mule</b> in 1779. One machine spun what a hundred women spun at home.",
  "Luego llegaron las máquinas. La spinning jenny, después <b>la máquina de hilar hidráulica de Arkwright</b> en 1769, después <b>la mule de Crompton</b> en 1779. Una máquina hilaba lo que cien mujeres hilaban en casa.",
  "بعد ماشین‌ها آمدند. اول «اسپینینگ جنی»، بعد <b>ماشین ریسندگی آبی آرک‌رایت</b> در ۱۷۶۹، بعد <b>میول کرامپتن</b> در ۱۷۷۹. یک ماشین به اندازهٔ صد زن در خانه نخ می‌ریسید."
 ],
 [
  "And <b>James Watt’s steam engine</b> meant a mill didn’t need a river anymore. It needed coal. Manchester had coal close by, canals, and the port of Liverpool. So the mills came here.",
  "Y <b>la máquina de vapor de James Watt</b> hizo que una fábrica ya no necesitara un río. Necesitaba carbón. Mánchester tenía carbón cerca, canales y el puerto de Liverpool. Así que las fábricas vinieron aquí.",
  "و <b>ماشین بخار جیمز وات</b> باعث شد فابریکه دیگر به دریا نیاز نداشته باشد. به ذغال نیاز داشت. منچستر ذغال نزدیک، کانال‌ها و بندر لیورپول را داشت. پس فابریکه‌ها این‌جا آمدند."
 ],
 [
  "Why did all this start in Britain?",
  "¿Por qué empezó todo esto en Gran Bretaña?",
  "چرا همهٔ این‌ها در بریتانیا شروع شد؟"
 ],
 [
  "Lots of coal and iron. Rivers, canals and ports. Money to invest, which you call <b>capital</b>. Colonies and trade to buy raw cotton and sell cloth.",
  "Mucho carbón y hierro. Ríos, canales y puertos. Dinero para invertir, que ustedes llaman <b>capital</b>. Colonias y comercio para comprar algodón crudo y vender tela.",
  "ذغال و آهن فراوان. دریاها، کانال‌ها و بندرها. پول برای سرمایه‌گذاری که شما آن را <b>سرمایه</b> می‌گویید. مستعمره‌ها و تجارت برای خریدن پنبهٔ خام و فروختن تکه."
 ],
 [
  "And people pushed off the land, needing work. Put it all together and you get the <b>Industrial Revolution</b>.",
  "Y gente expulsada de la tierra que necesitaba trabajo. Júntalo todo y tienes la <b>Revolución Industrial</b>.",
  "و مردمی که از زمین رانده شده بودند و کار می‌خواستند. همه را یکجا کن، <b>انقلاب صنعتی</b> می‌شود."
 ],
 [
  "Who owned the mills?",
  "¿Quién era dueño de las fábricas?",
  "صاحب فابریکه‌ها کی بود؟"
 ],
 [
  "Men with money to build them and buy the machines. The workers owned nothing but their hands and their hours.",
  "Hombres con dinero para construirlas y comprar las máquinas. Los obreros no tenían nada más que sus manos y sus horas.",
  "مردانی که پول داشتند تا آن‌ها را بسازند و ماشین بخرند. کارگران جز دست‌ها و ساعت‌هایشان چیزی نداشتند."
 ],
 [
  "Hartley’s Mill, 1801 · Martha, nine years old, a piecer",
  "Fábrica Hartley, 1801 · Martha, nueve años, empalmadora",
  "فابریکهٔ هارتلی، ۱۸۰۱ · مارتا، نُه‌ساله، گره‌زن نخ"
 ],
 [
  "I went into the mill at nine. The bell rang at half past five. We worked from six in the morning till seven or eight at night.",
  "Entré en la fábrica a los nueve años. La campana sonaba a las cinco y media. Trabajábamos desde las seis de la mañana hasta las siete u ocho de la noche.",
  "در نُه‌سالگی به فابریکه رفتم. زنگ ساعت پنج و نیم صبح به صدا می‌آمد. از شش صبح تا هفت یا هشت شب کار می‌کردیم."
 ],
 [
  "I was a <b>piecer</b>, like Annie: tying broken threads while the machine moved. Small hands, small wages. If you were late, you were fined. If you fell asleep, you were strapped.",
  "Yo era <b>empalmadora</b>, como Annie: ataba hilos rotos mientras la máquina se movía. Manos pequeñas, salario pequeño. Si llegabas tarde, te multaban. Si te dormías, te pegaban con la correa.",
  "من مثل انی <b>گره‌زن نخ</b> بودم: نخ‌های کنده را گره می‌زدم در حالی که ماشین حرکت می‌کرد. دست کوچک، معاش کم. اگر دیر می‌آمدی، جریمه می‌شدی. اگر خوابت می‌برد، با تسمه می‌زدند."
 ],
 [
  "Why did they hire children?",
  "¿Por qué contrataban a niños?",
  "چرا کودکان را به کار می‌گرفتند؟"
 ],
 [
  "Children were cheap, quick and small enough to crawl under the machines. Many families needed every wage just to pay rent and buy bread.",
  "Los niños eran baratos, rápidos y lo bastante pequeños para meterse bajo las máquinas. Muchas familias necesitaban cada salario solo para pagar el alquiler y comprar pan.",
  "کودکان ارزان، چابک و آن‌قدر کوچک بودند که زیر ماشین‌ها بخزند. خانواده‌های زیادی برای کرایهٔ خانه و نان به هر معاش نیاز داشتند."
 ],
 [
  "That is what we mean by <b>child labor</b>.",
  "Eso es lo que queremos decir con <b>trabajo infantil</b>.",
  "منظور ما از <b>کار کودکان</b> همین است."
 ],
 [
  "Were you ever hurt?",
  "¿Te hiciste daño alguna vez?",
  "هیچ وقت زخمی شدی؟"
 ],
 [
  "I lost the tip of this finger to a mule carriage when I was ten. Others lost far more. There were no guards on the machines then.",
  "Perdí la punta de este dedo en el carro de una mule cuando tenía diez años. Otros perdieron mucho más. Entonces las máquinas no tenían protecciones.",
  "در ده‌سالگی سر این انگشتم را در ارابهٔ ماشین میول از دست دادم. دیگران خیلی بیشتر از دست دادند. آن وقت ماشین‌ها محافظ نداشتند."
 ],
 [
  "1830 to 1833 · Reformers and the Factory Act",
  "1830 a 1833 · Los reformistas y la Ley de Fábricas",
  "۱۸۳۰ تا ۱۸۳۳ · اصلاح‌طلبان و قانون فابریکه"
 ],
 [
  "Some people spoke up. Richard Oastler wrote that children in the mills lived worse than slaves. Michael Sadler’s committee heard mill children tell their stories in Parliament.",
  "Algunas personas alzaron la voz. Richard Oastler escribió que los niños de las fábricas vivían peor que esclavos. El comité de Michael Sadler escuchó en el Parlamento las historias de los niños de las fábricas.",
  "بعضی‌ها صدا بلند کردند. ریچارد اوستلر نوشت که کودکان فابریکه‌ها بدتر از بردگان زندگی می‌کنند. کمیتهٔ مایکل سدلر در پارلمان قصه‌های کودکان فابریکه را شنید."
 ],
 [
  "In <b>1833</b> Parliament passed the <b>Factory Act</b>: no children under nine in textile mills, no more than nine hours a day for children nine to thirteen, and four inspectors to check.",
  "En <b>1833</b> el Parlamento aprobó la <b>Ley de Fábricas</b>: ningún niño menor de nueve años en las fábricas textiles, no más de nueve horas al día para los niños de nueve a trece, y cuatro inspectores para vigilarlo.",
  "در سال <b>۱۸۳۳</b> پارلمان <b>قانون فابریکه</b> را تصویب کرد: هیچ کودک زیر نُه سال در فابریکه‌های نساجی نباشد، کودکان نُه تا سیزده ساله بیش از نُه ساعت در روز کار نکنند، و چهار مفتش برای بررسی."
 ],
 [
  "Did the law work?",
  "¿Funcionó la ley?",
  "قانون کار کرد؟"
 ],
 [
  "Some. Four inspectors for thousands of mills. Masters forged ages and fiddled the clocks. But it was a start, and more laws came after.",
  "Algo. Cuatro inspectores para miles de fábricas. Los patrones falsificaban edades y amañaban los relojes. Pero fue un comienzo, y después vinieron más leyes.",
  "کمی. چهار مفتش برای هزاران فابریکه. صاحبان کار سن‌ها را جعل می‌کردند و ساعت‌ها را دستکاری می‌کردند. ولی یک آغاز بود، و بعد قانون‌های بیشتری آمد."
 ],
 [
  "This very year a new law stopped women, girls and young boys from working down the coal mines.",
  "Este mismo año, una nueva ley prohibió que las mujeres, las niñas y los niños pequeños trabajaran en el fondo de las minas de carbón.",
  "همین امسال یک قانون نو کار زنان، دختران و پسران خردسال را در زیر زمین معدن‌های ذغال منع کرد."
 ],
 [
  "Could workers fight back themselves?",
  "¿Podían los obreros defenderse por sí mismos?",
  "کارگران خودشان می‌توانستند مقابله کنند؟"
 ],
 [
  "We formed <b>labor unions</b>, workers joining together to bargain for better pay and hours. They became legal in 1824. Bosses still sacked people for joining.",
  "Formamos <b>sindicatos</b>, obreros que se unían para negociar mejor salario y horario. Se hicieron legales en 1824. Los patrones aún despedían a la gente por afiliarse.",
  "ما <b>اتحادیه‌های کارگری</b> ساختیم: کارگرانی که یکجا می‌شدند تا برای معاش و ساعت کار بهتر چانه بزنند. در سال ۱۸۲۴ قانونی شدند. صاحبان کار هنوز کسانی را که عضو می‌شدند از کار می‌کشیدند."
 ],
 [
  "Manchester, 1842 · Now",
  "Mánchester, 1842 · Ahora",
  "منچستر، ۱۸۴۲ · حالا"
 ],
 [
  "Now look at it. Smoke so thick the sun goes brown. Houses built back to back with one pump for the whole street. Cholera killed hundreds here in 1832. Cities grew faster than anyone could build drains. That is <b>urbanization</b>.",
  "Míralo ahora. Humo tan espeso que el sol se vuelve marrón. Casas construidas espalda con espalda con una sola bomba para toda la calle. El cólera mató aquí a cientos en 1832. Las ciudades crecieron más rápido de lo que nadie podía construir desagües. Eso es la <b>urbanización</b>.",
  "حالا ببین. دود آن‌قدر غلیظ است که آفتاب نسواری می‌شود. خانه‌ها پشت به پشت ساخته شده‌اند و یک نل برای تمام کوچه است. در سال ۱۸۳۲ وبا صدها نفر را این‌جا کشت. شهرها تندتر از آن بزرگ شدند که کسی بتواند جوی و فاضلاب بسازد. این <b>شهرنشینی</b> است."
 ],
 [
  "And workers want a say. The <b>Chartists</b> asked for the vote for every man. This May, over three million people signed the petition. Parliament said no.",
  "Y los obreros quieren voz. Los <b>cartistas</b> pidieron el voto para todos los hombres. Este mayo, más de tres millones de personas firmaron la petición. El Parlamento dijo que no.",
  "کارگران هم صدا می‌خواهند. <b>چارتیست‌ها</b> حق رأی برای هر مرد را خواستند. همین ماه مِی، بیش از سه میلیون نفر عریضه را امضا کردند. پارلمان نه گفت."
 ],
 [
  "Will things ever change?",
  "¿Cambiarán las cosas algún día?",
  "آیا روزی چیزها تغییر می‌کنند؟"
 ],
 [
  "You’ve a strange look, lad, as if you know already. I think change comes slow, from many people pushing. <b>Reform</b>, one law at a time.",
  "Tienes una mirada extraña, muchacho, como si ya lo supieras. Creo que el cambio llega despacio, empujado por mucha gente. <b>Reforma</b>, una ley tras otra.",
  "تو نگاه عجیبی داری، بچه، انگار از پیش می‌دانی. فکر می‌کنم تغییر آهسته می‌آید، با فشار مردم زیاد. <b>اصلاحات</b>، یک قانون پس از قانون دیگر."
 ],
 [
  "What about your family now?",
  "¿Y tu familia ahora?",
  "حالا خانواده‌ات چطور است؟"
 ],
 [
  "My son Will builds locomotives at the engine works. Steam on wheels! British engines are being sold all over Europe now, even to the German states.",
  "Mi hijo Will construye locomotoras en la fábrica de máquinas. ¡Vapor sobre ruedas! Ahora se venden máquinas británicas por toda Europa, incluso a los estados alemanes.",
  "پسرم ویل در کارخانهٔ ماشین لوکوموتیف می‌سازد. بخار روی چرخ! حالا ماشین‌های بریتانیایی در سراسر اروپا فروخته می‌شوند، حتی به ایالت‌های آلمانی."
 ],
 [
  "Here. Will drew this one for me. Take it. Maybe you’ll see where it goes.",
  "Toma. Will dibujó esta para mí. Llévatela. Quizá veas adónde va.",
  "بگیر. ویل این را برای من کشید. با خودت ببر. شاید ببینی کجا می‌رود."
 ],
 [
  "The Industrial Revolution in Britain (Unit 4.1)",
  "La Revolución Industrial en Gran Bretaña (Unidad 4.1)",
  "انقلاب صنعتی در بریتانیا (بخش ۴.۱)"
 ],
 [
  "The <b>Industrial Revolution</b> was the shift from making goods by hand at home to making them with machines in factories. It began in Britain in the late 1700s.",
  "La <b>Revolución Industrial</b> fue el paso de fabricar productos a mano en casa a fabricarlos con máquinas en fábricas. Empezó en Gran Bretaña a finales del siglo XVIII.",
  "<b>انقلاب صنعتی</b> تغییر از ساختن کالا با دست در خانه به ساختن آن با ماشین در فابریکه‌ها بود. در اواخر قرن هجدهم در بریتانیا شروع شد."
 ],
 [
  "Britain had coal and iron, rivers, canals and ports, money to invest (<b>capital</b>), colonies and trade, and workers pushed off the land by <b>enclosure</b>.",
  "Gran Bretaña tenía carbón y hierro, ríos, canales y puertos, dinero para invertir (<b>capital</b>), colonias y comercio, y trabajadores expulsados del campo por el <b>cercamiento</b>.",
  "بریتانیا ذغال و آهن، دریاها، کانال‌ها و بندرها، پول برای سرمایه‌گذاری (<b>سرمایه</b>)، مستعمره‌ها و تجارت، و کارگرانی داشت که با <b>محصور کردن زمین</b> از روستا رانده شده بودند."
 ],
 [
  "Inventions such as the water frame, the spinning mule and Watt’s steam engine made the <b>factory system</b> possible, with strict hours, rules and fines.",
  "Inventos como la máquina de hilar hidráulica, la mule y la máquina de vapor de Watt hicieron posible el <b>sistema fabril</b>, con horarios, reglas y multas estrictas.",
  "اختراع‌هایی مثل ماشین ریسندگی آبی، میول و ماشین بخار وات <b>نظام فابریکه‌ای</b> را ممکن ساختند، با ساعت‌ها، قانون‌ها و جریمه‌های سخت."
 ],
 [
  "Cities like Manchester grew fast (<b>urbanization</b>), with crowded housing, smoke and disease.",
  "Ciudades como Mánchester crecieron rápido (<b>urbanización</b>), con viviendas abarrotadas, humo y enfermedades.",
  "شهرهایی مثل منچستر تند بزرگ شدند (<b>شهرنشینی</b>)، با خانه‌های پرجمعیت، دود و مریضی."
 ],
 [
  "Children worked long hours. Reformers pushed for laws such as the <b>Factory Act of 1833</b>.",
  "Los niños trabajaban muchas horas. Los reformistas lucharon por leyes como la <b>Ley de Fábricas de 1833</b>.",
  "کودکان ساعت‌های طولانی کار می‌کردند. اصلاح‌طلبان برای قانون‌هایی مثل <b>قانون فابریکهٔ ۱۸۳۳</b> تلاش کردند."
 ],
 [
  "Workers organized in <b>labor unions</b> and the <b>Chartist</b> movement to demand better conditions and the vote.",
  "Los obreros se organizaron en <b>sindicatos</b> y en el movimiento <b>cartista</b> para exigir mejores condiciones y el voto.",
  "کارگران در <b>اتحادیه‌های کارگری</b> و جنبش <b>چارتیست</b> متحد شدند تا شرایط بهتر و حق رأی بخواهند."
 ],
 [
  "Arkwright’s water frame; Watt’s engine patent",
  "Máquina hidráulica de Arkwright; patente de la máquina de Watt",
  "ماشین ریسندگی آبی آرک‌رایت؛ ثبت ماشین وات"
 ],
 [
  "Crompton’s spinning mule",
  "Mule de hilar de Crompton",
  "میول ریسندگی کرامپتن"
 ],
 [
  "Liverpool and Manchester Railway",
  "Ferrocarril de Liverpool a Mánchester",
  "خط آهن لیورپول و منچستر"
 ],
 [
  "Factory Act limits child labor",
  "La Ley de Fábricas limita el trabajo infantil",
  "قانون فابریکه کار کودکان را محدود می‌کند"
 ],
 [
  "Chartist petition rejected; Mines Act",
  "Rechazo de la petición cartista; Ley de Minas",
  "رد عریضهٔ چارتیست‌ها؛ قانون معدن"
 ],
 [
  "Industrial Revolution",
  "Revolución Industrial",
  "انقلاب صنعتی"
 ],
 [
  "the change to making goods with machines in factories",
  "el paso a fabricar productos con máquinas en fábricas",
  "تغییر به ساختن کالا با ماشین در فابریکه‌ها"
 ],
 [
  "work in large buildings with machines, set hours and rules",
  "trabajo en grandes edificios con máquinas, horarios fijos y reglas",
  "کار در ساختمان‌های بزرگ با ماشین، ساعت معین و قانون"
 ],
 [
  "Enclosure",
  "Cercamiento",
  "محصور کردن زمین"
 ],
 [
  "fencing common land into large private farms",
  "cercar tierras comunes para convertirlas en grandes granjas privadas",
  "دیوار گرفتن زمین‌های مشترک و ساختن مزرعه‌های بزرگ شخصی"
 ],
 [
  "Urbanization",
  "Urbanización",
  "شهرنشینی"
 ],
 [
  "the growth of cities as people move from the countryside",
  "el crecimiento de las ciudades cuando la gente se muda desde el campo",
  "بزرگ شدن شهرها وقتی مردم از روستا به شهر می‌آیند"
 ],
 [
  "Capital",
  "Capital",
  "سرمایه"
 ],
 [
  "money used to build businesses and buy machines",
  "dinero usado para crear negocios y comprar máquinas",
  "پولی که برای ساختن کسب‌وکار و خریدن ماشین به کار می‌رود"
 ],
 [
  "Child labor",
  "Trabajo infantil",
  "کار کودکان"
 ],
 [
  "children working for wages, often in dangerous jobs",
  "niños que trabajan por un salario, a menudo en trabajos peligrosos",
  "کودکانی که برای معاش کار می‌کنند، اکثراً در کارهای خطرناک"
 ],
 [
  "Labor union",
  "Sindicato",
  "اتحادیهٔ کارگری"
 ],
 [
  "workers joining together to bargain for better pay and conditions",
  "obreros que se unen para negociar mejor salario y condiciones",
  "کارگرانی که یکجا می‌شوند تا برای معاش و شرایط بهتر چانه بزنند"
 ],
 [
  "Reform",
  "Reforma",
  "اصلاحات"
 ],
 [
  "changing laws to make things fairer",
  "cambiar las leyes para que las cosas sean más justas",
  "تغییر دادن قانون‌ها تا چیزها عادلانه‌تر شوند"
 ],
 [
  "Which of these helped the Industrial Revolution begin in Britain?",
  "¿Cuál de estas cosas ayudó a que la Revolución Industrial empezara en Gran Bretaña?",
  "کدام یک از این‌ها به شروع انقلاب صنعتی در بریتانیا کمک کرد؟"
 ],
 [
  "Large supplies of coal and iron",
  "Grandes reservas de carbón y hierro",
  "ذخیره‌های بزرگ ذغال و آهن"
 ],
 [
  "A ban on all trade with other countries",
  "Una prohibición de todo comercio con otros países",
  "منع همهٔ تجارت با کشورهای دیگر"
 ],
 [
  "Having no rivers or ports",
  "No tener ríos ni puertos",
  "نداشتن دریا و بندر"
 ],
 [
  "Britain had coal and iron close together, plus rivers, canals, ports and money to invest.",
  "Gran Bretaña tenía carbón y hierro cerca uno del otro, además de ríos, canales, puertos y dinero para invertir.",
  "بریتانیا ذغال و آهن را نزدیک هم داشت، و همچنین دریاها، کانال‌ها، بندرها و پول برای سرمایه‌گذاری."
 ],
 [
  "How did enclosure change the countryside?",
  "¿Cómo cambió el cercamiento el campo?",
  "محصور کردن زمین روستا را چطور تغییر داد؟"
 ],
 [
  "It gave every family more land",
  "Le dio más tierra a cada familia",
  "به هر خانواده زمین بیشتر داد"
 ],
 [
  "It fenced off common land, and many farm families moved to towns for work",
  "Cercó la tierra común, y muchas familias campesinas se mudaron a las ciudades para trabajar",
  "زمین مشترک را دیوار گرفت، و خانواده‌های دهقان زیادی برای کار به شهرها رفتند"
 ],
 [
  "It stopped farmers growing food",
  "Impidió que los campesinos cultivaran alimentos",
  "نگذاشت دهقانان غذا بکارند"
 ],
 [
  "Enclosure turned shared fields into private farms. Many families lost their land and moved to factory towns.",
  "El cercamiento convirtió los campos compartidos en granjas privadas. Muchas familias perdieron su tierra y se mudaron a ciudades fabriles.",
  "محصور کردن زمین، کشتزارهای مشترک را به مزرعه‌های شخصی تبدیل کرد. خانواده‌های زیادی زمینشان را از دست دادند و به شهرهای فابریکه‌دار رفتند."
 ],
 [
  "What is the factory system?",
  "¿Qué es el sistema fabril?",
  "نظام فابریکه‌ای چیست؟"
 ],
 [
  "Spinning and weaving by hand at home",
  "Hilar y tejer a mano en casa",
  "ریسیدن و بافتن با دست در خانه"
 ],
 [
  "Selling goods at a market stall",
  "Vender productos en un puesto del mercado",
  "فروختن کالا در یک دکان بازار"
 ],
 [
  "Making goods with machines in large buildings, with set hours and rules",
  "Fabricar productos con máquinas en grandes edificios, con horarios y reglas fijos",
  "ساختن کالا با ماشین در ساختمان‌های بزرگ، با ساعت و قانون معین"
 ],
 [
  "In the factory system, workers ran machines in mills, with long fixed hours, bells and fines.",
  "En el sistema fabril, los obreros manejaban máquinas en fábricas, con largos horarios fijos, campanas y multas.",
  "در نظام فابریکه‌ای، کارگران در فابریکه‌ها ماشین‌ها را اداره می‌کردند، با ساعت‌های طولانی معین، زنگ‌ها و جریمه‌ها."
 ],
 [
  "What did the Factory Act of 1833 do?",
  "¿Qué hizo la Ley de Fábricas de 1833?",
  "قانون فابریکهٔ ۱۸۳۳ چه کرد؟"
 ],
 [
  "Limited children’s work in textile mills and sent inspectors",
  "Limitó el trabajo de los niños en las fábricas textiles y envió inspectores",
  "کار کودکان را در فابریکه‌های نساجی محدود کرد و مفتشان فرستاد"
 ],
 [
  "Gave every worker the vote",
  "Dio el voto a todos los obreros",
  "به همهٔ کارگران حق رأی داد"
 ],
 [
  "Closed all the mills",
  "Cerró todas las fábricas",
  "همهٔ فابریکه‌ها را بست"
 ],
 [
  "It banned children under nine from textile mills, limited hours for older children, and created factory inspectors.",
  "Prohibió a los menores de nueve años en las fábricas textiles, limitó las horas de los niños mayores y creó inspectores de fábricas.",
  "کودکان زیر نُه سال را از فابریکه‌های نساجی منع کرد، ساعت کار کودکان بزرگ‌تر را محدود کرد و مفتشان فابریکه را به وجود آورد."
 ],
 [
  "What did the Chartists want?",
  "¿Qué querían los cartistas?",
  "چارتیست‌ها چه می‌خواستند؟"
 ],
 [
  "Lower prices for cotton",
  "Precios más bajos para el algodón",
  "قیمت پایین‌تر برای پنبه"
 ],
 [
  "The vote for all men",
  "El voto para todos los hombres",
  "حق رأی برای همهٔ مردان"
 ],
 [
  "More colonies for Britain",
  "Más colonias para Gran Bretaña",
  "مستعمره‌های بیشتر برای بریتانیا"
 ],
 [
  "The Chartists petitioned Parliament for the vote for every man. Parliament rejected their petitions in 1839 and 1842.",
  "Los cartistas pidieron al Parlamento el voto para todos los hombres. El Parlamento rechazó sus peticiones en 1839 y 1842.",
  "چارتیست‌ها از پارلمان حق رأی برای هر مرد را خواستند. پارلمان عریضه‌های آن‌ها را در ۱۸۳۹ و ۱۸۴۲ رد کرد."
 ],
 [
  "The Industrial Revolution in Britain",
  "La Revolución Industrial en Gran Bretaña",
  "انقلاب صنعتی در بریتانیا"
 ],
 [
  "Off you go, then. Follow the railway east. That’s where the engines are going.",
  "Vete, pues. Sigue el ferrocarril hacia el este. Es adonde van las máquinas.",
  "پس برو. خط آهن را به طرف شرق دنبال کن. ماشین‌ها به همان طرف می‌روند."
 ],
 [
  "🏛️ A new path is open: Manchester to Berlin.",
  "🏛️ Se abre un nuevo camino: de Mánchester a Berlín.",
  "🏛️ راه نو باز شد: منچستر تا برلین."
 ],
 [
  "🏛️ Berlin, Prussia",
  "🏛️ Berlín, Prusia",
  "🏛️ برلین، پروس"
 ],
 [
  "Will’s drawing shows the kind of engine British works sold all over Europe. In Berlin, the Borsig works built its first locomotive in <b>1841</b>, and the German states were soon laying railways of their own.",
  "El dibujo de Will muestra el tipo de máquina que las fábricas británicas vendían por toda Europa. En Berlín, la fábrica Borsig construyó su primera locomotora en <b>1841</b>, y pronto los estados alemanes tendieron sus propios ferrocarriles.",
  "نقاشی ویل نوعی ماشین را نشان می‌دهد که کارخانه‌های بریتانیا در سراسر اروپا می‌فروختند. در برلین، کارخانهٔ بورزیگ اولین لوکوموتیف خود را در <b>۱۸۴۱</b> ساخت، و ایالت‌های آلمانی به زودی خط آهن خودشان را کشیدند."
 ],
 [
  "In 1842 there is no country called Germany yet, only dozens of German states. Railways, factories and a shared language would help pull them together.",
  "En 1842 todavía no existe un país llamado Alemania, solo decenas de estados alemanes. Los ferrocarriles, las fábricas y una lengua común ayudarían a unirlos.",
  "در سال ۱۸۴۲ هنوز کشوری به نام آلمان وجود ندارد، فقط ده‌ها ایالت آلمانی است. خط آهن، فابریکه‌ها و یک زبان مشترک به یکجا شدن آن‌ها کمک می‌کرد."
 ],
 [
  "Berlin is the next slice: Unit 4.2, Nationalism and the unification of Germany.",
  "Berlín es la siguiente parte: Unidad 4.2, el nacionalismo y la unificación de Alemania.",
  "برلین بخش بعدی است: واحد ۴.۲، ملی‌گرایی و یکجا شدن آلمان."
 ],
 [
  "<h3>Rewards</h3><p>📄 <b>Journal page:</b> The Industrial Revolution in Britain<br>📜 <b>Item:</b> Locomotive drawing (word: <b>locomotive</b>). It opens the road to Berlin on the world map.<br>🌱 A new sprout grows in the terrarium back home.</p>",
  "<h3>Recompensas</h3><p>📄 <b>Página del diario:</b> La Revolución Industrial en Gran Bretaña<br>📜 <b>Objeto:</b> Dibujo de locomotora (palabra: <b>locomotora</b>). Abre el camino a Berlín en el mapa del mundo.<br>🌱 Nace un brote en el terrario de casa.</p>",
  "<h3>پاداش‌ها</h3><p>📄 <b>صفحهٔ یادداشت:</b> انقلاب صنعتی در بریتانیا<br>📜 <b>وسیله:</b> نقاشی لوکوموتیف (واژه: <b>لوکوموتیف</b>). راه برلین را روی نقشهٔ جهان باز می‌کند.<br>🌱 در باغچهٔ شیشه‌ای خانه جوانهٔ تازه‌ای می‌روید.</p>"
 ],
 [
  "Davis · Unit 4: Industry, Nations and Empires",
  "Davis · Unidad 4: Industria, naciones e imperios",
  "دیویس · واحد ۴: صنعت، ملت‌ها و امپراتوری‌ها"
 ],
 [
  " · quick check: best ",
  " · comprobación: mejor resultado ",
  " · بررسی کوتاه: بهترین نتیجه "
 ]
];
  rows.push(
    ['The mill door is locked. I have the cotton sack. I should give it to Mr. Pike.', 'La puerta de la fábrica está cerrada. Tengo el saco de algodón. Debería dárselo al señor Pike.', 'دروازهٔ فابریکه قفل است. بوجی پنبه را دارم. باید آن را به آقای پایک بدهم.'],
    ['The mill door is locked. Mr. Pike only lets in workers and deliveries. Maybe the wharf on the canal can help.', 'La puerta de la fábrica está cerrada. El señor Pike solo deja entrar a trabajadores y entregas. Tal vez el muelle del canal pueda ayudar.', 'دروازهٔ فابریکه قفل است. آقای پایک فقط کارگرها و تحویلی‌ها را راه می‌دهد. شاید اسکلهٔ کانال کمک کند.']
  );
  rows.forEach(([en, es, fa]) => { if (!window.DAVIS_TEXT[en]) window.DAVIS_TEXT[en] = { en, es, fa }; });
})();
