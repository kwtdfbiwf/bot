// Chapter one runs inside the opening's async function, using its cached rig.
const storyCamera={x:200,y:420,z:1100};
let chapter='waiting',chapterTime=0,chapterAt=0,lastFrame=0,playCount=0;
let pointerX=innerWidth/2,pointerY=innerHeight/2,lastPointerAt=0,reactionAt=-100,reaction='';
let growth=0,lightPinned=false,plant=null,leafLeft=null,leafRight=null,newLeaf=null,stem=null,seedModel=null,seedShell=null;
let pointerNearPlant=false,petCount=0,plantReady=false,chapterFailed=false,seatedAt=0;
let seedMiloHold=0,seedMiloReacted=false;
const tasks=[];
const after=(seconds,fn)=>tasks.push({at:chapterTime+seconds,fn});
const enter=next=>{chapter=next;chapterAt=chapterTime;document.body.dataset.chapter=next;saveProgress(next);};
function objective(){$('objective').hidden=true;$('objective').replaceChildren();}
function choice(text,fn){const b=$('choice');b.textContent=text;b.hidden=false;b.onclick=()=>{b.hidden=true;fn();};}
// Project world positions through the existing portrait camera. UI follows the
// same fixed framing at every aspect ratio, including narrow touch screens.
function screenPoint(x,y,z){
 const a=11*Math.PI/180,b=-11*Math.PI/180,dx=x-storyCamera.x,dy=y-storyCamera.y,dz=z-storyCamera.z;
 const yy=Math.cos(b)*dy+Math.sin(b)*dz,zz=-Math.sin(b)*dy+Math.cos(b)*dz;
 const xx=Math.cos(a)*dx-Math.sin(a)*zz,depth=-(Math.sin(a)*dx+Math.cos(a)*zz);
 const f=innerHeight/(2*Math.tan(45*Math.PI/360));
 const roll=2.12409883794*Math.PI/180;
 return {x:innerWidth/2+(Math.cos(roll)*xx+Math.sin(roll)*yy)*f/depth,y:innerHeight/2-(-Math.sin(roll)*xx+Math.cos(roll)*yy)*f/depth};
}
function place(el,p){el.style.left=p.x+'px';el.style.top=p.y+'px';}
function layoutChapter(){
 const down=['resting','end'].includes(chapter)?82:0;
 place($('pet'),screenPoint(0,310-down,80));place($('five'),screenPoint(88,110-down,45));
 const p=screenPoint(145,4,75);place($('soil'),p);const width=Math.min(140,innerWidth-40);$('growth').style.width=width+'px';place($('growth'),{x:Math.max(20+width/2,Math.min(innerWidth-20-width/2,p.x)),y:Math.min(innerHeight-35,p.y+45)});placeSeed();
}
window.addEventListener('resize',layoutChapter);
// The assets are authored meshes in the Spline file, not runtime primitives.
// Inverse of screenPoint, including the roll correction that levels the floor.
function cameraRay(x,y){
 const a=11*Math.PI/180,b=-11*Math.PI/180,c=2.12409883794*Math.PI/180,tan=Math.tan(45*Math.PI/360);
 const sx=(x-innerWidth/2)/(innerHeight/2)*tan,sy=-(y-innerHeight/2)/(innerHeight/2)*tan;
 const cx=Math.cos(c)*sx-Math.sin(c)*sy,cy=Math.sin(c)*sx+Math.cos(c)*sy;
 const zz=-Math.sin(a)*cx-Math.cos(a),rx=Math.cos(a)*cx-Math.sin(a);
 return {x:rx,y:Math.cos(b)*cy-Math.sin(b)*zz,z:Math.sin(b)*cy+Math.cos(b)*zz};
}
function positionSeed(x,y,carrying=false){
 if(!seedModel)return;
 const r=cameraRay(x,y),depth=carrying?420:(7-storyCamera.y)/r.y;
 const f=innerHeight/(2*Math.tan(45*Math.PI/360)),size=18*depth/(f*26);
 update(seedModel.id,{position:{x:storyCamera.x+depth*r.x,y:storyCamera.y+depth*r.y,z:storyCamera.z+depth*r.z},scale:{x:size,y:size,z:size}});
}
function seedBrightness(amount){if(seedShell)update(seedShell.id,{material:{alpha:amount*100}});}
window.addEventListener('pointermove',e=>{if(e.isPrimary!==false)revealFocus='';});
function revealFoundObject(key,root,meshes,point){
 if(!root)return 0;
 const distance=regionDistance(key,pointerX,pointerY,point),focused=revealFocus===key,radius=cursorRadius(),core=radius*16/130;
 findRegions.set(key,{...findRegions.get(key),point,revealed:focused||distance<radius*.73});
 if(driveSearchLight(root,point,focused)){
   // Cull only well beyond the beam plus the object's footprint. The shader
   // is already completely black here, so this never exposes a silhouette.
   update(root.id,{visible:focused||distance<radius+130});
   return focused?1:Math.pow(1-ease(clamp((distance-core)/(radius-core))),1.5);
 }
 const amount=focused?.85:.75*Math.pow(clamp(1-distance/radius),1.6);
 update(root.id,{visible:amount>.005});
 for(const mesh of meshes)if(mesh)update(mesh.id,{material:{alpha:amount*100}});
 return amount;
}
function restoreFoundObject(root,meshes){
 releaseSearchLight(root);
 if(root)update(root.id,{visible:true});
 for(const mesh of meshes)if(mesh)update(mesh.id,{material:{alpha:100}});
}
function revealSeed(){
 const r=$('seed').getBoundingClientRect();
 $('seed').style.opacity=String(revealFoundObject('seed',seedModel,[seedShell],{x:r.left+r.width/2,y:r.top+r.height/2}));
}
function placeSeed(){
 if(chapter==='finding'){
   const r=$('seed').getBoundingClientRect();positionSeed(r.left+r.width/2,r.top+r.height/2);
 }else if(chapter==='carrying')positionSeed(pointerX+14,pointerY-12,true);
}
async function preparePlant(){
 try{
 const find=async name=>{const o=await spline.findObjectByName(name);if(!o)throw new Error('Missing '+name);return o;};
 plant=await find('Chapter One Plant');await update(plant.id,{visible:false});
 seedModel=await find('Chapter One Seed');await update(seedModel.id,{visible:false});
 seedShell=await find('Seed Shell');stem=await find('Plant Stem');
 leafLeft=await find('Plant Leaf Left');leafRight=await find('Plant Leaf Right');newLeaf=await find('Plant New Leaf');
 await prepareSearchLight(seedModel,[seedShell]);
 plantReady=true;
 }catch(error){chapterFailed=true;console.error('Plant assets:',error);}
}
const plantBoot=preparePlant();
function startChapter(){
 enter('intro');
 afterSpeech(reduced?2:12.5,()=>speak('Oh. You’re still here.',()=>speak('Is that little light yours?',()=>{
   enter('play');$('spark').hidden=false;$('pet').hidden=false;$('five').hidden=false;

   choice('Look around together',lookAround);
   // Keep play available until the visitor chooses to look around.
 })));
}
function react(kind){
 if(!freeArms()||armDrag?.moved)return;
 const elapsed=chapterTime-reactionAt;
 if(reaction==='five'&&elapsed<2.8)return;
 if(kind!=='five'&&elapsed<2.2)return;
 reaction=kind;reactionAt=chapterTime;playCount++;
 if(kind==='pet'){petCount++;speakReaction(petCount>2?'My head is not a button.':'Oh. That’s… nice.');}
 if(kind==='five')after(.8,()=>{if(reaction==='five'&&freeArms())speakReaction('Did I do that right?');});
 if(kind==='startle')speakReaction('Whoa. Where are you going?');
}
$('pet').onclick=()=>react('pet');$('five').onclick=()=>{if(!ignoreArmClick())react('five');};
function lookAround(){
 if(chapter!=='play')return;enter('looking');$('choice').hidden=true;
 $('pet').hidden=true;$('five').hidden=true;
 speak('Oh. There really isn’t much here, is there?',()=>speak('Maybe we can use your light to find something useful.',()=>{
   enter('finding');objective('Use the light to find the object');
   $('seed').hidden=false;$('seed').style.opacity='0';placeSeed();revealSeed();
 }));
}
function pickSeed(e){
 if(chapter!=='finding'||!canDiscover('seed',e))return;
 enter('carrying');seedMiloHold=0;seedMiloReacted=false;document.body.dataset.carrying='true';$('seed').setAttribute('aria-label','Seed collected');$('seed').tabIndex=-1;
 place($('seed'),{x:pointerX+14,y:pointerY-12});restoreFoundObject(seedModel,[seedShell]);placeSeed();
 objective('Plant the seed');$('soil').hidden=false;layoutChapter();
 speak('A seed? What does it do?');
}
$('seed').onclick=pickSeed;
$('seed').onfocus=()=>{if(chapter==='finding'&&keyboardFocus()){revealFocus='seed';revealSeed();}};
async function plantSeed(){
 if(chapter!=='carrying')return;
 enter('planting');if(seedModel)update(seedModel.id,{visible:false});$('seed').hidden=true;document.body.dataset.carrying='false';$('soil').disabled=true;objective('');
 await plantBoot;
 if(!plantReady){$('soil').disabled=false;enter('carrying');speak('Something went wrong. Let’s try again.');choice('Try again',()=>location.reload());return;}
 await update(plant.id,{visible:true,scale:{x:.18,y:.015,z:.18}});
 speak('I wonder how we make it grow',()=>speak('Maybe it needs your light.',()=>{
   enter('growing');objective('');
   $('soil').disabled=false;$('soil').setAttribute('aria-label','Shine light on the planted seed');$('soil').setAttribute('aria-pressed','false');
   $('growth').hidden=false;$('soil').blur();
 }));
}
$('soil').onclick=()=>{
 if(chapter==='carrying'){plantSeed();return;}
 if(chapter==='growing'){
   lightPinned=!lightPinned;$('soil').setAttribute('aria-pressed',String(lightPinned));
   if(lightPinned){const p=screenPoint(145,4,75);pointerX=p.x;pointerY=p.y;pointer(p.x,p.y);}
 }
};
function finishGrowing(){
 enter('grown');objective('');$('growth').hidden=true;$('soil').classList.add('grown');$('soil').disabled=true;$('soil').hidden=true;lightPinned=false;
 after(1,()=>speak('It’s… alive.',()=>speak('We did that. Together.',beginNaming)));
}
function restTogether(){
 if(chapter!=='grown')return;enter('resting');seatedAt=chapterTime;$('spark').hidden=true;$('soil').hidden=true;
 after(4,()=>speak('It’s a good little spot.',()=>speak('But I think I like this.',()=>{
   after(3,()=>speak('Could we leave the light on?',()=>choice('Leave the light on',()=>{
     enter('end');speak('Okay. We can stay a little longer.',()=>{after(6,()=>{$('dialogue').hidden=true;choice('Keep him company',beginNaming);});});
     $('pet').hidden=false;layoutChapter();
   })));
 })));
}
function chapterPointer(x,y){
 const now=storyNow(),distance=Math.hypot(x-pointerX,y-pointerY),speed=distance/Math.max(16,now-lastPointerAt);
 pointerX=x;pointerY=y;lastPointerAt=now;
 const hand=$('five').getBoundingClientRect(),atHand=Math.hypot(x-hand.left-hand.width/2,y-hand.top-hand.height/2)<65;
 if(chapter==='play'&&!armDrag&&!turnDrag&&!atHand&&speed>2.2&&distance>100&&chapterTime-chapterAt>3)react('startle');
 if(chapter==='finding'){
   revealSeed();
 }
 if(chapter==='carrying'){place($('seed'),{x:x+14,y:y-12});placeSeed();}
 if(lightPinned&&chapter==='growing'&&!coarse){const p=screenPoint(145,4,75);if(Math.hypot(x-p.x,y-p.y)>90){lightPinned=false;$('soil').setAttribute('aria-pressed','false');}}
}
window.addEventListener('pointermove',e=>{if(e.isPrimary!==false)chapterPointer(e.clientX,e.clientY);});
window.addEventListener('pointerdown',e=>{if(e.isPrimary!==false)chapterPointer(e.clientX,e.clientY);});
// Test the carried seed against the projected head, torso and feet, rather
// than an oversized screen target that includes the empty space beside him.
function seedOverMilo(){
 const x=pointerX+14,y=pointerY-12,down=lastPose?.bodyY||0;
 return [[-86,86,265,380,75],[-78,78,110,255,45],[-62,62,5,110,45]].some(([left,right,bottom,top,z])=>{
   const points=[[left,bottom],[right,bottom],[right,top],[left,top]].map(([a,b])=>bodyScreen(a,b+down,z));
   const sides=points.map((p,i)=>{const q=points[(i+1)%points.length];return(q.x-p.x)*(y-p.y)-(q.y-p.y)*(x-p.x);});
   return sides.every(v=>v>=0)||sides.every(v=>v<=0);
 });
}
function chapterTick(now){
 const dt=lastFrame?Math.min(.05,(now-lastFrame)/1000):0;lastFrame=now;
 if(document.hidden)return;chapterTime+=dt;chapterTwoTick(now);
 for(let i=tasks.length-1;i>=0;i--)if(tasks[i].at<=chapterTime){const task=tasks.splice(i,1)[0];task.fn();}
 if(chapter==='carrying'&&!seedMiloReacted){
   seedMiloHold=seedOverMilo()?seedMiloHold+dt:0;
   if(seedMiloHold>=3&&!speechTyping&&!speechPending&&storyNow()>speechUntil){
     seedMiloReacted=true;speakReaction("I doesn't belong on me");
   }
 }else seedMiloHold=0;
 if(chapter==='growing'){
   const p=screenPoint(145,4,75);pointerNearPlant=lightPinned||Math.hypot(pointerX-p.x,pointerY-p.y)<64;
   if(pointerNearPlant)growth=Math.min(1,growth+dt/14);
   $('soil').classList.toggle('warming',pointerNearPlant);
   if(lightPinned){document.documentElement.style.setProperty('--mx',p.x+'px');document.documentElement.style.setProperty('--my',p.y+'px');}
   $('growth').firstElementChild.style.width=(growth*100)+'%';
   $('growth').setAttribute('aria-valuenow',String(Math.round(growth*100)));
   update(plant.id,{scale:{x:.18+.82*ease(growth),y:.015+.985*ease(growth),z:.18+.82*ease(growth)}});
   if(growth===1)finishGrowing();
 }
 if(plantReady&&growth>0){
   const sway=reduced?0:Math.sin(chapterTime*1.3)*2.3*growth;
   update(plant.id,{rotation:{z:sway}});
   const l=ease((growth-.15)/.55),r=ease((growth-.4)/.5),n=ease((growth-.72)/.28);
   update(leafLeft.id,{rotation:{z:sway*1.3},scale:{x:l,y:l,z:l}});
   update(leafRight.id,{rotation:{z:-sway*.9},scale:{x:r,y:r,z:r}});
   update(newLeaf.id,{rotation:{z:sway*.8},scale:{x:n,y:n,z:n}});
 }
}
// Follow the actual hand through the shoulder and elbow transforms, so its
// pointer target follows the gesture instead of remaining down by his hip.
function rotateVector(v,x,y,z){
 const k=Math.PI/180,a=z*k,b=y*k,c=x*k;
 const xx=v.x*Math.cos(a)-v.y*Math.sin(a),yy=v.x*Math.sin(a)+v.y*Math.cos(a);
 const xxx=xx*Math.cos(b)+v.z*Math.sin(b),zz=-xx*Math.sin(b)+v.z*Math.cos(b);
 return{x:xxx,y:yy*Math.cos(c)-zz*Math.sin(c),z:yy*Math.sin(c)+zz*Math.cos(c)};
}
function placeHighFive(p){place($('five'),handScreen(p,'right'));}
function chapterPose(p){
 const elapsed=chapterTime-reactionAt,r=pulse(elapsed,0,.3,1.2,2);
 if(reaction==='pet'){p.headX+=r*8;p.headZ+=r*9;}
 let open=0;
 if(reaction==='five'&&elapsed<2.8){
   const reach=pulse(elapsed,0,.55,2,2.65),contact=pulse(elapsed,.55,.7,.85,1.05);
   p.rightZ=122*reach-4*contact;p.rightX=0;p.elbowZ=20*reach;p.elbowY=0;
   p.headZ-=3*reach;open=reach;
 }
 for(const index of [0,1,2]){
   const name='Arm 1 Finger '+index,base=parts[name].position;
   write(name,{position:{y:base.y-11*open,z:base.z-7*open},scale:{y:1+.8*open}});
 }
 if(reaction==='startle'){p.headZ-=r*9;p.leftZ-=r*24;p.rightZ+=r*24;}
 if(['finding','looking'].includes(chapter))p.headY-=Math.sin((chapterTime-chapterAt)*.7)*12;
 if(['planting','growing','grown'].includes(chapter)){p.headX+=14;p.headY+=13;}
 if(['resting','end'].includes(chapter)){
   const s=ease((chapterTime-seatedAt)/3);p.bodyY-=82*s;p.headX+=12*s;p.headY+=13*s;p.rightX-=40*s;p.leftX-=40*s;
   write('Robot Leg Pivot -1',{position:{y:100-80*s},rotation:{x:-78*s,y:0,z:0}});
   write('Robot Leg Pivot 1',{position:{y:100-80*s},rotation:{x:-78*s,y:0,z:0}});
   if(chapter==='resting'&&chapterTime-chapterAt<3)layoutChapter();
 }
 p=chapterTwoPose(p);
 placeHighFive(p);
 return p;
}
layoutChapter();
