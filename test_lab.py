import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN'),args=['--no-sandbox'])
 for w in [360,1280]:
  p=b.new_page(viewport=dict(width=w,height=820));p.set_default_timeout(4000)
  p.clock.install();p.goto('http://127.0.0.1:8010')
  p.click('#warm')
  prior=[]
  for i in range(12):
   assert p.evaluate("document.querySelector('#lab').scrollWidth<=document.querySelector('#lab').clientWidth")
   cue=p.inner_text('#labCue');sy='●◆▲'
   sig=next(j for j,s in enumerate(sy) if s in cue)
   k=p.locator('#labKeys span').all_text_contents().index(sy[(sig+1)%3])
   if i<6:prior.append((cue,k))
   else:assert prior[i-6]==(cue,(k-1)%3)
   assert p.is_hidden('#review16')
   j=p.locator('#labKeys span').all_text_contents().index(sy[sig]) if i==0 else (k+(i==1))%3
   p.keyboard.press(str(j+1))
   assert p.inner_text('#goal16').endswith(str(k+1)) and p.inner_text('#pick16').endswith(str(j+1))
   if i==0:
    assert 'matched the cue' in p.inner_text('#labNote')
    if os.getenv('CAPTURE_RC16'):p.locator('#lab').screenshot(path='Spotlight-'+str(w)+'.png',animations='disabled')
   if i==0 and w==1280 and os.getenv('PROOF'):p.screenshot(path='Coach.png')
   p.click('#labNext')
  assert '4/6' in p.inner_text('#labCue') and '6/6' in p.inner_text('#labCue')
  assert p.evaluate("localStorage.getItem('coach-board-v1')===null")
  p.click('#labClose');p.click('#start');p.clock.fast_forward(180)
  p.keyboard.press(str((p.evaluate('lanes.indexOf(target)')+1)%3+1))
  p.clock.fast_forward(46000);p.click('#focusLab')
  assert 'MATCH' in p.inner_text('#labWhy')
  p.keyboard.press('1')
  assert p.is_visible('#review16') and ' = ' in p.inner_text('#labNote')
  p.keyboard.press('Escape')
  print(w,'lab remap, unranked, adaptive rule passed')
