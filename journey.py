import os
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROME_BIN'),args=['--no-sandbox'])
 for width in [360,768,1366]:
  p=b.new_page(viewport=dict(width=width,height=600 if width==360 else 900))
  p.set_default_timeout(4500)
  p.goto('http://127.0.0.1:8010/')
  p.wait_for_timeout(350)
  if os.getenv('CAPTURE_RC12') and width==1366:p.screenshot(path='Studio.png')

  p.click('#open20')
  p.click('#solo22')
  assert not p.locator('#rival21 span').count()
  for i in range(12):
   assert 'Direction reversed' not in p.inner_text('#reader20')
   p.keyboard.press('1')
  history=[int(s) for s in p.locator('#rival21 span').all_text_contents()]
  delta=[(b-a)%3 for a,b in zip(history,history[1:])]
  assert len(history)==12 and set(delta)=={1,2} and sum(a!=b for a,b in zip(delta,delta[1:]))==1
  assert 'Direction reversed' in p.inner_text('#rule20')
  for selector in ['#title20','#count20']:
   assert p.locator(selector).evaluate('e=>{const r=e.getBoundingClientRect(), d=e.closest("dialog").getBoundingClientRect();return r.top>=d.top && r.bottom<=d.bottom}')
  assert 'You none' in p.inner_text('#streak24')
  assert 'After reversal · adaptive' in p.inner_text('#model25') and 'original' in p.inner_text('#model25')
  assert p.locator('#reader20').evaluate('d=>d.scrollWidth<=d.clientWidth')
  p.click('#turn23')
  assert 'Original model: lane' in p.inner_text('#review25')
  assert 'Recent-direction weight' in p.inner_text('#review25')
  assert p.locator('#bars20 i').count()==3
  flip=next(i for i in range(2,12) if delta[i-1]!=delta[0])
  assert 'Turn '+str(flip+1)+' ·' in p.inner_text('#reveal20')
  assert 'You '+str(history[flip:].count(1))+' /' in p.inner_text('#rule20')
  assert p.locator('#reader20').evaluate('d=>d.scrollWidth<=d.clientWidth')
  assert 'You '+str(history.count(1))+' ' in p.inner_text('#count20')
  p.click('#again20')
  assert p.is_hidden('#model25') and p.is_hidden('#review25')
  assert p.is_visible('#solo22')
  for i in range(12):p.keyboard.press('1')
  assert 'FINAL' in p.inner_text('#lock20')
  assert p.locator('#turns20 .caught').count()>=11
  assert p.evaluate("document.querySelector('#reader20').scrollWidth<=document.querySelector('#reader20').clientWidth")
  p.click('#pass21')
  assert p.is_hidden('#result20') and not p.locator('#turns20 button').count()
  p.keyboard.press('1');p.click('#begin21')
  for i in range(12):
   assert p.locator('#rival21 span').count()==i
   p.keyboard.press('1')
  assert 'You 12' in p.inner_text('#count20')
  p.click('#turns20 button:first-child')
  assert 'Turn 1 · Actual lane 1' in p.inner_text('#reveal20')
  p.click('#again20')
  for k in '123123113322':p.keyboard.press(k)
  p.click('#pass21');p.click('#begin21')
  for k in '123123123322':p.keyboard.press(k)
  assert 'You 11' in p.inner_text('#count20')
  if os.getenv('CAPTURE_RC21'):p.locator('#reader20').screenshot(path='Edge-'+str(width)+'.png')
  p.click('#again20')
  for k in '12312312':p.keyboard.press(k)
  assert p.locator('#turns20 button').count()==8
  p.click('#turns20 button:nth-child(3)')
  assert 'Turn 3' in p.inner_text('#reveal20')
  if os.getenv('CAPTURE_RC20'):p.locator('#reader20').screenshot(path='Demo20-'+str(width)+'.png')
  p.keyboard.press('Escape')
  p.clock.install()
  for mode in ['solo','duel']:
   p.click('#'+mode);p.click('#start')
   for i in range(10):
    p.clock.fast_forward(200)
    p.evaluate("n=>answer((lanes.indexOf(target)+n)%3)",int(i in [6,8]))
   p.clock.fast_forward(46000)
   if mode=='solo':
    assert p.locator('#marks button').count()==10
    assert '10 CALLS' in p.inner_text('#coach19')
    if os.getenv('CAPTURE_RC19'):p.locator('#coach19').screenshot(path='Intelligence-'+str(width)+'.png')
    weak=p.evaluate('coach19(attempts)[0].weak.i')
    p.click('#focusLab')
    assert p.evaluate("()=>{const cue=document.querySelector('#labCue').textContent;const shape=symbols.findIndex(s=>cue.includes(s));return [...document.querySelectorAll('#labKeys span')].findIndex(s=>s.textContent===symbols[(shape+Number(cue.startsWith('Next')))%3])}")==weak
    p.keyboard.press('Escape')
    assert 'Call 7 / 10' in p.inner_text('#frameInfo')
    p.click('#stepNext');assert 'Call 8 /' in p.inner_text('#frameInfo')
    p.click('#stepBack')
    assert p.locator('#laneStats button').count()==3
    for i in range(3):
     card=p.locator('#laneStats button').nth(i)
     if card.is_enabled():
      card.click()
      assert 'lane '+str(i+1)+')' in p.inner_text('#frameInfo')
    p.locator('#marks button').nth(6).click()
    frozen=p.evaluate("JSON.stringify([board,attempts,points])")
    p.click('#remix18')
    lanes_seen=[]
    for j in range(3):
     labels=p.locator('#keys18 button').all_text_contents()
     target=p.evaluate('symbols[attempts[6].target]')
     lane=next(k for k,x in enumerate(labels) if target in x)
     lanes_seen.append(lane)
     p.clock.fast_forward(220)
     p.keyboard.press(str(1+(lane+(j==1))%3))
     if j<2:p.click('#advance18')
    assert len(set(lanes_seen))==3 and '2 / 3' in p.inner_text('#title18')
    assert p.evaluate("JSON.stringify([board,attempts,points])")==frozen
    if os.getenv('CAPTURE_RC18'):p.locator('#rematch18').screenshot(path='Flagship-'+str(width)+'.png')
    p.click('#leave18')
    if os.getenv('CAPTURE_RC13'):p.locator('#filmstrip').screenshot(path='Feature-'+str(width)+'.png')
    if os.getenv("CAPTURE_RC12"):p.locator('#filmstrip').screenshot(path='Replay12-'+str(width)+'.png')
   else:assert p.locator('#marks button').count()==0 and not p.is_visible('#filmstrip')
  assert not p.is_visible('#versus')
  p.click('#start')
  for i in range(8):
   p.clock.fast_forward(200)
   p.evaluate("n=>answer((lanes.indexOf(target)+n)%3)",int(i in [1,5]))
  p.clock.fast_forward(46000)
  assert '3 different outcomes in 8 shared calls' in p.inner_text('#duelLead')
  assert 'P1 2 / P2 0' in p.inner_text('#duelStats')
  p.locator('#duelChoice button').last.click()
  assert 'Call 7' in p.inner_text('#matchDetail')
  if os.getenv('CAPTURE_RC14'):p.locator('#versus').screenshot(path='Focus-'+str(width)+'.png')
  p.click('#reset');assert not p.is_visible('#versus')
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  p.evaluate("document.querySelector('#board').open=true")
  import csv
  with p.expect_download() as out:p.click('#csv17')
  rows=list(csv.DictReader(out.value.path().read_text().splitlines()))
  assert 1<=len(rows)<=5 and len(rows)==p.locator('#ranks li').count()
  for i,r in enumerate(rows):
   assert int(r['rank'])==i+1 and r['points']+' pts' in p.locator('#ranks li').nth(i).inner_text()
  if os.getenv('CAPTURE_RC17'):p.locator('#board').screenshot(path='Display-'+str(width)+'.png')
  p.once('dialog',lambda d:d.accept())
  p.click('#clear')
  assert p.is_disabled('#csv17')
  p.evaluate("""localStorage.setItem('coach-board-v1',JSON.stringify({serial:1,rows:[{id:1,points:-50,mode:'Solo',accuracy:0}]}))""")
  p.reload()
  assert '-50 pts' in p.text_content('#ranks')
  print(width,'journey passed')
  p.close()
