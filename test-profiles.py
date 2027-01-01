"""Check all starting options against live engine data, including the smallest phone."""
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium')
    p = browser.new_page(viewport={'width':320,'height':568},is_mobile=True,has_touch=True)
    url='http://localhost:8081/'
    p.route(url, lambda r:r.fulfill(path='index.html',content_type='text/html; charset=utf-8'))
    p.goto(url)
    pairs=p.evaluate("""()=>{
      const seen=new Set();
      for(let seed=0;seed<200 && seen.size<MF.chiefs.length*MF.orgs.length;seed++){
        const initial=MF.create(seed);
        for(const o of initial.orgOptions)for(const c of initial.chiefOptions){
          const key=o+'-'+c;
          if(seen.has(key))continue;
          openGame(Session.start(seed));
          for(const [step,id,data] of [[0,o,MF.orgs],[1,c,MF.chiefs]]){
            const options=step?s.chiefOptions:s.orgOptions;
            document.querySelectorAll('.profiles')[step].children[options.indexOf(id)].click();
            const current=$('.profiles:not([hidden]) .selected');
            if(!current.innerText.includes(data[id].desc)||!current.querySelector('svg'))throw Error(key);
            if($('.work').scrollHeight>$('.work').clientHeight+1||document.documentElement.scrollWidth>innerWidth)throw Error('overflow '+key+' step '+step);
            $('.primary').click();
          }
          commitMove('setup',org,chief,s.candidates.slice(0,4));
          if(s.org!==o||s.chief!==c||s.g!==MF.orgs[o].g||s.k!==MF.orgs[o].k)throw Error(key);
          openBoard();
          if(!$('#info').innerText.includes(MF.chiefs[c].name))throw Error(key);
          $('#info').close();
          seen.add(key);
        }
      }
      return [seen.size,MF.chiefs.length*MF.orgs.length]
    }""")
    assert pairs[0]==pairs[1],pairs
    print('pairs', pairs)
