// Loading feedback sits above the intentionally black opening until the actual
// scene and story assets report ready. An iframe load alone is not sufficient.
const frame=document.getElementById('story'),loading=document.getElementById('loading'),status=document.getElementById('load-status'),retry=document.getElementById('load-retry');
const previewButton=document.getElementById('preview-toggle');
previewButton.hidden=new URLSearchParams(location.search).get('preview')!=='1';
let sceneWindow=null,sceneOrigin='*';
previewButton.addEventListener('click',()=>{if(sceneWindow)sceneWindow.postMessage({source:'milo-host',type:'open-preview'},sceneOrigin);});
function fitVisualViewport(){
 const view=window.visualViewport;if(!view)return;
 const main=document.querySelector('main');main.style.height=view.height+'px';main.style.top=view.offsetTop+'px';
}
window.visualViewport?.addEventListener('resize',fitVisualViewport);window.visualViewport?.addEventListener('scroll',fitVisualViewport);fitVisualViewport();
let watchdog=0,ready=false;
const progressKey='milo-story-progress-v1',stops=new Set(['play','seed','name','water','moth','cap','shelf','dust','home','rug','finale','lamp','seat','blanket','lights','cosy']);
function validProgress(value){return value?.version===1&&stops.has(value.stop)&&typeof value.visitor==='string'&&value.visitor.length<=32&&typeof value.name==='string'&&value.name.length<=24;}
function ownsFrame(source){
 try{for(let i=0;source&&i<8;i++){if(source===frame.contentWindow)return true;if(source===source.parent)return false;source=source.parent;}}catch{}return false;
}
function waiting(){
 ready=false;sceneWindow=null;previewButton.disabled=true;loading.hidden=false;status.textContent='Loading Milo…';retry.hidden=true;
 clearTimeout(watchdog);watchdog=setTimeout(()=>{if(!ready){status.textContent='Milo is taking a little longer to wake up.';retry.hidden=false;}},30000);
}
function failed(){clearTimeout(watchdog);loading.hidden=false;status.textContent='Milo couldn’t wake up. Let’s try again.';retry.hidden=false;}
function reloadStory(){
 waiting();const url=new URL(frame.src);url.searchParams.set('retry',Date.now().toString());frame.src=url.href;
}
retry.addEventListener('click',reloadStory);frame.addEventListener('error',failed);
window.addEventListener('message',event=>{
 // The overlay lives in a nested Spline sandbox (which may have an opaque origin).
 if(event.origin!=='null'&&!/^https:\/\/([a-z0-9-]+\.)?spline\.design$/.test(event.origin))return;
 if(event.data?.source!=='milo-story'||!ownsFrame(event.source))return;
 sceneWindow=event.source;sceneOrigin=event.origin==='null'?'*':event.origin;
 if(event.data.type==='request-progress'){
   let value=null;try{value=JSON.parse(localStorage.getItem(progressKey)||'null');}catch{}
   event.source.postMessage({source:'milo-host',type:'progress',value:validProgress(value)?value:null},event.origin==='null'?'*':event.origin);
 }else if(event.data.type==='save-progress'){
   if(validProgress(event.data.value))try{localStorage.setItem(progressKey,JSON.stringify(event.data.value));}catch{}
 }else if(event.data.type==='clear-progress'){try{localStorage.removeItem(progressKey);}catch{}}
 else if(event.data.type==='ready'){ready=true;previewButton.disabled=false;clearTimeout(watchdog);loading.hidden=true;}
 else if(event.data.type==='error')failed();
 else if(event.data.type==='retry')reloadStory();
});
waiting();
