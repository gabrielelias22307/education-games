/* Living scenery, painted into the existing world coordinates. No collision or story changes. */
(function () {
  const G=window.G;
  const profiles={
    goldcoast:{water:[[.02,.946,.96,.045]],lamps:[[.060,.39],[.309,.39],[.579,.39],[.908,.39]]},
    congo:{water:[[.02,.925,.94,.06],[.02,.86,.53,.12]],smoke:[[.845,.785,.9]],lamps:[[.096,.458],[.348,.458],[.597,.458],[.948,.458]],paddle:true},
    manchester:{water:[[.34,.925,.57,.06]],smoke:[[.749,.055,1.2]],rain:true,lamps:[[.060,.4],[.313,.4],[.625,.4],[.891,.4]]},
    teahills:{water:[[.02,.935,.90,.025]],smoke:[[.333,.50,.8]],leaves:true},
    castle:{rain:true,lamps:[[.60,.47],[.93,.34]]},
    boat:{water:[[.15,.46,.37,.045],[.62,.46,.17,.045]],lamps:[[.863,.29],[.973,.25]]},
    bazaar:{lamps:[[.403,.446],[.552,.339],[.962,.269],[1.032,.268]]},
    tea:{smoke:[[.527,.44,.45]]}
  };
  G.SCENE_MOTION=profiles;
  function ripples(c,box,w,h,t,offset) {
    const [bx,by,bw,bh]=box;
    c.save();c.beginPath();c.rect(bx*w,by*h,bw*w,bh*h);c.clip();
    for(let i=0;i<20;i++){
      const p=(t*.22+i*.127+offset)%1,x=(bx+bw*((i*.618+p*.07)%1))*w,y=(by+bh*((i*.379)%1))*h;
      c.globalAlpha=Math.sin(p*Math.PI)*.32;c.strokeStyle='#fff4cd';c.lineWidth=1.2;
      c.beginPath();c.moveTo(x-7-p*7,y);c.quadraticCurveTo(x,y+Math.sin(t+i)*1.5,x+9+p*6,y);c.stroke();
    }c.restore();
  }
  function smoke(c,x,y,size,t) {
    for(let i=0;i<9;i++){
      const p=(t*.14+i/9)%1,r=(4+p*16)*size;
      const px=x+p*46*size+Math.sin(p*5+i*.4)*4,py=y-p*75*size;
      const alpha=Math.sin(p*Math.PI)*(1-p)*.26;
      const glow=c.createRadialGradient(px,py,0,px,py,r);
      glow.addColorStop(0,`rgba(226,225,213,${alpha})`);glow.addColorStop(.5,`rgba(226,225,213,${alpha*.5})`);glow.addColorStop(1,'rgba(226,225,213,0)');
      c.fillStyle=glow;c.fillRect(px-r,py-r,r*2,r*2);
    }
  }

  G.drawSceneMotion=function(c,def){
    const profile=profiles[def.id],t=G.motionTime();
    if(!profile||!G.motionEnabled()||(G.scene.isQuiet&&G.scene.isQuiet()))return;
    const w=def.w||def.panelW,h=def.h||540;
    c.save();
    (profile.water||[]).forEach((box,i)=>ripples(c,box,w,h,t,i*.17));
    (profile.smoke||[]).forEach(([x,y,size])=>smoke(c,x*w,y*h,size,t));
    (profile.lamps||[]).forEach(([x,y],i)=>{
      const glow=c.createRadialGradient(x*w,y*h,1,x*w,y*h,21);
      const strength=.08+Math.sin(t*2.2+i)*.018+Math.sin(t*4.1+i*2)*.008;
      glow.addColorStop(0,`rgba(255,193,77,${strength*2})`);glow.addColorStop(1,'rgba(255,183,63,0)');
      c.fillStyle=glow;c.fillRect(x*w-21,y*h-21,42,42);
    });
    if(profile.rain){
      c.save();if(def.id==='castle'){c.beginPath();c.rect(0,0,w,540);c.clip();}
      c.strokeStyle='rgba(222,237,236,.16)';c.lineWidth=1;
      for(let i=0;i<36;i++){const x=(i*173.3+t*21)%w,y=(i*97.1+t*240)%h;c.beginPath();c.moveTo(x,y);c.lineTo(x-3,y+13);c.stroke();}
      for(let i=0;i<14;i++){
        const p=(t*.9+i*.137)%1,x=(i*131.7+31)%w,y=def.id==='castle' ? 467+(i*17)%60 : h*(.435+(i%5)*.016);
        c.strokeStyle=`rgba(227,239,229,${Math.sin(p*Math.PI)*.21})`;c.beginPath();c.ellipse(x,y,1+p*6,.5+p*1.6,0,0,Math.PI*2);c.stroke();
      }
      c.restore();
    }
    if(profile.leaves){
      for(let i=0;i<7;i++){const p=(t*.055+i*.173)%1,x=w*(.07+(i%3)*.10)+Math.sin(p*8+i)*17,y=h*(.12+p*.40);c.fillStyle=`rgba(186,159,69,${Math.sin(p*Math.PI)*.6})`;c.save();c.translate(x,y);c.rotate(p*8);c.beginPath();c.ellipse(0,0,3.5,1.5,0,0,Math.PI*2);c.fill();c.restore();}
    }
    // Animate the actual painted paddle-wheel detail, leaving the vessel and dock stationary.
    if(profile.paddle){
      const evening=def.eveningArt&&def.eveningWhen&&def.eveningWhen(),im=G.img(evening?def.eveningArt:def.art);
      if(im){const sx=im.width*.893,sy=im.height*.877,r=im.width*.019,scale=w/im.width;
        c.save();c.translate(sx*scale,sy*h/im.height);c.beginPath();c.arc(0,0,r*scale,0,Math.PI*2);c.clip();c.rotate(t*.65);
        c.drawImage(im,sx-r,sy-r,r*2,r*2,-r*scale,-r*scale,r*2*scale,r*2*scale);c.restore();
      }
    }
    c.restore();
  };
})();
