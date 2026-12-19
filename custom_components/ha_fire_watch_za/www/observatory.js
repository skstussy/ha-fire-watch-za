// Command Centre 6. All computations use the current permission-filtered dashboard.
import { municipalities } from "./municipal.js";
export function observatoryDesk(Base,{btn,esc,fmt,stamp,tm,polar,title,localize}){
 const go=(action,label,active=false)=>btn(action,null,label,active?"primary":"ghost",esc(label));
 const panel=(name,icon,body)=>`<section class="card pad review9 lab11">${title(name,icon)}${body}</section>`;
 const datum=(label,value)=>`<div class="number9"><small>${label}</small><b>${value}</b></div>`;
 const table=(heads,rows)=>`<div class="table11"><table><thead><tr>${heads.map(x=>`<th>${x}</th>`).join("")}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(x=>`<td>${x??"—"}</td>`).join("")}</tr>`).join("")}</tbody></table>${rows.length?"":"<p>No eligible samples</p>"}</div>`;
 const check=(key,text,on)=>`<label class="check11"><input type="checkbox" id="${key}11" ${on?"checked":""}>${text}</label>`;
 const save=(name,data,mime="text/html")=>{
    const a=document.createElement("a");a.download=name;a.href=URL.createObjectURL(new Blob([data],{type:mime}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
 };
 const keyOf=r=>r.slice(0,4).join();
 const compass=(degrees)=>{
    const lines=Array.from({length:48},(_,i)=>`<path transform="rotate(${7.5*i} 36 36)" d="M36 3v${i%6?3:6}" stroke="currentColor" opacity="${i%6?.35:1}"/>`).join("");
    return `<svg class="dial11" viewBox="0 0 72 72" aria-hidden="true">${lines}<circle cx="36" cy="36" r="24" fill="currentColor" opacity=".08"/><text x="36" y="18" font-size="8" fill="currentColor" text-anchor="middle">N</text>${degrees==null?"":`<g transform="rotate(${degrees} 36 36)"><path d="M36 54L27 26L36 32L45 26Z" fill="currentColor"/><path d="M36 54V32L45 26Z" fill="#143e5180"/></g>`}</svg>`
 };
 const trace=(seq,color)=>{
    const peak=Math.max(1,...seq.filter(Number.isFinite));
    return `<svg class="mini11" viewBox="0 0 140 32" preserveAspectRatio="none" aria-hidden="true">${seq.map((v,i)=>{
       if(v==null)return "";
       const x=2+136*i/(seq.length-1),y=29-v*26/peak,last=seq[i-1];
       return `${last==null?"":`<path d="M${x-136/(seq.length-1)},${29-last*26/peak} L${x},${y}" stroke="${color}" stroke-width="2"/>`}<circle cx="${x}" cy="${y}" r="2" fill="${color}"/>`
    }).join("")}</svg>`
 };
 return class extends Base{
    get choices11(){return this.data.places.map(p=>[p,this.data.snap[p.id]||{}])}
    get selected11(){return this.chosen10||{}}
    evidence8(compact=false){
       const html=super.evidence8(compact);
       if(!compact||this.widget)return html;
       const s=this.snap,h=this.forecast[0],d=h?.levels?.[0]?.[1],change=s.changes_due?.[0];
       return html.replace(/<div class="radar8">.*?<\/div>/,`<div class="dialWrap11">${compass(d)}</div>`)

         .replace("</section>",`<div class="line11"><span>Forecast change</span><b>${change?stamp(change):"—"}</b><span>Surface reversal</span><b>${fmt(s.next_turn," min")}</b></div></section>`)
    }
    banner12(){
       const s=this.snap,c=this.selected11,f=s.joint_windows?.[0],bad=this.offline||s.failed?.length||!s.evaluated||this.data.now-s.evaluated>900||s.missing_fields?.length;
       const label=bad?"Check data coverage":f?"Wind and particles overlap":c.id?"Satellite heat for review":"No ranked heat nearby";
       const place=esc(this.place.name),mini=this.saved.compact12;
       const waves=Array.from({length:13},(_,i)=>`<path d="M0 ${102+i*5} Q90 ${120-i*5} 158 ${67+i*4} T310 ${56+i*6} T500 ${17+i*6}"/>`).join("");
       return `<section class="banner12 ${mini?"mini12":""} ${bad?"bad12":""}">
         <svg viewBox="0 0 500 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><circle cx="352" cy="71" r="52" fill="#ff944f22"/><circle cx="352" cy="71" r="38" fill="#ffac6555"/><g stroke="#ffaf78" stroke-width="1" opacity=".45" fill="none">${waves}</g></svg>
         <div><small>${this.data.demo?"SAMPLE":this.offline?"OFFLINE":"MONITOR"}  /  ${place}  ·  ${s.evaluated?stamp(s.evaluated)+" SAST":"Awaiting update"} · Wind support · ${esc(s.support_grade||"Unknown")} </small>
         <h2>${label}</h2><span>${bad?"Delayed or unavailable inputs · see Sources":f?tm(f.start)+"–"+tm(f.end)+" SAST · exposure unverified":c.id?fmt(c.km," km",1)+" · "+c.count+" passes · fire unconfirmed":"Observation gaps can hide heat"}</span></div>
         <div class="tools9">${go("open11:"+(bad?4:f?8:7),bad?"Sources":f?"Review window":"Investigations",true)}${go("compact12",mini?"Expand":"Compact",mini)}</div>
       </section>`
    }
    joint12(){
       const s=this.snap,rs=s.joint_windows,hours=this.forecast.slice(0,6);
       return panel("Wind and PM2.5 · six hours","wind",`<div class="rail12">${hours.map((h,i)=>`<button data-do="wind11:${i}" class="${rs?.some(r=>r.start<=h.time&&h.time<r.end)?"lit12":""}"><small>${tm(h.time)}</small><b>${fmt(h.pm,"",1)}</b>${[0,1,2].map(j=>{const [v,d]=h.levels?.[j]||[];return v>=5&&d!=null?`<span title="${[10,80,180][j]} m from ${d}° · ${v} km/h" style="transform:rotate(${d+180}deg)">↑</span>`:"<span>–</span>"}).join("")}</button>`).join("")}</div>
       <p>Forecast µg/m³ · flow at 10, 80 and 180 m · calm or missing winds dashed. Highlighted pairs need the same supported pixel and both hours ≥ ${s.review_limit} µg/m³.</p>
       ${rs==null?"Unknown · check coverage, wind conflicts and particles":rs.length?table(["SAST","Source","Range","Peak","Band"],rs.slice(0,12).map((r,i)=>[tm(r.start)+"–"+tm(r.end),go("source12:"+i,r.point[3]+" ↗"),fmt(r.km," km",1),fmt(r.peak,"",1),r.width==null?"—":"±"+fmt(r.width,"°")])):"No qualifying pair among the reviewed pixels."}
       <p>Earliest first, then longest and nearest. All eligible aligned pixels evaluated. ${s.joint_partial?"Partial forecast · missing hours excluded.":""} Bands show directional uncertainty only. Source and exposure unverified.</p>`)
    }
    air12(){
       const s=this.snap,delta=s.room_difference,limit=this.saved.delta12??10;
       return panel("Indoor contrast","home",`<div class="tilebox9">${datum("Outside",fmt(s.local," µg/m³",1))}${datum("Highest room",fmt(s.room_max," µg/m³",1))}${datum("Difference",fmt(delta," µg/m³",1))}</div>
       <p>${delta==null?"Paired local readings unavailable":Math.abs(delta)<limit?"Below your contrast threshold":delta>0?"Higher indoors · check indoor sources and sensor placement":"Higher outdoors · review local readings and wind evidence"}. Passive display only · no device commands.</p><label>Difference threshold · µg/m³ <select id="contrast12">${[5,10,15,25,50].map(n=>`<option ${n===limit?"selected":""}>${n}</option>`).join("")}</select></label>`)
    }
    get files12(){return Object.values(this.desk.cases||{}).sort((a,b)=>b.last-a.last)}
    explorer12(){
       const files=this.files12,c=files.find(x=>x.id===(this.file12||this.selected11.id))||files[0];
       if(!c)return panel("Case explorer","radar","No retained cases · observation gaps can hide heat.");
       const seq=c.sequence||[],diff=c.comparison,p=c.passes?.at(-1);
       return panel("Case explorer","radar",`<select aria-label="Retained investigation" id="case12">${files.map((x,i)=>`<option value="${i}" ${x===c?"selected":""}>${esc(x.name||x.id.slice(0,8))} · ${stamp(x.last)}</option>`).join("")}</select>
       <p>${stamp(c.first)} – ${stamp(c.last)} · ${esc(c.status)} · ${esc(c.sources.join(" / "))}</p>
       ${this.data.now-c.last>21600||c.status==="interrupted"?"<p>Observation gap · cloud, sampling or delayed data may obscure activity. Resolution unknown.</p>":""}
       <div class="tools9">${go("caseplay12:"+files.indexOf(c),"Replay from first pass",true)}${p?`<a rel="noopener noreferrer" target="_blank" href="https://www.google.com/maps/@?api=1&amp;map_action=map&amp;center=${+p[1]},${+p[2]}&amp;zoom=15&amp;basemap=satellite">Satellite basemap ↗</a>`:""}</div>
       <p>${diff?"Same platform since "+stamp(diff.previous)+" · change "+fmt(diff.pixels," pixels")+" / "+fmt(diff.mw," MW",1):"No comparable pass yet"} · detection differences cannot establish spread.</p>
       ${seq.length?table(["Observed","Platform","High / total","Peak MW","Last receipt"],seq.slice().reverse().map(x=>[go("pass12:"+files.indexOf(c)+"-"+x.at,stamp(x.at)),esc(x.platform)+" · "+esc(x.sensor),x.high+" / "+x.pixels,fmt(x.peak,"",1),stamp(x.received)])):"No pass summaries yet"}
       <small>Latest 64 retained pass summaries · high confidence counts · NASA FIRMS · ${c.partial||c.sequence_partial?"partial history":"coverage may vary"}. Satellite imagery can predate the observation.</small>`)
    }
    observations121(from,to){
       const rows=this.data.rows;
       if(this.index121?.rows!==rows || this.index121.size!==rows.length){
          const order=this.data.sorted?.[0];
          this.index121={rows,size:rows.length,order:order?.length===rows.length?order:rows.map((_,i)=>i).sort((a,b)=>rows[b][0]-rows[a][0])}
       }
       const {order}=this.index121;
       const after=t=>{let a=0,b=order.length;while(a<b){const m=(a+b)>>>1;if(rows[order[m]][0]>t)a=m+1;else b=m}return a};
       const out=[],stop=after(from);
       for(let i=after(to);i<stop;i++)out.push(rows[order[i]]);
       return out
    }
    compare12(){
       const f=this.archived,wx=f?.[22]?.weather||[],to=this.end,from=to-this.period;
       let observed=0,known=0,late=0;
       const place=this.place,cache=this.compareCache19;
       const signature=[this.data.rows,from,to,this.only9,place,place.radius,this.layers.N20,this.layers.N21,this.layers.MODIS];
       if(cache&&signature.every((k,i)=>k===cache.signature[i]))({observed,known,late}=cache);
       else for(const r of this.observations121(from,to)){
          if(r[0]>to||r[0]<=from||!this.layers[r[3]]||this.only9&&!this.only9.has(keyOf(r))||(this.dist16?.get(r)??polar(place.location,r)[0])>place.radius)continue;
          observed++;if(r[7]<=to)known++;else if(r[7]>to)late++
       }
       this.compareCache19={signature,observed,known,late};
       return `<div class="split12">${datum("Observed",observed)}${datum("Known by cursor",known)}${datum("Late",late)}</div>
       <p>${stamp(from)} – ${stamp(to)} SAST · local observation cohort · enabled instruments · ${this.only9?"this case":"all local cases"}.</p>
       ${f?`<p>Recorded ${stamp(f[0])} · ${fmt(wx[0]," °C",1)} · humidity ${fmt(wx[1],"%")} · rain ${fmt(wx[3]," mm",1)} · gust ${fmt(wx[2]," km/h")} · regional PM2.5 ${fmt(f[3]," µg/m³",1)}</p>
       <p>${(f[22]?.levels||f[8]||[]).map(([v,d],i)=>[10,80,180][i]+" m · "+fmt(v," km/h")+" from "+fmt(d,"°")).join(" / ")||"No wind profile"}</p>`:"<p>Recording gap · weather unknown</p>"}`
    }
    get marks12(){return (this.saved.marks12||[]).filter(m=>m.t>=this.data.now-this.retention*86400)}
    playAt(t){
       super.playAt(t);const el=this.root.getElementById("compare12");
       if(el){el.innerHTML=this.compare12();if(this.isAf)localize(el)}
    }
    studio12(){
       return panel("Observation and receipt","clock",`<div id="compare12">${this.compare12()}</div>
       <label>Bookmark name<input id="name12" maxlength="48"></label><label>Private note<textarea id="memo12" maxlength="240"></textarea></label>
       <div class="tools9">${go("mark12","Bookmark here") + go("export12","Private report")}</div>
       <small>Last 32 bookmarks on this browser · visible to other users of this browser profile. Export includes notes.</small>
       ${this.marks12.map((m,i)=>`<div class="tools9">${go("recall12:"+i,m.name+" · "+stamp(m.t))}${go("forget12:"+i,"Remove")}</div>`).join("")}`)
    }
    test12(){
       const rules=this.saved.rules12||[];
       return panel("Test centre","bell",`<p>Uses the draft below. Choose a fictional Monday from 06:00 SAST, wind from 270° at 30 km/h, local PM2.5 of 60, or retained readings. No delivery or live state changes.</p>
       <div class="tools9">${[["","History"],["rising","New nearby heat"],["missing","Sensor loss"],["interrupted","Broken hold"]].map(([v,l])=>go("try12:"+v,l)).join("")}</div>
       <div role="status" id="trial12"></div>
       <div class="tools9">${go("keep12","Keep draft on browser")}</div>
       ${rules.map((x,i)=>`<div class="tools9">${go("draft12:"+i,x.label||"Draft "+(i+1))}${go("remove12:"+i,"Delete draft")}</div>`).join("")}
       <small>Last six drafts per property · no recipient list saved. Check the destination before enabling delivery.</small>`)
    }
    async run12(exercise){
       const out=this.root.getElementById("trial12"),r=this.rule8();
       if(!this.valid8()||r.same&&!r.support){out.textContent="Review rule values";return}
       if(this.data.demo){out.textContent="Requires Home Assistant · no messages sent";return}
       try{
          const result=await this._hass.callWS({type:"ha_fire_watch_za/dashboard",action:"simulate",place:this.place.id,item:{...r,exercise}});
          out.innerHTML=`<p>${exercise?"Fictional":"Retained"} · ${result.samples} samples · ${result.total} transitions · ${result.unknown} unknown · No messages sent.</p>`+table(["SAST","Change"],(result.timeline||[]).map(([t,x])=>[stamp(t),esc(x)]))+(this.explain13?this.explain13(result.details||[]):"")
       }catch{out.textContent="Simulation unavailable · check permissions and draft"}
    }
    status12(){
       const d=this.data,p=this.place,n=d.recent_rows,limit=d.cap-d.total;
       return panel("System readiness","health",`<div class="tilebox9">${datum("First evaluation",d.first_evaluation?fmt(d.first_evaluation-d.started," s"):"Pending")}${datum("24 h observations",n??"—")}${datum("Row capacity left",fmt(limit,""))}</div>
       <p>${d.truncated?"Storage truncated":n&&d.history?"Projected "+Math.round(n*d.days)+" rows over "+d.days+" days at the last day's rate · "+(n*d.days>d.cap?"review capacity":"within row limit"):"Projection unavailable"}. Backfill and variable activity affect estimates.</p>
       <p>Phone alerts · ${!p.targets||!p.alerts?.length?"Off":d.notification_error?"Check delivery":"Configured · receipt unverified"} · ${this.snap.delayed_batches??"—"} delayed passes · ${this.snap.observation_gaps??"—"} six-hour case gaps</p>
       ${table(["Provider","Last success","Recovery"],Object.entries(d.health||{}).map(([k,h])=>[esc(k),h.ok?stamp(h.ok):"Unknown",h.failed?h.due?"Retry "+stamp(h.due):"Unavailable":"Monitoring"]))}
       <p>Allow automatic backoff. Check connectivity and provider status before changing polling. Cloud cover or overpass gaps may hide heat even when feeds are current.</p>`)
    }
    map12(){
       const opts=this.saved.overlay12||{};
       return `<div class="tools9">${["Power","Age","Wind","Property","Recurring","Coverage"].map(name=>go("overlay12:"+name,name,!!opts[name])).join("")}</div><small>Power · amber rings scale with peak MW per pixel. Age · blue rings within 3 h, grey thereafter. Wind · flow at three heights. Recurring cells use current retained history in live mode.</small>`
    }
    draw12({ctx,X,Y,circle,label,w,h}){
       const opts=this.saved.overlay12;if(!opts)return;
       const s=this.snap,f=this.past?this.archived:null,p=this.place.location,x=X(p.longitude),y=Y(p.latitude);
       ctx.save();
       if(opts.Power||opts.Age)for(const r of this.visible){
          const u=X(r[2]),v=Y(r[1]);if(u<0||u>w||v<0||v>h)continue;
          if(opts.Power&&r[8]!=null&&r[8]>=0)circle(u,v,9+Math.min(22,2*Math.sqrt(r[8])),null,"#ffb147b0",2);
          if(opts.Age)circle(u,v,8,null,this.end-r[0]<=10800?"#71ddff":"#a6adba",2)
       }
       if(opts.Property){
          circle(x,y,14,null,"#94f7dc",2);label("Property · "+this.place.radius+" km",x,y-28,"#94f7dc");
          const polygon=this.past?f?.[10]:s.boundary;
          if(polygon?.length){ctx.beginPath();for(const [lon,lat] of polygon)ctx.lineTo(X(lon),Y(lat));ctx.closePath();ctx.fillStyle="#76fbbe2b";ctx.fill();ctx.strokeStyle="#94f7dc";ctx.stroke()}
       }
       if(opts.Recurring&&!this.past)for(const r of s.hotspots||[])circle(X(r.point[2]),Y(r.point[1]),17,null,"#e6a3ff",3);
       if(opts.Coverage)label((this.past?!f||f[14]!==false:s.failed?.length||this.offline)?"Limited coverage":"No known outage · gaps possible",w/2,68,"#fbc488");
       if(opts.Wind){
          const levels=this.past?f?.[22]?.levels||f?.[8]:this.forecast[this.hour6||0]?.levels;
          (levels||[]).forEach(([v,d],i)=>{
             if(v<5||d==null)return;
             const a=(d+90)*Math.PI/180,k=["#75e7fb","#c5afff","#ffe29a"][i],l=48+i*32;
             ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(l,0);ctx.lineTo(l-8,5);ctx.moveTo(l,0);ctx.lineTo(l-8,-5);ctx.strokeStyle=k;ctx.lineWidth=2;ctx.stroke();ctx.restore();
             label([10,80,180][i]+" m",x+(l+16)*Math.cos(a),y+(l+16)*Math.sin(a),k)
          })
       }
       ctx.restore()
    }
    action12(a,b){
       const q=id=>this.root.getElementById(id+"12"),marks=this.marks12,rules=this.saved.rules12||[];
       switch(a){
         case "overlay12":this.saveLocal({overlay12:{...this.saved.overlay12,[b]:!this.saved.overlay12?.[b]}});break;
         case "compact12":this.saveLocal({compact12:!this.saved.compact12});break;
         case "source12":{
           const r=this.snap.joint_windows[+b];this.click("tab:0");this.layers[r.point[3]]=true;this.direction11=0;this.hour6=(r.start-this.forecast[0].time)/3600;this.arrows10=true;this.map.focus(r.point[1],r.point[2],10);break
         }
         case "pass12":case "caseplay12":{
           const [i,at]=b.split("-"),c=this.files12[+i];if(!c?.passes?.length)break;
           this.click("tab:1");this.span=this.retention*24;this.received=false;this.direction11=0;
           this.only9=new Set(c.passes.map(keyOf));this.replayId9=c.id;
           for(const source of c.sources)this.layers[source]=true;
           this.cursor=Math.max(this.data.now-this.span*3600,+at||c.passes[0][0]);
           const r=c.passes.find(r=>r[0]===this.cursor)||c.passes[0];this.map.focus(r[1],r[2],10);break
         }
         case "mark12":{
           const name=q("name").value.trim().slice(0,48);
           if(name)this.saveLocal({marks12:[{name,note:q("memo").value.slice(0,240),t:this.end,span:this.span,received:!!this.received,cid:this.only9?this.replayId9:null},...marks].slice(0,32)});
           else this.message="Enter a bookmark name";break
         }
         case "forget12":this.saveLocal({marks12:marks.filter((_,i)=>i!==+b)});break;
         case "recall12":{
           const m=marks[+b],c=this.desk.cases?.[m.cid];this.stop();
           if(m.cid&&!c){this.message="Case no longer available";break}
           this.only9=c?new Set(c.passes.map(keyOf)):null;this.replayId9=m.cid;this.span=Math.min(this.retention*24,Math.max(Number(m.span)||this.span,Math.ceil((this.data.now-m.t)/3600)));this.ensureHistory();this.received=m.received;this.cursor=m.t;this.message=m.note||m.name;break
         }
         case "export12":save("fire-watch-private.txt",["Fire Watch ZA · Private · SAST",this.data.demo?"Sample":"NASA FIRMS / Open-Meteo / CAMS", "Heat and exposure unconfirmed",...marks.map(m=>stamp(m.t)+" · "+m.name+" · "+(m.received?"Receipt":"Observed")+" · "+(m.cid||"Local")+" · "+m.note)].join("\n"),"text/plain");return true;
         case "try12":this.run12(b||"");return true;
         case "keep12":{
           if(!this.valid8()){this.message="Review rule values";break}
           const r={...this.rule8()};delete r.device;delete r.also;
           this.copy8=r;this.saveLocal({rules12:[r,...rules].slice(0,6)});break
         }
         case "remove12":this.saveLocal({rules12:rules.filter((_,i)=>i!==+b)});break;
         case "draft12":this.copy8=rules[+b];break;
         default:return false
       }
       this.render();return true
    }
    overview7(){
       const base=super.overview7(),s=this.snap,x=this.selected11,hours=this.forecast.slice(0,12);
       const tile=(i,label,value,detail,art="")=>`<button class="metric11" data-do="open11:${i}"><small>${label}</small><strong>${value}</strong><span>${detail}</span>${art}</button>`;
       const deck=`<div class="brief9 brief11">
          ${tile(7,"ELEVATED CASES · 6 H",s.relevant_count??"—",x.km!=null?"Leading case · "+fmt(x.km," km",1):"No ranked case",`<i class="rings11"></i>`)}
          ${tile(8,"WIND · 12 H",fmt(hours[0]?.levels?.[0]?.[0]," km/h"),"From "+fmt(hours[0]?.levels?.[0]?.[1],"°"),trace(hours.map(h=>h.levels[0][0]),"var(--blue)"))}
          ${tile(12,"REGIONAL PM2.5 · 12 H",fmt(hours[0]?.pm," µg/m³",1),"Indoor "+fmt(s.indoor," µg/m³",1),trace(hours.map(h=>h.pm),"var(--orange)"))}
          ${tile(8,"BROAD OVERLAP · 24 H",s.coincidence_at?tm(s.coincidence_at):"—",s.remaining_overlap!=null?s.remaining_overlap+" min remaining":s.coincidence_at?stamp(s.coincidence_at)+" SAST":"No qualifying overlap")}
       </div>`;
       const a=base.indexOf('<div class="brief9">'),end="</div>\n     </div>",z=base.indexOf(end,a);
       return a>=0&&z>=0?base.slice(0,a)+(this.mask11?deck:this.banner12())+base.slice(z+end.length):base
    }
    rankPanel9(){
       const html=super.rankPanel9(),x=this.selected11,e=x.evolution;
       if(!e)return html;
       return html.replace('<div class="tilebox9">',`<div class="lead11"><div><small>INVESTIGATION · ${esc(x.id.slice(0,6).toUpperCase())}</small><strong>${fmt(x.km," km",1)}</strong><span>${x.count} passes · ${esc(x.passes.at(-1).sensor)} · ${tm(x.passes.at(-1).at)} SAST</span></div><div class="score11" style="--score:${x.score*40}deg"><b>${x.score}<small>/9</small></b></div></div>
       <p>Same instrument · Δ pixels ${e.pixel_delta??"—"} · Peak power ${fmt(e.ratio,"×",2)}</p>
       <div class="tilebox9">`)
    }
    influence11(){
       const s=this.snap,h=this.forecast[this.hour6||0],turn=s.turns||[],change=s.last_shift;
       const samples=(s.corridors||[]).map(c=>[c,c.path.find(p=>p[0]===h?.time)]).filter(x=>x[1]);
       return panel("Smoke Intelligence","wind",`<div class="tilebox9">
         ${datum("Wind profile",fmt(s.level_coverage,"%"))}${datum("Supported pixels",s.supported_pixels??"—")}${datum("Conflicting pixels",s.conflicted_pixels??"—")}${datum("Reversal",fmt(s.next_turn," min"))}</div>
         <div class="hours11">${this.forecast.slice(0,6).map((r,i)=>`<button data-do="wind11:${i}" aria-pressed="${i===(this.hour6||0)}"><small>${tm(r.time)}</small>${compass(r.levels[0][1])}<b>${fmt(r.levels[0][0]," km/h")}</b><small>${esc(r.level)}</small></button>`).join("")}</div>
         <p>${change?esc(change[0]+" → "+change[1])+" · "+stamp(change[2]):"No recorded change"} · ${turn.flat().length?"Turns ≥120° · "+[...new Set(turn.flat())].sort().map(tm).join(" / "):"No qualifying reversal in available hours"}</p>
         ${table(["Pixel","Wind evidence","Heights","Along route"],samples.map(([c,row])=>{
           const route=this.samples8(c.point,h.time);
           return [esc(c.point[3])+" · "+fmt(polar(this.place.location,c.point)[0]," km",1),esc(row[1]),row[3]+"/3",route.map(p=>esc(p.name)+" · "+esc(p.status)).join("<br>")||"No samples"]
         }))}
         <p>Forecast direction at the property. Other saved places provide independent checks along the route. No verified plume, smoke arrival or exposure.</p>
         ${go("paths11","Inspect on map",true)}`)
    }
    windLab(){return this.joint12()+this.influence11()+super.windLab()}
    mapView(){
       const html=super.mapView();
       if(this.past)return html;
       const controls=`<div class="tools9 controls11">${go("layers11","Map settings",this.layers11)}${go("shot11","Snapshot") }${go("focus11",this.focus11?"Exit focus":"Map focus",this.focus11)}</div>
       ${this.layers11?`${this.map12()}<div class="tools9"><label>Review width <input id="width11" type="range" min="300" max="480" value="${this.saved.width11||368}"></label>
       <label>Viewing sector <select id="sector11">${["All","N","NE","E","SE","S","SW","W","NW"].map((d,i)=>`<option value="${i}" ${i===this.direction11?"selected":""}>${d}</option>`).join("")}</select></label>
       ${go("buzz11","Haptic feedback",this.saved.buzz11)+go("dim11","Low bandwidth",this.saved.low11)}${go("mask11","Privacy display",this.mask11)}</div>`:""}
       ${this.arrows10?`<div class="tools9 path11bar">${[10,80,180].map((n,i)=>go("alt11:"+i,n+" m",(this.alt11||0)===i)).join("")}
       <label>Opacity <input type="range" id="opacity11" min="5" max="55" value="${this.opacity11||20}"></label>
       ${go("forecast11",this.windTimer11?"Pause":"Animate",!!this.windTimer11)}${go("rate11",this.fast11?"2×":"1×")}
       <small>Direction only · bands widen with wind disagreement · No plume extent</small></div>`:""}`;
       return html.replace('<div class="tools9">','<div class="tools9">'+go("layers11","Map settings",this.layers11))+(this.layers11||this.arrows10?controls.replace(go("layers11","Map settings",this.layers11),""):"")
    }
    showRow6(r){
       if(!super.showRow6(r))return false;
       if(!this.direction11)return true;
       return Math.floor((polar(this.place.location,r)[1]+22.5)%360/45)===this.direction11-1
    }
    paint8(o){
       super.paint8(o);this.draw12(o);
       if(this.past||!this.arrows10)return;
       const {ctx,X,Y,w,h}=o,hour=this.forecast[this.hour6||0],pair=hour?.levels[this.alt11||0];
       if(!pair||pair[0]<5||pair[1]==null)return;
       const a=(pair[1]+90)*Math.PI/180;
       ctx.save();
       for(const c of this.snap.corridors||[]){
          const slot=c.path.find(z=>z[0]===hour.time);if(!slot||!this.layers[c.point[3]]||!this.showRow6(c.point))continue;
          const x=X(c.point[2]),y=Y(c.point[1]);
          if(x<0||x>w||y<0||y>h)continue;
          const spread=slot[2]*Math.PI/180,len=Math.min(210,Math.hypot(w,h)*.25);
          const rgb=slot[1]==="conflict"?"255,119,87":slot[1]==="supported"?"183,137,255":"125,215,246";
          const grad=ctx.createRadialGradient(x,y,0,x,y,len);grad.addColorStop(0,"rgba("+rgb+","+((this.opacity11||20)/100)+")");grad.addColorStop(1,"rgba("+rgb+",0)");
          ctx.beginPath();ctx.moveTo(x,y);ctx.arc(x,y,len,a-spread,a+spread);ctx.closePath();ctx.fillStyle=grad;ctx.fill()
       }
       ctx.restore()
    }
    matrix11(){
       const rows=this.choices11.map(([p,s],i)=>{
          const shared=new Set((s.ranked||[]).map(r=>keyOf(r.point)));
          const others=this.choices11.filter(([q,x])=>q!==p&&x.ranked?.some(r=>shared.has(keyOf(r.point)))).map(([q])=>esc(q.name));
          return [go("visit:"+i,p.name,p===this.place),esc(s.relevance||"—"),esc(s.support_grade||"—"),fmt(s.local,"",1),fmt(s.indoor,"",1),others.join(", ")||"—"]
       });
       return panel("Property matrix","pin",table(["Place","Priority","Smoke evidence","Outside","Inside","Shared leading pixels"],rows)+"<p>Matching observation keys across ranked cases · PM2.5 in µg/m³ · Select a place to inspect</p>")
    }
    propertyDetails(){return this.matrix11()+super.propertyDetails()}
    rooms11(){
       const s=this.snap,rows=s.room_table||[],names=this.desk.room_names||[];
       const name=i=>names[i]||"Room "+(i+1);
       return panel("Room air quality","home",`<div class="tilebox9">${datum("Reporting",s.rooms_live??"—")}${datum("Above limit",s.rooms_high??"—")}${datum("Unavailable",s.rooms_missing??"—")}</div>
         ${table(["Room","µg/m³","In / out","Rises","Recovery"],rows.map(x=>[esc(name(x.key==="indoor"?0:Number(x.key.slice(-1))-1)),fmt(x.value,"",1),fmt(x.ratio,"×",2),x.episodes,fmt(x.recovery," min")]))}
         <p>Ratios require an outdoor reading of at least 5 µg/m³. Other indoor sources may contribute.</p>
         ${(s.equipment_stats||[]).length?table(["Equipment · 24 h","Active / open","Samples","Inactive / closed","Samples"],s.equipment_stats.map(x=>[esc(x.name),fmt(x.on,"",1),x.n,fmt(x.off,"",1),x.m]))+"<p>Mean indoor particles sampled alongside equipment state. Association alone cannot establish cause.</p>":""}
         ${this.admin?`<details><summary>Room names</summary><div class="form6">${Array.from({length:6},(_,i)=>`<label>Room ${i+1}<input id="room11${i}" maxlength="30" value="${esc(names[i]||"")}"></label>`).join("")}</div>${go("names11","Save names")}</details>`:""}`)
    }
    air(){return this.air12()+this.rooms11()+super.air()}
    skill11(){
       const s=this.snap,units={direction:"°",temperature:"°C",pm:"µg/m³",humidity:"%",wind:"km/h"};
       return panel("Forecast confidence","clock",`<div class="tilebox9">${datum("Direction pairs",s.direction_pairs??"—")}${datum("Seven day coverage",fmt(s.skill_coverage,"%"))}${datum("Humidity MAE",fmt(s.humidity_mae,"%"))}</div>
       ${table(["Metric","Lead","Pairs","MAE","Bias","Evidence"],(s.skills||[]).map(x=>{
         const [key,lead]=x.key.split("_");return [esc(key)+" · "+(units[key]||""),fmt(x.lead_minutes," min",1),x.n,fmt(x.mae,"",1),fmt(x.bias,"",1),x.n<6?"Sparse":x.n<24?"Limited":"24+ pairs"]
       }))}
       <p>Mean actual lead · first prediction saved 1–2, 6–7 or 12–13 hours before target · local minus model · angular errors use the shortest arc. Sample coverage is independent of accuracy. No automatic threshold changes.</p>`)
    }
    verify9(){return this.skill11()+super.verify9()}
    briefing11(){
       const s=this.snap,rows=this.frames.filter(x=>x[0]<=this.data.now&&x[0]>=this.data.now-30*86400);
       return panel("Fire Watch briefing","radar",`<h2>${esc(this.place.name)}</h2><p>${stamp(this.data.now)} SAST · ${this.data.demo?"Fictional sample · ":""}${s.failed?.length?"Limited data":"Satellite heat unconfirmed"}</p>
       <div class="tilebox9">${datum("Priority groups",s.priority_total??"—")}${datum("Smoke evidence",esc(s.support_grade||"—"))}${datum("Next change",s.changes_due?.length?tm(s.changes_due[0]):"—")}</div>
       ${table(["Period","Saved hours","Elevated outdoor","Elevated indoor","Satellite gaps"],[1,7,30].map(d=>{
          const f=rows.filter(x=>x[0]>this.data.now-d*86400);return [d+" d",f.length+" / "+d*24,...[4,5].map((i,j)=>{const ok=f.filter(a=>a[i]!=null);return ok.length?ok.filter(a=>a[i]>=(this.place[j?"indoor_limit":"local_threshold"]??35)).length+" / "+ok.length:"—"}),f.filter(a=>a[14]).length]
       }))}<p>Current limits · sampled hours only · limited to retained history</p>
       ${go("brief11","Print or save report",true)}`)
    }
    annual(){return this.briefing11()+super.annual()}
    cases11(){
       const cases=this.desk.cases||{},selected=this.selected11,c=cases[selected.id],entry=c?.personal;
       return panel("Investigation timeline","radar",`<div class="chips9">${this.ranked9.map((r,i)=>go("rank9:"+i,(i+1)+" · "+fmt(r.km," km",1),r===selected)).join("")}</div>
       ${selected.id?`<p>${esc(c?.name||selected.id)} · ${esc(c?.phase||"Satellite heat")} · ${selected.count} passes</p>
       ${table(["SAST","Instrument","Pixels","Peak MW","Delay"],selected.passes.slice().reverse().map(v=>[stamp(v.at),esc(v.sensor),v.pixels,fmt(v.peak,"",1),fmt((v.received-v.at)/60," min")]))}
       <p>Only compare like instruments. No inferred perimeter, growth rate or suppression status.</p>
       <div class="tools9">${go("review9","Replay investigation",true)}${go("report11","Export evidence")}</div>
       ${this.admin&&c?`<details><summary>Household verification record</summary><p>Private observations only · never an official incident status</p>
       ${entry?`<p>${stamp(entry.time)} · ${esc(entry.source)} · ${esc(entry.description)}</p>`:""}
       <div class="form6"><label>Source reference<input id="source11" maxlength="120" value="${esc(entry?.source||"")}"></label><label>Notes<textarea id="note11" maxlength="400">${esc(entry?.description||"")}</textarea></label></div>${go("verify11","Save record")}</details>`:""}`:"No ranked observation"}
       ${this.admin?`<details><summary>Change history</summary>${table(["SAST","Action","Record"],(this.desk.log11||[]).slice().reverse().map(x=>[stamp(x.at),esc(x.action||x.op),esc(x.id)+(x.other?" + "+esc(x.other):"")]))}</details>`:""}`)
    }
    investigation(){return this.explorer12()+this.cases11()+super.investigation()}
    writeReport11(full){
       const html=full?this.cases11():this.briefing11(),doc=document.createElement("section");
       doc.innerHTML=html;doc.querySelectorAll("button,details,svg").forEach(el=>el.remove());
       save("fire-watch-review.html",`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta http-equiv="Content-Security-Policy" content="default-src 'none';style-src 'unsafe-inline'"><title>Fire Watch ZA</title><style>body{max-width:760px;margin:6vw auto;padding:20px;font:16px system-ui;color:#1a3443}td,th{padding:8px;text-align:left;border-bottom:1px solid #ddd}b{margin-left:10px}table{width:100%}</style><h1>Fire Watch ZA</h1><p>${this.data.demo?"Fictional data · ":""}${stamp(this.data.now)} SAST · ${esc(this.place.name)}</p>${doc.innerHTML}<footer>NASA FIRMS · Open-Meteo / CAMS · Local observations · Incomplete records possible. Heat and smoke exposure unconfirmed.</footer></html>`)
    }
    get chapters10(){
       const original=super.chapters10;
       if(this.only9)return original;
       const changes=this.frames.flatMap((f,i,arr)=>!i?[]:f[0]-arr[i-1][0]>5400?[[f[0],"Gap ends"]]:f[16]!==arr[i-1][16]?[[f[0],"Evidence change"]]:[]);
       return [...original,...changes].sort((a,b)=>b[0]-a[0]).slice(0,48)
    }
    replay9(){
       const f=this.archived,record=f?.[22],decision=this.decisions9.filter(r=>r.time<=this.end).sort((a,b)=>b.time-a.time)[0];
       const tracks=this.frames.filter(r=>r[0]<=this.end&&r[0]>this.end-86400);
       const slots=Array.from({length:24},(_,i)=>tracks.find(f=>Math.floor(f[0]/3600)===Math.floor(this.end/3600)-23+i));
       const signals=new Set(this.decisions9.filter(e=>e.time<=this.end).map(e=>Math.floor(e.time/3600)));
       const lines=[["Heat",r=>r[14]?null:r[13]!=null],["Wind",r=>r[1]==null?null:r[6]],["Particles",r=>r[4]==null?null:r[4]>=(this.place.local_threshold||35)],["Alerts",r=>signals.has(Math.floor(r[0]/3600))]];
       const bars=lines.map(([label,read])=>`<div class="track11"><span>${label}</span>${slots.map(r=>{
          const result=r?read(r):null;
          return `<button class="${result==null?"gap":result?"yes":""}" ${r?'data-do="jump11:'+r[0]+'"':'disabled'} title="${r?stamp(r[0]):"Missing hour"}" aria-label="${label} ${r?stamp(r[0]):"Missing hour"} ${result==null?"unknown":result?"yes":"no"}"></button>`
       }).join("")}</div>`).join("");
       return this.studio12()+panel("Playback · 24 h","clock",`<div class="tools9">${go("frame11:-1","Previous frame")}${go("frame11:1","Next frame")}${go("cinema11",this.cinema11?"Exit cinema":"Cinema",this.cinema11)}</div>
       <div class="tracks11">${bars}</div><small>Hourly property samples · striped gaps · alerts mark decision records</small>
       ${this.received?`<p>Saved grouping at ${f?stamp(f[0]):"—"} · ${record?.groups?"Top eight":"Unavailable"}</p>
       ${record?.groups?table(["Case","Score","km","Passes"],record.groups.filter(x=>!this.only9||x[0]===this.replayId9).map(x=>[esc(x[0].slice(0,6)),x[1],x[2],x[3]])):""}`:""}
       ${decision?`<p>Latest decision · ${stamp(decision.time)} · ${esc(decision.status||"Recorded")}</p>`:""}`)+super.replay9()
    }
    hotspots(){
       const html=super.hotspots(),cells=this.snap.hotspots||[],areas=this.snap.areas||[];
       if(!cells.length)return html;
       return panel("Recurring heat by season","radar",table(["Cell","Label","Suggestion","Summer","Autumn","Winter","Spring"],cells.map((x,i)=>["#"+(i+1),esc(x.classification||"—"),esc(x.suggestion||"—"),...(x.seasons||["—","—","—","—"])]))+
         `<p>Loaded satellite pixels only. Seasons are partial. Three weekday bins suggest a recurring source for manual review. No suppression. Labels never establish the cause of a detection.</p>
         ${this.admin&&areas.length?`<details><summary>Label cells in a monitoring area</summary><p>Replaces labels on recurring cells inside the selected boundary. No notification settings change.</p><div class="tools9"><select id="area11" aria-label="Area">${areas.map((x,i)=>`<option value="${i}">${esc(x.name)}</option>`).join("")}</select><select id="class11" aria-label="Classification">${["industrial","landfill","agriculture","power","recurring","other"].map(x=>`<option value="${x}">${x}</option>`).join("")}</select>${go("label11","Apply labels")}</div></details>`:""}`)+html
    }
    area11(i){
       // Approximate spherical polygon area from the same simplified boundary rings.
       const area=municipalities[i][1].reduce((sum,ring)=>sum+ring.reduce((a,[x,y],j)=>{
         const [u,v]=ring[(j+1)%ring.length],rad=Math.PI/180;
         return a+(u-x)*rad*(Math.sin(y*rad)+Math.sin(v*rad))
       },0),0);
       return Math.abs(area)*6371**2/2
    }
    national(){
       const html=super.national(),watch=this.saved.regions11||[],id=this.muni9;
       return panel("Regional watchlist","map",`<div class="tools9">${id!=null?go("pin11:"+id,watch.includes(id)?"Remove area":"Watch area",true):"Choose a municipality below"}</div>
         ${table(["Municipality","Pixels / 100 km²","Loaded pixels","Summer","Autumn","Winter","Spring"],watch.filter(i=>municipalities[i]).map(i=>[go("region11:"+i,municipalities[i][0]),this.area11(i)>0?fmt(this.counts9[i][0]*100/this.area11(i),"",2):"—",...this.counts9[i]]))}
         <p>Current browser · up to 12 areas · partial history · simplified areas · observation frequency varies</p>`)+html
    }
    health5(){
       const s=this.snap,perf=performance.memory;
       return this.status12()+panel("Request and storage budget","clock",`<div class="tilebox9">${datum("Remaining",fmt(s.storage_free,"%"))}${datum("Provider checks",fmt(s.provider_percent,"%"))}${datum("Browser heap",perf?fmt(perf.usedJSHeapSize/1048576," MB"):"—")}</div>
       ${table(["Source","Interval","Checks / day","Next check"],Object.entries(this.data.health||{}).map(([name,v])=>[esc(name),fmt(v.minutes," min"),v.minutes?Math.ceil(1440/v.minutes):"—",v.due?stamp(v.due):"—"]))}
       <p>Nominal checks before shared caching, batching and backoff · no quota guarantee. Projected 30 day observation volume ${fmt(s.growth_rate==null?null:s.growth_rate*30," MB",1)}.</p>`)+super.health5()
    }
    moduleContent(){
       const fn={influence:"influence11",investigation:"cases11",matrix:"matrix11",rooms:"rooms11",confidence:"skill11",briefing:"briefing11"}[this.widget];
       return typeof fn==="string"?this[fn]():super.moduleContent()
    }
    deliveryEditor(){
       const html=super.deliveryEditor();if(!this.admin)return html;
       const r=this.copy8||{},d=this.desk;
       const advanced=`<details class="group10"><summary>Wind sectors and logic</summary>
       <div class="form6">${check("sectorRule","Require wind from sector",r.sector)}
       <label>Centre °<input id="bearing11" type="number" min="0" max="359" value="${r.bearing??270}"></label>
       <label>Half width °<input id="arc11" type="number" min="1" max="180" value="${r.arc??30}"></label>
       ${check("negate","NOT weather group",r.negate)}${check("complete","Require all enabled readings",r.complete)}${check("watch","Followed case in radius",r.watch_only)}</div>
       <p>Also save at these properties · all recipients must be configured at each destination</p><div class="tools9">${this.data.places.filter(p=>p.id!==this.place.id).map(p=>`<label class="check11"><input type="checkbox" name="dest11" value="${esc(p.id)}">${esc(p.name)}</label>`).join("")}</div>
       <p>Wind sector needs at least 5 km/h. NOT applies to the nested weather group. Missing readings remain unknown. Following uses the nearest eligible observation from a followed case.</p>
       <div class="tools9">${go("template11:wind","Westerly wind template")}${go("template11:air","Particles template")}</div></details>`;
       const history=(d.log11||[]).filter(x=>x.op==="rule").slice(-10).reverse();
       return this.test12()+html.replace('<fieldset class="group10">',advanced+'<fieldset class="group10">').replace('<button type="button" data-do="policy8"',check("cross","Bundle across instruments in the same 10-minute slot",d.policy?.cross)+'<button type="button" data-do="policy8"')+
         panel("Rule comparison","bell",`<p>Compare this draft with a saved rule on the same retained samples. Runs locally in Home Assistant. No notifications sent.</p>
         <div class="tools9">${(d.rules||[]).map((x,i)=>go("compare11:"+i,x.label||"Rule "+(i+1))).join("")||"No saved rules"}</div><div id="diff11" role="status"></div>
         <details><summary>Saved versions</summary>${table(["Created","Name","km","Cooldown"],history.map(x=>[stamp(x.at),esc(x.label||x.id),x.km,x.cooldown]))}</details>
         <details><summary>Recipient acknowledgements</summary>${table(["Decision","Device","Acknowledged"],this.entries.flatMap(e=>Object.entries(e.ack11||{}).map(([k,t])=>[stamp(e.time),esc(k),stamp(t)])).slice(0,20))}</details>`)
    }
    rule8(){
       const r=super.rule8(),q=id=>this.root.getElementById(id+"11");if(!q("bearing"))return r;
       return {...r,sector:q("sectorRule").checked,bearing:+q("bearing").value,arc:+q("arc").value,negate:q("negate").checked,complete:q("complete").checked,watch_only:q("watch").checked}
    }
    valid8(){
       const q=id=>this.root.getElementById(id+"11");
       return super.valid8()&&(!q("sectorRule")?.checked||["bearing","arc"].every(k=>q(k).value!==""&&q(k).checkValidity()))&&(!q("negate")?.checked||+this.root.getElementById("speed9").value>0||+this.root.getElementById("regional9").value>0)
    }
    async compare11(i){
       const out=this.root.getElementById("diff11");
       if(!this.valid8()||this.data.demo){out.textContent="Check values · Requires Home Assistant";return}
       const simulate=item=>this._hass.callWS({type:"ha_fire_watch_za/dashboard",action:"simulate",place:this.place.id,item});
       try{
          const [a,b]=await Promise.all([simulate(this.desk.rules[i]),simulate(this.rule8())]);
          out.innerHTML=table(["Version","Samples","Transitions","Unknown"],[["Saved",a.samples,a.total,a.unknown],["Draft",b.samples,b.total,b.unknown]])
       }catch{out.textContent="Simulation unavailable"}
    }
    stopWind11(){clearInterval(this.windTimer11);this.windTimer11=null}
    disconnectedCallback(){this.stopWind11();super.disconnectedCallback()}
    async change(el){
       if(el.id==="place"){this.stopWind11();this.direction11=0;this.cinema11=this.focus11=false}
       if(el.id==="case12"){this.file12=this.files12[+el.value]?.id;this.render();return}
       if(el.id==="contrast12"){this.saveLocal({delta12:+el.value});this.render();return}
       if(el.id==="place")this.file12=null;
       if(el.id==="sector11"){this.direction11=+el.value;this.render();return}
       if(el.id==="width11"){this.saveLocal({width11:+el.value});return}
       if(el.id==="opacity11"){this.opacity11=+el.value;this.map.draw();return}
       return super.change(el)
    }
    snapshot11(){
       if(this.mask11){this.message="Snapshot disabled in privacy display";this.render();return}
       try{
         const src=this.map.el,canvas=document.createElement("canvas");
         canvas.width=src.width;canvas.height=src.height+80;const ctx=canvas.getContext("2d");
         ctx.drawImage(src,0,0);ctx.fillStyle="#0d171e";ctx.fillRect(0,src.height,canvas.width,80);ctx.fillStyle="#fff";ctx.font="13px system-ui";
         [stamp(this.end)+" SAST · "+(this.data.demo?"Demo · ":"")+"Heat unconfirmed · NASA FIRMS · Open-Meteo / CAMS",
           "© OpenStreetMap contributors · GWIS · ESA WorldCover · Copernicus Sentinel 2020–21",
           "Fire Watch ZA · Map base and markers only · Forecast paths are schematic"].forEach((v,i)=>ctx.fillText(v,10,src.height+20+i*21,canvas.width-20));
         const link=document.createElement("a");link.download="fire-watch-map.png";link.href=canvas.toDataURL();link.click()
       }catch{this.message="Snapshot unavailable · try the offline base layer";this.render()}
    }
    viewAction(a,b){
       if(this.data&&this.saved.buzz11&&["rank9","verify11","track10"].includes(a))navigator.vibrate?.(20);
       if(["visit","tab","live","returnWidget","arrows10","review9"].includes(a)){this.stopWind11();this.cinema11=this.focus11=false}
       if(a==="load10"&&this.saved.low11){this.message="Disable low bandwidth mode to request imagery";this.render();return true}
       if(a==="visit"){this.resetImages10();this.direction11=0;this.context10=false;this.caseId9=null}
       if(a==="tab"||a==="visit")this.sheet11=false;
       if(a==="rank9"||a==="visit")this.file12=null;
       if(a.endsWith("12"))return this.action12(a,b);
       if(!a.endsWith("11"))return super.viewAction(a,b);
       const q=id=>this.root.getElementById(id+"11");
       const send=item=>{if(this.data.demo){this.message="Demo · Requires Home Assistant";this.render()}else this.read("desk",item);return true};
       switch(a){
         case "open11":this.click("tab:"+b);return true;
         case "layers11":this.layers11=!this.layers11;break;
         case "mask11":this.mask11=!this.mask11;this.stopWind11();break;
         case "sheet11":this.sheet11=!this.sheet11;break;
         case "buzz11":this.saveLocal({buzz11:!this.saved.buzz11});break;
         case "focus11":this.focus11=!this.focus11;break;
         case "dim11":this.saveLocal({low11:!this.saved.low11});break;
         case "shot11":this.snapshot11();return true;
         case "wind11":this.hour6=+b;break;
         case "paths11":this.click("tab:0");this.arrows10=true;this.hour6=Math.min(5,this.hour6||0);break;
         case "alt11":this.alt11=+b;break;
         case "rate11":this.fast11=!this.fast11;if(this.windTimer11){this.stopWind11();return this.viewAction("forecast11")}break;
         case "forecast11":{
           if(this.windTimer11)this.stopWind11();
           else this.windTimer11=setInterval(()=>{
             if(this.tab!==0||!this.arrows10||this.past||!this.isConnected){this.stopWind11();return}
             if(document.hidden||this.root.activeElement?.matches("input,select,textarea"))return;
             this.hour6=((this.hour6||0)+1)%6;this.render()
           },this.fast11?1350:2700);
           break
         }
         case "label11":return send({op:"label_area",name:this.snap.areas[+q("area").value].name,value:q("class").value});
         case "names11":return send({op:"room_names",names:Array.from({length:6},(_,i)=>this.root.getElementById("room11"+i).value)});
         case "verify11":return send({op:"verification",id:this.selected11.id,source:q("source").value,description:q("note").value});
         case "report11":case "brief11":this.writeReport11(a==="report11");return true;
         case "region11":this.click("muni9:"+b);return true;
         case "pin11":{const items=this.saved.regions11||[];this.saveLocal({regions11:items.includes(+b)?items.filter(x=>x!==+b):[+b,...items].slice(0,12)});break}
         case "cinema11":this.cinema11=!this.cinema11;break;
         case "jump11":this.stop();this.span=this.retention*24;this.cursor=+b;this.selected=null;break;
         case "frame11":{
           this.stop();const col=this.received?7:0,points=this.data.rows.filter(r=>this.layers[r[3]]&&(!this.only9||this.only9.has(keyOf(r)))&&polar(this.place.location,r)[0]<=this.place.radius);
           const times=[...points.map(r=>r[col]),...this.frames.map(r=>r[0])].filter(t=>t<=this.data.now&&t>=this.data.now-this.retention*86400).sort((a,b)=>a-b);
           const t=+b>0?times.find(t=>t>this.end):times.findLast(t=>t<this.end);
           if(t!=null){this.cursor=t;this.span=this.retention*24;this.selected=null}else this.message="No further retained frame";
           break
         }
         case "template11":this.copy8={...this.rule8(),label:b==="wind"?"Westerly":"Air review",sector:b==="wind",bearing:270,arc:45,regional:b==="air"?35:0,negate:false};break;
         case "compare11":this.compare11(+b);return true;
         default:return super.viewAction(a,b)
       }
       this.render();return true
    }
    render(){
       if(this.data&&this.saved.low11&&this.layers){this.layers.streets=false;this.layers.danger=false;this.arrows10=false;this.stopWind11()}
       super.render();if(!this.data)return;
       const frame=this.root.querySelector(".frame");if(!frame)return;
       frame.classList.add("cc11");
       for(const [k,v] of Object.entries({focus11:this.focus11,cinema11:this.cinema11,masked11:this.mask11,low11:this.saved.low11}))frame.classList.toggle(k,!!v);
       frame.style.setProperty("--rail11",Math.min(480,Math.max(300,Number(this.saved.width11)||368))+"px");
       const slider=this.root.getElementById("width11");
       if(slider)slider.oninput=()=>frame.style.setProperty("--rail11",slider.value+"px");
       const opacity=this.root.getElementById("opacity11");if(opacity)opacity.oninput=()=>{this.opacity11=+opacity.value;this.map.draw()};
       if(this.mask11){
         this.stop();this.map.resize?.disconnect();
         frame.innerHTML=`<section class="pad"><h2>Fire Watch ZA</h2><p>Privacy display · ${stamp(this.data.now)} SAST</p><p>${this.offline?"Offline":this.snap.failed?.length?"Limited data":"Monitoring view hidden"}</p>${go("mask11","Restore dashboard",true)}</section>`;
         return
       }
       const rail=this.root.querySelector(".board .side");
       if(rail&&!this.past&&!this.widget){
          rail.classList.toggle("raised11",!!this.sheet11);
          const button=rail.querySelector(".lead11");
          if(button){
             button.insertAdjacentHTML("beforebegin",`<div class="handle11">${go("sheet11",this.sheet11?"Dock investigation":"Expand investigation")}</div>`);
             button.ontouchstart=e=>{this.start11=e.touches[0].clientY};
             button.ontouchend=e=>{const delta=e.changedTouches[0].clientY-this.start11;if(Math.abs(delta)>55){this.sheet11=delta<0;this.render()}}
          }
       }
       const quick=this.root.querySelector(".side .lead11");
       if(quick){
         let start=null;
         quick.onpointerdown=e=>{start=e.clientX};
         quick.onpointerup=e=>{
            if(start==null||Math.abs(e.clientX-start)<55)return;
            const n=this.ranked9.length;this.click("rank9:"+((this.ranked9.indexOf(this.chosen10)+(e.clientX>start?-1:1)+n)%n))
         }
       }
    }
 }
}
