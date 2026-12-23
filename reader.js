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
// The solo duel has a changing direction. Blend the original general-purpose
// predictor with a recent-direction expert. Score experts on earlier turns only.
function drift25(history){
 const weights=[.35,.35,.35];
 if(!history.length)return [1/3,1/3,1/3];
 for(let i=1;i<history.length;i++){
  weights[(history[i]-history[i-1]+3)%3]+=Math.pow(.45,history.length-1-i)
 }
 const total=weights.reduce((a,b)=>a+b);
 return [0,1,2].map(i=>weights[(i-history.at(-1)+3)%3]/total)
}
function adaptive25(history,random=Math.random){
 let advantage=0;
 for(let i=1;i<history.length;i++){
  const prefix=history.slice(0,i),actual=history[i];
  advantage=.8*advantage+Math.log(drift25(prefix)[actual]/forecast20(prefix,()=>0).weights[actual])
 }
 const mixing=.15+.7/(1+Math.exp(-advantage));
 const drift=drift25(history),base=forecast20(history,()=>0);
 const weights=base.weights.map((w,i)=>(1-mixing)*w+mixing*drift[i]);
 const max=Math.max(...weights),tied=weights.flatMap((w,i)=>max-w<1e-10?[i]:[]);
 return {pick:tied[Math.floor(random()*tied.length)],weights,mixing}
}
// Replay every prediction against a changed prefix using the original tie draws.
// The edited game never modifies a stored score or active match.
function replay26(lanes,rolls){
 if(!Array.isArray(lanes)||!Array.isArray(rolls)||lanes.length!==rolls.length||lanes.length!==12||
    lanes.some(v=>!Number.isInteger(v)||v<0||v>2)||rolls.some(v=>!Number.isFinite(v)||v<0||v>=1))
  throw new Error('A complete twelve-turn recorded match is required');
 return lanes.map((lane,i)=>{
  const forecast=forecast20(lanes.slice(0,i),()=>rolls[i]);
  return {lane,pick:forecast.pick,escaped:lane!==forecast.pick}
 })
}
const escapes26=rows=>rows.filter(r=>r.escaped).length;
function counterfactual26(lanes,rolls,turn,lane){
 if(!Number.isInteger(turn)||turn<0||turn>=12||!Number.isInteger(lane)||lane<0||lane>2)
  throw new Error('Invalid edit');
 const original=replay26(lanes,rolls),edited=lanes.slice();
 edited[turn]=lane;
 const branch=replay26(edited,rolls);
 const changed=branch.flatMap((r,i)=>i>turn&&r.pick!==original[i].pick?[i]:[]);
 return {turn,lane,original,branch,originalEscapes:escapes26(original),branchEscapes:escapes26(branch),changed}
}
function bestEdit26(lanes,rolls){
 let best=null;
 for(let turn=0;turn<lanes.length;turn++)for(let lane=0;lane<3;lane++){
  if(lane===lanes[turn])continue;
  const c=counterfactual26(lanes,rolls,turn,lane);
  if(!best||c.branchEscapes>best.branchEscapes||
    c.branchEscapes===best.branchEscapes&&c.changed.length<best.changed.length)best=c
 }
 return best
}
// A frozen first-order transition model. No transition across the match boundary.
function shadow28(training,previous,roll){
 if(training.length!==12||training.some(x=>![0,1,2].includes(x))||
    ![undefined,0,1,2].includes(previous)||!(roll>=0&&roll<1))throw Error('Invalid match');
 const counts=[1,1,1];
 for(let i=0;i<training.length;i++){
  if(previous===undefined||(i>0&&training[i-1]===previous))counts[training[i]]++
 }
 const total=counts.reduce((a,b)=>a+b),top=Math.max(...counts);
 const tied=[0,1,2].filter(i=>counts[i]===top);
 return {pick:tied[Math.floor(roll*tied.length)],weights:counts.map(v=>v/total),samples:total-3}
}
if(typeof module!=='undefined'){
 module.exports=forecast20;module.exports.shadow28=shadow28;
 module.exports.replay26=replay26;
 module.exports.counterfactual26=counterfactual26;
 module.exports.bestEdit26=bestEdit26;
 module.exports.adaptive25=adaptive25;
}
if(typeof document!=='undefined')(()=>{
 const $=id=>document.getElementById(id),dlg=$('reader20'),keys=[...$('lanes20').children];
 let rows=[],pending=null,pendingRoll=0,ready=false;
 // Scanning is an input adapter only. The predictor stays locked between selections.
 let timer27=null,index27=0;
 const pick=$('pick27'),scan=$('scan27'),speed=$('speed27');
 function highlight27(){
  keys.forEach((key,i)=>key.classList.toggle('scanning27',i===index27));
  pick.textContent='Select lane '+(index27+1)+' · tap or Space'
 }
 function stop27(){
  clearInterval(timer27);timer27=null;
  keys.forEach(key=>key.classList.remove('scanning27'));
  scan.setAttribute('aria-pressed','false');scan.textContent='One-button play';pick.hidden=true
 }
 function begin27(){
  stop27();
  if(!dlg.open||document.hidden||!ready||rival||!pending)return;
  index27=0;scan.setAttribute('aria-pressed','true');scan.textContent='Stop scanning';
  pick.hidden=false;highlight27();pick.focus();
  timer27=setInterval(()=>{index27=(index27+1)%3;highlight27()},Number(speed.value))
 }
 scan.onclick=()=>timer27===null?begin27():stop27();
 speed.onchange=()=>{if(timer27!==null)begin27()};
 pick.onclick=()=>{if(timer27!==null)move(index27)};
 pick.onkeydown=e=>{
  if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)pick.click()}
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop27()});
 let training=null,challenger=null;
 function showShadow(){
  const panel=$('shadow28'),trace=$('trace28');
  panel.hidden=false;trace.replaceChildren();
  const hits=rows.filter(r=>r.shadow?.pick===r.lane).length;
  const base=rows.filter(r=>r.hit).length;
  $('train28').hidden=!!training;
  $('title28').textContent=training?'Your pattern '+hits+' · Live coach '+base:'Can you break your own pattern?';
  for(let i=0;i<12;i++){
   const s=document.createElement('span'),r=rows[i];
   s.textContent=r?String(1+r.lane):'·';
   if(r){
    const hit=training?r.shadow.pick===r.lane:r.hit;
    s.dataset.hit=hit?'yes':'no';
    s.title='Turn '+(i+1)+' · lane '+(r.lane+1)+(hit?' · caught':' · escaped')
   }
   trace.append(s)
  }
  if(training){
   const last=rows.at(-1);
   $('insight28').textContent=(last?'Last prediction · lane '+(last.shadow.pick+1)+' from '+last.shadow.samples+' prior examples. ':'')+
     'Pink marks catches by your frozen first match. Both models predict before you move. Escapes score against the live coach.'
  }else{
   const pairs=Array(9).fill(0);
   rows.slice(1).forEach((r,i)=>pairs[rows[i].lane*3+r.lane]++);
   const k=pairs.indexOf(Math.max(...pairs));
   $('insight28').textContent='Most frequent move · '+(1+Math.floor(k/3))+' → '+(1+k%3)+' ('+pairs[k]+' of 11). Pink marks catches. Race a model trained on these moves. Stored only until you exit or reset.'
  }
 }
 $('train28').onclick=()=>{
  if(training||rows.length!==12||rival)return;
  const recorded=rows.map(r=>r.lane);
  start(recorded);solo.hidden=true;
  $('title20').textContent='Break your pattern';
  $('rule20').textContent='Two predictions lock before each pick. Can your first match predict your next one?';
  showShadow();dlg.scrollTop=0
 };
 function lock(){
  pendingRoll=Math.random();
  challenger=training?shadow28(training,rows.at(-1)?.lane,pendingRoll):null;
  pending=forecast20(rows.map(r=>r.lane),()=>pendingRoll);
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
 let reversal23=0,secret22='';
 const solo=$('solo22');
 solo.onclick=()=>{
  if(rows.length||rival)return;
  // Generate the opponent separately. Forecasts receive completed moves only.
  const step=Math.random()<0.5?1:2,offset=Math.floor(Math.random()*3);
  const flip=5+Math.floor(Math.random()*4);
  reversal23=flip;
  secret22='Direction reversed on move '+(flip+1)+'.';
  let lane=offset;
  for(let i=0;i<12;i++){
   const prefix=rows.map(r=>r.lane),roll=Math.random();
   const baseline=forecast20(prefix,()=>roll),forecast=adaptive25(prefix,()=>roll);
   if(i)lane=(lane+(i<flip?step:3-step))%3;
   rows.push({lane,forecast,baseline,hit:forecast.pick===lane})
  }
  pass.hidden=false;pass.click();$('begin21').click();
  $('title20').textContent='Beat the model';
  $('rule20').textContent='Guess the next lane. The pattern reverses once. Both guesses score against the same 12 moves.'
 };
 let rival=false,guesses=[];
 const pass=$('pass21'),strip=$('rival21');
 function reset21(){
  training=challenger=null;$('shadow28').hidden=true;$('trace28').replaceChildren();$('insight28').textContent='';
  stop27();$('access27').hidden=false;
  secret22='';solo.hidden=false;
  $('model25').hidden=$('review25').hidden=true;
  $('rewrite26').hidden=true;$('rewrite26').open=false;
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
   $('rule20').textContent=(secret22||'Same moves, same history.')+' Select any turn to compare guesses.';
   if(secret22){
    const since=rows.slice(reversal23);
    const a=since.filter((r,j)=>guesses[reversal23+j]===r.lane).length;
    const b=since.filter(r=>r.hit).length;
    $('rule20').textContent=secret22+' From then on ('+since.length+' turns) · You '+a+' / Model '+b+'.';
    const recovery=fn=>{
     const j=since.findIndex((r,i)=>i>0&&fn(r,i)&&fn(since[i-1],i-1));
     return j<0?'none':'turn '+(j+reversal23+1)
    };
    const baseline=since.filter(r=>r.baseline.pick===r.lane).length;
    const whole=rows.filter(r=>r.baseline.pick===r.lane).length;
    $('model25').hidden=false;
    $('model25').textContent='After reversal · adaptive '+b+'/'+since.length+' · original '+baseline+'/'+since.length+
      '. Full match · '+model+'/12 vs '+whole+'/12.';
    const result=document.createElement('p');result.id='streak24';
    result.textContent='First two correct in a row after the change · You '+recovery((r,i)=>guesses[i+reversal23]===r.lane)+' / Model '+recovery(r=>r.hit);
    strip.append(result);
    const review=document.createElement('button');
    review.textContent='Review the reversal';
    review.id='turn23';review.onclick=()=>show21(reversal23);
    strip.append(review)
   }
   $('again20').hidden=false;keys.forEach(b=>b.disabled=true);$('lanes20').hidden=true;
   // Reveal the score first on short screens, keeping keyboard focus visible.
   $('title20').tabIndex=-1;
   $('title20').focus({preventScroll:true});
   dlg.scrollTop=0
  }
 }
 pass.onclick=()=>{
  if(rows.length!==12||rival)return;
  $('rewrite26').hidden=true;$('rewrite26').open=false;
  stop27();$('access27').hidden=true;$('shadow28').hidden=true;
  $('trace28').replaceChildren();$('insight28').textContent='';training=challenger=null;
  solo.hidden=true;rival=true;ready=false;guesses=[];pending=null;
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
  const diff=Number(guesses[i]===r.lane)-Number(r.hit);
  $('explain20').textContent+=diff===1?' · Your point':diff===-1?' · Model point':' · Even';
  const bars=$('bars20');bars.replaceChildren();
  $('review25').hidden=!r.baseline;
  if(r.baseline){
   $('review25').textContent='Original model: lane '+(r.baseline.pick+1)+
     ' · Recent-direction weight '+Math.round(100*r.forecast.mixing)+'%. Both predictions used prior moves only.';
   r.forecast.weights.forEach((v,j)=>{
    const node=document.createElement('div'),bar=document.createElement('i');
    node.textContent='L'+(j+1)+' · '+Math.round(v*100)+'%';bar.style.width=(v*100)+'%';node.append(bar);
    if(j===r.forecast.pick)node.dataset.chosen='yes';bars.append(node)
   });
  }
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
  ready=false;solo.hidden=true;
  const hit=pending.pick===lane;
  rows.push({lane,hit,forecast:pending,roll:pendingRoll,shadow:challenger});
  if(training||rows.length===12)showShadow();pending=null;
  const i=rows.length-1,score=rows.filter(r=>!r.hit).length;
  $('count20').textContent=score+' escapes · '+(rows.length-score)+' caught';
  const b=document.createElement('button');b.textContent=String(i+1);b.className=hit?'caught':'pass';
  b.setAttribute('aria-label','Turn '+(i+1)+(hit?' caught':' escaped'));b.onclick=()=>paint(i);
  $('turns20').append(b);paint(i);
  if(rows.length===12){
   stop27();$('access27').hidden=true;
   pass.hidden=false;
   $('lock20').textContent='FINAL / SELECT ANY TURN';
   $('title20').textContent=score>=8?'You slipped through.':'The model caught you.';
   $('rule20').textContent='Replay a turn to see the prediction made before your move.';
   keys.forEach(k=>k.disabled=true);$('again20').hidden=false;setupRewrite26();(training?$('again20'):$('train28')).focus({preventScroll:true});dlg.scrollTop=0;return
  }
  lock()
 }
 function setupRewrite26(){
  const panel=$('rewrite26'),turn=$('editTurn26'),lane=$('editLane26');
  panel.hidden=false;panel.open=false;
  const lanes=rows.map(r=>r.lane),rolls=rows.map(r=>r.roll);
  turn.replaceChildren();
  lanes.forEach((v,i)=>{const o=document.createElement('option');o.value=i;o.textContent='Turn '+(i+1)+' · lane '+(v+1);turn.append(o)});
  function render(){
   const c=counterfactual26(lanes,rolls,+turn.value,+lane.value),diff=c.branchEscapes-c.originalEscapes;
   $('editScore26').textContent=c.originalEscapes+'/12 actual escapes → '+c.branchEscapes+'/12 hypothetical ('+(diff>=0?'+':'')+diff+')';
   $('editEffect26').textContent=c.changed.length?c.changed.length+' later model guesses change. First at turn '+(c.changed[0]+1)+'.':'No later model guess changes.';
   const graph=$('editTrace26');graph.replaceChildren();
   for(let i=0;i<12;i++){
    const box=document.createElement('div'),a=c.original[i],b=c.branch[i];
    box.dataset.edited=String(i===c.turn);box.dataset.changed=String(c.changed.includes(i));
    box.dataset.turn=String(i+1);
    box.textContent=(i+1)+': L'+(a.pick+1)+' → L'+(b.pick+1)+' · '+(a.escaped?'escape':'caught')+' → '+(b.escaped?'escape':'caught');
    graph.append(box)
   }
  }
  function options(){
   lane.replaceChildren();
   for(let i=0;i<3;i++)if(i!==lanes[+turn.value]){
    const o=document.createElement('option');o.value=i;o.textContent='Lane '+(i+1);lane.append(o)
   }
  }
  turn.onchange=()=>{options();render()};lane.onchange=render;
  $('bestEdit26').onclick=()=>{
   const best=bestEdit26(lanes,rolls);
   turn.value=best.turn;options();lane.value=best.lane;render();
  };
  $('bestEdit26').click()
 }
 function start(saved=null){
  reset21();training=saved;
  rows=[];$('turns20').replaceChildren();$('bars20').replaceChildren();
  $('again20').hidden=true;$('title20').textContent='Outsmart the coach';
  $('rule20').textContent='Pick any lane. Escape 8 times in 12 turns. The model locks its guess before each pick.';
  $('count20').textContent='0 escapes · 0 caught';$('reveal20').textContent='Your move';
  $('explain20').textContent='Choose a shape or press 1, 2 or 3. Every match starts fresh.';
  keys.forEach(k=>k.disabled=false);lock();keys[0].focus({preventScroll:true})
 }
 keys.forEach((key,i)=>key.onclick=()=>move(i));
 dlg.onkeydown=e=>{e.stopPropagation();if(e.target.matches('select,input'))return;if(e.repeat){e.preventDefault();return}
 if(/^[123]$/.test(e.key)&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();move(+e.key-1)}};
 $('open20').onclick=()=>{if(!active){dlg.showModal();start()}};
 $('again20').onclick=()=>start();$('leave20').onclick=()=>dlg.close();
 dlg.onclose=()=>{reset21();rows=[];ready=false;pending=null}
})();
