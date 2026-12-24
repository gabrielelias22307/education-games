/* Keep authored student writing unchanged when UI/export labels are translated. */
(function(root){
 function workExport(game,raw,pending,translate){
  return game.exportSegments ? game.exportSegments(pending).map(s=>s.user?s.text:translate(s.text)).join('\n') : translate(raw(pending));
 }
 if(typeof module!=='undefined'&&module.exports)module.exports={workExport};
 if(root.G)root.G.workExport=(raw,pending,translate)=>workExport(root.G,raw,pending,translate);
})(typeof window!=='undefined'?window:globalThis);
