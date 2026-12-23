import os,re
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROME_BIN'),args=['--no-sandbox'])
 for width,height in [(360,600),(768,900),(1366,900)]:
  p=b.new_page(viewport=dict(width=width,height=height))
  p.goto('http://127.0.0.1:8010/')
  p.click('#open20')
  for key in '123123123123':p.keyboard.press(key)
  score=p.inner_text('#count20');p.click('#rewrite26 summary')
  assert p.locator('#editTrace26 div').count()==12
  assert re.search(r'\d+/12 actual escapes → \d+/12 hypothetical',p.inner_text('#editScore26'))
  assert p.inner_text('#editScore26').startswith(score.split()[0]+'/12 actual')
  p.select_option('#editTurn26','0');p.select_option('#editLane26','1')
  assert p.locator('#editTrace26 [data-edited="true"]').count()==1
  assert p.locator('#editTrace26 [data-edited="true"]').get_attribute('data-turn')=='1'
  assert score==p.inner_text('#count20')
  p.click('#bestEdit26');assert score==p.inner_text('#count20')
  assert p.locator('#reader20').evaluate('d=>d.scrollWidth<=d.clientWidth')
  p.click('#train28')
  assert p.is_hidden('#rewrite26') and p.is_hidden('#solo22')
  for key in '123123123123':p.keyboard.press(key)
  assert p.locator('#trace28 [data-hit=yes]').count()>=11
  assert p.is_hidden('#train28') and p.locator('#turns20 button').count()==12
  p.click('#again20');assert p.is_hidden('#rewrite26') and p.is_hidden('#shadow28')
  p.select_option('#speed27','900')
  p.click('#scan27')
  p.wait_for_selector('#lanes20 button:nth-child(2).scanning27')
  p.keyboard.down('Space');p.keyboard.down('Space');p.keyboard.up('Space')
  assert p.locator('#turns20 button').count()==1
  assert 'You 2' in p.inner_text('#reveal20')
  p.click('#scan27');assert p.is_hidden('#pick27')
  p.click('#scan27')
  for _ in range(11):p.keyboard.press('Space')
  assert p.is_hidden('#access27') and p.locator('#turns20 button').count()==12
  assert not p.locator('.scanning27').count()
  p.click('#again20');p.click('#scan27');p.keyboard.press('Escape')
  p.wait_for_selector('#reader20',state='hidden')
  p.click('#open20');assert p.is_hidden('#pick27')
  assert p.locator('#turns20 button').count()==0
  print(width,'counterfactual replay and score isolation passed')
  p.close()
