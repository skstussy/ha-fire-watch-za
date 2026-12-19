// Command Centre 9. Local evidence only. No phone or automation APIs.
export function command9(Base,{btn,esc,fmt,tm,stamp,title,polar}){
 const button=(a,name,on=false)=>btn(a,null,name,on?"primary":"ghost",esc(name));
 const panel=(heading,icon,html)=>`<section class="card pad report15">${title(heading,icon)}${html}</section>`;
 const grid=(head,rows)=>`<div class="table11"><table><thead><tr>${head.map(h=>"<th>"+h+"</th>").join("")}</tr></thead><tbody>${rows.map(r=>"<tr>"+r.map(v=>"<td>"+(v??"—")+"</td>").join("")+"</tr>").join("")}</tbody></table></div>`;
 const pin=r=>r.slice(0,4).join(),when=t=>t?stamp(t):"—",value=x=>x==null?"—":esc(String(x)),hour=t=>Math.floor(t/3600)*3600;
 const angle=(a,b)=>Math.abs((a-b+540)%360-180),day=d=>new Date(d*86400000).toISOString().slice(0,10);
 function align(v,d,b){
    return v==null?"Unknown":v<5?"Calm":d==null||b==null?"Unknown":angle(d,b)<=30?"Aligned":"Outside"
 }
 function forecastState(h,v,d,b){
    return !h||h.level==="unknown"||b==null?"Unknown":h.level==="conflict"?"Conflict":align(v,d,b)
 }
 function shift15(pair,start,limit){
    if(pair.length!==2)return null;
    const seq=pair.map(([,s])=>new Map(s.map(r=>[r[0],r[1]]))),hits=[null,null];
    for(let t=start;;t+=3600){
       if(seq.some(m=>!Number.isFinite(m.get(t))))return null;
       seq.forEach((m,i)=>{if(m.get(t)>=limit)hits[i]??=t});
       if(hits.every(x=>x!=null))return (hits[1]-hits[0])/3600
    }
 }
 function coverage(r){
   if(!r.calendar15)return "";
   return (r.paired15?`<p>Shared intervals · ${r.paired15.minutes} min · ${r.paired15.matches} matches · ${r.paired15.sufficient?"Coverage sufficient":"Ranking withheld"}</p>`:"")+`<p>${r.minutes} usable minutes of ${Math.floor(r.span15/60)} · ${r.daily==null?"Rate withheld · requires 24 usable hours and 90% coverage":"Daily rate uses observed time"}.</p>`+
    grid(["SAST","Coverage","Usable min","Unknown min","Matches","Quiet"],r.calendar15.map(([d,a,z,m,q])=>[day(d),`<meter min="0" max="${z||1}" value="${a}"></meter>`,Math.floor(a/60),Math.floor((z-a)/60),m,q]))
 }
 const detail=(o)=>Object.entries(o||{}).map(([k,v])=>`<span>${esc(k.replaceAll("_"," "))} <b>${value(Array.isArray(v)?v.join(", ")||"none":v)}</b></span>`).join("");
 const terrain=`<svg aria-hidden="true" class="ridge13" viewBox="0 0 1000 160" preserveAspectRatio="xMidYMid slice">
 <defs><radialGradient id="dawn15" cx=".575" cy=".69" r=".6"><stop stop-color="#fff3ae"/><stop offset=".21" stop-color="#f79858"/><stop offset=".45" stop-color="#bf5851"/><stop offset=".79" stop-color="#533c53"/><stop offset="1" stop-color="#192e44"/></radialGradient>
 <linearGradient id="cliff15" x2="0" y2="1"><stop stop-color="#29384b"/><stop offset="1" stop-color="#0c2031"/></linearGradient></defs>
 <path fill="url(#dawn15)" d="M0 0h1000v160H0z"/><g fill="#ffe2ab" fill-opacity=".34"><path d="M413 36l72 -5 24 3 74 3zm176 18 92-6 45 4 68 3zM311 66l89-4 112 4z"/></g>
 <g fill="none" stroke="#fff4da" stroke-opacity=".2">${[64,86,114,144].map(r=>`<circle cx="575" cy="98" r="${r}"/>`).join("")}</g><circle fill="#fff2bb" cx="575" cy="98" r="49"/>
 <path fill="#91474a" d="M252 74L359 38 421 78 456 70 573 114 679 57 696 61 751 24 839 74 918 18 1000 71V160H252"/>
 <path fill="#533347" d="M297 69L384 54 477 99 510 94 565 120 631 94 661 96 744 53 772 56 841 9 880 25 930 43 1000 11V160H297"/>
 <path fill="url(#cliff15)" d="M0 23L305 24 358 67 407 78 493 121 567 134 664 112 747 78 777 80 834 51 900 79 1000 29V160H0"/>
 <path fill="#0a1a29" d="M0 55L310 64 515 139 590 149 802 109 1000 65V160H0"/>
 <g fill="#0a1a29">${Array.from({length:90},(_,i)=>{const x=607+i*4.6,h=(7+i*11%18)*(i/95+.24);return `<path d="M${x} ${148-i*.95}l${-h*.27} 0 ${h*.27} -${h} ${h*.27} ${h}z"/>`}).join("")}</g>
 <path d="M646 35q6 -2 9 2q3 -6 10 -5m-33 -9q4 -1 7 2q2 -4 6 -4m25 3q5 -2 8 2q4 -4 9 -4" fill="none" stroke="#3e2935" stroke-width="1.7"/></svg>`;

 return class extends Base{
   coverage15(rows){return rows.map((r,i)=>'<h4>'+(i===rows.length-1?'Current':'Kept')+'</h4>'+coverage(r)).join('')}
   banner12(){
      const base=super.banner12().replace(/<svg[^>]*class="ridge13"[\s\S]*?<\/svg>/,terrain);
      const k=this.place.id,t=this.data.now;
      this.visits15??=new Map();
      if(!this.visits15.has(k)){
          this.visits15.set(k,this.saved.visit15?.[k]);
          if(!this.data.demo)try{localStorage.setItem(this.deckKey,JSON.stringify({...this.saved,visit15:{...this.saved.visit15,[k]:t}}))}catch{}
      }
      const seen=this.visits15.get(k),log=this.snap.changes14||[],first=seen&&seen<t?seen:t-86400;
      const fields=["Heat","Smoke support","Monitoring","Surface wind","Weather watch","Indoor threshold"];
      const changes=log.flatMap((r,j)=>j&&r[0]>first?fields.flatMap((label,i)=>r[i+1]!==log[j-1][i+1]?[[i,r[0],label+" · "+(r[i+1]??"unknown")]]:[]):[]);
      const severity={priority:5,elevated:4,review:3,supported:3,true:3,failed:3,conflict:2,unknown:1};
      const score=x=>severity[x[2].split(" · ")[1]]??0;
      const best=changes.sort((a,b)=>score(b)-score(a)||a[0]-b[0]||b[1]-a[1])[0],gaps=this.snap.failed||[];
      const label=best?"Peak · "+best[2]+" · "+tm(best[1])+" → Now · "+(log.at(-1)[best[0]+1]??"unknown"):log.length?"Last status · "+stamp(log.at(-1)[0]):"Awaiting status history";
      return base.replace('<div class="situation14','<div class="overview15"><div class="situation14')+`<div class="visit15"><button data-do="jump15:${best?.[1]||log.at(-1)?.[0]||t}"><b>${seen&&first>=t-86400?"Since last visit":"Recorded · 24 h"}</b><span>${esc(label)} ↗</span></button>${gaps.length?button("route14:4","▲ Check "+gaps.join(", ")):""}<div>${button("size15","Aa · "+(["Standard","Large","XL"][this.saved.size15||0]))}</div></div></div>`
   }
   get events15(){
      const history=this.entries.map(e=>({...e,inputs:e.evidence||{},stage:Object.keys(e.events||{}).join(" + "),result:e.status,mode:"Journal"}));
      return [...[...(this.desk.inspect15||[])].reverse(),...history].sort((a,b)=>b.time-a.time).slice(0,60)
   }
   report15(r){
      if(!r)return "<p>No recorded decisions for this property.</p>";
      const record=r.id?r:this.entries.find(e=>e.time===r.time&&e.stages14?.some(v=>v[1].includes(r.stage)));
      const matched=this.desk.trace14||[],cid=r.case||record?.case,inputs=r.id?Object.fromEntries(Object.entries(r.inputs).filter(([,v])=>typeof v!=="object")):r.inputs;
      const devices=new Map(r.routes||[]);
      const records=r.id?[r]:this.entries.filter(e=>e.time===r.time&&e.stages14?.some(v=>v[1].includes(r.stage)));
      for(const e of records){
         for(const [,id,reason] of e.decisions||[])if(id&&r.id)devices.set(id,reason);
         for(const [id] of [...(e.attempts||[]),...(e.stages14||[])])if(!devices.has(id))devices.set(id,"selected")
      }
      return `<div class="decision15"><small>${when(r.time)} SAST · ${value(r.mode)} · ${value(cid||"No case")}</small><h3>${value(r.stage)} · ${value(r.result)}</h3>
      <div class="facts15">${detail(r.evidence?.rules||{"radius km":r.radius,"PM2.5 limit":r.threshold,"cooldown min":r.cooldown,"quiet SAST":r.start+" – "+r.end})}${detail(inputs)}</div>
      ${r.tree?`<details><summary>Evaluated rule and other sites</summary><pre>${esc(JSON.stringify([r.tree,r.sites],null,2))}</pre></details>`:""}
      ${devices.size?grid(["Device","Live policy","Routing","HA service","Acknowledged"],Array.from(devices,([id,policy])=>{
          const trace=matched.find(x=>x[0]===r.time&&x[1]===r.stage&&x[3].startsWith("#"+id+" "));
          const record=records.find(e=>r.id||e.stages14?.some(v=>v[0]===id&&v[1].includes(r.stage)));
          const stages=record?.stages14?.find(v=>v[0]===id)?.[1],attempts=record?.attempts?.filter(v=>v[0]===id)||[];
          const sent=r.id||stages?.includes(r.stage)&&r.mode==="live";
          return ["#"+id,value(policy),r.mode==="shadow"?"Simulation only":value([trace?.[3],stages?.join(" + "),sent?record?.status:"filtered"].filter(Boolean).join(" · ")),sent?attempts.map(x=>x[1]?"Accepted":"Failed").join(" → ")||"—":"—",sent?when(record?.ack11?.[id]):"—"]
      })):"<p>No recipient selected.</p>"}
      <small>Device numbers at evaluation time · HA acceptance does not establish phone receipt. Shadow rows show hypothetical live policy.</small>
      <div class="tools9">${button("replay15","Replay decision",true)}</div></div>`
   }
   test12(){
      const prior=super.test12();if(!this.admin)return prior;
      const events=this.events15,versions=this.desk.versions15||[],r=events.find(x=>this.event15===JSON.stringify([x.id,x.time,x.stage]))||events[0];
      const summary=`<div class="tools9">${button("drill15","Run silent drill",true)}<small>Isolated simulation · zero messages and HA events</small></div><div id="drill15"></div>
      <div class="track15">${events.map((x,i)=>button("inspect15:"+i,stamp(x.time)+" · "+x.stage+" · "+x.result,r===x)).join("")}</div>${this.report15(r)}`;
      const revisions=versions.length?grid(["Saved","Rule","Compare","Restore"],versions.map(([t,rule,id,parent],i)=>[t?stamp(t):"Before upgrade",`<details><summary>v${id??i+1}${parent?" · from v"+parent:""}</summary><pre>${esc(JSON.stringify(rule,null,2))}</pre></details>`,button("left15:"+i,"Keep A")+" "+button("right15:"+i,"Load B"),button("restore15:"+i,"Restore to shadow")])):"<p>Save a rule to retain up to eight revisions.</p>";
      return panel("Decision inspector","bell",summary)+prior+panel("Saved rule comparison","clock",`<p>Keep A then load B to backtest both against the same history. Restoring replaces the custom rule and clears its live routes.</p>${revisions}`)
   }
   scope15(action){
      return JSON.stringify([this._hass?.user?.id,this.admin,this.place.id,action==="result14"?[this.tree14,this.base14,this.desk.tree14]:null])
   }
   begin15(action){
      this.reports15??=new Map();
      const scope=this.scope15(action),entry={scope,html:"Checking…"};
      this.reports15.set(action,entry);this.show15();
      return (html)=>{
        if(this.reports15.get(action)!==entry||scope!==this.scope15(action))return;
        entry.html="<small>Checked · "+stamp(Math.floor(Date.now()/1000))+"</small>"+html;
        this.show15()
      }
   }
   show15(){
      for(const [action,entry] of this.reports15||[]){
         const node=this.root.getElementById(action);
         if(!this.admin||entry.scope!==this.scope15(action)){
            this.reports15.delete(action);if(node)node.textContent="";continue
         }
         if(node)node.innerHTML=entry.html
      }
   }
   async run15(action){
      const out=this.root.getElementById(action);
      if(!out)return;
      if(this.data.demo){out.textContent="Requires Home Assistant · demo is read only";return}
      const finish=this.begin15(action);
      try{
        const data=await this._hass.callWS({type:"ha_fire_watch_za/dashboard",action,place:this.place.id});
        if(action==="drill15"){
           finish(grid(["Fixture","Transitions","Simulated queue"],data.map(x=>[value(x.name)+(x.lag?" · "+x.lag+" min delay":""),x.rows.map(r=>value(r.stage)+" · "+value(r.result)+" "+r.routes.map(([i,p])=>"#"+i+" "+value(p)).join(", ")).join("<br>"),x.queue]))+"<small>No messages sent. No automation events fired.</small>");
        }else{
           finish(`<p>${data.bytes==null?"Disk use unavailable":data.bytes.toLocaleString()+" bytes on disk"} · manifest, primary and mirror files</p>`+
           grid(["UTC partition","Primary","Mirror","Next load"],data.parts.map(([d,a,b])=>[day(+d),a?"Verified":"Damaged",b==null?"Absent":b?"Verified":"Damaged",a?"No repair":b?"Restore this day":"Unknown · gap"]))+
           grid(["Recovery","UTC day","Result"],data.recovered.map(([t,d,v])=>[stamp(t),day(+d),value(v)])))
        }
      }catch{finish("Check failed · verify permissions and connection")}
   }
   joint12(){
      const sources=this.snap.contributors||[],src=this.source14?sources.find(x=>this.sourceKey18(x.point)===this.source14):sources[0];
      const b=src?polar(this.place.location,src.point)[1]:null,slots=this.forecast,h=slots[this.h14??this.hour6??0];
      const heights=[10,80,180].map((z,j)=>{
         const [v,d]=h?.levels?.[j]||[],state=forecastState(h,v,d,b);
         return `<div><small>${z} m · from</small><strong>${fmt(d,"°")} ${d==null||v<5?"":`<i style="transform:rotate(${d+180}deg)">↑</i>`}</strong>${fmt(v," km/h")} · ${state}</div>`
      });
      const dirs=(h?.levels||[]).filter(([v,d])=>v>=5&&d!=null).map(row=>row[1]);
      const disagreement=dirs.some(d=>dirs.some(a=>angle(a,d)>60));
      const now=hour(this.data.now),history=new Map(this.frames.map(r=>[hour(r[0]),r]));
      const columns=Array.from({length:18},(_,i)=>{
         const t=now+(i-9)*3600,f=history.get(t),a=slots.find(x=>x.time===t),obs=t<now;
         const [v,d]=obs?[f?.[1],f?.[2]]:a?.levels?.[0]||[];
         const state=obs?(!src||!f||f[0]<(src.point[7]??src.point[0])?"Unknown":align(v,d,b)):forecastState(a,v,d,b);
         const pm=obs?f?.[3]:a?.pm;
         return `<button class="${obs?"before15":"next15"}" data-do="${obs?"jump15:"+t:"forecast14:"+slots.indexOf(a)}" ${!obs&&!a?"disabled":""}><small>${tm(t)}</small><b class="status15" title="${state}">${({Aligned:"◆",Calm:"≈",Outside:"○",Conflict:"!",Unknown:"?"})[state]}</b><span style="--pm15:${Math.min(100,(pm||0)*2)}%">${fmt(pm,"",0)}</span><span>${obs?fmt(f?.[4],"",0):"·"}</span><span>${obs?fmt(f?.[5],"",0):"·"}</span></button>`
      });
      return panel("Smoke watch · SAST","wind",`${this.source14&&!src?"<p>Selected source unavailable · select another observation</p>":""}<div class="track15">${sources.map((x,j)=>button("source15:"+j,x.point[3]+" · "+tm(x.point[0])+" · "+fmt(polar(this.place.location,x.point)[0]," km",1),src===x)).join("")||"No selected heat source · alignment unknown"}</div>
      <p>Archived readings and model values → forecast · ◆ aligned &nbsp; ○ outside &nbsp; ≈ calm &nbsp; ! conflict &nbsp; ? unknown</p>
      <div class="axis15"><div><small>SAST</small><span>Wind</span><span>Regional</span><span>Outdoor</span><span>Indoor</span></div>${columns.join("")}</div>
      <p>PM2.5 in µg/m³ · gaps shown as — · wind geometry alone cannot verify smoke.</p>
      <h3>${when(h?.time)} · ${disagreement?"▲ Heights disagree":dirs.length<3?"◇ Incomplete or calm":"● Within 60°"}</h3><div class="levels15">${heights.join("")}</div>`)+this.revisions15()+super.joint12()
   }
   revisions15(){
      const target=hour(this.end),past=this.frames.filter(f=>f[22]?.capture?.forecast?.length&&f[0]<=this.end);
      const selected=past.filter(f=>f[22].capture.forecast.some(x=>x[0]===target));
      const results=selected.map(f=>[f[0],f[22].capture.forecast]);
      if(!this.past&&this.forecast.length)results.push([this.data.now,this.forecast.map(x=>[x.time,x.pm,x.levels?.[0]?.[0],x.levels?.[0]?.[1]])]);
      const i=Math.min(this.rev15??Math.max(0,results.length-1),results.length-1);
      const pair=results.slice(Math.max(0,i-1),i+1),shift=shift15(pair,target,this.place.threshold);
      const samples=new Map(this.frames.map(f=>[hour(f[0]),f]));
      return panel("Forecast revision playback","clock",`<div class="track15">${results.map(([t],j)=>button("revision15:"+j,stamp(t)+(t>target?" · in-hour update":" · prior capture"),j===i)).join("")||"No captures for this hour"}</div><p>First regional threshold shift · ${shift==null?"Unknown":shift+" h"} · compares saved forecasts, no smoke arrival prediction.</p>`+
         grid(["Valid SAST","Earlier PM","Selected PM","Wind from","Later outdoor","Later indoor"],Array.from({length:8},(_,j)=>{
          const t=target+j*3600,seq=pair.map(([,v])=>v.find(x=>x[0]===t)),f=samples.get(t),later=f&&f[0]>pair.at(-1)?.[0];
          return [stamp(t),seq.length>1?fmt(seq[0]?.[1],"",1):"—",fmt(seq.at(-1)?.[1],"",1),fmt(seq.at(-1)?.[3],"°"),later?fmt(f[4],"",1):"—",later?fmt(f[5],"",1):"—"]
         })))
   }
   air12(){
      const inputs=this.data.sensors15?.[this.place.id]||{},rooms=this.snap.rooms14||[];
      return panel("Sensor readiness","home",grid(["Particles","State","Reported","µg/m³"],Object.entries(inputs).map(([k,[state,t,v]])=>[esc(({pm10_out:"Outdoor PM10",pm10_in:"Indoor PM10",local_pm:"Outdoor PM2.5",indoor_pm:"Indoor PM2.5"})[k]||k),value(state),when(t),fmt(v,"",1)]))+`<p>Reports must be at most 30 minutes old with supported mass units. <a href="/config/integrations/integration/ha_fire_watch_za">Open integration settings</a> → Configure → edit the property sensors.</p>`+
       (rooms.length?grid(["Room","Samples","Covered min","High min","Return below limit","Equipment at return"],rooms.map(r=>[value(r.key),r.n,r.cover15,r.minutes,when(r.return15),r.context15?.map((v,i)=>["Opening","HVAC","Purifier"][i]+" "+(v==null?"?":v?"on":"off")).join(" · ")])):"No retained room samples."))+super.air12()
   }
   matrix11(){
      const groups=new Map();
      for(const [p] of this.choices11){
        for(const c of Object.values(this.data.desks?.[p.id]?.cases||{}))for(const r of c.passes||[]){
          if(this.data.now-r[0]>21600||r[0]>this.data.now)continue;
          const k=pin(r);if(!groups.has(k))groups.set(k,new Map());groups.get(k).set(p.id,[p,r])
        }
      }
      const common=[...groups.values()].filter(g=>g.size>1).sort((a,b)=>b.values().next().value[1][0]-a.values().next().value[1][0]).slice(0,24);
      const g=common[this.shared15||0]||common[0];
      return (g?panel("Same observation · different sites","pin",`<div class="track15">${common.map((x,i)=>{const r=x.values().next().value[1];return button("shared15:"+i,r[3]+" · "+stamp(r[0])+" · "+(i+1),g===x)}).join("")}</div>`+
       grid(["Site","Distance","Acquired","Received","Wind · now","Source"],[...g.values()].map(([p,r])=>{
          const s=this.data.snap[p.id]||{},[km,b]=polar(p.location,r);
          return [button("timeline14:"+p.id,p.name),fmt(km," km",1),when(r[0]),when(r[7]),s.wind_complete===false||s.wind_now==="unknown"?"Unknown":s.wind_now==="conflict"?"Conflict":align(s.wind,s.direction,b),value(r[4])+" · "+(s.failed?.includes(r[3])?"Degraded":value(s.monitor_health))]
       }))):"")+super.matrix11()
   }
   health5(){
      const calendar=this.data.calendar15||{},days=Object.keys(calendar).sort((a,b)=>b-a),d=days.includes(this.date15)?this.date15:days[0];
      const times=grid(["Feed","Requests","Succeeded","Usable checks","Newest heat","Received","Last usable","Requested","Succeeded at"],Object.entries(calendar[d]||{}).map(([k,[n,s,v,a,b,c,req,ok]])=>[esc(k),n,s,v,when(a),when(b),when(req||s===v?c:null),when(req),when(ok??c)]));
      return super.health5()+panel("Provider delay calendar","clock",`<div class="track15">${days.map(x=>button("date15:"+x,day(+x),x===d)).join("")||"Awaiting checks"}</div>${times}<small>SAST · request success is separate from feed validity. Missing heat timestamps can reflect empty results.</small>`)+
       (this.admin?panel("Archive recovery preview","clock",`<p>Checks both copies against the manifest. No changes are made. Known gaps · ${(this.data.gaps||[]).map(d=>day(+d)).join(", ")||"none"}</p>${button("archive15","Verify archive",true)}<div id="archive15"></div>`):"")
   }
   comparison15(){
      const t=this.end,f=this.archived,c=f?.[22]?.capture,r=this.selected15;
      const later=this.receipts16();
      const forecast=c?.forecast?.find(x=>x[0]===hour(t)+3600);
      const updates=this.frames.filter(x=>x[0]>t&&x[0]<=hour(t)+7200),revision=updates.filter(x=>x[0]<=hour(t)+3600).flatMap(x=>x[22]?.capture?.forecast||[]).find(x=>x[0]===hour(t)+3600);
      const local=updates.find(x=>hour(x[0])===hour(t)+3600&&x[4]!=null);
      const missing=this.data.truncated||this.data.gaps?.some(d=>+d>=Math.floor((t-21600)/86400)&&+d<=Math.floor(t/86400))||!c||c.partial||this.only9&&!c.members?.[this.replayId9]||t-f[0]>3600||f[0]>t;
      return `<p>${r?"Evaluated "+stamp(r.time)+" · "+value(r.stage)+" · "+value(r.case||"No case"):"Cursor "+stamp(t)} · ${missing?"Capture incomplete · unknown":when(f[0])+" capture"} · ${later.length} later receipts in retained data</p>
      ${r?`<div class="facts15">${detail(r.inputs&&Object.fromEntries(Object.entries(r.inputs).filter(([,v])=>v===null||typeof v!=="object")))}</div>`:""}
      ${grid(["Next hour","Captured regional PM","Later regional revision","Later outdoor PM"],[[stamp(hour(t)+3600),missing?"Unknown":fmt(forecast?.[1],"",1),fmt(revision?.[1],"",1),fmt(local?.[4],"",1)]])}
      ${later.length?`<details><summary>Later satellite receipts</summary>${grid(["Feed","Acquisition","Received"],later.slice(0,24).map(x=>[value(x[3]),when(x[0]),when(x[7])]))}</details>`:""}`
   }
   studio12(){return super.studio12()+panel("Known then · known now","clock",`<div id="evidence15">${this.past?this.comparison15():"Select a replay time"}</div>`)+this.revisions15()}
   playAt(t){
      super.playAt(t);
      const e=this.root.getElementById("evidence15");if(e&&this.past)e.innerHTML=this.comparison15()
   }
   mapView(){
      const files=this.files12,point=Array.isArray(this.selected)?this.selected:null;
      const c=point?files.find(x=>x.passes?.some(r=>pin(r)===pin(point))):files.find(x=>x.id===(this.replayId9||this.caseId9))||files[0],r=point||c?.passes?.find(x=>x[0]<=this.end);
      const age=r&&r[0]<=this.end?Math.floor((this.end-r[0])/60)+" min":"Unknown";
      const drawer=`<div class="drawer15">${button("drawer15",this.open15?"Close":"Inspect",this.open15)}${button("jump15:"+this.end,"Timeline")}${button("drawerLive15","Live",this.past)}
        ${this.open15?`<div>Heat · ${value(c?.id||"No case")} · age ${age} · ${value(r?.[3]||"Unknown")} ${c?button("case15:"+files.indexOf(c),"Case details"):""}</div>`:""}</div>`;
      return super.mapView()+drawer
   }
   viewAction(a,b){
      if(["live","visit","tab"].includes(a)){this.selected15=null;this.rev15=null;this.open15=false}
      if(!a.endsWith("15"))return super.viewAction(a,b);
      switch(a){
        case "source15":this.source14=this.sourceKey18(this.snap.contributors[+b].point);break;
        case "date15":this.date15=b;break;
        case "revision15":this.rev15=+b;break;
        case "shared15":this.shared15=+b;break;
        case "size15":this.saveLocal({size15:((this.saved.size15||0)+1)%3});break;
        case "case15":this.caseId9=this.files12[+b]?.id;this.click("tab:7");return true;
        case "drawerLive15":this.click("live");return true;
        case "drawer15":this.open15=!this.open15;break;
        case "drill15":case "archive15":this.run15(a);return true;
        case "inspect15":{const x=this.events15[+b];this.event15=JSON.stringify([x.id,x.time,x.stage]);break}
        case "left15":this.message="Kept A · revision "+(this.desk.versions15[+b][2]??+b+1);this.base14=structuredClone(this.desk.versions15[+b][1]);break;
        case "right15":this.treeDraft14=structuredClone(this.desk.versions15[+b][1]);this.render();this.tests14();this.root.getElementById("result14")?.scrollIntoView({block:"center"});return true;
        case "restore15":{
          if(this.data.demo)return true;
          const tree=structuredClone(this.desk.versions15[+b][1]);
          this.treeDraft14=tree;this.read("desk",{op:"tree14",tree,parent:this.desk.versions15[+b][2]});return true
        }
        case "jump15":case "replay15":{
          const r=a==="replay15"?(this.events15.find(x=>this.event15===JSON.stringify([x.id,x.time,x.stage]))||this.events15[0]):null;
          const at=r?.time??+b;
          if(at<this.data.now-this.retention*86400){this.message="Outside retained history";break}
          this.click("tab:1");this.stop();this.span=this.retention*24;this.cursor=at;this.selected15=r;
          this.received=!!r;this.four14=!!r;this.replayId9=r?.case||null;this.only9=null;
          const c=r?.case&&this.desk.cases?.[r.case];
          if(c?.passes?.length){
             this.only9=new Set(c.passes.map(pin));
             const x=c.passes.find(v=>v[0]<=at&&v[7]<=at);if(x){this.layers[x[3]]=true;this.map.focus(x[1],x[2],10)}
          }
          this.render();this.root.querySelector(r?"#four14":".map")?.scrollIntoView({block:"center"});return true
        }
        default:return false
      }
      this.render();return true
   }
   render(){
      super.render();this.show15();
      const frame=this.root.querySelector(".frame");if(!frame||this.mask11)return;
      frame.dataset.size15=this.saved.size15||0;
      const drawer=frame.querySelector(".drawer15"),map=frame.querySelector(".map");
      if(drawer&&map)map.appendChild(drawer)
   }
 }
}
