/* Tea Hills garden expansion: Spanish and Dari text. Machine-drafted by Claude on 2026-12-17:
   needs a native-speaker check before classroom use. Format: [English exactly as in content/teahills.js, Spanish, Dari]. */
(function () {
  window.DAVIS_TEXT = window.DAVIS_TEXT || {};
  const rows = [
 [
  "Tea auction catalog",
  "Catálogo de subasta de té",
  "فهرست لیلام چای"
 ],
 [
  "a large estate that grows one cash crop for sale, worked by many laborers for low wages. British companies owned the tea plantations of India.",
  "una gran finca que cultiva un solo producto para vender, trabajada por muchos jornaleros con salarios bajos. Empresas británicas eran dueñas de las plantaciones de té de la India.",
  "یک ملک بزرگ که فقط یک محصول را برای فروش می‌کارد و کارگران زیادی با معاش کم در آن کار می‌کنند. شرکت‌های بریتانیایی صاحب باغ‌های چای هند بودند."
 ],
 [
  "A printed catalog from the Calcutta tea auctions, where Indian tea has been sold since 1861. Each garden’s chests are listed by number.",
  "Un catálogo impreso de las subastas de té de Calcuta, donde se vende té indio desde 1861. Las cajas de cada jardín aparecen por número.",
  "فهرست چاپی از لیلام‌های چای کلکته، جایی که از سال ۱۸۶۱ چای هند فروخته می‌شود. صندوق‌های هر باغ با شماره نوشته شده‌اند."
 ],
 [
  "Speak with Mira in the tea garden.",
  "Habla con Mira en el jardín de té.",
  "با میرا در باغ چای گپ بزن."
 ],
 [
  "Take the leaves down to the station and ask Raman how the tea travels.",
  "Lleva las hojas a la estación y pregúntale a Raman cómo viaja el té.",
  "برگ‌ها را به ایستگاه ببر و از رامان بپرس که چای چطور سفر می‌کند."
 ],
 [
  "Tell Mira where her tea is going.",
  "Cuéntale a Mira adónde va su té.",
  "به میرا بگو که چایش به کجا می‌رود."
 ],
 [
  "Tea Hills is done. Tokyo is open on the world map.",
  "Las Colinas del té están terminadas. Tokio está abierto en el mapa del mundo.",
  "کار تپه‌های چای تمام شد. توکیو روی نقشهٔ جهان باز است."
 ],
 [
  "Snow mountains above the clouds: Kanchenjunga, one of the highest mountains in the world.",
  "Montañas nevadas por encima de las nubes: el Kanchenjunga, una de las montañas más altas del mundo.",
  "کوه‌های برفی بالای ابرها: کانچنجونگا، یکی از بلندترین کوه‌های جهان."
 ],
 [
  "Tea bushes",
  "Arbustos de té",
  "بوته‌های چای"
 ],
 [
  "Rows of tea bushes, waist high, cut flat on top so the pickers can reach the newest leaves: “two leaves and a bud.”",
  "Filas de arbustos de té, a la altura de la cintura, cortados planos arriba para que las recolectoras alcancen las hojas más nuevas: “dos hojas y un brote”.",
  "ردیف‌های بوتهٔ چای تا کمر، که سرشان هموار قطع شده تا چیننده‌ها به تازه‌ترین برگ‌ها برسند: «دو برگ و یک غنچه»."
 ],
 [
  "Rows of tea bushes on the steep hillside. Forest was cut down to plant them.",
  "Filas de arbustos de té en la ladera empinada. Se taló el bosque para plantarlos.",
  "ردیف‌های بوتهٔ چای روی دامنهٔ تند کوه. جنگل را بریدند تا این‌ها را بکارند."
 ],
 [
  "The British manager’s bungalow, with a garden and a view of the mountains. The company that owns the garden is in London.",
  "La casa del gerente británico, con jardín y vista a las montañas. La empresa dueña del jardín está en Londres.",
  "بنگلهٔ مدیر بریتانیایی، با باغچه و منظرهٔ کوه‌ها. شرکتی که صاحب باغ است در لندن است."
 ],
 [
  "Tea factory",
  "Fábrica de té",
  "فابریکهٔ چای"
 ],
 [
  "The tea factory: fresh leaves are spread out to wither, then rolled, dried and sorted here.",
  "La fábrica de té: aquí se extienden las hojas frescas para que se marchiten, y luego se enrollan, se secan y se clasifican.",
  "فابریکهٔ چای: برگ‌های تازه این‌جا پهن می‌شوند تا پژمرده شوند، بعد لوله، خشک و جدا می‌شوند."
 ],
 [
  "Rows of small houses for the garden workers and their families, built by the company.",
  "Filas de casitas para los trabajadores del jardín y sus familias, construidas por la empresa.",
  "ردیف‌های خانه‌های کوچک برای کارگران باغ و خانواده‌هایشان که شرکت ساخته است."
 ],
 [
  "Many families here came from eastern Nepal to work in the gardens.",
  "Muchas familias de aquí vinieron del este de Nepal a trabajar en los jardines.",
  "بسیاری از خانواده‌های این‌جا از شرق نیپال برای کار در باغ‌ها آمده‌اند."
 ],
 [
  "Darjeeling Himalayan Railway",
  "Ferrocarril del Himalaya de Darjeeling",
  "خط آهن هیمالیایی دارجلینگ"
 ],
 [
  "The “toy train” line, only two feet wide, opened in 1881. It zigzags up the mountain from the plains.",
  "La línea del “tren de juguete”, de solo dos pies de ancho, se abrió en 1881. Sube en zigzag por la montaña desde las llanuras.",
  "خط «قطار بازیچه» که فقط دو فوت پهنا دارد، در سال ۱۸۸۱ باز شد. از دشت‌ها به شکل زیگزاگ از کوه بالا می‌رود."
 ],
 [
  "Station and packing shed",
  "Estación y cobertizo de empaque",
  "ایستگاه و انبار بسته‌بندی"
 ],
 [
  "The little station. Tea chests are stacked in the packing shed beside it, ready for the train.",
  "La pequeña estación. Las cajas de té se apilan en el cobertizo de al lado, listas para el tren.",
  "ایستگاه کوچک. صندوق‌های چای در انبار کنارش روی هم چیده شده‌اند و برای قطار آماده‌اند."
 ],
 [
  "Station door (go in)",
  "Puerta de la estación (entrar)",
  "دروازهٔ ایستگاه (داخل شو)"
 ],
 [
  "What is left of the old forest. Leeches wait in the wet leaves for anyone passing.",
  "Lo que queda del viejo bosque. Las sanguijuelas esperan en las hojas mojadas a quien pase.",
  "آنچه از جنگل کهنه مانده است. زالوها در برگ‌های تر منتظر هر رهگذر هستند."
 ],
 [
  "Mountain stream",
  "Arroyo de montaña",
  "جوی کوهی"
 ],
 [
  "A cold stream that rushes down to the plains.",
  "Un arroyo frío que baja con fuerza hacia las llanuras.",
  "جوی سردی که تند به طرف دشت‌ها پایین می‌رود."
 ],
 [
  "Tea garden · Darjeeling, 1886",
  "Jardín de té · Darjeeling, 1886",
  "باغ چای · دارجلینگ، ۱۸۸۶"
 ],
 [
  "Ouch! Leeches and monkeys slow you down. Press Space (or 👜 Swing) to chase them off.",
  "¡Ay! Las sanguijuelas y los monos te frenan. Pulsa Espacio (o 👜 Espantar) para ahuyentarlos.",
  "آخ! زالوها و بوزینه‌ها سرعتت را کم می‌کنند. Space (یا 👜 تاب بده) را فشار بده تا فرار کنند."
 ],
 [
  "Mira, a tea picker, with a basket on her back held by a strap across her forehead.",
  "Mira, una recolectora de té, con una cesta a la espalda sujeta con una correa en la frente.",
  "میرا، یک چینندهٔ چای، با سبدی بر پشتش که با تسمه‌ای از پیشانی‌اش آویزان است."
 ],
 [
  "A boy with a bundle of firewood, watching the road.",
  "Un niño con un haz de leña, mirando el camino.",
  "پسری با یک بغل هیزم که سرک را تماشا می‌کند."
 ],
 [
  "Sushila’s ticket brought me to the tea hills. Cold air, clouds below me, and green rows all the way down the mountain.",
  "El billete de Sushila me trajo a las colinas del té. Aire frío, nubes debajo de mí y filas verdes por toda la montaña.",
  "تکت سوشیلا مرا به تپه‌های چای آورد. هوای سرد، ابرها زیر پایم و ردیف‌های سبز تا پایین کوه."
 ],
 [
  "I should meet the people who work here.",
  "Debería conocer a la gente que trabaja aquí.",
  "باید مردمی را که این‌جا کار می‌کنند ببینم."
 ],
 [
  "So the leaves are packed and on their way. Do you know how far they will go?",
  "Así que las hojas están empacadas y en camino. ¿Sabes hasta dónde llegarán?",
  "پس برگ‌ها بسته‌بندی شده و در راه هستند. می‌دانی تا کجا می‌روند؟"
 ],
 [
  "Sit with me while I pick. I will tell you why there is tea on this mountain at all.",
  "Siéntate conmigo mientras recojo. Te contaré por qué hay té en esta montaña.",
  "تا من می‌چینم، کنارم بنشین. برایت می‌گویم چرا اصلاً روی این کوه چای است."
 ],
 [
  "Take that basket down to the station. Fresh leaves must be processed before they travel.",
  "Lleva esa cesta a la estación. Las hojas frescas deben procesarse antes de viajar.",
  "این سبد را به ایستگاه ببر. برگ‌های تازه پیش از سفر باید آماده شوند."
 ],
 [
  "Watch out for the leeches on the wet paths! My grandmother puts salt on them. You can just swing your bag.",
  "¡Cuidado con las sanguijuelas en los caminos mojados! Mi abuela les echa sal. Tú puedes darles con la bolsa.",
  "از زالوهای راه‌های تر بترس! مادرکلانم روی آن‌ها نمک می‌پاشد. تو فقط بکست را تاب بده."
 ],
 [
  "My family walked here from Nepal when my father was small. The garden pays wages, but the manager decides everything.",
  "Mi familia vino caminando desde Nepal cuando mi padre era pequeño. El jardín paga salarios, pero el gerente lo decide todo.",
  "خانواده‌ام وقتی پدرم کوچک بود، پیاده از نیپال آمدند. باغ معاش می‌دهد، ولی مدیر همه‌چیز را تصمیم می‌گیرد."
 ],
 [
  "The toy train is so slow I can run beside it on the zigzags. It still carries every chest of tea down the mountain.",
  "El tren de juguete es tan lento que puedo correr a su lado en los zigzags. Aun así, lleva cada caja de té montaña abajo.",
  "قطار بازیچه آن‌قدر آهسته است که در پیچ‌ها کنارش می‌دوم. باز هم هر صندوق چای را از کوه پایین می‌برد."
 ],
 [
  "That is the route. The shed will process and pack the leaves. Once packed, the tea can travel to the port.",
  "Esa es la ruta. El cobertizo procesará y empacará las hojas. Una vez empacado, el té puede viajar al puerto.",
  "راه همین است. انبار برگ‌ها را آماده و بسته‌بندی می‌کند. بعد از بسته‌بندی، چای می‌تواند به بندر برود."
 ],
 [
  "Back to the garden",
  "Volver al jardín",
  "برگشت به باغ"
 ],
 [
  "The path back up to the tea garden.",
  "El camino de vuelta al jardín de té.",
  "راه برگشت به باغ چای."
 ],
 [
  "the tea garden",
  "el jardín de té",
  "باغ چای"
 ],
 [
  "Canton, China, about 1800 · Tea for Britain",
  "Cantón, China, hacia 1800 · Té para Gran Bretaña",
  "کانتون، چین، حدود ۱۸۰۰ · چای برای بریتانیا"
 ],
 [
  "For a long time, all the tea in British cups came from China. The British drank so much that buying it took mountains of silver.",
  "Durante mucho tiempo, todo el té de las tazas británicas venía de China. Los británicos bebían tanto que comprarlo costaba montañas de plata.",
  "مدت درازی همهٔ چای پیاله‌های بریتانیایی از چین می‌آمد. بریتانیایی‌ها آن‌قدر چای می‌نوشیدند که خریدنش کوهی از نقره می‌خواست."
 ],
 [
  "China sold to foreigners at only one port, Canton, and China wanted little that Britain made. The trade was all one way.",
  "China vendía a los extranjeros en un solo puerto, Cantón, y quería poco de lo que fabricaba Gran Bretaña. El comercio iba en una sola dirección.",
  "چین فقط در یک بندر، کانتون، به خارجی‌ها می‌فروخت، و از ساخته‌های بریتانیا چیز کمی می‌خواست. تجارت یک‌طرفه بود."
 ],
 [
  "Why didn’t China want British goods?",
  "¿Por qué China no quería productos británicos?",
  "چرا چین کالاهای بریتانیایی را نمی‌خواست؟"
 ],
 [
  "China made its own silk, porcelain and cotton cloth, and its emperors felt they needed nothing from outside. So the British paid in silver.",
  "China hacía su propia seda, porcelana y tela de algodón, y sus emperadores sentían que no necesitaban nada de fuera. Así que los británicos pagaban en plata.",
  "چین ابریشم، چینی و تکهٔ پنبه‌ای خودش را می‌ساخت، و امپراتورانش فکر می‌کردند به چیزی از بیرون نیاز ندارند. پس بریتانیایی‌ها با نقره پول می‌دادند."
 ],
 [
  "Did anyone grow tea outside China then?",
  "¿Alguien cultivaba té fuera de China entonces?",
  "آن وقت کسی بیرون از چین چای می‌کاشت؟"
 ],
 [
  "Not for the British market. China kept its tea plants and its methods to itself.",
  "No para el mercado británico. China guardaba para sí sus plantas de té y sus métodos.",
  "نه برای بازار بریتانیا. چین نهال‌ها و روش‌های چای را برای خودش نگه می‌داشت."
 ],
 [
  "1839 to 1842 · Opium and war",
  "1839 a 1842 · El opio y la guerra",
  "۱۸۳۹ تا ۱۸۴۲ · تریاک و جنگ"
 ],
 [
  "The East India Company found something China would buy: <b>opium</b>, a drug grown in British India. Smugglers carried it into China, and the silver flowed back to Britain.",
  "La Compañía de las Indias Orientales encontró algo que China compraría: el <b>opio</b>, una droga cultivada en la India británica. Los contrabandistas lo metían en China, y la plata volvía a Gran Bretaña.",
  "کمپنی هند شرقی چیزی پیدا کرد که چین می‌خرید: <b>تریاک</b>، مادهٔ مخدری که در هند بریتانیایی کاشته می‌شد. قاچاقبران آن را به چین می‌بردند و نقره به بریتانیا برمی‌گشت."
 ],
 [
  "When China’s government seized and destroyed the opium in 1839, Britain went to war. Britain won the <b>Opium War</b>, and in 1842 China had to give up Hong Kong and open more ports to foreign trade.",
  "Cuando el gobierno de China confiscó y destruyó el opio en 1839, Gran Bretaña fue a la guerra. Gran Bretaña ganó la <b>Guerra del Opio</b>, y en 1842 China tuvo que entregar Hong Kong y abrir más puertos al comercio extranjero.",
  "وقتی دولت چین در سال ۱۸۳۹ تریاک را ضبط و نابود کرد، بریتانیا جنگ را شروع کرد. بریتانیا <b>جنگ تریاک</b> را برد و در سال ۱۸۴۲ چین مجبور شد هانگ‌کانگ را بدهد و بندرهای بیشتری را برای تجارت خارجی باز کند."
 ],
 [
  "Why would a country fight a war over a drug?",
  "¿Por qué un país haría una guerra por una droga?",
  "چرا یک کشور بر سر یک مادهٔ مخدر جنگ می‌کند؟"
 ],
 [
  "Because the trade made huge profits, and because Britain wanted China open on Britain’s terms. Many people in Britain were ashamed of it, even then.",
  "Porque el comercio daba enormes ganancias, y porque Gran Bretaña quería a China abierta en sus propios términos. Mucha gente en Gran Bretaña ya se avergonzaba de ello entonces.",
  "چون این تجارت سود بسیار زیادی داشت، و بریتانیا می‌خواست چین به شرط‌های بریتانیا باز باشد. حتی آن وقت بسیاری در بریتانیا از آن شرمنده بودند."
 ],
 [
  "What happened to the people who used the opium?",
  "¿Qué les pasó a las personas que usaban el opio?",
  "به کسانی که تریاک مصرف می‌کردند چه شد؟"
 ],
 [
  "Millions in China became addicted. Families lost their savings and their health. That is part of why China’s government fought it so hard.",
  "Millones de personas en China se volvieron adictas. Las familias perdieron sus ahorros y su salud. En parte por eso el gobierno de China luchó tanto contra él.",
  "میلیون‌ها نفر در چین معتاد شدند. خانواده‌ها پس‌انداز و صحت خود را از دست دادند. یک دلیل این‌که دولت چین سخت با آن مبارزه کرد همین بود."
 ],
 [
  "1835 to 1850s · Britain takes the hills and the tea",
  "1835 a la década de 1850 · Gran Bretaña toma las colinas y el té",
  "۱۸۳۵ تا دههٔ ۱۸۵۰ · بریتانیا تپه‌ها و چای را می‌گیرد"
 ],
 [
  "Britain wanted its own tea, grown in its own empire. In 1835 the British took this hillside from the kingdom of Sikkim. Wild tea had been found in Assam, and planters tried tea here too.",
  "Gran Bretaña quería su propio té, cultivado en su propio imperio. En 1835 los británicos tomaron esta ladera del reino de Sikkim. Se había encontrado té silvestre en Assam, y los plantadores probaron el té aquí también.",
  "بریتانیا چای خودش را می‌خواست که در امپراتوری خودش کاشته شود. در سال ۱۸۳۵ بریتانیایی‌ها این دامنه را از پادشاهی سیکیم گرفتند. در آسام چای خودرو پیدا شده بود و زمین‌داران این‌جا هم چای را آزمایش کردند."
 ],
 [
  "Around 1850 a British plant hunter, Robert Fortune, secretly carried thousands of tea plants and seeds out of China, and brought Chinese tea workers to teach the planters.",
  "Hacia 1850, un buscador de plantas británico, Robert Fortune, sacó en secreto de China miles de plantas y semillas de té, y trajo a trabajadores chinos del té para enseñar a los plantadores.",
  "حدود ۱۸۵۰ یک گیاه‌جوی بریتانیایی به نام رابرت فورچون، هزاران نهال و تخم چای را پنهانی از چین بیرون برد و کارگران چینی چای را آورد تا به زمین‌داران یاد بدهند."
 ],
 [
  "Wasn’t that stealing?",
  "¿Eso no era robar?",
  "آیا این دزدی نبود؟"
 ],
 [
  "China saw it that way. Its secrets left in crates and in disguise. Empires often took plants and knowledge as well as land.",
  "China lo veía así. Sus secretos salieron en cajas y con disfraces. Los imperios a menudo se llevaban plantas y conocimientos además de tierras.",
  "چین این‌طور فکر می‌کرد. رازهایش در صندوق‌ها و با لباس مبدل بیرون رفت. امپراتوری‌ها اکثراً گیاهان و دانش را هم مثل زمین می‌گرفتند."
 ],
 [
  "Who owned this land before?",
  "¿De quién era esta tierra antes?",
  "این زمین پیش‌تر از کی بود؟"
 ],
 [
  "The kingdom of Sikkim, and the forests belonged to the Lepcha people who lived in them. The forest you see by the stream is what is left.",
  "Del reino de Sikkim, y los bosques eran del pueblo lepcha que vivía en ellos. El bosque que ves junto al arroyo es lo que queda.",
  "از پادشاهی سیکیم بود، و جنگل‌ها از مردم لپچا بود که در آن زندگی می‌کردند. جنگلی که کنار جوی می‌بینی، همان باقی‌مانده است."
 ],
 [
  "The 1850s to 1880s · The plantations",
  "De la década de 1850 a la de 1880 · Las plantaciones",
  "دههٔ ۱۸۵۰ تا ۱۸۸۰ · باغ‌های بزرگ چای"
 ],
 [
  "The British cleared forests and planted tea in long rows, on huge estates owned by companies in London. We call them <b>plantations</b>.",
  "Los británicos talaron bosques y plantaron té en largas filas, en enormes fincas de empresas de Londres. Las llamamos <b>plantaciones</b>.",
  "بریتانیایی‌ها جنگل‌ها را پاک کردند و چای را در ردیف‌های دراز کاشتند، در ملک‌های بزرگی که از شرکت‌های لندن بود. آن‌ها را <b>کشتزارهای بزرگ تجارتی</b> می‌گوییم."
 ],
 [
  "They needed many hands. My grandparents walked here from Nepal for wages. In Assam, recruiters signed workers to contracts so harsh that leaving the garden could mean prison.",
  "Necesitaban muchas manos. Mis abuelos vinieron caminando desde Nepal por un salario. En Assam, los reclutadores hacían firmar a los trabajadores contratos tan duros que dejar el jardín podía significar la cárcel.",
  "دست‌های زیادی لازم داشتند. پدرکلان و مادرکلانم برای معاش پیاده از نیپال آمدند. در آسام، استخدام‌کنندگان کارگران را به قراردادهایی آن‌قدر سخت امضا می‌کردند که ترک باغ می‌توانست به زندان ختم شود."
 ],
 [
  "Is life fair for the workers here?",
  "¿Es justa la vida para los trabajadores de aquí?",
  "آیا زندگی برای کارگران این‌جا عادلانه است؟"
 ],
 [
  "We are paid, and we are free to leave, which is more than some in Assam. But the wages are low, the manager decides everything, and the profit goes to London.",
  "Nos pagan y somos libres de irnos, que es más de lo que tienen algunos en Assam. Pero los salarios son bajos, el gerente lo decide todo y la ganancia va a Londres.",
  "به ما معاش می‌دهند و آزادیم که برویم، که از وضع بعضی‌ها در آسام بهتر است. ولی معاش کم است، مدیر همه‌چیز را تصمیم می‌گیرد و سود به لندن می‌رود."
 ],
 [
  "Where is the tea sold?",
  "¿Dónde se vende el té?",
  "چای کجا فروخته می‌شود؟"
 ],
 [
  "At the great auctions in Calcutta, since 1861, and then in London. Each garden’s chests are listed and sold to the highest bidder.",
  "En las grandes subastas de Calcuta, desde 1861, y luego en Londres. Las cajas de cada jardín se anotan y se venden al mejor postor.",
  "در لیلام‌های بزرگ کلکته از سال ۱۸۶۱، و بعد در لندن. صندوق‌های هر باغ نوشته می‌شوند و به کسی که بیشتر پول بدهد فروخته می‌شوند."
 ],
 [
  "Now the toy train carries our chests down the mountain, and Indian tea fills more British cups every year. Soon Britain will buy more tea from India than from China.",
  "Ahora el tren de juguete lleva nuestras cajas montaña abajo, y el té indio llena cada año más tazas británicas. Pronto Gran Bretaña comprará más té a la India que a China.",
  "حالا قطار بازیچه صندوق‌های ما را از کوه پایین می‌برد، و هر سال چای هند پیاله‌های بیشتری را در بریتانیا پر می‌کند. به زودی بریتانیا از هند بیشتر از چین چای خواهد خرید."
 ],
 [
  "Britain wanted China’s tea, opened China with a war, then grew the tea in its own colony. That is how an empire works: it bends the world’s trade toward itself.",
  "Gran Bretaña quería el té de China, abrió China con una guerra y luego cultivó el té en su propia colonia. Así funciona un imperio: dobla el comercio del mundo hacia sí mismo.",
  "بریتانیا چای چین را می‌خواست، چین را با جنگ باز کرد، بعد چای را در مستعمرهٔ خودش کاشت. امپراتوری همین‌طور کار می‌کند: تجارت جهان را به طرف خودش می‌کشد."
 ],
 [
  "What happened to China after the war?",
  "¿Qué le pasó a China después de la guerra?",
  "بعد از جنگ بر سر چین چه آمد؟"
 ],
 [
  "More wars, more treaties, more foreign ports. Other countries watched closely. Japan, across the sea, decided it would build its own factories and railways so no one could do the same to it.",
  "Más guerras, más tratados, más puertos extranjeros. Otros países miraban con atención. Japón, al otro lado del mar, decidió construir sus propias fábricas y ferrocarriles para que nadie pudiera hacerle lo mismo.",
  "جنگ‌های بیشتر، معاهده‌های بیشتر، بندرهای خارجی بیشتر. کشورهای دیگر دقیق تماشا می‌کردند. جاپان، آن طرف بحر، تصمیم گرفت فابریکه‌ها و خط آهن خودش را بسازد تا کسی نتواند با او همین کار را بکند."
 ],
 [
  "What can I take with me?",
  "¿Qué puedo llevarme?",
  "چه چیزی می‌توانم با خودم ببرم؟"
 ],
 [
  "Take this catalog from the Calcutta auction. Every number in it is a chest of tea, and every chest is the work of people like us.",
  "Llévate este catálogo de la subasta de Calcuta. Cada número es una caja de té, y cada caja es el trabajo de gente como nosotros.",
  "این فهرست لیلام کلکته را ببر. هر شماره در آن یک صندوق چای است، و هر صندوق کار مردمی مثل ماست."
 ],
 [
  "If you are going east, to Japan, look at what they are building there.",
  "Si vas hacia el este, a Japón, mira lo que están construyendo allí.",
  "اگر به شرق، به جاپان می‌روی، ببین آن‌جا چه می‌سازند."
 ],
 [
  "Tea, opium and empire (Unit 4.3)",
  "Té, opio e imperio (Unidad 4.3)",
  "چای، تریاک و امپراتوری (واحد ۴.۳)"
 ],
 [
  "Britain bought huge amounts of tea from China and paid in silver, because China wanted few British goods.",
  "Gran Bretaña compraba enormes cantidades de té a China y pagaba en plata, porque China quería pocos productos británicos.",
  "بریتانیا مقدار بسیار زیادی چای از چین می‌خرید و با نقره پول می‌داد، چون چین کالاهای بریتانیایی کمی می‌خواست."
 ],
 [
  "The East India Company sold <b>opium</b> grown in India to China. When China fought the trade, Britain won the <b>Opium War</b> (1839–1842); China gave up Hong Kong and opened more ports.",
  "La Compañía de las Indias Orientales vendía a China <b>opio</b> cultivado en la India. Cuando China combatió ese comercio, Gran Bretaña ganó la <b>Guerra del Opio</b> (1839–1842); China entregó Hong Kong y abrió más puertos.",
  "کمپنی هند شرقی <b>تریاک</b> کاشته‌شده در هند را به چین می‌فروخت. وقتی چین با این تجارت مبارزه کرد، بریتانیا <b>جنگ تریاک</b> (۱۸۳۹–۱۸۴۲) را برد؛ چین هانگ‌کانگ را داد و بندرهای بیشتری را باز کرد."
 ],
 [
  "Britain then grew its own tea in India, using land taken from local rulers and tea plants taken from China.",
  "Luego Gran Bretaña cultivó su propio té en la India, con tierras tomadas a gobernantes locales y plantas de té sacadas de China.",
  "بعد بریتانیا چای خودش را در هند کاشت، با زمین‌هایی که از حاکمان محلی گرفته بود و نهال‌هایی که از چین برده بود."
 ],
 [
  "Tea grew on <b>plantations</b>: large estates owned by British companies, worked by many laborers for low wages, some on harsh contracts.",
  "El té crecía en <b>plantaciones</b>: grandes fincas de empresas británicas, trabajadas por muchos jornaleros con salarios bajos, algunos con contratos duros.",
  "چای در <b>کشتزارهای بزرگ تجارتی</b> می‌رویید: ملک‌های بزرگ شرکت‌های بریتانیایی که کارگران زیادی با معاش کم در آن کار می‌کردند، بعضی با قراردادهای سخت."
 ],
 [
  "Railways and auctions tied the gardens to world markets. This is <b>imperialism</b>: a strong country bending land, labor and trade toward itself.",
  "Los ferrocarriles y las subastas unieron los jardines a los mercados del mundo. Esto es <b>imperialismo</b>: un país fuerte que dobla tierras, trabajo y comercio a su favor.",
  "خط آهن و لیلام‌ها باغ‌ها را به بازارهای جهان وصل کردند. این <b>امپریالیسم</b> است: کشوری قوی که زمین، کار و تجارت را به نفع خودش می‌کشد."
 ],
 [
  "Britain takes the Darjeeling hills",
  "Gran Bretaña toma las colinas de Darjeeling",
  "بریتانیا تپه‌های دارجلینگ را می‌گیرد"
 ],
 [
  "Opium War begins",
  "Empieza la Guerra del Opio",
  "جنگ تریاک شروع می‌شود"
 ],
 [
  "Treaty of Nanjing: Hong Kong to Britain",
  "Tratado de Nankín: Hong Kong para Gran Bretaña",
  "معاهدهٔ نانجینگ: هانگ‌کانگ به بریتانیا"
 ],
 [
  "Darjeeling tea plantations",
  "Plantaciones de té de Darjeeling",
  "کشتزارهای چای دارجلینگ"
 ],
 [
  "Calcutta tea auctions",
  "Subastas de té de Calcuta",
  "لیلام‌های چای کلکته"
 ],
 [
  "Darjeeling railway opens",
  "Se abre el ferrocarril de Darjeeling",
  "خط آهن دارجلینگ باز می‌شود"
 ],
 [
  "a large estate growing one cash crop for sale, with many laborers",
  "una gran finca que cultiva un solo producto para vender, con muchos jornaleros",
  "ملکی بزرگ که یک محصول را برای فروش می‌کارد، با کارگران زیاد"
 ],
 [
  "a crop grown to sell, like tea or cotton",
  "un cultivo para vender, como el té o el algodón",
  "محصولی که برای فروش کاشته می‌شود، مثل چای یا پنبه"
 ],
 [
  "Opium War",
  "Guerra del Opio",
  "جنگ تریاک"
 ],
 [
  "Britain’s war with China (1839–1842) over the opium trade",
  "la guerra de Gran Bretaña con China (1839–1842) por el comercio del opio",
  "جنگ بریتانیا با چین (۱۸۳۹–۱۸۴۲) بر سر تجارت تریاک"
 ],
 [
  "Treaty port",
  "Puerto de tratado",
  "بندر معاهده‌ای"
 ],
 [
  "a Chinese port forced open to foreign trade by treaty",
  "un puerto chino abierto a la fuerza al comercio extranjero por un tratado",
  "بندری در چین که با معاهده به زور برای تجارت خارجی باز شد"
 ],
 [
  "Migrant labor",
  "Trabajo migrante",
  "کار مهاجر"
 ],
 [
  "workers who move far from home for wages",
  "trabajadores que se van lejos de casa por un salario",
  "کارگرانی که برای معاش از خانه دور می‌روند"
 ],
 [
  "a strong nation controlling other lands, people and trade",
  "una nación fuerte que controla otras tierras, pueblos y comercio",
  "کشوری قوی که سرزمین‌ها، مردم و تجارت دیگران را کنترول می‌کند"
 ],
 [
  "Why did Britain want to grow its own tea in India?",
  "¿Por qué quería Gran Bretaña cultivar su propio té en la India?",
  "چرا بریتانیا می‌خواست چای خودش را در هند بکارد؟"
 ],
 [
  "To stop depending on China and paying it silver",
  "Para dejar de depender de China y de pagarle en plata",
  "تا دیگر به چین وابسته نباشد و به آن نقره ندهد"
 ],
 [
  "Because tea would not grow anywhere in China",
  "Porque el té no crecía en ninguna parte de China",
  "چون چای در هیچ جای چین نمی‌رویید"
 ],
 [
  "Because India asked Britain to plant tea",
  "Porque la India le pidió a Gran Bretaña que plantara té",
  "چون هند از بریتانیا خواست چای بکارد"
 ],
 [
  "Britain paid China huge amounts of silver for tea. Growing tea in its own colony kept the profit inside the empire.",
  "Gran Bretaña pagaba a China enormes cantidades de plata por el té. Cultivarlo en su propia colonia mantenía la ganancia dentro del imperio.",
  "بریتانیا برای چای نقرهٔ بسیار زیادی به چین می‌داد. کاشتن چای در مستعمرهٔ خودش سود را در داخل امپراتوری نگه می‌داشت."
 ],
 [
  "What was the Opium War about?",
  "¿De qué trató la Guerra del Opio?",
  "جنگ تریاک دربارهٔ چه بود؟"
 ],
 [
  "China invading Britain",
  "China invadiendo Gran Bretaña",
  "حملهٔ چین بر بریتانیا"
 ],
 [
  "Britain forcing China to keep its markets open, including to opium from India",
  "Gran Bretaña obligando a China a mantener abiertos sus mercados, también al opio de la India",
  "بریتانیا که چین را مجبور کرد بازارهایش را باز نگه دارد، حتی برای تریاک هند"
 ],
 [
  "Who would own the Darjeeling railway",
  "Quién sería dueño del ferrocarril de Darjeeling",
  "این‌که چه کسی صاحب خط آهن دارجلینگ شود"
 ],
 [
  "China tried to stop the opium trade. Britain went to war and won, and China had to open ports and give up Hong Kong.",
  "China intentó frenar el comercio del opio. Gran Bretaña fue a la guerra y ganó, y China tuvo que abrir puertos y entregar Hong Kong.",
  "چین کوشید تجارت تریاک را متوقف کند. بریتانیا جنگید و برد، و چین مجبور شد بندرها را باز کند و هانگ‌کانگ را بدهد."
 ],
 [
  "What is a plantation?",
  "¿Qué es una plantación?",
  "کشتزار بزرگ تجارتی چیست؟"
 ],
 [
  "A small family vegetable garden",
  "Un pequeño huerto familiar",
  "یک باغچهٔ کوچک سبزی خانوادگی"
 ],
 [
  "A city market",
  "Un mercado de la ciudad",
  "یک بازار شهر"
 ],
 [
  "A large estate growing one cash crop, worked by many laborers",
  "Una gran finca que cultiva un solo producto, trabajada por muchos jornaleros",
  "یک ملک بزرگ که یک محصول را می‌کارد و کارگران زیادی در آن کار می‌کنند"
 ],
 [
  "Plantations grew one crop for sale, like tea, and needed many workers.",
  "Las plantaciones cultivaban un solo producto para vender, como el té, y necesitaban muchos trabajadores.",
  "کشتزارهای بزرگ یک محصول را برای فروش می‌کاشتند، مثل چای، و به کارگران زیادی نیاز داشتند."
 ],
 [
  "Who did most of the work on the tea plantations?",
  "¿Quién hacía la mayor parte del trabajo en las plantaciones de té?",
  "بیشتر کار باغ‌های چای را چه کسی می‌کرد؟"
 ],
 [
  "Laborers, many of them migrants on low wages",
  "Jornaleros, muchos de ellos migrantes con salarios bajos",
  "کارگران، که بسیاری‌شان مهاجرانی با معاش کم بودند"
 ],
 [
  "British soldiers",
  "Soldados británicos",
  "عسکرهای بریتانیایی"
 ],
 [
  "The planters themselves",
  "Los propios plantadores",
  "خود زمین‌داران"
 ],
 [
  "Workers, many from Nepal or recruited from other parts of India, did the picking and processing. In Assam, many were bound by harsh contracts.",
  "Los trabajadores, muchos de Nepal o reclutados en otras partes de la India, recogían y procesaban el té. En Assam, muchos estaban atados por contratos duros.",
  "کارگران، که بسیاری از نیپال یا از جاهای دیگر هند استخدام شده بودند، چای را می‌چیدند و آماده می‌کردند. در آسام بسیاری با قراردادهای سخت بسته بودند."
 ],
 [
  "How did the tea get from the garden to buyers overseas?",
  "¿Cómo llegaba el té del jardín a los compradores del extranjero?",
  "چای از باغ چطور به خریداران خارجی می‌رسید؟"
 ],
 [
  "Fresh leaves were carried straight onto ships",
  "Las hojas frescas se llevaban directamente a los barcos",
  "برگ‌های تازه مستقیم به کشتی‌ها برده می‌شدند"
 ],
 [
  "It was processed, packed, sent by train to a port, then shipped",
  "Se procesaba, se empacaba, se enviaba en tren a un puerto y luego en barco",
  "آماده و بسته‌بندی می‌شد، با قطار به بندر می‌رفت و بعد با کشتی"
 ],
 [
  "Buyers came up the mountain to pick it",
  "Los compradores subían a la montaña a recogerlo",
  "خریداران به کوه می‌آمدند تا آن را بچینند"
 ],
 [
  "The leaves were processed and packed, the railway carried them to the plains and a port, and ships took the chests overseas.",
  "Las hojas se procesaban y empacaban, el tren las llevaba a las llanuras y a un puerto, y los barcos llevaban las cajas al extranjero.",
  "برگ‌ها آماده و بسته‌بندی می‌شدند، قطار آن‌ها را به دشت و بندر می‌برد و کشتی‌ها صندوق‌ها را به خارج می‌بردند."
 ],
 [
  "<h3>Rewards</h3><p>📄 <b>Journal page:</b> Tea, opium and empire<br>📒 <b>Item:</b> Tea auction catalog (word: <b>plantation</b>). It opens the path to Tokyo on the world map.<br>🌱 A new sprout grows in the terrarium back home.</p>",
  "<h3>Recompensas</h3><p>📄 <b>Página del diario:</b> Té, opio e imperio<br>📒 <b>Objeto:</b> Catálogo de subasta de té (palabra: <b>plantación</b>). Abre el camino a Tokio en el mapa del mundo.<br>🌱 Nace un brote en el terrario de casa.</p>",
  "<h3>پاداش‌ها</h3><p>📄 <b>صفحهٔ یادداشت:</b> چای، تریاک و امپراتوری<br>📒 <b>وسیله:</b> فهرست لیلام چای (واژه: <b>کشتزار بزرگ تجارتی</b>). راه توکیو را روی نقشهٔ جهان باز می‌کند.<br>🌱 در باغچهٔ شیشه‌ای خانه جوانهٔ تازه‌ای می‌روید.</p>"
 ],
 [
  "Tea, opium and empire",
  "Té, opio e imperio",
  "چای، تریاک و امپراتوری"
 ],
 [
  "Go well, Davis. The road east leads to Japan.",
  "Ve con bien, Davis. El camino del este lleva a Japón.",
  "به سلامت برو، دیویس. راه شرق به جاپان می‌رسد."
 ],
 [
  "🗻 A new path is open: Tea Hills to Tokyo.",
  "🗻 Se abre un nuevo camino: de las Colinas del té a Tokio.",
  "🗻 راه نو باز شد: تپه‌های چای تا توکیو."
 ],
 [
  "Finish the Tea Hills to open the road to Japan.",
  "Termina las Colinas del té para abrir el camino a Japón.",
  "کار تپه‌های چای را تمام کن تا راه جاپان باز شود."
 ],
 [
  "Japan modernized quickly after 1868 (the Meiji Restoration) so that it would not be colonized like China and India.",
  "Japón se modernizó rápido después de 1868 (la Restauración Meiji) para no ser colonizado como China y la India.",
  "جاپان بعد از ۱۸۶۸ (احیای میجی) به سرعت نوسازی شد تا مثل چین و هند مستعمره نشود."
 ],
 [
  "Mira is picking on the terraces, beside the path up the middle.",
  "Mira está recogiendo en las terrazas, junto al camino del centro.",
  "میرا روی پله‌های کشت، کنار راه وسط، چای می‌چیند."
 ],
 [
  "Walk up the middle path to Mira and press E, or click her. She will give you the tea leaves.",
  "Sube por el camino del centro hasta Mira y pulsa E, o haz clic en ella. Te dará las hojas de té.",
  "از راه وسط تا پیش میرا بالا برو و E را فشار بده، یا روی او کلیک کن. او برگ‌های چای را به تو می‌دهد."
 ],
 [
  "The station is at the bottom right of the garden.",
  "La estación está abajo a la derecha del jardín.",
  "ایستگاه در پایین سمت راست باغ است."
 ],
 [
  "Walk through the station door, then talk to Raman on the right.",
  "Entra por la puerta de la estación y habla con Raman, a la derecha.",
  "از دروازهٔ ایستگاه داخل شو و با رامان در سمت راست گپ بزن."
 ],
 [
  "The packing shed is in the center of the station scene.",
  "El cobertizo de empaque está en el centro de la escena de la estación.",
  "انبار بسته‌بندی در وسط صحنهٔ ایستگاه است."
 ],
 [
  "Mira will want to know where her tea is going.",
  "Mira querrá saber adónde va su té.",
  "میرا می‌خواهد بداند چایش به کجا می‌رود."
 ],
 [
  "Go back up the middle path to the terraces.",
  "Vuelve a subir por el camino del centro hasta las terrazas.",
  "دوباره از راه وسط تا پله‌های کشت بالا برو."
 ],
 [
  "Walk to Mira and talk to her. She will tell you her story.",
  "Camina hasta Mira y habla con ella. Te contará su historia.",
  "پیش میرا برو و با او گپ بزن. قصه‌اش را برایت می‌گوید."
 ],
 [
  "The exit is at the left end of the road.",
  "La salida está en el extremo izquierdo del camino.",
  "راه خروج در آخر سمت چپ سرک است."
 ],
 [
  "Walk off the left edge of the road, then pick Tokyo on the world map.",
  "Sal por el borde izquierdo del camino y elige Tokio en el mapa del mundo.",
  "از لبهٔ چپ سرک بیرون برو و توکیو را روی نقشهٔ جهان انتخاب کن."
 ],
 [
  "Tea garden",
  "Jardín de té",
  "باغ چای"
 ],
 [
  "Tea station",
  "Estación del té",
  "ایستگاه چای"
 ],
 [
  "Tea packed",
  "Té empacado",
  "چای بسته‌بندی شد"
 ],
 [
  "A new journal page connects cash crops, railways and imperial trade. Go back up the garden and tell Mira where her tea is going.",
  "Una nueva página del diario une los cultivos comerciales, los ferrocarriles y el comercio imperial. Vuelve al jardín y cuéntale a Mira adónde va su té.",
  "یک صفحهٔ نو در یادداشت، محصولات تجارتی، خط آهن و تجارت امپراتوری را به هم وصل می‌کند. به باغ برگرد و به میرا بگو چایش به کجا می‌رود."
 ],
 [
  "🗻 Tokyo, Japan",
  "🗻 Tokio, Japón",
  "🗻 توکیو، جاپان"
 ],
 [
  "Japan watched China lose the Opium War and sign treaties it did not want. After American warships arrived in 1853, Japan’s leaders chose a different path.",
  "Japón vio a China perder la Guerra del Opio y firmar tratados que no quería. Después de que llegaran barcos de guerra estadounidenses en 1853, los líderes de Japón eligieron otro camino.",
  "جاپان دید که چین جنگ تریاک را باخت و معاهده‌هایی را امضا کرد که نمی‌خواست. بعد از رسیدن کشتی‌های جنگی امریکا در ۱۸۵۳، رهبران جاپان راه دیگری را انتخاب کردند."
 ],
 [
  "From 1868, in the <b>Meiji Restoration</b>, Japan built railways, factories, schools and a modern army, copying ideas from Europe and the United States so that no empire could take it over.",
  "Desde 1868, en la <b>Restauración Meiji</b>, Japón construyó ferrocarriles, fábricas, escuelas y un ejército moderno, copiando ideas de Europa y Estados Unidos para que ningún imperio pudiera dominarlo.",
  "از ۱۸۶۸، در <b>احیای میجی</b>، جاپان خط آهن، فابریکه، مکتب و اردوی مدرن ساخت و از اروپا و امریکا ایده گرفت تا هیچ امپراتوری نتواند آن را بگیرد."
 ],
 [
  "Tokyo is a later slice: industrialization and nationalism in Japan.",
  "Tokio es una parte posterior: la industrialización y el nacionalismo en Japón.",
  "توکیو بخش بعدی است: صنعتی شدن و ملی‌گرایی در جاپان."
 ],
 [
  "Dawa",
  "Dawa",
  "داوا"
 ],
 [
  "Tokyo",
  "Tokio",
  "توکیو"
 ],
 [
  "Mira flashback",
  "Recuerdo de Mira",
  "خاطرهٔ میرا"
 ]
];
  rows.forEach(([en, es, fa]) => { if (!window.DAVIS_TEXT[en]) window.DAVIS_TEXT[en] = { en, es, fa }; });
  // engine labels the runtime guard found without Spanish/Dari text
  [['Press P to show the picture slot names', 'Pulsa P para ver los nombres de las imágenes', 'برای دیدن نام جای تصویرها P را فشار بده'],
   ['Show what you can click', 'Mostrar lo que puedes pulsar', 'نشان بده روی چه چیزهایی می‌شود کلیک کرد'],
   ['Arrow keys or click a dot to travel · Enter to go in', 'Flechas o pulsa un punto para viajar · Enter para entrar', 'با کلیدهای جهت یا کلیک روی یک نقطه سفر کن · برای داخل شدن Enter']
  ].forEach(([en, es, fa]) => { if (!window.DAVIS_TEXT[en]) window.DAVIS_TEXT[en] = { en, es, fa }; });
})();
