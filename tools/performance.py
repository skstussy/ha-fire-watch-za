"""Compare standalone fictional previews on one browser without contacting providers."""

import sys
from pathlib import Path
from statistics import median

from playwright.sync_api import sync_playwright

from tools.demo import build


def run(browser, path):
    page = browser.new_page(viewport={"width": 1280, "height": 920})
    page.route("https://**/*", lambda route: route.abort())
    session = page.context.new_cdp_session(page)
    page.goto(path.resolve().as_uri())
    page.locator(".situation14").wait_for()
    cold = page.evaluate("performance.now()")
    count = page.evaluate("""()=>{
      const c=document.querySelector('fire-watch-za'),r=c.near[0],k=c.desk.cases,x=Object.values(k)[0];
      for(let i=Object.keys(k).length;i<500;i++)k['fixture'+i]={...x,id:'fixture'+i};
      c.data.rows=Array.from({length:250000},(_,i)=>[c.data.now-i*30,...r.slice(1)]);
      c.click('tab:1');c.click('span:720');c.playAt(c.data.now-3600);
      return [Object.keys(k).length,c.near.length]
    }""")
    assert count == [500, 3600], count

    def heap():
        session.send("HeapProfiler.collectGarbage")
        return round(session.send("Runtime.getHeapUsage")["usedSize"] / 1048576, 2)

    before = heap()
    times = page.evaluate("""()=>{
        const c=document.querySelector('fire-watch-za'),a=[],b=[];
        for(let i=0;i<9;i++){
           let t=performance.now(); c.playAt(c.data.now-3600-i*300);a.push(performance.now()-t);
           t=performance.now();c.render();b.push(performance.now()-t)
        }
        return [a,b]
    }""")
    for _ in range(6):
        page.get_by_role("button", name="Fullscreen replay", exact=True).click(timeout=8000)
        page.wait_for_function("!!document.fullscreenElement")
        page.locator(".leave-full").first.click(timeout=8000)
        page.wait_for_function("!document.fullscreenElement")
    paint = page.evaluate("""async()=>{
        const c=document.querySelector("fire-watch-za"),times=[];
        const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
        for(let i=0;i<3;i++){
            await frame();const start=performance.now();c.render();
            await frame();await frame();times.push(performance.now()-start)
        }
        return times
    }""")
    after = heap()
    page.close()
    return [
        round(cold, 2),
        *[round(median(x), 2) for x in times],
        before,
        after,
        path.stat().st_size,
        round(median(paint), 2),
        *[round(sorted(x)[int(0.95 * len(x))], 2) for x in times],
    ]


if __name__ == "__main__":
    paths = [Path(sys.argv[1]), build()]
    with sync_playwright() as engine:
        browser = engine.chromium.launch(channel="msedge")
        for n in range(3):
            for k in [0, 1] if n % 2 == 0 else [1, 0]:
                print(k, run(browser, paths[k]), flush=True)
        browser.close()
