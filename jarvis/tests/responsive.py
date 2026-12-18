"""Regression: long synthetic news must never expand the page viewport."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[2]
DATE = '2099-12-18'
# Reproduce the actual overflow trigger, including long Latin tokens as well as CJK.
SUMMARY = '這是響應式版面測試用的長篇新聞摘要。' * 12 + ' LongUnbrokenToken' * 8
META = dict(slot='18:00', publishedAt=DATE + 'T18:00:00+08:00',
            importance=5, summary=SUMMARY)
STORY = dict(id='responsive-fixture', title='新聞閱讀測試', category='AI、科技及網絡安全',
             importance=5, status='分析', confidence='多方來源確認',
             summary=SUMMARY, analysis='LongUnbrokenToken' * 40, watch=SUMMARY,
             sources=[dict(name='Synthetic source', url='https://example.com')])
INDEX = dict(schemaVersion=1, days=[dict(date=DATE, editions=[META])])
DAY = dict(schemaVersion=1, date=DATE, editions=[
    dict(META, highlights=[SUMMARY], stories=[STORY])])

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

def assert_fits(page, width, route):
    result = page.evaluate("""() => {
      const root = document.documentElement;
      const main = document.querySelector('.main');
      return {client: root.clientWidth, scroll: root.scrollWidth,
        visual: visualViewport.width,
        mainRight: main.getBoundingClientRect().right,
        panels: [...main.querySelectorAll('.panel, .entry, .news-story')]
          .every(el => el.getBoundingClientRect().right <= root.clientWidth + 1)};
    }""")
    # innerWidth may itself expand on a mobile browser. Compare the layout and
    # visual viewport with the configured screen width, not just innerWidth.
    assert result['scroll'] <= result['client'] + 1, (width, route, result)
    assert result['client'] <= width + 1 and result['visual'] <= width + 1, (width, route, result)
    assert result['mainRight'] <= result['client'] + 1 and result['panels'], (width, route, result)

server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=str(ROOT)))
Thread(target=server.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{server.server_port}/jarvis/'
try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH')
            or ('/usr/bin/chromium' if Path('/usr/lib/chromium/chromium').exists() else None),
            args=['--no-sandbox'])
        for width in (320, 375, 390, 430, 768, 1366):
            mobile = width < 900
            page = browser.new_page(viewport={'width': width, 'height': 850},
                                    is_mobile=mobile, has_touch=mobile,
                                    device_scale_factor=1, service_workers='block')
            page.route('**/news/index.json', lambda r: r.fulfill(json=INDEX))
            page.route('**/news/' + DATE + '.json', lambda r: r.fulfill(json=DAY))
            page.goto(url)
            expect(page.locator('.thread-row').filter(has_text=DATE)).to_be_visible()
            assert_fits(page, width, 'home')
            for route in ['boards', 'board/global-news-live', 'thread/news-day-' + DATE,
                          'questions', 'bookmarks', 'admin']:
                page.goto(url + '#/' + route)
                if route.startswith('thread/'):
                    expect(page.get_by_role('heading', name='新聞閱讀測試')).to_be_visible()
                elif route == 'board/global-news-live' or route == 'boards':
                    expect(page.locator('.thread-row').filter(has_text=DATE)).to_be_visible()
                else:
                    expect(page.get_by_role('heading', name={
                        'questions': '我的提問', 'bookmarks': '我的收藏',
                        'admin': '管理介面'}[route], exact=True)).to_be_visible()
                assert_fits(page, width, route)
            if width <= 680:
                expect(page.locator('.mobile-nav')).to_be_visible()
                assert page.locator('.mobile-nav button').first.bounding_box()['height'] >= 44
                assert page.locator('#search-form input').evaluate('(e) => getComputedStyle(e).fontSize') == '16px'
                page.locator('.mobile-nav [data-go="home"]').click()
                expect(page.get_by_role('heading', name='今日情報')).to_be_visible()
                assert_fits(page, width, 'mobile navigation')
            page.close()
            print(f'PASS: {width}px responsive views')
        browser.close()
finally:
    server.shutdown()
