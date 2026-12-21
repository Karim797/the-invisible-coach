const el=id=>document.getElementById(id),keys=[...document.querySelectorAll('nav button')],shapes=['●','◆','▲'],names=['Circle','Diamond','Triangle'];
const fmt=ms=>(ms/1000).toFixed(3)+' s';
let ghost=[],run=[],rows=[],i=0,t0=0,live=false,animation,gap,answer;
const total=list=>list.reduce((n,a)=>n+a.ms+(a.ok?0:1000),0);
const track=Array.from({length:6},()=>el('track').appendChild(document.createElement('i')));
const width=(id,t)=>el(id).style.width=(100*Math.min(t,3000)/3000)+'%';
function paint(elapsed){
 width('fresh',elapsed);el('current').textContent=Math.round(elapsed)+' ms';
 if(ghost.length){
  const prev=ghost[i];width('old',Math.min(elapsed,prev.ms));
  el('previous').textContent=elapsed>=prev.ms?(prev.ok?'Hit ':'Miss ')+prev.ms+' ms':'Racing…';
  if(elapsed>=prev.ms&&prev.lane>=0)keys[prev.lane].style.boxShadow='inset 0 0 0 4px #c39cff';
 }
}
function frame(){
 if(!live)return;
 const elapsed=performance.now()-t0;
 if(elapsed>=3000){record(-1);return}
 paint(elapsed);animation=requestAnimationFrame(frame)
}
function deal(){
 const row=rows[i],shift=row[4],shown=row[3];
 answer=row.slice(0,3).indexOf((shown+shift)%3);
 el('phase').textContent=(ghost.length?'02 / GHOST RACE':'01 / SET YOUR PACE')+'   ·   '+(i+1)+' / 6';
 el('cue').textContent=(shift?'Next after ':'Match ')+shapes[shown]+' '+names[shown];
 el('hint').textContent=shift?'SHIFT   ● → ◆ → ▲ → ●':'Match the cue to its lane.';
 track[i].className='on';
 keys.forEach((b,j)=>{b.disabled=false;b.firstChild.textContent=shapes[row[j]];b.style.boxShadow='';b.setAttribute('aria-label','Lane '+(j+1)+' '+names[row[j]])});
 live=true;t0=performance.now();frame()
}
function record(lane){
 if(!live)return;
 live=false;cancelAnimationFrame(animation);
 const elapsed=performance.now()-t0;
 if(elapsed>=3000)lane=-1;
 const ms=Math.min(3000,Math.round(elapsed)),ok=lane===answer;
 paint(ms);run.push({ms,ok,lane});
 keys.forEach(b=>b.disabled=true);
 track[i].className=ok?'good':'bad';
 el('hint').textContent=ok?'Hit · '+ms+' ms':'Miss · lane '+(answer+1)+' was correct. +1 second.';
 if(ghost.length){width('old',ghost[i].ms);el('previous').textContent=ghost[i].ms+' ms · '+(ghost[i].ok?'hit':'miss')}
 i++;
 if(i===6)finish();else gap=setTimeout(deal,500)
}
function finish(){
 el('start').hidden=false;
 if(!ghost.length){
  ghost=run;el('cue').textContent='Ghost ready · '+fmt(total(ghost));
  el('hint').textContent='Your first run is the opponent. A purple outline shows where you tapped.';
  el('start').textContent='Race my ghost';el('previous').textContent=fmt(total(ghost));return
 }
 const difference=total(ghost)-total(run);
 el('phase').textContent='PHOTO FINISH / TIME INCLUDING PENALTIES';
 el('cue').textContent=difference===0?'Exact tie':(difference>0?'You win by ':'Ghost wins by ')+fmt(Math.abs(difference));
 el('current').textContent=fmt(total(run));el('previous').textContent=fmt(total(ghost));
 const max=Math.max(1,total(run),total(ghost));
 width('old',3000*total(ghost)/max);width('fresh',3000*total(run)/max);
 const diffs=run.map((v,j)=>total([v])-total([ghost[j]]));
 const j=diffs.indexOf(Math.max(...diffs));
 el('hint').textContent=diffs[j]>0?'Biggest time loss on call '+(j+1)+' · '+diffs[j]+' ms including penalties.':'You matched or beat your first time on every call.';
 el('details').innerHTML='<table><tr><th>Call</th><th>Ghost</th><th>You</th><th>Change</th></tr>'+run.map((v,j)=>'<tr><td>'+(j+1)+'</td><td>'+fmt(total([ghost[j]]))+'</td><td>'+fmt(total([v]))+'</td><td>'+(diffs[j]>0?'+':'')+diffs[j]+' ms</td></tr>').join('')+'</table>';
 el('start').textContent='Start a new sprint';ghost=[]
}
keys.forEach((b,j)=>{b.onpointerdown=e=>{if(e.button===0){e.preventDefault();record(j)}};b.onclick=e=>{if(!e.detail)record(j)}});
document.addEventListener('keydown',e=>{if(!e.repeat&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&/^[123]$/.test(e.key))record(+e.key-1)});
el('start').onclick=()=>{
 if(el('start').hidden)return;
 if(!ghost.length){
  const deck=DUELS[Math.floor(Math.random()*DUELS.length)];
  rows=deck.slice(30,60).match(/.{5}/g).map(v=>[...v].map(Number));
  width('old',0);el('previous').textContent='Waiting for run 1'
 }
 el('details').replaceChildren();el('start').hidden=true;track.forEach(t=>t.className='');i=0;run=[];deal()
};
el('reset').onclick=()=>{live=false;cancelAnimationFrame(animation);clearTimeout(gap);location.reload()};
