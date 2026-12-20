"""Exercise the shipping card without a network or HA credentials."""

import os
from functools import cache

import pytest
from playwright.sync_api import sync_playwright

from tools.demo import build as build_preview


@cache
def build():
    """Keep the fixture immutable while browsers have its file open on Windows."""
    return build_preview()


@pytest.fixture(scope="module")
def browser():
    with sync_playwright() as engine:
        name = os.getenv("FWZA_BROWSER", "chromium")
        b = getattr(engine, name).launch(
            channel="msedge" if name == "chromium" and os.name == "nt" else None
        )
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


@pytest.mark.parametrize("speed", [1, 2, 4, 8])
@pytest.mark.parametrize("span", [24, 48, 168, 336, 720])
def test_playback_visits_every_observation(browser, speed, span):
    page = browser.new_page()
    page.goto(build().as_uri())
    page.locator("canvas").wait_for()
    result = page.evaluate(
        """([speed, span]) => {
        const card = document.querySelector("fire-watch-za");
        card.click("tab:1");
        card.click("span:"+span);
        const example = card.data.rows[0];
        card.data.rows = Array.from({length:span+1}, (_,i) =>
            [card.data.now-i*3600, ...example.slice(1)]);
        let advance, delay;
        window.setInterval = (fn, ms) => { advance = fn; delay = ms; return 123; };
        card.click("play");
        const start = card.end;
        card.change({id:"speed",value:speed,dataset:{}});
        if (card.end !== start) throw Error("speed change moved cursor");
        const seen = new Set();
        for (let frame=0; frame<60; frame++) {
            card.visible.forEach(r => seen.add(r[0]));
            if (!card.playing) break;
            advance();
        }
        return [seen.size,card.end===card.data.now,!card.playing,delay];
    }""",
        [speed, span],
    )
    page.close()
    assert result == [span + 1, True, True, 700 / speed]


@pytest.mark.parametrize("width", [320, 390, 1280])
def test_release_features(browser, width):
    page = browser.new_page(viewport={"width": width, "height": 900}, reduced_motion="reduce")
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(4500)
    page.goto(build().as_uri())

    def click(action):
        page.locator(f'[data-do="{action}"]').first.click()
        assert page.locator(".frame").evaluate("e=>e.scrollWidth<=e.clientWidth+1")

    page.locator(".drift").first.wait_for(state="attached")
    assert page.locator(".stream").first.evaluate("e=>getComputedStyle(e).animationName") == "none"
    click("expand")
    assert page.locator(".wide").count()
    click("expand")
    click("tab:7")
    click("group:0")
    assert "FRP" in page.locator(".selected").inner_text()
    click("tab:8")
    assert page.locator(".hours .aligned").count() >= 2
    click("tab:6")
    assert page.locator(".estate").count() == 2
    click("visit:1")
    assert page.locator("#place").input_value() == "farm"
    page.select_option("#place", "home")
    click("tab:1")
    click("span:720")
    if width == 1280:
        for ext in ("geojson", "csv"):
            with page.expect_download() as download:
                click("download:" + ext)
            assert download.value.suggested_filename.endswith(ext)
            assert "acquired_utc" in download.value.path().read_text()
    click("pass:prev")
    assert not page.locator(".drift").count()
    assert "Saved conditions" in page.locator(".side").inner_text()
    click("loop")
    click("live")
    assert not errors
    page.close()


@pytest.mark.parametrize("width", [320, 390, 768, 1280])
def test_weather_properties_and_national(browser, width):
    page = browser.new_page(viewport={"width": width, "height": 920})
    page.set_default_timeout(5000)
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.goto(build().as_uri())

    def click(action):
        page.locator(f'[data-do="{action}"]').first.click()
        assert page.locator(".frame").evaluate("el=>el.scrollWidth<=el.clientWidth+1")

    click("tab:9")
    assert page.locator(".forecast").count() == 7
    assert page.locator(".matched").count() == 1
    click("locale")
    assert "Sewedaagse vooruitsig" in page.locator(".outlook").inner_text()
    click("locale")
    click("tab:10")
    assert page.locator(".province").count() == 9
    click("province:0")
    click("fit")
    click("draw")
    for x, y in [(0.42, 0.41), (0.57, 0.47), (0.48, 0.61)]:
        canvas = page.locator("canvas")
        rect = canvas.bounding_box()
        canvas.click(position={"x": x * rect["width"], "y": y * rect["height"]})
    click("saveDraw")
    with page.expect_download() as file:
        click("exportRing")
    assert "Polygon" in file.value.path().read_text()
    click("tab:1")
    page.select_option("#date0", index=2)
    assert page.locator("#date1").is_visible()
    click("tab:8")
    assert "Indoor" in page.locator(".content").inner_text()
    assert not errors
    page.close()


@pytest.mark.parametrize("width", [320, 390, 768, 1280])
@pytest.mark.parametrize("lang", ["en", "af"])
def test_command_centre(browser, width, lang):
    page = browser.new_page(viewport={"width": width, "height": 1000})
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.goto(build().as_uri())
    page.locator("canvas").wait_for()
    page.set_default_timeout(4500)
    page.evaluate(
        """lang=>{
       const c=document.querySelector('fire-watch-za');
       c.setConfig({language:lang,contrast:true,layout:innerWidth>800?'wall':'mobile'});
    }""",
        lang,
    )

    def click(key):
        page.locator(f'[data-do="{key}"]').first.click()
        assert page.locator(".frame").evaluate("e=>e.scrollWidth<=e.clientWidth+1"), key

    click("investigate:sample")
    assert ("Besluitrekord" if lang == "af" else "Decision record") in page.locator(
        ".evidence"
    ).inner_text()
    click("bookmark:sample")
    click("filter:star")
    click("replay:sample")
    cursor = page.evaluate("document.querySelector('fire-watch-za').end")
    click("basis:0")
    assert page.evaluate("document.querySelector('fire-watch-za').end") < cursor
    assert page.locator(".mini canvas").count() == 2
    click("scale:2")
    click("basis:1")
    with page.expect_download() as download:
        click("compareExport")
    assert "peakMW" in download.value.path().read_text()
    click("live")
    for i in (4, 7, 8, 2, 11):
        click(f"tab:{i}")
    for i in range(6):
        click(f"scenario:{i}")
    assert not errors
    page.close()


def test_simulations_do_not_call_backend(browser):
    page = browser.new_page()
    page.goto(build().as_uri())
    page.locator("canvas").wait_for()
    assert page.evaluate("""()=>{
      const c=document.querySelector("fire-watch-za");
      c.data.demo=false;
      const original=JSON.stringify(c.data);
      const calls=[];
      c.hass={user:{is_admin:true},callWS:cmd=>calls.push(cmd)};
      c.click("tab:11");
      for(let i=0;i<6;i++)c.click("scenario:"+i);
      return !calls.length&&JSON.stringify(c.data)===original&&c.root.querySelector('.drill')!=null;
    }""")
    page.close()


def test_deep_link_and_delta(browser):
    page = browser.new_page()
    page.goto(build().as_uri() + "?fwza=sample")
    page.locator("canvas").wait_for()
    assert page.evaluate("""async()=>{
      const c=document.querySelector('fire-watch-za');
      const base={...c.data,demo:false,revision:12,window:24};
      c._hass={user:{is_admin:true},callWS:async cmd=>cmd.revision===12?
        {...base,rows:null,size:3,revision:13,delta:{keep:2,rows:[base.rows[1]]}}:base};
      c.data=null;
      await c.read();
      if(c.tab!==3||c.openId!=="sample")return false;
      await c.read();
      return c.data.rows.length===3&&c.data.rows[0]===base.rows[1]&&c.data.rows[1]===base.rows[2];
    }""")
    page.close()


@pytest.mark.parametrize("count", [75000, 250000])
def test_large_row_history(browser, count):
    page = browser.new_page()
    page.goto(build().as_uri())
    page.locator("canvas").wait_for()
    assert page.evaluate(
        """count=>{
        const c=document.querySelector('fire-watch-za');
        const sample=c.near[0];
        c.data.rows=Array.from({length:count},(_,i)=>[c.data.now-i*30,...sample.slice(1)]);
        c.click("tab:1");c.click("span:720");
        c.playAt(c.data.now-3600);
        return c.visible.length===3600 && c.near.length===3600
    }""",
        count,
    )
    page.close()


@pytest.mark.parametrize("span", [24, 168, 720])
def test_live_load_respects_configured_chart_range(browser, span):
    page = browser.new_page()
    page.goto(build().as_uri())
    page.locator("canvas").wait_for()
    requested = page.evaluate(
        """async span=>{
      const c=document.querySelector('fire-watch-za');
      const sample=c.data;
      c.setConfig({range:span});
      let sent;
      c._hass={callWS:async cmd=>{sent=cmd;return {...sample,demo:false,window:span}}};
      c.data=null;
      await c.read();
      return sent.window
    }""",
        span,
    )
    assert requested == span
    page.close()


@pytest.mark.parametrize("width", [320, 390, 768, 1280])
@pytest.mark.parametrize("lang", ["en", "af"])
def test_intelligence_views(browser, width, lang):
    page = browser.new_page(viewport={"width": width, "height": 900})
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.goto(build().as_uri())
    page.locator("canvas").first.wait_for()
    page.set_default_timeout(5000)
    page.evaluate("lang=>document.querySelector('fire-watch-za').setConfig({language:lang})", lang)

    def click(key):
        page.locator(f'[data-do="{key}"]').first.click()
        assert page.locator(".frame").evaluate("el=>el.scrollWidth<=el.clientWidth+1"), key

    click("tab:12")
    assert page.locator(".airtiles article").count() == 6
    click("tab:13")
    assert page.locator(".calendar5 i").count() == 365
    click("tab:8")
    assert page.locator(".loft-grid i.on").count() >= 6
    click("tab:5")
    page.locator("#directory").fill("Tshwane")
    assert page.locator(".content .row.list:visible").count() == 1
    click("tab:7")
    page.locator("#groupNote").fill("<img src=x onerror=alert(1)>")
    click("note")
    assert not page.locator(".investigation img").count()
    with page.expect_download() as file:
        click("exportGroup")
    assert "unconfirmed" in file.value.path().read_text()
    click("follow")
    click("first")
    click("sync")
    click("unfollow")
    click("span:6")
    click("live")
    click("layers")
    page.locator('[data-layer="footprints"]').check()
    page.locator('[data-layer="repeat"]').check()
    click("layers")
    assert not errors
    page.close()


@pytest.mark.parametrize(
    "kind",
    [
        "overview",
        "map",
        "smoke",
        "properties",
        "weather",
        "air",
        "timeline",
        "status",
        "compass",
        "exposure",
        "nearest",
        "health",
        "history",
        "sources",
        "maintenance",
        "outlook48",
        "evidence",
    ],
)
def test_modules(browser, kind):
    page = browser.new_page(viewport={"width": 390, "height": 900})
    page.goto(build().as_uri())
    page.locator("canvas").first.wait_for()
    assert page.evaluate(
        """kind=>{
        const card=document.createElement("fire-watch-za-"+kind);
        card.data=document.querySelector("fire-watch-za").data;
        document.body.append(card);card.setConfig({});
        const frame=card.shadowRoot.querySelector('.frame');
        card.click('tab:8');
        if(card.widget||!card.root.querySelector('.loft'))return false;
        card.click('returnWidget');
        return card.widget===kind&&frame.scrollWidth<=frame.clientWidth+1&&
            card.shadowRoot.querySelector("main").childElementCount>0
    }""",
        kind,
    )
    page.close()


def test_shared_reads(browser):
    page = browser.new_page()
    page.goto(build().as_uri())
    page.locator("canvas").first.wait_for()
    assert page.evaluate("""async()=>{
        const card=document.querySelector("fire-watch-za");
        const sample={...card.data,demo:false};
        let calls=0;
        const hass={connection:{},callWS:async()=>{calls++;return sample}};
        const cards=["air","overview"].map(name=>{
            const el=document.createElement("fire-watch-za-"+name);
            el.setConfig({});el._hass=hass;return el;
        });
        await Promise.all(cards.map(el=>el.read()));
        return calls===1&&cards.every(c=>c.data.now===sample.now)
    }""")
    page.close()


def test_disconnected_status_and_reconnect(browser):
    page = browser.new_page()
    page.goto(build().as_uri())
    page.locator("canvas").first.wait_for()
    assert page.evaluate("""async()=>{
        const card=document.querySelector("fire-watch-za");
        card.data={...card.data,demo:false};
        card._hass={connection:{},callWS:async()=>{throw Error('offline')}};
        await card.read();
        if(!card.root.querySelector('header').textContent.includes('Offline')||
           !card.root.querySelector('.banner').textContent.includes('last update'))return false;
        card._hass={connection:{},callWS:async()=>({...card.data})};
        await card.read();
        return !card.offline&&!card.error&&!card.root.querySelector('header').textContent.includes('Offline')
    }""")
    page.close()


def test_actions_wait_for_refresh_and_keep_place(browser):
    page = browser.new_page()
    page.goto(build().as_uri())
    page.locator("canvas").first.wait_for()
    assert page.evaluate("""async()=>{
        const c=document.querySelector('fire-watch-za');
        c.data={...c.data,demo:false};const place=c.place.id;
        const calls=[];let release;
        c._hass={connection:{},callWS:async cmd=>{
            calls.push([cmd.action,cmd.place]);
            if(cmd.action==='read')await new Promise(r=>release=r);
            return {...c.data};
        }};
        const read=c.read(),ack=c.read('ack',{id:'x'}),test=c.read('test');
        c.idPlace=c.data.places[1].id;
        if(calls.length!==1)return false;
        release();await Promise.all([read,ack,test]);
        return calls.map(a=>a[0]).join()==='read,ack,test'&&calls.every(a=>a[1]===place)&&c.message==='Test sent'
    }""")
    page.close()


@pytest.mark.parametrize("width", [320, 390, 820, 1366])
def test_new_command_centre(browser, width, tmp_path):
    page = browser.new_page(viewport={"width": width, "height": 920})
    page.set_default_timeout(5000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(build().as_uri())
    page.locator("canvas").first.wait_for()

    def act(key):
        page.evaluate("key=>document.querySelector('fire-watch-za').click(key)", key)
        assert page.locator(".frame").evaluate("a=>a.scrollWidth<=a.clientWidth+1"), key

    assert page.locator(".steps6 button").count() == 24
    act("height6:2")
    act("hour6:5")
    act("layer6")
    page.locator("#preset6").fill("My view")
    page.locator("#still6").check()
    act("store6")
    act("layer6")
    act("load6:0")
    assert page.locator(".frame.still6").count()
    act("tab:3")
    act("preview6")
    assert "transitions" in page.locator("#estimate6").inner_text()
    act("tab:5")
    page.locator("#pack6name").fill("Family")
    page.locator("#pack6access").fill("<img src=x>")
    act("planStore6")
    assert not page.locator(".form6 img").count()
    with page.expect_download() as pack:
        act("pack6")
    assert "Family" in pack.value.path().read_text(encoding="utf8")
    act("tab:7")
    assert page.locator("#case6").count()
    act("tab:1")
    act("session6")
    act("zoom6:in")
    act("resume6:0")
    with page.expect_download() as event:
        act("export6")
    path = tmp_path / "private.html"
    event.value.save_as(path)
    page.goto(path.as_uri())
    page.locator("button").click()
    assert "observations" in page.locator("pre").inner_text()
    assert not errors
    page.close()


def test_worker_and_virtual_scrolling(browser):
    page = browser.new_page()
    page.goto(build().as_uri())
    page.locator("canvas").first.wait_for()
    assert page.evaluate("""async()=>{
        const c=document.querySelector("fire-watch-za");
        const r=c.near[0],now=c.data.now;
        const rows=Array.from({length:500000},(_,i)=>[now-i,...r.slice(1,7),now-500000+i]);
        const sorted=await c.order6(rows);
        if(!sorted||sorted[0][0]!==0||sorted[1][0]!==499999)return false;
        c.data.rows=rows.slice(0,3000);c.render();
        const box=c.root.querySelector(".virtual6");box.scrollTop=5400;box.onscroll();
        return box.querySelectorAll("button").length<=12&&box.querySelector('[data-do="select:100"]')!=null
    }""")
    page.close()


@pytest.mark.parametrize("width", [320, 390, 820, 1366])
def test_horizon_tools(browser, width):
    page = browser.new_page(viewport={"width": width, "height": 920})
    page.set_default_timeout(3500)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.goto(build().as_uri())
    page.wait_for_selector(".hero6")

    def act(action):
        page.evaluate("action=>document.querySelector('fire-watch-za').click(action)", action)
        assert page.locator(".frame").evaluate("f=>f.scrollWidth<=f.clientWidth+1"), action

    act("hour6:24")
    assert "High uncertainty" in page.locator(".day7").inner_text()
    assert page.locator(".steps6 button").count() == 24
    act("tab:8")
    assert page.locator(".route7").count() == 1
    assert "Forecast accuracy" in page.locator(".content").inner_text()
    act("tab:6")
    assert page.locator(".compare7 button").count() >= 2
    act("tab:7")
    assert page.locator("#case7").count()
    act("archiveList7")
    assert page.locator("#case7").count() == 0
    act("tab:3")
    act("simulate7")
    assert "No messages sent" in page.locator("#simulation7").inner_text()
    act("tab:1")
    act("mark7:123")
    assert page.locator("#minute70").input_value() == "123"
    assert page.locator("#minute71").input_value() == "1439"
    act("link7")
    act("mark7:1950")
    assert page.locator("#minute70").input_value() == "510"
    act("saveCompare7")
    act("mark7:30")
    act("restore7:0")
    assert page.locator("#minute71").input_value() == "510"
    act("comparePlay7")
    page.wait_for_timeout(130)
    assert int(page.locator("#minute70").input_value()) > 510
    act("tab:0")
    page.locator(".tune7 summary").click()
    page.locator("#scheme7").select_option("night")
    assert page.locator(".night7").count()
    page.locator("#size7places").select_option("large")
    assert page.locator(".panel7.large7").count()
    act("up7:4")
    page.locator("#size7board").select_option("hidden")
    assert not page.locator(".board").is_visible()
    act("reset7")
    assert page.locator(".board").is_visible()
    assert not errors
    page.close()


@pytest.mark.parametrize(
    "widget,selector", [("corridor", ".route7"), ("comparison", ".compare7"), ("accuracy", ".panel7")]
)
def test_comparison_cards(browser, widget, selector):
    page = browser.new_page(viewport={"width": 380, "height": 700})
    page.goto(build().as_uri())
    page.evaluate(
        "widget=>document.querySelector('fire-watch-za').setConfig({widget,theme:'night'})", widget
    )
    assert page.locator(selector).count()
    assert page.locator(".frame").evaluate("a=>a.scrollWidth<=a.clientWidth+1")
    page.close()


def test_cross_property_wind_sampling(browser):
    page = browser.new_page()
    page.goto(build().as_uri())
    page.evaluate("""()=>{
      const card=document.querySelector('fire-watch-za'),h=card.snap.outlook[0];
      const {latitude,longitude}=card.place.location;
      h.point=[card.data.now,latitude,longitude-.15,'N21'];
      const station={id:"sample",name:"West garden",location:{latitude,longitude:longitude-.075}};
      card.data.places.push(station);
      card.data.snap.sample={outlook:[{time:h.time,levels:[[10,90]]}]};
      card.click("tab:8")
    }""")
    assert "West garden" in page.locator(".route7").inner_text()
    assert "Conflicting winds" in page.locator(".route7").inner_text()
    page.evaluate("""()=>{
      const c=document.querySelector('fire-watch-za');c.data.places.pop();c.render()
    }""")
    assert "West garden" not in page.locator(".route7").inner_text()
    page.close()


def test_expired_comparison_keeps_current_dates(browser):
    page = browser.new_page()
    page.goto(build().as_uri())
    result = page.evaluate("""()=>{
      const c=document.querySelector('fire-watch-za');
      c.click('tab:1');
      c.date0=c.root.querySelector('#date0').options[18].value;
      c.date1=c.root.querySelector('#date1').options[15].value;
      c.render();c.click('saveCompare7');
      c.data.days=7;c.message='';c.date0=null;c.date1=null;c.render();
      const before=c.comparisonData.map(x=>x.date);
      c.click('restore7:0');
      return {before,after:c.comparisonData.map(x=>x.date),warning:c.message};
    }""")
    assert result["before"] == result["after"]
    assert "unavailable" in result["warning"]
    page.close()


@pytest.mark.parametrize("width", [320, 390, 768, 1280])
def test_command_centre_operations(browser, width):
    page = browser.new_page(viewport={"width": width, "height": 890}, reduced_motion="reduce")
    page.set_default_timeout(4500)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(build().as_uri())
    page.locator(".status8").first.wait_for()

    def act(key):
        page.evaluate("key=>document.querySelector('fire-watch-za').click(key)", key)
        assert page.locator(".frame").evaluate("el=>el.scrollWidth<=el.clientWidth+1"), key

    assert page.locator(".facts8 .tile6").count() == 3
    act("overlays8")
    for k in ["confidence", "density", "mix", "particles", "gaps", "cases", "corridor"]:
        page.locator("#layer8" + k).check()
    act("measure8")
    canvas = page.locator("canvas").first
    box = canvas.bounding_box()
    for f in (0.33, 0.61):
        canvas.click(position={"x": box["width"] * f, "y": box["height"] * 0.49})
    assert "km" in page.locator("#measurement8").inner_text()
    act("measure8")
    act("tab:8")
    act("seek8:32")
    assert "High uncertainty" in page.locator(".panel8").first.inner_text()
    assert page.locator(".source8").count() >= 2
    act("source8:1")
    assert page.locator(".selected").is_visible()
    act("close")
    act("tab:3")
    page.locator("#same8").check()
    page.locator("#join8").select_option("any")
    page.locator("#inside8").fill("6")
    act("simulate7")
    assert "No messages sent" in page.locator("#simulation7").inner_text()
    act("tab:10")
    assert page.locator(".province8").count() == 9
    act("tab:4")
    with page.expect_download() as result:
        act("diagnostics8")
    data = result.value.path().read_text()
    assert all(
        k not in data for k in ("latitude", "longitude", "mobile_app", "location", "home", "notes")
    )
    act("tab:7")
    with page.expect_download() as report:
        act("print8")
    assert "NASA FIRMS" in report.value.path().read_text("utf8")
    act("tab:1")
    page.locator("#annotation8").fill("Test <img src=x>")
    act("annotate8")
    assert not page.locator(".studio8 img").count()
    act("pause8")
    page.locator("#basis81").select_option("7")
    page.locator("#rate81").select_option("2")
    assert page.evaluate(
        "()=>document.querySelector('fire-watch-za').comparisonData.map(x=>x.time)"
    ) == ["observed", "received"]
    with page.expect_download() as session:
        act("session8")
    assert "annotations" in session.value.path().read_text("utf8")
    act("tab:0")
    act("preset8:mobile")
    act("save8")
    with page.expect_download() as layout:
        act("export8")
    page.locator("#import8").set_input_files(layout.value.path())
    page.wait_for_timeout(100)
    assert not errors
    page.close()


def test_pause_at_alert_and_cleanup(browser):
    page = browser.new_page()
    page.goto(build().as_uri())
    result = page.evaluate("""()=>{
      const c=document.querySelector("fire-watch-za");
      c.click("tab:1"); c.click("pause8");
      const t=c.data.now-1000;c.cursor=t-50;c.data.journal[0].time=t;
      let step;window.setInterval=fn=>{step=fn;return 1};
      c.click("play");step();
      const paused=c.end===t&&!c.playing;
      c.click("comparePlay7");
      c.remove();return paused&&!c.timer7
    }""")
    assert result
    page.close()


def test_receipt_overlay_province_gaps_and_simulation(browser):
    page = browser.new_page()
    page.goto(build().as_uri())
    assert page.evaluate("""()=>{
      const c=document.querySelector("fire-watch-za"),t=c.data.now,point=[t-1000,-30,25,"N20","high","N20","NRT",t];
      c.cursor=t-60;c.received=true;c.data.rows=[point];
      const cases={passes:[point.slice(0,6)]};
      if(c.casePass8(cases))return false;
      c.cursor=t;if(!c.casePass8(cases))return false;
      c.cursor=null;c.data.window=720;c.data.truncated=false;c.data.gaps=[String(Math.floor(t/86400)-3)];
      c.data.archive[c.place.id]=Array.from({length:720},(_,i)=>[t-i*3600,...Array(13).fill(null),false]);
      if(!c.national().includes("7d —"))return false;
      c.data.gaps=[];if(c.national().includes("7d —"))return false;
      c.click("tab:3");
      const r={km:10,pm:30,hold:0,join:"all",cooldown:1};
      c.rule8=()=>r;c.valid8=()=>true;
      c.data.archive[c.place.id]=[0,1,2].map(i=>{
        const f=Array(16).fill(null);f[0]=t-7200+i*3600;f[4]=[10,null,45][i];f[13]=2;f[14]=false;return f
      });
      c.simulate8();return c.root.getElementById("simulation7").innerText.includes("1 transitions")
    }""")
    page.close()


@pytest.mark.parametrize("width", [320, 390, 768, 1280])
def test_review9_workspace_and_split(browser, width):
    p = browser.new_page(viewport={"width": width, "height": 900})
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.goto(build().as_uri())
    p.locator(".brief9").wait_for(timeout=8000)

    def js(expr):
        return p.evaluate(
            "()=>{const c=document.querySelector('fire-watch-za'),q=id=>c.root.getElementById(id),act=a=>c.click(a);"
            + expr
            + "}"
        )

    assert js("return c.ranked9.length && c.root.querySelector('.map').getBoundingClientRect().top<870")
    assert js(
        "return [...c.root.querySelectorAll('.side>.review9')].every(x=>x.scrollHeight<=x.clientHeight+2)"
    )
    assert js("""act('work9');q('workspace9').value='Work <b>1</b>';act('band9');q('workspace9').value='West <img>';act('store9');
        const x=c.map.x;
        act('band9');act('load9:0');
        return c.band9&&c.map.x===x&&!c.root.querySelector('.review9 img')""")
    assert js("""act('rank9:0');act('review9');act('wind9');act('pan9:e');
        const input=q("split9");input.value=73;input.dispatchEvent(new Event("input"));
        return c.only9.size>0&&c.past&&c.split9===73&&q('swipe9').width>0&&c.comparisonMaps[0].x===c.comparisonMaps[1].x""")
    assert js("""act('all9');act('tab:10');
        const el=q('municipality9'),i=[...el.options].findIndex(o=>o.textContent.includes('Cape Town'));
        if(i<0||el.options.length!==214)return false;
        act('muni9:'+el.options[i].value);return c.tab===0&&c.muni9>=0""")
    assert js("""act('tab:3');q('regional9').value=30;q('speed9').value=20;
        q("outer_join9").value="any";const rule=c.rule8();
        return rule.regional===30&&rule.speed===20&&rule.outer_join==="any"&&document.documentElement.scrollWidth<=innerWidth+2""")
    assert not errors
    p.close()


def test_review9_private_download(browser):
    p = browser.new_page()
    p.goto(build().as_uri())
    p.evaluate(
        """()=>{const c=document.querySelector("fire-watch-za");c.click("tab:1");c.saveLocal({annotations8:[{t:c.end,text:"sensitive note"}]})}"""
    )
    with p.expect_download() as out:
        p.evaluate("""()=>document.querySelector("fire-watch-za").click("redact9")""")
    html = out.value.path().read_text("utf8")
    assert "Redacted replay" in html
    assert all(
        k not in html for k in ("sensitive note", "latitude", "longitude", "mobile_app", "https://")
    )
    p.set_content(html)
    assert "Wind km/h" in p.locator("pre").inner_text()
    p.close()


def test_specific_case_playback_ignores_unrelated_decisions(browser):
    page = browser.new_page()
    page.goto(build().as_uri())
    result = page.evaluate("""()=>{
      const c=document.querySelector("fire-watch-za"),t=c.data.now,id=c.ranked9[0].id;
      c.click("review9");
      c.data.journal=[{case:"other",place:c.place.id,time:t-1,events:{otherEvent:true}},
      {case:id,place:c.place.id,time:t-9,events:{myEvent:true}}];
      const html=c.replay9();
      const timeline=c.moments14.map(x=>x[1]).join(" ");
      return html.includes("myEvent")&&!html.includes("otherEvent")&&timeline.includes("myEvent")&&!timeline.includes("otherEvent")
    }""")
    assert result
    page.close()


@pytest.mark.parametrize("width", [360, 768, 1280])
def test_review9_studio_evidence_and_controls(browser, width):
    p = browser.new_page(viewport={"width": width, "height": 910}, reduced_motion="reduce")
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.goto(build().as_uri())
    p.locator(".plot10").first.wait_for(timeout=8000)

    def check(code):
        assert p.evaluate(
            """()=>{const c=document.querySelector("fire-watch-za"),q=id=>c.root.getElementById(id),act=a=>c.click(a);"""
            + code
            + "}"
        )

    check("""act("context10");act("load10:before");act("arrows10");
       return !c.imageStatus10&&c.root.querySelector(".path10")?.getAnimations().length===0&&c.bounds10.w>0&&!!q("delay10")""")
    check("""act("review9");act("known10");const x=c.chapters10[0];
       if(!x)return false; act("chapter10:0");
       return c.received&&c.end===x[0]&&c.col8(0)===7&&c.col8(1)===7""")
    check("""act("seen10");return !c.received&&c.col8(0)===0&&c.col8(1)===0""")
    check("""act("tab:12");const buttons=c.root.querySelectorAll(".days10 button");
       const btn=[...buttons].find(el=>!el.classList.contains("empty"));if(!btn)return false;
       btn.click();const day=c.day10;act("dayplay10:"+day);return c.past&&c.received&&Math.floor((c.end+7200)/86400)===day""")
    check(
        """act("tab:8");act("flow10:0");return c.tab===0&&c.arrows10&&c.forecast[c.hour6].time===c.snap.balance[0].at"""
    )
    check("""act("tab:3");c.place.targets=3;c.render();q("label10").value="Night";
       c.root.querySelector("[name=weekdays10]").checked=true;
       for (const el of c.root.querySelectorAll("[name=also10]"))el.checked=true;
       const rule=c.rule8();return rule.label==="Night"&&rule.weekdays.join()==="0"&&rule.also.join()==="1,2" """)
    check("""act("tab:10");const el=q("filter10");el.value="cape town";el.oninput();
       return [...q("municipality9").options].filter(el=>!el.hidden).length===2&&document.documentElement.scrollWidth<=innerWidth+2""")
    assert not errors
    p.close()


def test_review9_studio_imagery_single_request_and_late_result(browser):
    p = browser.new_page()
    p.goto(build().as_uri())
    assert p.evaluate("""()=>{const c=document.querySelector("fire-watch-za");c.click("context10");
       const requests=[];
       window.Image=class {set src(v){requests.push([this,v])}};
       c.data.demo=false;
       c.snapshot10("before");
       c.resetImages10();requests[0][0].onload();
       const url=new URL(requests[0][1]);
       return !c.images10.before&&requests.length===1&&url.hostname==="mapproxy.terrascope.be"&&url.searchParams.get("bbox").split(",").every(x=>Number.isFinite(+x))&&url.searchParams.get("layers").includes("2020")
    }""")
    p.close()


def test_review9_both_years_in_flight(browser):
    p = browser.new_page()
    p.goto(build().as_uri())
    assert p.evaluate("""()=>{const c=document.querySelector("fire-watch-za");c.click("context10");
      const requests=[];window.Image=class {set src(v){requests.push(this)}};
      c.data.demo=false;c.render=()=>{};
      c.snapshot10("before");c.snapshot10("after");requests[1].onload();requests[0].onload();
      return !!(c.images10?.after&&c.images10?.before)
    }""")
    p.close()


@pytest.mark.parametrize("width", [360, 844, 1366])
def test_review9_command_centre_11(browser, width):
    p = browser.new_page(viewport={"width": width, "height": 870})
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.goto(build().as_uri())
    p.locator(".brief11").wait_for()

    def run(js):
        return p.evaluate(
            "()=>{const c=document.querySelector('fire-watch-za'),act=a=>c.click(a),q=s=>c.root.querySelector(s);"
            + js
            + "}"
        )

    assert run("""act("layers11");act("mask11");if(q(".map")||q("#place"))return false;
      act("mask11");act("tab:8");act("wind11:2");act("paths11");act("alt11:2");act("forecast11");
      if(!c.windTimer11||!q(".path11bar")||c.alt11!==2)return false;
      act("tab:1");act("known10");act("frame11:-1");
      return c.end<c.data.now&&!c.windTimer11&&q(".tracks11")&&c.received""")
    assert run("""act("tab:3");act("template11:wind");const r=c.rule8();
      return r.sector&&r.bearing===270&&q("#cross11")!==null""")
    assert run("""act("tab:10");act("pin11:3");if(!c.saved.regions11.includes(3))return false;
      for(const widget of ["influence","investigation","matrix","rooms","confidence","briefing"]){
        c.setConfig({widget});if(!q(".lab11")||document.documentElement.scrollWidth>innerWidth+3)return false
      }
      return window.customCards.length===27""")
    assert not errors
    p.close()


@pytest.mark.parametrize("width,height", [(1536, 864), (390, 844), (320, 568), (740, 360)])
def test_fullscreen_replay(browser, width, height):
    """Real fullscreen must fill HA's viewport, including after updates and scrubbing."""
    page = browser.new_page(viewport={"width": width, "height": height})
    page.set_default_timeout(5000)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.goto(build().as_uri())

    def click(key):
        page.locator(f'[data-do="{key}"]').first.click()

    click("tab:1")
    click("span:168")
    page.get_by_role("button", name="Fullscreen replay", exact=True).click()
    page.wait_for_function("!!document.fullscreenElement")

    def check():
        assert page.locator(".map").first.evaluate("""map=>{
          const r=map.getBoundingClientRect(), root=map.getRootNode();
          const toolbar=root.querySelector('.timeline'), bounds=toolbar.getBoundingClientRect();
          return !root.querySelector("nav")?.offsetHeight && !root.querySelector(".drawer15")?.offsetHeight &&
              r.width>=innerWidth-4 && r.height>=innerHeight*.52 &&
              r.bottom<=bounds.top+1 && bounds.bottom>=innerHeight-4 &&
              toolbar.scrollHeight<=toolbar.clientHeight+1 && toolbar.scrollWidth<=toolbar.clientWidth+1 &&
              ['#scrub','#speed','.stamp','[data-do=play]','[data-do=live]','.leave-full'].every(s=>{
                const el=toolbar.querySelector(s), b=el.getBoundingClientRect();
                return b.width>0 && b.left>=0 && b.right<=innerWidth && b.top>=bounds.top && b.bottom<=innerHeight &&
                    el.contains(root.elementFromPoint(b.x+b.width/2,b.y+b.height/2));
              });
        }""")

    check()
    page.locator("#scrub").press("Home")
    page.select_option("#speed", "2")
    click("play")
    button = page.locator('.timeline [data-do="play"]')
    button.focus()
    assert button.get_attribute("aria-label") == "Pause playback"
    page.wait_for_function("""()=>{const e=document.querySelector('fire-watch-za');
        return e.end>e.data.now-168*3600}""")
    check()
    assert button.evaluate("el=>el===el.getRootNode().activeElement")
    button.press("Space")
    assert button.get_attribute("aria-label") == "Play history"
    paused = page.locator("#scrub").input_value()
    page.wait_for_timeout(450)
    assert page.locator("#scrub").input_value() == paused
    click("next")
    assert int(page.locator("#scrub").input_value()) > int(paused)
    check()
    click("live")
    page.wait_for_function("!document.fullscreenElement")
    assert page.locator("nav").is_visible()
    assert not errors
    page.close()


@pytest.mark.parametrize("kind", ["map", "timeline"])
def test_fullscreen_standalone(browser, kind):
    page = browser.new_page(viewport={"width": 1280, "height": 720})
    page.set_default_timeout(5000)
    page.goto(build().as_uri())
    page.locator("canvas").first.wait_for()
    page.evaluate(
        """kind=>{
        const card=document.createElement("fire-watch-za-"+kind);
        card.data=document.querySelector("fire-watch-za").data;
        document.body.replaceChildren(card);card.setConfig({});
    }""",
        kind,
    )
    page.locator('[data-do="full"]').first.click()
    page.wait_for_function("!!document.fullscreenElement")
    assert page.locator(".map").first.evaluate("""e=>e.clientWidth>=innerWidth-5 &&
        e.clientHeight>=innerHeight*(e.closest('.past8') ? .6 : .96)""")
    if kind == "timeline":
        button = page.locator('.timeline [data-do="play"]')
        button.click()
        button.hover()
        page.mouse.down()
        stamp = page.locator(".timeline .stamp")
        # Let a real frame boundary pass while the mouse is held down.
        page.wait_for_function(
            """before=>document.fullscreenElement.shadowRoot
            .querySelector('.stamp').textContent!==before""",
            arg=stamp.text_content(),
        )
        page.mouse.up()
        assert button.get_attribute("aria-label") == "Play history"
        page.locator(".leave-full").click()
    else:
        page.locator('.map [data-do="full"]').click()
    page.wait_for_function("!document.fullscreenElement")
    page.close()


def test_no_phone_simulator(browser):
    page = browser.new_page()
    page.goto(build().as_uri())
    page.locator("canvas").first.wait_for()
    page.evaluate("""()=>{const card=document.querySelector("fire-watch-za");
        card.place.targets=0;card.click("tab:3")}""")
    assert page.locator("#join8").count() == 1
    assert not page.locator('[data-do="saveRule6"]').count()
    page.locator('[data-do="simulate7"]').click(timeout=4000)
    assert page.locator("#simulation7").inner_text()
    page.close()


@pytest.mark.parametrize("width", [390, 1360])
def test_review9_briefing12(browser, width):
    page = browser.new_page(viewport={"width": width, "height": 940})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(5000)
    page.goto(build().as_uri())
    page.locator(".banner12").wait_for()

    def click(action):
        page.locator(f'[data-do="{action}"]').first.click()

    click("compact12")
    assert page.locator(".mini12").count() == 1
    click("compact12")
    click("layers11")
    click("overlay12:Wind")
    click("overlay12:Power")
    click("tab:8")
    assert page.locator(".rail12 button").count() == 6
    click("tab:7")
    page.locator("#case12").wait_for()
    page.locator('[data-do^="caseplay12:"]').first.click()
    card = 'document.querySelector("fire-watch-za")'
    assert page.evaluate(f"{card}.only9.size") > 0
    page.locator("#name12").fill("Observed pass")
    page.locator("#memo12").fill("<test>")
    click("mark12")
    click("recall12:0")
    assert "Known by cursor" in page.locator("#compare12").inner_text()
    click("forget12:0")
    click("tab:3")
    click("keep12")
    click("draft12:0")
    click("try12:missing")
    assert "no messages" in page.locator("#trial12").inner_text()
    click("tab:4")
    assert "System readiness" in page.locator(".frame").inner_text()
    assert not errors
    page.close()


@pytest.mark.parametrize("width", [320, 1536])
def test_review9_patch121(browser, width):
    page = browser.new_page(viewport={"width": width, "height": 825})
    page.set_default_timeout(6000)
    page.goto(build().as_uri())
    page.locator(".banner12").wait_for()
    page.evaluate(
        """()=>{const c=document.querySelector("fire-watch-za");c.click("tab:1");c.click("span:3")}"""
    )
    page.locator("#name12").fill("Short review")
    page.locator('[data-do="mark12"]').click()
    page.evaluate("""()=>document.querySelector("fire-watch-za").click("span:24")""")
    page.locator('[data-do="recall12:0"]').click()
    assert page.evaluate("""()=>document.querySelector("fire-watch-za").span""") == 3
    assert page.evaluate("""()=>{
        const c=document.querySelector("fire-watch-za"), src=c.data.rows, copy=c.data;
        let count=0;const rows=new Proxy(Array.from({length:250000},(_,i)=>[250000-i]),{get(t,k){if(!isNaN(k))count++;return t[k]}});
        c.data={...copy,rows,sorted:null};c.observations121(10,20);count=0;
        const values=c.observations121(200,204).map(r=>r[0]);c.data=copy;
        return values.join()==="204,203,202,201"&&count<60
    }""")
    page.evaluate("""()=>document.querySelector("fire-watch-za").click("tab:3")""")
    days = page.locator(".weekdays121 label")
    assert days.count() == 7
    assert days.evaluate_all(
        """els=>els.every(e=>e.offsetHeight<60&&e.scrollWidth<=e.clientWidth+1&&e.getBoundingClientRect().right<=innerWidth)"""
    )
    page.close()


@pytest.mark.parametrize("width,height", [(360, 780), (844, 390), (1536, 864)])
def test_review9_mission13(browser, width, height):
    page = browser.new_page(viewport={"width": width, "height": height}, reduced_motion="reduce")
    page.set_default_timeout(7000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(build().as_uri())
    page.locator(".pulse13").wait_for()

    def act(action):
        page.locator(f'[data-do="{action}"]').first.click()
        assert page.locator(".frame").evaluate("el=>el.scrollWidth<=el.clientWidth+1"), action

    assert page.locator(".strip13 button").count() == 6
    act("oled13")
    act("wall13")
    assert page.locator(".frame.wall13.oled13").count()
    act("wall13")
    act("layers11")
    for opt in ("Confidence", "Density", "Spread", "Declutter"):
        act("layer13:" + opt)
    act("hour13:2")
    assert page.locator(".hours13 button").count() == 24
    act("slot13:4")
    act("path13:1")
    act("tab:7")
    assert page.locator("#private13").is_checked() is False
    with page.expect_download() as download:
        page.locator('[data-do^="print13:"]').first.click()
    html = download.value.path().read_text("utf8")
    assert "Location withheld" in html and "<script" not in html and "<svg" in html
    act("tab:1")
    act("pair13")
    assert page.evaluate(
        """()=>{const c=document.querySelector('fire-watch-za');return c.linked7&&c.col8(0)===0&&c.col8(1)===7&&c.date0===c.date1}"""
    )
    act("forecast13")
    assert "Local PM2.5" in page.locator("#pair13").inner_text()
    act("days13")
    assert page.evaluate(
        """()=>{const c=document.querySelector("fire-watch-za");return c.date0!==c.date1&&!c.scope13}"""
    )
    act("tab:3")
    before = page.locator("#join8").input_value()
    act("join13:join8")
    assert page.locator("#join8").input_value() != before
    assert not errors
    page.close()


def test_review9_patch131(browser):
    p = browser.new_page()
    p.goto(build().as_uri())
    p.locator(".pulse13").wait_for()
    assert p.evaluate("""async()=>{
        const c=document.querySelector("fire-watch-za"),d=c.data;
        c.click('tab:1');c.frames.at(-1)[22].capture={members:{a:[]},partial:true};
        if(!c.recorded13().includes("additions unknown"))return false;
        c.click('tab:0');c.data=null;c._hass={connection:{},user:{is_admin:true},callWS:async()=>{throw {code:"not_loaded"}}};
        await c.read();
        if(!c.retry||!c.root.textContent.includes("reconnecting"))return false;
        c._hass={connection:{},user:{is_admin:true},callWS:async()=>({...d,demo:false})};
        await c.read();
        return !c.error&&c.attempt131===0&&!!c.root.querySelector(".pulse13")
    }""")
    p.close()


@pytest.mark.parametrize(
    ("width", "layout"), [(320, "everyday"), (844, "command"), (1366, "command"), (2560, "situation")]
)
def test_review9_command8(browser, width, layout):
    page = browser.new_page(viewport={"width": width, "height": 950})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(build().as_uri())
    page.locator(".situation14").wait_for()

    def js(body):
        return page.evaluate(
            """()=>{const c=document.querySelector('fire-watch-za'),act=a=>c.click(a),q=s=>c.root.querySelector(s),all=s=>[...c.root.querySelectorAll(s)];"""
            + body
            + "}"
        )

    assert (
        js(
            "c.config={...c.config,display14:'"
            + layout
            + "'};c.render();return q('.frame').dataset.mode14"
        )
        == layout
    )
    assert js(
        """return all('.situation14 button').length===5&&q('.situation14').getBoundingClientRect().top<q('.map').getBoundingClientRect().top&&!q('.situation14').innerText.includes('False')"""
    )
    assert js("""act('route14:8');if(all('.forecast14 button').length!==48)return false;
      act('forecast14:47');if(!q('.intel14').innerText.includes('forecast only'))return false;
      act('flow14:0');act('level14:2');c.map.draw();return !!q('.band14')&&!!q('.drift14')""")
    assert js("""act('clearflow14');act('tab:1');act('event14');act('follow14');act('four14');
      const start=q('#time14').textContent, z=c.quads14.map(x=>x.z);act('in14:1');
      if(c.quads14[1].z<=z[1]||c.quads14[0].z!==z[0])return false;
      c.playAt(c.data.now-7200);return q('#time14').textContent!==start&&all('#four14 canvas').length===4&&c.camera14&&c.auto14""")
    assert js("""act('tab:3');if(!q('#builder14'))return false;
       act('group14:');act('add14:2');act('base14');act('remove14:20');act('test14');
       return c.base14.kids[2].kids.length===2&&c.tree14.kids[2].kids.length===1&&q('#result14').innerText.includes('Requires retained')""")
    assert js("""act('tab:7');const x=c.files12[0],e=c.evidence14(x,false);
       return !e.place&&!e.notes&&!JSON.stringify(e).includes(String(x.passes[0][1]))&&e.passes.length>0&&c.evidence14(x,true).place===c.place.name""")
    assert js(
        """for(const i of [0,1,3,4,6,7,8,12]){act('tab:'+i);if(document.documentElement.scrollWidth>innerWidth+1)return false}return true"""
    )
    assert not errors
    page.close()


@pytest.mark.parametrize("width", [320, 390, 768, 1366, 2560])
def test_review9_command9(browser, width):
    page = browser.new_page(viewport={"width": width, "height": 920}, reduced_motion="reduce")
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.goto(build().as_uri())
    page.locator(".visit15").first.wait_for()

    def check(code):
        return page.evaluate(
            """()=>{const c=document.querySelector('fire-watch-za'),act=a=>c.click(a),q=s=>c.root.querySelector(s),all=s=>[...c.root.querySelectorAll(s)];"""
            + code
            + "}"
        )

    assert check("""const b=q('.visit15 button');b.focus();if(c.root.activeElement!==b)return false;
       act('size15');act('size15');if(q('.frame').dataset.size15!=='2')return false;act('size15');
       return !!q('svg #dawn15') && getComputedStyle(q('.visit15')).animationName==='none'""")
    if width == 768:
        top, bottom, first, last, map_y = check(
            """const a=q('.visit15').getBoundingClientRect(),b=q('.situation14').getBoundingClientRect();return [a.top,a.bottom,b.top,b.bottom,q('.map').getBoundingClientRect().top]"""
        )
        assert top >= first - 1 and bottom <= last + 1
        assert map_y < 830
    if width < 760:
        assert check(
            """act('drawer15');return q('.map .drawer15').getBoundingClientRect().height>0&&!!q('.drawer15 div')"""
        )
    assert check("""act('tab:8');act('source15:0');act('forecast14:3');
       if(all('.levels15 strong').length!==3||all('.axis15 button').length!==18)return false;
       act('revision15:0');return q('.axis15').innerText.includes('Outdoor')""")
    assert check("""const time=c.data.now-3600;
       c.desk.inspect15=[{time,stage:'review',case:c.files12[0].id,mode:'live',result:'matched',inputs:{pm:40},routes:[[1,'eligible'],[2,'policy']]}];
       c.data.journal=[{...c.data.journal[0],id:'evt',place:c.place.id,time,stages14:[[1,['review','observe'],null]],events:{stage14:'Review'},status:'accepted',attempts:[[1,true]],ack11:{1:time+300}}];
       act('tab:3');act('inspect15:0');
       const result=q('.decision15').innerText;
       if(!result.includes('Accepted')||!result.includes('policy')||!result.includes('review + observe'))return false;
       act('drill15');if(!q('#drill15').innerText.includes('read only'))return false;
       act('replay15');return c.end===time&&c.received&&!!c.only9&&!!q('#four14')&&q('#evidence15').innerText.includes('40')""")
    assert check("""if(q('.drawer15 [data-do=live]')||!q('.drawer15 [data-do=drawerLive15]'))return false;
       act('drawerLive15');if(c.past||c.selected15)return false;
       c.data.calendar15={20000:{N20:[10,9,7,null,null,null]}};
       act('tab:4');act('archive15');if(!q('#archive15').innerText.includes('read only'))return false;
       for(const i of [0,1,3,4,6,7,8,12]){act('tab:'+i);if(document.documentElement.scrollWidth>innerWidth+1)return false}return true""")
    assert not errors
    page.close()


def test_review9_patch151(browser):
    page = browser.new_page()
    page.goto(build().as_uri())
    page.locator(".visit15").first.wait_for()
    results = page.evaluate("""()=>{const c=document.querySelector('fire-watch-za'), H=3600,t=H*10000;
    const set=(k,value)=>Object.defineProperty(c,k,{configurable:true,value});
    const cap=(at,forecast,pm=null)=>Object.assign([at,8,90,20,pm],{22:{capture:{forecast,members:{}}}});
    set('place',{...c.place,threshold:35});
    set('snap',{...c.snap,contributors:[{...c.snap.contributors[0],parts:[],at:t,km:1,level:"supported",point:[t-100,1,1,"N20"]}]});
    set('forecast',[{...c.forecast[0],time:t,levels:[[9,90],[9,90],[9,90]],level:"unknown",pm:35}]);
    set('frames',[]);set('end',t);c.data.now=t;c.source14="removed";
    const lost=c.joint12().includes("Selected source unavailable");
    c.source14=null;
    const unknown=(c.joint12().match(/· Unknown/g)||[]).length>=3;
    set("frames",[cap(t-2*H,[[t,20],[t+H,36]]),cap(t-H,[[t,null],[t+H,20],[t+2*H,36]])]);set('past',true);
    const shift=c.revisions15().includes('shift · Unknown');
    set("files12",[{id:"other",passes:[[t-100,1,1,"N20"]]}]);c.open15=true;c.selected=[t-100,2,2,"N21"];
    const drawer=c.mapView().split('drawer15').at(-1);
    c.observations121=()=>[];set('archived',cap(t-30,[[t+H,1]]));c.data.gaps=[String(Math.floor(t/86400)-1)];set('end',t-t%86400+60);c.archived[0]=c.end-30;
    const missing=c.comparison15().includes("Capture incomplete");
    set('end',t);set('frames',[cap(t-60,[[t+H,1]]),cap(t+H+9,[[t+H,45]],23)]);set('archived',c.frames[0]);
    const now=c.comparison15();
    const node=document.createElement('div');node.id="result14";c.root.append(node);
    const stale=c.begin15('result14'),fresh=c.begin15('result14');fresh("fresh");node.innerHTML="";c.show15();stale("old");
    const stable=node.innerHTML.includes("fresh");c.treeDraft14={op:"gte",place:"x",field:"pm",value:12};c.show15();
    return {lost,unknown,shift,drawer:drawer.includes("No case")&&!drawer.includes("Case details"),missing,revision:!now.includes(">45")&&now.includes(">23"),stable,invalidated:!node.innerHTML}
    }""")
    assert all(results.values()), results
    page.close()


@pytest.mark.parametrize("width", [320, 390, 768, 1366, 2560])
def test_review9_command10(browser, width):
    page = browser.new_page(viewport=dict(width=width, height=920), reduced_motion="reduce")
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(build().as_uri())
    page.locator(".alarm16").first.wait_for()
    result = page.evaluate("""()=>{
       const c=document.querySelector('fire-watch-za'),act=k=>c.click(k),q=s=>c.root.querySelector(s);
       const a=c.data.detectors16.home,first=q(".alarm16");
       const ok={tiles:c.root.querySelectorAll(".alarm16").length===3};
       a[1].state="on";a[2].state="unavailable";c.update16();
       ok.immediate=q(".alarm16")===first&&!!q('[data-state=on]')&&!!q('[data-state=unavailable]');
       act('room16:0');ok.detail=!!q('#det16-0')&&q('#det16-0').innerText.includes('Phone alerts');
       act('drill16');ok.silent=q('#drill16').innerText.includes("Fictional");
       act('tab:1');c.playAt(c.data.now-3600);ok.history=!!q('.lane16')&&!!q('.alarm16[data-state=on]');
       act("ghost16");ok.ghost=c.ghost16;
       act("live");act("tab:8");ok.wind=q(".section16").innerText.includes('aligned');
       act("tab:6");act("order16:gaps");ok.multi=!!q('.site16');
       act('tab:0');c.snap.changes14=[[c.data.now-900,'none'],[c.data.now-600,'priority'],[c.data.now-100,'none']];c.render();
       ok.peak=q(".visit15").innerText.includes('priority')&&q(".visit15").innerText.includes("Now · none");
       c.data.demo=false;c._hass={user:{is_admin:true},states:{},connected:false};
       c.update16();ok.offline=q(".strip16").textContent.includes("Disconnected");
       c._hass.connected=true;c._hass.states[a[0].entity]={state:"on",attributes:{device_class:"smoke"},last_changed:new Date().toISOString()};
       c.update16();ok.connected=!!q('.alarm16[data-state=on]');
       c._hass.user.is_admin=false;c.update16();ok.private=!q('.alarm16');
       return ok
    }""")
    assert [k for k, v in result.items() if not v] == []
    assert not errors
    page.close()


def test_review9_alarm_privacy_and_archive(browser):
    page = browser.new_page()
    page.goto(build().as_uri())
    page.locator(".alarm16").first.wait_for()
    assert page.evaluate("""()=>{
      const c=document.querySelector('fire-watch-za'),q=s=>c.root.querySelector(s);
      const a=c.data.detectors16.home[0];
      a.state="unavailable";a.open=c.data.now-900;
      c.click('tab:12');
      if(!q('.strip16').textContent.includes("Unresolved")||!q('.rooms16'))return false;
      c.mask11=true;c.update16();
      if(q('.rooms16,.lane16,.alarm16'))return false;
      c.mask11=false;c.click("tab:1");
      c.data.demo=false;c._hass={user:{is_admin:false}};c.update16();
      return !q('.alarm16,.rooms16,.lane16')&&!c.data.detectors16.home
    }""")
    page.close()


@pytest.mark.parametrize("width", [320, 740, 1280])
def test_review9_evidence17(browser, width):
    page = browser.new_page(viewport=dict(width=width, height=800), reduced_motion="reduce")
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(build().as_uri())
    page.locator(".alarm16").first.wait_for()
    result = page.evaluate("""async()=>{
        const c=document.querySelector("fire-watch-za"),act=x=>c.click(x),q=s=>c.root.querySelector(s),checks={};
        act("tab:1");c.playAt(c.data.now-3600);act("mode17");
        checks.known=c.visible.every(r=>r[7]<=c.end)&&c.original17;
        const old=c.end;act("before17");
        checks.skip=c.end<old&&!!q(".lane16")&&!!q(".alarm16");
        act("panel17");checks.panel=!!q(".body17 .evidence17");
        const e=c.end;c.playAt(e+600);
        checks.same=q(".body17 .kicker17").textContent===q("#lanes16 .kicker17").textContent;
        act("live");act("tab:8");act("hours17:24");
        checks.wind=q(".run17").children.length===24;
        act("tab:12");act("plan17");act("queue17:official");
        checks.records=!!q("#pub17")&&c.root.querySelectorAll(".device17").length===3&&!!q(".days17");
        const calls=[];
        c.data.demo=false;
        c._hass={connected:true,user:{is_admin:true},states:{},callWS:async m=>{
          calls.push(m.action);return m.action==="shared17"?{alarms:0,clear:3,unknown:0,unresolved:0}:[{name:"Mock",states:["off","on","off"],events:[]}]
        }};
        await c.requestData17("exercise17");checks.fake=q("#output17").textContent.includes("No messages");
        act("return17");c.setConfig({shared17:true});await Promise.resolve();
        checks.private=!!q(".wall17")&&!q(".alarm16,.map,.private17")&&!c.data&&calls.join()==="exercise17,shared17";
        c.hass={...c._hass,connected:false};checks.lost=!q(".bands17");
        return checks
    }""")
    assert not errors and all(result.values()), (errors, result)
    page.close()


@pytest.mark.parametrize("width,height", [(1536, 864), (1024, 768), (390, 844), (320, 568), (740, 360)])
def test_review9_fullscreen_evidence_hit_targets(browser, width, height):
    """Evidence, zoom, and centre must receive pointer input independently."""
    page = browser.new_page(viewport={"width": width, "height": height}, reduced_motion="reduce")
    page.set_default_timeout(6000)
    page.goto(build().as_uri())
    page.locator('[data-do="tab:1"]').first.click()
    page.get_by_role("button", name="Fullscreen replay", exact=True).click()
    page.wait_for_function("!!document.fullscreenElement")

    def check():
        covered = page.locator(".map").first.evaluate("""map=>{
         const root=map.getRootNode(),pane=map.querySelector(".float17");
         const controls=[...map.querySelectorAll(".zoom button"),pane.querySelector("button")];
         return controls.filter(el=>{
             const r=el.getBoundingClientRect();
             return !r.width||!r.height||![.2,.5,.8].every(x=>[.25,.5,.75].every(y=>el.contains(root.elementFromPoint(r.x+x*r.width,r.y+y*r.height))));
         }).map(el=>el.getAttribute("aria-label"))
        }""")
        assert not covered, covered

    check()
    page.locator(".zoom [data-do=fit]").first.click()
    assert not page.locator(".float17.active17").count()
    page.locator(".float17 button").first.click()
    page.locator(".float17.active17 .evidence17").wait_for()
    check()
    page.locator(".float17 [data-do=panel17]").first.click()
    check()
    page.locator(".leave-full").first.click()
    page.wait_for_function("!document.fullscreenElement")
    page.close()


def test_review9_audit172(browser):
    page = browser.new_page()
    page.goto(build().as_uri())
    page.locator(".alarm16").first.wait_for()
    result = page.evaluate("""async()=>{
      const c=document.querySelector("fire-watch-za"), checks={}, t=c.data.now-65;
      const hour=Math.floor(c.data.now/3600)*3600;
      Object.defineProperty(c,"alarms16",{value:[{entity:"e",room:"X",kind:"gas",history:[[t,"on"],[t,"off"],[t,"on"]],edges17:["a","b","c"]}]});
      c.data.reviewed17={[c.place.id]:[["alarm",t,"a",t]]};
      checks.single=(c.queue17().match(/mark17:/g)||[]).length===2;
      c.group17={place:c.place.id,time:t,rows:c.events17.filter(e=>e[1]===t)};
      c.cursor=t;c.tab=1;
      checks.group=c.evidence17().includes("changes here");
      c.data.calendar15={};
      checks.week=(c.coverage17().match(/data-v="null"/g)||[]).length===35;
      const f=(a,x,y,v)=>{const row=[a];row[22]={capture:{forecast:[[hour,2,x,y,v]]}};return row};
      c.data.archive[c.place.id]=[f(t-4,10,0,"none"),f(t-3,10,0,"supported"),f(t-2,null,null,"unknown")];
      checks.label=c.events17.some(v=>v[3].includes("Evidence changed"));
      c.snap.contributors=[{point:[t-100,-33,18,"N20"],level:"conflict",mask17:["conflict"]}];
      c.snap.outlook=[{time:hour,level:"possible",levels:[[10,10]]}];
      checks.mask=c.wind17().includes("6 unavailable");
      c.snap.contributors[0].mask17=["possible"];
      checks.previous=c.wind17().includes("1 common hours");
      c.config={shared17:true};c.counts17={clear:3};c.checked17=Date.now()-130000;c.render();
      checks.stale=!c.root.querySelector(".bands17")&&c.root.textContent.includes("Stale");
      c.checked17=Date.now();c.counts17={clear:0};c.render();
      checks.zero=c.root.textContent.includes("No permitted");
      return checks
    }""")
    assert all(result.values()), result
    page.close()


@pytest.mark.parametrize(
    "width,height", [(320, 568), (390, 844), (740, 360), (1536, 864), (2560, 1440)]
)
def test_review9_command12(browser, width, height):
    page = browser.new_page(viewport=dict(width=width, height=height), reduced_motion="reduce")
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.goto(build().as_uri())
    page.locator(".horizon18").first.wait_for()
    checks = page.evaluate("""async()=>{
      const c=document.querySelector('fire-watch-za'),q=s=>c.root.querySelector(s),all=s=>[...c.root.querySelectorAll(s)],act=a=>c.click(a),ok={};
      const fits=()=>q('.frame').scrollWidth<=q('.frame').clientWidth+1;
      ok.home=fits()&&all('nav button').length===5&&!!q('.entries18');
      act('nav18');ok.collapse=q('.extra18').hidden;act('nav18');
      act('filter18:heat');const x=c.session18.rows[0],p=c.map.z;act("open18:0");
      ok.focus=c.tab===1&&c.end===x[1]&&!!q('[data-do=back18]');
      act('back18');ok.restore=c.tab===0&&c.map.z===p;
      act('save18');ok.checkpoint=c.checkpoint18(c.place)===c.data.now&&!c.recent18().list.length;
      act('tab:8');act('hours17:24');act('slot18:5');act('pin18');
      ok.wind=!!c.session18.pin&&all('.hours18 button').length===48&&fits();
      const old=c.snap.contributors;c.snap.contributors=[];c.render();
      ok.pinned=!!q('[data-do=pin18]')&&!c.active18;c.snap.contributors=old;
      act('tab:1');c.playAt(c.data.now-3600);act('a18');c.playAt(c.data.now-900);act('b18');act('basis18');
      ok.compare=all('.duo18 canvas').length===2&&fits();
      act("gap18:23");ok.gap=q("#detail18").textContent.includes("wind revisions");
      act('duration18');act('clip18');ok.clip=!!c.clipTimer18&&c.playing;act('live');ok.live=!c.clipTimer18&&!c.past;
      act('tab:12');act('queue17:official');
      ok.house=!!q('#publisher18')&&!!q('#incident18')&&all('.report18').length===3&&fits();
      c.data.demo=false;
      const calls=[];
      c._hass={user:{id:"fixture",is_admin:true},states:{},callWS:async m=>{calls.push(m.action);
        return m.action==="compare18"?{results:[{events:[1]},{events:[]}],count:1}:m.action==="scan18"?[{entity:"sensor.fixture",role:"pm25",unit:"ug/m3",reason:"Compatible"}]:[["Simulated",true]]}};
      await c.request18('scan18',{});ok.scan=q('#response18').textContent.includes('sensor.fixture');
      await c.request18('exercise18',{});ok.drill=q('#response18').textContent.includes("Pass");
      c.tab=8;c.render();await c.request18("compare18",{a:2,b:3});ok.rules=q('#response18').textContent.includes("would fire")&&calls.join()==="scan18,exercise18,compare18";
      c.mask11=true;c.update16();ok.private=!q('.private17,.report18,.entries18');
      return ok
    }""")
    assert not errors, errors
    assert all(checks.values()), [k for k, v in checks.items() if not v]
    page.close()


def test_review9_patch181(browser):
    page = browser.new_page(viewport={"width": 1280, "height": 850}, reduced_motion="reduce")
    page.goto(build().as_uri())
    page.locator(".horizon18").first.wait_for()
    result = page.evaluate("""async()=>{
      const c=document.querySelector('fire-watch-za'), q=s=>c.root.querySelector(s), ok={}, t=c.data.now, p=c.place, base=Math.floor(t/3600)*3600;
      const a=[t-20,p.location.latitude,p.location.longitude,'MODIS',1,'Terra',50,t], b=a.slice();b[5]='Aqua';
      const late=[t-91000,...a.slice(1)];
      c.data={...c.data,rows:[a,b],receipts18:[late],window:24};
      c.checkpoint18(p,true);
      const ids=c.events17.filter(r=>r[0]==='heat').map(r=>r[2]);
      ok.identity=new Set(ids).size===3;
      c.data={...c.data,rows:[a,b,[t-30,...a.slice(1)]]};
      ok.second=c.recent18().list.filter(x=>x[0]==="heat").length===1;
      c.data.health.weather={ok:t-50,failed:true,valid_by_place:{[p.id]:t+100}};
      c.snap.failed=[];ok.place=c.coverage18().includes('weather</strong><small>Checked');
      c.snap.failed=['weather'];c.snap.contributors=[];
      ok.fail=c.windLab().includes('Source assessment incomplete');
      c.snap.failed=[];c.snap.outlook[0]={...c.snap.outlook[0],time:base,levels:[[15,10],[null,null],[null,null]],pm:4};
      const point=[t-600,p.location.latitude,p.location.longitude,'N20'];
      c.snap.contributors=[{point,at:base,km:1,parts:[0,1,2,1],score:4,level:'conflict',mask17:['conflict']}];
      const f=[...c.frames.at(-1)];f[0]=t-10;f[22]={capture:{forecast:[[base,4,15,10,'possible']],masks17:[[point,['possible']]]}};
      Object.defineProperty(c,'frames',{value:[f],configurable:true});
      ok.change=c.windLab().includes('Earlier capture');
      delete c.frames;
      c.data.demo=false;c._hass={user:{is_admin:true,id:'test'},states:{},callWS:async()=>({count:0,history:false})};
      c.tab=8;c.render();await c.request18('compare18',{a:6,b:9});c.render();
      ok.rule=q('#rule18a').value==='6'&&q('#rule18b').value==='9'&&q('#response18').textContent.includes('History disabled');
      q('#rule18a').value='3';await c.change(q('#rule18a'));
      ok.reset=!q('#response18').textContent;
      c.data.demo=true;c.click("tab:1");c.playAt(t-23*3600);c.click("a18");
      ok.partial=q('.duo18 .legend18')?.textContent.includes('Partial');
      return ok
    }""")
    assert all(result.values()), result
    page.close()


@pytest.mark.parametrize("width,height", [(320, 640), (844, 390), (1536, 864)])
def test_review9_command13(browser, width, height):
    page = browser.new_page(viewport={"width": width, "height": height}, reduced_motion="reduce")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(build().as_uri(), timeout=90000)
    page.locator(".horizon18").first.wait_for()
    result = page.evaluate("""async()=>{
       const c=document.querySelector('fire-watch-za'),q=s=>c.root.querySelector(s),ok={},act=x=>c.click(x);
       const fits=()=>q('.frame').scrollWidth<=q('.frame').clientWidth+1;
       const t=c.data.now,rows=c.data.detectors16[c.place.id],d=rows[0];
       d.state="on";d.open=t-300;d.room="PRIVATE ROOM";
       d.phones19=[{phone:"mobile_app_private",profile:"ios_fire",online:true,last:{at:t-10,status:"Service accepted",receipt:t-8}}];
       c.render();
       ok.live=q(".emergency19")?.textContent.includes("PRIVATE ROOM")&&fits();
       act("tab:12");ok.setup=!!q("#setup19")&&q(".route19").textContent.includes("Service accepted")&&!q('[data-do^="prepare19"]')&&fits();
       act("setup19");ok.qr=q("#setup19").open&&q("#setup19 img").src.startsWith("data:image")&&fits();
       act("tab:8");ok.wind=!!q(".scroll19")&&!!q(".adjust19")&&fits();
       act("tab:1");c.playAt(t-3600);act("a18");c.playAt(t-60);act("b18");
       const slider=q('#split19');slider.value=32;slider.dispatchEvent(new Event('input'));
       ok.swipe=q(".overlap19").style.getPropertyValue("--split")==="32%"&&q("#diff19")?.textContent.includes("B")&&fits();
       ok.tracks=!!q(".row19")&&!!q(".emergency19")&&!!q("#cat19alarm");
       q("#cat19alarm").checked=true;act("list19");ok.timeline=!!q("#result19 .reasons19");
       act("print19");const body=q("#result19").innerHTML;
       ok.print=!!q("#result19 a[download]")&&!body.includes("PRIVATE ROOM")&&!body.includes("mobile_app_private")&&!body.includes(String(c.place.location.longitude));
       act("sheet19");ok.fold=q(".frame").classList.contains("fold19");act("sheet19");
       c.playAt(t-50);
       await new Promise(resolve=>setTimeout(resolve,450));
       ok.settled=!!q("#length19")&&!!q("#lanes16")&&!!q(".emergency19")&&!q(".moving19");
       c.data.demo=false;d.open=null;d.state="off";
       const calls=[];
       c._hass={user:{id:"test",is_admin:true},states:{[d.entity]:{state:"off",attributes:{device_class:d.kind}}},callWS:async x=>{calls.push(x.item.stage);return {token:"fake"}}};
       c.tab=12;c.render();await c.phone19("0-0",false);
       ok.guarded=!!q("[data-do^='confirm19']")&&calls.join()==="prepare";
       act("cancelPhone19");await c.phone19("0-0",true);
       ok.cancel=calls.join()==="prepare";
       c.mask11=true;c.update16();
       ok.hidden=!q(".restricted19,.emergency19")&&!c.root.textContent.includes("mobile_app_private");
       return ok
    }""")
    assert not errors, errors
    assert all(result.values()), [key for key in result if not result[key]]
    page.close()


def test_review9_capture191(browser):
    page = browser.new_page()
    page.goto(build().as_uri(), timeout=90000)
    page.locator(".horizon18").first.wait_for()
    result = page.evaluate("""()=>{
       const c=document.querySelector('fire-watch-za'),h=Math.floor(c.data.now/3600)*3600;
       const f=[h,null,null,14,34,19];f[12]={local:{time:h-60},indoor:{time:h}};
       Object.defineProperty(c,'frames',{get:()=>[f]});
       const text=c.local19(),el=document.createElement("div");el.innerHTML=c.dataTracks19();
       const slots=[...el.querySelectorAll(".row19")].map(e=>e.lastElementChild.textContent);
       return [text.includes("carried"),text.includes("first hourly snapshot"),slots[3].endsWith("✓?"),slots[4].endsWith("?✓")]
    }""")
    assert all(result), result
    page.close()


@pytest.mark.parametrize("width,height", [(320, 640), (844, 390), (1440, 900)])
def test_review9_air20(browser, width, height):
    page = browser.new_page(viewport={"width": width, "height": height}, reduced_motion="reduce")
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(build().as_uri(), timeout=90000)
    page.locator(".horizon18").first.wait_for()
    result = page.evaluate("""async()=>{
       const c=document.querySelector("fire-watch-za"),q=s=>c.root.querySelector(s),act=x=>c.click(x),ok={};
       const fits=()=>q(".frame").scrollWidth<=q(".frame").clientWidth+1;
       const d=c.feed20,t=c.data.now,r=d.journal[0];
       const tile=q('.situation14 [data-do="air20"]');
       ok.home=!!tile&&fits()&&(innerWidth<1200||tile.offsetWidth<q('.situation14').offsetWidth/4);
       r.room="<img src=x onerror=alert(1)>";act("air20");
       ok.chart=!!q(".graph20 svg")&&!q(".list20 img")&&fits();
       act("period20:24");ok.period=c.session18.duration20===24&&fits();
       act("entry20");ok.entry=!!q("#pm2520")&&fits();
       q("#room20").value="Draft";c.render();ok.draft=q("#room20").value==="Draft";
       act("kind20:move");ok.move=!q("#pm2520")&&!!q("#room20")&&fits();
       act("correct20:sample");ok.correct=q("#pm2520").value==="25"&&q("#pm1020").value==="34";
       ok.receipt=c.notes20(r.at).length===0&&c.notes20(r.entered).length===1;
       await act("save20");ok.demo=q("#feedback20").textContent.includes("Preview")&&d.journal.length===1;
       act("tab:1");c.playAt(t-3600);act("a18");c.playAt(t-60);act("b18");
       ok.diff=!!q(".airDiff20")&&fits();
       ok.off=!q("#cat19air").checked;
       q("#cat19air").checked=true;act("print19");
       ok.private=!q("#result19").innerHTML.includes("onerror")&&!q("#result19").innerHTML.includes("Living room");
       act("air20");c.data.air20={};delete c.place.indoor_pm;c.render();
       ok.empty=q(".hero20").textContent.includes("No indoor feed")&&fits();
       c.data.demo=false;const calls=[];
       c._hass={user:{id:"test",is_admin:true},states:{},callWS:async x=>{calls.push(x);return {passed:true}}};
       act("air20");await act("drill20");ok.silent=calls.length===1&&calls[0].item.op==="drill"&&q("#feedback20").textContent.includes("5 / 5");
       c.mask11=true;c.update16();ok.hidden=!q(".air20")&&!c.airPrivate;
       return ok
    }""")
    assert not errors, errors
    assert all(result.values()), [k for k, v in result.items() if not v]
    page.close()


@pytest.mark.parametrize("width", [360, 1366])
def test_review9_ha_appearance(browser, width):
    """Use the view's actual palette and keep open controls intact across theme changes."""
    page = browser.new_page(viewport={"width": width, "height": 900}, reduced_motion="reduce")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(build().as_uri(), timeout=90000)
    page.locator(".horizon18").first.wait_for()
    checks = page.evaluate("""()=>{
        const c=document.querySelector("fire-watch-za"), q=s=>c.root.querySelector(s),
              css=s=>getComputedStyle(q(s)), ok={}, theme=(k,v)=>c.style.setProperty("--"+k,v);
        const config=theme=>c.setConfig(theme?{theme}:{}), fits=()=>q(".frame").scrollWidth<=q(".frame").clientWidth+1;
        const setMode=darkMode=>{c.hass={themes:{darkMode}}};
        const local=value=>{const select=q("#scheme7");select.value=value;select.dispatchEvent(new Event("change",{bubbles:true}))};
        const base="rgb(240, 240, 250)",panel="rgb(247, 251, 253)",ink="rgb(33, 41, 44)";
        const editor=document.createElement("fire-watch-za-editor");editor.setConfig({});
        ok.editor=editor.shadowRoot.querySelector("[name=theme]").value==="auto";
        theme("primary-background-color",base);theme("card-background-color",panel);
        theme("primary-text-color",ink);theme("secondary-text-color","#4a4541");theme("primary-color","#003765");
        config();setMode(false);
        ok.light=!!q(".frame.light.ha-theme")&&css(".frame").backgroundColor===base&&css(".frame").color===ink&&fits();
        ok.inherit=["header",".strip16",".horizon18"].every(sel=>css(sel).backgroundColor===panel)
             &&css(".horizon18 h2").color===ink&&css(".horizon18 .control18 button").backgroundColor==="rgb(0, 55, 101)";
        theme("ha-card-background","#dadce0");
        ok.custom=css("header").backgroundColor==="rgb(218, 220, 224)";
        c.click("air20");c.click("entry20");const room=q("#room20");room.value="Draft";
        theme("primary-background-color","#101316");theme("ha-card-background","#242128");
        theme("primary-text-color","#f5faf6");setMode(true);
        ok.switch=room===q("#room20")&&room.value==="Draft"&&!q(".light")&&fits()
            &&css(".frame").backgroundColor==="rgb(16, 19, 22)"&&css(".hero20").color==="rgb(245, 250, 246)";
        c.click("tab:1");c.playAt(c.data.now-7200);
        const cursor=c.cursor;setMode(false);ok.replay=!!q(".frame.light")&&c.cursor===cursor&&c.tab===1;
        c.click("tab:0");local("night");setMode(true);
        ok.override=!!q(".night7")&&!q(".ha-theme")&&q("#scheme7").value==="night";
        local("auto");ok.reset=!!q(".ha-theme")&&!q(".night7");
        config("dark");setMode(false);ok.dark=!q(".light,.ha-theme,.night7");
        config("light");setMode(true);ok.fixed=!!q(".light")&&!q(".ha-theme");
        config("auto");c.data.detectors16[c.place.id][0].state="on";c.render();
        ok.alarm=!!q(".emergency19")&&css('.alarm16[data-state=on]').backgroundImage.includes("gradient");
        c.setConfig({widget:"map",theme:"auto"});ok.widget=!!q(".frame.ha-theme");
        c.setConfig({shared17:true,theme:"auto"});ok.private=!!q(".wall17.ha-theme")&&!q(".frame");
        return ok
    }""")
    assert not errors, errors
    assert all(checks.values()), [key for key, passed in checks.items() if not passed]
    page.close()


@pytest.mark.parametrize("width", [360, 1280])
def test_review9_readiness202(browser, width):
    """Initialisation is bounded and never hides a real alarm or an unresolved episode."""
    page = browser.new_page(viewport={"width": width, "height": 900}, reduced_motion="reduce")
    page.goto(build().as_uri(), timeout=90000)
    page.locator(".horizon18").first.wait_for()
    checks = page.evaluate("""()=>{
      const c=document.querySelector("fire-watch-za"),q=s=>c.root.querySelector(s),ok={},t=c.data.now;
      const d=c.alarms16[0],r=c.feed20;
      Object.assign(d,{open:null,state:"missing",changed:t,boots18:[[t,"missing"]],history:Array.from({length:128},(_,i)=>[t-128+i,"unknown"])});
      c.render();
      ok.boot=q(".strip16").textContent.includes("Initialising")&&c.status19(d).includes("unknown");
      d.open=t-1;c.update16();ok.open=q(".strip16").textContent.includes("Unresolved")&&!c.starting202(d);
      d.state="on";c.update16();ok.on=!!q(".emergency19")&&!c.starting202(d);
      d.open=null;d.state="missing";c.data.now=t+90;c.update16();
      ok.end=q(".strip16").textContent.includes("Missing")&&!c.starting202(d);
      c.data.now=t;d.state="off";c.click("tab:12");
      const count=()=>q("#det16-0").querySelectorAll('[data-do^="jump15:"]').length;
      ok.bounded=count()===12;
      c.click("older202:0");ok.older=count()===36;
      c.place.indoor_pm="synthetic";
      Object.assign(r,{fresh:true,gap:600,last:t,trace:Array.from({length:13},(_,i)=>[t-3600+i*300,6,t])});
      ok.flat=c.signal202()==="flat";
      r.trace=[[t-1800,2,t],[t-900,3,t],[t,3,t]];
      ok.irregular=c.signal202()==="irregular";
      r.last=t-601;ok.stale=c.signal202()==="gap";
      c.saveLocal({oled13:true,contrast9:true});c.render();
      ok.override=q(".review202 summary").textContent.includes("OLED + High contrast");
      q(".review202").open=true;
      ok.fit=q(".frame").scrollWidth<=q(".frame").clientWidth+1;
      c.click("done202");ok.checked=q(".review202 summary").textContent.includes("Reviewed");
      c.data.version="future";c.render();ok.again=!!q('[data-do="done202"]');
      c.setConfig({shared17:true});ok.mask=!q(".review202");
      return ok
    }""")
    page.close()
    assert all(checks.values()), checks


@pytest.mark.parametrize("width", [320, 390, 768, 1366])
def test_review9_daily21(browser, width):
    """Keep live detector precedence, opt-in display and private air review on every layout."""
    page = browser.new_page(viewport={"width": width, "height": 940}, reduced_motion="reduce")
    page.goto(build().as_uri(), timeout=90000)
    page.locator(".horizon18").first.wait_for()
    checks = page.evaluate("""()=>{
      const c=document.querySelector("fire-watch-za"),q=s=>c.root.querySelector(s),ok={},act=k=>c.click(k),fits=()=>q(".frame").scrollWidth<=q(".frame").clientWidth+1;
      c.setConfig({theme:"auto"});
      c.saveLocal({contrast9:true,oled13:true,scheme:"night",keep21:123});c.render();
      act("theme21");ok.restore=!!q(".ha-theme:not(.oled13,.contrast9)")&&c.saved.keep21===123;
      act("focus21");
      ok.everyday=!!q(".daily21 .today21")&&fits()&&!!q(".strip16")&&q(".map").getBoundingClientRect().top<925;
      act("review21");ok.ready=q(".review202").open&&fits();
      const report=JSON.stringify(c.snapshot21());
      ok.private=!["sensor.","latitude","longitude","mobile_app","room","service",c.place.name].some(v=>report.includes(v));
      act("quick21");ok.quick=!!q(".urgent21")&&fits()&&!!q(".emRows21 article")&&!q(".guide21");
      const d=c.alarms16[0];d.state="on";d.open=c.data.now;c.update16();
      ok.alarm=!!q(".emergency19")&&!!q('.emRows21 article[data-active="true"]');
      d.state="missing";c.update16();ok.gap=q(".emRows21").textContent.includes("Unresolved");
      act("tab:5");ok.contacts=c.root.textContent.includes("Emergency contacts");
      act("air20");act("step21:2");
      ok.guide=q(".guide21").textContent.includes("Compare readings")&&!!q(".findings21")&&fits();
      act("tab:0");act("focus21");ok.back=!q(".today21")&&!!q(".lead19")&&fits();
      c.setConfig({shared17:true});ok.hidden=!q(".urgent21,.tools21,.review202,.today21,.guide21");
      return ok
    }""")
    page.close()
    assert all(checks.values()), [k for k, v in checks.items() if not v]
