import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {test} from 'node:test';
import vm from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const data={window:{}};
vm.runInNewContext(read('chapter7.js'),data);
vm.runInNewContext(read('sentence-parts7.js'),data);
const rows=data.window.chapter7.flat().filter(r=>r.en),parts=data.window.sentenceParts7;
const audioFile=p=>statSync(new URL('../'+p.replace(/^\.\//,''),import.meta.url)).size>1024;
test('Chapter 7: every passage, alignment, translation and clause asset is complete',()=>{
 assert.equal(rows.length,374);
 let links=0,segments=0;
 for(const [i,r] of rows.entries()){
  assert.equal(r.audio,'./audio/dale-ch7/'+String(i+1).padStart(4,'0')+'.mp3');
  assert.ok(audioFile(r.audio));
  assert.match(r.zh,/[\u3400-\u9fff]/);
  assert.ok(r.links.length);
  let end=0;
  for(const [a,b,...cn] of r.links){
   assert.ok(a>=end&&b>a&&b<=r.en.length&&cn.length>0&&cn.length%2===0);
   let prev=0;
   for(let n=0;n<cn.length;n+=2){assert.ok(cn[n]>=prev&&cn[n+1]>cn[n]&&cn[n+1]<=r.zh.length);prev=cn[n+1]}
   end=b;links++;
  }
  let cursor=0;
  for(const [a,b,f] of parts[r.audio]||[]){
   assert.ok(a===cursor&&b>a&&b<=r.en.length&&!r.links.some(l=>l[0]<a&&a<l[1]));
   assert.ok(audioFile('audio/parts-ch7/'+f));cursor=b;segments++;
  }
  if(parts[r.audio])assert.equal(cursor,r.en.length);
 }
 assert.ok(links>=1400);assert.ok(segments>=190);
});
test('Chapter 7: confirmed audiobook wording, translation and mapped target stay in agreement',()=>{
 function check(id,english,chinese){
  const r=rows[id-1];assert.ok(r.en.includes(english),id+' audiobook text');
  const l=r.links.find(([a,b])=>r.en.slice(a,b).toLowerCase()===english.toLowerCase());
  assert.ok(l,id+' clickable phrase');assert.ok(r.zh.slice(l[2],l[3]).includes(chinese),id+' Chinese phrase');
 }
 check(198,'only three people','三个人');
 check(237,'four hundred years','四百年');
 check(19,'earn you House points','学院积分');
 check(369,'feet','脚');
 check(335,'Ah','啊');
 assert.match(rows[5].en,/I’ll take them/);
 assert.match(rows[231].en,/taken everything/);
 assert.match(rows[266].en,/Mum/);
 assert.match(rows[306].en,/painful death/);
 assert.match(rows[307].en,/Harry laughed/);
 assert.doesNotMatch(rows[306].en,/Harry laughed/);
 assert.ok(parts[rows[372].audio].length>=6,'long dream speech retains short clauses');
});
test('Chapter 7: local tab, data and service worker revisions coexist with chapters 1–6',()=>{
 const html=read('index.html'),sw=read('sw.js'),reader=read('reader.js');
 for(const name of ['chapter7.js','sentence-parts7.js'])assert.ok(html.includes(name+'?v=1')&&sw.includes(name+'?v=1'));
 assert.ok(html.includes('data-chapter="7"')&&reader.includes("chapter-7:last-sentence"));
 const readerVersion=html.match(/reader\.js\?v=(\d+)/);
 assert.ok(readerVersion&&+readerVersion[1]>=16&&sw.includes('reader.js?v='+readerVersion[1]));
 assert.match(sw,/hp-reader-shell-v\d+-ch\d+/);
 for(let i=1;i<=6;i++)assert.ok(html.includes('data-chapter="'+i+'"'));
});
