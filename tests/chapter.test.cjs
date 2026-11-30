const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const html=fs.readFileSync('scene/opening.html','utf8');
assert(!/body\[data-phase=appear\] #wake/.test(html),'Both wake buttons must use the same placement');
const {three,sample}=require('./shader-runtime.cjs');const shaderMaterials=new Map();
const shortWalk=(process.argv[2]||'').startsWith('short-story');let route=[];
let now=0,rafs=[],queue=[],timerId=0,focused=null;
const elements=new Map(),objects=new Map(),writes=new Map(),events={},savedNames=new Map();
if((process.argv[2]||'').startsWith('resume:')||process.argv[2]==='interactions'){const stop=process.argv[2]==='interactions'?'cosy':process.argv[2].slice(7);savedNames.set('milo-story-progress-v1',JSON.stringify({version:1,stop,visitor:'Alee',name:'Pip',rug:0,blanket:'lap'}));}
let updateCount=0,traceHead=false;const pickupHead=[];
function merge(target,source){for(const [key,value] of Object.entries(source)){if(Array.isArray(value))target[key]=[...value];else if(value&&typeof value==='object')merge(target[key]||(target[key]={}),value);else target[key]=value;}return target;}
class Element{
 constructor(id){this.id=id;this.hidden=true;this.disabled=false;this.value='';this.textContent='';this.style={setProperty(k,v){this[k]=v}};this.dataset={};this.attributes={};this.children=[];this.classList={add(){},remove(){},toggle(){}};this.firstElementChild={style:{}};}
 setAttribute(k,v){this.attributes[k]=v} append(...v){this.children.push(...v)} replaceChildren(){this.children=[]}
 focus(){focused=this;this.onfocus?.()} blur(){if(focused===this)focused=null}
 getBoundingClientRect(){if((process.argv[2]||'').startsWith('mobile:')&&this.id==='seed'){const x=context.innerWidth*.16,y=context.innerHeight*.68;return {left:x-28,top:y-28,width:56,height:56};}const x=this.id==='switch'?1050:243,y=this.id==='switch'?281:461;return{left:x-22,top:y-34,width:44,height:68}}
}
for(const m of html.matchAll(/id="([^"]+)"/g))elements.set(m[1],new Element(m[1]));
const body=new Element('body'),root=new Element('root');
const homeFixtures=['Interior Home','Interior Floor Plank 0 0','Interior Back Wall Plank 8','Interior Roof Rafter -1 -230','Interior Sloped Ceiling -1 0','Interior Travel Chest','Interior Rust Bed','Interior Book Crate','Interior Practical Lamp','Interior Practical Near','Interior Table Lamp','Interior Lamp Foot','Interior Lamp Bulb','Interior Lamp Shade','Interior Bedside Cabinet','Interior Cabinet Body','Interior Daybed','Interior Cot Mattress','Interior Daybed Pillow','Interior Pillow Seam','Interior Fringed Rug','Interior Round Woven Rug','Interior Rug Fringe 0','Interior Window','Interior Window Sill','Interior Bulb Garlands','Interior Golden Bulb 0','Interior Golden Bulb 1','Interior Golden Bulb 2','Interior Draped Cable 0','Interior Slippers','Interior Slipper Sole -75','Home Story Props','Home Rolled Rug','Home Rug Roll Cloth','Home Loose Thread','Home Thread Loop','Home Lamp Cable','Home Cable Floor','Home Daybed Cover','Home Cover Fabric','Home Folded Blanket','Home Blanket Folded Cloth','Home Blanket Draped Cloth','Home Connector','Home Connector Socket','Home Loose Plug','Home Plug Body','Home Garland Pull','Home Pull Cord','Home Seat Dust',...Array.from({length:6},(_,i)=>'Home Seat Dust '+i)];
const homeGroups=new Set(['Interior Home','Interior Travel Chest','Interior Rust Bed','Interior Book Crate','Interior Table Lamp','Interior Bedside Cabinet','Interior Daybed','Interior Fringed Rug','Interior Window','Interior Bulb Garlands','Interior Slippers','Home Story Props','Home Rolled Rug','Home Loose Thread','Home Lamp Cable','Home Daybed Cover','Home Folded Blanket','Home Connector','Home Loose Plug','Home Garland Pull','Home Seat Dust']);
const spline={ready:Promise.resolve(),async getTexture(id){return process.argv[2]==='room-textures'&&/^(Interior Floor Plank |Interior Back Wall Plank )/.test(id)?{texture:{fixture:true}}:null},async getAllObjects(){for(const name of homeFixtures){const o=await spline.findObjectByName(name);o.type=homeGroups.has(name)?'Empty':'Mesh';}return [...objects.values()];},async createCustomMaterial(factory){return factory(three)},async setMaterial(id,m){if(typeof m==="function")m=m(three);shaderMaterials.set(id,m);return m},async findObjectByName(name){if(!objects.has(name))objects.set(name,{id:name,name,position:{x:0,y:name.startsWith('Robot Leg')?100:102,z:0}});return objects.get(name)},async updateObject(id,props){updateCount++;if(traceHead&&id==='Robot Head Pivot'&&Number.isFinite(props.rotation?.y))pickupHead.push(props.rotation.y);writes.set(id,merge(writes.get(id)||{},props));return true},async getGeometry(id){if(id==='Home Cover Fabric'){const vertices=[];for(const [z,y] of [[-80,127],[-40,202],[20,184],[100,118],[200,116],[375,103]])for(const x of [-595,-580,-555,-445,-335,-310,-295])vertices.push(x,y,z);return {vertices};}return null},async createObject(type,props){const o={id:props.name,...props};objects.set(o.id,o);writes.set(o.id,props);return o}};
const previewMode=(process.argv[2]||'').startsWith('preview:')?process.argv[2].slice(8):'';
const phoneMatch=(process.argv[2]||'').match(/^(?:mobile|home-mobile|short-story-mobile|seed-dialogue-mobile):(\d+)x(\d+)$/),phoneSize=phoneMatch?phoneMatch.slice(1).map(Number):null;
let reloads=0;const hostMessages=[],host={postMessage:message=>hostMessages.push(message)};
const context={console,spline,Math,Promise,Error,localStorage:{getItem:k=>{if(process.argv[2]==='resume-host')throw Error('Blocked iframe storage');return savedNames.get(k);},setItem:(k,v)=>{if(process.argv[2]==='resume-host')throw Error('Blocked iframe storage');savedNames.set(k,v);},removeItem:k=>savedNames.delete(k)},document:{addEventListener:(name,fn)=>{(events[name]??=[]).push(fn)},body,documentElement:root,hidden:false,getElementById:id=>elements.get(id),createElement:()=>new Element('span'),createTextNode:text=>text},innerWidth:phoneSize?.[0]||1280,innerHeight:phoneSize?.[1]||720,performance:{now:()=>now},matchMedia:query=>({matches:!!phoneSize&&query==='(pointer: coarse)'}),location:{reload(){reloads++}},requestAnimationFrame:fn=>{rafs.push(fn)},setTimeout:(fn,delay=0)=>{const id=++timerId;queue.push({id,at:now+delay,fn});return id},clearTimeout:id=>{queue=queue.filter(t=>t.id!==id)},window:{top:host,addEventListener:(name,fn)=>{(events[name]??=[]).push(fn)}}};
vm.createContext(context);vm.runInContext(html.split('<script>')[1].split('</script>')[0].replace('function screenPoint(', 'window.testSpeak=speak;window.testGesture=()=>({gesture:storyGesture,pose:lastPose,left:projectedHand(lastPose,"left"),right:projectedHand(lastPose,"right")});window.testPolish=()=>({speech:speechLine?{text:speechLine.text,pending:speechPending,typing:speechTyping}:null,feet:homeMove?.gait?.feet,gait:homeMove?.gait,actor:{...homeActor},yaw,floorActor:homeFloorActor?.value,floorLamp:homeFloorLamp?.value,floorGarland:homeFloorGarland?.value});window.testMobile=()=>({radius:cursorRadius(),camera:{...storyCamera},gazeX,gazeY,chapter,pan:mobilePan});window.testTime=()=>storyNow();window.testRest=()=>{enter("grown");growth=1;restTogether();};window.testMothReturn=()=>{enter("moth-landed");returnMoth();};window.testProject=screenPoint;window.testHomeHand=()=>projectedHand(lastPose,"right");window.testPointAtHeight=pointAtHeight;window.testShelfPoint=shelfPoint;window.testDustLayout=()=>shelfDustLayout;function screenPoint('),context);
const $=id=>elements.get(id);
const project=(x,y,z)=>context.window.testProject(x,y,z);
async function advance(seconds,read=true){for(let i=0;i<Math.ceil(seconds*60);i++){now+=1000/60;for(let j=0;j<8;j++)await Promise.resolve();const due=queue.filter(t=>t.at<=now);queue=queue.filter(t=>t.at>now);due.forEach(t=>t.fn());const frames=rafs;rafs=[];frames.forEach(fn=>fn(now));if(shortWalk&&context.window.testPolish?.().gait){const actor=context.window.testPolish().actor;assert(actor.x>-155||actor.z>90,'Milo’s required walking route stays clear of the shelf');assert(actor.x>-155||actor.z>-120,'Milo’s required walking route stays clear of the book crate beside the desk');}if(shortWalk&&route.at(-1)?.chapter!==body.dataset.chapter)route.push({chapter:body.dataset.chapter,at:now/1000});if(process.argv[2]!=='polish-dialogue'&&read){const speech=context.window.testPolish?.().speech;if(speech?.pending&&!speech.typing){advance.readAt??=now;if(now-advance.readAt>(shortWalk?2000:1100)){$('speech-next').onclick();advance.readAt=null;}}else advance.readAt=null;}}for(let j=0;j<12;j++)await Promise.resolve();}
async function checkLightFind(controlId,objectId){
 for(const fn of events.pointermove)fn({clientX:0,clientY:0});await advance(.1);
 assert.equal(writes.get(objectId).visible,false,objectId+' must stay hidden outside the cursor light');
 const el=$(controlId),rect=el.getBoundingClientRect();
 const x=Number.isFinite(parseFloat(el.style.left))?parseFloat(el.style.left):rect.left+rect.width/2;
 const y=Number.isFinite(parseFloat(el.style.top))?parseFloat(el.style.top):rect.top+rect.height/2;
 for(const fn of events.pointermove)fn({clientX:x,clientY:y});await advance(.1);
 assert.equal(writes.get(objectId).visible,true,objectId+' must reveal beneath the cursor light');
 for(const fn of events.pointermove)fn({clientX:0,clientY:0});await advance(.1);
 assert.equal(writes.get(objectId).visible,false,objectId+' must become hidden when the light leaves');
 el.onfocus?.();await advance(.1);
 assert.equal(writes.get(objectId).visible,true,objectId+' must remain discoverable with keyboard focus');
}
async function until(predicate,seconds=40){for(let i=0;i<seconds*10;i++){if(predicate())return;await advance(.1)}throw Error('Timed out at phase '+body.dataset.phase+' / '+body.dataset.chapter)}
(async()=>{
 await advance(2);
 for(const name of ["Head Shell","Head Bezel","Head Screen","Body Chest","Body Pelvis","Body Neck","Body Hip 1","Arm -1 Shoulder Armor","Arm 1 Forearm","Arm -1 Hand","Leg -1 Thigh","Leg 1 Shin","Leg 1 Foot"]){
   const material=shaderMaterials.get(name);assert(material,name+" must have an opaque surface");
   assert.equal(material.transparent,false);assert.equal(material.opacity,1);
   assert.equal(material.depthWrite,true);assert.equal(material.depthTest,true);
 }
 // These writes must override an older cached native furniture layout.
 assert.equal(writes.get('Interior Rust Bed').position.x,215);
 assert.equal(writes.get('Interior Travel Chest').position.x,35);
 assert.equal(writes.get('Interior Standing Mirror').position.x,420);
 assert.equal(writes.get('Interior Standing Mirror').scale.x,.74);
 assert.equal(writes.get('Interior Tipped Cup').position.y,53.6);
 assert.equal(writes.get('Interior Folded Blanket').position.z,318);
 if(process.argv[2]==='room-textures'){
   await $('preview-play').onclick();await advance(.1,false);
   const names=['Interior Floor Plank 0 0','Interior Back Wall Plank 8','Interior Sloped Ceiling -1 0','Interior Roof Rafter -1 -230'];
   const read=(name,p,normal=[0,1,0])=>{sample.position=p;sample.normal=normal;const m=shaderMaterials.get(name);assert(m,name+' must keep its room-light material');assert.equal(m.transparent,false);assert(m instanceof three.MeshPhysicalNodeMaterial,'Revealed timber must receive cast shadows');assert.equal(m.specularIntensity,0,'Hidden timber cannot reveal specular highlights');assert.equal(m.emissiveNode,undefined,'The room timber must not wash out cast shadows with emissive colour');return m.colorNode.eval()};
   for(const name of names.slice(1))assert(read(name,[0,300,-817]).every(v=>v===0),'Texture cannot reveal a wall before its chapter');
   assert(read(names[0],[650,0,-750]).every(v=>v===0),'Texture cannot reveal the distant dark floor');
   await $('preview-cosy').onclick();await advance(.4,false);
   for(const name of names){const rgb=read(name,[23,300,-300]);assert(rgb.every(v=>Number.isFinite(v)&&v>0),'Lit timber must not render black');}
   const a=read(names[0],[0,0,315]),b=read(names[0],[12,0,315]);
   assert(Math.abs(a[0]-b[0])>.025,'Floor grain must remain visible at room scale');
   const c=read(names[1],[0,300,-817]),d=read(names[1],[12,300,-817]);
   assert(Math.abs(c[0]-d[0])>.025,'Wall grain must remain visible at room scale');
   assert.notDeepEqual(read(names[0],[-180,0,315]),read(names[0],[-168,0,315]),'The grain repeats correctly across negative world coordinates');
   console.log('PASS: textured floor, wall, ceiling and rafters stay opaque, reveal together and retain visible grain');return;
 }
 if((process.argv[2]||'').startsWith('seed-dialogue')){
   const speech=()=>context.window.testPolish().speech;
   const move=(x,y)=>events.pointermove.forEach(fn=>fn({isPrimary:true,clientX:x,clientY:y}));
   const over=(height=310)=>{const p=project(0,height,75);move(p.x-14,p.y+12);};
   const pickup=async()=>{await $('preview-seed').onclick();await advance(.2,false);$('seed').onclick({detail:0});};
   const response="I doesn't belong on me";
   await $('preview-seed').onclick();over();await advance(6,false);
   assert.notEqual(speech()?.text,response,'The seed must be picked up before reacting');
   await pickup();over();await advance(2,false);assert.notEqual(speech().text,response,'A brief hover is not enough');
   move(0,0);await advance(.2,false);over();await advance(2,false);
   assert.notEqual(speech().text,response,'Leaving Milo resets the continuous hover');
   await advance(2,false);assert.equal(speech().text,response);assert.equal(body.dataset.chapter,'carrying');
   context.window.testSpeak('Still holding it.');await advance(6,false);
   assert.equal(speech().text,'Still holding it.','The reaction plays only once for a carried seed');
   await pickup();over(200);await advance(5,false);assert.equal(speech().text,response,'Holding the seed over his torso also works');
   await pickup();move(0,0);await advance(5,false);over();await advance(1,false);
   context.document.hidden=true;events.visibilitychange.forEach(fn=>fn());await advance(10,false);
   context.document.hidden=false;events.visibilitychange.forEach(fn=>fn());await advance(1,false);
   assert.notEqual(speech().text,response,'Background time cannot finish a hover');
   await advance(1.3,false);assert.equal(speech().text,response);
   await pickup();over();await advance(2,false);$('soil').onclick();await advance(6,false);
   assert.notEqual(speech().text,response,'Planting cancels the pending hover response');
   await $('preview-finale').onclick();$('home-interact').onclick({detail:0});
   async function waitLine(text){for(let i=0;i<250&&speech()?.text!==text;i++)await advance(.1,false);assert.equal(speech()?.text,text);assert.equal(body.dataset.dialoguePosition,'bottom',text+' belongs above Continue');}
   const next=()=>{if(speech()?.typing)$('speech-next').onclick();$('speech-next').onclick();};
   await waitLine('It’s warm in here.');next();await waitLine('A place for our things.');next();
   await waitLine('And a place for us, friend.');next();await advance(.2,false);
   assert.equal(body.dataset.chapter,'home-quiet');assert.equal(body.dataset.dialoguePosition,'bottom','The last line cannot jump upward after Continue');
   context.window.testSpeak('Another line.');assert.equal(body.dataset.dialoguePosition,undefined,'Normal dialogue restores its default placement');
   console.log('PASS: '+(phoneSize?'mobile':'desktop')+' seed dwell, pause/reset/cancellation, one-time reaction and all three bottom-positioned ending lines');return;
 }
 if(shortWalk){
   const started=now,emit=(type,e)=>events[type].forEach(fn=>fn({pointerType:phoneSize?'touch':'mouse',isPrimary:true,...e}));
   const nickname=process.argv[2]==='short-story-nickname',name=nickname?'Pip':'Milo';
   async function find(id,mesh,seconds=8){await advance(seconds);await checkLightFind(id,mesh);$(id).onclick({detail:0});await advance(.1);}
   $('wake').onclick();await advance(2);$('wake').onclick();await advance(5);
   $('visitor-name').value='Alex';$('name-form').onsubmit({preventDefault(){}});await until(()=>body.dataset.phase==='search');
   await advance(8);
   $('switch').onpointerdown({pointerId:1200,button:0,clientY:250,currentTarget:$('switch')});emit('pointerup',{pointerId:1200});await advance(3);
   assert.equal(context.window.testPolish().speech.text,'Perhaps try pulling it.');
   $('switch').onpointerdown({pointerId:1201,button:0,clientY:250,currentTarget:$('switch')});emit('pointermove',{pointerId:1201,clientX:700,clientY:290});emit('pointerup',{pointerId:1201});
   await until(()=>body.dataset.chapter==='play');await advance(4);$('choice').onclick();
   await until(()=>body.dataset.chapter==='finding');await find('seed','Chapter One Seed',10);
   await advance(2);$('soil').onclick();await until(()=>body.dataset.chapter==='growing');await advance(2);$('soil').onclick();
   await until(()=>body.dataset.chapter==='name-search');
   assert.equal(writes.get('Robot Leg Pivot 1').position.y,100,'Naming must not invent a seated-to-standing animation');
   await advance(6);
   for(let swipe=0;swipe<(phoneSize?2:1);swipe++){
     const x=phoneSize?35:context.innerWidth/2,travel=phoneSize?100:225;
     $('turn-milo').onpointerdown({pointerId:1202,button:0,currentTarget:$('turn-milo'),clientX:x,clientY:300});
     emit('pointermove',{pointerId:1202,clientX:x+travel,clientY:300});emit('pointerup',{pointerId:1202});await advance(.3);
   }
   await advance(1.1);
   $('back-name').onclick();await until(()=>!$('answers').hidden);
   if(nickname){$('answers').children[1].onclick();await advance(4);$('robot-name').value=name;$('nickname-form').onsubmit({preventDefault(){}});}else $('answers').children[0].onclick();
   await until(()=>body.dataset.chapter==='named-play');await advance(2);$('choice').onclick();await until(()=>body.dataset.chapter==='collection-find');
   await find('collect-cap','Blue Bottle Cap',10);await advance(2);$('collect-hand').onclick();await until(()=>!$('answers').hidden);$('answers').children[0].onclick();
   await until(()=>body.dataset.chapter==='collection-box-find');await find('collect-box','Keepsake Box');await advance(2);$('collect-place').onclick();
   await until(()=>body.dataset.chapter==='collection-offer');await advance(2);$('collect-cap').onclick();await advance(1);$('collect-place').onclick();
   await until(()=>body.dataset.chapter==='shelf-find');await find('shelf-find','Cozy Shelf',10);await until(()=>body.dataset.chapter==='shelf-cleaning');
   const dust=context.window.testDustLayout();const clean=$('shelf-clean');
   clean.onpointerdown({pointerId:1203,button:0,currentTarget:clean,clientX:100,clientY:300});
   for(let round=0;round<3&&body.dataset.chapter==='shelf-cleaning';round++)for(const d of dust){
     const p=context.window.testShelfPoint(d.x,d.y,d.z);
     for(const x of [p.x-24,p.x+24]){emit('pointermove',{pointerId:1203,clientX:x,clientY:p.y});await advance(.08,false);}
   }
   emit('pointerup',{pointerId:1203});await until(()=>body.dataset.chapter==='home-box'&&!$('home-interact').hidden);
   await advance(2);const box=writes.get('Keepsake Box').position,from=project(box.x,box.y+15,box.z),to=project(-180,80,-25),control=$('home-interact');
   control.onpointerdown({pointerId:1204,button:0,currentTarget:control,clientX:from.x,clientY:from.y});emit('pointermove',{pointerId:1204,clientX:to.x,clientY:to.y});emit('pointerup',{pointerId:1204});
   await until(()=>body.dataset.chapter==='home-rug-find');await find('home-find','Home Loose Thread',4);
   await until(()=>body.dataset.chapter==='home-pull');
   await advance(.7);const x=parseFloat(control.style.left),y=parseFloat(control.style.top);assert(x>=20&&x<=context.innerWidth-20&&y>=45&&y<=context.innerHeight-48,'The final pull must fit on screen: '+JSON.stringify({x,y,width:context.innerWidth,height:context.innerHeight}));
   assert.equal(writes.get('Opening Pull Cord').visible,false,'Only the active final cord is visible');
   assert(Math.abs(writes.get('Home Garland Pull').position.y-125*writes.get('Home Garland Pull').scale.y-335)<.001,'The final cord grip matches its hit area');
   assert.equal(writes.get('Interior Travel Chest').visible,false,'The home waits for the final pull');await advance(3);
   control.onpointerdown({pointerId:1205,button:0,currentTarget:control,clientX:x,clientY:y});emit('pointermove',{pointerId:1205,clientX:x,clientY:y+45});emit('pointercancel',{pointerId:1205});
   assert.equal(body.dataset.chapter,'home-pull','A cancelled pull cannot finish the microsite');await advance(1);
   control.onpointerdown({pointerId:1206,button:0,currentTarget:control,clientX:x,clientY:y});emit('pointermove',{pointerId:1206,clientX:x,clientY:y+45});emit('pointerup',{pointerId:1206});control.onclick({detail:1});
   assert.equal(body.dataset.chapter,'home-lights');await until(()=>body.dataset.chapter==='home-quiet',60);
   const elapsed=(now-started)/1000;assert(elapsed<300,'The paced required route should fit five minutes: '+elapsed);
   assert.equal(body.dataset.storyComplete,'true');assert.equal(writes.get('Interior Travel Chest').visible,true);assert.equal(writes.get('Interior Rust Bed').visible,true);
   assert.equal(writes.get('Home Folded Blanket').visible,true);assert.equal(writes.get('Home Blanket Draped Cloth').visible,true);
   assert.deepEqual({...writes.get('Interior Book Crate').position},{x:-82,y:0,z:-396},'The crate stays outside the seating route');
   assert.equal(writes.get('Garden Moth').visible,true);assert.equal(writes.get('Watering Can').visible,false);assert.equal($('objective').hidden,true);
   const omitted=/^(resting|end|water-|moth-|home-cable|home-lamp|home-cover|home-bed|home-cushion|home-blanket|home-connect)/;
   assert(!route.some(r=>omitted.test(r.chapter)),'The main route must not visit removed chores: '+JSON.stringify(route));
   const saved=JSON.parse(savedNames.get('milo-story-progress-v1'));assert.equal(saved.stop,'cosy');assert.equal(saved.name,name);
   await advance(8);$('shelf-book').onclick();await advance(2);assert.match($('dialogue').textContent,/read it together/);
   $('home-blanket').onclick();await advance(2.3);assert.equal(body.dataset.chapter,'home-quiet','Optional arranging never reopens the required story');
   $('home-place').onclick();await advance(3.5);assert.equal(writes.get('Garden Moth').position.y,68);
   await $('continue-story').onclick();await advance(.3);assert.equal(body.dataset.chapter,'home-quiet');assert.equal(writes.get('Interior Travel Chest').visible,true,'A resumed ending restores the full furnished room');
   console.log('PASS: paced '+(phoneSize?phoneSize.join('x'):'desktop')+' short route in '+Math.round(elapsed)+'s; no chores, final pull, full home, optional play and refresh recovery');return;
 }
 if(process.argv[2]==='story-revision'){
   const speech=()=>context.window.testPolish().speech;
   assert(!html.includes('id="speech-repeat"'));assert(!html.includes('>OBJECTIVE<'));
   for(const name of ['Head Eye Left','Head Eye Right'])assert.deepEqual(shaderMaterials.get(name).color.rgb,[217/255,240/255,1],'Eyes must be very pale blue');
   $('wake').onclick();await advance(2);$('wake').onclick();await advance(2);
   $('visitor-name').value='Alex';$('name-form').onsubmit({preventDefault(){}});await until(()=>body.dataset.phase==='search');
   $('switch').onpointerdown({pointerId:51,button:0,clientY:250,currentTarget:$('switch')});
   events.pointerup.forEach(fn=>fn({pointerId:51}));await advance(.15,false);
   assert.equal(body.dataset.phase,'search');assert.equal(speech().text,'Perhaps try pulling it.');
   const sway=$('hanging-light').style.transform;await advance(.25,false);assert.notEqual($('hanging-light').style.transform,sway,'A tap sways the cord');
   await advance(3,false);assert.equal(body.dataset.phase,'search','The hint does not turn on the light');
   for(const [line,kind] of [
     ['Is that little light yours?','scratch'],['It’s… alive.','clap'],['We did that. Together.','nod'],
     ['Do I have one?','tilt'],['Could you check?','shrug'],['Does that sound like me?','self'],
     ['Maybe it’s on me somewhere?','scan'],['Can I help this plant?','tilt'],
     ['I think we need some water.. Could you find some?','reach'],['Oh look! Something over there.','point'],
     ['I wish I had somewhere to keep this safe.','scratch'],['I’d like to find another.','dance'],
     ['Woah! That’s big... and dusty','wave'],['We should clean this.','scratch'],['Oh. Something is caught on my foot.','foot']]){
     await $('preview-play').onclick();await advance(.1,false);
     let finished=false;context.window.testSpeak(line,()=>{finished=true;});
     assert.equal(context.window.testGesture().gesture.kind,kind);
     $('speech-next').onclick();$('speech-next').onclick();assert.equal(finished,false,'Continue must let the gesture finish');
     const poses=[],handDistances=[],rightHands=[],shoulders=[],turns=[],leg=[];
     for(let i=0;i<46;i++){
       await advance(.1,false);const state=context.window.testGesture();poses.push({...state.pose});rightHands.push(state.right);turns.push(writes.get('Robot').rotation.y);
       handDistances.push(Math.hypot(state.left.x-state.right.x,state.left.y-state.right.y,state.left.z-state.right.z));
       leg.push(writes.get('Robot Leg Pivot 1').rotation.x);
       shoulders.push([-1,1].map(side=>writes.get('Robot Arm Pivot '+side).position.y));
       for(const v of Object.values(state.pose))assert(Number.isFinite(v),'Gesture poses must remain finite');
       assert.equal($('objective').hidden,true);
     }
     assert(finished,line+' must release progression');
     if(kind==='scratch')assert(Math.min(...poses.map(p=>p.leftZ))<-145,'Scratching reaches his temple');
     if(kind==='clap'){assert(Math.min(...handDistances)<25,'Clapping palms must meet');assert(Math.max(...handDistances)>90,'Palms must open between claps');}
     if(kind==='nod')assert(Math.max(...poses.map(p=>p.headX))-Math.min(...poses.map(p=>p.headX))>6);
     if(kind==='scan'){assert(Math.min(...turns)<0&&Math.max(...turns)>30,'The whole body looks both ways');assert(Math.abs(turns.at(-1)-11)<1);}
     if(kind==='tilt')assert(Math.max(...poses.map(p=>p.headZ))>9);
     if(kind==='reach')assert(Math.min(...poses.map(p=>p.leftX))<-40);
     if(kind==='point')assert(Math.min(...poses.map(p=>p.leftZ))<-80,'His anatomical right arm points screen left');
     if(kind==='shrug'){
       for(const side of [0,1]){assert(Math.max(...shoulders.map(p=>p[side]))>109,'Both shoulders must visibly rise');assert.equal(shoulders.at(-1)[side],102,'Shoulders return to their original anchors');}
       assert(Math.min(...poses.map(p=>p.leftZ))<-23&&Math.max(...poses.map(p=>p.rightZ))>23,'Shrug opens both arms');
     }
     if(kind==='self'){
       const held=poses.find(p=>p.elbowZ<-85);assert(held,'Self-point folds the elbow inward');
       const hand=rightHands[poses.indexOf(held)];
       assert(hand.x>10&&hand.x<50&&hand.y>195&&hand.y<225&&hand.z>35&&hand.z<75,'Self-point hand stays just in front of his chest');
       assert(Math.abs(poses.at(-1).rightZ)<3&&Math.abs(poses.at(-1).elbowZ)<1,'Self-point returns the arm to rest');
     }
     if(kind==='dance')assert(Math.min(...poses.map(p=>p.bodyZ))<-3&&Math.max(...poses.map(p=>p.bodyZ))>3);
     if(kind==='wave')assert(Math.min(...poses.map(p=>p.leftZ))<-100&&Math.max(...poses.map(p=>p.rightZ))>100);
     if(kind==='foot')assert(Math.min(...leg)<-15&&Math.abs(leg.at(-1))<1,'The caught foot waves and returns to the floor');
   }
   await $('preview-seed').onclick();await advance(.2,false);
   $('seed').onclick({detail:0});await advance(.2,false);assert.equal(body.dataset.chapter,'carrying');
   async function checkSeedGaze(stage){
     for(const fn of events.pointermove)fn({isPrimary:true,clientX:0,clientY:0});await advance(.7,false);
     const upLeft={...writes.get('Robot Head Pivot').rotation};
     for(const fn of events.pointermove)fn({isPrimary:true,clientX:1280,clientY:720});await advance(.7,false);
     const downRight={...writes.get('Robot Head Pivot').rotation};
     assert(downRight.y-upLeft.y>35,stage+' follows the light horizontally even while speaking');
     assert(downRight.x-upLeft.x>25,stage+' follows the light vertically even while speaking');
     assert.equal(body.dataset.chapter,stage,'Gaze must not advance the story');
   }
   await checkSeedGaze('carrying');$('soil').onclick();await advance(.1,false);
   assert.equal(body.dataset.chapter,'planting');await checkSeedGaze('planting');
   await $('preview-name').onclick();await advance(15,false);
   assert.notEqual(context.window.testPolish().speech?.text,'Maybe turn me around','No premature name hint');
   await advance(2,false);assert.equal(context.window.testPolish().speech.text,'Maybe turn me around','Name hint appears after waiting');
   context.window.testSpeak('Still looking.');await advance(20,false);
   assert.equal(context.window.testPolish().speech.text,'Still looking.','Name hint is shown only once');
   await $('preview-name').onclick();
   for(let i=0;i<4;i++)$('turn-milo').onkeydown({key:'ArrowRight',preventDefault(){}});
   await advance(2,false);assert.equal($('back-name').hidden,false);
   await advance(18,false);assert.notEqual(context.window.testPolish().speech?.text,'Maybe turn me around','Seeing his back suppresses the hint');
   $('back-name').onclick();await advance(18,false);
   assert.notEqual(context.window.testPolish().speech?.text,'Maybe turn me around','A hint cannot overwrite name discovery');
   await $('preview-home').onclick();$('choice').onclick();await until(()=>!$('home-interact').hidden);
   $('home-interact').onclick({detail:0});await advance(1.6,false);
   assert(Math.abs(writes.get('Robot Arm Pivot -1').rotation.z)<3,'The carrying arm lowers after shelving the box');
   await $('preview-rug').onclick();$('home-find').onclick();await advance(.2,false);
   await $('preview-play').onclick();await advance(3,false);
   assert.equal($('chapter-fade').hidden,true);assert.equal(writes.get('Interior Fringed Rug').visible,false,'Leaving a fade cannot reveal a rug in another chapter');
   await $('preview-finale').onclick();$('home-interact').onclick({detail:0});await advance(1,false);
   await $('preview-seed').onclick();await advance(6,false);
   assert.equal(body.dataset.chapter,'finding');assert.equal(writes.get('Interior Home').visible,false,'A cancelled finale cannot reveal furniture after a jump');
   assert.equal(writes.get('Home Garland Pull').visible,false);assert.equal(body.dataset.storyComplete,'false');
   console.log('PASS: dialogue gestures, shrug recovery, one-time name hint, seed gaze, opaque robot materials and cancellation guards');return;
 }
 if(process.argv[2]==='audit-regressions'){
   const speech=()=>context.window.testPolish().speech;
   const next=()=>{if(speech()?.typing)$('speech-next').onclick();$('speech-next').onclick();};
   await $('preview-shelf').onclick();$('shelf-find').onclick({detail:0});await advance(5,false);
   assert.equal(body.dataset.chapter,'shelf-arrive');assert.equal($('shelf-clean').hidden,true,'Cleaning must wait for both intro lines');
   assert.equal(speech().text,'Woah! That’s big... and dusty');next();await advance(4,false);
   assert.equal(body.dataset.chapter,'shelf-arrive');assert.equal(speech().text,'Ooooh a book.');next();await advance(3,false);
   assert.equal(speech().text,'We should clean this.');next();await advance(.2,false);
   assert.equal(body.dataset.chapter,'shelf-cleaning');assert.equal($('shelf-clean').hidden,false);
   $('shelf-clean').onkeydown({key:'ArrowRight',preventDefault(){}});await advance(2,false);
   for(let i=0;i<60&&body.dataset.chapter==='shelf-cleaning';i++)$('shelf-clean').onkeydown({key:'ArrowRight',preventDefault(){}});
   await advance(2,false);assert.equal(speech().text,'Oh. That’s the wood underneath.','Finishing the wipe must preserve its unread reaction');
   next();await advance(2,false);
   assert.equal(speech().text,'And room for more.');
   // Restore a real saved boundary, including assets whose authored defaults differ.
   await $('preview-restart').onclick();savedNames.set('milo-story-progress-v1',JSON.stringify({version:1,stop:'lights',visitor:'Alex',name:'Pip',rug:0,blanket:'bed'}));
   await $('continue-story').onclick();await advance(.3);
   assert.equal(body.dataset.chapter,'home-pull');assert.equal(writes.get('Watering Can').visible,false);
   assert.deepEqual({...writes.get('Cozy Shelf').position},{x:-210,y:0,z:-30});assert.equal(writes.get('Cozy Shelf').scale.x,1.35);
   assert.equal(writes.get('Interior Slippers').visible,false);
   assert.equal(writes.get('Home Folded Blanket').visible,false);
   $('home-interact').onclick({detail:0});await until(()=>body.dataset.chapter==='home-quiet',60);
   $('home-interact').onclick({detail:0});await advance(7,false);
   assert.equal($('dialogue').hidden,false,'The ending timer cannot hide a newer line');assert.equal(speech().text,'I saved you some room.');assert.equal(speech().pending,true);
   next();await advance(1,false);$('home-place').onclick();await advance(4,false);
   assert.equal($('dialogue').hidden,false,'An old optional-comment timer cannot hide the next comment');assert.equal(speech().text,'It seems happy here.');next();await advance(4,false);assert.equal($('dialogue').hidden,true);
   const cloth=()=>writes.get('Home Blanket Draped Cloth').geometry.vertices.slice();
   $('home-blanket').onclick();await advance(2.2);const lap=cloth();
   $('home-blanket').onclick();await advance(.05,false);
   assert.equal(writes.get('Home Blanket Folded Cloth').visible,false);assert.equal(writes.get('Home Blanket Draped Cloth').visible,true);
   const changing=cloth(),jump=Math.max(...changing.map((v,i)=>Math.abs(v-lap[i])));assert(jump<1,'A draped blanket must not instantly flatten when moved');
   await advance(.7,false);const moving=cloth();$('home-blanket').onclick();await advance(.05,false);
   assert(Math.max(...cloth().map((v,i)=>Math.abs(v-moving[i])))<1,'Reversing a move must preserve the current cloth shape');
   await advance(2.3);assert.equal(writes.get('Home Folded Blanket').visible,true);assert.equal(writes.get('Home Blanket Draped Cloth').visible,true);
   console.log('PASS: earned room recovery, unread shelf lines, line-owned hide timers and continuous blanket geometry');return;
 }
 if(process.argv[2]==='polish-dialogue'){
   $('wake').onclick();await advance(2);$('wake').onclick();await advance(2);
   $('visitor-name').value='Alex';$('name-form').onsubmit({preventDefault(){}});await advance(15);
   assert.equal(body.dataset.phase,'greeting','Dialogue must wait for the player');
   assert.equal($('dialogue').textContent,'Hello, Alex.');assert.equal($('speech-controls').hidden,false);
   assert(!html.includes('id="speech-repeat"'),'Repeat is removed from the UI');
   assert.equal(body.dataset.phase,'greeting');$('speech-next').onclick();await advance(20);
   assert.equal(body.dataset.phase,'greeting','The next line also waits');assert($('dialogue').textContent.includes('kind of dark'));
   $('speech-next').onclick();await advance(5);assert.equal($('dialogue').textContent,'Could you perhaps find some light?');
   $('speech-next').onclick();assert.equal(body.dataset.phase,'search');
   $('switch').onclick({detail:0});await advance(20);assert.equal($('dialogue').textContent,'That’s better.','A scheduled line cannot replace unread dialogue');
   $('speech-next').onclick();await advance(2);assert($('dialogue').textContent.includes('still here'));
   await $('preview-cosy').onclick();await advance(1);assert.equal($('speech-controls').hidden,true,'A jump clears old controls');
   await $('preview-play').onclick();await advance(1);assert.equal($('hanging-light').hidden,true,'Previews cannot revive the screen-pinned cord');
   assert.equal(writes.get('Opening Pull Cord').visible,true);console.log('PASS: manual dialogue advance, finish typing, protected reading and preview cleanup');return;
 }
 if(process.argv[2]==='polish-previews'){
   let baseline=null;
   for(const previous of ['seat','lights','rug','cosy','water']){
     await $('preview-'+previous).onclick();await advance(.3);
     await $('preview-cosy').onclick();await advance(.3);
     const state=context.window.testPolish(),snapshot={actor:state.actor,can:writes.get('Watering Can').visible,cord:writes.get('Opening Pull Cord').visible,htmlCord:$('hanging-light').hidden,cloth:writes.get('Home Blanket Draped Cloth').visible,lamp:state.floorLamp,lights:state.floorGarland,bed:writes.get('Interior Daybed').visible};
     if(baseline)assert.deepEqual(snapshot,baseline,'A checkpoint cannot inherit earlier preview state');else baseline=snapshot;
     await $('preview-restart').onclick();await advance(.1);assert.equal(writes.get('Opening Pull Cord').visible,false);assert.equal($('speech-controls').hidden,true);
   }
   console.log('PASS: identical home, cloth, lamp and cord state after reordered previews and restart');return;
 }
 if(process.argv[2]==='polish-animation'){
   await $('preview-lamp').onclick();await until(()=>body.dataset.chapter==='home-lamp-hold');
   assert.equal(writes.get('Interior Cabinet Body').visible,true,'A supporting cabinet must be visible before the lamp is repaired');
   assert.equal(shaderMaterials.get('Interior Floor Plank 0 0').transparent,false);
   const floor=context.window.testPolish();assert(Math.abs(floor.floorActor.y-floor.actor.z)<1,'The floor pool follows the robot');
   const material=shaderMaterials.get('Interior Floor Plank 0 0'),luminance=(x,z)=>{sample.position=[x,0,z];return material.colorNode.eval().reduce((a,b)=>a+b,0)};
   assert(luminance(floor.actor.x,floor.actor.z)>luminance(650,-750)*3,'The rendered floor lights the robot’s support surface');
   await $('preview-seat').onclick();await advance(6);
   const cover=()=>writes.get('Home Cover Fabric').geometry.vertices;
   const from=project(-310,100,340),el=$('home-interact');el.onpointerdown({pointerId:901,button:0,currentTarget:el,clientX:from.x,clientY:from.y});
   events.pointermove.forEach(fn=>fn({pointerId:901,clientX:from.x,clientY:from.y-80}));await advance(.2);
   assert.equal(writes.get('Home Daybed Cover').scale.x,1,'Fabric must not shrink to uncover the seat');
   const mesh=cover();assert.equal(mesh.length,126);assert(mesh.some((v,i)=>i%3===2&&v>375),'The fabric peels across the mattress');
   events.pointercancel.forEach(fn=>fn({pointerId:901}));
   await $('preview-blanket').onclick();$('home-find').onclick({detail:0,pointerId:-1});await until(()=>!$('home-choices').hidden);$('home-b').onclick();await advance(2.2);
   assert.equal(writes.get('Home Blanket Draped Cloth').visible,true);assert.equal(writes.get('Home Blanket Folded Cloth').visible,false);
   const cloth=writes.get('Home Blanket Draped Cloth').geometry.vertices,ys=cloth.filter((_,i)=>i%3===1);assert(Math.max(...ys)-Math.min(...ys)>60,'The blanket has a hanging front over the knees');
   const slippers={...writes.get('Interior Slippers').position};$('home-blanket').onclick?.();await advance(.5);assert.deepEqual({...writes.get('Interior Slippers').position},slippers,'Slippers stay on the floor rather than flying with a blanket');
   // Measure the actual composed leg and sole transforms during a walk.
   await $('preview-lamp').onclick();let planted=0,airborne=0,previous=null;
   for(let i=0;i<140;i++){
     await advance(1/30);const state=context.window.testPolish();if(!state.feet)continue;
     for(const side of [-1,1]){
       const leg=writes.get('Robot Leg Pivot '+side),sole=writes.get('Leg '+side+' Sole'),v=sole.position,h=leg.rotation.x*Math.PI/180,yaw=state.yaw*Math.PI/180;
       const x=31*side+v.x,y=100+v.y*Math.cos(h)-v.z*Math.sin(h),z=v.y*Math.sin(h)+v.z*Math.cos(h);
       const world={x:state.actor.x+x*Math.cos(yaw)+z*Math.sin(yaw),y,z:state.actor.z-x*Math.sin(yaw)+z*Math.cos(yaw)};
       assert(Math.abs(world.y-state.feet[side].y)<.001);assert(Math.abs(world.x-state.feet[side].x)<.001);assert(Math.abs(world.z-state.feet[side].z)<.001,'Soles match their world-space foot targets');
       assert(world.y>=2.49,'Feet cannot sink into the floor');
       if(previous&&world.y<2.501&&previous[side].y<2.501&&Math.hypot(world.x-previous[side].x,world.z-previous[side].z)<.01)planted++;
       if(world.y>5)airborne++;
     }
     previous=JSON.parse(JSON.stringify(state.feet));
   }
   assert(planted>30&&airborne>30,'Walking must alternate planted support and lifted steps');
   await $('preview-cosy').onclick();await advance(.2);assert(luminance(-77,-560)>.3,'The lamp contributes a real floor pool');assert(luminance(200,200)>.2,'String lights illuminate the room floor');assert.equal(context.window.testPolish().floorLamp,1);assert.equal(context.window.testPolish().floorGarland,1);
   console.log('PASS: supported lamp, moving floor pool, fabric peeling, knee drape, stationary slippers, planted feet and preview lighting');return;
 }
 if(phoneSize&&!(process.argv[2]||'').startsWith('home-mobile:')){
   const [width,height]=phoneSize,emit=(name,e)=>events[name].forEach(fn=>fn(e));
   const box=el=>({x:parseFloat(el.style.left),y:parseFloat(el.style.top),w:parseFloat(el.style.width)||48,h:parseFloat(el.style.height)||48});
   function reachable(id,label=id){const p=box($(id));assert(p.x>=20&&p.x<=context.innerWidth-20,label+' centre must be reachable: '+JSON.stringify(p));assert(p.y>=45&&p.y<=context.innerHeight-30,label+' must remain vertically reachable: '+JSON.stringify(p));assert(p.w>=48&&p.h>=48,label+' needs a usable touch area');return p;}
   for(const fn of events.message)fn({source:host,data:{source:'milo-host',type:'open-preview'}});
   assert.equal($('preview-menu').hidden,false,'The mobile chapter shortcut must open the menu without a keyboard');$('preview-close').onclick();
   await $('preview-cap').onclick();await advance(2);
   reachable('collect-cap');const cap={...writes.get('Blue Bottle Cap').position};assert(project(cap.x,cap.y,cap.z).x>=45,'The cap mesh itself must stay on screen');
   $('collect-cap').onclick();$('collect-hand').onclick();await until(()=>!$('answers').hidden);$('answers').children[0].onclick();await until(()=>body.dataset.chapter==='collection-box-find');await advance(.2);reachable('collect-box');
   const keptBox={...writes.get('Keepsake Box').position};assert(project(keptBox.x,keptBox.y,keptBox.z).x>=55,'The box mesh itself must stay on screen');
   await $('preview-water').onclick();await advance(2);reachable('water-can');
   const face=project(0,317,75),upper={clientX:context.innerWidth*.8,clientY:Math.max(40,face.y-110),pointerId:41,pointerType:'touch',isPrimary:true};
   emit('pointerdown',upper);emit('pointermove',upper);await advance(.8);
   const looking={...writes.get('Robot Head Pivot').rotation},gaze=context.window.testMobile();assert(looking.x<-8,'Milo must look up toward a touch above his head');
   emit('pointermove',{...upper,clientX:10,clientY:context.innerHeight-10,isPrimary:false,pointerId:42});await advance(.05);
   assert.equal(context.window.testMobile().gazeY,gaze.gazeY,'A second finger must not steal search gaze');
   const radius=context.window.testMobile().radius;assert(radius>=58&&radius<=130);assert(Math.abs(radius/Math.min(width,height)-130/720)<.03,'The search light must have a consistent relative size');
   await $('preview-seed').onclick();$('seed').onclick();$('soil').onclick();await until(()=>body.dataset.chapter==='growing');
   const bar=box($('growth'));assert(bar.x-bar.w/2>=19&&bar.x+bar.w/2<=context.innerWidth-19,'The growth bar cannot overflow');
   for(const checkpoint of ['shelf','home','rug','lamp','seat','blanket','lights','cosy']){
     await $('preview-'+checkpoint).onclick();await advance(2);
     let state=context.window.testMobile();assert(state.camera.z<=1150&&state.camera.y===420,'The portrait camera must stay inside the room');
     const bot=writes.get('Robot').position||{x:0,y:0,z:0};
     const head=project(bot.x,343,bot.z),feet=project(bot.x,0,bot.z);
     if(height>width&&['home','rug','blanket','lights','cosy'].includes(checkpoint))assert(Math.abs(feet.y-head.y)>height*.22,'Milo must remain readable, rather than shrinking outside the house');
     if(checkpoint==='shelf')reachable('shelf-find');
     if(checkpoint==='home')reachable('shelf-book');
     if(checkpoint==='rug')reachable('home-find');
     if(checkpoint==='lamp'){await until(()=>body.dataset.chapter==='home-lamp-hold');await advance(2);reachable('home-interact');assert($('dialogue').hidden);}
     if(checkpoint==='seat'){await advance(6);reachable('home-interact');}
     if(checkpoint==='blanket')reachable('home-find');
     if(checkpoint==='lights')reachable('home-interact');
     if(checkpoint==='cosy'){
       reachable('shelf-book');reachable('home-interact');
       const book=context.window.testShelfPoint(-10,22,1),hit=box($('shelf-book'));assert(Math.abs(book.x-hit.x)<1&&Math.abs(book.y-hit.y)<1,'The book target must match the book after reframing');
       if(height>width){
         $('air').onpointerdown({pointerId:71,pointerType:'touch',isPrimary:true,currentTarget:$('air'),clientX:width*.85});
         emit('pointermove',{pointerId:71,pointerType:'touch',clientX:0});await advance(2);emit('pointerup',{pointerId:71});
         reachable('home-place','The plant after looking across the finished room');
         assert(context.window.testMobile().camera.x<=320,'Looking around cannot move the camera through the roof');
       }
     }
     assert.equal(writes.get('Cozy Shelf').position.x,-210,'Responsive framing must never slide the shelf through the room');
   }
   // Rotate mid-drag: no stale pointer capture, no accidental placement.
   await $('preview-blanket').onclick();$('home-find').onclick();await until(()=>!$('home-choices').hidden);await advance(2);
   const pickup=box($('home-interact'));
   $('home-interact').onpointerdown({pointerId:81,pointerType:'touch',button:0,isPrimary:true,currentTarget:$('home-interact'),clientX:pickup.x,clientY:pickup.y});
   emit('pointermove',{pointerId:81,pointerType:'touch',clientX:context.innerWidth*.85,clientY:context.innerHeight*.8});await advance(.1);
   context.innerWidth=height;context.innerHeight=width;emit('resize',{});await advance(.5);
   assert.equal(body.dataset.homeDragging,'false','Rotation must release the old gesture');assert.equal(body.dataset.chapter,'home-blanket','Rotation cannot accidentally finish a task');
   assert.deepEqual({...writes.get('Home Folded Blanket').position},{x:-210,y:17,z:-431},'Rotation returns a held blanket safely');
   console.log('PASS: '+width+' × '+height+' framing, visible finds, book target, growth UI, touch gaze, beam size, preview access and interrupted rotation');return;
 }
 if(process.argv[2]==='resume-host'){
   assert(hostMessages.some(m=>m.type==='ready'));assert(hostMessages.some(m=>m.type==='request-progress'));
   for(const fn of events.message)fn({source:host,data:{source:'milo-host',type:'progress',value:{version:1,stop:'cosy',visitor:'Alee',name:'Pip',rug:0,blanket:'lap'}}});
   assert.equal($('resume').hidden,false,'The website save must work with blocked iframe storage');
   await $('continue-story').onclick();await advance(.3);assert.equal(body.dataset.chapter,'home-quiet');assert.equal(writes.get('Home Folded Blanket').position.y,149);
   $('home-blanket').onclick();await advance(2.5);assert(hostMessages.some(m=>m.type==='save-progress'&&m.value.blanket==='bed'));
   await $('preview-restart').onclick();assert(hostMessages.some(m=>m.type==='clear-progress'));assert.equal($('wake').hidden,false);
   console.log('PASS: real website save fallback, Continue and restart with iframe storage blocked');return;
 }
 if((process.argv[2]||'').startsWith('resume:')||process.argv[2]==='interactions'){
   await until(()=>!$('resume').hidden);
   assert.equal($('wake').hidden,true,'A saved story must offer Continue instead of losing progress');
   await $('continue-story').onclick();await advance(.3);
   assert.equal($('resume').hidden,true);assert.equal($('error').hidden,true);
   const stop=process.argv[2]==='interactions'?'cosy':process.argv[2].slice(7);
   const stages={play:'play',seed:'finding',name:'name-search',water:'collection-find',moth:'collection-find',cap:'collection-find',shelf:'shelf-find',dust:'shelf-arrive',home:'shelf-home',rug:'home-rug-find',finale:'home-pull',lamp:'home-pull',seat:'home-pull',blanket:'home-pull',lights:'home-pull',cosy:'home-quiet'};
   assert.equal(body.dataset.chapter,stages[stop]);
   assert.equal(JSON.parse(savedNames.get('milo-story-progress-v1')).visitor,'Alee');
   if(process.argv[2]!=='interactions'){
     if(stop==='cosy'){assert.equal(writes.get('Home Folded Blanket').position.y,149);assert.equal(writes.get('Home Folded Blanket').rotation.y,90);}
     console.log('PASS: refresh/resume '+stop+' preserves the visitor, robot name and earned chapter');return;
   }
   // Repeated moth visits must start where the moth actually is.
   $('home-place').onclick();await advance(3.5);const perched={...writes.get('Garden Moth').position};
   $('home-place').onclick();await advance(.1);
   assert.deepEqual({...writes.get('Garden Moth').position},perched,'A second plant visit must not teleport the moth back to the ceiling');
   // Reversing a blanket move midway must preserve every current transform.
   $('home-blanket').onclick();await advance(.5);
   let before=JSON.parse(JSON.stringify(writes.get('Home Folded Blanket')));
   $('home-blanket').onclick();await advance(.05);let current=writes.get('Home Folded Blanket');
   assert(Math.abs(current.scale.x-before.scale.x)<.02,'Rearranging must start from the current scale');
   assert(Math.abs(current.rotation.y-before.rotation.y)<2,'Rearranging must start from the current rotation');
   assert(Math.hypot(current.position.x-before.position.x,current.position.y-before.position.y,current.position.z-before.position.z)<5,'Rearranging must not jump in position');
   await advance(2.5);
   assert.equal(writes.get('Home Folded Blanket').position.y,149);
   // Optional arm play remains available without overwriting the seated rig.
   for(const side of ['left','right'])assert.equal($('arm-'+side).hidden,false);
   const arm=$('arm-right'),ax=parseFloat(arm.style.left),ay=parseFloat(arm.style.top);
   arm.onpointerdown({pointerId:810,button:0,currentTarget:arm,clientX:ax,clientY:ay});
   for(const fn of events.pointermove)fn({pointerId:810,clientX:ax+70,clientY:ay-90});await advance(.2);
   const lifted=writes.get('Robot Arm Pivot 1').rotation.z;assert(Math.abs(lifted)>20,'The home pose must not erase the dragged arm pose');
   for(const fn of events.pointerup)fn({pointerId:810});await advance(1.5);
   assert(Math.abs(writes.get('Robot Arm Pivot 1').rotation.z)<5,'The arm must settle back naturally');
   context.innerWidth=390;context.innerHeight=844;events.resize.forEach(fn=>fn());await advance(.2);
   const book=context.window.testShelfPoint(-10,22,1);
   assert(Math.abs(parseFloat($('shelf-book').style.left)-book.x)<1,'The book target must follow the camera');
   assert(parseFloat($('shelf-book').style.height)>=48,'Small objects need a usable touch area');
   context.innerWidth=1280;context.innerHeight=720;events.resize.forEach(fn=>fn());
   const saved=savedNames.get('milo-story-progress-v1');
   await $('preview-lamp').onclick();await until(()=>body.dataset.chapter==='home-lamp-hold');
   assert.equal(savedNames.get('milo-story-progress-v1'),saved,'Author previews cannot overwrite the player save');
   assert.equal($('dialogue').hidden,true,'The action task cannot display the waiting indicator');
   $('home-interact').onclick({detail:0});await until(()=>body.dataset.chapter==='home-lamp-switch');$('home-interact').onclick({detail:0});await advance(.2);
   const time=context.window.testTime(),line=$('dialogue').textContent,chapter=body.dataset.chapter;
   context.document.hidden=true;events.visibilitychange.forEach(fn=>fn());await advance(60);
   assert.equal(context.window.testTime(),time);assert.equal($('dialogue').textContent,line);assert.equal(body.dataset.chapter,chapter,'Backgrounding must pause dialogue and progression together');
   context.document.hidden=false;events.visibilitychange.forEach(fn=>fn());await advance(.3);
   assert.notEqual($('dialogue').textContent,line,'Dialogue resumes from its paused position');
   // A lap blanket is put down smoothly BEFORE standing.
   await $('preview-blanket').onclick();$('home-find').onclick();await until(()=>!$('home-choices').hidden);$('home-b').onclick();
   await until(()=>!$('home-choices').hidden);$('home-a').onclick();await until(()=>body.dataset.chapter==='home-connector-find');$('home-find').onclick();
   const lap={...writes.get('Home Folded Blanket').position};await advance(.2);
   const halfway=writes.get('Home Folded Blanket').position;assert(halfway.y>113&&Math.hypot(halfway.x-lap.x,halfway.z-lap.z)<100,'Putting a lap blanket down must animate');
   assert(writes.get('Robot Leg Pivot 1').rotation.x<-60,'Milo remains seated until the blanket is clear');
   await until(()=>body.dataset.chapter==='home-connect',60);
   assert(Math.abs(writes.get('Home Folded Blanket').position.y-113)<.001);
   // Invisible hotspots must reject pointer input. Keyboard focus remains usable.
   for(const [checkpoint,control,key,expected] of [['seed','seed','seed','finding'],['water','water-can','can','water-find'],['cap','collect-cap','cap','collection-find'],['shelf','shelf-find','shelf','shelf-find'],['blanket','home-find','home-blanket','home-blanket-find']]){
     await $('preview-'+checkpoint).onclick();await advance(.2);
     const el=$(control),x=parseFloat(el.style.left)||243,y=parseFloat(el.style.top)||461;
     events.pointermove.forEach(fn=>fn({clientX:0,clientY:0}));await advance(.1);
     events.pointerdown.forEach(fn=>fn({pointerId:820,clientX:0,clientY:0}));el.onfocus?.();
     el.onclick({detail:1,clientX:x,clientY:y});assert.equal(body.dataset.chapter,expected,'An unlit '+key+' cannot be collected through an invisible hotspot');
     events.pointermove.forEach(fn=>fn({clientX:x,clientY:y}));await advance(.2);
     el.onclick({detail:1,clientX:x,clientY:y});assert.notEqual(body.dataset.chapter,expected,'A lit '+key+' remains collectable');
   }
   console.log('PASS: repeated moth visits, blanket continuity, home arms, moving targets, light-gated finds, checkpoint saves and background pause');return;
 }
 if(['priority-mouse','priority-touch'].includes(process.argv[2])){
   const pointerType=process.argv[2].slice(9);
   if(pointerType==='touch'){context.innerWidth=390;context.innerHeight=844;}
   const emit=(name,e)=>events[name].forEach(fn=>fn({...e,pointerType}));
   let id=900;
   function down(p){$('home-interact').onpointerdown({pointerId:++id,pointerType,button:0,currentTarget:$('home-interact'),clientX:p.x,clientY:p.y});}
   function release(p,cancel=false){emit(cancel?'pointercancel':'pointerup',{pointerId:id,clientX:p.x,clientY:p.y});}
   function click(p){down(p);release(p);$('home-interact').onclick({detail:1});}
   for(const checkpoint of ['play','moth']){
     await $('preview-'+checkpoint).onclick();
     if(checkpoint==='play'){
       context.window.testRest();await until(()=>!$('choice').hidden&&$('choice').textContent==='Leave the light on');$('choice').onclick();
     }else{context.window.testMothReturn();await until(()=>body.dataset.chapter==='garden-end');}
     await advance(.2);$('pet').onclick();await advance(2.5);$('pet').onclick();
     await until(()=>!$('choice').hidden);
     assert.equal($('choice').textContent,checkpoint==='play'?'Keep him company':'Look a little further','Petting cannot cancel the next story action');
   }
   await $('preview-lamp').onclick();await until(()=>body.dataset.chapter==='home-lamp-hold');
   const lamp=project(-77,311,-560);down(lamp);
   await until(()=>body.dataset.chapter==='home-lamp-switch');release(lamp);$('home-interact').onclick({detail:1});
   assert.equal(body.dataset.chapter,'home-lamp-switch','Releasing the repair hold must not click through to the new switch');
   click(project(-77,230,-500));await advance(.1);
   assert.equal(body.dataset.chapter,'home-lamp-warm','A fresh real click/tap must switch on the lamp');
   await $('preview-cosy').onclick();await advance(.1);click(project(-335,320,155));await advance(3);
   assert.equal($('dialogue').hidden,false);assert.equal($('dialogue').textContent,'I saved you some room.','Sit with Milo must respond to a click/tap');
   for(const kind of ['blanket','lights']){
     await $('preview-'+kind).onclick();
     if(kind==='blanket'){$('home-find').onclick();await until(()=>!$('home-choices').hidden);}
     await advance(.2);
     const name=kind==='blanket'?'Home Folded Blanket':'Home Loose Plug';
     const origin=kind==='blanket'?{x:-210,y:17,z:-431}:{x:-280,y:185,z:-770};
     const start=project(origin.x,origin.y,origin.z);
     for(const cancel of [false,true]){
       down(start);
       const low={x:context.innerWidth*.9,y:context.innerHeight*.9};
       emit('pointermove',{pointerId:id,clientX:low.x,clientY:low.y});await advance(.1);
       const moved={...writes.get(name).position};
       assert.equal(moved.y,kind==='blanket'?135:190,'Dragging must stay on its horizontal plane');
       assert(Math.abs(moved.x)<=650&&moved.z>=-900&&moved.z<=650,'Dragged objects stay inside the room');
       const hotspot=project(moved.x,moved.y,moved.z);
       assert(Math.abs(parseFloat($('home-interact').style.left)-hotspot.x)<parseFloat($('home-interact').style.width)/2,'The hotspot must cover the moved object');
       emit('pointermove',{pointerId:id,clientX:context.innerWidth*.9,clientY:0});await advance(.1);
       const high=writes.get(name).position;
       assert.equal(high.y,moved.y,'Dragging above the horizon cannot lift an object toward the camera');
       assert(Math.abs(high.x)<=650&&high.z>=-900&&high.z<=650);
       release({x:context.innerWidth*.9,y:0},cancel);await advance(.4);
       assert.deepEqual({...writes.get(name).position},origin,'Invalid and cancelled drops must return to the pickup point');
       const restored=project(origin.x,origin.y,origin.z);
       assert(Math.abs(parseFloat($('home-interact').style.left)-restored.x)<parseFloat($('home-interact').style.width)/2,'The restored object remains draggable');
     }
     if(kind==='blanket'){
       const target=project(-445,113,260);down(start);emit('pointermove',{pointerId:id,clientX:target.x,clientY:target.y});release(target);await advance(2);
       assert(Math.abs(writes.get(name).position.y-113)<.001,'A valid placement must still work after rejected drops');
     }else{
       const h=context.window.testHomeHand(),target=project(h.x,h.y,h.z);down(start);emit('pointermove',{pointerId:id,clientX:target.x,clientY:target.y});release(target);
       assert.equal(body.dataset.chapter,'home-pull','The returned plug can still be connected');
     }
   }
   console.log('PASS: '+pointerType+' click/tap, protected dialogue, bounded drags, invalid/cancelled drops and retry');return;
 }
 if(['home','home-direct'].includes(process.argv[2])||(process.argv[2]||'').startsWith('home-mobile:')){
   const phoneHome=(process.argv[2]||'').startsWith('home-mobile:');
   const dragMode=process.argv[2]==='home-direct'||phoneHome;
   async function homeDragTo(id,from,to){if(phoneHome){assert(from.x>=0&&from.x<=context.innerWidth&&from.y>=0&&from.y<=context.innerHeight,'The pickup must be visible: '+JSON.stringify({chapter:body.dataset.chapter,from}));if([112,113].includes(id)){to={x:Math.max(1,Math.min(context.innerWidth-1,to.x)),y:Math.max(1,Math.min(context.innerHeight-1,to.y))};}}if(phoneHome&&![109,119].includes(id))assert(to.x>=0&&to.x<=context.innerWidth&&to.y>=0&&to.y<=context.innerHeight,'The drop must be reachable: '+JSON.stringify({chapter:body.dataset.chapter,to}));$('home-interact').onpointerdown({pointerId:id,button:0,currentTarget:$('home-interact'),clientX:from.x,clientY:from.y});for(const fn of events.pointermove)fn({pointerId:id,clientX:to.x,clientY:to.y});for(const fn of events.pointerup)fn({pointerId:id});await advance(.1);}
   await $('preview-home').onclick();await advance(.2);$('choice').onclick();
   await until(()=>body.dataset.chapter==='home-box'&&!$('home-interact').hidden);
   // Moving a box to a shelf must take time; the cap travels inside it.
   if(dragMode){const original={...writes.get('Keepsake Box').position};await homeDragTo(109,project(-135,15,80),{x:1200,y:0});assert.deepEqual({...writes.get('Keepsake Box').position},original,'An invalid box drop must restore the box and cap');}
   if(dragMode)await homeDragTo(110,project(-135,15,80),project(-180,80,-25));else{$('home-interact').onclick({detail:0});await advance(.4);assert(writes.get('Keepsake Box').position.y>0&&writes.get('Keepsake Box').position.y<80);}
   await until(()=>body.dataset.chapter==='home-rug-find');
   assert.equal(writes.get('Interior Travel Chest').visible,false,'Future furniture must stay hidden');
   assert.equal(writes.get('Interior Roof Rafter -1 -230').visible,false);
   assert.equal(writes.get('Interior Fringed Rug').visible,false);
   await checkLightFind('home-find','Home Loose Thread');$('home-find').onclick();await advance(.3,false);
   assert.equal(body.dataset.chapter,'home-rug-fade');assert.equal($('chapter-fade').hidden,false);
   assert(Number($('chapter-fade').style.opacity)>0&&Number($('chapter-fade').style.opacity)<1,'Fade must be gradual');
   assert.equal(writes.get('Interior Fringed Rug').visible,false,'The rug cannot appear before the screen is black');
   await advance(.5,false);assert.equal(Number($('chapter-fade').style.opacity),1);
   assert.equal(writes.get('Interior Fringed Rug').visible,true,'The rug is revealed beneath the blackout');
   assert.equal(writes.get('Interior Fringed Rug').scale.z,1,'The rug is fully open without an unroll animation');
   assert.equal(writes.get('Home Rolled Rug').visible,false);
   for(const fn of events.pointercancel)fn({pointerId:101});
   await advance(.5,false);assert(Number($('chapter-fade').style.opacity)<1,'The room fades back in');
   await until(()=>body.dataset.chapter==='home-rug-settle');assert.equal($('chapter-fade').hidden,true);
   assert.equal($('home-choices').hidden,true,'There is no rug straightening interruption');
   const rollMaterial=shaderMaterials.get('Home Rug Roll Cloth');
   await until(()=>body.dataset.chapter==='home-pull');
   assert.equal($('home-interact').attributes['aria-label'],'Pull the string lights');
   $('home-interact').onclick({detail:0});await until(()=>body.dataset.chapter==='home-quiet');
   assert.equal(writes.get('Interior Travel Chest').visible,true,'The furnished home is earned by the final pull');
   assert.equal(writes.get('Watering Can').visible,false,'The shortened route does not invent a watering-can discovery');
   await $('preview-lamp').onclick();
   await until(()=>body.dataset.chapter==='home-lamp-hold',30);
   assert.equal(writes.get('Interior Cabinet Body').visible,true,'The lamp must have its cabinet underneath during repair');
   $('home-interact').onclick({detail:0});await advance(1);
   assert.equal(body.dataset.chapter,'home-lamp-hold','Lamp repair must animate rather than complete on click');
   await until(()=>body.dataset.chapter==='home-lamp-switch');$('home-interact').onclick({detail:0});
   await until(()=>body.dataset.chapter==='home-bed-find',40);
   assert.equal(writes.get('Interior Cabinet Body').visible,true);
   assert.equal(shaderMaterials.get('Interior Cot Mattress').transparent,false,'The hidden find must stay opaque outside its cursor beam');
   $('home-find').onclick();await advance(5);
   if(dragMode){const q=project(-310,100,340);await homeDragTo(112,q,phoneHome?{x:q.x,y:q.y-170}:{x:q.x-170,y:q.y});}else for(let i=0;i<5;i++)$('home-interact').onclick({detail:0});
   assert.equal(body.dataset.chapter,'home-bed-clean');
   if(dragMode){for(const x of [-510,-445,-380])for(const z of [90,260]){if(body.dataset.chapter!=='home-bed-clean')break;const q=project(x,109.4,z);await homeDragTo(113,{x:phoneHome?Math.max(1,q.x-60):q.x-60,y:q.y},{x:q.x+60,y:q.y});}}else for(let i=0;i<16&&body.dataset.chapter==='home-bed-clean';i++)$('home-interact').onclick({detail:0});
   assert.equal(body.dataset.chapter,'home-cushion');
   if(dragMode){await homeDragTo(119,project(-280,40,235),{x:1200,y:0});await advance(.4);assert.deepEqual({...writes.get('Interior Daybed Pillow').position},{x:165,y:40,z:80},'An invalid cushion drop must restore its state and mesh');}
   if(dragMode)await homeDragTo(114,project(-280,40,235),project(-445,132,-5));else $('home-interact').onclick({detail:0});await advance(.4);
   assert.equal(body.dataset.chapter,'home-cushion-settle','Replacing the cushion must animate');
   await until(()=>body.dataset.chapter==='home-blanket-find',40);
   assert(writes.get('Robot Leg Pivot 1').rotation.x<-60,'Milo must sit by bending his hips');
   assert(writes.get('Leg 1 Shin').rotation.x>60,'His knees must bend independently of the hips');
   assert.equal(writes.get('Interior Roof Rafter -1 -230').visible,false);
   $('home-find').onclick();await until(()=>!$('home-choices').hidden);if(dragMode)await homeDragTo(115,project(-210,20,-431),project(-290,149,155));else $('home-b').onclick();
   await until(()=>!$('home-choices').hidden);assert.equal(writes.get('Home Folded Blanket').position.y,149);
   $('home-a').onclick();await until(()=>body.dataset.chapter==='home-connector-find');$('home-find').onclick();
   await until(()=>body.dataset.chapter==='home-connect',60);
   assert.equal(writes.get('Home Folded Blanket').position.y,113,'Milo must put a lap blanket down before standing');
   if(dragMode){await advance(1);const h=context.window.testHomeHand();await homeDragTo(116,project(-280,185,-770),project(h.x,h.y,h.z));}else $('home-interact').onclick({detail:0});assert.equal(body.dataset.chapter,'home-pull');
   const cord=project(-230,130,-770);
   $('home-interact').onpointerdown({pointerId:102,button:0,currentTarget:$('home-interact'),clientX:cord.x,clientY:cord.y});
   for(const fn of events.pointermove)fn({pointerId:102,clientX:cord.x,clientY:cord.y+20});
   for(const fn of events.pointercancel)fn({pointerId:102});
   assert.equal(body.dataset.chapter,'home-pull','A cancelled pull cannot light the room');
   if(dragMode)await homeDragTo(117,cord,{x:cord.x,y:cord.y+50});else $('home-interact').onclick({detail:0});await advance(1);
   assert.equal(writes.get('Interior Roof Rafter -1 -230').visible,true,'The structure should fade in with the bulbs');
   await until(()=>body.dataset.chapter==='home-quiet',60);
   assert.equal(writes.get('Interior Travel Chest').visible,false,'Unfound belongings remain hidden in the final home');
   assert.equal(writes.get('Interior Daybed').visible,true);assert.equal(writes.get('Interior Slippers').visible,true);
   assert.equal(writes.get('Robot').position.x,-335);assert.equal(writes.get('Robot Leg Pivot 1').position.y>120,true);
   assert.equal($('objective').hidden,true);assert.equal($('home-choices').hidden,true);
   assert.equal(writes.get('Keepsake Box').position.y,80);
   context.innerWidth=390;context.innerHeight=844;for(const fn of events.resize)fn();await advance(.2);
   const bedOnMobile=project(-445,109,155);assert(bedOnMobile.x>0&&bedOnMobile.x<390,'The daybed must remain reachable on a narrow screen');
   context.innerWidth=1280;context.innerHeight=720;
   await $('preview-water').onclick();await advance(8);
   assert.equal(body.dataset.chapter,'water-find');assert.equal(writes.get('Robot').position.x,0);
   assert.equal(writes.get('Interior Home').visible,false);assert.equal(writes.get('Leg 1 Shin').rotation.x,0,'Reset must straighten the knees');
   assert.equal(rollMaterial.opacityNode.value,1,'Restarting must restore the roll so it can be found again');
   console.log('PASS: full home sequence, gradual reveal, moving objects, knee rig, cancelled drags, quiet ending and reset');return;
 }
 if(previewMode){
   await $('preview-'+previewMode).onclick();
   if(previewMode==='dust')await until(()=>body.dataset.chapter==='shelf-cleaning');
   await advance(.1);
   const expected={play:'play',seed:'finding',name:'name-search',water:'water-find',moth:'moth-coax',cap:'collection-find',shelf:'shelf-find',dust:'shelf-cleaning',home:'shelf-home',room:'shelf-home',rug:'home-rug-find',finale:'home-pull',lamp:'home-lamp-approach',seat:'home-cover',blanket:'home-blanket-find',lights:'home-connect',cosy:'home-quiet'};
   assert.equal(body.dataset.phase,'lit');assert.equal(body.dataset.chapter,expected[previewMode]);
   assert.equal($('wake').hidden,true,'Preview must never show the wake button');
   assert.equal(writes.get('Interior Home').visible,['room','rug','finale','lamp','seat','blanket','lights','cosy'].includes(previewMode),'Only room checkpoints reveal the earned interior');
   if(['dust','home'].includes(previewMode))assert.equal(writes.get('Cozy Shelf').visible,true);
   if(['home','room'].includes(previewMode)){
     assert.equal(writes.get('Cozy Shelf Dust').visible,false);assert.equal($('shelf-book').hidden,false);
     assert.equal(writes.get('Keepsake Box').position.x,-135);assert.equal(writes.get('Blue Bottle Cap').position.y,7);
   }
   for(const fn of events.keydown)fn({key:'P',shiftKey:true,target:$('visitor-name'),preventDefault(){}});
   assert.equal($('preview-menu').hidden,false);
   for(const fn of events.keydown)fn({key:'Escape',preventDefault(){}});
   assert.equal($('preview-menu').hidden,true);
   for(const fn of events.keydown)fn({key:'P',shiftKey:true,target:{tagName:'INPUT'},preventDefault(){}});
   assert.equal($('preview-menu').hidden,true,'Typing a name must not open preview');
   if(previewMode==='rug'){
     $('home-find').onclick();await advance(.2);
     assert.equal(body.dataset.chapter,'home-rug-fade');
   }
   await $('preview-dust').onclick();await until(()=>body.dataset.chapter==='shelf-cleaning');
   if(previewMode==='rug'){await advance(2);assert.equal(body.dataset.chapter,'shelf-cleaning','Jumping away must cancel the rug reveal');assert.equal($('chapter-fade').hidden,true);}
   assert.equal(writes.get('Cozy Shelf Dust').visible,true,'Repeated jump restores dust');
   await $('preview-home').onclick();await advance(.2);
   assert.equal(writes.get('Cozy Shelf Dust').visible,false);
   assert.equal(body.dataset.chapter,'shelf-home');
   await $('preview-room').onclick();assert.equal(writes.get('Interior Home').visible,true);
   await $('preview-water').onclick();await advance(.2);
   assert.equal(writes.get('Interior Home').visible,false,'A new task must hide the room shell again');
   assert.equal(writes.get('Robot Portrait Camera').position.x,200,'A story task must restore the camera used by cursor lighting');
   assert.equal(body.dataset.chapter,'water-find');assert.equal(writes.get('Cozy Shelf').visible,false);
   assert.equal(writes.get('Blue Bottle Cap').visible,false);assert.equal(writes.get('Keepsake Box').visible,false);
   await advance(10);assert.equal(body.dataset.chapter,'water-find','Old chapter dialogue must not continue after a jump');
   await $('preview-restart').onclick();await advance(.1);
   assert.equal(body.dataset.phase,'boot');assert.equal(body.dataset.chapter,'waiting');assert.equal($('wake').hidden,false);
   assert.equal(reloads,0,'Embedded play frame must stay configured');
   console.log('PASS: preview '+previewMode+', shortcut, repeated jumps, cleanup and restart');return;
 }
 const verticalVanishingPoint=project(0,1e9,0);
 assert(Math.abs(verticalVanishingPoint.x-640)<1,'Camera roll must center the vertical vanishing point');
 for(const [x,y,z] of [[145,4,75],[-135,20,95],[0,120,0]]){
   const p=project(x,y,z),world=context.window.testPointAtHeight(p.x,p.y,y);
   assert(Math.hypot(world.x-x,world.y-y,world.z-z)<.001,'Screen and world projections must stay aligned');
 }
 await advance(2);assert.equal(writes.get('Robot').visible,true,'Prewarm the model underneath the opaque opening overlay');assert.equal(writes.get('Chapter One Plant').visible,false);assert.equal(writes.get('Chapter One Seed').visible,false);
 const idleUpdates=updateCount;await advance(2);assert.equal(updateCount,idleUpdates,'Sleeping pose must not resend unchanged scene properties');
 $('wake').onclick();await advance(2);$('wake').onclick();await advance(2);
 assert.equal(body.dataset.phase,'name');$('visitor-name').value='Alex';$('name-form').onsubmit({preventDefault(){}});
 await until(()=>body.dataset.phase==='search');assert.equal($('objective').hidden,true);
 $('switch').onclick({detail:1});assert.equal(body.dataset.phase,'search','A click must not substitute for pulling the cord');
 $('switch').onpointerdown({pointerId:40,button:0,clientY:250,currentTarget:$('switch')});
 for(const fn of events.pointermove)fn({pointerId:40,clientX:1050,clientY:300});
 for(const fn of events.pointercancel)fn({pointerId:40});
 assert.equal(body.dataset.phase,'search','Cancelled cord pull must not turn on the lamp');
 $('switch').onpointerdown({pointerId:41,button:0,clientY:250,currentTarget:$('switch')});
 for(const fn of events.pointermove)fn({pointerId:41,clientX:1050,clientY:290});
 const beforeLight=updateCount;for(const fn of events.pointerup)fn({pointerId:41});assert(updateCount-beforeLight<=1,'Turning on the light may reveal only the already authored cord, without rebuilding the scene');assert.equal(writes.get('Robot').visible,true);
 await until(()=>body.dataset.chapter==='play');assert.equal($('pet').hidden,false);assert.equal(writes.get('Robot').rotation.y,11,'The whole robot must face the viewer');
 await advance(4);
 const headTarget=project(0,310,80);for(const fn of events.pointermove)fn({clientX:headTarget.x,clientY:headTarget.y});await advance(.4);
 assert(Math.abs(writes.get('Robot Arm Pivot 1').rotation.z)<2,'Hovering near his head must not raise an arm');
 assert(Math.abs(writes.get('Robot Head Pivot').rotation.z)<2,'Hovering must not add the old head tilt');
 for(const fn of events.pointermove)fn({clientX:1280,clientY:260});await advance(.7);
 assert(Math.abs(writes.get('Robot Head Pivot').rotation.y)<5,'Idle gaze should not follow the cursor outside object searches');
 $('pet').onclick();
 for(const fn of events.pointermove)fn({clientX:0,clientY:0});await advance(.6);
 const speakingHead={...writes.get('Robot Head Pivot').rotation};
 assert(Math.abs(speakingHead.y)<2,'Milo must face the user while speaking');
 for(const fn of events.pointermove)fn({clientX:1280,clientY:720});await advance(.5);
 const stillSpeakingHead=writes.get('Robot Head Pivot').rotation;
 assert(Math.abs(stillSpeakingHead.y-speakingHead.y)<2,'Mouse motion must not turn his head during speech');
 assert(Math.abs(stillSpeakingHead.x)<6,'Speaking must hold eye contact rather than look down at the cursor');
 await advance(3);
 assert(Math.abs(writes.get('Robot Head Pivot').rotation.y)<5,'After speech Milo should return to his idle pose outside searches');
 for(const fn of events.pointermove)fn({clientX:640,clientY:260});await advance(3);
 for(const fn of events.pointermove)fn({clientX:0,clientY:0});await advance(.02);
 for(const fn of events.pointermove)fn({clientX:1280,clientY:720});
 const initialHandTop=parseFloat($('five').style.top);
 $('five').onclick();await advance(1);
 assert.match($('dialogue').textContent,/D/,'A deliberate high five must override the startled reaction');
 assert(writes.get('Robot Arm Pivot 1').rotation.z>115,'Hand should rise and hold, rather than wave');
 assert(writes.get('Arm 1 Finger 1').scale.y>1.7,'Fingers should open for a high five');
 assert(parseFloat($('five').style.top)<initialHandTop-100,'The click target must follow the raised palm');
 for(const fn of events.pointermove)fn({clientX:0,clientY:0});await advance(.2);
 assert(writes.get('Robot Arm Pivot 1').rotation.z>115,'Fast cursor movement must not interrupt contact');
 await advance(2);assert.equal(writes.get('Arm 1 Finger 1').scale.y,1,'Fingers should return to rest');
 $('five').onclick();await advance(1);assert(writes.get('Robot Arm Pivot 1').rotation.z>115,'High five should be repeatable');
 await advance(30);assert.equal(body.dataset.chapter,'play','The story must not cut off free interaction');
 const down={pointerId:7,button:0,currentTarget:$('arm-right'),clientX:720,clientY:478};
 $('arm-right').onpointerdown(down);for(const fn of events.pointermove)fn({pointerId:7,clientX:790,clientY:260});await advance(.2);
 assert(writes.get('Robot Arm Pivot 1').rotation.z>60,'Dragging must lift the right arm');
 for(const fn of events.pointerup)fn({pointerId:7});$('five').onclick();await advance(.2);
 assert(writes.get('Arm 1 Finger 1').scale.y===1,'Releasing a drag must not trigger a high five');
 await advance(1.5);assert(Math.abs(writes.get('Robot Arm Pivot 1').rotation.z)<5,'Released arm should settle gently');
 $('arm-left').onpointerdown({pointerId:8,button:0,currentTarget:$('arm-left'),clientX:560,clientY:478});
 for(const fn of events.pointermove)fn({pointerId:8,clientX:450,clientY:260});await advance(.2);
 assert(writes.get('Robot Arm Pivot -1').rotation.z< -50,'Dragging must lift the left arm');
 for(const fn of events.pointercancel)fn({pointerId:8});await advance(1.5);
 assert(Math.abs(writes.get('Robot Arm Pivot -1').rotation.z)<5,'Cancelled dragging should release the arm');
 $('choice').onclick();await until(()=>body.dataset.chapter==='finding');
 for(const fn of events.pointermove)fn({clientX:0,clientY:0});await advance(30);
 assert.equal(writes.get('Chapter One Seed').visible,false,'Waiting must not automatically brighten the seed');
  for(const fn of events.pointermove)fn({clientX:640,clientY:0});await advance(.7);
 assert(writes.get('Robot Head Pivot').rotation.x< -28,'A cursor above Milo must make him visibly look up');
 for(const fn of events.pointermove)fn({clientX:640,clientY:720});await advance(.7);
 assert(writes.get('Robot Head Pivot').rotation.x>22,'A cursor below Milo must make him look down');
 for(const fn of events.pointermove)fn({clientX:0,clientY:260});await advance(.7);
 assert(writes.get('Robot Head Pivot').rotation.y< -15,'He must clearly follow a cursor to his left');
 for(const fn of events.pointermove)fn({clientX:1280,clientY:260});await advance(.7);
 assert(writes.get('Robot Head Pivot').rotation.y>50,'He must clearly follow a cursor to his right');
 for(const fn of events.pointermove)fn({clientX:640,clientY:260});await advance(3);
 await checkLightFind('seed','Chapter One Seed');assert.equal(shaderMaterials.get('Seed Shell').transparent,false,'Search lighting must keep the seed opaque');$('seed').onclick();assert.equal(body.dataset.chapter,'carrying');assert(Number.isFinite(writes.get('Chapter One Seed').scale.x));await $('soil').onclick();assert.equal(writes.get('Chapter One Seed').visible,false);
 await until(()=>body.dataset.chapter==='growing');await advance(2);
 assert.equal($('growth').attributes['aria-valuenow'],'0','Growth must wait for light');
 $('soil').onclick();await advance(2);const litProgress=$('growth').attributes['aria-valuenow'];assert(Number(litProgress)>0);
 $('soil').onclick();for(const fn of events.pointermove)fn({clientX:0,clientY:0});await advance(2);
 assert.equal($('growth').attributes['aria-valuenow'],litProgress,'Growth must stop when the light moves away');
 $('soil').onclick();await until(()=>body.dataset.chapter==='grown',20);
 assert.equal($('growth').hidden,true);assert.equal($('objective').hidden,true);
 await until(()=>body.dataset.chapter==='name-search');assert.equal(writes.get('Robot Leg Pivot 1').position.y,100,'The short route stays standing between plant and naming');
 await until(()=>body.dataset.chapter==='name-search');assert.equal($('back-name').hidden,true,'Name cannot be read from the front');
 if(process.argv[2]==='nickname'){
   $('turn-milo').onpointerdown({pointerId:10,button:0,currentTarget:$('turn-milo'),clientX:640,clientY:400});
   for(const fn of events.pointermove)fn({pointerId:10,clientX:865,clientY:400});
   for(const fn of events.pointerup)fn({pointerId:10});
 }else for(let i=0;i<(process.argv[2]==='direct'?12:4);i++)$('turn-milo').onkeydown({key:'ArrowRight',preventDefault(){}});
 await advance(1.5);assert.equal(writes.get('Robot Head Pivot').rotation.y,0,'Name search must keep the back stamp steady');assert.equal($('back-name').hidden,false,'Rotating Milo should reveal the back stamp');
 $('back-name').onclick();await until(()=>!$('answers').hidden);
 const nickname=process.argv[2]==='nickname';
 if(nickname){
   $('answers').children.find(b=>b.textContent==='Choose a name').onclick();assert.equal(body.dataset.chapter,'nickname');
   $('robot-name').value='   ';$('nickname-form').onsubmit({preventDefault(){}});assert.equal(body.dataset.chapter,'nickname','Empty name should not advance');
   $('robot-name').value='  Pip  ';$('nickname-form').onsubmit({preventDefault(){}});
 }else $('answers').children.find(b=>b.textContent==='Yes. You’re Milo.').onclick();
 assert.equal(body.dataset.chapter,'name-happy');await advance(.6);assert(writes.get('Robot Arm Pivot 1').rotation.z>20,'Naming should trigger a happy gesture');
 await until(()=>body.dataset.chapter==='named-play');assert.equal(savedNames.get('milo-chosen-name'),nickname?'Pip':'Milo');
 assert.equal(writes.get('Robot Leg Pivot 1').position.y,100,'Milo should stand before turning');
 assert.equal($('choice').textContent,'Look a little further','The main route continues to the keepsake');
 // The optional watering scene is checked separately from the required route.
 await $('preview-water').onclick();await until(()=>body.dataset.chapter==='water-find');
 await advance(.2);
 for(const width of [1280,390]){
   context.innerWidth=width;for(const fn of events.resize)fn();await advance(.2);
   const can=writes.get('Watering Can').position;
   assert(parseFloat($('water-can').style.left)>width*.78,'The can must stay on the right at every screen width');
   assert(Math.hypot(can.x,can.z)>240,'The can must sit outside Milo’s existing pool of light');
 }
 context.innerWidth=1280;for(const fn of events.resize)fn();await advance(.2);
 traceHead=true;
 await checkLightFind('water-can','Watering Can');assert.equal(writes.get('Garden Flower').visible,false);
 // First try a cancelled drag: it must not silently hand over the can.
 const canPickup={x:parseFloat($('water-can').style.left),y:parseFloat($('water-can').style.top)};
 $('water-can').onpointerdown({pointerId:12,button:0,currentTarget:$('water-can'),clientX:canPickup.x,clientY:canPickup.y});
 for(const fn of events.pointermove)fn({pointerId:12,clientX:420,clientY:420});
 await advance(3);
 assert(Math.abs(writes.get('Robot Head Pivot').rotation.y)<70,'Picking up the can after naming must not unwind whole turns through Milo’s head');
 for(const fn of events.pointercancel)fn({pointerId:12,type:'pointercancel'});
 assert.equal(body.dataset.chapter,'water-find','Cancelled pickup should leave the can available');
 await advance(.5);
 const direct=process.argv[2]==='direct';
 if(direct||nickname){
   // Drag to Milo's anatomical right hand, then guide the held can separately.
   const x=parseFloat($('water-can').style.left),y=parseFloat($('water-can').style.top);
   for(const fn of events.pointermove)fn({clientX:x,clientY:y});await advance(.1);
   $('water-can').onpointerdown({pointerId:13,button:0,currentTarget:$('water-can'),clientX:x,clientY:y});
   for(const fn of events.pointermove)fn({pointerId:13,clientX:x+10,clientY:y});await advance(.1);
   const hx=parseFloat($('water-hand').style.left),hy=parseFloat($('water-hand').style.top);
   assert(hx<640,'The handoff target must be on Milo’s right, the viewer’s left');
   for(const fn of events.pointermove)fn({pointerId:13,clientX:hx,clientY:hy});
   for(const fn of events.pointerup)fn({pointerId:13,clientX:hx,clientY:hy,type:'pointerup'});
 }else{
   $('water-can').onclick();assert.equal(body.dataset.chapter,'water-carry');$('water-hand').onclick();
 }
 assert.equal(body.dataset.chapter,'water-aim');assert.equal($('objective').hidden,true,'Watering uses Milo’s dialogue without an objective label');
 assert.equal($('choice').hidden,true,'Watering must not require an aim button');
 await advance(6);
 traceHead=false;
 assert(pickupHead.every(y=>Math.abs(y)<80),'Head rotation must remain bounded throughout pickup and handoff');
 assert(pickupHead.every((y,i)=>!i||Math.abs(y-pickupHead[i-1])<60),'Pickup must not make a large rotational jump');
 assert.equal(writes.get('Water Drops').visible,false,'Taking the can must not start pouring');
 assert.equal(writes.get('Watering Can').rotation.y,180,'The spout must face outward from his right hand');
 assert(writes.get('Robot Arm Pivot -1').rotation.z< -35,'Milo’s right arm must hold the can');
 assert(Math.abs(writes.get('Robot Arm Pivot 1').rotation.z)<5,'The other arm must remain free');
 const beforeTurn=writes.get('Robot').rotation.y;
 assert.equal(writes.get('Watering Can').rotation.z,0,'He must hold the can upright until guided');
 assert.equal(body.dataset.chapter,'water-aim','Watering must wait for user guidance');
 assert.equal(writes.get('Garden Flower').visible,false);
 $('water-can').onkeydown({key:'ArrowUp',preventDefault(){}});await advance(.5);
 assert.equal(writes.get('Water Drops').visible,false,'Guiding away from the plant must not spill onto Milo');
 $('water-can').onkeydown({key:'ArrowDown',preventDefault(){}});await advance(.5);
 if(nickname||direct){
   const x=parseFloat($('water-can').style.left),y=parseFloat($('water-can').style.top);
   $('water-can').onpointerdown({pointerId:14,button:0,currentTarget:$('water-can'),clientX:x,clientY:y});
   const plant=project(145,direct?4:40,75);
   for(const fn of events.pointermove)fn({pointerId:14,clientX:x+(plant.x-x)*.35,clientY:y+(plant.y-y)*.35});await advance(.3);
   const partialTurn=writes.get('Robot').rotation.y-beforeTurn;
   assert(partialTurn>2&&partialTurn<100,'Milo must turn progressively during the drag');
   assert.equal(writes.get('Water Drops').visible,false,'A partial reach must not pour onto his body');
   for(const fn of events.pointermove)fn({pointerId:14,clientX:plant.x,clientY:plant.y});
   for(const fn of events.pointerup)fn({pointerId:14,clientX:plant.x,clientY:plant.y,type:'pointerup'});
 }else for(let i=0;i<3;i++)$('water-can').onkeydown({key:'ArrowDown',preventDefault(){}});
 await advance(2);
 assert(writes.get('Robot').rotation.y-beforeTurn>70,'Guiding the right hand must visibly turn Milo’s body toward the plant');
 const headBefore={...writes.get('Robot Head Pivot').rotation};
 for(const fn of events.pointermove)fn({clientX:0,clientY:0});await advance(.5);
 assert(Math.abs(writes.get('Robot Head Pivot').rotation.y-headBefore.y)<2,'Watering gaze should stay on the plant rather than the cursor');
 assert.equal(writes.get('Water Drops').visible,true,'Guiding over the soil should start pouring');
 assert(Math.abs(writes.get('Watering Can').rotation.y)<.01,'Pouring must not reverse the spout toward his leg');
 await until(()=>body.dataset.chapter==='water-bloom',12);
 assert.equal(writes.get('Water Drops').visible,false);assert.equal(writes.get('Garden Flower').visible,true);
 await until(()=>body.dataset.chapter==='water-done');
 assert(writes.get('Flower Petal 0').scale.x>.95,'Petals must visibly open after watering');
 await until(()=>body.dataset.chapter==='moth-coax');await until(()=>!$('moth-guide').hidden);assert.equal($('objective').hidden,true);
 $('moth-guide').onclick();await until(()=>body.dataset.chapter==='moth-landed');
 assert(writes.get('Robot Arm Pivot 1').rotation.z>50,'The offered hand must stay raised as the moth lands');
 await until(()=>!$('answers').hidden);
 if(nickname)$('answers').children.find(b=>b.textContent==='Guide it to the plant').onclick();
 else{
   $('answers').children.find(b=>b.textContent==='Stay very still').onclick();await advance(2);
   assert.equal(body.dataset.chapter,'moth-stay');assert(writes.get('Robot Arm Pivot 1').rotation.z>50);
   await until(()=>!$('choice').hidden&&$('choice').textContent==='Let it rest on the plant');$('choice').onclick();
 }
 await until(()=>body.dataset.chapter==='garden-end');await advance(.2);
 assert.equal(writes.get('Garden Moth').visible,true);assert.equal(writes.get('Garden Moth').position.y,68);
 assert.equal(writes.get('Chapter One Plant').visible,true);assert.equal(writes.get('Garden Moth').position.z,86,'The perched moth must sit in front of the blossom');
 await until(()=>!$('choice').hidden&&$('choice').textContent==='Look a little further');
 $('choice').onclick();await until(()=>body.dataset.chapter==='collection-find');
 assert.equal($('objective').hidden,true);
 await checkLightFind('collect-cap','Blue Bottle Cap');assert.equal(writes.get('Keepsake Box').visible,false);
 const capPickup={x:parseFloat($('collect-cap').style.left),y:parseFloat($('collect-cap').style.top)};
 $('collect-cap').onpointerdown({pointerId:20,button:0,currentTarget:$('collect-cap'),clientX:capPickup.x,clientY:capPickup.y});
 for(const fn of events.pointermove)fn({pointerId:20,clientX:420,clientY:400});
 for(const fn of events.pointercancel)fn({pointerId:20});
 assert.equal(body.dataset.chapter,'collection-find','Cancelled cap drag must leave it available');
 await advance(.5);
 if(nickname){
   for(const fn of events.pointermove)fn({clientX:capPickup.x,clientY:capPickup.y});await advance(.1);
   $('collect-cap').onpointerdown({pointerId:21,button:0,currentTarget:$('collect-cap'),clientX:capPickup.x,clientY:capPickup.y});
   const x=parseFloat($('five').style.left),y=parseFloat($('five').style.top);
   for(const fn of events.pointermove)fn({pointerId:21,clientX:x,clientY:y});
   for(const fn of events.pointerup)fn({pointerId:21,clientX:x,clientY:y});
 }else{$('collect-cap').onclick();assert.equal(body.dataset.chapter,'collection-carry');$('collect-hand').onclick();}
 assert.equal(body.dataset.chapter,'collection-notice');await advance(.8);
 assert.equal(writes.get('Collection Hatch').visible,false,'The short route keeps attention on the keepsake');
 await until(()=>!$('answers').hidden&&body.dataset.chapter==='collection-notice');
 assert.equal(writes.get('Blue Bottle Cap').visible,true,'His first find must never be discarded');
 $('answers').children.find(b=>b.textContent===(nickname?'You can choose.':'Of course.')).onclick();
 await until(()=>body.dataset.chapter==='collection-box-find');await checkLightFind('collect-box','Keepsake Box');
 $('collect-box').onpointerdown({pointerId:22,button:0,currentTarget:$('collect-box'),clientX:300,clientY:480});
 for(const fn of events.pointermove)fn({pointerId:22,clientX:420,clientY:400});
 for(const fn of events.pointercancel)fn({pointerId:22});
 assert.equal(body.dataset.chapter,'collection-box-find','Cancelled box drag should reset safely');await advance(.5);
 $('collect-box').onclick();assert.equal(body.dataset.chapter,'collection-box-carry');
 if(nickname||direct){
   const x=parseFloat($('collect-place').style.left),y=parseFloat($('collect-place').style.top);
   $('collect-box').onpointerdown({pointerId:23,button:0,currentTarget:$('collect-box'),clientX:300,clientY:480});
   for(const fn of events.pointermove)fn({pointerId:23,clientX:x,clientY:y});
   for(const fn of events.pointerup)fn({pointerId:23,clientX:x,clientY:y});
 }else $('collect-place').onclick();
 await until(()=>body.dataset.chapter==='collection-offer');await advance(8);
 assert.equal(body.dataset.chapter,'collection-offer','Milo must hold the cap until the user takes it');
 assert.equal($('collect-cap').hidden,false);
 assert.notEqual(writes.get('Blue Bottle Cap').position.x,-135,'The cap must not automatically enter the box');
 // Cancelled retrieval must return the cap to his hand, not the dark floor.
 $('collect-cap').onpointerdown({pointerId:24,button:0,currentTarget:$('collect-cap'),clientX:600,clientY:450});
 for(const fn of events.pointermove)fn({pointerId:24,clientX:400,clientY:500});
 for(const fn of events.pointercancel)fn({pointerId:24});await advance(.5);
 assert.equal(body.dataset.chapter,'collection-offer');
 if(nickname||direct){
   $('collect-cap').onpointerdown({pointerId:25,button:0,currentTarget:$('collect-cap'),clientX:600,clientY:450});
   const target=project(-135,7,80);
   for(const fn of events.pointermove)fn({pointerId:25,clientX:target.x,clientY:target.y});
   assert.equal(body.dataset.chapter,'collection-put-carry');
   for(const fn of events.pointerup)fn({pointerId:25,clientX:target.x,clientY:target.y});
 }else{$('collect-cap').onclick();assert.equal(body.dataset.chapter,'collection-put-carry');$('collect-place').onclick();}
 await until(()=>body.dataset.chapter==='collection-end');await advance(.1);
 assert.equal(writes.get('Keepsake Box').position.x,-135);assert.equal(writes.get('Blue Bottle Cap').position.x,-135);
 assert.equal(writes.get('Collection Hatch Lid Pivot').rotation.x,0);assert.equal(writes.get('Garden Flower').visible,true);assert.equal(writes.get('Garden Moth').visible,true);
 await until(()=>body.dataset.chapter==='shelf-find');
 for(const side of [-1,1])assert.equal(writes.get('Robot Leg Pivot '+side).position.y,100,'Milo stays standing as the shelf chapter begins');
 await advance(.2);
 await checkLightFind('shelf-find','Cozy Shelf');
 assert.equal(writes.get('Cozy Shelf Dust').visible,false,'Dust must not glow outside the cursor beam during the search');
 const fixedShelfPosition={...writes.get('Cozy Shelf').position},fixedShelfScale={...writes.get('Cozy Shelf').scale};
 assert.equal(writes.get('Interior Home').visible,false,'Cursor searches must never expose the room');
 $('shelf-find').onclick();await until(()=>body.dataset.chapter==='shelf-cleaning');await advance(3);
 assert.equal(writes.get('Cozy Shelf Dust').visible,true);
 assert.deepEqual(writes.get('Cozy Shelf').position,fixedShelfPosition,'Discovering must not move the shelf');
 assert.deepEqual(writes.get('Cozy Shelf').scale,fixedShelfScale,'Discovering must not enlarge the shelf');
 const shelfProject=context.window.testShelfPoint,dustLayout=context.window.testDustLayout();
 const first=shelfProject(dustLayout[0].x,dustLayout[0].y,dustLayout[0].z);
 const dustBeforeHover=JSON.stringify(writes.get('Shelf Dust 0')?.material);
 for(const fn of events.pointermove)fn({pointerId:30,clientX:first.x,clientY:first.y});await advance(.3);
 assert.equal(JSON.stringify(writes.get('Shelf Dust 0')?.material),dustBeforeHover,'Hovering alone must not clean the shelf');
 $('shelf-clean').onpointerdown({pointerId:30,button:0,currentTarget:$('shelf-clean'),clientX:first.x-22,clientY:first.y});
 assert.equal($('shelf-cloth').hidden,false,'Dragging must show the cloth under the pointer');
 for(const fn of events.pointermove)fn({pointerId:30,clientX:first.x+22,clientY:first.y});
 assert($('shelf-dust-puffs').children.length>0,'Removing dust must produce visible dust feedback');
 for(const fn of events.pointercancel)fn({pointerId:30});
 assert(writes.get('Shelf Dust 0').material.layers[0].alpha<85,'A stroke must expose wood only where it passes');
 assert.equal(writes.get('Shelf Dust 25')?.material?.layers[0].alpha??100,100,'An untouched upright must retain its dust');
 await advance(10);assert.equal(body.dataset.chapter,'shelf-cleaning','Dust must not fade away on a timer');
 context.innerHeight=648;for(const fn of events.resize)fn();await advance(.1);
 if(nickname||direct){
   $('shelf-clean').onpointerdown({pointerId:31,button:0,currentTarget:$('shelf-clean'),clientX:first.x-20,clientY:first.y});
   for(const d of dustLayout){const p=shelfProject(d.x,d.y,d.z);for(const x of [p.x-22,p.x+22])for(const fn of events.pointermove)fn({pointerId:31,clientX:x,clientY:p.y});}
   for(const fn of events.pointerup)fn({pointerId:31});
 }else for(let i=0;i<52&&body.dataset.chapter==='shelf-cleaning';i++)$('shelf-clean').onkeydown({key:'ArrowRight',preventDefault(){}});
 assert.equal(body.dataset.chapter,'shelf-ready','Both scrubbing and keyboard strokes must clean every region');
 assert.equal(writes.get('Cozy Shelf Dust').visible,false);
 assert.equal($('shelf-cloth').hidden,true,'Completing the cleaning must clear the cloth');
 for(let i=0;i<dustLayout.length;i++)assert.equal(writes.get('Shelf Dust '+i).visible,false,'Cleaned dust must stay gone');
 // The shelf is cleaned where it stands, without a carry/place stage.
 assert.equal($('shelf-clean').hidden,true);
 await until(()=>body.dataset.chapter==='shelf-home');await advance(.3);
 assert.deepEqual(writes.get('Cozy Shelf').position,fixedShelfPosition,'Cleaning must not slide the shelf across the room');
 assert.deepEqual(writes.get('Cozy Shelf').scale,fixedShelfScale);
 assert.equal(writes.get('Interior Home').visible,false,'Completing a task must not reveal unearned room geometry');
 assert.equal(writes.get('Cozy Shelf').position.x,-210);assert.equal(writes.get('Cozy Shelf').position.y,0);assert.equal(writes.get('Cozy Shelf').scale.x,1.35);
 assert.equal(writes.get('Cozy Shelf Dust').visible,false);assert.equal(writes.get('Blue Bottle Cap').visible,true);assert.equal(writes.get('Garden Moth').visible,true);
 assert.equal([...objects.keys()].filter(name=>name==='Cozy Shelf Book').length,1,'The shelf must already contain exactly one book');
 context.innerWidth=390;for(const fn of events.resize)fn();await advance(.2);
 assert(shelfProject(-55,60,0).x>0&&shelfProject(55,60,0).x<390,'The placed shelf must remain fully on-screen on mobile');
 context.innerWidth=1280;for(const fn of events.resize)fn();await advance(.2);
 const mainLine=context.window.testPolish().speech.text;$('shelf-book').onclick();await advance(.1,false);assert.equal(context.window.testPolish().speech.text,mainLine,'Optional book comments cannot replace the main story');
 await until(()=>body.dataset.chapter==='home-box');
 console.log('PASS: arm dragging, high five, planting, '+(nickname?'nickname':'Milo name')+', turning, watering, flower, moth, blue cap, keepsake box, local dust wiping and shelf home');
})().catch(error=>{console.error(error);process.exitCode=1});
