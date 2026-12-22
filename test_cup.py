import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN'),args=['--no-sandbox'])
 for w in [360,1280]:
  ctx=b.new_context(viewport={'width':w,'height':850})
  p=ctx.new_page();p.clock.install()
  p.set_default_timeout(4500)
  p.goto('http://127.0.0.1:8010/race.html?cup')
  with ctx.expect_page() as opened:p.click('#screen')
  wall=opened.value;wall.set_default_timeout(4500)
  wall.wait_for_selector('body:not(.lost)')
  for r in range(4):
   p.click('#start');p.clock.fast_forward(1200)
   if r==2:
    p.evaluate("Object.defineProperty(document,'hidden',{get:()=>window.offscreen});window.offscreen=true;document.dispatchEvent(new Event('visibilitychange'))")
    p.clock.fast_forward(60000)
    assert 'Semi 2' in p.inner_text('#resetInfo15') and '3 and 4' in p.inner_text('#resetInfo15')
    assert p.evaluate("winners.join(',')")=='1'
    p.evaluate("window.offscreen=false");p.click('#start');p.clock.fast_forward(1200)
   for i in range(12):
    j=p.evaluate("""()=>{const q=document.querySelector('h1').innerText,s='●◆▲',n=[...s].findIndex(c=>q.includes(c));return [...document.querySelectorAll('article:first-child b')].findIndex(b=>b.textContent===s[(n+Number(q.includes('SHIFT')))%3])}""")
    assert j>=0
    side=[i%2,0,1,1][r]
    p.keyboard.press(['asd','jkl'][side][j])
    p.clock.fast_forward(700)
   assert p.inner_text('#cue')==['Draw','Player 1 advances','Player 4 advances','Player 4 wins the cup'][r]
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  wall.wait_for_function("document.querySelector('h1').textContent==='Player 4 wins the cup'")
  assert wall.locator('article span').all_inner_texts()==['PLAYER 1','PLAYER 4']
  if os.getenv('PROOF'):
   p.screenshot(path=f'/tmp/cup{w}.png');wall.screenshot(path=f'/tmp/screen{w}.png')
  p.click('#start')
  assert p.inner_text('#round')=='BOOTH CUP · SEMI 1'
  ctx.close()
  print('Tie replay, finals, crowd screen and new cup passed',w)
