/* Optional walk-in history visits. Fictional rooms; historical sources in ENGLAND-ROOMS.md.
   Visits never award or consume delivery-quest items. */
(function () {
  const G=window.G, S=G.S;
  window.DAVIS_TEXT=window.DAVIS_TEXT || {};
  const t=(en,es,fa)=>{window.DAVIS_TEXT[en]={en,es,fa};return en;};
  t('E · enter ','E · entrar ','E · وارد شدن ');
  const exit=t('Return to Manchester','Volver a Manchester','بازگشت به منچستر');
  const replay=t('Watch the room story again','Ver otra vez la historia de la sala','داستان اتاق را دوباره ببینید');
  const first=t('Watch the room story','Ver la historia de la sala','داستان اتاق را ببینید');
  const sign=id=>S.f[id]||S.f['roomSeen_'+id]?replay:first;
  const goal=t('Explore the room, watch its story, then return through the doorway.','Explora la sala, mira su historia y vuelve por la puerta.','اتاق را بگردید، داستانش را ببینید و از دروازه برگردید.');
  const why=t('Think about the evidence in this room.','Piensa en las pruebas de esta sala.','به شواهد این اتاق فکر کنید.');
  const rows=[
    ['chapel',t('Chapel schoolroom','Escuela de la capilla','صنف درسی کلیسا'),'chapel',[240,500],
      t('Some children learned to read in Sunday schools. Schooling competed with the hours families needed children to earn wages.','Algunos niños aprendían a leer en escuelas dominicales. La escuela competía con las horas de trabajo que las familias necesitaban.','بعضی کودکان در مکتب‌های یکشنبه خواندن می‌آموختند. خانواده‌ها به مزد کودکان نیاز داشتند و کار وقت درس را می‌گرفت.'),
      t('The 1833 Factory Act required two hours of schooling each day for children covered by its education rules. A law still needed people to enforce it.','La Ley de Fábricas de 1833 exigía dos horas diarias de escuela para los niños sujetos a sus normas educativas. Hacía falta vigilar su cumplimiento.','قانون فابریکه‌های ۱۸۳۳ برای کودکان مشمول مقررات آموزشی آن، روزانه دو ساعت درس مقرر کرد. اجرای قانون به نظارت نیاز داشت.'),
      t('Why might a child miss lessons?','¿Por qué podía faltar un niño a clase?','چرا ممکن بود یک کودک از درس باز بماند؟'),
      t('The family needed the child’s wages.','La familia necesitaba su salario.','خانواده به مزد کودک نیاز داشت.'),
      t('Every child owned a factory.','Todos los niños tenían una fábrica.','هر کودک صاحب فابریکه بود.'),
      t('Schooling and work could compete for children’s time.','La escuela y el trabajo podían competir por el tiempo de los niños.','درس و کار می‌توانستند برای وقت کودکان رقابت کنند.')],
    ['home-west',t('Terrace house · home workshop','Casa obrera · taller doméstico','خانهٔ کارگری · کارگاه خانگی'),'home',[180,1036],
      t('Before factories, many families spun thread and wove cloth at home. Merchants supplied materials and collected the finished work.','Antes de las fábricas, muchas familias hilaban y tejían en casa. Los comerciantes llevaban materiales y recogían el trabajo.','پیش از فابریکه‌ها، بسیاری خانواده‌ها در خانه نخ می‌ریسیدند و پارچه می‌بافتند. تاجران مواد می‌آوردند و محصول را می‌بردند.'),
      t('Powered machines concentrated textile work in mills. Workers followed the mill clock instead of organizing all work around the household.','Las máquinas concentraron el trabajo textil en molinos fabriles. Los obreros seguían el reloj de la fábrica.','ماشین‌ها کار نساجی را در فابریکه‌ها متمرکز کردند. کارگران از ساعت فابریکه پیروی می‌کردند.'),
      t('What changed with the factory system?','¿Qué cambió con el sistema fabril?','با نظام فابریکه‌ای چه تغییر کرد؟'),
      t('Work moved into mills with machines and fixed hours.','El trabajo pasó a fábricas con máquinas y horarios fijos.','کار به فابریکه‌های دارای ماشین و ساعت معین انتقال یافت.'),
      t('All work moved back into cottages.','Todo el trabajo volvió a las casas.','تمام کار دوباره به خانه‌ها برگشت.'),
      t('Machines, shared workplaces and fixed hours changed how people worked.','Las máquinas, los lugares compartidos y los horarios cambiaron el trabajo.','ماشین‌ها، محل کار مشترک و ساعت معین شیوهٔ کار را تغییر دادند.')],
    ['home-middle',t('Terrace house · city life','Casa obrera · vida urbana','خانهٔ کارگری · زندگی شهری'),'home',[380,1036],
      t('Manchester’s mills attracted workers. Rapid urban growth often outpaced the building of decent homes, drains and clean water supplies.','Las fábricas atrajeron obreros a Manchester. El crecimiento urbano superó a menudo la construcción de viviendas, desagües y agua limpia.','فابریکه‌ها کارگران را به منچستر جذب کردند. رشد سریع شهر اغلب از ساخت خانه، فاضلاب و آب پاک پیشی گرفت.'),
      t('Crowded rooms and shared water supplies made daily life difficult. Industrial growth created wealth while many workers lived in poor conditions.','Las habitaciones llenas y el agua compartida dificultaban la vida. La industria creó riqueza, pero muchos obreros vivían mal.','اتاق‌های مزدحم و آب مشترک زندگی را دشوار می‌کرد. صنعت ثروت می‌آفرید، اما بسیاری کارگران شرایط نامناسب داشتند.'),
      t('What does urbanization mean?','¿Qué significa urbanización?','شهرنشینی چه معنا دارد؟'),
      t('The growth of towns and cities.','El crecimiento de pueblos y ciudades.','رشد شهرها.'),
      t('The disappearance of every town.','La desaparición de todas las ciudades.','ناپدیدشدن تمام شهرها.'),
      t('Urbanization describes the growth of towns and cities as populations shift.','La urbanización es el crecimiento de las ciudades al desplazarse la población.','شهرنشینی رشد شهرها در نتیجهٔ جابه‌جایی جمعیت است.')],
    ['home-east',t('Terrace house · workers organize','Casa obrera · organización obrera','خانهٔ کارگری · سازمان‌یابی کارگران'),'home',[540,1036],
      t('Workers could join together to seek better wages and hours. Acting together could give them more bargaining power than asking alone.','Los obreros podían unirse para pedir mejores salarios y horarios. Juntos podían negociar con más fuerza.','کارگران می‌توانستند برای مزد و ساعت بهتر متحد شوند. اتحاد قدرت مذاکره را بیشتر می‌کرد.'),
      t('Chartists also sought political reform, including votes for all adult men. Parliament rejected their great petition in 1842.','Los cartistas pedían reformas políticas, incluido el voto de todos los hombres adultos. El Parlamento rechazó su gran petición de 1842.','چارتیست‌ها اصلاح سیاسی، از جمله حق رأی همهٔ مردان بالغ را می‌خواستند. پارلمان درخواست بزرگ آنان را در ۱۸۴۲ رد کرد.'),
      t('What did the Chartists seek?','¿Qué pedían los cartistas?','چارتیست‌ها چه می‌خواستند؟'),
      t('Political reform and wider voting rights.','Reformas políticas y ampliar el voto.','اصلاح سیاسی و گسترش حق رأی.'),
      t('An end to all reading and writing.','El fin de la lectura y la escritura.','پایان تمام خواندن و نوشتن.'),
      t('Chartism linked workers’ grievances to demands for political representation.','El cartismo vinculaba las quejas obreras con la representación política.','چارتیسم شکایت‌های کارگران را به خواست نمایندگی سیاسی پیوند می‌داد.')],
    ['office',t('Mill wage office','Oficina de salarios','دفتر مزد فابریکه'),'office',[940,996],
      t('A wage book records what a worker earns. A fine or deduction reduces the money taken home, even after a full week of work.','El libro salarial registra lo ganado. Una multa reduce el dinero llevado a casa, incluso tras una semana completa.','دفتر مزد درآمد کارگر را ثبت می‌کند. جریمه پولی را که کارگر به خانه می‌برد کاهش می‌دهد.'),
      t('Factory owners invested capital in buildings and machines. Workers sold their labor for wages, but did not usually own the machines they used.','Los dueños invertían capital en edificios y máquinas. Los obreros vendían su trabajo por un salario y no solían poseer las máquinas.','مالکان سرمایه را در ساختمان و ماشین مصرف می‌کردند. کارگران در برابر مزد کار می‌کردند و معمولاً مالک ماشین نبودند.'),
      t('What is capital in this setting?','¿Qué es el capital aquí?','سرمایه در این‌جا چیست؟'),
      t('Money invested in buildings, machines and a business.','Dinero invertido en edificios, máquinas y un negocio.','پولی که در ساختمان، ماشین و کسب‌وکار سرمایه‌گذاری می‌شود.'),
      t('Only the name of a city.','Solo el nombre de una ciudad.','فقط نام یک شهر.'),
      t('Capital financed factories; wages paid workers for their labor.','El capital financiaba fábricas; los salarios pagaban el trabajo.','سرمایه فابریکه‌ها را تأمین می‌کرد؛ مزد در برابر کار پرداخت می‌شد.')],
    ['coal',t('Coal yard','Patio de carbón','محوطهٔ ذغال'),'coal',[1740,540],
      t('Coal was fuel for steam power. It was burned to heat water; the expanding steam could drive an engine.','El carbón alimentaba el vapor. Se quemaba para calentar agua; el vapor podía mover un motor.','ذغال سوخت نیروی بخار بود. آن را برای گرم‌کردن آب می‌سوزاندند؛ بخار می‌توانست ماشین را به حرکت آورد.'),
      t('Coal linked mines, transport and factories. Its smoke also polluted the air that workers and their families breathed.','El carbón conectaba minas, transporte y fábricas. Su humo contaminaba el aire de los obreros y sus familias.','ذغال معادن، ترانسپورت و فابریکه‌ها را پیوند می‌داد. دود آن هوای کارگران و خانواده‌های‌شان را آلوده می‌کرد.'),
      t('Why did mills need coal?','¿Para qué necesitaban carbón las fábricas?','چرا فابریکه‌ها به ذغال نیاز داشتند؟'),
      t('To heat water for steam engines.','Para calentar agua para máquinas de vapor.','برای گرم‌کردن آب ماشین بخار.'),
      t('To replace every worker’s meal.','Para sustituir la comida de los obreros.','برای جایگزین‌کردن غذای کارگران.'),
      t('Burning coal supplied heat for steam power and produced smoke.','Quemar carbón daba calor para el vapor y producía humo.','سوختن ذغال گرمای نیروی بخار را تأمین و دود تولید می‌کرد.')],
    ['barge',t('Canal barge cabin','Camarote de la barcaza','کابین کشتی کانال'),'barge',[1380,1056],
      t('Canals let barges move heavy loads of coal and cotton. Carrying bulk goods by water could cost less than carrying them on rough roads.','Los canales llevaban carbón y algodón en barcazas. Transportar grandes cargas por agua podía costar menos que por caminos malos.','کانال‌ها انتقال بار سنگین ذغال و پنبه را ممکن می‌کردند. انتقال بار زیاد از راه آب می‌توانست ارزان‌تر از جاده‌های خراب باشد.'),
      t('Manchester’s cotton economy depended on global trade. Much raw cotton came from plantations in the American South where enslaved people were forced to work.','La economía algodonera dependía del comercio mundial. Mucho algodón venía del sur de Estados Unidos, donde personas esclavizadas eran obligadas a trabajar.','اقتصاد پنبه به تجارت جهانی وابسته بود. مقدار زیادی پنبه از جنوب امریکا می‌آمد، جایی که افراد به‌بردگی‌گرفته‌شده مجبور به کار بودند.'),
      t('Why were canals useful to industry?','¿Por qué eran útiles los canales para la industria?','چرا کانال‌ها برای صنعت مفید بودند؟'),
      t('They carried heavy raw materials and goods.','Transportaban materias primas y mercancías pesadas.','مواد خام و کالای سنگین را انتقال می‌دادند.'),
      t('They made raw cotton grow in Manchester streets.','Hacían crecer algodón en las calles de Manchester.','باعث روییدن پنبه در سرک‌های منچستر می‌شدند.'),
      t('Transport connected factories to fuel, raw materials and markets.','El transporte conectaba fábricas con combustible, materias primas y mercados.','ترانسپورت فابریکه‌ها را به سوخت، مواد خام و بازار پیوند می‌داد.')],
    ['railway',t('Railway station','Estación ferroviaria','ایستگاه راه‌آهن'),'railway',[1760,620],
      t('The Liverpool and Manchester Railway opened in 1830. Steam trains carried passengers and goods between the port and the manufacturing city.','El ferrocarril Liverpool-Manchester abrió en 1830. Los trenes de vapor llevaban pasajeros y mercancías entre el puerto y la ciudad industrial.','راه‌آهن لیورپول و منچستر در ۱۸۳۰ افتتاح شد. قطارهای بخار مسافر و کالا را میان بندر و شهر صنعتی انتقال می‌دادند.'),
      t('Railways helped goods reach markets and people travel faster. Building engines and tracks also increased demand for coal, iron and skilled labor.','El ferrocarril aceleró los viajes y el comercio. Construir trenes y vías aumentaba la demanda de carbón, hierro y trabajo especializado.','راه‌آهن سفر و تجارت را سریع‌تر ساخت. ساخت ماشین و ریل تقاضا برای ذغال، آهن و کار ماهر را افزایش داد.'),
      t('What did the railway connect?','¿Qué conectaba el ferrocarril?','راه‌آهن چه جاهایی را وصل می‌کرد؟'),
      t('Liverpool’s port and Manchester’s industrial city.','El puerto de Liverpool y la ciudad industrial de Manchester.','بندر لیورپول و شهر صنعتی منچستر.'),
      t('Only two rooms inside one house.','Solo dos habitaciones de una casa.','فقط دو اتاق یک خانه.'),
      t('The railway linked a major port to Manchester’s mills.','El ferrocarril unía un gran puerto con las fábricas de Manchester.','راه‌آهن یک بندر بزرگ را به فابریکه‌های منچستر پیوند می‌داد.')]
  ];
  // The three mill rooms use their existing paintings and retain the delivery puzzle separately.
  rows.push(
    ['gatehouse',t('Mill gatehouse','Portería de la fábrica','دروازه‌بانی فابریکه'),'mill-1',[1000,500],rows[1][5],rows[4][4],rows[1][6],rows[1][7],rows[1][8],rows[1][9]],
    ['engine-house',t('Engine house','Sala de máquinas','اتاق ماشین بخار'),'mill-2',[1000,500],rows[5][4],rows[5][5],rows[5][6],rows[5][7],rows[5][8],rows[5][9]],
    ['spinning-room',t('Spinning room','Sala de hilado','اتاق نخ‌ریسی'),'mill-3',[1000,500],rows[1][5],rows[0][5],rows[1][6],rows[1][7],rows[1][8],rows[1][9]]
  );
  rows[8][4]=t('The gatehouse clock and bell organize the working day. Workers arrive together and follow the mill’s timetable.','El reloj y la campana organizan la jornada. Los obreros llegan juntos y siguen el horario de la fábrica.','ساعت و زنگ دروازه‌بانی روز کاری را تنظیم می‌کنند. کارگران با هم می‌آیند و از تقسیم اوقات فابریکه پیروی می‌کنند.');
  rows[8][5]=t('A timekeeper records attendance. A fine for arriving late can reduce the wages a family takes home.','El encargado registra la asistencia. Una multa por llegar tarde puede reducir el salario que una familia lleva a casa.','وقت‌نگهدار حاضری را ثبت می‌کند. جریمهٔ ناوقت‌آمدن می‌تواند مزد خانواده را کاهش دهد.');
  rows[9][4]=t('Steam pushes a piston that rocks the great beam. A flywheel and line shaft carry the engine’s motion through the mill.','El vapor empuja un pistón que mueve la gran viga. Un volante y un eje transmiten el movimiento por la fábrica.','بخار پیستون را تیله می‌کند و تیر بزرگ حرکت می‌کند. چرخ لنگر و میلهٔ انتقال حرکت را در فابریکه پخش می‌کنند.');
  rows[9][5]=t('Leather belts connect the line shaft to the spinning machines. An engine can run while a disconnected machine remains still.','Las correas conectan el eje con las hiladoras. El motor puede funcionar mientras una máquina desconectada sigue parada.','تسمه‌های چرمی میلهٔ انتقال را به ماشین‌های ریسندگی وصل می‌کنند. ماشین بخار می‌تواند کار کند اما ماشین جداشده ساکن بماند.');
  rows[10][4]=t('A spinning mule makes many threads at once. Piecers tie broken threads; the work is dangerous when machinery is moving.','Una hiladora produce muchos hilos a la vez. Los empalmadores atan los hilos rotos; trabajar con máquinas en movimiento es peligroso.','ماشین ریسندگی هم‌زمان نخ‌های زیاد می‌سازد. نخ‌پیوندها نخ‌های پاره را گره می‌زنند؛ کار هنگام حرکت ماشین خطرناک است.');
  rows[10][5]=t('Spinners and piecers share a workplace and fixed hours under the factory system. The machines set a pace that workers have little power to change.','Hiladores y empalmadores comparten lugar y horarios fijos en el sistema fabril. Las máquinas imponen un ritmo que los obreros apenas pueden cambiar.','در نظام فابریکه‌ای، ریسندگان و نخ‌پیوندها محل کار و ساعت معین دارند. ماشین‌ها سرعت کاری را تعیین می‌کنند که کارگران قدرت کمی برای تغییر آن دارند.');
  const rooms=rows.map(([id,name,art,spawn,fact1,fact2,q,right,wrong,explanation])=>({id,name,art:art.startsWith('mill-')?art+'.png':'room-england-'+art+'.png',spawn,fact1,fact2,q,right,wrong,explanation}));
  const residentNames=[t('Sunday-school teacher','Maestra de escuela dominical','معلم مکتب یکشنبه'),t('Weaver','Tejedor','بافنده'),t('Mother','Madre','مادر'),t('Organizer','Organizadora','سازمان‌دهنده'),t('Wage clerk','Empleado de salarios','کاتب مزد'),t('Coal heaver','Cargador de carbón','باربر ذغال'),t('Boatwoman','Barquera','کشتی‌بان زن'),t('Railway porter','Mozo de estación','باربر راه‌آهن'),'Mr. Pike','Mr. Hughes','Annie'];
  const residents=['teacher','weaver','mother','organizer','clerk','coalheaver','bargewoman','porter','pike-side','hughes-side','annie-side'];
  rooms.forEach((r,i)=>{r.residentName=residentNames[i];r.resident=i<8?'spr-room-'+residents[i]+'.png':'spr-'+residents[i]+'.png';
    if(i<8)G.NPC_ACTORS[r.resident]={name:r.residentName,side:true,nativeFacingRight:true,rigidComposite:['mother','porter'].includes(residents[i]),pace:28,depth:14,floor:486};
  });
  G.ENGLAND_ROOMS=rooms;
  const idFor=r=>'england-'+r.id;
  function lesson(r) {
    const id=idFor(r); S.f.englandRoomPending=id; G.save();
    G.flashback({id,who:'Davis',song:'realm3',backTo:r.name,
      beats:[{img:(G.img('fb-room-'+r.id+'.png') || G.PLAY_ASSETS?.['fb-room-'+r.id+'.png'])?'fb-room-'+r.id+'.png':r.art,band:r.name,lines:[r.fact1,r.fact2],asks:[{q:r.q,a:[r.right,r.explanation]}]}],
      recap:{title:r.name,ideas:[r.fact1,r.fact2],timeline:[['1842',r.name]],terms:[[r.name,r.explanation]]},
      check:[{q:r.q,opts:r.id.length%2?[r.right,r.wrong]:[r.wrong,r.right],ok:r.id.length%2?0:1,why:r.explanation}],
      rewardHtml:''},()=>{
        delete S.f.englandRoomPending; S.f[id]=1;
        if(!S.journal.some(p=>p.room===id))S.journal.push({room:id,title:r.name,html:'<p>'+r.fact1+'</p><p>'+r.fact2+'</p>'});
        G.save();G.setGoal(S.f[id]?exit:goal);
      });
  }
  rooms.forEach(r=>{
    const id=idFor(r), leave=()=>['gatehouse','engine-house','spinning-room'].includes(r.id)?G.go('mill'):G.go('manchester',id);
    G.scenes[id]=G.makeSide({id,name:r.name,panels:[r.art],panelW:960,groundY:500,davisH:184,startX:230,minX:65,maxX:890,song:'realm3',goal:()=>S.f[id]?exit:goal,lookAround:r.fact1,
      paint(c){c.fillStyle='#4c3c31';c.fillRect(0,0,960,540);},
      hotspots:[{id:'resident',name:r.residentName,x:710,y:270,w:125,h:230,at:680,look:r.fact2,act:()=>!S.f[id]&&!G.phone?lesson(r):G.say([{who:r.residentName,text:r.fact1},{who:r.residentName,text:r.fact2}]),draw(c){G.sprite(c,r.resident,770,486,110,196,k=>G.sidePerson(k,{skin:'#c89b7b',hair:'#554337',top:'#706754',bottom:'#443c35'},196,0,{}));}},
        {id:'exit',name:exit,x:0,y:190,w:110,h:340,at:85,look:exit,act:leave,draw(c){c.save();c.fillStyle='rgba(25,20,15,.8)';c.fillRect(15,452,95,34);const im=G.img('sign-exit.png');if(im)c.drawImage(im,15,430,95,70);c.fillStyle='#ffe6a3';c.font='bold 22px Georgia';c.fillText('←',49,477);c.restore();}},
        {id:'story',get name(){return sign(id);},x:355,y:110,w:360,h:290,at:480,look:r.fact1,act:()=>lesson(r),draw(c){c.save();c.fillStyle='rgba(25,20,15,.8)';c.fillRect(355,110,360,42);const im=G.img('sign-room-story.png');if(im)c.drawImage(im,345,95,380,75);c.fillStyle=im?'#3b2412':'#ffe6a3';c.font='bold 17px Georgia';c.textAlign='center';c.fillText(G.tr(sign(id)),535,137,335);c.restore();}}],
      onEnter(){if(G.phone&&!S.f[id]&&!S.f['roomSeen_'+id]){S.f['roomSeen_'+id]=1;G.save();lesson(r);}} // on a computer Davis walks in first; the person in the room or the story sign starts the story (2026-12-26)
    });
    G.scenes.manchester.def.spawns[id]=[...r.spawn,'down'];
  });
  function enter(r){G.sfx('door');G.go(idFor(r),'fresh');}
  rooms.filter(r=>!['gatehouse','engine-house','spinning-room'].includes(r.id)).forEach(r=>{
    const [x,y]=r.spawn;
    G.scenes.manchester.def.npcs.push({id:'door-'+r.id,door:true,name:r.name,x:(x-20)/40,y:(y-36)/40,sw:70,sh:100,reach:48,look:r.fact1,talk:()=>enter(r)});
  });
  const directory=t('Visit the mill rooms','Visitar las salas de la fábrica','دیدن اتاق‌های فابریکه');
  const millRooms=()=>G.choose('Davis',directory,rooms.filter(r=>['gatehouse','engine-house','spinning-room'].includes(r.id)).map(r=>({text:r.name,fn:()=>enter(r)})).concat([{text:exit,fn:()=>G.go('manchester','mill')},{text:'Not now',fn(){}}]));
  G.scenes.mill.def.hotspots.push({id:'room-directory',hidden:()=>!S.f.millIn,name:directory,x:105,y:245,w:220,h:170,at:230,look:directory,act:millRooms,draw(c){c.save();c.fillStyle='rgba(32,23,15,.9)';G.rr(c,110,310,226,48,10);c.fill();c.strokeStyle='#f1d17c';c.lineWidth=2.5;c.stroke();c.fillStyle='#ffe2a0';c.font='bold 15px Georgia';c.textAlign='center';c.fillText('🚪 '+G.tr(directory)+' ▸',223,339,212);c.restore();}});
  const prevHint=G.hint,prevGuide=G.guideTarget;
  G.hint=()=>G.sceneName.startsWith('england-')?G.say([{who:'Davis',text:S.f[G.sceneName]?exit:goal}]):prevHint();
  G.guideTarget=()=>{if(!G.sceneName.startsWith('england-'))return prevGuide();if(S.f[G.sceneName])return {x:65,y:420,label:exit};const h=G.scene.def.hotspots.find(h=>h.id==='resident');return {x:h.x+h.w/2,y:h.y+h.h/2,label:h.name};};
})();
