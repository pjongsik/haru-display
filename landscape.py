from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlparse,unquote
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page(viewport={'width':390,'height':844})
 p.set_default_timeout(3500)
 def route(r):
  path=unquote(urlparse(r.request.url).path).lstrip('/') or 'index.html'
  if r.request.url.startswith('http://localhost/'):r.fulfill(path=Path('dist')/path)
  else:r.fulfill(json={'current':{'temperature_2m':4,'weather_code':0,'is_day':0}})
 p.route('**/*',route)
 p.on('pageerror',lambda err:print(err))
 p.goto('http://localhost/')
 def shot(n):
  p.wait_for_timeout(650)
  p.screenshot(path=n+'.png')
 def click(t):p.get_by_text(t,exact=True).first.click()

 import json
 p.get_by_label('명언 추가').wait_for()
 q=max(json.loads(Path('quotes.json').read_text(encoding='utf8')),key=lambda a:len(a['text']))
 p.set_viewport_size({'width':568,'height':320})
 def show(q):
  p.evaluate('''q=>{const state=JSON.parse(localStorage.getItem("haru-v1"));state.quotes[0]=q;state.delay=0;localStorage.setItem("haru-v1",JSON.stringify(state))}''',q)
  p.reload()
  p.get_by_text(q['by'],exact=False).wait_for()
  p.evaluate('document.fonts.ready')
  p.wait_for_timeout(420)
 show(q)

 def check(q):
  return p.get_by_text(q['by'],exact=False).evaluate("""el=>{let a=[];while(el){if(el.scrollHeight>el.clientHeight+1)a.push([el.clientHeight,el.scrollHeight]);el=el.parentElement}return a}""")
 for item in [q,{'text':'가나다라마바 사아자차카타파하 '*15,'by':'나의 노트'}, {'text':'첫 번째 줄\n두 번째 줄\n세 번째 줄\n네 번째 줄','by':'출처'}]:
  item['text']=item['text'].strip()
  show(item)
  for w,h in [(844,390),(568,320),(480,270),(915,412),(320,568)]:
   p.set_viewport_size({'width':w,'height':h})
   p.wait_for_timeout(350)
   assert not check(item),(w,h,len(item['text']),check(item))
   if w==568: p.screenshot(path='landscape'+str(len(item['text']))+'.png')
 import base64
 image="data:image/png;base64,"+base64.b64encode(Path('icon.png').read_bytes()).decode()
 p.evaluate("""url=>{let state=JSON.parse(localStorage.getItem('haru-v1')); Object.assign(state.theme,{mode:'photo',photo:url,tint:0});localStorage.setItem('haru-v1',JSON.stringify(state))}""",image)
 for item in [q,{'text':'가나다라마바사아자차'*24,'by':'출처표시'*15}]:
  show(item)
  for w,h in [(480,270),(568,320),(844,390)]:
   p.set_viewport_size({'width':w,'height':h})
   p.wait_for_timeout(500)
   assert not check(item),(w,h,check(item))
   if w==568 and item==q: shot('landscape-photo')
 b.close()
