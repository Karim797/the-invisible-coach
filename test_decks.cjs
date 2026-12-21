const fs=require('node:fs'),assert=require('node:assert/strict');
const data=JSON.parse(fs.readFileSync(require('node:path').join(__dirname,'decks.js'),'utf8').trim().replace(/^const DUELS = /,'').slice(0,-1));
assert.equal(new Set(data).size,32);
for(const deck of data){
 assert.equal(deck.length,1200);
 assert.match(deck,/^(?:[012]{4}[01])+$/);
 // A cup semifinal and final use the opening 12. New players get six warmups.
 const flags=Array.from({length:12},(_,i)=>deck[5*i+4]).join('');
 assert.equal(flags,'000000101001');

 for(let pos=0;pos<1200;pos+=30){
  const hits=[0,0,0];
  for(let i=pos;i<pos+30;i+=5){
   const lanes=deck.slice(i,i+3);
   assert.equal([...lanes].sort().join(''),'012');
   const spot=lanes.indexOf(String((Number(deck[i+3])+Number(deck[i+4]))%3));
   hits[spot]++;
  }
  assert.deepEqual(hits,[2,2,2]);
 }
}
console.log('32 decks / 7680 cues / 1280 balanced six-cue blocks');
