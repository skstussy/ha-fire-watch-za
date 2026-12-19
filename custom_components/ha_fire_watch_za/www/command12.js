// One review cursor, separate live household status and local forecast estimates.
export function command12(Base,{btn,esc,tm,stamp,fmt,direction,polar}){
 const H=3600, id=r=>r.slice(0,4).join()+(r[5]!=null?","+r[5]:""), time=t=>t?stamp(t):"—";
 const action=(k,t,on=false)=>btn(k,null,t,on?"primary":"ghost",esc(t));
 const box=(tag,title,body)=>`<section class="panel18"><div class="tag18">${esc(tag)}</div><h3>${esc(title)}</h3>${body}</section>`;
 const labels={alarm:"Household",heat:"Heat",forecast:"Forecast",official:"Published"};
 const metric=(key,value)=>`<div><small>${esc(key)}</small><strong>${esc(String(value))}</strong></div>`;
 const guard=(p,r)=>r[7]&&r[7]<=p&&r[0]<=p;
 const glyph=v=>v==="conflict"?"×":v==="supported"?"◆":v==="possible"?"◇":v==="none"?"·":"?";
 const option=(label,v)=>`<option value="${esc(String(v))}">${esc(label)}</option>`;
 const band=(a,b,n)=>Math.max(a,Math.min(b,n));
 const day=t=>new Date((t+7200)*1000).toISOString().slice(0,10);
 return class extends Base{
   t18(en,af){return this.isAf?af:en}
   get owner18(){return this.data?.demo?"sample":this._hass?.user?.id}
   get scope18(){return [this.owner18,this.place.id,this.admin,this.mask11].join("/")}
   get session18(){
     if(this.ui18?.scope!==this.scope18)this.ui18={scope:this.scope18};
     return this.ui18
   }
   close17(){super.close17();this.memo18=null;this.moments18=null;this.sequence18=(this.sequence18||0)+1;if(this.ui18)this.ui18.output=null}
   update16(){
      if(this.data&&(this.mask11||!this.admin&&this.ui18?.scope!==this.scope18)){
        this.ui18=null;this.memo18=null;this.group17=null;
        this.root.querySelectorAll(".private18,.horizon18,.body17").forEach(el=>el.remove())
      }
      return super.update16()
   }
   disconnectedCallback(){this.ui18=null;this.stop();super.disconnectedCallback()}
   sourceKey18(row){return id(row)}
   checkpointIds18(p){
      if(!this.owner18||this.mask11)return new Set();
      try{
        const a=JSON.parse(localStorage.getItem("fwza.review.18/"+this.owner18+"/"+p.id));
        return new Set(a?.ids||[])
      }catch{return new Set()}
   }
   checkpoint18(p,save=false){
      const now=this.data.now;
      if(!this.owner18||this.mask11)return 0;
      try{
        const k="fwza.review.18/"+this.owner18+"/"+p.id;
        if(save){
          const ids=this.events17.filter(x=>x[1]===now).map(x=>x[0]+"/"+x[2]);
          localStorage.setItem(k,JSON.stringify({at:now,ids}));
          this.memo18=null
        }
        const saved=JSON.parse(localStorage.getItem(k));
        return band(0,now,Number(saved?.at??saved)||0)
      }catch{if(save)this.message="Local storage unavailable";return 0}
   }
   recent18(){
      const place=this.place, since=this.checkpoint18(place), now=this.data.now;
      const start=since||now-24*H;
      if(this.memo18?.data===this.data&&this.memo18.scope===this.scope18&&this.memo18.start===start)return this.memo18.value;
      const seen=this.checkpointIds18(place);
      const list=this.events17.filter(r=>r[1]>start||since&&r[1]===since&&!seen.has(r[0]+"/"+r[2]));
      const partial=start<now-(this.data.window||this.retention*24)*H||this.data.truncated||this.data.gaps?.some(d=>+d>=Math.floor(start/86400));
      this.memo18={data:this.data,scope:this.scope18,start,value:{list,since,partial}};return this.memo18.value
   }
   overview7(){
      if(this.mask11||this.widget||this.layout==="wall")return super.overview7();
      const ui=this.session18,{list,since,partial}=this.recent18(),l=this.t18.bind(this);
      const counts={heat:0,forecast:0,alarm:0,official:0};
      for(const x of list)counts[x[0]]++;
      return `<section class="horizon18">
       <div class="title18"><div class="tag18">${l("HOME  /  WATCH LOG","TUIS  /  WAGLOG")} · ${esc(this.place.name)} · ${this.place.radius} km</div>
       <h2>${since?l("Since your last review","Sedert jou laaste oorsig"):l("The last 24 hours","Die afgelope 24 uur")}</h2>
       <small>${since?time(since)+"  →  ":""}${time(this.data.now)} SAST ${partial?" · Partial archive":""}</small></div>
       <div class="metrics18">${Object.entries(counts).filter(([k])=>this.admin||!["alarm","official"].includes(k)).map(([k,n])=>`<button data-do="filter18:${k}" aria-pressed="${ui.filter===k}"><strong>${n}</strong><span>${this.isAf?({heat:"Hitte",alarm:"Huis",forecast:"Weer",official:"Berigte"})[k]:(!ui.full&&this.clientWidth<=600?({heat:"Heat",forecast:"Risk",alarm:"Home",official:"News"})[k]:labels[k])}</span></button>`).join("")}</div>
       <div class="control18">${action("save18",l("Set checkpoint","Stel kontrolepunt"))}${action("overview18",ui.full?l("Compact","Kompak"):l("All details","Alle besonderhede"))}</div></section>
       ${super.overview7()}`
   }
   sidebar(){
     if(this.tab!==0||this.mask11||this.widget||this.layout==="wall")return super.sidebar();
     const ui=this.session18,{list}=this.recent18(),filtered=list.filter(x=>!ui.filter||x[0]===ui.filter);
     ui.rows=filtered.slice(0,ui.limit||4);
     const s=this.snap, qualifying=s.contributors?.length||0;
     return box(this.t18("CHANGE LOG","VERANDERINGE")+"  /  "+(labels[ui.filter]||"All"),this.t18("Inspect a change","Bekyk verandering"),
        `<div class="entries18 ${this.admin?"private18":""}">${ui.rows.map((x,i)=>`<button data-do="open18:${i}"><time>${tm(x[1])}</time><span><small>${labels[x[0]]} · ${time(x[1])}</small>${esc(x[3])}</span><b>›</b></button>`).join("")||"<p>No changes in the available records.</p>"}</div>
          ${filtered.length>ui.rows.length?action("more18","More changes"):""}${ui.filter?action("filter18:all","All categories"):""}
          <p>${s.failed?.length?"Coverage incomplete · "+esc(s.failed.join(", ")):qualifying?qualifying+" ranked observations · forecast alignment only":"No ranked source · inspect coverage and exclusions below."}</p>
          ${action("tab:8","View wind windows")}`)+super.sidebar()
   }
   coverage18(){
     const s=this.snap,p=this.place,now=this.data.now,rows=this.points17;
     const ids=["N20","N21","MODIS","weather","air"];
     return box(this.t18("SOURCE COVERAGE","BRONDEKKING"),this.t18("What was checked?","Wat is nagegaan?"),
       `<div class="checks18">${ids.map(k=>{
           const meta=this.data.health?.[k],a=meta?.valid_by_place&&s.failed?{...meta,failed:s.failed.includes(k)}:meta,latest=rows.find(r=>r[3]===k&&r[0]<=now);
           return `<div data-off="${!!a?.failed||!a?.ok}"><strong>${esc(k)}</strong><small>${a?.failed?"Delayed":a?.ok?"Checked":"No check"} · ${time(a?.ok)}</small>
           <small>${["weather","air"].includes(k)?"Regional model":latest?"Local heat · "+time(latest[0]):"No retained local heat"}</small></div>`
       }).join("")}</div><p>${p.radius} km search · ${rows.filter(r=>now-r[0]>21600).length} older than six hours · ${rows.filter(r=>now-r[0]<=21600&&polar(p.location,r)[0]>25).length} recent beyond 25 km. Alignment also depends on wind, filters and optional PM2.5. ${s.failed?.length?"Data gaps present. ":""}Checks do not prove visibility or resolution.</p>`)
   }
   placesView(){
     if(this.mask11)return super.placesView();
     const rows=this.data.places.map(p=>{
       const s=this.data.snap[p.id]||{},since=this.checkpoint18(p)||this.data.now-86400;
       let n=0;
       const seen=this.checkpointIds18(p);
       for(const r of this.data.rows.concat(this.data.receipts18||[]))if((r[7]>since||r[7]===since&&this.checkpoint18(p)&&!seen.has("heat/"+id(r)))&&r[7]<=this.data.now&&Math.abs(r[1]-p.location.latitude)<p.radius/108&&polar(p.location,r)[0]<=p.radius)n++;
       return {p,s,n}
     }).sort((a,b)=>b.n-a.n||(b.s.run17||0)-(a.s.run17||0));
     return box("PLACES  /  "+rows.length,"Recent receipts by place",
       `<p>Since each checkpoint or the last 24 h · available records only. One observation may match several places.</p>${rows.map(({p,s,n})=>`<div class="metrics18">${action("visit18:"+this.data.places.indexOf(p),p.name)}${metric("Heat",n)}${metric("Wind run",s.run17==null?"—":s.run17+" h") }${metric("Missing",s.failed?.length??"—")}</div>`).join("")}`)+super.placesView()
   }
   get moments14(){
      const cache=this.moments18,keys=[this.data,this.data.now,this.data.journal,this.data.coverage,this.frames,this.desk.cases,this.only9,this.replayId9,this.place.id,this.retention,this.received,this.isAf,this.scope18];
      if(cache&&keys.every((k,i)=>cache.keys[i]===k))return cache.rows;
      const rows=super.moments14;
      this.moments18={keys,rows};
      return rows
   }
   get active18(){
      const rows=this.snap.contributors||[],pin=this.session18.pin;
      return pin?rows.find(x=>id(x.point)===id(pin)):rows.find(x=>id(x.point)===this.source14)||rows[0]
   }
   windLab(){
     if(this.mask11)return super.windLab();
     const s=this.snap,ui=this.session18,src=this.active18,p=this.place,base=Math.floor(this.data.now/H)*H,n=this.hours17||6;
     const selected=src?.point||ui.pin, rows=this.forecast, i=Math.min(n-1,ui.hour||0);
     const previous=src&&this.frames.slice().reverse().find(f=>{
       const c=f[22]?.capture;
       if(!c||f[0]<(src.point[7]||src.point[0])||!c.masks17?.some(x=>id(x[0])===id(src.point)))return false;
       const mask=c.masks17.find(x=>id(x[0])===id(src.point))[1];
       return c.forecast.some((r,j)=>{const h=rows.find(v=>v.time===r[0]);return r[0]>=base&&r[0]<base+n*H&&r[2]!=null&&r[3]!=null&&h?.levels?.[0]?.[0]!=null&&h.levels[0][1]!=null&&(r[2]!==h.levels[0][0]||r[3]!==h.levels[0][1]||p.require_pm&&r[1]!==h.pm||c.profiles19?.some(([at,levels])=>at===r[0]&&levels.slice(1).some(([speed,from],i)=>speed!==h.levels?.[i+1]?.[0]||from!==h.levels?.[i+1]?.[1]))||mask?.[j]&&src.mask17?.[(r[0]-base)/H]&&mask[j]!==src.mask17[(r[0]-base)/H])})
     });
     const tape=(caption,values)=>`<small>${caption}</small><div class="hours18">${Array.from({length:n},(_,j)=>`<button data-do="slot18:${j}" data-level="${values[j]}" aria-pressed="${j===i}"><small>${tm(base+j*H).slice(0,2)}</small>${glyph(values[j])}</button>`).join("")}</div>`;
     let content="";
     if(selected){
       const [km,b]=polar(p.location,selected),h=rows.find(v=>v.time===base+i*H), [speed,from]=h?.levels?.[0]||[],angle=from==null?null:Math.abs((from-b+540)%360-180);
       const cur=src?.mask17||[],prior=previous?.[22].capture,old=prior?.masks17.find(x=>id(x[0])===id(selected))?.[1]||[];
       const earlier=Array.from({length:n},(_,j)=>old[prior?.forecast.findIndex(r=>r[0]===base+j*H)]);
       const ok=x=>["supported","possible"].includes(x),valid=x=>ok(x)||x==="none";
       const change=earlier.map((x,j)=>!valid(x)||!valid(cur[j])?"?":ok(x)===ok(cur[j])?"·":ok(cur[j])?"+":"−");
       const reason=s.failed?.includes("weather")?"Weather unavailable":!src?this.data.now-selected[0]>21600?"Source older than six hours":km>Math.min(p.radius,25)?"Outside the qualifying radius":"No longer ranked or eligible":speed==null||from==null?"Missing wind":p.require_pm&&h?.pm==null?"Missing required PM2.5":cur[i]==="unknown"?"Unknown evidence":speed<5?"Below 5 km/h":angle>30?"Outside 30°":cur[i]==="conflict"?"Conflicting direction":ok(cur[i])?"Aligned · "+cur[i]:"No eligible adjacent pair";
       content=`<h3>${esc(selected[3])} · ${fmt(km," km",1)} · ${direction(b)} · ${time(selected[0])}</h3>
        ${src?action("pin18",ui.pin?"Unpin source":"Pin this source",!!ui.pin):action("pin18","Release pin")}
        ${src?tape("Current · local check "+time(this.data.health?.weather?.ok),cur)+tape(previous?"Earlier capture · "+time(previous[0]):"No comparable archived forecast",earlier):""}
        <small>◆ Supported · ◇ Surface pair · × Conflict · · No pair · ? Unknown</small>
        <div class="delta18" aria-label="Changes by hour">${change.map((v,j)=>`<span title="${tm(base+j*H)}">${v}</span>`).join("")}</div><small>+ Gained · − Lost · ? Incomparable</small>
        <h3>${tm(base+i*H)} SAST · ${reason}</h3>
        <div class="metrics18">${metric("Bearing",fmt(b,"°"))}${metric("From",fmt(from,"°"))}${metric("Difference",fmt(angle,"°"))}${metric("10 m",fmt(speed," km/h",1))}</div>
        <p>${(h?.levels||[]).slice(1).map(([v,d],j)=>[80,180][j]+" m · "+(v==null||d==null?"missing":v<5?"calm":fmt(d,"°")+(Math.abs((d-b+540)%360-180)<=30?" agrees":" differs"))).join(" / ")} · PM2.5 ${fmt(h?.pm," µg/m³",1)} · ${p.require_pm?"threshold "+p.threshold:"optional"}</p>`
     }
     const required=+p.persist17===1?2:+p.persist17||0,tr=s.tracker18||{},mins=Math.ceil(((tr.until||0)-this.data.now)/60);
     const rule=!required?"Disabled":s.failed?.includes("weather")?"Weather unavailable":tr.active?"Latched · waiting for reset":mins>0?"Cooldown · "+mins+" min":s.run17>=required?"Run reached · check evidence":s.outlook?.slice(0,required).some(h=>["unknown","conflict"].includes(h.level))?"Blocked · incomplete or conflicting evidence":"Waiting for persistence";
     return box(this.t18("WIND  /  DECISION","WIND  /  BESLUIT"),this.t18("Follow the wind","Volg die wind"),
       `<div class="control18">${[6,24].map(k=>action("hours17:"+k,k+" h",n===k)).join("")}</div>
       ${s.failed?.length?"<p>Incomplete coverage · "+esc(s.failed.join(", "))+"</p>":""}
       ${content||(s.failed?.length?"<p>Source assessment incomplete</p>":"<p>No qualifying source. Forecast winds alone do not establish smoke exposure.</p>")}
       <div class="rule18"><b>${rule}</b> · Best same-source run now ${s.run17??"—"} h / ${required||"off"} · reset ${tr.clear?Math.floor((this.data.now-tr.clear)/60):0}/${p.reset17??30} min · cooldown remaining ${Math.max(0,mins)} min</div>
       <p>Estimated alignment only. A future window is separate from an automation event or a phone receipt.</p>
       ${this.admin?`<div class="control18">${["a","b"].map((k,j)=>`<label>Rule ${k.toUpperCase()} <select id="rule18${k}">${Array.from({length:11},(_,n)=>`<option ${n+2===(ui.rules?.[k]??j+2)?"selected":""} value="${n+2}">${n+2} h</option>`).join("")}</select></label>`).join("")}${action("compare18","Compare silently")}</div><div id="response18" class="private18">${ui.output||""}</div>`:""}`)+super.windLab()
   }
   compareDays(){
      if(this.mask11)return super.compareDays();
      const ui=this.session18;
      return box("A  /  B",this.t18("Compare two moments","Vergelyk twee tye"),
        `<div class="control18">${action("a18","Pin A") }${action("b18","Pin B") }${action("zoom18","Scale "+(ui.zoom||1)+"×") }${action("basis18",ui.later?"Observed · includes late":"Known then")}</div>
         <div class="duo18">${[ui.a,ui.b].map((t,i)=>`<article><small>${i?"B":"A"} · ${time(t)}</small>${t?'<canvas aria-label="Pinned local observations"></canvas><div class="legend18"></div>':"<p>Scrub to a moment and pin it above.</p>"}</article>`).join("")}</div>
         <small>Same extent · previous 6 h within radius · Mapzen / geoBoundaries / NASA FIRMS · late counts are additions by receipt.</small>`)+super.compareDays()
   }
   attachComparison(){
      super.attachComparison();
      const ui=this.session18,maps=[];
      this.root.querySelectorAll(".duo18 article").forEach((node,i)=>{
         const t=i?ui.b:ui.a,el=node.querySelector("canvas");if(!el||!t)return;
         const all=this.points17.filter(r=>r[0]<=t&&r[0]>t-6*H),known=all.filter(r=>guard(t,r));
         const rows=ui.later?all:known;
         const p=this.place,view={asset:f=>this.asset(f),mapError:()=>{},config:{comparison:true},layers:{radius:true},place:p,snap:{},past:true,data:this.data,select:()=>{},visible:rows};
         const atlas=new this.map.constructor(view);atlas.el=el;
         atlas.focus(p.location.latitude,p.location.longitude,Math.log2(180*40075*Math.cos(p.location.latitude*Math.PI/180)/(p.radius*2.6*256)*(ui.zoom||1)));
         atlas.draw();
         const f=this.frames.findLast(f=>f[0]<=t&&t-f[0]<H),before=maps[0];
         node.querySelector(".legend18").textContent=rows.length+" observations · "+all.filter(r=>r[7]>t).length+" later · "+(f?"Wind "+fmt(f[1]," km/h")+" from "+fmt(f[2],"°"):"Wind unavailable")+(i&&before?" · "+rows.filter(r=>!before.has(id(r))).length+" unique to B":"")+(t-6*H<this.data.now-Math.min(this.retention*24,this.data.window||this.retention*24)*H||this.data.truncated||this.data.gaps?.some(x=>+x>=Math.floor((t-6*H)/86400)&&+x<=Math.floor(t/86400))?" · Partial":"");
         maps[i]=new Set(rows.map(id))
      })
   }
   studio12(){
     if(this.mask11)return super.studio12();
     const ui=this.session18;
     const end=Math.floor(this.end/H)*H,start=end-11*H;
     const checks=Array.from({length:12},()=>[]);
     for(const row of this.data.coverage||[]){
       if(row[0]>=start&&row[0]<=this.end&&["N20","N21","MODIS"].includes(row[1]))checks[Math.floor((row[0]-start)/H)].push(row)
     }
     const cells=Array.from({length:12},(_,j)=>{
       const at=start+j*H,t=Math.min(at+3599,this.end),f=this.frames.findLast(x=>x[0]>=at&&x[0]<=t);
       const sat=checks[j];
       return [sat?.length?(sat.every(a=>a[2])?"✓":"×"):"?",f?.[22]?.capture?.forecast?.some(x=>x[2]!=null&&x[3]!=null)?"✓":"?",f&&(f[4]!=null||f[5]!=null)?"✓":"?",
        this.alarms16.length&&this.alarms16.every(d=>{const s=d.history?.findLast(x=>x[0]<=t)?.[1];return ["on","off"].includes(s)&&!d.breaks?.some(([a,b])=>a<t&&b>at)&&!d.history.some(([v,n])=>v>=at&&v<=t&&!["on","off"].includes(n))})?"✓":"?"]
     });
     ui.track={start,cells};
     return super.studio12()+box("ARCHIVE  /  12 H","Availability at last seek",
       `<small>${time(start)} → ${time(this.end)} · SAST</small>${["Satellite checks","Forecast captures","Local PM2.5","Detector history"].map((k,i)=>`<small>${k}</small><div class="track18">${cells.map((v,j)=>`<button data-do="gap18:${i*12+j}" aria-label="${k} ${tm(start+j*H)} ${v[i]}" data-v="${v[i]}">${v[i]}</button>`).join("")}</div>`).join("")}
        <div id="detail18" role="status">✓ sample · × failed check · ? unknown. Select an hour for details.</div>
        <div class="control18">${action("clip18","Replay around cursor") }${action("duration18",(ui.minutes||30)+" min each side") }${action("repeat18","Repeat",ui.repeat)}${action("live","Go live")}</div>`)
   }
   stop(){clearInterval(this.clipTimer18);this.clipTimer18=null;super.stop()}
   clip18(){
     this.stop();
     const ui=this.session18,span=(ui.minutes||30)*60,mid=ui.selected?.[1]||this.end;
     const start=Math.max(this.data.now-this.retention*86400,mid-span),end=Math.min(this.data.now,mid+span);
     this.tab=1;this.cursor=start;this.span=this.retention*24;this.original17=true;this.received=this.ghost16=false;
     this.playing=true;this.render();
     this.clipTimer18=setInterval(()=>{
       if(!this.isConnected||this.tab!==1||this.session18!==ui){this.stop();return}
       const t=this.end>=end&&ui.repeat?start:Math.min(this.end+Math.max(1,Math.ceil((end-start)/30)),end);
       this.playAt(t);
       if(t>=end&&!ui.repeat){this.stop();this.render()}
     },Math.max(100,400/(this.speed||1)))
   }
   records17(){
     const rows=this.alarms16;
     const downloads=this.data.demo?"https://github.com/skstussy/ha-fire-watch-za/releases/download/v2.0.0/":"/ha_fire_watch_za/";
     const sound=box("FIRE WATCH ZA  /  6.75 s",this.t18("Emergency sound","Noodklank"),
       `<p>One original tone · optional for new detector alarms. Set it up on each phone before opting in. Downloads are silent.</p>
       <div class="control18"><a download="FireWatchZA.wav" href="${downloads}FireWatchZA.wav">↓ iPhone · Float WAV</a><a download="FireWatchZA-Android.wav" href="${downloads}FireWatchZA-Android.wav">↓ Android · PCM WAV</a></div>
       <details><summary>Phone setup</summary><p>iOS · Import FireWatchZA.wav into Companion sounds. Allow critical alerts. Android · select the downloaded tone on the Fire Watch ZA channel once it exists. Alarm stream uses phone alarm settings. In integration options choose a detector, recipients and at most one sound per phone. Blank sound choices retain standard delivery to selected recipients. To keep phones off leave recipients empty.</p></details>`);
     return sound+super.records17()+box("HOUSEHOLD  /  LOCAL",this.t18("Alarm episodes","Alarmgeskiedenis"),
        rows.map((d,i)=>{
          const groups=new Map();
          (d.history||[]).forEach(([t,state],j)=>{
             const episode=d.links18?.[d.edges17?.[j]];if(!episode)return;
             if(!groups.has(episode))groups.set(episode,[]);
             groups.get(episode).push([t,state])
          });
          const records=d.maintenance||[],reminder=d.schedule18||records.findLast(r=>["remind","cancel"].includes(r[0]));
          const gaps=d.breaks||[];
          return `<article class="report18"><h3>${esc(d.room)} · ${esc(d.kind)}</h3>
          <p>Last report · ${time(d.reported)}<br>State change · ${time(d.changed)} · ${gaps.length} restart gaps</p>
          <small>Reporting cadence unknown · no inferred fault. Health readings are shown only when available.</small>
          ${[...groups].reverse().map(([key,ev])=>{
            const attempts=(d.attempts||[]).filter(x=>x[0]===key),a=ev[0][0],b=ev.at(-1)[1]==="off"?ev.at(-1)[0]:this.data.now;
            const entries=[...ev,...(d.boots18||[]).filter(x=>x[0]>=a&&x[0]<=b).map(x=>[x[0],"Startup · "+x[1]]),...attempts.map(x=>[x[1],x[2].join(" / ")])].sort((a,b)=>a[0]-b[0]);
            return `<details><summary>${time(a)} · ${ev.at(-1)[1]==="off"?"Observed clear":"Unresolved"}</summary>${entries.map(([t,x])=>`<p>${time(t)} · ${esc(x)}</p>`).join("")}</details>`
          }).join("")||"<p>No linked episodes since upgrade. See mapping history for older entries.</p>"}
          <details><summary>Startup and reporting history</summary>
          ${(d.reports18||[]).slice(-16).reverse().map(([t,seen,health])=>`<p>${time(t)} · last report ${time(seen)} · ${esc(health||"No health data")}</p>`).join("")}${[...(d.boots18||[])].reverse().map(([t,v])=>`<p>${time(t)} · ${esc(v)}</p>`).join("")}${gaps.slice(-8).map(([a,b])=>`<p>Unknown · ${time(a)} – ${time(b)}</p>`).join("")}</details>
          ${reminder?.[0]==="remind"?`<strong>${day(this.data.now)>=reminder[1]?"Due":"Reminder"} · ${esc(reminder[1])}</strong>`:""}
          <details><summary>Plan or correct a date</summary>
            <p>Manual log only. A future reminder also offers a visual HA trigger. No device tests.</p>
            <input type="date" aria-label="Manual date" id="when18-${i}">${action("remind18:"+i,"Schedule reminder") }${action("cancel18:"+i,"Cancel reminder")}
            <select id="entry18-${i}" aria-label="Original record">${records.map(([k,t],j)=>["remind","cancel","correction"].includes(k)?"":option(k+" · "+t,j)).join("")}</select>
            ${action("correct18:"+i,"Record corrected date")}
            ${records.filter(r=>r[0]==="correction").map(r=>`<p>${esc(r[3][0])} · ${esc(r[3][1])} → ${esc(r[1])}</p>`).join("")}
          </details></article>`
        }).join("")+`<div class="control18">${action("scan18","Check local sensors") }${action("exercise18","Run silent drill")}</div><div id="response18" role="status">${this.session18.output||""}</div>`)
   }
   queue17(){
     const base=super.queue17();
     if(this.queueKey17!=="official")return base;
     const rows=this.notices17,chains=new Map();
     for(const row of rows){const k=row.incident||row.id;if(!chains.has(k))chains.set(k,[]);chains.get(k).push(row)}
     return base.replace('<select id="status17"',`<input id="publisher18" maxlength="90" placeholder="Publisher" aria-label="Publisher">
       <label>Published SAST (if known)<input type="datetime-local" id="published18"></label>
       <select id="incident18" aria-label="Incident for update">${option("New report","")}${[...chains].map(([k,a])=>option(a[0].title+" · "+time(a[0].time),k)).join("")}</select>
       <select id="status17"`).replace('<option value="resolved">','<option value="update">Update</option><option value="correction">Correction</option><option value="resolved">')+
       box("MANUAL CITATIONS","Incident threads",[...chains.values()].reverse().map(a=>`<details><summary>${esc(a[0].origin19?.title||a[0].title)} · ${a.length}</summary>${a[0].origin19?"<small>Original outside retention · "+time(a[0].origin19.time)+" · "+esc(a[0].origin19.publisher||"—")+"</small>":""}${a.map(x=>`<p>${esc(x.status)} · ${esc(x.title)} · ${esc(x.publisher||"Publisher unspecified")}<br>Published ${time(x.published)} · entered ${time(x.time)} · <a href="${esc(x.url)}" rel="noopener noreferrer" target="_blank">Source ↗</a></p>`).join("")}</details>`).join("")||"<p>No saved publications.</p>")
   }
   async change(el){
     if(["rule18a","rule18b"].includes(el.id)){
       const ui=this.session18;ui.rules={a:+this.root.getElementById("rule18a").value,b:+this.root.getElementById("rule18b").value};
       ui.output=null;this.sequence18=(this.sequence18||0)+1;
       this.root.getElementById("response18").replaceChildren();return
     }
     return super.change(el)
   }
   async request18(actionName,item){
     if(!this.admin||this.mask11)return;
     const ui=this.session18,seq=this.sequence18=(this.sequence18||0)+1,tab=this.tab;
     if(actionName==="compare18")ui.rules={a:+item.a,b:+item.b};
     let output;
     try{
        if(this.data.demo){output="<p>Offline preview · use Home Assistant for local checks.</p>"}
        else{
         const result=await this._hass.callWS({type:"ha_fire_watch_za/dashboard",action:actionName,place:this.place.id,item});
         if(actionName==="compare18"){
           output=!result.count?(result.history===false?"<p>History disabled · comparison unavailable</p>":"<p>No evaluation samples yet · comparison unavailable</p>"):`<p>${result.count===1?"One evaluation only · limited evidence":result.count+" evaluations"} · ${time(result.start)} – ${time(result.end)} · up to 48 h since upgrade. Starts armed. Uses simulation settings. No historical gaps filled.</p>`+
           result.results.map((r,i)=>{
              const unique=r.events.filter(t=>!result.results[1-i].events.includes(t));
              return `<p><b>${r.hours} h · ${r.events.length} would fire</b> · ${r.held} held · ${r.missing??r.unknown} uncertain evaluations · ${r.intervals??0} gaps<br>Only this rule (${unique.length}) · ${unique.slice(-10).map(time).join(", ")||"—"}</p>`
           }).join("")+this.decisions19(result)
         }else if(actionName==="scan18"){
           output="<p>Configure compatible sensors manually in integration settings. Pair PM2.5 indoors and outdoors. Wind needs speed and direction. Reports must be within 30 minutes.</p>"+
              (result.map(x=>`<p>${esc(x.entity)} · ${esc(x.role)} · ${esc(x.unit||"—")} · ${time(x.at)} · ${esc(x.reason)}</p>`).join("")||"<p>No wind, PM2.5 or PM10 candidates found.</p>")
         }else output="<h3>Fictional drill</h3>"+result.map(([label,pass])=>`<p>${pass?"✓ Pass":"× Failed"} · ${esc(label)}</p>`).join("")
        }
     }catch{output="<p>Request unavailable. Check permissions or select two different rules.</p>"}
     if(!this.isConnected||seq!==this.sequence18||tab!==this.tab||!this.data||!this.admin||this.mask11||ui!==this.session18)return;
     ui.output=output+"<small>No messages or automation events sent.</small>"+action("return18","Return to live");
     const el=this.root.getElementById("response18");
     if(el){el.innerHTML=ui.output;el.scrollIntoView({block:"nearest"})}
   }
   viewAction(a,b){
      if(!a.endsWith("18")&&a!=="cite17"){
        if((a==="live"||a==="tab")&&this.ui18)this.ui18.selected=null;
        return super.viewAction(a,b)
      }
      if(!this.data||this.mask11||this.config.shared17)return true;
      const ui=this.session18,field=id=>this.root.getElementById(id)?.value;
      const save=item=>{
        if(this.data.demo){this.message="Preview only · nothing saved";this.render()}
        else if(this.admin)this.read("mark17",{...item,request:globalThis.crypto?.randomUUID?.()||Date.now()+"-"+Math.random()})
      };
      switch(a){
       case "nav18":this.more18=!!this.root.querySelector(".extra18")?.hidden;break;
       case "overview18":ui.full=!ui.full;break;
       case "save18":this.checkpoint18(this.place,true);ui.filter=null;break;
       case "filter18":ui.filter=ui.filter===b||b==="all"?null:b;ui.limit=4;break;
       case "more18":ui.limit=(ui.limit||4)+8;break;
       case "open18":{
          const x=ui.rows?.[+b];if(!x)return true;
          this.stop();
          ui.back={x:this.map.x,y:this.map.y,z:this.map.z,span:this.span,layers:{...this.layers},overlay:{...this.overlay},received:this.received,original:this.original17};
          this.tab=1;this.span=this.retention*24;this.cursor=x[1];this.original17=true;this.received=this.ghost16=false;this.selected=null;
          ui.selected=x;
          this.group17={place:this.place.id,time:x[1],rows:this.events17.filter(v=>v[1]===x[1])};
          if(x[0]==="heat"){
            const p=this.receipts18.find(v=>id(v)===x[2]);if(p){this.layers[p[3]]=true;this.map.focus(p[1],p[2],10)}
          }
          this.ensureHistory();break
       }
       case "back18":{
          const v=ui.back;if(!v)return true;
          this.stop();Object.assign(this.map,{x:v.x,y:v.y,z:v.z});
          this.tab=0;this.cursor=null;this.span=v.span;this.layers=v.layers;this.overlay=v.overlay;this.received=v.received;this.original17=v.original;
          ui.selected=null;this.group17=null;break
       }
       case "visit18":this.click("visit:"+b);return true;
       case "pin18":ui.pin=ui.pin?null:this.active18?.point;break;
       case "slot18":ui.hour=+b;this.hour6=+b;break;
       case "a18":case "b18":ui[a[0]]=this.end;break;
       case "basis18":ui.later=!ui.later;break;
       case "zoom18":ui.zoom=ui.zoom===2?0.5:ui.zoom===0.5?1:2;break;
       case "repeat18":ui.repeat=!ui.repeat;break;
       case "duration18":ui.minutes=ui.minutes===60?15:ui.minutes===15?30:60;break;
       case "clip18":this.clip18();return true;
       case "gap18":{
         const i=Math.floor(+b/12),j=+b%12;
         const m=["satellite checks cannot prove visibility","wind revisions require valid captures","indoor and outdoor comparisons require both readings","alarm continuity cannot be assumed across gaps"][i];
         this.root.getElementById("detail18").textContent=time(ui.track.start+j*H)+" · "+({"✓":"Sample present","×":"Check failed","?":"Unknown"})[ui.track.cells[j][i]]+" · "+m;
         return true
       }
       case "scan18":case "exercise18":case "compare18":this.request18(a,a==="compare18"?{a:+field("rule18a"),b:+field("rule18b")}:{});return true;
       case "return18":this.close17();this.click("live");return true;
       case "cite17":{
         const raw=field("published18"),incident=field("incident18"),status=field("status17");
         if(!field("publisher18")?.trim()||(status==="reported")===!!incident){this.message="Enter a publisher and select a matching incident for an update.";break}
         save({kind:"publication",title:field("pub17"),url:field("url17"),status,incident,publisher:field("publisher18"),published:raw?Math.floor(Date.parse(raw+":00+02:00")/1000):null});return true
       }
       case "remind18":case "correct18":case "cancel18":{
         const d=this.alarms16[+b],index=+field("entry18-"+b);
         save({kind:a==="correct18"?"correction":a==="remind18"?"remind":"cancel",date:field("when18-"+b),entity:d.entity,index,original:d.maintenance?.[index]});return true
       }
       default:return false
      }
      this.render();
      if(a==="filter18")this.root.querySelector(".entries18")?.scrollIntoView({block:"nearest"});
      return true
   }
   timeline(){
      const ui=this.session18;
      return (this.past&&ui.selected&&!this.mask11?`<div class="panel18 private18">${esc(ui.selected[3])} · ${time(ui.selected[1])} ${action("back18","Back to review")}${action("clip18","Replay change")}</div>`:"")+super.timeline()+(this.tab===0&&!this.mask11&&!this.widget?this.coverage18():"")
   }
   render(){
     super.render();
     if(!this.data||this.config.shared17||this.widget||this.mask11)return;
     const frame=this.root.querySelector(".frame"),nav=frame?.querySelector("nav");
     if(!nav||frame.classList.contains("wall13"))return;
     frame.classList.add("centre18");
     if(this.tab===0){
       frame.classList.add("home18");
       frame.classList.toggle("summary18",!this.session18.full);
     }
     const choices=[0,8,1,12],names=this.isAf?["Tuis","Rook","Herhaling","Huishouding"]:["Home","Smoke","Replay","Household"];
     const more=document.createElement("div");more.className="extra18";
     for(const item of [...nav.querySelectorAll("button")]){
       const i=choices.indexOf(+item.dataset.do?.split(":")[1]);
       if(i<0)more.append(item);
       else{item.lastChild.textContent=names[i];item.setAttribute("aria-label",names[i]);item.title=names[i]}
     }
     nav.insertAdjacentHTML("beforeend",action("nav18",this.isAf?"Meer":"More",!!this.more18));
     nav.after(more);
     more.hidden=!(this.more18??(this.data.demo||!choices.includes(this.tab)));
     nav.scrollLeft=0;
   }
 }
}
