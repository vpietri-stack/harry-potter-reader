import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {test} from 'node:test';
import vm from 'node:vm';

const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const data={window:{}};
vm.runInNewContext(read('chapter6.js'),data);
vm.runInNewContext(read('sentence-parts6.js'),data);
const rows=data.window.chapter6.flat().filter(r=>r.en), parts=data.window.sentenceParts6;
const audioFile=p=>statSync(new URL('../'+p.replace(/^\.\//,''),import.meta.url)).size>1024;

test('chapter 6: stable sentence IDs, translation links and listening-part ranges',()=>{
  assert.equal(rows.length,559);
  let links=0,segments=0;
  rows.forEach((r,i)=>{
    assert.equal(r.audio,'./audio/dale-ch6/'+String(i+1).padStart(4,'0')+'.mp3');
    assert.ok(audioFile(r.audio));
    let end=0;
    for(const [a,b,...cn] of r.links){
      assert.ok(a>=end&&b>a&&b<=r.en.length&&cn.length>0&&cn.length%2===0);
      let c=0;
      for(let n=0;n<cn.length;n+=2){
        assert.ok(cn[n]>=c&&cn[n+1]>cn[n]&&cn[n+1]<=r.zh.length);
        c=cn[n+1];
      }
      end=b;links++;
    }
    const cuts=parts[r.audio]||[];
    end=0;
    for(const [a,b,f] of cuts){
      assert.ok(a===end&&b>a&&b<=r.en.length&&!r.links.some(l=>l[0]<a&&a<l[1]));
      assert.ok(audioFile('audio/parts-ch6/'+f));
      end=b;segments++;
    }
    if(cuts.length)assert.equal(end,r.en.length);
  });
  assert.equal(links,1682);assert.equal(segments,248);
});
test('Percy badge: audiobook wording, Chinese span, and second listening/speaking target match',()=>{
 const r=rows[164];
 assert.match(r.en,/shiny silver badge/);
 assert.doesNotMatch(r.en,/red and gold/);
 const l=r.links.find(([a,b])=>r.en.slice(a,b)==='silver');
 assert.ok(l);
 assert.equal(r.zh.slice(l[2],l[3]),'\u94f6\u8272');
 const part=parts[r.audio][1];
 assert.match(r.en.slice(part[0],part[1]),/shiny silver badge/);
 assert.equal(part[2],'0165-2.mp3');
});
test('updated chapter scripts and individually repaired media have fresh cache versions',()=>{
 const html=read('index.html'),sw=read('sw.js');
 for(const name of ['chapter6.js','sentence-parts6.js']){
   assert.ok(html.includes(name+'?v=2')&&sw.includes(name+'?v=2'));
 }
 for(const path of ['audio/dale-ch6/0138.mp3','audio/dale-ch6/0264.mp3','audio/dale-ch6/0442.mp3','audio/dale-ch6/0550.mp3','audio/parts-ch6/0550-1.mp3']){
   assert.ok(sw.includes(path)&&audioFile(path));
 }
 assert.ok(sw.includes("CH6_REVISED_AUDIO.has(relativePath)")&&sw.includes("'2026-12-23'"));
});
