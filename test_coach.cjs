const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const c={};vm.runInNewContext(fs.readFileSync('lab.js','utf8').split('// Keep')[0],c)
const row=(turn,correct)=>({turn,correct,target:1,chosen:correct?1:0,lanes:[0,1,2]})
let cases=0
for(let n=1;n<=100;n++)for(let misses=0;misses<=n;misses++){
 const history=Array.from({length:n},(_,i)=>row('NEXT',i>=misses))
 const top=c.coach19(history)[0]
 assert.equal(top.risk,(misses+1)/(n+2));assert.equal(top.matched,misses);assert.equal(top.weak?.i,misses?1:undefined);cases++
}
assert.equal(c.focusRule([row('NEXT',false),...Array.from({length:10},(_,i)=>row('MATCH',i>=8))]),'MATCH')
console.log(cases,'coach estimates and sparse data checks passed')
assert.equal(c.focusRule([row('NEXT',true),row('MATCH',false),...Array.from({length:8},()=>row('MATCH',true))]),'MATCH')
