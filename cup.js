// Four numbered seats. Each tab owns a distinct optional audience feed.
const cup=new URLSearchParams(location.search).has('cup');
const rounds=['Semi 1','Semi 2','Final','Champion'];
let winners=[],seats=[1,2],historyLines=[],feed;
if('BroadcastChannel' in window){
 const id=Array.from(crypto.getRandomValues(new Uint32Array(3))).join('-');
 feed=new BroadcastChannel('booth-'+id);
 by('screen').href='screen.html#'+id;
 feed.onmessage=e=>{if(e.data==='ready')publish()};
 setInterval(publish,1000)
}else by('screen').hidden=true;
function publish(){
 if(!feed)return;
 feed.postMessage({round:by('round').textContent,seats,points:players.map(a=>a.querySelector('strong').textContent),
  caption:by('cue').textContent,detail:by('status').textContent,results:historyLines.join('   /   ')})
}
function resetCup(){
 winners=[];historyLines=[];seats=[1,2];
 by('cupLink').href='race.html';by('cupLink').textContent='Single race';
 by('cupInfo').hidden=false;
 by('start').textContent='Start semi 1';
 by('cue').textContent='Four players. One cup.';
 by('cupInfo').textContent='1 vs 2   /   3 vs 4   /   Winners meet in the final';
 labelSeats()
}
function labelSeats(){
 by('round').textContent=cup?'BOOTH CUP · '+rounds[winners.length].toUpperCase():'LIVE RACE';
 players.forEach((a,i)=>a.querySelector('span').textContent='PLAYER '+seats[i]);
}
function nextMatch(){
 if(!cup)return;
 if(winners.length===3)resetCup();
 seats=[[1,2],[3,4],winners.slice(0,2)][winners.length];
 labelSeats()
}
function finishMatch(){
 if(!cup)return;
 if(scores[0]===scores[1]){
  by('status').textContent='Tie · replay this match to advance';
  by('start').textContent='Replay '+rounds[winners.length];return
 }
 const winner=seats[Number(scores[1]>scores[0])];
 historyLines.push('P'+seats[0]+'  '+scores.join('–')+'  P'+seats[1]);
 winners.push(winner);
 by('cupInfo').textContent=historyLines.join('   /   ');
 if(winners.length===3){
  by('round').textContent='BOOTH CUP · CHAMPION';
  by('cue').textContent='Player '+winner+' wins the cup';
  by('status').textContent='Three matches complete';
  by('start').textContent='New cup'
 }else{
  by('cue').textContent='Player '+winner+' advances';
  by('status').textContent=winners.length===1?'Next up · players 3 and 4':'Final · players '+winners.join(' and ');
  by('start').textContent='Start '+rounds[winners.length]
 }
}
if(cup)resetCup();
publish();
