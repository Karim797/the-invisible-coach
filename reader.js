// Weighted ensemble of order 0, 1, 2 and 3 Markov predictors.
// A forecast only receives the completed prefix. One pseudo-count per lane.
function forecast20(history,random=Math.random){
 const p=[0,0,0];let total=0,context=0,samples=0;
 for(let k=0;k<=Math.min(3,history.length);k++){
  const counts=[0,0,0];
  for(let i=k;i<history.length;i++){
   let match=true;
   for(let t=1;t<=k;t++)if(history[i-t]!==history[history.length-t]){match=false;break}
   if(match)counts[history[i]]++
  }
  const n=counts.reduce((a,b)=>a+b);
  if(!n&&k)continue;
  const weight=k?Math.pow(2,k)*n/(n+2):1;
  for(let j=0;j<3;j++)p[j]+=weight*(counts[j]+1)/(n+3);
  total+=weight;
  if(n){context=k;samples=n}
 }
 const weights=p.map(v=>v/total),max=Math.max(...weights);
 const tied=weights.flatMap((v,i)=>max-v<1e-10?[i]:[]);
 return {pick:tied[Math.floor(random()*tied.length)],weights,context,samples}
}
if(typeof module!=='undefined')module.exports=forecast20;
if(typeof document!=='undefined')(()=>{
 const $=id=>document.getElementById(id),dlg=$('reader20'),keys=[...$('lanes20').children];
 let rows=[],pending=null,ready=false;
 function lock(){
  pending=forecast20(rows.map(r=>r.lane));
  $('lock20').textContent='LOCKED  /  '+String(rows.length+1).padStart(2,'0')+' OF 12';
  ready=true
 }
 function paint(i){
  const r=rows[i],f=r.forecast;
  $('reveal20').textContent='Turn '+(i+1)+' · You '+(r.lane+1)+' / Model '+(f.pick+1)+' · '+(r.hit?'Caught':'Escaped');
  $('explain20').textContent=!i?'No moves yet. The opening guess breaks a three-way tie.':f.context?'Your last '+f.context+' move'+(f.context===1?'':'s')+' matched '+f.samples+' earlier sequence'+(f.samples===1?'':'s')+'. The model combines these with shorter patterns.':'The model used your earlier lane counts. No matching sequence yet.';
  const bars=$('bars20');bars.replaceChildren();
  f.weights.forEach((v,j)=>{
   const node=document.createElement('div'),bar=document.createElement('i');
   node.textContent='L'+(j+1)+' · '+Math.round(100*v)+'%';bar.style.width=(100*v)+'%';node.append(bar);
   if(j===f.pick)node.dataset.chosen='yes';bars.append(node)
  });
  [...$('turns20').children].forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)))
 }
 let rival=false,guesses=[];
 const pass=$('pass21'),strip=$('rival21');
 function reset21(){
  rival=false;guesses=[];pass.hidden=strip.hidden=true;strip.replaceChildren();
  $('lanes20').hidden=$('result20').hidden=false
 }
 function score21(){
  const i=guesses.length;
  const human=guesses.filter((x,j)=>x===rows[j].lane).length;
  const model=rows.slice(0,i).filter(r=>r.hit).length;
  $('count20').textContent='You '+human+'   /   Model '+model+'   ·   '+i+' of 12';
  $('lock20').textContent=i===12?'RESULT · SAME 12 MOVES':'PREDICT MOVE '+(i+1)+' / 12';
  strip.replaceChildren();
  if(!i)strip.textContent='No history yet. Take a guess.';
  for(const r of rows.slice(0,i)){
   const chip=document.createElement('span');chip.textContent=String(r.lane+1);strip.append(chip)
  }
  if(i===12){
   $('title20').textContent=human===model?'A draw.':human>model?'You beat the model.':'The model wins.';
   $('rule20').textContent='Both predicted the same moves. Select a turn to compare guesses.';
   $('again20').hidden=false;keys.forEach(b=>b.disabled=true);
   $('again20').focus()
  }
 }
 pass.onclick=()=>{
  if(rows.length!==12||rival)return;
  rival=true;ready=false;guesses=[];pending=null;
  pass.hidden=$('again20').hidden=$('result20').hidden=$('lanes20').hidden=true;
  $('turns20').replaceChildren();$('count20').textContent='';$('lock20').textContent='PRIVATE HANDOFF';
  $('title20').textContent='Pass the device';
  $('rule20').textContent='Player 2 should not watch the first round. Guess the original player’s next lane. Each correct guess scores one point.';
  const begin=document.createElement('button');begin.id='begin21';begin.textContent='Player 2 ready →';
  strip.replaceChildren(begin);strip.hidden=false;begin.focus();
  begin.onclick=()=>{
   $('title20').textContent='Read your rival';
   $('rule20').textContent='Past moves appear below. Predict the next one.';
   $('lanes20').hidden=false;keys.forEach(k=>k.disabled=false);
   score21();ready=true;keys[0].focus()
  }
 };
 function show21(i){
  const r=rows[i];
  $('result20').hidden=false;
  $('reveal20').textContent='Turn '+(i+1)+' · Actual lane '+(r.lane+1);
  $('explain20').textContent='Your guess '+(guesses[i]+1)+' · Model guess '+(r.forecast.pick+1);
  $('bars20').replaceChildren();
  [...$('turns20').children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
 }
 function move(lane){
  if(rival){
   if(!ready||!dlg.open||document.hidden||guesses.length===12)return;
   const i=guesses.length;guesses.push(lane);
   const b=document.createElement('button');b.textContent=String(i+1);
   b.className=lane===rows[i].lane?'pass':'caught';b.onclick=()=>show21(i);
   $('turns20').append(b);score21();show21(i);return
  }
  if(!ready||!dlg.open||!pending||document.hidden)return;
  ready=false;
  const hit=pending.pick===lane;
  rows.push({lane,hit,forecast:pending});pending=null;
  const i=rows.length-1,score=rows.filter(r=>!r.hit).length;
  $('count20').textContent=score+' escapes · '+(rows.length-score)+' caught';
  const b=document.createElement('button');b.textContent=String(i+1);b.className=hit?'caught':'pass';
  b.setAttribute('aria-label','Turn '+(i+1)+(hit?' caught':' escaped'));b.onclick=()=>paint(i);
  $('turns20').append(b);paint(i);
  if(rows.length===12){
   pass.hidden=false;
   $('lock20').textContent='FINAL / SELECT ANY TURN';
   $('title20').textContent=score>=8?'You slipped through.':'The model caught you.';
   $('rule20').textContent='Replay a turn to see the prediction made before your move.';
   keys.forEach(k=>k.disabled=true);$('again20').hidden=false;$('again20').focus();return
  }
  lock()
 }
 function start(){
  reset21();
  rows=[];$('turns20').replaceChildren();$('bars20').replaceChildren();
  $('again20').hidden=true;$('title20').textContent='Outsmart the coach';
  $('rule20').textContent='Pick any lane. Escape 8 times in 12 turns. The model locks its guess before each pick.';
  $('count20').textContent='0 escapes · 0 caught';$('reveal20').textContent='Your move';
  $('explain20').textContent='Choose a shape or press 1, 2 or 3. Every match starts fresh.';
  keys.forEach(k=>k.disabled=false);lock();keys[0].focus({preventScroll:true})
 }
 keys.forEach((key,i)=>key.onclick=()=>move(i));
 dlg.onkeydown=e=>{e.stopPropagation();if(e.repeat){e.preventDefault();return}
 if(/^[123]$/.test(e.key)&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();move(+e.key-1)}};
 $('open20').onclick=()=>{if(!active){dlg.showModal();start()}};
 $('again20').onclick=start;$('leave20').onclick=()=>dlg.close();
 dlg.onclose=()=>{reset21();rows=[];ready=false;pending=null}
})();
