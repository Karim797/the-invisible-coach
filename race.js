const by=id=>document.getElementById(id),players=[...document.querySelectorAll('article')],letters=['ASD','JKL'],symbols=['●','◆','▲'],names=['Circle','Diamond','Triangle'];
let scores,board,round,locked,choice,times,open=false,started,timer,between;
function setKeys(i,disabled){players[i].querySelectorAll('button').forEach(b=>b.disabled=disabled)}
players.forEach((panel,i)=>{
 [...letters[i]].forEach((letter,j)=>{
 const key=document.createElement('button');key.disabled=true;
 key.innerHTML='<b>'+symbols[j]+'</b>'+letter;
 key.addEventListener('pointerdown',e=>{if(e.button===0){e.preventDefault();hit(i,j)}});
 key.onclick=e=>{if(e.detail===0)hit(i,j)};
 panel.querySelector('nav').append(key)
 })
})
document.addEventListener('keydown',e=>{
 if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;
 const n='ASDJKL'.indexOf(/^Key[ASDJKL]$/.test(e.code)?e.code.slice(3):e.key.toUpperCase());
 if(n>=0&&e.key.length===1)hit(Math.floor(n/3),n%3)
})
function retireMatch(){
 if(!by('start').hidden)return;
 clearTimeout(between);clearInterval(timer);open=false;
 clearReview();scores=[0,0];times=[[],[]];round=0;
 players.forEach((panel,i)=>{setKeys(i,true);panel.querySelector('strong').textContent='0';panel.querySelector('p').textContent='Waiting for restart'});
 by('trail').textContent='';by('summary').textContent='';document.querySelector('progress').value=0;
 by('cue').textContent='Match interrupted';by('status').textContent='No result recorded';
 by('interrupted15').hidden=false;
 by('resetInfo15').textContent='This tab was hidden. The unfinished match was discarded.'+(cup?' Completed matches are safe. Replay '+rounds[winners.length]+' with players '+seats.join(' and ')+'.':' Restart when both players are ready.');
 by('start').hidden=false;by('start').textContent='Restart match';publish()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)retireMatch()});
function hit(i,j){
 if(document.hidden)return retireMatch();
 if(!open||locked[i])return;
 const ms=performance.now()-started;
 if(ms>=4000)return settle(-1);
 currentInputs[i]={j,ms:Math.round(ms)};
 if(j===choice){times[i].push(Math.round(ms));return settle(i)}
 locked[i]=true;setKeys(i,true);players[i].querySelector('p').textContent='Miss · wait for next cue';
 if(locked.every(Boolean))settle(-1)
}
function settle(winner){
 if(!open)return;
 open=false;clearInterval(timer);
 for(let i=0;i<2;i++)setKeys(i,true);
 if(winner>=0){scores[winner]++;players[winner].querySelector('strong').textContent=scores[winner]}
 logCall(winner);
 by('trail').textContent+=winner<0?'·':String(seats[winner]);
 by('status').textContent=(winner<0?'No point':'Player '+seats[winner]+' scores')+'   /   Lane '+(choice+1);
 round++;
 if(round===12){
 by('cue').textContent=scores[0]===scores[1]?'Draw':'Player '+(scores[0]>scores[1]?1:2)+' wins';
 by('summary').textContent=times.map((v,i)=>'P'+seats[i]+'  '+(v.length?Math.round(v.reduce((a,b)=>a+b,0)/v.length)+' ms average on wins':'no wins')).join('   •   ');
 by('start').hidden=false;by('start').textContent='Rematch';finishMatch();publish();return
 }
 publish();between=setTimeout(deal,650)
}
function deal(){
 const row=board.slice(round*5,round*5+5).split('').map(Number);
 const lanes=row.slice(0,3),shift=row[4];
 choice=lanes.indexOf((row[3]+shift)%3);
 by('cue').textContent=(shift?'SHIFT after ':'MATCH ')+symbols[row[3]]+' '+names[row[3]];
 by('status').textContent='CALL '+(round+1)+' / 12';
 currentInputs=[null,null];locked=[false,false];
 players.forEach((panel,i)=>{
 panel.querySelector('p').textContent=letters[i].split('').join(' / ');
 panel.querySelectorAll('b').forEach((b,j)=>{b.textContent=symbols[lanes[j]];b.parentElement.setAttribute('aria-label','Player '+seats[i]+' '+names[lanes[j]]+' '+letters[i][j])});
 setKeys(i,false)
 });
 publish();started=performance.now();open=true;
 const bar=document.querySelector('progress');bar.value=4000;
 timer=setInterval(()=>{bar.value=Math.max(0,4000-performance.now()+started);if(!bar.value)settle(-1)},40)
}
by('start').onclick=()=>{
 if(by('start').hidden)return;
 if(document.hidden)return;
 by('interrupted15').hidden=true;
 clearReview();nextMatch();by('start').hidden=true;scores=[0,0];times=[[],[]];round=0;
 board=DUELS[Math.floor(Math.random()*DUELS.length)];
 players.forEach((panel,i)=>{panel.querySelector('strong').textContent=0;panel.querySelector('p').textContent=letters[i].split('').join(' / ')});
 by('summary').textContent=by('trail').textContent='';by('cue').textContent='Get ready';by('status').textContent='Watch the centre';
 publish();between=setTimeout(deal,1100)
}
