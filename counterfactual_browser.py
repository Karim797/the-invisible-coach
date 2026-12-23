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
  p.click('#again20');assert p.is_hidden('#rewrite26')
  print(width,'counterfactual replay and score isolation passed')
  p.close()
