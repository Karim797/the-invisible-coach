from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN'),args=['--no-sandbox'])
 for w in (360,1280):
  p=b.new_page(viewport={'width':w,'height':900},has_touch=True)
  p.set_default_timeout(3000)
  p.clock.install()
  p.goto('http://127.0.0.1:8010/race.html')
  p.click('#start');p.clock.fast_forward(1200)
  for i in range(12):
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
   j=p.evaluate("()=>{let q=document.querySelector('h1').innerText,sy='●◆▲',n=[...sy].findIndex(c=>q.includes(c));return [...document.querySelectorAll('article:first-child b')].findIndex(b=>b.textContent===sy[(n+Number(q.includes('SHIFT')))%3])}")
   assert j>=0
   p.keyboard.press('asd'[(j+1)%3]);p.keyboard.press('asd'[j])
   assert p.inner_text('article:first-child strong')=='0'
   if w==360:p.locator('article:last-child button').nth(j).tap()
   else:p.keyboard.press('jkl'[j])
   p.clock.fast_forward(700)
  assert 'Player 2 wins'==p.inner_text('#cue')
  p.click('#start');p.clock.fast_forward(1300);p.clock.fast_forward(4200)
  assert 'No point' in p.inner_text('#status')
  p.evaluate("Object.defineProperty(document,'hidden',{get:()=>window.offscreen});window.offscreen=true;document.dispatchEvent(new Event('visibilitychange'))")
  p.clock.fast_forward(60000)
  assert p.is_visible('#interrupted15') and p.inner_text('#trail')==''
  if os.getenv('CAPTURE_RC15'):p.locator('#interrupted15').screenshot(path='Final-'+str(w)+'.png')
  p.evaluate("window.offscreen=false");p.click('#start');p.clock.fast_forward(1200)
  assert 'CALL 1 / 12' in p.inner_text('#status')
  print(w,'race and interrupted replay passed');p.close()
