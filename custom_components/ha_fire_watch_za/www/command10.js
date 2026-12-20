// Household alarms are a separate live channel, including during playback.
export function command10(Base,{btn,esc,fmt,stamp,tm,polar,title}){
 const pin=r=>r.slice(0,4).join(),hour=3600;
 const tool=(key,text,primary=false)=>btn(key,null,text,primary?"primary":"ghost",esc(text));
 const box=(name,icon,body)=>`<section class="card pad section16">${title(name,icon)}${body}</section>`;
 const label=(d,af)=>({smoke:af?"Rook":"Smoke",gas:"Gas",carbon_monoxide:"CO"})[d.kind];
 const when=t=>t?stamp(t):"—";
 const word=(state,af)=>({on:af?"Alarm":"Alarm",off:af?"Geen alarm":"Clear",missing:af?"Ontbreek":"Missing",unavailable:af?"Onbeskikbaar":"Unavailable",restart:af?"Herbegin":"Restart"})[state]||(af?"Onbekend":"Unknown");
 const gap=d=>!["on","off"].includes(d.state);
 const glyph=kind=>`<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${kind==="smoke"?'<path d="M4 6h24l-3 6H7zm8 10c-6 4 5 6-1 11m9-11c-6 4 5 6-1 11M9 9h3m8 0h2"/>':'<circle cx="10" cy="11" r="5"/><circle cx="22" cy="8" r="3"/><circle cx="20" cy="22" r="6"/><path d="M14 10l5-1M13 15l3 3"/>'}</svg>`;
 function wind(h,b){
    if(!h||["unknown","conflict"].includes(h.level))return null;
    const [v,d]=h.levels?.[0]||[];
    return !(v>=5)||d==null?null:Math.abs((d-b+540)%360-180)<=30
 }
 return class extends Base{
   set hass(hass){
      super.hass=hass;
      if(this.isConnected)this.listen16();
      if(this.data&&!this.data.demo)this.update16()
   }
   connectedCallback(){super.connectedCallback();this.listen16()}
   disconnectedCallback(){clearTimeout(this.bootTimer202);this.pendingBoot202=null;this.stop16?.();super.disconnectedCallback()}
   listen16(){
      const c=this._hass?.connection;
      if(c===this.connection16)return;
      this.stop16?.();if(!c?.addEventListener)return;
      this.connection16=c;
      const lost=()=>{this.connectionEpoch16=(this.connectionEpoch16||0)+1;this.disconnected16=true;if(this.config.shared17){this.counts17=null;this.render()}else if(this.data)this.update16()};
      if(this.config.shared17)this.counts17=null;
      const ready=()=>{this.connectionEpoch16=(this.connectionEpoch16||0)+1;this.disconnected16=true;if(this.config.shared17){this.counts17=null;this.render()}else if(this.data)this.update16();this.read()};
      c.addEventListener("disconnected",lost);c.addEventListener("ready",ready);
      this.stop16=()=>{c.removeEventListener("disconnected",lost);c.removeEventListener("ready",ready);this.disconnected16=false;this.connection16=null;this.stop16=null}
   }
   get alarms16(){
      if(!this.admin||this.mask11)return [];
      return this.site16(this.place.id)
   }
   site16(key){
      if(!this.admin||this.mask11)return [];
      return (this.data.detectors16?.[key]||[]).map(d=>{
         if(this.data.demo)return d;
         const s=this._hass?.states?.[d.entity];
         if(this.lost16)return {...d,...this.lastSeen16?.get(d.entity)};
         const state=!s?"missing":["unknown","unavailable"].includes(s.state)?s.state:
           s.attributes?.device_class===d.kind&&["on","off"].includes(s.state)?s.state:"unknown";
         this.lastSeen16??=new Map();
         const prior=this.lastSeen16.get(d.entity)||d;
         const changed=Date.parse(s?.last_changed)/1000||d.changed;
         const live={state,changed,reported:Date.parse(s?.last_reported||s?.last_updated)/1000||d.reported,open:state==="off"?null:state==="on"?prior.open||changed||true:prior.open};
         this.lastSeen16.set(d.entity,live);
         return {...d,...live}
      })
   }
   get lost16(){return !this.data.demo&&(this.disconnected16||this.offline||this._hass?.connected===false||this._hass?.connection?.connected===false)}
   starting202(d){
      const boot=d.boots18?.at(-1);
      return !this.lost16&&!d.open&&gap(d)&&boot&&!["on","off"].includes(boot[1])&&
        (d.changed||0)<=boot[0]&&this.data.now>=boot[0]&&this.data.now-boot[0]<90&&boot[0]!==this.expired202
   }
   display202(d){
      return this.starting202(d)?(this.isAf?"Inisialisering · onbekend":"Initialising · unknown"):word(d.state,this.isAf)
   }
   strip16(){
      const af=this.isAf,a=this.alarms16,stale=this.lost16;
      if(!a.length)return "";
      const text=stale?(af?"Ontkoppel":"Disconnected"):this.data.demo?"Demo":af?"Regstreeks":"Live";
      return `<div class="mast16 ${stale?"lost16":""}"><span><i></i>${text}</span><b>${af?"Huishouding":"Household"}</b></div>`+a.map((d,i)=>{
         const key=stale?"stale":d.state;
         const state=(stale?(af?"Laaste · ":"Last · "):"")+(d.state==="on"?"▲ ":gap(d)?"? ":"✓ ")+this.display202(d);
         const warning=(gap(d)&&d.open?(af?" · Geen herstel":" · Unresolved"):"")+(d.storage_error?" · Save failed":"");
         const info=label(d,af)+" · "+d.room+" · "+state+warning;
         return `<button class="alarm16" data-state="${esc(key)}" data-do="room16:${i}" aria-label="${esc(info)}">${glyph(d.kind)}<span><small>${esc(d.room)}</small><b>${label(d,af)} <em>${state}${warning}</em></b><time>${when(stale?d.reported:d.changed)}</time></span></button>`
      }).join("")
   }
   update16(){
      if(!this.admin||this.mask11){
        this.lastSeen16?.clear();this.lastStrip16=this.lanesHtml16=null;
        if(!this.admin)this.data.detectors16={};
        this.root.querySelectorAll(".rooms16,.lane16,.site16,#drill16,.private17").forEach(x=>x.remove());
        this.root.querySelector(".strip16")?.replaceChildren();return
      }
      const bar=this.root.querySelector(".strip16");if(!bar)return;
      const boot=this.alarms16.find(d=>this.starting202(d))?.boots18.at(-1)[0];
      if(boot!==this.pendingBoot202){
        clearTimeout(this.bootTimer202);this.pendingBoot202=boot;
        if(boot)this.bootTimer202=setTimeout(()=>{
          this.expired202=boot;
          if(this.isConnected&&this.data)this.update16()
        },(90+boot-this.data.now)*1000)
      }
      const html=this.strip16();
      if(html===this.lastStrip16&&bar.firstChild)return;
      this.lastStrip16=html;
      for(const [i,d] of this.alarms16.entries()){
          const value=this.root.querySelector("#det16-"+i+" strong");
          if(value)value.textContent=this.lost16?"Disconnected · last snapshot":this.display202(d)
      }
      const tmp=document.createElement("template");tmp.innerHTML=html;
      if(bar.children.length!==tmp.content.children.length){bar.replaceChildren(tmp.content);return}
      Array.from(tmp.content.children).forEach((node,i)=>{
        const old=bar.children[i];if(node.isEqualNode(old))return;
        const focus=this.root.activeElement===old;old.replaceWith(node);if(focus)node.focus({preventScroll:true})
      })
   }
   history202(d,i){
      const rows=d.history||[], limit=this.session18.history202?.[i]||12;
      return rows.slice(-limit).reverse().map(([t,s,name])=>tool("jump15:"+t,stamp(t)+" · "+word(s,this.isAf)+(name?" · "+name:""))).join("")+
        (rows.length>limit?tool("older202:"+i,(this.isAf?"Wys ouer":"Show older")+" · "+(rows.length-limit)):"")
   }
   rooms16(){
      const af=this.isAf;
      if(!this.admin||this.mask11)return "";
      const a=this.alarms16,states=this._hass?.states||{};
      const sensors=a.map((d,i)=>{
        const health=Object.entries(d.health||{}).map(([k,id])=>{
            const s=states[id],name=k.replace("binary_","").replace("problem","fault");
            return esc(name+" · "+(s?.state??"—")+(s?.attributes?.unit_of_measurement||""))
        });
        return `<article id="det16-${i}" tabindex="-1"><h3>${esc(d.room)} · ${label(d,af)}</h3><strong>${this.lost16?"Disconnected · last snapshot":this.display202(d)}</strong>
         ${d.replaced?"<p>Replacement detected · previous routes held off. Review the mapping in Configure.</p>":""}
         <p>${health.join(" · ")||"No health readings reported"}</p>
         <small>${af?"Laaste verslag":"Last report"} · ${when(d.reported)}<br>${af?"Foonwaarskuwings":"Phone alerts"} · ${d.routes?d.routes+" selected":af?"Af":"Off"} ${esc(d.delivery||"")}</small>
         ${gap(d)&&d.open?"<p>Previous alarm has no reported clear.</p>":""}
         <details><summary>${af?"Besonderhede":"Mapping and history"}</summary>${esc(d.entity)}<p>${when(d.since)} · recording began</p>
         ${this.history202(d,i)}
         </details></article>`
      });
      return box(af?"Huishoudelike verklikkers":"Household detectors","home",`<div class="rooms16">${sensors.join("")}</div>
        <p>${af?"Slegs gerapporteerde alarmstatus. Volg die fisiese alarm.":"Reported alarm states only. Follow the physical alarm. An outage leaves the previous alarm unresolved."}</p>
        <div class="tools9"><a href="/config/integrations/integration/ha_fire_watch_za">${af?"Stel verklikkers op":"Configure detectors"}</a>${tool("drill16",af?"Stil oefening":"Silent household drill")}</div><div id="drill16" role="status"></div>`)
   }
   household(){return this.rooms16()+super.household()}
   async drill16(){
      const out=this.root.getElementById("drill16");if(!out)return;
      if(this.data.demo){out.textContent="Fictional preview · drill requires Home Assistant";return}
      const finish=this.begin15("drill16");
      try{
        const rows=await this._hass.callWS({type:"ha_fire_watch_za/dashboard",action:"drill16",place:this.place.id});
        finish(rows.map(x=>`<p><b>${esc(x.name)}</b> · Smoke ${esc(x.states[0])} · Gas ${esc(x.states[1])} · ${esc(x.events.flat().join(", ")||"—")}</p>`).join("")+"<strong>Simulation only · no messages or events sent</strong>")
      }catch{finish("Drill unavailable")}
   }
   report15(r){
     const html=super.report15(r);
     if(!r?.coverage16)return html;
     return html+"<details><summary>Source coverage at decision time</summary>"+Object.entries(r.coverage16).map(([k,v])=>`<p>${esc(k)} · ${!v.usable?"Excluded or missing":v.error?"Delayed · cached":v.checked?"Usable":"Unknown"} · checked ${when(v.checked)} · next check ${when(v.due)}</p>`).join("")+"</details>"
   }
   air12(){
      const rooms=this.snap.rooms14||[];
      return (rooms.length?box("Six-hour PM2.5 comparison","wind",rooms.map(d=>`<p><b>${esc(d.key)}</b> · earlier median ${fmt(d.baseline16," µg/m³",1)} · ${d.cover15} min covered · ${d.pairs16} pairs · indoor / outdoor change ${fmt(d.trend16?.[0],"",1)} / ${fmt(d.trend16?.[1]," µg/m³",1)}</p>`).join("")+"<small>Pairs within five minutes. Dashes indicate insufficient coverage. Changes cannot identify a smoke source.</small>"):"")+super.air12()
   }
   matrix11(){
      const places=this.choices11.map(([p])=>{
         const a=this.site16(p.id),s=this.data.snap[p.id]||{};
         return {p,alarm:a.filter(d=>d.state==="on").length,gaps:a.filter(gap).length+(s.failed?.length||0),regional:s.relevance||"unknown"}
      });
      const order=["priority","elevated","review","none","unknown"];
      const key=this.order16||"alarm";
      places.sort((a,b)=>key==="regional"?order.indexOf(a.regional)-order.indexOf(b.regional):b[key]-a[key]);
      return box("Property review","pin",`<div class="tools9">${["alarm","gaps","regional"].map((k,i)=>tool("order16:"+k,["Household alarms","Coverage gaps","Regional conditions"][i],key===k)).join("")}</div>`+places.map(x=>`<div class="site16">${tool("visit:"+x.p.id,x.p.name)}<span>${!this.site16(x.p.id).length?"Unmapped":this.lost16?"Disconnected":x.alarm+" alarms"}</span><span>${x.gaps} gaps</span><b>${esc(x.regional)}</b></div>`).join(""))+super.matrix11()
   }
   joint12(){
      const srcs=this.snap.contributors||[],src=this.source14?srcs.find(r=>this.sourceKey18(r.point)===this.source14):srcs[0],base=super.joint12();
      if(!src)return base;
      const [km,b]=polar(this.place.location,src.point),runs=[];
      this.forecast.forEach((h,i)=>{
         if(!wind(h,b))return;
         const v=h.levels[0][0],last=runs.at(-1);
         if(last&&last.to+hour===h.time){last.to=h.time;last.v.push(v)}
         else runs.push({from:h.time,to:h.time,i,v:[v]})
      });
      const h=this.forecast[this.h14??this.hour6??0];
      const available=this.frames.filter(f=>h&&f[0]<=h.time&&f[0]>=(src.point[7]??src.point[0])&&f[22]?.capture).slice(-12);
      const matches=available.map(f=>f[22].capture.forecast?.find(x=>x[0]===h.time)).map(r=>r?.[4]?wind({level:r[4],levels:[[r[2],r[3]]]},b):null).filter(v=>v!=null);
      const copy=`<p>${esc(src.point[3])} · ${fmt(km," km",1)} · surface wind towards ${esc(this.place.name)}</p>
      <div class="tools9">${runs.map(r=>tool("wind16:"+r.i,stamp(r.from)+" – "+stamp(r.to)+" · "+fmt(Math.min(...r.v),"")+"–"+fmt(Math.max(...r.v)," km/h"))).join("")||"No qualifying hours in available data"}</div>
      <p>${when(h?.time)} · ${matches.filter(Boolean).length} of ${matches.length} usable captures aligned · ${available.length-matches.length} excluded (legacy, conflict, missing, calm or outside forecast)</p>
      <small>First and last aligned hours · select to map. Captures may share one forecast. Geometry does not establish smoke arrival.</small>`;
      return box(this.isAf?"Windrigting per uur":"Wind alignment windows","wind",copy)+base
   }
   receipts16(){
      const {location,radius}=this.place,t=this.end,ref=this.memo16;
      if(ref?.t===t&&ref.rows===this.data.rows&&ref.only===this.only9&&ref.place===this.place&&ref.radius===radius)return ref.values;
      const values=this.observations121(t-21600,t).filter(r=>r[7]>t&&(!this.only9||this.only9.has(pin(r)))&&polar(location,r)[0]<=radius);
      this.memo16={t,rows:this.data.rows,only:this.only9,place:this.place,radius,values};
      return values
   }
   lateRows16(){return this.past?this.receipts16().filter(r=>this.layers[r[3]]):[]}
   draw12(o){
      super.draw12(o);
      if(!this.past||!this.ghost16)return;
      const {ctx,X,Y}=o;ctx.save();ctx.strokeStyle="#62e3ff";ctx.lineWidth=2;ctx.setLineDash([4,3]);
      for(const r of this.lateRows16()){ctx.beginPath();ctx.arc(X(r[2]),Y(r[1]),12,0,Math.PI*2);ctx.stroke()}
      ctx.restore()
   }
   lanes16(){
      const t=this.end;
      const lanes=this.alarms16.map(d=>{
        const rows=d.history||[],s=d.breaks?.some(([a,b])=>a<t&&t<b)?"unknown":rows.filter(x=>x[0]<=t).at(-1)?.[1];
        return `<div class="lane16"><strong>${esc(d.room)} · ${label(d,this.isAf)}</strong><span>${word(s,this.isAf)}</span><div>${rows.filter(x=>(!this.original17||x[0]<=t)&&Math.abs(t-x[0])<=12*hour).map(([at,status])=>`<button data-do="jump15:${at}" data-state="${esc(status)}" title="${stamp(at)} · ${word(status,this.isAf)}" aria-label="${stamp(at)} · ${word(status,this.isAf)}" style="left:${50+(at-t)/864}%">◆</button>`).join("")}</div></div>`
      });
      const later=this.original17?[]:this.lateRows16(),next=later.length?later.reduce((a,r)=>Math.min(a,r[7]),Infinity):null;
      const gapDay=(this.data.gaps||[]).map(Number).sort((a,b)=>a-b).find(d=>(d+1)*86400>t&&(d+1)*86400<this.data.now);
      let end=gapDay+1;while((this.data.gaps||[]).some(x=>+x===end))end++;
      return `<h3>${this.isAf?"Opname":"Recorded"} · ${stamp(t)}</h3>${lanes.join("")}
         <small>${lanes.length?"±12 h · centre is the cursor · state at last event · gaps remain unknown. ":""}Dashed cyan rings show later receipts, hidden by default.</small>
         <div class="tools9">${tool("ghost16","Later receipts · "+later.length,this.ghost16)}
         ${next&&next<=this.data.now?tool("jump15:"+next,"Next receipt · "+tm(next)):""}
         ${end*86400<this.data.now?tool("jump15:"+end*86400,"Jump past "+(end-gapDay)*24+" h archive gap · "+stamp(end*86400)):""}</div>`
   }
   studio12(){
      return box(this.isAf?"Geskiedenis":"Household and satellite history","clock",`<div id="lanes16">${this.lanes16()}</div>`)+super.studio12()
   }
   playAt(t){
      super.playAt(t);
      const node=this.root.getElementById("lanes16");if(node){
         const html=this.lanes16();
         if(html!==this.lanesHtml16){node.innerHTML=html;this.lanesHtml16=html}
      }
   }
   viewAction(a,b){
      if(!a.endsWith("16"))return super.viewAction(a,b);
      switch(a){
        case "room16":this.click("tab:12");this.root.getElementById("det16-"+b)?.focus();return true;
        case "drill16":this.drill16();return true;
        case "order16":this.order16=b;break;
        case "wind16":{
          const i=this.source14?this.snap.contributors.findIndex(r=>this.sourceKey18(r.point)===this.source14):0;
          if(i<0)return true;
          this.click("flow14:"+i);this.h14=this.hour6=+b;break
        }
        case "ghost16":this.ghost16=!this.ghost16;break;
        default:return false
      }
      this.render();return true
   }
   render(){
      super.render();this.lanesHtml16=null;
      const nav=this.root.querySelector("nav");
      if(!nav||!this.data||this.widget||this.mask11||!this.admin)return;
      const section=document.createElement("section");section.className="strip16";section.setAttribute("aria-live","polite");
      section.setAttribute("aria-label",this.isAf?"Huishoudelike alarms":"Household alarms");
      nav.after(section);this.update16()
   }
 }
}
