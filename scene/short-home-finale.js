// The five-minute route ends with one pull. The furnished room is the reward;
// repairs and arrangement are extra scenes, never gates on this ending.
let homeShortFinale=false,homeSeatSlide=null;
const finalCordTop={x:150,y:700,z:-100},finalCordGrip={x:150,y:335,z:-100},finalCordScaleY=(700-335)/125;
async function beginShortHomeFinale(skipLine=false){
 const token=homeEpoch;await activateHome();if(token!==homeEpoch)return;
 homeShortFinale=true;homeStep('home-final-intro');homeAim(frontYaw);$('spark').hidden=true;
 await homeWrite('Home Garland Pull',{position:finalCordTop,scale:{x:1,y:finalCordScaleY,z:1}});
 if(token!==homeEpoch)return;
 await homeWrite('Home Pull Handle',{scale:{y:1/finalCordScaleY}});if(token!==homeEpoch)return;
 await homePack('cord',true);if(token!==homeEpoch)return;
 const offer=()=>{if(token!==homeEpoch)return;homeStep('home-pull');homeTask('Pull the string lights',finalCordGrip);};
 if(skipLine===true){resetSpeech();$('dialogue').hidden=true;offer();}
 else homeSay('There’s another string. Could you pull it?',offer);
}
async function restoreShortGarden(){
 await Promise.all([twoBoot,waterBoot]);
 await update(wateringCan.id,{visible:false});
 await update(gardenFlower.id,{visible:true,rotation:{y:frontYaw},scale:{x:1,y:1,z:1}});
 for(let i=0;i<flowerPetals.length;i++)await update(flowerPetals[i].id,{rotation:{x:0,y:0,z:i*72},scale:{x:1,y:1,z:1}});
 await update(moth.id,{visible:true,position:{...mothAt},rotation:{y:25},scale:{x:1,y:1,z:1}});
}
function lightShortHome(){
 if(chapter!=='home-pull')return;
 const token=homeEpoch;
 homeStep('home-lights');resetSpeech();$('dialogue').hidden=false;$('dialogue').textContent='...';
 homeProgress=0;homeLightProgress=0;homeLitCount=-1;homeSound('click');homePack('cord',false);
 homePack('garland',true).then(()=>{if(token===homeEpoch)for(let i=0;i<48;i++)homeWrite('Interior Golden Bulb '+i,{visible:false});});
 for(const o of homeObjects.filter(o=>/^Interior (Back Wall Plank |Sloped Ceiling |Roof Rafter |Ridge|Base Rail)/.test(o.name)))update(o.id,{visible:true});
 // Practical lights come on in order, then reveal the rest of the furnished set.
 homeAfter(.7,()=>showHomeStage(2));
 homeAfter(1.7,()=>showHomeStage(3));
 homeAfter(3.3,async()=>{
   await showHomeStage(5);if(token!==homeEpoch)return;
   await revealCompleteHome();if(token!==homeEpoch)return;
   homeRadiusTarget=2500;await homeWrite('Home Story Props',{visible:true});if(token!==homeEpoch)return;
   await restoreHomeBlanket('bed');if(token!==homeEpoch)return;
   await restoreShortGarden();if(token!==homeEpoch)return;
   flyHomeMoth({x:-220,y:682,z:-581},3);
   homeSay('It’s warm in here.',()=>walkHome([{x:0,y:0,z:155},{x:-235,y:0,z:155}],()=>{
     homeAim(90);homeStep('home-evening');
     homeAfter(.5,()=>{homeSitTarget=1;homeSeatSlide={from:{...homeActor},started:chapterTime};});
     homeAfter(2.4,()=>homeSay(['A place for our things.','And a place for us, '+visitor+'.'],()=>{
       homeStep('home-quiet');document.body.dataset.storyComplete='true';$('shelf-book').hidden=false;
       hideSpeechAfter(7,homeAfter);
     },{position:'bottom'}));
   }),{position:'bottom'});
 });
}
