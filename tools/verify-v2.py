"""Repeatable V2 browser checks and real rendered recordings. QA stays untracked."""
import sys,os,json,time,subprocess
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'.qa-deps'))
os.environ['PLAYWRIGHT_BROWSERS_PATH']=str(root/'.qa-deps/browsers')
from playwright.sync_api import sync_playwright
out=root/'.qa';out.mkdir(exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*_):pass
def go(page,selector,offset=0):
 page.locator(selector).evaluate('(el,o)=>scrollTo({top:el.getBoundingClientRect().top+scrollY+o-80,behavior:"instant"})',offset)
 page.wait_for_timeout(100)
def checks(browser,base):
 results=[]
 for lang in ['pt-BR','en','es','zh-CN']:
  for width,height in ([(360,800),(390,844),(412,915),(768,1024),(1440,900),(1920,1080)] if lang=='pt-BR' else [(390,844),(1440,900)]):
   ctx=browser.new_context(viewport={'width':width,'height':height},locale=lang)
   page=ctx.new_page();errors=[]
   page.on('pageerror',lambda e:errors.append(str(e)))
   page.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
   response=page.goto(base+('' if lang=='pt-BR' else lang+'/')+'?lang='+lang,wait_until='networkidle')
   assert response.ok
   assert page.locator('h1').count()==1
   assert page.locator('main>section').count()==8
   assert page.locator('[data-apk-button]').is_disabled()
   initial=page.evaluate('({bytes:performance.getEntriesByType("resource").reduce((n,r)=>n+r.encodedBodySize,0),images:document.images.length})')
   # Decode below-fold assets only for QA; production loading remains lazy.
   page.evaluate('Promise.all([...document.images].filter(i=>i.hasAttribute("src")).map(i=>{i.loading="eager";return i.decode()}))')
   assert not page.evaluate('document.documentElement.scrollWidth>innerWidth'),(lang,width,'horizontal overflow')
   assert not page.evaluate('[...document.querySelectorAll("h2")].some(e=>e.scrollWidth>e.clientWidth+2)'),(lang,width,'heading overflow')
   go(page,'#operation',height*.3)
   progress=float(page.locator('#operation').evaluate('e=>getComputedStyle(e).getPropertyValue("--p")'))
   assert progress>0,(lang,width,'scroll animation inactive')
   page.locator('.menu-toggle').click();assert page.locator('#chapter-menu').is_visible()
   page.locator('#chapter-menu a[href="#modes"]').click();assert not page.locator('#chapter-menu').is_visible()
   for mode in [1,2,0]:
    page.locator(f'[data-mode="{mode}"]').click()
    assert page.locator('.mode-panel:visible').count()==1
    assert page.locator(f'#mode-panel-{mode}').is_visible()
   page.locator('[data-mode="0"]').press('ArrowRight')
   assert page.locator('[data-mode="1"]').get_attribute('aria-selected')=='true'
   page.locator('#mode-panel-1 [data-full]').click()
   assert page.locator('#viewer').is_visible()
   page.keyboard.press('Escape');assert not page.locator('#viewer').is_visible()
   go(page,'.island-panorama')
   page.locator('.island-panorama [data-gallery]').click()
   assert page.locator('#viewer').is_visible()
   page.keyboard.press('ArrowRight')
   assert page.locator('#viewer img').get_attribute('src').endswith('5-1280.webp')
   page.keyboard.press('Escape')
   page.locator('.menu-toggle').click();page.locator('button[data-motion]').click()
   assert page.locator('html').get_attribute('data-motion')=='reduce'
   page.keyboard.press('Escape')
   assert page.locator('.scene-stage').first.evaluate('e=>getComputedStyle(e).position')=='relative'
   assert not errors,errors
   results.append({'language':lang,'viewport':[width,height],'initial_bytes':initial['bytes'],'scroll_progress_sample':progress,'checks':'PASS'})
   ctx.close()
 # OS preference and automatic low-memory path, isolated from other checks.
 for opts in [{'reduced_motion':'reduce'},{}]:
  ctx=browser.new_context(viewport={'width':390,'height':844},locale='pt-BR',**opts)
  if not opts:ctx.add_init_script("Object.defineProperty(navigator,'deviceMemory',{get:()=>2});")
  page=ctx.new_page();page.goto(base+'?lang=pt-BR',wait_until='networkidle')
  assert page.locator('html').get_attribute('data-motion')=='reduce'
  ctx.close()
 ctx=browser.new_context(viewport={'width':390,'height':844},locale='pt-BR')
 page=ctx.new_page();page.goto(base+'?lang=pt-BR')
 page.locator('#language').select_option('../en/' if '/zh-CN/' in page.url else './en/')
 page.wait_for_url('**/en/')
 page.goto(base);page.wait_for_url('**/en/')
 ctx.close()
 (out/'V2-Validation.json').write_text(json.dumps(results,indent=2),encoding='utf8')
 print(json.dumps({'checks':len(results),'result':'PASS','max_initial_bytes':max(r['initial_bytes'] for r in results)}),flush=True)
def record(browser,base):
 for width,height,name in ([(390,844,'Mobile')] if '--mobile' in sys.argv else [(1440,900,'Desktop'),(390,844,'Mobile')]):
  ctx=browser.new_context(viewport={'width':width,'height':height},locale='pt-BR',record_video_dir=str(out),record_video_size={'width':width,'height':height})
  page=ctx.new_page();page.goto(base+'?lang=pt-BR',wait_until='networkidle')
  page.evaluate('document.fonts.ready');page.wait_for_timeout(700)
  page.screenshot(path=str(out/f'V2-{name}.png'))
  # Actual scrolling through the live rendered page, recorded by the browser.
  # A constant-speed scroll avoids the artificial acceleration of condensed montages.
  page.evaluate('''() => new Promise(resolve=>{const end=document.querySelector('#modes').offsetTop+300;const duration=23000;const start=performance.now();function tick(now){const p=Math.min(1,(now-start)/duration);scrollTo({top:end*p,behavior:'instant'});if(p<1)requestAnimationFrame(tick);else resolve();}requestAnimationFrame(tick);})''')
  for i in [1,2]:
   page.locator(f'[data-mode="{i}"]').click();page.wait_for_timeout(700)
  page.evaluate('''() => new Promise(resolve=>{const from=scrollY,end=document.documentElement.scrollHeight-innerHeight;const duration=15000;const start=performance.now();function tick(now){const p=Math.min(1,(now-start)/duration);scrollTo({top:from+(end-from)*p,behavior:'instant'});if(p<1)requestAnimationFrame(tick);else resolve();}requestAnimationFrame(tick);})''')
  page.wait_for_timeout(600)
  video=page.video;ctx.close();video.save_as(str(out/f'V2-{name}.webm'));video.delete()
  print('Recorded '+name,flush=True)
with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root)) as server:
 Thread(target=server.serve_forever,daemon=True).start()
 base=next((a for a in sys.argv[1:] if a.startswith('https://')),f'http://127.0.0.1:{server.server_port}/')
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path=str(Path(os.environ['ProgramFiles(x86)'])/'Microsoft/Edge/Application/msedge.exe'),headless=True)
  if '--record' in sys.argv:record(browser,base)
  else:checks(browser,base)
  browser.close()
 server.shutdown()
