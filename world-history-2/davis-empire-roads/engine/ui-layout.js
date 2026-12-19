/* DOM-independent tooltip geometry, in the game's unscaled scene coordinates. */
(function () {
  function tooltipBox(x,y,width,height,sceneWidth,sceneHeight) {
    const inset=8;
    return {
      left:Math.max(inset,Math.min(x+14,sceneWidth-width-inset)),
      top:Math.max(inset,Math.min(y-height-8,sceneHeight-height-inset))
    };
  }
  if(typeof module==='object'&&module.exports)module.exports=tooltipBox;
  else window.G.tooltipBox=tooltipBox;
})();
