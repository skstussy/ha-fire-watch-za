// Command Centre 6. All computations use the current permission-filtered dashboard.
import { municipalities } from "./municipal.js";
export function observatoryDesk(Base,{btn,esc,fmt,stamp,tm,polar,title,localize}){
 const go=(action,label,active=false)=>btn(action,null,label,active?"primary":"ghost",esc(label));
 const panel=(name,icon,body)=>`<section class="card pad review9 lab11">${title(name,icon)}${body}</section>`;
 const datum=(label,value)=>`<div class="number9"><small>${label}</small><b>${value}</b></div>`;
 const table=(heads,rows)=>`<div class="table11"><table><thead><tr>${heads.map(x=>`<th>${x}</th>`).join("")}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(x=>`<td>${x??"—"}</td>`).join("")}</tr>`).join("")}</tbody></table>${rows.length?"":"<p>No eligible samples</p>"}</div>`;
 const check=(key,text,on)=>`<label class="check11"><input type="checkbox" id="${key}11" ${on?"checked":""}>${text}</label>`;
 const save=(name,data,mime="text/html")=>{
    const a=document.createElement("a");a.download=name;a.href=URL.createObjectURL(new Blob([data],{type:mime}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
 };
 const keyOf=r=>r.slice(0,4).join();
 const compass=(degrees)=>{
    const lines=Array.from({length:48},(_,i)=>`<path transform="rotate(${7.5*i} 36 36)" d="M36 3v${i%6?3:6}" stroke="currentColor" opacity="${i%6?.35:1}"/>`).join("");
    return `<svg class="dial11" viewBox="0 0 72 72" aria-hidden="true">${lines}<circle cx="36" cy="36" r="24" fill="currentColor" opacity=".08"/><text x="36" y="18" font-size="8" fill="currentColor" text-anchor="middle">N</text>${degrees==null?"":`<g transform="rotate(${degrees} 36 36)"><path d="M36 54L27 26L36 32L45 26Z" fill="currentColor"/><path d="M36 54V32L45 26Z" fill="#143e5180"/></g>`}</svg>`
 };
 const trace=(seq,color)=>{
    const peak=Math.max(1,...seq.filter(Number.isFinite));
    return `<svg class="mini11" viewBox="0 0 140 32" preserveAspectRatio="none" aria-hidden="true">${seq.map((v,i)=>{
       if(v==null)return "";
       const x=2+136*i/(seq.length-1),y=29-v*26/peak,last=seq[i-1];
       return `${last==null?"":`<path d="M${x-136/(seq.length-1)},${29-last*26/peak} L${x},${y}" stroke="${color}" stroke-width="2"/>`}<circle cx="${x}" cy="${y}" r="2" fill="${color}"/>`
    }).join("")}</svg>`
 };
 return class extends Base{
    get choices11(){return this.data.places.map(p=>[p,this.data.snap[p.id]||{}])}
    get selected11(){return this.chosen10||{}}
    evidence8(compact=false){
       const html=super.evidence8(compact);
       if(!compact||this.widget)return html;
       const s=this.snap,h=this.forecast[0],d=h?.levels?.[0]?.[1],change=s.changes_due?.[0];
       return html.replace(/<div class="radar8">.*?<\/div>/,`<div class="dialWrap11">${compass(d)}</div>`)

         .replace("</section>",`<div class="line11"><span>Forecast change</span><b>${change?stamp(change):"—"}</b><span>Surface reversal</span><b>${fmt(s.next_turn," min")}</b></div></section>`)
    }
    overview7(){
       const base=super.overview7(),s=this.snap,x=this.selected11,hours=this.forecast.slice(0,12);
       const tile=(i,label,value,detail,art="")=>`<button class="metric11" data-do="open11:${i}"><small>${label}</small><strong>${value}</strong><span>${detail}</span>${art}</button>`;
       const deck=`<div class="brief9 brief11">
          ${tile(7,"ELEVATED CASES · 6 H",s.relevant_count??"—",x.km!=null?"Leading case · "+fmt(x.km," km",1):"No ranked case",`<i class="rings11"></i>`)}
          ${tile(8,"WIND · 12 H",fmt(hours[0]?.levels?.[0]?.[0]," km/h"),"From "+fmt(hours[0]?.levels?.[0]?.[1],"°"),trace(hours.map(h=>h.levels[0][0]),"var(--blue)"))}
          ${tile(12,"REGIONAL PM2.5 · 12 H",fmt(hours[0]?.pm," µg/m³",1),"Indoor "+fmt(s.indoor," µg/m³",1),trace(hours.map(h=>h.pm),"var(--orange)"))}
          ${tile(8,"WIND + PARTICLES",s.coincidence_at?tm(s.coincidence_at):"—",s.remaining_overlap!=null?s.remaining_overlap+" min remaining":s.coincidence_at?stamp(s.coincidence_at)+" SAST":"No qualifying overlap")}
       </div>`;
       const a=base.indexOf('<div class="brief9">'),end="</div>\n     </div>",z=base.indexOf(end,a);
       return a>=0&&z>=0?base.slice(0,a)+deck+base.slice(z+end.length):base
    }
    rankPanel9(){
       const html=super.rankPanel9(),x=this.selected11,e=x.evolution;
       if(!e)return html;
       return html.replace('<div class="tilebox9">',`<div class="lead11"><div><small>INVESTIGATION · ${esc(x.id.slice(0,6).toUpperCase())}</small><strong>${fmt(x.km," km",1)}</strong><span>${x.count} passes · ${esc(x.passes.at(-1).sensor)} · ${tm(x.passes.at(-1).at)} SAST</span></div><div class="score11" style="--score:${x.score*40}deg"><b>${x.score}<small>/9</small></b></div></div>
       <p>Same instrument · Δ pixels ${e.pixel_delta??"—"} · Peak power ${fmt(e.ratio,"×",2)}</p>
       <div class="tilebox9">`)
    }
    influence11(){
       const s=this.snap,h=this.forecast[this.hour6||0],turn=s.turns||[],change=s.last_shift;
       const samples=(s.corridors||[]).map(c=>[c,c.path.find(p=>p[0]===h?.time)]).filter(x=>x[1]);
       return panel("Smoke Intelligence","wind",`<div class="tilebox9">
         ${datum("Wind profile",fmt(s.level_coverage,"%"))}${datum("Supported pixels",s.supported_pixels??"—")}${datum("Conflicting pixels",s.conflicted_pixels??"—")}${datum("Reversal",fmt(s.next_turn," min"))}</div>
         <div class="hours11">${this.forecast.slice(0,6).map((r,i)=>`<button data-do="wind11:${i}" aria-pressed="${i===(this.hour6||0)}"><small>${tm(r.time)}</small>${compass(r.levels[0][1])}<b>${fmt(r.levels[0][0]," km/h")}</b><small>${esc(r.level)}</small></button>`).join("")}</div>
         <p>${change?esc(change[0]+" → "+change[1])+" · "+stamp(change[2]):"No recorded change"} · ${turn.flat().length?"Turns ≥120° · "+[...new Set(turn.flat())].sort().map(tm).join(" / "):"No qualifying reversal in available hours"}</p>
         ${table(["Pixel","Wind evidence","Heights","Along route"],samples.map(([c,row])=>{
           const route=this.samples8(c.point,h.time);
           return [esc(c.point[3])+" · "+fmt(polar(this.place.location,c.point)[0]," km",1),esc(row[1]),row[3]+"/3",route.map(p=>esc(p.name)+" · "+esc(p.status)).join("<br>")||"No samples"]
         }))}
         <p>Forecast direction at the property. Other saved places provide independent checks along the route. No verified plume, smoke arrival or exposure.</p>
         ${go("paths11","Inspect on map",true)}`)
    }
    windLab(){return this.influence11()+super.windLab()}
    mapView(){
       const html=super.mapView();
       if(this.past)return html;
       const controls=`<div class="tools9 controls11">${go("layers11","Map settings",this.layers11)}${go("shot11","Snapshot") }${go("focus11",this.focus11?"Exit focus":"Map focus",this.focus11)}</div>
       ${this.layers11?`<div class="tools9"><label>Review width <input id="width11" type="range" min="300" max="480" value="${this.saved.width11||368}"></label>
       <label>Viewing sector <select id="sector11">${["All","N","NE","E","SE","S","SW","W","NW"].map((d,i)=>`<option value="${i}" ${i===this.direction11?"selected":""}>${d}</option>`).join("")}</select></label>
       ${go("buzz11","Haptic feedback",this.saved.buzz11)+go("dim11","Low bandwidth",this.saved.low11)}${go("mask11","Privacy display",this.mask11)}</div>`:""}
       ${this.arrows10?`<div class="tools9 path11bar">${[10,80,180].map((n,i)=>go("alt11:"+i,n+" m",(this.alt11||0)===i)).join("")}
       <label>Opacity <input type="range" id="opacity11" min="5" max="55" value="${this.opacity11||20}"></label>
       ${go("forecast11",this.windTimer11?"Pause":"Animate",!!this.windTimer11)}${go("rate11",this.fast11?"2×":"1×")}
       <small>Direction only · bands widen with wind disagreement · No plume extent</small></div>`:""}`;
       return html.replace('<div class="tools9">','<div class="tools9">'+go("layers11","Map settings",this.layers11))+(this.layers11||this.arrows10?controls.replace(go("layers11","Map settings",this.layers11),""):"")
    }
    showRow6(r){
       if(!super.showRow6(r))return false;
       if(!this.direction11)return true;
       return Math.floor((polar(this.place.location,r)[1]+22.5)%360/45)===this.direction11-1
    }
    paint8(o){
       super.paint8(o);
       if(this.past||!this.arrows10)return;
       const {ctx,X,Y,w,h}=o,hour=this.forecast[this.hour6||0],pair=hour?.levels[this.alt11||0];
       if(!pair||pair[0]<5||pair[1]==null)return;
       const a=(pair[1]+90)*Math.PI/180;
       ctx.save();
       for(const c of this.snap.corridors||[]){
          const slot=c.path.find(z=>z[0]===hour.time);if(!slot||!this.layers[c.point[3]]||!this.showRow6(c.point))continue;
          const x=X(c.point[2]),y=Y(c.point[1]);
          if(x<0||x>w||y<0||y>h)continue;
          const spread=slot[2]*Math.PI/180,len=Math.min(210,Math.hypot(w,h)*.25);
          const rgb=slot[1]==="conflict"?"255,119,87":slot[1]==="supported"?"183,137,255":"125,215,246";
          const grad=ctx.createRadialGradient(x,y,0,x,y,len);grad.addColorStop(0,"rgba("+rgb+","+((this.opacity11||20)/100)+")");grad.addColorStop(1,"rgba("+rgb+",0)");
          ctx.beginPath();ctx.moveTo(x,y);ctx.arc(x,y,len,a-spread,a+spread);ctx.closePath();ctx.fillStyle=grad;ctx.fill()
       }
       ctx.restore()
    }
    matrix11(){
       const rows=this.choices11.map(([p,s],i)=>{
          const shared=new Set((s.ranked||[]).map(r=>keyOf(r.point)));
          const others=this.choices11.filter(([q,x])=>q!==p&&x.ranked?.some(r=>shared.has(keyOf(r.point)))).map(([q])=>esc(q.name));
          return [go("visit:"+i,p.name,p===this.place),esc(s.relevance||"—"),esc(s.support_grade||"—"),fmt(s.local,"",1),fmt(s.indoor,"",1),others.join(", ")||"—"]
       });
       return panel("Property matrix","pin",table(["Place","Priority","Smoke evidence","Outside","Inside","Shared leading pixels"],rows)+"<p>Matching observation keys across ranked cases · PM2.5 in µg/m³ · Select a place to inspect</p>")
    }
    propertyDetails(){return this.matrix11()+super.propertyDetails()}
    rooms11(){
       const s=this.snap,rows=s.room_table||[],names=this.desk.room_names||[];
       const name=i=>names[i]||"Room "+(i+1);
       return panel("Room air quality","home",`<div class="tilebox9">${datum("Reporting",s.rooms_live??"—")}${datum("Above limit",s.rooms_high??"—")}${datum("Unavailable",s.rooms_missing??"—")}</div>
         ${table(["Room","µg/m³","In / out","Rises","Recovery"],rows.map(x=>[esc(name(x.key==="indoor"?0:Number(x.key.slice(-1))-1)),fmt(x.value,"",1),fmt(x.ratio,"×",2),x.episodes,fmt(x.recovery," min")]))}
         <p>Ratios require an outdoor reading of at least 5 µg/m³. Other indoor sources may contribute.</p>
         ${(s.equipment_stats||[]).length?table(["Equipment · 24 h","Active / open","Samples","Inactive / closed","Samples"],s.equipment_stats.map(x=>[esc(x.name),fmt(x.on,"",1),x.n,fmt(x.off,"",1),x.m]))+"<p>Mean indoor particles sampled alongside equipment state. Association alone cannot establish cause.</p>":""}
         ${this.admin?`<details><summary>Room names</summary><div class="form6">${Array.from({length:6},(_,i)=>`<label>Room ${i+1}<input id="room11${i}" maxlength="30" value="${esc(names[i]||"")}"></label>`).join("")}</div>${go("names11","Save names")}</details>`:""}`)
    }
    air(){return this.rooms11()+super.air()}
    skill11(){
       const s=this.snap,units={direction:"°",temperature:"°C",pm:"µg/m³",humidity:"%",wind:"km/h"};
       return panel("Forecast confidence","clock",`<div class="tilebox9">${datum("Direction pairs",s.direction_pairs??"—")}${datum("Seven day coverage",fmt(s.skill_coverage,"%"))}${datum("Humidity MAE",fmt(s.humidity_mae,"%"))}</div>
       ${table(["Metric","Lead","Pairs","MAE","Bias","Evidence"],(s.skills||[]).map(x=>{
         const [key,lead]=x.key.split("_");return [esc(key)+" · "+(units[key]||""),fmt(x.lead_minutes," min",1),x.n,fmt(x.mae,"",1),fmt(x.bias,"",1),x.n<6?"Sparse":x.n<24?"Limited":"24+ pairs"]
       }))}
       <p>Mean actual lead · first prediction saved 1–2, 6–7 or 12–13 hours before target · local minus model · angular errors use the shortest arc. Sample coverage is independent of accuracy. No automatic threshold changes.</p>`)
    }
    verify9(){return this.skill11()+super.verify9()}
    briefing11(){
       const s=this.snap,rows=this.frames.filter(x=>x[0]<=this.data.now&&x[0]>=this.data.now-30*86400);
       return panel("Fire Watch briefing","radar",`<h2>${esc(this.place.name)}</h2><p>${stamp(this.data.now)} SAST · ${this.data.demo?"Fictional sample · ":""}${s.failed?.length?"Limited data":"Satellite heat unconfirmed"}</p>
       <div class="tilebox9">${datum("Priority groups",s.priority_total??"—")}${datum("Smoke evidence",esc(s.support_grade||"—"))}${datum("Next change",s.changes_due?.length?tm(s.changes_due[0]):"—")}</div>
       ${table(["Period","Saved hours","Elevated outdoor","Elevated indoor","Satellite gaps"],[1,7,30].map(d=>{
          const f=rows.filter(x=>x[0]>this.data.now-d*86400);return [d+" d",f.length+" / "+d*24,...[4,5].map((i,j)=>{const ok=f.filter(a=>a[i]!=null);return ok.length?ok.filter(a=>a[i]>=(this.place[j?"indoor_limit":"local_threshold"]??35)).length+" / "+ok.length:"—"}),f.filter(a=>a[14]).length]
       }))}<p>Current limits · sampled hours only · limited to retained history</p>
       ${go("brief11","Print or save report",true)}`)
    }
    annual(){return this.briefing11()+super.annual()}
    cases11(){
       const cases=this.desk.cases||{},selected=this.selected11,c=cases[selected.id],entry=c?.personal;
       return panel("Investigation timeline","radar",`<div class="chips9">${this.ranked9.map((r,i)=>go("rank9:"+i,(i+1)+" · "+fmt(r.km," km",1),r===selected)).join("")}</div>
       ${selected.id?`<p>${esc(c?.name||selected.id)} · ${esc(c?.phase||"Satellite heat")} · ${selected.count} passes</p>
       ${table(["SAST","Instrument","Pixels","Peak MW","Delay"],selected.passes.slice().reverse().map(v=>[stamp(v.at),esc(v.sensor),v.pixels,fmt(v.peak,"",1),fmt((v.received-v.at)/60," min")]))}
       <p>Only compare like instruments. No inferred perimeter, growth rate or suppression status.</p>
       <div class="tools9">${go("review9","Replay investigation",true)}${go("report11","Export evidence")}</div>
       ${this.admin&&c?`<details><summary>Household verification record</summary><p>Private observations only · never an official incident status</p>
       ${entry?`<p>${stamp(entry.time)} · ${esc(entry.source)} · ${esc(entry.description)}</p>`:""}
       <div class="form6"><label>Source reference<input id="source11" maxlength="120" value="${esc(entry?.source||"")}"></label><label>Notes<textarea id="note11" maxlength="400">${esc(entry?.description||"")}</textarea></label></div>${go("verify11","Save record")}</details>`:""}`:"No ranked observation"}
       ${this.admin?`<details><summary>Change history</summary>${table(["SAST","Action","Record"],(this.desk.log11||[]).slice().reverse().map(x=>[stamp(x.at),esc(x.action||x.op),esc(x.id)+(x.other?" + "+esc(x.other):"")]))}</details>`:""}`)
    }
    investigation(){return this.cases11()+super.investigation()}
    writeReport11(full){
       const html=full?this.cases11():this.briefing11(),doc=document.createElement("section");
       doc.innerHTML=html;doc.querySelectorAll("button,details,svg").forEach(el=>el.remove());
       save("fire-watch-review.html",`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta http-equiv="Content-Security-Policy" content="default-src 'none';style-src 'unsafe-inline'"><title>Fire Watch ZA</title><style>body{max-width:760px;margin:6vw auto;padding:20px;font:16px system-ui;color:#1a3443}td,th{padding:8px;text-align:left;border-bottom:1px solid #ddd}b{margin-left:10px}table{width:100%}</style><h1>Fire Watch ZA</h1><p>${this.data.demo?"Fictional data · ":""}${stamp(this.data.now)} SAST · ${esc(this.place.name)}</p>${doc.innerHTML}<footer>NASA FIRMS · Open-Meteo / CAMS · Local observations · Incomplete records possible. Heat and smoke exposure unconfirmed.</footer></html>`)
    }
    get chapters10(){
       const original=super.chapters10;
       if(this.only9)return original;
       const changes=this.frames.flatMap((f,i,arr)=>!i?[]:f[0]-arr[i-1][0]>5400?[[f[0],"Gap ends"]]:f[16]!==arr[i-1][16]?[[f[0],"Evidence change"]]:[]);
       return [...original,...changes].sort((a,b)=>b[0]-a[0]).slice(0,48)
    }
    replay9(){
       const f=this.archived,record=f?.[22],decision=this.decisions9.filter(r=>r.time<=this.end).sort((a,b)=>b.time-a.time)[0];
       const tracks=this.frames.filter(r=>r[0]<=this.end&&r[0]>this.end-86400);
       const slots=Array.from({length:24},(_,i)=>tracks.find(f=>Math.floor(f[0]/3600)===Math.floor(this.end/3600)-23+i));
       const signals=new Set(this.decisions9.filter(e=>e.time<=this.end).map(e=>Math.floor(e.time/3600)));
       const lines=[["Heat",r=>r[14]?null:r[13]!=null],["Wind",r=>r[1]==null?null:r[6]],["Particles",r=>r[4]==null?null:r[4]>=(this.place.local_threshold||35)],["Alerts",r=>signals.has(Math.floor(r[0]/3600))]];
       const bars=lines.map(([label,read])=>`<div class="track11"><span>${label}</span>${slots.map(r=>{
          const result=r?read(r):null;
          return `<button class="${result==null?"gap":result?"yes":""}" ${r?'data-do="jump11:'+r[0]+'"':'disabled'} title="${r?stamp(r[0]):"Missing hour"}" aria-label="${label} ${r?stamp(r[0]):"Missing hour"} ${result==null?"unknown":result?"yes":"no"}"></button>`
       }).join("")}</div>`).join("");
       return panel("Playback · 24 h","clock",`<div class="tools9">${go("frame11:-1","Previous frame")}${go("frame11:1","Next frame")}${go("cinema11",this.cinema11?"Exit cinema":"Cinema",this.cinema11)}</div>
       <div class="tracks11">${bars}</div><small>Hourly property samples · striped gaps · alerts mark decision records</small>
       ${this.received?`<p>Saved grouping at ${f?stamp(f[0]):"—"} · ${record?.groups?"Top eight":"Unavailable"}</p>
       ${record?.groups?table(["Case","Score","km","Passes"],record.groups.filter(x=>!this.only9||x[0]===this.replayId9).map(x=>[esc(x[0].slice(0,6)),x[1],x[2],x[3]])):""}`:""}
       ${decision?`<p>Latest decision · ${stamp(decision.time)} · ${esc(decision.status||"Recorded")}</p>`:""}`)+super.replay9()
    }
    hotspots(){
       const html=super.hotspots(),cells=this.snap.hotspots||[],areas=this.snap.areas||[];
       if(!cells.length)return html;
       return panel("Recurring heat by season","radar",table(["Cell","Label","Summer","Autumn","Winter","Spring"],cells.map((x,i)=>["#"+(i+1),esc(x.classification||"—"),...(x.seasons||["—","—","—","—"])]))+
         `<p>Loaded satellite pixels only. Seasons are partial. Labels never establish the cause of a detection.</p>
         ${this.admin&&areas.length?`<details><summary>Label cells in a monitoring area</summary><p>Replaces labels on recurring cells inside the selected boundary. No notification settings change.</p><div class="tools9"><select id="area11" aria-label="Area">${areas.map((x,i)=>`<option value="${i}">${esc(x.name)}</option>`).join("")}</select><select id="class11" aria-label="Classification">${["industrial","landfill","agriculture","power","recurring","other"].map(x=>`<option value="${x}">${x}</option>`).join("")}</select>${go("label11","Apply labels")}</div></details>`:""}`)+html
    }
    area11(i){
       // Approximate spherical polygon area from the same simplified boundary rings.
       const area=municipalities[i][1].reduce((sum,ring)=>sum+ring.reduce((a,[x,y],j)=>{
         const [u,v]=ring[(j+1)%ring.length],rad=Math.PI/180;
         return a+(u-x)*rad*(Math.sin(y*rad)+Math.sin(v*rad))
       },0),0);
       return Math.abs(area)*6371**2/2
    }
    national(){
       const html=super.national(),watch=this.saved.regions11||[],id=this.muni9;
       return panel("Regional watchlist","map",`<div class="tools9">${id!=null?go("pin11:"+id,watch.includes(id)?"Remove area":"Watch area",true):"Choose a municipality below"}</div>
         ${table(["Municipality","Pixels / 100 km²","Loaded pixels","Summer","Autumn","Winter","Spring"],watch.filter(i=>municipalities[i]).map(i=>[go("region11:"+i,municipalities[i][0]),this.area11(i)>0?fmt(this.counts9[i][0]*100/this.area11(i),"",2):"—",...this.counts9[i]]))}
         <p>Current browser · up to 12 areas · partial history · simplified areas · observation frequency varies</p>`)+html
    }
    health5(){
       const s=this.snap,perf=performance.memory;
       return panel("Request and storage budget","clock",`<div class="tilebox9">${datum("Remaining",fmt(s.storage_free,"%"))}${datum("Provider checks",fmt(s.provider_percent,"%"))}${datum("Browser heap",perf?fmt(perf.usedJSHeapSize/1048576," MB"):"—")}</div>
       ${table(["Source","Interval","Checks / day","Next check"],Object.entries(this.data.health||{}).map(([name,v])=>[esc(name),fmt(v.minutes," min"),v.minutes?Math.ceil(1440/v.minutes):"—",v.due?stamp(v.due):"—"]))}
       <p>Nominal checks before shared caching, batching and backoff · no quota guarantee. Projected 30 day observation volume ${fmt(s.growth_rate==null?null:s.growth_rate*30," MB",1)}.</p>`)+super.health5()
    }
    moduleContent(){
       const fn={influence:"influence11",investigation:"cases11",matrix:"matrix11",rooms:"rooms11",confidence:"skill11",briefing:"briefing11"}[this.widget];
       return typeof fn==="string"?this[fn]():super.moduleContent()
    }
    deliveryEditor(){
       const html=super.deliveryEditor();if(!this.admin)return html;
       const r=this.copy8||{},d=this.desk;
       const advanced=`<details class="group10"><summary>Wind sectors and logic</summary>
       <div class="form6">${check("sectorRule","Require wind from sector",r.sector)}
       <label>Centre °<input id="bearing11" type="number" min="0" max="359" value="${r.bearing??270}"></label>
       <label>Half width °<input id="arc11" type="number" min="1" max="180" value="${r.arc??30}"></label>
       ${check("negate","NOT weather group",r.negate)}${check("complete","Require all enabled readings",r.complete)}${check("watch","Followed case in radius",r.watch_only)}</div>
       <p>Also save at these properties · all recipients must be configured at each destination</p><div class="tools9">${this.data.places.filter(p=>p.id!==this.place.id).map(p=>`<label class="check11"><input type="checkbox" name="dest11" value="${esc(p.id)}">${esc(p.name)}</label>`).join("")}</div>
       <p>Wind sector needs at least 5 km/h. NOT applies to the nested weather group. Missing readings remain unknown. Following uses the nearest eligible observation from a followed case.</p>
       <div class="tools9">${go("template11:wind","Westerly wind template")}${go("template11:air","Particles template")}</div></details>`;
       const history=(d.log11||[]).filter(x=>x.op==="rule").slice(-10).reverse();
       return html.replace('<fieldset class="group10">',advanced+'<fieldset class="group10">').replace('<button type="button" data-do="policy8"',check("cross","Bundle across instruments in the same 10-minute slot",d.policy?.cross)+'<button type="button" data-do="policy8"')+
         panel("Rule comparison","bell",`<p>Compare this draft with a saved rule on the same retained samples. Runs locally in Home Assistant. No notifications sent.</p>
         <div class="tools9">${(d.rules||[]).map((x,i)=>go("compare11:"+i,x.label||"Rule "+(i+1))).join("")||"No saved rules"}</div><div id="diff11" role="status"></div>
         <details><summary>Saved versions</summary>${table(["Created","Name","km","Cooldown"],history.map(x=>[stamp(x.at),esc(x.label||x.id),x.km,x.cooldown]))}</details>
         <details><summary>Recipient acknowledgements</summary>${table(["Decision","Device","Acknowledged"],this.entries.flatMap(e=>Object.entries(e.ack11||{}).map(([k,t])=>[stamp(e.time),esc(k),stamp(t)])).slice(0,20))}</details>`)
    }
    rule8(){
       const r=super.rule8(),q=id=>this.root.getElementById(id+"11");if(!q("bearing"))return r;
       return {...r,sector:q("sectorRule").checked,bearing:+q("bearing").value,arc:+q("arc").value,negate:q("negate").checked,complete:q("complete").checked,watch_only:q("watch").checked}
    }
    valid8(){
       const q=id=>this.root.getElementById(id+"11");
       return super.valid8()&&(!q("sectorRule")?.checked||["bearing","arc"].every(k=>q(k).value!==""&&q(k).checkValidity()))&&(!q("negate")?.checked||+this.root.getElementById("speed9").value>0||+this.root.getElementById("regional9").value>0)
    }
    async compare11(i){
       const out=this.root.getElementById("diff11");
       if(!this.valid8()||this.data.demo){out.textContent="Check values · Requires Home Assistant";return}
       const simulate=item=>this._hass.callWS({type:"ha_fire_watch_za/dashboard",action:"simulate",place:this.place.id,item});
       try{
          const [a,b]=await Promise.all([simulate(this.desk.rules[i]),simulate(this.rule8())]);
          out.innerHTML=table(["Version","Samples","Transitions","Unknown"],[["Saved",a.samples,a.total,a.unknown],["Draft",b.samples,b.total,b.unknown]])
       }catch{out.textContent="Simulation unavailable"}
    }
    stopWind11(){clearInterval(this.windTimer11);this.windTimer11=null}
    disconnectedCallback(){this.stopWind11();super.disconnectedCallback()}
    async change(el){
       if(el.id==="place"){this.stopWind11();this.direction11=0;this.cinema11=this.focus11=false}
       if(el.id==="sector11"){this.direction11=+el.value;this.render();return}
       if(el.id==="width11"){this.saveLocal({width11:+el.value});return}
       if(el.id==="opacity11"){this.opacity11=+el.value;this.map.draw();return}
       return super.change(el)
    }
    snapshot11(){
       if(this.mask11){this.message="Snapshot disabled in privacy display";this.render();return}
       try{
         const src=this.map.el,canvas=document.createElement("canvas");
         canvas.width=src.width;canvas.height=src.height+80;const ctx=canvas.getContext("2d");
         ctx.drawImage(src,0,0);ctx.fillStyle="#0d171e";ctx.fillRect(0,src.height,canvas.width,80);ctx.fillStyle="#fff";ctx.font="13px system-ui";
         [stamp(this.end)+" SAST · "+(this.data.demo?"Demo · ":"")+"Heat unconfirmed · NASA FIRMS · Open-Meteo / CAMS",
           "© OpenStreetMap contributors · GWIS · ESA WorldCover · Copernicus Sentinel 2020–21",
           "Fire Watch ZA · Map base and markers only · Forecast paths are schematic"].forEach((v,i)=>ctx.fillText(v,10,src.height+20+i*21,canvas.width-20));
         const link=document.createElement("a");link.download="fire-watch-map.png";link.href=canvas.toDataURL();link.click()
       }catch{this.message="Snapshot unavailable · try the offline base layer";this.render()}
    }
    viewAction(a,b){
       if(this.data&&this.saved.buzz11&&["rank9","verify11","track10"].includes(a))navigator.vibrate?.(20);
       if(["visit","tab","live","returnWidget","arrows10","review9"].includes(a)){this.stopWind11();this.cinema11=this.focus11=false}
       if(a==="load10"&&this.saved.low11){this.message="Disable low bandwidth mode to request imagery";this.render();return true}
       if(a==="visit"){this.resetImages10();this.direction11=0;this.context10=false;this.caseId9=null}
       if(a==="tab"||a==="visit")this.sheet11=false;
       if(!a.endsWith("11"))return super.viewAction(a,b);
       const q=id=>this.root.getElementById(id+"11");
       const send=item=>{if(this.data.demo){this.message="Demo · Requires Home Assistant";this.render()}else this.read("desk",item);return true};
       switch(a){
         case "open11":this.click("tab:"+b);return true;
         case "layers11":this.layers11=!this.layers11;break;
         case "mask11":this.mask11=!this.mask11;this.stopWind11();break;
         case "sheet11":this.sheet11=!this.sheet11;break;
         case "buzz11":this.saveLocal({buzz11:!this.saved.buzz11});break;
         case "focus11":this.focus11=!this.focus11;break;
         case "dim11":this.saveLocal({low11:!this.saved.low11});break;
         case "shot11":this.snapshot11();return true;
         case "wind11":this.hour6=+b;break;
         case "paths11":this.click("tab:0");this.arrows10=true;this.hour6=Math.min(5,this.hour6||0);break;
         case "alt11":this.alt11=+b;break;
         case "rate11":this.fast11=!this.fast11;if(this.windTimer11){this.stopWind11();return this.viewAction("forecast11")}break;
         case "forecast11":{
           if(this.windTimer11)this.stopWind11();
           else this.windTimer11=setInterval(()=>{
             if(this.tab!==0||!this.arrows10||this.past||!this.isConnected){this.stopWind11();return}
             if(document.hidden||this.root.activeElement?.matches("input,select,textarea"))return;
             this.hour6=((this.hour6||0)+1)%6;this.render()
           },this.fast11?1350:2700);
           break
         }
         case "label11":return send({op:"label_area",name:this.snap.areas[+q("area").value].name,value:q("class").value});
         case "names11":return send({op:"room_names",names:Array.from({length:6},(_,i)=>this.root.getElementById("room11"+i).value)});
         case "verify11":return send({op:"verification",id:this.selected11.id,source:q("source").value,description:q("note").value});
         case "report11":case "brief11":this.writeReport11(a==="report11");return true;
         case "region11":this.click("muni9:"+b);return true;
         case "pin11":{const items=this.saved.regions11||[];this.saveLocal({regions11:items.includes(+b)?items.filter(x=>x!==+b):[+b,...items].slice(0,12)});break}
         case "cinema11":this.cinema11=!this.cinema11;break;
         case "jump11":this.stop();this.span=this.retention*24;this.cursor=+b;this.selected=null;break;
         case "frame11":{
           this.stop();const col=this.received?7:0,points=this.data.rows.filter(r=>this.layers[r[3]]&&(!this.only9||this.only9.has(keyOf(r)))&&polar(this.place.location,r)[0]<=this.place.radius);
           const times=[...points.map(r=>r[col]),...this.frames.map(r=>r[0])].filter(t=>t<=this.data.now&&t>=this.data.now-this.retention*86400).sort((a,b)=>a-b);
           const t=+b>0?times.find(t=>t>this.end):times.findLast(t=>t<this.end);
           if(t!=null){this.cursor=t;this.span=this.retention*24;this.selected=null}else this.message="No further retained frame";
           break
         }
         case "template11":this.copy8={...this.rule8(),label:b==="wind"?"Westerly":"Air review",sector:b==="wind",bearing:270,arc:45,regional:b==="air"?35:0,negate:false};break;
         case "compare11":this.compare11(+b);return true;
         default:return super.viewAction(a,b)
       }
       this.render();return true
    }
    render(){
       if(this.data&&this.saved.low11&&this.layers){this.layers.streets=false;this.layers.danger=false;this.arrows10=false;this.stopWind11()}
       super.render();if(!this.data)return;
       const frame=this.root.querySelector(".frame");if(!frame)return;
       frame.classList.add("cc11");
       for(const [k,v] of Object.entries({focus11:this.focus11,cinema11:this.cinema11,masked11:this.mask11,low11:this.saved.low11}))frame.classList.toggle(k,!!v);
       frame.style.setProperty("--rail11",Math.min(480,Math.max(300,Number(this.saved.width11)||368))+"px");
       const slider=this.root.getElementById("width11");
       if(slider)slider.oninput=()=>frame.style.setProperty("--rail11",slider.value+"px");
       const opacity=this.root.getElementById("opacity11");if(opacity)opacity.oninput=()=>{this.opacity11=+opacity.value;this.map.draw()};
       if(this.mask11){
         this.stop();this.map.resize?.disconnect();
         frame.innerHTML=`<section class="pad"><h2>Fire Watch ZA</h2><p>Privacy display · ${stamp(this.data.now)} SAST</p><p>${this.offline?"Offline":this.snap.failed?.length?"Limited data":"Monitoring view hidden"}</p>${go("mask11","Restore dashboard",true)}</section>`;
         return
       }
       const rail=this.root.querySelector(".board .side");
       if(rail&&!this.past&&!this.widget){
          rail.classList.toggle("raised11",!!this.sheet11);
          const button=rail.querySelector(".lead11");
          if(button){
             button.insertAdjacentHTML("beforebegin",`<div class="handle11">${go("sheet11",this.sheet11?"Dock investigation":"Expand investigation")}</div>`);
             button.ontouchstart=e=>{this.start11=e.touches[0].clientY};
             button.ontouchend=e=>{const delta=e.changedTouches[0].clientY-this.start11;if(Math.abs(delta)>55){this.sheet11=delta<0;this.render()}}
          }
       }
       const quick=this.root.querySelector(".side .lead11");
       if(quick){
         let start=null;
         quick.onpointerdown=e=>{start=e.clientX};
         quick.onpointerup=e=>{
            if(start==null||Math.abs(e.clientX-start)<55)return;
            const n=this.ranked9.length;this.click("rank9:"+((this.ranked9.indexOf(this.chosen10)+(e.clientX>start?-1:1)+n)%n))
         }
       }
    }
 }
}
