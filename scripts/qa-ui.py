"""Optional end-to-end checks. Requires playwright and a local Chromium executable.
POLYANA_URL may point at a live server or an unpacked docs/index.html file.
"""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

base = os.environ.get("POLYANA_URL", (Path(__file__).resolve().parents[1] / "docs" / "index.html").as_uri())
chromium = os.environ.get("CHROMIUM_PATH")
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=chromium, args=["--no-sandbox","--disable-dev-shm-usage","--single-process"])
    page = browser.new_page(viewport={"width":1440,"height":800})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    def goto(route):
        page.goto(base+"#"+route)
        page.wait_for_function("document.querySelector('main') !== null")
        page.evaluate("document.fonts.ready")
    def check(expected, label):
        assert expected, label
    routes = {"/":"x", "/works":"x", "/artists":"x", "/events":"x", "/events/non-places":"x", "/events/paradise":"x", "/about":"y", "/artists/anna-goncharova":"y", "/works/light":"y"}
    for width,height in [(1440,800),(390,844)]:
        page.set_viewport_size({"width":width,"height":height})
        for route,axis in routes.items():
            goto(route)
            page.wait_for_timeout(100)
            dims = page.evaluate("""() => {let e=document.querySelector('.home-scroll,.folio-rail');return [document.documentElement.scrollWidth,document.documentElement.scrollHeight,e?e.scrollWidth-e.clientWidth:0,e?e.scrollHeight-e.clientHeight:0,!!document.querySelector('h1'),Array.from(document.images).filter(i=>i.complete&&!i.naturalWidth).length]}""")
            check(dims[0]<=width+1 and dims[4] and dims[5]==0,(route,width,dims))
            if axis=="x" and width>700: check(dims[1]<=height+2 and dims[2]>50,(route,width,dims))
            else: check(dims[1]>height+50 and dims[2]<=2,(route,width,dims))
    # Phone layout flows down the document, not through a nested rail.
    page.set_viewport_size({"width":390,"height":844})
    goto("/")
    page.evaluate("window.scrollTo(0,0)")
    check(page.locator(".home-hero").evaluate("el=>getComputedStyle(el).gridTemplateColumns.split(' ').length") == 3, "three mobile columns")
    full = page.locator(".home-hero .home-artwork").bounding_box()
    two = page.locator(".home-address__artwork").bounding_box()
    check(abs(full["width"]-390)<2 and abs(full["x"])<2, "three-column full-bleed art")
    check(abs(two["width"]-260)<2 and abs(two["x"]+two["width"]-390)<2, "two-column art aligned to edge")
    toggle = page.locator(".compact-menu__toggle")
    menu = page.locator(".compact-menu")
    check(abs(menu.bounding_box()["x"]+menu.bounding_box()["width"]-390)<2, "mobile menu top right")
    page.evaluate("window.scrollTo(0,360)")
    expect(menu).to_have_attribute("data-scroll-hidden", "true")
    page.evaluate("window.scrollTo(0,240)")
    expect(menu).to_have_attribute("data-scroll-hidden", "false")
    toggle.click()
    expect(toggle).to_have_attribute("aria-expanded", "true")
    page.evaluate("window.scrollTo(0,600)")
    expect(menu).to_have_attribute("data-scroll-hidden", "false")
    page.keyboard.press("Escape")
    expect(toggle).to_have_attribute("aria-expanded", "false")
    page.set_viewport_size({"width":1440,"height":800})
    goto("/works")
    page.get_by_label("Художник",exact=True).select_option(label="Анна Гончарова")
    expect(page.get_by_role("status")).to_contain_text("4 из 12")
    page.get_by_label("Вид работы").select_option(label="Керамика")
    expect(page.get_by_text("Работ не найдено")).to_be_visible()
    page.get_by_role("button",name="сбросить").click()
    expect(page.get_by_role("status")).to_contain_text("12 из 12")
    goto("/events")
    page.get_by_role("button",name="Архив").click()
    expect(page.locator(".event-leaf")).to_have_count(7)
    goto("/works/light")
    page.get_by_role("button",name="Увеличить изображение: Light").click()
    check(page.locator("dialog[open]").count()==1,"zoom open")
    page.keyboard.press("Escape")
    check(page.locator("dialog[open]").count()==0,"zoom close")
    page.get_by_role("button",name="Уточнить приобретение").click()
    check(page.get_by_role("dialog").is_visible(),"purchase dialog")
    page.get_by_role("button",name="ОТПРАВИТЬ ЗАПРОС").click()
    check(page.get_by_text("Укажите ваше имя").is_visible(),"validation")
    page.get_by_label("КАК К ВАМ ОБРАЩАТЬСЯ?",exact=False).fill("Тест")
    page.get_by_label("КОНТАКТ ДЛЯ ОТВЕТА",exact=False).fill("demo@example.test")
    page.get_by_role("button",name="ОТПРАВИТЬ ЗАПРОС").click()
    check(page.get_by_text("Запрос подготовлен").is_visible(),"local demo confirmation")
    page.keyboard.press("Escape")
    goto("/")
    check(page.locator(".horizontal-screen").count()==14,"home screen count")
    check(page.locator(".home-exit__graphic").evaluate("(e)=>!!e.naturalWidth"),"exit asset")
    check(page.locator(".home-texture-overlay").evaluate("e => getComputedStyle(e).position==='fixed' && getComputedStyle(e).opacity==='1'"),"fixed texture")
    check(not errors,errors)
    print("PASS: desktop/mobile axes, image loads, 14 home screens, texture, works and archive filters, lightbox, purchase validation and demo confirmation.")
    browser.close()
