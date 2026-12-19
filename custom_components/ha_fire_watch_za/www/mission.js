// Command Centre 7 · runs on the permission-filtered property snapshot.
export function missionDesk(Base,{btn,esc,fmt,stamp,tm,polar,title,localize}){
 const go=(action,label,active=false)=>btn(action,null,label,active?"primary":"ghost",esc(label));
 const box=(label,icon,body)=>`<section class="card pad review9 mission13">${title(label,icon)}${body}</section>`;
 const key=r=>r.slice(0,4).join();
 const table=(heads,rows)=>`<div class="table11"><table><thead><tr>${heads.map(v=>`<th>${v}</th>`).join("")}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(v=>`<td>${v??"—"}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
 const field=(label,value)=>`<div class="number9"><small>${label}</small><b>${value}</b></div>`;
 const trend=values=>{
   const nums=values.filter(v=>v!=null),max=Math.max(...nums,1);
   return `<svg class="trend13" viewBox="0 0 160 42" aria-hidden="true">${values.map((v,i)=>`<rect rx="2" x="${2+156*i/values.length}" width="${Math.max(1,140/values.length)}" y="${40-36*(v||0)/max}" height="${v==null?1:Math.max(2,36*v/max)}" fill="${v==null?"#929fae":"#fea556"}"/>`).join("")}</svg>`
 };
 const ridge=`<svg aria-hidden="true" class="ridge13" viewBox="0 0 850 174" preserveAspectRatio="xMidYMid slice">
 <defs><linearGradient id="sky13" x2="1" y2=".2"><stop stop-color="#122233"/><stop offset=".56" stop-color="#ad5942"/><stop offset="1" stop-color="#203246"/></linearGradient>
 <linearGradient id="sun13" x2="0" y2="1"><stop stop-color="#fff6c7"/><stop offset="1" stop-color="#ff944b"/></linearGradient></defs>
 <rect width="850" height="174" fill="url(#sky13)"/>
 <g fill="none" stroke="#ffd49a" stroke-opacity=".18">${[66,82,102,125,151].map(r=>`<circle cx="450" cy="96" r="${r}"/>`).join("")}</g>
 <circle cx="450" cy="96" r="51" fill="url(#sun13)"/>
 <path d="M0 94L212 64 228 69 320 47 350 71 392 76 455 119 546 70 604 91 674 64 850 85V174H0Z" fill="#844946"/>
 <path d="M0 108L249 80 292 97 336 91 413 119 468 111 524 79 568 85 605 54 630 67 703 30 850 76V174H0Z" fill="#482f3b"/>
 <path d="M0 82L167 48 227 49 240 64 266 61 299 80 352 101 385 102 410 119 503 137 600 98 628 101 733 68 850 75V174H0Z" fill="#253343"/>
 <path d="M0 103L155 84 240 104 321 111 409 141 466 147 574 122 637 117 735 74 850 107V174H0Z" fill="#102030"/>
 <g fill="none" stroke="#ffe6ca" stroke-opacity=".45" stroke-linecap="round"><path d="M350 52h79m-23 6h67m33 0h28m-76 13h76m-149 7h44m30 8h29"/></g>
 <g fill="#101e2a">${Array.from({length:44},(_,i)=>{const x=545+i*6,h=10+15*Math.sin(i*8)**2;return `<path transform="translate(${x} ${151-(x-545)*.21}) scale(${h/30})" d="M0 -30L-6 -14H-3L-9 -5H-6L-12 4H12L6 -5H9L3 -14H6Z"/>`}).join("")}</g></svg>`;
 return class extends Base{
   banner12(){
      const s=this.snap,base=super.banner12(),g=s.joint_windows?.[0],grade=s.support_grade||"unknown";
      const strip=`<div class="strip13" aria-label="Six hour wind and PM2.5">${this.forecast.slice(0,6).map((h,i)=>{
        const [v,d]=h.levels?.[0]||[],high=s.joint_hours?.includes(h.time)??s.joint_windows?.some(r=>r.start<=h.time&&r.end>h.time);
        return `<button data-do="hour13:${i}" class="${high?"warm13":""}" title="${tm(h.time)} SAST · PM2.5 ${fmt(h.pm," µg/m³",1)} · wind from ${fmt(d,"°")}"><small>${tm(h.time)}</small><b style="transform:rotate(${(d??0)+180}deg)">${d==null||v<5?"–":"↑"}</b><span>${fmt(h.pm,"",1)}</span></button>`
      }).join("")}</div>`;
      return base.replace(/<svg[\s\S]*?<\/svg>/,ridge).replace("banner12 ","banner12 summit13 " ).replace("</section>",`</section><section class="pulse13"><div><small>6 H OUTLOOK · SAST</small><b>Wind &amp; PM2.5 <small>µg/m³</small></b></div>${strip}<div><small>WIND AGREEMENT</small><b>${fmt(s.wind_agreement,"%")} · ${esc(grade)}</b></div><div class="tools9">${go("oled13","OLED",this.saved.oled13)}${go("wall13","Wall",this.saved.wall13)}</div></section>`)
   }
   get investigation13(){
      const rows=this.files12;return rows.find(x=>x.id===((this.only9&&this.replayId9)||this.file12||this.selected11.id))||rows[0]
   }
   summary13(c){
      if(!c)return "No retained investigation. Observation gaps can hide heat.";
      const last=c.sequence?.at(-1),diff=c.comparison,r=this.ranked9.find(r=>r.id===c.id);
      const motion=diff?.mw==null?"No comparable power reading.":`Same-platform peak power changed by ${fmt(diff.mw," MW",1)}.`;
      return `First retained ${stamp(c.first)} SAST · closest recorded range ${fmt(c.km," km",1)}. ${last?`Latest pass · ${esc(last.platform)} at ${stamp(last.at)} · ${last.high} high-confidence pixels out of ${last.pixels}.`:"Pass details unavailable."} ${motion} ${r?.supported_km!=null?"Wind support for at least one observation.":"No verified exposure."} Fire unconfirmed.`
   }
   inspector13(c){
      if(!c)return "";
      const milestones=c.milestones||[],seq=c.sequence||[],idx=this.files12.indexOf(c);
      const point=c.passes?.at(-1);
      return box("Investigation brief","radar",`<div class="lead13"><div><small>${esc(c.name||c.id.slice(0,8))} · ${esc(c.status)}</small><p>${this.summary13(c)}</p></div>${trend(seq.slice(-16).map(r=>r.peak))}</div>
      <div class="tools9">${go("inspect13:"+idx,"Locate on map",true)}${go("caseplay12:"+idx,"Replay case")}${go("print13:"+idx,"Printable report")}</div><label class="check11"><input type="checkbox" id="private13"> Include property name and private notes in report</label>
      ${point?`<p>Thermal observations · peak MW by pass · <a target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/@?api=1&amp;map_action=map&amp;center=${+point[1]},${+point[2]}&amp;zoom=15&amp;basemap=satellite">Satellite basemap ↗</a></p>`:""}
      <details><summary>Evidence changes · ${milestones.length}</summary>${table(["Recorded","State","Feeds","Wind","Score"],milestones.slice().reverse().map(([t,status,n,,wind,score])=>[stamp(t),esc(status),n,wind==null?"Unknown":wind?"Supported":"No support",score]))}<p>Recorded changes since upgrade. No official status inferred.</p></details>`)
   }
   explorer12(){
      const s=this.snap;
      const proposals=[...(s.merge_review||[]).map(r=>`<p>Compare ${esc(r.a.slice(0,6))} + ${esc(r.b.slice(0,6))} · ${r.km} km / ${r.minutes} min · ${r.same?"same":"different"} instruments · ${r.prior?"common platform":"no common platform"}</p>`),...(s.split_review||[]).map(r=>`<p>Review split · ${esc(r.id.slice(0,6))} · ${r.gap} min interval before ${stamp(r.at)} · ${r.same?"same":"different"} instruments</p>`)];
      return this.inspector13(this.investigation13)+super.explorer12()+(proposals.length?box("Grouping review","radar",proposals.join("")+"<small>Suggestions only · use the collection controls to combine or separate observations. Automated groups stay intact.</small>"):"")
   }
   rankPanel9(){
      const x=this.selected11,c=this.desk.cases?.[x.id];
      return super.rankPanel9()+(c?`<details class="card pad mission13"><summary>Case summary</summary><p>${this.summary13(c)}</p>${go("file13:"+this.files12.indexOf(c),"Open inspector",true)}</details>`:"")
   }
   hotspots(){
      const cells=(this.snap.hotspots||[]).filter(x=>x.fingerprint);
      return (cells.length?box("Recurring patterns","radar",table(["Cell","Peak hour","Season","7 d change","Review"],cells.map((x,i)=>{const f=x.fingerprint;return ["#"+(i+1),f.hour==null?"—":f.hour+"h",["Summer","Autumn","Winter","Spring"][f.season]||"—",f.shift,x.unusual?"Unusual":esc(x.classification||"Unknown")]}))+"<small>Counts compare the latest seven days with the preceding seven. Partial histories can distort changes. Labels never silence alerts.</small>"):"")+super.hotspots()
   }
   joint12(){
      const s=this.snap,i=Math.min(23,this.hour6||0),h=this.forecast[i]||{},w=s.hours?.find(x=>x.time===h.time)||{};
      return box("Wind desk · 24 h","wind",`<div class="hours13">${this.forecast.slice(0,24).map((x,j)=>`<button type="button" data-do="slot13:${j}" aria-pressed="${j===i}"><small>${tm(x.time)}</small><span style="height:${Math.min(42,Math.max(2,(x.pm||0)*.8))}px;background:${x.pm==null?"#718293":x.pm>=s.review_limit?"#ff9d59":"#65d1c5"}"></span><b>${fmt(x.pm)}</b></button>`).join("")}</div><p>PM2.5 µg/m³ · orange above threshold · grey missing. Select an hour to inspect the profile.</p>
      <div class="split12">${field("Gust",fmt(w.gust," km/h"))}${field("Mixing height",fmt(h.height," m"))}${field("Agreement",fmt(h.agreement,"%"))}</div>
      <p>${h.time?stamp(h.time):"—"} SAST · ${esc(h.level||"unknown")} · direction range ${fmt(h.spread,"°")} · ventilation ${fmt(h.ventilation," m²/s")}</p>
      <div class="tools9">${(h.levels||[]).map(([v,d],k)=>go("path13:"+k,[10,80,180][k]+" m · "+fmt(v," km/h")+" from "+fmt(d,"°"),this.alt11===k)).join("")}</div>
      <small>Agreement is the share of usable height pairs within 30°. Inspect a height on the map. Animated six-hour bands show direction only. Future alignment assumes continued heat.</small>`)+super.joint12()+
      box("Potential sources","radar",`${s.contributors?.length?table(["Pixel","Range","Start","Evidence","Points"],s.contributors.map((r,i)=>[go("point13:"+i,r.point[3]+" ↗"),fmt(r.km," km",1),tm(r.at),esc(r.level),r.parts.join(" + ")+" = "+r.score])):"No candidate pixels available."}<p>Supported first, then points for wind, proximity, recency and lead. Conflicting or missing inputs limit the assessment. These ranks cannot attribute pollution to a source.</p>`)+
      box("Forecast verification · 7 days","clock",`${table(["Lead","Hits","Missed","False alarms","Below","Missing"],(s.forecast_checks||[]).map(r=>["+"+r.lead+" h",r.hits,r.misses,r.false,r.below,r.missing]))}<p>Paired coverage ${fmt(s.verification_coverage,"%")} · first regional PM2.5 forecast in each lead band vs a fresh outdoor reading at the target hour. Current property thresholds apply. This checks particle elevation, not smoke origin.</p>`)
   }
   air12(){
      const s=this.snap,rooms=s.room_table||[],names=this.desk.room_names||[];
      return super.air12()+box("Room trends · 30 min","home",`${rooms.length?table(["Room","Recent PM2.5","Change","Inside / out","Recovery"],rooms.map((r,i)=>[esc(names[["indoor","room2","room3","room4","room5","room6"].indexOf(r.key)]||r.key),trend(r.trace||[]),fmt(r.delta30," µg/m³",1),fmt(r.ratio,"×",2),fmt(r.recovery," min")])):"No paired room history yet."}
       <p>Average change between readings 5–7 minutes apart over six hours</p><div class="split12">${(s.clean_comparison||[]).map(([n,v],i)=>field("Purifier "+(i?"on":"off")+" · "+n+" pairs",fmt(v," µg/m³",1))).join("")}${field("Outdoor to indoor lag",fmt(s.air_lag," min"))}</div><small>Requires three pairs per state. Coincidence cannot demonstrate effectiveness or infiltration. No equipment commands.</small>`)
   }
   map12(){
      const o=this.saved.overlay13||{};
      return super.map12()+`<div class="tools9">${["Confidence","Density","Spread","Declutter"].map(k=>go("layer13:"+k,k,o[k])).join("")}</div><small>Confidence halos · gold high, blue nominal, grey low. Purple cells show observation density. Spread shows wind disagreement only. Declutter increases marker spacing.</small>`
   }
   draw12(o){
      super.draw12(o);
      const {ctx,X,Y,w,h,circle}=o,opts=this.saved.overlay13||{},bins=new Map();
      ctx.save();
      if(opts.Confidence||opts.Density)for(const r of this.visible){
         const x=X(r[2]),y=Y(r[1]);if(x<0||x>w||y<0||y>h)continue;
         const k=Math.floor(x/38)+":"+Math.floor(y/38),cell=bins.get(k)||[x,y,0,0];cell[2]++;
         const high=r[3]==="MODIS"?r[4]>=80:r[4]==="high";
         cell[3]=Math.max(cell[3],high?2:r[4]==="nominal"||r[4]>=30?1:0);bins.set(k,cell)
      }
      for(const [x,y,n,quality] of bins.values()){
         if(opts.Density){ctx.fillStyle="rgba(172,114,245,"+Math.min(.5,.09*Math.log2(n+1))+")";ctx.fillRect(Math.floor(x/38)*38,Math.floor(y/38)*38,38,38)}
         if(opts.Confidence)circle(x,y,14,null,["#aebac8","#62c9ff","#ffc657"][quality],2)
      }
      const hour=this.forecast[this.hour6||0];
      if(opts.Spread&&!this.past&&hour?.spread!=null){
         const origin=this.place.location,x=X(origin.longitude),y=Y(origin.latitude);
         (hour.levels||[]).forEach(([v,d],i)=>{
            if(d==null||v<5)return;
            const a=(d+90)*Math.PI/180,spread=Math.min(85,30+hour.spread/2)*Math.PI/180;
            ctx.fillStyle=["#64e0df29","#af96ff26","#ffb66024"][i];ctx.beginPath();ctx.moveTo(x,y);ctx.arc(x,y,65+24*i,a-spread,a+spread);ctx.fill()
         })
      }
      ctx.restore()
   }
   get chapters13(){
      const items=[],frames=this.frames;
      const record=(time,name)=>{if(time<=this.data.now)items.push([time,name])};
      for(let i=1;i<frames.length;i++){
         const a=frames[i-1],f=frames[i];
         if(f[0]-a[0]>5400||f[14]&&!a[14])record(f[0],"Data interruption");
         if(f[0]-a[0]>5400)continue;
         if(f[6]===true&&a[6]===false)record(f[0],"New alignment");
         if(a[2]!=null&&f[2]!=null&&a[1]>=5&&f[1]>=5&&Math.abs((f[2]-a[2]+540)%360-180)>=120)record(f[0],"Wind reversal");
         if(a[3]!=null&&f[3]!=null&&a[3]<this.place.threshold&&f[3]>=this.place.threshold)record(f[0],"Regional PM2.5 rise")
      }
      for(const c of this.files12){
         if(this.only9&&c.id!==this.replayId9)continue;
         const seq=c.sequence||[],previous=new Map();
         if(seq.length)record(seq[0].at,"First pass");
         for(const r of seq){
           const k=r.platform+"/"+r.sensor,last=previous.get(k);
           if(r.received-r.at>10800)record(r.received,"Delayed receipt");
           if(last?.peak>0&&r.peak!=null&&Math.abs(r.peak-last.peak)>=last.peak*.5)record(r.at,"Power change ≥50%");
           previous.set(k,r)
         }
      }
      return items.sort((a,b)=>b[0]-a[0]).slice(0,96)
   }
   membership13(){
      const capture=this.archived?.[22]?.capture,id=this.only9?this.replayId9:null;
      const saved=capture?.members,ids=saved?(id?[id]:Object.keys(saved)):[];
      const original=ids.flatMap(k=>saved[k]||[]),at=this.archived?.[0];
      const then=new Set(original.map(key)),now=new Set(ids.flatMap(k=>(this.desk.cases?.[k]?.passes||[]).filter(r=>r[0]<=at&&at-r[0]<=21600).map(key)));
      const common=[...then].filter(x=>now.has(x)).length;
      return {saved,id,at,capture,then,now,common}
   }
   weather13(t){
      const hour=Math.floor(t/3600)*3600;
      const issued=this.frames.findLast(r=>r[0]<=hour-3600&&r[22]?.capture?.forecast?.some(v=>v[0]===hour));
      const current=this.frames.findLast(r=>r[0]<=t&&r[0]>=hour);
      return {issued,fc:issued?.[22].capture.forecast.find(v=>v[0]===hour),current}
   }
   recorded13(){
      const {saved,id,at,capture,then,now,common}=this.membership13();
      const {issued,fc,current}=this.weather13(this.end);
      return `<p>${!saved||id&&!saved[id]?"No captured membership for this interval.":`Recorded ${stamp(at)} · ${then.size} known pixels · ${common} still grouped · ${capture.partial?"partial capture · additions unknown":(now.size-common)+" added retrospectively"}.`}</p><p>${fc?`Forecast captured ${stamp(issued[0])} · PM2.5 ${fmt(fc[1],"",1)} vs recorded local ${fmt(current?.[4]," µg/m³",1)} · wind ${fmt(fc[2]," km/h")} vs archived model ${fmt(current?.[1]," km/h")}.`:"No prior forecast for this hour."}</p>`
   }
   studio12(){
      return super.studio12()+box("Reconstruction","clock",`${this.recorded13()}<div class="tools9">${go("pair13","Link observed and received")}</div><details><summary>Jump to evidence changes</summary><div class="chips9">${this.chapters13.map(([t,label])=>go("jump11:"+t,label+" · "+stamp(t))).join("")||"No recorded changes"}</div></details>`)
   }
   compareDays(){
      const mode=this.pairMode13,c=this.investigation13;
      this.scope13=null;
      if(mode==="passes13"&&c?.sequence?.length>=2){
         this.scope13=c.sequence.slice(-2).map(x=>new Set((c.passes||[]).filter(r=>r[3]===x.sensor&&r[5]===x.platform&&r[0]>=x.at&&r[0]-x.at<=600).map(key)))
      }else if(mode==="known13"){
         const {then,now}=this.membership13();this.scope13=[then,now]
      }
      const html=super.compareDays();
      return box("Linked review","map",`<div class="tools9">${go("pair13","Observation vs receipt") + go("days13","Previous day") + go("passes13","Compare latest passes",mode==="passes13") + go("known13","Captured vs regrouped",mode==="known13") + go("forecast13","Forecast vs local",mode==="forecast13")}</div>
         <div id="pair13">${this.recorded13()}</div><small>Same scale and centre. Pass comparison uses the last two retained passes in the selected investigation. Captured and regrouped maps use the selected capture’s six-hour evidence, filtered to each calendar day. Missing rows, layers or summaries may limit the maps. Time controls below use SAST.</small>`)+html
   }
   draw7(){
      const show=this.pairMode13==="forecast13",labels=[];
      this.comparisonMaps?.forEach((atlas,i)=>{
         if(!show){atlas.card.paint8=null;return}
         const t=Date.parse(this.comparisonData[i].date+"T00:00:00+02:00")/1000+60*this.minutes7[i]+59;
         const {fc,current}=this.weather13(t);
         const d=i?current?.[7]?.direction?.[1]:fc?.[3],pm=i?current?.[4]:fc?.[1];
         labels.push((i?"Local":"Forecast")+" PM2.5 "+fmt(pm," µg/m³",1)+" · wind from "+fmt(d,"°"));
         atlas.card.paint8=({ctx,w,h})=>{
            ctx.save();ctx.translate(w/2,h/2);
            ctx.fillStyle="#102130e6";ctx.beginPath();ctx.arc(0,0,23,0,2*Math.PI);ctx.fill();
            ctx.fillStyle=i?"#76e8d1":"#ffc470";ctx.textAlign="center";ctx.font="bold 24px sans-serif";
            if(d!=null)ctx.rotate((d+180)*Math.PI/180);ctx.fillText(d==null?"?":"↑",0,8);ctx.restore()
         }
      });
      super.draw7();
      const out=this.root.getElementById("pair13");
      if(out&&this.comparisonData?.length)out.innerHTML=this.comparisonData.map((v,i)=>esc(v.date)+" · "+this.clock7(this.minutes7?.[i]??1439)+" · "+(this.comparisonMaps?.[i]?.card.visible?.length??0)+" pixels").join(" / ")+(show?"<p>"+labels.join(" / ")+"</p><small>Arrows point downwind. ? indicates no recorded direction. Local values require a station and outdoor PM monitor.</small>":this.recorded13())
   }
   explain13(rows){
      const yes=v=>v==null?"Unknown":v?"Yes":"No";
      return rows.length?table(["SAST","Rule","Range km","Wind","PM out / in / forecast","Schedule","Criteria","Quiet","Outcome"],rows.map(r=>[stamp(r.time),esc(r.label||"Draft"),fmt(r.km,"",1)+" / "+r.limit,esc(r.wind||"—"),[r.local,r.indoor,r.regional].map(v=>fmt(v,"",1)).join(" / "),yes(r.schedule),yes(r.criteria),yes(r.quiet),esc(r.result)])):"No recorded rule transitions"
   }
   test12(){
      return super.test12()+box("Visual rule designer","bell",`<p>Change the joins below or edit the draft fields. The diagram reflects your unsaved rule.</p>
        <div id="diagram13" class="diagram13"></div><div class="tools9">${(this.saved.rules12||[]).map((x,i)=>go("compare13:"+i,"Compare · "+(x.label||"Draft "+(i+1)))).join("")}</div><div id="comparison13" role="status"></div>
        <details><summary>Recent rule decisions</summary>${this.explain13((this.desk.trace13||[]).slice().reverse())}<p>A match is a rule outcome. See delivery history for the actual recipient result. No phone is required to test a draft.</p></details>
        <details><summary>Escalation stages</summary><p>1 · Follow a case in Monitor. 2 · New evidence can trigger a case escalation. 3 · An unacknowledged priority case with supported wind can trigger sustained review after 15 minutes. Set the case cooldown under Review controls. Both triggers are opt-in and separate from the draft.</p></details>`)
   }
   diagram13(){
      const el=this.root.getElementById("diagram13");if(!el||!this.root.getElementById("join8"))return;
      const r=this.rule8(),cell=x=>`<span>${esc(x)}</span>`,join=(field,value)=>go("join13:"+field,value==="any"?"OR":"AND",value==="any");
      const evidence=[r.support?(r.same?"Same pixel wind":"Wind support"):"",r.pm?"Outside ≥ "+r.pm:"",r.indoor?"Inside ≥ "+r.indoor:""].filter(Boolean);
      const wx=[r.speed?"Wind ≥ "+r.speed:"",r.regional?"Forecast ≥ "+r.regional:""].filter(Boolean);
      el.innerHTML=`<div>${cell((r.watch_only?"Followed":"Heat")+" ≤ "+r.km+" km")}${r.sector?cell(r.bearing+"° ±"+r.arc+"°"):""}${cell(r.weekdays?.length?r.weekdays.length+" days":"Every day")}</div>
        <div>${cell(evidence.join(" · ")||"No extra evidence")}${join("join8",r.join)}</div>
        <div>${join("outer_join9",r.outer_join)}${cell((r.negate?"NOT ":"")+(wx.join(" · ")||"No weather filter"))}${join("weather_join9",r.weather_join)}</div>
        <div>${cell("Hold "+r.hold+" min")} → ${cell("Cooldown "+r.cooldown+" min")}</div>`
   }
   async compare13(i){
      const out=this.root.getElementById("comparison13");
      if(!this.valid8()||this.data.demo){out.textContent="Check values · Requires Home Assistant";return}
      try{
         const results=await Promise.all([this.saved.rules12[i],this.rule8()].map(item=>this._hass.callWS({type:"ha_fire_watch_za/dashboard",action:"simulate",place:this.place.id,item})));
         out.innerHTML=table(["Draft","Samples","Matches","Quiet","Cooldown","Unknown"],results.map((r,i)=>[i?"Current":"Kept",r.samples,r.breakdown.matched||0,r.quiet_total??"—",r.breakdown.cooldown||0,r.unknown]))+"<small>No messages sent · totals include all retained samples.</small>"
      }catch{out.textContent="Simulation unavailable"}
   }
   report13(c,include){
      const rows=c.passes||[],seq=c.sequence||[],marks=this.marks12.filter(m=>m.cid===c.id);
      const coords=rows.map(r=>[r[2],r[1]]),xs=coords.map(r=>r[0]),ys=coords.map(r=>r[1]),left=Math.min(...xs),top=Math.max(...ys),scale=Math.max(.001,Math.max(...xs)-left,top-Math.min(...ys));
      const dots=coords.slice(-500).map(([x,y])=>`<circle cx="${12+220*(x-left)/scale}" cy="${12+220*(top-y)/scale}" r="3" fill="#d55c24" opacity=".5"/>`).join("");
      const map=`<svg width="242" height="242" viewBox="0 0 244 244" style="background:#f2f5f8">${dots}</svg>`;
      const report=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta http-equiv="Content-Security-Policy" content="default-src 'none';style-src 'unsafe-inline'"><title>Fire Watch ZA · Investigation</title><style>body{font:15px/1.5 system-ui;color:#143348;max-width:850px;margin:4vw auto;padding:20px}td,th{padding:6px;text-align:left;border-bottom:1px solid #ddd}table{border-collapse:collapse;width:100%}svg{width:42%;vertical-align:middle;margin:3%}h1{border-top:4px solid #e26930}tr,svg{break-inside:avoid}@media print{body{margin:0}}</style>
      <h1>Fire Watch ZA · Investigation</h1><p>${this.data.demo?"Fictional sample · ":""}${stamp(this.data.now)} SAST · ${include?esc(this.place.name):"Location withheld"}</p>
      <p>${this.summary13(c)}</p>${map}${trend(seq.map(v=>v.peak))}<p>Relative observation positions · north up · last 500 retained pixels. Peak MW by pass, oldest first. No perimeter or spread implied.</p>
      ${table(["Pass","Platform","Pixels","High","Peak MW","Last receipt"],seq.map(r=>[stamp(r.at),esc(r.platform),r.pixels,r.high,fmt(r.peak,"",1),stamp(r.received)]))}
      <h2>Timeline</h2>${table(["Recorded","State","Sources","Score"],(c.milestones||[]).map(([t,state,n,,,score])=>[stamp(t),esc(state),n,score]))}
      ${this.supplement14?.(c,include)||''}
      ${include?`<h2>Private notes</h2>${marks.map(m=>`<p>${stamp(m.t)} · ${esc(m.name)} · ${esc(m.note)}</p>`).join("")}<p>${esc(c.personal?.description||"")}</p>`:"<p>Names, coordinates and free-text annotations omitted.</p>"}
      <p>NASA FIRMS · Open-Meteo / CAMS · partial records possible. Satellite heat and modelled alignment cannot establish ignition, smoke exposure or extinguishment. Print from your browser to save a PDF.</p></html>`;
      const a=document.createElement("a");a.download="fire-watch-investigation.html";a.href=URL.createObjectURL(new Blob([report],{type:"text/html"}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
   }
   viewAction(a,b){
      if(["restore7","basis","caseplay12"].includes(a))this.pairMode13=null;
      if(!a.endsWith("13"))return super.viewAction(a,b);
      const q=id=>this.root.getElementById(id);
      switch(a){
        case "oled13":this.saveLocal({oled13:!this.saved.oled13});break;
        case "wall13":this.saveLocal({wall13:!this.saved.wall13});break;
        case "layer13":this.saveLocal({overlay13:{...this.saved.overlay13,[b]:!this.saved.overlay13?.[b]}});break;
        case "file13":this.file12=this.files12[+b]?.id;this.click("tab:7");return true;
        case "inspect13":case "point13":{
          const c=this.files12[+b],r=a==="point13"?this.snap.contributors[+b]?.point:c?.passes?.at(-1);if(!r)break;
          if(a==="inspect13")this.caseId9=c.id;
          this.click("tab:0");this.layers[r[3]]=true;this.direction11=0;this.map.focus(r[1],r[2],11);
          if(a==="point13"){this.source14=this.sourceKey18(r);this.arrows10=true;this.hour6=Math.max(0,this.forecast.findIndex(h=>h.time===this.snap.contributors[+b].at))}
          else if(this.data.now-r[0]>=86400)this.message="Historical position · choose Replay case for older observations";
          break
        }
        case "print13":this.report13(this.files12[+b],!!q("private13")?.checked);return true;
        case "hour13":this.hour6=+b;this.click("tab:8");return true;
        case "slot13":this.hour6=+b;break;
        case "path13":this.alt11=+b;this.click("tab:0");this.arrows10=true;break;
        case "join13":{
          const el=q(b);if(el){el.value=el.value==="any"?"all":"any";this.diagram13()}return true
        }
        case "compare13":this.compare13(+b);return true;
        case "pair13":case "days13":case "known13":case "forecast13":case "passes13":{
          const c=this.investigation13,seq=c?.sequence||[];
          if(a==="passes13"&&seq.length<2){this.message="Two retained passes are required";break}
          const {saved,id}=this.membership13();
          if(a==="known13"&&(!saved||id&&!saved[id])){this.message="No captured membership for this interval";break}
          this.pairMode13=a;
          const times=a==="passes13"?seq.slice(-2).map(x=>Math.max(x.at,...(c.passes||[]).filter(r=>r[3]===x.sensor&&r[5]===x.platform&&r[0]>=x.at&&r[0]-x.at<=600).map(r=>r[0]))):[this.end,this.end-(a==="days13"?86400:0)];
          times.forEach((t,i)=>{this["date"+i]=new Date((t+7200)*1000).toISOString().slice(0,10)});
          this.columns8=[0,a==="pair13"?7:0];this.minutes7=times.map(t=>Math.floor((t+7200)%86400/60));
          this.sync=false;this.linked7=a!=="passes13";this.stop();this.render();
          this.root.getElementById("minute70")?.scrollIntoView({block:"center"});return true
        }
        default:return false
      }
      this.render();return true
   }
   render(){
      super.render();if(!this.data||this.mask11)return;
      const frame=this.root.querySelector(".frame");if(!frame)return;
      frame.classList.add("cc13");frame.classList.toggle("oled13",!!this.saved.oled13);
      frame.classList.toggle("wall13",!!this.saved.wall13&&this.tab===0&&!this.past&&!this.widget);
      if(this.root.getElementById("diagram13")){
         this.diagram13();frame.oninput=()=>this.diagram13();frame.onchange=()=>this.diagram13()
      }
   }
 }
}
