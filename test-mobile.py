from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 for w in [320,390,430]:
  p=b.new_page(viewport={'width':w,'height':780},is_mobile=True,has_touch=True)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('dialog',lambda d:d.accept())
  p.route('http://localhost:8081/',lambda r:r.fulfill(path='index.html',content_type='text/html; charset=utf-8'))
  p.goto('http://localhost:8081/')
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
  before=p.evaluate('s')
  p.evaluate('localStorage.setItem(Session.key, "{")')
  tap('再開')
  assert '再開できません' in p.locator('#saveMessage').inner_text()
  assert p.evaluate('s')==before and not errors
  print(w,'OK')
