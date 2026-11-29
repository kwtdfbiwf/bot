// Grounded motion, cloth and practical lighting share the story clock.
let homeFloorActor=null,homeFloorLamp=null,homeFloorGarland=null,homePoseDt=1/30,homePoseState=null;
let coverBase=null,coverMesh=null,blanketDrape=null,openingCord=null,polishLastStep=-1;
let homeBlanketDrape=0,homeBlanketUnfolded=false;
const openingCordTop={x:325,y:580,z:-360},openingCordEnd={x:325,y:260,z:-360};
async function prepareAnimationPolish(all){
 coverMesh=await homeObject('Home Cover Fabric');blanketDrape=await homeObject('Home Blanket Draped Cloth');
 openingCord=await spline.findObjectByName('Opening Pull Cord');
 if(spline.getGeometry){try{const g=await spline.getGeometry(coverMesh.id);if(g?.vertices)coverBase=Array.from(g.vertices);}catch(error){console.warn('Cover geometry:',error.message);}}
}
function resetAnimationPolish(){
 polishLastStep=-1;homePoseState=null;homeBlanketDrape=0;homeBlanketUnfolded=false;hidePlacementCursor();
 if(coverBase&&coverMesh)update(coverMesh.id,{geometry:{vertices:[...coverBase]}});
 if(blanketDrape)update(blanketDrape.id,{visible:false});
 if(homeFloorActor)homeFloorActor.value.set(0,0);if(homeFloorLamp)homeFloorLamp.value=0;if(homeFloorGarland)homeFloorGarland.value=0;
}
function tickAnimationPolish(dt){
 if(homeFloorActor)homeFloorActor.value.set(homeActor.x,homeActor.z);
 if(homeFloorLamp)homeFloorLamp.value+=((homeLampOn?1:0)-homeFloorLamp.value)*(1-Math.exp(-dt*2));
 if(homeFloorGarland)homeFloorGarland.value=homeStage>=5?1:homeLightProgress;
}
function settleHomePose(p){
 if(!homePoseState){homePoseState={...p};return p;}
 const blend=1-Math.exp(-homePoseDt*12);
 for(const key of ['headX','headY','headZ','bodyX','bodyY','bodyZ','leftX','leftZ','rightX','rightZ','elbowY','elbowZ']){
   homePoseState[key]+=(p[key]-homePoseState[key])*blend;p[key]=homePoseState[key];
 }return p;
}
function layoutOpeningCord(){
 const a=screenPoint(openingCordTop.x,openingCordTop.y,openingCordTop.z),b=screenPoint(openingCordEnd.x,openingCordEnd.y,openingCordEnd.z),length=Math.hypot(b.x-a.x,b.y-a.y);
 const elapsed=chapterTime-lampSwayAt,sway=!reduced&&elapsed>=0&&elapsed<3?Math.sin(elapsed*8)*5*Math.exp(-elapsed*1.6):0;
 const el=$('hanging-light');el.style.left=(a.x-24)+'px';el.style.top=a.y+'px';el.style.height=(length+28)+'px';el.style.transform='rotate('+(-Math.atan2(b.x-a.x,b.y-a.y)*180/Math.PI+sway)+'deg)';el.style.setProperty('--cord-length',length+'px');
 el.hidden=phase!=='search';if(openingCord)update(openingCord.id,{visible:phase==='lit'&&!homeShortFinale});
}
function placementCursor(){return {x:pointerX,y:pointerY};}
function showPlacementCursor(cursor,point,g){
 if(!cursor)return;
 const p=screenPoint(point.x,point.y,point.z);$('placement-hand').hidden=g>=1;place($('placement-hand'),p);
 $('placement-hand').style.opacity=String(1-ease((g-.8)/.2));
}
function hidePlacementCursor(){$('placement-hand').hidden=true;}
function animateHomeCover(g){
 // Pin the far edge, peel it across the seat and gather it into folds. No scale collapse.
 homeWrite('Home Daybed Cover',{scale:{x:1,y:1,z:1},position:{x:0,y:0,z:0}});
 if(!coverBase||!coverMesh)return;
 const vertices=[...coverBase];
 for(let i=0;i<vertices.length;i+=3){
   const x=coverBase[i],y=coverBase[i+1],z=coverBase[i+2],row=clamp((z+80)/455);
   const pull=ease(clamp((g-row*.36)/.64)),gather=clamp((g-.48)/.52);
   vertices[i]=x+Math.sin(row*18+x*.022)*12*pull;
   vertices[i+1]=y+(Math.sin(pull*Math.PI)*78-65*gather)*(.4+.6*row)+Math.sin(row*27+x*.06)*9*gather;
   vertices[i+2]=z+pull*(480-row*280);
 }
 update(coverMesh.id,{geometry:{vertices}});
}
function drapeGeometry(lap=0){
 const vertices=[],indices=[],n=16;
 for(let layer=0;layer<2;layer++)for(let row=0;row<=n;row++)for(let col=0;col<=n;col++){
   const x=-70+140*col/n,z=-45+90*row/n,edge=ease((Math.abs(x)-42)/28),front=ease((z+3)/48);
   const y=4-lap*(front*65+edge*13)+Math.sin(col*.85+row*.3)*1.25*(.25+lap*.75)-layer*2.2;
   vertices.push(x,y,z);
 }
 const stride=(n+1)*(n+1);
 for(let layer=0;layer<2;layer++)for(let r=0;r<n;r++)for(let c=0;c<n;c++){
   const a=layer*stride+r*(n+1)+c,b=a+1,d=a+n+2,e=a+n+1;
   indices.push(...(layer?[a,b,e,b,d,e]:[a,e,b,b,e,d]));
 }
 for(let r=0;r<n;r++)for(const c of [0,n]){const a=r*(n+1)+c,b=a+n+1;indices.push(a,b,a+stride,b,b+stride,a+stride);}
 for(let c=0;c<n;c++)for(const r of [0,n]){const a=r*(n+1)+c,b=a+1;indices.push(a,a+stride,b,b,a+stride,b+stride);}
 return {vertices,indices};
}
function writeBlanketDrape(){
 if(!blanketDrape)return;
 const unfolded=homeBlanketPlace==='bed'||homeBlanketPlace==='lap';
 const r=homeBlanketTween,f=r?ease((chapterTime-r.started)/(r.unfolding?Math.min(.45,r.duration):r.duration)):1;
 const folded=!unfolded||!!(r?.unfolding&&f<.08);
 homeBlanketUnfolded=unfolded&&!folded;
 homeWrite('Home Blanket Folded Cloth',{visible:folded});
 for(let i=0;i<3;i++)homeWrite('Home Blanket Fold '+i,{visible:!unfolded});
 const target=homeBlanketPlace==='lap'?1:0;
 homeBlanketDrape=r?r.drape+(target-r.drape)*f:target;
 update(blanketDrape.id,{visible:homeBlanketUnfolded,scale:{y:1/Math.max(.1,homeBlanketScale.y)},geometry:{vertices:drapeGeometry(homeBlanketDrape).vertices}});
}
function updateHomeGait(move,a,b,g){
 const length=Math.hypot(b.x-a.x,b.z-a.z);if(length<.01)return;
 if(!move.gait){
   const heading=Math.atan2(b.x-a.x,b.z-a.z)*180/Math.PI,count=Math.max(2,Math.ceil(length/32)),step=length/count;
   const feet={};for(const side of [-1,1]){const v=rotateVector({x:side*31,y:0,z:13},0,yaw,0);feet[side]={x:a.x+v.x,y:2.5,z:a.z+v.z};}
   const plans=[];let old={...feet};
   for(let i=0;i<count;i++){
     const side=i%2?1:-1,at=i>=count-2?length:Math.min(length,(i+1.35)*step),v=rotateVector({x:side*31,y:0,z:13},0,heading,0);
     const to={x:a.x+(b.x-a.x)*at/length+v.x,y:2.5,z:a.z+(b.z-a.z)*at/length+v.z};
     plans.push({side,from:old[side],to});old[side]=to;
   }
   move.gait={heading,feet,plans,count,step,swing:0};polishLastStep=-1;
 }
 const gait=move.gait,q=Math.min(g*gait.count,gait.count-1e-7),index=Math.floor(q),t=q-index;
 for(let i=0;i<index;i++)gait.feet[gait.plans[i].side]={...gait.plans[i].to};
 const plan=gait.plans[index],s=ease(t),lift=reduced?0:Math.sin(Math.PI*t)*13;
 gait.feet[plan.side]={x:plan.from.x+(plan.to.x-plan.from.x)*s,y:2.5+lift,z:plan.from.z+(plan.to.z-plan.from.z)*s};gait.swing=lift/13;
 if(index!==polishLastStep){if(polishLastStep>=0)homeSound('step');polishLastStep=index;}
 if(g>=1)for(const plan of gait.plans)gait.feet[plan.side]={...plan.to};
}
function poseHomeGait(move){
 const gait=move.gait;if(!gait)return;
 for(const side of [-1,1]){
   const foot=gait.feet[side],v=rotateVector({x:foot.x-homeActor.x,y:foot.y-100,z:foot.z-homeActor.z},0,-yaw,0);
   const forward=v.z-13,distance=Math.min(96,Math.hypot(v.y,forward)),hip=(Math.atan2(-forward,-v.y)-Math.acos(bounded((42*42+distance*distance-55*55)/(84*distance),-1,1)))*180/Math.PI;
   const knee=180-Math.acos(bounded((42*42+55*55-distance*distance)/(2*42*55),-1,1))*180/Math.PI;
   homeLegPose(side,hip,knee,100);
   for(const part of homeLegs.filter(p=>p.side===side&&['Foot','Sole','Toe Armor'].includes(p.part))){
     const local=rotateVector({x:v.x-side*31,y:v.y+part.base.y+97.5,z:v.z+part.base.z-13},-hip,0,0);
     update(part.object.id,{position:local,rotation:{x:-hip,y:0,z:0}});
   }
 }
}
function homeSound(kind){
 if(document.hidden)return;
 try{
   const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
   homeAudio??=new Audio();if(homeAudio.state==='suspended')homeAudio.resume();
   const t=homeAudio.currentTime,duration=kind==='cloth'?.38:kind==='creak'?.45:kind==='step'?.1:.075;
   const gain=homeAudio.createGain(),filter=homeAudio.createBiquadFilter();filter.type=kind==='cloth'?'bandpass':'lowpass';filter.frequency.value=kind==='cloth'?1100:kind==='creak'?420:kind==='step'?340:2200;filter.Q.value=kind==='cloth'?.55:.7;
   const buffer=homeAudio.createBuffer(1,Math.ceil(homeAudio.sampleRate*duration),homeAudio.sampleRate),data=buffer.getChannelData(0);
   for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(kind==='cloth'?.45:kind==='step'?.6:.8);
   const source=homeAudio.createBufferSource();source.buffer=buffer;source.connect(filter);filter.connect(gain);gain.connect(homeAudio.destination);
   gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(kind==='cloth'?.04:kind==='step'?.025:.035,t+.012);gain.gain.exponentialRampToValueAtTime(.0001,t+duration);source.start(t);source.stop(t+duration);
   if(kind==='creak'){
     const o=homeAudio.createOscillator();o.type='triangle';o.frequency.setValueAtTime(95,t);o.frequency.exponentialRampToValueAtTime(58,t+duration);o.connect(filter);o.start(t);o.stop(t+duration);
   }
 }catch{}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)homeAudio?.suspend?.();else if(homeAudio?.state==='suspended')homeAudio.resume?.();});
