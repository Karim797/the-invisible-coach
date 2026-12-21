import os,csv
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN'),args=['--no-sandbox'])
 for w in [360,1280]:
  p=b.new_page(viewport=dict(width=w,height=860));p.clock.install();p.set_default_timeout(4500)
  p.goto('http://127.0.0.1:8010/race.html');p.click('#start');p.clock.fast_forward(1200)
  for i in range(12):
   j=p.evaluate("()=>{let q=document.querySelector('h1').innerText,s='●◆▲',n=[...s].findIndex(c=>q.includes(c));return [...document.querySelectorAll('article:first-child b')].findIndex(b=>b.textContent===s[(n+Number(q.includes('SHIFT')))%3])}")
   p.clock.fast_forward(290)
   if i==0:p.clock.fast_forward(4200)
   elif i==6:
    p.keyboard.press('asd'[(j+1)%3]);p.clock.fast_forward(110);p.keyboard.press('jkl'[j])
   elif i==3:
    for keys in ['asd','jkl']:p.keyboard.press(keys[(j+2)%3])
   else:p.keyboard.press(['asd','jkl'][i%2][j])
   p.clock.fast_forward(700)
  p.click('#inspect');p.click('#moments button:nth-child(7)')
  assert 'Miss' in p.inner_text('#revRows') and 'Hit' in p.inner_text('#revRows')
  assert p.evaluate('document.querySelector("#review").scrollWidth<=document.querySelector("#review").clientWidth')
  if w==1280 and os.getenv('PROOF'):p.screenshot(path='Review.png')
  p.keyboard.press('ArrowRight');assert 'CALL 8' in p.inner_text('#revScore')
  with p.expect_download() as f:p.click('#saveReview')
  rows=list(csv.DictReader(f.value.path().open()));assert len(rows)==12
  assert not rows[0]['winner'] and not rows[0]['left_lane']
  assert not rows[3]['winner'] and rows[3]['left_lane']
  total=[0,0]
  for row in rows:
   correct=row['correct_lane']
   winner='1' if row['left_lane']==correct else '2' if row['right_lane']==correct else ''
   assert row['winner']==winner
   if winner:total[int(winner)-1]+=1
   assert total==[int(row['left_total']),int(row['right_total'])]
  p.click('#exitReview');p.click('#start');assert not p.is_visible('#inspect')
  print(w,'race review and CSV replay passed')
