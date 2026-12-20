// Browser-local presentation. Nothing in this layer dispatches services or issues alarms.
export function daily21(Base,{esc,stamp,fmt}){
 const btn=(id,label,on=false)=>`<button type="button" data-do="${id}" class="${on?"primary":"ghost"}">${esc(label)}</button>`;
 const when=t=>t?stamp(t):"—";
 const dust=v=>Number.isFinite(v)?fmt(v," µg/m³",1):"—";
 const icon=(i)=>`<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${[
  "M12 2C14 8 9 10 9 13L6 9C1 18 9 22 12 22S24 17 16 7C17 11 15 11 15 11Z",
  "M3 8H13A3 3 0 1 0 10 5M2 12H19A3 3 0 1 1 16 15M4 16H9A3 3 0 1 1 6 19",
  "M3 11L12 3L21 11V21H3ZM8 13H10M14 13H16M10 17H14",
  "M3 12H7L10 4L14 20L17 12H21",
 ][i]}"/></svg>`;
 return class extends Base{
   snapshot21(){
     const a=this.alarms16,h=Object.values(this.data.health||{}),r=this.feed20.review21;
     return {version:"2.1.0",demo:!!this.data.demo,connected:!this.lost16,
       detectors:a.length,unknown:a.filter(x=>!["off","on"].includes(x.state)).length,
       sources:h.length,missingChecks:h.filter(x=>!x.ok||x.failed).length,
       failedSources:this.snap.failed?.length||0,archiveGaps:this.data.gaps?.length||0,
       indoorMapped:!!this.place.indoor_pm,intervals:r?.coverage?.expected??null,
       reported:r?.coverage?.count??null,deliveryError:!!this.data.notification_error}
   }
   wizard21(){
     const l=this.l19.bind(this),d=this.feed20,p=this.place,ui=this.session18;
     const steps=[
       [l("Find the monitor","Vind die monitor"),l("Pair in Smart Life or Tuya and add Tuya to HA. Check disabled entities. A display alone does not guarantee a PM2.5 channel.","Koppel in Smart Life of Tuya en voeg Tuya by HA. Kyk vir gedeaktiveerde entiteite. ’n Skerm waarborg nie ’n PM2.5-kanaal nie.")],
       [l("Review channels","Gaan kanale na"),l("Configure → Air monitor setup. Choose a detected PM2.5 sensor or skip for manual setup. Review every suggested channel before saving. Check existing alert rules first.","Stel op → Lugmonitor. Kies ’n PM2.5-sensor of stel self op. Gaan elke voorgestelde kanaal en bestaande reël na voordat jy stoor.")],
       [l("Compare readings","Vergelyk metings"),l("Compare PM2.5 mass and units with the screen after settling. Watch at least three fresh reports. CO and CO₂ are different channels.","Vergelyk PM2.5 en eenhede ná stabilisering. Kyk vir drie vars verslae. CO en CO₂ is verskillende kanale.")],
       [l("Check reconnection","Toets herkoppeling"),l("Check a normal restart and reconnect for gaps or zero placeholders. Only verify below if the readings match. This guide never enables alerts.","Gaan na vir gapings of vals nulle ná herbegin en herkoppeling. Bevestig slegs as die metings ooreenstem. Die gids aktiveer geen waarskuwings nie.")]
     ];
     const i=ui.step21||0;
     return `<section class="guide21"><small>TUYA / HA · ${i+1} / 4</small><h3>${steps[i][0]}</h3><p>${steps[i][1]}</p>
       <p>${p.indoor_pm?esc(p.indoor_pm):l("No indoor mapping","Geen binnekoppeling")} · ${this.signal202()==="gap"||this.lost16?"—":dust(this.snap.indoor)} · ${d.n||0} ${l("reports","verslae")}</p>
       <div class="actions20">${i?btn("step21:"+(i-1),l("Back","Terug")):""}${i<3?btn("step21:"+(i+1),l("Next","Volgende"),true):btn("step21:0",l("Start again","Begin weer"))}</div></section>`
   }
   setup20(){return this.wizard21()+super.setup20()}
   insights20(){
     const l=this.l19.bind(this),d=this.feed20,r=d.review21||{},b=r.baseline||{},c=r.coverage;
     const evidence={none:l("No verified rise on file","Geen bevestigde styging"),overlap:l("Possible outdoor influence","Moontlike buite-invloed"),unknown:l("Origin unknown","Oorsprong onbekend"),gap:l("Interrupted evidence","Onderbroke bewyse"),easing:l("Easing under review","Afname word nagegaan")};
     const note=l("An indoor rise, outdoor particles and forecast wind alignment with satellite heat must overlap twice. Source and smoke remain unverified.","’n Binnestyging, buitedeeltjies en windbelyning met satelliet-hitte moet twee keer oorvleuel. Bron en rook bly onbevestig.");
     const stop=d.ended,phase=d.active?[[l("Rise","Styging"),d.active],[l("Wind overlap","Windoorvleueling"),d.match_at],[l("Easing","Afname"),d.return]]:stop?[[l("Rise","Styging"),stop[0]],[l("Near baseline","Naby basislyn"),stop[1]]]:[];
     const tile=(k,v,s)=>`<article><small>${k}</small><b>${esc(v)}</b><p>${s}</p></article>`;
     return `<section class="panel20 findings21"><div class="tag20">${l("Room profile","Kamerprofiel")} / PM2.5</div><div class="tiles21">
       ${tile(l("7-day reference","7-dae-verwysing"),dust(b.typical),(b.hours||0)+" "+l("observed hours · needs 24 h over 3 dates","waargenome ure · vereis 24 u oor 3 datums"))}
       ${tile(l("Reporting consistency","Verslagkonsekwentheid"),c?c.percent+"%":"—",c?c.count+" / "+c.expected+" "+l("intervals · up to 6 h","intervalle · tot 6 u"):l("Needs 6 intervals","Benodig 6 intervalle"))}
       ${tile(l("Indoor / outdoor","Binne / buite"),this.lost16?"—":evidence[r.evidence]||"—",note)}</div>
       <h3>${l("Recovery timeline","Hersteltydlyn")} · SAST</h3>
       <div class="stages21">${phase.map(([label,time])=>`<div data-hit="${!!time}"><small>${label}</small>${when(time)}</div>`).join("")||l("No recorded episode","Geen aangetekende episode")}</div>
       <p>${(d.active?d.interrupted:stop?.[2])?l("History interrupted · duration unknown. ","Geskiedenis onderbreek · duur onbekend. "):""}${l("Reporting coverage does not measure accuracy. A decline cannot establish safety.","Verslagdekking meet nie akkuraatheid nie. ’n Afname bevestig nie veiligheid nie.")}</p></section>`+super.insights20()
   }
   click(key){
     if(!this.airPrivate)return super.click(key);
     const [a,b]=key.split(":"),ui=this.session18;
     if(a==="step21"&&/^[0-3]$/.test(b)){ui.step21=+b;ui.setup20=true;this.render();this.root.querySelector(".guide21")?.scrollIntoView({block:"nearest"});return}
     if(a==="focus21"){this.saveLocal({daily21:!this.saved.daily21});this.more18=false;return super.click("tab:0")}
     if(a==="quick21"){ui.quick21=true;this.more18=false;return super.click("tab:12")}
     if(a==="normal21"){ui.quick21=false;this.render();return}
     if(a==="theme21"){
       this.saveLocal({scheme:"auto",oled13:false,contrast9:false});this.render();
       this.root.querySelector(".review202")?.setAttribute("open","");return
     }
     if(a==="support21"){
       const link=document.createElement("a");
       link.href=URL.createObjectURL(new Blob([JSON.stringify(this.snapshot21(),null,2)],{type:"application/json"}));
       link.download="fire-watch-summary.json";link.click();setTimeout(()=>URL.revokeObjectURL(link.href),15000);return
     }
     if(a==="review21"){
       const el=this.root.querySelector(".review202");if(el){el.open=true;el.scrollIntoView({block:"nearest"})}
       return
     }
     if(["tab","room16","air20","route14"].includes(a))ui.quick21=false;
     return super.click(key)
   }
   overview21(){
     const l=this.l19.bind(this),s=this.snap,t=this.data.now,p=this.place;
     const lost=this.lost16,delay=lost||!s.evaluated||t-s.evaluated>900||s.failed?.length||s.missing_fields?.length;
     const heat=delay?l("Check coverage","Gaan dekking na"):s.relevance??"—";
     const title=lost?l("Live updates unavailable","Geen regstreekse opdaterings"):delay?l("Coverage needs review","Gaan dekking na"):s.joint_windows?.length?l("Wind and particles overlap","Wind en deeltjies oorvleuel"):s.ranked?.length?l("Heat for review","Hitte vir hersiening"):l("No ranked heat nearby","Geen gerangskikte hitte naby");
     const checks=this.checks202();
     const values=[
       ["tab:7",l("Satellite heat","Satelliethitte"),heat,l("Unconfirmed","Onbevestig")],
       ["tab:8",l("Wind support","Windsteun"),delay?"—":s.support_grade||"—",l("Estimate only","Slegs raming")],
       ["air20",l("Indoor PM2.5","Binne-PM2.5"),this.airValue21(),checks[2][1]],
       ["review21",l("Sources","Bronne"),checks[1][1],l("Review system","Hersien stelsel")+" ↗"]
     ];
     const direction=s.direction,angle=Number.isFinite(direction)&&s.wind>=5&&!delay?(direction+180)%360:null;
     const rings=[40,53,65,77].map(r=>`<circle cx="90" cy="90" r="${r}" stroke-dasharray="${r===65?"2 4":"none"}"/>`).join("");
     return `<section class="today21 restricted19" aria-label="${l("Everyday","Daagliks")}">
       <div class="sky21"><div><small>${this.data.demo?"DEMO":"SAST"}  /  ${esc(p.name)} · ${esc(String(p.radius))} km</small>
       <h2>${esc(title)}</h2><p>${l("Last assessment","Laaste beoordeling")} · ${when(s.evaluated)}</p>
       <div class="actions20">${btn("quick21",l("Emergency overview","Noodoorsig"),true)}${btn("tab:1",l("Replay","Herhaling"))}${btn("focus21",l("Advanced","Gevorderd"))}</div></div>
       <div class="compass21"><svg viewBox="0 0 180 180" aria-hidden="true" fill="none" stroke="currentColor"><g opacity=".38">${rings}</g>
       <text x="90" y="10" fill="currentColor" stroke="none" text-anchor="middle" font-size="12">N</text>
       ${angle==null?"":`<g transform="rotate(${angle} 90 90)"><path d="M90 16L82 35L90 30L98 35Z" fill="currentColor"/><path d="M90 38V48M90 134V156" stroke-width="2"/></g>`}</svg>
       <b>${delay?"—":fmt(s.wind,"",1)}<small>km/h</small></b><span>${angle==null?l("No bearing","Geen rigting"):l("Toward ","Na ")+Math.round(angle)%360+"°"}</span></div></div>
       <div class="grid21">${values.map(([id,label,v,note],i)=>`<button data-do="${id}">${icon(i)}<small>${label}</small><b>${esc(String(v))}</b><span>${esc(note)}</span></button>`).join("")}</div></section>`
   }
   airValue21(){
     const d=this.feed20,age=this.data.now-d.last;
     return !this.lost16&&this.place.indoor_pm&&d.fresh&&age>=0&&age<=d.gap?dust(this.snap.indoor):"—"
   }
   household(){
     if(!this.airPrivate||this.session18.air20)return super.household();
     const l=this.l19.bind(this);
     const air=`<section class="indoor21 restricted19"><div><small>${l("Indoor PM2.5","Binne-PM2.5")}</small> <b>${this.airValue21()}</b> · ${esc(this.checks202()[2][1])}</div>${btn("air20",l("Air monitor","Lugmonitor")+" ↗")}</section>`;
     if(!this.session18.quick21)return air+super.household();
     return `<section class="urgent21 restricted19"><small>${this.data.demo?"DEMO":"SAST"} / ${esc(this.place.name)}</small><h2>${l("Emergency overview","Noodoorsig")}</h2>
       <p>${l("Follow the physical alarm and local authorities. Do not wait for an app update.","Volg die fisiese alarm en plaaslike owerhede. Moenie vir die toepassing wag nie.")}</p>
       <div class="actions20">${btn("tab:5",l("Emergency contacts","Noodkontakte"),true)}${btn("normal21",l("Full household","Hele huishouding"))}</div><div class="emRows21"></div></section>`+air
   }
   air(){return this.airPrivate&&this.tab===12&&this.session18.quick21?"":super.air()}
   live19(){
     super.live19();
     if(this.lost16){
       const daily=this.root.querySelector(".today21");
       if(daily&&!daily.dataset.lost){const tmp=document.createElement("template");tmp.innerHTML=this.overview21();tmp.content.firstChild.dataset.lost="1";daily.replaceWith(tmp.content)}
       this.root.querySelectorAll(".indoor21>div").forEach(el=>{el.textContent=this.l19("Indoor PM2.5 · Disconnected","Binne-PM2.5 · Ontkoppel")})
     }
     const box=this.root.querySelector(".emRows21");
     if(!box||!this.airPrivate)return;
     const html=this.alarms16.map(d=>`<article data-active="${!!d.open||d.state==="on"}"><b>${esc(d.room)} · ${esc(d.kind)}</b><strong>${esc(this.status19(d))}</strong><small>${this.l19("Last report","Laaste verslag")} · ${when(d.reported)}</small></article>`).join("")||this.l19("No mapped detectors","Geen gekoppelde verklikkers");
     if(box.dataset.last!==html){box.dataset.last=html;box.innerHTML=html}
   }
   render(){
     super.render();
     if(!this.airPrivate)return;
     const l=this.l19.bind(this),frame=this.root.querySelector(".frame:not(.wall13)"),main=frame?.querySelector("main.content");
     if(!main)return;
     const everyday=this.saved.daily21;
     frame.querySelector(".extra18")?.insertAdjacentHTML("afterbegin",`<div class="tools21 restricted19">${btn("focus21",everyday?l("Advanced","Gevorderd"):l("Everyday","Daagliks"))}${btn("quick21",l("Emergency overview","Noodoorsig"))}</div>`);
     const review=main.querySelector(".review202");
     if(review){
       review.insertAdjacentHTML("beforeend",`<div class="actions20">${btn("theme21",l("Restore Home Assistant appearance","Herstel Home Assistant-voorkoms"))}
       ${this.config.contrast?l("Card contrast remains enabled in the editor.","Kaartkontras bly aan in die redigeerder."):""}</div>
       <details><summary>${l("Anonymous diagnostic preview","Anonieme diagnostiese voorskou")}</summary><pre>${esc(JSON.stringify(this.snapshot21(),null,2))}</pre>${btn("support21",l("Save locally","Stoor plaaslik"))}</details>`);
     }
     if(this.tab===0&&!this.past&&everyday){
       frame.classList.add("daily21");
       main.insertAdjacentHTML("afterbegin",this.overview21())
     }
     if(this.tab===12&&this.session18.quick21){
       review?.remove();
       this.live19()
     }
   }
 }
}
