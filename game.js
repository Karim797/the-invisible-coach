const el=id=>document.getElementById(id), keys=[...document.querySelectorAll('nav button')];
const symbols=['●','◆','▲'], names=['Circle','Diamond','Triangle'];
let end=0,interval,active=false,voice=false,lanes,target,points,hits,misses,errors,turn,record=0;
try{const value=Number(localStorage.arenaBest);if(Number.isSafeInteger(value)&&value>=0)record=value}catch{}
function best(){el('best').textContent='BEST '+record}
best();
function say(text){
 if(!voice)return;
 speechSynthesis.cancel();
 let u=new SpeechSynthesisUtterance(text);u.rate=1.25;speechSynthesis.speak(u)
}
el('sound').onclick=()=>{
 if(!('speechSynthesis' in window)){el('sound').textContent='Voice unavailable';return}
 voice=!voice;el('sound').textContent=voice?'Voice on':'Voice off';
 if(!voice)speechSynthesis.cancel();else say(active?el('cue').textContent:'Coach ready')
};
let duel=false,deck=0,first=null,finished=false,times=[],dealtAt;
function duelReport(a,b){
 const equal=Math.min(a.length,b.length),changes=[];
 let left=0,right=0;
 for(let i=0;i<equal;i++){
  if(a[i].correct===b[i].correct)continue;
  changes.push(i);
  if(a[i].correct)left++;else right++
 }
 const box=el('versus'),choice=el('duelChoice'),info=el('matchDetail');
 box.hidden=false;choice.replaceChildren();info.textContent='';
 el('duelLead').textContent=equal?changes.length+' different outcomes in '+equal+' shared calls':'No shared calls';
 const bar=el('duelBar');bar.replaceChildren();
 for(const [n,color] of [[left,'#79e4ff'],[equal-left-right,'#7178ae'],[right,'#d0ff71']]){
  if(!n)continue;
  const cell=document.createElement('div');cell.style.flex=n;cell.style.background=color;bar.append(cell)
 }
 el('duelStats').textContent='P1 only '+left+'   ·   Same outcome '+(equal-left-right)+'   ·   P2 only '+right+'\nExtra calls scored separately — P1 '+(a.length-equal)+' / P2 '+(b.length-equal);
 for(const i of changes){
  const btn=document.createElement('button');
  btn.textContent='Call '+(i+1);
  btn.onclick=()=>{
   for(const key of choice.children)key.setAttribute('aria-pressed',String(key===btn));
   const answer=(p,r)=>'P'+p+' picked '+names[r.lanes[r.chosen]]+' · '+r.ms+' ms · '+(r.correct?'+100':'−50');
   info.textContent='Call '+(i+1)+' · '+(a[i].turn==='NEXT'?'SHIFT':'MATCH')+' · Target '+names[a[i].target]+'\n'+answer(1,a[i])+'\n'+answer(2,b[i])
  };
  choice.append(btn)
 }
 choice.firstChild?.click()
}
function mode(on){
 if(active)return;
 el('coach').hidden=true;
 el('versus').hidden=true;el('duelChoice').replaceChildren();el('matchDetail').textContent='';
 duel=on;first=null;finished=false;deck=Math.floor(Math.random()*DUELS.length);
 el('cue').textContent='Find ◆ Diamond';el('tag').textContent='WARM-UP / EXAMPLE';
 el('result').textContent='Example · Pick lane 2. Tap a lane or press 1, 2 or 3.';
 el('streak').textContent='';el('clock').textContent='45 s';el('score').textContent='0 PTS';
 document.querySelector('progress').value=45;
 keys.forEach((k,i)=>{k.firstChild.textContent=symbols[i];k.removeAttribute('aria-label')});
 el('solo').setAttribute('aria-pressed',!on);el('duel').setAttribute('aria-pressed',on);
 el('seat').textContent=on?'P1 / Set '+(deck+1):'';
 el('start').textContent=on?'Start player 1':'Start round';
 el('compare').textContent=on?'Both players get the same sequence. Pass the device after 45 seconds.':'';
}
el('duel').onclick=()=>mode(true);el('solo').onclick=()=>mode(false);
let attempts=[],streak=0,peak=0,missed=[],practiceIndex=0;
let armed=false,armFrame;
function deal(){
 // Never let a second event score a cue that hasn't reached a new paint cycle.
 armed=false;cancelAnimationFrame(armFrame);
 armFrame=requestAnimationFrame(()=>{if(active){armed=true;dealtAt=performance.now()}});
 lanes=[0,1,2];
 for(let i=2;i>0;i--){let j=Math.floor(Math.random()*(i+1));[lanes[i],lanes[j]]=[lanes[j],lanes[i]]}
 target=Math.floor(Math.random()*3);
 let reverse=hits>=6&&Math.random()<.4;
 if(reverse)target=(target+1)%3;
 turn=reverse?'NEXT':'MATCH';
 let signal=reverse?(target+2)%3:target;
 if(duel){
 const i=((hits+misses)%240)*5;
 const row=DUELS[deck].slice(i,i+5).split('').map(Number);
 lanes=row.slice(0,3);signal=row[3];reverse=!!row[4];turn=reverse?'NEXT':'MATCH';target=(signal+row[4])%3
 }
 el('tag').textContent=reverse?'SHIFT / ● → ◆ → ▲ → ●':'MATCH / CALL '+(hits+misses+1);
 el('cue').textContent=(reverse?'Next after ':'Find ')+symbols[signal]+' '+names[signal];
 keys.forEach((key,i)=>{key.disabled=false;key.firstChild.textContent=symbols[lanes[i]];key.setAttribute('aria-label','Lane '+(i+1)+' '+names[lanes[i]])});
 say((reverse?'Next after ':'')+names[signal])
}
function tick(){
 let remaining=Math.max(0,(end-performance.now())/1000);
 document.querySelector('progress').value=remaining;
 el('clock').textContent=Math.ceil(remaining)+' s';
 if(remaining||!active)return;
 active=false;document.body.classList.remove('playing');clearInterval(interval);keys.forEach(k=>k.disabled=true);
 record=Math.max(record,points);best();try{localStorage.arenaBest=record}catch{}
 el('tag').textContent='ROUND REPORT / '+hits+' HITS / '+misses+' MISSES';
 el('cue').textContent=points+' points';
 el('result').textContent=hits+misses?Math.round(100*hits/(hits+misses))+'% correct. '+(misses?(errors.NEXT>errors.MATCH?'Practise the shift cycle before picking a lane.':'Find the symbol first, then read the lane number.'):'Clean round. Try a faster rhythm.'):'No calls answered.';
 el('start').hidden=false;el('start').textContent='Play again';say(el('cue').textContent);
 el('duel').disabled=el('solo').disabled=false;
 times.sort((a,b)=>a-b);
 const speed=times.length?Math.round((times[Math.floor((times.length-1)/2)]+times[Math.floor(times.length/2)])/2)+' ms':'—';
 const summary=points+' pts · '+hits+' hits · '+speed+' median hit time';
 finishReview();
 if(!duel){el('compare').textContent=summary;return}
 if(!first){
 first={points,summary,rows:attempts.slice()};el('seat').textContent='P2 / Set '+(deck+1);el('start').textContent='Start player 2';
 el('compare').textContent='P1   '+summary+'\nPass the device. Player 2 gets the same calls.';el('duel').disabled=true
 }else{
 finished=true;el('seat').textContent='Set '+(deck+1)+' complete';
 el('compare').textContent=(points===first.points?'Draw':points>first.points?'Player 2 wins':'Player 1 wins')+'\nP1   '+first.summary+'\nP2   '+summary;
 duelReport(first.rows,attempts);
 el('start').textContent='New duel'
 }
}
function answer(i){
 if(!active||!armed||document.hidden)return;
 tick();if(!active)return;
 const correct=lanes[i]===target;
 attempts.push({lanes:[...lanes],target,turn,correct,chosen:i,ms:Math.round(performance.now()-dealtAt)});
 streak=correct?streak+1:0;peak=Math.max(peak,streak);
 el('streak').textContent='STREAK  '+streak+'   /   BEST THIS ROUND  '+peak;
 if(lanes[i]===target){times.push(performance.now()-dealtAt);hits++;points+=100;el('result').textContent='Correct  +100'}
 else{misses++;errors[turn]++;points-=50;el('result').textContent='Miss  −50  /  Previous answer: '+symbols[target]+' in lane '+(1+lanes.indexOf(target))}
 el('score').textContent=points+' PTS';deal()
}
keys.forEach((k,i)=>k.onclick=()=>answer(i));
document.addEventListener('keydown',e=>{if(!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&/^[123]$/.test(e.key))answer(Number(e.key)-1)});
el('start').onclick=()=>{
 if(active)return;
 if(finished)mode(true);
 document.body.classList.add('playing');window.scrollTo(0,0);
 attempts=[];streak=peak=0;el('streak').textContent='';el('coach').hidden=true;el('board').open=false;el('board').hidden=true;
 times=[];el('compare').textContent='';el('duel').disabled=el('solo').disabled=true;
 hits=misses=points=0;errors={NEXT:0,MATCH:0};active=true;end=performance.now()+45000;
 el('score').textContent='0 PTS';el('result').textContent='After six hits, watch for SHIFT. Choose the next symbol in the cycle.';
 if(duel)el('result').textContent='Match the symbol. On SHIFT, move one step forward.';
 el('start').hidden=true;deal();tick();interval=setInterval(tick,80)
};
el('reset').onclick=()=>{
 if(voice)speechSynthesis.cancel();
 active=false;clearInterval(interval);document.body.classList.remove('playing');
 keys.forEach(k=>k.disabled=true);
 el('solo').disabled=el('duel').disabled=false;el('start').hidden=false;el('board').open=false;el('board').hidden=false;
 attempts=[];missed=[];mode(false);window.scrollTo(0,0);
}

let board=[],serial=0;
try{
 const data=JSON.parse(localStorage.getItem('coach-board-v1'));
 if(data&&Array.isArray(data.rows)&&data.rows.every(r=>r&&Number.isSafeInteger(r.points)&&r.points%50===0&&Number.isSafeInteger(r.id)&&r.id>0&&r.id<=data.serial&&['Solo','Duel'].includes(r.mode)&&Number.isInteger(r.accuracy)&&r.accuracy>=0&&r.accuracy<=100)&&Number.isSafeInteger(data.serial)&&data.serial>=0&&data.serial<Number.MAX_SAFE_INTEGER&&data.rows.length<=5&&new Set(data.rows.map(r=>r.id)).size===data.rows.length){
 board=data.rows.sort((x,y)=>y.points-x.points||y.accuracy-x.accuracy||x.id-y.id);serial=data.serial
 }
}catch{}
let localOnly17=false;
el('csv17').onclick=()=>{
 if(!board.length)return;
 const rows=board.map((r,i)=>[i+1,r.id,r.mode,r.points,r.accuracy].join(','));
 const a=document.createElement('a');
 a.download='booth-top-five.csv';
 a.href=URL.createObjectURL(new Blob([['rank,round,mode,points,accuracy_percent',...rows].join('\r\n')],{type:'text/csv'}));
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
};
function paintBoard(){
 el('csv17').disabled=!board.length;
 el('booth17').textContent=localOnly17?'Storage unavailable. Changes may be lost on reload.':'Ties use accuracy, then the earlier round.';
 el('ranks').replaceChildren();
 for(const row of board){
 const item=document.createElement('li');
 item.textContent='Round '+row.id+'  ·  '+row.points+' pts  ·  '+row.accuracy+'%  ·  '+row.mode;
 el('ranks').append(item)
 }
 if(!board.length)el('ranks').textContent='Play a round to set the first score.'
}
function storeBoard(){
 try{localStorage.setItem('coach-board-v1',JSON.stringify({rows:board,serial}));localOnly17=false}catch{localOnly17=true}
 paintBoard()
}
paintBoard();
el('clear').onclick=()=>{
 if(!confirm('Clear the leaderboard and high score on this device?'))return;
 board=[];serial=record=0;try{localStorage.removeItem('arenaBest')}catch{}
 storeBoard();best()
};
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden||!active)return;
 active=armed=false;clearInterval(interval);cancelAnimationFrame(armFrame);
 if(voice)speechSynthesis.cancel();
 document.body.classList.remove('playing');keys.forEach(k=>k.disabled=true);
 el('start').hidden=false;el('start').textContent=duel?'Retry player '+(first?2:1):'Restart round';
 el('tag').textContent='ROUND INTERRUPTED';el('cue').textContent='Ready when you are';
 el('result').textContent='The tab was hidden. This attempt did not count.';
 el('score').textContent='0 PTS';el('streak').textContent='';el('clock').textContent='45 s';
 document.querySelector('progress').value=45;
 el('compare').textContent=duel&&first?'P1   '+first.summary+' · Player 2 retries the same set.':'';
 el('solo').disabled=false;el('duel').disabled=!!first;
 el('board').hidden=false;attempts=[]
});
function replayCalls(rows,locked){
 const box=el('filmstrip'),marks=el('marks');
 box.hidden=locked;el('laneStats').replaceChildren();marks.replaceChildren();el('frameInfo').textContent='';
 if(locked||!rows.length)return;
 let pick=0;
 function frame(i){
  pick=i;
  const a=rows[i],shift=a.turn==='NEXT',cue=shift?(a.target+2)%3:a.target;
  el('remix18').onclick=()=>rematch18(a,i);
  const chosen=a.lanes[a.chosen],right=a.lanes.indexOf(a.target);
  el('frameInfo').textContent='Call '+(i+1)+' / '+rows.length+'   ·   '+a.ms+' ms   ·   '+(a.correct?'+100':'−50')+' pts\n'+(shift?'SHIFT ':'MATCH ')+names[cue]+' → '+names[a.target]+' (lane '+(right+1)+')\nYou picked '+names[chosen]+' in lane '+(a.chosen+1)+'. '+(a.correct?'Correct.':shift&&chosen===cue?'You matched the cue. Move one symbol forward on SHIFT.':'Find the target before choosing a lane.');
  [...marks.children].forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
  const mark=marks.children[i];marks.scrollLeft+=mark.getBoundingClientRect().left-marks.getBoundingClientRect().left-marks.clientWidth/2+22;
  el('stepBack').disabled=!i;el('stepNext').disabled=i===rows.length-1
 }
 rows.forEach((r,i)=>{const b=document.createElement('button');b.textContent=(i+1)+(r.correct?' ✓':' ×');if(!r.correct)b.className='miss';b.onclick=()=>frame(i);marks.append(b)});
 el('stepBack').onclick=()=>frame(pick-1);el('stepNext').onclick=()=>frame(pick+1);
 for(let i=0;i<3;i++){
  const calls=rows.map((a,j)=>({...a,j})).filter(a=>a.lanes.indexOf(a.target)===i);
  const good=calls.filter(a=>a.correct),count=calls.length;
  const btn=document.createElement('button'),rate=count?Math.round(100*good.length/count):0;
  btn.disabled=!count;
  btn.innerHTML='Lane '+(i+1)+'<strong>'+(count?rate+'%':'—')+'</strong>'+good.length+' / '+count+' hits<i style="width:'+rate+'%"></i>';
  const targetCall=calls.find(a=>!a.correct)||good.sort((a,b)=>b.ms-a.ms)[0];
  btn.onclick=()=>frame(targetCall.j);
  el('laneStats').append(btn)
 }
 frame(Math.max(0,rows.findIndex(r=>!r.correct)))
}
function finishReview(){
 el('board').hidden=false;
 if(!attempts.length)return;
 board.push({id:++serial,points,accuracy:Math.round(100*hits/attempts.length),mode:duel?'Duel':'Solo'});
 board.sort((x,y)=>y.points-x.points||y.accuracy-x.accuracy||x.id-y.id);board=board.slice(0,5);storeBoard();
 const summaries=[];
 for(const rule of ['MATCH','NEXT']){
 const subset=attempts.filter(a=>a.turn===rule);
 if(!subset.length)continue;
 const right=subset.filter(a=>a.correct);
 const mean=right.length?'  ·  '+Math.round(right.reduce((sum,a)=>sum+a.ms,0)/right.length)+' ms average hit':'';
 summaries.push((rule==='NEXT'?'SHIFT':'MATCH')+'   '+right.length+'/'+subset.length+' correct'+mean)
 }
 missed=attempts.filter(a=>!a.correct);
 el('breakdown').textContent=summaries.join('\n')+'\nLongest streak  '+peak;
 replayCalls(attempts,!!(duel&&!first));
 el('coach').hidden=false;
 // Do not disclose the duel cue sequence for rehearsal before player two plays.
 el('focusLab').hidden=!!(duel&&!first);
 describe19(duel&&!first?[]:attempts);
 el('drill').hidden=!missed.length||(duel&&!first);
 el('drill').textContent='Retry '+missed.length+' missed '+(missed.length===1?'call':'calls')
}
function drawDrill(){
 const a=missed[practiceIndex],shift=a.turn==='NEXT';
 const shown=(a.target+(shift?2:0))%3;
 el('question').textContent=(shift?'Next after ':'Find ')+symbols[shown]+' '+names[shown];
 el('rule').textContent=(practiceIndex+1)+' / '+missed.length+(shift?'   SHIFT   ● → ◆ → ▲ → ●':'   MATCH   Find the same shape.');
 el('ready').textContent='You picked lane '+(a.chosen+1)+'. Try again without a timer.';
 el('train').replaceChildren();
 a.lanes.forEach((s,i)=>{
 const key=document.createElement('button');key.textContent=symbols[s];key.setAttribute('aria-label',names[s]+' lane '+(i+1));
 key.onclick=()=>{
 if(s!==a.target){el('ready').textContent='Look for '+symbols[a.target]+' '+names[a.target]+'. Try once more.';return}
 if(++practiceIndex<missed.length){drawDrill();return}
 el('train').replaceChildren();el('question').textContent='All caught up';el('rule').textContent='Every missed call was solved.';el('ready').textContent='Practice leaves your score unchanged.';el('exit').focus()
 };
 el('train').append(key)
 })
}
el('drill').onclick=()=>{practiceIndex=0;drawDrill();el('practice').showModal()};
el('exit').onclick=()=>el('practice').close();

// Replay one observed decision. Each lane is the correct answer exactly once.
function rematch18(a,index){
 if(active)return;
 const modal=el('rematch18'),buttons=[...el('keys18').children],next=el('advance18');
 const shift=a.turn==='NEXT',cue=shift?(a.target+2)%3:a.target;
 const copy=[...a.lanes],order=Math.random()<.5?[0,1,2]:[0,2,1];
 const results=[];
 let layout,start,locked=true;
 el('source18').textContent='CALL '+(index+1)+'  /  '+(a.correct?'HIT':'MISS')+' · '+a.ms+' ms';
 const report=el('report18');
 function add(text){
  const item=document.createElement('div');item.textContent=text;report.append(item)
 }
 function paint(){
  el('meter18').replaceChildren();
  for(let i=0;i<3;i++){
   const part=document.createElement('span');
   if(results[i])part.style.background=results[i].ok?'#c6ff73':'#ff8c93';
   el('meter18').append(part)
  }
 }
 function draw(){
  const n=results.length,offset=order[n];
  layout=copy.map((_,k)=>copy[(k+offset)%3]);
  el('title18').textContent=n?'New layout · '+(n+1)+' / 3':'Original layout · 1 / 3';
  el('task18').textContent=(shift?'SHIFT · Next after ':'MATCH · Find ')+symbols[cue]+' '+names[cue];
  report.textContent='Same rule. Choose a lane with 1, 2 or 3.';
  next.hidden=true;paint();
  buttons.forEach((b,j)=>{
   b.disabled=false;b.className='';b.textContent=symbols[layout[j]];
   const t=document.createElement('strong');t.textContent='Lane '+(j+1);b.append(t);
   b.setAttribute('aria-label',t.textContent+' '+names[layout[j]]);
   b.onclick=()=>choose(j)
  });
  buttons[0].focus({preventScroll:true});locked=false;start=performance.now()
 }
 function choose(j){
  if(locked||!modal.open||document.hidden)return;
  locked=true;
  const ms=Math.round(performance.now()-start),k=layout.indexOf(a.target),ok=k===j;
  results.push({ok,ms,k,j});
  paint();buttons.forEach((b,i)=>{b.disabled=true;b.className=i===k?'good':i===j?'bad':''});
  report.replaceChildren();
  add((ok?'Hit':'Miss')+' · '+names[cue]+(shift?' → ':' = ')+names[a.target]+' · Lane '+(k+1));
  if(results.length<3){next.hidden=false;next.focus();return}
  el('title18').textContent=results.filter(r=>r.ok).length+' / 3 correct';
  const moved=results.slice(1).filter(r=>r.ok).length;
  el('task18').textContent=moved+' of 2 on changed layouts. Practice only.';
  results.forEach((r,i)=>add((i?'Remix '+i:'Original')+' · '+(r.ok?'Hit':'Miss')+' · '+r.ms+' ms · Pick '+(r.j+1)+' / target '+(r.k+1)));
  add(moved===2?'Try a new cue to test the rule again.':results.slice(1).some(r=>!r.ok&&r.j===copy.indexOf(a.target))?'You picked the old target lane. Follow the shape when it moves.':'Check the rule first, then locate the shape.');
  el('leave18').focus()
 }
 modal.onkeydown=e=>{e.stopPropagation();if(!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&/^[123]$/.test(e.key)){e.preventDefault();choose(+e.key-1)}};
 modal.onclose=()=>document.removeEventListener('visibilitychange',pause);
 function pause(){if(document.hidden)modal.close()}
 document.addEventListener('visibilitychange',pause);
 next.onclick=draw;el('leave18').onclick=()=>modal.close();
 modal.showModal();draw()
}
