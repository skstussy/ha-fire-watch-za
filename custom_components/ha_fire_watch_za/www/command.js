// Operations, evidence and review. No external requests.
export function commandCentre(Base,{btn,ico,esc,fmt,polar,stamp,tm,title,date,names,localize}){
 const go=(a,text,icon=null,on=false)=>btn(a,icon,text,on?"primary":"ghost",esc(text));
 const panel=(label,icon,body)=>`<section class="card pad panel8">${title(label,icon)}${body}</section>`;
 const select=(id,label,opts,current)=>`<label>${label}<select id="${id}">${opts.map(([v,n])=>`<option value="${esc(v)}" ${String(v)===String(current)?"selected":""}>${esc(n)}</option>`).join("")}</select></label>`;
 const num=(id,name,value,min,max)=>`<label>${name}<input type="number" id="${id}" min="${min}" max="${max}" value="${value}"></label>`;
 const check=(id,name,on)=>`<label><input id="${id}" type="checkbox" ${on?"checked":""}> ${name}</label>`;
 const tile=(name,value)=>`<div class="tile6"><small>${name}</small><strong>${value}</strong></div>`;
 const download=(file,data,type="application/json")=>{
   const el=document.createElement("a");el.href=URL.createObjectURL(new Blob([type==="application/json"?JSON.stringify(data,null,2):data],{type}));
   el.download=file;el.click();setTimeout(()=>URL.revokeObjectURL(el.href),30000)
 };
 const grades={strong:"Strong support",moderate:"Moderate support",limited:"Limited support",conflicting:"Conflicting evidence",insufficient:"Insufficient data",none:"No alignment"};
 const layerNames={density:"Density",confidence:"Confidence labels",corridor:"Wind samples",mix:"Atmosphere",particles:"Local sensors",cases:"Investigations",gaps:"Coverage gaps"};
 const layouts={desktop:["summary","board","hero","brief","places"],mobile:["brief","board","summary","hero","places"],wall:["summary","board","places","hero","brief"]};
 const chart=(samples,color,max)=>samples.map((v,i)=>{
    if(v==null)return "";
    const x=i*20+10,y=90-Math.min(80,80*v/max),prev=samples[i-1];
    return `${prev!=null?`<path d="M${x-20} ${90-Math.min(80,80*prev/max)} L${x} ${y}" stroke="${color}" stroke-width="2.6" fill="none"/>`:""}<circle cx="${x}" cy="${y}" r="2.4" fill="${color}"/>`
 }).join("");
 const cleanLayout=v=>{
    if(!v||!Array.isArray(v.sections)||v.sections.length!==5||new Set(v.sections).size!==5||!v.sections.every(k=>layouts.desktop.includes(k))||!["auto","night","light","dark"].includes(v.scheme))throw Error();
    const sizes={};
    for(const k of layouts.desktop)if(["compact","standard","large","hidden"].includes(v.sizes?.[k]))sizes[k]=v.sizes[k];
    return {sections:v.sections,scheme:v.scheme,sizes}
 };
 return class extends Base{
   get layout7(){return this.saved.sections?.length?super.layout7:layouts[this.layout]||layouts.desktop}
   get sources8(){return this.snap.aligned_sources||[]}
   get grade8(){return grades[this.snap.support_grade]||grades.insufficient}
   samples8(point,time){
     if(!point)return [];
     const [d,b]=polar(this.place.location,point);
     return this.data.places.flatMap(p=>{
       const {latitude:y,longitude:x}=p.location,[r,a]=polar(this.place.location,[0,y,x]);
       const angle=(a-b)*Math.PI/180,along=r*Math.cos(angle);
       if(along<=d*.1||along>=d*.9||Math.abs(r*Math.sin(angle))>Math.min(2,d*.2))return [];
       const [speed,dir]=this.data.snap[p.id]?.outlook?.find(h=>h.time===time)?.levels?.[0]||[];
       return [{x,y,name:p.name,speed,dir,status:dir==null||speed==null?"Unknown":speed<5?"Light wind":Math.abs((dir-b+540)%360-180)<=30?"Aligned":"Conflicting winds"}]
     })
   }
   evidence8(compact=false){
     const s=this.snap,lead=this.sources8[0],samples=this.samples8(lead?.point,lead?.start);
     const conflict=samples.some(x=>x.status==="Conflicting winds");
     return `<section class="status8 ${s.support_grade||"insufficient"}">
       <div class="radar8">${ico("wind",29)}</div><div class="statusText8"><small>SMOKE EVIDENCE · NEXT 6 H</small>
       <h2>${this.grade8}</h2><span>${s.wind_now_conflict?"Current wind conflict · ":""}${lead?stamp(lead.start)+" SAST · "+fmt(lead.km," km",1)+" · ":""}Exposure unverified</span></div>
       <div class="facts8">${tile("Aligned pixels",fmt(s.source_count))}${tile("Local PM2.5",fmt(s.local," µg/m³",1))}${tile("Wind coverage",fmt(s.wind_coverage,"%"))}</div>
       ${this.tab===8&&!this.widget?go("tab:0","Back to map","map"):go("tab:8","Review evidence","next",true)}
       ${lead&&compact?`<small class="wide8">${fmt((this.data.now-lead.point[0])/60," min since heat")} · ${fmt(s.ventilation," m²/s ventilation")} · ${samples.length? samples.length+" intermediate samples":"No intermediate samples"} · ${s.indoor_minutes>0?fmt(s.indoor_minutes," min above indoor limit"):s.indoor_minutes==null?"Indoor PM unavailable":"Indoor PM below limit"}</small>`:""}
       ${conflict?"<b class='wide8'>Intermediate wind conflicts with the property assessment</b>":""}
       ${compact?"":`<details class="wide8"><summary>How was this assessed?</summary>
       <p>Surface wind must align for two consecutive hours. A second height adds support. Strong support also requires current alignment, elevated outdoor PM2.5 and a regional forecast above the configured limit. A particle reading cannot establish its source.</p>
       <p>${samples.map(p=>esc(p.name)+" · "+p.status).join(" / ")||"No intermediate samples"} · Corridor observations are displayed separately and never change a shared automation.</p>
       <p>Indoor PM2.5 ${fmt(s.indoor," µg/m³",1)} · ${fmt(s.indoor_minutes," min")} elevated · mixing height ${fmt(this.forecast[0]?.height," m")} · ventilation ${fmt(s.ventilation," m²/s")}</p></details>`}
       </section>`
   }
   chart8(){
     const hours=this.forecast;if(!hours.length)return panel("Exposure timeline","wind","Forecast unavailable");
     const i=this.hour6||0,h=hours[i]||hours[0],peak=Math.max(10,...hours.flatMap(a=>[a.pm||0,a.pm10||0]));
     const strip=(key,unit,max)=>`<div class="strip8">${hours.map((x,n)=>{
       const v=key==="wind"?x.levels[0]?.[0]:x[key];
       return `<button data-do="seek8:${n}" title="${stamp(x.time)} · ${fmt(v,unit)}" class="${n===i?"here":""} ${v==null?"blank":""}"><i style="height:${Math.max(4,Math.min(100,100*(v||0)/max))}%"></i></button>`
     }).join("")}</div>`;
     return panel("Exposure timeline","wind",`<div class="row"><b>${stamp(h.time)} SAST · ${esc(h.level)}</b><small>${i>=24?"High uncertainty":"Planning scenario"} · +${i} h</small></div>
       <div class="plot8"><svg viewBox="0 0 960 106" preserveAspectRatio="none" aria-label="Hourly particle forecast">
       <rect x="480" width="480" height="106" fill="currentColor" opacity=".045"/>
       ${[10,50,90].map(y=>`<path d="M0 ${y}h960" stroke="currentColor" opacity=".15" stroke-dasharray="4 4"/>`).join("")}
       ${chart(hours.map(a=>a.pm10),"var(--blue)",peak)}${chart(hours.map(a=>a.pm),"var(--orange)",peak)}
       ${hours.map((x,n)=>`<rect x="${n*20}" y="97" width="18" height="8" fill="${({supported:"#be9bf9",possible:"#f7b757",conflict:"#f07850",unknown:"#75808a",none:"#25968b"})[x.level]}"/>`).join("")}
       <path d="M${10+i*20} 0v106" stroke="currentColor" stroke-width="2"/></svg>
       <input type="range" id="outlook8" min="0" max="${hours.length-1}" value="${i}" aria-label="Choose forecast hour"></div>
       <div class="ticks">${[0,12,24,36,47].map(n=>`<span>+${n} h</span>`).join("")}</div>
       <div class="row"><b style="color:var(--orange)">PM2.5 ${fmt(h.pm,"",1)}</b><b style="color:var(--blue)">PM10 ${fmt(h.pm10,"",1)}</b><small>0–${fmt(peak," µg/m³",1)}</small></div>
       <small>Wind from ${fmt(h.levels[0][1],"°")} · ${fmt(h.levels[0][0]," km/h")}</small>${strip("wind"," km/h",60)}
       <small>Mixing height · ${fmt(h.height," m")}</small>${strip("height"," m",2500)}
       <div class="directions8">${hours.filter((_,j)=>j%3===0).map(h=>`<span title="${stamp(h.time)} · from ${fmt(h.levels[0][1],"°")}" style="transform:rotate(${(h.levels[0][1]||0)+180}deg)">${h.levels[0][1]!=null?"↑":"·"}</span>`).join("")}</div>
       <p>Arrows point downwind every three hours · outdoor PM2.5 now ${fmt(this.snap.local," µg/m³",1)} · indoor ${fmt(this.snap.indoor," µg/m³",1)}</p>
       <p>Teal no alignment · amber possible · violet supported · orange conflict · grey unknown. Day two assumes continuing heat. No plume prediction.</p>`)
   }
   sourcesPanel8(){
     const s=this.snap,h=this.forecast[this.hour6||0],rows=this.sources8,changes=s.changes||[];
     const ranges=v=>v.map(([a,b])=>stamp(a)+" – "+stamp(b)).join(" / ")||"—";
     const weak=this.forecast.filter(x=>x.ventilation!=null&&x.ventilation<1000).length;
     const past=Array.from({length:24},(_,i)=>this.frames.findLast(f=>Math.floor(f[0]/3600)===Math.floor(this.data.now/3600)-23+i));
     const series=(index,label,unit)=>{
       const values=past.map(f=>f?.[index]),peak=Math.max(1,...values.map(v=>v??0));
       return `<small>${label} · ${unit}</small><div class="hist8">${values.map((v,i)=>`<i title="${stamp(this.data.now-(23-i)*3600)} · ${fmt(v,unit)}" class="${v==null?"blank":""}" style="--bar:${100*(v??0)/peak}%"></i>`).join("")}</div>`
     };
     return panel("Aligned observations","radar",`<div class="scroll">${rows.map((x,i)=>`<button class="row list source8" data-do="source8:${i}"><span>${i+1} · ${esc(x.point[3])} · ${fmt(x.km," km",1)} · ${x.bearing}°<small>${stamp(x.point[0])} · ${fmt((this.data.now-x.point[0])/60," min")} ago</small></span><b>${esc(x.level)} · ${tm(x.start)}<small>${(x.profile||[]).map(([t,l])=>tm(t)+" "+esc(l)).join(" · ")}</small></b></button>`).join("")||"No matching observations in the available hours"}</div><p>Up to 32 matching pixels · strongest wind agreement first. Multiple pixels may represent one source.</p>`)+
       panel("Dispersion indicators","wind",`<div class="tiles6">${tile("Directional shear",fmt(h?.shear,"°"))}${tile("Low ventilation",weak+" / "+this.forecast.filter(x=>x.ventilation!=null).length+" h")}${tile("Light night wind",this.forecast.filter(x=>x.night&&x.levels[0][0]!=null&&x.levels[0][0]<5).length+" h")}</div><p>Low ventilation below 1,000 m²/s · night 18:00–06:00 SAST · screening indicators only.</p>`)+
       panel("Recorded conditions","clock",`<p>Past 24 hours · newest on the right · stripes show missing measurements</p>${series(19,"Model mixing height"," m")}${series(4,"Outdoor PM2.5"," µg/m³")}${series(5,"Indoor PM2.5"," µg/m³")}`)+
       panel("Forecast revisions","clock",`<div class="scroll">${changes.slice().reverse().map(x=>`<div class="divider"><b>${stamp(x.time)} · ${esc(names[x.kind]||x.kind)} · ${esc(x.point[3])}</b><p>${x.levels?x.levels.map(esc).join(" → "):ranges(x.before)+" → "+ranges(x.after)}</p></div>`).join("")||"Waiting for a comparable forecast change"}</div><p>Same observation · overlapping forecast hours. Withdrawn alignment cannot establish incident resolution.</p>`)
   }
   windLab(){return this.evidence8()+this.chart8()+this.sourcesPanel8()+super.windLab()}
   moduleContent(){
     switch(this.widget){
       case "evidence":return this.evidence8();
       case "outlook48":return this.chart8();
       case "sources":return this.sourcesPanel8();
       case "maintenance":return this.maintenance8();
       default:return super.moduleContent()
     }
   }
   overview7(){
     const original=super.overview7();
     return this.evidence8(true)+original.replace("</details>",this.designer8()+"</details>")
   }
   designer8(){
      const configs=this.saved.layouts8||[];
      return `<div class="pad"><b>Layout library</b><p>Drag sections above or use the arrows. Layouts stay on this browser.</p><div class="toolbar">
        ${Object.keys(layouts).map(k=>go("preset8:"+k,k)).join("")}${go("save8","Save layout","pin")}${go("export8","Export layout")}
        <label>Import layout<input type="file" accept=".json" id="import8"></label></div>
        ${configs.map((v,i)=>go("layout8:"+i,"Layout "+(i+1)+" · "+v.scheme)).join("")}</div>`
   }

   get case8(){const rows=Object.values(this.desk.cases||{}).sort((a,b)=>(+!!b.star)-(+!!a.star)||b.last-a.last);return rows.find(c=>c.id===this.case6)||rows[0]}
   report8(c){
     const passes=c.passes||[],decisions=this.entries.filter(e=>e.case===c.id);
     const rows=passes.map(r=>{
       const f=this.frames.findLast(f=>f[0]<=r[0]&&r[0]-f[0]<3600);
       return [r[0],`<b>${esc(r[3])} · ${esc(r[4])}</b> · ${r[1]}, ${r[2]}<p>${f?`${fmt(f[1]," km/h")} from ${fmt(f[2],"°")} · PM2.5 ${fmt(f[4]," µg/m³",1)} · ${esc(f[16]||f[9]||"Unknown")}`:"No saved conditions"}</p>`]
     });
     const missing=rows.filter(r=>r[1].includes("No saved")).length;
     for(const e of decisions)rows.push([e.time,`<b>${esc(e.status)}</b> · ${esc(Object.keys(e.events).map(k=>names[k]||k).join(" / "))}`]);
     const links=(this.saved.links8?.[c.id]||[]).filter(k=>this.desk.cases?.[k]);
     return `<h3>${this.data.demo?"Fictional sample · ":""}${esc(c.name||c.id)}</h3><p>${passes.length} observations · ${missing} without conditions · ${decisions.length} decisions · SAST</p>
       <p>${esc(this.data.notes?.[this.place.id]?.[c.id]||"")} · ${esc(c.category||"unclassified")}</p>
       <p>Linked investigations · ${links.map(k=>esc(this.desk.cases[k].name||k)).join(", ")||"—"}</p>
       <ol class="chron8">${rows.sort((a,b)=>a[0]-b[0]).map(([t,body])=>`<li><small>${stamp(t)}</small> ${body}</li>`).join("")}</ol>
       <p>NASA FIRMS · Open-Meteo and CAMS · local devices. Times describe available observations. Fire and exposure unverified. Absence of data cannot establish resolution.</p>`
   }
   investigation(){
     const c=this.case8,others=Object.values(this.desk.cases||{}).filter(x=>x.id!==c?.id);
     return super.investigation()+(c?panel("Investigation workspace","radar",`<div class="toolbar">${go("print8","Printable report")}${others.length&&this.admin?select("related8","Related",others.map(x=>[x.id,x.name||x.id]))+go("linkCase8","Link or unlink"):""}</div>${this.report8(c)}`):"")
   }
   hotspots(){
     return super.hotspots()+((this.snap.hotspots||[]).length?panel("Recurring heat patterns","radar",this.snap.hotspots.map((x,i)=>{
        const hours=x.hours||[],night=hours.reduce((s,v,j)=>s+(j<6||j>=18?v:0),0);
        return `<div class="divider">#${i+1} · ${fmt(x.minimum,"",1)} – ${fmt(x.maximum," MW",1)} · ${esc(x.pattern||"recurring")} · ${night} night pixels · ${x.recent7??"—"} / ${x.prior7??"—"} this / previous week
         <p>${x.unusual?"Unusual hour · ":""}${x.returnDays?fmt(x.returnDays," days since previous observation",1):""}</p></div>`
      }).join("")+"<p>Loaded observations only. Frequency changes can reflect satellite sampling.</p>"):"")
   }
   annual(){
     const bins=Array(90).fill(0),days=new Set(),d=this.data,t=d.now;
     for(const r of d.rows){
       const n=Math.floor((t-r[0])/86400);
       if(n>=0&&n<90&&polar(this.place.location,r)[0]<=this.place.radius)bins[n]++
     }
     for(const f of this.frames)if(f.length>=15&&!f[14])days.add(Math.floor(f[0]/3600));
     const range=(start,count)=>bins.slice(start,start+count).reduce((a,b)=>a+b,0);
     const test=(length,back)=>{
       const complete=!d.truncated&&!d.gaps?.length&&(d.window||0)>=(back+length)*24&&Array.from({length:(back+length)*24},(_,i)=>Math.floor(t/3600)-i).every(x=>days.has(x));
       const current=range(0,length),prev=range(back,length);
       return tile(length+" d vs "+back+" d ago",complete?current+" / "+prev+" · Δ "+(current-prev):"Incomplete history")
     };
     return panel("Activity changes","clock",`<div class="tiles6">${test(1,7)}${test(7,7)}${test(30,30)}</div><h3>Complete SAST days</h3>${(this.snap.baselines||[]).map(b=>`<p>${b.days} d vs ${b.back} d ago · ${b.current} / ${b.previous} ${b.unusual?"· Unusual increase":""}</p>`).join("")||"Waiting for complete daily statistics"}<p>Requires complete hourly satellite checks in the comparison period. Counts include repeat passes.</p>`)+super.annual()
   }
   national(){
     const map=super.national(),d=this.data,span=d.window||this.retention*24;
     const ok=new Set(this.frames.filter(f=>f.length>=15&&!f[14]).map(f=>Math.floor(f[0]/3600)));
     const covered=(n,offset=0)=>!d.truncated&&span>=(offset+n)*24&&
       !d.gaps?.some(k=>+k*86400<=d.now-offset*86400&&(+k+1)*86400>d.now-(offset+n)*86400)&&
       Array.from({length:n*24},(_,i)=>Math.floor(d.now/3600)-offset*24-i).every(x=>ok.has(x));
     const [week,month,twoWeeks,twoMonths]=[7,30,14,60].map(n=>covered(n));
     const days=Array.from({length:30},(_,i)=>covered(1,i));
     return map+panel("Province trends","map",`<p>Daily counts · 30 days · most recent on the right. Missing history is striped. Figures describe pixels, including repeat observations.</p>${this.nationalRows.values.map((p,i)=>{
       const slots=p.trend||[],max=Math.max(...slots,1),sum=n=>slots.slice(0,n).reduce((a,b)=>a+b,0);
       return `<button class="province8" data-do="province:${i}"><b>${esc(p.name)}</b><div class="hist8">${slots.slice().reverse().map((n,j)=>`<i title="${29-j} d · ${n}" class="${!days[29-j]?"blank":""}" style="--bar:${100*n/max}%"></i>`).join("")}</div><small>7d ${week?sum(7):"—"} · 30d ${month?sum(30):"—"} · Δ7 ${twoWeeks?2*sum(7)-sum(14):"—"} · Δ30 ${twoMonths?2*sum(30)-sum(60):"—"}</small></button>`
     }).join("")}<p>Changes compare adjacent periods. Review coverage before interpreting trends.</p>
     <div class="compare7">${d.places.map(p=>{const s=d.snap[p.id]||{};return tile(esc(p.name),fmt(s.temperature," °C")+" · "+fmt(s.humidity,"%")+" · "+fmt(s.wind," km/h"))}).join("")}</div><p>Current fire weather at saved locations only. Use the national forecast layer for regional context.</p>`)
   }
   get diagnostics8(){
     const d=this.data,s=this.snap,rows=d.rows,span=Math.max(1,(d.now-(rows.at(-1)?.[0]||d.now))/86400);
     const daily=rows.length/span;
     return {monitor:s.monitor_health,forecast_percent:s.wind_coverage,stored:d.total,capacity:d.cap,bytes:d.storage_bytes,
       days_to_cap:span>=2&&daily&&d.cap&&!d.truncated&&d.total!=null?Math.max(0,Math.round((d.cap-d.total)/daily)):null,
       gaps:d.gaps?.length||0,limited:!!d.truncated,missing:[...(s.missing_fields||[]),...(s.station_missing||[])],
       failed_attempts:this.entries.flatMap(e=>e.attempts||[]).filter(r=>!r[1]).length,
       providers:Object.fromEntries(Object.entries(d.health).map(([k,h])=>[k,{failed:!!h.failed,latency:(h.latency||[]).map(v=>v[1]),publication_age:h.published?Math.max(0,Math.round((d.now-h.published)/60)):null}]))}
   }
   maintenance8(){
     const info=this.diagnostics8;
     return panel("Recovery centre","health",`<div class="tiles6">${tile("Monitoring",esc(info.monitor||"Unknown"))}${tile("Wind coverage",fmt(info.forecast_percent,"%"))}${tile("Failed attempts",info.failed_attempts)}${tile("History gaps",info.gaps)}${tile("Time to capacity",fmt(info.days_to_cap," d"))}</div>
       <p>Capacity estimate uses loaded observations and excludes future expiry. At least two days of observations required.</p>
       ${Object.entries(info.providers).map(([k,h])=>`<div class="divider"><b>${esc(k)}</b> · ${h.failed?"Delayed":"Last response"} · ${fmt(h.latency.at(-1)," ms")} · publication age ${fmt(h.publication_age," min")}<div class="hist8">${h.latency.map(m=>`<i style="--bar:${100*m/Math.max(...h.latency,1)}%" title="${m} ms"></i>`).join("")}</div></div>`).join("")}
       <p>${info.gaps?"Review backup integrity and allow the next scheduled backfill. ":""}${info.failed_attempts?"Check Companion permissions and send a test. ":""}${info.missing.length?"Check measurement units and sensor timestamps. ":""}Provider delays follow the existing retry schedule.</p>${go("diagnostics8","Download redacted diagnostics")}`)
   }
   health5(){return this.maintenance8()+super.health5()}
   deliveryEditor(){
     const policy=this.desk.policy||{},r=this.copy8||{};
     const editor=super.deliveryEditor();
     if(!this.admin)return editor;
     const extra=`<div class="form6">${select("join8","Additional conditions",[["all","AND · all"],["any","OR · any"]],r.join||"all")}
       ${num("inside8","Indoor PM2.5 minimum",r.indoor||0,0,500)}${num("hold8","Sustain minutes",r.hold||0,0,180)}
       ${num("cooldown8","Rule cooldown min",r.cooldown||this.place.cooldown,1,1440)}
       ${check("same8","Require distance and wind on the same observation",r.same)}</div>
       <p>Heat inside the radius is always required. Same observation requires multi-level support. A zero particle minimum disables that condition. Copy a rule, change settings and save a new rule.</p>
       ${(this.desk.rules||[]).map((rule,i)=>`<div class="toolbar">#${i+1} ${esc(rule.label||"")} · ${rule.km} km · ${rule.join==="any"?"OR":"AND"} · ${rule.hold||0} min · ${rule.same?"Same pixel":"Property"} ${go("copy8:"+i,"Duplicate")}${go("enable8:"+i,rule.disabled?"Enable":"Pause")}</div>`).join("")}`;
     return editor.replace('<div class="toolbar"><button type="button" data-do="preview6"',extra+'<div class="toolbar"><button type="button" data-do="preview6"')+
       panel("Notification policy","bell",`<div class="form6">${check("bundle8","Consolidate repeat pixels from the same pass",policy.bundle)}${check("recheck8","Require original heat at quiet-hour delivery",policy.recheck)}${go("policy8","Save policy")}</div><p>Pass grouping affects routine detection pushes only. Closer observations and escalation events remain eligible.</p>`)
   }
   rule8(){
      const q=id=>this.root.getElementById(id),n=id=>Number(q(id).value);
      return {km:n("distance6"),support:q("support6").checked,pm:n("particle6"),device:n("phone6"),repeat:n("repeat6"),same:q("same8").checked,
       join:q("join8").value,hold:n("hold8"),cooldown:n("cooldown8"),indoor:n("inside8")}
   }
   simulate8(){
      const r=this.rule8(),q=this.root.getElementById("simulation7"),p=this.place;
      if(r.same&&!r.support||!this.valid8()){q.textContent="Review rule values and wind support";return}
      const hits=[];let prev=null,last=-Infinity,prior=0,start=null;
      for(const f of this.frames){
        const [t]=f,dist=f[r.same?15:13],checks=[];
        if(t-prior>5400){prev=null;start=null}
        prior=t;
        if(r.support&&!r.same)checks.push(!f[9]||f[9]==="incomplete"?null:f[9]==="supported");
        for(const [key,limit] of [[4,r.pm],[5,r.indoor]])if(limit)checks.push(f[key]==null?null:f[key]>=limit);
        const any=r.join==="any",result=!checks.length||checks.includes(any)?!checks.length||any:checks.includes(null)?null:!any;
        if(f.length<15||r.same&&(f.length<16||f[21]||f.length<22&&f[16]==="insufficient")||dist==null&&f[14]||dist!=null&&dist<=r.km&&result===null){start=null;continue}
        const eligible=dist!=null&&dist<=r.km&&result;
        if(eligible)start??=t;else start=null;
        const hit=eligible&&t-start>=r.hold*60;
        if(hit&&prev===false){
          const time=tm(t),from=p.start.slice(0,5),to=p.end.slice(0,5),quiet=from<=to?time>=from&&time<to:time>=from||time<to;
          const muted=t-last<r.cooldown*60;
          if(!muted)last=t;
          hits.push(`<p>${stamp(t)} · ${fmt(dist," km",1)} · ${muted?"Cooldown":quiet?"Quiet hours":"Matched"}</p>`)
        }
        prev=hit
      }
      q.innerHTML=`<b>${hits.length} transitions</b>${hits.slice(-16).join("")}<p>Hourly estimate only. Gaps, device policies and within-hour duration can change results. No messages sent.</p>`;
      this.root.getElementById("estimate6").textContent=hits.length+" transitions · "+this.frames.length+" saved hours";
      if(this.isAf)localize(q)
   }
   valid8(){return ["distance6","particle6","repeat6","inside8","hold8","cooldown8"].every(id=>{const q=this.root.getElementById(id);return q.value!==""&&q.checkValidity()})}

   get annotations8(){return (this.saved.annotations8||[]).filter(a=>a.t>=this.data.now-this.retention*86400)}
   historyTools(){
     return `<div class="studio8"><div class="toolbar">${go("full","Fullscreen replay","map")}${go("pause8",this.pause8?"Pause at events ✓":"Pause at events",null,this.pause8)}${go("session8","Export session")}</div>
       <div class="toolbar"><input id="annotation8" aria-label="Annotation" placeholder="Note at cursor" maxlength="140">${go("annotate8","Add note")}</div>
       ${this.annotations8.map((x,i)=>go("jump8:"+i,stamp(x.t)+" · "+x.text)).join("")}</div>`+super.historyTools()
   }
   compareDays(){
     const markup=super.compareDays();
     return markup+panel("Playback tracks","play",`<div class="form6">${[0,1].map(i=>select("basis8"+i,"Track "+(i+1),[[0,"Acquisition"],[7,"Receipt"]],this.col8(i))+select("rate8"+i,"Speed",[[.25,"¼×"],[.5,"½×"],[1,"1×"],[2,"2×"],[4,"4×"],[8,"8×"],[16,"16×"],[32,"32×"],[64,"64×"]],this.rate8(i))).join("")}</div><p>Set each clock independently. Linking uses the first speed. Timeline positions progress smoothly. Only recorded observations are displayed.</p>`)
   }
   rate8(i){return this.rates8?.[this.linked7?0:i]||1}
   col8(i){return this.columns8?.[i]??(this.received?7:0)}
   stop(){super.stop();cancelAnimationFrame(this.animation8)}
   schedulePlayback(){
     clearInterval(this.playTimer);cancelAnimationFrame(this.animation8);
     const markers=this.pause8||this.auto14?this.moments14.map(v=>v[0]).sort((a,b)=>a-b):[];
     const jumps=this.auto14?markers:[];
     const events=this.pause8?[...markers,...this.decisions9.map(e=>e.time),...this.frames.filter((f,i,a)=>i&&f[16]&&f[16]!==a[i-1][16]).map(f=>f[0]),...this.annotations8.map(e=>e.t)].sort((a,b)=>a-b):[];
     const step=this.span*75, interval=700/this.speed;
     let last=performance.now();
     // Animate only the cursor between complete, overlapping observation windows.
     const raf=now=>{
       if(!this.playing||!this.isConnected)return;
       const range=this.root.getElementById("scrub");
       if(range)range.value=Math.min(this.data.now,this.end+step*Math.min(1,(now-last)/interval));
       this.animation8=requestAnimationFrame(raf)
     };
     if(!this.config.reduced&&!this.overlay?.still&&!matchMedia("(prefers-reduced-motion: reduce)").matches)this.animation8=requestAnimationFrame(raf);
     this.playTimer=setInterval(()=>{
       const next=this.loop&&this.end>=this.data.now?this.data.now-this.span*3600+step:(jumps.find(t=>t>this.end)??this.end+step);
       const pause=events.find(t=>t>this.end&&t<=next);
       if(pause||next>=this.data.now&&!this.loop)this.stop();
       last=performance.now();this.playAt(pause||next)
     },interval)
   }
   mapView(){
      const layers=this.layers8||{};
      const tools=`<div class="toolbar tools8">${go("measure8",this.measure8?"Finish measuring":"Measure","pin",!!this.measure8)}
       ${go("overlays8","Data layers","layers",this.overlays8)}<small id="measurement8" role="status">${this.measurement8()}</small></div>
       ${this.overlays8?`<div class="form6">${Object.entries(layerNames).map(([k,v])=>check("layer8"+k,v,layers[k])).join("")}</div>`:""}`;
      return super.mapView()+tools+(this.past?"":this.chart8())
   }
   measurement8(){
     if(!this.measure8)return "";
     if(this.measure8.length<2)return "Select two map points";
     const [[x,y],[u,v]]=this.measure8,[km,b]=polar({latitude:y,longitude:x},[0,v,u]);
     return fmt(km," km",2)+" · "+fmt(b,"°",1)
   }
   measurePoint8(x,y){
      if(this.measure8.length===2)this.measure8=[];
      this.measure8.push([x,y]);
      this.root.getElementById("measurement8").textContent=this.measurement8();this.map.draw()
   }
   casePass8(c){
     if(!this.past||!this.received)return c.passes?.findLast(r=>r[0]<=this.end);
     if(this.receiptRows8!==this.data.rows){
       this.receiptRows8=this.data.rows;
       this.receipts8=new Map(this.data.rows.map(r=>[r.slice(0,4).join(),r[7]]))
     }
     return c.passes?.findLast(r=>r[0]<=this.end&&this.receipts8.get(r.slice(0,4).join())<=this.end)
   }
   paint8({ctx,X,Y,circle,line,label,w,h}){
      const opts=this.layers8||{},f=this.archived,s=this.snap,p=this.place.location;
      ctx.save();
      if(opts.density){
        const cells=new Map();
        for(const r of this.visible){
           const x=Math.floor(X(r[2])/38),y=Math.floor(Y(r[1])/38),key=x+"_"+y;
           if(x<0||y<0||x>w/38||y>h/38)continue;
           const v=cells.get(key)||[x,y,0];v[2]++;cells.set(key,v)
        }
        for(const [x,y,n] of cells.values()){
          ctx.fillStyle=`rgba(255,144,62,${Math.min(.66,.10*Math.log2(n+1))})`;ctx.fillRect(x*38,y*38,37,37)
        }
      }
      if(opts.corridor&&!this.past){
         const hour=this.forecast[this.hour6||0],r=hour?.point;
         if(r){
           line([[X(r[2]),Y(r[1])],[X(p.longitude),Y(p.latitude)]],"#d4afff",2,[3,6]);
           for(const m of this.samples8(r,hour.time)){
             circle(X(m.x),Y(m.y),6,"#402961","#e3caff",2);label(m.name+" · "+fmt(m.dir,"°"),X(m.x),Y(m.y)-12)
           }
         }else label("No matching corridor",w/2,92)
      }
      if(opts.particles){
        for(const place of this.past?[this.place]:this.data.places){
           const air=this.past?f?.[4]:this.data.snap[place.id]?.local;
           label("PM2.5 "+fmt(air," µg/m³",1),X(place.location.longitude),Y(place.location.latitude)+43,"#afffe4")
        }
      }
      if(opts.mix)label("Mixing height "+fmt(this.past?f?.[19]:this.forecast[this.hour6||0]?.height," m"),w/2,70);
      if(opts.cases&&!this.only9)for(const c of Object.values(this.desk.cases||{})){
         const pass=this.casePass8(c);
         if(pass){const x=X(pass[2]),y=Y(pass[1]);circle(x,y,19,null,"#efd4ff",1);label(stamp(pass[0]),x,y+30)}
      }
      if(opts.gaps){
         const gap=this.past?(!f||f[14]!==false):s.failed?.length;
         label(gap?"Coverage incomplete":"No known outage",w/2,h-78,gap?"#ffbd8d":"#b0f9d4")
      }
      if(this.measure8?.length){
        const pts=this.measure8.map(([x,y])=>[X(x),Y(y)]);
        line(pts,"#a5eeff",3,[6,4]);for(const [x,y] of pts)circle(x,y,5,"#05172c","#a5eeff",2);
        if(pts.length===2)label(this.measurement8(),w/2,h-103)
      }
      ctx.restore()
   }
   startRotation(){
     clearInterval(this.rotation);
     if(!this.config.rotate||!this.isConnected||this.config.widget)return;
     this.rotation=setInterval(()=>{
       if(this.mask11||this.layout!=="wall"||!this.data||document.hidden||this.drawing||this.past||this.tab===11||this.root.activeElement?.matches("input,textarea,select"))return;
       const current=this.data.now;
       const e=this.data.journal?.find(x=>x.time>Math.max(this.focused8||0,current-1200)&&["detection","smoke","closer","strong_support"].some(k=>k in x.events));
       if(e&&this.config.focus8&&this.data.places.some(p=>p.id===e.place)){
         this.focused8=e.time;this.idPlace=e.place;this.map.z=null;this.click("tab:0");
         const row=this.eventPoint(e);
         if(row){const match=this.data.rows.find(x=>x.slice(0,4).join()===row.slice(0,4).join());if(match)this.select(match)}
         return
       }
       const i=this.data.places.indexOf(this.place);
       if(this.selected){this.map.z=null;this.click("tab:0");return}
       const seq=[0,8,9,12,6],next=seq[(seq.indexOf(this.tab)+1)%seq.length];
       if(!next)this.click("visit:"+((i+1)%this.data.places.length));else this.click("tab:"+next)
     },Math.max(15,Math.min(300,Number(this.config.interval8)||45))*1000)
   }
   async change(el){
      const id=el.id;
      if(id==="place"){this.measure8=null;this.copy8=null}
      if(id==="outlook8"){this.hour6=+el.value;this.render();return}
      if(id.startsWith("layer8")){
        this.layers8={...this.layers8,[id.slice(6)]:el.checked};this.map.draw();return
      }
      if(id.startsWith("basis8")||id.startsWith("rate8")){
        const field=id.startsWith("basis")?"columns8":"rates8";
        this[field]={...this[field],[id.at(-1)]:+el.value};this.render();return
      }
      if(id==="import8"&&el.files?.length){
        const key=this.key;
        try{
          if(el.files[0].size>5000)throw Error();
          const parsed=cleanLayout(JSON.parse(await el.files[0].text()));
          if(key!==this.key)return;
          this.saveLocal(parsed)
        }catch{this.message="Invalid layout file"}
        this.render();return
      }
      return super.change(el)
   }

   viewAction(a,b){
     const q=id=>this.root.getElementById(id);
     if(["visit","tab","live","returnWidget"].includes(a)){this.measure8=null;this.copy8=null}
     if(a==="basis")this.columns8=null;
     if(["simulate7","preview6"].includes(a)&&q("join8")){this.simulate8();return true}
     const send=(op,item)=>{if(this.data.demo){this.message="Sample mode · no changes or messages sent";this.render()}else this.read("desk",{op,...item});return true};
     if(a==="saveRule6"&&q("join8")){
       const rule=this.rule8();
       if(!this.valid8()||rule.same&&!rule.support){q("estimate6").textContent="Check rule values and wind support";return true}
       const places=[this.place.id,...Array.from(this.root.querySelectorAll("input[name=dest11]:checked"),el=>el.value)];
       this.copy8=null;return places.length===1?send("rule",rule):send("distribute",{...rule,places})
     }
     if(!a.endsWith("8"))return super.viewAction(a,b);
     const layout=()=>cleanLayout({sections:this.layout7,sizes:this.saved.sizes,scheme:this.scheme7});
     switch(a){
       case "source8":{
         const point=this.sources8[+b].point,r=this.data.rows.find(r=>r.slice(0,4).join()===point.join());
         if(r){this.click("tab:0");this.layers[r[3]]=true;this.select(r);return true}
         this.message="Observation outside loaded history";break
       }
       case "seek8":this.hour6=+b;break;
       case "preset8":this.saveLocal({sections:layouts[b],sizes:{places:b==="wall"?"standard":"hidden"}});this.tune7=true;break;
       case "save8":this.saveLocal({layouts8:[layout(),...(this.saved.layouts8||[])].slice(0,8)});this.tune7=true;break;
       case "export8":download("watch-layout.json",layout());return true;
       case "layout8":this.saveLocal(cleanLayout(this.saved.layouts8[+b]));this.tune7=true;break;
       case "copy8":this.copy8={...this.desk.rules[+b]};break;
       case "enable8":{const r=this.desk.rules[+b];return send("rule_enabled",{id:r.id,enabled:!!r.disabled})}
       case "policy8":return send("policy",{bundle:q("bundle8").checked,cross:!!q("cross11")?.checked,recheck:q("recheck8").checked});
       case "diagnostics8":download("watch-health.json",this.diagnostics8);return true;
       case "linkCase8":{
         const k=this.case8.id,v=q("related8").value,links=this.saved.links8||{},prev=links[k]||[];
         links[k]=prev.includes(v)?prev.filter(x=>x!==v):[...prev,v].slice(-12);this.saveLocal({links8:links});break
       }
       case "print8":download("fire-watch-report.html",`<!doctype html><meta charset="utf-8"><title>Fire Watch ZA</title><style>body{font:16px/1.6 system-ui;max-width:800px;margin:6% auto}li{break-inside:avoid;border-top:1px solid #aaa;padding:10px}small{color:#556}</style><h1>Fire Watch ZA · ${esc(this.place.name)}</h1>${this.report8(this.case8)}`,"text/html");return true;
       case "annotate8":{const text=q("annotation8").value.trim().slice(0,140);if(text)this.saveLocal({annotations8:[{t:this.end,text},...this.annotations8].slice(0,50)});break}
       case "jump8":this.stop();this.span=this.retention*24;this.cursor=this.annotations8[+b].t;break;
       case "pause8":this.pause8=!this.pause8;if(this.playing)this.schedulePlayback();break;
       case "session8":download("watch-session.json",{demo:!!this.data.demo,source:"NASA FIRMS / Open-Meteo / CAMS",unconfirmed:true,annotations:this.annotations8,comparison:this.comparisonData,minutes:this.minutes7,cursor:this.end,frames:this.frames,decisions:this.entries.map(e=>[e.time,e.status,Object.keys(e.events)]),observations:this.data.rows.filter(r=>polar(this.place.location,r)[0]<=this.place.radius)});return true;
       case "measure8":this.drawing=null;this.measure8=this.measure8?null:[];break;
       case "overlays8":this.overlays8=!this.overlays8;break;
       default:return false
     }
     this.render();return true
   }
   render(){
     super.render();if(!this.data)return;
     const frame=this.root.querySelector(".frame");
     frame.classList.toggle("past8",this.past);
     const rule=this.copy8;
     if(rule&&this.tab===3){
        for(const [k,v] of Object.entries({distance6:rule.km,particle6:rule.pm,repeat6:rule.repeat,phone6:rule.device})){
          const el=this.root.getElementById(k);if(el)el.value=v
        }
        const support=this.root.getElementById("support6");if(support)support.checked=rule.support
     }
     const schedule=this.root.querySelector(".tune7");
     if(schedule){
       const rows=schedule.querySelectorAll(".row.divider");
       rows.forEach((r,i)=>{
         r.draggable=true;r.ondragstart=e=>{this.drag8=i;e.dataTransfer.setData("text/plain",String(i))};
         r.ondragend=()=>this.drag8=null;
         r.ondragover=e=>e.preventDefault();
         r.ondrop=e=>{
           e.preventDefault();if(!Number.isInteger(this.drag8))return;
           const items=[...this.layout7];items.splice(i,0,...items.splice(this.drag8,1));this.drag8=null;
           this.saveLocal({sections:items});this.tune7=true;this.render()
         }
       })
     }
   }
 }
}
