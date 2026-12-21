const test = require("node:test");
const assert = require("node:assert/strict");
const {initialCollection,upgradeCollection} = require("../collection");
const {presets,contrast} = require("../palette");
test("새 설치 시 명언 101개와 출처",()=>{
 const q=initialCollection.quotes;
 assert.equal(q.length,101);
 assert.equal(new Set(q.map(v=>JSON.stringify(v))).size,101);
 assert.ok(q.every(v=>v.text.trim()&&v.by.trim()));
});
test("이전 데이터 유지, 중복 제외, 삭제한 문장은 복구하지 않음",()=>{
 const old={quotes:[{text:"직접 작성",by:"나"},initialCollection.quotes[0]],index:1,delay:300};
 const updated=upgradeCollection(old);
 assert.equal(updated.quotes.length,99);
 assert.deepEqual(updated.quotes.slice(0,2),old.quotes);
 assert.equal(updated.index,1);
 assert.equal(updated.delay,300);
 updated.quotes.pop();
 assert.equal(upgradeCollection(updated).quotes.length,98);
});
test("기본 테마 여섯 가지의 색상 대비",()=>{
 assert.equal(presets.length,6);
 for(const [name,bg,fg] of presets)assert.ok(contrast(bg,fg)>=7,name);
 assert.equal(contrast("#FFFFFF","#000000"),21);
});
