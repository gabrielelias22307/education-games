/* Shared interface translations live with the lesson content. */
(function () {
const rows = [
['That item does not help with this trade. Try a different person or object.','Ese objeto no sirve para este intercambio. Prueba otra persona u otro objeto.','این وسیله به این معامله کمک نمی‌کند. شخص یا چیز دیگری را امتحان کن.'],
['World map · Unit 4: Industry, Nations and Empires','Mapa del mundo · Unidad 4: Industria, naciones e imperios','نقشهٔ جهان · واحد ۴: صنعت، ملت‌ها و امپراتوری‌ها'],
['Delhi is done.','Delhi está terminada.','کار دهلی تمام شد.'],
['How to play','Cómo jugar','طرز بازی'],
['Unit 4 · Industry, Nations and Empires','Unidad 4 · Industria, naciones e imperios','واحد ۴ · صنعت، ملت‌ها و امپراتوری‌ها'],
['Click the floor to walk. Arrow keys work too.','Haz clic en el piso para caminar. También puedes usar las flechas.','برای راه رفتن روی زمین کلیک کن. کلیدهای جهت هم کار می‌کنند.'],
['Click a person to talk.','Haz clic en una persona para hablar.','برای گپ زدن روی یک نفر کلیک کن.'],
['Click a thing to look at it or use it.','Haz clic en una cosa para mirarla o usarla.','برای دیدن یا استفاده کردن از یک چیز، روی آن کلیک کن.'],
['Press Space to swing your bag at pests.','Presiona Espacio para espantar a los animales con tu bolso.','برای راندن حیوانات مزاحم با بکس، Space را بزن.'],
['Press H for a hint. Press J for your journal.','Presiona H para una pista. Presiona J para tu diario.','برای راهنمایی H را بزن. برای دفترچه J را بزن.'],
['Davis and the Empire Roads','Davis y los caminos del imperio','دیویس و راه‌های امپراتوری'],
['Unit 4 · Industry, Nations and Empires · six places to explore','Unidad 4 · Industria, naciones e imperios · seis lugares para explorar','واحد ۴ · صنعت، ملت‌ها و امپراتوری‌ها · شش جا برای گشت‌وگذار'],
['The terrarium on Davis’s desk is glowing again. This time it opens a map of the whole world in 1886, and a road to Delhi, the heart of Britain’s empire in India.','El terrario de Davis vuelve a brillar. Esta vez abre un mapa del mundo en 1886 y una ruta a Delhi, en la India bajo dominio británico.','باغچهٔ شیشه‌ای روی میز دیویس باز می‌درخشد. این بار نقشهٔ جهان در ۱۸۸۶ و راهی به دهلی در هند زیر حاکمیت بریتانیا باز می‌کند.'],
['Arrow keys or WASD walk · E or Enter talks · Space swings the satchel · or just click','Flechas o WASD: caminar · E o Enter: hablar · Espacio: mover el bolso · o pulsa en la escena','کلیدهای جهت یا WASD: راه رفتن · E یا Enter: گپ زدن · Space: تاب دادن بکس · یا کلیک کن'],
['L look · H hint · J journal · Esc menu · P shows the picture slot names','L mirar · H pista · J diario · Esc menú · P nombres de imágenes','L نگاه · H راهنمایی · J یادداشت · Esc فهرست · P نام تصویرها'],
['Loading pictures…','Cargando imágenes…','تصویرها بار می‌شوند…'],
['All pictures loaded.','Todas las imágenes listas.','همهٔ تصویرها بار شدند.'],
['Start ▶','Empezar ▶','آغاز ▶'],['Continue ▶','Continuar ▶','ادامه ▶'],
['Arrow keys or WASD walk. E or Enter talks. Space swings the satchel. L looks, H gives a hint, J opens the journal.','Flechas o WASD: caminar. E o Enter: hablar. Espacio: mover el bolso. L: mirar. H: pista. J: diario.','کلیدهای جهت یا WASD برای راه رفتن. E یا Enter برای گپ. Space برای تاب دادن بکس. L نگاه، H راهنمایی و J یادداشت.'],
['Your satchel is empty.','Tu bolso está vacío.','بکس تو خالی است.'],['Using:','Usando:','استفاده از:'],
['click who or what to use it on','pulsa sobre quien o donde quieras usarlo','روی کسی یا چیزی که می‌خواهی کلیک کن'],
['You got:','Has conseguido:','به دست آوردی:'],['new word:','palabra nueva:','واژهٔ تازه:'],['Word:','Palabra:','واژه:'],
['click or press Enter','pulsa o presiona Enter','کلیک کن یا Enter را بزن'],
['Look','Mirar','نگاه'],['Swing','Espantar','تاب بده'],['Hint','Pista','راهنمایی'],['Show','Mostrar','نشان بده'],['Journal','Diario','یادداشت'],['Menu','Menú','فهرست'],
['Davis’s journal','Diario de Davis','یادداشت‌های دیویس'],['Words of the era','Palabras de la época','واژه‌های دوره'],['Notes','Notas','نکته‌ها'],
['Items you find carry the words of the era. None yet.','Los objetos enseñan palabras de la época. Todavía no hay.','وسایلی که پیدا می‌کنی واژه‌های دوره را دارند. هنوز چیزی نیست.'],
['Finish a storyteller’s flashback to add a page.','Termina una historia para añadir una página.','خاطرهٔ یک قصه‌گو را تمام کن تا صفحه‌ای افزوده شود.'],
['Nothing yet.','Todavía nada.','هنوز چیزی نیست.'],['Music and sound:','Música y sonido:','موسیقی و صدا:'],
['Picture slot names (P):','Nombres de imágenes (P):','نام تصویرها (P):'],['on','activado','روشن'],['off','desactivado','خاموش'],['shown','visibles','نمایان'],['hidden','ocultos','پنهان'],
['Teacher: jump to a part','Docente: ir a una parte','معلم: رفتن به یک بخش'],['Standard text','Texto normal','خط عادی'],['Larger text','Texto grande','خط بزرگ‌تر'],
['Hide touch controls','Ocultar controles táctiles','پنهان کردن دکمه‌های لمسی'],['Show touch controls','Mostrar controles táctiles','نشان دادن دکمه‌های لمسی'],
['Sound off','Desactivar sonido','صدا خاموش'],['Sound on','Activar sonido','صدا روشن'],['Hide slot names','Ocultar nombres de imágenes','پنهان کردن نام تصویرها'],['Show slot names','Mostrar nombres de imágenes','نشان دادن نام تصویرها'],
['Flashback','Historia','خاطره'],['Start over?','¿Empezar de nuevo?','از نو آغاز شود؟'],['Start over','Empezar de nuevo','آغاز دوباره'],
['This clears everything saved in this browser.','Esto borra el progreso guardado en este navegador.','تمام پیشرفت ذخیره‌شده در این مرورگر پاک می‌شود.'],
['Yes, start over','Sí, empezar de nuevo','بله، از نو آغاز کن'],['No','No','نه'],['Close','Cerrar','بستن'],
['Export my work','Exportar mi trabajo','بیرون‌بردن کار من'],['Copy this record into your Canvas submission, or download it as a text file.','Copia este registro en tu entrega de Canvas o descárgalo como archivo de texto.','این گزارش را در تکلیف Canvas کاپی کن یا به شکل فایل متنی بگیر.'],
['Copy','Copiar','کاپی'],['Download .txt','Descargar .txt','گرفتن فایل .txt'],['Copied. Paste it into your assignment.','Copiado. Pégalo en tu tarea.','کاپی شد. در تکلیفت بچسپان.'],
['Text selected. Press Ctrl+C (or Command+C) to copy.','Texto seleccionado. Pulsa Ctrl+C (o Command+C) para copiar.','متن انتخاب شد. برای کاپی Ctrl+C یا Command+C را بزن.'],
['Davis · Unit 4.3: Imperialism in India','Davis · Unidad 4.3: Imperialismo en India','دیویس · واحد ۴.۳: امپریالیسم در هند'],
['Quick check:','Comprobación:','بررسی کوتاه:'],['Not completed yet.','Todavía sin completar.','هنوز تمام نشده است.'],
['correct on the first try; all questions corrected to complete.','correctas al primer intento; todas corregidas para terminar.','پاسخ درست در بار اول؛ برای پایان همهٔ پاسخ‌ها اصلاح شدند.'],
['Best first-try score:','Mejor resultado al primer intento:','بهترین نمرهٔ بار اول:'],['Questions I asked Davis to ask:','Preguntas que elegí para Davis:','پرسش‌هایی که خواستم دیویس بپرسد:'],
['None recorded yet.','Todavía ninguna registrada.','هنوز چیزی ثبت نشده است.'],['Journal:','Diario:','یادداشت:'],
['Talk / Enter','Hablar / Entrar','گپ / ورود'],['Walk up','Caminar arriba','رفتن به بالا'],['Walk down','Caminar abajo','رفتن به پایین'],['Walk left','Caminar a la izquierda','رفتن به چپ'],['Walk right','Caminar a la derecha','رفتن به راست'],
['Read this text aloud','Leer este texto en voz alta','خواندن این متن با صدا'],['Read','Leer','بخوان'],['Read-aloud is unavailable in this browser.','La lectura en voz alta no está disponible en este navegador.','خواندن با صدا در این مرورگر در دسترس نیست.'],
['Student work record','Registro del trabajo','گزارش کار شاگرد'],['Dismiss item card','Cerrar ficha del objeto','بستن کارت وسیله'],
['Try approaching from the path.','Intenta acercarte desde el camino.','از راه جاده نزدیک شو.'],['No open path there yet.','Todavía no hay ruta abierta.','هنوز راه بازی به آن‌جا نیست.'],
['What does Davis say?','¿Qué dice Davis?','دیویس چه می‌گوید؟'],['Ask more, or go on with the story.','Pregunta más o continúa la historia.','بیشتر بپرس یا قصه را ادامه بده.'],
['Go on ▶','Continuar ▶','ادامه بده ▶'],['Finish the story ▶','Terminar la historia ▶','قصه را تمام کن ▶'],
['What happened','Qué sucedió','چه رخ داد'],['Dates','Fechas','تاریخ‌ها'],['Words','Palabras','واژه‌ها'],['Quick check ▶','Comprobación ▶','بررسی کوتاه ▶'],['Quick check','Comprobación','بررسی کوتاه'],
['Question','Pregunta','پرسش'],['Get each one right to finish. A wrong answer comes back at the end.','Responde todas bien para terminar. Las incorrectas vuelven al final.','برای پایان به همه درست جواب بده. پرسش نادرست در آخر دوباره می‌آید.'],
['Right.','Correcto.','درست است.'],['Not quite.','No exactamente.','هنوز درست نیست.'],['Next ▶','Siguiente ▶','بعدی ▶'],
['Story complete','Historia completada','قصه تمام شد'],['You got','Acertaste','به دست آوردی'],['of','de','از'],['right on the first try.','al primer intento.','پاسخ درست در بار اول.'],['Back to','Volver a','برگشت به'],['the map','el mapa','نقشه'],
['Teacher','Profesora','معلم'],['Ms. Coughlin','Profesora Coughlin','خانم کافلین'],['Terrarium','Terrario','باغچهٔ شیشه‌ای'],['Europe','Europa','اروپا'],['Africa','África','افریقا'],['Asia','Asia','آسیا'],
['Alexandria','Alexandria','الکساندریا'],['Delhi','Delhi','دهلی'],['Bazaar','Bazar','بازار'],['Platform','Andén','سکو'],['Sushila','Sushila','سوشیلا'],['Davis','Davis','دیویس'],['Arjun','Arjun','ارجون'],['Jaylen','Jaylen','جیلن'],['Berlin','Berlín','برلین'],['Tokyo','Tokio','توکیو'],
['Export','Exportación','صادرات'],['Raj','Raj','راج'],['Railroad','Ferrocarril','راه‌آهن'],['Imperialism','Imperialismo','امپریالیسم'],['Colony','Colonia','مستعمره'],['Sepoy','Cipayo','سپاهی'],['Nationalism','Nacionalismo','ملی‌گرایی'],
['Whiteboard','Pizarra','تخته'],['Windows','Ventanas','کلکین‌ها'],['Haveli','Haveli','حویلی بزرگ'],['Handloom','Telar manual','دستگاه بافندگی دستی'],['Fruit','Fruta','میوه'],['Spices','Especias','ادویه'],['Well','Pozo','چاه'],
['Port Said, Egypt','Port Said, Egipto','پورت سعید، مصر'],['Suez Canal','Canal de Suez','کانال سویز'],
['This harbor sits at the north end of the','Este puerto está en el extremo norte del','این بندر در انتهای شمالی'],
['which opened in','que se abrió en','قرار دارد که در این سال باز شد:'],
['Ships from Britain no longer had to sail all the way around Africa to reach India. The trip got weeks shorter, and Britain guarded the canal closely as its road to India.','Los barcos británicos ya no tenían que rodear África para llegar a India. El viaje se acortó semanas y Gran Bretaña protegía el canal como su ruta a India.','کشتی‌های بریتانیا برای رسیدن به هند دیگر مجبور نبودند دور افریقا بگردند. سفر چند هفته کوتاه‌تر شد و بریتانیا کانال را به‌عنوان راه خود به هند به‌شدت نگهبانی می‌کرد.'],
['In the full game this harbor is the warp that links Europe, Africa and Asia.','En el juego completo este puerto conecta Europa, África y Asia.','در بازی کامل این بندر اروپا، افریقا و آسیا را به هم وصل می‌کند.'],
['The train climbs into the hills where tea gardens grow a','El tren sube a las colinas, donde los jardines de té producen un','قطار به تپه‌ها بالا می‌رود؛ جایی که باغ‌های چای این محصول را می‌رویانند:'],
['cash crop','cultivo comercial','کشت تجارتی'],['for British cups.','para las tazas británicas.','برای پیاله‌های بریتانیایی.'],
['This is where the next landmark adventure (the tea station) will go. It is not built in this first slice.','Aquí estará la siguiente aventura: la estación de té. Aún no está construida en esta primera parte.','ماجرای بعدی، ایستگاه چای، این‌جا خواهد بود. در این نخستین بخش هنوز ساخته نشده است.'],
['All aboard','Todos a bordo','همه سوار شوند'],
['India’s first passenger train ran in','El primer tren de pasajeros de India circuló en','نخستین قطار مسافربری هند در این سال حرکت کرد:'],
['near Bombay. By the 1880s, thousands of miles of track tied the country together, and tied its farms and mines to British factories and ports.','cerca de Bombay. En la década de 1880, miles de kilómetros de vías conectaban el país y sus campos y minas con fábricas y puertos británicos.','نزدیک بمبئی. تا دههٔ ۱۸۸۰، هزاران میل خط آهن کشور را به هم و کشتزارها و معدن‌هایش را به کارخانه‌ها و بندرهای بریتانیا وصل می‌کرد.'],
['The whistle blows. The train pulls out toward the hills in the north-east.','Suena el silbato. El tren parte hacia las colinas del noreste.','سوت به صدا می‌آید. قطار به‌سوی تپه‌های شمال‌شرق حرکت می‌کند.'],
['talk to','hablar con','گپ با'],['Use','Usar','استفاده از'],['on','en','روی'],['Look at','Mirar','نگاه به'],
['I don’t think the','No creo que','فکر نمی‌کنم'],['does anything with the','sirva con','با این چیزی انجام دهد:'],
['pictures made · the rest are marked placeholders','imágenes listas; las demás son provisionales','تصویر آماده است؛ بقیه جای‌نگهدار هستند'],
['Placeholder art:','Imágenes provisionales:','تصویرهای موقت:'],['pictures still to make · P shows slot names','imágenes pendientes · P muestra nombres','تصویر هنوز ساخته نشده · P نام‌ها را نشان می‌دهد']
];
rows.forEach(([en,es,fa]) => { if (!window.DAVIS_TEXT[en]) window.DAVIS_TEXT[en]={en,es,fa}; });
})();

Object.assign(window.DAVIS_TEXT, {
  'What would you like to interact with?': {en:'What would you like to interact with?',es:'¿Con qué quieres interactuar?',fa:'می‌خواهی با چه کسی یا چه چیزی کار کنی؟'},
  'That item does not help here. Your item is still in your satchel.': {en:'That item does not help here. Your item is still in your satchel.',es:'Ese objeto no sirve aquí. Sigue en tu bolso.',fa:'این وسیله این‌جا به کار نمی‌آید. وسیله‌ات هنوز در بکس است.'}
});

Object.assign(window.DAVIS_TEXT, {
'Arrows or click: travel · Tab: choose a place · Enter: travel or enter':{en:'Arrows or click: travel · Tab: choose a place · Enter: travel or enter',es:'Flechas o clic: viajar · Tab: elegir lugar · Enter: viajar o entrar',fa:'کلیدهای جهت یا کلیک: سفر · Tab: انتخاب جا · Enter: سفر یا ورود'}
});

Object.assign(window.DAVIS_TEXT, {
'Tea and opium link India, China and Britain; railways carry crops toward overseas markets.':{en:'Tea and opium link India, China and Britain; railways carry crops toward overseas markets.',es:'El té y el opio vinculan India, China y Gran Bretaña; el tren lleva las cosechas hacia mercados de ultramar.',fa:'چای و تریاک هند، چین و بریتانیا را پیوند می‌دهند؛ راه‌آهن محصولات را به‌سوی بازارهای خارجی می‌برد.'},
'Manchester’s mills need cotton and distant markets; Indian weavers face competing factory cloth.':{en:'Manchester’s mills need cotton and distant markets; Indian weavers face competing factory cloth.',es:'Las fábricas de Manchester necesitan algodón y mercados lejanos; los tejedores indios compiten con su tela.',fa:'کارخانه‌های منچستر به پنبه و بازارهای دور نیاز دارند؛ بافندگان هند با پارچهٔ کارخانه‌ای رقابت می‌کنند.'},
'India’s weavers face competition from British factory cloth. The same trade connects distant lives.':{en:'India’s weavers face competition from British factory cloth. The same trade connects distant lives.',es:'Los tejedores indios compiten con la tela británica. Ese comercio conecta vidas lejanas.',fa:'بافندگان هند با پارچهٔ کارخانه‌های بریتانیا رقابت می‌کنند. همین تجارت زندگی‌های دور را به هم پیوند می‌دهد.'}
});

Object.assign(window.DAVIS_TEXT, {
'No voice for this language is available on this device. You can keep reading the text.': {en:'No voice for this language is available on this device. You can keep reading the text.',es:'No hay una voz para este idioma en este dispositivo. Puedes seguir leyendo el texto.',fa:'برای زبان انتخاب‌شده در این دستگاه صدا موجود نیست. متن را می‌توانی بخوانی.'}
});

Object.assign(window.DAVIS_TEXT, {'Movement controls':{en:'Movement controls',es:'Controles de movimiento',fa:'کنترول‌های حرکت'}});
