"""Local synthetic-only tests: no external APIs or data."""
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
import os
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[2]
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a): pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT)))
Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/jarvis/'
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or ('/usr/bin/chromium' if Path('/usr/lib/chromium/chromium').exists() else None),args=['--no-sandbox'])
  p=browser.new_page(viewport={'width':1366,'height':900});errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
  p.goto(url);expect(p.get_by_role('heading',name='今日情報')).to_be_visible()
  p.screenshot(path='/tmp/jarvis-desktop.png',full_page=True)
  p.get_by_role('button',name='本週訓練負荷及恢復分析',exact=False).first.click();expect(p.get_by_role('heading',name='耐力訓練週期｜持續追蹤')).to_be_visible()
  assert p.locator('details[open]').count()==1
  p.locator('#question-input').fill('測試問題，僅模擬資料');p.locator('#ask-form button[type=submit]').click();expect(p.get_by_text('測試問題，僅模擬資料',exact=True)).to_be_visible()
  p.get_by_role('button',name='☆ 收藏',exact=True).click();expect(p.get_by_role('button',name='★ 已收藏')).to_be_visible()
  p.locator('.sidebar [data-go="questions"]').click();q=p.locator('.q-card').filter(has_text='測試問題，僅模擬資料');q.get_by_role('button',name='修改').click();p.locator('#dlg-question').fill('測試問題 v2');p.get_by_role('button',name='儲存',exact=True).click();expect(p.get_by_text('測試問題 v2',exact=True)).to_be_visible()
  p.locator('.sidebar [data-go="admin"]').click();p.locator('.admin-card').filter(has_text='Triathlon Coach').get_by_role('button',name='模擬執行').click();expect(p.get_by_text('成功',exact=True)).to_be_visible()
  p.locator('.sidebar [data-go="questions"]').click();q=p.locator('.q-card').filter(has_text='測試問題 v2');expect(q.get_by_text('已回答',exact=True)).to_be_visible();q.get_by_role('button',name='追加追問').click();p.locator('#dlg-question').fill('測試追加追問');p.locator('#dialog-form button[type=submit]').click()
  q=p.locator('.q-card').filter(has_text='測試追加追問');p.once('dialog',lambda d:d.accept());q.get_by_role('button',name='取消',exact=True).click();expect(q.get_by_text('已取消',exact=True)).to_be_visible()
  p.locator('.sidebar [data-go="bookmarks"]').click();expect(p.get_by_text('耐力訓練週期｜持續追蹤',exact=True)).to_be_visible();p.reload();expect(p.get_by_text('耐力訓練週期｜持續追蹤',exact=True)).to_be_visible()
  p.locator('#search-form input').fill('財報');p.locator('#search-form').evaluate('(form) => form.requestSubmit()');expect(p.get_by_role('heading',name='搜尋結果')).to_be_visible();expect(p.get_by_text('公司研究｜財報追蹤範例',exact=True)).to_be_visible()
  p.locator('.sidebar .nav-item[data-go="home"]').click();p.get_by_role('button',name='切換色彩模式').click();p.get_by_role('button',name='切換色彩模式').click();expect(p.locator('html')).to_have_attribute('data-theme','dark')
  p.screenshot(path='/tmp/jarvis-dark.png',full_page=True)
  m=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=1);m.on('pageerror',lambda e: errors.append(str(e)));m.goto(url);expect(m.get_by_role('heading',name='今日情報')).to_be_visible();m.screenshot(path='/tmp/jarvis-mobile.png',full_page=True);assert m.evaluate('document.documentElement.scrollWidth <= innerWidth')
  m.locator('.mobile-nav [data-go="boards"]').click();expect(m.get_by_role('heading',name='主題版區')).to_be_visible();m.get_by_text('香港重要資訊｜每日追蹤',exact=True).click();expect(m.locator('#ask-form')).to_be_visible();assert m.evaluate('document.documentElement.scrollWidth <= innerWidth');m.screenshot(path='/tmp/jarvis-mobile-thread.png',full_page=True)
  assert not errors,errors
  print('PASS: desktop/mobile viewport; post expansion; question creation, editing, cancellation, follow-up, mock answer; bookmarks persistence; search; dark mode; navigation; no JS errors')
  browser.close()
finally:server.shutdown()
