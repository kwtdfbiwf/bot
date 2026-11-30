// Building a home. One clock and one pose owner; all placements are absolute.
const homeStates=()=>chapter.startsWith('home-');
let homeReady=false,homeEpoch=0,homeStage=0,homeObjects=[],homeLookup=new Map(),homePacks={};
let homeFind=null,homeDrag=null,homeSuppressUntil=0,homeMove=null,homeSitting=0,homeSitTarget=0;
let homeActor={x:0,y:0,z:0},homeProgress=0,homeRugAngle=-7,homeRugTarget=-7,homeLampProgress=0;
let homeFloorRadius=null,homeWallLight=null,homeRadiusTarget=0,homeLampOn=false,homeLightProgress=0;
let homeBoxPlaced=false,homeBlanketPlace='',homeSeatDust=[],homeLegs=[],homeAudio=null;
let homeBulbFlight=0,homeMothFlight=0,homeLitCount=-1,homeKeyboardHold=false,homeMothGarden=false,homeBulbGlow=null,homeLampPool=null;
let homeCushionAt={x:165,y:40,z:80},homeCushionFlight=null,homeBlanketAt={x:-210,y:17,z:-431},homeBlanketTween=null,homeReturn=null,homePlugAt={x:-280,y:185,z:-770};
let homeMothTween=null,homeBlanketRotation=0,homeBlanketScale={x:1,y:1,z:1};
let homePoint={x:0,y:0,z:0},homeRugRevealAt=-1;
const homeSeat={x:-335,y:0,z:155},homeShelfBox={x:-180,y:80,z:-25};
const homeSlippersAt={x:-100,y:6.6,z:15};
const homeSeatDustPoints=[];
for(const x of [-510,-445,-380])for(const z of [90,260])homeSeatDustPoints.push({x,y:109.4,z});
const homeDefinitions={
 rug:['Interior Fringed Rug',/^Interior (Round Woven Rug|Rug )/],
 lamp:['Interior Table Lamp',/^Interior (Lamp |Shade )/],
 cabinet:['Interior Bedside Cabinet',/^Interior (Cabinet |Bedside Book|Bedside Letter)/],
 bed:['Interior Daybed',/^Interior (Cot |Daybed |Pillow Seam)/],
 window:['Interior Window',/^Interior (Window |Triangular Window)/],
 garland:['Interior Bulb Garlands',/^Interior (Draped Cable |Golden Bulb |Bulb Socket )/],
 roll:['Home Rolled Rug',/^Home Rug Roll /],
 thread:['Home Loose Thread',/^Home Thread /],
 cable:['Home Lamp Cable',/^Home Cable /],
 cover:['Home Daybed Cover',/^Home Cover /],
 blanket:['Home Folded Blanket',/^Home Blanket /],
 connector:['Home Connector',/^Home Connector /],
 plug:['Home Loose Plug',/^Home Plug /],
 cord:['Home Garland Pull',/^Home Pull /],
 dust:['Home Seat Dust',/^Home Seat Dust /],
 slippers:['Interior Slippers',/^Interior Slipper /]
};
async function homeObject(name){
 if(!homeLookup.has(name)){const o=await spline.findObjectByName(name);if(!o)throw new Error('Missing home asset: '+name);homeLookup.set(name,o);}
 return homeLookup.get(name);
}
function homeWrite(name,props){const o=homeLookup.get(name);if(o)return update(o.id,props);return Promise.resolve();}
async function homePack(key,visible,searchOnly=false){
 const p=homePacks[key];if(!p)return;
 await Promise.all(p.members.map(o=>update(o.id,{visible:visible&&o.name!=='Home Blanket Draped Cloth'&&(!searchOnly||o.id!==p.root.id)&&(!/^(Interior Golden Bulb|Interior Bulb Socket) /.test(o.name)||Number(o.name.split(' ').at(-1))%2===0)})));
}
function homeAfter(seconds,fn){const token=homeEpoch;after(seconds,()=>{if(token===homeEpoch)fn();});}
function homeSay(lines,done,options={}){
 const token=homeEpoch,list=Array.isArray(lines)?lines:[lines];let index=0;
 function next(){if(token!==homeEpoch)return;if(index<list.length)speak(list[index++],next,options);else done?.();}next();
}
function homeChoices(a,b){
 $('home-choices').hidden=false;
 for(const [id,entry] of [['home-a',a],['home-b',b]]){$(id).textContent=entry[0];$(id).onclick=()=>{$('home-choices').hidden=true;entry[1]();};}
}
async function prepareHome(){
 await Promise.all([roomBoot,shelfBoot,collectionBoot,twoBoot]);
 const all=await spline.getAllObjects();
 homeObjects=all.filter(o=>o.name.startsWith('Interior ')||o.name.startsWith('Home '));
 for(const o of homeObjects)homeLookup.set(o.name,o);
 await homeObject('Home Story Props');await homeObject('Interior Home');await prepareAnimationPolish(all);
 for(const [key,[name,pattern]] of Object.entries(homeDefinitions)){
   const root=await homeObject(name),members=[root,...all.filter(o=>o.id!==root.id&&pattern.test(o.name))];
   homePacks[key]={root,members,meshes:members.filter(o=>o.type==='Mesh')};
 }
 for(const side of [-1,1])for(const [part,y,z] of [['Toe Armor',-88,36],['Sole',-97.5,13],['Foot',-87.5,13],['Shin Plate',-65,22],['Shin',-66,1]]){
   homeLegs.push({object:await homeObject('Leg '+side+' '+part),side,part,base:{x:0,y,z}});
 }
 for(let i=0;i<6;i++)homeSeatDust.push({object:await homeObject('Home Seat Dust '+i),point:homeSeatDustPoints[i],clean:0});
 for(const key of ['thread','roll','cable','lamp','bed','blanket','connector']){
   const pack=homePacks[key],colors={};
   for(const m of pack.meshes)colors[m.name]=[/Brass|Stem|Binding|Socket|Connector|Plug/.test(m.name)?'#ad7840':/Cable/.test(m.name)?'#50402b':key==='thread'?'#b26b58':key==='roll'?'#a4443d':key==='blanket'?'#a88169':'#c6b49c'];
   await prepareSearchLight(pack.root,key==='lamp'?pack.meshes.filter(m=>m.name!=='Interior Lamp Bulb'):pack.meshes,{colors,textured:key==='thread'?[]:pack.meshes.filter(m=>m.name!=='Home Blanket Draped Cloth').map(m=>m.name),warm:key==='lamp'?['Interior Lamp Shade','Interior Shade Top']:[],fade:key==='roll'});
 }
 if(spline.createCustomMaterial&&spline.setMaterial){
   try{
     const first=all.find(o=>o.name.startsWith('Interior Floor Plank '));
     const wood=first&&spline.getTexture?await spline.getTexture(first.id):null;
     const floor=await spline.createCustomMaterial(three=>{
       const {tsl}=three,m=new three.MeshPhysicalNodeMaterial();homeFloorRadius=tsl.uniform(0);
       m.roughness=.92;m.metalness=0;m.specularIntensity=0;
       homeFloorActor=tsl.uniform(new three.Vector2(0,0));homeFloorLamp=tsl.uniform(0);homeFloorGarland=tsl.uniform(0);
       const floorPoint=tsl.vec2(tsl.positionWorld.x,tsl.positionWorld.z);
       const distance=floorPoint.sub(tsl.vec2(0,120)).length();
       const fade=tsl.float(1).sub(tsl.smoothstep(homeFloorRadius.mul(.65),homeFloorRadius.max(1),distance));
       const contact=tsl.float(1).sub(tsl.smoothstep(65,235,floorPoint.sub(homeFloorActor).length())).mul(.42);
       const lampPool=tsl.float(1).sub(tsl.smoothstep(80,440,floorPoint.sub(tsl.vec2(-77,-560)).length())).mul(homeFloorLamp).mul(.65);
       const garlandPool=tsl.float(1).sub(tsl.smoothstep(200,1250,floorPoint.sub(tsl.vec2(0,-180)).length())).mul(homeFloorGarland).mul(.38);
       const illumination=fade.mul(.22).max(contact).add(lampPool).add(garlandPool);
       // Sample along the boards in world units, rather than stretching the
       // same faint UV patch over every face. Grain stays visible under the pool.
       const boardX=tsl.positionWorld.x.add(750).div(150).floor(),boardZ=tsl.positionWorld.z.add(805).div(310).floor();
       const board=boardX.mul(17.1).add(boardZ.mul(7.9)).sin();
       const grainUv=tsl.vec2(tsl.positionWorld.z.mul(1/520).add(board.mul(.37)),tsl.positionWorld.x.mul(1/170).add(board.mul(.19))).fract();
       const base=tsl.vec3(.39,.3,.21),albedo=wood?.texture?tsl.mix(base,tsl.texture(wood.texture,grainUv).rgb,tsl.float(.9)):base;
       // Keep the story's reveal mask on the albedo, but let scene lights and
       // shadow maps shade it. No emissive floor: furniture can cast onto it.
       m.colorNode=albedo.mul(board.mul(.10).add(.96)).mul(illumination);
       m.transparent=false;m.depthWrite=true;m.depthTest=true;return m;
     });
     for(const o of all.filter(o=>o.name.startsWith('Interior Floor Plank ')))await spline.setMaterial(o.id,floor);
   }catch(error){console.warn('Home floor fade:',error.message);}
 }
 try{
   const light=await spline.createCustomMaterial(three=>{
     const m=new three.MeshBasicNodeMaterial();homeBulbGlow=three.tsl.uniform(0);
     m.colorNode=three.tsl.mix(three.tsl.vec3(.12,.09,.05),three.tsl.vec3(2.5,1.8,.85),homeBulbGlow);m.toneMapped=false;m.depthWrite=true;return m;
   });await spline.setMaterial((await homeObject('Interior Lamp Bulb')).id,light);
   const grain=spline.getTexture?await spline.getTexture('Interior Back Wall Plank 0'):null;
   // Each family follows its actual board direction. All three share the
   // original reveal and lamp uniforms, so texture cannot expose an unearned wall.
   for(const [kind,pattern] of [
     ['wall',/^Interior Back Wall Plank /],
     ['roof',/^Interior (Sloped Ceiling |Ridge)/],
     ['rafter',/^Interior (Roof Rafter |Base Rail)/]
   ]){
     const wood=await spline.createCustomMaterial(three=>{
       const {tsl}=three,m=new three.MeshPhysicalNodeMaterial();
       m.roughness=.94;m.metalness=0;m.specularIntensity=0;
       if(!homeWallLight){homeWallLight=tsl.uniform(0);homeLampPool=tsl.uniform(0);}
       const delta=tsl.positionWorld.sub(tsl.vec3(-77,220,-817));
       const pool=tsl.float(1).sub(tsl.smoothstep(100,420,delta.length())).mul(.48).mul(homeLampPool);
       const p=tsl.positionLocal||tsl.positionWorld;
       const grainUv=(kind==='wall'?tsl.vec2(tsl.positionWorld.y.mul(1/500),tsl.positionWorld.x.mul(1/155)):
         kind==='roof'?tsl.vec2(p.z.mul(1/500),p.x.mul(1/155)):tsl.vec2(p.y.mul(1/500),p.x.mul(1/100))).fract();
       const base=tsl.vec3(.31,.17,.075),albedo=grain?.texture?tsl.mix(base,tsl.texture(grain.texture,grainUv).rgb,tsl.float(.9)):base;
       const board=kind==='wall'?tsl.positionWorld.x.add(712.5).div(75).floor():tsl.positionWorld.y.sub(13).div(80).floor();
       const tone=board.mul(13.7).sin().mul(.075).add(.96);
       m.colorNode=albedo.mul(tone).mul(kind==='rafter'?.65:1).mul(tsl.mix(pool,tsl.float(1),homeWallLight));
       m.transparent=false;m.depthWrite=true;m.depthTest=true;return m;
     });
     for(const o of homeObjects.filter(o=>pattern.test(o.name)))await spline.setMaterial(o.id,wood);
   }
 }catch(error){console.warn('Home practical fade:',error.message);}
 await Promise.all(homeObjects.map(o=>update(o.id,{visible:false})));
 homeReady=true;
}
const homeBoot=prepareHome().catch(error=>{console.error('Home chapter:',error);});
async function activateHome(){
 await homeBoot;if(!homeReady)throw new Error('Home assets are not ready');
 await homeWrite('Interior Home',{visible:true});await homeWrite('Home Story Props',{visible:true});
 document.body.dataset.roomPreview='false';roomPreview=false;
}
async function showHomeStage(stage){
 const token=homeEpoch;await activateHome();if(token!==homeEpoch)return;homeStage=stage;
 if(stage>=1){
   homeRadiusTarget=stage>=5?1250:stage>=3?820:stage>=2?700:600;
   await homePack('rug',true);releaseSearchLight(homePacks.rug.root);
   for(const o of homeObjects.filter(o=>o.name.startsWith('Interior Floor Plank ')))update(o.id,{visible:true});
   await update(roomGround.id,{visible:false});
 }
 if(stage>=2){
   await homePack('lamp',true);if(token!==homeEpoch)return;releaseSearchLight(homePacks.lamp.root);await homePack('cabinet',true);if(token!==homeEpoch)return;homeLampOn=true;
   for(const o of homeObjects.filter(o=>/^Interior Back Wall Plank (7|8|9|10)$/.test(o.name)))update(o.id,{visible:true});
   await homeWrite('Interior Practical Lamp',{visible:true});
 }
 if(stage>=3){await homePack('bed',true);releaseSearchLight(homePacks.bed.root);}
 if(stage>=4){await homePack('slippers',true);await homeWrite('Interior Slippers',{position:homeSlippersAt});}
 if(stage>=5){
   await homePack('garland',true);await homePack('window',true);
   for(const o of homeObjects.filter(o=>/^Interior (Back Wall Plank |Sloped Ceiling |Roof Rafter |Ridge|Base Rail|Practical )/.test(o.name)))update(o.id,{visible:true});
 }
}
async function revealCompleteHome(){
 await homeBoot;
 for(const o of homeObjects){
   const hidden=o.name.startsWith('Home ')||o.name==='Interior Floor Starter'||o.name==='Interior Mirror Amber Reflection'||(/^(Interior Golden Bulb|Interior Bulb Socket) /.test(o.name)&&Number(o.name.split(' ').at(-1))%2!==0);
   update(o.id,{visible:!hidden});
 }
 if(homeFloorLamp)homeFloorLamp.value=1;if(homeFloorGarland)homeFloorGarland.value=1;if(homeFloorRadius)homeFloorRadius.value=2500;if(homeBulbGlow)homeBulbGlow.value=1;if(homeWallLight)homeWallLight.value=1;if(homeLampPool)homeLampPool.value=1;const warmth=searchLights.get(homePacks.lamp.root.id)?.warmth;if(warmth)warmth.value=1;
}
async function resetHomeStory(){
 homeEpoch++;homeShortFinale=false;homeSeatSlide=null;document.body.dataset.storyComplete='false';homeRugRevealAt=-1;$('chapter-fade').hidden=true;$('chapter-fade').style.opacity='0';homeRugAngle=homeRugTarget=0;resetAnimationPolish();homeMothTween=null;homeBlanketRotation=0;homeBlanketScale={x:1,y:1,z:1};releaseHomeDrag({},true);homeReturn=null;homeSuppressUntil=0;homePlugAt={x:-280,y:185,z:-770};homeFind=null;homeDrag=null;homeMove=null;homeStage=0;homeSitTarget=homeSitting=0;homeActor={x:0,y:0,z:0};homeBoxPlaced=false;homeBlanketPlace='';homeLampOn=false;homeRadiusTarget=0;homeLightProgress=0;homeProgress=0;homeLampProgress=0;homeKeyboardHold=false;homeLitCount=-1;homeCushionFlight=null;homeBlanketTween=null;homeMothGarden=false;homeCushionAt={x:165,y:40,z:80};homeBlanketAt={x:-210,y:17,z:-431};
 for(const id of ['home-find','home-interact','home-place','home-choices','home-blanket'])$(id).hidden=true;
 document.body.dataset.homeDragging='false';await homeBoot;
 for(const o of homeObjects)update(o.id,{visible:false});
 if(homeFloorRadius)homeFloorRadius.value=0;if(homeBulbGlow)homeBulbGlow.value=0;if(homeWallLight)homeWallLight.value=0;if(homeLampPool)homeLampPool.value=0;const warmth=searchLights.get(homePacks.lamp.root.id)?.warmth;if(warmth)warmth.value=0;
 homeWrite('Home Loose Plug',{position:homePlugAt});
 homeWrite('Interior Lamp Bulb',{position:{y:311},rotation:{z:0}});
 Object.assign(storyCamera,{x:200,y:420,z:1100});update(roomCamera.id,{position:{...storyCamera}});
 write('Robot',{position:{x:0,y:0,z:0}});
 for(const part of homeLegs)update(part.object.id,{position:part.base,rotation:{x:0,y:0,z:0}});
 for(const d of homeSeatDust){d.clean=0;update(d.object.id,{visible:true,material:{alpha:100}});}
 homeWrite('Interior Daybed Pillow',{position:{x:0,y:132,z:-160},rotation:{x:18,y:0,z:-7}});
 homeWrite('Home Daybed Cover',{position:{x:0,y:0,z:0},scale:{x:1,y:1,z:1}});
 homeWrite('Home Folded Blanket',{position:{x:-210,y:17,z:-431},rotation:{x:0,y:0,z:0},scale:{x:1,y:1,z:1}});
 homeWrite('Interior Fringed Rug',{position:{x:0,y:0,z:0},scale:{x:1,y:1,z:1},rotation:{y:0}});
 homeWrite('Home Rolled Rug',{visible:false,position:{x:0,y:32,z:75},rotation:{x:0,y:0,z:0},scale:{x:1,y:1,z:1}});
 const rugOpacity=searchLights.get(homePacks.roll.root.id)?.opacity;if(rugOpacity)rugOpacity.value=1;
 homeWrite('Interior Slippers',{position:homeSlippersAt});
 homeWrite('Home Garland Pull',{position:{x:-230,y:250,z:-770},scale:{x:1,y:1,z:1}});homeWrite('Home Pull Handle',{scale:{y:1}});
}
function homeStep(stage){
 finishHomeReturn();
 if(homeDrag){try{homeDrag.el.releasePointerCapture?.(homeDrag.id);}catch{}homeSuppressUntil=storyNow()+300;}
 enter(stage);homeProgress=0;homeFind=null;$('home-find').hidden=true;$('home-interact').hidden=true;$('home-place').hidden=true;$('home-choices').hidden=true;$('home-blanket').hidden=true;clearShelfFeedback();$('home-interact').disabled=false;
 homeDrag=null;document.body.dataset.homeDragging='false';$('collect-cap').hidden=true;$('shelf-book').hidden=true;$('choice').hidden=true;$('pet').hidden=true;$('five').hidden=true;
}
function homeAim(angle){yawTarget=yaw+(((angle-yaw)%360+540)%360-180);}
function walkHome(points,done){
 homeMove={points:[{...homeActor},...points],segment:0,elapsed:0,duration:0,done,gait:null};
 homeMove.duration=Math.max(.8,Math.hypot(points[0].x-homeActor.x,points[0].z-homeActor.z)/100);
 resetSpeech();$('dialogue').hidden=false;$('dialogue').textContent='...';$('home-interact').disabled=true;
}
async function findHomeThing(key,point,stage,text,objectiveText){
 const token=homeEpoch;await activateHome();if(token!==homeEpoch)return;
 homeStep(stage);const pack=homePacks[key];await homePack(key,true,true);if(token!==homeEpoch)return;
 homeFind={key,point,pack};revealFoundObject('home-'+key,pack.root,pack.meshes,screenPoint(point.x,point.y,point.z));$('home-find').hidden=false;$('home-find').setAttribute('aria-label',objectiveText);$('spark').hidden=false;objective(objectiveText);hideWaiting();if(text)homeSay(text);
}
function hideWaiting(){if($('dialogue').textContent==='...'){$('dialogue').hidden=true;$('dialogue').textContent='';}}
function homeTask(label,point){hideWaiting();homePoint=point;$('home-interact').hidden=false;$('home-interact').setAttribute('aria-label',label);objective(label);}
async function beginHomeStory(){
 const token=homeEpoch;await homeBoot;if(token!==homeEpoch)return;
 await activateHome();homeStep('home-box');homePack('thread',true);
 homeSay(['i wanna put the box in the shelf'],()=>homeTask('Put the box on the shelf',boxAt));
}
async function boxOnShelf(){
 homeDrag=null;homeBoxPlaced=true;homeStep('home-box-settle');homeSound('click');objective('');
 const from={...boxAt},started=chapterTime;
 homeBoxPlaced={from,started};
 homeAfter(1.2,()=>{homeBoxPlaced=true;homeSay('There.',()=>{
   homeStep('home-thread');homeSay(['Oh. Something is caught on my foot.'],()=>findHomeThing('thread',{x:30,y:4,z:70},'home-rug-find',null,'Look at the loose string'));
 });});
}
function rollFound(){
 const token=homeEpoch;
 restoreFoundObject(homePacks.thread.root,homePacks.thread.meshes);
 homeStep('home-rug-fade');resetSpeech();$('dialogue').hidden=true;$('spark').hidden=true;
 homeRugRevealAt=-1;homeRugAngle=homeRugTarget=0;
 $('chapter-fade').hidden=false;$('chapter-fade').style.opacity='0';
 homeAfter(.7,async()=>{
   await showHomeStage(1);if(token!==homeEpoch||chapter!=='home-rug-fade')return;
   await Promise.all([homePack('roll',false),homePack('thread',false)]);
   if(token!==homeEpoch||chapter!=='home-rug-fade')return;
   await homeWrite('Interior Fringed Rug',{position:{x:0,y:0,z:0},rotation:{y:0},scale:{x:1,y:1,z:1}});
   if(token!==homeEpoch||chapter!=='home-rug-fade')return;
   homeRugRevealAt=chapterTime;homeSound('cloth');
 });
}
function settleRug(angle){
 homeRugTarget=angle;homeStep('home-rug-settle');objective('');
 homeAfter(1,()=>homeSay('That’s nicer.',()=>{
   beginShortHomeFinale();
 }));
}
function cableFound(){findHomeThing('lamp',{x:-77,y:285,z:-560},'home-lamp-find',null,'Follow the cable');}
function lampFound(){
 restoreFoundObject(homePacks.lamp.root,homePacks.lamp.meshes);homePack('cable',false);homeStep('home-lamp-approach');homeWrite('Interior Lamp Bulb',{visible:true});homePack('cabinet',true);objective('');$('spark').hidden=true;
 homeSay('Could you hold that bit?',()=>walkHome([{x:85,y:0,z:-440}],()=>{
   homeAim(180);homeStep('home-lamp-hold');homeTask('Hold the lamp steady',{x:-77,y:311,z:-560});
 }));
}
function lampFixed(){
 homeStep('home-lamp-switch');homeAim(frontYaw);homeTask('Turn on the lamp',{x:-77,y:230,z:-500});homeSound('click');
}
async function lampOn(){
 homeStep('home-lamp-warm');objective('');await showHomeStage(2);homeSound('click');flyHomeMoth({x:-77,y:409,z:-560},2);
 homeSay('Now you can put your light down.',()=>walkHome([{x:20,y:0,z:-250},{x:0,y:0,z:0}],()=>{
   homeAim(frontYaw);homeStep('home-creak');homeSound('creak');
   homeSay('That wasn’t me.',()=>findHomeThing('bed',{x:-445,y:100,z:155},'home-bed-find',null,'Find where the sound came from'));
 }));
}
function bedFound(){
 restoreFoundObject(homePacks.bed.root,homePacks.bed.meshes);homePack('cover',true);homeStep('home-cover');$('spark').hidden=true;
 // The loose cushion is physically on the floor until the player replaces it.
 homeWrite('Interior Daybed Pillow',{position:{x:165,y:40,z:80},rotation:{x:-7,y:15,z:12}});homeWrite('Interior Pillow Seam',{visible:false});
 homeTask('Uncover the seat',{x:-310,y:100,z:340});
 walkHome([{x:-190,y:0,z:290}],()=>homeAim(-90));
}
function coverRemoved(){
 homePack('cover',false);homeStep('home-bed-clean');homePack('dust',true);homeTask('Clean the seat',{x:-445,y:109,z:180});homeSound('cloth');
}
function cleanHomeSeat(a,b){
 let changed=false;
 for(const d of homeSeatDust){
   if(d.clean>=1)continue;const p=screenPoint(d.point.x,d.point.y,d.point.z),near=distanceToStroke(p,a,b);
   if(near>=45)continue;d.clean=clamp(d.clean+(1-near/45)*Math.min(1,Math.hypot(b.x-a.x,b.y-a.y)/35));changed=true;
   update(d.object.id,{visible:d.clean<.98,material:{alpha:100*(1-d.clean)}});
 }
 if(changed)puffShelfDust(b.x,b.y);
 if(homeSeatDust.every(d=>d.clean>=.8)){
   homePack('dust',false);homeStep('home-cushion');homeTask('Put the cushion back',{x:-280,y:40,z:235});
 }
}
function cushionPlaced(){
 homeCushionFlight={from:{...homeCushionAt},started:chapterTime,cursor:placementCursor()};homeStep('home-cushion-settle');objective('');homeSound('cloth');
 homeAfter(1.1,()=>{
   homeWrite('Interior Pillow Seam',{visible:true});showHomeStage(3);
   walkHome([{x:-235,y:0,z:155},{...homeSeat}],()=>{
     homeAim(90);homeSitTarget=1;homeStep('home-sitting');homeSound('creak');
     homeAfter(2,()=>homeSay('It does that.',()=>homeAfter(1.5,()=>{
       homeStep('home-blanket-intro');homeSay('There’s a corner sticking out.',()=>findHomeThing('blanket',{x:-210,y:20,z:-431},'home-blanket-find',null,'Find the loose corner'));
     })));
   });
 });
}
function blanketFound(){
 restoreFoundObject(homePacks.blanket.root,homePacks.blanket.meshes);homePack('slippers',true);homeWrite('Interior Slippers',{position:homeSlippersAt});
 homeStep('home-blanket');$('spark').hidden=true;homeSound('cloth');
 homeSay('These are very small beds.',()=>{
   homeTask('Make it comfortable',{x:-210,y:20,z:-431});
   homeChoices(['On the bed',()=>placeBlanket('bed')],['Over your knees',()=>placeBlanket('lap')]);
 });
}
function placeBlanket(where){
 homeStep('home-blanket-settle');homeSound('cloth');objective('');
 moveHomeBlanket(where,2,false,null,placementCursor());showHomeStage(4);
 homeAfter(2.1,()=>homeSay('Should we leave it like this?',()=>homeChoices(['Yes, just like this',startHomeLights],['Try the other place',()=>placeBlanket(homeBlanketPlace==='lap'?'bed':'lap')])));
}
function startHomeLights(){
 homeStep('home-moth-up');objective('');flyHomeMoth({x:-220,y:682,z:-581},3);
 homeAfter(2,()=>homeSay('What did you find?',()=>findHomeThing('connector',{x:-235,y:150,z:-770},'home-connector-find',null,'Follow the moth')));
}
function connectorFound(){
 restoreFoundObject(homePacks.connector.root,homePacks.connector.meshes);homeStep('home-stand');$('spark').hidden=true;objective('');
 const stand=()=>{homeSitTarget=0;homeAfter(1.8,()=>walkHome([{x:-320,y:0,z:155},{x:-320,y:0,z:-700},{x:-180,y:0,z:-700}],()=>{
   homeAim(180);homeStep('home-connect');homePack('plug',true);homeTask('Join the ends',{...homePlugAt});
 }));};
 if(homeBlanketPlace==='lap')moveHomeBlanket('bed',1.1,false,stand);else stand();
}
function endsJoined(){
 homeStep('home-pull');homePack('plug',false);homePack('cord',true);homeSound('click');homeTask('Pull the cord',{x:-230,y:130,z:-770});
}
function homeLightsOn(){
 if(homeShortFinale){lightShortHome();return;}
 homeStep('home-lights');objective('');homeProgress=0;homeLightProgress=0;homeLitCount=-1;homeSound('click');homePack('cord',false);homePack('connector',false);
 homePack('garland',true).then(()=>{for(let i=0;i<48;i++)homeWrite('Interior Golden Bulb '+i,{visible:false});});
 for(const o of homeObjects.filter(o=>/^Interior (Back Wall Plank |Sloped Ceiling |Roof Rafter |Ridge|Base Rail)/.test(o.name)))update(o.id,{visible:true});
 homeAfter(3.3,()=>{
   showHomeStage(5);homeAim(frontYaw);
   homeSay('There’s more of it than I thought.',()=>walkHome([{x:-320,y:0,z:-700},{x:-320,y:0,z:155},{...homeSeat}],()=>{
     homeAim(90);homeSitTarget=1;homeStep('home-evening');
     homeAfter(2,()=>homeSay('Are you comfortable?',()=>{homeStep('home-quiet');objective('');$('shelf-book').hidden=false;hideSpeechAfter(5,homeAfter);}));
   }));
 });
}
function homeComment(line){homeSay(line,()=>hideSpeechAfter(3,homeAfter));}
$('home-blanket').onclick=()=>{
 if(chapter!=='home-quiet')return;
 moveHomeBlanket(homeBlanketPlace==='lap'?'bed':'lap');
 homeComment('Like that?');
};
$('home-find').onfocus=()=>{if(homeFind&&keyboardFocus()){revealFocus='home-'+homeFind.key;}};
$('home-find').onclick=e=>{
 if(!homeFind||!canDiscover('home-'+homeFind.key,e))return;
 const actions={'home-rug-find':rollFound,'home-cable-find':cableFound,'home-lamp-find':lampFound,'home-bed-find':bedFound,'home-blanket-find':blanketFound,'home-connector-find':connectorFound};actions[chapter]?.();
};
function activateHomeTask(){
 const actions={'home-quiet':()=>homeComment('I saved you some room.'),'home-box':boxOnShelf,'home-lamp-switch':lampOn,'home-cushion':cushionPlaced,'home-connect':endsJoined,'home-pull':homeLightsOn};
 if(actions[chapter]){actions[chapter]();return;}
 if(chapter==='home-lamp-hold'){homeKeyboardHold=true;return;}
 if(chapter==='home-bed-clean'){
   const d=homeSeatDust.find(d=>d.clean<.8);if(d){const p=screenPoint(d.point.x,d.point.y,d.point.z);showShelfCloth(p.x,p.y);cleanHomeSeat({x:p.x-50,y:p.y},{x:p.x+50,y:p.y});}return;
 }
 if(chapter==='home-cover'){homeProgress=clamp(homeProgress+.22);if(homeProgress>=1)coverRemoved();}
}
$('home-interact').onclick=e=>{if((e?.detail||0)>0&&storyNow()<homeSuppressUntil)return;activateHomeTask();};
$('home-place').onclick=()=>{if(chapter==='home-quiet'){homeMothGarden=true;flyHomeMoth({x:145,y:68,z:86},3);homeComment('It seems happy here.');}else activateHomeTask();};
$('home-interact').onkeydown=e=>{
 if(['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(e.key)){e.preventDefault();activateHomeTask();}
};
$('home-interact').onpointerdown=e=>{
 if(e.button>0||e.isPrimary===false||homeDrag||!homeStates()||homeMove)return;
 // A fresh tap may activate these buttons; releases from an older drag may not.
 if(['home-lamp-switch','home-quiet'].includes(chapter)){homeSuppressUntil=0;return;}
 if(!['home-box','home-cover','home-bed-clean','home-cushion','home-blanket','home-connect','home-pull','home-lamp-hold'].includes(chapter))return;
 finishHomeReturn();
 e.currentTarget.setPointerCapture?.(e.pointerId);homeSuppressUntil=storyNow()+400;
 homeDrag={id:e.pointerId,kind:chapter,el:e.currentTarget,start:{x:e.clientX,y:e.clientY},last:{x:e.clientX,y:e.clientY},progress:homeProgress,boxFrom:{...boxAt},cushionFrom:{...homeCushionAt},blanketFrom:{...homeBlanketAt},plugFrom:{...homePlugAt}};
 document.body.dataset.homeDragging='true';if(chapter==='home-bed-clean')showShelfCloth(e.clientX,e.clientY);
};
window.addEventListener('pointermove',e=>{
 const drag=homeDrag;if(!drag||drag.id!==e.pointerId)return;
 const p={x:e.clientX,y:e.clientY};
 if(drag.kind==='home-box'){
   boxAt=homeDragPoint(p.x,p.y,80,boxAt);capAt={x:boxAt.x,y:boxAt.y+7,z:boxAt.z};
   $('home-place').hidden=false;place($('home-place'),screenPoint(homeShelfBox.x,homeShelfBox.y,homeShelfBox.z));
 }else if(drag.kind==='home-cover')homeProgress=clamp(drag.progress+Math.hypot(p.x-drag.start.x,p.y-drag.start.y)/150);
 else if(drag.kind==='home-bed-clean'){showShelfCloth(p.x,p.y);cleanHomeSeat(drag.last,p);}
 else if(drag.kind==='home-cushion'){
   const q=homeDragPoint(p.x,p.y,95,{x:homeCushionAt.x-445,y:95,z:homeCushionAt.z+155});homeCushionAt={x:q.x+445,y:q.y,z:q.z-155};homeWrite('Interior Daybed Pillow',{position:homeCushionAt});$('home-place').hidden=false;place($('home-place'),screenPoint(-445,132,-5));
 }else if(drag.kind==='home-blanket'){
   const q=homeDragPoint(p.x,p.y,135,homeBlanketAt);homeBlanketAt=q;homeWrite('Home Folded Blanket',{position:q});
 }else if(drag.kind==='home-connect'){homePlugAt=homeDragPoint(p.x,p.y,190,homePlugAt);homeWrite('Home Loose Plug',{position:homePlugAt});}
 else if(drag.kind==='home-pull')homeProgress=clamp((p.y-drag.start.y)/40);
 drag.last=p;
});
// Intersect the actual horizontal plane. Rays above the horizon keep the last
// safe position instead of clamping a negative depth into the camera foreground.
function homeDragPoint(x,y,height,last){
 const ray=cameraRay(x,y),depth=(height-storyCamera.y)/ray.y;
 if(!Number.isFinite(depth)||depth<=0||depth>5000)return {...last};
 return {x:bounded(storyCamera.x+depth*ray.x,-650,650),y:height,z:bounded(storyCamera.z+depth*ray.z,-900,650)};
}
function setHomeReturnPoint(kind,point){
 if(kind==='home-cushion'){homeCushionAt=point;homeWrite('Interior Daybed Pillow',{position:point});}
 if(kind==='home-blanket'){homeBlanketAt=point;homeWrite('Home Folded Blanket',{position:point});}
 if(kind==='home-connect'){homePlugAt=point;homeWrite('Home Loose Plug',{position:point});}
}
function finishHomeReturn(){if(homeReturn){setHomeReturnPoint(homeReturn.kind,homeReturn.to);homeReturn=null;}}
function returnHomeObject(drag){
 if(drag.kind==='home-box'){boxAt={...drag.boxFrom};capAt={x:boxAt.x,y:boxAt.y+7,z:boxAt.z};}
 const positions={'home-cushion':[homeCushionAt,drag.cushionFrom],'home-blanket':[homeBlanketAt,drag.blanketFrom],'home-connect':[homePlugAt,drag.plugFrom]};
 const pair=positions[drag.kind];if(pair)homeReturn={kind:drag.kind,from:{...pair[0]},to:{...pair[1]},started:chapterTime};
 $('home-place').hidden=true;
}
function releaseHomeDrag(e={},cancel=false){
 const drag=homeDrag;if(!drag||(e.pointerId!==undefined&&e.pointerId!==drag.id))return;
 try{drag.el.releasePointerCapture?.(drag.id);}catch{}homeDrag=null;homeSuppressUntil=storyNow()+300;document.body.dataset.homeDragging='false';clearShelfFeedback();
 if(cancel){returnHomeObject(drag);if(drag.kind==='home-pull')homeProgress=0;return;}
 const end=drag.last;
 if(drag.kind==='home-box'){
   const target=screenPoint(homeShelfBox.x,homeShelfBox.y,homeShelfBox.z);if(Math.hypot(end.x-target.x,end.y-target.y)<80)boxOnShelf();else{boxAt=drag.boxFrom;capAt={x:boxAt.x,y:boxAt.y+7,z:boxAt.z};}
 }else if(drag.kind==='home-cover'&&homeProgress>=.98)coverRemoved();
 else if(drag.kind==='home-cushion'){
   const target=screenPoint(-445,132,-5);if(Math.hypot(end.x-target.x,end.y-target.y)<90)cushionPlaced();else returnHomeObject(drag);
 }else if(drag.kind==='home-blanket'){
   const bed=screenPoint(-445,113,260),lap=screenPoint(-290,149,155);if(Math.min(Math.hypot(end.x-bed.x,end.y-bed.y),Math.hypot(end.x-lap.x,end.y-lap.y))<100)placeBlanket(Math.hypot(end.x-bed.x,end.y-bed.y)<Math.hypot(end.x-lap.x,end.y-lap.y)?'bed':'lap');else returnHomeObject(drag);
 }else if(drag.kind==='home-connect'){
   const h=projectedHand(lastPose,'right'),target=screenPoint(h.x,h.y,h.z);if(Math.hypot(end.x-target.x,end.y-target.y)<65)endsJoined();else returnHomeObject(drag);
 }else if(drag.kind==='home-pull'){if(homeProgress>.95)homeLightsOn();else homeProgress=0;}
}
window.addEventListener('pointerup',e=>releaseHomeDrag(e));window.addEventListener('pointercancel',e=>releaseHomeDrag(e,true));window.addEventListener('blur',()=>releaseHomeDrag({},true));
function homeLegPose(side,hip,knee,height=100){
 write('Robot Leg Pivot '+side,{position:{y:height},rotation:{x:hip,y:0,z:0}});
 for(const part of homeLegs.filter(p=>p.side===side)){
   const v=rotateVector({x:0,y:part.base.y+42,z:part.base.z},knee,0,0);
   const foot=['Foot','Sole','Toe Armor'].includes(part.part);
   update(part.object.id,{position:{x:0,y:v.y-42,z:v.z},rotation:{x:foot?-hip:knee,y:0,z:0}});
 }
}
function homePose(p){
 if(!homeStates())return p;
 const t=chapterTime-chapterAt;homeSitting+=(homeSitTarget-homeSitting)*(1-Math.exp(-homePoseDt*3));if(Math.abs(homeSitting-homeSitTarget)<.001)homeSitting=homeSitTarget;
 p.bodyY=26*homeSitting;p.bodyZ=0;p.headX=homeSitting?4:0;p.headY=homeSitting?-70:0;
 for(const side of [-1,1])homeLegPose(side,-75*homeSitting,75*homeSitting,100+26*homeSitting);
 if(homeMove){
   const g=pulse(homeMove.elapsed,0,.25,homeMove.duration-.25,homeMove.duration),step=homeMove.gait?.swing||0;
   p.bodyY=step*1.2;p.leftX=step*5;p.rightX=-step*5;poseHomeGait(homeMove);
 }else if(chapter==='home-thread'){p.headX=10;}
 else if(chapter==='home-box'||chapter==='home-box-settle'){const carry=chapter==='home-box'?1:1-ease(t/1.2);p.leftZ=-45*carry;p.headY=-18*carry;p.headX=12*carry;}
 else if(chapter==='home-lamp-hold'){p.rightX=-80;p.rightZ=25+Math.sin(chapterTime*4)*3;p.headX=12;p.bodyX=8;}
 else if(chapter==='home-cover'){p.leftX=-65;p.rightX=-20;p.bodyY=-8;p.headX=18;}
 else if(chapter==='home-pull'&&homeShortFinale){p.rightX=-10;p.rightZ=125;p.elbowZ=15;p.headY=18;p.headX=-8;}
 else if(chapter==='home-connect'||chapter==='home-pull'){p.rightX=-55;p.rightZ=18;p.elbowZ=35;p.headX=16;}
 else if(chapter==='home-moth-up'||chapter==='home-connector-find'||chapter==='home-lights'){p.headX=-24;p.headY=homeSitting?-50:0;}
 if(homeFind&&gazeActive){const face=bodyScreen(0,317+p.bodyY,75);p.headY=bounded((pointerX-face.x)/innerWidth*45,-25,25);p.headX=bounded((pointerY-face.y)/innerHeight*40,-24,24);}
 if(chapter==='home-quiet'&&!reduced)p.headZ=Math.sin(chapterTime*.5)*1.2;
 if((speechTyping||storyNow()<=speechUntil)&&!homeMove&&!['home-lamp-hold','home-connect','home-pull'].includes(chapter))p.headY=bounded(((frontYaw-yaw)%360+540)%360-180,-80,80);
 return settleHomePose(p);
}
function homeTick(dt){
 if(!homeReady||!homeStates())return;homePoseDt=dt;
 if(homeSeatSlide){
   const s=homeSeatSlide,g=ease((chapterTime-s.started)/1.6);
   homeActor={x:s.from.x+(homeSeat.x-s.from.x)*g,y:0,z:s.from.z+(homeSeat.z-s.from.z)*g};
   if(g===1)homeSeatSlide=null;
 }
 if(homeMove){
   const move=homeMove;move.elapsed+=dt;const a=move.points[move.segment],b=move.points[move.segment+1],g=ease(move.elapsed/move.duration);
   homeActor={x:a.x+(b.x-a.x)*g,y:0,z:a.z+(b.z-a.z)*g};updateHomeGait(move,a,b,g);homeAim(Math.atan2(b.x-a.x,b.z-a.z)*180/Math.PI);
   if(g===1){move.segment++;move.elapsed=0;move.gait=null;if(move.segment>=move.points.length-1){homeMove=null;$('home-interact').disabled=false;hideWaiting();move.done?.();}else{const c=move.points[move.segment+1];move.duration=Math.max(.8,Math.hypot(c.x-b.x,c.z-b.z)/100);}}
 }
 tickAnimationPolish(dt);write('Robot',{position:homeActor});homeWrite('Home Actor Shadow',{visible:true,position:{x:homeActor.x,y:.35,z:homeActor.z+13},rotation:{x:-90,y:0,z:-yaw}});
 if(homeFloorRadius)homeFloorRadius.value+=(homeRadiusTarget-homeFloorRadius.value)*(1-Math.exp(-dt*1.8));
 homeRugAngle+=(homeRugTarget-homeRugAngle)*(1-Math.exp(-dt*5));if(Math.abs(homeRugAngle-homeRugTarget)<.001)homeRugAngle=homeRugTarget;
 if(homeFind){
   const f=homeFind;homeAim(Math.atan2(f.point.x-homeActor.x,f.point.z-homeActor.z)*180/Math.PI);
   if(f.key==='lamp')homeWrite('Interior Lamp Bulb',{visible:false});
   const shape={thread:[{x:30,y:4,z:70},{x:30,y:4,z:30}],roll:[{x:0,y:32,z:75},{x:240,y:31,z:31}],lamp:[{x:-77,y:298,z:-560},{x:64,y:106,z:64}],bed:[{x:-445,y:110,z:155},{x:150,y:100,z:230}],blanket:[homeBlanketAt,{x:70,y:17,z:45}],connector:[{x:-235,y:150,z:-770},{x:14,y:10,z:12}]}[f.key];
   if(shape)objectHit($('home-find'),...shape,0,'home-'+f.key);
   else if(f.key==='cable'){
     const points=[[65,2,55],[95,2,-80],[85,2,-240],[25,2,-370],[-77,2,-450],[-77,190,-545]].map(p=>screenPoint(...p));
     const bounds=fitHit($('home-find'),points,20);findRegions.set('home-cable',{...findRegions.get('home-cable'),bounds,segments:points});
   }
   revealFoundObject('home-'+f.key,f.pack.root,f.pack.meshes,screenPoint(f.point.x,f.point.y,f.point.z));
 }
 if(homeBoxPlaced){
   if(typeof homeBoxPlaced==='object'){const g=ease((chapterTime-homeBoxPlaced.started)/1.1),a=homeBoxPlaced.from;boxAt={x:a.x+(homeShelfBox.x-a.x)*g,y:a.y+(homeShelfBox.y-a.y)*g,z:a.z+(homeShelfBox.z-a.z)*g};}
   else boxAt={...homeShelfBox};capAt={x:boxAt.x,y:boxAt.y+7,z:boxAt.z};
 }
 if(homeReturn){const r=homeReturn,g=ease((chapterTime-r.started)/.28);setHomeReturnPoint(r.kind,g===1?{...r.to}:{x:r.from.x+(r.to.x-r.from.x)*g,y:r.from.y+(r.to.y-r.from.y)*g,z:r.from.z+(r.to.z-r.from.z)*g});if(g===1)homeReturn=null;}
 update(keepsakeBox.id,{position:boxAt});update(blueCap.id,{position:capAt});
 if(chapter==='home-rug-fade'){
   const t=chapterTime-chapterAt,revealed=homeRugRevealAt>=0;
   const opacity=revealed?1-ease((chapterTime-homeRugRevealAt-.2)/.75):ease(t/.65);
   $('chapter-fade').style.opacity=String(opacity);
   if(revealed&&chapterTime-homeRugRevealAt>=.95){$('chapter-fade').hidden=true;settleRug(0);}
 }
 if(chapter==='home-cover')animateHomeCover(homeProgress);
 if(chapter==='home-lamp-hold'){
   if(homeDrag?.kind==='home-lamp-hold'||homeKeyboardHold)homeLampProgress=clamp(homeLampProgress+dt/2.8);
   homeWrite('Interior Lamp Bulb',{position:{y:298+13*ease(homeLampProgress)},rotation:{z:7*(1-homeLampProgress)}});
   if(homeLampProgress>=1)lampFixed();
 }
 const warmth=searchLights.get(homePacks.lamp.root.id)?.warmth;if(warmth)warmth.value+=((homeLampOn?1:0)-warmth.value)*(1-Math.exp(-dt*2));
 if(homeBulbGlow)homeBulbGlow.value+=((homeLampOn?1:0)-homeBulbGlow.value)*(1-Math.exp(-dt*2));
 if(homeLampPool)homeLampPool.value+=((homeLampOn?1:0)-homeLampPool.value)*(1-Math.exp(-dt*2));
 if(homeWallLight)homeWallLight.value=homeStage>=5?1:homeLightProgress;
 if(homeCushionFlight){
   const a=homeCushionFlight.from,g=ease((chapterTime-homeCushionFlight.started)/1);
   homeCushionAt={x:a.x*(1-g),y:a.y+(132-a.y)*g+Math.sin(g*Math.PI)*30,z:a.z+(-160-a.z)*g};
   homeWrite('Interior Daybed Pillow',{position:homeCushionAt,rotation:{x:-7+25*g,y:15*(1-g),z:12-19*g}});showPlacementCursor(homeCushionFlight.cursor,{x:homeCushionAt.x-445,y:homeCushionAt.y,z:homeCushionAt.z+155},g);if(g===1){homeCushionFlight=null;hidePlacementCursor();}
 }
 if(homeBlanketTween){
   const r=homeBlanketTween,g=ease((chapterTime-r.started)/r.duration),a=r.from,b=r.to;
   homeBlanketAt={x:a.x+(b.x-a.x)*g,y:a.y+(b.y-a.y)*g+Math.sin(g*Math.PI)*r.arc,z:a.z+(b.z-a.z)*g};
   homeBlanketRotation=r.rotation+(r.targetRotation-r.rotation)*g;
   homeBlanketScale={x:r.scale.x+(r.targetScale.x-r.scale.x)*g,y:r.scale.y+(r.targetScale.y-r.scale.y)*g,z:r.scale.z+(r.targetScale.z-r.scale.z)*g};
   writeHomeBlanket();
   showPlacementCursor(r.cursor,homeBlanketAt,g);
   if(g===1){hidePlacementCursor();homeBlanketTween=null;r.done?.();saveProgress(chapter);}
 }
 if(moth){
   const cable=['home-cable-intro','home-cable-find','home-lamp-find'].includes(chapter);
   let flight=false;
   if(cable){
     const g=ease((chapterTime-homeMothFlight)/3),q=pointAtHeight(pointerX,pointerY,120),moving=chapter==='home-cable-intro'&&g<1;
     const goal=moving?{x:bounded(q.x,-250,250),y:120+Math.sin(chapterTime*4)*12,z:bounded(q.z,-150,180)}:{x:65,y:8,z:55};
     const blend=1-Math.exp(-dt*3);mothAt={x:mothAt.x+(goal.x-mothAt.x)*blend,y:mothAt.y+(goal.y-mothAt.y)*blend,z:mothAt.z+(goal.z-mothAt.z)*blend};flight=true;
   }else if(homeMothTween){
     const r=homeMothTween,g=ease((chapterTime-r.started)/r.duration);
     mothAt={x:r.from.x+(r.to.x-r.from.x)*g,y:r.from.y+(r.to.y-r.from.y)*g+Math.sin(g*Math.PI)*r.arc,z:r.from.z+(r.to.z-r.from.z)*g};
     flight=g<1;if(g===1){mothAt={...r.to};homeMothTween=null;}
   }
   update(moth.id,{position:mothAt});
   const flap=Math.sin(chapterTime*(flight?22:2))*(flight?30:3);
   update(mothLeft.id,{rotation:{y:-25-flap}});update(mothRight.id,{rotation:{y:25+flap}});
 }
 if(chapter==='home-connect'&&lastPose){const h=projectedHand(lastPose,'right');homeWrite('Home Connector',{position:{x:h.x,y:h.y+8,z:h.z}});}
 if(chapter==='home-pull')homeWrite('Home Garland Pull',{scale:{y:homeShortFinale?finalCordScaleY*(1+.12*homeProgress):1+.25*homeProgress}});
 if(chapter==='home-lights'){
   homeLightProgress=clamp((chapterTime-chapterAt)/3);
   const count=Math.floor(homeLightProgress*24);if(count!==homeLitCount){homeLitCount=count;for(let i=0;i<48;i+=2)homeWrite('Interior Golden Bulb '+i,{visible:i/2<count});}
 }
 if(chapter==='home-quiet'){
   $('home-interact').hidden=false;$('home-interact').setAttribute('aria-label','Sit with '+chosenName);homePoint={x:homeActor.x,y:320,z:homeActor.z};
   $('home-place').hidden=false;$('home-place').setAttribute('aria-label','Visit the plant');place($('home-place'),screenPoint(145,50,86));
   $('home-blanket').hidden=false;objectHit($('home-blanket'),{...homeBlanketAt,y:homeBlanketAt.y-(homeBlanketPlace==='lap'?32:0)},{x:70*homeBlanketScale.x,y:homeBlanketPlace==='lap'?38:8,z:45*homeBlanketScale.z},homeBlanketRotation);
   $('collect-box').hidden=false;$('collect-box').setAttribute('aria-label','Look at the keepsake box');place($('collect-box'),screenPoint(boxAt.x,boxAt.y+15,boxAt.z));
 }
 if(!homeMove&&!$('home-interact').hidden){
   let point=homePoint;
   if(chapter==='home-box')point={x:boxAt.x,y:boxAt.y+15,z:boxAt.z};
   if(chapter==='home-connect')point=homePlugAt;
   if(chapter==='home-blanket')point=homeBlanketAt;
   if(chapter==='home-cushion')point={x:homeCushionAt.x-445,y:homeCushionAt.y,z:homeCushionAt.z+155};
   if(['home-lamp-hold','home-lamp-switch'].includes(chapter))point={x:-77,y:298,z:-560};
   const half=['home-lamp-hold','home-lamp-switch'].includes(chapter)?{x:64,y:106,z:64}:chapter==='home-quiet'?{x:100,y:90,z:80}:chapter==='home-bed-clean'?{x:140,y:10,z:210}:chapter==='home-cushion'?{x:104,y:37,z:53}:chapter==='home-blanket'?{x:70*homeBlanketScale.x,y:17*homeBlanketScale.y,z:45*homeBlanketScale.z}:chapter==='home-cover'?{x:150,y:50,z:180}:chapter==='home-box'?{x:34,y:14,z:24}:{x:24,y:24,z:24};
   objectHit($('home-interact'),point,half,chapter==='home-blanket'?homeBlanketRotation:0);
 }
}

// Author checkpoints reconstruct only earned objects, using the same transitions.
async function previewHomeChapter(stop){
 await activateHome();homeActor={x:0,y:0,z:0};homeBoxPlaced=true;boxAt={...homeShelfBox};capAt={x:boxAt.x,y:boxAt.y+7,z:boxAt.z};
 const levels={rug:0,finale:1,lamp:1,seat:2,blanket:3,lights:4,cosy:5};await showHomeStage(levels[stop]);
 if(stop==='rug')await findHomeThing('thread',{x:30,y:4,z:70},'home-rug-find',null,'Look at the loose string');
 if(stop==='lamp'){await homePack('lamp',true);lampFound();}
 if(stop==='seat'){await homePack('bed',true);bedFound();}
 if(stop==='blanket'){
   homeActor={...homeSeat};homeSitting=homeSitTarget=1;homeAim(90);await findHomeThing('blanket',{x:-210,y:20,z:-431},'home-blanket-find',null,'Find the loose corner');
 }
 if(stop==='lights'){
   await restoreHomeBlanket('bed');
   homeActor={x:-180,y:0,z:-700};homeAim(180);homeStep('home-connect');await homePack('connector',true);await homePack('plug',true);homeTask('Join the ends',{x:-280,y:185,z:-770});
 }
 if(stop==='finale'){await beginShortHomeFinale(true);}
 if(stop==='cosy'){
   homeShortFinale=true;homeRadiusTarget=2500;document.body.dataset.storyComplete='true';await revealCompleteHome();await homeWrite('Home Story Props',{visible:true});await restoreShortGarden();
   homeActor={...homeSeat};homeSitting=homeSitTarget=1;homeAim(90);homeStep('home-quiet');objective('');$('dialogue').hidden=true;$('shelf-book').hidden=false;
   await restoreHomeBlanket('bed');mothAt={x:-220,y:682,z:-581};update(moth.id,{position:mothAt});
 }
 if(homeFloorRadius)homeFloorRadius.value=homeRadiusTarget;if(homeFloorLamp)homeFloorLamp.value=homeLampOn?1:0;if(homeFloorGarland)homeFloorGarland.value=homeStage>=5?1:0;
}
function writeHomeBlanket(){homeWrite('Home Folded Blanket',{position:homeBlanketAt,rotation:{y:homeBlanketRotation},scale:homeBlanketScale});writeBlanketDrape();}
async function restoreHomeBlanket(where){
 await homePack('blanket',true);homeBlanketTween=null;homeBlanketPlace=where;
 homeBlanketAt=where==='lap'?{x:-290,y:149,z:155}:{x:-445,y:113,z:260};homeBlanketRotation=where==='lap'?90:0;homeBlanketScale=where==='lap'?{x:.7,y:.22,z:.9}:{x:1.7,y:.22,z:1.7};writeHomeBlanket();
}
function moveHomeBlanket(where,duration=2,carrySlippers=false,done,cursor=null){
 const unfolding=!homeBlanketUnfolded,drape=homeBlanketDrape;
 homeBlanketPlace=where;
 const to=where==='lap'?{x:-290,y:149,z:155}:{x:-445,y:113,z:260};
 const distance=Math.hypot(to.x-homeBlanketAt.x,to.y-homeBlanketAt.y,to.z-homeBlanketAt.z);
 homeBlanketTween={from:{...homeBlanketAt},to,rotation:homeBlanketRotation,targetRotation:where==='lap'?90:0,scale:{...homeBlanketScale},targetScale:where==='lap'?{x:.7,y:.22,z:.9}:{x:1.7,y:.22,z:1.7},arc:Math.min(60,distance*.18),duration,started:chapterTime,where,carrySlippers,done,cursor,unfolding,drape};
}
function flyHomeMoth(to,duration){
 const distance=Math.hypot(to.x-mothAt.x,to.y-mothAt.y,to.z-mothAt.z);homeMothFlight=chapterTime;
 homeMothTween=distance<1?null:{from:{...mothAt},to:{...to},duration,started:chapterTime,arc:Math.min(30,distance*.12)};
}
