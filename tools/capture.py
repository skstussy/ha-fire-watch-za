"""Generate release screenshots and raster brand variants with headless Chromium."""

import os

from demo import ROOT, WWW, build
from playwright.sync_api import sync_playwright


def main():
    demo = build()
    brand = WWW.parent / "brand"
    brand.mkdir(exist_ok=True)
    with sync_playwright() as engine:
        browser = engine.chromium.launch(channel="msedge" if os.name == "nt" else None)
        page = browser.new_page(viewport={"width": 1280, "height": 940})
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(demo.as_uri())
        page.set_default_timeout(5000)
        page.locator("canvas").wait_for()

        def shot(name):
            page.wait_for_timeout(400)
            page.locator("fire-watch-za").screenshot(path=ROOT / "docs" / (name + ".png"))

        shot("dashboard")
        page.evaluate("document.querySelector('fire-watch-za').click('arrows10')")
        page.wait_for_timeout(400)
        page.screenshot(path=ROOT / "docs" / "wind-paths.png")
        page.evaluate("document.querySelector('fire-watch-za').click('arrows10')")
        page.screenshot(path=ROOT / "docs" / "command.png")
        page.evaluate("document.querySelector('fire-watch-za').setConfig({theme:'night'})")
        page.locator('[data-do="hour6:24"]').first.click()
        page.evaluate("window.scrollTo(0,0)")
        page.screenshot(path=ROOT / "docs" / "night.png")
        page.evaluate("document.querySelector('fire-watch-za').setConfig({theme:'dark'})")
        page.locator('[data-do="hour6:0"]').first.click()
        for index, name in [
            (12, "air"),
            (13, "analytics"),
            (11, "drill"),
            (4, "sources"),
            (9, "danger"),
            (10, "provinces"),
            (6, "places"),
            (7, "activity"),
            (8, "smoke"),
        ]:
            page.locator(f'nav [data-do="tab:{index}"]').click()
            shot(name)
            if name == "smoke":
                page.evaluate("window.scrollTo(0,0)")
                page.screenshot(path=ROOT / "docs" / "exposure.png")
        page.locator('nav [data-do="tab:0"]').click()
        page.locator('[data-do="national"]').click()
        shot("national")
        page.locator('[data-do="fit"]').first.click()
        page.locator('nav [data-do="tab:1"]').click()
        page.locator('[data-do="span:168"]').click()
        for _ in range(11):
            page.locator('[data-do="prev"]').click()
        shot("history")
        page.locator("#swipe9").scroll_into_view_if_needed()
        page.locator("section.review9").filter(has=page.locator("#swipe9")).screenshot(
            path=ROOT / "docs" / "comparison.png"
        )
        page.locator('[data-do="tab:3"]').click()
        shot("alerts")
        page.locator('[data-do="replay:sample"]').click()
        shot("reconstruction")
        page.locator('nav [data-do="tab:0"]').click()
        page.set_viewport_size({"width": 396, "height": 850})
        page.locator('[data-do="fit"]').first.click()
        shot("mobile")
        page.evaluate("window.scrollTo(0,0)")
        page.screenshot(path=ROOT / "docs" / "phone.png")
        print("Browser errors", errors)
        assert not errors
        assert not errors
        if not os.getenv("FIRE_WATCH_BRAND"):
            browser.close()
            return
        for name, fg in [
            ("icon", "#121d25"),
            ("logo", "#121d25"),
            ("dark_logo", "#f8fbff"),
        ]:
            w = 256 if name == "icon" else 1080
            page.set_viewport_size({"width": w, "height": 256})
            page.set_content(
                f'<style>body{{margin:0;display:flex;align-items:center;background:transparent;gap:32px;white-space:nowrap;color:{fg};font:700 108px Segoe UI,Arial;letter-spacing:-5px}}span{{color:#ff7c32}}</style><img width="256" height="256" src="{(WWW / "mark.svg").as_uri()}">'
                + ("" if name == "icon" else "<div>Fire Watch <span>ZA</span></div>")
            )
            page.screenshot(path=brand / (name + ".png"), omit_background=True)
        browser.close()


if __name__ == "__main__":
    main()
