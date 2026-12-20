// Comparison tools operate only on the locations authorised by Home Assistant.
export function horizon(Base,{btn,ico,esc,fmt,polar,stamp,tm,title,date,names,localize}){
 const go=(key,label,icon=null,active=false)=>btn(key,icon,label,active?"primary":"ghost",label);
 const metric=(label,value)=>`<div class="tile6"><small>${label}</small><strong>${value}</strong></div>`;
 const panel=(label,icon,content)=>`<section class="card pad panel7">${title(label,icon)}${content}</section>`;
 const list=(id,label,values,selected)=>`<label>${label}<select id="${id}">${values.map(([k,v])=>`<option value="${esc(k)}" ${k===selected?"selected":""}>${esc(v)}</option>`).join("")}</select></label>`;
 const labels={hero:"Wind profile",summary:"Live metrics",brief:"Briefing",board:"Map and observations",places:"Property comparison"};
 const conditions={same_pass:"Repeat pixels consolidated",expired_heat:"Original heat no longer eligible",accepted:"Accepted by notify service",failed:"Service failed for one or more devices",quiet:"Delayed by location quiet hours",expired:"No continuing match after quiet hours",snooze:"Location snoozed",cooldown:"Within cooldown",filtered:"Device or event policy excluded",recorded:"Recorded without direct push",selected:"Selected for delivery",pending:"Awaiting service result",matched:"Matched recipient policy",device_hours:"Device quiet hours",disabled:"Device off",cancelled:"Reminder cancelled by current conditions or policy",escalated:"Backup requested",reminder:"Still relevant and unacknowledged"};
 return class extends Base{
   get scheme7(){
     const card=this.config.theme||"auto";
     const saved=this.data&&!this.config.shared17?this.saved:{};
     // A per-browser override belongs to the card appearance it was made against.
     return saved.scheme&&(!saved.schemeBase||saved.schemeBase===card)?saved.scheme:card
   }
   applyAppearance(frame){
     if(!frame)return;
     const mode=this.scheme7,auto=mode==="auto";
     frame.classList.toggle("ha-theme",auto);
     frame.classList.toggle("night7",mode==="night");
     frame.classList.toggle("light",mode==="light"||auto&&this._hass?.themes?.darkMode===false)
   }
   get layout7(){const allowed=Object.keys(labels),stored=this.saved.sections||[];
     return [...new Set([...stored,...allowed])].filter(k=>allowed.includes(k))}
   overview7(){
     const sizes=this.saved.sizes||{};
     const build={hero:()=>this.minimal||this.config.compact?"":this.overview5(),summary:()=>this.headlines(),brief:()=>this.minimal?"":this.briefing(),places:()=>this.compare7()};
     const order=this.layout7;
     const controls=`<details class="tune7" ${this.tune7?"open":""}><summary>${ico("layers",15)} Customize dashboard</summary>
       <div class="pad">${list("scheme7","Appearance",[["auto","Home Assistant"],["dark","Ember Dark"],["night","Satellite Night"],["light","Daylight"]],this.scheme7)}
       ${order.map((k,i)=>`<div class="row divider"><b>${labels[k]}</b><div class="toolbar">${list("size7"+k,"",["standard","compact","large","hidden"].map(a=>[a,a]),sizes[k]||(k==="places"?"hidden":"standard"))}${go("up7:"+i,"↑")}${go("down7:"+i,"↓")}</div></div>`).join("")}
       ${go("reset7","Reset layout")} ${go("done7","Done",null,true)}</div></details>`;
     return controls+order.filter(k=>k!=="board"&&(sizes[k]||(k==="places"?"hidden":"standard"))!=="hidden").map(k=>build[k]()).join("")
   }
   compare7(){
     return panel("Property comparison","pin",`<div class="compare7">${this.data.places.map((p,i)=>{
       const s=this.data.snap[p.id]||{}, hourly=s.outlook||[];
       return `<button data-do="visit:${i}" class="property7 ${p.id===this.place.id?"here7":""}"><span class="row"><b translate="no">${esc(p.name)}</b><small>${p.radius} km</small></span><strong>${fmt(s.six)} <small>heat pixels · 6 h</small></strong>
       <span>${fmt(s.distance," km",1)} ${esc(s.bearing||"")} · PM2.5 ${fmt(s.local," µg/m³",1)}</span>
       <span class="spark7">${hourly.map(h=>`<i class="${h.level}" title="${stamp(h.time)}"></i>`).join("")}</span>
       <small>${s.failed?.length?"Partial data · ":""}${esc(s.assessment||"Unknown")} · ${fmt(s.wind," km/h")}</small></button>`
     }).join("")}</div><p>Next 48 h · violet supported, amber possible, orange conflicting, stripes unknown. Local PM2.5. Exposure unverified.</p>`)
   }
   propertyDetails(){return this.compare7()+super.propertyDetails()}
   corridor7(){
     const h=this.forecast[this.hour6||0],r=h?.point;
     if(!h)return panel("Wind corridor","wind","Forecast unavailable");
     const rows=[];
     if(r){
       const [dist,bearing]=polar(this.place.location,r);
       for(const p of this.data.places){
         const [km,a]=polar(this.place.location,[0,p.location.latitude,p.location.longitude]);
         const along=km*Math.cos((a-bearing)*Math.PI/180),off=Math.abs(km*Math.sin((a-bearing)*Math.PI/180));
         if(p.id!==this.place.id&&(along<=.1*dist||along>=.9*dist||off>Math.min(2,dist*.2)))continue;
         const [v,d]=this.data.snap[p.id]?.outlook?.find(x=>x.time===h.time)?.levels?.[0]||[];
         rows.push({along,off,name:p.name,v,d,status:d==null||v==null?"Unknown":v<5?"Light wind":Math.abs((d-bearing+540)%360-180)<=30?"Aligned":"Conflicting winds"})
       }
       rows.sort((a,b)=>b.along-a.along)
     }
     return panel("Wind corridor","wind",`<div class="row"><b>${stamp(h.time)} SAST</b><small>${h.lead>=24?"Day two · highest uncertainty":h.lead>=6?"Planning only":"Near term"} · +${h.lead||0} h</small></div>
       <div class="route7">${r?`<b>◇ ${esc(r[3])} · ${stamp(r[0])} · unconfirmed heat</b>${rows.length<2?"<p>No intermediate forecast · add a monitoring location along this corridor.</p>":""}${rows.map(x=>`<div class="row"><span><b translate="no">${esc(x.name)}</b><small> · ${fmt(x.off," km",1)} offset</small></span><span>${x.d!=null?`<b style="display:inline-block;transform:rotate(${x.d+180}deg)">↑</b> ${fmt(x.d,"°")}`:"—"} · ${fmt(x.v," km/h")} · ${x.status}</span></div>`).join("")}`:"No matching heat and wind pair for this hour. Exposure remains unknown."}</div>
       <div class="tiles6">${metric("Mixing height",fmt(h.height," m"))}${metric("Hourly wind change",fmt(h.turn,"°"))}${metric("Ventilation proxy",fmt(h.ventilation," m²/s"))}</div>
       <p>10 m forecast winds from saved locations. Arrows point downwind. Model cells can overlap. Mixing and ventilation are indicators only. Wind alignment assumes continuing heat and cannot predict a plume.</p>`)
   }
   scores7(){
     const data=Object.entries(this.snap.verification||{});
     return panel("Forecast accuracy","clock",`<p>Mean absolute error · 5–6 h lead · up to 7 days. Outdoor PM2.5 and station measurements compared with earlier forecasts.</p>
       <div class="tiles6">${data.map(([k,v])=>{const unit={pm:" µg/m³",wind:" km/h",temperature:" °C",direction:"°"}[k], [t,,pred,actual]=v.latest;return metric(k==="pm"?"PM2.5":k,fmt(v.mae,unit,1)+`<small> n = ${v.count}<br>${stamp(t)} · ${fmt(pred,unit,1)} → ${fmt(actual,unit,1)}</small>`)}).join("")||"Awaiting paired measurements"}</div>`)
   }
   windLab(){return super.windLab().replace("</section>","</section>"+this.corridor7()+this.scores7())}
   household(){return panel("Room trends","air",`<div class="tiles6">${Object.entries(this.snap.rooms||{}).map(([k,r])=>metric(esc(k),fmt(this.snap.particles[k].value," µg/m³",1)+`<small>${r.high?"Above or at limit":"Below limit"} · ${r.minutes} min</small>`)).join("")||"Awaiting fresh readings"}</div><p>Indoor limit · ${this.place.indoor_limit??35} µg/m³. Gaps over 30 minutes restart the timer.</p>`)+super.household()}
   moduleContent(){
     switch(this.widget){
       case "corridor":return this.ribbon6(true)+this.corridor7();
       case "accuracy":return this.scores7();
       case "comparison":return this.compare7();
       default:return super.moduleContent()
     }
   }

   investigation(){
     const cases={...this.desk.cases,...this.desk.collections};
     const rows=Object.values(cases).filter(c=>!!c.archived===!!this.archived7);
     const c=rows.find(c=>c.id===this.case7)||rows[0],opts=rows.map(x=>[x.id,(x.name||x.id)+" · "+(x.passes?.length||0)]);
     return super.investigation()+(!this.admin?"":panel("Evidence collections","layers",
       go("archiveList7",this.archived7?"Active collections":"Archived collections")+
       (c?`<div class="form6">${list("case7","Collection · passes",opts,c.id)}${list("category7","Personal classification",["unknown","industrial","agriculture","vegetation","other"].map(x=>[x,x]),c.category||"unknown")}
        ${go("classify7","Apply")}${go("archive7",c.archived?"Restore":"Archive")}
        ${opts.length>1?list("other7","Merge with",opts.filter(x=>x[0]!==c.id))+go("merge7","Merge"):""}
        ${c.passes?.length>1?list("cut7","Split before",c.passes.slice(1).map((r,i)=>[i+1,stamp(r[0])+" · "+r[3]]))+go("split7","Split"):""}
        ${this.desk.collections?.[c.id]?go("discard7","Remove copy"):""}</div>
        <details><summary>${stamp(c.first)} → ${stamp(c.last)}</summary>${(c.passes||[]).map(r=>`<p>${stamp(r[0])} · ${esc(r[3])} · ${esc(r[4])} · ${r[1]}, ${r[2]}</p>`).join("")}</details>`:"<p>No collections in this view</p>")+
       "<p>Merge and split create private copies. Archive only changes this list. Automated investigations and alerts continue independently.</p>"))
   }
   evidence7(r){
     const paired=this.snap.pairs?.some(x=>[x.left,x.right].some(row=>row.slice(0,4).join()===r.slice(0,4).join()));
     return `<div class="evidence7"><b>Observation confidence</b><p>${esc(r[3])} · ${esc(r[4])} · ${Math.floor((this.end-r[0])/60)} min since observation</p><small>${this.past?"Archived · pairing unavailable":paired?"Nearby independent satellite pass":"No matching pair displayed"} · ${this.snap.failed?.length?"Incomplete current coverage":"Fire unconfirmed"}</small></div>`
   }
   annual(){
     const weekly=Array(8).fill(0),seasons={};
     for(const r of this.data.rows){
       const ago=(this.data.now-r[0])/86400;
       if(ago<0||polar(this.place.location,r)[0]>this.place.radius)continue;
       if(ago<56)weekly[Math.floor(ago/7)]++;
       const d=new Date((r[0]+7200)*1000),m=d.getUTCMonth();
       const season=["Summer","Autumn","Winter","Spring"][Math.floor((m+1)%12/3)]+" "+(d.getUTCFullYear()+(m===11?1:0));
       seasons[season]=(seasons[season]||0)+1
     }
     const span=this.data.window||this.retention*24;
     return panel("Weekly and seasonal comparison","clock",`<div class="week7">${weekly.map((n,i)=>`<div><b>${i*168>=span?"—":n}</b><i style="height:${80*n/Math.max(1,...weekly)}px"></i><small>${i?"−"+i:"7d"}</small></div>`).join("")}</div>
       <div class="tiles6">${Object.entries(seasons).map(([key,n])=>metric(key,n)).join("")}</div><p>Local satellite pixels in loaded history · ${span} h. Partial seasons and weeks, coverage gaps and repeated passes can distort comparisons.</p>`)+super.annual()
   }
   health5(){
     const d=this.data,s=this.snap,p=this.place;
     const missing=["local_pm","indoor_pm","room2","room3","pm10_out","pm10_in"].filter(k=>p[k]&&s.particles?.[k.replace("_pm","")]?.value==null);
     const problems=[...missing,...(s.station_missing||[]),...(s.failed||[])];
     if(p.remind&&p.remind>=p.expiry)problems.push("Reminder outside acknowledgement window");
     if(p.alerts?.length&&!p.targets)problems.push("No device selected");
     if(p.require_pm&&!s.hours?.some(h=>h.pm!=null))problems.push("Missing required forecast");
     if(d.truncated||d.gaps?.length)problems.push("History incomplete");
     return panel("System check","layers",`<div class="tiles6">${metric("History capacity",fmt(100*(d.total??d.rows.length)/(d.cap||75000),"%",1))}${metric("Storage",fmt(d.storage_bytes==null?null:d.storage_bytes/1048576," MiB",2))}${metric("Review",problems.length)}</div>
       <p>${problems.length?esc(problems.join(" · ")):"No issues in available checks"}</p><p>Check sensor units, forecast permissions and device registration. Rebuild the spatial index after history changes.</p>
       ${this.admin?go("repair7","Rebuild index")+go("resetScores7","Reset local forecast comparisons"):""}`)+super.health5()
   }
   deliveryEditor(){
     return super.deliveryEditor()+panel("Decision history","bell",this.entries.slice(0,30).map(e=>`<details class="fold6"><summary>${stamp(e.time)} · ${esc(conditions[e.status]||e.status)}</summary>
       <p>${esc(Object.keys(e.events||{}).map(k=>names[k]||k).join(" · "))}</p>
       ${(e.decisions||[]).map(([t,n,why])=>`<p>${tm(t)} · ${n?"Device "+n:"Location"} · ${esc(conditions[why]||why)}</p>`).join("")}
       ${(e.attempts||[]).map(([n,ok])=>`<p>Device ${n} · ${ok?"Service accepted":"Failed"}</p>`).join("")}</details>`).join("")||"No recent decisions")
   }
   simulate7(){
      const q=id=>this.root.getElementById(id),km=+q("distance6").value,pm=+q("particle6").value,support=q("support6").checked;
      const out=q("simulation7"),hits=[];
      let last=-Infinity,prev=null,lastSample=null;
      const p=this.place,quiet=t=>p.start<=p.end?t>=p.start&&t<p.end:t>=p.start||t<p.end;
      if(km<1||km>p.radius||pm<0||pm>500){out.textContent="Review distance and PM2.5";return}
      for(const f of this.frames){
        const t=f[0];
        if(lastSample!=null&&Math.floor(t/3600)-Math.floor(lastSample/3600)>1)prev=null;
        lastSample=t;
        if(f.length<14||support&&(!f[9]||f[9]==="incomplete")||pm&&f[4]==null||f[13]==null&&f[14]){prev=null;continue}
        const hit=f[13]!=null&&f[13]<=km&&(!support||f[9]==="supported")&&(!pm||f[4]>=pm);
        if(hit&&prev===false){
          const state=t-last<(p.cooldown||0)*60?"cooldown":quiet(tm(t))?"quiet":"matched";
          if(state!=="cooldown")last=t;
          hits.push(`<p>${stamp(t)} · ${fmt(f[13]," km",1)} · ${esc(conditions[state])}</p>`)
        }
        prev=hit
      }
      out.innerHTML=`<b>${hits.length} transitions · ${this.frames.length} archived hours</b>${hits.slice(-16).join("")}<p>Dry run · last 16 transitions. Applies current location quiet hours and cooldown. Device filters, later digests and missing hours can change actual delivery. No messages sent.</p>`
   }
   compareDays(){
     const markup=super.compareDays();
     let i=0;
     const dates=this.comparisonData.map(x=>x.date);
     return markup.replaceAll('<div class="mini">',()=>{
       const n=i++,day=dates[n],minute=this.minutes7?.[n]??1439;
       return `<div class="track7"><output>${this.clock7(minute)}</output><input id="minute7${n}" aria-label="Playback ${n+1}" type="range" min="0" max="1439" value="${minute}">
       ${this.entries.filter(e=>date(e.time).startsWith(day)).map(e=>go("mark7:"+(n*1440+Math.floor((e.time+7200)%86400/60)),tm(e.time)+" · "+esc(e.status))).join("")}</div><div class="mini">`
     })+panel("Playback studio","clock",`<div class="toolbar">${go("comparePlay7",this.timer7?"Pause":"Play both")}${go("link7",this.linked7?"Unlink":"Link cursors")}${go("saveCompare7","Save comparison")}</div><p>Independent SAST cursors · cumulative observations. Markers show recorded alert decisions.</p>${(this.saved.comparisons||[]).map((v,i)=>go("restore7:"+i,esc(v.dates.join(" / ")+" · "+v.minutes.map(m=>this.clock7(m)).join(" – ")))).join("")}`)
   }
   clock7(m){return [Math.floor(m/60),m%60].map(x=>String(x).padStart(2,"0")).join(":")}
   draw7(){
     this.comparisonMaps?.forEach((atlas,i)=>{
       const m=this.minutes7[i],input=this.root.getElementById("minute7"+i);
       if(!input)return;
       input.value=m;input.previousElementSibling.textContent=this.clock7(m);
       atlas.card.visible=this.comparePoints[i].filter(r=>Math.floor((r[this.col8(i)]+7200)%86400/60)<=m);
       atlas.draw()
     })
   }
   attachComparison(){super.attachComparison();if(this.minutes7&&!this.sync)this.draw7()}
   syncComparison(){this.minutes7=Array(2).fill(Math.floor((this.end+7200)%86400/60));this.draw7()}
   stop7(){cancelAnimationFrame(this.timer7);this.timer7=0}
   disconnectedCallback(){this.stop7();super.disconnectedCallback()}
   scrub7(i,v){
     this.sync=false;this.minutes7??=[1439,1439];this.minutes7[i]=v;
     if(this.linked7)this.minutes7[1-i]=v;
     this.draw7()
   }

   constructor(){
     super();
     this.root.addEventListener("input",e=>{if(/^minute7[01]$/.test(e.target.id))this.scrub7(+e.target.id.at(-1),+e.target.value)});
     let start;
     this.root.addEventListener("touchstart",e=>{
       start=e.touches.length===1&&!e.target.closest("button,select,input,textarea,.map,canvas,nav,.scroll,.bars,.track7,.virtual6")?e.touches[0]:null
     },{passive:true});
     this.root.addEventListener("touchend",e=>{
       if(!start||this.widget||this.clientWidth>680||this.drawing)return;
       const end=e.changedTouches[0],dx=end.clientX-start.clientX,dy=end.clientY-start.clientY;
       start=null;
       if(Math.abs(dx)<85||Math.abs(dx)<Math.abs(dy)*2)return;
       const tabs=[0,8,7,1,9,12,6,13,10,2,3,4,5,11],next=tabs[tabs.indexOf(this.tab)+(dx<0?1:-1)];
       if(next!=null)this.click("tab:"+next)
     },{passive:true})
   }
   change(el){
     if(el.id==="place"){this.case7=null;this.stop7();this.minutes7=null}
     if(el.id==="scheme7"||el.id.startsWith("size7")){
       this.tune7=true;
       this.saveLocal(el.id==="scheme7"?{scheme:el.value}:{sizes:{...this.saved.sizes,[el.id.slice(5)]:el.value}});
       this.render();return
     }
     if(el.id==="case7"){this.case7=el.value;this.render();return}
     return super.change(el)
   }
   viewAction(a,b){
     if(["tab","visit","live","play","returnWidget"].includes(a))this.stop7();
     if(!a.endsWith("7"))return super.viewAction(a,b);
     const q=id=>this.root.getElementById(id),val=id=>q(id)?.value;
     const send=(op,item={})=>{if(this.data.demo){this.message="Sample mode · no changes or messages sent";this.render()}else this.read("desk",{op,...item});return true};
     if(a==="dock7"){this.click("tab:"+b);this.scrollIntoView({block:"start"});return true}
     if(a==="console7"){this.console7=!this.console7}
     if(a==="simulate7"){this.simulate7();if(this.isAf)localize(q("simulation7"));return true}
     if(a==="repair7")return send("maintain");
     if(a==="resetScores7"){if(confirm("Clear stored forecast comparisons for this property?"))send("reset_scores");return true}
     if(a==="archiveList7")this.archived7=!this.archived7;
     if(["merge7","split7","archive7","discard7","classify7"].includes(a)){
       if(a==="discard7"&&!confirm("Remove this private copy?"))return true;
       return send(a.slice(0,-1),{id:val("case7"),value:val("category7"),other:val("other7"),cut:Number(val("cut7")||0)})
     }
     if(a==="reset7"){this.saveLocal({sizes:{},sections:[],scheme:null});this.tune7=true}
     if(a==="done7")this.tune7=false;
     if(["up7","down7"].includes(a)){
       const order=this.layout7,i=+b,j=i+(a==="up7"?-1:1);
       if(order[j])[order[i],order[j]]=[order[j],order[i]];
       this.saveLocal({sections:order});this.tune7=true
     }
     if(a==="mark7"){this.scrub7(Math.floor(+b/1440),+b%1440);return true}
     if(a==="link7"){this.linked7=!this.linked7;if(this.linked7)this.scrub7(0,this.minutes7?.[0]??1439)}
     if(a==="comparePlay7"){
       if(this.timer7)this.stop7();
       else{
         this.sync=false;
         this.minutes7=(this.minutes7||[0,0]).map(m=>m>=1439?0:m);
         const start=performance.now(),initial=[...this.minutes7];
         const play=t=>{
           if(!this.past||!this.isConnected){this.stop7();return}
           this.minutes7=initial.map((m,i)=>Math.min(1439,m+Math.floor((t-start)*this.rate8(i)/16)));
           this.draw7();
           if(Math.min(...this.minutes7)<1439)this.timer7=requestAnimationFrame(play);
           else{this.stop7();this.render()}
         };
         this.timer7=requestAnimationFrame(play)
       }
     }
     if(a==="saveCompare7"){
       this.saveLocal({comparisons:[{dates:this.comparisonData.map(v=>v.date),minutes:this.minutes7||[1439,1439],received:!!this.received,columns:this.columns8,rates:this.rates8},...(this.saved.comparisons||[])].slice(0,6)})
     }
     if(a==="restore7"){
       this.stop7();const v=this.saved.comparisons[+b];
       const allowed=new Set(Array.from({length:this.retention+1},(_,i)=>date(this.data.now-i*86400).slice(0,10)));
       if(!v.dates.every(d=>allowed.has(d))){
         this.message=this.isAf?"Gestoorde datums is nie meer beskikbaar nie":"Saved comparison unavailable · dates outside retention";
         this.render();return true
       }
       [this.date0,this.date1]=v.dates;this.received=v.received;this.columns8=v.columns;this.rates8=v.rates;this.sync=false;this.minutes7=v.minutes
     }
     this.render();return true
   }
   render(){
     super.render();if(!this.data)return;
     const frame=this.root.querySelector(".frame");
     this.applyAppearance(frame);
     if(this.widget)return;
     if(this.tab===0&&!this.past){
       const order=this.layout7;
       for(const [k,cls] of Object.entries({hero:".hero6",summary:".headlines",brief:".brief",board:".board",places:".panel7"})){
         const node=this.root.querySelector(".content > "+cls);
         if(!node)continue;
         node.style.order=this.config.order==="map"&&k==="board"?-1:order.indexOf(k);
         const size=this.saved.sizes?.[k];
         if(size==="hidden"&&k==="board"&&!this.selected&&!this.matches(":fullscreen"))node.hidden=true;
         if(["large","compact"].includes(size))node.classList.add(size+"7")
       }
     }
     const selected=this.root.querySelector(".selected");
     if(selected&&this.selected)selected.insertAdjacentHTML("beforeend",this.evidence7(this.selected));
     const map=this.root.querySelector(".map");
     if(map)map.insertAdjacentHTML("beforeend",`<div class="float7">${go("console7",this.console7?"−":"+",null)}${this.console7?`<div><b translate="no">${esc(this.place.name)}</b><p>${this.past?stamp(this.end):"Live"} · ${this.near.length} pixels · ${fmt(this.selectedWind[0]," km/h")}</p><small>${esc(this.snap.failed?.join(" · ")||"Heat unconfirmed")}</small></div>`:""}</div>`);
     frame.insertAdjacentHTML("beforeend",`<div class="dock7">${[[0,"Watch","map"],[8,"Smoke","wind"],[7,"Activity","radar"],[1,"History","clock"],[3,"Alerts","bell"]].map(([i,v,icon])=>go("dock7:"+i,this.isAf?({0:"Waak",8:"Rook",7:"Aktief",1:"Tyd",3:"Seine"})[i]:v,icon,this.tab===i)).join("")}</div>`)
   }
 }
}
