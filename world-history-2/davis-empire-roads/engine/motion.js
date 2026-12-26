/* Presentation only: walking, grounded footsteps and destination feedback.
   Tracks never change routes, collisions, saves or story state. */
(function () {
  const G = window.G, preference = matchMedia('(prefers-reduced-motion: reduce)');
  G.motionEnabled = () => !preference.matches;
  const sceneClocks = new Map();
  G.motionTime = function () {
    const key=G.sceneName || 'title';
    if(!sceneClocks.has(key))sceneClocks.set(key,{time:0,last:G.t});
    const clock=sceneClocks.get(key),elapsed=Math.max(0,Math.min(.05,G.t-clock.last));clock.last=G.t;
    const quiet=G.scene && G.scene.isQuiet && G.scene.isQuiet();
    if(G.motionEnabled() && (!G.busy() || G.titleLive) && !quiet)clock.time+=elapsed;
    return clock.time;
  };
  G.groundShadow = function (c, x, y, height) {
    c.save(); c.fillStyle = 'rgba(27,18,10,.23)'; c.beginPath();
    c.ellipse(x, y - 1, height * .16, height * .027, 0, 0, Math.PI * 2); c.fill(); c.restore();
  };
  G.idleSprite = function (c, slot, x, y, width, height, fallback, flip) {
    const breath = !G.NPC_ACTORS[slot] && G.motionEnabled() ? Math.sin(G.motionTime() * 1.8 + x * .01) * .003 : 0;
    G.sprite(c, slot, x, y, width, height * (1 + breath), fallback, flip);
  };
  // Named human actors only: scenery, animals, faces and Davis keep their own renderers.
  const people = {
    teacher:'Ms. Coughlin', classmate:'Jaylen', weaver:'Sushila', kid:'Arjun', guard:'Mr. Singh',
    martha:'Martha', bargeman:'Bargeman', newsboy:'Tom', 'mira-top':'Mira', dawa:'Dawa',
    ama:'Nana Ama', kofi:'Kofi', esi:'Esi', nsimba:'Mama Nsimba', lukeni:'Lukeni', vanacker:'Mr. Van Acker',
    chai:'Chai seller', trader:'Cotton trader', merchant:'Cloth merchant', raman:'Raman', mira:'Mira',
    'pike-side':'Mr. Pike', 'hughes-side':'Mr. Hughes', 'annie-side':'Annie', 'overseer-side':'Overseer',
    'quayson-side':'Mr. Quayson', 'hammond-side':'Mr. Hammond', 'bangura-side':'Captain Bangura', 'clerk-side':'Clerk'
  };
  const painted = new Set(['chai','trader','merchant','raman','mira',...Object.keys(people).filter(k=>k.endsWith('-side'))]);
  G.NPC_ACTORS = Object.fromEntries(Object.entries(people).map(([key,name])=>['spr-'+key+'.png',{name,side:painted.has(key),fixedFacing:key==='bangura-side'}]));
  Object.assign(G.NPC_ACTORS,{'spr-lindner.png':{name:'Frau Lindner',side:false},'spr-jan.png':{name:'Jan',side:false},'spr-greta.png':{name:'Greta',side:false},'spr-paul-side.png':{name:'Paul',side:true,pace:42,depth:20,floor:488}});
  // Small local routines stay within the existing interaction area and settle when Davis approaches.
  const pacing = {classmate:12,kid:15,guard:10,bargeman:9,newsboy:14,dawa:10,kofi:10,esi:12,lukeni:15,vanacker:8,'clerk-side':9,'pike-side':8};
  Object.entries(pacing).forEach(([key,pace])=>G.NPC_ACTORS['spr-'+key+'.png'].pace=pace);
  // Broad but bounded floor routines, with adults proportioned against Davis (190px).
  const sideRoutes = {'chai':[54,25,486],trader:[64,32,493],merchant:[58,30,477],raman:[46,25,488],mira:[38,20,480],
    'pike-side':[48,28,488],'hughes-side':[66,32,480],'annie-side':[42,27,490],'overseer-side':[68,32,482],
    'quayson-side':[52,25,482],'hammond-side':[58,27,493],'clerk-side':[48,25,480]};
  Object.entries(sideRoutes).forEach(([key,[pace,depth,floor]])=>Object.assign(G.NPC_ACTORS['spr-'+key+'.png'],{pace,depth,floor}));
  G.sideActorLayout = function(slot,x,y,width,height,pose) {
    const a=G.NPC_ACTORS[slot]; if(!a || !a.side)return {x:x+pose.offsetX,y:y+pose.offsetY,width,height};
    const feet=(a.floor || 489)+(pose.depth || 0);
    const stature=slot==='spr-annie-side.png'?150:slot==='spr-mira.png'?184:202;
    const h=stature*(G.sidePeopleScale||1)*(1+(feet-500)*.0022);
    return {x:x+pose.offsetX,y:feet+pose.offsetY,width:width/height*h,height:h};
  };
  G.NPC_CYCLES = {'spr-chai.png':{sheet:'spr-chai-serve-frames.png',rate:2,period:7},'spr-bangura-side.png':{sheet:'spr-bangura-steer-frames.png',rate:1.5,period:5}};
  G.NPC_CYCLES['spr-teacher.png']={sheet:'spr-teacher-explain-frames.png',frames:8,period:7.5,timing:[.5,.14,.14,.2,.5,.18,.18,.25]};
  G.NPC_CYCLES['spr-quayson-side.png']={sheet:'spr-quayson-read-frames.png',frames:8,period:9,timing:[.9,.18,.22,.65,1,.8,.22,.8]};
  G.routineFrameAt = function (cycle,time) {
    let phase=time%cycle.period;
    if(cycle.timing){for(let i=0;i<cycle.timing.length;i++){if(phase<cycle.timing[i])return i;phase-=cycle.timing[i];}return 0;}
    const count=cycle.frames || 4;
    return phase<count/cycle.rate ? Math.floor(phase*cycle.rate)%count : 0;
  };
  const actorStates = new Map();
  G.npcPose = function (slot,x,y,height,initialFlip) {
    const actor = G.NPC_ACTORS[slot]; if (!actor) return null;
    const key = G.sceneName+':'+slot+':'+x+':'+y;
    if (!actorStates.has(key)) actorStates.set(key,{flip:actor.nativeFacingRight ? !initialFlip : !!initialFlip,offsetX:0,last:G.t,velocity:0,depth:0,clock:0,held:null});
    const state = actorStates.get(key), d = G.scene && G.scene.davis;
    const quiet = G.scene && G.scene.isQuiet && G.scene.isQuiet();
    const speaking = G.talking() && G.$('talkname').textContent === G.tr(actor.name);
    const active = G.motionEnabled() && !quiet && (!G.busy() || speaking || G.titleLive);
    const dx = d ? d.x-x : 0, dy = d && d.y != null ? d.y-y : 0;
    const nearby = d && Math.hypot(dx,dy) < (actor.side ? 135 : 210);
    if (active && nearby && actor.side && !actor.fixedFacing && Math.abs(dx)>height*.25) state.flip = actor.nativeFacingRight ? dx<0 : dx>0;
    const seed = [...slot].reduce((n,ch)=>n+ch.charCodeAt(0),0)*.173+x*.003;
    const elapsed = Math.max(0,Math.min(.1,G.t-state.last)); state.last=G.t;
    // Freeze the displayed pose, including the current cel, instead of snapping to the rest frame.
    if(G.motionEnabled() && !quiet && !active && state.held)return {...state.held,active:false,paused:true,speaking:false};
    if(active)state.clock+=elapsed;
    const clock = state.clock+seed, phase = clock%8;
    const routine = clock%(12+(seed%4)), excursion = routine>2&&routine<7 ? (1-Math.cos((routine-2)/5*Math.PI*2))*.5 : 0;
    const desired = active && !nearby && !speaking && actor.pace ? excursion*actor.pace*(Math.floor(seed)%2 ? -1 : 1) : 0;
    const before = state.offsetX, beforeDepth=state.depth;
    const desiredDepth=active && !nearby && !speaking && actor.depth ? -Math.sin(excursion*Math.PI*.5)*actor.depth : 0;
    if (!G.motionEnabled() || quiet) state.depth=0;
    else if(active)state.depth+=(desiredDepth-state.depth)*(1-Math.exp(-elapsed*3));
    if (!G.motionEnabled() || quiet) state.offsetX=0;
    else if(active) state.offsetX+=(desired-state.offsetX)*(1-Math.exp(-elapsed*5));
    if (elapsed>0) state.velocity=(state.offsetX-before)/elapsed;
    const walking = active && (Math.abs(state.velocity)>.8 || (elapsed>0 && Math.abs(state.depth-beforeDepth)/elapsed>.8));
    if (walking && actor.side && !nearby && !actor.fixedFacing) state.flip=actor.nativeFacingRight ? state.velocity<0 : state.velocity>0;
    const legSwing = walking ? Math.sin(clock*11)*.16 : 0;
    const cycle = G.NPC_CYCLES[slot];
    const nod = phase>5.8 && phase<6.8 ? Math.sin((phase-5.8)*Math.PI*2)*.035 : 0;
    const pose = {
      paused:false,
      flip:G.motionEnabled() ? state.flip : actor.nativeFacingRight ? !initialFlip : !!initialFlip, speaking, active, side:actor.side,
      depth:state.depth, offsetX:state.offsetX, offsetY:walking ? -Math.abs(Math.sin(clock*11))*1.7 : 0, walking, legSwing,
      routineFrame:active && cycle ? G.routineFrameAt(cycle,clock) : 0,
      breath:active ? 1+Math.sin(clock*1.6)*.009 : 1,
      lean:active ? Math.sin(clock*.85)*.014 : 0,
      shift:active ? Math.sin(clock*.85)*Math.min(1.6,height*.007) : 0,
      head:active ? (speaking ? Math.sin(clock*4)*.026 : nod)+(nearby&&!actor.side ? Math.max(-.025,Math.min(.025,dx*.0003)) : 0) : 0
    };
    if(active)state.held=pose;
    return pose;
  };
  G.drawNpcMotion = function (c,slot,im,trim,width,height,x,y,flip) {
    const pose = G.npcPose(slot,x,y,height,flip); if (!pose) return false;
    const layout=G.sideActorLayout(slot,x,y,width,height,pose);
    const draw=()=>G.renderNpcPose(c,slot,im,trim,layout,pose);
    if(G.sideActorHotspot && pose.side)G.sideActorHotspot.actorBounds={x:layout.x-layout.width/2-8,y:layout.y-layout.height-5,w:layout.width+16,h:layout.height+13};
    if(G.sideActorQueue && pose.side) {G.sideActorQueue.push({y:layout.y,draw});return true;}
    return draw();
  };
  G.renderNpcPose=function(c,slot,im,trim,layout,pose){
    const {x,y,width,height}=layout;
    G.groundShadow(c,x,y,height);
    c.save(); c.translate(x,y); if (pose.flip) c.scale(-1,1);
    const cycle=G.NPC_CYCLES[slot];
    if (cycle && !pose.walking && G.img(cycle.sheet)) {
      G.drawSheet(c,cycle.sheet,cycle.frames || 4,pose.routineFrame,0,0,height); c.restore(); return true;
    }
    // A mother with a child, or a porter with a trolley, must not be sliced into body bands.
    if (G.NPC_ACTORS[slot]?.rigidComposite || (!pose.active && !pose.paused)) {
      c.drawImage(im,trim.x,trim.y,trim.w,trim.h,-width/2,-height,width,height); c.restore(); return true;
    }
    const neck = pose.side ? .23 : .38, waist = pose.side ? .59 : .70, overlap = Math.min(.008,1/height);
    function band(from,to,offset) {
      c.drawImage(im,trim.x,trim.y+trim.h*from,trim.w,trim.h*(to-from),-width/2,offset,width,height*(to-from));
    }
    // Shoes stay on the ground. Overlapping source bands hide joins at the neck and waist.
    if (pose.walking) {
      for (const leg of [-1,1]) {
        c.save(); c.beginPath(); c.rect(leg<0 ? -width : 0,-height,width,height+2); c.clip();
        c.translate(0,-height*(1-waist)); c.rotate(pose.legSwing*leg); c.translate(0,height*(1-waist));
        band(waist,1,-height*(1-waist)); c.restore();
      }
    } else band(waist,1,-height*(1-waist));
    c.translate(pose.shift,-height*(1-waist)); c.rotate(pose.lean); c.scale(1,pose.breath);
    band(neck,waist+overlap,height*(neck-waist));
    c.translate(0,height*(neck-waist)); c.rotate(pose.head);
    band(0,neck+overlap,-height*neck);
    c.restore(); return true;
  };
  G.makeMotionTrack = function (side) {
    let previous = null, distance = 0, feet = [], destination = null, foot = 0;
    return {
      reset(x, y) { previous = {x,y}; distance = 0; feet = []; destination = null; foot = 0; },
      target(x, y) { destination = {x,y,time:G.t}; },
      clearTarget() { destination = null; },
      move(x, y, moving, quiet) {
        if (quiet || !G.motionEnabled()) { feet = []; destination = null; previous = {x,y}; distance = 0; return; }
        if (previous) {
          const dx = x - previous.x, dy = y - previous.y, length = Math.hypot(dx,dy);
          if (moving && length < 80) {
            distance += length;
            if (distance >= (side ? 32 : 22)) {
              distance %= side ? 32 : 22; foot = 1 - foot;
              feet.push({x:x + (side ? 0 : (foot ? 4 : -4)), y, angle:side ? 0 : Math.atan2(dy,dx), time:G.t});
            }
          }
        }
        previous = {x,y}; feet = feet.filter(f => G.t-f.time < .65).slice(-12);
      },
      draw(c, quiet) {
        if (quiet || G.busy()) return;
        c.save();
        if (G.motionEnabled()) feet.forEach(f => {
          c.save(); c.translate(f.x,f.y); c.rotate(f.angle);
          c.fillStyle = `rgba(54,36,18,${.21 * Math.max(0,1-(G.t-f.time)/.65)})`;
          c.beginPath(); c.ellipse(0,0,side ? 6 : 4,side ? 1.8 : 2,0,0,Math.PI*2); c.fill(); c.restore();
        });
        if (destination) {
          const age = G.t-destination.time;
          if (age < 1.1) {
            const animated = G.motionEnabled(), progress = animated ? Math.min(1,age/.7) : .4;
            c.translate(destination.x,destination.y);
            c.globalAlpha = animated ? Math.min(1,(1.1-age)*3) : .9;
            c.lineWidth = 2; c.strokeStyle = '#2c2116';
            c.beginPath(); c.ellipse(0,0,11+progress*9,5+progress*4,0,0,Math.PI*2); c.stroke();
            c.strokeStyle = '#ffe3a0'; c.beginPath(); c.ellipse(0,-1,10+progress*9,4+progress*4,0,0,Math.PI*2); c.stroke();
            c.fillStyle = '#ffe3a0'; c.beginPath(); c.moveTo(0,-5); c.lineTo(4,-1); c.lineTo(0,3); c.lineTo(-4,-1); c.closePath(); c.fill();
          } else destination = null;
        }
        c.restore();
      }
    };
  };
})();
