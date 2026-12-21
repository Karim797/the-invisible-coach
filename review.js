// Record only the current match, in memory. Missing input is not a miss.
let logRows=[],currentInputs=[],reviewIndex=0;
function clearReview(){
 logRows=[];currentInputs=[];reviewIndex=0;
 by('inspect').hidden=true;by('moments').replaceChildren();by('review').close()
}
function logCall(winner){
 const entry={
  cue:by('cue').textContent,lanes:[...players[0].querySelectorAll('b')].map(e=>e.textContent),
  target:choice,seats:[...seats],winner,score:[...scores],inputs:currentInputs
 };
 logRows.push(entry);
 if(logRows.length===12)by('inspect').hidden=false
}
function inspectCall(i){
 const r=logRows[i];if(!r)return;
 reviewIndex=i;
 by('revCue').textContent=r.cue;
 by('revScore').textContent='CALL '+(i+1)+' / 12   ·   P'+r.seats[0]+'  '+r.score.join(' – ')+'  P'+r.seats[1];
 by('revAnswer').textContent='Correct lane '+(r.target+1)+'  ·  '+r.lanes[r.target]+'     /     '+(r.winner<0?'No point':'Player '+r.seats[r.winner]+' scores');
 by('revRows').replaceChildren();
 r.seats.forEach((seat,j)=>{
  const row=document.createElement('div'),input=r.inputs[j],title=document.createElement('p');
  title.textContent='P'+seat+'   ·   '+(input?(input.j===r.target?'Hit':'Miss')+' at '+input.ms+' ms':r.winner<0?'No input before timeout':'No input before point');
  row.append(title);
  r.lanes.forEach((shape,k)=>{
   const cell=document.createElement('span');
   cell.textContent=shape+(input?.j===k?'  '+(k===r.target?'✓':'×'):'');
   cell.className=k===r.target?'target':input?.j===k?'error':'';
   row.append(cell)
  });
  by('revRows').append(row)
 });
 [...by('moments').children].forEach((e,k)=>e.setAttribute('aria-pressed',k===i))
}
by('inspect').onclick=()=>{
 if(logRows.length!==12)return;
 const moments=by('moments');moments.replaceChildren();
 logRows.forEach((r,i)=>{
  const key=document.createElement('button');key.textContent=i+1;
  key.setAttribute('aria-label','Call '+(i+1)+', '+(r.winner<0?'no point':'player '+r.seats[r.winner]+' scores'));
  key.className=['left','right'][r.winner]||'neither';
  key.onclick=()=>inspectCall(i);moments.append(key)
 });
 const firstMiss=logRows.findIndex(r=>r.inputs.some(t=>t&&t.j!==r.target));
 inspectCall(firstMiss<0?11:firstMiss);
 by('review').showModal()
};
by('review').onkeydown=e=>{
 if(['ArrowRight','ArrowLeft'].includes(e.key)){
  e.preventDefault();inspectCall((reviewIndex+(e.key==='ArrowRight'?1:11))%12);by('moments').children[reviewIndex].focus()
 }
};
by('exitReview').onclick=()=>by('review').close();
by('saveReview').onclick=()=>{
 const lines=['cue,rule,shown,lane1,lane2,lane3,correct_lane,left_player,left_lane,left_ms,right_player,right_lane,right_ms,winner,left_total,right_total'];
 logRows.forEach((r,i)=>{
  const pair=j=>[r.seats[j],r.inputs[j]?r.inputs[j].j+1:'',r.inputs[j]?.ms??''];
  lines.push([i+1,r.cue.split(' ')[0],r.cue.split(' ').at(-1),...r.lanes.map(s=>names[symbols.indexOf(s)]),r.target+1,...pair(0),...pair(1),r.seats[r.winner]??'',...r.score].join(','))
 });
 const a=document.createElement('a');a.download='race-review.csv';a.href=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/csv'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2500)
};
