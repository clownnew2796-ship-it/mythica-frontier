from playwright.sync_api import sync_playwright
from pathlib import Path
import sys

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium')
    for w,h in [(320,568),(390,780),(430,850)]:
        p = browser.new_page(viewport={'width':w,'height':h}, is_mobile=True, has_touch=True)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        url='http://localhost:8081/'
        p.route(url, lambda r:r.fulfill(path='index.html',content_type='text/html; charset=utf-8'))
        p.goto(url)
        p.evaluate("""openGame(Session.start(42));commitMove('setup',org,chief,s.candidates.slice(0,4))""")
        initial=p.evaluate('game.encode()')
        for view in 'ABC':
            p.locator('#config').tap()
            p.locator('.settings button').filter(has_text=view).first.tap()
            assert p.evaluate('layout')==view
            assert p.evaluate('game.encode()')==initial
            assert not errors,errors
            assert p.evaluate('document.documentElement.scrollWidth===innerWidth')
            print(w,view,p.evaluate("[$('.work').scrollHeight-$('.work').clientHeight,document.querySelector('.actions button:last-child').getBoundingClientRect().bottom]"))
            if len(sys.argv)>1 and w==390:
                p.screenshot(path=str(Path(sys.argv[1])/f'board-{view}.png'))
        p.locator('[data-kind="研究"]').tap()
        assert p.locator('.primary').is_disabled()
        assert '探査' in p.locator('.estimate').inner_text()
        assert p.evaluate('game.encode()')==initial
        p.locator('.back').tap()
        p.locator('[data-kind="探査"]').tap()
        assert p.evaluate('game.encode()')==initial
        p.locator('.primary').tap()
        assert p.evaluate('s.findings.length===1 && s.total===1')
        p.locator('.receipt').tap()
        assert '知識' in p.locator('#info').inner_text()
        assert not errors,errors
        p.locator('#info > button').tap()
        # DOM操作による25手番の進行確認。画面内座標の検証は test-actions.py。
        assert p.evaluate('''()=>{
          for(let i=0;i<100 && s.phase!=='end';i++){
            if(s.phase==='play'){
              if(!$('.actions'))throw Error('行動一覧なし');
              const a=s.total===1?'研究':'運営';
              document.querySelector('[data-kind="'+a+'"]').click();
              if(a==='研究')document.querySelector('.tile button').click();
            }else if(s.phase==='goal'){
              $('.work .item').click();continue;
            }else{
              const n=s.phase==='trim'?s.hand.length-8:s.pendingKeep;
              for(let j=0;j<n;j++)document.querySelectorAll('.tile button')[j].click();
            }
            if($('.primary').disabled)throw Error($('.estimate')?.textContent||s.phase);
            $('.primary').click();
          }
          return s.phase==='end' && s.total===25 && Session.decode(game.encode()).state.total===25
        }''')
        assert not errors,errors
        p.close()
