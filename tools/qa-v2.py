"""Isolated Edge validation. No Unity, desktop input, or system settings are changed."""
import sys, os, json, time
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'.qa-deps'))
from playwright.sync_api import sync_playwright
out=root/'.qa'
os.environ['PLAYWRIGHT_BROWSERS_PATH']=str(root/'.qa-deps/browsers')
out.mkdir(exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*_):pass
def capture(page,name):page.screenshot(path=str(out/name))
with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root)) as server:
 Thread(target=server.serve_forever,daemon=True).start()
 base=f'http://127.0.0.1:{server.server_port}/'
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path=str(Path(os.environ['ProgramFiles(x86)'])/'Microsoft/Edge/Application/msedge.exe'),headless=True)
  for width,height in [(1440,900),(390,844)]:
   ctx=browser.new_context(viewport={'width':width,'height':height},locale='pt-BR')
   page=ctx.new_page()
   page.goto(base+'?lang=pt-BR',wait_until='networkidle')
   page.evaluate('document.fonts.ready')
   capture(page,f'V2-Opening-{width}.png')
   for name,target,offset in [('Descent','#infiltration',80),('World','#battlefield',0),('Island','.island',0),('Perk','.perk',0),('Combat','#arsenal',0),('GM6','.weapon-gm6',100),('Modes','.mode-tabs',0),('Night','#night',0),('Community','#community',0),('Android','#android',100)]:
    page.locator(target).evaluate('(el,offset)=>window.scrollTo({top:el.getBoundingClientRect().top+scrollY+offset-80,behavior:"instant"})',offset)
    page.wait_for_timeout(250)
    capture(page,f'V2-{name}-{width}.png')
   print(json.dumps({'width':width,'overflow':page.evaluate('document.documentElement.scrollWidth>innerWidth'),'motion':page.locator('html').get_attribute('data-motion')}))
   ctx.close()
  browser.close()
 server.shutdown()
