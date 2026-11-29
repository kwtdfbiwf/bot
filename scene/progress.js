// Save only recoverable chapter boundaries, never a transient drag or pose.
const progressKey='milo-story-progress-v1';
const progressStops=new Set(['play','seed','name','water','moth','cap','shelf','dust','home','rug','finale','lamp','seat','blanket','lights','cosy']);
const resumeStoryStop=stop=>['water','moth'].includes(stop)?'cap':['lamp','seat','blanket','lights'].includes(stop)?'finale':stop;
const progressStages={intro:'play',play:'play',finding:'seed',carrying:'seed',planting:'seed',growing:'seed',grown:'name','name-intro':'name','name-search':'name','named-play':'cap','water-find':'water','water-carry':'water','water-aim':'water','moth-arrival':'moth','moth-coax':'moth','garden-end':'cap','collection-look':'cap','collection-find':'cap','collection-box-find':'cap','collection-offer':'cap','shelf-find':'shelf','shelf-arrive':'dust','shelf-cleaning':'dust','shelf-home':'home','home-box':'home','home-rug-find':'rug','home-rug-fade':'rug','home-lamp-find':'lamp','home-lamp-hold':'lamp','home-bed-find':'seat','home-cover':'seat','home-blanket-find':'blanket','home-blanket':'blanket','home-connect':'lights','home-final-intro':'finale','home-pull':'finale','home-lights':'finale','home-evening':'cosy','home-quiet':'cosy'};
let lastProgress=null,hostProgress=null;
function readProgress(){
 try{
   const value=hostProgress||JSON.parse(localStorage.getItem(progressKey)||'null');
   if(value?.version!==1||!progressStops.has(value.stop))return null;
   return {version:1,stop:resumeStoryStop(value.stop),visitor:typeof value.visitor==='string'?value.visitor.slice(0,32):'',name:typeof value.name==='string'?value.name.slice(0,24):'Milo',rug:value.rug===0?0:-7,blanket:value.blanket==='lap'?'lap':'bed'};
 }catch{return hostProgress;}
}
function saveProgress(stage){
 if(progressMuted||restoringProgress)return;
 const stop=progressStages[stage];if(!stop)return;
 const value={version:1,stop,visitor,name:chosenName,rug:homeRugTarget===0?0:-7,blanket:homeBlanketPlace==='lap'?'lap':'bed'};
 const json=JSON.stringify(value);if(lastProgress===json)return;
 hostProgress=value;lastProgress=json;try{localStorage.setItem(progressKey,json);}catch{}notifyHost('save-progress',value);
}
function clearProgress(){hostProgress=null;try{localStorage.removeItem(progressKey);}catch{}lastProgress=null;notifyHost('clear-progress');}
function showResume(){
 if(phase!=='boot'||progressMuted)return false;
 if(!readProgress())return false;
 $('resume').hidden=false;hideWake();return true;
}
$('continue-story').onclick=async()=>{
 const saved=readProgress();if(!saved||restoringProgress)return;
 restoringProgress=true;progressMuted=true;$('continue-story').disabled=true;$('start-again').disabled=true;
 try{
   await resetPreview();chosenName=saved.name;await startPreview(saved.stop);visitor=saved.visitor;
   homeRugAngle=homeRugTarget=saved.rug;
   if(saved.stop==='cosy'){
     await restoreHomeBlanket(saved.blanket);
   }
   $('resume').hidden=true;progressMuted=false;
 }catch(error){console.error('Resume:',error);$('resume').hidden=true;$('error').hidden=false;notifyHost('error');}
 finally{restoringProgress=false;$('continue-story').disabled=false;$('start-again').disabled=false;}
};
$('start-again').onclick=()=>{clearProgress();$('resume').hidden=true;progressMuted=false;wakeButton();};
// The first-party website supplies a fallback for opaque / blocked iframe storage.
window.addEventListener('message',event=>{
 if(event.source!==window.top||event.data?.source!=='milo-host')return;
 if(event.data.type==='open-preview'){openPreview();return;}
 if(event.data.type!=='progress')return;
 const value=event.data.value;
 if(value?.version===1&&progressStops.has(value.stop)){
   hostProgress={version:1,stop:value.stop,visitor:typeof value.visitor==='string'?value.visitor.slice(0,32):'',name:typeof value.name==='string'?value.name.slice(0,24):'Milo',rug:value.rug===0?0:-7,blanket:value.blanket==='lap'?'lap':'bed'};
   if(phase==='boot'&&!progressMuted)showResume();
 }else{const saved=readProgress();if(saved)notifyHost('save-progress',saved);}
});
notifyHost('request-progress');
