const assert=require('node:assert/strict');
const original=require('./reader.js'),{adaptive25}=original;
const groups={reversal:[],cycle:[],constant:[],random:[],blocks:[]};
for(const step of [1,2])for(const offset of [0,1,2])for(let flip=5;flip<=8;flip++){
 let lane=offset;const a=[];
 for(let i=0;i<12;i++){if(i)lane=(lane+(i<flip?step:3-step))%3;a.push(lane)}
 groups.reversal.push({a,flip})
}
for(const step of [1,2])for(const off of [0,1,2])groups.cycle.push({a:Array.from({length:12},(_,i)=>(i*step+off)%3)});
for(const off of [0,1,2]){
 groups.constant.push({a:Array(12).fill(off)});
 for(const j of [1,2])groups.blocks.push({a:[off,off,off,j,j,j,off,off,off,j,j,j]})
}
let seed=123;
const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
for(let i=0;i<300;i++)groups.random.push({a:Array.from({length:12},()=>Math.floor(rng()*3))});
function compare(rows){
 const hit=[0,0],brier=[0,0],post=[0,0];let n=0,pn=0;
 for(const {a,flip} of rows)for(let i=0;i<a.length;i++){
  const prefix=a.slice(0,i),before=[...prefix];
  [original(prefix,()=>.5),adaptive25(prefix,()=>.5)].forEach((f,j)=>{
   assert(f.weights.every(x=>Number.isFinite(x)&&x>0));
   assert(Math.abs(f.weights.reduce((x,y)=>x+y)-1)<1e-9);
   assert(Math.abs(f.weights[f.pick]-Math.max(...f.weights))<1e-9);
   hit[j]+=Number(f.pick===a[i]);
   brier[j]+=f.weights.reduce((b,w,k)=>b+(w-Number(k===a[i]))**2,0);
   if(i>=flip)post[j]+=Number(f.pick===a[i])
  });
  assert.deepEqual(prefix,before);
  n++;if(i>=flip)pn++
 }
 return {n,hit,brier:brier.map(v=>v/n),pn,post}
}
const results=Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,compare(v)]));
assert(results.reversal.post[1]>results.reversal.post[0]);
assert(results.reversal.brier[1]<results.reversal.brier[0]);
assert(results.cycle.hit[1]>=results.cycle.hit[0]);
assert(results.constant.hit[1]>=results.constant.hit[0]);
// Explicitly report random and block results; the general game keeps its model.
console.log(JSON.stringify(results,null,2));
