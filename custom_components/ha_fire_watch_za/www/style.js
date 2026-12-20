export const styles = `
:host{display:block;container-type:inline-size;font-family:"Segoe UI",Roboto,Arial,sans-serif;font-variant-numeric:tabular-nums;line-height:1.4;font-size:14px}
*{box-sizing:border-box}button,select,input{font:inherit}button,select{cursor:pointer;color:inherit;background:transparent;border:0;display:inline-flex;gap:7px;align-items:center;justify-content:center;border-radius:10px;padding:9px 11px;min-height:35px;font-weight:600;font-size:13px}
option{background:var(--panel);color:var(--ink)}button:hover,summary:hover,select:hover{background:var(--soft)}button:focus-visible,select:focus-visible,canvas:focus-visible{outline:2px solid #ffad67;outline-offset:-2px}
button:disabled{opacity:.45;cursor:default}input{accent-color:var(--orange)}a{color:var(--blue);text-decoration:none}a:hover{text-decoration:underline}svg{vertical-align:middle;flex:none}
.frame{--base:#0e151b;--panel:#151f27;--line:#2b3741;--soft:#23313c;--ink:#f1f5f7;--dim:#a3b3bf;--orange:#ff9851;--blue:#88d6fa;--green:#72dfb3;--warm:#372920;--red:#ff956f;position:relative;border:1px solid var(--line);border-radius:20px;overflow:hidden;color:var(--ink);background:var(--base);box-shadow:0 10px 34px #02080d24}
.light{--base:#f2f5f7;--panel:#fff;--line:#d6dfe5;--soft:#e5edf1;--ink:#132630;--dim:#4f626d;--orange:#b3460b;--warm:#ffede0;--blue:#126890;--red:#b33c15;--green:#10765e}
header,nav,.row,.title,.toolbar,.switch,footer,.stack,.reading,.links{display:flex;align-items:center;gap:10px}.row,.title,.toolbar,footer,.reading{justify-content:space-between}
header{padding:17px 21px 15px;gap:12px;background:var(--panel)}header img{width:44px;height:44px}h1,h2,h3,p{margin:0}
h1{font-size:21px;letter-spacing:-.65px;font-weight:700;white-space:nowrap}h1 span{color:var(--orange)}h2{font-size:17px;letter-spacing:-.35px}h3{font-size:14px}p,small,.dim{color:var(--dim);font-size:12px}
.grow{flex:1;min-width:0}.pill,.caps,.micro{font-size:10px;font-weight:700;letter-spacing:1.35px;text-transform:uppercase}.caps{color:var(--dim)}.micro{letter-spacing:.65px}
.pill{display:inline-flex;align-items:center;gap:6px;background:var(--warm);color:var(--orange);padding:5px 9px;border-radius:7px;letter-spacing:.8px;white-space:nowrap}.pill.ok{background:color-mix(in srgb,var(--green) 12%,transparent);color:var(--green)}
.dot{width:7px;height:7px;border-radius:50%;display:inline-block;background:currentColor}.location,.switch,.ghost{background:var(--soft);border:1px solid var(--line)}.location{border-radius:10px;padding-left:10px;display:flex;align-items:center;gap:2px}.location select{max-width:170px;padding-left:4px}
nav{padding:0 21px;gap:20px;background:var(--panel);border-bottom:1px solid var(--line);overflow:auto;scrollbar-width:none}nav button{border-bottom:2px solid transparent;padding:12px 2px;border-radius:0;white-space:nowrap;color:var(--dim)}nav .active{color:var(--orange);border-color:currentColor}
.content{padding:16px;display:grid;gap:14px}.board{display:grid;grid-template-columns:minmax(0,1fr) minmax(310px,31%);gap:14px;align-items:start}
.card,.map{border:1px solid var(--line);background:var(--panel);border-radius:15px;overflow:hidden;min-width:0}
.stack{flex-direction:column;align-items:stretch;gap:14px;min-width:0}.pad{padding:17px}.title{margin-bottom:14px}.title h2,.title h3,.label{display:flex;gap:8px;align-items:center}.title svg{color:var(--orange)}
.map{position:relative;height:clamp(420px,42cqw,640px);background:#102231;color:#fff;isolation:isolate}
canvas{display:block;width:100%;height:100%;touch-action:none;cursor:grab}canvas:active{cursor:grabbing}
.float,.zoom,.legend,.credit,.pop,.selected{position:absolute;z-index:1}.glass,.zoom,.legend,.credit,.pop,.selected{background:#0c151fea;border:1px solid #ffffff27;box-shadow:0 4px 12px #0002;backdrop-filter:blur(12px);border-radius:10px}
.map button:hover{background:#30404e}.map .chosen,.map .active{background:#334955;color:#ffb16f}
.float{top:14px;left:14px;right:14px;display:flex;justify-content:space-between;pointer-events:none;align-items:start;gap:8px}.float>*{pointer-events:auto}.glass{display:flex;gap:2px;padding:3px;align-items:center}.glass button{padding:7px 10px;min-height:31px;border-radius:7px;font-size:12px}
.zoom{bottom:39px;right:14px;display:grid}.zoom button{width:38px;height:38px}.zoom button+button{border-top:1px solid #ffffff22}
.legend{left:50%;bottom:31px;transform:translateX(-50%);font-size:11px;padding:8px 12px;display:flex;gap:12px;align-items:center;white-space:nowrap}.legend i{margin-right:4px}.credit{bottom:4px;left:6px;font-size:10px;max-width:98%;padding:2px 7px;color:#e2edf2;border:0}.credit a,.selected a{color:#afe3ff}.pop{top:62px;right:13px;width:230px;padding:12px;max-height:calc(100% - 74px);overflow:auto;z-index:4}.pop label{display:flex;align-items:center;padding:6px;gap:6px;font-size:13px}.pop input{width:17px;height:17px}
.selected{bottom:29px;left:14px;padding:14px;width:min(315px,calc(100% - 77px));z-index:2}.selected p,.map small{color:#cad4de}.selected button{font-size:12px}.selected .row{margin-bottom:6px}
.timeline{padding:14px 16px}.timeline .title{margin:0 0 9px}.switch{padding:3px;gap:2px;border-radius:9px}.switch button{font-size:11px;padding:5px 10px;min-height:24px;border-radius:6px}.switch .active{color:var(--ink);background:var(--panel);box-shadow:0 1px 4px #0002}
.chart{height:50px;position:relative;margin:4px 6px 0}.bars{display:flex;align-items:end;gap:2px;height:40px}.bars i{flex:1;background:var(--orange);border-radius:2px 2px 0 0;min-width:0}.chart input{position:absolute;left:-8px;bottom:-3px;width:calc(100% + 16px);margin:0;cursor:ew-resize}.ticks{display:flex;justify-content:space-between;font-size:10px;color:var(--dim);margin:6px 0 10px}
.primary{background:#ff8a3c;color:#1c130f;border:0}.primary:hover{background:#ffab61}.round{width:36px;height:36px;padding:6px;border-radius:50%}.accent{color:var(--orange)}.blue{color:var(--blue)}.muted{color:var(--dim)}.good{color:var(--green)}
.toolbar{gap:6px;flex-wrap:wrap}.toolbar button{padding:7px}.toolbar select{max-width:66px;padding:4px}
.wind{background:radial-gradient(circle at 90% 30%,#3086aa1c,transparent 45%),var(--panel)}
.wind .title{margin-bottom:10px}.wind .title svg,.air .title svg{color:var(--blue)}.big{font-size:27px;font-weight:650;letter-spacing:-1px;line-height:1.18}.big small{letter-spacing:0;font-weight:500}
.reading{gap:4px}.compass{width:100px;max-width:38%}.notice{background:var(--warm);color:var(--orange);padding:11px 13px;border-radius:11px;margin-top:11px;font-size:13px}.notice p{color:var(--ink);line-height:1.5;margin-top:4px}.notice.neutral{background:var(--soft);color:var(--ink)}
summary{cursor:pointer;font-weight:600;font-size:12px;padding:7px 0}
.spark{width:100%;height:48px;display:block;margin:5px 0}.divider{border-top:1px solid var(--line);padding-top:12px;margin-top:12px}
.obs{display:grid;grid-template-columns:12px 1fr auto;gap:10px;width:100%;text-align:left;border-radius:0;padding:11px 16px;border-top:1px solid var(--line);font-size:13px}.obs small{font-size:11px;font-weight:400}.obs .dot{width:9px;height:9px}.obs strong{font-size:14px}.obs>span:last-child{text-align:right}
.scroll{max-height:310px;overflow:auto}.more{width:100%;color:var(--blue);border-top:1px solid var(--line);border-radius:0}
.banner{background:var(--warm);color:var(--orange);font-weight:600;padding:10px 16px;font-size:12px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr));gap:14px}
.links{gap:16px;flex-wrap:wrap;font-size:12px}.list{padding:12px 0;border-bottom:1px solid var(--line)}.list:last-child{border:0}.list p{margin-top:4px}.list b{overflow-wrap:anywhere}
footer{flex-wrap:wrap;padding:2px 18px 16px;color:var(--dim);font-size:11px}footer a{color:var(--dim);text-decoration:underline}.footlinks{display:flex;gap:12px}.footlinks button{font-size:11px;padding:0;color:inherit}
.metrics{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.metrics b{display:block;font-size:18px}.metrics div{padding:11px;background:var(--soft);border-radius:10px}.table{overflow:auto}table{min-width:520px;width:100%;border-collapse:collapse;font-size:13px}td,th{text-align:right;border-bottom:1px solid var(--line);padding:10px}th{color:var(--dim)}.numb{color:var(--ink);font-weight:700;font-size:20px}
.error{color:var(--red)}.strip{height:10px;display:flex;gap:1px;margin:5px 0 10px}.strip i{flex:1;background:var(--soft)}.strip i.yes{background:var(--green)}.strip i.no{background:var(--red)}
@container(min-width:861px){.board .air-extra{display:none}.board .scroll{max-height:320px}} @container(max-width:860px){.overview{display:none}} @container(max-width:860px){.board{grid-template-columns:1fr}.side{display:grid;grid-template-columns:1fr 1fr;align-items:start}.side .observations{grid-column:1/-1}.map{height:440px}nav{gap:16px}.hide-md{display:none}}
@container(max-width:590px){header{gap:7px;padding:12px 11px}header img{width:35px;height:35px}h1{font-size:17px}header small{font-size:10px}.location select{max-width:94px;font-size:12px}.location{padding-left:6px}nav{padding:0 10px;gap:10px;justify-content:space-between}nav button{font-size:11px;gap:4px;flex-direction:column;padding:8px 0}.content{padding:9px;gap:10px}.stack,.board{gap:10px}.side{display:flex;align-items:stretch}.map{height:390px}.timeline{padding:12px}.float{left:9px;right:9px;top:8px}.legend{bottom:25px;gap:7px;font-size:10px;padding:5px 7px}.hide-sm{display:none}.pad{padding:14px}.toolbar{gap:3px}.toolbar .row{gap:2px}.toolbar button{font-size:12px}.title h2{font-size:15px}.metrics{grid-template-columns:1fr 1fr}.credit{font-size:9px}.zoom{bottom:55px}.glass button{padding:7px}.title{gap:4px}.switch button{padding:4px 7px}.ticks{font-size:9px}.frame{border-radius:14px}}
@container(max-width:365px){.toolbar .stamp{width:100%;order:3}.legend{left:45%}.location svg,.small-off{display:none}.location select{max-width:78px}.switch button{padding:3px 5px}.title h2{font-size:14px}.map{height:350px}.float button{font-size:11px}.selected{left:6px;width:calc(100% - 59px)}}
.frame{--panel:#121e29;--base:#0a131d;--soft:#1c2b39;--line:#263949;--orange:#ff9f60;--blue:#83d5ee;font-variant-numeric:tabular-nums}
.frame.light{--panel:#fff;--base:#f3f6f8;--line:#d3dee4;--soft:#e7eef2;--orange:#ad470b;--blue:#116589}
header{background:linear-gradient(115deg,color-mix(in srgb,var(--orange) 8%,var(--panel)),var(--panel) 42%)}
nav{gap:22px}nav .active{box-shadow:inset 0 -12px 20px -20px var(--orange)}
.headlines{display:grid;grid-template-columns:repeat(5,1fr);gap:10px}
.headline,.estate{display:flex;flex-direction:column;align-items:stretch;text-align:left;background:var(--panel);border:1px solid var(--line);padding:15px 17px;gap:6px;border-radius:14px;min-width:0}
.headline{background:linear-gradient(130deg,var(--panel),color-mix(in srgb,var(--panel) 93%,var(--blue)))}
.headline:nth-child(-n+2){background:linear-gradient(130deg,var(--panel),color-mix(in srgb,var(--panel) 92%,var(--orange)))}
.headline>span{display:flex;align-items:center;gap:7px;color:var(--dim);font-size:12px;font-weight:550}
.headline svg{color:var(--blue)}.headline:nth-child(-n+2) svg{color:var(--orange)}
.headline strong{font-size:clamp(19px,2.25cqw,29px);line-height:1.12;letter-spacing:-.8px}
.headline small,.estate p{font-weight:400}.headline:hover,button.estate:hover{border-color:var(--orange);background:var(--soft)}
.places-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,275px),1fr));gap:12px;margin-top:16px}
.estate{background:linear-gradient(145deg,var(--soft),var(--base));padding:18px;gap:9px;overflow-wrap:anywhere}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:6px 0}.pair strong{display:block;font-size:19px;letter-spacing:-.5px}
.outlook{background:radial-gradient(ellipse at 95% 0%,color-mix(in srgb,var(--blue) 13%,transparent),transparent 55%),var(--panel)}
.hours{display:grid;grid-template-columns:repeat(24,minmax(0,1fr));gap:4px;margin:17px 0 10px}
.hours div{display:grid;justify-items:center;padding:10px 0;border-radius:7px;background:var(--soft);color:var(--blue);font-size:12px}
.hours span{display:block;font-size:21px}.hours .aligned{color:var(--orange);background:var(--warm);box-shadow:inset 0 -3px var(--orange)}.hours .missing{opacity:.5;color:var(--dim)}
.flow{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:hidden}
.flow-note{position:absolute;left:12px;bottom:67px;pointer-events:none;font-size:10px;padding:4px 7px;color:#ffce96;background:#101e2be8;border-radius:6px}.flow-note:empty{display:none}
.stream,.drift{fill:none;stroke:#cdf7ff;stroke-width:2;stroke-linecap:round;stroke-dasharray:6 38;animation:stream 2s linear infinite}
.drift{stroke:#ffd5a1;stroke-width:1.5;stroke-dasharray:5 17;animation-duration:3s}
@keyframes stream{to{stroke-dashoffset:-44}}
@media(prefers-reduced-motion:reduce){.stream,.drift{animation:none}}
.wide .board{grid-template-columns:1fr}.wide .map{height:76vh}.wide .side{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr))}
.timeline .title,.timeline .switch,.passbar{flex-wrap:wrap}.passbar{display:flex;gap:8px;border-top:1px solid var(--line);padding-top:5px;margin-top:7px}.passbar button{color:var(--dim);font-size:11px;padding:5px;min-height:27px}.passbar .accent{color:var(--orange)}
.content{grid-template-columns:minmax(0,1fr)}
@container(max-width:1000px){.headlines{grid-template-columns:repeat(4,1fr)}.headline:last-child{display:none}.hours{grid-template-columns:repeat(12,1fr)}}
@container(max-width:680px){nav{gap:16px}.headline{padding:10px 12px;gap:4px}.headlines{grid-template-columns:repeat(2,1fr);gap:7px}.headline>span,.headline small{font-size:11px}.hours{grid-template-columns:repeat(6,1fr)}.passbar{gap:2px}.passbar button{font-size:10px}.flow-note{bottom:59px;left:8px}.estate{padding:12px}.wide .map{height:70svh}}
@container(max-width:590px){nav{display:grid;grid-template-columns:repeat(5,1fr);gap:0 3px;padding:2px 7px 5px}nav button{min-width:0;white-space:normal;padding:5px 0;font-size:10px}.outlook .big{font-size:19px}.passbar{flex-wrap:wrap}.estate .row,.outlook .row{flex-wrap:wrap}}
:host(:fullscreen){width:100vw;height:100vh;background:#0a131d;overflow:auto;max-width:none}
:host(:fullscreen) .frame{border-radius:0}
:host(:fullscreen) .headlines,:host(:fullscreen) header,:host(:fullscreen) nav{display:none}
.frame{--base:#09121b;--panel:#101e2b;--line:#263949}
.frame.light{--base:#eaf0f4;--panel:#fff;--line:#d3dfe7}
header{border-top:2px solid var(--orange)}
nav{gap:clamp(10px,1.55cqw,24px);padding:0 17px}
nav button{font-size:12px;gap:5px}
.eyebrow{color:var(--orange);font-size:10px;text-transform:uppercase;font-weight:700;letter-spacing:2px;margin-bottom:9px}
.thresholds,.row,.list{flex-wrap:wrap}
.thresholds{display:flex;gap:8px;margin:15px 0 5px}
.thresholds span{background:var(--soft);font-weight:600;font-size:12px;border:1px solid var(--line);border-radius:18px;padding:7px 12px}
.days{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin:16px 0}
.forecast{border-radius:16px;display:flex;flex-direction:column;gap:11px;padding:20px;border:1px solid var(--line);background:linear-gradient(145deg,color-mix(in srgb,var(--blue) 9%,var(--panel)),var(--panel))}
.forecast .pill{align-self:start;color:var(--dim);background:var(--soft)}
.forecast.matched{background:radial-gradient(ellipse at 95% 0%,color-mix(in srgb,var(--orange) 18%,var(--panel)),var(--panel) 70%);border-color:color-mix(in srgb,var(--orange) 50%,var(--line))}
.matched .pill{background:var(--warm);color:var(--orange)}
.day-value{font-size:clamp(32px,4cqw,52px);letter-spacing:-2px;font-weight:700}.day-value small{font-weight:400;letter-spacing:0;margin-left:10px}
.dayline{display:flex;gap:3px}.dayline i{height:26px;background:var(--line);flex:1;border-radius:4px}.dayline .hit{background:var(--orange)}.dayline .gone{opacity:.2}
.nation{display:grid;grid-template-columns:1.1fr 1fr;align-items:center;gap:24px;padding:12px}
.nation svg{display:block;width:100%;max-height:480px;margin:10px 0;filter:drop-shadow(0 15px 22px #0002)}
.province{display:flex;justify-content:space-between;position:relative;width:100%;gap:12px;text-align:left;padding:14px 8px;border-radius:0;border-bottom:1px solid var(--line)}
.province i{height:3px;position:absolute;left:0;bottom:0;background:linear-gradient(90deg,#ce5931,#ffb873);border-radius:3px}
.tools{border-color:var(--green)}
@container(max-width:1100px){nav{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:0 4px}nav button{white-space:normal;padding:7px 0;min-width:0}}
@container(max-width:820px){.days,.nation{grid-template-columns:1fr}.nation{padding:0;gap:4px}.nation svg{max-height:300px}.forecast{padding:15px}nav button{flex-direction:column;font-size:11px}.location select{max-width:88px}}
@container(max-width:590px){nav{padding:0 6px 5px}nav button{font-size:10px;letter-spacing:-.2px}.location{padding-left:2px}header .ghost{font-size:10px;padding:5px;min-height:26px}header h1{font-size:16px}.headlines{gap:6px}.province small{display:block}.location svg{display:none}.toolbar{flex-wrap:wrap}.frame h2{overflow-wrap:anywhere}.zoom{bottom:51px}.map .zoom button{height:32px;min-height:30px}}
@container(max-width:365px){header small{font-size:9px}.location select{max-width:64px}header{gap:5px}nav{grid-template-columns:repeat(4,1fr)}}
.frame{--violet:#d1b5ff;--violet-bg:#322641}
.frame.light{--violet:#634097;--violet-bg:#f3edff}
.brief,.beacon,.decision,.matrix,.card label{display:flex;align-items:center;gap:12px}
.brief{border-radius:14px;justify-content:space-between;background:linear-gradient(112deg,var(--panel),color-mix(in srgb,var(--blue) 6%,var(--panel)));border:1px solid var(--line);padding:13px 17px}
.brief .caps{font-size:10px;color:var(--dim);display:block;letter-spacing:1.5px;margin-bottom:5px}
.brief b{margin-right:8px}.beacon{border:1px solid color-mix(in srgb,var(--orange) 30%,transparent);background:var(--warm);color:var(--orange);padding:10px;border-radius:50%}
.horizon{width:34%}.horizon div{display:flex;gap:3px}.horizon i{flex:1;height:14px;border-radius:3px;background:var(--line)}
.horizon .potential{background:var(--violet)}.gap{background:repeating-linear-gradient(125deg,var(--soft) 0 3px,var(--dim) 3px 4px)!important}
.wind .notice:not(.neutral),.wind .pill:not(.ok){background:var(--violet-bg);color:var(--violet)}
.wind .notice:not(.neutral) :is(b,summary){color:var(--violet)}
.headline:nth-child(3) svg,.horizon .caps{color:var(--violet)}
.inbox{align-items:start}.decision{width:100%;text-align:left;justify-content:space-between;padding:14px 10px;border-bottom:1px solid var(--line);border-radius:0}
.decision.chosen{background:var(--soft);border-left:3px solid var(--orange)}
.decision small{display:block;margin-top:3px}.matrix{display:grid;grid-template-columns:1fr 1fr 1fr;font-size:13px;gap:10px}.matrix b:last-child{color:var(--blue)}
.card label{justify-content:space-between;margin:7px 0}.card input:not([type=checkbox],[type=range],[type=file]){width:124px;background:var(--soft);color:var(--ink);border:1px solid var(--line);padding:7px;border-radius:8px}
.evidence{border-top:2px solid var(--orange)}.evidence .toolbar,.card .toolbar,.card .list{flex-wrap:wrap}.evidence .pair strong{font-size:15px}.card,.brief,.grid>*{min-width:0;overflow-wrap:anywhere}
.drill article{background:radial-gradient(ellipse at 90% 2%,var(--warm),transparent 75%),var(--base);border:1px dashed var(--orange);border-radius:16px;margin:18px 0;padding:clamp(18px,5cqw,60px)}
.drill .big{font-size:clamp(23px,4cqw,52px);margin:16px 0}.drill .caps{color:var(--orange)}
.mini{height:180px;margin:10px 0}.mini canvas{border-radius:12px;height:100%;width:100%;position:static}
.layout-wall .map{height:clamp(430px,59vh,900px)}.layout-wall .headline strong{font-size:clamp(20px,3cqw,44px)}
.layout-wall button,.layout-mobile button{min-height:44px}
.layout-mobile .board{grid-template-columns:1fr}.layout-mobile .content{padding:9px;gap:9px}.layout-mobile .map{height:430px}.layout-mobile .stack{gap:10px}
.contrast{--base:#000;--ink:white;--dim:#efefef;--panel:#0d1014;--line:#9cb3bd;--soft:#23313c;--orange:#ffbf69;--blue:#aedefe;--green:#83ffcb;--violet:#ecd9ff;--violet-bg:#35234c;--warm:#482413}
@container(max-width:820px){.horizon{display:none}.brief{gap:5px;padding:10px}.brief .row{justify-content:flex-start}.brief b{font-size:12px}.brief small{display:none}.brief .caps{letter-spacing:.7px}.beacon{padding:6px}.brief button{font-size:11px;flex:none}}
@container(max-width:590px){.frame .map{height:390px}.map .zoom button{width:36px;height:36px}.beacon{display:none}.brief .caps{font-size:9px}.brief button svg{display:none}.matrix{font-size:12px}.card .switch{flex-wrap:wrap}.frame .title{flex-wrap:wrap}.card .pill{white-space:normal}#mode{display:none}}
.summit{isolation:isolate;position:relative;overflow:hidden;display:grid;grid-template-columns:1fr 1.1fr .75fr;align-items:center;gap:5%;padding:20px 26px;border:1px solid #3e5668;border-radius:16px;color:#f5f8ff;background:radial-gradient(ellipse at 0 100%,#7f391b70,transparent 42%),linear-gradient(120deg,#202735,#182a38 48%,#29203e)}
.summit small,.summit .caps{color:#c7d8e9}.summit .caps{display:flex;align-items:center;gap:7px;font-size:10px}
.summit .ridges{position:absolute;inset:0;width:100%;height:100%;z-index:-1}
.headline5 h2{font-size:clamp(28px,3.4cqw,45px);letter-spacing:-1.3px;overflow-wrap:anywhere}
.flash{display:flex;gap:7px;align-items:center;color:#e1c5ff;font-size:14px;font-weight:600}
.heroaction{display:flex;flex-direction:column;align-items:flex-start;gap:4px}
.heroaction strong{font-size:22px;letter-spacing:-.6px}.heroaction button{margin-top:5px;color:#f2e6ff;background:#efe5ff16;border-color:#eacfff45}
.flow5{display:grid;grid-template-columns:42px 28px 34px minmax(26px,1fr) 62px 6px;align-items:center;gap:6px;font-size:12px}.flow5 svg{width:26px;height:29px}
.flow5 .dot{color:#cab1ff}.flow5 strong{text-align:right}.meter{height:5px;background:#8398ae33;overflow:hidden;border-radius:4px}.meter i{height:100%;display:block;border-radius:4px;background:var(--orange)}
.wind5 .caps{margin-bottom:4px}.fold{padding:0;min-height:15px;justify-self:end;color:var(--dim);font-size:11px;margin:-7px 0}
.frame nav{gap:clamp(10px,1.1cqw,22px)}.frame nav button{font-size:12px}
.frame.widget nav,.widget #mode,.widget header .hide-sm{display:none}.widget .map{min-height:320px}
.frame .content{grid-template-columns:minmax(0,1fr)}.wider .map{height:70vh}.mapfirst .board{order:-1}
.metric5,.windlevels,.airtiles{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(min(150px,100%),1fr));margin:16px 0}
.airtiles{grid-template-columns:repeat(3,minmax(0,1fr))}
.windlevels article,.airtiles article,.metric5>div{padding:18px;border-radius:13px;background:var(--soft);min-width:0}
.windlevels article{border-top:2px solid var(--tone);background:linear-gradient(140deg,color-mix(in srgb,var(--tone) 10%,var(--panel)),var(--panel))}
.windlevels strong,.airtiles strong{display:block;font-size:clamp(26px,3cqw,40px);letter-spacing:-1px}.metric5 strong{display:block;font-size:18px;overflow-wrap:anywhere}
.loft-grid{display:grid;grid-template-columns:50px repeat(24,minmax(0,1fr));gap:4px;align-items:center;margin:16px 0}
.loft-grid i,.calendar5 i{background:var(--soft);height:25px;border-radius:4px}.loft-grid .on{background:var(--violet);box-shadow:0 0 8px #aa67ff22}
.calendar5{display:grid;grid-template-rows:repeat(7,1fr);grid-auto-flow:column;grid-auto-columns:1fr;gap:3px;margin:16px 0}.calendar5 i{height:clamp(6px,1.2cqw,17px)}
.milestone{padding:10px 8px 10px 20px;margin-left:7px;border-left:1px solid var(--line);position:relative}
.milestone:before{content:"";position:absolute;left:-4px;top:16px;width:7px;height:7px;border-radius:10px;background:var(--orange);box-shadow:0 0 9px #ff882954}
textarea,.card input[type=datetime-local],.card input[type=time]{font:inherit;color:var(--ink);background:var(--soft);border-radius:10px;border:1px solid var(--line);max-width:100%;padding:8px}textarea{min-height:96px;width:100%;resize:vertical}
.card label:has(textarea){flex-wrap:wrap}.card .switch{flex-wrap:wrap}.card select{max-width:100%}.timeline .switch{justify-content:flex-start}.plan5 input[type=search]{width:100%!important}.plan5 label{flex-wrap:wrap;justify-content:flex-start}
@container(max-width:1150px){.frame nav{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:2px}.summit{gap:3%}.frame nav button{white-space:normal}.timeline .title{flex-wrap:wrap}}
@container(max-width:840px){.summit{grid-template-columns:1fr 1.25fr}.heroaction{display:none}.frame nav button{font-size:11px;flex-direction:column;min-height:42px;gap:3px;overflow-wrap:anywhere}.airtiles{grid-template-columns:repeat(2,minmax(0,1fr))}}
@container(max-width:590px){.frame nav{display:flex;gap:12px;overflow-x:auto;scrollbar-width:thin}.frame nav button{min-width:54px;white-space:nowrap}.summit{padding:14px;gap:8px;grid-template-columns:1fr}.summit .wind5{display:none}.summit .headline5 h2{font-size:25px}.airtiles article,.windlevels article,.metric5>div{padding:10px}.metric5{grid-template-columns:repeat(2,minmax(0,1fr))}.loft-grid,.calendar5{gap:2px}.windlevels{grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}.windlevels .row{flex-wrap:wrap;gap:1px}.windlevels strong{font-size:22px}.timeline .switch button{min-height:36px}.frame .card input[type=datetime-local]{width:100%}.frame .card .toolbar{justify-content:flex-start;gap:5px}}
.hero6,.tile6,.fold6,.windTools6{border:1px solid var(--line);border-radius:15px}
.hero6{position:relative;isolation:isolate;display:grid;grid-template-columns:minmax(215px,1fr) minmax(150px,.6fr) minmax(330px,1.8fr);align-items:center;gap:22px;padding:18px 24px;margin-bottom:12px;background:radial-gradient(ellipse at 5% 95%,#d754242d,transparent 55%),linear-gradient(119deg,#192936,#122333 40%,#102335 72%,#232941);overflow:hidden;color:#f1f6fc;border-color:#35516a}
.hero6:after{position:absolute;content:"";inset:0;pointer-events:none;box-shadow:inset 0 1px #a8d7ff25;border-radius:inherit}
.ridge6{position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none}
.hero6 small,.hero6 .caps,.hero6 .ticks,.hero6 p{color:#bed0df}.hero6 .caps{font-weight:700;letter-spacing:1.55px}
.heroName6 h2{font-size:clamp(22px,3.1cqw,37px);letter-spacing:-1px;line-height:1.08;margin:10px 0 12px;overflow-wrap:anywhere}
.heroName6 p{font-size:12px;margin:9px 0 14px}.status6{display:flex;align-items:center;gap:6px;color:#d4b8ff;font-size:14px}
.hero6 button.ghost{background:#2d4052;border-color:#496077;color:white}
.comp6,.mini6:has(.rose6){display:flex;flex-direction:column;align-items:center}
.rose6{display:block;max-width:178px;width:100%;filter:drop-shadow(0 4px 14px #0003)}
.heroData6,.heroName6,.ribbon6,.windTools6,.tile6,.steps6{min-width:0}
.heroData6 .caps{padding-bottom:5px}.windBar6{display:grid;grid-template-columns:48px 42px 1fr 74px;width:100%;gap:8px;font-size:12px;align-items:center;text-align:left;padding:5px 6px;background:transparent;border:1px solid transparent;border-radius:6px;color:#e1ecf9;min-height:28px}
.windBar6:hover,.windBar6.picked{background:#add7ff10;border-color:#a8d7ff26}.windBar6 strong{text-align:right}.windBar6 i{height:5px;background:#a2d0ff1f;border-radius:4px}
.windBar6 em{height:100%;display:block;border-radius:4px}.hero6 .ribbon6{margin-top:10px;border-top:1px solid #9db8d22e;padding-top:10px}
.ribbon6 .row{font-size:12px;gap:4px;flex-wrap:wrap}.steps6,.miniBars6,.coverage6>div:last-child{display:grid;grid-template-columns:repeat(24,minmax(0,1fr));gap:3px;margin:8px 0 5px}
.steps6 button,.miniBars6 i,.coverage6 i{display:block;padding:0;min-height:0;min-width:0;height:16px;border:none;border-radius:3px;background:var(--signal);opacity:.9}
.steps6 button.none{opacity:.38}.steps6 button.unknown{background:repeating-linear-gradient(125deg,#7597ab80 0 2px,#ffffff08 2px 5px)}
.steps6 button:hover,.steps6 button.chosen{outline:2px solid currentColor;outline-offset:1px;opacity:1}
.key6{display:flex;flex-wrap:wrap;gap:12px;margin:14px 0}.key6 i{width:9px;height:9px;display:inline-block;border-radius:3px}
.vision6 .steps6 .supported{background:#f7cc46}.vision6 .steps6 .possible{background:#56b4e9}.vision6 .steps6 .conflict{background:#d55e00}
.coverage6{margin:15px 0}.coverage6 i{background:var(--soft);height:10px}.coverage6 i.success6{background:#39ba99}.coverage6 i.error6{background:#e28745}
.tiles6,.form6{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,135px),1fr));gap:9px;margin:12px 0}
.tile6{background:var(--soft);padding:12px;border-radius:11px;display:grid;gap:7px;overflow-wrap:anywhere}.tile6 strong{font-size:15px}.form6{align-items:end}
.fold6{padding:11px 12px;margin:10px 0;background:var(--soft);border-radius:11px}.fold6>summary{cursor:pointer;font-weight:650;font-size:13px}.fold6[open]>summary{margin-bottom:12px}
.form6 label,.fold6 label{font-size:12px;min-width:0;display:block}.form6 input:not([type=checkbox]),.form6 select,.fold6 select,.fold6 input:not([type=checkbox]){display:block;width:100%;min-width:0;max-width:100%;margin-top:6px;background:var(--panel);color:var(--ink);border:1px solid var(--line);padding:9px;border-radius:8px}
.form6 button{white-space:normal;overflow-wrap:anywhere}.means6{display:grid;grid-template-columns:1.1fr repeat(3,1fr);gap:12px 5px;font-size:13px}.means6>*{overflow-wrap:anywhere}
.miniBars6{align-items:end;height:60px}.miniBars6 i{background:linear-gradient(#ffb356,#ed7442)}.markers6{position:relative;height:25px;margin:7px 8px;border-bottom:1px solid var(--line)}
.markers6 button{position:absolute;padding:0;min-width:14px;height:22px;border:0;background:transparent;color:#ef984d}
.passList6{display:flex;gap:6px;overflow:auto;padding:6px 0}.passList6 button{flex:none;font-size:11px}
.windTools6{padding:4px 9px;background:var(--panel);border-radius:12px}.windTools6 .toolbar{margin:0;padding:0}.windTools6 button{font-size:12px;padding:6px 9px}
.pending-action:not(:empty){padding:10px;color:var(--blue)}
@keyframes move6{from{transform:translateY(-145px);opacity:0}20%,80%{opacity:1}to{transform:translateY(145px);opacity:0}}
.mist6{animation:move6 6s linear infinite}.still6 *{animation:none!important;transition:none!important}
@media(prefers-reduced-motion:reduce){.mist6{display:none}}
@container(max-width:850px){.hero6{grid-template-columns:minmax(0,1fr) 130px;gap:10px;padding:16px}.heroData6{grid-column:1/-1}.heroData6>.row,.heroData6>.windBar6{display:none}.hero6 .ribbon6{margin:0}.heroName6 p{margin:6px 0}.comp6 small{font-size:10px}}
@container(max-width:540px){.hero6{grid-template-columns:minmax(0,1fr) 98px;gap:5px;padding:12px}.heroName6 .caps{font-size:9px;letter-spacing:.5px}.heroName6 h2{margin:6px 0;font-size:23px}.status6{font-size:12px}.heroName6 p,.heroName6 button{display:none}.steps6{gap:2px}.steps6 button{height:14px}.ribbon6 .row{font-size:11px}.means6{font-size:11px}.form6{grid-template-columns:1fr 1fr}.markers6 button{min-height:0}}

.hero6 ~ .brief .horizon{display:none}.hero6 ~ .brief{padding:8px 14px}.hero6 ~ .brief .beacon{width:30px;height:30px}
.hero6{margin-bottom:0}.card .form6 label{display:block}.card .form6 label input:not([type=checkbox]){width:100%}.hero6 ~ .brief .row{min-width:0}
.selected{animation:drawer6 .24s ease-out;max-height:75%;overflow:auto}
@keyframes drawer6{from{transform:translateX(15px);opacity:.15}to{transform:translateX(0);opacity:1}}
@media(prefers-reduced-motion:reduce){.selected{animation:none}}

/* Horizon */
.frame:not(.light){--base:#111315;--panel:#1b1e22;--soft:#292d33;--line:#34383e;--dim:#b7bcc4;--orange:#ffad63}
.frame:not(.light) .hero6{background:radial-gradient(ellipse at 32% 118%,#94401a85,transparent 54%),linear-gradient(115deg,#331f1a,#1a1c23 49%,#222934);border-color:#674532}
.frame.night7{--base:#060d21;--panel:#0d1831;--soft:#1a2c52;--line:#283c66;--orange:#69e9ff;--blue:#c9adff;--dim:#abbae0;--warm:#1f3352}
.frame.night7 .hero6{background:radial-gradient(ellipse at 28% 120%,#6643af99,transparent 65%),linear-gradient(120deg,#121134,#112e4e);border-color:#43568d}
.frame .hero6{border-radius:21px}.heroName6 h2{letter-spacing:-1.5px}
.day7,.track7,.route7,.float7{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.day7{margin:6px 0}.day7 button{min-height:30px;padding:4px 8px;font-size:12px}.day7 .active{background:var(--orange);color:var(--base)}.day7 small{margin-left:auto}
.tune7{order:-3}.tune7 summary,.tune7 label{font-size:12px;color:var(--dim)}.tune7 summary{width:max-content;cursor:pointer}.tune7[open]{border:1px solid var(--line);border-radius:14px;background:var(--panel);padding:12px}.tune7 .row,.panel7 .row{flex-wrap:wrap}
.frame .board[hidden],.dock7,.float7{display:none}.frame .board.compact7 .map{height:350px}.frame .board.large7{grid-template-columns:1fr}.board.large7 .map{height:75svh}
.frame .compact7:not(.board){padding:6px;gap:3px}.frame .compact7 .headline{padding:6px}.frame .compact7 .comp6{max-width:105px}.frame .large7:not(.board){padding:24px;font-size:16px}.large7 .headline strong{font-size:30px}.frame .fold{order:8}
.compare7{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr));gap:10px}.compare7 button{display:grid;justify-content:stretch;text-align:left;gap:10px;height:auto;min-width:0;padding:16px;background:var(--soft)}.compare7 strong{font-size:22px}.compare7 .here7{box-shadow:inset 0 0 0 1px var(--orange)}
.spark7{display:flex;gap:1px}.spark7 i{flex:1;height:18px;background:var(--line)}.spark7 .supported{background:#c1a4ff}.spark7 .possible{background:#f2c16f}.spark7 .conflict{background:#ff8858}.spark7 .unknown{background:repeating-linear-gradient(120deg,var(--dim) 0 1px,transparent 1px 4px)}
.route7{display:grid;margin:14px 0;border-left:2px dashed var(--orange);padding:14px 18px;background:linear-gradient(90deg,var(--soft),transparent)}
.evidence7{padding:10px 0;border-top:1px solid #ffffff38;font-size:12px}.week7{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));align-items:end;text-align:center;font-size:11px;gap:5px;margin-bottom:15px}.week7 i{display:block;min-height:2px;background:linear-gradient(var(--orange),var(--warm));border-radius:4px}
.track7 input{flex:1;min-width:90px;width:70%}.track7{margin-bottom:8px}.panel7 .tile6 strong small{display:block;font-size:11px;font-weight:500;white-space:normal}.panel7{overflow-wrap:anywhere}.panel7 p{margin:7px 0}
:host(:fullscreen) .content>:not(.board,.map,.timeline),:host(:fullscreen) .board>.side,:host(:fullscreen) .board .stack>:not(.map,.timeline),:host(:fullscreen) .frame:not(.past8) .timeline,:host(:fullscreen) footer,:host(:fullscreen) .dock7{display:none}
.timeline .leave-full{display:none}
:host(:fullscreen) .frame{display:flex;flex-direction:column;height:100dvh;border:0}
:host(:fullscreen) .frame .content,
:host(:fullscreen) .frame .board,
:host(:fullscreen) .frame .board>.stack:not(.side){
  display:flex;flex-direction:column;align-items:stretch;flex:1;min-height:0;gap:0;padding:0
}
:host(:fullscreen) .frame .map{flex:1;min-height:0;height:auto;border-radius:0}
:host(:fullscreen) .frame.past8 .timeline{
  display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;
  flex:none;gap:4px 16px;background:var(--panel);border-radius:0;
  padding:8px max(14px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left))
}
:host(:fullscreen) .frame.past8 .timeline>:not(.transport,.replay-basis,.chart,.ticks){display:none}
:host(:fullscreen) .timeline .chart{grid-column:1/-1;grid-row:1;margin-top:0;height:36px}
:host(:fullscreen) .timeline .bars{height:26px}
:host(:fullscreen) .timeline .ticks{grid-column:1/-1;grid-row:2;margin:0}
:host(:fullscreen) .timeline .transport{flex-wrap:nowrap;gap:6px}
:host(:fullscreen) .timeline .stamp{width:auto;order:0;white-space:nowrap}
:host(:fullscreen) .timeline .leave-full{display:inline-flex}
:host(:fullscreen) .timeline .transport button{min-width:36px;min-height:36px}
@container(max-width:800px){
  :host(:fullscreen) .frame.past8 .timeline{grid-template-columns:minmax(0,1fr)}
  :host(:fullscreen) .timeline .replay-basis{justify-content:space-between}
  :host(:fullscreen) .timeline .transport{flex-wrap:wrap;justify-content:space-between}
}
@container(max-width:510px){
  :host(:fullscreen) .timeline .replay-basis .caps{display:none}
  :host(:fullscreen) .timeline .transport{display:contents;font-size:11px}
  :host(:fullscreen) .frame.past8 .timeline{grid-template-columns:auto 1fr auto auto;gap:6px 3px}
  :host(:fullscreen) .timeline .replay-basis{grid-column:1/3;grid-row:1;justify-self:start}
  :host(:fullscreen) .timeline .transport .stamp{grid-row:1;grid-column:3/5;justify-self:end}
  :host(:fullscreen) .timeline .chart{grid-row:2}
  :host(:fullscreen) .timeline .ticks{grid-row:3}
  :host(:fullscreen) .timeline .transport button{padding:5px;font-size:11px}
  :host(:fullscreen) .timeline #speed{width:50px;justify-self:center}
}
@media(max-height:500px){
  :host(:fullscreen) .timeline .ticks,:host(:fullscreen) .timeline .replay-basis .caps{display:none}
  :host(:fullscreen) .timeline .chart{height:23px}
  :host(:fullscreen) .timeline .bars{height:14px}
  :host(:fullscreen) .map .zoom{display:flex;bottom:4px}
}
:host(:fullscreen) .float7{display:flex;position:absolute;z-index:2;bottom:82px;left:12px;max-width:70%;padding:6px;border:1px solid #ffffff44;border-radius:14px;background:#07101ee8;color:white}
@container(max-width:680px){
.frame{overflow:clip}.dock7{display:flex;position:sticky;bottom:0;z-index:4;background:var(--panel);padding:6px 4px max(6px,env(safe-area-inset-bottom));border-top:1px solid var(--line)}
.dock7 button{flex:1;flex-direction:column;gap:2px;padding:6px 0;font-size:10px;min-height:48px;border:0}
.frame:not(.widget) button:not(.steps6 button,.windBar6,.markers6 button,.map button){min-height:42px}
.frame .tune7 .pad{padding:4px}.tune7 .toolbar{gap:3px}.tune7 button{padding:4px 8px}
.frame .day7 small{font-size:10px}.frame .banner{font-size:11px;max-height:108px;overflow:auto}
.frame .steps6{gap:2px}.frame .steps6 button{min-height:34px}
}

/* Command Centre */
.frame .content{gap:12px}
.frame{--accent8:var(--orange);--shade8:color-mix(in srgb,var(--accent8) 15%,transparent)}
.frame .tune7{order:-6}.tune7 .row[draggable]{cursor:grab}
.status8{display:flex;gap:16px;align-items:center;padding:18px 20px;flex-wrap:wrap;min-width:0;border-radius:16px;order:-5;border:1px solid var(--line);border-left:3px solid var(--accent8);background:linear-gradient(112deg,var(--shade8),transparent 47%),repeating-radial-gradient(ellipse at 58% 265%,transparent 0 14px,#a6cfde0b 15px 16px,transparent 17px 26px),var(--panel)}
.status8.moderate{--accent8:#bb94fd}.status8.strong,.status8.conflicting{--accent8:#ff8a5b}.status8.none{--accent8:var(--green)}
.status8 .statusText8{flex:1 1 225px;min-width:0}.status8 h2{font-size:clamp(20px,2.4cqw,32px);font-weight:700;letter-spacing:-.8px;line-height:1.28;margin:3px 0}
.status8 small,.status8 span{font-size:12px;color:var(--dim)}.statusText8 small{font-size:10px;letter-spacing:1.9px;font-weight:750}
.radar8{display:grid;place-content:center;width:60px;aspect-ratio:1;border-radius:50%;border:1px solid var(--accent8);color:var(--accent8);background:radial-gradient(circle,var(--panel) 48%,transparent 49%),repeating-conic-gradient(var(--accent8) 0 1deg,transparent 1deg 15deg);box-shadow:inset 0 0 0 5px var(--panel),0 0 24px var(--shade8)}
.facts8{display:flex;flex-wrap:wrap;gap:12px}.facts8 .tile6{padding:4px 14px;border:0;border-radius:0;border-left:1px solid var(--line);background:none}.facts8 .tile6 strong{font-size:18px}
.wide8{flex-basis:100%}.panel8{min-width:0;overflow-wrap:anywhere}.panel8 p,.wide8 p{margin:8px 0;font-size:13px;color:var(--dim)}
.panel8 .row,.status8 .row{flex-wrap:wrap}.panel8 .source8{width:100%;text-align:left;display:flex;justify-content:space-between}.source8 small{display:block;margin-top:4px}
.plot8{position:relative;margin-top:8px}.plot8 svg{display:block;width:100%;height:104px}.plot8 input{cursor:crosshair;position:absolute;inset:0;width:100%;height:100%;opacity:0;margin:0}.plot8:focus-within{outline:2px solid var(--orange)}
.strip8,.hist8{display:flex;gap:2px;height:30px;align-items:end;margin:4px 0 9px}
.frame .strip8 button,.hist8 i{flex:1;min-width:0;padding:0;margin:0;height:100%;min-height:0;align-items:end;background:var(--soft);border-radius:2px;overflow:hidden}
.strip8 button i{width:100%;background:var(--blue)}.strip8:last-of-type button i{background:var(--green)}.strip8 button.here{outline:2px solid var(--orange)}
.hist8 i{background:linear-gradient(to top,var(--orange) var(--bar),var(--soft) var(--bar))}.hist8 i.blank,.strip8 button.blank{background:repeating-linear-gradient(120deg,var(--line) 0 2px,transparent 2px 4px)}
.province8{display:grid;width:100%;grid-template-columns:1fr 2fr 2fr;gap:12px;text-align:left;padding:6px}.province8 .hist8{margin:0}
.studio8,.tools8{margin:6px 0}.studio8 input,.tune7 input{min-width:0;max-width:100%}.chron8{max-height:410px;overflow:auto;border-left:1px solid var(--line);list-style:none;padding-left:18px}.chron8 li{padding:7px 0;position:relative}.chron8 li:before{content:'';position:absolute;left:-22px;top:13px;background:var(--orange);border-radius:8px;width:8px;height:8px}
.frame .board .stack>.panel8{width:100%}.frame .board .side{max-height:1100px;overflow:auto;scrollbar-width:thin}.frame .board .map{box-shadow:inset 0 0 0 1px #ffffff16}
.frame.layout-wall .status8 h2{font-size:32px}.frame.layout-wall .status8 .tile6 strong{font-size:24px}.layout-wall .tune7{display:none}
@container(max-width:900px){
.status8{gap:12px;padding:14px}.status8 .facts8{order:5;flex-basis:100%;justify-content:space-between;gap:3px}.status8 .facts8 .tile6{padding:3px 5px}.facts8 .tile6 strong{font-size:15px}.frame .board .side{max-height:none}
}
@container(max-width:680px){
.frame .status8{padding:12px;gap:8px}.status8 .statusText8{flex:1 1 175px}.status8 .radar8{width:42px}.status8 .radar8 svg{width:22px}.status8 small,.status8 span{font-size:10px}.status8 .statusText8 small{font-size:9px;letter-spacing:1.2px}.frame .status8 .facts8 .tile6{min-width:0;padding:3px}.status8 .facts8 strong{font-size:13px}.status8 button{flex:auto}.frame .strip8 button{min-height:0!important}.strip8{gap:1px}.province8{grid-template-columns:1fr 1fr}.province8 small{grid-column:1/-1}
.frame .compare7{display:flex;overflow:auto;scroll-snap-type:x mandatory;max-width:100%}.compare7 .property7{flex:0 0 90%;scroll-snap-align:start}
.frame .map .selected{max-height:65%;overflow:auto;top:auto;bottom:0;left:0;right:0;width:auto;border-radius:18px 18px 0 0;overscroll-behavior:contain;touch-action:pan-y}
.frame .map .selected:before{content:'';display:block;margin:0 auto 6px;width:42px;border-top:3px solid #b5c2cf;border-radius:3px}
.frame .status8 .wide8{order:7}.frame .panel8{padding:12px}.frame .status8 .primary{font-size:12px}.panel8 .source8{font-size:11px}
}

.directions8{display:flex;justify-content:space-around;color:var(--dim);font-size:16px}
.status8 .wide8{font-size:11px}.frame .panel8 .strip8 button{background:var(--soft)}.frame .panel8 .strip8 button.blank{background:repeating-linear-gradient(120deg,var(--line) 0 2px,transparent 2px 4px)}
@container(max-width:680px){.status8 small.wide8{font-size:10px}}
@media(orientation:landscape) and (max-height:560px){.frame .map .selected{max-height:80%;max-width:360px}.frame .dock7{padding:2px}.frame .dock7 button{min-height:34px;flex-direction:row}}

.brief9,.tilebox9,.traces9,.tools9,.chips9{display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-width:0}
.brief9{padding:12px 6px;border-radius:16px;background:radial-gradient(ellipse at top left,#ff813020,transparent 44%),linear-gradient(110deg,var(--panel),var(--base));border:1px solid var(--line);margin-bottom:10px;gap:0;overflow:hidden}
.brief9>div{flex:1 1 22%;padding:0 16px;min-width:0}
.brief9>div+div{border-left:1px solid var(--line)}
.brief9 small,.number9 small{display:block;font-size:10px;letter-spacing:1px;font-weight:700;color:var(--dim)}
.brief9 h2{margin:4px 0;font-weight:650;text-transform:capitalize;line-height:1.2;font-size:clamp(18px,2.2cqw,26px);letter-spacing:-.6px}
.brief9>div:first-child h2{color:var(--orange)}
.brief9 span,.review9 small{font-size:12px;color:var(--dim)}
.trace9{position:relative}
.spark9{display:block;width:100%;height:38px;margin-top:6px}
.trace9 b{font-size:12px}
.traces9 svg{flex:1;min-width:0}
.tools9{gap:5px}.tools9 button,.chips9 button{font-size:12px;padding:7px 10px}.tools9 input,.tools9 select{min-width:0;max-width:100%;flex:1 1 120px}
.chips9{flex-wrap:nowrap;overflow:auto;padding:3px 0}.chips9 button{flex:none}
.review9{min-width:0;background:linear-gradient(130deg,#ffa46108,transparent),var(--panel)}
.review9 .toolbar input,.nested9 input{max-width:100%;min-width:0}
.number9{flex:1 1 74px;min-width:0;overflow-wrap:anywhere;padding:8px;background:var(--soft);border-radius:11px}
.number9 b{font-size:15px}.tilebox9,.pass9,.nested9{margin:10px 0}
.pass9{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));align-items:stretch;text-align:center;font-size:12px;max-height:190px;overflow:auto}
.pass9>*{padding:6px 0;border-bottom:1px solid var(--line);overflow-wrap:anywhere}
.pass9 b{position:sticky;top:0;background:var(--panel);color:var(--dim);font-size:11px}.pass9.four9{grid-template-columns:repeat(4,minmax(0,1fr))}
.swipe9{position:relative;background:var(--base);overflow:hidden;border-radius:14px}
.swipe9 canvas{width:100%;display:block}
.swipe9 input{position:absolute;bottom:10px;left:0;width:100%;margin:0;padding:0;cursor:ew-resize;accent-color:white}
.frame.contrast9{--ink:#fff;--panel:#111922;--base:#050b10;--dim:#deecfa;--line:#617588;--orange:#ffbd61;--blue:#6ddcfc;--green:#8cfbff;--soft:#233347;--warm:#3f290e;--red:#ffa28c}
@container(max-width:700px){.brief9{row-gap:12px}.brief9>div{flex-basis:50%;padding:0 10px}.brief9>div:nth-child(3){border-left:none}.brief9 small{font-size:9px;letter-spacing:.6px}.trace9 svg{height:26px}.brief9 span{font-size:11px}.tools9 button{flex:auto;min-height:40px}.pass9,.pass9 b{font-size:10px}}
.frame .board .side>*{flex-shrink:0}
.frame.auto9 .content>.board{order:-1!important}
.frame.auto9 .brief9{order:-2;margin:0}
.frame.auto9 .status8{padding:12px 16px;gap:10px 16px}
.frame.auto9 .status8 h2{font-size:clamp(19px,2.1cqw,28px)}
.frame .tools9 button{border:1px solid var(--line)}
@container(max-width:700px){
.frame.auto9 .brief9{order:1}
.frame.auto9 .status8{padding:10px;gap:7px}
.frame.auto9 .status8 .wide8{display:none}
.frame.auto9 .status8 .facts8{flex-basis:100%}
.frame.auto9 .tools9 button{padding:7px 6px;font-size:11px}
.frame .board .side{max-height:none;overflow:visible}
.frame.auto9 .map{height:clamp(340px,53svh,520px)}
}

.frame.auto9 .status8{background:radial-gradient(ellipse at 0% 100%,#ff772220,transparent 60%),repeating-radial-gradient(ellipse at 80% 150%,transparent 0 29px,#a7d4ff0c 30px 31px,transparent 32px 52px),var(--panel)}
.frame.auto9 .board .map{border:1px solid var(--line);box-shadow:0 8px 20px #0002}
.plot10,.keys10{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:14px 0 8px}
.series10{min-width:0;border-top:1px solid var(--line);padding:9px 2px 0;--t:var(--orange)}
.series10:nth-child(2){--t:var(--blue)}.series10:nth-child(3){--t:#ae90e5}
.series10 b{display:block;font-size:14px;margin:4px 0;font-variant-numeric:tabular-nums}
.series10>div{display:flex;align-items:flex-end;height:26px;gap:2px}
.series10 i{background:linear-gradient(180deg,var(--t),transparent 150%);border-radius:3px 3px 0 0;flex:1}
.case10,.group10{padding:11px;border-radius:12px;border:1px solid var(--line);margin:10px 0;min-width:0;background:var(--base)}
.case10 summary{cursor:pointer;font-weight:650;color:var(--orange);text-transform:capitalize}
.case10 input{width:90px}.case10 .tools9,.group10 .tools9{margin:10px 0}
.group10 .tools9 label{display:flex;gap:4px;align-items:center;background:var(--soft);padding:8px;border-radius:9px}
.balance10,.days10{display:grid;gap:5px;grid-template-columns:repeat(auto-fit,minmax(58px,1fr))}
.balance10 button,.days10 button{border:1px solid var(--line);background:var(--soft);padding:7px 3px;color:inherit;border-radius:9px;display:grid;gap:5px;justify-items:stretch}
.balance10 span,.keys10 span{padding:4px;text-align:center;background:#35c2ab36;border-radius:5px}
.balance10 span:nth-of-type(2),.keys10 span:nth-child(2){background:#ff704938}
.balance10 span:nth-of-type(3),.keys10 span:nth-child(3){background:#76bdf634}
.days10{grid-template-columns:repeat(7,minmax(0,1fr))}
.days10 button.high{background:#f9763538;border-color:var(--orange)}.days10 button.empty{border-style:dashed;color:var(--dim)}
.days10 button.empty:after{content:"—"}.days10 button[aria-pressed=true]{outline:2px solid var(--blue)}
.dock10{display:none}
@container(max-width:700px){.dock10{display:flex;gap:5px;justify-content:center}.dock10 button{flex:1;min-height:42px}.keys10{font-size:11px}.frame.auto9 .tools9{gap:5px}}
.keys10{grid-template-columns:repeat(4,minmax(0,1fr))}.balance10 span:last-child,.keys10 span:last-child{background:var(--line)}
@keyframes wind10{to{stroke-dashoffset:-14}}
@media(prefers-reduced-motion:no-preference){.path10{animation:wind10 .9s linear infinite}}
@keyframes shift10{0%,100%{translate:0 0}33%{translate:3px -2px}66%{translate:-3px 2px}}
@media(prefers-reduced-motion:no-preference){.frame.layout-wall .status8,.frame.layout-wall .brief9{animation:shift10 180s infinite}}

.frame.cc11:not(.light):not(.contrast9):not(.night){--base:#0b1118;--panel:#121c27;--soft:#1e2c3a;--line:#293949;--dim:#afc2d0;--ink:#eef5fd;--orange:#ffa563;--blue:#68d3ef}
.cc11 header{padding:15px 20px;background:linear-gradient(115deg,#fb7a2720,transparent 38%),var(--panel)}
.cc11 header h1{letter-spacing:-.6px;font-size:21px}
.cc11 nav{background:var(--panel);padding-bottom:2px;scrollbar-width:thin}
.cc11 nav button.active{border-radius:10px 10px 0 0;background:linear-gradient(transparent,#fd8c3617)}
.cc11.auto9 .content{gap:12px}.cc11.auto9 .tune7{order:2}
.frame.cc11 .status8{position:relative;background:radial-gradient(ellipse at 0% 90%,#9c62ee30,transparent 54%),repeating-radial-gradient(ellipse at 0% 145%,transparent 0 42px,#a5b8ec0d 43px 44px,transparent 45px 57px),var(--panel);border-radius:18px;padding:13px 18px}
.cc11 .status8 .wide8{margin-top:-5px}
.dialWrap11{width:72px;color:var(--accent8,var(--blue));flex-shrink:0}.dial11{display:block;width:100%;max-width:80px;margin:auto}
.line11{display:flex;gap:6px;align-items:center;font-size:11px}.line11 b{white-space:nowrap}.line11 b+span{margin-left:10px}
.cc11 .brief11{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));padding:0;background:none;border:0;gap:10px}
.frame .metric11{background:var(--panel);border:1px solid var(--line);border-radius:15px;text-align:left;position:relative;overflow:hidden;display:grid;gap:4px;min-width:0;padding:13px 15px;justify-content:stretch}
.frame .metric11:hover{border-color:var(--orange)}
.metric11 strong,.lead11 strong{font-size:clamp(18px,2cqw,25px);font-weight:660;line-height:1.2;letter-spacing:-.7px;font-variant-numeric:tabular-nums}
.metric11:first-child strong{color:var(--orange)}.metric11:nth-child(2) strong{color:var(--blue)}
.mini11{position:absolute;width:36%;right:6%;bottom:10%;height:30%}
.rings11{position:absolute;right:7%;width:52px;height:52px;top:21%;border-radius:50%;background:repeating-radial-gradient(circle,#ff903a66 0 1px,transparent 2px 8px),conic-gradient(transparent 45%,#ff943942 75%,transparent 75%);border:1px solid #f92a}
.cc11 .board .map{border-radius:18px}.cc11 .board>.stack>.tools9{gap:5px}
.cc11 .board .tools9 button{border-radius:9px;padding:7px 9px;font-size:12px}
.cc11 .board .side{scrollbar-width:thin}.lead11{display:flex;justify-content:space-between;gap:8px;align-items:center;margin:14px 0 3px;touch-action:pan-y}
.lead11 strong{display:block;font-size:27px;margin:3px 0}.lead11 span,.lead11 small{color:var(--dim);font-size:12px}.lead11 small:first-child{letter-spacing:1.4px;font-size:10px}
.score11{display:grid;place-items:center;padding:5px;border-radius:50%;background:conic-gradient(var(--orange) var(--score),var(--line) 0)}
.score11 b{display:grid;place-content:center;grid-auto-flow:column;align-items:baseline;background:var(--panel);width:50px;height:50px;border-radius:50%;font-size:19px}
.lab11{min-width:0;max-width:100%;container-type:inline-size}.lab11 .tilebox9{margin-block:12px}.lab11 details{margin-top:12px}.lab11 summary{cursor:pointer;font-weight:600}
.table11{overflow:auto;max-height:360px;scrollbar-width:thin;margin-block:12px}
.table11 table{font-size:13px;min-width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}
.table11 td,.table11 th{padding:10px 9px;text-align:left;white-space:nowrap;border-bottom:1px solid var(--line)}
.table11 th{position:sticky;top:0;color:var(--dim);background:var(--soft);font-weight:500}
.table11 tbody tr:hover{background:var(--soft)}
.hours11{display:grid;gap:6px;grid-template-columns:repeat(6,minmax(0,1fr))}
.hours11 button{display:grid;gap:5px;background:var(--soft);padding:9px 4px;min-width:0;justify-content:stretch;color:inherit;border-radius:14px}
.hours11 button[aria-pressed=true]{outline:2px solid var(--blue)}.hours11 svg{color:var(--blue);width:86%}.hours11 b{font-size:12px}
.tracks11{margin-block:12px}.track11{display:grid;grid-template-columns:52px repeat(24,1fr);gap:2px;align-items:center;margin-bottom:5px}.track11 span{font-size:10px}
.track11 button{padding:0;min-width:0;height:20px;border-radius:2px;background:var(--soft)}
.track11 button.yes{background:var(--orange)}.track11:nth-child(2) button.yes{background:var(--blue)}.track11:nth-child(3) button.yes{background:var(--violet)}
.track11 button.gap{background:repeating-linear-gradient(45deg,transparent 0 2px,var(--line) 3px 5px)}
.frame.focus11 .board,.frame.cinema11 .board{grid-template-columns:1fr}
.frame.focus11 .board .map,.frame.cinema11 .board .map{height:67svh}.frame.focus11 .board .side{display:none}
.frame.masked11 .location,.frame.masked11 .map,.frame.masked11 .side,.frame.masked11 main>:not(.status8,.board,.brief11),.frame.masked11 .board>.stack>:not(.map,.tools9,.controls11){filter:blur(15px);pointer-events:none;user-select:none}
.frame.masked11 nav,.frame.masked11 .location{visibility:hidden}
.frame.masked11 .tools9 button:not([data-do="mask11"]){display:none}
.frame.low11 .flow{display:none}
@container(min-width:981px){.frame.cc11.layout-command:not(.focus11,.cinema11,.wide) .board{grid-template-columns:minmax(0,1fr) minmax(280px,min(40%,var(--rail11)))}}
@container(max-width:1000px){.mini11,.rings11{display:none}.cc11 .line11{display:none}.cc11 .metric11{padding:10px}.cc11 .metric11 small{font-size:9px}}
@container(max-width:700px){.cc11 .brief11{grid-template-columns:repeat(2,minmax(0,1fr))}.frame.cc11 .status8{padding:10px}.dialWrap11{width:52px}.frame.cc11 .status8 .facts8{margin-top:2px}.cc11 header{padding:12px}.cc11 .board .tools9 button{min-height:38px}.hours11{grid-template-columns:repeat(3,minmax(0,1fr))}.cc11 .lab11{padding:13px}.cc11 .side>.review9:first-child{border-radius:22px 22px 14px 14px}.cc11 .side>.review9:first-child:before{content:"";display:block;width:40px;height:4px;background:var(--line);border-radius:8px;margin:0 auto 12px}}
@media(prefers-reduced-motion:no-preference){.frame.cc11:not(.still6) .lead11,.frame.cc11:not(.still6) .metric11 strong{animation:fade11 .25s ease-out}.cc11 button{transition:border-color .17s,background-color .17s}}
@keyframes fade11{from{opacity:.5;translate:0 3px}}
.handle11{display:none}.masked11{min-height:220px}.cc11 .hours11 small{white-space:normal}
@container(max-width:700px){.handle11{display:block}.frame.cc11 .board .side.raised11{position:fixed;inset:auto 5px 68px;z-index:100;max-height:70svh;overflow:auto;background:var(--base);box-shadow:0 -15px 40px #0007;border-radius:18px}}
@media(orientation:landscape) and (max-height:520px){.cc11 .map{height:78svh}.cc11 .board .side.raised11{max-height:65svh}}
.frame.cc11.auto9 .status8{order:0}.frame .banner12{order:-6;position:relative;isolation:isolate;overflow:hidden;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px 24px;padding:17px 21px;border:1px solid #3a5263;border-radius:18px;color:#f4f6fc;background:radial-gradient(ellipse at 73% 120%,#8e4434,transparent 52%),linear-gradient(115deg,#0c2132,#1b3847 56%,#102133);box-shadow:inset 3px 0 #69decd;margin:0}
.frame .banner12.bad12{box-shadow:inset 4px 0 #ffc073}
.banner12 svg{pointer-events:none;position:absolute;right:9%;height:100%;width:49%;z-index:-1;opacity:.8;mask-image:linear-gradient(90deg,transparent,#000 47%,transparent)}
.frame .banner12 h2{color:inherit;letter-spacing:-.035em;font-size:clamp(21px,2.4cqw,32px);font-weight:670;line-height:1.18;margin:5px 0}
.frame .banner12 small{font-size:11px;color:#a6e6e2;font-weight:700;letter-spacing:.09em;text-transform:uppercase}
.banner12 span{font-size:13px;color:#efe4d9}.frame .banner12 .ghost{background:#142d41;color:white;border-color:#688590}
.frame .banner12.mini12{padding:9px 16px}.mini12 span{display:none}.frame .mini12 h2{font-size:18px}
.split12,.rail12{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.rail12{grid-template-columns:repeat(6,minmax(0,1fr))}
.rail12 button{display:grid;padding:9px 0;gap:4px;justify-content:center;min-width:0;font-variant-numeric:tabular-nums}.rail12 span{color:var(--blue);font-size:19px;line-height:1.25}.rail12 .lit12{border-color:var(--orange);box-shadow:inset 0 3px var(--orange)}
@container(max-width:660px){.frame .banner12{padding:13px}.banner12 svg{right:0;width:64%;opacity:.35}.banner12 button,.rail12 button{min-height:44px}.frame .rail12{grid-template-columns:repeat(3,minmax(0,1fr))}.split12 small{overflow-wrap:anywhere}}
.frame .group10 .weekdays121{display:flex;flex-wrap:wrap;gap:6px}
.frame .group10 .weekdays121 label{min-width:max-content;width:auto;display:inline-flex;align-items:center;justify-content:center;white-space:nowrap;overflow-wrap:normal;gap:7px;padding:7px 10px;min-height:42px}
.frame .weekdays121 input[type=checkbox]{width:16px;min-width:16px;height:16px;margin:0;flex:none}
.frame.cc13{--glow13:#71dacb}
.cc13 .summit13{isolation:isolate;min-height:133px;background:#101f31;box-shadow:inset 0 1px #ffffff18,0 8px 36px #0001;border:1px solid #4d505c;padding:20px 24px}
.cc13 .summit13 .ridge13{width:79%;height:100%;right:-1px;top:0;opacity:1;mask-image:linear-gradient(90deg,transparent 0%,#000 48%,#000 78%,#0007)}
.cc13 .summit13 small{letter-spacing:.11em;color:#bce8e6}.cc13 .summit13 h2{font-size:clamp(22px,2.65cqw,36px);font-weight:650;letter-spacing:-.04em}
.cc13 .summit13 .tools9{align-self:end;padding:5px;border-radius:14px;background:#0b182acc;gap:6px}
.cc13 .summit13.mini12{min-height:0;padding:8px 16px}.cc13 .mini12 h2{font-size:19px}
.pulse13{order:-4;display:flex;flex-wrap:wrap;gap:12px 24px;background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:11px 16px;align-items:center;min-width:0}
.pulse13>div>small{display:block;color:var(--dim);font-size:10px;letter-spacing:.115em;font-weight:650;margin-bottom:5px}
.pulse13 b{font-size:15px}.strip13{display:flex;flex:1;gap:4px;min-width:min(100%,350px)}
.frame .strip13 button{display:grid;justify-items:center;flex:1;min-width:0;gap:2px;padding:5px;background:#58869c12;border:1px solid transparent;color:var(--ink);font-variant-numeric:tabular-nums}
.frame .strip13 button:hover,.frame .hours13 button:hover,.frame .hours13 button[aria-pressed=true]{border-color:var(--orange)}
.frame .strip13 button.warm13{background:#f991331c;box-shadow:inset 0 -2px var(--orange)}
.strip13 b{font-size:18px;line-height:1.2;color:var(--blue)}.strip13 span{font-size:12px}.strip13 small{font-size:10px}
.hours13{display:grid;grid-template-columns:repeat(24,minmax(0,1fr));gap:3px}
.frame .hours13 button{display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:4px;height:96px;padding:5px 0;min-width:0;font-size:12px}
.hours13 button span{width:36%;border-radius:3px;margin-top:auto}.hours13 button small{font-size:10px}
.mission13{min-width:0;overflow-wrap:anywhere}.lead13{display:flex;align-items:center;gap:16px}.trend13{width:140px;max-width:100%;flex:none;min-width:75px}
.diagram13{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:12px 0}.diagram13>div{border:1px solid var(--line);padding:9px;border-radius:14px;display:flex;flex-wrap:wrap;gap:6px;align-items:center}.diagram13 span{border-left:2px solid #60bcae;padding:4px 7px;color:var(--text)}
.frame.oled13{--panel:#080b10;--bg:#000;--line:#2b353f;--dim:#b3bfcc;--text:#e8f0f4;--ink:#e8f0f4;--blue:#84d9fe;--orange:#ffac61;background:#000;color:#e8f0f4}
.frame.oled13 .card,.frame.oled13 .metric11{background:#05080d;color:#edf6ff}
.frame.wall13 .board .map{height:clamp(420px,63svh,1100px)}.frame.wall13 .brief11,.frame.wall13 .tune7{display:none}.wall13 .pulse13 b{font-size:19px}
@container(max-width:1060px){.hours13{grid-template-columns:repeat(12,minmax(0,1fr))}.pulse13{gap:10px}.cc13 .summit13 .ridge13{right:-10%}}
@container(max-width:720px){.hours13{grid-template-columns:repeat(6,minmax(0,1fr))}.frame.cc13 .summit13{padding:14px;gap:7px}.cc13 .summit13 .ridge13{opacity:.48;width:100%;right:-9%}.cc13 .summit13 h2{font-size:23px}.cc13 .summit13 small{letter-spacing:.06em;font-size:10px}.cc13 .summit13 button,.cc13 .pulse13 button,.cc13 .mission13 button{min-height:44px}.pulse13{padding:10px;gap:8px;justify-content:space-between}.strip13{order:3;flex-basis:100%}.pulse13>div:nth-child(3){display:none}.lead13{flex-wrap:wrap}.frame .strip13 button{padding:3px 0}.cc13 .tools9{flex-wrap:wrap}.cc13 .pulse13 .tools9{gap:4px}.cc13 .pulse13 b{font-size:13px}.cc13 .summit13 .tools9{background:none;padding:0}.frame .strip13 small{font-size:9px}.cc13 .banner12.mini12+.pulse13{display:none}}
@media(prefers-reduced-motion:reduce){.cc13 *{transition:none!important;animation:none!important}}
.cc14 .summit13{border:1px solid #ffc48640;box-shadow:0 12px 32px #08122124;background-color:#13263a}
.cc14 .summit13 h2{letter-spacing:-.034em;line-height:1.06}
.cc14 .summit13:after{content:"";pointer-events:none;position:absolute;inset:auto 0 0;height:2px;background:linear-gradient(90deg,#ff935d,transparent 45%,#ffe7b5aa)}
.frame.cc14 .situation14.brief9{order:-4}.cc14 .situation14{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:9px;margin:0 0 12px}
.cc14 .situation14 button{position:relative;display:grid;justify-items:start;justify-content:stretch;text-align:left;align-content:center;white-space:normal;overflow:hidden;min-height:104px;gap:6px;min-width:0;padding:14px 16px;border:1px solid var(--line);border-radius:16px;background:linear-gradient(138deg,color-mix(in srgb,var(--ink14) 10%,var(--panel)),var(--panel) 83%);transition:border-color .18s}
.cc14 .situation14 button:before{content:"";position:absolute;background:var(--ink14);width:26px;height:3px;top:0;left:15px;border-radius:0 0 4px 4px}
.cc14 .situation14 button:hover,.cc14 .situation14 button:focus-visible{border-color:var(--ink14)}
.cc14 .situation14 small{color:var(--dim);font-size:10px;letter-spacing:.11em;text-transform:uppercase;font-weight:750}
.cc14 .situation14 strong{font-weight:700;letter-spacing:-.035em;color:var(--text);font-size:clamp(16px,1.7cqw,25px);overflow-wrap:anywhere}
.cc14 .situation14 span{font-size:12px;font-weight:450;color:var(--dim);min-width:0;overflow-wrap:anywhere}
.cc14[data-mode14=everyday] .tune7,.cc14[data-mode14=everyday] .board>.side,.cc14[data-mode14=everyday] .pulse13{display:none}
.cc14 .intel14{min-width:0;max-width:100%;overflow-wrap:anywhere}
.cc14 .intel14 .tools9{margin:9px 0;flex-wrap:wrap}
.cc14 .intel14 label{display:grid;gap:5px;font-size:12px;max-width:100%;min-width:0}
.cc14 .intel14 input,.cc14 .intel14 select{max-width:100%;min-width:0}
.cc14 .intel14 summary{cursor:pointer;padding:12px 0}
.cc14 .chart14{width:100%;max-height:230px;background:linear-gradient(180deg,#82b6d519,transparent);border-radius:12px;margin-top:8px}
.cc14 .forecast14{display:grid;grid-template-columns:repeat(24,minmax(0,1fr));gap:3px}
.cc14 .forecast14 button{display:flex;flex-direction:column;align-items:center;justify-content:end;gap:4px;padding:4px 0;min-width:0;font-size:11px;height:104px;overflow:hidden;border-radius:7px}
.cc14 .forecast14 i{display:block;width:55%;border-radius:3px}
.cc14 .forecast14 .near14{border-bottom:2px solid #ffac63}
.cc14 .forecast14 button[aria-pressed=true]{outline:2px solid var(--blue);background:#79d4ff26}
.cc14 .spark14{display:flex;gap:2px;align-items:end;min-width:140px}.cc14 .spark14 i{background:#f5ae76;width:4px;border-radius:3px}
.cc14 .band14{padding:12px;border-radius:14px;background:#4186ad22;border:1px solid var(--line);display:flex;flex-wrap:wrap;align-items:center;gap:5px}
.cc14 .tree14{border:1px solid #5daad456;border-left:3px solid #71c7ec;border-radius:12px;padding:10px;display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:8px 0;min-width:0}
.cc14 .tree14>div:not(.tools9){flex-basis:100%;min-width:0}.cc14 .tree14 .tree14{background:#5383b00b;border-left-color:#e4ad6a}.cc14 .tree14 .tree14 .tree14{border-left-color:#7fd5ae}
.cc14 .tree14 label{flex:1 1 90px}.cc14 .tree14 input{width:100px}
.cc14 .moments14{display:grid;max-height:300px;overflow:auto;gap:6px}
.cc14 .moments14 button{justify-content:start;text-align:left;white-space:normal}
.cc14 .quad14{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.cc14 .quad14>div{min-width:0}.cc14 .quad14 canvas{display:block;width:100%;height:clamp(140px,19vw,270px);border-radius:12px}
.cc14.terrain14 .map canvas{filter:contrast(1.15) saturate(1.3) brightness(1.1)}
.cc14.focus14 .board,.cc14[data-mode14=everyday] .board{grid-template-columns:minmax(0,1fr)}
.cc14.focus14 .board>.side,.cc14[data-mode14=everyday] .brief9:not(.brief11){display:none}
.cc14[data-mode14=situation] .map{height:clamp(480px,64svh,1100px)}
.cc14[data-mode14=situation] .situation14 strong{font-size:clamp(18px,2cqw,36px)}
.cc14[data-mode14=everyday] .situation14 button{min-height:80px}
@keyframes drift14{to{stroke-dashoffset:-57}}@keyframes ring14{50%{stroke-width:6;opacity:.38}}
@media(prefers-reduced-motion:no-preference){.cc14:not(.still14) .drift14{animation:drift14 linear infinite}.cc14:not(.still14) .ring14{animation:ring14 2s ease-in-out infinite}}
@container(max-width:960px){.cc14 .situation14{grid-template-columns:repeat(3,minmax(0,1fr))}.cc14 .forecast14{grid-template-columns:repeat(12,minmax(0,1fr))}}
@container(max-width:415px){.frame.cc14 .content>.pulse13{order:0!important}.frame.cc14 .situation14 button{padding:8px;min-height:74px;gap:4px}.frame.cc14 .situation14 button:last-child{min-height:52px}}
@container(max-width:600px){.cc14 .situation14{grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}.cc14 .situation14 button{padding:11px;min-height:88px}.cc14 .situation14 button:last-child{grid-column:1/-1;min-height:70px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center}.cc14 .forecast14{grid-template-columns:repeat(6,minmax(0,1fr))}.cc14 .tree14{padding:6px}.cc14 .quad14{grid-template-columns:1fr}.cc14 .tree14 label{flex-basis:100%}}

:host(:fullscreen) .frame.cc14 nav,:host(:fullscreen) .frame.cc14 .drawer15{display:none!important}
.overview15{display:contents}
@container(min-width:601px) and (max-width:960px){
 .frame.cc14 nav{display:flex;overflow-x:auto;gap:16px;scrollbar-width:thin}
 .frame.cc14 nav button{flex:0 0 auto;white-space:nowrap}
 .frame.cc14[data-size15="0"]:not(.wall13) .pulse13{padding:8px 10px;gap:6px 12px;justify-content:space-between}
 .frame.cc14[data-size15="0"]:not(.wall13) .strip13{order:2;flex:1 0 100%;width:100%;min-width:0}
 .frame.cc14[data-size15="0"]:not(.wall13) .strip13 button{display:flex;align-items:center;justify-content:space-evenly;gap:2px;min-height:38px;padding:3px}
 .frame.cc14:not(.wall13) .overview15{display:grid;order:-4;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:auto auto;gap:9px;margin-bottom:10px}
 .frame.cc14 .overview15 .situation14{grid-area:1/1/3/4;grid-template-columns:subgrid;grid-template-rows:subgrid;margin:0}
 .frame.cc14 .overview15 .situation14 button{min-height:84px;padding:9px 12px;gap:5px}
 .frame.cc14 .overview15 .visit15{grid-area:2/3/3/4;z-index:1;gap:3px;align-content:center;margin:0;padding:6px;background:var(--panel);border:1px solid var(--line);border-radius:14px}
 .frame.cc14 .overview15 .visit15 button{font-size:12px;min-height:30px;padding:4px;gap:3px;overflow-wrap:anywhere;white-space:normal;max-width:100%}
 .frame.cc14 .overview15 .visit15 button:first-child{display:grid;width:100%;justify-content:start}
 .frame.cc14 .overview15 .visit15>div{margin:0}
}
.frame .visit15{order:-4;display:flex;align-items:center;gap:10px;margin:-3px 0 10px;flex-wrap:wrap}
.visit15 button:first-child{display:flex;align-items:center;flex-wrap:wrap;gap:10px;background:transparent;border:0;text-align:left;white-space:normal;height:auto;color:var(--dim)}
.visit15 b,.levels15 small{color:#ff975e;font-weight:750;letter-spacing:.09em;text-transform:uppercase;font-size:10px}
.visit15>div{margin-left:auto}
.frame.cc14 .situation14 button{background:linear-gradient(115deg,color-mix(in srgb,var(--ink14) 9%,transparent),transparent 78%),var(--panel);overflow:hidden}
.frame.cc14 .situation14 button:after{position:absolute;top:10px;right:14px;font-size:15px;content:"◆";color:var(--ink14)}
.frame.cc14 .situation14 button:nth-child(2):after{content:"◈"}.frame.cc14 .situation14 button:nth-child(3):after{content:"▲"}.frame.cc14 .situation14 button:nth-child(4):after{content:"◎"}.frame.cc14 .situation14 button:nth-child(5):after{content:"▣"}
.frame.cc14 .situation14 button:before{width:38%;left:0}
.frame.cc14 .summit13{box-shadow:0 10px 38px #0002}
.report15{min-width:0;overflow:hidden}.report15 pre{white-space:pre-wrap;max-width:280px;overflow-wrap:anywhere}
.report15 meter{width:100px;accent-color:#37b6af}
.report15 small,.report15 p,.decision15 small{color:var(--dim);line-height:1.56}
.track15,.axis15{display:flex;overflow-x:auto;gap:6px;scrollbar-width:thin;padding:8px 0 12px;align-items:stretch}
.track15 button{flex-shrink:0}
.axis15 :is(button,div){display:grid;grid-template-rows:repeat(5,26px);align-items:center;min-width:54px;flex:1;height:auto;padding:6px 2px;font-size:13px;text-align:center}
.axis15>div{position:sticky;left:0;flex:0 0 74px;background:var(--panel);z-index:1;color:var(--dim);text-align:left}
.axis15 button.next15{border-color:#e58f5a75;background:#e58f5a12}.axis15 button.before15{background:#65d8d912}
.axis15 .status15{color:#48b5ae}.axis15 .next15 .status15{color:#f99a62}
.axis15 button span:first-of-type{background:linear-gradient(0deg,#eb884435 var(--pm15),transparent var(--pm15));line-height:25px}
.levels15{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.levels15>div,.facts15>span{border:1px solid #7798b339;background:#8093b00e;border-radius:12px;padding:12px;overflow-wrap:anywhere}
.levels15 strong{display:block;font-size:clamp(17px,2vw,26px);line-height:1.8}
.levels15 i{display:inline-block;font-style:normal;color:#4dc6b4}
.facts15{display:flex;flex-wrap:wrap;gap:5px;margin:8px 0 14px}.facts15 span{padding:6px 10px}
.drawer15{display:none}
.cc14[data-size15="1"]{--scale15:16px}.cc14[data-size15="2"]{--scale15:19px}
.cc14:is([data-size15="1"],[data-size15="2"]) :is(p,td,summary,button:not(.ico),.card small,.situation14 span,.situation14 small,select,label){font-size:var(--scale15);line-height:1.4;white-space:normal;height:auto;min-height:1.5em;overflow-wrap:anywhere}
.cc14 :focus-visible{outline:3px solid #34c0ed;outline-offset:-3px}
@media(max-width:760px){
 .frame .visit15{gap:2px;margin:0 0 6px}.visit15>button:first-child{display:grid;gap:1px;max-width:67%;font-size:11px;padding:3px}
 .frame.cc14 .situation14 button:after{display:none}
 .frame .map .drawer15{display:flex;flex-wrap:wrap;gap:4px;position:absolute;z-index:6;left:10px;bottom:42px;max-width:calc(100% - 75px);padding:4px;background:#0a1929ee;border:1px solid #68889a70;border-radius:13px;color:#fff;pointer-events:auto;box-shadow:0 4px 15px #0004}
 .drawer15 button{flex:1;font-size:11px;min-height:42px;min-width:0;padding:4px;color:#fff;background:#2a3b4f}
 .drawer15>div{padding:4px;width:100%}
 .levels15>div{padding:6px;font-size:11px}
}
@media(prefers-reduced-motion:reduce){.cc14 *{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
/* Command Centre 10 */
.strip16:empty{display:none}
.strip16{display:flex;gap:7px;padding:8px 12px;background:#0c1b28;border-bottom:1px solid #355062;min-width:0;overflow:auto;color:#eaf6ff;align-items:stretch;flex:none}
.mast16{display:grid;align-content:center;gap:3px;padding:0 10px 0 3px;font-size:14px}
.mast16 span{font:700 10px/1.3 system-ui;letter-spacing:.14em;text-transform:uppercase;color:#97f4dd}
.mast16 i{display:inline-block;border-radius:50%;padding:3px;background:currentColor;margin-right:7px;box-shadow:0 0 11px currentColor}
.strip16 .alarm16{--accent:#79ead0;color:#eef7ff;background:linear-gradient(115deg,#173d45,#162c3d 72%);border-radius:11px;border:1px solid #325563;min-width:146px;flex:1;display:flex;align-items:center;justify-content:start;gap:12px;text-align:left;padding:8px 13px;height:auto;white-space:normal;line-height:1.25}
.alarm16 svg{width:32px;height:32px;flex:none;color:var(--accent)}
.alarm16 span{display:grid;gap:2px;min-width:0}
.alarm16 b{font:650 14px/1.35 system-ui}
.alarm16 small,.alarm16 time{color:#bbd3e4;font:500 11px/1.2 system-ui;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.alarm16 em{color:var(--accent);font-style:normal;font-weight:700;margin-left:6px}
.strip16 .alarm16:not([data-state=off]){--accent:#ffd787;background:linear-gradient(120deg,#483731,#252f3d);border-color:#936b40}
.strip16 .alarm16[data-state=on]{--accent:#fff1dc;background:linear-gradient(115deg,#b73224,#712325);border-color:#ff9c6b;order:-1}
.strip16 .alarm16[data-state=on] small,.strip16 .alarm16[data-state=on] time{color:white}
.strip16 .mast16{order:-2}
.mast16.lost16 span{color:#ffd787}
.strip16 .alarm16:focus-visible,.section16 :focus-visible{outline:3px solid #ffbd6f;outline-offset:-3px}
.rooms16{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(min(100%,255px),1fr))}
.rooms16 article{min-width:0;background:var(--soft);border:1px solid var(--line);border-radius:14px;padding:14px;overflow-wrap:anywhere}
.section16{overflow-wrap:anywhere;min-width:0}.section16 button{min-height:42px;height:auto;white-space:normal}
.section16 summary{padding:10px 0;cursor:pointer}
.section16 a{color:var(--orange);font-weight:600}
.site16,.lane16{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,125px),1fr));align-items:center;gap:8px;font-size:13px;padding:7px 0;border-bottom:1px solid var(--line)}
.lane16>div{position:relative;margin:0 16px;height:42px;grid-column:1/-1;background:linear-gradient(90deg,transparent 49.8%,var(--orange) 50%,transparent 50.2%),linear-gradient(transparent 48%,var(--line) 50%,transparent 53%)}
.lane16 button{position:absolute;transform:translateX(-50%);background:none;padding:1px;color:var(--blue);border:0}
.lane16 [data-state=on]{color:var(--orange)}
@container(max-width:840px){
 .strip16{gap:4px;padding:5px 6px;flex-wrap:wrap}
 .strip16 .mast16{flex:1 0 100%;display:flex;gap:10px;align-items:center;font-size:11px}
 .strip16 .alarm16{padding:6px;min-width:84px;min-height:48px;justify-content:center}
 .alarm16 svg,.alarm16 time{display:none}
 .alarm16 b{font-size:12px}.alarm16 em{display:block;margin:0}
}
@container(max-width:960px){
 :host(:not(:fullscreen)) .frame.cc14 .board>.stack:first-child>.tools9:first-child{display:flex;align-items:center;flex-wrap:nowrap;gap:6px;overflow-x:auto;scrollbar-width:thin;scroll-snap-type:x proximity;min-width:0;max-width:100%;padding:2px}
 :host(:not(:fullscreen)) .frame.cc14 .board>.stack:first-child>.tools9:first-child button{flex:none;min-height:40px;scroll-snap-align:start;white-space:nowrap}
}
@container(min-width:601px) and (max-width:960px){
 :host(:not(:fullscreen)) .frame.cc14 .strip16{flex-wrap:nowrap;padding:4px 8px}
 :host(:not(:fullscreen)) .frame.cc14 .strip16 .mast16{display:grid;flex:0 0 auto;gap:2px;font-size:11px}
 :host(:not(:fullscreen)) .frame.cc14 .strip16 .alarm16{padding:4px 8px;min-height:44px;gap:6px}
 :host(:not(:fullscreen)) .frame.cc14 .strip16 .alarm16 em{display:inline}
 :host(:not(:fullscreen)) .frame.cc14 .strip16 .alarm16 time{display:none}
 :host(:not(:fullscreen)) .frame.cc14 .strip16 .alarm16 svg{display:block;width:24px;height:24px}
}
:host(:fullscreen) .strip16{padding:3px;flex-wrap:nowrap}
:host(:fullscreen) .strip16 .alarm16{min-width:65px;min-height:32px;padding:2px 4px}
:host(:fullscreen) .strip16 .mast16{flex:0 0 auto}
:host(:fullscreen) .strip16 :is(time,svg,.mast16 b){display:none}
:host(:fullscreen) .strip16 :is(small,b,em){font-size:10px}
@media(max-height:490px){:host(:fullscreen) .strip16 .alarm16 em{display:inline}}

/* Command Centre 11 · live states and historical evidence */
.frame .strip16{background:linear-gradient(105deg,#101e2c,#122d3a 65%,#0b1c2a);border-block:1px solid #72bcd52e;scrollbar-width:thin}
.frame .alarm16{box-shadow:inset 3px 0 var(--accent);transition:background .16s}
.frame .alarm16:hover{background:#275166}
.panel17,.wall17,.float17.active17,.demo17{--ink17:#f2f8ff;--quiet17:#b8cfdd;color:var(--ink17);background:radial-gradient(ellipse at 105% -20%,#22607770,transparent 55%),linear-gradient(125deg,#112538,#0b1724 70%);border:1px solid #365066;border-radius:18px;min-width:0;padding:16px;overflow-wrap:anywhere;box-shadow:0 8px 24px #0002}
.private17{display:grid;gap:14px;min-width:0}
.panel17 h3,.demo17 h3{font-size:clamp(16px,2.2cqw,21px);margin:6px 0 14px;color:#fff;font-weight:650;line-height:1.25}
.kicker17{color:#ffba78;font:700 11px/1.5 "Segoe UI",sans-serif;letter-spacing:1.7px;text-transform:uppercase}
.panel17 :is(p,small,label,summary),.float17 :is(p,small),.wall17 small{color:var(--quiet17);font-size:12px;line-height:1.55}
.panel17 :is(button,input,select),.float17 button{color:white;background:#203c52;border:1px solid #47677f;padding:7px 10px;min-height:38px;border-radius:10px;max-width:100%;margin:2px;font-size:13px;white-space:normal}
.panel17 a,.panel17 summary{color:#8ee8f4}
.panel17 button.primary,.float17 button.primary{background:#ffba78;color:#20202a}
:is(.panel17,.float17) button:hover{border-color:#ffba78}
.bands17,.suite17{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,105px),1fr));gap:7px;margin:10px 0}
.suite17{grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr))}
.bands17 span,.device17,.item17{border:1px solid #7bacc02e;background:#729fbd12;border-radius:12px;padding:10px;display:block;min-width:0}
.bands17 b,.bands17 small{display:block;font-variant-numeric:tabular-nums}
.bands17 b{font-size:17px;line-height:1.5;color:#fff}
.wall17 .bands17 span:first-child{border-color:#ef865e}
.device17,.item17,.source17{margin-top:8px}
.source17{padding:12px 0;border-top:1px solid #789db640}
.source17 strong,.source17 small{display:block;margin:4px 0}
.controls17{display:flex;gap:3px;flex-wrap:wrap}
.controls17 button{flex:1}
.run17{display:flex;gap:2px;margin:8px 0;flex-wrap:wrap}
.run17 i{flex:1 1 12px;min-width:9px;text-align:center;padding:5px 0;background:#274257;color:#c4dbea;border-radius:4px;font:600 11px/1.5 "Segoe UI",sans-serif}
.run17 i[data-v=true]{background:#66dfcb;color:#113039}
.run17 i[data-v=null]{background:repeating-linear-gradient(-45deg,#374658 0 4px,#253745 4px 8px);color:white}
.days17 i{flex-basis:27px}
.float17{position:absolute;right:12px;bottom:48px;max-width:min(360px,calc(100% - 28px));pointer-events:auto;z-index:7}
.float17.active17{max-height:83%;overflow:auto;overscroll-behavior:contain;box-shadow:0 12px 48px #0007}
.frame .map .float17:not(.active17) button{background:#102233ee;color:#8ce5ee;border-color:#6bb7cd}
@media(max-width:760px){.frame .map .float17{bottom:102px;right:9px}.frame .map .active17{bottom:8px;left:8px;max-width:none;border-top:3px solid #ffad70}.panel17{padding:11px}.panel17 button{min-height:43px}}
@media(prefers-reduced-motion:reduce){.frame .alarm16{transition:none}}

.evidence17 .bands17{grid-template-columns:repeat(3,minmax(0,1fr))}
.evidence17 .bands17 span{padding:7px}
.evidence17 .bands17 b{font-size:13px}
.float17.active17{padding:10px}
.float17 .controls17{position:sticky;bottom:0;background:#0e1d2d}
.float17 .controls17 button{font-size:12px;padding:5px}
@container (min-width:1010px){:host(:not(:fullscreen)) .frame .float17{display:none}}
@media(max-height:490px){.frame .map .float17.active17{max-width:330px;left:auto;max-height:95%;bottom:4px}.float17 .evidence17 p{display:none}}

/* Keep the evidence sheet beside the map controls, or above their landscape row. */
.frame .map .float17{right:64px;bottom:70px;max-width:min(360px,calc(100% - 76px))}
.frame .map .float17.active17{left:auto;bottom:38px;max-height:calc(100% - 100px)}
@media(max-width:760px){
 :host(:not(:fullscreen)) .frame .map .float17:not(.active17){bottom:106px}
 .frame .map .float17.active17{padding:7px}
 .float17 .bands17 span{padding:4px}
 .float17 .bands17 b{font-size:12px}
}
@media(max-height:500px){
 :host(:fullscreen) .frame .map .float17{right:10px;bottom:54px;max-width:min(350px,calc(100% - 20px))}
 :host(:fullscreen) .frame .map .float17.active17{max-height:calc(100% - 60px)}
}

/* Command Centre 12. Reserve the toolbar and live strip even in compact layouts. */
.centre18{--mint18:#67e5cd;--heat18:#ffad67;--edge18:#34475b;--base18:#101c2a}
.centre18 nav{display:flex;gap:8px;overflow:auto}
.centre18 nav button{padding:10px 15px;min-height:43px;font-weight:600}
.extra18:not([hidden]){display:flex;gap:6px;flex-wrap:wrap;padding:6px 14px;background:var(--panel);border-bottom:1px solid var(--edge18)}
.extra18 button{font-size:12px;min-height:36px}
.extra18 .active{box-shadow:inset 0 -2px var(--heat18)}
.horizon18,.panel18{min-width:0;border:1px solid var(--edge18);border-radius:17px;background:linear-gradient(126deg,#142535,#0e1927 78%);color:#f4f7fa;overflow-wrap:anywhere;padding:18px;position:relative}
.horizon18{display:grid;grid-template-columns:minmax(190px,1fr) minmax(340px,1.5fr) auto;align-items:center;gap:18px;padding:18px 22px;background:radial-gradient(ellipse at 4% 0%,#6a402d66,transparent 45%),linear-gradient(115deg,#202334,#0c1f2d 72%,#122e35);border-left:3px solid var(--heat18);margin-bottom:8px}
.horizon18 h2,.panel18 h3{margin:4px 0 9px;font-size:19px;line-height:1.25;letter-spacing:-.025em}
.horizon18 h2{font-size:clamp(18px,2.2cqw,25px)}
.tag18{font-size:11px;font-weight:750;letter-spacing:.13em;color:var(--heat18);text-transform:uppercase}
.panel18 small,.horizon18 small,.panel18 p{color:#bccfe0;font-size:12px;line-height:1.6}
.panel18 button,.horizon18 button,.panel18 select,.panel18 input{color:#f1f5fc;background:#1c3448;min-height:38px;max-width:100%;font-weight:600;white-space:normal;min-width:0;padding:8px 11px;border-radius:10px}
.panel18 option{color:white;background:#132433}
.panel18 button:hover,.horizon18 button:hover,.panel18 .primary,.panel18 button[aria-pressed=true],.horizon18 button[aria-pressed=true]{background:#344e61;box-shadow:inset 0 0 0 1px var(--heat18)}
.metrics18,.checks18,.duo18,.hours18,.control18,.delta18{display:flex;gap:7px;flex-wrap:wrap;min-width:0;align-items:stretch}
.metrics18>*{flex:1 1 70px;min-width:0;display:flex;flex-direction:column;padding:10px 12px;text-align:left;background:#ffffff09;border-radius:12px;align-items:flex-start;gap:1px}
.metrics18 strong{font-size:18px;font-weight:650}
.horizon18 .metrics18 strong{font-size:25px;letter-spacing:-.035em}
.metrics18 span{font-size:12px;color:#c6dae7}
.horizon18 .metrics18 button:first-child strong{color:var(--heat18)}
.horizon18 .metrics18 button:nth-child(2) strong{color:var(--mint18)}
.control18{margin:9px 0}
.horizon18 .control18{flex-direction:column;margin:0}
.horizon18 .control18 button:first-child{background:#fdae70;color:#241505}
.horizon18 button:focus-visible,.panel18 button:focus-visible{outline:3px solid white;outline-offset:2px}
.entries18 button{display:flex;align-items:center;width:100%;text-align:left;gap:10px;padding:12px 3px;background:none;border-radius:0;border-bottom:1px solid var(--edge18)}
.entries18 button span{flex:1;min-width:0}
.entries18 time{font:600 12px monospace;color:var(--mint18)}
.entries18 small,.checks18 small,.track18+small{display:block}
.entries18 b{color:var(--heat18);font-size:19px}
.checks18>div,.duo18>article{flex:1 1 100px;min-width:0;border-top:2px solid var(--mint18);padding:10px;background:#ffffff06;border-radius:6px}
.checks18>div[data-off=true]{border-top-color:var(--heat18)}
.report18{border-top:1px solid var(--edge18);padding:14px 0}
.panel18 summary{padding:8px 0;cursor:pointer}
.report18 strong{color:var(--heat18)}
.rule18{margin-top:14px;padding:12px;border-left:2px solid var(--mint18);background:#1b3541}
.hours18,.delta18{flex-wrap:nowrap;overflow:auto;padding:4px 0 9px}
.hours18 button,.delta18 span{flex:1 0 32px;min-width:32px;flex-direction:column;padding:6px 2px;text-align:center;font-size:16px;color:#d1ddea}
.hours18 button[data-level=supported],.track18 button[data-v="✓"]{color:var(--mint18);background:#18413f}
.hours18 button[data-level=conflict],.track18 button[data-v="×"]{color:#ffab94;background:#4d2a29}
.duo18 canvas{width:100%;height:210px;border-radius:10px;display:block;margin:8px 0}
.duo18>article{flex:1 1 205px}
.track18{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:3px;margin:4px 0 10px}
.track18 button{padding:3px;min-height:32px;font-size:12px;border-radius:4px}
:host(:fullscreen) .extra18{display:none}
:host(:not(:fullscreen)) .centre18 .strip16{position:sticky;top:0;z-index:5}
.centre18 .extra18[hidden]{display:none}
.centre18 .panel18 input{border:1px solid #57728b}
.centre18 .panel18 h3,.centre18 .horizon18 h2{color:#f4f7fa}
.centre18 .control18 label{max-width:100%}
.centre18 .panel18 select{max-width:100%}

@container (min-width:960px){
 .home18 .board{grid-template-columns:minmax(0,1fr) minmax(310px,30%)}
 .home18:not(.wide) .map{min-height:530px}
}
@container (max-width:900px){
 .horizon18{grid-template-columns:1fr 1fr;padding:14px;gap:12px}
 .horizon18 .metrics18{grid-row:2;grid-column:1/-1}
 .horizon18 .control18{flex-direction:row;justify-content:flex-end;align-items:center}
}
@container (max-width:620px){
 .centre18 nav{gap:0;overflow:auto}
 .centre18 nav button{flex:1 0 auto;padding:10px 7px;font-size:12px}
 .centre18 nav svg{display:none}
 .panel18{padding:13px}
 .horizon18{display:flex;flex-direction:column;align-items:stretch;gap:8px}
 .horizon18 .metrics18{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}
 .horizon18 .metrics18 button{padding:6px}
 .horizon18 .metrics18 strong{font-size:20px}
 .horizon18 .metrics18 span{font-size:10px}
 .horizon18 .control18 button{flex:1;font-size:12px}
 .home18 .horizon18{order:-3}
 .track18{grid-template-columns:repeat(6,minmax(0,1fr))}
 .panel18 .control18 button{min-height:44px}
}

.home18 .horizon18{order:-6}
.frame.centre18 .extra18:not([hidden]){overflow-x:auto;flex-wrap:nowrap;padding:3px 8px;scrollbar-width:thin}
.frame.centre18 .extra18>button{flex:none;white-space:nowrap}
.frame.home18.summary18 .content>.board{order:-3!important}
@container(max-width:960px){
 .home18.summary18 .horizon18{margin:4px 0}

 .home18.summary18 .content>.board{order:-3!important}
 .home18.summary18 .content>.pulse13{order:1!important}
 .frame.centre18 .extra18:not([hidden]){padding:1px 5px}
 .frame.centre18 .extra18 button{min-height:30px;padding:5px 9px}
}
@container(min-width:601px) and (max-width:960px){
 .home18.summary18 .horizon18{display:grid;grid-template-columns:1fr 1.6fr auto;padding:7px 9px;gap:10px}
 .frame.home18.summary18 .banner12{min-height:0;padding:10px 14px;margin-bottom:0;gap:8px}
 .frame.home18.summary18 .banner12 h2{font-size:20px;margin:3px 0}
 .frame.home18.summary18 .overview15 .situation14 button{min-height:66px;padding:6px 10px;gap:2px}
 .frame.home18.summary18 .horizon18 .control18 button{min-height:32px;padding:5px 8px}
 .home18.summary18 .title18 .tag18{display:none}
 .home18.summary18 .horizon18 h2{font-size:15px;margin:2px 0}
 .home18.summary18 .metrics18{grid-area:auto;flex-wrap:nowrap}
 .home18.summary18 .metrics18 button{padding:6px}
 .home18.summary18 .control18{flex-direction:column;align-items:stretch}
}
@container(max-width:600px){
 .frame.home18.summary18 .horizon18{order:-6;padding:7px 8px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px}
 .home18.summary18 .title18 .tag18{display:none}
 .home18.summary18 .title18 h2{font-size:14px;margin:0}
 .home18.summary18 .title18 small{font-size:10px}
 .home18.summary18 .horizon18 .control18{grid-area:1/2/3/3;flex-direction:column;align-items:stretch;gap:4px}
 .home18.summary18 .horizon18 .control18 button{font-size:11px;min-height:36px;padding:3px 5px}
 .home18.summary18 .horizon18 .metrics18{grid-area:2/1;display:flex;gap:3px;flex-wrap:nowrap}
 .home18.summary18 .horizon18 .metrics18 button{flex:1 1 0;align-items:center;padding:3px 1px;justify-content:center}
 .home18.summary18 .metrics18 strong{font-size:16px}
 .home18.summary18 .metrics18 span{font-size:10px}
 .frame.home18.summary18 .situation14 button{min-height:44px;padding:5px 8px;gap:2px}
 .frame.home18.summary18 .situation14 button:not(:last-child) span{display:none}
 .frame.home18.summary18 .situation14 small{font-size:9px}
 .frame.home18.summary18 .situation14{margin-bottom:4px}
 .frame.home18.summary18 .visit15{margin:0}
 .frame.home18.summary18 .banner12{padding:8px 10px;gap:4px;margin-bottom:0}
 .frame.home18.summary18 .banner12 h2{font-size:18px;margin:2px 0}
 .frame.home18.summary18 .banner12>div:first-of-type{line-height:1.15}
 .frame.home18.summary18 .situation14{margin:0}
}
@container(min-width:961px){
 .home18.summary18 .content>.pulse13{order:0!important}
}

/* Command Centre 13 */
.frame.centre19{--fire19:#ff9757;--sea19:#6be1cb;--line19:#a5c4e338;--ink19:#eaf3f9;--muted19:#b6cddd}
.frame.centre19:not(.light){background:linear-gradient(142deg,#0d1b2b,#0b1723 880px,#09131e)}
.frame.centre19:not(.light) header{background:linear-gradient(113deg,#2a2227 0%,#101f30 30%,#112637 100%)}
.frame.centre19 .horizon18{background:radial-gradient(ellipse at 12% 0%,#82452d45,transparent 55%),linear-gradient(105deg,#1b2534,#102236 67%,#123140);border:1px solid var(--line19);border-left:3px solid var(--fire19);box-shadow:0 9px 20px #0001}
.frame.centre19 .horizon18 button,.frame.centre19 .panel18 button{font-variant-numeric:tabular-nums}
.frame.centre19 .horizon18 .metrics18 button{background:linear-gradient(155deg,#ffffff0b,#ffffff03);border:1px solid var(--line19)}
.frame.centre19 .horizon18 .metrics18 button[aria-pressed=true]{background:#76432a67;box-shadow:inset 0 -3px var(--fire19)}
.frame.centre19 .horizon18 .metrics18 button:hover,.frame.centre19 .panel18 button:hover{border-color:var(--fire19)}
.frame.centre19 .sheet19{display:flex;align-items:center;justify-content:space-between;gap:6px;min-width:0;color:var(--dim);padding:2px 3px}
.frame.centre19 .sheet19 button{font-size:12px;min-height:35px}
.frame.centre19.fold19 .side>:not(.sheet19){display:none!important}
.frame.centre19 .panel18,.frame.centre19 .details19{min-width:0}
.frame.centre19 .panel18 h3{line-height:1.18}
.frame.centre19 :is(.details19,.fw19 summary,.panel18 summary){cursor:pointer}
.frame.centre19 .panel18 details>summary,.details19>summary{font-weight:650;min-height:40px;line-height:1.4;padding:10px 3px;overflow-wrap:anywhere}
.frame.centre19 .panel18,.frame.centre19 .details19{color:var(--ink19)}
.frame.centre19 .fw19,.frame.centre19 .details19{background:radial-gradient(ellipse at 100% -140px,#1c5265,transparent 52%),linear-gradient(140deg,#152839,#0d1926);border:1px solid var(--line19);padding:clamp(12px,1.45cqw,22px);border-radius:17px;min-width:0;overflow-wrap:anywhere}
.fw19 small,.details19 small,.fw19 p,.details19 p{color:var(--muted19);line-height:1.5}
.fw19 .devices19{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,238px),1fr));gap:12px;margin:12px 0}
.device19{position:relative;padding:18px 16px 14px;min-width:0;background:linear-gradient(130deg,#1c3345,#122535);border:1px solid var(--line19);border-radius:15px;overflow:hidden}
.device19[data-condition]:before{content:"";position:absolute;top:0;left:0;width:48%;height:3px;background:#ffcb6e}
.device19[data-condition=off]:before{background:var(--sea19)}
.device19[data-condition=on]:before{background:#ff7762;width:100%}
.device19>small:first-child{font-weight:700;letter-spacing:.11em}
.device19[data-condition=off]>strong{color:var(--sea19)}
.device19[data-condition=on]>strong{color:#ff9680}
.device19>img{max-width:100%;height:auto;border-radius:10px}
.device19 hr,.device19 .route19{border:0;border-top:1px solid var(--line19);margin:12px 0}
.route19{display:grid;gap:6px;padding-top:10px}
.entry19,.pin19,.brief19{padding:9px 11px;display:flex;align-items:center;gap:9px;flex-wrap:wrap;border-bottom:1px solid var(--line19)}
.pin19{color:#ffd2ad;background:#472916;border-radius:10px}
.entry19 b{color:var(--sea19)}
.emergency19{display:flex;justify-content:space-between;align-items:center;gap:10px;position:sticky;top:0;z-index:18;padding:10px 14px;color:#fff;background:linear-gradient(100deg,#962720,#50161a);border-block:2px solid #ff8462;max-height:25vh;overflow:auto;overflow-wrap:anywhere}
.emergency19 strong{color:#fff0cf;font-size:16px}
.emergency19 span{font-size:12px}
.emergency19 button{background:#fff3de;color:#50161a}
:host(:fullscreen) .emergency19{position:fixed;inset:10% 10% auto;box-shadow:0 6px 30px #0007;z-index:500;border-radius:14px}
.frame.centre19 .overlap19{display:grid;grid-template-columns:minmax(0,1fr);isolation:isolate}
.overlap19 article{grid-area:1/1;position:relative}
.overlap19 article:nth-child(2){clip-path:inset(0 0 0 var(--split));background:#102330}
.overlap19 article:nth-child(2):after{content:"";position:absolute;inset:0 auto 0 var(--split);width:2px;background:var(--fire19)}
.overlap19 article:nth-child(2) small{display:block;text-align:right}
.overlap19 .legend18{display:none}
.splitLabel19{display:grid;gap:5px;font-weight:600;margin:12px 0}
.splitLabel19 input{width:100%;min-height:40px;accent-color:var(--fire19)}
.scroll19,.reasons19{max-width:100%;overflow:auto;max-height:360px}
.reasons19 button,.details19 button,.frame .panel18 .reasons19 button{display:block;max-width:100%;height:auto;white-space:normal;text-align:left;overflow-wrap:anywhere;padding:8px 11px}
.details19 .control18,.adjust19 .control18{margin-block:10px}
.details19 label,.adjust19 label{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.adjust19 input{width:90px}
.details19 a{color:var(--sea19)}
.details19 .row19{padding-block:6px}
.row19>div{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:2px}
.row19 span{padding:4px 0;background:#ffffff0f;text-align:center;font-size:12px;border-radius:5px}
.row19 span[data-s="✓"]{background:#21534e;color:#96ffdf}
.row19 span[data-s="×"]{background:#673327;color:#ffcbab}
.frame.centre19 :is(.fw19,.details19,.sheet19,.emergency19) :focus-visible{outline:2px solid #ffba7d;outline-offset:2px}
@container(min-width:961px){
 .frame.centre19.home18.summary18 .horizon18{padding:11px 18px;gap:14px}
 .frame.centre19.home18.summary18 .banner12:not(.mini12){min-height:98px;padding:12px 18px}
 .frame.centre19.home18.summary18 .situation14 button{padding:8px 12px;min-height:78px}
 .frame.centre19.home18.summary18 .banner12 h2{font-size:clamp(22px,2.2cqw,32px)}
 .frame.centre19.home18.summary18:not(.wider) .content>.board:not(.large7){grid-template-columns:minmax(0,1fr) minmax(295px,28%)}
}
@container(max-width:680px){
 .frame.centre19 .sheet19{position:sticky;top:65px;background:var(--panel);border:1px solid var(--line19);border-radius:12px;padding:4px 10px;z-index:3}
 .frame.centre19 .sheet19:before{content:"";width:24px;height:4px;background:#90a9b7;border-radius:2px}
 .frame.centre19 .sheet19 button{min-height:42px}
 .emergency19{font-size:12px;padding:6px;gap:5px}
 .emergency19 strong{font-size:12px}
 .frame.centre19 .emergency19 button{font-size:11px;padding:4px;white-space:normal;max-width:25%}
 .fw19 .devices19{grid-template-columns:1fr}
}
@media(prefers-reduced-motion:reduce){.frame.centre19 :is(.fw19,.emergency19,.sheet19) *{animation:none!important;transition:none!important}}

.lead19{display:contents}
.frame.centre19 .restricted19{grid-column:1/-1}
.frame.centre19 .device19{background:radial-gradient(ellipse at top right,#22526477,transparent 60%),linear-gradient(135deg,#172e40,#102333)}
.frame.centre19 .device19[data-condition=on]{background:linear-gradient(120deg,#68271f,#32151a)}
.frame.centre19 .device19[data-condition] h3{font-size:clamp(20px,2.1cqw,28px);margin:8px 0}
.frame.centre19 .device19[data-condition]>strong{display:block;letter-spacing:.08em;text-transform:uppercase;font-size:12px}
.frame.centre19 .device19[data-condition]>strong:before{content:"◆";font-size:12px;margin-right:8px}
.frame.centre19 .device19[data-condition=off]>strong:before{content:"✓"}
.frame.centre19 .device19[data-condition=on]>strong:before{content:"▲"}
@container(min-width:1090px){
 .frame.centre19.home18.summary18 .lead19{display:grid;grid-template-columns:minmax(0,1fr) minmax(460px,45%);order:-6;gap:12px}
 .frame.centre19.home18.summary18 .lead19 .banner12{order:0;margin:0;display:grid;align-content:center;gap:9px;padding:16px 19px}
 .frame.centre19.home18.summary18 .lead19 .banner12 h2{max-width:20em;font-size:24px}
 .frame.centre19.home18.summary18 .lead19 .banner12>div:first-of-type{max-width:84%}
 .frame.centre19.home18.summary18 .lead19 .summit13 .tools9{justify-self:start;padding:0}
 .frame.centre19.home18.summary18 .lead19 .summit13 .ridge13{width:99%;opacity:.68;right:0}
 .frame.centre19.home18.summary18 .lead19 .horizon18{grid-column:2;grid-row:1;grid-template-columns:minmax(0,1fr) auto;margin:0;gap:8px;padding:13px 17px}
 .lead19 .title18 h2{margin:3px 0;font-size:20px}
 .lead19 .horizon18 .metrics18{grid-area:2/1/3/3}
 .lead19 .horizon18 .metrics18 button{padding:7px 10px}
 .lead19 .horizon18 .metrics18 strong{font-size:20px}
 .lead19 .horizon18 .control18{grid-area:1/2/2/3;gap:4px}
 .lead19 .horizon18 .control18 button{min-height:32px}
 .frame.centre19.home18.summary18 .situation14{margin:0}
 .frame.centre19.home18.summary18 .visit15{margin:0}
}
@container(max-width:600px){
 .frame.centre19.home18.summary18 .content{gap:8px}
 .frame.centre19.home18.summary18 .situation14{gap:4px}
 .frame.centre19.home18.summary18 .banner12{min-height:0}
}

/* Private household measurements */
.frame .situation14 button.restricted19[data-do="air20"]{grid-column:auto}
.situation14 [data-do="air20"] svg{display:block;max-width:100%;margin-top:3px;color:#54bdaf}
.air20,.airLink20{--aqua20:#6de4d4;--gold20:#ffd389;display:grid;gap:14px;min-width:0;margin:0 0 18px;font-variant-numeric:tabular-nums}
.light .air20{--aqua20:#00645e;--gold20:#864600}
.airLink20{justify-items:start}
.air20>*,:is(.air20,.panel20) *{min-width:0;overflow-wrap:anywhere;box-sizing:border-box}
.panel20{background:var(--panel);border:1px solid var(--line);border-radius:20px;padding:clamp(15px,2vw,26px);color:var(--ink)}
.air20 h2,.air20 h3{margin:6px 0;line-height:1.13;font-weight:730;letter-spacing:-.024em}
.air20 h2{font-size:clamp(24px,2.45vw,40px)}
.air20 h3{font-size:clamp(18px,1.5vw,26px)}
.air20 p{line-height:1.54;color:var(--ink);margin:9px 0}
.air20 small{font-size:.9em;color:var(--dim);font-weight:550}
.tag20{color:var(--orange);font-size:.83em;font-weight:750;letter-spacing:.13em}
.row20,.switch20,.actions20,.keys20{display:flex;align-items:center;flex-wrap:wrap;gap:8px}
.row20{justify-content:space-between}
.air20 :is(button,a),.airLink20 button{height:auto;min-height:42px;white-space:normal;padding:10px 14px;border-radius:13px;line-height:1.3;font-weight:700}
.air20 a{display:inline-flex;align-items:center;text-decoration:none;color:var(--aqua20);border:1px solid var(--line)}
.air20 :focus-visible{outline:3px solid var(--orange);outline-offset:3px}
.deck20,.split20,.options20,.fields20{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.deck20{grid-template-columns:1.3fr 1fr}
.options20,.fields20{grid-template-columns:repeat(auto-fit,minmax(min(200px,100%),1fr));margin:16px 0}
.fields20 input{display:block;color:var(--ink);width:100%;margin-top:6px;padding:10px;background:var(--base);border-radius:10px;border:1px solid var(--line);font:inherit}
.hero20{display:flex;align-items:center;gap:clamp(16px,2.2vw,36px);background:radial-gradient(ellipse at 15% 60%,#1eb4a72b,transparent 60%),linear-gradient(118deg,#102b35,#111c2b);color:#f8fcff;--soft:#cee5f0;--dim:#a9cbd9;--aqua20:#6de4d4;--orange:#ffb170}
.hero20[data-gap=true]{--aqua20:#ffc58d;background:radial-gradient(ellipse at 10% 60%,#ef74372e,transparent 60%),linear-gradient(118deg,#32212a,#101827)}
.dial20{position:relative;display:grid;align-content:center;justify-items:center;text-align:center;flex:none;width:clamp(118px,12vw,174px);max-width:100%;aspect-ratio:1;border-radius:50%;background:#091820;border:1px solid #88c7dc44;box-shadow:0 0 48px #36ffe514,inset 0 0 0 6px #102331}
.dial20:after{content:"";position:absolute;inset:5px;background:repeating-conic-gradient(var(--aqua20) 0 1deg,transparent 1deg 6deg);border-radius:50%;mask:radial-gradient(closest-side,transparent 88%,black 89%)}
.dial20 strong{line-height:1.24;font-weight:680;letter-spacing:-.05em;font-size:clamp(24px,2.65vw,44px);color:var(--aqua20)}
.readings20{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(105px,100%),1fr));align-items:center;gap:16px}
.readings20 strong{display:block;font-size:1.42em;margin:4px 0}
.readings20 strong small{font-size:.65em}
.graph20{overflow-x:auto}
.graph20 svg{width:100%;min-width:500px;display:block;font-size:13px;fill:var(--dim);font-weight:600}
.keys20{gap:8px 18px;font-weight:650;margin-top:14px;color:var(--aqua20)}
.keys20 span:nth-child(2){color:var(--blue)}.keys20 span:nth-child(3){color:var(--gold20)}.keys20 span:nth-child(4){color:var(--orange)}
.list20{display:grid;gap:8px;max-height:350px;overflow:auto;padding:6px 0}
.list20>div{border-top:1px solid var(--line);padding:10px}
.air20 summary{cursor:pointer;font-weight:700;padding:10px 0}
#feedback20:empty{display:none}#feedback20{background:var(--panel);color:var(--aqua20);padding:14px;border-left:3px solid currentColor}
.air20{container-type:inline-size}
@container(max-width:910px){.deck20,.split20{grid-template-columns:minmax(0,1fr)}}
@container(max-width:500px){.hero20{flex-direction:column;text-align:center}.air20 .row20{align-items:flex-start}.readings20{gap:12px}.air20 button{padding:9px}.tag20{letter-spacing:.06em}}

/* Home Assistant appearance. Read the view's inherited tokens, including custom themes.
   Keep explicit contrast, OLED, imagery and emergency treatments independent. */
.ha-theme{
  --ha-surface:var(--ha-card-background,var(--card-background-color,var(--primary-background-color,Canvas)));
  --ha-action:var(--primary-color,Highlight);
  --ha-on-action:var(--text-primary-color,HighlightText);
  --ha-ink:var(--primary-text-color,CanvasText);
  --ha-subtle:var(--secondary-text-color,color-mix(in srgb,var(--ha-ink) 75%,var(--ha-surface)));
  --ha-edge:var(--ha-card-border-color,var(--divider-color,color-mix(in srgb,var(--ha-ink) 20%,transparent)));
  --ha-soft:var(--secondary-background-color,color-mix(in srgb,var(--ha-ink) 7%,var(--ha-surface)));
  color-scheme:dark
}
.ha-theme.light{color-scheme:light}
.frame.ha-theme:not(.contrast):not(.contrast9):not(.oled13),.wall17.ha-theme{
  --base:var(--primary-background-color,var(--ha-surface));--panel:var(--ha-surface);--soft:var(--ha-soft);
  --ink:var(--ha-ink);--dim:var(--ha-subtle);--line:var(--ha-edge);
  --blue:color-mix(in srgb,var(--ha-action) 62%,var(--ink));
  --orange:color-mix(in srgb,var(--ha-action) 55%,var(--ink));
  --green:color-mix(in srgb,var(--success-color,#36a877) 64%,var(--ink));
  --red:color-mix(in srgb,var(--error-color,#dc4533) 66%,var(--ink));
  --warm:color-mix(in srgb,var(--warning-color,#f90) 12%,var(--panel));
  --glow13:var(--green);--ink17:var(--ink);--quiet17:var(--dim);
  --edge18:var(--line);--base18:var(--panel);--heat18:var(--orange);--mint18:var(--green);
  --fire19:var(--orange);--sea19:var(--green);--line19:var(--line);--ink19:var(--ink);--muted19:var(--dim);
  background:var(--base);color:var(--ink);border-color:var(--line);
  font-family:var(--ha-font-family-body,var(--paper-font-body1_-_font-family,inherit));
  border-radius:var(--ha-card-border-radius,16px);box-shadow:var(--ha-card-box-shadow,none)
}
.frame.ha-theme:not(.contrast,.contrast9,.oled13){
  & header,& nav,& .strip16,& .horizon18,& .panel18,& .details19,& .fw19,& .device19:not([data-condition=on]),
  & .panel17,& .demo17,& .float17.active17,& .float17 .controls17,& .rule18,& .overlap19 article,
  & .hero6,& .status8,& .banner12,& .hero20,& .banner12 .tools9{
    background:var(--panel);color:var(--ink);border-color:var(--line);
    --ink17:var(--ink);--quiet17:var(--dim)
  }
  & .banner12,& .hero6,& .status8,& .hero20,& .horizon18{
    background:linear-gradient(120deg,color-mix(in srgb,var(--ha-action) 8%,transparent),transparent 70%),var(--panel)
  }
  & .banner12 :is(span,small),& .hero6 :is(p,small,.caps,.ticks),& .status8 :is(p,small),& .metrics18 span,
  & .panel18 :is(p,small),& .horizon18 small,& .panel17 :is(p,small),& .delta18 span,
  & .alarm16[data-state=off] :is(small,time){color:var(--dim)}
  & :is(.banner12,.hero6,.panel17,.panel18,.horizon18,.demo17,.status8) :is(h2,h3),
  & .bands17 b,& .hero6 strong,& .status8 strong{color:var(--ink)}
  & .hero6 .windBar6{color:var(--ink)}
  & .hero6 .status6{color:var(--violet)}
  & .hero6 .windBar6:is(:hover,.picked){background:var(--soft);border-color:var(--line)}
  & .tag18,& .visit15 b,& .levels15 small,& .kicker17,& .panel17 :is(a,summary),& .axis15 .next15 .status15{color:var(--orange)}
  & .mast16:not(.lost16) span,& .levels15 i,& .axis15 .status15{color:var(--green)}
  & .strip16 .alarm16[data-state=off]{
    --accent:var(--green);background:color-mix(in srgb,var(--green) 9%,var(--panel));
    border-color:color-mix(in srgb,var(--green) 28%,var(--line));color:var(--ink)
  }
  & .device19[data-condition=on]{color:#fff;--muted19:#ffe8dd}
  & .device19[data-condition=off]>strong{color:var(--green)}
  & .device19[data-condition=off]:before{background:var(--green)}
  & .air20,& .hero20{--receipt20:var(--red);--aqua20:var(--green);--gold20:color-mix(in srgb,var(--warning-color,#ef9e22) 58%,var(--ink))}
  & .hero20{--dim:var(--ha-subtle);--orange:var(--blue)}
  & .air20 .keys20 span:nth-child(4){color:var(--red)}
  & .situation14 [data-do="air20"] svg{color:var(--green)}
  & .hero20[data-gap=true]{--aqua20:var(--orange)}
  & .dial20{background:var(--base);border-color:var(--line);box-shadow:inset 0 0 0 5px var(--soft)}
  & .horizon18 .metrics18 button,& .checks18>div,& .duo18>article,
  & :is(.panel17,.float17.active17,.panel18,.horizon18,.details19) :is(button,input,select,option),
  & .banner12 .ghost,& .hero6 button.ghost,& .reasons19 button{
    color:var(--ink);background:var(--soft);border-color:var(--line)
  }
  & nav button.active,& .extra18 button.active,& .horizon18 .metrics18 button[aria-pressed=true],
  & .panel18 button[aria-pressed=true],& .panel18 button:hover,& .horizon18 button:hover{
    background:color-mix(in srgb,var(--ha-action) 13%,var(--panel));color:var(--ink);
    box-shadow:inset 0 -3px var(--ha-action)
  }
  & .primary,& .horizon18 .control18 button:first-child,& .panel18 button.primary,
  & .panel17 button.primary,& .float17 button.primary{
    background:var(--ha-action);color:var(--ha-on-action);border-color:var(--ha-action)
  }
  & .primary:hover{filter:brightness(1.1)}
  & .panel18 .device19[data-condition=on] :is(small,p){color:#ffe8dd}
  & .hours18 button[data-level=supported],& .track18 button[data-v="✓"]{background:color-mix(in srgb,var(--green) 14%,var(--panel))}
  & .hours18 button[data-level=conflict],& .track18 button[data-v="×"]{background:var(--warm);color:var(--red)}
  & :focus-visible{outline:2px solid var(--ha-action);outline-offset:2px}
}
.frame.ha-theme.light.home18.summary18 .lead19 .banner12 .ridge13,.frame.ha-theme.light .summit13 .ridge13{opacity:.23}
.wall17.ha-theme .bands17 b{color:var(--ink)}
.wall17.ha-theme .kicker17{color:var(--orange)}
.review202{order:-4;background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:10px 14px;margin:0 0 8px;font-size:13px;line-height:1.5;overflow-wrap:anywhere}
.review202 summary{cursor:pointer;font-weight:650}
.review202 summary span{color:var(--dim);font-weight:400;margin-inline:8px}
.review202 summary b{color:var(--orange)}
.review202 section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(152px,100%),1fr));gap:8px;margin-top:12px}
.review202 section>div{display:grid;align-content:start;gap:6px;padding:10px;border:1px solid var(--line);border-radius:10px}
.review202 small{color:var(--dim);font-size:12px}
.review202 button{white-space:normal}
.review202 p{margin:10px 0 0}
.frame.daily21 main.content>:not(.today21,.review202,.board){display:none!important}
.frame.daily21 main .board{order:-1!important}
.frame.daily21 main .board>.stack>.tools9{display:none}
.tools21{display:contents}
.tools21 button{white-space:nowrap;flex:none}
.today21{order:-10;margin:0 0 6px}
.sky21,.urgent21,.indoor21,.guide21,.tiles21 article,.grid21 button{border:1px solid var(--line);background:var(--panel);border-radius:18px;color:var(--ink);padding:18px;min-width:0;line-height:1.4;overflow-wrap:anywhere}
.sky21{isolation:isolate;display:grid;grid-template-columns:minmax(0,1fr) clamp(115px,18%,180px);align-items:center;position:relative;overflow:hidden;padding:clamp(16px,3cqw,32px);background:linear-gradient(119deg,var(--panel) 34%,color-mix(in srgb,var(--blue) 12%,var(--panel)))}
.sky21:before,.sky21:after{content:"";position:absolute;z-index:-1;pointer-events:none}
.sky21:before{width:90%;right:-24%;height:260%;top:-64%;background:repeating-radial-gradient(ellipse at center,transparent 0 13px,currentColor 14px,transparent 15px 20px);opacity:.09;transform:rotate(-22deg);mask-image:linear-gradient(to right,transparent,black)}
.sky21:after{inset:8% 0 0 24%;clip-path:polygon(0 100%,24% 80%,36% 86%,52% 54%,60% 72%,71% 50%,82% 58%,92% 40%,100% 46%,100% 100%);background:linear-gradient(140deg,var(--blue),var(--green));opacity:.1}
.sky21 h2,.urgent21 h2{font-size:clamp(22px,3.2cqw,38px);font-weight:720;letter-spacing:-.03em;line-height:1.12;margin:9px 0;max-width:24ch;text-wrap:balance}
.sky21 p,.tiles21 p{color:var(--dim);font-size:13px;margin:5px 0 12px}
.compass21{position:relative;text-align:center;color:var(--blue);align-self:center}
.compass21 svg{display:block;width:100%}
.compass21 b{position:absolute;top:46%;left:50%;transform:translate(-50%,-50%);font-size:clamp(16px,2cqw,27px);line-height:1.15;color:var(--ink)}
.compass21 small{display:block;font-size:11px}
.compass21 span{display:block;position:absolute;bottom:23%;width:100%;font-size:clamp(10px,1cqw,13px)}
.grid21,.tiles21,.stages21{display:grid;gap:10px;grid-template-columns:repeat(4,minmax(0,1fr));margin-top:10px}
.grid21 button{display:grid;grid-template-columns:1fr auto;align-content:start;gap:5px;text-align:left;white-space:normal;height:auto;transition:background .15s ease}
.grid21 svg{grid-column:2;grid-row:1/3;color:var(--blue)}
.grid21 button:first-child svg{color:var(--orange)}
.grid21 button:hover{background:var(--soft)}
.grid21 b,.tiles21 b{font-size:clamp(16px,1.6cqw,23px);font-variant-numeric:tabular-nums;line-height:1.25;display:block}
.grid21 b{grid-column:1/-1;grid-row:3}
.grid21 b::first-letter{text-transform:uppercase}
.urgent21 p,.guide21 p{margin-block:10px 14px}
.grid21 span{grid-column:1/-1;font-size:12px;color:var(--dim)}
.grid21 small,.sky21>div>small,.tiles21 small,.urgent21>small,.guide21>small{letter-spacing:.09em;text-transform:uppercase;font-size:11px;font-weight:700;color:var(--dim)}
.urgent21{order:-6;border-top:3px solid var(--orange)}
.emRows21 article,.indoor21{display:flex;align-items:center;flex-wrap:wrap;gap:8px;justify-content:space-between}
.indoor21{order:-3;margin:0 0 10px;padding:12px 16px}
.emRows21 article{margin-top:14px;border-top:1px solid var(--line);padding-top:12px}
.emRows21 article[data-active=true]{border-inline-start:4px solid var(--red);padding-inline-start:12px}
.emRows21 small{flex-basis:100%;color:var(--dim)}
.review202 pre{white-space:pre-wrap;overflow-wrap:anywhere;color:var(--ink);font-size:13px}
.review202 details{margin:12px 0 0}
.tiles21,.stages21{grid-template-columns:repeat(3,minmax(0,1fr))}
.tiles21 article{padding:12px}
.tiles21 b{margin:7px 0}
.stages21 div{border-top:3px solid var(--line);padding:8px 0;font-variant-numeric:tabular-nums}
.stages21 div[data-hit=true]{border-color:var(--blue)}
.stages21 small{color:var(--dim);display:block}
.frame :is(.tools21,.today21,.review202,.guide21,.urgent21,.indoor21) button{min-height:44px;white-space:normal}
.frame :is(.tools21,.today21,.review202,.guide21,.urgent21,.indoor21) :focus-visible{outline:3px solid var(--primary-color,var(--blue));outline-offset:2px}
@container(max-width:780px){
 .grid21{grid-template-columns:repeat(2,minmax(0,1fr))}
 .tiles21{grid-template-columns:1fr}
 .grid21 button{padding:12px}
 .sky21 .actions20{grid-column:1/-1}
 .sky21>div:first-child{display:contents}
 .sky21 .compass21{grid-column:2;grid-row:1/4}
 .sky21{column-gap:5px}
 .sky21 p{font-size:12px}
 .sky21>div:first-child>*{grid-column:1}
 .sky21>div:first-child>.actions20{grid-column:1/-1}
}
@container(max-width:460px){
 .grid21 svg{width:18px}
 .grid21 small,.sky21>div>small{font-size:10px}
 .grid21{gap:6px}
 .stages21{grid-template-columns:1fr}
 .sky21{grid-template-columns:minmax(0,1fr) 105px;padding:12px}
 .sky21 .actions20 button{flex:auto;padding:6px;font-size:12px}
 .emRows21 article{display:grid}
}
@media(prefers-reduced-motion:reduce){.grid21 button{transition:none}}
`;
