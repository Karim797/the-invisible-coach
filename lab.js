// A uniform Beta(1,1) prior adds one hit and one miss. Only observed rules
// compete. This is a practice ranking, not a claim about long-term ability.
function coach19(history){
 return ['NEXT','MATCH'].map(turn=>{
  const data=history.filter(a=>a.turn===turn),n=data.length;
  const misses=data.filter(a=>!a.correct);
  const matched=misses.filter(a=>turn==='NEXT'&&a.lanes[a.chosen]===(a.target+2)%3).length;
  const lanes=[0,1,2].map(i=>{
   const xs=data.filter(a=>a.lanes.indexOf(a.target)===i);
   return {i,n:xs.length,m:xs.filter(a=>!a.correct).length}
  });
  const weak=lanes.filter(r=>r.m>0).sort((a,b)=>(b.m+1)/(b.n+2)-(a.m+1)/(a.n+2)||b.n-a.n)[0];
  return {turn,n,matched,weak,m:misses.length,risk:n?(misses.length+1)/(n+2):-1}
 }).sort((a,b)=>Number(b.m>0)-Number(a.m>0)||b.risk-a.risk||b.n-a.n)
}
function focusRule(history){return coach19(history)[0].turn}
function describe19(history){
 const stats=coach19(history),top=stats[0],box=el('coach19');
 box.replaceChildren();box.hidden=!history.length;
 if(box.hidden)return;
 function line(tag,text){const node=document.createElement(tag);node.textContent=text;box.append(node);return node}
 const name=t=>t==='NEXT'?'SHIFT':'MATCH';
 line('small','ROUND ANALYSIS · '+history.length+' CALLS');
 line('h3',top.m?'Practise '+name(top.turn):'Clean round · try a new layout');
 for(const r of stats){
  const row=line('div',name(r.turn)+' · '+(r.n?r.m+' misses in '+r.n:'No data'));
  if(r.n){const meter=document.createElement('meter');meter.min=0;meter.max=1;meter.value=r.risk;meter.setAttribute('aria-label',name(r.turn)+' smoothed error estimate');row.append(meter,Math.round(100*r.risk)+'%')}
 }
 line('p','Error estimates include one virtual hit and miss per rule. '+(top.n<6?'Few examples. Treat this as a warm-up.':'Based on this round only.'));
 if(top.weak)line('p',(top.matched?'You matched the cue on '+top.matched+' SHIFT misses. ':'')+'Training starts with the target in lane '+(top.weak.i+1)+', then moves it for the retest.')
}
// Keep the target and rule constant while moving every correct lane for the retest.
function labSet(rule,deck){
 const rows=deck.slice(30,60).match(/.{5}/g).map(s=>[...s].map(Number));
 return rows.map(row=>{
  const lanes=row.slice(0,3),target=(row[3]+row[4])%3;
  return {lanes,target,signal:(target+(rule==='NEXT'?2:0))%3}
 })
}
function launchLab(history){
 const dlg=el('lab'),rule=focusRule(history),shift=rule==='NEXT';
 const same=history.filter(a=>a.turn===rule);
 const label=shift?'SHIFT':'MATCH',buttons=[...dlg.querySelectorAll('section button')];
 const base=labSet(rule,DUELS[Math.floor(Math.random()*DUELS.length)]);
 const weak=coach19(history)[0].weak;
 if(weak){
  const first=base.findIndex(v=>v.lanes.indexOf(v.target)===weak.i);
  if(first>=0)[base[0],base[first]]=[base[first],base[0]];
 }
 const next=base.map(v=>({...v,lanes:[v.lanes[2],v.lanes[0],v.lanes[1]]}));
 let rows=base,i=0,locked=false,correct=0,firstHits=0;
 el('labWhy').textContent=same.length?label+' · '+same.filter(a=>!a.correct).length+' misses in '+same.length+' attempts. Focus on this rule.':'SHIFT · Practice before the clock starts.';
 const draw=()=>{
  el('review16').hidden=true;
  const v=rows[i];locked=false;
  el('labStep').textContent=(rows===base?'01 / CHECK':'02 / NEW LANES')+'   ·   '+(i+1)+' / 6';
  el('labCue').textContent=(shift?'Next after ':'Find ')+symbols[v.signal]+' '+names[v.signal];
  el('labNote').textContent=shift?'Move one step around the cycle.':'Choose the matching shape.';
  el('labNext').hidden=true;
  buttons.forEach((b,j)=>{
   b.disabled=false;b.className='';b.firstChild.textContent=symbols[v.lanes[j]];
   b.setAttribute('aria-label','Lane '+(j+1)+' '+names[v.lanes[j]]);
  });
  buttons[0].focus({preventScroll:true})
 };
 function choose(j){
  if(locked||!dlg.open)return;
  locked=true;
  const v=rows[i],k=v.lanes.indexOf(v.target),hit=j===k;
  if(hit)correct++;
  buttons.forEach((b,n)=>{b.disabled=true;b.className=n===k?'right':n===j?'wrong':''});
  el('labNote').textContent=(hit?'Correct. ':'Miss. ')+names[v.signal]+(shift?' → ':' = ')+names[v.target]+' in lane '+(k+1)+'.';
  const review=el('review16');
  review.hidden=false;review.classList.toggle('miss',!hit);
  el('pick16').textContent=symbols[v.lanes[j]]+' Lane '+(j+1);
  el('goal16').textContent=symbols[v.target]+' Lane '+(k+1);
  if(!hit)el('labNote').textContent+=!shift?' Match the cue exactly.':v.lanes[j]===v.signal?' You matched the cue. Move one step forward.':' You skipped the target. Move just one step.';
  const end=++i===6;
  el('labNext').hidden=false;
  el('labNext').textContent=end?(rows===base?'Switch lanes · retest':'Compare results'):'Next cue →';
  el('labNext').focus({preventScroll:true})
 }
 buttons.forEach((b,j)=>b.onclick=()=>choose(j));
 dlg.onkeydown=e=>{e.stopPropagation();if(e.repeat){e.preventDefault();return}if(/^[123]$/.test(e.key)&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();choose(+e.key-1)}};
 el('labNext').onclick=()=>{
  if(i<6)return draw();
  if(rows===base){
   firstHits=correct;correct=0;i=0;rows=next;el('labWhy').textContent='First pass · '+firstHits+'/6. Same targets, different lanes.';return draw()
  }
  el('review16').hidden=true;
  el('labStep').textContent='COACH REPORT  /  '+label;
  el('labCue').textContent=firstHits+'/6  →  '+correct+'/6';
  el('labWhy').textContent='First pass   /   Rearranged lanes';
  el('labNote').textContent=(correct===6?'All six on the new layout.':correct>firstHits?'More correct on the new layout.':'Try the rule again before speeding up.')+' Scores stay off the leaderboard.';
  if(same.length)el('labNote').textContent+=' '+(correct<5?'Repeat '+label+' with a new deck.':'Try a timed round to check transfer.');
  el('labNext').hidden=true;el('labKeys').hidden=true;el('labClose').focus()
 };
 el('labKeys').hidden=false;el('labClose').onclick=()=>dlg.close();dlg.showModal();draw()
}
el('warm').onclick=()=>{if(!active)launchLab([])};
el('focusLab').onclick=()=>{if(!active)launchLab(attempts)};
