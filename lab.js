// Pick the rule with the larger observed error fraction. Ties favor SHIFT.
function focusRule(history){
 const count=rule=>history.filter(a=>a.turn===rule);
 const rate=v=>v.length?v.filter(a=>!a.correct).length/v.length:-1;
 return rate(count('MATCH'))>rate(count('NEXT'))?'MATCH':'NEXT'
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
  el('labNext').hidden=true;el('labKeys').hidden=true;el('labClose').focus()
 };
 el('labKeys').hidden=false;el('labClose').onclick=()=>dlg.close();dlg.showModal();draw()
}
el('warm').onclick=()=>{if(!active)launchLab([])};
el('focusLab').onclick=()=>{if(!active)launchLab(attempts)};
