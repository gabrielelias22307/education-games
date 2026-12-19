/* Additional painted character animation; the previous 158 play pictures are preserved. */
(function () {
  const entry = {
    file:'spr-davis-side-walk.png', size:'2172x724', part:'Interface motion: painted walking cycle',
    use:'Four equal side-profile walking frames, feet aligned, transparent background.',
    prompt:'See tools/interface-motion-art.json for the exact built-in image-generation prompt and reference.'
  };
  const extras=[entry,
    {file:'spr-chai-serve-frames.png',size:'2172x724',frames:4,registerFeet:true,part:'Living scenes: tea-serving routine',use:'Four registered tea-serving gestures.',prompt:'Exact prompts and source references: tools/living-scenes-art.json.'},
    {file:'spr-bangura-steer-frames.png',size:'2172x724',frames:4,registerFeet:true,part:'Living scenes: steering routine',use:'Four registered steering gestures.',prompt:'Exact prompts and source references: tools/living-scenes-art.json.'}
  ];
  extras.push(
    {file:'spr-teacher-explain-frames.png',size:'1536x1024',frames:8,columns:4,registerFeet:true,pixel:true,part:'Motion polish: teacher explanation',use:'Eight cels, four-by-two source grid, flattened and registered for playback.',prompt:'Exact prompt and transparency edit: tools/motion-polish-art.json.'},
    {file:'spr-quayson-read-frames.png',size:'1536x1024',frames:8,columns:4,registerFeet:true,part:'Motion polish: Quayson reading',use:'Eight cels, four-by-two source grid, flattened and registered for playback.',prompt:'Exact prompt and transparency edit: tools/motion-polish-art.json.'}
  );
  G.ASSET_SPEC.push(...extras); G.ASSETS.push(...extras.map(e=>e.file));
})();
