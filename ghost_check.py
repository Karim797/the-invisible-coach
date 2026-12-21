from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN'),args=['--no-sandbox'])
 for w in [360,1280]:
  p=b.new_page(viewport={'width':w,'height':850})
  p.clock.install()
  p.set_default_timeout(4000)
  p.goto('http://127.0.0.1:8010/')
  p.click('#ghost')
  seen=[]
  for run in range(2):
   p.click('#start')
   for i in range(6):
    p.clock.fast_forward(610 if run==0 else 260)
    sig=p.inner_text('#cue')+p.inner_text('nav')
    if run==0:seen.append(sig)
    else:assert seen[i]==sig
    lane=p.evaluate('answer')
    p.keyboard.press(str((lane+int(not run and i==0))%3+1))
    if i<5:p.clock.fast_forward(570)
  assert 'You win' in p.inner_text('#cue')
  assert p.locator('#details tr').count()==7
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  p.click('#start');p.clock.fast_forward(3200)
  assert 'Miss' in p.inner_text('#hint')
  print('Ghost replay and timeouts',w,'pass')
