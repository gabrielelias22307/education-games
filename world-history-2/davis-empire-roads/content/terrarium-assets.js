/* Optional cinematic pictures; existing gameplay art remains in its original catalog. */
(function(){
 const stills=['cs-travel','cs-terr-base','cs-return','cs-terr-wake-1','cs-terr-gift','cs-terr-wake-2','cs-terr-wake-3','cs-terr-wake-4',
 'cs-arrive-manchester-1','cs-arrive-manchester-2','cs-arrive-delhi-1','cs-arrive-delhi-2','cs-arrive-tea-1','cs-arrive-tea-2',
 'cs-arrive-goldcoast-1','cs-arrive-goldcoast-2','cs-arrive-congo-1','cs-arrive-congo-2','cs-quiet','cs-end-1','cs-end-2','cs-arrive-berlin-1','cs-arrive-berlin-2'];
 const plants=['manchester','delhi','tea','goldcoast','congo','berlin'].map(p=>'terr-plant-'+p);
 G.CUTSCENE_ASSET_SPEC=[...stills.map(n=>({file:n+'.png',size:'1536x1024',part:/berlin/.test(n)?'Berlin 1871: terrarium cut-scenes':'Terrarium cinematic',prompt:'Generation history: tools/terrarium-art-generation.json; Berlin and revisions: tools/berlin-art-generation.json'})),
 ...plants.map(n=>({file:n+'.png',size:'1024x1024',part:/berlin/.test(n)?'Berlin 1871: terrarium cut-scenes':'Terrarium plant overlay',transparent:true,prompt:'Generation history: tools/terrarium-art-generation.json; Berlin and revisions: tools/berlin-art-generation.json'}))];
 G.CUTSCENE_ASSET_SPEC.push(...['manchester','delhi','tea','goldcoast','congo','berlin'].map(p=>({file:'cs-arrive-'+p+'-2-fg.png',size:'1536x1024',transparent:true,part:'Cinematic foreground',prompt:'tools/berlin-art-generation.json'})));
 G.ASSET_SPEC.push(...G.CUTSCENE_ASSET_SPEC);
})();
