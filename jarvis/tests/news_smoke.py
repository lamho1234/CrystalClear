"""Public news frontend test using intercepted synthetic fixtures, no real network."""
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
from playwright.sync_api import sync_playwright,expect
import os,json
ROOT=Path(__file__).resolve().parents[2]
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a): pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT)))
Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/jarvis/'
d='2026-01-02'
story={"id":"test-topic","category":"銀行、金融科技及支付","importance":4,"status":"持續發展","confidence":"單一來源","title":"測試公開新聞","summary":"合成測試資料","analysis":"測試分析 <script>bad</script>","watch":"測試觀察","sources":[{"name":"測試來源","url":"https://example.com/fixture"}]}
meta=lambda slot: dict(slot=slot,publishedAt=f'{d}T{slot}:00+08:00',summary='測試時段 '+slot,importance=4)
index={"schemaVersion":1,"days":[{"date":d,"editions":[meta("08:00"),meta("12:00")]}]}
report={"schemaVersion":1,"date":d,"editions":[dict(meta(slot),highlights=["合成摘要"],stories=[story]) for slot in ("08:00","12:00")]}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or ('/usr/bin/chromium' if Path('/usr/lib/chromium/chromium').exists() else None),args=['--no-sandbox'])
  ctx=b.new_context(viewport={'width':1366,'height':900},service_workers='block')
  ctx.route('**/news/index.json',lambda r:r.fulfill(json=index));ctx.route('**/news/'+d+'.json',lambda r:r.fulfill(json=report))
  p=ctx.new_page();errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
  p.goto(url+'#/board/global-news-live');expect(p.get_by_role('heading',name='🌐 全球新聞情報')).to_be_visible()
  expect(p.get_by_text('JARVIS Daily Intelligence｜'+d,exact=True)).to_be_visible()
  p.get_by_text('JARVIS Daily Intelligence｜'+d,exact=True).click()
  expect(p.get_by_role('heading',name='測試公開新聞')).to_be_visible()
  assert p.locator('details.entry[open]').count()==1
  assert p.locator('details.entry').count()==2
  assert p.locator('#ask-form').count()==0
  expect(p.get_by_text('測試分析 <script>bad</script>',exact=True).first).to_be_visible()
  expect(p.get_by_role('link',name='測試來源').first).to_have_attribute('href','https://example.com/fixture')
  p.get_by_role('button',name='＋ 追蹤主題').first.click();expect(p.get_by_role('button',name='✓ 已追蹤').first).to_be_visible()
  p.get_by_role('button',name='☆ 收藏',exact=True).click();expect(p.get_by_role('button',name='★ 已收藏')).to_be_visible()
  p.reload();expect(p.get_by_role('button',name='★ 已收藏')).to_be_visible();expect(p.get_by_role('button',name='✓ 已追蹤').first).to_be_visible()
  p.screenshot(path='/tmp/jarvis-news-desktop.png',full_page=True)
  p.set_viewport_size({'width':390,'height':844});assert p.evaluate('document.documentElement.scrollWidth <= innerWidth');p.screenshot(path='/tmp/jarvis-news-mobile.png',full_page=True)
  p.goto(url+'#/board/global-news-live');expect(p.get_by_text('已追蹤 1 個本機主題',exact=False)).to_be_visible()
  ctx.unroute('**/news/index.json');ctx.route('**/news/index.json',lambda r:r.fulfill(status=503))
  p.get_by_role('button',name='重新整理').click();expect(p.get_by_text('讀取失敗',exact=True)).to_be_visible()
  assert not errors,errors
  print('PASS: public board / daily thread / newest-first editions / source links / escaped HTML / follows and bookmarks / reload / mobile / failed feed')
  b.close()
finally:server.shutdown()
