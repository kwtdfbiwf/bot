// His first keepsake. One clock, cached scene objects, no inventory screen.
let boxMeshes=[],blueCap=null,capEnamel=null,keepsakeBox=null,collectionHatch=null,collectionLid=null,collectionReady=false;
let capAt={x:-235,y:5,z:100},capFrom=null,boxAt={x:-230,y:0,z:70},boxFrom=null;
let collectionSettled=false,capInBox=false,capHeld=false,collectionDrag=null,collectionClickAfter=-100,collectionHappyAt=-100;
const collectionStates=()=>chapter.startsWith('collection-');
async function prepareCollection(){
 try{
   const find=async name=>{const o=await spline.findObjectByName(name);if(!o)throw new Error('Missing '+name);return o;};
   blueCap=await find('Blue Bottle Cap');capEnamel=await find('Blue Cap Enamel');keepsakeBox=await find('Keepsake Box');
   for(const name of ['Keepsake Box Base','Keepsake Box Back','Keepsake Box Front','Keepsake Box Left','Keepsake Box Right','Box Folded Tape'])boxMeshes.push(await find(name));
   collectionHatch=await find('Collection Hatch');collectionLid=await find('Collection Hatch Lid Pivot');
   for(const o of [blueCap,keepsakeBox,collectionHatch])await update(o.id,{visible:false});
   await prepareSearchLight(blueCap,[capEnamel]);await prepareSearchLight(keepsakeBox,boxMeshes);
   collectionReady=true;
 }catch(error){console.error('Collection assets:',error);}
}
const collectionBoot=prepareCollection();
function offerCollection(){choice('Look a little further',beginCollection);}
async function beginCollection(skipIntro=false){
 if(chapter!=='garden-end')return;await collectionBoot;
 if(!collectionReady){speak('I thought I saw something.',()=>choice('Try again',()=>location.reload()));return;}
 enter('collection-look');reaction='';$('pet').hidden=true;$('five').hidden=true;$('choice').hidden=true;
 const findCap=()=>{
 enter('collection-find');
 $('spark').hidden=false;$('collect-cap').hidden=false;capAt=groundInView({x:-235,y:5,z:100});
 revealFoundObject('cap',blueCap,[capEnamel],screenPoint(capAt.x,capAt.y,capAt.z));
 objective('Find what '+chosenName+' sees');
 };
 if(skipIntro===true)findCap();else speak('Oh look! Something over there.',findCap);
}
function carryKeepsake(e){
 if(chapter!=='collection-find'||!canDiscover('cap',e))return;enter('collection-carry');
 restoreFoundObject(blueCap,[capEnamel]);$('collect-hand').hidden=false;
 objective('Bring it to his hand');
}
function giveKeepsake(){
 if(!['collection-find','collection-carry'].includes(chapter)||!lastPose)return;
 enter('collection-reflex');capHeld=true;collectionDrag=null;
 $('collect-cap').hidden=true;$('collect-hand').hidden=true;$('spark').hidden=true;objective('');
 restoreFoundObject(blueCap,[capEnamel]);update(collectionHatch.id,{visible:true});
 speak('Item collected.');
 after(2.3,()=>{
   if(chapter!=='collection-reflex')return;
   enter('collection-notice');speak('It’s blue.',()=>{after(.8,()=>speak('Can I keep it?',()=>answers([
     ['Of course.',keepKeepsake],['You can choose.',keepKeepsake]
   ])));});
 });
}
function keepKeepsake(){
 if(chapter!=='collection-notice')return;
 enter('collection-box-intro');collectionHappyAt=chapterTime;
 speak('I’d like to keep this.',()=>speak('I wish I had somewhere to keep this safe.',()=>{
 enter('collection-box-find');layoutCollectionFinds();$('spark').hidden=false;$('collect-box').hidden=false;
 revealFoundObject('box',keepsakeBox,boxMeshes,screenPoint(boxAt.x,boxAt.y+14,boxAt.z));objective('Find somewhere to keep it safe');
 }));
}
function carryKeepsakeBox(e){
 if(chapter!=='collection-box-find'||!canDiscover('box',e))return;
 restoreFoundObject(keepsakeBox,boxMeshes);enter('collection-box-carry');$('collect-place').hidden=false;
 objective('Put his box beside the garden');
}
function placeKeepsakeBox(){
 if(!['collection-box-find','collection-box-carry'].includes(chapter))return;
 restoreFoundObject(keepsakeBox,boxMeshes);enter('collection-box-settle');collectionDrag=null;boxFrom={...boxAt};
 $('collect-box').hidden=true;$('collect-place').hidden=true;$('spark').hidden=true;objective('');
 after(1.1,()=>{
   if(chapter!=='collection-box-settle')return;
   enter('collection-offer-intro');
   speak('This can be its place.',()=>speak('Let’s put this in that box.',()=>{
   enter('collection-offer');$('collect-cap').hidden=false;
   $('collect-cap').setAttribute('aria-label','Take the cap from '+chosenName);
   objective('Put the cap in the box');
   }));
 });
}
function takeCapFromMilo(){
 if(chapter!=='collection-offer')return;
 enter('collection-put-carry');capHeld=false;$('collect-place').hidden=false;
 $('collect-place').setAttribute('aria-label','Put the cap in the box');
}
function storeCapInBox(){
 if(chapter!=='collection-put-carry')return;
 enter('collection-store');collectionDrag=null;capFrom={...capAt};
 $('collect-cap').hidden=true;$('collect-place').hidden=true;objective('');
 after(2.6,()=>{
   if(chapter!=='collection-store')return;capInBox=true;enter('collection-end');$('collect-cap').setAttribute('aria-label','Look at his first keepsake');
   speak('One thing.',()=>speak('I’d like to find another.',()=>{collectionSettled=true;$('collect-cap').hidden=false;$('pet').hidden=false;$('choice').hidden=true;after(4,()=>{$('dialogue').hidden=true;offerShelf();});}));
 });
}
$('collect-cap').onclick=e=>{
 if(chapterTime<collectionClickAfter)return;
 if(chapter==='collection-find')carryKeepsake(e);
 else if(chapter==='collection-offer')takeCapFromMilo();
 else if(collectionSettled&&capInBox&&['collection-end','shelf-home'].includes(chapter))speakReaction('The blue one. My first one.');
};
$('collect-cap').onfocus=()=>{if(chapter==='collection-find'&&keyboardFocus()){revealFocus='cap';revealFoundObject('cap',blueCap,[capEnamel],screenPoint(capAt.x,capAt.y,capAt.z));}};
$('collect-box').onfocus=()=>{if(chapter==='collection-box-find'&&keyboardFocus()){revealFocus='box';revealFoundObject('box',keepsakeBox,boxMeshes,screenPoint(boxAt.x,boxAt.y+14,boxAt.z));}};
$('collect-hand').onclick=giveKeepsake;
$('collect-box').onclick=e=>{if(chapter==='home-quiet'){homeComment('I like knowing where it is.');return;}if(chapterTime>=collectionClickAfter)carryKeepsakeBox(e);};
$('collect-place').onclick=()=>{if(chapter==='collection-put-carry')storeCapInBox();else placeKeepsakeBox();};
function startCollectionDrag(e,kind){
 const available=kind==='cap'?['collection-find','collection-carry','collection-offer','collection-put-carry']:['collection-box-find','collection-box-carry'];
 if(e.button>0||e.isPrimary===false||collectionDrag||!available.includes(chapter))return;
 if(chapter==='collection-find'&&!canDiscover('cap',e)||chapter==='collection-box-find'&&!canDiscover('box',e))return;
 collectionDrag={kind,toBox:kind==='cap'&&['collection-offer','collection-put-carry'].includes(chapter),id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,el:e.currentTarget};e.currentTarget.setPointerCapture?.(e.pointerId);
}
$('collect-cap').onpointerdown=e=>startCollectionDrag(e,'cap');
$('collect-box').onpointerdown=e=>startCollectionDrag(e,'box');
window.addEventListener('pointermove',e=>{
 if(e.isPrimary===false)return;
 const d=collectionDrag;
 if(d&&e.pointerId===d.id){
   if(!d.moved&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<5)return;
   d.moved=true;collectionClickAfter=chapterTime+.35;
   if(d.kind==='cap'){if(d.toBox)takeCapFromMilo();else carryKeepsake();}else carryKeepsakeBox();
 }
 if(['collection-carry','collection-put-carry'].includes(chapter))capAt=pointAtHeight(e.clientX+18,e.clientY-18,160);
 if(chapter==='collection-box-carry'&&d?.kind==='box')boxAt=pointAtHeight(e.clientX,e.clientY,30);
});
function releaseCollectionDrag(e,cancelled=false){
 const d=collectionDrag;if(!d||(e.pointerId!==undefined&&e.pointerId!==d.id))return;
 try{d.el.releasePointerCapture?.(d.id);}catch{}collectionDrag=null;
 if(!d.moved)return;collectionClickAfter=chapterTime+.35;
 const target=d.kind==='cap'&&!d.toBox?handScreen(lastPose,'right'):screenPoint(-135,7,80);
 const close=Math.hypot((e.clientX??-999)-target.x,(e.clientY??-999)-target.y)<85;
 if(!cancelled&&close){if(d.kind==='cap'){if(d.toBox)storeCapInBox();else giveKeepsake();}else placeKeepsakeBox();}
 else if(d.toBox){
   capHeld=true;enter('collection-offer');$('collect-place').hidden=true;objective('Put the cap in the box');
 }else if(d.kind==='cap'){
   enter('collection-find');capAt=groundInView({x:-235,y:5,z:100});$('collect-hand').hidden=true;objective('Find what '+chosenName+' sees');
 }else{
   enter('collection-box-find');boxAt=groundInView({x:-230,y:0,z:70},58);$('collect-place').hidden=true;objective('Find somewhere to keep it safe');
 }
}
window.addEventListener('pointerup',e=>releaseCollectionDrag(e));
window.addEventListener('pointercancel',e=>releaseCollectionDrag(e,true));
window.addEventListener('blur',()=>releaseCollectionDrag({},true));
function collectionPose(p){
 if(!collectionStates())return p;
 const elapsed=chapterTime-chapterAt;
 p.headX=8;p.headY=-10;
 if(chapter==='collection-reflex'){
   const g=pulse(elapsed,0,.8,1.2,2.2);
   p.rightZ=55-45*g;p.elbowZ=75-185*g;p.rightX=-30*g;p.elbowY=0;
   p.headX=14;p.headY=8;
 }else if(capHeld){p.rightZ=55;p.elbowZ=75;p.rightX=0;p.elbowY=0;p.headY=12;p.headZ=5;}
 if(['collection-put-carry','collection-store'].includes(chapter)){
   const g=ease(elapsed/.8);p.rightZ=55*(1-g);p.elbowZ=75*(1-g);p.headX=18;p.headY=-12;
 }
 const happy=chapterTime-collectionHappyAt;
 if(happy>=0&&happy<2.8){const g=pulse(happy,0,.3,1.8,2.7);p.headZ+=Math.sin(happy*4)*4*g;p.leftZ-=18*g;}

 return p;
}
function collectionTick(){
 if(!collectionReady||!collectionStates()||!lastPose)return;
 const elapsed=chapterTime-chapterAt;
 if(chapter==='collection-find')revealFoundObject('cap',blueCap,[capEnamel],screenPoint(capAt.x,capAt.y,capAt.z));
 if(chapter==='collection-box-find')revealFoundObject('box',keepsakeBox,boxMeshes,screenPoint(boxAt.x,boxAt.y+14,boxAt.z));
 if(capHeld){
   const h=projectedHand(lastPose,'right');capAt={x:h.x,y:h.y+10,z:h.z+7};
 }
 if(chapter==='collection-box-settle'){
   const g=ease(elapsed/1);boxAt={x:boxFrom.x+(-135-boxFrom.x)*g,y:boxFrom.y*(1-g),z:boxFrom.z+(80-boxFrom.z)*g};
 }
 if(chapter==='collection-store'){
   const g=ease(elapsed/2.3);capAt={x:capFrom.x+(-135-capFrom.x)*g,y:capFrom.y+(7-capFrom.y)*g+Math.sin(g*Math.PI)*20,z:capFrom.z+(80-capFrom.z)*g};
 }
 if(capInBox)capAt={x:-135,y:7,z:80};
 update(blueCap.id,{position:capAt,rotation:{x:capHeld?25:0,y:capHeld?chapterTime*18:0,z:capHeld?8:0}});
 update(keepsakeBox.id,{position:boxAt});
 const open=chapter==='collection-reflex'?pulse(elapsed,0,.5,1.2,2.2):0;
 update(collectionLid.id,{rotation:{x:open?-95*open:0}});
 objectHit($('collect-cap'),capAt,{x:12,y:5,z:12},0,chapter==='collection-find'?'cap':'');
 place($('collect-hand'),handScreen(lastPose,'right'));
 objectHit($('collect-box'),{x:boxAt.x,y:boxAt.y+12,z:boxAt.z},{x:34,y:14,z:24},0,chapter==='collection-box-find'?'box':'');
 place($('collect-place'),screenPoint(-135,4,80));
}
