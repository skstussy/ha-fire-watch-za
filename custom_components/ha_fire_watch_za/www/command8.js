// Command Centre 8. All views use the permission-filtered, local snapshot.
export function situationDesk(Base,{btn,esc,fmt,tm,stamp,title,polar,Atlas}){
 const button=(id,name,on=false)=>btn(id,null,name,on?"primary":"ghost",esc(name));
 const panel=(label,icon,html)=>`<section class="card pad intel14">${title(label,icon)}${html}</section>`;
 const table=(head,rows)=>`<div class="table11"><table><thead><tr>${head.map(h=>"<th>"+h+"</th>").join("")}</tr></thead><tbody>${rows.map(r=>"<tr>"+r.map(v=>"<td>"+(v??"—")+"</td>").join("")+"</tr>").join("")}</tbody></table></div>`;
 const pin=r=>r.slice(0,4).join();
 const opt=(id,label,options,value)=>`<label>${esc(label)}<select id="${id}">${options.map(([k,v])=>`<option value="${esc(String(k))}" ${String(k)===String(value)?"selected":""}>${esc(v)}</option>`).join("")}</select></label>`;
 const line=(series,max=0)=>{
   const rows=series.flat().filter(x=>x?.[1]!=null);if(!rows.length)return "<p>No paired history available</p>";
   const top=Math.max(1,max,...rows.map(x=>x[1])),times=rows.map(x=>x[0]),left=Math.min(...times),right=Math.max(...times);
   const x=t=>8+584*(t-left)/Math.max(1,right-left),y=v=>116-104*v/top;
   return `<svg class="chart14" viewBox="0 0 600 132" role="img" aria-label="Sample trend in micrograms per cubic metre"><path d="M8 12H592M8 64H592M8 116H592" stroke="currentColor" opacity=".13"/>${max?`<path d="M8 ${y(max)}H592" stroke="#ff9764" stroke-dasharray="5 4"/>`:""}${series.map((seq,j)=>seq.map(([t,v],i)=>{const last=seq[i-1],color=["#ffac63","#52cfce","#ba97ed"][j];return v==null?"":`${last&&last[1]!=null&&t-last[0]<=1800?`<line x1="${x(last[0])}" x2="${x(t)}" y1="${y(last[1])}" y2="${y(v)}" stroke="${color}" stroke-width="2"/>`:""}<circle cx="${x(t)}" cy="${y(v)}" r="3" fill="${color}"><title>${tm(t)} · ${v} µg/m³</title></circle>`}).join("")).join("")}</svg><small>${stamp(left)} — ${stamp(right)} SAST · 0–${Math.ceil(top)} µg/m³</small>`
 };
 return class extends Base{
    disconnectedCallback(){
       this.quads14=null;this.index121=null;super.disconnectedCallback()
    }
    get layout14(){return this.config.display14||"command"}
    banner12(){
       const s=this.snap,base=super.banner12(),changes=s.changes14||[];
       const why=(i,detail)=>{
         const last=changes.at(-1),prior=changes.findLast(r=>r[i]!==last?.[i]);
         if(!prior||last?.[i]==null||prior[i]==null)return detail;
         return "From "+esc(String(prior[i]))+" · "+tm(changes[changes.indexOf(prior)+1][0])
       };
       const cells=[
        [7,"Heat activity",s.relevance??"Unknown",why(1,fmt(s.relevant_count)+" elevated · 6 h"),"#ff9259"],
        [8,"Smoke evidence",s.support_grade||"Unknown",why(2,"Inputs "+fmt(s.complete14,"%")),"#e3b579"],
        [9,"Fire weather",((s.week||s.days||[])[0]?.watch?"Watch · ":"")+fmt(s.temperature,"°C",1),"Wind "+fmt(s.wind," km/h")+" · RH "+fmt(s.humidity,"%"),"#e49a63"],
        [12,"Household air",fmt(s.indoor," µg/m³",1),s.indoor==null?"Indoor sensor unavailable":"Outside "+fmt(s.local," µg/m³",1),"#5ed2d0"],
        [4,"Monitoring",s.monitor_health||"Unknown",why(3,"7 d checks "+fmt(s.provider14,"%")),"#89bdff"]];
       return base+`<div class="situation14 brief11 brief9">${cells.map(([tab,name,v,detail,col])=>`<button data-do="route14:${tab}" style="--ink14:${col}"><small>${name}</small><strong>${esc(String(v).replace(/^./,c=>c.toUpperCase()))}</strong><span>${detail}</span></button>`).join("")}</div>`
    }
    joint12(){
       const s=this.snap,hours=this.forecast.slice(0,48),inputs=s.inputs14||[],i=Math.min(this.h14??this.hour6??0,47),h=hours[i];
       const details=[s.relevance==null?"Unknown":s.rule_distance==null?"No eligible pixel":fmt(s.rule_distance," km",1),s.wind_now||"Unknown",fmt(s.pm," µg/m³",1),fmt(hours[0]?.agreement,"%"),fmt(s.local," µg/m³",1)];
       const keys=["Heat feeds","Surface wind","Regional PM2.5","Height comparison","Outdoor PM2.5"];
       const profile=h?`<p>${stamp(h.time)} SAST · ${fmt(h.pm," µg/m³",1)} · agreement ${fmt(h.agreement,"%")} · mixing ${fmt(h.height," m")} · ventilation ${fmt(h.ventilation," m²/s")} · wind from ${fmt(h.levels?.[0]?.[1],"°")} ${i<6?"· "+esc(h.level||"unknown"):"· forecast only"}</p>`:"";
       return panel("Exposure outlook · 48 h","wind",`<div class="forecast14">${hours.map((a,j)=>`<button data-do="forecast14:${j}" aria-label="${stamp(a.time)} · ${fmt(a.pm," µg/m³",1)}" aria-pressed="${i===j}" class="${j<6?"near14":""}"><small>${tm(a.time).slice(0,2)}</small><i style="height:${a.pm==null?3:Math.min(52,3+a.pm*.65)}px;background:${a.pm==null?"#718096":a.pm>=s.review_limit?"#ff9764":"#52cfce"}"></i><b>${fmt(a.pm)}</b></button>`).join("")}</div>${profile}
        <small>Underlined hours use recent heat evidence. Later hours show forecast context only. Grey bars indicate gaps. Direction changes ≥120° · ${hours.filter(a=>a.turn>=120).map(a=>stamp(a.time)).join(", ")||"None recorded"}.</small>
        <details><summary>Evidence completeness · ${fmt(s.complete14,"%")}</summary>${table(["Input","Coverage","Current"],keys.map((v,j)=>[v,inputs[j]?"Available":"Missing or partial",esc(details[j])]))}<p>Agreement measures wind direction across heights. Neither agreement nor completeness is a probability of exposure. Smoke origin remains unverified.</p></details>
        <div class="tools9">${(s.contributors||[]).map((r,j)=>button("flow14:"+j,`${r.point[3]} · ${r.km} km · ${tm(r.at)} · ${r.level}`)).join("")}</div>`)+super.joint12()
    }
    air12(){
       const s=this.snap,a=s.air14||{},rooms=s.rooms14||[];
       return panel("Household exposure · 6 h","home",`<div class="tools9"><strong style="color:#ffac63">● Outside</strong><strong style="color:#52cfce">● Inside</strong> · Indoor threshold ${this.place.indoor_limit??35} µg/m³</div>
        ${line([a.outside||[],a.inside||[]],this.place.indoor_limit??35)}
        <p>Median lag between recorded upward crossings · ${fmt(s.lag14," min")} · ${s.lag_pairs14??0} pairs within two hours. Gaps longer than 30 minutes exclude a pair. Timing cannot establish a cause.</p>
        ${table(["Room","Samples","Elevated min","Last episodes · min","Status"],rooms.map(r=>[esc(this.desk.room_names?.[r.key==="indoor"?0:Number(r.key.slice(-1))-1]||r.key),r.n,r.minutes,r.runs.join(" / ")||"—",r.recent?"Recent":"Stale"]))}
        <details><summary>Equipment and indoor PM2.5</summary>${table(["SAST","µg/m³","Opening","HVAC","Purifier"],(a.equipment||[]).slice().reverse().map(([t,v,...flags])=>[tm(t),v,...flags.map(f=>f==null?"—":f?"On":"Off")]))}</details>
        <small>Only adjacent high samples up to 30 minutes apart contribute to elevated time. Neither equipment nor exposure is inferred during gaps.</small>`)+super.air12()
    }
    get shared14(){
       const groups=new Map(),out=this.choices11.map(()=>new Set());
       this.choices11.forEach(([p],i)=>{
          for(const c of Object.values(this.data.desks?.[p.id]?.cases||{}))for(const r of c.passes||[]){
             if(this.data.now-r[0]>21600||r[0]>this.data.now)continue;
             const k=pin(r);if(!groups.has(k))groups.set(k,new Set());groups.get(k).add(i)
          }
       });
       for(const hits of groups.values())if(hits.size>1)for(const i of hits)for(const j of hits)if(i!==j)out[i].add(this.choices11[j][0].name);
       return out
    }
    matrix11(){
       const shared=this.shared14;
       return panel("Shared exposure · 6 h","pin",table(["Property","Heat","Wind support","Regional PM2.5","Health","Shared pixels with","Timeline"],this.choices11.map(([p,s],i)=>[button("visit:"+i,p.name),esc(s.relevance||"Unknown"),esc(s.support_grade||"Unknown"),fmt(s.pm,"",1),esc(s.monitor_health||"Unknown"),[...shared[i]].map(esc).join(", ")||"—",button("timeline14:"+i,"History · "+p.name)]))+"<p>Uses all retained case members, including lower-ranked cases. Truncated or unavailable history may hide matches.</p>")+super.matrix11()
    }
    inspector13(c){
       if(!c)return "";
       return super.inspector13(c)+panel("Thermal activity · "+esc(c.status14||c.status||"Unknown"),"radar",table(["Pass","Platform","Peak MW","Sum MW","Span km","High / all"],(c.sequence||[]).slice(-12).reverse().map(r=>[stamp(r.at),esc(r.platform),fmt(r.peak,"",1),fmt(r.total_mw,"",1),r.span,r.high+" / "+r.pixels]))+
       `<p>Each sum covers one pass on one platform. Pixel separation and power changes cannot determine a fire boundary, energy over time or control status.</p><details><summary>Preview and export evidence</summary><p>Times, relative positions, distances, wind, air readings and decision categories are included. Location name and notes require the opt-in above. No exact coordinates or device IDs.</p><div class="tools9">${button("json14","Evidence JSON")}</div></details>`)
    }
    hotspots(){
       const rows=(this.snap.hotspots||[]).filter(h=>h.hours);
       return (rows.length?panel("Recurring source fingerprints","clock",table(["Cell","SAST · 00–23","Days","Baseline MW","Departure"],rows.map((h,i)=>["#"+(i+1),`<div class="spark14">${h.hours.map((n,j)=>`<i title="${j}:00 · ${n}" style="height:${2+25*n/Math.max(1,...h.hours)}px"></i>`).join("")}</div>`,h.days,fmt(h.baseline,"",1),h.unusual?"Review change":"No flag"]))+"<p>Retained samples only. Recurrence and manual labels never establish cause.</p>"):"")+super.hotspots()
    }
    health5(){
       const d=this.data,s=this.snap;
       const rate=(v,n)=>n?Math.round(100*v/n)+"% · "+n:"—";
       const rows=Object.entries(d.health||{}).map(([k,h])=>{
           const [n,v,n30,v30]=d.stats14?.[k]||[],seq=h.latency||[],r=seq.at(-1);
           return [esc(k),rate(v,n),rate(v30,n30),r?fmt(r[1]," ms"):"—",h.errors??0,(h.limited14||[]).filter(t=>d.now-t<2592000).length,h.ok?stamp(h.ok):"—",h.due?stamp(h.due):"—"]
       });
       return panel("Provider reliability","clock",table(["Feed","7 days · checks","30 days · checks","Fetch","Failures","429s · 30 d","Last valid","Due"],rows)+`<p>Successful retrievals / attempted checks, including retries. New installations have partial windows. Delivery delay ${fmt(s.latest_delay," min")} · recent archive ${fmt(s.archive14,"%")} · forecast inputs ${fmt(s.complete14,"%")}.</p><small>Stored observation partitions · ${fmt(d.storage_bytes==null?null:d.storage_bytes/1e6," MB",2)} · ${d.gaps?.length||0} known gaps · ${d.recovered14?.length||0} partitions recovered</small>`)+super.health5()
    }
    map12(){
       return super.map12()+`<div class="tools9">${["Terrain","Labels","Trails","Focus"].map(k=>button("toggle14:"+k,k,this.saved.layers14?.[k])).join("")}</div>`
    }
    mapView(){
       let ribbon="";
       if(!this.past&&this.source14){
          const src=this.snap.contributors?.find(r=>this.sourceKey18(r.point)===this.source14);
          if(src){
             const current=this.forecast[this.hour6||0],wind=current?.levels?.[this.alt11||0],bearing=polar(this.place.location,src.point)[1];
             const match=h=>{const [v,d]=h?.levels?.[this.alt11||0]||[];return v==null||v<5||d==null||["unknown","conflict"].includes(h.level)?null:Math.abs((d-bearing+540)%360-180)<=30};
             const selected=this.forecast.slice(0,6);
             const windows=selected.filter((h,j)=>match(h)&&(match(selected[j-1])||match(selected[j+1]))).map(h=>tm(h.time));
             ribbon=`<div class="band14"><strong>${esc(src.point[3])} · ${src.km} km</strong>${this.forecast.slice(0,6).map((h,i)=>button("hourflow14:"+i,tm(h.time),this.hour6===i)).join("")}${[10,80,180].map((v,i)=>button("level14:"+i,v+" m",i===(this.alt11||0))).join("")}${button("clearflow14","Close corridor")}<small>${fmt(wind?.[0]," km/h")} from ${fmt(wind?.[1],"°")} · height agreement ${fmt(current?.agreement,"%")} · ${esc(current?.level||"unknown")} overall. Adjacent aligned hours for this pixel and height · ${windows.join(", ")||"None supported"} SAST.</small><small>Illustrative downwind directions from the selected pixel using property forecast winds. Width indicates uncertainty. No smoke arrival or fire spread predicted. Calm or missing winds leave a gap.</small></div>`}
       }
       return ribbon+super.mapView()
    }
    draw12(o){
       super.draw12(o);
       const {ctx,X,Y,w,h,flow,circle}=o,flags=this.saved.layers14||{},loc=this.place.location;
       if(flags.Labels&&this.map.z>=8){
          const seen=new Set();ctx.save();ctx.font="bold 11px system-ui";
          for(const r of this.visible){
             const x=X(r[2]),y=Y(r[1]),k=Math.floor(x/118)+":"+Math.floor(y/56);
             if(x<10||x>w-106||y<20||y>h||seen.has(k))continue;
             seen.add(k);ctx.fillStyle="#091921df";ctx.fillRect(x+10,y-19,93,17);ctx.fillStyle="#fff";ctx.fillText(r[3]+" · "+tm(r[0]),x+15,y-7)
          }
          ctx.restore()
       }
       if(this.past&&flags.Trails){
          const t=this.end;for(const r of this.observations121(t-21600,t)){
             if(!this.layers[r[3]]||this.received&&r[7]>t||this.only9&&!this.only9.has(pin(r))||polar(loc,r)[0]>this.place.radius)continue;
             circle(X(r[2]),Y(r[1]),5,null,"rgba(255,170,85,"+(.12+.65*(1-(t-r[0])/21600))+")",2)
          }
       }
       const src=!this.past&&this.snap.contributors?.find(v=>this.sourceKey18(v.point)===this.source14)?.point;
       const pt=this.selected||src;
       if(flow&&pt&&pt.length&&this.layers[pt[3]]){
          const x=X(pt[2]),y=Y(pt[1]);
          flow.insertAdjacentHTML("beforeend",`<circle class="ring14" cx="${x}" cy="${y}" r="19" fill="none" stroke="#ffbc68" stroke-width="2"/>`)
       }
       if(!flow||!src||!this.layers[src[3]]||this.data.now-src[0]>21600)return;
       const hour=this.forecast[this.hour6||0],level=this.alt11||0,[v,d]=hour?.levels?.[level]||[];
       if(v==null||d==null||v<5||["unknown","conflict"].includes(hour.level))return;
       const x=X(src[2]),y=Y(src[1]),rad=Math.min(85,30+(hour.spread??90)/2)*Math.PI/180;
       const size=Math.max(60,Math.min(w*.7,Math.hypot(X(loc.longitude)-x,Y(loc.latitude)-y)+52));
       const a=size*Math.cos(rad),b=size*Math.sin(rad),col=hour.level==="conflict"?"#fbbf66":["#6adfd3","#bcabff","#ffaf69"][level];
       flow.insertAdjacentHTML("beforeend",`<g transform="translate(${x} ${y}) rotate(${d+90})"><path d="M0 0L${a} -${b}A${size} ${size} 0 0 1 ${a} ${b}Z" fill="${col}" fill-opacity=".105" stroke="${col}" stroke-opacity=".6" stroke-dasharray="4 4"/>${[-.64,-.32,0,.32,.64].map(k=>`<path class="drift14" d="M0 0H${size*.92}" transform="rotate(${k*rad*180/Math.PI})" stroke="${col}" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="2 17" style="animation-duration:${Math.max(.8,38/v)}s"/>`).join("")}</g>`)
    }
    get moments14(){
       const items=[...this.chapters13,...this.decisions9.map(r=>[r.time,"Alert decision · "+Object.keys(r.events||{}).join(", ")])];
       for(const [at,src,ok] of this.data.coverage||[])if(!ok)items.push([at,src+" · check failed"]);
       let prev;
       for(const f of this.frames){
          if(prev&&f[0]-prev[0]<=5400){
              if(f[2]!=null&&prev[2]!=null&&Math.abs((f[2]-prev[2]+540)%360-180)>=45)items.push([f[0],"Wind from "+f[2]+"°"]);
              if(f[3]!=null&&prev[3]!=null&&Math.abs(f[3]-prev[3])>=10)items.push([f[0],"Regional PM2.5 · "+f[3]]);
             if(f[4]!=null&&prev[4]!=null&&Math.abs(f[4]-prev[4])>=10)items.push([f[0],"Outdoor PM2.5 · "+f[4]]);
             if(f[5]!=null&&prev[5]!=null&&Math.abs(f[5]-prev[5])>=10)items.push([f[0],"Indoor PM2.5 · "+f[5]]);
             const a=prev[22]?.weather,b=f[22]?.weather;
             if(a&&b&&a[2]!=null&&b[2]!=null&&Math.abs(b[2]-a[2])>=15)items.push([f[0],"Gust change · "+b[2]+" km/h"])
          }prev=f
       }
       for(const c of this.files12)if(!this.only9||c.id===this.replayId9)for(const r of c.sequence||[])items.push([r.at,r.platform+" · "+r.pixels+" pixels"]);
       return items.filter(([t])=>t<=this.data.now&&t>=this.data.now-this.retention*86400).sort((a,b)=>b[0]-a[0]).slice(0,256)
    }
    studio12(){
       const entries=this.moments14,page=Math.min(this.session18.page||0,Math.max(0,Math.ceil(entries.length/32)-1));
       return panel("Activity timeline","clock",`<div class="tools9">${button("event14","Event speed",this.auto14)}${button("follow14","Track camera",this.camera14)}${button("four14","Four views",this.four14)}</div><small>Event speed jumps to retained evidence changes. Pause at events also stops on these chapters.</small><details><summary>${entries.length} changes · SAST</summary><div class="moments14">${page?button("page19:"+(page-1),this.isAf?"Vorige":"Previous"):""}${entries.length>32*(page+1)?button("page19:"+(page+1),this.isAf?"Volgende":"Next"):""}${entries.slice(page*32,page*32+32).map(([t,label])=>button("moment14:"+t,stamp(t)+" · "+label)).join("")}</div></details>`)+super.studio12()
    }
    timeline(){
       return super.timeline()+(this.past&&this.four14?panel("Synchronized review","clock",`<div id="four14"></div><small>One cursor · current local observation window · receipt excludes pixels delivered later. Recorded conditions only. Gaps are unknown.</small>`):"")
    }
    quad14(){
       const out=this.root.getElementById("four14");if(!out)return;
       const t=this.end,rows=this.observations121(t-this.period,t).filter(r=>this.layers[r[3]]&&(!this.only9||this.only9.has(pin(r)))&&polar(this.place.location,r)[0]<=this.place.radius),known=rows.filter(r=>r[7]!=null&&r[7]<=t),f=this.archived;
       const views=[rows,known,[],[]],atmos=`${fmt(f?.[1]," km/h")} from ${fmt(f?.[2],"°")} · regional ${fmt(f?.[3]," µg/m³",1)}`;
       const house=`Outdoor ${fmt(f?.[4]," µg/m³",1)} · indoor ${fmt(f?.[5]," µg/m³",1)}`;
       const same=this.quads14?.[0]?.el?.isConnected&&this.quads14[0].el===out.querySelector("canvas");
       if(!same){
          out.innerHTML=`<strong id="time14"></strong><div class="quad14">${["Observed","Received by cursor","Atmosphere","Household"].map((name,i)=>`<div><div class="tools9"><strong>${name}</strong>${button("in14:"+i,"+")}${button("out14:"+i,"−")}</div><canvas aria-label="${name}"></canvas><small></small></div>`).join("")}</div>`;
          this.quads14=[...out.querySelectorAll("canvas")].map(el=>{
             const atlas=new Atlas({place:this.place,snap:this.snap,past:true,asset:f=>this.asset(f),mapError:()=>{},config:{comparison:true},data:this.data,visible:[],layers:{radius:true},select:()=>{}});
             atlas.el=el;atlas.fit(false);return atlas
          })
       }
       out.querySelector("#time14").textContent=stamp(t)+" SAST";
       this.quads14.forEach((m,i)=>{
          m.card.visible=views[i];m.el.nextElementSibling.textContent=i<2?views[i].length+" retained pixels":i===2?atmos:house;
          if(i>=2)m.card.paint8=({ctx,w,h})=>{
             ctx.save();ctx.translate(w/2,h/2);ctx.fillStyle="#0b1a29ed";ctx.beginPath();ctx.arc(0,0,26,0,2*Math.PI);ctx.fill();ctx.textAlign="center";ctx.font="bold 19px system-ui";ctx.fillStyle=i===2?"#6ce1ff":"#ffaf68";
             if(i===2&&f?.[2]!=null)ctx.rotate((f[2]+180)*Math.PI/180);
             ctx.fillText(i===2?f?.[2]==null?"?":"↑":fmt(f?.[5],"",1),0,6);ctx.restore()
          };m.draw()
       })
    }
    playAt(t){
       super.playAt(t);this.quad14();
       if(this.camera14&&this.near?.length){
          const r=this.near[0];this.map.focus(r[1],r[2],Math.max(9,this.map.z));this.map.draw()
       }
    }
    snapshots14(c){
       const rows=c.passes||[],seq=(c.sequence||[]).slice(-12);if(!rows.length)return [];
       const top=Math.max(...rows.map(r=>r[1])),left=Math.min(...rows.map(r=>r[2]));
       const scale=Math.max(.001,top-Math.min(...rows.map(r=>r[1])),Math.max(...rows.map(r=>r[2]))-left);
       return seq.map(v=>({at:v.at,platform:v.platform,points:rows.filter(r=>r[3]===v.sensor&&r[5]===v.platform&&r[0]>=v.at&&r[0]<=v.at+600).slice(-500).map(r=>[Math.round(100*(r[2]-left)/scale),Math.round(100*(top-r[1])/scale)])}))
    }
    evidence14(c,include){
       const from=c.first,to=c.last+21600,between=t=>t>=from&&t<=to;
       return {sample:!!this.data.demo,generated:this.data.now,source:"NASA FIRMS / Open-Meteo CAMS / Home Assistant",status:"Unconfirmed heat · gaps do not imply extinguishment",partial:!!(c.partial||c.sequence_partial),relative_grids:this.snapshots14(c),passes:(c.sequence||[]).map(({at,platform,sensor,pixels,peak,total_mw,span,received,high})=>({at,platform,sensor,pixels,peak,total_mw,span,received,high})),milestones:c.milestones||[],readings:this.frames.filter(f=>between(f[0])).map(f=>({time:f[0],wind:f[1],direction:f[2],regional:f[3],outside:f[4],inside:f[5],gap:f[14]})),decisions:this.entries.filter(e=>e.case===c.id).map(e=>[e.time,e.status,Object.keys(e.events||{})]),...(include?{place:this.place.name,notes:this.marks12.filter(m=>m.cid===c.id).map(m=>m.note),description:c.personal?.description}:{} )}
    }
    supplement14(c,include){
       const e=this.evidence14(c,include);
       const maps=e.relative_grids.map(v=>`<figure style="display:inline-block;margin:8px;break-inside:avoid"><svg style="background:#f0f6f9;width:138px;height:138px" viewBox="-5 -5 110 110">${v.points.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.6" fill="#c75721"/>`).join("")}</svg><figcaption>${esc(v.platform)} · ${stamp(v.at)}</figcaption></figure>`).join("");
       return "<h2>Pass snapshots</h2><p>Relative grid · north up · up to 12 recent passes and 500 retained pixels per pass. Blank frames indicate missing membership. No mapped perimeter.</p>"+maps+"<h2>Retained conditions</h2><p>Available samples from the loaded interval. Missing hours, delayed observations and partial archives can limit this reconstruction.</p>"+table(["SAST","Wind km/h","From °","Regional","Outside","Inside","Heat feed gap"],e.readings.map(r=>[stamp(r.time),r.wind,r.direction,r.regional,r.outside,r.inside,r.gap?"Yes":"—"]))+"<h2>Associated alert decisions</h2>"+table(["SAST","Status","Events"],e.decisions.map(([t,s,k])=>[stamp(t),esc(s),esc(k.join(", "))]))
    }
    get leaf14(){return {place:this.place.id,field:"rule_distance",op:"lte",value:this.place.radius}}
    get tree14(){
       if(this.owner14!==this.place.id||!this.treeDraft14){
          this.owner14=this.place.id;this.base14=null;this.stage14="observe";
          this.treeDraft14=structuredClone(this.desk.tree14||{op:"all",kids:[this.leaf14,{...this.leaf14,field:"pm",op:"gte",value:this.place.threshold||35}]})
       }
       return this.treeDraft14
    }
    node14(path){return [...path].reduce((n,k)=>n.kids[+k],this.tree14)}
    form14(node,path=""){
       const id=k=>"node14_"+k+"_"+path;
       const tools=path?`<div class="tools9">${button("up14:"+path,"↑") + button("down14:"+path,"↓")+button("remove14:"+path,"Remove")}</div>`:"";
       const row=node.kids?`${opt(id("op"),"Group",[["all","AND"],["any","OR"],...(node.kids.length===1?[["not","NOT"]]:[])],node.op)}${path.length<3&&node.op!=="not"&&node.kids.length<4?button("add14:"+path,"+ Condition")+(path.length<2?button("group14:"+path,"+ Group"):""):""}${tools}<div>${node.kids.map((n,i)=>this.form14(n,path+i)).join("")}</div>`:
       opt(id("place"),"Place",this.data.places.map(p=>[p.id,p.name]),node.place)+opt(id("field"),"Input",[["rule_distance","Heat km"],["same_km","Supported km"],["local","Outdoor PM2.5"],["indoor","Indoor PM2.5"],["pm","Regional PM2.5"],["wind","Wind km/h"],["direction","Wind from °"],["watch_distance","Followed km"],["hour","Hour SAST"]],node.field)+
       opt(id("op"),"Compare",[["lte","≤"],["gte","≥"]],node.op)+`<label>Value<input id="${id("value")}" type="number" min="0" max="${node.field==="hour"?23:10000}" value="${+node.value}"></label>${tools}`;
       return `<div class="tree14" draggable="${!!path}" data-path="${path}">${row}</div>`
    }
    test12(){
       const prior=super.test12();if(!this.admin)return prior;
       const tree=this.tree14,d=this.desk,k=this.stage14,stage=d.stages14?.[k]||{},links=d.links14||{};
       const opts=[["observe","Observe · nearby eligible heat"],["review","Review · repeated evidence"],["elevated","Elevated · supported wind"],["significant","Significant · supported PM overlap"],["follow","Follow-up · escalation or gap"],["custom","Custom · saved condition group"]];
       const devices=Array.from({length:this.place.targets||0},(_,i)=>`<label><input type="checkbox" data-target14="${i}" ${stage.devices?.includes(i)?"checked":""}>Device ${i+1}</label>`).join("");
       return prior+panel("Automation Studio 2.0","bell",`<p>Drag to reorder conditions within a group or use the arrows. NOT requires a single child. Missing observations stay unknown.</p>
       <div id="builder14">${this.form14(tree)}</div><div class="tools9">${button("base14",this.base14?"Replace comparison":"Keep comparison")+button("test14","Backtest",true)+button("save14","Save in shadow mode")+button("delete14","Remove saved group")}</div><div id="result14" role="status"></div>
       <small>One saved group per destination. Saving replaces its previous group and disables its custom push stage. Shadow decisions are recorded locally without delivery. Estimated matches per day require 24 usable hours and at least 90% coverage. Gaps over ten minutes break continuity.</small>
       <details><summary>Stage settings · ${esc(stage.mode||"off")}</summary>
       <div class="tools9">${opt("stage14","Stage",opts,k)}${opt("mode14","Mode",[["off","Off"],["shadow","Shadow"],["live","Direct notification"]],stage.mode||"off")}
       <label>Cooldown min<input id="delay14" type="number" min="5" max="1440" value="${stage.cooldown||60}"></label>${devices||"No configured devices"}${button("apply14","Apply stage")}</div>
       <p>Direct stages are additional opt-in notifications on a rising condition. They require selected phone events, explicit recipients and full delivery mode. Quiet hours, snooze and device hours still apply. Simultaneous stages use one message. Existing alerts remain independent.</p></details>
       <details><summary>Companion action preview</summary><div class="tools9">${opt("link14","Open",[["incident","Incident"],["map","Live map"],["replay","Replay"],["contacts","Emergency contacts"]],links.view||"incident")}<strong>Acknowledge</strong>${opt("second14","Third button",[["snooze","Snooze place"],["follow","Follow case"],["case","Snooze case updates"]],links.second||"snooze")}${button("links14","Save actions")}</div><p>Preview only. Actions require a matching journal entry. Case actions are omitted when no case is associated. Configure your Fire Watch dashboard path first.</p></details>
       <details><summary>Recent stage decisions · ${d.trace14?.length||0}</summary>${table(["Time","Stage","Mode","Decision"],(d.trace14||[]).slice().reverse().map(([t,...v])=>[stamp(t),...v.map(esc)]))}</details>`)
    }
    async tests14(){
       const out=this.root.getElementById("result14");
       if(this.data.demo){out.textContent="Requires retained Home Assistant samples";return}
       const finish=this.begin15("result14");
       try{
          const rows=await this._hass.callWS({type:"ha_fire_watch_za/dashboard",action:"compare15",place:this.place.id,item:{trees:[this.base14,this.tree14].filter(Boolean)}});
          finish(table(["Draft","Samples","Matches","Quiet","Unknown","Usable min","Gaps","Matches/day"],rows.map((r,i)=>[i===rows.length-1?"Current":"Kept",r.samples,r.matches,r.quiet,r.unknown,r.minutes,r.gaps,fmt(r.daily,"",1)]))+"<small>Condition changes before cooldown and device policies · No messages sent.</small>"+this.coverage15(rows))
       }catch{finish("Check inputs and available places")}
    }
    async change(el){
       if(el.id?.startsWith("node14_")){
          const [,field,path]=el.id.split("_"),n=this.node14(path);n[field]=field==="value"?el.valueAsNumber:el.value;
          this.show15();if(field==="op"||field==="field")this.render();return
       }
       if(el.id==="stage14"){this.stage14=el.value;this.render();return}
       if(el.id==="place"){this.source14=null;this.h14=null;this.treeDraft14=null}
       return super.change(el)
    }
    move14(path,i){
       const kids=this.node14(path.slice(0,-1)).kids;
       if(i>=0&&i<kids.length)kids.splice(i,0,kids.splice(+path.at(-1),1)[0]);
       this.render()
    }
    viewAction(a,b){
       if(["visit","live","rank9"].includes(a)){this.source14=null;this.h14=null}
       if(a==="slot13"||a==="hour13")this.h14=+b;
       if(!a.endsWith("14"))return super.viewAction(a,b);
       const q=id=>this.root.getElementById(id),send=item=>{
          if(this.data.demo){this.message="Sample only · no changes";this.render();return true}
          this.read("desk",item);return true
       };
       switch(a){
          case "route14":this.click("tab:"+b);return true;
          case "forecast14":this.h14=+b;if(+b<24)this.hour6=+b;break;
          case "toggle14":this.saveLocal({layers14:{...this.saved.layers14,[b]:!this.saved.layers14?.[b]}});break;
          case "flow14":{
             const source=this.snap.contributors[+b],r=source.point;this.source14=this.sourceKey18(r);this.alt11=0;
             this.hour6=Math.max(0,this.forecast.findIndex(h=>h.time===source.at));this.click("tab:0");this.layers[r[3]]=true;this.map.fit(false);break
          }
          case "clearflow14":this.source14=null;break;
          case "level14":this.alt11=+b;break;
          case "hourflow14":this.hour6=+b;break;
          case "timeline14":this.click("visit:"+b);this.click("tab:1");return true;
          case "moment14":{
             this.stop();this.cursor=+b;this.span=this.retention*24;this.selected=null;
             const r=this.files12.filter(c=>!this.only9||c.id===this.replayId9).flatMap(c=>c.passes||[]).find(r=>r[0]===+b);
             if(r)this.map.focus(r[1],r[2],Math.max(9,this.map.z));else this.map.fit(false);
             this.render();this.root.querySelector(".map")?.scrollIntoView({block:"center"});return true
          }
          case "event14":this.auto14=!this.auto14;if(this.playing)this.schedulePlayback();break;
          case "follow14":this.camera14=!this.camera14;break;
          case "four14":this.four14=!this.four14;this.render();q("four14")?.scrollIntoView({block:"center"});return true;
          case "in14":case "out14":this.quads14[+b]?.zoom(a==="in14"?.5:-.5);return true;
          case "json14":{
             const file=this.evidence14(this.investigation13,q("private13")?.checked);
             const url=URL.createObjectURL(new Blob([JSON.stringify(file,null,2)],{type:"application/json"}));const link=document.createElement("a");link.download="fire-watch-evidence.json";link.href=url;link.click();setTimeout(()=>URL.revokeObjectURL(url),10000);return true
          }
          case "base14":this.base14=structuredClone(this.tree14);break;
          case "test14":this.tests14();return true;
          case "save14":return send({op:"tree14",tree:structuredClone(this.tree14)});
          case "delete14":this.treeDraft14=null;return send({op:"tree14",tree:null});
          case "apply14":return send({op:"stage14",stage:this.stage14,mode:q("mode14").value,cooldown:q("delay14").valueAsNumber,devices:[...this.root.querySelectorAll("[data-target14]:checked")].map(e=>+e.dataset.target14)});
          case "links14":return send({op:"links14",view:q("link14").value,second:q("second14").value});
          case "up14":case "down14":this.move14(b,+b.at(-1)+(a==="up14"?-1:1));return true;
          case "remove14":{const parent=this.node14(b.slice(0,-1));if(parent.kids.length>1)parent.kids.splice(+b.at(-1),1);break}
          case "add14":case "group14":this.node14(b||"").kids.push(a==="add14"?this.leaf14:{op:"any",kids:[this.leaf14]});break;
          default:return false
       }
       this.render();return true
    }
    render(){
       super.render();if(!this.data||this.mask11)return;
       const frame=this.root.querySelector(".frame");if(!frame)return;
       frame.classList.add("cc14");frame.dataset.mode14=this.layout14;
       frame.classList.toggle("terrain14",!!this.saved.layers14?.Terrain);
       frame.classList.toggle("focus14",!!this.saved.layers14?.Focus&&!this.past&&this.tab===0);
       frame.classList.toggle("still14",!!this.config.reduced);
       const builder=this.root.getElementById("builder14");
       if(builder){
          builder.ondragstart=e=>{this.drag14=e.target.closest("[data-path]")?.dataset.path};
          builder.ondragover=e=>e.preventDefault();
          builder.ondrop=e=>{e.preventDefault();const dest=e.target.closest("[data-path]")?.dataset.path,from=this.drag14;this.drag14=null;if(from&&dest&&dest.slice(0,-1)===from.slice(0,-1))this.move14(from,+dest.at(-1))}
       }
       if(this.past&&this.four14)this.quad14();else this.quads14=null
    }
 }
}
