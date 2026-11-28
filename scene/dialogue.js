let speechLine=null;
function resetSpeech(){clearTimeout(typing);speechLine=null;speechTyping=false;speechUntil=0;speechPending=false;$('speech-controls').hidden=true;}
function typeSpeechLine(){
 const line=speechLine;if(!line)return;clearTimeout(typing);speechTyping=true;speechUntil=0;line.n=0;
 function next(){
   if(line!==speechLine)return;line.n=reduced?line.text.length:line.n+1;$('dialogue').textContent=line.text.slice(0,line.n);
   if(line.n<line.text.length)typing=setTimeout(next,34);else finishSpeechTyping();
 }next();
}
function finishSpeechTyping(){
 if(!speechLine)return;clearTimeout(typing);speechLine.n=speechLine.text.length;$('dialogue').textContent=speechLine.text;speechTyping=false;
 speechUntil=speechPending?Infinity:storyNow()+Math.max(2200,speechLine.text.length*55);
}
function speak(text,done){
 resetSpeech();$('dialogue').hidden=false;$('dialogue').textContent='';
 if(text==='...'){$('dialogue').textContent=text;return;}
 speechLine={text,done,n:0};speechPending=!!done;typeSpeechLine();syncSpeechControls();
}
function syncSpeechControls(){
 const line=speechLine,visible=line&&!$('dialogue').hidden&&line.text.startsWith($('dialogue').textContent)&&$('dialogue').textContent!=='...';
 $('speech-controls').hidden=!visible;$('speech-next').hidden=!speechPending;$('speech-repeat').hidden=!!speechTyping;
}
$('speech-next').onclick=()=>{
 if(!speechLine||!speechPending)return;
 if(speechTyping){finishSpeechTyping();return;}
 const done=speechLine.done;speechLine.done=null;speechPending=false;speechUntil=storyNow()+600;syncSpeechControls();done?.();
};
$('speech-repeat').onclick=()=>{if(speechLine)typeSpeechLine();};
// Timed quiet beats wait until the player has finished the preceding line.
function afterSpeech(seconds,fn){after(seconds,function waitForReading(){if(speechPending)after(.2,waitForReading);else fn();});}
