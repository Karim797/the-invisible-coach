import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN'),args=['--no-sandbox'])
 for width in [360,1280]:
  p=b.new_page(viewport=dict(width=width,height=860));p.clock.install();p.set_default_timeout(4500)
  p.add_init_script("""window.inactive=false;Object.defineProperty(document,'hidden',{get:()=>window.inactive});
  try{localStorage.setItem('arenaBest','Infinity');localStorage.setItem('coach-board-v1','not json')}catch{}""")
  p.goto('http://127.0.0.1:8010/')
  assert p.inner_text('#best')=='BEST 0'
  def burst():
   p.clock.fast_forward(200)
   p.evaluate("""()=>{for(let j=0;j<20;j++)document.querySelectorAll('nav button')[lanes.indexOf(target)].click()}""")
   assert p.inner_text('#score')=='100 PTS'
  def hide():
   p.evaluate("window.inactive=true;document.dispatchEvent(new Event('visibilitychange'));window.inactive=false")
   p.clock.fast_forward(50000)
   assert 'interrupted' in p.inner_text('#tag').lower() and p.is_visible('#start')
  p.click('#start');burst();hide()
  assert p.inner_text('#best')=='BEST 0'
  p.click('#duel');p.click('#start');burst();p.clock.fast_forward(46000)
  p.click('#start');burst();hide()
  if width==1280 and os.getenv('PROOF'):p.screenshot(path='FairPlay.png')
  assert 'P1' in p.inner_text('#compare') and p.locator('#ranks li').count()==1
  p.click('#start');burst();p.clock.fast_forward(46000)
  assert 'Draw' in p.inner_text('#compare') and p.locator('#ranks li').count()==2
  print(width,'corrupt scores, input bursts, simulated visibility loss and P2 retry passed')
