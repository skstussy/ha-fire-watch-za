// Standalone cards and shared controls for the watch desk.
export function consoleViews(Base,{btn,ico,fmt,stamp,direction,esc,tm,polar,day,title,tone}){
 const labels={none:"No alignment",possible:"Possible",supported:"Supported",conflict:"Conflicting winds",unknown:"Unknown"};
 const safeNum=v=>Number.isFinite(Number(v))?Number(v):0;
 const select=(id,name,items,value)=>`<label>${name}<select id="${id}">${items.map(([k,v])=>`<option value="${esc(String(k))}" ${String(value)===String(k)?"selected":""}>${esc(v)}</option>`).join("")}</select></label>`;
 const number=(id,name,min,max,v)=>`<label>${name}<input id="${id}" type="number" min="${min}" max="${max}" value="${v}"></label>`;
 const toggle=(id,name,on)=>`<label><input id="${id}" type="checkbox" ${on?"checked":""}>${name}</label>`;
 const go=(id,label,icon=null,kind="ghost")=>btn(id,icon,label,kind,label);
 const tile=(name,value)=>`<div class="tile6"><small>${name}</small><strong>${value}</strong></div>`;
 const form=(label,body,opened=false)=>`<details class="fold6" ${opened?"open":""}><summary>${label}</summary>${body}</details>`;
 const download=(name,content,type="text/html")=>{
    const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000)
 };
 const printStatus={repeated:"Repeated activity",recent:"Recently observed",quiet:"No recent observation",interrupted:"Monitoring interrupted"};
 const palette={supported:"#c1a4ff",possible:"#f2c16f",conflict:"#ff8858",none:"#55cbbb",unknown:"#8295a9"};
 return class extends Base{
   get desk(){return this.data.desks?.[this.place.id]||{}}
   get deckKey(){return this.key+(this.data.demo?"-sample":"")+"-desk"}
   get saved(){try{return JSON.parse(localStorage.getItem(this.deckKey)||"{}")||{}}catch{return {}}}
   saveLocal(item){try{if("scheme" in item)item={...item,schemeBase:this.config.theme||"auto"};localStorage.setItem(this.deckKey,JSON.stringify({...this.saved,...item}));this.message="Saved"}catch{this.message="Storage unavailable"}}
   get forecast(){return this.snap.outlook||[]}
   get selectedWind(){
     const index=this.height6||0,a=this.archived;
     if(this.past)return index?a?.[8]?.[index]||[]:[a?.[1],a?.[2]];
     return this.forecast[this.hour6||0]?.levels?.[index]||(!this.hour6?this.profile[index]:null)||(!index&&!this.hour6?[this.snap.wind,this.snap.direction]:[])
   }
   compass6(){
     const [v,d]=this.selectedWind;
     return `<svg class="rose6" role="img" aria-label="Wind from ${direction(d)}" viewBox="-74 -74 148 148">
       <circle r="59" fill="#071622" stroke="#8bcdef45"/><circle r="51" fill="none" stroke="#7ce5ff88" stroke-width="3" stroke-dasharray="1.2 3.25"/>
       <circle r="41" fill="none" stroke="#80cfff35"/>
       ${[["N",0,-62],["E",66,4],["S",0,70],["W",-66,4]].map(([s,x,y])=>`<text text-anchor="middle" fill="currentColor" font-size="11" font-weight="600" x="${x}" y="${y}">${s}</text>`).join("")}
       ${d!=null?`<g transform="rotate(${safeNum(d)})"><path d="M0 -56L-8 -39L0 -42L8 -39Z" fill="#74e4ff"/><path d="M0 53L-6 42L0 44L6 42Z" fill="#a692ee"/></g>`:""}
       <text y="-3" font-size="22" font-weight="700" fill="#e2fbff" text-anchor="middle">${direction(d)}</text>
       <text y="15" font-size="12" fill="#82dfff" text-anchor="middle">${fmt(v," km/h")}</text></svg>`
   }
   ribbon6(full=false){
     const offset=(this.hour6||0)>=24?24:0,hours=this.forecast.slice(offset,offset+24);
     if(!hours.length)return '<p>Forecast unavailable</p>';
     const h=hours[(this.hour6||0)-offset]||hours[0];
     return `<div class="ribbon6">
       <div class="row"><b>48-hour wind alignment</b><small>${tm(h.time)} SAST · ${labels[h.level]}</small></div>
       <div class="day7">${go("hour6:0","Day 1",null,offset?"ghost":"active")}${go("hour6:24","Day 2",null,offset?"active":"ghost")}<small>${offset?"High uncertainty":"Uncertainty increases with time"}</small></div>
       <div class="steps6">${hours.map((v,i)=>`<button class="${v.level} ${h===v?'chosen':''}" data-do="hour6:${i+offset}" aria-label="${tm(v.time)} · ${labels[v.level]}" title="${stamp(v.time)} · ${labels[v.level]}" style="--signal:${palette[v.level]}"></button>`).join("")}</div>
       <div class="ticks">${[0,6,12,18,23].map(i=>`<span>${tm(hours[i]?.time)}</span>`).join("")}</div>
       ${full?`<div class="key6">${Object.entries(labels).map(([k,v])=>`<small><i style="background:${palette[k]}"></i> ${v}</small>`).join("")}</div>
       <div class="tiles6">${h.levels.map(([v,d],i)=>tile([10,80,180][i]+" m",direction(d)+" "+fmt(v," km/h"))).join("")}${tile("PM2.5",fmt(h.pm," µg/m³",1))}${tile("PM10",fmt(h.pm10," µg/m³",1))}</div>
       <p>Wind at the property · same heat observation for two consecutive hours. Gaps are unknown. Regional forecasts and local particle readings cannot identify the source.</p>`:""}
     </div>`
   }
   overview5(){
      const s=this.snap, h=this.forecast[this.hour6||0],q=Object.hasOwn(s,"decision_smoke")?s.decision_smoke:s.smoke;
      const mode=this.desk.mode;
      const ridges=Array.from({length:20},(_,i)=>`<path d="M0 ${180+i*4} C160 ${120+i*5} 170 ${210-i*4} 320 ${136+i*4} S520 ${25+i*3} 690 ${98+i*3} S880 ${35+i*3} 1100 ${4+i*5}" fill="none" stroke="#72bcea" opacity="${.09+i*.008}"/>`).join("");
      return `<section class="hero6">
        <svg class="ridge6" viewBox="0 0 1100 200" preserveAspectRatio="none" aria-hidden="true">${ridges}</svg>
        <div class="heroName6"><div class="caps">${ico("radar",15)} Property watch · ${this.place.radius} km ${mode?.until>this.data.now?" · "+esc(mode.name):""}</div>
        <h2 translate="no">${esc(this.place.name)}</h2>
        <b class="status6">${ico("wind")} ${({supported:"Multiple levels aligned",possible:"Possible exposure",conflict:"Conflicting evidence",none:"No current alignment"})[s.assessment]||"Insufficient data"}</b>
        <p>${q?"Forecast match · "+stamp(q.start)+" SAST":"Exposure unverified."}</p>
        ${go("tab:8","Review smoke","air")}</div>
        <div class="comp6">${this.compass6()}<small>From · ${[10,80,180][this.height6||0]} m</small></div>
        <div class="heroData6"><div class="row"><div class="caps">Wind profile · ${h?tm(h.time):"now"}</div><small>${this.hour6?go("hour6:0","Now"):"SAST"}</small></div>
           ${[2,1,0].map(i=>{const [v,d]=h?.levels[i]||this.profile[i]||[];return `<button data-do="height6:${i}" class="windBar6 ${(this.height6||0)===i?"picked":""}"><b>${[10,80,180][i]} m</b><span>${direction(d)}</span><i><em style="width:${Math.min(100,(v||0)*1.6)}%;background:${["#61debf","#66c6f5","#c2a0ff"][i]}"></em></i><strong>${fmt(v," km/h")}</strong></button>`}).join("")}
           ${this.ribbon6()}</div></section>`
   }
   layer6(){
      const o=this.overlay||{};
      return `<div class="layer6">${form("Wind & map settings",`<div class="form6">
       ${select("height6","Height",[10,80,180].map((n,i)=>[i,n+" m"]),this.height6||0)}
       ${this.past?"":select("hour6","Wind forecast",this.forecast.map((h,i)=>[i,stamp(h.time)]),this.hour6||0)}
       ${select("confidence6","Confidence",[[0,"All"],[1,"Nominal + high"],[2,"High"]],o.confidence||0)}
       ${select("age6","Maximum age",[[0,"Full window"],[1,"1h"],[3,"3h"],[6,"6h"],[12,"12h"]],o.age||0)}
       ${number("opacity6","Marker opacity %",25,100,o.opacity??100)}${number("scale6","FRP scale %",50,200,o.scale??100)}
       ${number("density6","Footprint opacity %",5,100,o.density??30)}
       ${select("ring6","Ring colour",[["blue","Blue"],["mint","Mint"],["orange","Amber"]],o.ring)}
       ${toggle("bound6","Show boundary",!o.hide)}${toggle("still6","Reduced motion",o.still)}${toggle("vision6","Colour-blind palette",o.vision)}
       ${(this.snap.areas||[]).map((area,i)=>toggle("zone6"+i,esc(area.name),!(o.hidden||[]).includes(area.name))).join("")}
       ${this.past?"":select("fwi6","GWIS forecast date",Array.from({length:7},(_,i)=>[i,day(this.data.now+i*86400)]),this.fwiDay||0)}
       <label>Preset name<input id="preset6" maxlength="32" placeholder="Local view"></label>
       ${go("apply6","Apply","layers","primary")}${go("store6","Save preset","pin")}</div>
       ${(this.saved.presets||[]).map((v,i)=>go("load6:"+i,esc(v.name))).join("")}
       <p>Wind direction at the property. A shaded sector indicates direction uncertainty only. Property intersections are estimates. Layer filters affect this display only.</p>`)}</div>`
   }
   mapView(){
     const h=this.forecast[this.hour6||0],a=this.height6||0;
     const detail=this.past?"Recorded wind":(h?stamp(h.time)+" SAST":"Wind");
     return super.mapView()+`<div class="windTools6"><div class="toolbar">${[10,80,180].map((v,i)=>go("height6:"+i,v+" m",null,i===a?"active":"ghost")).join("")}<small>${detail} · ${direction(this.selectedWind[1])} ${fmt(this.selectedWind[0]," km/h")}</small>${go("layer6","Map settings","layers")}</div>
       ${this.showLayers6?this.layer6().replace("<details ","<details open "):""}</div>`
   }
   showRow6(r){const filter=this.overlay||{};return (!filter.confidence||tone(r)>=filter.confidence)&&(!filter.age||this.end-r[this.indexCol]<=filter.age*3600)}
   mini6(){
     let content="",s=this.snap;
     switch(this.widget){
       case "status":content=this.headlines();break;
       case "compass":content=this.compass6()+`<p>Wind from · ${[10,80,180][this.height6||0]} m</p>`;break;
       case "exposure":content=this.ribbon6(true);break;
       case "nearest":content=title("Nearest detection","pin")+`<h2>${fmt(s.distance," km",1)} ${esc(s.bearing||"")}</h2><p>${fmt(s.age," min")} · Unconfirmed</p>`+go("tab:7","Investigate");break;
       case "health":content=this.coverage6();break;
       case "history":content=this.miniHistory6()+go("tab:1","History","clock");break;
       default:return super.moduleContent()
     }
     return `<section class="card pad mini6">${content}</section>`
   }
   moduleContent(){return this.mini6()}
   miniHistory6(){
      const values=Array(24).fill(0);
      for(const r of this.data.rows){const i=Math.floor((this.data.now-r[0])/3600);if(i>=0&&i<24&&polar(this.place.location,r)[0]<=this.place.radius)values[23-i]++}
      return title("Observations · 24 h","clock")+`<div class="miniBars6">${values.map((v,i)=>`<i title="${v} · ${tm(this.data.now-(23-i)*3600)}" style="height:${Math.max(3,100*v/Math.max(...values,1))}%"></i>`).join("")}</div>`
   }
   coverage6(){
      const d=this.data;
      return title("Coverage timeline","health")+Object.entries(d.health).map(([k,h])=>{
        const list=d.coverage.filter(v=>v[1]===k);
        return `<div class="coverage6"><div class="row"><b>${esc(k)}</b><small>${h.failed?"Delayed":stamp(h.ok)} · Next check ${stamp(h.due)}</small></div><div>${Array.from({length:24},(_,i)=>{
           const end=d.now-(23-i)*3600, checks=list.filter(v=>v[0]<=end&&v[0]>end-3600);
           return `<i title="${stamp(end)} · ${checks.length} checks" class="${checks.length?checks.every(v=>v[2])?"success6":"error6":""}"></i>`
        }).join("")}</div></div>`
      }).join("")+"<p>24 hours · Green means successful checks. Orange marks a failed request. Blank means no check. Downloads cannot establish satellite coverage of a property.</p>"
   }
   windLab(){return `<section class="card pad">${title("Smoke exposure outlook","wind")}${this.ribbon6(true)}${go("locate6","Show on map","map")}</section>`+super.windLab()}
   health5(){
     const d=this.data, size=d.storage_bytes||0,days=new Set(d.rows.map(r=>Math.floor(r[0]/86400))).size;
     return `<section class="card pad">${this.coverage6()}<div class="tiles6">${tile("Row limit",fmt(d.cap))}${tile("Daily files · projected MiB",days?fmt(size/1048576/days*d.days,"",2):"—")}${tile("Browser heap",performance.memory?fmt(performance.memory.usedJSHeapSize/1048576," MiB"):"—")}</div><p>Projection assumes similar daily volume. Browser memory is shared with the page where available.</p>${this.admin?go("maintain6","Rebuild index and clean expired exclusions","refresh"):""}</section>`+super.health5()
   }
   household(){
     const s=this.snap;
     return super.household()+`<section class="card pad">${title("Indoor and outdoor trends","air")}
       <div class="tiles6">${tile("Indoor minus outdoor",fmt(s.pm_gap," µg/m³",1))}${tile("Purifier",s.purifier==null?"—":s.purifier?"On":"Off")}</div>
       <div class="means6"><b>µg/m³</b><b>15 min</b><b>1 h</b><b>6 h</b>${Object.entries(s.particles||{}).map(([k,r])=>`<small>${({local:"Outdoor",indoor:"Indoor",room2:"Room 2",room3:"Room 3",pm10_in:"Inside PM10",pm10_out:"Outside PM10"})[k]||esc(k)}</small>${(r.means||[[null,0],[null,0],[null,0]]).map(([m,n],i)=>{const [pct,age,sparse]=r.coverage191?.[i]||[];return `<span>${fmt(m,"",1)} <small>×${n}${age!=null?` · ${pct}% · ${Math.floor(age/60)} min${sparse?" · sparse":""}`:""}</small></span>`}).join("")}`).join("")}</div><p>Mean × distinct samples · recorded span % · age in minutes. Indoor and outdoor differences require readings within 5 min. A drop while a purifier runs cannot establish its cause.</p></section>`
   }
   investigation(){
     const cases=Object.values(this.desk.cases||{}).sort((a,b)=>(+!!b.star)-(+!!a.star)||b.last-a.last);
     const c=cases.find(v=>v.id===this.case6)||cases[0];
     const pairs=this.snap.pairs||[];
     return `<section class="card pad">${title("Investigation register","radar")}
       ${c?`${select("case6","Investigation",cases.map(x=>[x.id,(x.star?"★ ":"")+(x.name||x.id)+" · "+stamp(x.last)]),c.id)}
       <div class="tiles6">${tile("Evidence",printStatus[c.status])}${tile("First seen",stamp(c.first))}${tile("Closest recorded",fmt(c.km," km",1))}${tile("Peak FRP",fmt(c.peak," MW",1))}</div>
       ${this.admin?`<div class="form6"><label>Investigation name<input id="name6" maxlength="64" value="${esc(c.name||"")}"></label>${toggle("star6","Bookmark",c.star)}${go("caseSave6:"+c.id,"Save","pin")}</div>`:""}
       <div class="toolbar">${go("caseReplay6:"+c.id,"Replay investigation","play")}${go("caseExport6:"+c.id,"Export report","clock")}</div>
       ${form("Pass history · SAST",`<div class="scroll">${(c.passes||[]).slice().reverse().map(r=>`<p>${stamp(r[0])} · ${esc(r[5])} · ${esc(r[4])}</p>`).join("")}</div>`)}
       <p>${this.entries.filter(v=>v.case===c.id).length} related decisions · No recent observation cannot establish resolution.</p>`:"<p>No recorded groups</p>"}
       ${form("Multi-satellite observations · "+pairs.length,pairs.map(v=>`<p>${esc(v.left[5])} ${stamp(v.left[0])} · ${esc(v.right[5])} ${stamp(v.right[0])} · ${fmt(v.km," km",1)}</p>`).join("")+"<p>Additional satellite evidence cannot confirm an incident.</p>",!!pairs.length)}
       </section>`+super.investigation()
   }
   hotspots(){
      const cells=this.snap.hotspots||[],areas=this.snap.areas||[];
      return super.hotspots()+(!cells.length?"":`<section class="card pad">${title("Recurring sources","radar")}
       ${cells.map((c,i)=>form("#"+(i+1)+" · "+c.days+" days · "+(c.unusual?"Unusual hour · ":"")+esc(c.classification||"unknown"),`<p>Mon → Sun · ${(c.weekday||[]).join(" / ")}</p><div class="miniBars6">${(c.hours||[]).map((v,j)=>`<i style="height:${Math.max(3,100*v/Math.max(1,...c.hours))}%" title="${j}:00 · ${v}"></i>`).join("")}</div>
       <small>00:00 → 23:00 SAST · ${c.point[1]}, ${c.point[2]}</small>
       ${this.admin?select("class6"+i,"Personal classification",["unknown","industrial","agriculture","landfill","power","recurring","other"].map(k=>[k,k]),c.classification)+go("class6:"+i,"Save"):""}`)).join("")}
       ${this.admin&&areas.length?form("Temporary exclusion polygon",`<p>Suppress ordinary repeats only at known cells within a saved area. New cells, high confidence and increased FRP bypass this filter. Unrelated heat can share a cell.</p><div class="form6">${select("area6","Named area",areas.map(a=>[a.name,a.name]))}${number("until6","Hours",1,168,6)}${go("exclude6","Apply exclusion")}</div>`):""}
       ${(this.desk.exclusions||[]).map(a=>`<p>${esc(a.name)} · ${stamp(a.until)}</p>`).join("")}${this.desk.exclusions?.length?go("clear6","Clear exclusions"):""}</section>`)
   }
   deliveryEditor(){
      const n=this.place.targets||0;
      if(!this.admin)return super.deliveryEditor();
      const d=this.desk, phones=Array.from({length:n},(_,i)=>[i,"Device "+(i+1)]);
      return `<section class="card pad">${title("Notification rules","bell")}
      <div class="form6">${number("distance6","Heat within km",1,this.place.radius,Math.min(this.place.radius,15))}${toggle("support6","Require multiple wind levels",true)}${number("particle6","Outdoor PM2.5 minimum · 0 disables",0,500,0)}${n?select("phone6","Send to",phones,0):'<input type="hidden" id="phone6" value="0"><p>Simulation only · no phone configured</p>'}${number("repeat6","Reminder minutes · 0 disables",0,55,0)}</div>
      <div class="toolbar">${go("preview6","Preview history","clock")}${go("simulate7","Simulate rule")}${n?go("saveRule6","Save rule","pin","primary"):""}</div><div id="simulation7" role="status"></div><p id="estimate6" role="status">Only matching transitions send. Standard quiet hours and phone policies apply.</p>
      ${(d.rules||[]).map(r=>`<div class="row divider"><span>${r.km} km · ${r.support?"Supported":"Any wind"} · PM2.5 ≥ ${r.pm} · Device ${r.device+1} · ${r.repeat} min</span>${go("delete6:"+r.id,"Remove","close")}</div>`).join("")}
      ${n?title("Device testing","bell"):""}
      ${phones.map(([i,name])=>{const v=d.devices?.[i]||{},e=v.elapsed||[];return form(name,`<div class="tiles6">${tile("Service accepted",stamp(v.accepted))}${tile("Failed",stamp(v.failed))}${tile("Acknowledged",stamp(v.ack))}${tile("Mean response",e.length?fmt(e.reduce((a,b)=>a+b,0)/e.length," s"):"—")}</div><p>Next test · ${stamp(v.due)}</p>${(v.tests||[]).map(([t,on])=>`<small>${stamp(t)} · ${on?"Accepted":"Failed"} </small>`).join("")}<div class="form6">${number("interval6"+i,"Test every days · 0 disables",0,365,v.interval||0)}${go("interval6:"+i,"Save")}${go("test6:"+i,"Send test","bell")}</div>
       <label>Simulate at SAST<input type="time" id="clock6${i}" value="18:00"></label>${go("sim6:"+i,"Simulate reminders")}<p id="simResult6${i}"></p>`)}).join("")}
       <p>Service acceptance does not prove receipt. Check Companion App permission and the registered notify service after an error. Simulations send nothing.</p></section>`+super.deliveryEditor()
   }
   propertyDetails(){
     const mode=this.desk.mode;
     return super.propertyDetails()+(!this.admin?"":`<section class="card pad">${title("Monitoring profiles","pin")}<div class="form6">
       ${select("profile6","Property · radius · cooldown",[["home","Home · 25 km · 60 min"],["holiday","Holiday · 40 km · 120 min"],["smallholding","Smallholding · 35 km · 30 min"],["forest","Forest edge · 20 km · 20 min"],["industrial","Industrial · 15 km · 60 min"],["school","School · 25 km · 30 min"],["farm","Farm · 50 km · 30 min · low"],["vineyard","Vineyard · 30 km · 30 min · low"],["reserve","Nature reserve · 75 km · 30 min · low"],["business","Commercial · 20 km · 60 min"],["remote","Remote · 100 km · 60 min · low"]],this.place.estate_type)}
       ${go("preset6","Apply profile")}</div><p>Replaces radius, cooldown and sensitivity. Profiles marked low include low-confidence heat.</p>
       <div class="form6">${select("mode6","Temporary mode",[["normal","Normal"],["away","Away · 60 min"],["holiday","Holiday · 120 min"],["high","High monitoring · 10 min · low"]],mode?.until>this.data.now?mode.name:"normal")}${number("duration6","Hours",1,720,24)}${go("mode6","Set mode")}</div>
       <p>${mode?.until>this.data.now?esc(mode.name)+" · "+stamp(mode.until):"Normal"} · Provider intervals stay unchanged.</p></section>`)
   }
   preparedness(){
     const plans=this.saved.plans||[],v=plans[this.plan6]||{};
     return super.preparedness()+`<section class="card pad">${title("Offline emergency pack","help")}
       ${select("plans6","Household plan",[["new","New plan"],...plans.map((p,i)=>[i,p.name])],this.plan6??"new")}
       <div class="form6">${["name","review","verified","equipment","animals","access"].map((k,i)=>`<label>${["Plan name","Next review","Contacts verified","Equipment checklist","Pets and livestock","Property access"][i]}<input id="pack6${k}" type="${[1,2].includes(i)?"date":"text"}" maxlength="450" value="${esc(v[k]||"")}"></label>`).join("")}</div>
       <div class="toolbar">${go("planStore6","Save locally","pin")}${go("pack6","Download offline pack")}${go("planRemove6","Delete plan")}</div>
       <p>Save a private copy including the meeting point, contacts, checklist and coordinates. Anyone using this browser profile can read saved plans.</p></section>`
   }
   stamps18(min){
      const seen=new Set();
      for(const r of this.ordered){
        const at=r[this.indexCol];
        if(at<min)break;
        if(seen.has(at)||!this.layers[r[3]]||!this.matchesRow(r)||polar(this.place.location,r)[0]>this.place.radius)continue;
        seen.add(at);
        if(seen.size===100)break
      }
      return [...seen]
   }
   historyTools(){
      const min=this.data.now-this.span*3600, list=this.entries.filter(e=>e.time>=min);
      return super.historyTools()+`<div class="toolbar">${go("zoom6:in","Zoom in","plus")}${go("zoom6:out","Zoom out","minus")}${go("session6","Save session","pin")}${go("export6","Offline replay","clock")}</div>
      ${(this.saved.sessions||[]).map((x,i)=>go("resume6:"+i,stamp(x.time))).join("")}
      <div class="markers6">${list.map(e=>`<button data-do="event6:${e.id}" style="left:${Math.min(98,100*(e.time-min)/(this.span*3600))}%" title="${stamp(e.time)} · ${esc(e.status)}">${e.status==="ack"?"✓":"◆"}</button>`).join("")}</div>
      <small>◆ Decision · ✓ Acknowledged · Satellite passes</small><div class="passList6">${this.stamps18(min).map(v=>go("pass6:"+v,stamp(v))).join("")}</div>`
   }
   replayFile(){
     const min=this.data.now-this.span*3600;
     const rows=this.ordered.filter(r=>r[this.indexCol]>=min&&this.matchesRow(r)&&this.layers[r[3]]&&polar(this.place.location,r)[0]<=this.place.radius);
     const data={rows,location:this.place.location,radius:this.place.radius,end:this.data.now,min,col:this.indexCol,period:this.period,frames:this.frames.filter(a=>a[0]>=min),decisions:this.entries.filter(e=>e.time>=min).map(e=>[e.time,Object.keys(e.events),e.status])};
     const snippet=`<!doctype html><meta charset=utf-8><meta name="viewport" content="width=device-width"><title>Fire Watch ZA · Offline replay</title><style>body{background:#091520;color:#ddd;font:16px system-ui;margin:4% auto;max-width:660px;padding:8px}canvas,input{width:100%}button{background:#eb8835;border:none;padding:10px;font:inherit}pre{white-space:pre-wrap}</style><h2>Fire Watch ZA · Offline replay</h2><p>${this.data.demo?"Fictional sample · ":""}${this.received?"Received":"Observed"} · Unconfirmed heat · North up · SAST · Gaps do not imply resolution.</p><canvas width="640" height="480"></canvas><input type=range aria-label="Replay time"><button>Play / pause</button><pre></pre><script>
      const d=${JSON.stringify(data).replaceAll("<","\\u003c")},q=s=>document.querySelector(s),input=q("input"),ctx=q("canvas").getContext("2d");
      const label=t=>new Date((t+7200)*1000).toISOString().slice(0,16).replace("T"," ");
      Object.assign(input,{min:d.min,max:d.end,step:1,value:d.min});
      function show(){const t=+input.value,rows=d.rows.filter(r=>r[d.col]<=t&&r[d.col]>=t-d.period),f=d.frames.findLast(v=>v[0]<=t&&t-v[0]<3600);
       ctx.fillStyle="#112837";ctx.fillRect(0,0,640,480);
       function dot(x,y,r,c){ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=c;ctx.fill()}
       dot(320,240,225,"#1d4155");dot(320,240,7,"#77caff");
       for(const r of rows)dot(320+(r[2]-d.location.longitude)*Math.cos(d.location.latitude*Math.PI/180)*25000/d.radius,240-(r[1]-d.location.latitude)*25000/d.radius,4,"#ffa044");
       q("pre").textContent=[label(t)+" · "+rows.length+" observations · "+d.radius+" km",f?"Wind from "+(f[2]??"—")+"° · Outdoor PM2.5 "+(f[4]??"—"):"Missing local sample",...d.decisions.filter(v=>v[0]<=t).slice(0,30).map(v=>label(v[0])+" · "+v[1].join(", ")+" · "+v[2])].join("\\n")}
      input.oninput=show;let timer;q("button").onclick=()=>{if(timer){clearInterval(timer);timer=null;return}timer=setInterval(()=>{input.value=+input.value>=d.end?d.min:+input.value+(d.end-d.min)/96;show()},400)};show()<\/script>`;
      download("fire-watch-replay.html",snippet)
   }
   async order6(rows){
     if(rows.length<5000||typeof Worker==="undefined")return null;
     let url,worker;
     try{
       const timestamps=new Float64Array(rows.length*2);
       rows.forEach((r,i)=>{timestamps[i*2]=r[0];timestamps[i*2+1]=r[7]});
       url=URL.createObjectURL(new Blob(["onmessage=({data:t})=>{const index=offset=>Uint32Array.from({length:t.length/2},(_,i)=>i).sort((a,b)=>t[2*b+offset]-t[2*a+offset]);const sorted=t.every((v,i)=>i%2||!i||t[i-2]>=v);const a=sorted?Uint32Array.from({length:t.length/2},(_,i)=>i):index(0),b=index(1);postMessage([a,b],[a.buffer,b.buffer])}"],{type:"text/javascript"}));
       worker=new Worker(url);
       return await new Promise(resolve=>{
          const timer=setTimeout(()=>resolve(null),5000);
          worker.onmessage=e=>{clearTimeout(timer);resolve(e.data)};
          worker.onerror=()=>{clearTimeout(timer);resolve(null)};
          worker.postMessage(timestamps,[timestamps.buffer])
       })
     }catch{return null}finally{worker?.terminate();if(url)URL.revokeObjectURL(url)}
   }
   observations(){
     if(this.near.length<=60)return super.observations();
     const n=this.near.length;
     return `<section class="card observations"><h3 style="padding:10px">Nearby observations · ${n}</h3><div class="scroll virtual6" style="height:300px"><div style="height:${n*54}px;position:relative"></div></div></section>`
   }
   virtual6(){
     const box=this.root.querySelector(".virtual6");if(!box)return;
     const fill=()=>{
       const start=Math.max(0,Math.floor(box.scrollTop/54)-2);
       box.firstElementChild.innerHTML=this.near.slice(start,start+12).map((r,j)=>{
        const [km,b]=polar(this.place.location,r);
        return `<button class="obs" style="position:absolute;top:${(start+j)*54}px;height:54px" data-do="select:${start+j}"><i class="dot"></i><span>${fmt(km," km",1)} ${direction(b)}<br>${esc(r[3])} · ${esc(r[4])}</span><span>${stamp(r[this.indexCol])}</span></button>`
       }).join("")
     };
     box.onscroll=fill;fill()
   }
   render(){
     super.render();this.virtual6();
     const plan=this.data&&this.saved.plans?.[this.plan6];
     if(plan&&this.tab===5&&this.root.getElementById("meeting")){
       for(const k of ["meeting","contacts","testDate"])this.root.getElementById(k).value=plan[k]||"";
       this.root.querySelectorAll("[data-task]").forEach((a,i)=>a.checked=!!plan.done?.[i]);
     }
     const selector=this.root.querySelector(".selected");
     if(selector&&!this.past&&this.selected){
       const g=this.snap.groups?.find(g=>this.matchesRow(this.selected,g));
       if(g)selector.insertAdjacentHTML("beforeend",go("drawer6:"+g.id,this.isAf?"Ondersoek":"Investigate","radar"));
     }
   }
   playAt(t){
     super.playAt(t);this.virtual6();
     const readout=this.root.querySelector(".windTools6 small");
     if(readout)readout.textContent=stamp(this.end)+" · "+direction(this.selectedWind[1])+" "+fmt(this.selectedWind[0]," km/h");
   }
   change(el){
     if(["case6","plans6"].includes(el.id)){
       if(el.id==="case6"){this.case6=el.value;this.reportId=el.value}
       else this.plan6=el.value;
       this.render();
       if(el.id==="plans6"){
        const v=this.saved.plans?.[el.value];
        for(const k of ["meeting","contacts","testDate"])this.root.getElementById(k).value=v?.[k]||"";
        this.root.querySelectorAll("[data-task]").forEach((a,i)=>a.checked=!!v?.done?.[i])
       }
       return
     }
     if(el.id==="place"){this.case6=null;this.plan6=null;this.hour6=0;this.overlay={}}
     super.change(el)
   }
   viewAction(a,b){
     if(!a.endsWith("6"))return super.viewAction(a,b);
     const q=id=>this.root.getElementById(id),v=id=>q(id)?.value,num=id=>Number(v(id)),on=id=>!!q(id)?.checked;
     const send=(op,item={})=>{if(this.data.demo){this.message="Sample mode · no changes or messages sent";this.render()}else this.read("desk",{op,...item});return true};
     const cases=this.desk.cases||{},plans=this.saved.plans||[];
     if(a==="locate6"){if(this.widget)this.drillDown=true;this.click("tab:0");this.root.querySelector(".map")?.scrollIntoView({block:"center"});return true}
     if(a==="drawer6"){this.case6=b;this.reportId=b;this.click("tab:7");return true}
     if(a==="height6")this.height6=+b;
     else if(a==="hour6")this.hour6=+b;
     else if(a==="layer6")this.showLayers6=!this.showLayers6;
     else if(a==="apply6"||a==="store6"){
       this.height6=num("height6");this.hour6=num("hour6")||0;this.fwiDay=num("fwi6")||0;
       const clamp=(id,min,max)=>Math.min(max,Math.max(min,num(id)));
       this.overlay={age:num("age6"),confidence:num("confidence6"),opacity:clamp("opacity6",25,100),scale:clamp("scale6",50,200),density:clamp("density6",5,100),ring:v("ring6"),hide:!on("bound6"),still:on("still6"),vision:on("vision6"),hidden:(this.snap.areas||[]).filter((x,i)=>!on("zone6"+i)).map(x=>x.name)};
       if(a==="store6"){const name=v("preset6").trim()||"Local view";this.saveLocal({presets:[{name,layers:this.layers,overlay:this.overlay,height:this.height6,day:this.fwiDay,hour:this.hour6},...(this.saved.presets||[]).filter(x=>x.name!==name)].slice(0,8)})}
       this.showLayers6=false
     }else if(a==="load6"){
       const x=this.saved.presets[+b];this.overlay=x.overlay;this.height6=x.height;this.layers=x.layers;this.hour6=x.hour;this.fwiDay=x.day;this.showLayers6=false
     }else if(a==="caseSave6")return send("case",{id:b,name:v("name6"),star:on("star6")});
     else if(a==="caseExport6")download("fire-watch-"+b+".json",JSON.stringify({unconfirmed:true,demo:!!this.data.demo,record:cases[b],notes:this.data.notes?.[this.place.id]?.[b],decisions:this.entries.filter(e=>e.case===b)},null,2),"application/json");
     else if(a==="caseReplay6"){
       const c=cases[b];this.click("tab:1");this.span=this.retention*24;this.received=false;this.tracked=c;this.cursor=c.last;for(const source of c.sources)this.layers[source]=true;this.map.focus(c.anchor.latitude,c.anchor.longitude,11);
     }else if(a==="class6")return send("class",{point:this.snap.hotspots[+b].point,value:v("class6"+b)});
     else if(a==="exclude6")return send("exclude",{name:v("area6"),hours:num("until6")});
     else if(a==="clear6")return send("clear_exclusions");
     else if(a==="maintain6")return send("maintain");
     else if(a==="mode6")return send("mode",{name:v("mode6"),hours:num("duration6")});
     else if(a==="preset6")return send("preset",{name:v("profile6")});
     else if(a==="delete6")return send("remove_rule",{id:b});
     else if(a==="interval6")return send("test_interval",{device:+b,days:num("interval6"+b)});
     else if(a==="test6")return send("test",{device:+b});
     else if(a==="preview6"||a==="saveRule6"){
       const rule={km:num("distance6"),pm:num("particle6"),support:on("support6"),device:num("phone6"),repeat:num("repeat6")};
       if(a==="saveRule6")return send("rule",rule);
       const frames=this.frames.filter(f=>f.length>=14);
       let prev=null,count=0;
       for(const f of frames){const hit=f[13]!=null&&f[13]<=rule.km&&(!rule.support||f[9]==="supported")&&(!rule.pm||f[4]!=null&&f[4]>=rule.pm);if(hit&&prev===false)count++;prev=hit}
       q("estimate6").textContent=count+" transitions · "+frames.length+" saved hours in loaded range · estimate before cooldown and quiet hours";return true;
     }else if(a==="sim6"){
       const mins=s=>Number(s.slice(0,2))*60+Number(s.slice(3,5));
       const quiet=(p,m)=>{if(!p?.start)return false;const x=mins(p.start),y=mins(p.end);return x>y?m>=x||m<y:m>=x&&m<y};
       const p=this.place,t=mins(v("clock6"+b)),r=this.data.rules?.[p.id]?.[+b];
       const results=[];
       for(let i=0;i<=(p.remind?p.repeat_limit||1:0);i++){
        const delay=i*(p.remind||0),m=(t+delay)%1440;
        const blocked=p.push_enabled===false||p.profile==="off"||this.data.modes?.[p.id]?.[+b]==="off"||quiet(p,m)||quiet(r,m)||delay>=(p.expiry||60);
        results.push([Math.floor(m/60),m%60].map(x=>String(x).padStart(2,"0")).join(":")+" "+(blocked?"Suppressed":i?"Reminder":"Initial"));
        if(blocked)break;
       }
       q("simResult6"+b).textContent=results.join(" · ")+" · assumes continuing evidence and no response";return true
     }else if(a==="planStore6"||a==="pack6"||a==="planRemove6"){
       const plan=Object.fromEntries(["name","review","verified","equipment","animals","access"].map(k=>[k,v("pack6"+k)]));
       Object.assign(plan,{meeting:v("meeting"),contacts:v("contacts"),testDate:v("testDate"),done:[...this.root.querySelectorAll("[data-task]")].map(x=>x.checked)});
       if(a==="pack6"){
          const text=["Fire Watch ZA · "+this.place.name,JSON.stringify(this.place.location),...Object.entries(plan).filter(([k])=>k!=="done").map(([k,v])=>k+" · "+v),...[...this.root.querySelectorAll("[data-task]")].map(x=>(x.checked?"[x] ":"[ ] ")+x.parentElement.textContent),"Personal contacts unverified"].join("\n");
          download("fire-watch-plan.txt",text,"text/plain");return true
       }
       if(a==="planRemove6"){if(plans[this.plan6])plans.splice(+this.plan6,1);this.plan6="new"}
       else if(!plan.name.trim()){this.message="Enter a name";this.render();return true}
       else{if(!plans[this.plan6])this.plan6=plans.length;plans[this.plan6]=plan}
       this.saveLocal({plans})
     }else if(a==="session6"){
       this.saveLocal({sessions:[{time:this.end,received:this.received,span:this.span,layers:this.layers,group:this.tracked?.id},...(this.saved.sessions||[])].slice(0,6)})
     }else if(a==="resume6"){
       const x=this.saved.sessions[+b];this.stop();this.cursor=Math.max(this.data.now-this.retention*86400,x.time);this.received=x.received;this.layers=x.layers;this.span=x.span;this.tracked=cases[x.group]||null;
     }else if(a==="zoom6"){this.stop();this.span=Math.min(this.retention*24,Math.max(1,Math.ceil(this.span*(b==="in"?.5:2))));this.cursor=Math.max(this.end,this.data.now-this.span*3600)}
     else if(a==="export6"){this.replayFile();return true}
     else if(a==="event6"){const e=this.entries.find(e=>e.id===b);if(e){this.stop();this.received=true;this.cursor=e.time;this.reconstruction=e}}
     else if(a==="pass6"){this.stop();this.cursor=+b}
     else return false;
     this.render();return true
   }
 }
}
