// Portrait views stay inside the roof and follow the current task instead of
// pulling the camera backwards. Projection and surface lighting share this camera.
const portraitView=()=>innerHeight>innerWidth*1.12;
const cursorRadius=()=>Math.max(58,Math.min(130,Math.min(innerWidth,innerHeight)*130/720));
let mobilePan=0,mobilePanDrag=null,mobileViewChapter='',mobileCameraReady=false;
function mobileCameraTarget(){
 if(!portraitView())return {...interiorCamera};
 if(homeStates()){
   let focus=homeActor.x;
   if(homeFind)focus=homeFind.point.x;
   else if(chapter==='home-box'||chapter==='home-box-settle')focus=-80;
   else if(chapter==='home-cover')focus=-300;
   else if(chapter==='home-bed-clean')focus=-400;
   else if(chapter==='home-cushion'||chapter==='home-cushion-settle')focus=-350;
   else if(chapter==='home-blanket'||chapter==='home-blanket-settle')focus=-275;
   else if(chapter==='home-pull'&&homeShortFinale)focus=50;
   else if(chapter==='home-connect'||chapter==='home-pull')focus=-230;
   return {x:Math.max(-240,Math.min(320,focus+200+mobilePan)),y:420,z:Math.max(650,Math.min(1150,1100+homeActor.z*.55))};
 }
 if(roomPreview)return {x:Math.max(-240,Math.min(320,110+mobilePan)),y:420,z:1150};
 if(shelfStates())return {x:110,y:420,z:1150};
 return {x:230,y:420,z:1100};
}
function frameMobileView(dt=0,snap=false){
 if(!roomCamera)return;
 if(mobileViewChapter!==chapter){mobileViewChapter=chapter;mobilePan=0;}
 if(!snap&&(homeDrag||armDrag||canDrag||collectionDrag||shelfWipe||turnDrag))return;
 const target=mobileCameraTarget(),blend=snap||!mobileCameraReady?1:1-Math.exp(-dt*4);
 for(const axis of ['x','y','z'])storyCamera[axis]+=(target[axis]-storyCamera[axis])*blend;
 mobileCameraReady=true;update(roomCamera.id,{position:{...storyCamera}});
}
function groundInView(point,padding=48){
 const p=screenPoint(point.x,point.y,point.z),x=Math.max(padding,Math.min(innerWidth-padding,p.x)),y=Math.max(85,Math.min(innerHeight-85,p.y));
 if(x===p.x&&y===p.y)return {...point};
 const r=cameraRay(x,y),depth=(point.y-storyCamera.y)/r.y;
 return Number.isFinite(depth)&&depth>0?{x:storyCamera.x+depth*r.x,y:point.y,z:storyCamera.z+depth*r.z}:{...point};
}
function layoutCollectionFinds(){
 if(chapter==='collection-find')capAt=groundInView({x:-235,y:5,z:100});
 if(chapter==='collection-box-find')boxAt=groundInView({x:-230,y:0,z:70},58);
}
function updateLightSize(){document.documentElement.style.setProperty('--light-radius',cursorRadius()+'px');}
function cancelMobilePan(e={}){
 if(!mobilePanDrag||(e.pointerId!==undefined&&e.pointerId!==mobilePanDrag.id))return;
 try{mobilePanDrag.el.releasePointerCapture?.(mobilePanDrag.id);}catch{}mobilePanDrag=null;
}
// Drag empty floor to look around the finished home. Object drags keep ownership.
$('air').onpointerdown=e=>{
 if(e.pointerType!=='touch'||e.isPrimary===false||(!roomPreview&&chapter!=='home-quiet')||!portraitView())return;
 mobilePanDrag={id:e.pointerId,x:e.clientX,from:mobilePan,el:e.currentTarget};e.currentTarget.setPointerCapture?.(e.pointerId);
};
window.addEventListener('pointermove',e=>{
 if(!mobilePanDrag||e.pointerId!==mobilePanDrag.id)return;
 mobilePan=Math.max(-70,Math.min(455,mobilePanDrag.from+(mobilePanDrag.x-e.clientX)*1.35));
});
window.addEventListener('pointerup',cancelMobilePan);window.addEventListener('pointercancel',cancelMobilePan);window.addEventListener('blur',()=>cancelMobilePan());
function resizeMobileLayout(){
 // An orientation change ends the old gesture before changing its projection.
 releaseArm({});releaseTurn({});releaseCan({type:'pointercancel'});releaseCollectionDrag({},true);releaseShelf({});releaseHomeDrag({},true);releaseLamp({},true);cancelMobilePan();
 mobilePan=0;frameMobileView(0,true);pointerX=Math.max(0,Math.min(innerWidth,pointerX));pointerY=Math.max(0,Math.min(innerHeight,pointerY));
 updateLightSize();layoutCollectionFinds();layoutChapter();layoutCanHome();layoutShelfSearch();if(shelfReady)layoutShelfBook();
}
