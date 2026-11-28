// One pauseable clock owns dialogue, delays and animation.
let pausedAt=document.hidden?performance.now():null,pausedDuration=0,storyTimerId=0;
const storyTimers=new Map();
function storyNow(){return (pausedAt??performance.now())-pausedDuration;}
function setStoryTimeout(fn,delay=0){const id=++storyTimerId;storyTimers.set(id,{at:storyNow()+delay,fn});return id;}
function clearStoryTimeout(id){storyTimers.delete(id);}
function runStoryTimers(){
 if(document.hidden)return;
 const now=storyNow(),due=[...storyTimers].filter(([,timer])=>timer.at<=now);
 for(const [id,timer] of due)if(storyTimers.delete(id))timer.fn();
}
function syncVisibility(){
 if(document.hidden){if(pausedAt===null)pausedAt=performance.now();}
 else if(pausedAt!==null){pausedDuration+=performance.now()-pausedAt;pausedAt=null;}
}
document.addEventListener('visibilitychange',syncVisibility);
let inputMode='keyboard',revealFocus='';
window.addEventListener('pointerdown',()=>{inputMode='pointer';revealFocus='';});
window.addEventListener('keydown',e=>{if(!['Shift','Control','Meta','Alt'].includes(e.key))inputMode='keyboard';});
const keyboardFocus=()=>inputMode==='keyboard';
const findRegions=new Map();
function fitHit(el,points,padding=8){
 const xs=points.map(p=>p.x),ys=points.map(p=>p.y);
 const left=Math.min(...xs)-padding,right=Math.max(...xs)+padding,top=Math.min(...ys)-padding,bottom=Math.max(...ys)+padding;
 const width=Math.max(48,right-left),height=Math.max(48,bottom-top),x=(left+right)/2,y=(top+bottom)/2;
 place(el,{x,y});el.style.width=width+'px';el.style.height=height+'px';
 return {left:x-width/2,right:x+width/2,top:y-height/2,bottom:y+height/2};
}
function objectHit(el,center,half,rotation=0,key=''){
 const points=[];
 for(const x of [-half.x,half.x])for(const y of [-half.y,half.y])for(const z of [-half.z,half.z]){
   const q=rotateVector({x,y,z},0,rotation,0);points.push(screenPoint(center.x+q.x,center.y+q.y,center.z+q.z));
 }
 const bounds=fitHit(el,points);if(key)findRegions.set(key,{...findRegions.get(key),bounds});return bounds;
}
function regionDistance(key,x,y,point){
 const state=findRegions.get(key),b=state?.bounds;
 if(state?.segments)return Math.min(...state.segments.slice(1).map((p,i)=>distanceToStroke({x,y},state.segments[i],p)));
 return b?Math.hypot(Math.max(b.left-x,0,x-b.right),Math.max(b.top-y,0,y-b.bottom)):Math.hypot(x-point.x,y-point.y);
}
function canDiscover(key,e){
 // Native keyboard / assistive activation also illuminates the object.
 if(!e||(e.detail===0&&(e.pointerId===undefined||e.pointerId<0)))return true;
 const state=findRegions.get(key);if(!state?.revealed)return false;
 const x=e.clientX??pointerX,y=e.clientY??pointerY,b=state.bounds;
 if(state.segments)return regionDistance(key,x,y,state.point)<24;
 return b?x>=b.left&&x<=b.right&&y>=b.top&&y<=b.bottom:Math.hypot(x-state.point.x,y-state.point.y)<40;
}
function notifyHost(type,value){try{window.top?.postMessage({source:'milo-story',type,value},'*');}catch{}}
let progressMuted=false,restoringProgress=false;
