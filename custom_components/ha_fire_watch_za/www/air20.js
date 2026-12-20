// Air review for the private dashboard. Model, instrument and manual data stay separate.
export function airReview(Base,{esc,tm,stamp,fmt}){
 const H=3600, when=t=>t?stamp(t):"—", num=v=>fmt(v,"",1);
 const act=(a,text,primary=false)=>`<button type="button" class="${primary?"primary":"ghost"}" data-do="${a}">${esc(text)}</button>`;
 const types={reading:["Reading","Meting"],move:["Move monitor","Skuif monitor"],cooking:["Cooking","Kosmaak"],cleaning:["Cleaning","Skoonmaak"],opening:["Window","Venster"],purifier:["Purifier","Lugsuiweraar"]};
 const context={temp20:["Temperature","Temperatuur"],humidity20:["Humidity","Humiditeit"],co20:["CO","CO"],co2_20:["CO₂","CO₂"],tvoc20:["TVOC","TVOC"],hcho20:["HCHO","HCHO"]};
 const tag=(a,b)=>`<span class="tag20">${esc(a)}</span><h3>${esc(b)}</h3>`;
 const sast=t=>new Date((t+7200)*1000).toISOString().slice(0,16);
 const field=(label,id,type,value="",extra="")=>`<label>${esc(label)}<input type="${type}" id="${id}" value="${esc(String(value))}" ${extra}></label>`;
 function series(points,x,y,gap){
    return points.map(([t,v],i,a)=>`${i&&t-a[i-1][0]<=gap?"L":"M"}${x(t)},${y(v)}`).join(" ")
 }
 return class extends Base{
   get airPrivate(){return this.private19&&this.layout!=="wall"}
   get feed20(){return this.airPrivate?this.data.air20?.[this.place.id]||{}:{}}
   notes20(end,all=false){
     const raw=(this.feed20.journal||[]).filter(r=>r.entered<=end&&r.at<=end);
     const replaced=new Set(raw.map(x=>x.correct));
     return raw.filter(x=>all||!replaced.has(x.id)).sort((a,b)=>b.at-a.at||b.entered-a.entered)
   }
   samples20(end){
     return (this.feed20.trace||[]).filter(([at,,saved])=>at<=end&&saved<=end&&at>end-86400)
   }
   summary20(end){
     const r=this.samples20(end).at(-1), l=this.l19.bind(this), m=this.notes20(end).find(x=>x.kind==="reading");
     if(r&&end-r[0]<=(this.feed20.gap||600))return num(r[1])+" µg/m³ · "+tm(r[0]);
     return m&&end-m.at<1800?l("Manual","Handmatig")+" · "+num(m.pm25)+" · "+tm(m.at):l("No recent reading","Geen onlangse meting")
   }
   chart20(){
     const d=this.feed20, t=this.data.now, l=this.l19.bind(this), span=this.session18.duration20||6, start=t-span*H;
     const samples=this.samples20(t).filter(r=>r[0]>=start);
     const manual=this.notes20(t).filter(r=>r.at>=start&&r.kind==="reading");
     const heat=this.receipts18.filter(r=>r[7]>=start&&r[7]<=t&&r[0]<=t);
     const model=this.frames.filter(f=>f[0]>=start&&f[0]<=t&&Number.isFinite(f[3])).map(f=>[f[0],f[3]]);
     const limit=this.place.indoor_limit??35, ceiling=Math.max(20,Math.ceil(Math.max(limit,...samples.map(r=>r[1]),...manual.map(r=>r.pm25),...model.map(r=>r[1]))/10)*10);
     const x=a=>+(40+724*(a-start)/(t-start)).toFixed(1),y=a=>+(160-133*a/ceiling).toFixed(1);
     const ticks=[0,.25,.5,.75,1];
     const label=l("Measured PM2.5, spot checks and regional model","Gemete PM2.5, kolmetings en streekmodel");
     const receipts=[...new Set(heat.map(r=>Math.round(x(r[7])/5)*5))];
     const empty=!samples.length&&!manual.length&&!model.length;
     return `<section class="panel20 timeline20"><div class="row20"><div>${tag("PM2.5   /   µg/m³   ·   SAST",l("Home and regional air","Tuis- en streeklug"))}</div>
       <div class="switch20">${[6,12,24].map(h=>act("period20:"+h,h+" h",h===span)).join("")}</div></div>
       <div class="keys20"><span>━ ${l("Indoor","Binne")}</span><span>┄ ${l("Model","Model")}</span><span>◆ ${l("Spot check","Kolmeting")}</span><span>▲ ${l("Heat receipts","Hitteverslae")} · ${heat.length}</span></div>
       <div class="graph20" tabindex="0"><svg role="img" aria-label="${label}" viewBox="0 0 800 242">
       ${[0,.5,1].map(a=>`<path d="M40 ${y(a*ceiling)}H764" stroke="currentColor" opacity=".2"/><text x="30" y="${y(a*ceiling)+4}" text-anchor="end">${a*ceiling}</text>`).join("")}
       ${ticks.map(a=>`<text x="${x(start+(t-start)*a)}" y="234" text-anchor="middle">${tm(start+(t-start)*a)}</text>`).join("")}
       <path d="M40 ${y(limit)}H764" stroke="var(--orange)" stroke-dasharray="3 7" opacity=".65"/>
       <path d="${series(model,x,y,5400)}" stroke="var(--blue)" fill="none" stroke-width="2" stroke-dasharray="6 5"/>
       ${model.map(([a,v])=>`<circle fill="var(--blue)" cx="${x(a)}" cy="${y(v)}" r="3"/>`).join("")}
       <path d="${series(samples,x,y,d.gap||600)}" stroke="var(--aqua20)" fill="none" stroke-width="3"/>
       ${samples.map(([a,v,,wind])=>`<circle cx="${x(a)}" cy="${y(v)}" r="2.8" fill="var(--aqua20)"><title>${tm(a)} · ${num(v)}</title></circle>
       <text x="${x(a)}" y="205" text-anchor="middle" fill="var(--aqua20)">${wind==null?"?":wind?"↑":"·"}</text>`).join("")}
       ${manual.map(m=>`<path d="M${x(m.at)} ${y(m.pm25)}m0 -6 6 6 -6 6 -6 -6z" fill="var(--gold20)"><title>${tm(m.at)} · ${num(m.pm25)}</title></path>`).join("")}
       ${receipts.map(px=>`<path fill="var(--receipt20,var(--orange))" d="M${px} 171l5 9h-10z"/>`).join("")}
       </svg></div>
       <p>${samples.length} ${l("reports","verslae")} · ${manual.length} ${l("spot checks","kolmetings")} · ${l("Indoor limit","Binnelimiet")} ${limit} µg/m³ · ↑ ${l("aligned wind","belynde wind")} · ? ${l("unknown","onbekend")}</p>
       ${empty?"<p>"+l("No retained samples in this interval.","Geen metings in dié tydperk nie.")+"</p>":""}
       <details><summary>${l("Inspect the timeline","Bekyk die tydlyn")}</summary><div class="list20">${[
       ...samples.map(([at,v,,w])=>[at,l("Indoor","Binne")+" · "+num(v)+" · "+(w==null?"?":w?"↑":"—")]),
       ...manual.map(m=>[m.at,l("Manual","Handmatig")+" · "+num(m.pm25)+" · "+m.room]),
       ...model.map(([at,v])=>[at,l("Model","Model")+" · "+num(v)]),
       ...heat.slice(0,128).map(r=>[r[7],l("Heat receipt","Hitteverslag")+" · "+r[3]])].sort((a,b)=>b[0]-a[0]).map(([a,v])=>act("when19:"+a,when(a)+" · "+v)).join("")}</div></details></section>`
   }
   intro20(){
      const d=this.feed20,p=this.place,s=this.snap,l=this.l19.bind(this),t=this.data.now;
      const live=d.fresh&&t-d.last<=d.gap, mapped=!!p.indoor_pm;
      const pm=live?s.indoor:null, log=this.notes20(t), last=log.find(x=>x.kind==="reading");
      const title=!mapped?l("No indoor feed","Geen binnemeting"):!live?l("Reports interrupted","Verslae onderbreek"):d.settled>t?l("Monitor settling","Monitor stabiliseer"):d.active?l("Rise under review","Toename in oorsig"):d.start?l("Rise pending","Toename hangend"):d.base==null?l("Learning baseline","Bepaal basislyn"):l("Tracking indoor air","Binnelugmeting");
      const part=s.particles?.pm10_in;
      const cells=[["PM10",part?.value,"µg/m³",part?.time],...Object.entries(context).map(([k,n])=>{const [at,v,u]=d.context?.[k]||[];return [n[+!!this.isAf],v,u,at]})];
      const valid=cells.filter(r=>r[1]!=null), display=valid.length?valid:[[l("Regional PM2.5","Streek-PM2.5"),s.pm,"µg/m³",null],[l("Outdoor PM2.5","Buite-PM2.5"),s.local,"µg/m³",s.local_time]];
      const subtitle=d.active&&!live?l("Open rise · missing evidence","Oop toename · bewyse ontbreek"):live?l("Last report","Laaste verslag")+" · "+when(d.last):last?l("Last manual PM2.5","Laaste handmatige PM2.5")+" · "+num(last.pm25)+" · "+when(last.at):l("Connect a sensor or add a spot check.","Koppel ’n sensor of voeg ’n kolmeting by.");
      return `<div class="row20"><div class="tag20">${this.data.demo?"DEMO":"SAST"} / ${esc(this.place.name)} / ${l("AIR MONITOR","LUGMONITOR")}</div><div class="actions20">${act("entry20",l("Add reading","Voeg meting by"),true)}${act("setup20",l("Setup","Opstelling"))}${act("back20",l("Detectors","Verklikkers"))}</div></div>
       <div class="deck20"><section class="hero20 panel20" data-gap="${!live}"><div class="dial20"><small>PM2.5</small><strong>${num(pm)}</strong><small>µg/m³</small></div>
       <div><span class="tag20">${esc(p.room20||l("INDOOR","BINNE"))} · ${d.verified?l("Owner checked","Nagegaan"):l("Unverified","Onbevestig")}</span><h2>${title}</h2><p>${subtitle}</p>
       <small>${l("Baseline","Basislyn")} ${num(d.locked??d.base)} · ${l("Change","Verandering")} ${pm!=null&&(d.locked??d.base)!=null?num(pm-(d.locked??d.base)):"—"} µg/m³</small></div></section>
       <section class="readings20 panel20">${display.map(([name,v,u,a])=>`<div><small>${name}</small><strong>${Number.isFinite(v)?Number(v.toFixed(3)):"—"} <small>${esc(u||"")}</small></strong><small>${a?tm(a):v==null?"—":l("Model","Model")}</small></div>`).join("")}</section></div>`
   }
   setup20(){
     const d=this.feed20,p=this.place,l=this.l19.bind(this),t=this.data.now;
     const can=d.fresh&&d.n>=3&&t>=d.settled&&t-d.last<=d.gap;
     const missing=Object.entries(context).filter(([k])=>!d.context?.[k]).map(([,v])=>v[+!!this.isAf]);
     return `<section class="panel20" id="setup20">${tag("01   /   "+l("INPUTS","INSETTE"),l("Choose your source","Kies jou bron"))}
       <div class="options20"><div>${act("entry20",l("Manual","Handmatig"))}<p>${l("Portable spot checks and activities. No automated alerts.","Draagbare kolmetings en aktiwiteite. Geen outomatiese waarskuwings.")}</p></div>
       <div><a class="ghost" href="/config/integrations/integration/ha_fire_watch_za">${l("Connect via Home Assistant","Koppel via Home Assistant")} ↗</a><p>${l("Configure → Air monitor. Select distinct PM sensors. Check disabled entities if a channel is missing.","Stel op → Lugmonitor. Kies afsonderlike PM-sensors. Gaan gedeaktiveerde entiteite na vir ontbrekende kanale.")}</p></div>
       <div>${act("tab:8",l("No monitor","Geen monitor"))}<p>${l("Use regional forecasts and wind evidence. Leaves mappings unchanged.","Gebruik streekvoorspellings en windbewyse. Bestaande koppelings bly.")}</p></div></div>
       <p>${l("PM2.5 · expected every","PM2.5 · verwag elke")} ${p.cadence20||5} min · ${d.n||0} ${l("distinct reports","afsonderlike verslae")} · ${l("Gap","Gaping")} ${(d.gap||600)/60} min · ${l("Settling until","Stabiliseer tot")} ${when(d.settled)}</p>
       <p>${l("Last report","Laaste verslag")} ${when(d.last)} · ${l("Evaluated","Geëvalueer")} ${when(d.evaluated)} · ${l("No valid reading","Geen geldige meting")} · ${[...(!p.indoor_pm||!d.fresh?["PM2.5"]:[]),...(this.snap.particles?.pm10_in?.value==null?["PM10"]:[]),...missing].join(", ")||"—"}</p>
       <p>${l("Missing, stale or unsupported channels stay blank. Gas values are context only. Keep independent alarms active.","Ontbrekende, ou of onondersteunde kanale bly leeg. Gaswaardes is slegs konteks. Hou onafhanklike alarms aktief.")}</p>
       ${d.verified?when(d.verified)+" "+act("pause20",l("Pause new rules","Onderbreek nuwe reëls")):can?`<label><input id="check20" type="checkbox"> ${l("I checked the display, units, cadence, startup and reconnect values after warm-up.","Ek het ná opwarming die skerm, eenhede, tempo, aanskakel- en herkoppelwaardes nagegaan.")}</label>${act("verify20",l("Enable five advisory triggers","Aktiveer vyf snellers"))}`:"<p>"+l("New triggers held. Requires a settled feed and three fresh reports.","Nuwe snellers wag vir ’n stabiele bron en drie vars verslae.")+"</p>"}
     </section>`
   }
   entry20(){
     const ui=this.session18,l=this.l19.bind(this),t=this.data.now;
     if(!this.data.history)return '<section id="entry20" class="panel20">'+l("Enable local history for manual entries.","Skakel plaaslike geskiedenis aan vir handmatige inskrywings.")+"</section>";
     const old=this.notes20(t).find(x=>x.id===ui.correct20),mode=old?.kind||ui.kind20||"reading",pm=mode==="reading";
     const place=this.notes20(t).find(x=>x.kind==="move")?.room||this.place.room20;
     return `<section class="panel20" id="entry20">${tag("SAST   /   "+l("PRIVATE","PRIVAAT"),old?l("Append correction","Voeg regstelling by"):l("Record a spot check or activity","Voeg ’n kolmeting of aktiwiteit by"))}
       <div class="switch20">${Object.entries(types).filter(([k])=>!old||old.kind===k).map(([k,v])=>act("kind20:"+k,v[+!!this.isAf],mode===k)).join("")}</div>
       <div class="fields20">${field(l("Room","Vertrek"),"room20","text",old?.room||place||"",'required maxlength="32"')}
       ${field(l("Measured at","Gemeet om"),"time20","datetime-local",sast(old?.at||t),'required max="'+sast(t)+'"')}
       ${pm?field("PM2.5 · µg/m³","pm2520","number",old?.pm25??"",'required min="0" max="10000" step="0.01" inputmode="decimal"')+field(l("PM10 · optional","PM10 · opsioneel")+" µg/m³","pm1020","number",old?.pm10??"",'min="0" max="10000" step="0.01" inputmode="decimal"'):""}</div>
       <p>${l("Manual only. Corrections retain the original record. A move starts a new manual baseline. Leave connected sensors in their assigned rooms.","Slegs handmatig. Regstellings behou die oorspronklike. ’n Skuif begin ’n nuwe handmatige basislyn. Hou gekoppelde sensors in hul toegewese vertrekke.")}</p>
       ${act("save20",l("Save entry","Stoor inskrywing"),true)} ${act("close20",l("Cancel","Kanselleer"))}</section>`
   }
   journal20(){
     const t=this.data.now,l=this.l19.bind(this),log=this.notes20(t,true),valid=this.notes20(t),settle=(this.place.settle20??30)*60;
     const desc=r=>{
       if(r.kind==="move")return l("Settling until","Stabiliseer tot")+" "+when(r.at+settle);
       if(r.kind!=="reading")return "";
       const move=valid.find(x=>x.kind==="move"&&x.at<=r.at);
       const room=x=>x.room.toLowerCase()===r.room.toLowerCase();
       const start=move?move.at+settle:0;
       const values=valid.filter(x=>x.kind==="reading"&&room(x)&&x.at<r.at&&x.at>=start).slice(0,12).map(x=>x.pm25).sort((a,b)=>a-b);
       const n=values.length;
       return "PM2.5 "+num(r.pm25)+" · PM10 "+num(r.pm10)+" µg/m³ · "+(r.at<start?l("Settling","Stabiliseer"):move&&!room(move)?l("Different room","Ander vertrek"):l("Room median","Vertrekmediaan")+" "+(n>=3?num((values[(n-1)>>1]+values[n>>1])/2):"—")+" · n="+n)
     };
     return `<section class="panel20">${tag("03   /   "+l("JOURNAL","JOERNAAL"),l("Room history","Vertrekgeskiedenis")+" · "+valid.length)}
       <div class="list20">${log.map(r=>`<div><strong>${when(r.at)} · ${esc(r.room)} · ${types[r.kind][+!!this.isAf]}</strong><p>${desc(r)}</p><small>${r.correct?"↳ ":""}${l("Entered","Ingevoer")} ${when(r.entered)} · ${valid.includes(r)?act("correct20:"+r.id,l("Correct","Korrigeer")):l("Superseded","Vervang")}</small></div>`).join("")||l("No manual readings or notes.","Geen handmatige metings of notas.")}</div></section>`
   }
   equipment20(index){
     const d=this.feed20,l=this.l19.bind(this),group=[[],[]],records=this.samples20(this.data.now);
     let last=0;
     for(const r of records){
       if(r[0]<last||typeof r[index]!=="boolean")continue;
       const rows=records.filter(x=>x[0]>=r[0]&&x[0]<=r[0]+900);
       if(rows.length<3||rows.at(-1)[0]!==r[0]+900||rows.some((x,i)=>x[index]!==r[index]||i&&x[0]-rows[i-1][0]>d.gap))continue;
       group[+r[index]].push([r[1],rows.at(-1)[1]-r[1]]);
       last=r[0]+900
     }
     const pairs=[];
     for(const [v,a] of group[1]){
       const i=group[0].findIndex(([w])=>Math.abs(w-v)<=5);
       if(i>=0)pairs.push([a,group[0].splice(i,1)[0][1]])
     }
     const avg=i=>num(pairs.reduce((s,p)=>s+p[i],0)/pairs.length);
     return (index===4?l("Purifier","Lugsuiweraar"):l("Window","Venster"))+" · "+pairs.length+" "+l("pairs","pare")+" · "+(pairs.length<3?l("Need 3+ pairs","Benodig 3+ pare"):"Δ "+avg(0)+" / "+avg(1)+" µg/m³")
   }
   insights20(){
      const l=this.l19.bind(this),s=this.snap,t=this.data.now,d=this.feed20,p=this.place,rows=this.samples20(t),pairs=rows.filter(r=>r[6]!=null);
      const has=d.active||d.start,wind=rows.filter(r=>has&&r[3]&&r[7]&&r[0]>=has&&r[1]>=Math.max(p.indoor_limit??35,(d.locked??d.base??0)+(p.rise20??10)));
      const counts=[...new Map(wind.map(r=>[Math.floor(r[0]/H),r])).values()];
      const status=d.active?l("Sustained rise since","Volgehoue toename sedert"):d.start?l("Waiting for sustained evidence since","Wag op volgehoue bewyse sedert"):l("No sustained rise recorded","Geen volgehoue toename aangeteken");
      return `<div class="split20"><section class="panel20">${tag("02   /   "+l("EVIDENCE","BEWYSE"),l("What changed?","Wat het verander?"))}
       <p>${status} ${has?when(has):""} · ${l("Source unknown","Bron onbekend")}</p>
       <p>${l("Wind and heat overlap during this rise","Wind- en hitteoorvleueling tydens dié toename")} · ${counts.length} ${l("hourly windows observed","uurvensters waargeneem")} ${counts.map(r=>act("wind20:"+r[0],"↑ "+tm(r[0])+" · "+r[7][3])).join("")}</p>
       <p>${l("Outdoor pairs within 5 min","Buitepare binne 5 min")} · ${pairs.length} / ${rows.length} · ${l("Outdoor-first lag","Buite-eerste vertraging")} ${p.local_pm&&s.lag_pairs14>=3?num(s.lag14)+" min · n="+s.lag_pairs14:"—"}</p>
       <p>${d.ended?l("Last return near baseline","Laaste terugkeer naby basislyn")+" · "+when(d.ended[1])+" · "+(d.ended[2]?l("Duration unknown","Duur onbekend"):Math.round((d.ended[1]-d.ended[0])/60)+" min"):l("No completed return recorded","Geen voltooide terugkeer aangeteken")}</p>
       <small>${l("Neither cause nor air safety can be established.","Geen bewys van oorsaak of lugveiligheid nie.")}</small></section>
       <section class="panel20">${tag("Δ   /   15 MIN",l("Matched intervals","Gepaarde tydperke"))}
       <p>${this.equipment20(4)}</p><p>${this.equipment20(5)}</p>
       <p>${l("On or open / off or closed · starts within 5 µg/m³ · continuous 15 min windows. Associations only.","Aan of oop / af of toe · begin binne 5 µg/m³ · deurlopende 15 min. Slegs verbande.")}</p></section></div>
       <section class="panel20">${tag("04   /   "+l("ADVISORIES","KENNISGEWINGS"),l("Rule preview","Reëlvoorskou"))}
       <p>${l("PM2.5 at least","PM2.5 minstens")} ${p.indoor_limit??35} µg/m³ · Δ ≥ ${p.rise20??10} · ${p.dwell20??15} min · ${l("Rise / wind overlap / interruption / return of data / easing","Styging / windoorvleueling / onderbreking / hervatting / afname")}</p>
       <p>${l("Manual entries never fire rules. Phone delivery needs separate opt-in. Check quiet hours in Alerts.","Geen snellers vir handmatige metings nie. Kies foonaflewering afsonderlik. Gaan stil ure onder Waarskuwings na.")}</p>
       <div class="actions20">${act("drill20",l("Silent air drill","Stil lugoefening"))}${act("tab:3",l("Review alerts","Gaan waarskuwings na"))}</div></section>`
   }
   household(){
     if(!this.airPrivate)return super.household();
     const ui=this.session18;
     if(!ui.air20)return '<div class="restricted19 airLink20">'+act("air20",this.l19("Air monitor","Lugmonitor")+"  ↗",true)+'</div>'+super.household();
     return `<div class="restricted19 air20">${this.intro20()}<div role="status" aria-live="polite" id="feedback20"></div>${ui.input20?this.entry20():""}${ui.setup20?this.setup20():""}${this.chart20()}${this.insights20()}${this.journal20()}${ui.setup20?"":this.setup20()}</div>`
   }
   air(){return this.tab===12&&this.airPrivate&&this.session18.air20?"":super.air()}
   history19(){return (this.airPrivate?'<div class="restricted19 panel20" id="cursor20">PM2.5 · '+this.summary20(this.end)+'</div>':"")+super.history19()}
   refreshSide19(){
     super.refreshSide19();
     const el=this.root.querySelector(".moving19");
     if(!el||!this.airPrivate)return;
     let row=el.querySelector("#cursor20");
     if(!row){row=document.createElement("p");row.className="restricted19";row.id="cursor20";el.prepend(row)}
     row.textContent="PM2.5 · "+this.summary20(this.end)
   }
   attachComparison(){
     super.attachComparison();
     const diff=this.root.getElementById("diff19"),ui=this.session18;
     if(diff&&this.airPrivate&&ui.a&&ui.b){
       diff.querySelector(".airDiff20")?.remove();
       const el=document.createElement("p");el.className="restricted19 airDiff20";
       el.textContent="PM2.5  A · "+this.summary20(ui.a)+"    /    B · "+this.summary20(ui.b);
       diff.prepend(el)
     }
   }
   async send20(item){
     const ui=this.session18,l=this.l19.bind(this),id=this.place.id;
     if(!this.airPrivate||ui.pending20)return;
     const show=s=>{const e=this.root.getElementById("feedback20");if(e&&this.airPrivate&&ui===this.session18){e.textContent=s;e.scrollIntoView({block:"nearest"})}};
     if(this.data.demo){show(l("Preview only · open in Home Assistant","Slegs voorskou · open in Home Assistant"));return}
     ui.pending20=true;
     try{
       const r=await this._hass.callWS({type:"ha_fire_watch_za/dashboard",action:"air20",place:id,item});
       if(!this.isConnected||!this.airPrivate||ui!==this.session18)return;
       if(item.op==="drill"){show(r.passed?"5 / 5 · "+l("Fictional drill · no notifications or events","Oefening · geen kennisgewings of gebeure"):l("Drill failed","Oefening het misluk"));return}
       if(!r.saved)throw Error();
       this.data.air20={...this.data.air20,[id]:r.data};this.data.now=Math.max(this.data.now,r.now);
       ui.input20=ui.correct20=null;this.render();show(l("Saved","Gestoor"))
     }catch{show(l("Could not save or test. Check readings, units and time, then refresh.","Kon nie stoor of toets nie. Gaan metings, eenhede en tyd na en verfris."))}
     finally{ui.pending20=false}
   }
   click(key){
     const [a,b]=key.split(":");
     if(!this.data||!this.airPrivate)return super.click(key);
     const ui=this.session18;
     if(["tab","route14","room16","back20"].includes(a)){ui.air20=false;ui.input20=false}
     if(a==="air20"){ui.input20=false;ui.air20=true;return super.click("tab:12")}
     if(a==="back20"){this.render();return}
     if(!ui.air20||this.tab!==12)return super.click(key);
     const el=id=>this.root.getElementById(id);
     const draw=id=>{this.render();el(id)?.scrollIntoView({block:"nearest"})};
     if(a==="period20"&&[6,12,24].includes(+b)){ui.duration20=Number(b);this.render();return}
     if(a==="setup20"){ui.setup20=!ui.setup20;draw("setup20");return}
     if(a==="entry20"||a==="correct20"||a==="kind20"){
       this.formScope20=null;
       ui.correct20=a==="correct20"?b:null;ui.kind20=a==="kind20"?b:this.notes20(this.data.now).find(r=>r.id===ui.correct20)?.kind||"reading";
       ui.input20=true;draw("entry20");el("room20")?.focus();return
     }
     if(a==="close20"){ui.input20=false;this.render();return}
     if(a==="save20"){
       for(const e of el("entry20").querySelectorAll("input"))if(!e.reportValidity())return;
       const item={op:"entry",kind:ui.kind20,at:Date.parse(el("time20").value+":00+02:00")/1000,room:el("room20").value};
       if(ui.correct20)item.correct=ui.correct20;
       if(el("pm2520"))item.pm25=Number(el("pm2520").value);
       if(el("pm1020")?.value)item.pm10=Number(el("pm1020").value);
       return this.send20(item)
     }
     if(a==="verify20"){const check=el("check20");if(check?.checked)return this.send20({op:"verify",checked:true,at:this.feed20.last});check?.focus();return}
     if(a==="pause20"||a==="drill20")return this.send20({op:a.slice(0,-2)});
     if(a==="wind20"){
       const row=this.samples20(this.data.now).find(x=>x[0]===+b);
       if(row?.[7]){ui.pin=row[7];this.layers[ui.pin[3]]=true;this.map.focus(ui.pin[1],ui.pin[2],11);return super.click("when19:"+row[2])}
       return
     }
     return super.click(key)
   }
   render(){
     // A dashboard read can arrive while a user types. Keep only a same-scope draft.
     const scope=this.airPrivate&&this.tab===12?this.session18:null;
     const keep=scope&&scope.input20&&this.formScope20===scope&&this.formKind20===scope.kind20&&this.formId20===scope.correct20;
     const draft=keep?[...this.root.querySelectorAll("#entry20 input")].map(e=>[e.id,e.value,e===this.root.activeElement]):[];
     super.render();
     this.formScope20=scope;this.formKind20=scope?.kind20;this.formId20=scope?.correct20;
     if(scope&&this.airPrivate&&this.tab===12&&this.session18===scope)for(const [id,value,focus] of draft){
       const e=this.root.getElementById(id);if(e){e.value=value;if(focus)e.focus({preventScroll:true})}
     }
     if(!this.airPrivate||this.tab!==0||this.past)return;
     const el=this.root.querySelector('.situation14 [data-do="route14:12"]');
     if(!el)return;
     const d=this.feed20,rows=this.samples20(this.data.now).slice(-36),p=this.place;
     el.dataset.do="air20";el.classList.add("restricted19");
     el.querySelector("small").textContent=this.l19("Air monitor","Lugmonitor")+"  ↗";
     const detail=el.querySelector("span"),top=Math.max(1,...rows.map(r=>r[1]));
     detail.textContent=p.indoor_pm?[p.room20||"",d.fresh?Math.floor((this.data.now-d.last)/60)+" min":this.l19("Gap","Gaping"),"PM10 "+num(this.snap.particles?.pm10_in?.value)].join(" · "):this.l19("Setup or log reading","Stel op of teken aan");
     if(rows.length>1){
       const start=rows[0][0];
       detail.insertAdjacentHTML("beforeend",`<svg viewBox="0 0 100 18" width="100" height="18" aria-hidden="true"><path d="${series(rows,t=>100*(t-start)/(rows.at(-1)[0]-start),v=>17-16*v/top,d.gap)}" stroke="currentColor" stroke-width="2" fill="none"/></svg>`)
     }
   }
 }
}
