from playwright.sync_api import sync_playwright
import argparse
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument('--pages', action='store_true', help='公開版と index.html を照合して実際のURLで試験')
live = parser.parse_args().pages
url = 'https://clownnew2796-ship-it.github.io/mythica-frontier/' if live else 'http://localhost:8081/'

with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 for w in [320,390,430]:
  p=b.new_page(viewport={'width':w,'height':780},is_mobile=True,has_touch=True)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('dialog',lambda d:d.accept())
  if not live:
   p.route(url,lambda r:r.fulfill(path='index.html',content_type='text/html; charset=utf-8'))
  response=p.goto(url,timeout=15000)
  assert response and response.ok and p.url==url, p.url
  if live:
   assert response.body()==Path('index.html').read_bytes(), '公開版と index.html が一致しません'
  def check():
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
  def tap(t):
   p.get_by_text(t,exact=True).first.tap(timeout=2500)
   check()
  check()
  for i in range(4):p.locator('#main .cards').last.locator('button').nth(i).tap()
  tap('研究院を開設する')
  before=p.evaluate('s')
  p.locator('.actions button').filter(has_text='運営').tap(timeout=2000)
  tap('市場獲得 −1 G')
  p.locator('#main .cards button').last.tap()
  assert p.evaluate('selected.length')==1
  p.locator('.choices button').nth(1).tap()
  assert p.evaluate('selected.length')==0
  assert p.evaluate('s')==before
  tap('運営を実行')
  state=p.evaluate('s')
  assert state['phase']=='opdraw'
  tap('途中セーブ')
  p.reload()
  tap('再開')
  assert p.evaluate('s')==state
  for i in range(state['pendingKeep']):p.locator('#main .cards button').nth(i).tap()
  tap('獲得する')
  assert p.evaluate('s.phase')=='play'
  # 前回の保存（補充中）と現在（獲得後）の双方を比較する。
  saved=p.evaluate('localStorage.getItem(Session.key)')
  assert p.evaluate('game.encode()')!=saved
  p.locator('.actions button').filter(has_text='運営').tap()
  tap('市場獲得 −1 G')
  p.locator('#main .cards button').last.tap()
  def current():
   return p.evaluate('[s, game.encode(), action, mode, selected, document.querySelector("#main").innerHTML]')
  playing=current()
  for method,reason in [('setItem','QuotaExceededError'),('getItem','SecurityError')]:
   p.evaluate('''([method,reason])=>{
     window.originalMethod=Storage.prototype[method];
     window.failedCalls=0;
     Storage.prototype[method]=function(){
       window.failedCalls++;
       throw new DOMException('test',reason);
     };
   }''',[method,reason])
   try:
    tap('途中セーブ')
    assert p.evaluate('window.failedCalls')==1
    assert '保存できません' in p.locator('#saveMessage').inner_text()
    assert current()==playing
    if method=='getItem':
     tap('再開')
     assert 'アクセスできません' in p.locator('#saveMessage').inner_text()
     assert current()==playing
   finally:
    p.evaluate('method=>{Storage.prototype[method]=window.originalMethod}',method)
   assert p.evaluate('localStorage.getItem(Session.key)')==saved
  p.reload()
  tap('再開')
  assert p.evaluate('s')==state
  before=p.evaluate('s')
  p.evaluate('localStorage.setItem(Session.key, "{")')
  tap('再開')
  assert '再開できません' in p.locator('#saveMessage').inner_text()
  assert p.evaluate('s')==before and not errors
  # 旧 /1 をブラウザから読み込み、再保存で /2 に移行する。
  legacy={'version':'V0.4.19R18-M1/1','seed':42,'moves':[
   ['setup',2,0,['p5','p10','f5','p14']],['act','運営',{'mode':'draw'}]]}
  p.evaluate('data=>localStorage.setItem(Session.key,JSON.stringify(data))',legacy)
  tap('再開')
  old=p.evaluate('s')
  assert old['candidates']==['p9','f7','p16'] and old['rngState']==1168486510
  tap('途中セーブ')
  assert p.evaluate('JSON.parse(localStorage.getItem(Session.key)).version')=='V0.4.19R18-M1/2'
  p.reload()
  tap('再開')
  assert p.evaluate('s')==old and not errors,errors
  print(w,'OK: touch, save, resume, quota, security, corruption, legacy migration')
  p.close()
