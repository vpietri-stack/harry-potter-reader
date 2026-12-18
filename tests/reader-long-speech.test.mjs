import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import vm from 'node:vm';
import {audioWindows, assessPassage} from '../speech_long_passage.js';
import {words} from '../speech_target.js';

const phrase=(prefix,n)=>Array.from({length:n},(_,i)=>prefix+i).join(' ');
const samples=seconds=>new Float32Array(seconds*16000);
const green=(_,text)=>({status:'checked', targetWords:words(text).map(w=>({text:w.text, heardClear:true, grade:'green'})), pronunciation:{hasSpeech:true,overall:94}});

test('audio windows preserve all samples and fit the existing model limit',()=>{
  for(const [seconds,count] of [[22,11],[42,75],[12,57],[120,220]]){
    const audio=samples(seconds);
    const chunks=audioWindows(audio,count);
    assert.equal(chunks.reduce((n,c)=>n+c.length,0),audio.length);
    let offset=0;
    for(const c of chunks){assert.equal(c.byteOffset/4,offset);assert.ok(c.length<=20*16000);offset+=c.length;}
  }
});
test('long passage grades the entire text once and keeps repeated phrases in order',async()=>{
  const lines=[phrase('before',18)+' here we go',phrase('middle',18)+' here we go',phrase('after',18)+' here we go'];
  const target=lines.join(', ');
  const heard=[...lines];const assessed=[];
  const grade=await assessPassage(samples(36),target,{decode:async()=>heard.shift(),assess:async(a,t)=>{assessed.push(t);return green(a,t)}});
  assert.equal(grade.status,'checked');assert.equal(grade.pronunciation.stars,3);
  assert.deepEqual(grade.targetWords.map(w=>w.text),words(target).map(w=>w.text));
  assert.equal(assessed.length,3);
});
test('a fast passage over 40 words is still split for grading',async()=>{
 const lines=[phrase('one',22),phrase('two',22)];const heard=[...lines];
 const grade=await assessPassage(samples(11),lines.join(' '),{decode:async()=>heard.shift(),assess:green});
 assert.equal(grade.pronunciation.stars,3);assert.equal(grade.targetWords.length,44);
});
test('late or skipped content cannot earn full stars; silence gets none',async()=>{
 const lines=[phrase('first',17),phrase('second',17),phrase('third',17)];
 const heard=[lines[0],'',lines[2]];
 const grade=await assessPassage(samples(36),lines.join(' '),{decode:async()=>heard.shift(),assess:green});
 assert.equal(grade.targetWords[25].heardClear,false);
 assert.equal(grade.targetWords[49].heardClear,true);
 assert.ok(grade.pronunciation.stars<3);
 const silent=await assessPassage(samples(36),lines.join(' '),{decode:async()=>'',assess:()=>assert.fail('silent audio should not be graded')});
 assert.equal(silent.status,'unassessed');assert.equal(silent.pronunciation,null);
});
test('reader still records past 20 seconds and stops manually, for short or long text',async()=>{
 const script=await readFile(new URL('../notes_speech.js',import.meta.url),'utf8');
 for(const wordCount of [5,55]){
   const events={}, timers=new Map();
   let now=0, nextId=0, finished=0, mic, elements=0;
   const element=()=>({append(){},setAttribute(){},addEventListener(k,f){this[k]=f},replaceChildren(){}});
   const document={querySelector:element,getElementById:element,addEventListener(){},
     createElement(){const e=element();if(++elements===2)mic=e;return e;}};
   const clock={setTimeout(fn,ms){timers.set(++nextId,{fn,at:now+ms});return nextId},
     clearTimeout(id){timers.delete(id)}};
   const window={addEventListener(k,f){events[k]=f},InteractiveNotesPOC:{renderFeedback:()=>true,prepareRecording(){}},
     AdaptiveSpeech:{enabled:true,load:async()=>{},transcribe:async()=>({targetWords:[]})},
     Recorder:class {static isSupported(){return true} async start(){} async stop(){finished++;return new Blob([new Uint8Array(3000)])} cancel(){}}};
   vm.runInNewContext(script,{window,document,parent:window,URL,AbortController,...clock});
   events['notes-select']({detail:{id:'test',text:phrase('word',wordCount)}});
   await mic.click(); const end=[...timers.values()][0];assert.equal(end.at,120000);
   now=31000; for(const timer of timers.values())if(timer.at<=now)timer.fn();
   assert.equal(finished,0);assert.match(mic.textContent,/停止录音/);
   await mic.click(); await new Promise(resolve=>setImmediate(resolve));
   assert.equal(finished,1); assert.match(mic.textContent,/试着读/);
 }
});
