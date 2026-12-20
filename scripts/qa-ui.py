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
    browser = pw.chromium.launch(executable_path=chromium, args=["--no-sandbox","--disable-dev-shm-usage"])
    page = browser.new_page(viewport={"width":1440,"height":800})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    def goto(route):
        page.goto(base+"#"+route)
        page.wait_for_function("document.querySelector('main') !== null")
        page.evaluate("document.fonts.ready")
    def check(expected, label):
        assert expected, label
    routes = {"/":"x", "/works":"x", "/artists":"fit", "/events":"y", "/events/non-places":"x", "/events/paradise":"x", "/about":"y", "/artists/anna-goncharova":"y", "/works/light":"y"}
    for width,height in [(1440,800),(390,844)]:
        page.set_viewport_size({"width":width,"height":height})
        for route,axis in routes.items():
            goto(route)
            page.wait_for_timeout(100)
            dims = page.evaluate("""() => {let e=document.querySelector('.home-scroll,.folio-rail');return [document.documentElement.scrollWidth,document.documentElement.scrollHeight,e?e.scrollWidth-e.clientWidth:0,e?e.scrollHeight-e.clientHeight:0,!!document.querySelector('h1'),Array.from(document.images).filter(i=>i.complete&&!i.naturalWidth).length]}""")
            check(dims[0]<=width+1 and dims[4] and dims[5]==0,(route,width,dims))
            if axis=="fit" and width>=1240:
                check(dims[1]<=height+2 and dims[2]<=1,(route,width,dims))
                expect(page.locator(".artists-hero__work")).to_have_count(5)
                expect(page.locator(".folio--artists .folio-topline:visible")).to_have_count(0)
            elif axis=="x" and width>700: check(dims[1]<=height+2 and dims[2]>50,(route,width,dims))
            else: check(dims[1]>height+50 and dims[2]<=2,(route,width,dims))
    for width in (1024, 1240):
        page.set_viewport_size({"width":width,"height":620})
        goto("/artists")
        assembly=page.locator(".artists-hero")
        expect(assembly.locator(".artists-hero__work")).to_have_count(5)
        rail=page.locator(".folio--artists .folio-rail")
        has_rail=rail.evaluate("e=>e.scrollWidth-e.clientWidth>1")
        check(has_rail==(width<1240),("artist catalogue breakpoint",width,has_rail))
        centers = assembly.locator(".artists-hero__work").evaluate_all("""cards => cards.map(card => {
          const frame = card.querySelector('.artists-hero__image-frame');
          const image = frame.getBoundingClientRect();
          // The CSS offset compensates for transparent pixels around the actual art.
          const shift = new DOMMatrix(getComputedStyle(frame).transform).m41;
          const name = card.querySelector('.artists-hero__name');
          const range = document.createRange();
          range.selectNodeContents(name);
          const text = range.getBoundingClientRect();
          return [name.textContent, image.left + image.width / 2 - shift, text.left + text.width / 2];
        })""")
        check(all(abs(image - name) < 3 for _,image,name in centers),
              ("art and name on the same axis",width,centers))
    for width in (960, 1440, 1920):
        page.set_viewport_size({"width":width,"height":800})
        goto("/")
        guides = page.locator(".home-artists__card").evaluate_all("""cards => cards.map(card => {
          const right = selector => card.querySelector(selector).getBoundingClientRect().right;
          return [right('.artist-card__description'), right('.artist-card__link')];
        })""")
        check(len(guides) == 3 and all(abs(description - link) < 1 for description,link in guides),
              ("shared right edge of description and link",width,guides))
    page.set_viewport_size({"width":390,"height":844})
    # The mobile handwriting uses the two edge columns without changing the desktop composition.
    goto("/")
    notes = page.locator('.home-notes[aria-hidden="true"] p:visible')
    check(notes.count() > 10, "decorative handwriting visible on mobile")
    all_notes = page.locator('.home-notes[aria-hidden="true"] p')
    texts = [t.strip() for t in all_notes.all_text_contents()]
    check(len(texts)==23 and len(set(texts))==23, "distinct decorative phrases")
    voices = all_notes.evaluate_all("els => els.map(el => [el.dataset.noteVoice, getComputedStyle(el).fontFamily])")
    check(sum(v == "secondary" and "Bad Script" in family for v,family in voices)==11,
          "second handwriting face used on the intended notes")
    for x, right, width, edge in notes.evaluate_all("""els => els.map(el => {
        const {x, right, width} = el.getBoundingClientRect()
        return [x, right, width, el.dataset.mobileEdge]
    })"""):
        check(abs(width-260) < 1 and abs(right-390 if edge == "right" else x) < 1,
              ("two-column handwriting at the edge", x, right, width, edge))
    paradise = page.locator(".home-event-screen--encore .event-card")
    expect(paradise.locator(".event-card__title")).to_be_visible()
    expect(paradise.locator(".event-card__details")).to_be_visible()
    expect(paradise.locator(".event-card__details")).to_contain_text("Кристина Сергеева")
    check(all(weight == "400" and stroke == "0px" for weight, stroke in
              page.locator(".event-card .type-v2--body").evaluate_all(
                  "els => els.map(el => [getComputedStyle(el).fontWeight, getComputedStyle(el).webkitTextStrokeWidth])")),
          "regular, unstroked body copy on mobile event cards")
    goto("/events/paradise")
    expect(page.locator("main")).to_contain_text("Кристина Сергеева")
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
    catalog = page.locator(".folio--catalog")
    rail = catalog.locator(".folio-rail")
    toolbar = catalog.locator(".home-fixed-menu > .catalog-toolbar")
    kind_group = toolbar.get_by_role("group", name="Вид работы", exact=True)
    author_group = toolbar.get_by_role("group", name="Художник", exact=True)
    expect(kind_group.get_by_role("button", name="Все", exact=True)).to_have_attribute("aria-pressed", "true")
    expect(author_group.get_by_role("button", name="Все художники", exact=True)).to_have_attribute("aria-pressed", "true")
    check(catalog.get_by_role("combobox").count()==0, "no desktop selects")
    sample = kind_group.get_by_role("button", name="Картины", exact=True)
    idle = sample.evaluate("""e => [e.offsetWidth, getComputedStyle(e).borderRadius,
      getComputedStyle(e).backgroundColor, getComputedStyle(e).opacity]""")
    sample.hover()
    page.wait_for_function("""({chip, width}) => chip.matches(':hover') &&
      chip.querySelector('.catalog-chip__hanger').clientWidth >= 19 && chip.offsetWidth >= width + 25""",
      arg={"chip": sample.element_handle(), "width": idle[0]})
    hovered = sample.evaluate("""e => [e.offsetWidth, getComputedStyle(e).borderRadius,
      getComputedStyle(e).backgroundColor, getComputedStyle(e).opacity]""")
    check(hovered[0]-idle[0]>=25 and idle[1]=="0px" and hovered[1:]==idle[1:],
          "square filter chip expands without changing opacity or fill")
    page.mouse.move(900, 380)
    first_title = catalog.locator(".artwork-card__title-row a").first
    first_title.hover()
    expect(first_title).to_have_css("text-decoration-line", "none")
    page.mouse.move(900, 380)
    first_card, second_card = [catalog.locator(".artwork-card").nth(i).bounding_box() for i in range(2)]
    check(catalog.locator(".folio-index:visible").count() == 0, "no desktop catalogue numbering")
    check(abs(first_card["width"] - 2*second_card["width"] - 32)<2, "one- and two-column cards")
    check(second_card["x"] - (first_card["x"] + first_card["width"]) >= second_card["width"],
        "a full empty column separates artworks")
    check(abs(first_card["y"] - second_card["y"]) > 50, "staggered rows")
    photo_boxes = [img.bounding_box() for img in catalog.locator(".folio-art .artwork-card__image").all()]
    for left_index, right_index, direction in ((2, 3, 1), (8, 9, -1)):
        left, right = photo_boxes[left_index], photo_boxes[right_index]
        check(abs(right["x"]-left["x"]-left["width"]-32)<2 and direction*(right["y"]-left["y"])>80,
              "editorial pair on staggered rows with a standard gutter")
    check(all(photo_boxes[i+1]["x"]-p["x"]-p["width"]>100
              for i, p in enumerate(photo_boxes[:-1]) if i not in (2, 8)),
          "only two pictures per cluster, with larger gaps elsewhere")
    page.wait_for_function("""() => ['distance', 'vase-left'].every(id => {
      const photo = document.querySelector('.artwork-card__image-link[href="#/works/' + id + '"] img');
      const card = photo?.closest('.artwork-card');
      const info = card?.querySelector('.artwork-card__info').getBoundingClientRect();
      const price = card?.querySelector('.artwork-card__price').getBoundingClientRect();
      return info && Math.abs(info.left - photo.getBoundingClientRect().left) < 0.25 &&
        price.right <= card.getBoundingClientRect().right + 0.25;
    })""")
    toolbar_left = toolbar.bounding_box()["x"]
    # The rail reports clipped vertical overflow, which must not swallow a trackpad gesture.
    page.mouse.move(900, 380)
    page.mouse.wheel(0, 250)
    page.wait_for_function("document.querySelector('.folio-rail').scrollLeft>180")
    chip = kind_group.get_by_role("button", name="Все", exact=True).bounding_box()
    page.mouse.move(chip["x"]+chip["width"]/2, chip["y"]+chip["height"]/2)
    page.mouse.wheel(0, -250)
    page.wait_for_function("document.querySelector('.folio-rail').scrollLeft<40")
    rail.focus()
    page.keyboard.press("ArrowRight")
    page.wait_for_function("document.querySelector('.folio-rail').scrollLeft>100")
    check(abs(toolbar.bounding_box()["x"] - toolbar_left)<2, "filters stay visible on horizontal scroll")
    kind_group.get_by_role("button", name="Металл", exact=True).click()
    expect(kind_group.get_by_role("button", name="Металл", exact=True)).to_have_attribute("aria-pressed", "true")
    expect(catalog.locator(".artwork-card")).to_have_count(3)
    expect(catalog.locator(".artwork-card").first).to_contain_text("Илья Шалашов")
    page.set_viewport_size({"width":390,"height":844})
    expect(toolbar).to_have_count(0)
    mobile_filters = page.get_by_role("group", name="Фильтры каталога")
    expect(mobile_filters.get_by_role("combobox")).to_have_count(1)
    expect(mobile_filters.get_by_role("button", name="Металл", exact=True)).to_have_attribute("aria-pressed", "true")
    page.get_by_label("Год", exact=True).select_option("2025")
    expect(catalog.locator(".artwork-card")).to_have_count(1)
    page.set_viewport_size({"width":1440,"height":800})
    expect(kind_group.get_by_role("button", name="Металл", exact=True)).to_have_attribute("aria-pressed", "true")
    expect(page.get_by_role("status")).to_contain_text("1 из 17")
    page.get_by_role("button",name="Сбросить фильтры").click()
    expect(catalog.locator(".artwork-card")).to_have_count(17)
    author_group.get_by_role("button",name="Анна Гончарова",exact=True).click()
    expect(page.get_by_role("status")).to_contain_text("4 из 17")
    kind_group.get_by_role("button",name="Керамика",exact=True).click()
    expect(page.get_by_text("Работ не найдено")).to_be_visible()
    page.get_by_role("button",name="Сбросить фильтры").click()
    expect(page.get_by_role("status")).to_contain_text("17 из 17")
    kind_group.get_by_role("button", name="Картины", exact=True).click()
    expect(catalog.locator(".artwork-card")).to_have_count(6)
    check("kind=%D0%96%D0%B8%D0%B2%D0%BE%D0%BF%D0%B8%D1%81%D1%8C" in page.url, "stable painting URL")
    goto("/events")
    events = page.locator(".folio--events")
    expect(events.locator(".event-leaf--current")).to_have_count(1)
    expect(events.locator(".event-leaf--upcoming")).to_have_count(1)
    expect(events.locator(".catalog-toolbar, .mobile-catalog-filters, .folio-topline, .folio-index")).to_have_count(0)
    archive = events.locator(".event-archive")
    archive_heading = archive.get_by_role("heading", name="склад прошедших выставок", exact=True)
    expect(archive_heading).to_be_visible()
    expect(archive_heading.locator("span")).to_have_text(["склад", "прошедших выставок"])
    expect(archive.locator(".archive-crate__label").first).to_have_css("background-color", "rgb(255, 255, 255)")
    expect(archive.locator(".archive-crate")).to_have_count(7)
    expect(archive.locator(".event-archive__shelf").first).to_have_attribute("data-appearance", "covers")
    covers = archive.locator(".archive-crate__cover")
    check(covers.count() > 0, "archive pictures are present")
    for cover in covers.all():
        cover.scroll_into_view_if_needed()
        cover.evaluate("img => img.decode()")
    # Losing a picture should leave the named, clickable grey box and its date.
    first_illustrated = archive.locator(".archive-crate--illustrated").first
    link = first_illustrated.get_attribute("href")
    first_illustrated.locator("img").dispatch_event("error")
    plain_box = archive.locator(f'a[href="{link}"]')
    expect(plain_box.locator(".archive-crate__cover")).to_have_count(0)
    expect(plain_box).to_have_css("filter", "grayscale(1)")
    expect(plain_box.locator(".archive-crate__dates")).to_be_visible()
    expect(events.locator(".event-card__image").first).to_have_css("filter", "none")
    for width,height in [(1440,800),(390,844)]:
        page.set_viewport_size({"width":width,"height":height})
        goto("/events")
        posters = events.locator(".event-leaf .event-card")
        heights = posters.evaluate_all("cards => cards.map(card => card.getBoundingClientRect().height)")
        check(len(heights) == 2 and all(abs(value - height) < 2 for value in heights),
              ("featured posters fill one screen each", width, height, heights))
        expect(events.locator(".folio-intro").get_by_role("heading", level=1)).to_be_visible()
        expect(events.locator(".folio-intro__body")).to_have_count(0)
        if width >= 1240:
            current, upcoming = posters.first.bounding_box(), posters.last.bounding_box()
            check(abs(current["y"]) < 2, "first poster starts at top of desktop screen")
            check(abs(upcoming["y"] - height * .75) < 2 and upcoming["x"] < current["x"],
                  "upcoming poster peeks one grid row into the opening screen")
        stair = events.locator(".event-stock-cue").get_by_role("button", name="Спуститься на склад")
        expect(stair).to_have_attribute("aria-controls", "events-stock")
        stair.click()
        page.wait_for_function("() => Math.abs(document.querySelector('#events-stock').getBoundingClientRect().top) < 2")
        heading = archive.get_by_role("heading", name="склад прошедших выставок", exact=True)
        expect(heading).to_be_focused()
        title_box = heading.bounding_box()
        shelf_box = archive.locator(".event-archive__shelf").first.bounding_box()
        check(abs(title_box["x"] + title_box["width"] / 2 - width / 2) < 2
              and shelf_box["y"] - title_box["y"] - title_box["height"] >= 64,
              "stock title is centered and has more space above the boxes")
        goto("/events?status=past")
        page.wait_for_function("() => Math.abs(document.querySelector('#events-stock').getBoundingClientRect().top) < 2")
        footer = events.locator("footer.home-footer-screen")
        expect(footer.locator('a[href="tel:+79959827711"]')).to_have_count(1)
        check(events.locator("main footer").count() == 0, "site footer is outside main")
        shelf_bottom = archive.locator(".event-archive__shelf").last.evaluate("el => el.getBoundingClientRect().bottom")
        check(footer.bounding_box()["y"] - shelf_bottom >= 55, "the archive shelf has clear space below it")
        if width >= 1240:
            check(footer.bounding_box()["y"] >= height - 2, "stockroom occupies its own screen")
            check(events.locator(".event-leaf--upcoming").evaluate("el => el.getBoundingClientRect().bottom") <= 1,
                  "previous poster stays out of the stockroom screen")
        archive.locator('a[href="#/events/zemlyanichnaya-polyana"]').click()
        expect(page).to_have_url(base+"#/events/zemlyanichnaya-polyana")
        expect(page.get_by_role("heading", level=1)).to_contain_text("Земляничная поляна", ignore_case=True)
    # Reported column width: the discretionary hyphen counts towards the
    # right edge, but the original text/copy must not gain a hyphen or space.
    page.set_viewport_size({"width":1700,"height":900})
    goto("/about")
    contact = page.locator(".about-contact__work .about-body")
    expect(contact.locator(".editorial-line").first).to_be_visible()
    check(contact.text_content().endswith("салфетке."), "newspaper text remains a complete original string")
    lines = contact.locator(".editorial-line").evaluate_all("""lines => {
        const canvas = document.createElement('canvas').getContext('2d')
        return lines.map(line => {
            const css = getComputedStyle(line), fontSize = parseFloat(css.fontSize)
            const node = line.firstChild, range = document.createRange()
            range.selectNode(node)
            const track = parseFloat(css.letterSpacing) || 0
            canvas.font = css.fontStyle + ' ' + css.fontWeight + ' ' + css.fontSize + ' ' + css.fontFamily
            const hyphen = line.hasAttribute('data-hyphen') ? canvas.measureText('‐').width + track : 0
            const naturalSpace = canvas.measureText(' ').width
            return [line.textContent.trimEnd(), line.getBoundingClientRect().right -
                range.getBoundingClientRect().right - hyphen, track / fontSize,
                (naturalSpace + (parseFloat(css.wordSpacing) || 0) + track) / fontSize]
        })
    }""")
    check(abs(lines[0][1]) < 1.5 and all(0 <= track <= .01201 and gap < .62
          for _, _, track, gap in lines), "hyphen meets the column edge without exaggerated space")
    check("салфетке." in lines[-1][0] and lines[-1][2] == 0,
          "last line keeps the whole word and natural tracking")
    page.set_viewport_size({"width":390,"height":844})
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
    print("PASS: desktop/mobile axes, image loads, 14 home screens, texture, works filters and exhibition archive, lightbox, purchase validation and demo confirmation.")
    browser.close()
