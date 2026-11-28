const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const source=fs.readFileSync('scene/animation-polish.js','utf8').split('function homeSound(kind){')[1].split("document.addEventListener('visibilitychange'")[0];
let buffers=[],filters=[],oscillators=[],starts=0;
const parameter=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}});
class Audio{
 constructor(){this.sampleRate=48000;this.currentTime=0;this.state='running';this.destination={};}
 createGain(){return{gain:parameter(),connect(){}}}
 createBiquadFilter(){const f={frequency:parameter(),Q:parameter(),connect(){}};filters.push(f);return f;}
 createBuffer(_,length){const data=new Float32Array(length);buffers.push(data);return{getChannelData:()=>data}}
 createBufferSource(){return{connect(){},start(){starts++},stop(){}}}
 createOscillator(){const o={frequency:parameter(),connect(){},start(){},stop(){}};oscillators.push(o);return o;}
}
const ctx={window:{AudioContext:Audio},document:{hidden:false},homeAudio:null,Math};vm.createContext(ctx);vm.runInContext('function homeSound(kind){'+source,ctx);
for(const kind of ['cloth','click','step','creak'])ctx.homeSound(kind);
assert.deepEqual(buffers.map(b=>b.length),[18240,3600,4800,21600]);
assert.equal(filters[0].type,'bandpass');assert.equal(filters[2].frequency.value,340);
assert.equal(oscillators.length,1,'Only the wooden creak uses a low resonant oscillator');
assert(buffers.every(b=>b.some(x=>x!==0)),'Cues contain textured noise rather than an empty buffer');
ctx.document.hidden=true;ctx.homeSound('cloth');assert.equal(starts,4,'Background tabs cannot emit new cues');
console.log('PASS: distinct cloth, switch, footstep and creak textures; no background sounds');
