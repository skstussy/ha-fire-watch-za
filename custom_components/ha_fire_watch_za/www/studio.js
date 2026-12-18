// Investigation, observation history and optional, single-request map snapshots.
import { municipalities } from "./municipal.js";
export function studioDesk(Base,{btn,esc,fmt,stamp,tm,title,localize}){
 const go=(action,text,active=false)=>btn(action,null,text,active?"primary":"ghost",esc(text));
 const panel=(name,icon,body)=>`<section class="card pad review9">${title(name,icon)}${body}</section>`;
 const badge=(name,value)=>`<div class="number9"><small>${name}</small><b>${value}</b></div>`;
 const days=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
 const layers={
   cover:["esa-worldcover-map-10m-2021-v2_map","WorldCover 2021"],
   before:["esa-worldcover-s2rgbnir-10m-2020-v1_tcc","Sentinel-2 2020"],
   after:["esa-worldcover-s2rgbnir-10m-2021-v2_tcc","Sentinel-2 2021"]
 };
 const chart=(name,values,unit)=>{
   const max=Math.max(1,...values.filter(Number.isFinite));
   return `<div class="series10"><small>${name}</small><b>${fmt(values.at(-1),unit,1)}</b><div>${values.map(v=>`<i title="${fmt(v,unit,1)}" style="height:${v==null?0:Math.max(5,100*v/max)}%"></i>`).join("")}</div></div>`
 };
 return class extends Base{
   connectedCallback(){
     super.connectedCallback();
     this.online10??=()=>{if(!this.data?.demo&&!document.hidden)this.read()};
     window.addEventListener("online",this.online10)
   }
   disconnectedCallback(){
     window.removeEventListener("online",this.online10);
     this.resetImages10();super.disconnectedCallback()
   }
   get chosen10(){return this.ranked9.find(x=>x.id===this.caseId9)||this.ranked9[0]}
   rankPanel9(){
     const item=this.chosen10,html=super.rankPanel9();if(!item)return html;
     const c=this.desk.cases?.[item.id],s=this.snap;
     const links=(s.review_links||[]).filter(r=>r.slice(0,2).includes(item.id));
     const series=`<div class="plot10">
       ${chart("Peak FRP",item.passes.map(x=>x.peak)," MW")}
       ${chart("Pixel span",item.passes.map(x=>x.span)," km")}
       ${chart("Receipt lag",item.passes.map(x=>(x.received-x.at)/60)," min")}</div>`;
     const actions=c&&this.admin?`<details class="case10" ${this.watchOpen10?"open":""}><summary>${esc(c.phase||"Investigation")} · Review controls</summary>
      <p>${s.pending_reviews??"—"} awaiting review · ${c.ack_until?"Acknowledged "+stamp(c.ack_until):"No acknowledgement"}</p>
      <div class="tools9">${go("track10:"+(c.star?"stop":"watch"),c.star?"Unfollow":"Follow case",c.star)}${go("track10:ack","Acknowledge pass")}</div>
      <div class="tools9"><label>Cooldown min <input type="number" min="0" max="1440" id="delay10" value="${c.delay??0}"></label>${go("track10:cooldown","Apply")}</div>
      <p>Applies to case escalation pushes. Acknowledgement records review only.</p>
      ${links.map(r=>go("rank9:"+this.ranked9.findIndex(x=>x.id===r[r[0]===item.id?1:0]),"Related heat · "+r[2]+" km")).join("")}
      ${s.split_candidates?.includes(item.id)?"<p>Pass gap over 3 h · Review grouping in Activity</p>":""}</details>`:"";
     return html.replace('<div class="pass9">',series+actions+'<div class="pass9">')
   }
   propertyDetails(){
     const cells=Object.entries(this.desk.library||{});
     return super.propertyDetails()+(!this.admin?"":panel("Heat source library","map",`<p>Local labels by rounded coordinate · No effect on satellite evidence</p>
       ${cells.map(([id,type],i)=>`<div class="toolbar"><b>${esc(type)}</b> ${go("cell10:"+i,id)}${go("forget10:"+i,"Forget")}</div>`).join("")||"Classify a recurring location in Activity to save it here."}`))
   }
   windLab(){
     const s=this.snap;
     return panel("Wind agreement","wind",`<div class="tilebox9">${badge("Direction spread",fmt(s.disagreement_angle,"°"))}${badge("Overlap left",fmt(s.remaining_overlap," min"))}${badge("Aligned pixels",s.aligned_sources?.length??"—")}</div>
       <p>Hourly pixel counts by wind evidence · Up to 32 observations · Tap a column to inspect the forecast</p>
       <div class="balance10">${(s.balance||[]).map((r,i)=>`<button data-do="flow10:${i}" aria-label="${tm(r.at)} · ${r.support} supported · ${r.conflict} conflict · ${r.surface} possible · ${r.unknown||0} unknown"><b>${tm(r.at)}</b><span>${r.support}</span><span>${r.conflict}</span><span>${r.surface}</span><span>${r.unknown||0}</span></button>`).join("")||"No eligible observations"}</div>
       <div class="keys10"><span>Supported</span><span>Conflict</span><span>Surface only</span><span>Unknown</span></div><p>Wind direction only. Neither smoke arrival nor fire spread is verified.</p>`)+super.windLab()
   }
   verify9(){
     const units={pm:"µg/m³",direction:"°",wind:"km/h",temperature:"°C"};
     return panel("Local forecast check","clock",`<p>Local minus forecast · mean absolute error and signed bias. Wind direction uses angular error only.</p>
       <div class="pass9 four9"><b>Metric</b><b>Pairs</b><b>MAE</b><b>Bias</b>${(this.snap.verification_table||[]).map(r=>`<span>${esc(r.metric)} ${units[r.metric]||""}</span><span>${r.count}</span><span>${fmt(r.mae,"",1)}</span><span>${fmt(r.bias,"",1)}</span>`).join("")}</div>
       <p>One pair per target hour · up to seven days · missing readings excluded</p>`)+super.verify9()
   }
   air(){
     const s=this.snap,days=s.calendar||{},last=Math.floor((this.data.now+7200)/86400);
     const chosen=this.day10??last,r=days[chosen],date=i=>new Date(i*86400000).toISOString().slice(0,10);
     return panel("Air quality calendar","clock",`<p>Hourly samples · SAST · Current indoor and outdoor limits</p>
       <div class="days10">${Array.from({length:Math.min(this.retention,90)},(_,j)=>{
         const i=last-Math.min(this.retention,90)+1+j,a=days[i];
         return `<button class="${!a?"empty":a.inside||a.outside?"high":""}" data-do="day10:${i}" aria-pressed="${chosen===i}" aria-label="${date(i)} · ${a?.samples??0} samples" title="${date(i)}">${date(i).slice(-2)}</button>`
       }).join("")}</div><p>Orange · at least one threshold reading &nbsp; / &nbsp; Dash · no samples</p>
       <b>${date(chosen)} · ${r?.samples??0} samples</b>
       ${r?`<div class="tilebox9">${badge("Indoor high",r.inside)}${badge("Outdoor high",r.outside)}${badge("Paired",r.paired)}${badge("Wind aligned",r.wind)}${badge("Strong support",r.combined)}${badge("Limited evidence",r.missing)}</div>
        <p>Counts describe samples, not exposure duration. Missing sensors cannot establish clean air.</p>${go("dayplay10:"+chosen,"Review day",true)}`:"<p>No samples</p>"}`)
       +panel("Room comparison","home",`<div class="tilebox9">${["indoor","room2","room3"].map((k,i)=>badge("Room "+(i+1),fmt(s.particles?.[k]?.value," µg/m³",1))).join("")}
       ${badge("Room range",fmt(s.room_range," µg/m³",1))}${badge("Since purifier start",fmt(s.cleaner_change," µg/m³",1))}${badge("Mean recovery",fmt(s.avg_recovery," min"))}
       ${badge("Indoor rises",s.indoor_episodes??"—")}${badge("Outdoor rises",s.local_episodes??"—")}</div>
       <p>Measured changes only. A purifier reading after 15 minutes cannot establish cause.</p>`)+super.air()
   }
   mapView(){
     const html=super.mapView();
     const tools=this.past?"":go("context10","Imagery",this.context10)+go("arrows10","Wind paths",this.arrows10);
     const current=this.forecast[this.hour6||0];
     return html.replace('<div class="tools9">','<div class="tools9">'+tools)+
       (this.past?"":`<div class="dock10">${go("dock10:8","Smoke") }${go("dock10:1","Playback") }${go("dock10:5","Contacts")}</div>`)+
       (this.arrows10&&!this.past?`<div class="tools9"><label>Wind paths · ${current?stamp(current.time):"Unavailable"} <input aria-label="Paths forecast hour" type="range" id="hour10" value="${this.hour6||0}" max="23"></label><small>Arrows show direction at the property · schematic only</small></div>`:"")
   }
   paint8(o){
     super.paint8(o);
     if(!this.past&&this.context10&&!this.layers.streets&&Object.keys(this.images10||{}).length)o.label("© ESA WorldCover · Copernicus Sentinel 2020–21",o.w/2,o.h-40,"#fff",10);
     if(!this.arrows10||this.past)return;
     const {X,Y,ctx,w,h,label,flow}=o,f=this.forecast[this.hour6||0],v=f?.levels?.[this.alt11||0];
     let n=0,paths="";
     if(v?.[0]>=5&&v[1]!=null){
       ctx.save();
       for(const r of this.snap.aligned_sources||[]){
         const q=r.profile?.find(x=>x[0]===f.time)?.[1];if(!q||q==="unknown"||!this.layers[r.point[3]])continue;
         const x=X(r.point[2]),y=Y(r.point[1]);
         if(x<0||x>w||y<0||y>h)continue;
         n++;ctx.save();ctx.translate(x,y);ctx.rotate((v[1]+90)*Math.PI/180);
         ctx.strokeStyle=q==="conflict"?"#ff9284":q==="supported"?"#69ebda":"#ffd577";
         ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(17,0);ctx.lineTo(71,0);ctx.stroke();
         if(flow&&!this.config?.reduced)paths+=`<g transform="translate(${x} ${y}) rotate(${v[1]+90})"><path class="path10" d="M18 0 H72" stroke="${ctx.strokeStyle}" stroke-width="5" stroke-dasharray="4 10"/></g>`;
         for(let a=28;a<75;a+=21){
           ctx.beginPath();ctx.moveTo(a-5,-5);ctx.lineTo(a,0);ctx.lineTo(a-5,5);ctx.stroke()
         }
         ctx.restore()
       }
       ctx.restore()
     }
     if(paths)flow.insertAdjacentHTML("beforeend",paths);
     label(n?"Forecast direction · "+tm(f.time)+" · No plume model":"No visible aligned pixels",w/2,76)
   }
   resetImages10(){
     this.requests10={};this.images10={};this.imageStatus10=""
   }
   snapshot10(key){
     if(!layers[key]||this.data.demo||!this.bounds10||this.past)return;
     const {left,top,s,w,h}=this.bounds10,size=40075016.68557849;
     const bbox=[left-.5,.5-top-h/s,left+w/s-.5,.5-top].map(x=>(x*size).toFixed(2)).join(",");
     const scale=Math.min(1,1280/Math.max(w,h)),image=new Image(),gen=Symbol();(this.requests10??={})[key]=gen;
     const params=new URLSearchParams({service:"WMS",version:"1.1.1",request:"GetMap",layers:layers[key][0],styles:"",srs:"EPSG:3857",bbox,width:Math.round(w*scale),height:Math.round(h*scale),format:"image/png"});
     const done=ok=>{
       clearTimeout(timeout);if(gen!==this.requests10[key])return;
       delete this.requests10[key];
       this.imageStatus10=ok?layers[key][1]:"Image unavailable · Check connection or zoom";
       if(ok)this.images10={...this.images10,[key]:{image,left,top,s,w,h}};
       this.render()
     };
     const timeout=setTimeout(()=>done(false),15000);
     image.crossOrigin="anonymous";image.referrerPolicy="no-referrer";image.onload=()=>done(true);image.onerror=()=>done(false);
     image.src="https://mapproxy.terrascope.be/mapproxy/service?"+params;
     this.imageStatus10="Loading…";this.render()
   }
   paintGround10({ctx,w,h,left,top,s}){
     this.bounds10={w,h,left,top,s};
     if(!this.context10||this.past||this.layers.streets)return;
     const images=this.images10||{};
     for(const k of ["cover","before","after"]){
       const im=images[k];if(!im)continue;
       ctx.save();
       if(k==="after"&&images.before){
         ctx.beginPath();ctx.rect(w*(this.swipe10??50)/100,0,w,h);ctx.clip()
       }
       ctx.globalAlpha=0.84;ctx.drawImage(im.image,(im.left-left)*s,(im.top-top)*s,im.w*s/im.s,im.h*s/im.s);
       ctx.restore()
     }
   }
   imagery10(){
     const images=this.images10||{};
     return panel("Historical imagery","map",`<p>Optional · Each request sends this map extent and your IP to Terrascope. Annual composites and land cover only. No current fire or damage information. Turn streets off to see the imagery.</p>
       <div class="tools9">${this.data.demo?"Offline demo · imagery disabled":Object.entries(layers).map(([k,v])=>go("load10:"+k,v[1],!!images[k])).join("")}${go("reset10","Clear images")}</div>
       <p role="status">${esc(this.imageStatus10||"")}</p>
       ${images.before&&images.after?`<label>2020 / 2021 <input type="range" id="swipe10" value="${this.swipe10??50}" aria-label="Compare annual imagery"></label>`:""}
       <small>© ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2020, 2021) processed by ESA WorldCover consortium · Terrascope</small>`)
   }
   sidebar(){
     return (this.context10&&!this.past&&!this.widget?this.imagery10():"")+super.sidebar()
   }
   get chapters10(){
     const items=this.decisions9.map(e=>[e.time,"Decision"]);
     if(!this.only9)items.push(...this.annotations8.map(a=>[a.t,"Note"]));
     else for(const row of this.data.rows){
       if(this.only9.has(row.slice(0,4).join()))items.push([row[this.received?7:0],this.received?"Receipt":"Observation"])
     }
     return items.filter(([t])=>t<=this.data.now&&t>=this.data.now-this.retention*86400).sort((a,b)=>b[0]-a[0]).slice(0,32)
   }
   replay9(){
     return panel("Playback studio","clock",`${this.only9&&this.desk.cases?.[this.replayId9]?.partial?"<b>Partial investigation history · storage limit reached</b>":""}<div class="tools9">${go("known10",this.received?"First receipt":"What was known then?",this.received)}${go("seen10","Observation time",!this.received)}</div>
       <p>${this.received?"Satellite pixels appear on first local receipt.":"Late arrivals are shown at their observation time."} Saved conditions are hourly. Case membership uses current groupings.</p>
       <div class="chips9">${this.chapters10.map(([t,label],i)=>go("chapter10:"+i,label+" · "+stamp(t))).join("")}</div>`)+super.replay9()
   }
   deliveryEditor(){
     const html=super.deliveryEditor();
     if(!this.admin||!this.place.targets)return html;
     const r=this.copy8||{};
     const check=(key,i,name)=>`<label><input type="checkbox" name="${key}10" value="${i}" ${r[key]?.includes(i)?"checked":""}>${name}</label>`;
     const extra=`<fieldset class="group10"><legend>Rule and recipients</legend>
       <label>Rule name <input id="label10" maxlength="40" value="${esc(r.label||"")}"></label>
       <p>Active days · Empty means every day. Overnight windows start on the selected day.</p>
       <div class="tools9">${days.map((d,i)=>check("weekdays",i,d)).join("")}</div>
       <p>Additional devices · Primary device receives one copy</p>
       <div class="tools9">${Array.from({length:this.place.targets},(_,i)=>check("also",i,"Device "+(i+1))).join("")}</div></fieldset>`;
     return html.replace('<details class="nested9"',extra+'<details class="nested9"')
   }
   rule8(){
     const r=super.rule8(),ids=k=>Array.from(this.root.querySelectorAll("input[name="+k+"10]:checked"),el=>+el.value);
     r.weekdays=ids("weekdays");r.also=ids("also").filter(i=>i!==r.device);
     r.label=this.root.getElementById("label10")?.value.trim()||"";
     return r
   }
   national(){
     const html=super.national();
     return html.replace('<select id="municipality9"',`<input id="filter10" type="search" aria-label="Filter municipalities" placeholder="Filter municipalities">${go("csv10","Season CSV")}<select id="municipality9"`)
   }
   export10(){
     const csv=["Municipality,Loaded pixels,Summer,Autumn,Winter,Spring",...municipalities.map(([name],i)=>[JSON.stringify(name),...this.counts9[i]].join(","))].join("\r\n");
     const a=document.createElement("a");a.download="firms-partial-seasons.csv";a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
   }
   async change(el){
     if(el.id==="place"){this.resetImages10();this.context10=this.arrows10=false;this.day10=null;this.watchOpen10=false}
     if(el.id==="hour10"){this.hour6=+el.value;this.render();return}
     return super.change(el)
   }
   viewAction(a,b){
     if(!a.endsWith("10"))return super.viewAction(a,b);
     const cells=Object.keys(this.desk.library||{});
     switch(a){
       case "dock10":this.click("tab:"+b);return true;
       case "cell10":{
         const [y,x]=cells[+b].split(",").map(Number);this.click("tab:0");this.map.focus(y,x,12);break
       }
       case "forget10":
         if(this.admin&&cells[+b]&&confirm("Forget this local label?"))this.read("desk",{op:"forget_cell",id:cells[+b]});
         return true;
       case "track10":{
         const el=this.root.getElementById("delay10");if(!el||!el.reportValidity())return true;
         if(this.data.demo){this.message="Demo · Review changes require Home Assistant";break}
         this.read("desk",{op:"watch_case",id:this.chosen10.id,value:b,minutes:+el.value});return true
       }
       case "flow10":{
         const t=this.snap.balance[+b].at;
         const index=this.forecast.findIndex(x=>x.time===t);if(index<0)return true;
         this.click("tab:0");this.hour6=index;this.arrows10=true;this.map.fit(false);break
       }
       case "arrows10":this.arrows10=!this.arrows10;this.hour6=Math.min(23,this.hour6||0);break;
       case "context10":this.context10=!this.context10;break;
       case "load10":this.snapshot10(b);return true;
       case "reset10":this.resetImages10();break;
       case "day10":this.day10=+b;break;
       case "dayplay10":{
         this.click("tab:1");this.span=this.retention*24;
         this.cursor=Math.min(this.data.now,(+b+1)*86400-7201);this.received=true;this.columns8=[7,7];break
       }
       case "known10":case "seen10":{
         this.stop();this.selected=null;this.received=a==="known10";this.columns8=this.received?[7,7]:[0,0];break
       }
       case "chapter10":{
         const row=this.chapters10[+b];if(!row)return true;
         this.stop();this.selected=null;this.span=this.retention*24;this.cursor=row[0];break
       }
       case "csv10":this.export10();return true;
       default:return super.viewAction(a,b)
     }
     this.render();return true
   }
   render(){
     super.render();if(!this.data)return;
     const q=id=>this.root.getElementById(id),filter=q("filter10"),slider=q("swipe10");
     const controls=this.root.querySelector(".case10");if(controls)controls.ontoggle=()=>{if(controls.isConnected)this.watchOpen10=controls.open};
     if(filter)filter.oninput=()=>{
       const el=q("municipality9"),term=filter.value.toLowerCase();
       for(const opt of el.options)opt.hidden=opt.value!=="-1"&&!opt.textContent.toLowerCase().includes(term);
       el.value="-1"
     };
     if(slider)slider.oninput=()=>{this.swipe10=+slider.value;this.map.draw()};
   }
 }
}
