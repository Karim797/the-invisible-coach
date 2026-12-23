const assert=require('node:assert/strict'),model=require('./reader.js');
const {replay26,counterfactual26,bestEdit26}=model;
let seed=42;
const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
let edits=0,improved=0,cascade=0;
for(let j=0;j<300;j++){
 const lanes=Array.from({length:12},()=>Math.floor(rng()*3)),rolls=Array.from({length:12},rng);
 const before=lanes.slice(),recorded=rolls.slice(),base=replay26(lanes,rolls);
 const best=bestEdit26(lanes,rolls);
 let max=-1;
 for(let i=0;i<12;i++)for(let l=0;l<3;l++)if(l!==lanes[i]){
  const c=counterfactual26(lanes,rolls,i,l),edit=lanes.slice();edit[i]=l;
  assert.deepEqual(c.original,base);
  for(let k=0;k<12;k++){
   assert.equal(c.branch[k].pick,model(edit.slice(0,k),()=>rolls[k]).pick);
   assert.equal(c.branch[k].lane,edit[k]);
   if(k<=i)assert.equal(c.branch[k].pick,base[k].pick);
  }
  assert.deepEqual(c.changed,c.branch.flatMap((r,k)=>k>i&&r.pick!==base[k].pick?[k]:[]));
  max=Math.max(max,c.branchEscapes);edits++;
 }
 assert.equal(best.branchEscapes,max);
 assert.deepEqual(lanes,before);assert.deepEqual(rolls,recorded);
 improved+=Number(best.branchEscapes>best.originalEscapes);
 cascade+=Number(best.changed.length>0)
}
assert.throws(()=>replay26([1],[.1]));
assert.throws(()=>counterfactual26(Array(12).fill(1),Array(12).fill(.1),12,2));
console.log(edits,'edits across 300 seeded synthetic matches;',improved,'best edits improve hypothetical escapes;',cascade,'change later guesses')

// Paired train/test experiment. No adaptation to the second match.
for(const type of ['repeat','reverse','independent']){
 let frozen=0,live=0;
 for(let j=0;j<300;j++){
  const offset=j%3,training=Array.from({length:12},(_,i)=>(i+offset)%3);
  const test=training.map((v,i)=>type==='repeat'?v:type==='reverse'?(offset+24-i)%3:Math.floor(rng()*3));
  for(let i=0;i<12;i++){
   const roll=rng(),s=model.shadow28(training,test[i-1],roll);
   assert(Math.abs(s.weights.reduce((a,b)=>a+b)-1)<1e-10);
   if(i)assert.equal(s.pick,(test[i-1]+1)%3);
   frozen+=Number(s.pick===test[i]);live+=Number(model(test.slice(0,i),()=>roll).pick===test[i])
  }
 }
 if(type==='repeat')assert(frozen>=3300);
 if(type==='reverse')assert(frozen<=300);
 console.log(type,'frozen',frozen,'live',live,'of 3600')
}
