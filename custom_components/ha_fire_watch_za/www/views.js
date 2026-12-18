// Additional dashboard views. All historical interpolation is deliberately avoided.
export function views({btn,ico,fmt,stamp,direction,day,tm,esc,title,polar,date,names,warn,ok}){
 const colours=["#68e5c4","#7bcaff","#c4a0ff"];
 const metric=(label,value,unit="")=>`<div><small>${label}</small><strong>${value}<small> ${unit}</small></strong></div>`;
 const levels=["10 m","80 m","180 m"];
 const label={supported:"Multiple levels aligned",possible:"Possible exposure",conflict:"Conflicting evidence",none:"No current alignment",incomplete:"Insufficient data"};
 const dayKey=t=>Math.floor((t+7200)/86400);
 const saveFile=(name,data)=>{
   const a=document.createElement("a");
   a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));
   a.download=name+".json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000);
 };
 const marker=(d,c)=>d==null?"—":`<svg viewBox="-18 -18 36 36" width="34" height="34" aria-hidden="true"><circle r="16" fill="${c}12" stroke="${c}66"/><path transform="rotate(${d})" fill="${c}" d="M0 12 -6 -8 0 -4 6 -8Z"/></svg>`;
 return class WatchViews extends HTMLElement{
  get frames(){return this.data.archive?.[this.place.id]||[]}
  get profile(){return this.snap.profile||[]}
  get report(){return this.snap.groups?.find(g=>g.id===this.reportId)||this.snap.groups?.[0]}
  get reportRows(){
    const g=this.report;
    return g?this.data.rows.filter(r=>r[0]>=g.first&&r[0]<=g.last&&g.sources.includes(r[3])&&polar(g.anchor,r)[0]<=2):[]
  }
  get personal(){
    try{return JSON.parse(localStorage.getItem(this.key+(this.data.demo?"-demo":"")+"-plan")||"{}")||{}}catch{return {}}
  }
  overview5(){
    const s=this.snap, q=Object.hasOwn(s,"decision_smoke")?s.decision_smoke:s.smoke;
    const layers=this.profile.filter(l=>l[2]===true).length;
    const first=q?stamp(q.start):"—";
    const ridges=Array.from({length:13},(_,n)=>`<path d="M0 ${106+n*6} Q110 ${120-n*4} 205 ${65+n*4} T430 ${60+n*7} T700 ${8+n*8}" fill="none" stroke="#b7e6ff" opacity="${.1+n*.007}"/>`).join("");
    return `<section class="summit">
      <svg class="ridges" aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 700 155">${ridges}</svg>
      <div class="headline5">
        <div class="caps">${ico("radar",15)} Property watch · ${this.place.radius} km</div>
        <h2 translate="no">${esc(this.place.name)}</h2>
        <div class="flash">${ico("wind")} ${label[s.assessment]||"Insufficient data"}</div>
      </div>
      <div class="wind5"><div class="caps">Wind profile · now</div>
        ${[2,1,0].map(i=>{const [v,d,on]=this.profile[i]||[];return `<div class="flow5"><small>${levels[i]}</small>${marker(d,colours[i])}<b>${direction(d)}</b><div class="meter"><i style="width:${Math.min(100,(v||0)*1.4)}%;background:${colours[i]}"></i></div><strong>${fmt(v," km/h")}</strong>${on?'<i class="dot"></i>':""}</div>`}).join("")}
      </div>
      <div class="heroaction"><small>First forecast match · SAST</small><strong>${first}</strong><small>${q?layers+" / 3 · aligned now":"Exposure unverified."}</small>
      ${btn("tab:8","air","Review smoke","ghost","Review smoke")}</div>
    </section>`
  }
  windLab(){
    const s=this.snap,hours=s.vertical||[],q=Object.hasOwn(s,"decision_smoke")?s.decision_smoke:s.smoke;
    return `<section class="card pad loft"><div class="caps">Smoke intelligence · SAST</div>${title(label[s.assessment]||"Insufficient data","wind")}
     <div class="windlevels">${[2,1,0].map(i=>{
       const [v,d]=this.profile[i]||[];
       return `<article style="--tone:${colours[i]}"><div class="row"><b>${levels[i]}</b>${marker(d,colours[i])}</div><strong>${fmt(v)} <small>km/h</small></strong><p>From ${direction(d)} · ${fmt(d,"°")}</p></article>`
     }).join("")}</div>
     <div class="metric5">${metric("Boundary layer",fmt(s.pbl),"m")}${metric("Dust",fmt(s.dust,"",1),"µg/m³")}${metric("Aerosol depth",fmt(s.aod,"",2))}${metric("Rain",fmt(s.rain,"",1),"mm")}</div>
     ${hours.length?`<h3>Alignment by height</h3><div class="loft-grid">${[2,1,0].map(i=>`<span>${levels[i]}</span>${hours.map(h=>{const [v,d,a]=h.levels[i];return `<i class="${a==null?"gap":a?"on":""}" title="${tm(h.time)} · ${fmt(v," km/h")} · ${direction(d)}"></i>`}).join("")}`).join("")}</div>
     <div class="ticks"><span>${stamp(hours[0].time)}</span><span>${stamp(hours.at(-1).time)}</span></div>
     <p>${fmt(q?.km," km",1)} · ${direction(q?.bearing)} · Purple marks winds from this observation’s direction. Stripes mean missing data.</p>`:""}
     <p class="divider">Two matching surface hours and the same elevated level support alignment. Wind conflicts, model dust and measured particles are separate evidence. No smoke concentration, arrival time or fire spread is predicted.</p>
    </section>`
  }
  household(){
   const s=this.snap, p=s.particles||{};
   return `<section class="card pad">${title("Household air","air")}
    <p>Latest readings · µg/m³ · mean of available samples in the last hour</p>
    <div class="airtiles">${Object.entries({local:"Outdoor PM2.5",indoor:"Indoor PM2.5",room2:"Room 2 PM2.5",room3:"Room 3 PM2.5",pm10_out:"Outdoor PM10",pm10_in:"Indoor PM10"}).map(([key,name])=>{
      const r=p[key]||{}, high=r.value>=(key==="pm10_out"?this.place.pm10_limit??50:key==="indoor"?this.place.indoor_limit??35:key==="local"?this.place.local_threshold??35:Infinity);
      return `<article><div class="caps">${name}</div><strong>${fmt(r.value,"",1)}</strong>${high?warn("Above setting"):esc(r.trend||"—")}<p>Mean · ${fmt(r.mean,"",1)} · ${stamp(r.time)}</p></article>`
    }).join("")}</div>
    <div class="metric5">${metric("Regional PM10",fmt(s.pm10,"",1),"µg/m³")}${metric("Regional PM2.5",fmt(s.pm,"",1),"µg/m³")}</div>
    <p>Sources of measured particles are unknown. Gaps indicate missing data.</p>
    ${this.particleChart()}</section>`
  }
  health5(){
   const d=this.data, last=d.last_good?.[this.place.id];
   return `<section class="card pad">${title("System health","health",warn("v"+esc(d.version||"—")))}
    <div class="metric5">${metric("Stored rows",(d.total??d.rows.length).toLocaleString())}${metric("Disk · daily files",fmt((d.storage_bytes||0)/1048576,"",2),"MiB")}${metric("Integrity gaps",d.gaps?.length||0)}${metric("Decisions",this.entries.length)}</div>
    ${Object.entries(d.health).map(([k,h])=>{
       const a=d.coverage.filter(r=>r[1]===k);
       const rate=a.length?100*a.filter(r=>r[2]).length/a.length:null;
       return `<div class="divider"><div class="row"><b>${esc(k)}</b><span>${fmt(h.elapsed_ms," ms")} · ${fmt(rate,"%",1)}</span></div>
       <div class="meter"><i style="background:var(--green);width:${rate||0}%"></i></div><p>${a.length} checks · ${h.cached||0} unchanged responses · ${h.errors||0} consecutive failures</p></div>`}).join("")}
       ${last&&last.radius===this.place.radius?`<h3>Last complete check · ${stamp(last.time)} SAST</h3><div class="metric5">${metric("Observations · 6 h",fmt(last.six))}${metric("Wind",fmt(last.wind),"km/h")}${metric("Regional PM2.5",fmt(last.pm,"",1),"µg/m³")}</div>`:""}
       <p class="divider">Last successful observations remain available on the map. Check timestamps before using cached data.</p>
    </section>`
  }
  investigation(){
    const g=this.report;
    if(!g)return "";
    const rows=this.reportRows,records=this.entries.filter(e=>{const r=this.eventPoint(e);return r&&rows.some(v=>v.slice(0,4).join()==r.slice(0,4).join())});
    const passes=new Set(rows.map(r=>r[5]+"-"+Math.floor(r[0]/600)));
    const lines=rows.map(r=>[r[0],r[3]+" · "+fmt(r[8]," MW",1)+" · "+fmt(polar(this.place.location,r)[0]," km",1),r[7]]);
    for(const e of records)lines.push([e.time,Object.keys(e.events).map(k=>names[k]).join(" · ")+" · "+e.status,null,e.id]);
    for(const f of this.frames)if(f[0]>=g.first&&f[0]<=Math.max(g.last,rows[0]?.[7]||0))lines.push([f[0],direction(f[2])+" "+fmt(f[1]," km/h")+" · PM2.5 "+fmt(f[4]," µg/m³")+" · "+(label[f[9]]||"—")]);
    const note=this.data.notes?.[this.place.id]?.[g.id]||"";
    return `<section class="card pad investigation">${title("Investigate","radar",warn("Unconfirmed"))}
    <select id="report" aria-label="Observation group">${this.snap.groups.map(a=>`<option value="${esc(a.id)}" ${a===g?"selected":""}>#${esc(a.id)} · ${fmt(a.km," km",1)} ${direction(a.bearing)}</option>`).join("")}</select>
    <div class="metric5">${metric("First seen",stamp(g.first))}${metric("Latest",stamp(g.last))}${metric("Pass buckets",passes.size)}${metric("Peak FRP",fmt(g.peak,"",1),"MW")}</div>
    <div class="toolbar">${btn("group:"+this.snap.groups.indexOf(g),"map","Show on map","ghost","Show on map")}${btn("follow","play","Follow group","primary","Follow group")}${btn("exportGroup","clock","Save report","ghost","Save report")}</div>
    <p>Pass buckets group readings by satellite and ten-minute interval. Group membership is approximate. A shorter distance or higher FRP cannot establish fire movement.</p>
    <div class="grid divider"><div><h3>Activity timeline · SAST</h3><div class="scroll">
    ${lines.sort((a,b)=>b[0]-a[0]).slice(0,160).map(([t,desc,received,id])=>`<div class="milestone"><b>${stamp(t)}</b><p>${esc(desc)}</p>${received?"<small>Received "+stamp(received)+"</small>":""}${id?btn("investigate:"+id,"bell","Review alerts"):""}</div>`).join("")}</div></div>
    <div><h3>Closest observation</h3>${this.data.places.map(p=>`<div class="row list"><b translate="no">${esc(p.name)}</b><span>${rows.length?fmt(rows.reduce((d,r)=>Math.min(d,polar(p.location,r)[0]),Infinity)," km",1):"—"}</span></div>`).join("")}
    ${this.admin?`<label>Notes<textarea id="groupNote" maxlength="1200">${esc(note)}</textarea></label>${btn("note","pin","Save note","ghost","Save note")}`:""}
    <p>Report includes coordinates. Keep the downloaded file private.</p></div></div></section>`
  }
  annual(){
    const d=this.data,s=this.snap,now=d.now;
    const rows=d.rows.filter(r=>Math.abs(r[1]-this.place.location.latitude)<2&&polar(this.place.location,r)[0]<=this.place.radius);
    const days={},months={},sources={},confidence={},hours={};
    for(const r of rows){
      const k=dayKey(r[0]);days[k]=(days[k]||0)+1;
      sources[r[3]]=(sources[r[3]]||0)+1;
      const c=r[3]==="MODIS"?r[4]>=80?"high":r[4]>=30?"nominal":"low":r[4];
      confidence[c]=(confidence[c]||0)+1;
    }
    for(const [k,count] of Object.entries(d.summary?.[this.place.id]||{}))days[k]=Math.max(days[k]||0,count);
    const peak=Math.max(1,...Object.values(days)),last=dayKey(now);
    for(const [k,count] of Object.entries(days)){const m=date(+k*86400).slice(0,7);months[m]=(months[m]||0)+count}
    for(const f of this.frames){const k=tm(f[0]).slice(0,2);if(f[6])hours[k]=(hours[k]||0)+1}
    const board=(name,obj)=>`<article class="card pad"><h3>${name}</h3>${Object.entries(obj).map(([k,v])=>`<div class="row divider"><small>${esc(k)}</small><b>${v}</b></div><div class="meter"><i style="width:${100*v/Math.max(1,...Object.values(obj))}%"></i></div>`).join("")||"<p>Insufficient data</p>"}</article>`;
    return `<section class="card pad">${title("Fire analytics","radar",btn("tab:10","map","Provinces","ghost","Provinces"))}
     <div class="metric5">${metric("Observations",rows.length)}${metric("Alignment samples",this.frames.filter(a=>a[6]).length)}${metric("High outdoor samples",this.frames.filter(a=>a[4]!=null&&a[4]>=(this.place.local_threshold||35)).length)}${metric("Phone attempts",this.entries.reduce((n,e)=>n+e.attempts.length,0))}</div>
     <h3>Daily observations</h3><div class="calendar5">${Array.from({length:365},(_,i)=>{const k=last-364+i;return `<i title="${date(k*86400).slice(0,10)} · ${days[k]??"—"}" style="background:${days[k]?"rgba(255,132,57,"+(.2+.8*days[k]/peak)+")":"var(--soft)"}"></i>`}).join("")}</div>
     <div class="row"><small>${day((last-364)*86400)}</small><small>Today</small></div>
     <p>Blank cells have no stored counts. Counts include repeat observations. Sample totals cover saved hours only.</p></section>
     <div class="grid">${board("Months",months)}${board("Instruments",sources)}${board("Confidence",confidence)}${board("Alignment by hour",hours)}</div>${this.hotspots()}`
  }
  preparedness(){
    const plan=this.personal;
    return `<section class="card pad plan5">${title("Preparedness","help")}
      <div class="grid"><div><div class="caps">Property coordinates</div>
      <strong>${this.place.location.latitude.toFixed(5)}, ${this.place.location.longitude.toFixed(5)}</strong>
      <label>Meeting point<input id="meeting" maxlength="120" value="${esc(plan.meeting)}"></label>
      <label>Preferred local contacts<textarea id="contacts" maxlength="700">${esc(plan.contacts)}</textarea></label>
      <label>Next notification test<input type="date" id="testDate" value="${esc(plan.testDate)}"></label>
      <p>Saved on this browser only. Personal contacts are unverified. Test reminders appear on the dashboard.</p></div>
      <div><h3>Household checklist</h3>
      ${["Verify local contacts","Review meeting point","Test notification devices","Review property boundaries","Review official warnings"].map((x,i)=>`<label><input type="checkbox" data-task="${i}" ${plan.done?.[i]?"checked":""}>${x}</label>`).join("")}
      </div></div><div class="toolbar divider">${btn("savePlan","pin","Save plan","primary","Save plan")}${btn("printPlan",null,"Print sheet","ghost","Print sheet")}${btn("tab:11","play","Drill","ghost","Drill")}</div>
      <input id="directory" type="search" placeholder="${this.isAf?"Soek munisipaliteit":"Search province or municipality"}" aria-label="Search contacts"></section>`
  }
  deliveryEditor(){
    if(!this.admin||!this.place.targets)return "";
    return `<section class="card pad">${title("Device policies","bell")}<p>Extra quiet hours suppress direct pushes. Equal times disable this rule. Backup receives the final unacknowledged reminder. Place settings still apply.</p>
    ${Array.from({length:this.place.targets},(_,i)=>{
      const r=this.data.rules?.[this.place.id]?.[i]||{};
      return `<details class="divider"><summary>Device ${i+1}</summary>
      <div class="toolbar"><label>Quiet start<input type="time" id="start${i}" value="${esc(r.start||"00:00")}"></label>
      <label>Quiet end<input type="time" id="end${i}" value="${esc(r.end||"00:00")}"></label>
      <label>Backup<select id="backup${i}"><option value="-1">Off</option>${Array.from({length:this.place.targets},(_,j)=>j===i?"":`<option value="${j}" ${j===r.backup?"selected":""}>Device ${j+1}</option>`).join("")}</select></label>
      <label>Backup on reminder<select id="escalate${i}">${Array.from({length:(this.place.repeat_limit||1)+1},(_,j)=>`<option value="${j}" ${j===(r.escalate??this.place.repeat_limit??1)?"selected":""}>${j||"Off"}</option>`).join("")}</select></label>
      ${btn("policy:"+i,null,"Save","primary","Save")}</div></details>`
    }).join("")}</section>`
  }
  propertyDetails(){
    return `<section class="card pad">${title("Property watch","pin")}
      <p><b translate="no">${esc(this.place.name)}</b> · ${esc(this.place.estate_type||"home")} · ${this.place.radius} km · ${this.place.targets} devices</p>
      <div class="metric5">${metric("Distance to boundary",fmt(this.snap.boundary_km,"",2),"km")}${metric("Inside",fmt(this.snap.property_count))}${metric("Named areas",this.snap.areas?.length||0)}${metric("Decisions",this.entries.length)}</div>
      <p>Wind evidence · ${label[this.snap.assessment]||"—"}</p>
      <div class="toolbar">${btn("tab:7","radar","Investigate","ghost","Investigate")}${btn("tab:3","bell","Alerts","ghost","Alerts")}${btn("tab:5","help","Preparedness","ghost","Preparedness")}</div></section>`
  }
  weatherExtra(){
    const s=this.snap;
    return `<section class="card pad">${title("Dryness indicators","sun")}
     <div class="metric5">${metric("Dry days",fmt(s.dry_span))}${metric("Rain · 14 days",fmt(s.rain14,"",1),"mm")}${metric("Rain · 30 days",fmt(s.rain30,"",1),"mm")}${metric("Soil water · 0–1 cm",fmt(s.soil,"",3),"m³/m³")}${metric("Hourly ET₀",fmt(s.et,"",2),"mm")}</div>
     <p>Modelled surface conditions only. Missing periods are excluded from dry-day estimates.</p>
     <details><summary>Seven days · hourly forecast</summary><div class="scroll">${(s.week_hours||[]).map(h=>`<div class="row list"><b>${stamp(h.time)}</b><small>${fmt(h.temperature," °C")} · ${fmt(h.humidity,"%")} · ${fmt(h.gust," km/h")} · ${fmt(h.rain," mm",1)}</small></div>`).join("")}</div></details>
    </section>`
  }
  historyTools(){
    return `<div class="toolbar divider"><input aria-label="Jump to SAST time" type="datetime-local" id="jump" value="${date(this.end).slice(0,16)}">
     ${btn("jump","clock","Jump","ghost","Jump")}${btn("first","prev","First observation","ghost","First observation")}
     ${btn("decision:-1","prev","Previous decision","ghost","Previous decision")}${btn("decision:1","next","Next decision","ghost","Next decision")}
     ${this.tracked?btn("unfollow","close","All groups","ghost","All groups"):""}
     ${btn("sync","play","Sync maps",this.sync?"active":"ghost",this.sync?"Linked playback":"Sync maps")}</div>`
  }
  viewAction(a,b){
    const q=id=>this.root.getElementById(id);
    if(a==="jump"){
      const t=Date.parse(q("jump").value+"+02:00")/1000;
      if(Number.isFinite(t)){this.stop();this.selected=null;this.cursor=Math.min(this.data.now,Math.max(t,this.data.now-this.span*3600))}
    }else if(a==="first"){
      const rows=this.ordered.filter(r=>r[this.indexCol]>=this.data.now-this.span*3600&&this.matchesRow(r)&&this.layers[r[3]]&&polar(this.place.location,r)[0]<=this.place.radius);
      if(rows.length)this.playAt(rows.at(-1)[this.indexCol]);this.stop();
    }else if(a==="decision"){
      const available=this.entries.filter(e=>(e.time-this.end)*Number(b)>0&&e.time>=this.data.now-this.span*3600);
      const event=+b>0?available.at(-1):available[0];
      if(event){this.stop();this.reconstruction=event;this.cursor=event.time;this.received=true;this.selected=null}
      else this.message="No further decision in this range";
    }else if(a==="follow"){
      const g=this.report;this.click("tab:1");this.tracked=g;this.span=Math.min(this.retention*24,Math.max(1,Math.ceil((this.data.now-g.first)/3600)+1));this.received=false;
      this.cursor=g.last;this.map.focus(g.anchor.latitude,g.anchor.longitude,11);
      for(const source of g.sources)this.layers[source]=true;
    }else if(a==="unfollow"){this.tracked=null}
    else if(a==="sync"){this.sync=!this.sync}
    else if(a==="note"){
      const item={group:this.report.id,text:q("groupNote").value};
      if(!this.data.demo){this.read("note",item);return true}
      this.data.notes??={};this.data.notes[this.place.id]??={};this.data.notes[this.place.id][item.group]=item.text;
    }else if(a==="exportGroup"){
      saveFile("fire-watch-"+this.report.id,{unconfirmed:true,demo:!!this.data.demo,group:this.report,observations:this.reportRows,columns:["observed_utc_seconds","lat","lon","instrument","confidence","satellite","version","received_utc_seconds","frp_mw","scan_km","track_km"],notes:q("groupNote")?.value,decisions:this.entries.filter(e=>this.eventPoint(e)&&this.matchesRow(this.eventPoint(e),this.report))})
    }else if(a==="savePlan"||a==="printPlan"){
      const plan={meeting:q("meeting").value,contacts:q("contacts").value,testDate:q("testDate").value,done:[...this.root.querySelectorAll("[data-task]")].map(el=>el.checked)};
      if(a==="savePlan"){
        try{localStorage.setItem(this.key+(this.data.demo?"-demo":"")+"-plan",JSON.stringify(plan));this.message="Saved"}catch{this.message="Storage unavailable"}
      }else{
        const w=window.open("","_blank");
        if(w){
          w.opener=null;
          const node=w.document.createElement("pre");
          node.style.cssText="white-space:pre-wrap;font:16px/1.7 sans-serif";
          node.textContent="Fire Watch ZA · "+this.place.name+"\n"+this.place.location.latitude+", "+this.place.location.longitude+"\n"+this.root.querySelector(".plan5").innerText+"\n"+plan.meeting+"\n"+plan.contacts+"\n"+plan.testDate+"\n"+[...this.root.querySelectorAll("[data-task]")].map(el=>(el.checked?"☑ ":"☐ ")+el.parentElement.textContent).join("\n");
          w.document.body.append(node);w.print()
        }
      }
    }else if(a==="policy"){
      if(!this.data.demo){this.read("device",{index:+b,mode:this.data.modes[this.place.id][+b],start:q("start"+b).value,end:q("end"+b).value,backup:+q("backup"+b).value,escalate:+q("escalate"+b).value});return true}
    }else if(a==="sequence"){
      clearInterval(this.exercise);this.scenario=0;
      this.exercise=setInterval(()=>{if(this.tab!==11||this.scenario>=5){clearInterval(this.exercise);return}this.scenario++;this.render()},3500)
    }else if(a==="toggle"){
      this.minimal=!this.minimal;
    }else return false;
    this.render();return true
  }
  matchesRow(r,g=this.tracked){
    return !g||(r[0]>=g.first&&r[0]<=g.last&&g.sources.includes(r[3])&&polar(g.anchor,r)[0]<=2)
  }
  moduleContent(){
    switch(this.config.widget){
      case "overview":return this.headlines()+this.briefing();
      case "map":return this.mapView();
      case "smoke":return this.windLab()+this.wind();
      case "weather":return this.weatherExtra()+this.summary();
      case "properties":return this.placesView();
      case "air":return this.household();
      case "timeline":return this.mapView()+this.timeline()+'<div class="side">'+this.archivedPanel()+"</div>";
    }
    return ""
  }
 }
}
