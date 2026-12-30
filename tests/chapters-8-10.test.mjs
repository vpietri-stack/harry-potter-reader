import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {test} from 'node:test';
import vm from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const data={window:{}};
const html=read('index.html'),sw=read('sw.js'),reader=read('reader.js');
const chapterIds=[...html.matchAll(/data-chapter="(\d+)"/g)].map(x=>+x[1]);
const audioFile=p=>statSync(new URL('../'+p.replace(/^\.\//,''),import.meta.url)).size>1024;
for(const n of chapterIds.filter(x=>x>=8)){
 vm.runInNewContext(read('chapter'+n+'.js'),data);
 vm.runInNewContext(read('sentence-parts'+n+'.js'),data);
 const rows=data.window['chapter'+n].flat().filter(r=>r.en),parts=data.window['sentenceParts'+n];
 test('Chapter '+n+' sentence content, links and audio assets are complete',()=>{
  assert.ok(rows.length>150);
  let links=0,segments=0;
  for(const [i,r] of rows.entries()){
   assert.equal(r.audio,'./audio/dale-ch'+n+'/'+String(i+1).padStart(4,'0')+'.mp3');
   assert.ok(audioFile(r.audio));assert.match(r.zh,/[\u3400-\u9fff]/);assert.ok(r.links.length);
   let end=0;
   for(const [a,b,...cn] of r.links){
    assert.ok(a>=end&&b>a&&b<=r.en.length&&cn.length>=2&&cn.length%2===0);end=b;links++;
    let prev=0;for(let j=0;j<cn.length;j+=2){assert.ok(cn[j]>=prev&&cn[j+1]>cn[j]&&cn[j+1]<=r.zh.length);prev=cn[j+1]}
   }
   let cursor=0;
   for(const [a,b,f] of parts[r.audio]||[]){
    assert.ok(a===cursor&&b>a&&b<=r.en.length&&!r.links.some(l=>l[0]<a&&a<l[1]));
    assert.ok(audioFile('audio/parts-ch'+n+'/'+f));cursor=b;segments++;
   }
   if(parts[r.audio])assert.equal(cursor,r.en.length);
  }
  assert.ok(links>rows.length*2&&segments>30);
 });
 test('Chapter '+n+' registration and cache coexist with previous chapters',()=>{
  for(const name of ['chapter'+n+'.js','sentence-parts'+n+'.js'])assert.ok(html.includes(name+'?v=1')&&sw.includes(name+'?v=1'));
  assert.ok(html.includes('data-chapter="'+n+'"')&&reader.includes("chapter-"+n+":last-sentence"));
  for(let i=1;i<n;i++)assert.ok(chapterIds.includes(i));
  const ver=html.match(/reader\.js\?v=(\d+)/);assert.ok(ver&&sw.includes('reader.js?v='+ver[1]));
 });
}

