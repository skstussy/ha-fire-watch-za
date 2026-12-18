// Local map and review tools. Projection and timestamps come from the dashboard.
import { municipalities } from "./municipal.js";

let regions9;
function regionIndex9(){
 if(regions9)return regions9;
 const grid=new Map(),bounds=[];
 for(const [i,[,rings]] of municipalities.entries()){
   const xy=rings.flat(),xs=xy.map(p=>p[0]),ys=xy.map(p=>p[1]);
   const box=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];
   bounds.push(box);
   for(let x=Math.floor(box[0]);x<=box[2];x++)for(let y=Math.floor(box[1]);y<=box[3];y++){
     const k=x*100+y;if(!grid.has(k))grid.set(k,[]);
     grid.get(k).push(i)
   }
 }
 return regions9={bounds,find(x,y){
   for(const i of grid.get(Math.floor(x)*100+Math.floor(y))||[]){
     const [l,b,r,t]=bounds[i];if(x<l||x>r||y<b||y>t)continue;
     let inside=false;
     for(const ring of municipalities[i][1])for(let n=0,k=ring.length-1;n<ring.length;k=n++){
       const [a,c]=ring[n],[u,v]=ring[k];
       if((c>y)!==(v>y)&&x<(u-a)*(y-c)/(v-c)+a)inside=!inside
     }
     if(inside)return i
   }
   return -1
 }}
}

export function reviewDesk(Base,{btn,esc,fmt,stamp,tm,polar,title,localize}){
 const go=(action,text,active=false)=>btn(action,null,text,active?"primary":"ghost",esc(text));
 const panel=(name,icon,body)=>`<section class="card pad review9">${title(name,icon)}${body}</section>`;
 const badge=(name,value)=>`<div class="number9"><small>${name}</small><b>${value}</b></div>`;
 const key9=r=>r.slice(0,4).join();
 const line9=(values,color)=>{
   const peak=Math.max(1,...values.filter(Number.isFinite));
   return `<svg class="spark9" viewBox="0 0 200 38" preserveAspectRatio="none" aria-hidden="true">${values.map((v,i)=>{
     if(v==null)return "";
     const x=j=>2+196*j/Math.max(1,values.length-1),y=n=>35-31*n/peak;
     return (i&&values[i-1]!=null?`<path stroke="${color}" stroke-width="2" d="M${x(i-1)} ${y(values[i-1])}L${x(i)} ${y(v)}"/>`:"")+`<circle cx="${x(i)}" cy="${y(v)}" r="1.9" fill="${color}"/>`
   }).join("")}</svg>`
 };
 return class extends Base{
   get ranked9(){return this.snap.ranked||[]}
   overview7(){
     const s=this.snap,rows=this.ranked9,one=rows[0],timeline=this.forecast.slice(0,12);
     const priority=s.relevance||"Unavailable";
     return `<div class="brief9">
       <div class="primary9"><small>PROPERTY REVIEW · 6 H</small><h2>${esc(priority)}</h2><span>${one?fmt(one.km," km",1)+" · "+one.count+(one.count===1?" pass":" passes"):"No ranked observation"}</span></div>
       <div class="trace9"><small>REGIONAL PM2.5 · 12 H</small>${line9(timeline.map(x=>x.pm),"var(--orange)")}<b>${fmt(timeline[0]?.pm," µg/m³",1)}</b></div>
       <div class="trace9"><small>WIND · 12 H</small>${line9(timeline.map(x=>x.levels[0][0]),"var(--blue)")}<b>${fmt(timeline[0]?.levels[0][0]," km/h",1)}</b></div>
       <div class="primary9"><small>WIND + PARTICLES</small><h2>${s.coincidence_at?tm(s.coincidence_at)+" SAST":"—"}</h2><span>${s.coincidence_at?stamp(s.coincidence_at)+" · "+s.coincidence_length+" min":"No qualifying overlap"}</span></div>
     </div>`+super.overview7()
   }
   rankPanel9(){
     const s=this.snap,selected=this.ranked9.find(x=>x.id===this.caseId9)||this.ranked9[0];
     return panel("Investigation review","radar",`<div class="chips9">${this.ranked9.map((r,i)=>go("rank9:"+i,"#"+(i+1)+" · "+fmt(r.km," km",1),r===selected)).join("")}</div>
       ${selected?`<div class="tilebox9">${badge("Review score",selected.score+" / 9")}${badge("Sources · 2 h",selected.agreement)}${badge("Pixel trend",esc(selected.trend||"—"))}</div>
       <p>${Object.entries(selected.reasons).filter(([,n])=>n).map(([k,n])=>esc(k)+" +"+n).join(" · ")}</p>
       ${selected.conflict?"<p>Current wind conflict</p>":""}
       <div class="toolbar">${go("locate9","Locate observation",true)}${go("review9","Replay investigation")}</div>
       <div class="pass9"><b>SAST</b><b>Source</b><b>Pixels</b><b>High</b><b>km</b><b>MW</b>
       ${selected.passes.slice().reverse().map(v=>`<span title="${stamp(v.at)}">${tm(v.at)}</span><span>${esc(v.sensor)}</span><span>${v.pixels}</span><span>${v.high}</span><span>${fmt(v.span,"",1)}</span><span>${fmt(v.peak,"",1)}</span>`).join("")}</div>
       <p>Pixel span and peak radiative power per pass. Compare counts within one instrument only. No fire perimeter or spread estimate.</p>`:"<p>No eligible heat observations in the last six hours.</p>"}
       <small>Review order only · Satellite heat remains unconfirmed</small>`)
   }
   sidebar(){
     const old=super.sidebar();
     if(this.widget)return old;
     if(this.past)return this.replay9()+old;
     return (this.hide9?"":this.rankPanel9())+old
   }
   mapView(){
     const current=this.forecast[this.hour6||0];
     const strip=`<div class="tools9">${this.past?go("wind9",this.wind9?"Hide recorded wind":"Recorded wind",this.wind9):
       go("band9","Wind sector",this.band9)+go("hide9",this.hide9?"Show review":"Hide review")}
       ${go("work9","Workspaces",this.work9)}${go("contrast9","High contrast",this.saved.contrast9)}
       ${this.muni9!=null?go("clear9","Clear municipality"):""}</div>
       ${this.band9&&!this.past?`<div class="tools9"><input aria-label="Wind sector hour" id="sector9" type="range" min="0" max="23" value="${this.hour6||0}"><small>${current?stamp(current.time)+" · "+esc(current.level):"Unavailable"} · Direction only · No plume boundary</small></div>`:""}
       ${this.work9?this.workspace9():""}`;
     return strip+super.mapView()
   }
   workspace9(){
     return panel("Saved workspaces","map",`<div class="toolbar"><input id="workspace9" placeholder="Workspace name" aria-label="Workspace name" maxlength="32">${go("store9","Save workspace",true)}</div>
       ${(this.saved.views9||[]).map((v,i)=>`<div class="toolbar">${go("load9:"+i,v.name)}${go("remove9:"+i,"Remove")}</div>`).join("")}
       <p>Map, layers, filters and layout for this property · saved in this browser</p>`)
   }
   windLab(){
     const s=this.snap;
     return panel("Wind and particle overlap","wind",`<p>Two adjacent hours with multi-level support for the same observation and regional PM2.5 at or above ${fmt(s.review_limit," µg/m³")}. Exposure and arrival time are unknown.</p>
       <div class="chips9">${(s.coincidence||[]).map((r,i)=>go("window9:"+i,stamp(r.start)+" – "+stamp(r.end))).join("")||"No qualifying window in available data"}</div>
       <div class="tilebox9">${badge("Current winds",esc(s.wind_now||"—"))}${badge("Largest turn",fmt(s.turn_max,"°"))}${badge("Wind coverage",fmt(s.wind_coverage,"%"))}</div>`)+super.windLab()+this.verify9()
   }
   verify9(){
     const s=this.snap;
     return panel("Regional PM2.5 performance","clock",`<p>Local reading minus forecast · µg/m³ · one result per target hour and lead. Repeated targets across leads are counted separately.</p>
       <div class="pass9 four9"><b>Slice</b><b>Pairs</b><b>MAE</b><b>Bias</b>${(s.calibration||[]).map(r=>`<span>${esc(r.key)}</span><span>${r.n}</span><span>${fmt(r.mae,"",1)}</span><span>${fmt(r.bias,"",1)}</span>`).join("")}</div>
       <p>${s.verification_count||0} pairs · Small samples can mislead. Alert thresholds stay unchanged.</p>`)
   }
   air(){
     const s=this.snap;
     return panel("Indoor and outdoor response","home",`<div class="tilebox9">${badge("Indoor / outdoor",fmt(s.air_ratio,"×",2))}${badge("Rise lag",fmt(s.air_lag," min"))}${badge("Last indoor episode",fmt(s.air_recovery," min"))}</div><p>Timing of measured threshold crossings only. Indoor sources are possible. Gaps over 30 minutes break continuity.</p>`)+super.air()
   }
   get diagnostics8(){
     return {...super.diagnostics8,monitoring_percent:this.snap.history_percent,mb_per_day:this.snap.growth_rate,
       forecast_pairs:this.snap.verification_count,version:"1.1.0"}
   }
   health5(){
     return panel("Satellite timing","clock",`<div class="pass9 four9"><b>Source</b><b>Passes</b><b>Lag</b><b>Interval</b>${(this.snap.pass_stats||[]).map(s=>`<span>${esc(s.name)}</span><span>${s.n}</span><span>${fmt(s.delay," min")}</span><span>${fmt(s.interval," min")}</span>`).join("")}</div>
      <p>Local observations over up to seven days · latest receipt lag and median interval. This cannot predict overpasses or cloud cover.</p>
      <div class="tilebox9">${badge("Sampled hours",fmt(this.snap.history_percent,"%"))}${badge("Observation volume",fmt(this.snap.growth_rate," MB/d",3))}</div>`)+super.health5()
   }
   national(){
     const markup=super.national();
     if(this.muniRows9!==this.data.rows||this.muniTime9!==Math.floor(this.data.now/3600)){
       this.muniRows9=this.data.rows;this.muniTime9=Math.floor(this.data.now/3600);
       this.counts9=municipalities.map(()=>[0,0,0,0,0]);
       const index=regionIndex9();
       for(const [t,y,x] of this.data.rows){
         if(t>this.data.now)continue;
         const k=index.find(x,y);if(k<0)continue;
         const month=new Date((t+7200)*1000).getUTCMonth();
         this.counts9[k][0]++;this.counts9[k][1+Math.floor(((month+1)%12)/3)]++
       }
     }
     const id=this.muni9??regionIndex9().find(this.place.location.longitude,this.place.location.latitude);
     const counts=this.counts9[id]||[];
     return panel("Municipal explorer","map",`<div class="tools9"><select id="municipality9" aria-label="Local municipality"><option value="-1">Choose municipality</option>${municipalities.map(([name],i)=>`<option value="${i}" ${i===id?"selected":""}>${esc(name)} · ${this.counts9[i][0]}</option>`).join("")}</select>${id>=0?go("muni9:"+id,"Open boundary",true):""}</div>
       <p>Loaded pixels only · ${this.data.window||this.retention*24} h · Partial seasons · Repeated observations count separately</p>
       <div class="tilebox9">${["Summer","Autumn","Winter","Spring"].map((m,i)=>badge(m,counts[i+1]??"—")).join("")}</div>
       <small>Approximate 2020 boundaries · MDB / OCHA ROSEA via geoBoundaries · CC BY 3.0 IGO · simplified</small>`)+markup
   }
   get decisions9(){
     return this.only9?this.entries.filter(e=>e.case===this.replayId9||e.escalation?.some(x=>x.id===this.replayId9)):this.entries
   }
   replay9(){
     const f=this.archived,latest=this.decisions9.filter(x=>x.time<=this.end).sort((a,b)=>b.time-a.time)[0];
     const samples=this.frames.filter(x=>x[0]<=this.end&&x[0]>this.end-86400);
     const past=Array.from({length:24},(_,i)=>samples.find(x=>Math.floor(x[0]/3600)===Math.floor(this.end/3600)-23+i));
     return panel("At the cursor","clock",`<div class="tools9">${this.only9?go("all9","Show all observations",true):""}${go("redact9","Redacted replay")}</div>
      <p>${stamp(this.end)} SAST · ${this.received?"Receipt":"Acquisition"} · ${this.near.length} nearby</p>
      ${f?`<div class="tilebox9">${badge("Wind",fmt(f[1]," km/h"))}${badge("Evidence",esc(f[16]||"—"))}${badge("Priority",esc(f[22]?.priority||"—"))}</div>
      <p>PM2.5 · outdoor ${fmt(f[4]," µg/m³")} · indoor ${fmt(f[5]," µg/m³")}</p>`:"<p>Missing archived sample</p>"}
      ${f?.[22]?.weather?`<p>${fmt(f[22].weather[0]," °C")} · ${fmt(f[22].weather[1],"% RH")} · ${fmt(f[22].weather[2]," km/h gusts")} · ${fmt(f[22].weather[3]," mm")}</p>`:""}
      ${f?.[22]?.hours?`<details><summary>Forecast recorded at ${tm(f[0])}</summary>${f[22].hours.map(([t,l,v])=>`<p>${tm(t)} · ${esc(l)} · ${fmt(v," µg/m³")}</p>`).join("")}</details>`:""}
      <div class="traces9">${line9(past.map(x=>x?.[4]),"var(--orange)") }${line9(past.map(x=>x?.[5]),"var(--blue)")}</div>
      <small>24 h · outdoor / indoor · independent scales</small>
      ${latest?`<p>${stamp(latest.time)} · ${Object.keys(latest.events||{}).map(esc).join(" · ")}</p>`:"<p>No earlier recorded decision</p>"}
      ${this.annotations8.filter(x=>x.t<=this.end).slice(0,3).map(x=>`<p>${stamp(x.t)} · ${esc(x.text)}</p>`).join("")}`)
   }
   redact9(){
     // Exclude exact time, names, coordinates, notes, sensor IDs and event bodies.
     const count=new Map();
     for(const r of this.data.rows){
       const t=r[this.received?7:0];if((this.only9&&!this.only9.has(key9(r)))||t>this.end||polar(this.place.location,r)[0]>this.place.radius)continue;
       const slot=Math.floor(t/3600);count.set(slot,1+(count.get(slot)||0))
     }
     const rows=this.frames.filter(f=>f[0]<=this.end).map(f=>[Math.floor(f[0]/3600)-Math.floor(this.end/3600),f[1],f[2],f[3],f[4],f[5],f[14]===false?1:0,count.get(Math.floor(f[0]/3600))||0]);
     const html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'"><title>Fire Watch ZA · Redacted replay</title><style>body{background:#101820;color:#fff;font:18px system-ui;margin:8vw;max-width:620px}input{width:100%;accent-color:coral}pre{line-height:2;white-space:pre-wrap}</style><h2>Fire Watch ZA · Redacted replay</h2><p>Regional forecast and measured particles · no verified smoke exposure. Review sensor values before sharing.</p><input aria-label="Sample" type="range" min="0" max="${Math.max(0,rows.length-1)}" value="0"><button id="play">Play</button><pre></pre><small>NASA FIRMS · Open-Meteo / CAMS · local sensors</small><script>const rows=${JSON.stringify(rows).replaceAll("<","\\u003c")},slider=document.querySelector('input');slider.oninput=()=>{const f=rows[+slider.value];document.querySelector('pre').textContent=f?["Hours from cursor","Wind km/h","Wind from °","Regional PM2.5","Outdoor PM2.5","Indoor PM2.5","Satellite sample available (1 = yes)","Loaded pixels in hour (partial)"].map((k,i)=>k+"   "+(f[i]??"—")).join("\\n"):"No samples"};slider.oninput();const button=document.getElementById('play');let interval;button.onclick=()=>{if(interval){clearInterval(interval);interval=null;button.textContent='Play';return}if(+slider.value>=+slider.max)slider.value=0;slider.oninput();button.textContent='Pause';interval=setInterval(()=>{slider.stepUp();slider.oninput();if(+slider.value>=+slider.max)button.click()},700)}<\/script></html>`;
     const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([html],{type:"text/html"}));a.download="redacted-replay.html";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
   }
   compareDays(){
     const markup=super.compareDays();
     return markup+panel("Swipe comparison","map",`<div class="swipe9"><canvas id="swipe9" aria-label="Linked comparison maps"></canvas>
       <input type="range" id="split9" value="${this.split9??50}" aria-label="Comparison divider" min="0" max="100"></div>
       <div class="row">${this.comparisonData.map(x=>`<span>${esc(x.date)} · ${esc(x.time)}</span>`).join("")}</div>
       <div class="tools9">${go("pan9:w","←") }${go("pan9:n","↑")}${go("pan9:s","↓")}${go("pan9:e","→")}${go("scale:0.5","Zoom out") }${go("scale:2","Zoom in")}</div>
       <small>Shared centre and scale · NASA FIRMS · Mapzen · geoBoundaries</small>`)
   }
   drawSplit9(){
     const el=this.root.getElementById("swipe9");if(!el||this.comparisonMaps?.length!==2)return;
     const ctx=el.getContext("2d"),a=this.comparisonMaps[0].el,b=this.comparisonMaps[1].el;
     if(!a.width||!a.height||!b.width||!b.height)return;
     el.width=a.width;el.height=a.height;
     const x=el.width*(this.split9??50)/100;
     ctx.drawImage(a,0,0);ctx.save();ctx.beginPath();ctx.rect(x,0,el.width-x,el.height);ctx.clip();
     ctx.drawImage(b,0,0,el.width,el.height);ctx.restore();ctx.fillStyle="#fff";ctx.fillRect(x-1,0,3,el.height)
   }
   attachComparison(){
     super.attachComparison();
     const input=this.root.getElementById("split9");
     if(input){
       input.oninput=()=>{this.split9=+input.value;this.drawSplit9()};
       const surface=this.root.getElementById("swipe9");
       const drag=e=>{
         const rect=surface.getBoundingClientRect();
         this.split9=Math.max(0,Math.min(100,100*(e.clientX-rect.left)/rect.width));input.value=this.split9;
         this.drawSplit9()
       };
       surface.style.touchAction="pan-y";surface.style.cursor="ew-resize";
       surface.onpointerdown=e=>{surface.setPointerCapture(e.pointerId);drag(e)};
       surface.onpointermove=e=>{if(surface.hasPointerCapture(e.pointerId))drag(e)}
     }
     this.drawSplit9()
   }
   draw7(){super.draw7();this.drawSplit9()}
   showRow6(r){return super.showRow6(r)&&(!this.past||!this.only9||this.only9.has(key9(r)))}
   paint8(options){
     super.paint8(options);
     const {ctx,X,Y,w,h,label}=options;
     ctx.save();
     if(this.muni9!=null&&municipalities[this.muni9]){
       ctx.strokeStyle="#ffc77d";ctx.lineWidth=2;ctx.beginPath();
       for(const ring of municipalities[this.muni9][1]){
         ring.forEach(([x,y],i)=>i?ctx.lineTo(X(x),Y(y)):ctx.moveTo(X(x),Y(y)));ctx.closePath()
       }
       ctx.stroke();ctx.fillStyle="#eea14018";ctx.fill("evenodd");
       label(municipalities[this.muni9][0]+" · 2020",w/2,62)
     }
     const hour=this.forecast[this.hour6||0],f=this.archived;
     const at=this.past?f?.[2]:hour?.levels[0][1],speed=this.past?f?.[1]:hour?.levels[0][0];
     const theta=(at+90)*Math.PI/180;
     if(!this.past&&this.band9){
       const point=hour?.point;
       if(point&&at!=null&&speed>=5&&this.layers[point[3]]){
         const x=X(point[2]),y=Y(point[1]),size=Math.hypot(w,h)+Math.hypot(x,y);
         const spread=(30+Math.min(45,(hour.shear||0)/2))*Math.PI/180;
         ctx.beginPath();ctx.moveTo(x,y);ctx.arc(x,y,size,theta-spread,theta+spread);ctx.closePath();
         ctx.fillStyle="rgba(255,178,82,.16)";ctx.fill();ctx.setLineDash([5,6]);ctx.strokeStyle="#ffcf8e";ctx.stroke();
         label("Estimated wind sector · "+tm(hour.time),w/2,96)
       }else label("No eligible wind sector",w/2,96)
     }
     if(this.past&&this.wind9&&at!=null&&speed>=5){
       ctx.fillStyle="#8fdcf5aa";
       for(let x=44;x<w;x+=72)for(let y=55;y<h;y+=72){
         ctx.save();ctx.translate(x,y);ctx.rotate(theta);ctx.beginPath();ctx.moveTo(9,0);ctx.lineTo(-5,-4);ctx.lineTo(-2,0);ctx.lineTo(-5,4);ctx.fill();ctx.restore()
       }
       label("Recorded wind · "+tm(f[0]),w/2,88)
     }
     ctx.restore()
   }
   deliveryEditor(){
     const html=super.deliveryEditor();
     if(!this.admin||!this.place.targets)return html;
     const r=this.copy8||{};
     const num=(k,label,max)=>`<label>${label}<input type="number" id="${k}9" min="0" max="${max}" value="${r[k]||0}"></label>`;
     const join=(k,label)=>`<label>${label}<select id="${k}9"><option value="all">AND</option><option value="any" ${r[k]==="any"?"selected":""}>OR</option></select></label>`;
     return html.replace('<div class="toolbar"><button type="button" data-do="preview6"',`<details class="nested9" ${r.speed||r.regional||r.from_hour!==r.to_hour?"open":""}><summary>Schedule and weather group</summary>
       <p>Heat and the schedule are required. Combine the additional conditions above with a second group below. Equal hours mean all day. Zero disables a minimum.</p>
       <div class="form6">${num("from_hour","Start hour SAST",23)}${num("to_hour","End hour SAST",23)}${join("outer_join","Between groups") }${join("weather_join","Within weather group") }${num("speed","Minimum wind km/h",250)}${num("regional","Regional PM2.5 minimum",500)}</div>
       <p>Simulation uses up to 48 hours of retained evaluation samples. Recipient availability and device delivery are excluded.</p></details><div class="toolbar"><button type="button" data-do="preview6"`)
   }
   rule8(){
     const r=super.rule8();
     for(const k of ["from_hour","to_hour","speed","regional","outer_join","weather_join"]){
       const el=this.root.getElementById(k+"9");if(el)r[k]=k.endsWith("join")?el.value:Number(el.value)
     }
     return r
   }
   valid8(){return super.valid8()&&[...this.root.querySelectorAll(".nested9 input")].every(x=>x.value!==""&&x.checkValidity())}
   async simulate8(){
     const r=this.rule8(),out=this.root.getElementById("simulation7");
     if(!this.valid8()||r.same&&!r.support){out.textContent="Review rule values and wind support";return}
     if(this.data.demo){
       if(r.sector||r.negate||r.complete||r.watch_only||r.weekdays?.length||r.speed||r.regional||r.from_hour!==r.to_hour){out.textContent="Extended simulation requires Home Assistant. No messages sent.";return}
       return super.simulate8()
     }
     out.textContent="Checking saved samples…";
     try{
       const result=await this._hass.callWS({type:"ha_fire_watch_za/dashboard",action:"simulate",place:this.place.id,item:r});
       out.innerHTML=`<p>${result.total} transitions · ${result.samples} samples · ${result.unknown} unknown · No messages sent.</p><p>${Object.entries(result.breakdown||{}).map(([k,v])=>esc(k)+" "+v).join(" · ")}</p>${result.hits.map(([t,status])=>`<p>${stamp(t)} · ${esc(status)}</p>`).join("")}`;
       if(this.isAf)localize(out)
     }catch{out.textContent="Simulation unavailable. Check values and permissions."}
   }
   async change(el){
     if(el.id==="place"){this.only9=null;this.muni9=null;this.caseId9=null;this.band9=false;this.work9=false}
     if(el.id==="sector9"){this.hour6=+el.value;this.render();return}
     if(el.id==="municipality9"){this.muni9=+el.value<0?null:+el.value;this.render();return}
     return super.change(el)
   }
   viewAction(a,b){
     if(["tab","live","visit"].includes(a)){this.only9=null;if(a==="live")this.wind9=false}
     if(!a.endsWith("9"))return super.viewAction(a,b);
     const chosen=this.ranked9.find(r=>r.id===this.caseId9)||this.ranked9[0],saved=this.saved,views=saved.views9||[];
     switch(a){
       case "hide9":this.hide9=!this.hide9;break;
       case "band9":this.band9=!this.band9;this.hour6=Math.min(23,this.hour6||0);break;
       case "wind9":this.wind9=!this.wind9;break;
       case "contrast9":this.saveLocal({contrast9:!saved.contrast9});break;
       case "work9":this.work9=!this.work9;break;
       case "store9":{
         const name=this.root.getElementById("workspace9").value.trim();
         if(!name){this.message="Enter a workspace name";break}
         const v={name,layers:this.layers,extra:this.layers8,filters:this.overlay,band:this.band9,hour:this.hour6,muni:this.muni9,hidden:this.hide9,layout:{sections:this.layout7,sizes:saved.sizes||{},scheme:this.scheme7,contrast9:!!saved.contrast9},pos:[this.map.x,this.map.y,this.map.z]};
         this.saveLocal({views9:[v,...views.filter(x=>x.name!==name)].slice(0,8)});break
       }
       case "load9":{
         const v=views[+b];if(!v)return true;
         this.layers=v.layers;this.layers8=v.extra;this.overlay=v.filters;this.band9=v.band;this.hour6=v.hour||0;this.hide9=v.hidden;this.muni9=v.muni;
         [this.map.x,this.map.y,this.map.z]=v.pos;this.saveLocal(v.layout);this.work9=false;break
       }
       case "remove9":this.saveLocal({views9:views.filter((_,i)=>i!==+b)});break;
       case "muni9":{
         this.muni9=+b;const [l,d,r,t]=regionIndex9().bounds[+b];
         this.click("tab:0");this.map.focus((d+t)/2,(l+r)/2,Math.max(5,Math.min(11,Math.log2(290/Math.max(t-d,r-l)))));break
       }
       case "clear9":this.muni9=null;break;
       case "rank9":this.caseId9=this.ranked9[+b]?.id;break;
       case "locate9":{
         const row=this.data.rows.find(x=>key9(x)===chosen?.point.join());
         if(row){this.layers[row[3]]=true;this.select(row);return true}
         this.message="Observation outside loaded history";break
       }
       case "review9":{
         const points=[...(this.desk.cases?.[chosen.id]?.passes||[]),chosen.point];
         this.click("tab:1");this.span=24;this.replayId9=chosen.id;this.only9=new Set(points.map(key9));this.cursor=this.data.now;
         this.map.focus(chosen.point[1],chosen.point[2],10);break
       }
       case "all9":this.only9=null;break;
       case "redact9":this.redact9();return true;
       case "window9":{
         const row=this.snap.coincidence[+b];this.click("tab:0");this.band9=true;
         this.hour6=Math.max(0,this.forecast.findIndex(h=>h.time===row.start));this.map.fit(false);break
       }
       case "pan9":{
         for(const m of this.comparisonMaps){
           const factor=40/(256*2**m.z);
           m.x+=factor*(b==="w"?-1:b==="e"?1:0);m.y+=factor*(b==="n"?-1:b==="s"?1:0);m.draw()
         }
         this.drawSplit9();return true
       }
       default:return super.viewAction(a,b)
     }
     this.render();return true
   }
   render(){
     super.render();if(!this.data)return;
     const frame=this.root.querySelector(".frame");
     frame?.classList.toggle("contrast9",!!this.saved.contrast9);
     frame?.classList.toggle("auto9",!this.saved.sections?.length&&this.tab===0&&!this.widget&&this.layout!=="wall")
   }
 }
}
