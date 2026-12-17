"""Exercise the shipping card without a network or HA credentials."""

import os

import pytest
from playwright.sync_api import sync_playwright

from tools.demo import build


@pytest.fixture(scope="module")
def browser():
    with sync_playwright() as engine:
        b = engine.chromium.launch(channel="msedge" if os.name == "nt" else None)
        yield b
        b.close()


@pytest.mark.parametrize("width", [320, 390, 768, 1280])
def test_dashboard(browser, width):
    page = browser.new_page(viewport={"width": width, "height": 920})
    errors = []
    requests = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("request", lambda req: requests.append(req.url) if req.url.startswith("http") else None)
    page.goto(build().as_uri())
    page.set_default_timeout(5000)

    def click(key):
        page.locator(f'[data-do="{key}"]').first.click()

    def check():
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        assert page.locator(".frame").evaluate("e=>e.scrollWidth<=e.clientWidth+1")

    page.locator("canvas").wait_for()
    check()
    assert "Exposure unverified" in page.locator(".notice").inner_text()
    click("layers")
    page.locator('[data-layer="N21"]').uncheck()
    click("layers")
    click("select:0")
    assert "Satellite close-up" in page.locator(".selected").inner_text()
    click("close")
    click("tab:1")
    click("span:168")
    click("play")
    page.wait_for_timeout(820)
    assert page.locator('[aria-label="Pause playback"]').is_visible()
    click("play")
    assert not page.locator(".wind").count()
    click("live")
    page.select_option("#place", "farm")
    for i in range(2, 6):
        click(f"tab:{i}")
        check()
    assert not errors
    assert not requests
    page.close()


def test_card_editor_and_volume(browser):
    page = browser.new_page()
    page.goto(build().as_uri())
    page.locator("canvas").wait_for()
    assert page.evaluate("""()=>{
        const card=document.querySelector('fire-watch-za');
        const editor=card.constructor.getConfigElement();
        document.body.append(editor);
        editor.setConfig({type:'custom:fire-watch-za'});
        let sent;editor.addEventListener('config-changed',e=>sent=e.detail.config);
        editor.shadowRoot.querySelector('input[name=national]').click();
        card.setConfig({...sent,theme:'light'});
        card.data.rows=Array.from({length:25000},(_,i)=>card.data.rows[i%card.data.rows.length]);
        card.render();
        return sent.national&&card.visible.length>10000&&card.map.hits.length>0
    }""")
    assert page.locator(".light").count()
    page.close()


def test_authenticated_card_contract(browser):
    page = browser.new_page()
    page.goto(build().as_uri())
    page.locator("canvas").wait_for()
    page.evaluate("""async()=>{
        const card=document.querySelector('fire-watch-za');
        const sample={...card.data,demo:false,revision:42};
        window.commands=[];
        card.data=null;
        card.hass={user:{is_admin:true},states:{},callWS:async cmd=>{
            window.commands.push(cmd);
            if(cmd.action==='read'&&cmd.revision===42)return {...sample,rows:null};
            return sample;
        }};
    }""")
    page.locator('[data-do="select:0"]').click()
    page.locator('[data-do="mute"]').click()
    page.locator(".banner").wait_for()
    assert page.evaluate(
        "commands.at(-1).action==='mute' && commands.at(-1).revision===42 && commands.at(-1).row>=0"
    )
    page.evaluate("document.querySelector('fire-watch-za').read()")
    assert page.evaluate(
        "commands.at(-1).revision===42 && document.querySelector('fire-watch-za').data.rows.length>0"
    )
    page.close()
