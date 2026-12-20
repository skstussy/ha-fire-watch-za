// Presentation-only checks. An unchanged value is never proof of a sensor fault.
export function readiness(Base,{esc}){
 const button=(id,s)=>`<button type="button" class="ghost" data-do="${id}">${esc(s)}</button>`;
 return class extends Base{
   signal202(){
     if(!this.place.indoor_pm)return "absent";
     const d=this.feed20,age=this.data.now-d.last;
     if(!d.fresh||!(age>=0&&age<=d.gap))return "gap";
     const rows=this.samples20(this.data.now).slice(-48);
     let gaps=0,stable=1;
     for(let i=rows.length-1;i>0;i--){
       const dt=rows[i][0]-rows[i-1][0];
       if(dt>d.gap||dt<=0)gaps++;
       if(dt>0&&dt<=d.gap&&rows[i][1]===rows[i-1][1]&&stable===rows.length-i)stable++
     }
     if(stable>=6&&rows.at(-1)[0]-rows.at(-stable)[0]>=3600)return "flat";
     if(gaps>=2)return "irregular";
     return d.verified?"verified":"review"
   }
   checks202(){
     const l=this.l19.bind(this),a=this.alarms16,p=this.place,d=this.data;
     const issues=a.filter(x=>x.state!=="off"||x.open||x.replaced||x.storage_error);
     const bad=Object.values(d.health||{}).filter(h=>!h.ok||h.failed||h.error||h.valid_until&&h.valid_until<=d.now||h.valid_by_place&&!(h.valid_by_place[p.id]>d.now));
     const flags=[this.saved.oled13&&"OLED",(this.config.contrast||this.saved.contrast9)&&l("High contrast","Hoë kontras")].filter(Boolean);
     const enabled=p.targets&&p.alerts?.length, phones=a.flatMap(x=>x.phones19||[]);
     const air={absent:l("Not linked","Nie gekoppel"),gap:l("Report gap","Verslaggaping"),flat:l("Unchanged ≥ 1 h · check display","Onveranderd ≥ 1 u · gaan skerm na"),irregular:l("Repeated gaps","Herhaalde gapings"),verified:l("Reporting","Rapporteer"),review:l("Unverified","Onbevestig")};
     return [
       [l("Detectors","Verklikkers"),this.lost16?l("Disconnected","Ontkoppel"):!a.length?l("None mapped","Geen gekoppel"):a.some(x=>x.state==="on")?l("Alarm","Alarm"):a.some(x=>x.open)?l("Unresolved","Onopgelos"):issues.length?l("Check","Gaan na")+" · "+issues.length:a.length+" / "+a.length+" "+l("clear","normaal"),"tab:12",l("Check mappings and latest reports.","Gaan koppelings en verslae na.")],
       [l("Sources","Bronne"),this.lost16||!Object.keys(d.health||{}).length||!this.snap.evaluated||d.now-this.snap.evaluated>900?l("Unknown","Onbekend"):bad.length||this.snap.failed?.length||this.snap.missing_fields?.length?l("Check coverage","Gaan dekking na"):l("Reporting","Rapporteer"),"tab:4",l("Check validation times and missing feeds.","Gaan tye en ontbrekende bronne na.")],
       [l("Indoor PM2.5","Binne-PM2.5"),this.lost16?"—":air[this.signal202()],"air20",l("Compare the display, units and timing. Stable values can be real.","Vergelyk die skerm, eenhede en tyd. Stabiele waardes kan korrek wees.")],
       [l("Phones","Fone"),d.notification_error||phones.some(x=>!x.online)?l("Review","Hersien"):enabled||phones.length||a.some(x=>x.routes)?l("Configured","Ingestel"):l("Off","Af"),"tab:3",l("Review location and detector routes separately. Delivery untested.","Hersien ligging en verklikkers apart. Aflewering ongetoets.")],
       [l("Appearance","Voorkoms"),flags.length?l("Override","Oorheersing")+" · "+flags.join(" + "):this.scheme7==="auto"?"Home Assistant":l("Fixed","Vas"),"tab:0",l("Review OLED under All details, contrast and the card editor.","Gaan OLED, kontras en die kaartredigeerder na.")]
     ]
   }
   refresh202(){
     const el=this.root.querySelector(".review202");
     if(!el||!this.airPrivate)return;
     const checks=this.checks202();
     const badge=el.querySelector("summary b"),state=checks[4][1];const label=state.includes(" · ")?state:"";if(badge.textContent!==label)badge.textContent=label;
     checks.forEach((row,i)=>{const b=el.querySelectorAll("section .state202")[i];if(b&&b.textContent!==row[1])b.textContent=row[1]});
   }
   live19(){super.live19();this.refresh202()}
   click(key){
     const [a,b]=key.split(":");
     if(this.airPrivate&&a==="older202"&&this.alarms16[+b]){
       const limits=this.session18.history202??={};
       limits[b]=(limits[b]||12)+24;
       const target=this.root.getElementById("det16-"+b)?.querySelector("details");
       if(target){
         target.querySelectorAll("button").forEach(e=>e.remove());
         target.insertAdjacentHTML("beforeend",this.history202(this.alarms16[+b],+b));
         target.querySelectorAll("button")[limits[b]-24]?.focus({preventScroll:true})
       }
       return
     }
     if(this.airPrivate&&a==="done202"){
       this.saveLocal({checked202:this.data.version});this.render();return
     }
     return super.click(key)
   }
   render(){
     super.render();
     if(!this.airPrivate||this.past||![0,12].includes(this.tab)||this.session18.air20&&this.tab===12)return;
     const main=this.root.querySelector("main.content");
     if(!main||main.closest(".wall13"))return;
     const l=this.l19.bind(this),reviewed=this.saved.checked202===this.data.version;
     const row=([name,value,to,help])=>`<div>${button(to,name)}<b class="state202">${esc(value)}</b><small>${esc(help)}</small></div>`;
     const node=document.createElement("details");node.className="review202 restricted19";
     node.innerHTML=`<summary>${l("System readiness","Stelselstatus")} · v${esc(this.data.version||"—")} <span>${reviewed?l("Reviewed","Nagegaan"):l("Check after upgrade","Gaan na ná opgradering")}</span> <b class="state202"></b></summary>
       <section>${this.checks202().map(row).join("")}</section>
       <p>${l("Inspect each area. This checklist sends nothing and does not test physical alarms.","Gaan elke area na. Geen boodskappe of fisiese toetse nie.")} ${reviewed?"":button("done202",l("Mark reviewed","Merk as nagegaan"))}</p>`;
     if(this.tab===0){
       node.style.order="5";
       main.append(node)
     }else main.prepend(node);
     this.refresh202()
   }
 }
}
