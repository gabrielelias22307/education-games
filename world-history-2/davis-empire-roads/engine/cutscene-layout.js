/* Pure geometry for plant roots on the approved terrarium base picture. */
(function(root){
 const positions={manchester:[.36,.66],delhi:[.64,.66],tea:[.40,.70],goldcoast:[.60,.70],congo:[.50,.62],berlin:[.50,.72]};
 function plantLayout(width,height,fallback){
  const scale=Math.max(width/1536,height/1024),left=(width-1536*scale)/2,top=(height-1024*scale)/2;
  const size=Math.min(180*scale,width/5.5); // plants were too small to tell apart in the jar (Claude 2026-12-21)
  return Object.fromEntries(Object.entries(positions).map(([id,[x,y]])=>[id,{
   x:fallback?width/2+(x-.5)*width*.55:left+x*1536*scale,
   y:fallback?height*.5+(y-.66)*height*.5:top+y*1024*scale,size:id==='berlin'?size*.656:size
  }]));
 }
 if(typeof module!=='undefined'&&module.exports)module.exports={plantLayout,positions};
 if(root.G)root.G.csPlantLayout=plantLayout;
})(typeof window!=='undefined'?window:globalThis);
