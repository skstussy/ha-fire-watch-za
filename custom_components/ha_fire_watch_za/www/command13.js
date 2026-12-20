// Companion feedback is a record of a notification, never a detector command.
export function command13(Base,{btn,esc,tm,stamp,fmt,polar,localize}){
 const H=3600,time=t=>Number.isFinite(t)&&t>0?stamp(t):"—";
 const act=(id,label,on=false)=>btn(id,null,label,on?"primary":"ghost",esc(label));
 const box=(tag,title,body,cls="")=>`<section class="panel18 fw19 ${cls}"><small class="tag18">${tag}</small><h3>${title}</h3>${body}</section>`;
 const levels={ios_fire:"iPhone · FireWatchZA.wav · critical 100%",ios_default:"iPhone · default · critical 100%",android_fire:"Android · Fire Watch ZA",android_alarm:"Android · alarm_stream",standard:"Standard"};
 const role={air:["Indoor PM2.5","Binne-PM2.5"],heat:["Heat","Hitte"],alarm:["Household","Huishouding"],official:["Published","Gepubliseer"],forecast:["Forecast","Voorspelling"],wind:["Wind","Wind"]};
 const shape=(a,b)=>Math.abs((a-b+540)%360-180);
 const track=(name,values)=>`<div class="row19"><strong>${esc(name)}</strong><div>${values.map(x=>`<span data-s="${x[0]}" title="${esc(x[1])}" aria-label="${esc(x[1])}">${x[0]}</span>`).join("")}</div></div>`;
 return class extends Base{
   l19(en,af){return this.isAf?af:en}
   get private19(){return this.data&&this.admin&&!this.mask11&&!this.config.shared17&&!this.widget}
   stopSound19(){
      if(this.sound19){this.sound19.pause();this.sound19.removeAttribute("src");this.sound19=null}
   }
   close17(){this.stopSound19();this.test19=null;this.clearPrint19();super.close17()}
   disconnectedCallback(){clearTimeout(this.settle19);this.stopSound19();this.clearPrint19();super.disconnectedCallback()}
   clearPrint19(){if(this.print19){URL.revokeObjectURL(this.print19);this.print19=null}}
   live19(){
     const el=this.root.querySelector(".strip16");
     if(!el)return;
     if(this.private19){
       this.alarms16.forEach((d,i)=>{
         const card=this.root.querySelector("#device19-"+i);
         if(!card)return;
         // HA also sends unrelated state changes. Leave unchanged accessibility nodes intact.
         const condition=this.lost16?"gap":d.state;
         if(card.dataset.condition!==condition)card.dataset.condition=condition;
         const write=(selector,value)=>{
           const node=card.querySelector(selector);
           if(node&&node.textContent!==value)node.textContent=value
         };
         write("strong",this.status19(d));
         write(".last19",time(d.reported));
         write(".changed19",time(d.changed))
       })
     }
     const old=el.parentNode.querySelector(".emergency19"),l=this.l19.bind(this);
     const rows=this.private19?this.alarms16.filter(d=>d.open||d.state==="on"):[];
     if(!rows.length){old?.remove();return}
     const alarm=rows.map(d=>{
       const delta=d.open&&Number.isFinite(d.open)?Math.max(0,Math.floor((this.data.now-d.open)/60)):null;
       const known=!this.lost16&&d.state==="on";
       const status=known?l("ALARM","ALARM"):l("UNRESOLVED","ONOPGELOS");
       return `<div><b>${status} · ${esc(d.room)} · ${esc(d.kind)}</b> <span>${delta==null?"":delta+" min · "}${l("Report","Verslag")} ${time(d.reported)} · ${esc(d.delivery||l("No outcome","Geen uitslag"))}</span></div>`
     }).join("");
     const node=old||document.createElement("section");node.className="emergency19";
     node.setAttribute("role","alert");
     const html=`<strong>${this.data.demo?l("DEMO","DEMO"):l("LIVE","REGSTREEKS")} · ${rows.length}</strong><div>${alarm}</div>${act("tab:12",l("Household","Huishouding"))}`;
     if(node.dataset.last!==html){node.innerHTML=html;node.dataset.last=html}
     if(!old)el.after(node)
   }
   update16(){
     const out=super.update16();
     if(!this.private19){this.test19=null;this.stopSound19();this.clearPrint19();this.root.querySelectorAll(".restricted19,.emergency19,#result19").forEach(x=>x.remove())}
     else this.live19();
     return out
   }
   status19(d){
     const l=this.l19.bind(this);
     return this.lost16?l("Disconnected","Ontkoppel"):d.state==="on"?l("Alarm","Alarm"):d.state==="off"?l("Clear","Normaal"):d.open?l("Unresolved","Onopgelos"):this.starting202(d)?this.display202(d):l("Unavailable","Onbeskikbaar")
   }
   rooms16(){
     const old=super.rooms16();
     return old&&this.private19?`<details class="details19 restricted19" id="mappings19"><summary>${this.l19("Mappings, live readings and history","Koppelings, regstreekse lesings en geskiedenis")}</summary>${old}</details>`:old
   }
   household(){
     return (this.private19?this.readiness19():"")+super.household()
   }
   readiness19(){
      if(!this.private19)return "";
      const l=this.l19.bind(this),devices=this.alarms16;
      const cards=devices.map((d,i)=>{
        const last=d.boots18?.at(-1),stale=this.lost16;
        const battery=(d.reports18||[]).flatMap(([t,,s])=>{const m=/battery\s+(\d+(?:\.\d+)?)(?:%|,|$)/i.exec(s);return m&&+m[1]<=100?[[t,+m[1]]]:[]}).slice(-12);
        const phones=d.phones19||[],summary=this.status19(d);
        const routes=phones.map((r,j)=>{
          const a=r.last;
          return `<div class="route19"><strong>${esc(r.phone.replace(/^mobile_app_/,"").replaceAll("_"," "))}</strong>
            <small>${r.online?l("Service available","Diens beskikbaar"):l("Service offline","Diens aflyn")} · ${esc(levels[r.profile]||r.profile)} · ${r.configured?l("Owner checked setup","Eienaar het opstelling nagegaan"):l("Setup unverified","Opstelling onbevestig")}</small>
            <p>${a?time(a.at)+" · "+esc(a.status):l("No recorded attempt","Geen aangetekende poging")}</p>
            <small>${l("App receipt","Toepontvangs")} · ${a?.receipt?time(a.receipt):a?.feedback?"?":"—"} · ${l("Seen","Gesien")} · ${time(a?.seen)}</small>
            ${r.online&&!d.open&&!this.data.demo?act("prepare19:"+i+"-"+j,l("Review phone test","Hersien foontoets")):""}</div>`
        }).join("");
        return `<article id="device19-${i}" class="device19" data-condition="${stale?"gap":d.state}">
         <small>${esc(d.kind.toUpperCase())} / ${String(i+1).padStart(2,"0")}</small>
         <h3>${esc(d.room)}</h3><strong>${summary}</strong>
         <p>${l("Changed","Verander")} · <span class="changed19">${time(d.changed)}</span><br>${l("Reported","Gerapporteer")} · <span class="last19">${time(d.reported)}</span></p>
         ${last?.[1]==="on"?`<p>${l("Active at startup · baseline only, no new activation sent","Aktief met aanvang · basislyn sonder nuwe aktivering")}</p>`:""}
         ${battery.length?`<details><summary>${l("Last battery sample","Laaste batterymeting")} · ${battery.at(-1)[1]}%</summary>${battery.map(([t,v])=>`<div>${time(t)} · ${v}%</div>`).join("")}</details>`:l("No battery samples","Geen batterymetings")}
         ${d.replaced?"<p>"+l("Replacement detected · review mapping","Vervanging bespeur · hersien koppeling")+"</p>":""}
         <hr>${routes||l("Phone alerts off","Foonwaarskuwings af")}
         ${d.calls19?.length?`<details><summary>${l("Recent attempts","Onlangse pogings")}</summary>${d.calls19.slice(-10).reverse().map(r=>`<p>${time(r.at)} · ${esc(r.phone)} · ${esc(r.status)}<br>${l("Receipt","Ontvangs")} ${time(r.receipt)} · ${l("Seen","Gesien")} ${time(r.seen)}</p>`).join("")}</details>`:""}
        </article>`
      }).join("");
      return box(this.data.demo?"DEMO / "+l("HOUSEHOLD","HUISHOUDING"):l("HOUSEHOLD / LIVE","HUISHOUDING / REGSTREEKS"),l("Detector readiness","Verklikkerstatus"),
       `<div class="devices19">${cards||l("No mapped detectors","Geen gekoppelde verklikkers")}</div>
       <div id="test19" role="status"></div><p>${l("An app receipt cannot verify sound or human response. Acknowledgement never clears an alarm.","Toepontvangs bevestig nie klank of reaksie nie. Erkenning beëindig geen alarm nie.")}</p>
       <div class="control18">${act("drill19",l("Silent drill","Stil oefening"))}${act("setup19",l("Sound setup","Klankopstelling"))}</div><div id="drill19" role="status"></div>`,"restricted19")
   }
   records17(){
      if(!this.private19)return super.records17();
      const l=this.l19.bind(this);
      return box(l("ONE SOUND / 6.75 s","EEN KLANK / 6.75 s"),l("Set up Fire Watch ZA","Stel Fire Watch ZA op"),
      `<details id="setup19"><summary>${l("Scan to download the public sound file","Skandeer om die openbare klanklêer af te laai")}</summary>
      <div class="devices19">${["iPhone","Android"].map((name,i)=>`<article class="device19"><img width="152" height="152" src="${this.asset("sound19-"+i+".svg")}" alt="${name} QR"><h3>${name}</h3>${i?l("Save to Notifications. Select this sound for the Fire Watch ZA channel once it exists. Alarm stream uses device settings.","Stoor in Notifications. Kies die klank vir die Fire Watch ZA-kanaal sodra dit bestaan. Die alarmstroom gebruik die fooninstellings."):l("Import FireWatchZA.wav into Companion Sounds. Keep its name. Critical alerts need permission and may override mute.","Voer FireWatchZA.wav in Companion Sounds in. Behou die naam. Kritieke kennisgewings vereis toestemming en kan stilmodus omseil.")}</article>`).join("")}</div>
      <p>${l("In detector options choose recipients and a profile. Save first, then mark setup checked only after checking the phone.","Kies ontvangers en ’n profiel in die verklikkeropsies. Stoor eers en bevestig dan die opstelling op die foon.")}</p></details>
      <div class="control18">${act("preview19",l("Play here · 8%","Speel hier · 8%"))}${act("stop19",l("Stop sound","Stop klank"))}</div>
      <small id="audio19">${l("Local preview only · lower your device volume first. Some devices control volume directly.","Plaaslike voorskou · verlaag eers die volume op die toestel.")}</small>`,"restricted19")+super.records17()
   }
   async phone19(key,confirm){
      const box=this.root.getElementById("test19");if(!box||!this.private19||this.data.demo)return;
      const [i,j]=key.split("-").map(Number),det=this.alarms16[i],phone=det?.phones19?.[j];
      if(!phone?.online||det.open)return;
      const l=this.l19.bind(this),token=this.test19;
      this.test19=null;
      if(confirm&&(!token||token.key!==key||token.box!==box))return;
      const item={entity:det.entity,profile:phone.profile,phone:phone.phone,stage:confirm?"confirm":"prepare",token:token?.token};
      box.textContent=l("Checking…","Kontroleer…");
      try{
       const r=await this._hass.callWS({type:"ha_fire_watch_za/dashboard",place:this.place.id,action:"test_phone19",item});
       if(!this.private19||box!==this.root.getElementById("test19"))return;
       if(confirm){box.textContent="TEST · "+r.status;return}
       this.test19={key,box,token:r.token};
       box.innerHTML=`<p>${esc(det.room)} · ${esc(det.kind)} → ${esc(phone.phone)} · ${esc(levels[phone.profile])}</p><strong>${l("This sends ONE real TEST notification. Critical sound may play at full volume even when muted.","Dit stuur EEN regte TOETS. Kritieke klank kan op volle volume speel, selfs in stilmodus.")}</strong><div class="control18">${act("cancelPhone19",l("Cancel","Kanselleer"))}${act("confirm19:"+key,l("Send TEST to this phone","Stuur TOETS na hierdie foon"))}</div>`;
       box.scrollIntoView({block:"nearest"})
      }catch{box.textContent=l("Unavailable, expired or in cooldown. Check before trying again.","Onbeskikbaar, verval of in wagtyd. Gaan na voor jy weer probeer.")}
   }
   draw12(o){
     super.draw12(o);
     const pin=this.session18.pin;
     if(!pin||this.mask11||!this.layers[pin[3]]||pin[0]>this.end||this.past&&this.original17&&(!pin[7]||pin[7]>this.end))return;
     const {ctx,X,Y}=o,x=X(pin[2]),y=Y(pin[1]);
     ctx.save();ctx.beginPath();ctx.arc(x,y,17,0,Math.PI*2);ctx.strokeStyle="#101823";ctx.lineWidth=5;ctx.stroke();ctx.strokeStyle="#fff2ba";ctx.lineWidth=2;ctx.stroke();ctx.restore()
   }
   get active18(){
     const pin=this.session18.pin;
     return super.active18||(pin?(this.snap.reserve19||[]).find(x=>this.sourceKey18(x.point)===this.sourceKey18(pin)):undefined)
   }
   placesView(){
     if(this.mask11)return super.placesView();
     const l=this.l19.bind(this);
     const order=this.data.places.map((p,i)=>{
       const alarms=this.site16(p.id),s=this.data.snap[p.id]||{},danger=alarms.some(d=>d.state==="on"||d.open),missing=!!s.failed?.length||!s.evaluated||alarms.some(d=>!["on","off"].includes(d.state));
       const since=this.checkpoint18(p)||this.data.now-86400;
       const snap=(this.data.archive?.[p.id]||[]).findLast(f=>f[0]<=since&&since-f[0]<H);
       const old=snap?.[22]?.capture?.forecast||[],current=s.outlook||[];
       const valid=x=>["supported","possible","none","conflict"].includes(x);
       const pairs=current.map(x=>[old.find(y=>y[0]===x.time)?.[4],x.level]).filter(x=>x.every(valid));
       const changed=pairs.filter(([a,b])=>a!==b).length;
       const priority=danger?0:missing?1:changed||s.run17?2:3;
       const point=s.contributors?.[0]?.point;
       return {priority,point,name:p.name,html:`<div class="entry19">${act("visit18:"+i,p.name)}<b>${l(["Alarm","Incomplete","Wind review","Routine"][priority],["Alarm","Onvolledig","Windoorsig","Roetine"][priority])}</b> ${time(s.evaluated)} · ${s.failed?.length?esc(s.failed.join(", ")):l("Checks","Kontroles")} · ${s.run17??"—"} h · ${l("Changed hours","Veranderde ure")} ${pairs.length?changed+"/"+pairs.length:"?"} ${point?" · "+fmt(polar(p.location,point)[0]," km",1):""}</div>`}
     }).sort((a,b)=>a.priority-b.priority);
     const groups=new Map();
     for(const x of order)if(x.point){
       const key=this.sourceKey18(x.point);
       if(!groups.has(key))groups.set(key,[]);
       groups.get(key).push(x.name)
     }
     const shared=[...groups.values()].filter(a=>a.length>1);
     return box(l("PLACES / SAST","PLEKKE / SAST"),l("Review first","Hersien eerste"),order.map(x=>x.html).join("")+`<p>${l("Shared leading observations","Gedeelde hoofwaarnemings")} · ${shared.length}</p>${shared.map(a=>"<p>"+a.map(esc).join(" · ")+"</p>").join("")}`)+super.placesView()
   }
   windChange19(){
     const l=this.l19.bind(this),s=this.snap,p=this.place,ui=this.session18,src=this.active18,row=src?.point||ui.pin;
     if(!row)return "";
     const key=this.sourceKey18(row),since=this.checkpoint18(p)||this.data.now-86400,base=Math.floor(this.data.now/H)*H;
     const before=this.frames.findLast(f=>f[0]<=since&&since-f[0]<H&&f[22]?.capture?.forecast);
     const cap=before?.[22]?.capture,mask=cap?.masks17?.find(([point])=>this.sourceKey18(point)===key)?.[1],lines=[];
     if(ui.pin&&!s.contributors?.includes(src))lines.push(src?l("Pinned source outside top 12","Vasgespelde bron buite top 12"):this.data.now-row[0]>21600?l("Source aged out","Bron te oud"):l("Pinned source absent from current evidence","Vasgespelde bron ontbreek"));
     if(row[7]>since)lines.push(l("New heat receipt","Nuwe hitteverslag")+" · "+time(row[7]));
     if(!mask||!cap||!src?.mask17)lines.push(l("No comparable capture at checkpoint","Geen vergelykbare opname by kontrolepunt"));
     else for(let i=0;i<(this.hours17||6);i++){
       const t=base+i*H,j=cap.forecast.findIndex(x=>x[0]===t),f=cap.forecast[j],h=this.forecast.find(x=>x.time===t);
       if(!f||!h||mask[j]===src.mask17[i])continue;
       const [speed,from]=h.levels?.[0]||[];
       const reason=p.require_pm&&h.pm==null?l("Required PM2.5 missing","Vereiste PM2.5 ontbreek"):[speed,from,f[2],f[3]].some(v=>v==null)?l("Incomplete wind","Onvolledige wind"):from!==f[3]?l("Wind turned","Wind het gedraai"):speed!==f[2]?l("Speed changed","Spoed verander"):p.require_pm&&f[1]!==h.pm?l("Particle condition changed","Deeltjietoestand verander"):l("Agreement or eligibility changed","Ooreenstemming of geskiktheid verander");
       lines.push(act("slot18:"+i,tm(t)+" · "+reason))
     }
     return box(l("PIN / CHANGE","PEN / VERANDERING"),l("Since review","Sedert oorsig"),`<small>${time(since)} · ${esc(row[5]||row[3])} · ${time(row[0])}</small><div class="control18">${lines.join(" ")||l("No comparable changes","Geen vergelykbare veranderings")}</div>
      <div class="control18">${act("mapPin19",l("View source on map","Wys bron op kaart"))}${act("pastPin19",l("Replay receipt","Speel ontvangs terug"))}${ui.pin&&s.contributors?.length?act("switch19",l("Switch to current leader","Skakel na voorste bron")):""}</div>`)
   }
   local19(){
     const l=this.l19.bind(this),frames=this.frames.slice(-72),byHour=new Map(),checks=new Map(),rows=[],errors=[];
     const floor=t=>Math.floor(t/H)*H;
     // Match only a forecast that was actually retained before the measured hour.
     for(const f of frames){
       const h=floor(f[0]),d=f[7]?.direction,v=f[7]?.wind,forecasts=checks.get(h)||[],issued=forecasts.at(-1),pair=issued?.[1];
       const good=d?.[1]!=null&&v?.[1]!=null&&floor(v[0])===h&&floor(d[0])===h;
       if(good&&v[1]>=5&&h>floor(this.data.now)-24)for(const [at,x] of forecasts){
          if(x[2]>=5)errors.push([Math.ceil((h-at)/H),shape(x[3],d[1])])
       }
       const score=good&&pair?.[2]>=5&&v[1]>=5&&pair[3]!=null?shape(pair[3],d[1]):null;
       const badge=!good?"?":v[1]<5?l("Calm","Kalm"):fmt(d[1],"°");
       byHour.set(h,[h,pair?.[3],badge,score,issued?Math.ceil((h-issued[0])/H):null,f[3],f[4],f[5],f[22]?.capture?.forecast?.find(x=>x[0]===h)?.[4],f[12]?.local?.time,f[12]?.indoor?.time]);
       for(const x of f[22]?.capture?.forecast||[])if(x[0]>f[0]&&x[2]!=null&&x[3]!=null)checks.set(x[0],[...(checks.get(x[0])||[]),[f[0],x]])
     }
     const end=floor(this.data.now);
     for(let i=0;i<24;i++){const t=end-i*H;rows.push(byHour.get(t)||[t])}
     const scores=rows.filter(x=>x[3]!=null);
     const sample=(val,t,h)=>val==null?"—":fmt(val,"",1)+"<br><small>"+(t?tm(t)+(floor(t)!==h?l(" · carried"," · oorgedra"):""):"?")+"</small>";
     const table=rows.map(([t,dir,local,error,lead,pm,outside,inside,aligned,ot,it])=>`<tr><td>${tm(t)}</td><td>${fmt(lead," h")}</td><td>${fmt(dir,"°")}</td><td>${local||"?"}</td><td>${fmt(error,"°")}</td><td>${fmt(pm,"",1)}</td><td>${sample(outside,ot,t)}</td><td>${sample(inside,it,t)}</td><td>${esc(aligned||"?")}</td></tr>`).join("");
     const leads=[1,3,24].map((n,i)=>{
       const a=errors.filter(([lead])=>lead>([0,1,3][i])&&lead<=n);
       return ["1 h","2–3 h","4–24 h"][i]+" · "+(a.length?Math.round(a.reduce((s,r)=>s+r[1],0)/a.length)+"° ("+a.length+")":"—")
     });
     return box(l("WIND / PARTICLES","WIND / DEELTJIES"),l("Measured and modelled","Gemeet en gemodelleer"),
       `<p>${scores.length}/24 ${l("paired hours · mean angular error by lead","gepaarde ure · gemiddelde hoekfout per tydperk")}</p><div class="metrics18">${leads.map(x=>"<span>"+x+"</span>").join("")}</div>
       <p>${l("PM2.5 in µg/m³ · first hourly snapshot with sample times. A gap gives no evidence of clean air.","PM2.5 in µg/m³ · eerste uurlikse opname met meettye. ’n Gaping bewys nie skoon lug nie.")}</p>
       <small>${!rows.some(x=>x[6]!=null)?l("Outdoor PM2.5 missing · ","Buite-PM2.5 ontbreek · "):""}${!rows.some(x=>x[7]!=null)?l("Indoor PM2.5 missing","Binne-PM2.5 ontbreek"):""}</small>
       <details><summary>${l("Hourly evidence","Uurlikse bewyse")}</summary><div class="scroll19"><table><thead><tr>${l(["SAST","Lead","Model","Station","Error","Model PM","Outside","Inside","Alignment"],["SAST","Vooruit","Model","Stasie","Fout","Model PM","Buite","Binne","Belyning"]).map(k=>"<th>"+k+"</th>").join("")}</tr></thead><tbody>${table}</tbody></table></div></details>`)
   }
   windLab(){
      if(this.mask11||this.widget)return super.windLab();
      const l=this.l19.bind(this),ui=this.session18;
      const extra=this.admin?`<details class="adjust19"><summary>${l("Simulation settings · minutes","Simulasie-instellings · minute")}</summary>${["a","b"].map(k=>`<div class="control18">${["cool","reset"].map(n=>`<label>${k.toUpperCase()} · ${n==="cool"?l("Cooldown","Wagtyd"):l("Reset","Herstel")}<input id="${n}${k}19" type="number" min="0" max="1440" value="${ui[n+k]??(n==="cool"?this.place.cool17??180:this.place.reset17??30)}"></label>`).join("")}</div>`).join("")}</details>`:"";
      const html=super.windLab().replace('<div id="response18"',extra+'<div id="response18"');
      return html.replace("</section>","</section>"+this.windChange19()+this.local19())
   }
   async request18(action,item){
     if(action==="compare18"){
       for(const k of ["coola","coolb","reseta","resetb"]){
         const v=this.root.getElementById(k+"19");
         if(v)item[k]=v.value
       }
     }
     return super.request18(action,item)
   }
   decisions19(result){
     const l=this.l19.bind(this);
     return `<p>${result.prior19?.length||0} · ${l("earlier or unknown settings","vroeëre of onbekende instellings")}</p>`+result.results.map(r=>{
       const rows=r.decisions||[];
       return `<details><summary>${r.hours} h · ${l("Reasons","Redes")} · ${r.cooldown} / ${r.reset} min</summary>
         <small>+ ${l("match","belyn")} · − ${l("no match","geen belyning")} · ? ${l("unknown","onbekend")}</small>
         <div class="reasons19">${rows.slice().reverse().map(([t,reason,n,flags])=>act("when19:"+t,time(t)+" · "+(this.isAf?({event:"gebeurtenis",unknown:"onbekend",short:"te kort",latched:"reeds aktief",cooldown:"wagtyd"}[reason]||reason):reason)+" · "+n+" h · "+flags+(result.prior19?.includes(t)?" *":""))).join("")}</div></details>`
     }).join("")
   }
   compareDays(){
     const html=super.compareDays(),l=this.l19.bind(this);
     if(this.mask11||this.widget||!this.session18.a||!this.session18.b)return html;
     const ui=this.session18;
     return html.replace('<div class="duo18">',`<label class="splitLabel19">${l("Slide between A and B","Skuif tussen A en B")}<input id="split19" type="range" min="0" max="100" value="${ui.split??50}"></label>
     <div class="duo18 overlap19" style="--split:${ui.split??50}%">`).replace("</section>",'<div id="diff19"></div></section>')
   }
   attachComparison(){
     super.attachComparison();
     const node=this.root.getElementById("diff19");if(!node||this.mask11)return;
     const ui=this.session18,l=this.l19.bind(this);
     const at=t=>new Map(this.observations121(t-6*H,t).filter(r=>polar(this.place.location,r)[0]<=this.place.radius&&(ui.later||r[7]&&r[7]<=t)).map(r=>[this.sourceKey18(r),r]));
     const a=at(ui.a),b=at(ui.b),list=[];
     for(const [k,r] of b)if(!a.has(k))list.push([r,r[0]<=ui.a&&r[7]>ui.a?l("Later receipt","Later ontvang"):l("Only in B","Slegs in B")]);
     for(const [k,r] of a)if(!b.has(k))list.push([r,r[0]<=ui.b-6*H?l("Outside B window","Buite B-tydperk"):l("Only in A","Slegs in A")]);
     const labels=[...this.root.querySelectorAll(".overlap19 .legend18")].map(x=>esc(x.textContent));
     node.innerHTML=`<p>A · ${time(ui.a)} · ${labels[0]}<br>B · ${time(ui.b)} · ${labels[1]}</p><details><summary>${list.length} · ${l("Observation differences","Waarnemingsverskille")}</summary>
        <p>${l("Leaving a window never establishes a fire is out.","Die einde van ’n tydperk bewys nie dat ’n brand geblus is nie.")}</p>${list.slice(0,ui.diffLimit||25).map(([r,label])=>act("when19:"+(ui.later?r[0]:r[7]||r[0]),label+" · "+time(r[0])+" · "+r[3]+" "+(r[5]||""))).join("")}
        ${list.length>(ui.diffLimit||25)?act("diff19",l("Load more","Laai meer")):""}</details>`;
     const slider=this.root.getElementById("split19");
     if(slider)slider.oninput=()=>{ui.split=+slider.value;this.root.querySelector(".overlap19")?.style.setProperty("--split",ui.split+"%")}
   }
   dataTracks19(){
     const l=this.l19.bind(this),end=this.end,hour=Math.floor(end/H)*H,at=hour-11*H;
     const slots=Array.from({length:12},(_,j)=>[at+j*H,Math.min(end,at+(j+1)*H-1)]);
     const checks=(label,fn)=>track(label,slots.map(([a,b])=>{const v=fn(a,b);return [v,tm(a)+" · "+v]}));
     const sat=["N20","N21","MODIS"].map(k=>{
        const src=(this.data.coverage||[]).filter(r=>r[1]===k&&r[0]<=end);
        return checks(k,(a,b)=>{
          const rows=src.filter(r=>r[0]>=a&&r[0]<=b);
          if(rows.length)return rows.every(r=>r[2])?"✓":"×";
          const prev=src.findLast(r=>r[0]<a);
          return prev?.[3]>b?"·":"?"
        })
     });
     const frames=this.frames.filter(f=>f[0]>=at&&f[0]<=end);
     const sensors=[l("Outdoor","Buite"),l("Indoor","Binne")].map((label,i)=>checks(label,(a,b)=>frames.some(f=>{const t=f[12]?.[i?"indoor":"local"]?.time;return t>=a&&t<=b&&f[i+4]!=null})?"✓":"?"));
     const rooms=this.alarms16.map(d=>checks(d.room+" · "+d.kind,(a,b)=>{
       const h=d.history||[],s=h.findLast(x=>x[0]<=a)?.[1];
       return !["on","off"].includes(s)||d.breaks?.some(x=>x[0]<b&&x[1]>a)||h.some(([t,x])=>t>a&&t<=b&&!["on","off"].includes(x))?"?":"✓"
     }));
     return `<details class="details19"><summary>${l("Source and detector coverage","Bron- en verklikkerdekking")}</summary>
       <small>${tm(at)} → ${tm(hour)} · SAST · ✓ ${l("sample or known","meting of bekend")} · × ${l("failed","misluk")} · · ${l("not due","nie nodig")} · ? ${l("unknown","onbekend")}</small>
       ${[...sat,...sensors,...rooms].join("")}</details>`
   }
   history19(){
     const l=this.l19.bind(this),ui=this.session18;
     return `<details class="details19"><summary>${l("Incident timeline & print","Voorvaltydlyn en druk")}</summary>
      <p>${l("Events share a clock. Their causes may be unrelated.","Gebeurtenisse deel ’n tydlyn. Oorsake kan verskil.")}</p>
      <div class="control18"><label>${l("Hours before cursor","Ure voor wyser")}<select id="length19">${[6,12,24,48].map(h=>`<option ${h===(ui.length||6)?"selected":""}>${h}</option>`).join("")}</select></label>
      ${Object.entries(role).filter(([k])=>k==="air"?this.airPrivate:this.private19||!["alarm","official"].includes(k)).map(([k,v])=>`<label><input type="checkbox" id="cat19${k}" ${ui.categories?ui.categories.includes(k)?"checked":"":k==="alarm"||k==="air"?"":"checked"}>${v[+!!this.isAf]}</label>`).join("")}</div>
      <div class="control18">${act("list19",l("Show timeline","Wys tydlyn"))}${this.private19?act("print19",l("Preview redacted report","Voorskou van geredigeerde verslag")):""}</div>
      <div id="result19" role="status"></div></details>`
   }
   collect19(){
     const ui=this.session18,read=id=>this.root.getElementById(id),t=this.end;
     ui.length=Number(read("length19").value);
     ui.categories=Object.keys(role).filter(k=>read("cat19"+k)?.checked);
     const from=t-ui.length*H,rows=[];
     const put=(k,v,s,publicText=s)=>{if(ui.categories.includes(k)&&v>=from&&v<=t)rows.push([v,k,s,publicText])};
     const l=this.l19.bind(this);
     for(const r of this.receipts18){
       const source=["N20","N21","MODIS"].includes(r[3])?r[3]:"FIRMS";
       if(r[0]<=t&&r[7]<=t){
         put("heat",r[0],source+l(" · heat observed"," · hitte waargeneem"));
         if(r[7]>r[0])put("heat",r[7],source+l(" · received · observed "," · ontvang · waargeneem ")+time(r[0]))
       }
     }
     for(const f of this.frames)if(f[0]>=from&&f[0]<=t){
       put("wind",f[0],fmt(f[1]," km/h")+" · "+fmt(f[2],"°")+" · "+l("model","model"));
       if(f[22]?.capture?.forecast?.length)put("forecast",f[0],l("Forecast capture · PM2.5 ","Voorspelling · PM2.5 ")+fmt(f[3]," µg/m³",1))
     }
     if(this.airPrivate&&ui.categories.includes("air")){
       const samples=this.samples20(t).filter(r=>r[0]>=from);
       put("air",t,l("Reports retained (up to 24 h)","Behoue verslae (tot 24 u)")+" · "+samples.length+" · "+l("Gaps","Gapings")+" "+samples.filter((r,i)=>i&&r[0]-samples[i-1][0]>this.feed20.gap).length);
       for(const [a,v,saved] of samples)put("air",a,l("Automatic","Outomaties")+" · "+fmt(v," µg/m³",1)+" · "+time(saved));
       for(const r of this.notes20(t))if(r.kind==="reading")put("air",r.at,l("Manual","Handmatig")+" · "+fmt(r.pm25," µg/m³",1)+" · "+time(r.entered))
     }
     if(this.private19){
       for(const d of this.alarms16)for(const [v,state] of d.history||[])put("alarm",v,d.room+" · "+d.kind+" · "+state,d.kind+" · "+state);
       for(const x of this.notices17)put("official",x.time,x.publisher+" · "+x.title+" · "+x.status,l("Manual citation","Handmatige verwysing")+" · "+x.status)
     }
     return rows.sort((a,b)=>b[0]-a[0])
   }
   list19(print=false){
     const el=this.root.getElementById("result19"),l=this.l19.bind(this);
     if(!el||this.mask11||print&&!this.private19)return;
     this.clearPrint19();
     const rows=this.collect19(),t=this.end,start=t-this.session18.length*H;
     const title=time(start)+" → "+time(t)+" SAST";
     const gaps=(this.data.gaps||[]).filter(x=>+x>=Math.floor(start/86400)&&+x<=Math.floor(t/86400)).length;
     const partial=gaps||this.data.truncated||start<this.data.now-(this.data.window||this.retention*24)*H;
     const detail=`<p>${title} · ${rows.length} · ${partial?l("Partial archive","Onvolledige argief"):l("Available records only","Slegs beskikbare rekords")} · ${l("Missing archive days","Ontbrekende argiefdae")} ${gaps}</p>`;
     const shown=rows.slice(0,print?2000:200);
     if(!print){
       el.innerHTML=detail+`<div class="reasons19">${shown.map(([v,k,s])=>act("when19:"+v,time(v)+" · "+role[k][+!!this.isAf]+" · "+s)).join("")}</div>`+(rows.length>shown.length?l("Latest 200 shown","Jongste 200 gewys"):"");return
     }
     const body=`<h2>Fire Watch ZA · ${l("Private review","Privaat oorsig")}</h2>${detail}
       <p>${l("Satellite heat is unconfirmed. Model wind and particles cannot establish exposure. Missing data cannot establish resolution.","Satelliethitte is onbevestig. Modelwind en deeltjies bewys nie blootstelling nie. Ontbrekende data bewys nie dat ’n brand geblus is nie.")}</p>
       ${rows.length>shown.length?"<p>"+l("Latest 2000 rows only","Slegs die jongste 2000 rye")+"</p>":""}
       <a href="https://firms.modaps.eosdis.nasa.gov/">NASA FIRMS</a> · <a href="https://open-meteo.com/">Open-Meteo / CAMS</a> · HA
       ${shown.map(([v,k,,s])=>"<p>"+time(v)+" · "+role[k][+!!this.isAf]+" · "+esc(s)+"</p>").join("")}`;
     this.print19=URL.createObjectURL(new Blob(['<!doctype html><meta charset="utf-8"><title>Fire Watch ZA</title><style>body{max-width:800px;margin:5%;font:15px/1.45 system-ui}p{break-inside:avoid}</style>'+body],{type:"text/html"}));
     el.innerHTML=`<div class="reasons19">${body}</div><a href="${this.print19}" download="fire-watch-review.html">${l("Save local print view","Stoor plaaslike drukaansig")}</a>`
   }
   studio12(){
     const out=super.studio12();
     if(this.mask11||this.widget)return out;
     return out.replace("</section>","</section>"+this.history19())+this.dataTracks19()
   }
   refreshSide19(){
     const side=this.root.querySelector(".side");
     if(!side)return;
     clearTimeout(this.settle19);
     if(this.widget||!this.past||this.mask11||this.tab!==1||side.contains(this.root.activeElement)){
       side.innerHTML=this.widget?this.archivedPanel():this.sidebar();return
     }
     // Update cursor evidence synchronously. Rebuild the long archive only after scrubbing settles.
     if(!side.querySelector(".moving19")){
       this.clearPrint19();
       this.lanesHtml16=null;
       side.innerHTML='<section class="panel18 moving19"><div id="lanes16"></div><div id="compare12"></div><div id="evidence15"></div></section>'
     }
     const end=this.end,scope=this.scope18;
     this.settle19=setTimeout(()=>{
       if(!this.isConnected||!this.data||this.mask11||this.config.shared17||this.tab!==1||side!==this.root.querySelector(".side")||end!==this.end||scope!==this.scope18)return;
       side.innerHTML=this.sidebar();
       if(this.isAf)localize(side)
     },180)
   }
   sidebar(){
     const html=super.sidebar();
     if(this.mask11||this.widget||this.layout==="wall")return html;
     const l=this.l19.bind(this),ui=this.session18;
     return `<div class="sheet19">${act("sheet19",ui.fold?l("Show details","Wys besonderhede"):l("Collapse details","Vou besonderhede toe"),ui.fold)}<small>${this.past?time(this.end)+" SAST":l("Local evidence","Plaaslike bewyse")}</small></div>`+html
   }
   async change(el){
     if(/^(cool|reset)[ab]19$/.test(el.id)){
       const ui=this.session18;ui[el.id.slice(0,-2)]=Math.max(0,Math.min(1440,Math.round(+el.value||0)));el.value=ui[el.id.slice(0,-2)];
       ui.output=null;this.sequence18=(this.sequence18||0)+1;this.root.getElementById("response18")?.replaceChildren();return
     }
     if(el.id==="split19")return;
     if(el.id==="length19"||el.id?.startsWith("cat19")){this.clearPrint19();this.root.getElementById("result19")?.replaceChildren();return}
     return super.change(el)
   }
   async drill19(){
     if(!this.private19||this.data.demo)return;
     const el=this.root.getElementById("drill19");
     if(!el)return;
     try{
       const r=await this._hass.callWS({type:"ha_fire_watch_za/dashboard",action:"exercise18",place:this.place.id,item:{}});
       if(this.private19&&el.isConnected)el.textContent=r.filter(x=>x[1]).length+" / "+r.length+" · "+this.l19("Fictional drill · No messages or automation events sent.","Oefening · Geen boodskappe of outomatiseringsgebeure gestuur nie.")
     }catch{el.textContent=this.l19("Drill unavailable","Oefening onbeskikbaar")}
   }
   click(key){
     const [a,b]=key.split(":");
     if(a==="room16"){
       const result=super.click(key),details=this.root.getElementById("mappings19");
       if(details){details.open=true;this.root.getElementById("det16-"+b)?.focus()}
       return result
     }
     if(!a.endsWith("19"))return super.click(key);
     if(!this.data||this.mask11||this.widget||this.config.shared17)return;
     const ui=this.session18,l=this.l19.bind(this);
     if(a==="sheet19"){ui.fold=!ui.fold;this.root.querySelector(".frame")?.classList.toggle("fold19",!!ui.fold);const e=this.root.querySelector(".sheet19 button");if(e){e.textContent=ui.fold?l("Show details","Wys besonderhede"):l("Collapse details","Vou besonderhede toe");e.setAttribute("aria-label",e.textContent);e.setAttribute("aria-expanded",String(!ui.fold))}return}
     if(a==="list19"||a==="print19"){this.list19(a==="print19");return}
     if(a==="when19"){if(!Number.isFinite(+b))return;this.stop();this.tab=1;this.span=this.retention*24;this.original17=true;this.received=false;this.cursor=Math.max(this.data.now-this.span*H,Math.min(+b,this.data.now));this.ensureHistory();this.render();this.root.querySelector(".map")?.scrollIntoView({block:"nearest"});return}
     if(a==="switch19"){ui.pin=this.snap.contributors?.[0]?.point;this.render();return}
     if(a==="mapPin19"||a==="pastPin19"){
       const p=this.active18?.point||ui.pin;if(!p)return;
       ui.pin=p;this.map.focus(p[1],p[2],11);this.layers[p[3]]=true;
       if(a==="pastPin19")this.click("when19:"+(p[7]||p[0]));
       else{this.tab=0;this.cursor=null;this.render()}
       this.root.querySelector(".map")?.scrollIntoView({block:"nearest"});return
     }
     if(a==="diff19"){ui.diffLimit=(ui.diffLimit||25)+25;this.attachComparison();const e=this.root.querySelector("#diff19 details");if(e)e.open=true;return}
     if(a==="page19"){ui.page=Math.max(0,+b);this.render();const e=this.root.querySelector(".moments14")?.closest("details");if(e){e.open=true;e.scrollIntoView({block:"nearest"})}return}
     if(!this.private19)return;
     if(a==="drill19"){if(this.data.demo)this.root.getElementById("drill19").textContent=l("Open in Home Assistant for a silent drill","Open in Home Assistant vir ’n stil oefening");else this.drill19();return}
     if(a==="setup19"){const e=this.root.getElementById("setup19");e.open=!e.open;e.scrollIntoView({block:"nearest"});return}
     if(a==="preview19"){
       const out=this.root.getElementById("audio19");if(!out)return;
       this.stopSound19();const sound=new Audio(this.data.demo?"https://github.com/skstussy/ha-fire-watch-za/releases/download/v2.1.0/FireWatchZA-Android.wav":this.asset("FireWatchZA-Android.wav"));
       this.sound19=sound;sound.volume=.08;
       sound.onended=()=>{out.textContent=l("Preview finished","Voorskou klaar");this.sound19=null};
       sound.play().then(()=>{out.textContent=l("Local preview","Plaaslike voorskou")}).catch(()=>{out.textContent=l("Preview unavailable","Voorskou onbeskikbaar")});return
     }
     if(a==="stop19"){this.stopSound19();this.root.getElementById("audio19").textContent=l("Stopped","Gestop");return}
     if(a==="confirm19"||a==="prepare19"){this.phone19(b,a==="confirm19");return}
     if(a==="cancelPhone19"){this.test19=null;this.root.getElementById("test19")?.replaceChildren()}
   }
   render(){
     clearTimeout(this.settle19);this.stopSound19();this.test19=null;this.clearPrint19();
     super.render();
     if(!this.data||this.config.shared17||this.mask11||this.widget)return;
     const frame=this.root.querySelector(".frame");
     if(!frame||frame.classList.contains("wall13"))return;
     frame.classList.add("centre19");
     frame.classList.toggle("fold19",!!this.session18.fold);
     this.live19();
     const content=frame.querySelector(".content"), banner=content?.querySelector(":scope>.banner12"), log=content?.querySelector(":scope>.horizon18");
     if(banner&&log&&frame.classList.contains("summary18")&&!banner.classList.contains("panel7")){
       const lead=document.createElement("div");lead.className="lead19";
       log.before(lead);lead.append(log,banner)
     }
     const tags=frame.querySelector(".horizon18 .tag18");
     if(tags)tags.textContent=this.l19("WATCH LOG","WAGLOG")+"   /   "+this.place.name+"   ·   "+this.place.radius+" km";
     const pin=this.session18.pin;
     if(pin&&this.tab<2&&(!this.past||pin[0]<=this.end&&(!this.original17||pin[7]&&pin[7]<=this.end))){
       const map=frame.querySelector(".map"),label=document.createElement("div");
       label.className="pin19";label.textContent="◆ "+(pin[5]||pin[3])+" · "+time(pin[0]);map?.after(label)
     }
   }
 }
}
