import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN'),args=['--no-sandbox'])
    for w in [360,1280]:
        p=b.new_page(viewport={'width':w,'height':880})
        p.clock.install()
        p.goto('http://127.0.0.1:8010/')
        p.set_default_timeout(3000)
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        p.click('#start')
        p.evaluate('Math.random=()=>0.15')
        for i in range(10):
            p.clock.fast_forward(180)
            answer=p.evaluate("""()=>{let c=document.querySelector('h2').innerText,s='●◆▲',k=[...s].findIndex(x=>c.includes(x));return [...document.querySelectorAll('b')].findIndex(x=>x.innerText===s[(k+Number(c.startsWith('Next')))%3])+1}""")
            if i==7:assert 'Next' in p.inner_text('h2')
            if i==9:answer=answer%3+1
            if i%2:p.keyboard.press(str(answer))
            else:p.locator('nav button').nth(answer-1).click()
        assert p.inner_text('#score')=='850 PTS'
        p.clock.fast_forward(46000)
        assert '90%' in p.inner_text('#result')
        p.click('#drill')
        p.evaluate('document.querySelectorAll("#train button")[missed[0].lanes.indexOf(missed[0].target)].click()')
        assert p.inner_text('#question')=='All caught up'
        p.click('#exit')
        p.click('#board summary')
        assert '850 pts' in p.inner_text('#ranks') and '850' in p.inner_text('#score')
        p.click('#start')
        assert p.inner_text('#score')=='0 PTS'
        p.click('#reset')
        assert p.inner_text('#best')=='BEST 850'
        p.click('#duel')
        rounds=[]
        for player in range(2):
            p.click('#start')
            frames=[]
            for i in range(16):
                p.clock.fast_forward(180)
                frames.append(p.inner_text('h2')+p.inner_text('nav'))
                p.keyboard.press('1')
            p.clock.fast_forward(46000)
            rounds.append(frames)
        assert rounds[0]==rounds[1] and 'Draw' in p.inner_text('#compare')
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        print(w,'passed')
        p.close()
