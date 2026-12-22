const predict=require('./reader.js'),assert=require('node:assert/strict');
for(let n=0;n<729;n++){
 let history=n.toString(3).padStart(6,'0').split('').map(Number);
 const old=history.slice(),f=predict(history,()=>.4);
 assert.deepEqual(old,history);assert.equal(f.weights[f.pick],Math.max(...f.weights));
 assert(Math.abs(f.weights.reduce((a,b)=>a+b)-1)<1e-9)
}
assert.equal(predict([0,1,2,0,1,2,0,1]).pick,2);
console.log('729 sequence checks passed')
