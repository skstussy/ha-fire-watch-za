// Shared displays use a separate, count-only endpoint. Replay never drives live alarms.
export function command11(Base,{btn,esc,fmt,tm,stamp,direction,polar,styles}){
 const H=3600, hour=t=>Math.floor(t/H)*H, time=t=>t?stamp(t):"—";
 const button=(id,text,on=false)=>btn(id,null,text,on?"primary":"ghost",esc(text));
 const section=(k,name,body)=>`<section class="card pad panel17"><div class="kicker17">${esc(k)}</div><h3>${esc(name)}</h3>${body}</section>`;
 const empty=text=>`<p class="empty17">${esc(text)}</p>`;
 const bands=rows=>`<div class="bands17">${rows.map(([a,b])=>`<span><small>${esc(a)}</small><b>${esc(String(b))}</b></span>`).join("")}</div>`;
 const arc=(a,b)=>Math.abs((a-b+540)%360-180);
 const key=r=>r.slice(0,4).join()+(r[5]!=null?","+r[5]:"");
 const seen=(r,t)=>Number.isFinite(r[7])&&r[7]<=t&&r[0]<=t;
 const status=(h,b)=>{
   if(!h||["unknown","conflict"].includes(h[4])||!h[4]||h[2]==null||h[3]==null||h[2]<5)return null;
   return h[4]!=="outside"&&arc(h[3],b)<=30
 };
 function window17(hours,start,n,b){
    const by=new Map(hours.map(h=>[h[0],h]));
    let longest=0,run=0,from=null,missing=0;
    const cells=Array.from({length:n},(_,i)=>{
       const t=start+i*H,value=status(by.get(t),b);
       if(value==null)missing++;
       run=value?run+1:0;
       if(run>longest){longest=run;from=t-(run-1)*H}
       return value
    });
    return {cells,from,longest,missing}
 }
 const sourceRows=s=>s.map(h=>[h.time,h.pm,h.levels?.[0]?.[0],h.levels?.[0]?.[1],h.level]);
 const line=r=>`<div class="run17" role="img" aria-label="${r.longest} consecutive hours aligned, ${r.missing} unknown">${r.cells.map(v=>`<i data-v="${v}">${v==null?"?":v?"◆":"·"}</i>`).join("")}</div>`;
 const maskRows=(rows,mask)=>rows.map((r,i)=>{
   const quality=mask?.[i];
   if(quality==="none")return [...r.slice(0,4),"outside"];
   return [...r.slice(0,4),quality??r[4]]
 });
 const label=(d,af)=>({gas:"Gas",smoke:af?"Rook":"Smoke",carbon_monoxide:"CO"})[d.kind];
 return class extends Base{
   setConfig(cfg){
     const changed=!!cfg.shared17!==!!this.config?.shared17;
     if(changed){
        this.sharedGeneration17=(this.sharedGeneration17||0)+1;
        this.counts17=null;this.lastSeen16?.clear();this.data=null;this.cache17=null;this.memo16=null;this.close17();
        this.root.replaceChildren();this.stop()
     }
     super.setConfig(cfg);
     if(changed&&this.isConnected)this.read()
   }
   set hass(h){
      if(this._hass&&(this._hass.user?.id!==h.user?.id||this._hass.user?.is_admin!==h.user?.is_admin)){
        this.close17();this.lastSeen16?.clear();this.counts17=null;this.sharedGeneration17=(this.sharedGeneration17||0)+1;
        this.data=null;this.cache17=null;this.memo16=null;this.root.replaceChildren()
      }
      super.hass=h;
      if(this.config?.shared17&&(h.connected===false||h.connection?.connected===false)){
         this.counts17=null;this.render()
      }
   }
   connectedCallback(){
      super.connectedCallback();
      this.wake17=()=>{if(this.config?.shared17&&!document.hidden){this.render();this.read()}};
      document.addEventListener("visibilitychange",this.wake17)
   }
   async read(...args){
      if(!this.config?.shared17)return super.read(...args);
      if(!this._hass||this.loading17||!this.isConnected)return;
      if(this.checked17&&Date.now()-this.checked17<50000&&this.counts17)return;
      const generation=this.sharedGeneration17;
      this.loading17=true;
      let timer;
      try{
        const counts=await Promise.race([this._hass.callWS({type:"ha_fire_watch_za/dashboard",action:"shared17"}),
          new Promise((_,reject)=>{timer=setTimeout(reject,12000)})]);
        if(generation===this.sharedGeneration17&&this._hass.connected!==false&&this._hass.connection?.connected!==false){
          this.checked17=Date.now();this.counts17=counts;clearTimeout(this.expire17);this.expire17=setTimeout(()=>{if(this.config?.shared17&&this.isConnected)this.render()},120050)
        }
      }catch{if(generation===this.sharedGeneration17)this.counts17=null}
      finally{clearTimeout(timer);this.loading17=false;if(this.config.shared17)this.render()}
   }
   get archived(){
      if(this.data.gaps?.some(d=>+d===Math.floor(this.end/86400)))return undefined;
      return super.archived
   }
   showRow6(r){
      return (!this.past||!this.original17||seen(r,this.end))&&super.showRow6(r)
   }
   close17(){this.group17=null;this.result17=null;this.panel17=null;this.request17=(this.request17||0)+1}
   disconnectedCallback(){clearTimeout(this.expire17);document.removeEventListener("visibilitychange",this.wake17);this.close17();this.sharedGeneration17=(this.sharedGeneration17||0)+1;super.disconnectedCallback()}
   get marks17(){return this.data.reviewed17?.[this.place.id]||[]}
   get notices17(){return this.data.notices17?.[this.place.id]||[]}
   get points17(){
      const ref=this.cache17;
      if(ref?.rows===this.data.rows&&ref.place===this.place&&ref.radius===this.place.radius)return ref.points;
      const points=this.data.rows.filter(r=>Math.abs(this.place.location.latitude-r[1])<=this.place.radius/109&&polar(this.place.location,r)[0]<=this.place.radius);
      this.cache17={rows:this.data.rows,place:this.place,radius:this.place.radius,points};
      return points
   }
   get receipts18(){
      const late=this.data.receipts18||[];
      return late.length?this.points17.concat(late.filter(r=>polar(this.place.location,r)[0]<=this.place.radius)):this.points17
   }
   get events17(){
      const events=[];
      this.alarms16.forEach((d,i)=>(d.history||[]).forEach(([at,state,name],j)=>{
        if(state!=="restart")events.push(["alarm",at,d.edges17?.[j]||d.entity+"-"+j,(name||d.room)+" · "+label(d,this.isAf)+" · "+state])
      }));
      this.receipts18.forEach(r=>{if(r[7])events.push(["heat",r[7],key(r),r[3]+" · observed "+stamp(r[0])])});
      this.notices17.forEach((r,i)=>events.push(["official",r.time,r.id??i,r.title+" · "+r.status,r.url]));
      let previous=null;
      for(const f of this.frames){
         const capture=f[22]?.capture;
         if(!capture?.forecast?.length)continue;
         const weather=!previous||capture.forecast.some(r=>{const old=previous.get(r[0]);return old&&old.slice(1,4).join()!==r.slice(1,4).join()});
         const changed=weather||capture.forecast.some(r=>{
            const old=previous.get(r[0]);return old&&old.slice(1).join()!==r.slice(1).join()
         });
         if(changed)events.push(["forecast",f[0],0,(weather?"Forecast snapshot · ":"Evidence changed · ")+(f[22].priority||"unknown")]);
         previous=new Map(capture.forecast.map(r=>[r[0],r]))
      }
      return events.filter(r=>r[1]<=this.data.now&&r[1]>=this.data.now-this.retention*86400).sort((a,b)=>b[1]-a[1])
   }
   evidence17(){
      const t=this.end,f=this.frames.findLast(x=>x[0]<=t),valid=this.past&&f&&t-f[0]<H&&!this.data.gaps?.some(d=>+d===Math.floor(t/86400));
      const later=this.original17?[]:this.receipts16(),obs=this.near?.filter(r=>seen(r,t))||[];
      const r=later[0]||obs[0],af=this.isAf;
      const notices=this.admin&&!this.mask11?this.notices17.filter(v=>!this.original17||v.time<=t).at(-1):null;
      const [speed,angle]=this.selectedWind;
      const group=this.group17?.time===t&&this.group17.place===this.place.id&&this.admin&&!this.mask11?this.group17.rows:[];
      const mode=this.original17?(af?"Destyds bekend":"Known then"):(af?"Latere bewyse":"Later evidence");
      return `<div class="evidence17"><div class="kicker17">${af?"OPNAME":"RECORDED"} · ${time(t)}</div>
        ${bands([["Wind · "+[10,80,180][this.height6||0]+" m",valid&&this.past?fmt(speed," km/h",1):"—"],["From",valid&&this.past?fmt(angle,"°"):"—"],["PM2.5",valid?fmt(f[3]," µg/m³",1):"—"]])}
        <small>${valid?"Capture · "+time(f[0]):"Archive gap · no matching capture"} · ${this.original17?"Later reports hidden":later.length+" later receipts within 6 h"}</small>
        ${group.length>1?`<details><summary>${group.length} changes here</summary>${group.map((x,i)=>button("focus17:"+i,x[3])).join("")}</details>`:""}
        ${r?`<p>${esc(r[3])} · ${later.length?"Later receipt":"Received by cursor"}<br>Observed ${time(r[0])} · received ${time(r[7])}</p>`:""}
        ${notices?`<p class="private17">Citation · ${notices.time>t?"recorded later · ":""}${time(notices.time)} · ${esc(notices.title)} · ${esc(notices.status)}</p>`:""}
        <div class="controls17">${button("before17",af?"‹ Vorige":"‹ Previous")}${button("mode17",mode,!!this.original17)}${button("after17",af?"Volgende ›":"Next ›")}</div>
        </div>`
   }
   lanes16(){
      return `<div class="panel17">${this.evidence17()}</div>`+super.lanes16()
   }
   wind17(){
      const n=this.hours17||6,base=hour(this.data.now),hours=sourceRows(this.forecast);
      const rows=(this.snap.contributors||[]).map((s,i)=>{
        const [km,b]=polar(this.place.location,s.point);
        const current=maskRows(hours,s.mask17),w=window17(current,base,n,b);
        let old=null,common=0;
        const prior=this.frames.filter(f=>f[0]>=(s.point[7]||s.point[0])&&f[0]<this.data.now&&f[22]?.capture?.forecast?.length).reverse().find(f=>{
          const c=f[22].capture,mask=c.masks17?.find(([p])=>key(p)===key(s.point))?.[1];
          const past=maskRows(c.forecast,mask).filter(r=>r[0]>=base&&r[0]<base+n*H&&status(r,b)!=null&&current.some(h=>h[0]===r[0]&&status(h,b)!=null));
          if(!past.some(r=>current.some(h=>h[0]===r[0]&&(h[2]!==r[2]||h[3]!==r[3]||h[4]!==r[4]||this.place.require_pm&&h[1]!==r[1]))))return false;
          common=past.length;old=window17(past,base,n,b);return true
        });
        return {km,w,i,s,old,prior,common}
      }).sort((a,b)=>b.w.longest-a.w.longest||a.w.missing-b.w.missing||a.km-b.km||b.s.point[0]-a.s.point[0]);
      const tools=`<div class="controls17">${[6,24].map(k=>button("hours17:"+k,k+" h",k===n)).join("")}</div>`;
      return section("WIND  /  "+esc(this.place.name),this.isAf?"Windvensters":"Ranked wind windows",tools+rows.map(({km,w,i,s,old,prior,common})=>`
       <article class="source17">${button("source15:"+i,s.point[3]+" · "+fmt(km," km",1),this.source14===key(s.point))}
       <strong>${w.longest?w.longest+" h from "+tm(w.from):"No supported window"}</strong>
       ${line(w)}<small>Age ${Math.floor((this.data.now-s.point[0])/60)} min · ${w.missing} unavailable · ${esc(s.level)}</small>
       <p>${old?"Earlier wind · "+stamp(prior[0])+" · "+common+" common hours · "+(old.longest?old.longest+" h from "+time(old.from):"No alignment")+" · "+old.missing+" unknown":"No different wind with usable overlap"}</p></article>`).join("")+
       (!rows.length?empty("No recent qualifying source for this location."):"")+
       "<small>◆ aligned · dot outside · ? unavailable, calm or conflicting. Ordered by longest run, coverage, distance and age. Open-Meteo capture times are local receipts. Model issue times unavailable. Alignment does not confirm smoke.</small>")
   }
   station17(){
      const scores=[],used=new Set();let gaps=0;
      const latest=this.frames.filter(f=>f[0]<=this.end);
      for(const f of latest){
         const t=hour(f[0]),d=f[7]?.direction,v=f[7]?.wind;
         if(used.has(t))continue;
         used.add(t);
         const issued=latest.find(a=>a[0]<t&&a[0]>=t-24*H&&a[22]?.capture?.forecast?.some(r=>r[0]===t&&status(r,0)!=null));
         if(!issued||!(v?.[1]>=5)||d?.[1]==null||hour(d[0])!==t||hour(v[0])!==t){gaps++;continue}
         const h=issued[22].capture.forecast.find(r=>r[0]===t);
         scores.push(arc(h[3],d[1]))
      }
      return section("STATION  /  WIND","Forecast and measured direction",bands([["Matched",scores.length],["Gaps",gaps],["Mean error",scores.length?Math.round(scores.reduce((a,b)=>a+b,0)/scores.length)+"°":"—"]])+
        "<small>First eligible prediction in the preceding day compared with a measured wind in the target hour. Both speeds must reach 5 km/h. No conclusion about smoke.</small>")
   }
   joint12(){return super.joint12()+this.wind17()+this.station17()}
   coverage17(){
      const days=Array.from({length:7},(_,i)=>{const d=Math.floor((this.data.now+7200)/86400)-6+i;return [d,this.data.calendar15?.[d]||{}]});
      const layers=["N20","N21","MODIS","weather","air"];
      return section("COVERAGE  /  SAST",this.isAf?"Sewe dae":"Seven days of source coverage",
       layers.map(k=>{
          const h=this.data.health?.[k]||{};
          return `<article class="source17"><b>${esc(k)}</b><small>${h.failed?"Delayed or unavailable":h.ok?"Last successful check":"No check"} · ${time(h.ok)}</small>
          <div class="run17 days17">${days.map(([day,data])=>{
             const a=data[k],state=!a?null:a[2]===a[0]&&a[0]>0;
             return `<i data-v="${state}" title="Usable polls / attempts · ${time(a?.[5])}">${new Date(+day*86400000).getUTCDate()}<br>${a?a[2]+"/"+a[0]:"—"}</i>`
          }).join("")}</div></article>`
       }).join("")+"<small>Day of month · usable checks / attempts across this installation. No observation is different from a successful check with no detections. Neither establishes resolution.</small>")
   }
   records17(){
      const a=this.alarms16;
      return section("LOCAL  /  "+a.length,this.isAf?"Verklikkers":"Room plan and maintenance",
       `<div class="controls17">${button("plan17",this.plan17?"List":"Group by room",this.plan17)}${button("preview17","Preview routes")}${button("exercise17","Rehearse 3 alarms")}</div>
       <div class="suite17">${[...new Set(a.map((d,i)=>this.plan17?d.room:i))].map(k=>`<div>
        ${this.plan17?`<h3>${esc(k)}</h3>`:""}
        ${a.map((d,i)=>{
           if((this.plan17?d.room:i)!==k)return "";
           const start=d.startup,last=d.breaks?.at(-1);
           return `<article class="device17">${button("native17:"+i,d.room+" · "+label(d,this.isAf))}
             <p>${esc(d.entity)} · binary alarm only</p>
             <small>${start?"Startup · "+time(start[0])+" · "+esc(start[1]):"No earlier startup recorded"}<br>${last?"Unobserved · "+time(last[0])+" – "+time(last[1]):"No recorded gap"}</small>
             <p>${d.open?"Alarm opened "+time(d.open):"No open alarm on file"}</p>
             <details><summary>Diagnostics and manual records</summary>
             ${(d.diagnostics||[]).map(id=>{const s=this._hass?.states?.[id];return `<p>${esc(id)} · ${esc(s?.state||"—")} · ${esc(s?.attributes?.unit_of_measurement?.trim()||"Unit unverified")}</p>`}).join("")||"<p>No additional diagnostic entities</p>"}
             <p>Diagnostics do not trigger alarms. A gas reading is never substituted for CO or particles.</p>
             ${(d.maintenance||[]).slice().reverse().map(([kind,date])=>`<p>Manual · ${esc(kind)} · ${esc(date)}</p>`).join("")}
             <label>Manual record<select id="kind17-${i}"><option value="test">Test performed</option><option value="battery">Battery replaced</option><option value="manufactured">Manufactured</option><option value="replace">Replacement due</option></select></label>
             <input aria-label="Record date" type="date" id="date17-${i}">${button("log17:"+i,"Save record")}</details></article>`
        }).join("")}</div>`).join("")}</div>
        <div role="status" id="output17">${this.result17||""}</div>`)
   }
   queue17(){
      const chosen=this.queueKey17||"alarm",all=this.events17,labels={alarm:"Household",heat:"Satellite",official:"Published",forecast:"Forecast"};
      const rows=all.filter(r=>r[0]===chosen);
      return section("REVIEW  /  "+rows.length,this.isAf?"Gebeurtenisse":"Evidence inbox",
       `<div class="controls17">${Object.entries(labels).map(([k,v])=>button("queue17:"+k,v,chosen===k)).join("")}</div>
       <small>Review marks are local. They cannot clear alarms, silence hardware or resolve incidents.</small>
       ${chosen==="official"?`<details><summary>Record a published notice</summary><p>Manually cited by an administrator. Check the publication before recording a report or an explicit resolution.</p>
         <input id="pub17" placeholder="Notice title" aria-label="Notice title" maxlength="90">
         <input id="url17" placeholder="https://…" aria-label="Publication URL" type="url">
         <select id="status17" aria-label="Published status"><option value="reported">Reported</option><option value="resolved">Explicit resolution</option></select>
         ${button("cite17","Save citation")}</details>`:""}
       ${rows.slice(0,this.limit17||8).map(([category,at,i,text,url])=>{
         const done=this.marks17.find(v=>v[0]===category&&v[1]===at&&String(v[2])===String(i));
         return `<article class="item17"><small>${time(at)} ${category==="official"?"· recorded locally":""}</small><p>${esc(text)}</p>
          ${url?.startsWith("https://")?`<a href="${esc(url)}" rel="noreferrer noopener" target="_blank">Publication ↗</a>`:""}
          ${button("jump15:"+at,"Replay")}${done?" Reviewed "+time(done[3]):button("mark17:"+rows.findIndex(x=>x[1]===at&&x[2]===i),"Mark reviewed")}</article>`
       }).join("")||empty("No entries in this category within the retained window.")}
       ${rows.length>(this.limit17||8)?button("more17","Show more"):""}`)
   }
   household(){
     const main=super.household();
     if(!this.admin||this.mask11)return main;
     return main+`<div class="private17">${this.records17()}${this.queue17()}${this.coverage17()}
      ${section("LOCAL  /  SUPPORT","Archive and support",bands([["Retention",this.data.days+" days"],["Stored rows",this.data.total??"—"],["Missing days",this.data.gaps?.length||0],["Storage",fmt(this.data.storage_bytes/1048576," MB",2)]])+
       "<p>Shortening retention can remove earlier evidence. Review the archive before changing integration settings.</p>"+button("support17","Download redacted report"))}</div>`
   }
   air12(){
      const rows=this.snap.rooms14||[];
      return super.air12()+section("MEASURED  /  PM2.5","Paired observations",rows.length?rows.map(r=>{
        const pair=r.paired_at||[],age=t=>t?Math.max(0,Math.floor((this.data.now-t)/60))+" min ago":"—";
        return `<article class="item17"><strong>${esc(r.key)} · µg/m³</strong>
         ${bands([["Room",fmt(r.sample17?.[0],"",1)],["Outside",fmt(r.sample17?.[1],"",1)],["Paired",r.pairs16||0]])}
         <small>Room ${time(pair[0])} · ${age(pair[0])}<br>Outdoor ${time(pair[1])} · ${age(pair[1])}<br>${r.trend16?"Continuous paired period":"Gaps, stale or insufficient pairs"} · local sensors only</small></article>`
      }).join(""):empty("Map indoor and local outdoor PM2.5 entities in integration settings. Modelled outdoor air and gas readings cannot fill missing observations."))
   }
   async requestData17(action){
      if(this.data.demo){this.result17=empty("Fictional preview · use Home Assistant for the isolated simulation.");this.render();return}
      const id=this.place.id,sequence=this.request17=(this.request17||0)+1;
      const valid=()=>this.isConnected&&sequence===this.request17&&this.data&&this.admin&&!this.mask11&&this.place.id===id;
      try{
         const result=await this._hass.callWS({type:"ha_fire_watch_za/dashboard",action,place:id});
         if(!valid())return;
         if(action==="support17"){
           const link=document.createElement("a");
           link.href=URL.createObjectURL(new Blob([JSON.stringify(result,null,2)],{type:"application/json"}));
           link.download="fire-watch-support.json";link.click();setTimeout(()=>URL.revokeObjectURL(link.href),15000);return
         }
         const rehearsal=action==="exercise17";
         this.result17=`<section class="demo17"><h3>${rehearsal?"Fictional rehearsal":"Routing preview"}</h3><p>No messages or automation events sent.</p>`+
          result.map(r=>rehearsal?`<p>${esc(r.name)} · Smoke A ${esc(r.states[0])} · Gas B ${esc(r.states[1])} · Smoke C ${esc(r.states[2])} ${r.ignored?"· stale result ignored":""}</p>`:
           `<p>${esc(r.room)} · ${esc(r.kind)} · ${r.destinations.map(d=>esc(d.service)+(d.available?" available":" unavailable")+" · "+esc(d.sound||"standard")).join(", ")||"Off"}</p>`).join("")+
          button("return17","Return to live")+"</section>"
      }catch{if(valid())this.result17=empty("Request unavailable. Check the connection and permissions.")}
      if(valid()){
        const out=this.root.getElementById("output17");if(out){out.innerHTML=this.result17;out.scrollIntoView({block:"nearest"})}
      }
   }
   viewAction(a,b){
      if(["visit","tab","mask11"].includes(a))this.close17();
      if(["ghost16","live"].includes(a))this.original17=false;
      if(!a.endsWith("17"))return super.viewAction(a,b);
      const input=id=>this.root.getElementById(id)?.value;
      const save=item=>{
        if(this.data.demo){this.message="Preview only · nothing saved";this.render();return}
        this.read("mark17",{...item,request:globalThis.crypto?.randomUUID?.()||Date.now()+"-"+Math.random()})
      };
      switch(a){
        case "mode17":this.original17=!this.original17;if(this.original17){this.ghost16=false;this.received=false}break;
        case "focus17":{
          const hit=this.group17?.rows[+b];
          if(hit&&this.group17.place===this.place.id&&this.admin&&!this.mask11){
            this.message=hit[3];this.queueKey17=hit[0];
            if(hit[0]==="heat"){
              const p=this.receipts18.find(r=>key(r)===hit[2]);
              if(p)this.map.focus(p[1],p[2],10)
            }
          }
          break
        }
        case "before17":case "after17":{
          const rows=this.events17,back=a==="before17",hit=back?rows.find(r=>r[1]<this.end):rows.findLast(r=>r[1]>this.end);
          if(hit){
             this.stop();this.original17=true;this.ghost16=false;this.span=this.retention*24;this.received=false;
             this.cursor=hit[1];this.tab=1;
             this.group17={place:this.place.id,time:hit[1],rows:rows.filter(x=>x[1]===hit[1])};
             if(hit[0]==="heat"){
                const point=this.receipts18.find(r=>key(r)===hit[2]);this.layers[point[3]]=true;this.map.focus(point[1],point[2],10)
             }
          }else this.message="No further changes in retained evidence";
          break
        }
        case "panel17":this.panel17=!this.panel17;break;
        case "plan17":this.plan17=!this.plan17;break;
        case "hours17":this.hours17=+b;break;
        case "native17":{
           const id=this.alarms16[+b]?.entity;
           if(id&&!this.data.demo)this.dispatchEvent(new CustomEvent("hass-more-info",{bubbles:true,composed:true,detail:{entityId:id}}));
           return true
        }
        case "log17":save({kind:input("kind17-"+b),date:input("date17-"+b),entity:this.alarms16[+b].entity});return true;
        case "preview17":case "exercise17":case "support17":this.requestData17(a);return true;
        case "return17":this.close17();break;
        case "queue17":this.queueKey17=b;this.limit17=8;break;
        case "more17":this.limit17=(this.limit17||8)+12;break;
        case "cite17":save({kind:"publication",title:input("pub17"),url:input("url17"),status:input("status17")});return true;
        case "mark17":{
           const category=this.queueKey17||"alarm";
           const row=this.events17.filter(r=>r[0]===category)[+b];
           if(row)save({kind:"review",category,stamp:row[1],index:String(row[2])});return true
        }
        default:return false
      }
      this.render();return true
   }
   playAt(t){
      super.playAt(t);
      const toolbar=this.root.querySelector(".windTools6 small");
      if(toolbar)toolbar.textContent=(this.isAf?"Aangetekende wind":"Recorded wind")+" · "+direction(this.selectedWind[1])+" "+fmt(this.selectedWind[0]," km/h");
      const e=this.root.querySelector(".float17 .body17");
      if(e)e.innerHTML=this.evidence17();
   }
   render(){
      if(this.config?.shared17){
         const stale=this.counts17&&Date.now()-this.checked17>=120000;
         const d=stale?null:this.counts17;
         this.root.innerHTML=`<style>${styles}</style><section class="wall17"><div class="kicker17">FIRE WATCH ZA  /  HOUSEHOLD</div>
            ${d&&!Object.values(d).some(Boolean)?"No permitted detectors":d?bands([["Alarm",d.alarms],["Unresolved",d.unresolved],["Unknown",d.unknown],["Clear",d.clear]])+"<small>Last check · "+tm(this.checked17/1000)+" · checks every minute</small>":stale?"Stale · refresh required":"Waiting for verified counts"}</section>`;
         this.applyAppearance(this.root.querySelector(".wall17"));
         return
      }
      super.render();
      if(!this.data||this.widget||this.mask11)return;
      const map=this.root.querySelector(".map");
      if(!map||this.tab!==1)return;
      const pane=document.createElement("aside");pane.className="float17"+(this.panel17?" active17":"");
      pane.innerHTML=button("panel17",this.panel17?(this.isAf?"Sluit":"Close review"):(this.isAf?"Bewyse":"Evidence"))+
        (this.panel17?`<div class="body17">${this.evidence17()}</div>`:"");
      map.appendChild(pane)
   }
 }
}
