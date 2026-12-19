(function(){
 const files=['home','chapel','office','coal','barge','railway'].map(id=>({file:'room-england-'+id+'.png',size:'960x540',part:'England walk-in rooms',use:'Painted room and educational cutscene',prompt:'Exact built-in imagegen prompts: tools/england-room-art.json'}));
 G.ASSET_SPEC.push(...files);G.ASSETS.push(...files.map(r=>r.file));
})();
