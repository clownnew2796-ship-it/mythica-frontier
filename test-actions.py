"""指でスクロールせず、見えている座標だけをタップして検証する。"""
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium')
    for w,h in [(320,568), (390,780), (430,850)]:
        p = browser.new_page(viewport={'width':w,'height':h}, is_mobile=True, has_touch=True)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        url = 'http://localhost:8081/'
        p.route(url, lambda r: r.fulfill(path='index.html',content_type='text/html; charset=utf-8'))
        p.goto(url)
        p.evaluate('openGame(Session.start(42))')

        def tap(selector):
            node = p.locator(selector).first
            assert node.evaluate("""el=>{
              const r=el.getBoundingClientRect();
              return r.top>=0 && r.bottom<=innerHeight && r.left>=0 && r.right<=innerWidth &&
                el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
            }"""), (w,selector)
            r = node.bounding_box()
            p.touchscreen.tap(r['x']+r['width']/2,r['y']+r['height']/2)
            assert p.evaluate('!scrollY && !scrollX && document.documentElement.scrollWidth<=innerWidth')
            assert not errors, errors

        tap('.primary')
        tap('.primary')
        if p.locator('#main .pages').is_visible():
            tap('#main .pages button:last-child')
        tap('.tile .infoLink')
        tap('#info > button')
        for i in range(1,5):
            tap(f'.tile:nth-child({i}) button')
        tap('.primary')
        assert p.locator('.actions button span small').count()==5
        tap('#board')
        tap('#info > button')
        for action in ['招聘','整備','研究','運営','探査']:
            tap(f'[data-kind="{action}"]')
            assert p.evaluate("$('.primary').getBoundingClientRect().bottom<=innerHeight")
            tap('.back')
        tap('[data-kind="探査"]')
        tap('.primary')
        assert p.evaluate('s.total===1 && s.order[0]==="探査"')
        tap('[data-kind="運営"]')
        tap('.choices button:first-child')
        tap('.primary')
        assert p.evaluate('s.total===2')
        print(w,h,'OK')
        p.close()
