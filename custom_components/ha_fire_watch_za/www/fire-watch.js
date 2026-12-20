import { command12 } from "./command12.js";
import { daily21 } from "./daily21.js";
import { readiness } from "./readiness.js";
import { airReview } from "./air20.js";
import { command13 } from "./command13.js";
import { command11 } from "./command11.js";
import { command10 } from "./command10.js";
import { command9 } from "./command9.js";
import { situationDesk } from "./command8.js";
import { missionDesk } from "./mission.js";
import { observatoryDesk } from "./observatory.js";
import { studioDesk } from "./studio.js";
import { reviewDesk } from "./review.js";
import { commandCentre } from "./command.js";
import { horizon } from "./horizon.js";
import { consoleViews } from "./desk.js";
import { views } from "./views.js";
import { outlines } from "./outline.js";
import { localize } from "./locale.js";
import { styles } from "./style.js";
import { Atlas, polar, tone } from "./map.js";
const paths = {
  map: "M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16",
  clock: "M12 3a9 9 0 1 0 .01 0M12 7v5l4 2",
  wind: "M3 8h9a3 3 0 1 0-3-3M2 12h17a2.5 2.5 0 1 0-2.5-2.5M4 16h10a3 3 0 1 1-3 3",
  air: "M3 9h5a4 4 0 0 1 8-1 4 4 0 1 1 1 8H7M5 12h7M3 19h10",
  bell: "M5 17h14l-2-3V9a5 5 0 0 0-10 0v5zM10 20q2 2 4 0M12 3v1",
  health: "M2 12h5l3-8 4 16 3-8h5",
  help: "M12 3a9 9 0 1 0 .01 0M12 8v8M8 12h8",
  pin: "M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13ZM12 6a3 3 0 1 0 .01 0",
  layers: "M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5",
  plus: "M5 12h14M12 5v14",
  minus: "M5 12h14",
  gps: "M12 5a7 7 0 1 1-.01 0M12 2v5M2 12h5M17 12h5M12 17v5M12 11v2",
  play: "M7 4l13 8-13 8z",
  pause: "M8 5v14M16 5v14",
  prev: "M18 5 9 12l9 7zM5 5v14",
  next: "M6 5l9 7-9 7zM19 5v14",
  close: "M6 6l12 12M18 6 6 18",
  radar: "M20 12a8 8 0 1 1-8-8M12 8a4 4 0 1 0 4 4M12 12 21 3",
  refresh: "M20 10a8 8 0 1 0-1 7M20 4v6h-6",
  sun: "M12 7a5 5 0 1 1-.01 0M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1 1M18 18l1 1M5 19l1-1M18 6l1-1",
};
const ico = (name, size = 17) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${name === "play" ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[name]}"/></svg>`;
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
const date = (t) => new Date((t + 7200) * 1000).toISOString();
const tm = (t) => date(t).slice(11, 16),
  day = (t) =>
    new Date((t + 7200) * 1000).toLocaleDateString("en-ZA", {
      timeZone: "UTC",
      day: "numeric",
      month: "short",
    });
const stamp = (t) => (t ? day(t) + " · " + tm(t) : "Unknown");
const direction = (n) =>
  n == null
    ? "—"
    : "N NNE NE ENE E ESE SE SSE S SSW SW WSW W WNW NW NNW".split(" ")[Math.round(n / 22.5) % 16];
const fmt = (n, unit = "", digits = 0) => (n == null ? "—" : Number(n).toFixed(digits) + unit);
const btn = (key, img, title, cls = "", word = "") =>
  `<button type="button" data-do="${key}" class="${cls}" title="${esc(title)}" aria-label="${esc(title)}">${img ? ico(img) : ""}${word}</button>`;
const link = (url, name) =>
  `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${name} ↗</a>`;
const title = (name, img, end = "") => `<div class="title"><h2>${ico(img, 19)}${name}</h2>${end}</div>`;
const features = {
  footprints:"Approximate pixel footprints",age:"Shade by age",frp:"Scale by FRP",repeat:"Repeated cells",
  N20: "VIIRS · NOAA-20",
  N21: "VIIRS · NOAA-21",
  MODIS: "MODIS",
  radius: "Monitoring radius",
  places: "Saved locations",
  wind: "Wind at location",
  sector: "Estimated smoke direction",
  streets: "Street map · online",
  danger: "GWIS danger · online",
};
const defaults = {
  footprints:false,age:false,frp:false,repeat:false,
  N20: true,
  N21: true,
  MODIS: true,
  radius: true,
  places: true,
  wind: true,
  sector: true,
  streets: false,
  danger: false,
};
const tabs = [
  ["Monitor", "map"],
  ["History", "clock"],
  ["Weather", "wind"],
  ["Alerts", "bell"],
  ["Sources", "health"],
  ["Help", "help"],
  ["Places","pin"],["Activity","radar"],["Smoke","air"],["Fire danger","sun"],["Provinces","map"],["Drill","play"],["Air quality","air"],["Analytics","radar"],
];
const names = {
  "strong_support": "Wind and local particles support possible exposure", "conflicting_levels": "Conflicting wind evidence", "several_sources": "Several heat observations align with forecast wind", "lead_change": "Leading aligned observation changed", "later_window": "Forecast alignment moved later", "added_window": "New forecast alignment for tracked heat", "withdrawn_window": "Forecast alignment withdrawn for tracked heat", "low_mixing": "Three hours of low forecast ventilation", "wind_shear": "Surface and elevated wind directions diverge", "night_still": "Light winds forecast overnight", "indoor_outdoor": "Indoor and outdoor particle limits reached", "return_night": "Night observation at a recurring heat source", "delayed_pass": "Satellite observation arrived over three hours late", "coverage_drop": "Less than half of the wind outlook available", "storage_watch": "History reached ninety percent of capacity",
  "shallow": "Shallow mixing layer and light wind", "veer": "Forecast wind varies sharply", "ventilation": "Ventilation indicator increased", "later_alignment": "Day two wind alignment possible", "pm_error": "Large outdoor particle forecast difference", "wind_error": "Large station direction forecast difference", "sustained": "Sustained indoor particle elevation", "clearing": "Sustained indoor particle recovery", "room_gap": "Room particle levels differ", "unusual_time": "Recurring heat at an unusual hour",
  ...{"earlier":"Exposure window moved earlier","extended":"Exposure window extended","corroborated":"Multiple satellites observed nearby heat","case_created":"Investigation created","case_updated":"Investigation updated","pm_split":"Indoor and outdoor PM2.5 diverged","purifier_drop":"Indoor PM2.5 declined while purifier ran","source_change":"Recurring source changed","delivery_failed":"Notification service failed","test_due":"Device test overdue","aligned_rise":"Particles rose during wind alignment","rule_match":"Saved notification rule matched"},
  ...{"multilevel":"Multiple wind levels aligned","aloft":"Elevated wind changed","stronger":"Wind alignment strengthened","ended":"Forecast alignment ended","pass_seen":"New satellite pass observed","returned":"Nearby heat reappeared","power_jump":"Higher pixel FRP","buffer":"Heat inside property buffer","multiple":"New heat near multiple places","indoor_rise":"Indoor PM2.5 rising rapidly","coarse":"Outdoor PM10 elevated","dry_period":"Personal dry period reached","degraded":"Monitoring coverage degraded","integrity":"History integrity problem","recovered":"All configured sources recovered"},
  area:"Named area",station_lost:"Station unavailable",alignment:"Local wind alignment",divergence:"Wind disagreement",rising:"Rapid PM2.5 rise",approaching:"Approaching window",
  weather_watch:"Weather thresholds", property:"Property heat",zone:"Zone heat",ack:"Acknowledged",overdue:"Reminder",briefing:"Morning briefing",indoor:"Indoor PM2.5",
  detection: "Heat detection",
  particles: "Regional PM2.5",
  smoke: "Possible smoke",
  stale: "Provider delayed", restored:"Provider restored", delivery:"Phone delivery", response:"Phone action",
  local:"Household PM2.5", shift:"Wind shift", window:"Smoke window", repeat:"Repeated observations", closer:"Closer heat",
};
const ok = (text) => `<span class="pill ok"><i class="dot"></i>${text}</span>`;
const warn = (text) => `<span class="pill">${text}</span>`;
const external = `<div class="links">${link("https://www.weathersa.co.za/forecast/FireIndex", "SAWS fire danger")}${link("https://gwis.jrc.ec.europa.eu/apps/gwis_current_situation/", "GWIS")}${link("https://afis.co.za/", "AFIS")}</div>`;
const pendingReads=new WeakMap();
function shareRead(hass,cmd){
  if(cmd.action!=="read"||!hass.connection)return hass.callWS(cmd);
  let reads=pendingReads.get(hass.connection);
  if(!reads){reads=new Map();pendingReads.set(hass.connection,reads)}
  const id=JSON.stringify(cmd);
  if(!reads.has(id))reads.set(id,hass.callWS(cmd).finally(()=>setTimeout(()=>reads.delete(id),500)));
  return reads.get(id)
}
// Reuse the parsed card stylesheet across redraws and cards in the same document.
const cardSheets20=new WeakMap();
function cardStyle20(root){
  const doc=root.ownerDocument;
  if("adoptedStyleSheets" in root && doc.defaultView?.CSSStyleSheet?.prototype.replaceSync){
    let sheet=cardSheets20.get(doc);
    if(!sheet){sheet=new doc.defaultView.CSSStyleSheet();sheet.replaceSync(styles);cardSheets20.set(doc,sheet)}
    if(!root.adoptedStyleSheets.includes(sheet))root.adoptedStyleSheets=[...root.adoptedStyleSheets,sheet];
    return ""
  }
  return `<style>${styles}</style>`
}
class FireWatchBase extends views({btn,ico,fmt,stamp,direction,day,tm,esc,title,polar,date,names,warn,ok}) {
  constructor() {
    super();
    this.root = this.attachShadow({ mode: "open" });
    this.map = new Atlas(this);
    this.tab = 0;
    this.span = 24;
    this.speed = 1;
    this.limit = 30;
    this.cursor = null;
    this.config = {};this.layout="command";
    this.layers = { ...defaults };
    this.root.addEventListener("click", (e) => {
      const b = e.target.closest("[data-do]");
      if (b) this.click(b.dataset.do);
    });
    this.root.addEventListener("change", (e) => this.change(e.target));
    this.root.addEventListener("input", (e) => {
      if(e.target.id==="directory"){
        const query=e.target.value.trim().toLocaleLowerCase();
        this.root.querySelectorAll(".content .row.list").forEach(row=>row.style.display=row.innerText.toLocaleLowerCase().includes(query)?"":"none")
      }
      if (e.target.id === "scrub") {
        if(!this.past)this.startedScrub=true;
        this.stop();
        if (!this.past) {
          this.cursor = +e.target.value;this.tab=1;this.ensureHistory();
          this.root.querySelector(".forecast-layer")?.remove();this.root.querySelector(".hero6")?.remove();
          this.root.querySelector(".overview")?.remove();
        }
        this.playAt(+e.target.value);
      }
    });
  }
  static getConfigElement() {
    return document.createElement("fire-watch-za-editor");
  }
  static getStubConfig() {
    return { theme: "auto", range: 24 };
  }
  getCardSize() {
    return 13;
  }
  getGridOptions() {
    return { columns: "full", rows: "auto", min_columns: 6 };
  }
  setConfig(cfg) {
    this.drillDown=false;this.config = cfg;this.layout=cfg.layout||"command";this.tab=cfg.widget==="timeline"?1:0;this.cursor=null;this.startRotation();
    this.span = +cfg.range || 24;
    this.layers = { ...defaults, ...cfg.layers };
    this.idPlace = cfg.place;
    this.map.z = null;
    this.render();
  }
  set hass(hass) {
    const changed=this._hass&&hass.connection!==this._hass.connection;
    this._hass = hass;
    // Theme tokens inherit through the shadow root. Update mode without disturbing replay or inputs.
    const dark=hass.themes?.darkMode;
    if(this.lastDarkMode!==dark){
      this.lastDarkMode=dark;
      this.applyAppearance(this.root.querySelector(".frame,.wall17"));
    }
    if(changed&&this.isConnected&&!this.pending){clearTimeout(this.retry);this.read();return}
    if (!this.data && this.isConnected && !this.error) this.read();
  }
  connectedCallback() {
    this.start();this.startRotation();
    this.read();
  }
  disconnectedCallback() {
    this.stop();
    clearInterval(this.timer);
    clearTimeout(this.retry);clearInterval(this.exercise);clearInterval(this.rotation);
    this.map.resize?.disconnect();
  }
  startRotation(){
    clearInterval(this.rotation);
    if(this.config.rotate&&this.isConnected&&!this.config.widget)this.rotation=setInterval(()=>{
      if(this.layout==="wall"&&this.data&&!document.hidden&&!this.drawing&&!this.past&&!this.selected&&!this.root.activeElement&&this.tab!==11){
        const cycle=[0,8,9,12,6];this.click("tab:"+cycle[(cycle.indexOf(this.tab)+1)%cycle.length])
      }
    },45000)
  }
  start() {
    clearInterval(this.timer);
    this.timer = setInterval(() => {
      if (!document.hidden && !this.data?.demo) this.read();
    }, 60000);
  }
  asset(file) {
    return window.fireWatchAssets?.[file] || "/ha_fire_watch_za/" + file;
  }
  fwiURL(legend) {
    const base = "https://maps.effis.emergency.copernicus.eu/gwis?service=WMS&format=image/png&";
    return (
      base +
      (legend
        ? "version=1.3.0&request=GetLegendGraphic&sld_version=1.1.0&layer=ecmwf.fwi&style=default"
        : "version=1.1.1&request=GetMap&layers=ecmwf.fwi&styles=&srs=EPSG:4326&bbox=16,-35,33,-22&width=850&height=650&transparent=true&time=" +
          date(this.data.now+(this.fwiDay||0)*86400).slice(0, 10))
    );
  }
  mapError(src) {
    const m = this.root.querySelector("#maperror");
    if (m) m.textContent = src.includes("effis") ? "GWIS layer unavailable" : "Map detail unavailable";
  }
  async read(action = "read", row, context) {
    if (!this._hass || this.data?.demo) return;
    if(action!=="read"&&!context)context={place:this.data&&this.place.id,revision:this.data?.revision};
    if(this.pending){
      if(action==="read"){this.again=true;return}
      this.actionsWaiting??=[];
      const status=this.root.querySelector(".pending-action");
      if(status)status.textContent=this.isAf?"Wag vir opdatering…":"Action queued…";
      return new Promise(done=>this.actionsWaiting.push({action,row:structuredClone(row),context,done}))
    }
    if(action==="read" && (this.drawing||this.tab===11||this.root.activeElement?.matches("input:not([type=range]),textarea")))return;
    this.pending = true;
    try {
      const wide=this.tab===1||this.tab===7||this.tab===10||this.tab===13||this.tab===3&&!this.openId||this.past;
      const target=wide?this.retention*24:Math.max(24,Math.min(2160,Math.ceil(this.span)));
      const windowHours=action==="read"&&wide&&target>168&&(this.data?.window||0)<168?168:target;
      const cmd = { type: "ha_fire_watch_za/dashboard", action,window:windowHours };
      if (this.data)cmd.place=context?.place??this.place.id;
      if(action==="boundary") cmd.boundary=row;
      else if(typeof row==="object"&&row)cmd.item=row;
      else if (row != null) cmd.row = row;
      else if(action==="read"&&this.data?.window>0&&this.data.window<windowHours&&!this.repairing6){
        cmd.prefix=this.data.rows.length;cmd.revision=this.data.revision
      }
      else if (action === "read" && this.data && (!this.data.window||this.data.window===Math.min(this.retention*24,windowHours))) cmd.revision = this.data.revision;
      if (action === "mute") cmd.revision = context.revision;
      const auth=[this._hass.user?.id,this._hass.user?.is_admin,this.connectionEpoch16];
      const d = {...await shareRead(this._hass,cmd)};
      if(this.config.shared17)return;
      if(auth[0]!==this._hass.user?.id||auth[1]!==this._hass.user?.is_admin||auth[2]!==this.connectionEpoch16){this.again=true;return}
      if(!this._hass.user?.is_admin)d.detectors16={};
      if(d.tail&&this.data?.revision===d.revision&&cmd.prefix===this.data.rows.length)d.rows=this.data.rows.concat(d.tail);
      if(d.delta) d.rows=d.delta.rows.concat(this.data.rows.slice(d.delta.keep)).slice(0,d.size);
      if (!d.rows) d.rows = d.size==null||d.size===this.data.rows.length?this.data.rows:this.data.rows.slice(0,d.size);
      if(d.rows.length<d.size){
        if(this.repairing6)throw Error("Incomplete response");
        this.repairing6=true;this.again=true;d.window=-1
      }else this.repairing6=false;
      for(const frames of Object.values(d.archive||{})){
        let last=[[],[]];
        for(const f of frames){
          if(f.length<12)continue;
          if(f[10]===null)[f[10],f[11]]=last;
          else last=[f[10],f[11]];
        }
      }
      if(d.rows.length>=5000){
        if(this.data?.revision===d.revision&&this.data?.rows?.length===d.rows.length&&this.data.sorted)d.sorted=this.data.sorted;
        else d.sorted=await this.order6(d.rows)
      }
      if(this.config.shared17)return;
      if(auth[0]!==this._hass.user?.id||auth[1]!==this._hass.user?.is_admin||auth[2]!==this.connectionEpoch16){this.again=true;return}
      this.data = d;
      this.disconnected16=false;
      if(windowHours<target&&d.window>=windowHours&&d.days>7)this.again=true;
      this.offline=false;
      if(action==="boundary"||action==="area"){this.drawing=null;this.zoneEdit=null}
      if(!this.linkChecked){
        this.linkChecked=true;
        const id=new URLSearchParams(location.search).get("fwza");
        const record=d.journal?.find(e=>e.id===id);
        if(record&&!this.config.widget){this.initialView=true;this.idPlace=record.place;this.openId=id;this.tab=3;
           const view=new URLSearchParams(location.search).get("fwview");
           if(view==="contacts")this.tab=5;
           if(view==="map"){this.tab=0;this.caseId9=record.case}
           if(view==="replay"){this.tab=1;this.cursor=record.time;this.again=true;this.span=Math.min(24*this.retention,Math.max(24,Math.ceil((d.now-record.time)/3600)+1));this.received=true}}
      }
      if(!this.initialView){this.initialView=true;this.restoreView()}
      clearTimeout(this.retry);this.attempt131=0;this.error = null;
      if (action !== "read")
        this.message = {
          desk:row?.op==="test"?"Test accepted":"Settings updated",saws:"SAWS index status only · no automated warnings",boundary:"Boundary updated",mute: "Muted for 24 hours",
          clear: "Mutes cleared",
          test: "Test sent",
          refresh: "Refresh checked against provider limits",
        }[action]??(this.isAf?"Opgedateer":"Action completed");
    } catch (e) {
      this.stop();
      if(action==="read")this.offline=true;
      this.error =
        action === "read"
          ? e?.code==="unauthorized"?"Access denied · check location permissions":this.data?"Disconnected · displayed data may be stale":e?.code==="not_loaded"||e?.code==="unknown_command"?"Home Assistant is starting · reconnecting…":"Waiting for Home Assistant · retrying…"
          : e.message || "Action unavailable";
      if(action==="read"&&e?.code!=="unauthorized"&&this.isConnected){
         clearTimeout(this.retry);
         const delay=Math.min(30000,2000*2**Math.min(4,this.attempt131||0));
         this.attempt131=(this.attempt131||0)+1;
         this.retry=setTimeout(()=>{if(this.isConnected&&!document.hidden)this.read()},delay)
      }
    } finally {
      this.pending = false;
      const next=this.actionsWaiting?.shift();
      if(next)this.read(next.action,next.row,next.context).then(next.done,next.done);
      else if(this.again){this.again=false;queueMicrotask(()=>this.read())}
    }
    if (!this.playing || this.error) this.render();
    if (!this.error && this.data && !Object.keys(this.data.snap).length && this.isConnected) {
      clearTimeout(this.retry);
      this.retry = setTimeout(() => this.read(), 8000);
    }
  }
  get widget(){return this.drillDown?null:this.config.widget}
  get place() {
    return this.data.places.find((p) => p.id === this.idPlace) || this.data.places[0];
  }
  get snap() {
    return this.data.snap[this.place.id] || { hours: [], mutes: [] };
  }
  get past() {
    return this.cursor != null;
  }
  get end() {
    return this.cursor ?? this.data.now;
  }
  get period() {
    return this.past ? Math.max(3600, (this.span * 3600) / 24) : 86400;
  }
  compute() {
    const to = this.end,
      from = to - this.period;
    const col=this.past&&this.received?7:0;
    if(this.indexRows!==this.data.rows||this.indexCol!==col){
      this.indexRows=this.data.rows;this.indexCol=col;
      this.ordered=this.data.sorted?.[col?1:0]?.length===this.data.rows.length?Array.from(this.data.sorted[col?1:0],i=>this.data.rows[i]):[...this.data.rows].sort((a,b)=>b[col]-a[col]);
    }
    const after=t=>{let l=0,h=this.ordered.length;while(l<h){const m=(l+h)>>1;if(this.ordered[m][col]>t)l=m+1;else h=m}return l};
    this.visible=this.ordered.slice(after(to),after(from)).filter(r=>this.layers[r[3]]&&this.matchesRow(r)&&this.showRow6(r));
    this.repeatCells=new Set();
    if(this.layers.repeat){
      const seen=new Map();
      for(const r of this.visible){
        const id=r[1].toFixed(2)+","+r[2].toFixed(2);
        if(seen.has(id)&&Math.abs(r[0]-seen.get(id))>=1800)this.repeatCells.add(id);
        else if(!seen.has(id))seen.set(id,r[0]);
      }
    }
    const origin=this.place.location,key16=origin.latitude+","+origin.longitude;
    if(key16!==this.origin16){this.origin16=key16;this.dist16=new WeakMap()}
    const distance16=r=>{
       if(!this.dist16.has(r))this.dist16.set(r,polar(origin,r)[0]);
       return this.dist16.get(r)
    };
    this.near = this.visible.filter(
      (r) =>
        Math.abs(r[1] - this.place.location.latitude) < 2 &&
        distance16(r) <= this.place.radius,
    );
  }
  stop() {
    clearInterval(this.playTimer);
    this.playing = false;
  }
  schedulePlayback() {
    clearInterval(this.playTimer);
    // Keep the same overlapping observation windows at every speed.
    this.playTimer = setInterval(() => {
      const next = this.end + this.span * 75;
      if(this.loop && this.end>=this.data.now) {
        this.playAt(this.data.now-this.span*3600+this.span*75);
        return;
      }
      if (next >= this.data.now && !this.loop) this.stop();
      this.playAt(next);
    }, 700 / this.speed);
  }
  playAt(t) {
    this.selected = null;
    this.cursor = Math.min(this.data.now, t);
    this.compute();
    const el = this.root.querySelector("#scrub");
    if (!el) return;
    el.value = this.end;
    this.root.querySelector(".stamp").textContent = stamp(this.end);
    // Keep the pointer target and keyboard focus intact across frame boundaries.
    const play = this.root.querySelector('.switch-time [data-do="play"]');
    if (play && !this.playing) {
      play.innerHTML = ico("play");
      play.title = "Play history";
      play.setAttribute("aria-label", play.title);
    }
    const jump = this.root.getElementById("jump");
    if (jump && this.root.activeElement !== jump) jump.value = date(this.end).slice(0,16);
    this.root.querySelector(".mapstate").innerHTML = this.mapState();
    this.root.querySelector(".legend").style.display = "";
    this.root.querySelector('[data-do="live"]').textContent = "Go live";
    this.root.querySelector(".selected")?.remove();
    this.refreshSide19();
    if(this.sync)this.syncComparison();
    const note=this.root.querySelector(".flow-note");if(note) note.textContent="";
    this.root
      .querySelectorAll(".timeline .bars i")
      .forEach(
        (n, i) =>
          (n.style.opacity =
            (i + 1) / 48 > (this.end - Number(el.min)) / (this.data.now - Number(el.min)) ? ".26" : "1"),
      );
    this.map.draw();
    if(this.isAf)localize(this.root);
  }
  select(row) {
    this.stop();
    this.selected = row;
    this.popup = false;
    this.map.focus(row[1], row[2], this.layers.streets ? 15 : Math.max(10.5, this.map.z || 0));
    if (this.clientWidth < 780) this.map.y += 105 / (256 * 2 ** this.map.z);
    this.render();
    this.root.querySelector(".map")?.scrollIntoView({ block: "nearest" });
  }
  async change(el) {
    if(el.id==="scrub"&&this.startedScrub){this.startedScrub=false;this.render();return}
    if(el.id==="report"){this.reportId=el.value;this.render();return}
    if(el.id==="mode"){this.layout=el.value;this.render();return}
    if(el.dataset.device){this.read("device",{index:+el.dataset.device,mode:el.value});return}
    if(el.id==="ringfile"&&el.files.length){
      try{
        const id=this.place.id,file=el.files[0];
        if(file.size>64000)throw Error();
        const feature=JSON.parse(await file.text()),g=feature.geometry||feature;
        if(this.place.id!==id||g.type!=="Polygon"||g.coordinates.length!==1||JSON.stringify(g.coordinates[0][0])!==JSON.stringify(g.coordinates[0].at(-1)))throw Error();
        this.drawing=g.coordinates[0].slice(0,-1);
        if(this.drawing.length<3||this.drawing.length>64||this.drawing.some(pt=>!Array.isArray(pt)||pt.length!==2||!pt.every(Number.isFinite)))throw Error();
      }catch{ this.drawing=null;this.message="Choose a single closed GeoJSON Polygon with 3–64 vertices"; }
      this.render();return;
    }
    if(["date0","date1","place"].includes(el.id))this.pairMode13=null;
    if(["date0","date1"].includes(el.id)){this[el.id]=el.value;this.render();return}
    if (el.id === "place") {
      this.drawing=null;this.zoneEdit=null;this.idPlace = el.value;this.openId=null;this.reconstruction=null;this.tracked=null;this.reportId=null;this.restoreView();if(!this.data.demo)this.read();
      this.selected = null;
      this.render();
    }
    if (el.id === "speed") {
      this.speed = Number(el.value);
      if (this.playing) this.schedulePlayback();
    }
    if (el.dataset.layer) {
      this.layers[el.dataset.layer] = el.checked;
      this.selected = null;
      this.render();
    }
  }
  click(key) {
    this.message = "";
    const [a, b] = key.split(":");
    if(a==="returnWidget"){
      this.stop();this.drillDown=false;this.tab=this.widget==="timeline"?1:0;
      this.cursor=null;this.selected=null;this.tracked=null;this.reconstruction=null;this.drawing=null;this.render();return
    }
    if(this.widget&&["tab","live","investigate","group","replay"].includes(a))this.drillDown=true;
    if(this.viewAction(a,b)||this.commandClick(a,b))return;
    if(a==="download"){
      const rows=this.data.rows.filter(r=>this.matchesRow(r)&&r[this.past&&this.received?7:0]>=this.data.now-this.span*3600 && this.layers[r[3]] && polar(this.place.location,r)[0]<=this.place.radius);
      const csv=b==="csv";
      const columns=["acquired_utc","latitude","longitude","instrument","confidence","satellite","version","received_utc","frp_mw"];
      const values=rows.map(r=>[new Date(r[0]*1000).toISOString(),r[1],r[2],...r.slice(3,7),new Date(r[7]*1000).toISOString(),r[8]??null]);
      const cell=v=>typeof v==="number"?v:'"'+String(v??"").replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"';
      const data=csv?[columns,...values].map(r=>r.map(cell).join(",")).join("\r\n"):JSON.stringify({
        type:"FeatureCollection",features:values.map(row=>({type:"Feature",geometry:{type:"Point",coordinates:[row[2],row[1]]},properties:Object.fromEntries(columns.map((key,index)=>[key,row[index]]))}))});
      const url=URL.createObjectURL(new Blob([data],{type:csv?"text/csv":"application/geo+json"}));
      const link=document.createElement("a");
      link.href=url;
      link.download="fire-watch-"+(this.data.demo?"demo-":"")+this.span+"h."+b;
      link.click();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
      return;
    }
    if(a==="saws"){this.read("saws");return;}
    if(a==="country"||a==="province"||a==="fwi"){
      this.click("tab:0");
      if(a==="fwi"){this.layers.danger=true;this.fwiDay=+b}
      if(a==="province"){
        const p=this.nationalRows.values[+b],r=p.rings.reduce((a,b)=>a[4].length>b[4].length?a:b);
        this.map.focus((r[2]+r[3])/2,(r[0]+r[1])/2,6);
      }else this.map.fit(true);
      this.render();return;
    }else if(a==="draw"){
      this.drawing=[];this.selected=null;this.map.fit(false);
    }else if(a==="undo"){this.drawing?.pop()}
    else if(a==="cancelDraw"){this.drawing=null;this.zoneEdit=null}
    else if(a==="saveDraw"){if(this.drawing.length>=3)this.saveRing(this.drawing);else {this.message="Select at least three points";this.render()}return}
    else if(a==="removeRing"){if(confirm("Remove this property boundary?"))this.saveRing([]);return}
    else if(a==="importRing"){this.root.querySelector("#ringfile").click();return}
    else if(a==="exportRing"){
      const ring=this.snap.boundary;
      const url=URL.createObjectURL(new Blob([JSON.stringify({type:"Polygon",coordinates:[[...ring,ring[0]]]})],{type:"application/geo+json"}));
      const a=document.createElement("a");a.href=url;a.download="fire-watch-property.geojson";a.click();setTimeout(()=>URL.revokeObjectURL(url),20000);return;
    }else if(a==="full"){
      if(this.matches(":fullscreen"))document.exitFullscreen();
      else if(this.requestFullscreen)this.requestFullscreen().catch(()=>{this.expanded=true;this.render()});
      else{this.expanded=true;this.render()}return;
    }else if(a==="locale"){
      this.lang=this.isAf?"en":"af";
    }else if (a === "visit") {
      this.idPlace=this.data.places[+b].id;this.openId=null;
      this.map.z=null;
      if(!this.data.demo)this.read();this.click("tab:0");
      return;
    } else if (a === "group") {
      const g=this.snap.groups[+b];
      const row=this.data.rows.find(r=>r.slice(0,4).join()===g.point.join());
      if (!row) return;
      this.layers[row[3]]=true;
      this.tab=0; this.cursor=null;
      this.select(row); return;
    } else if (a==="expand") {
      this.expanded=!this.expanded;
    } else if (a==="pass") {
      this.stop();
      if(!this.past){this.tab=1;this.received=false;this.cursor=this.data.now;this.ensureHistory();this.render()}
      const forward=b==="next";
      const col=this.received?7:0;
      const hits=this.ordered.filter(r=>this.matchesRow(r)&&this.layers[r[3]] && r[col]>=this.data.now-this.span*3600 && (forward?r[col]>this.end:r[col]<this.end) && polar(this.place.location,r)[0]<=this.place.radius);
      if(hits.length) this.playAt((forward?hits.at(-1):hits[0])[col]);
      else this.message="No further nearby pass in this range";
    } else if (a==="loop") {
      this.loop=!this.loop;
    } else if (a === "tab") {
      this.stop();
      this.tab = +b;this.tracked=null;this.drawing=null;this.zoneEdit=null;this.reconstruction=null;
      if(this.tab===1||this.tab===7||this.tab===10||this.tab===13||this.tab===3&&!this.openId)this.ensureHistory();
      if(this.tab===11)this.scenario=0;else if(this.lastDrill){queueMicrotask(()=>this.read())}this.lastDrill=this.tab===11;
      this.expanded=false;
      this.popup = false;
      this.selected = null;
      if (this.tab === 1) this.cursor ??= this.data.now;
      else this.cursor = null;
    } else if (a === "span") {
      this.stop();
      this.span = Number(b);this.tab=1;this.ensureHistory();
      this.cursor = Math.max(this.end, this.data.now - this.span * 3600);
      this.selected = null;
    } else if (a === "layers") this.popup = !this.popup;
    else if (a === "close") this.selected = null;
    else if (a === "plus" || a === "minus") {
      this.map.zoom(a === "plus" ? 1 : -1);
      return;
    } else if (a === "fit" || a === "national") {
      this.selected = null;
      this.map.fit(a === "national");
    } else if (a === "select") {
      this.select(this.near[+b]);
      return;
    } else if (a === "more") this.limit += 50;
    else if (a === "live") {
      if (this.matches(":fullscreen")) document.exitFullscreen().catch(() => {});
      this.stop();
      this.cursor = null;
      this.tab = 0;this.reconstruction=null;this.tracked=null;this.received=false;
      this.selected = null;
    } else if (a === "prev" || a === "next") {
      this.stop();
      if(!this.past){this.tab=1;this.ensureHistory()}
      this.cursor = Math.max(
        this.data.now - this.span * 3600,
        Math.min(this.data.now, this.end + (a === "prev" ? -1 : 1) * this.span * 75),
      );
      this.selected = null;
    } else if (a === "play") {
      if(!this.past){this.tab=1;this.ensureHistory()}
      if (this.playing) this.stop();
      else {
        this.playing = true;
        this.selected = null;
        this.popup = false;
        if (this.end >= this.data.now) this.cursor = this.data.now - this.span * 3600 + this.span * 75;
        this.schedulePlayback();
      }
    } else if (["mute", "test", "clear", "refresh"].includes(a)) {
      if (this.data.demo) this.message = "Sample mode · no changes or messages sent";
      else {
        const index = this.selected ? this.data.rows.indexOf(this.selected) : undefined;
        this.read(a, index);
        this.selected = null;
        return;
      }
    } else if (a === "alertrow") {
      this.tab = 0;
      this.select(
        this.data.rows.find((r) => r.slice(0, 4).join() === (this.snap.decision_smoke||this.snap.smoke).row.slice(0, 4).join()) ||
          (this.snap.decision_smoke||this.snap.smoke).row,
      );
      return;
    }
    this.render();
  }

  get admin(){return !!this._hass?.user?.is_admin||this.data.demo}
  get entries(){return (this.data.journal||[]).filter(e=>e.place===this.place.id)}
  get key(){return "fwza-"+this.place.id}
  saveView(m){
    try{localStorage.setItem(this.key+"-view",JSON.stringify([m.x,m.y,m.z]))}catch{}
  }
  restoreView(){
    this.map.z=null;
    if(!this.config.remember||this.data.demo)return;
    try{
      const [x,y,z]=JSON.parse(localStorage.getItem(this.key+"-view"));
      if([x,y,z].every(Number.isFinite)&&z>=4&&z<=18)Object.assign(this.map,{x,y,z})
    }catch{}
  }
  ensureHistory(){
    if(this.data.window<this.retention*24 && !this.data.demo)queueMicrotask(()=>this.read())
  }
  commandClick(a,b){
    if(a==="basis"){
      this.stop();this.received=b==="1";this.selected=null;
      if(this.reconstruction)this.cursor=this.replayTime(this.reconstruction);
    }else if(a==="investigate"){
      if(!this.past&&this.tab!==3)this.only="all";this.tab=3;this.openId=b;this.cursor=null;this.stop();
    }else if(a==="replay"){
      const event=this.entries.find(e=>e.id===b);if(!event)return true;
      this.stop();this.tab=1;this.received=true;this.reconstruction=event;
      this.cursor=this.replayTime(event);
      this.span=this.retention*24;this.ensureHistory();this.selected=null;
      const r=this.eventPoint(event);
      if(r){this.map.focus(r[1],r[2],10.5);this.layers[r[3]]=true}
    }else if(["bookmark","ack","snooze"].includes(a)){
      if(!this.data.demo){this.read(a,{id:b});return true}
      const e=this.entries.find(e=>e.id===b);
      if(a==="bookmark")e.star=!e.star;else e.status=a;
    }else if(a==="filter"){this.only=b}
    else if(a==="addZone"){
      const q=id=>this.root.getElementById(id);
      const name=q("zoneName").value.trim(),margin=+q("margin").value;
      if(!name||margin<0||margin>10||!Number.isFinite(margin)){this.message="Check name and buffer"}
      else{
        this.zoneEdit={name,margin,color:q("colour").value,alert:q("zoneAlert").checked};
        this.drawing=[];this.selected=null;this.map.fit(false);
      }
    }else if(a==="removeArea"){
      const area=this.snap.areas[+b];
      if(!confirm((this.isAf?"Verwyder":"Remove")+" "+area.name+"?"))return true;
      if(this.data.demo)this.snap.areas.splice(+b,1);
      else {this.read("remove_area",{name:area.name});return true}
    }else if(a==="hotspot"){
      const name=this.root.getElementById("hot"+b).value.trim();
      if(!name)this.message="Enter a name";
      else if(this.data.demo)this.message="Sample mode · no changes or messages sent";
      else{this.read("hotspot",{name,hours:+this.root.getElementById("life"+b).value,point:this.snap.hotspots[+b].point});return true}
    }else if(a==="scenario"){this.scenario=+b}
    else if(a==="scale"){this.compareScale=Math.min(8,Math.max(1,(this.compareScale||1)*(+b)))}
    else if(a==="compareExport"){
      const url=URL.createObjectURL(new Blob([JSON.stringify(this.comparisonData)],{type:"application/json"}));
      const link=document.createElement("a");link.href=url;link.download="fire-watch-comparison.json";link.click();setTimeout(()=>URL.revokeObjectURL(url),30000);return true
    }else return false;
    this.render();return true
  }
  eventPoint(e){
    const v=e.evidence;
    return Object.keys(e.events).some(k=>["smoke","shift","window","approaching"].includes(k))
      ? v.smoke?.row||v.point : v.point||v.smoke?.row;
  }
  replayTime(e){
    const r=this.eventPoint(e);
    return Math.max(this.data.now-this.retention*86400,Math.min(this.data.now,r?.[this.received?7:0]??e.time))
  }
  briefing(){
    const s=this.snap;
    this.visits??={};
    if(this.visits[this.key]==null){
      let last=0;
      try{last=this.data.demo?this.data.now-3600:Number(localStorage.getItem(this.key+"-seen"))||0}catch{}
      this.visits[this.key]=last;
    }
    try{if(!this.data.demo)localStorage.setItem(this.key+"-seen",String(this.data.now))}catch{}
    const since=this.visits[this.key],items=this.entries.filter(e=>e.time>since),latest=items[0];
    const label=latest?names[Object.keys(latest.events)[0]]||"Alert decision":"No new decisions";
    return `<section class="brief">
      <div class="row"><span class="beacon">${ico("radar",22)}</span><div><div class="caps">${since?"Since last visit":"Recent activity"} · ${items.length}</div>
      <b>${label}</b> <small>${latest?stamp(latest.time):""}</small></div></div>
      <div class="horizon"><span class="caps">Wind alignment · 24h</span>
        <div>${Array.from({length:24},(_,i)=>{
          const t=this.data.now-this.data.now%3600+i*3600,h=s.hours.find(x=>x.time===t);
          return `<i title="${tm(t)} · ${fmt(h?.wind," km/h")}" class="${h?.direction==null||h.wind==null?"gap":s.matching_hours?.includes(t)?"potential":"plain"}"></i>`
        }).join("")}</div>
      </div>
      ${btn(latest?"investigate:"+latest.id:"tab:3","bell","Review alerts","ghost","Review alerts")}
    </section>`
  }
  evidencePanel(e){
    if(!e)return "";
    const v=e.evidence,r=this.eventPoint(e);
    return `<section class="card pad evidence">${title("Decision record","clock",warn(e.status))}
      <div class="caps">${stamp(e.time)} SAST</div>
      ${Object.entries(e.events).map(([k,val])=>`<div class="divider"><b>${names[k]}</b><p>${esc(val)}</p></div>`).join("")}
      ${e.digest?.length?`<p>${esc(e.digest.join(" · "))}</p>`:""}
      ${v.suppressed?.length?`<p>Cooldown · ${v.suppressed.map(k=>names[k]).join(", ")}</p>`:""}
      ${r?`<div class="pair divider"><div><small>Observed</small><strong>${stamp(r[0])}</strong></div><div><small>Received</small><strong>${stamp(r[7])}</strong></div></div><p>${esc(r[3])} · ${fmt((r[7]-r[0])/60," min")} · ${esc(r[4])}</p>`:""}
      <p>Forecast wind · ${direction(v.direction)} ${fmt(v.wind," km/h")} · Outdoor ${fmt(v.local," µg/m³")} · Indoor ${fmt(v.indoor," µg/m³")}</p>
      <p>Station · ${fmt(v.station?.wind?.[1]," km/h")} ${direction(v.station?.direction?.[1])} · ${esc(v.support||"—")}</p>
      ${v.failed?.length||v.missing_fields?.length?warn("Incomplete")+" "+esc([...v.failed,...v.missing_fields].join(", ")):""}
      <details><summary>Rules and forecast at decision time</summary>
        ${Object.entries(v.rules).map(([k,val])=>`<div class="row list"><small>${esc(this.ruleName(k))}</small><b>${esc(val)}</b></div>`).join("")}
        ${v.forecast.map(h=>`<p>${tm(h.time)} · ${direction(h.direction)} ${fmt(h.wind," km/h")} · ${fmt(h.pm," µg/m³")}</p>`).join("")}
      </details>
      ${e.attempts.map(([i,ok])=>`<p>Device ${i} · ${ok?"Accepted":"Failed"}</p>`).join("")}
      <div class="toolbar divider">
        ${this.past?btn("investigate:"+e.id,"bell","Review alerts","ghost","Alerts"):btn("replay:"+e.id,"play","Replay event","primary","Replay event")}
        ${this.admin?btn("bookmark:"+e.id,null,"Bookmark","ghost",e.star?"★ Saved":"☆ Bookmark"):""}
        ${this.admin&&!this.past?btn("ack:"+e.id,null,"Acknowledge","ghost","Acknowledge")+btn("snooze:"+e.id,null,"Snooze place","ghost","Snooze place"):""}
      </div></section>`
  }
  ruleName(k){
    return ({threshold:"Regional PM2.5",local_threshold:"Outdoor PM2.5",indoor_limit:"Indoor PM2.5",require_local:"Require local PM2.5",require_pm:"Require regional PM2.5",hot:"Heat",dry:"Humidity",gust_limit:"Gust",inner:"Inner ring",outer:"Outer ring",cooldown:"Cooldown",radius:"Radius",low:"Low confidence",start:"Quiet start",end:"Quiet end"})[k]||k
  }
  inbox(){
    const list=this.entries.filter(e=>this.only==="star"?e.star:this.only==="open"?!["ack","snooze"].includes(e.status):true);
    const selected=list.find(e=>e.id===this.openId)||list[0];
    return `<div class="grid inbox"><section class="card pad">${title("Notification centre","bell")}
      <div class="switch">${["All","Open","Bookmarks"].map((name,i)=>{const key=["all","open","star"][i];return btn("filter:"+key,null,name,(this.only||"all")===key?"active":"",name)}).join("")}</div>
      <div class="scroll">${list.map(e=>`<button class="decision ${e===selected?"chosen":""}" data-do="investigate:${e.id}"><div><b>${e.star?"★ ":""}${Object.keys(e.events).map(k=>names[k]).join(" · ")||"Alert decision"}</b><small>${stamp(e.time)}</small></div><small>${esc(e.status)}</small></button>`).join("")||"<p>No decisions in this view.</p>"}</div>
    </section>${this.evidencePanel(selected)}</div>`
  }
  station(){
    const s=this.snap;
    const fields=[["wind","Wind"," km/h"],["direction","Wind from","°"],["gust","Gust"," km/h"],["temperature","Temperature"," °C"],["humidity","Humidity","%"],["rain","Rain rate"," mm/h"]];
    return `<section class="card pad station">${title("Station & forecast","wind")}
    <div class="row"><span>Wind evidence</span>${warn(s.support||"incomplete")}</div>
    <p>Wind agreement cannot verify smoke. Local readings expire after 30 minutes. Forecasts remain separate.</p>
    <div class="matrix divider"><b></b><small>Measured</small><small>Forecast</small>
    ${fields.map(([k,n,u])=>`<span>${n}</span><b title="${stamp(s.station?.[k]?.[0])}">${fmt(s.station?.[k]?.[1],u,1)}</b><b>${fmt(k==="rain"?null:s[k],u,1)}</b>`).join("")}</div>
    <div class="divider">Outdoor · ${s.trend||"—"} &nbsp; Indoor · ${s.indoor_trend||"—"}</div>
    <p>Local wind alignment · ${s.observed_alignment==null?"Unknown":s.observed_alignment?"Possible":"No match"}</p></section>`
  }
  satellite(){
    return `<section class="card pad">${title("Satellite timeline","radar")}
      <p>Latest local heat · observation / receipt / delay. Poll times do not establish satellite coverage.</p>
      ${["N20","N21","MODIS"].map(k=>{
        const r=this.snap.satellites?.[k],h=this.data.health[k];
        return `<div class="divider"><b>${features[k]}</b><p>${r?stamp(r[0])+" / "+stamp(r[7])+" / "+fmt((r[7]-r[0])/60," min"):"No recent reading"}</p><p>Last successful check · ${stamp(h?.ok)} · Next check · ${stamp(h?.due)}</p></div>`
      }).join("")}
      <p class="divider">${link("https://firms.modaps.eosdis.nasa.gov/map/","NASA FIRMS")} · Satellite overpass opportunities require external orbit data.</p>
      <p>Meteosat · experimental · disabled</p>
      </section>`
  }


  zoneTools(){
    const areas=this.snap.areas||[];
    return `<section class="card pad">${title("Named areas","pin",warn(areas.length+" / 8"))}
      ${areas.map((a,i)=>`<div class="row list"><div><b><span translate="no">${esc(a.name)}</span></b><p>${a.margin} km · ${a.alert?"Alerts":"Display only"} · ${fmt(a.count)} observations</p></div>${this.admin?btn("removeArea:"+i,"close","Remove"):""}</div>`).join("")}
      ${this.admin?`<details><summary>Draw a named area</summary>
      <p>Using the same name replaces its boundary. The buffer is limited to your monitoring radius.</p>
      <label>Name<input id="zoneName" maxlength="32"></label>
      <label>Buffer (km)<input id="margin" type="number" value="0" min="0" max="10" step="0.1"></label>
      <label>Colour<select id="colour">${["blue","purple","amber","green"].map(c=>`<option value="${c}">${c}</option>`).join("")}</select></label>
      <label>Enable area trigger<input type="checkbox" checked id="zoneAlert"></label>
      ${btn("addZone","pin","Draw area","primary","Draw area")}</details>`:""}
    </section>`
  }
  hotspots(){
    const history=Object.entries(this.data.summary?.[this.place.id]||{}).sort(([a],[b])=>+a-+b);
    return `<section class="card pad">${title("Recurring hotspots","radar")}
    <p>Three or more local dates in one 0.01° grid cell. Origin unknown. Muting skips ordinary repeats in this cell. High confidence or a new peak FRP bypasses this mute.</p>
    ${(this.snap.hotspots||[]).map((h,i)=>`<div class="divider"><b>${h.days} days · ${h.point[1].toFixed(3)}, ${h.point[2].toFixed(3)}</b>
      ${this.admin?`<div class="toolbar"><label>Name <input maxlength="32" id="hot${i}"></label><select id="life${i}" aria-label="Mute duration"><option value="1">1 h</option><option value="6">6 h</option><option value="24">24 h</option></select>${btn("hotspot:"+i,"clock","Mute area","ghost","Mute area")}</div>`:""}</div>`).join("")||"<p>No repeated cells in retained history.</p>"}
    ${(this.snap.mutes||[]).map(m=>`<p>${esc(m[3]||"Muted")} · ${stamp(m[2])}</p>`).join("")}
    ${history.length?`<details><summary>Daily observations · up to 90 days</summary><p>Partial counts. Missing dates have no stored observations.</p>${history.reverse().map(([d,c])=>`<p>${day(+d*86400)} · ${c}</p>`).join("")}</details>`:""}</section>`
  }
  drill(){
    const examples=[
      ["Nearby heat","Satellite heat detection","8.4 km NW · VIIRS · 14:05","Fire unconfirmed."],
      ["Property","Heat inside boundary","0.0 km · VIIRS · 14:10","Verify the observation with local authorities."],
      ["Wind shift","Possible smoke","NW · 24 km/h · 16:00 – 18:00","Exposure unverified."],
      ["Particles","Outdoor PM2.5","42 µg/m³ · +12 µg/m³","Source unknown."],
      ["Fire weather","Personal weather watch","37 °C · 17% · 65 km/h","Check official warnings."],
      ["Outage","Coverage incomplete","N20 · N21 · MODIS","Missing data cannot establish an all-clear."],
    ];
    const index=this.scenario||0,d=examples[index];
    return `<section class="card pad drill">${title("Preparedness drill","play",warn("Simulation"))}
      <p>Fictional examples only. No messages, events or changes to live monitoring.</p>
      <div class="toolbar divider">${btn("sequence","play","Run sequence","ghost","Run sequence")}${examples.map(([n],i)=>btn("scenario:"+i,null,n,index===i?"primary":"ghost",n)).join("")}</div>
      <article aria-live="polite"><div class="caps">Simulation · Fire Watch ZA</div>
      <div class="big">${d[1]}</div><h2>${d[2]}</h2><p>${d[3]}</p></article>
      ${btn("tab:0","map","Exit simulation","ghost","Exit simulation")}
    </section>`
  }
  compareDays(){
    const options=Array.from({length:this.retention+1},(_,i)=>date(this.data.now-86400*i).slice(0,10));
    const loc=this.place.location;
    const data=[0,1].map(i=>{
      const col=this.col8(i);
      const selected=options.includes(this["date"+i])?this["date"+i]:options[i];
      const samples=(this.data.archive?.[this.place.id]||[]).filter(h=>date(h[0]).startsWith(selected));
      const bins=Array.from({length:24},(_,hour)=>{
        const h=samples.find(h=>+tm(h[0]).slice(0,2)===hour);
        return {hour,count:0,peakMW:null,wind:h?.[1]??null,direction:h?.[2]??null,regional:h?.[3]??null,outdoor:h?.[4]??null,indoor:h?.[5]??null,missing:!h}
      });
      const points=[],start=Date.parse(selected+"T00:00:00+02:00")/1000;
      for(const r of this.data.rows){
        if(!(r[col]>=start&&r[col]<start+86400))continue;
        if(this.scope13?.[i]&&!this.scope13[i].has(r.slice(0,4).join()))continue;
        if(!this.layers[r[3]]||polar(loc,r)[0]>this.place.radius)continue;
        const bin=bins[Math.floor((r[col]-start)/3600)];
        bin.count++;if(r[8]!=null)bin.peakMW=Math.max(bin.peakMW??0,r[8]);
        points.push(r)
      }
      return {selected,bins,points}
    });
    this.comparePoints=data.map(x=>x.points);this.comparisonData=data.map(({selected,bins},index)=>({date:selected,time:this.col8(index)?"received":"observed",bins}));
    const max=Math.max(1,...data.flatMap(x=>x.bins.map(b=>b.count)));
    const scale=this.compareScale||1;
    return `<section class="card pad">${title("Compare dates","clock",btn("compareExport",null,"Export comparison","ghost","JSON"))}
    <div class="toolbar"><small>Linked maps · ${scale}×</small><div>${btn("scale:0.5","minus","Zoom out")}${btn("scale:2","plus","Zoom in")}</div></div>
    <div class="grid">${data.map(({selected,bins,points},i)=>{
      const peak=k=>{const a=bins.map(b=>b[k]).filter(v=>v!=null);return a.length?Math.max(...a):null};
      return `<div class="estate"><select aria-label="Comparison date ${i+1}" id="date${i}">${options.map(v=>`<option ${selected===v?"selected":""}>${v}</option>`).join("")}</select>
        <div class="mini"><canvas aria-label="Comparison map"></canvas></div>
        <strong>${points.length} observations · ${fmt(peak("peakMW")," MW",1)}</strong>
        <div class="bars">${bins.map(({hour,count,missing})=>`<i title="${hour}:00 · ${count}" class="${missing&&!count?"gap":""}" style="height:${count?100*count/max:missing?100:1}%"></i>`).join("")}</div>
        <p>Wind · ${fmt(peak("wind")," km/h")} · Outdoor · ${fmt(peak("outdoor")," µg/m³",1)} · Indoor · ${fmt(peak("indoor")," µg/m³",1)}</p>
        <details><summary>Hourly conditions</summary>${bins.map(b=>`<p>${b.hour}:00 · ${b.count} · ${direction(b.direction)} ${fmt(b.wind," km/h")} · ${fmt(b.regional," µg/m³",1)}</p>`).join("")}</details></div>`
    }).join("")}</div><p>Shared scale · peaks · stripes indicate missing hourly samples. Counts can be incomplete. Mapzen · geoBoundaries · NASA FIRMS</p></section>`
  }
  syncComparison(){
    const local=(this.end+7200)%86400,col=this.received?7:0;
    this.comparisonMaps?.forEach((atlas,i)=>{
      atlas.card.visible=this.comparePoints[i].filter(r=>(r[col]+7200)%86400<=local);
      atlas.draw();
    })
  }
  attachComparison(){
    const self=this;
    this.comparisonMaps=Array.from(this.root.querySelectorAll(".mini canvas")).map((el,i)=>{
      const view={asset:f=>self.asset(f),mapError:()=>{},config:{comparison:true},layers:{radius:true},place:self.place,snap:self.snap,
        past:true,data:self.data,select:()=>{},visible:this.comparePoints[i]};
      const atlas=new Atlas(view);
      atlas.el=el;
      atlas.focus(view.place.location.latitude,view.place.location.longitude,Math.log2(180*40075*Math.cos(view.place.location.latitude*Math.PI/180)/(view.place.radius*2.6*256)*(this.compareScale||1)));
      atlas.draw();return atlas;
    });if(this.sync)this.syncComparison()
  }
  timeButtons() {
    return (
      btn("prev", "prev", "Previous interval") +
      btn(
        "play",
        this.playing ? "pause" : "play",
        this.playing ? "Pause playback" : "Play history",
        "primary round",
      ) +
      btn("next", "next", "Next interval")
    );
  }
  timeline() {
    const col=this.received&&this.past?7:0,min = this.data.now - 3600 * this.span,
      bins = Array(48).fill(0);
    for (const r of this.ordered) {
      if(r[col]<min)break;
      if (r[col]<=this.data.now && this.layers[r[3]] && this.matchesRow(r)){
        if(!this.dist16.has(r))this.dist16.set(r,polar(this.place.location,r)[0]);
        if(this.dist16.get(r)<=this.place.radius)bins[Math.min(47, Math.floor((r[col]-min)/(75*this.span)))]++
      }
    }
    const max = Math.max(...bins, 1);
    return `<section class="card timeline">${title("Detection playback", "clock", `<div class="switch">${[1,3,6,12,24,48,72,168,336,720,1440,2160].filter(n=>n<=this.retention*24).map((n) => btn("span:" + n, null, n + " hours", this.span === n ? "active" : "", n >= 168 ? n/24+"d" : n + "h")).join("")}</div>`)}
   ${this.past?this.historyTools()+`<div class="toolbar replay-basis"><span class="caps">Time basis</span><div class="switch">${btn("basis:0",null,"Satellite time",!this.received?"active":"","Observed")}${btn("basis:1",null,"First local receipt",this.received?"active":"","Received")}</div></div>`:""}<div class="chart"><div class="bars">${bins.map((v, i) => `<i title="${v} observations" style="height:${v ? Math.max(12, (100 * v) / max) : 4}%;opacity:${(i + 1) / 48 > (this.end - min) / (this.span * 3600) ? 0.26 : 1}"></i>`).join("")}</div><input type="range" id="scrub" aria-label="Historical observations in SAST" min="${min}" max="${this.data.now}" step="1" value="${this.end}"></div>
   <div class="ticks">${[0, 1, 2, 3, 4].map((n) => `<span>${n === 4 ? "Now" : (this.span > 24 ? day : tm)(min + 900 * n * this.span)}</span>`).join("")}</div>
   <div class="toolbar transport"><div class="row switch-time">${this.timeButtons()}</div><select aria-label="Playback speed" id="speed">${[1, 2, 4, 8, 16, 32, 64].map((n) => `<option value="${n}" ${n === this.speed ? "selected" : ""}>${n}×</option>`).join("")}</select><strong class="stamp">${stamp(this.end)}</strong>${btn("live", null, "Return to live", "blue", this.past ? "Go live" : "Live")}${btn("full","close","Exit fullscreen","leave-full")}</div><div class="passbar">${btn("pass:prev","prev","Previous nearby pass","","Earlier pass")}${btn("pass:next","next","Next nearby pass","","Later pass")}${btn("loop","refresh","Loop playback",this.loop?"accent":"",this.loop?"Loop on":"Loop")}${this.past?btn("download:csv",null,"Export nearby observations to CSV","","CSV")+btn("download:geojson",null,"Export nearby observations to GeoJSON","","GeoJSON"):""}</div></section>`;
  }
  mapState() {
    return this.past
      ? warn("Replay · " + this.period / 3600 + "h window")
      : `<span class="micro" style="padding:7px">24h · ${this.near.length} nearby</span>`;
  }
  mapView() {
    const row = this.selected,
      admin = this._hass?.user?.is_admin || this.data.demo;
    let details = "";
    if (row) {
      const at = (loc) => {
        const [km, b] = polar(loc, row);
        return fmt(km, " km", 1) + " " + direction(b);
      };
      details = `<div class="selected"><div class="row"><b>Satellite heat detection</b>${btn("close", "close", "Close details")}</div><p>${stamp(row[0])} SAST · ${esc(row[5])} · ${esc(row[6])}<br>Received ${stamp(row[7])} · FRP ${fmt(row[8]," MW",1)}<br>Confidence · ${esc(row[4])} · ${row[3] === "MODIS" ? "1 km" : "375 m"} pixel<br>${at(this.place.location)} from ${esc(this.place.name)}<br>${at(this.data.home)} from HA Home<br>${row[1].toFixed(4)}, ${row[2].toFixed(4)}</p>
    <div style="margin:10px 0">${link("https://www.google.com/maps/@?api=1&map_action=map&center=" + row[1] + "," + row[2] + "&zoom=16&basemap=satellite", "Satellite close-up")}</div><small>Unconfirmed · map imagery may predate detection. ${row[9]&&row[10]?fmt(row[9],"",2)+" × "+fmt(row[10]," km",2)+" · Approximate pixel only.":""}</small>${admin && !this.past ? btn("mute", "bell", "Mute nearby heat and smoke for 24 hours", "", "Mute 1 km area for 24h") : ""}</div>`;
    }
    return `<div class="map"><canvas tabindex="0" aria-label="Observation map. Use arrow keys to pan, plus and minus to zoom. Nearby observations listed separately."></canvas><svg aria-hidden="true" class="flow"></svg>
    <div class="flow-note">${!this.past && this.layers.sector && this.snap.wind>=5 ? "Amber · estimated direction only" : ""}</div>
    <div class="float"><div class="glass">${btn("fit", "gps", "Fit monitoring radius", "", "Local")}${btn("national", "map", "South Africa", "", "ZA")}</div><div class="glass mapstate">${this.mapState()}</div><div class="glass">${btn("layers", "layers", "Map layers", this.popup ? "active" : "", '<span class="hide-sm">Layers</span>')}</div></div>
    ${
      this.popup
        ? `<div class="pop"><b>Map layers</b>${Object.entries(features)
            .map(
              ([k, v]) =>
                `<label><input type="checkbox" data-layer="${k}" ${this.layers[k] ? "checked" : ""} ${(this.past && ["sector", "danger"].includes(k)) || (this.data.demo && ["danger", "streets"].includes(k)) ? "disabled" : ""}>${v}</label>`,
            )
            .join(
              "",
            )}<small>Dashed boxes approximate pixels. Rings indicate repeated cells. Larger circles indicate peak FRP when selected. Display only. Online layers share your viewed area or IP. Replay uses only stored hourly wind. Amber angles show possible direction, never travel distance.</small></div>`
        : ""
    }
    <div class="zoom">${btn("full","layers","Full screen map")}${btn("expand","map","Toggle expanded map",this.expanded?"active":"")}${btn("plus", "plus", "Zoom in")}${btn("minus", "minus", "Zoom out")}${btn("fit", "gps", "Centre on location")}</div>
    <div class="legend" style="${row ? "display:none" : ""}"><span class="hide-sm">Confidence</span>${["Low", "Nominal", "High"].map((n, i) => `<span><i class="dot" style="color:${(this.past?["#bcdfff","#77c8ff","#4f9dff"]:["#ffd770","#ff953f","#ff7436"])[i]}"></i>${n}</span>`).join("")}</div>
    <div class="credit">${this.layers.streets ? link("https://www.openstreetmap.org/copyright", "© OpenStreetMap contributors") : "Mapzen · geoBoundaries"} · NASA FIRMS <span id="maperror"></span></div>${details}</div>
    ${this.layers.danger && !this.past && !this.data.demo ? `<div class="card pad row forecast-layer"><div><b>GWIS · ECMWF FWI</b><p>${day(this.end+(this.fwiDay||0)*86400)} · Global forecast, separate from SAWS. © European Union, map reprojected.</p></div><img style="background:white" src="${esc(this.fwiURL(true))}" alt="GWIS forecast legend"></div>` : ""}`;
  }

  fireWeather(){
    const p=this.place, s=this.snap;
    const dates=s.week||s.days||[];
    return `<section class="card pad outlook"><div class="eyebrow">FIRE WEATHER · SAST</div>${title("Seven-day outlook","sun",warn("Personal watch"))}
      <p>A match needs all three conditions in the same hour. These are personal settings, not an official fire danger rating.</p>
      <div class="thresholds"><span>Heat ≥ ${p.hot??32} °C</span><span>Humidity ≤ ${p.dry??25}%</span><span>Gust ≥ ${p.gust_limit??45} km/h</span></div>
      <div class="days">${dates.map((d,i)=>`<article class="forecast ${d.watch?"matched":""}">
      <div class="row"><strong>${["Today","Tomorrow","Day three"][i]||day(d.date)}</strong><small>${day(d.date)}</small></div>
      <div class="day-value">${fmt(d.high,"°",1)}<small>Forecast high</small></div>
      <div class="pill">${d.watch==null?"Incomplete":d.watch?"Thresholds met":"No match"}</div>
      <div class="dayline">${Array.from({length:24},(_,n)=>`<i title="${n}:00" class="${d.matches.includes(d.date+n*3600)?"hit":d.date+n*3600<this.data.now-3600?"gone":""}"></i>`).join("")}</div>
      <p>${d.matches.length?"Matching hours · "+d.matches.map(tm).join(", "):"00:00 – 23:00 SAST"}</p>
      <div class="row divider"><small>Humidity low</small><b>${fmt(d.low,"%")}</b></div>
      <div class="row"><small>Peak gust</small><b>${fmt(d.gust," km/h")}</b></div>
      <div class="row"><small>Forecast rain</small><b>${fmt(d.rain," mm",1)}</b></div>
      ${this.data.demo||i>2?"":btn("fwi:"+i,"map","View forecast layer","ghost","GWIS map")}</article>`).join("")||"Waiting for weather data"}</div>
      <p>Today starts at the current hour. Missing forecasts cannot rule out dangerous conditions.</p></section>
      <div class="grid"><section class="card pad">${title("Rain history","air")}<div class="metrics"><div><small>24 hours</small><b>${fmt(s.rain24," mm",1)}</b></div><div><small>7 days</small><b>${fmt(s.rain7," mm",1)}</b></div><div><small>Dry days</small><b>${fmt(s.dry_days)}${s.dry_days===7?"+":""}</b></div></div><p class="divider">Rolling model estimates from Open-Meteo. Dry days use complete 24-hour periods.</p></section>
      <section class="card pad">${title("Official warnings","health",warn("Check SAWS"))}<p>Automatic official warnings are unavailable. Check SAWS directly. A blank layer or a missing message gives no all-clear.</p><div class="divider">${external}</div>
      <div class="divider"><h3>SAWS warning index</h3>
        <p>Last checked · ${stamp(this.data.saws?.attempt)} · ${this.data.saws?.error?"Unavailable":this.data.saws?.ok?"Index reachable at last check":"Unchecked"}</p>
        <p>Latest published item · ${stamp(this.data.saws?.published)} · all hazards</p>
        <p>Metadata only. Index availability cannot establish whether a warning applies here.</p>
        ${this._hass?.user?.is_admin&&!this.data.demo?btn("saws","refresh","Check SAWS index","ghost",this.data.saws?.due>this.data.now?"Next check · "+stamp(this.data.saws.due):"Check SAWS index"):""}</div>
      <p class="divider">GWIS maps show a global index. They do not represent SAWS classifications.</p></section></div>`;
  }
  national(){
    const d=this.data, n=this.nationalRows;
    if(!n||n.rows!==d.rows||n.hour!==Math.floor(d.now/3600)){
      const provinces=new Map();
      for(const [name,coords] of outlines){
        if(!provinces.has(name))provinces.set(name,{name,count:0,prior:0,peak:null,rings:[],trend:Array(60).fill(0)});
        const xs=coords.map(c=>c[0]),ys=coords.map(c=>c[1]);
        provinces.get(name).rings.push([Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys),coords]);
      }
      for(const [t,y,x,,,,,,power] of d.rows){
        if(t<=d.now-60*86400||t>d.now)continue;
        for(const p of provinces.values()){
          let inArea=false;
          for(const [left,right,bottom,top,ring] of p.rings){
            if(x<left||x>right||y<bottom||y>top)continue;
            for(let i=0,j=ring.length-1;i<ring.length;j=i++){
              const [a,b]=ring[i],[c,e]=ring[j];
              if((b>y)!==(e>y)&&x<(c-a)*(y-b)/(e-b)+a)inArea=!inArea;
            }
          }
          if(inArea){p.trend[Math.floor((d.now-t)/86400)]++;if(t<=d.now-172800)break;if(t<=d.now-86400){p.prior++;break}p.count++;if(power!=null)p.peak=Math.max(p.peak||0,power);break}
        }
      }
      this.nationalRows={rows:d.rows,hour:Math.floor(d.now/3600),values:[...provinces.values()].sort((a,b)=>b.count-a.count)};
    }
    const list=this.nationalRows.values, total=list.reduce((sum,p)=>sum+p.count,0);
    const paths=list.map((p,i)=>`<path fill-rule="evenodd" stroke="#91a2a9" stroke-width="1.2" fill="rgba(255,128,57,${.09+.86*p.count/Math.max(1,list[0].count)})" d="${p.rings.map(([,,,,r])=>"M"+r.map(([x,y])=>[(x-15)*29,(-y-21)*33].join(",")).join("L")+"Z").join("")}"><title>${esc(p.name)} · ${p.count}</title></path>`).join("");
    return `<section class="card pad outlook">${title("South Africa","map",btn("country","map","National map","ghost","Open map"))}
    <div class="nation"><div><span class="eyebrow">LAST 24 HOURS</span><div class="big">${total.toLocaleString()} <small>satellite observations</small></div><svg role="img" aria-label="Provincial observation counts" viewBox="0 0 540 480">${paths}</svg></div>
    <div>${list.map((p,i)=>`<button class="province" data-do="province:${i}"><span>${i+1}. ${esc(p.name)}<small> · ${(d.window||0)>=48||d.demo?"previous 24 h "+p.prior+" · Δ "+(p.count-p.prior)+" · ":"previous day unavailable · "}${fmt(p.peak," MW",1)}</small></span><b>${p.count}</b><i style="width:${100*p.count/Math.max(1,list[0].count)}%"></i></button>`).join("")}</div></div>
    <p>Cached heat observations and peak FRP. Counts include repeat passes and may include delayed sources. Simplified boundaries may misassign edge points. No count establishes safety. OCHA ROSEA and MDB via geoBoundaries · CC BY 3.0 IGO.</p></section>`;
  }
  propertyTools(){
    const s=this.snap;
    if(this.drawing) return `<section class="card pad tools"><strong>${this.zoneEdit?esc(this.zoneEdit.name):"Draw a property"}</strong><p>Tap 3–64 points inside the radius. Drag to pan. ${this.zoneEdit?"":"Saving replaces your current boundary."}</p><div class="toolbar">${btn("undo",null,"Undo vertex","ghost","Undo")}${btn("cancelDraw",null,"Cancel drawing","ghost","Cancel")}${btn("saveDraw",null,"Save property","primary","Save · "+this.drawing.length)}</div></section>`;
    return `<section class="card pad"><div class="row"><h3>Property boundary</h3>${s.boundary?.length?ok("Saved"):warn("Optional")}</div>
    <p>Rings · ${[...(s.zones||[]),this.place.radius].join(" / ")} km</p>
    ${s.boundary?.length?`<p>Inside · ${fmt(s.property_count)} observations · nearest area distance ${fmt(s.boundary_km," km",2)}</p>`:""}
    ${this.data.demo||this._hass?.user?.is_admin?`<div class="toolbar divider">${btn("draw","pin","Draw boundary","ghost","Draw")}${btn("importRing",null,"Import GeoJSON polygon","ghost","Import")}<input type="file" hidden id="ringfile" accept=".geojson,.json">${s.boundary?.length?btn("exportRing",null,"Export GeoJSON","ghost","Export")+btn("removeRing",null,"Remove saved property","ghost","Remove"):""}</div>`:""}</section>`;
  }
  saveRing(points){
    if(this.data.demo){
      if(points.length && (points.length<3||points.length>64||points.some(pt=>!Array.isArray(pt)||pt.length!==2||!pt.every(Number.isFinite)||polar(this.place.location,[0,pt[1],pt[0]])[0]>this.place.radius))){
        this.message="Use 3–64 points inside the monitoring radius";this.render();return;
      }
      if(this.zoneEdit){
        this.snap.areas=[...(this.snap.areas||[]).filter(a=>a.name!==this.zoneEdit.name),{...this.zoneEdit,ring:points}];
        this.drawing=null;this.zoneEdit=null;this.render();return
      }
      this.snap.boundary=points;this.snap.property_count=null;this.snap.boundary_km=null;this.drawing=null;this.message="Demo boundary changed locally";this.render();
    }else if(this.zoneEdit)this.read("area",{...this.zoneEdit,ring:points});else this.read("boundary",points);
  }
  phoneSummary(){
    const s=this.snap, delivery=this.data.delivery?.[this.place.id]||[];
    return `<section class="card pad">${title("Briefing & delivery","bell")}
    <p>Daily SAST · ${this.place.brief?esc(this.place.brief_at?.slice(0,5)):"Off"} · Reminder · ${this.place.remind?this.place.remind+" min":"Off"} · Snooze · ${this.place.snooze||30} min</p>
    ${delivery.map((r,i)=>`<div class="row list"><b>Device ${i+1}</b>${this.admin&&!this.data.demo?`<select aria-label="Delivery mode" data-device="${i}">${["all","urgent","off"].map((m,n)=>`<option value="${m}" ${this.data.modes?.[this.place.id]?.[i]===m?"selected":""}>${["All selected","Zones & smoke","Off"][n]}</option>`).join("")}</select>`:""}<span>${r?stamp(r[0]):"—"}</span>${r?r[1]?ok("Accepted"):warn("Failed"):"No attempt"}</div>`).join("")}<p>Acceptance by Home Assistant does not guarantee handset delivery.</p></section>`;
  }
  get isAf(){return (this.lang||this.config.language||this._hass?.language)==="af"}
  get retention() { return this.data?.history ? this.data.days || 7 : 1; }
  get archived(){
    return this.data.archive?.[this.place.id]?.findLast(a=>a[0]<=this.end && this.end-a[0]<3600);
  }
  archivedPanel(){
    const a=this.archived;
    return `<section class="card pad">${title("Saved conditions","clock")}<p>${a?stamp(a[0])+" SAST · collected here":"No sample for this hour"}</p>
    ${a?`<div class="pair divider"><div><small>Forecast wind</small><strong>${direction(a[2])} ${fmt(a[1]," km/h")}</strong></div><div><small>Regional PM2.5</small><strong>${fmt(a[3]," µg/m³",1)}</strong></div></div><p>Household PM2.5 · ${fmt(a[4]," µg/m³",1)} · Indoor ${fmt(a[5]," µg/m³",1)}</p><p>Possible smoke · ${a[6]==null?"Unknown":a[6]?"Possible":"No match"}</p><p>${a[8]?.map((v,i)=>["10 m","80 m","180 m"][i]+" · "+direction(v[1])+" "+fmt(v[0]," km/h")).join(" / ")||""}</p><p>Station · ${direction(a[7]?.direction?.[1])} ${fmt(a[7]?.wind?.[1]," km/h")}</p>`:""}</section>`;
  }
  checks(key){
    const rows=this.data.coverage.filter(a=>a[1]===key && a[0]>=this.data.now-604800);
    return rows.length?`<p>${rows.filter(a=>a[2]).length} of ${rows.length} successful checks · up to 7 days · all places</p>`:"";
  }
  headlines(){
    const s=this.snap, w=Object.hasOwn(s,"decision_smoke")?s.decision_smoke:s.windows?.[0];
    const tiles=[
      ["radar","Nearby heat",fmt(s.count),fmt(s.group_count)+" groups · 24h",7],
      ["pin","Nearest",fmt(s.distance," km",1),s.bearing? s.bearing+" · "+s.age+" min ago":"No recent reading",7],
      ["wind","Wind alignment",w?tm(w.start):s.possible===false?"None":"—",w?"Until "+tm(w.end)+(day(w.end)!==day(w.start)?" next day":" SAST"):"24h outlook",8],
      ["air","Regional PM2.5",fmt(s.pm,"",1),"µg/m³ · modelled",8],
      ["health","Coverage",(s.failed?.length||s.missing_fields?.length)?"Partial":s.count==null?"Pending":"Current",this.data.places.length+" saved places",6]
    ];
    return `<div class="headlines">${tiles.map(([icon,label,value,sub,tab])=>`<button data-do="tab:${tab}" class="headline"><span>${ico(icon,15)}${label}</span><strong>${value}</strong><small>${sub}</small></button>`).join("")}</div>`;
  }
  placesView(){
    return `<section class="card pad">${title("All monitored places","pin",ok(this.data.places.length+" saved"))}
    <div class="places-grid">${this.data.places.map((p,i)=>{
      const s=this.data.snap[p.id]||{};
      return `<button class="estate" data-do="visit:${i}"><div class="row"><h2>${esc(p.name)}</h2>${(s.failed?.length||s.missing_fields?.length)?warn("Partial"):s.count==null?warn("Pending"):ok("Current")}</div>
      <p>Within ${p.radius} km · 24 hours</p>
      <div class="pair"><div><small>Observations</small><strong>${fmt(s.count)}</strong></div><div><small>Nearest</small><strong>${fmt(s.distance," km",1)} ${s.bearing||""}</strong></div></div>
      <p>${s.possible?"Possible smoke":s.possible===false?"No matching wind window":"Smoke estimate unavailable"} · Regional PM2.5 ${fmt(s.pm," µg/m³")}</p>
      <p>${s.failed?.length?"Delayed · "+s.failed.join(", "):"Latest satellite check · "+stamp(s.checked||this.data.health.N20?.ok)}</p>
      <span class="accent">Open map →</span></button>`;
    }).join("")}</div></section>`;
  }
  activity(){
    const s=this.snap;
    return `<section class="card pad">${title("Observation groups","radar",warn("Unconfirmed"))}
    <p>Last 24 hours · observations within 2 km of an anchor and up to 12 hours apart. Groups can combine separate sources. Peak FRP is the highest individual pixel reading. IDs can change as rows expire.</p>
    <div class="places-grid">${(s.groups||[]).map((g,i)=>`<article class="estate">
      <div class="row"><span class="caps">#${g.id}</span>${g.repeated?warn("Repeated"):"<small>Satellite heat</small>"}</div>
      <h2>${fmt(g.km," km",1)} ${direction(g.bearing)}</h2><p>${g.sources.join(" · ")} · ${g.count} observations</p>
      <div class="pair"><div><small>First seen</small><strong>${tm(g.first)}</strong><p>${day(g.first)}</p></div><div><small>Latest</small><strong>${tm(g.last)}</strong><p>${day(g.last)}</p></div></div>
      <p>Peak FRP · ${fmt(g.peak," MW",1)}</p>
      <details><summary>Distance & FRP history</summary>${(g.history||[]).map(([t,d,mw])=>`<p>${stamp(t)} · ${d} km · ${fmt(mw," MW",1)}</p>`).join("")}<small>Rolling observations only. Changes in distance do not show fire movement.</small></details>
      <details><summary>Recent observations · SAST</summary><p>${g.timeline.map(stamp).join(" / ")}</p></details>
      ${btn("group:"+i,"pin","Locate group "+g.id,"ghost","Show on map")}</article>`).join("")||"<p>No groups in the available data.</p>"}</div>
      ${s.group_count>100?"<p>Showing 100 nearest groups.</p>":""}</section>`;
  }
  outlook(){
    const s=this.snap, ws=s.windows||[], hours=s.hours||[];
    const match=t=>s.matching_hours?.includes(t);
    return `<section class="card pad outlook">${title("Wind alignment outlook","wind",warn("Estimate"))}
      <div class="big">${ws.length?stamp(ws[0].start)+" – "+stamp(ws[0].end):s.possible===false?"No alignment found":"Insufficient data"}</div>
      <p>SAST · ${s.aligned||0} matching recent heat observations · up to 24 hours</p>
      <div class="hours">${hours.map(h=>`<div class="${h.direction==null||h.wind==null?"missing":match(h.time)?"aligned":""}" title="${stamp(h.time)} · ${fmt(h.wind," km/h")} from ${direction(h.direction)}"><small>${tm(h.time).slice(0,2)}</small><span style="transform:rotate(${h.direction||0}deg)">${h.direction==null?"–":"↓"}</span><b>${fmt(h.wind)}</b></div>`).join("")}</div>
      <p>Hour / wind towards / km per hour · amber shows two or more consecutive aligned hours. Grey indicates missing wind. The outlook assumes heat persists. A small shift near the 30° limit can change a match. Terrain and plume height are unmodelled. It does not predict smoke arrival or fire spread.</p>
      <div class="divider"><h3>Matching windows</h3>${ws.slice(0,8).map(w=>`<div class="list row"><b>${w.km} km ${direction(w.bearing)}<small> · ${w.low}–${w.high} km/h · ±${w.offset}° max offset</small></b><span>${stamp(w.start)} – ${stamp(w.end)}</span></div>`).join("")||"<p>No windows to display</p>"}${ws.length>8?"<p>Showing eight earliest matches</p>":""}</div>
      <p class="divider">Only the next six hours qualify for smoke alerts. Household threshold ${this.place.require_local?"required":"independent"}. Measured PM2.5 · ${fmt(s.local," µg/m³",1)} ${s.trend||""}</p>
    </section><div class="grid">${this.wind()}${this.air()}</div><section class="card pad">${title("Measured particles","air")}
      <div class="pair">${["local","indoor"].map((k,i)=>`<div><small>${i?"Indoor":"Outdoor / household"}</small><strong>${fmt(s[k]," µg/m³",1)}</strong><p>${stamp(s[k+"_time"])}</p></div>`).join("")}</div>
      <p>Sources of measured particles are unknown. Gaps indicate missing data.</p>
      ${this.particleChart()}</section>`;
  }
  particleChart(){
    const a=this.data.archive?.[this.place.id]||[], now=this.data.now;
    const points=a.filter(h=>h[0]>=now-86400), peak=Math.max(5,...points.flatMap(h=>h.slice(3,6).map(x=>x||0)));
    return `<svg role="img" aria-label="Particle history over 24 hours" viewBox="0 0 720 110" style="width:100%">${points.map(h=>[3,4,5].map((k,i)=>h[k]==null?"":`<rect x="${(1-(now-h[0])/86400)*690+i*8}" width="6" rx="2" height="${100*h[k]/peak+1}" y="${102-100*h[k]/peak}" fill="${["var(--blue)","var(--orange)","var(--green)"][i]}"><title>${stamp(h[0])} · ${h[k]}</title></rect>`).join("")).join("")}</svg>
    <p>Last 24 h · <span class="blue">Regional forecast</span> · <span class="accent">Outdoor</span> · <span class="good">Indoor</span></p>`;
  }
  summary() {
    const s = this.snap;
    return `<section class="card pad overview">${title("Local conditions", "sun", "<small>Forecast · SAST</small>")}<div class="metrics"><div><small>Temperature</small><b>${fmt(s.temperature, " °C")}</b></div><div><small>Relative humidity</small><b>${fmt(s.humidity, "%")}</b></div><div><small>Rain this hour</small><b>${fmt(s.rain, " mm", 1)}</b></div></div><div class="divider">${external}</div></section>`;
  }
  wind() {
    const s = this.snap,
      q = Object.hasOwn(s,"decision_smoke")?s.decision_smoke:s.smoke;
    return `<section class="card pad wind">${title("Wind & smoke", "wind", q ? warn("Possible") : s.possible === false ? ok("No match") : warn("Unknown"))}
   <div class="reading"><div><div class="big">${fmt(s.wind)} <small>km/h</small></div><h3 class="blue">From ${direction(s.direction)} · ${fmt(s.direction, "°")}</h3><p>Gusts ${fmt(s.gust, " km/h")}</p></div>
    <svg class="compass" viewBox="-60 -60 120 120" role="img" aria-label="Arrow points downwind">
     <circle r="45" fill="#5db6ff08" stroke="#7cb7dd40"/><circle r="39" fill="none" stroke="#89bcd8" stroke-width="4" stroke-dasharray="1 6.66" />
     ${["N", "E", "S", "W"].map((d, i) => `<text x="${[0, 53, 0, -53][i]}" y="${[-49, 4, 57, 4][i]}" font-size="10" font-weight="600" fill="var(--dim)" text-anchor="middle">${d}</text>`).join("")}
     ${s.direction != null && s.wind >= 5 ? `<g transform="rotate(${s.direction})"><path d="M0 33 -11 -15 0 -7 11 -15Z" fill="var(--blue)"/><path d="M0 33V-7L11-15Z" fill="#2e94cb"/></g>` : ""}
     ${q ? `<circle cx="0" cy="-39" r="5" fill="#ff9046" transform="rotate(${q.bearing})"/>` : ""}</svg></div>
   <div class="notice ${q ? "" : "neutral"}"><b>${q ? `Possible smoke · first match ${tm(q.start)}–${tm(q.end)}` : s.possible === false ? "No match under current rules" : "Estimate unavailable"}</b>
    <p>${q ? `Heat ${q.km} km ${direction(q.bearing)} at ${tm(q.row[0])}. Forecast wind could carry smoke towards ${esc(this.place.name)}. Exposure unverified.` : s.possible === false ? "No current match for the selected rules. Local smoke remains possible." : "Requires recent feeds and wind forecasts. Check Sources."}</p>
    <details><summary>${q ? "Why this alert?" : "How it works"}</summary><p>${q ? `${esc(q.row[3])} · ${esc(q.row[4])} confidence. From ${fmt(q.direction, "°")} at ${fmt(q.wind, " km/h")}. PM2.5 ${fmt(q.pm, " µg/m³", 1)}. ` : ""}Within 0.5–25 km and your radius, two forecast hours aligned within 30° at 5+ km/h. Heat must be under six hours old. This is a wind estimate. No smoke arrival time or fire spread is predicted.</p>${q ? btn("alertrow", "pin", "Zoom to observation", "", "Show heat source") : ""}</details></div>
  </section>`;
  }
  air() {
    const s = this.snap,
      hs = s.hours || [],
      p = this.place;
    const max = Math.max(5, ...hs.map((h) => h.pm || 0));
    return `<section class="card pad air">${title("Regional PM2.5", "air", "<small>24h forecast</small>")}
   <div class="row"><div class="big">${fmt(s.pm, "", 1)} <small>µg/m³</small></div><div style="text-align:right"><p>Next 6h peak</p><b class="${s.peak >= p.threshold ? "accent" : "blue"}">${fmt(s.peak, " µg/m³", 1)}</b></div></div>
   ${s.pm != null ? `<svg class="spark" role="img" aria-label="24-hour PM2.5 forecast" viewBox="0 0 288 50" preserveAspectRatio="none">${hs.map((h, i) => (h.pm == null ? "" : `<rect x="${i * 12 + 1}" width="9" y="${47 - (42 * h.pm) / max}" height="${(42 * h.pm) / max + 1}" rx="2" fill="${h.pm >= p.threshold ? "var(--orange)" : "var(--blue)"}" opacity="${i < 6 ? 1 : 0.57}"><title>${tm(h.time)} · ${h.pm}</title></rect>`)).join("")}</svg>` : "<p>Regional forecast unavailable</p>"}
   <p>CAMS · ~45 km grid · includes all particle sources</p>${p.local_pm ? `<div class="divider">Household sensor · <b>${fmt(s.local," µg/m³",1)} ${s.trend||""}</b><p>Updated ${stamp(s.local_time)}</p></div>` : ""}
   <div class="row divider air-extra"><span>${fmt(s.temperature, " °C")}</span><span>${fmt(s.humidity, "% RH")}</span><span>${fmt(s.rain, " mm", 1)} rain</span></div></section>`;
  }
  observations() {
    return `<section class="card observations"><div class="row" style="padding:14px 16px"><h3>Nearby observations</h3>${warn(this.near.length + " · " + this.place.radius + " km")}</div>
   <div class="scroll">${
     this.near
       .slice(0, this.limit)
       .map((r, i) => {
         const [km, b] = polar(this.place.location, r);
         return `<button class="obs" data-do="select:${i}"><i class="dot" style="color:${(this.past?["#bcdfff","#77c8ff","#4f9dff"]:["#ffd770","#ff953f","#ff7436"])[tone(r)]}"></i><span><strong>${km.toFixed(1)} km ${direction(b)}</strong><br><small>${esc(r[3])} · ${esc(r[4])} confidence</small></span><span>${tm(r[this.past&&this.received?7:0])}<br><small>${day(r[this.past&&this.received?7:0])}</small></span></button>`;
       })
       .join("") ||
     '<p class="pad">No visible observations for this window. This does not establish an all-clear.</p>'
   }${this.near.length > this.limit ? btn("more", null, "More observations", "more", "Load more") : ""}</div></section>`;
  }
  coverage() {
    return `<section class="card pad">${title("Retrieval history", "health")}<p>Last ${this.span} hours · local checks, independent of satellite coverage.</p>${[
      "N20",
      "N21",
      "MODIS",
    ]
      .map((k) => {
        let flags = Array(48).fill("");
        for (const [t, s, valid] of this.data.coverage) {
          const i = 47 - Math.floor((this.data.now - t) / (75 * this.span));
          if (s === k && i >= 0 && i < 48 && flags[i] !== "no") flags[i] = valid ? "yes" : "no";
        }
        return `<div class="divider">${k}<div class="strip">${flags.map((v) => `<i class="${v}" title="${v === "yes" ? "Checked" : v === "no" ? "Failed" : "Unknown"}"></i>`).join("")}</div></div>`;
      })
      .join(
        "",
      )}<p>Green checked · orange failed · grey unknown. Gaps never establish that a fire has ended.</p></section>`;
  }
  sidebar() {
    return this.past
      ? this.evidencePanel(this.reconstruction)+this.archivedPanel() + this.observations() + this.coverage()
      : (this.drawing?this.propertyTools():"")+this.wind() + this.air() + (this.drawing?"":this.propertyTools())+this.zoneTools() + this.observations();
  }
  weather() {
    return `<div class="grid">${this.wind()}${this.air()}</div><section class="card pad">${title("Hourly forecast · SAST", "sun")}${external}<div class="table"><table><thead><tr>${["Time", "°C", "RH %", "Rain mm", "Wind km/h", "From", "Gust km/h", "PM2.5 µg/m³"].map((x) => "<th>" + x + "</th>").join("")}</tr></thead><tbody>${(this.snap.hours || []).map((h) => `<tr>${[tm(h.time), fmt(h.temperature, "", 1), fmt(h.humidity), fmt(h.rain, "", 1), fmt(h.wind), direction(h.direction), fmt(h.gust), fmt(h.pm, "", 1)].map((x) => "<td>" + x + "</td>").join("")}</tr>`).join("")}</tbody></table></div><p class="divider">Open-Meteo and CAMS model forecasts. Missing values are shown as dashes.</p></section>`;
  }
  alerts() {
    const p = this.place,
      s = this.snap;
    return this.inbox()+this.phoneSummary()+`<div class="grid"><section class="card pad">${title("Phone alerts", "bell", p.targets && p.alerts.length ? ok("Enabled") : warn("Off"))}
   <div class="metrics"><div><small>Radius</small><b>${p.radius} km</b></div><div><small>Cooldown</small><b>${p.cooldown} min</b></div><div><small>Devices</small><b>${p.targets}</b></div></div>
   <div class="list">${p.alerts.map((x) => names[x]).join(" · ") || "No events selected"}<p>Quiet hours · ${esc(p.start.slice(0, 5))}–${esc(p.end.slice(0, 5))} SAST</p><p>PM2.5 threshold · ${p.threshold} µg/m³ · ${p.require_pm ? "required for smoke" : "independent of smoke"}</p></div>
   <p>Change places, sensors and notifications under Settings → Devices & services → Fire Watch ZA → Configure.</p>
   ${p.targets ? btn("test", "bell", "Send a test notification", "ghost divider", "Send test") : ""}</section>
   <section class="card pad">${title("Alert preview", "clock")}<div class="big">${s.preview ?? "—"} <small>potential detection alerts</small></div>
   <p>Based on available ${this.retention+"-day"} history, acquisition times, quiet hours, mutes, confidence and cooldown. Excludes forecast alerts, digests and delivery delays. No messages are sent by the preview.</p>
   <div class="divider"><h3>Muted sources · ${s.mutes?.length || 0}</h3><p>Open a current observation to mute a 1 km area for 24 hours. Mutes affect detection and smoke matching here. Markers stay visible.</p>${(s.mutes || []).map((m) => `<p>${m[0]}, ${m[1]} · until ${stamp(m[2])}</p>`).join("")}${s.mutes?.length ? btn("clear", null, "Clear all mutes", "ghost", "Clear all mutes") : ""}</div></section></div>
   <section class="card pad">${title("Recent trigger activity", "radar")}<p>Last 200 entries across all places, saved locally. Triggers are independent of phone delivery and quiet hours.</p>${
     this.data.audit
       .filter((a) => a.place === p.id)
       .map(
         (a) =>
           `<div class="list"><b>${names[a.event]} · ${stamp(a.time)}</b><p>${esc(a.reason)}</p></div>`,
       )
       .join("") || '<div class="list">No recorded triggers</div>'
   }</section>`;
  }
  sources() {
    return `<section class="card pad">${title("Provider health", "health", btn("refresh", "refresh", "Check due providers", "ghost", "Check due"))}
   <p>${(this.data.total??this.data.rows.length).toLocaleString()} stored rows · ${fmt((this.data.storage_bytes||0)/1048576," MiB",2)} observation data · ${this.retention} days</p><p>Times in SAST · Last check is separate from acquisition and publication. Local request counts include retries. Remote quota remaining is unknown.</p>
   ${Object.entries(this.data.health)
     .map(
       ([
         k,
         h,
       ]) => `<div class="list"><div class="row"><b>${features[k] || { weather: "Open-Meteo · Weather", air: "Open-Meteo · CAMS global" }[k]}</b>${(this.snap.failed?.includes(k) ?? h.failed) ? warn(h.error || "Delayed") : ok("Current")}</div>
   <p>Last attempted ${stamp(h.attempt)} · Validated ${stamp(h.ok)} · ${h.valid_by_place ? "Forecast expires " + stamp(h.valid_by_place[this.place.id]) : "Published " + stamp(h.published)}</p><p>${h.calls || 0} calls · ${h.minutes} min interval · Next eligible ${stamp(h.due)}</p>${this.checks(k)}</div>`,
     )
     .join("")}
   ${!this.data.health.air ? "<p>Forecasts disabled. Enable under Configure → Data providers.</p>" : ""}<div class="divider">${external}</div></section>
   <div class="grid">${this.coverage()}<section class="card pad">${title("Attribution", "map")}<p>${link("https://firms.modaps.eosdis.nasa.gov/", "NASA FIRMS / LANCE")} · VIIRS and MODIS thermal anomalies. Data filtered by time and region. Acquisition may precede delivery by hours.</p>
   <p class="divider">${link("https://open-meteo.com/", "Open-Meteo")} · CAMS global · ${link("https://creativecommons.org/licenses/by/4.0/", "CC BY 4.0")} · Forecasts used for wind alignment. Personal use, under 10,000 calls/day and 300,000/month.</p>
   <p class="divider">${link("https://gwis.jrc.ec.europa.eu/about-gwis/data-license", "GWIS / European Union")} · ECMWF FWI. ${link("https://github.com/tilezen/joerd/blob/master/docs/attribution.md", "Mapzen Terrain")} · SRTM and GMTED2010, USGS. Simplified OCHA ROSEA / Municipal Demarcation Board boundaries via ${link("https://www.geoboundaries.org/", "geoBoundaries")} · ${link("https://creativecommons.org/licenses/by/3.0/igo/", "CC BY 3.0 IGO")}.</p></section></div>`;
  }
  help() {
    return `<section class="card pad">${title("Emergency contacts", "help")}<p>Choose the correct jurisdiction before calling. Published numbers checked 17 December 2026. Local coverage is incomplete.</p>
  ${[
    [
      "South Africa · mobile emergency",
      "112",
      "https://www.westerncape.gov.za/know-who-you-can-call-emergency",
    ],
    [
      "KwaZulu-Natal · eThekwini fire brigade",
      "031 361 0000",
      "https://www.durban.gov.za/page/public-safety-emergency-services",
    ],
    ["Gauteng · Tshwane fire and disaster", "107", "https://www.tshwane.gov.za/?page_id=602"],
    [
      "Western Cape · Cape Town emergencies, mobile",
      "021 480 7700",
      "https://www.capetown.gov.za/general/contact-us/",
    ],
    [
      "Eastern Cape · Nelson Mandela Bay fire",
      "041 585 1555",
      "https://nelsonmandelabay.gov.za/DataRepository/Documents/awareness-brochure-english-template-2024_mMBpX.pdf#page=8",
    ],
    ["Free State · Mangaung fire and rescue", "051 406 6666", "https://www.mangaung.co.za/2024/11/29/"],
    [
      "Limpopo · Polokwane fire",
      "015 293 1111",
      "https://www.polokwane.gov.za/wp-content/uploads/2023/07/Visitors-Guide.pdf#page=55",
    ],
    ["Mpumalanga · Mbombela fire and rescue", "013 753 3331", "https://www.mbombela.gov.za/"],
    [
      "Northern Cape · Sol Plaatje fire",
      "053 832 4211",
      "https://www.solplaatje.org.za/wordpress/councillors-contact-information/",
    ],
    [
      "North West · Rustenburg fire, option 3",
      "014 590 3111",
      "https://www.rustenburg.gov.za/pages/customer_care.php",
    ],
  ]
    .map(
      ([n, num, url]) =>
        `<div class="row list"><div><b>${n}</b><p>${link(url, "Official source")}</p></div><a class="numb" href="tel:${num.replaceAll(" ", "")}">${num}</a></div>`,
    )
    .join("")}
  <div class="links divider">${link("https://www.ndmc.gov.za/Centres/ContactDetails", "Disaster centre directory")}</div></section>
  <section class="card pad">${title("Read the evidence", "radar")}<p>Satellite heat can come from agriculture, industry or vegetation fires. Cloud and revisit gaps can obscure activity. Confidence refers to the detected pixel. An observation is never an official incident or a perimeter.</p>
  <p class="divider">GWIS forecasts fire weather. Wind matching estimates potential smoke transport. Regional PM2.5 has many sources. Follow instructions from authorities. Never infer extinguishment from silence.</p>
  <div class="divider">${external}</div></section>`;
  }
  render() {
    if (!this.data) {
      this.root.innerHTML = `${cardStyle20(this.root)}<div class="frame pad">Fire Watch ZA · ${esc(this.error || "Connecting…")}</div>`;
      return;
    }
    const d = this.data,
      failed = this.snap.failed ?? Object.entries(d.health)
        .filter(([, h]) => h.failed)
        .map(([k]) => k);
    if(this.widget==="timeline"&&this.cursor==null){this.cursor=this.data.now;this.tab=1}
    this.span=Math.min(this.span,this.retention*24);
    if (this.data.rows && this.selected && !this.data.rows.includes(this.selected))
      this.selected = this.data.rows.find((r) => r.slice(0, 4).join() == this.selected.slice(0, 4).join());
    this.compute();
    const last = Math.min(...["N20", "N21", "MODIS"].map((k) => d.health[k]?.ok || 0));
    const notes = [
      this.error,
      (this.saved.plans||[]).some(p=>p.review&&p.review<=date(d.now).slice(0,10))?"Household plan review due":"",
      this.offline?"Offline · last update "+stamp(d.now)+" SAST":"",
      this.message,
      d.gaps?.length?"History gap · "+d.gaps.map(v=>day(v*86400)).join(", "):"",
      this.snap.station_missing?.length?"Station unavailable · "+this.snap.station_missing.join(", "):"",
      d.window<this.span?"History loading…":"",
      this.snap.missing_fields?.length?"Incomplete six-hour forecast · "+this.snap.missing_fields.join(", "):"",
      this.place.indoor_pm&&this.snap.indoor==null?"Indoor sensor missing or stale":"",
      this.place.local_pm && this.snap.local==null ? "Household PM2.5 unavailable or stale" : "",
      this.snap.snoozed>d.now ? "Direct pushes snoozed until "+tm(this.snap.snoozed)+" SAST" : "",
      failed.length ? "Unavailable or delayed · " + failed.join(", ") + " · coverage incomplete" : "",
      this.personal.testDate&&this.personal.testDate<=date(d.now).slice(0,10)?"Notification test due":"",
      d.truncated ? "History truncated · "+(d.cap||75000) : "",
      d.notification_error ? "Phone delivery failed. Verify Companion App settings." : "",
      !Object.keys(d.snap).length ? "Waiting for the first provider checks…" : "",
    ].filter(Boolean);
    this.map.resize?.disconnect();
    this.root.innerHTML = `${cardStyle20(this.root)}<div class="frame ${this.overlay?.still||this.config.reduced?"still6":""} ${this.overlay?.vision||this.config.accessible?"vision6":""} ${this.widget?"widget":""} ${this.config.mapSize==="large"?"wider":""} ${this.config.order==="map"?"mapfirst":""} layout-${["mobile","wall"].includes(this.layout)?this.layout:"command"} ${this.config.contrast?"contrast":""} ${this.expanded?"wide":""}">
   <header><img src="${this.asset("mark.svg")}" alt=""><div class="grow"><h1>Fire Watch <span>ZA</span></h1><small>${d.demo ? "Fictional sample · " : ""}FIRMS ${last ? tm(last) + " SAST" : "pending"}</small></div>
   ${this.config.widget?(this.drillDown?btn("returnWidget","prev","Back to card","ghost"):btn("tab:0","layers","Open dashboard","ghost")):""}
   ${btn("locale",null,"English / Afrikaans","ghost",this.isAf?"EN":"AF")}<span class="hide-sm">${d.demo ? warn("Demo") : this.offline?warn("Offline") : (failed.length||this.snap.missing_fields?.length) ? warn("Partial data") : ok("Connected")}</span>
   <select id="mode" class="hide-sm" aria-label="Layout">${["command","mobile","wall"].map((v,i)=>`<option value="${v}" ${this.layout===v?"selected":""}>${["Command Centre","Mobile Watch","Wall Display"][i]}</option>`).join("")}</select><div class="location">${ico("pin", 16)}<select id="place" aria-label="Monitoring location">${d.places.map((p) => `<option value="${esc(p.id)}" ${this.place.id === p.id ? "selected" : ""}>${esc(p.name)}</option>`).join("")}</select></div></header>
   <nav>${[0,8,7,1,9,12,6,13,10,2,3,4,5,11].map(i=>btn("tab:"+i,tabs[i][1],tabs[i][0],i===this.tab?"active":"",tabs[i][0])).join("")}</nav>
   ${notes.length ? `<div role="status" class="banner">${notes.map(esc).join(" · ")}</div>` : ""}
   <div class="pending-action" role="status" aria-live="polite"></div><main class="content">${this.widget?this.moduleContent():`${this.tab===0&&!this.past?this.overview7()+btn("toggle",null,"Toggle overview","fold",this.minimal?"Show overview":"Collapse"):""}${this.tab < 2 ? `<div class="board"><div class="stack">${this.mapView()}${this.timeline()}${this.past ? this.compareDays() : this.summary()}</div><div class="stack side">${this.sidebar()}</div></div>` : [null, null, () => this.station()+this.weather(), () => this.alerts()+this.deliveryEditor(), () => this.health5()+this.satellite()+this.sources(), () => this.preparedness()+this.help(),()=>this.propertyDetails()+this.placesView(),()=>this.investigation()+this.activity()+this.hotspots(),()=>this.windLab()+this.outlook()+this.station(),()=>this.fireWeather()+this.weatherExtra(),()=>this.national(),()=>this.drill(),()=>this.household()+this.air(),()=>this.annual()][this.tab]()}`}</main>
   <footer><span>Heat detections are unconfirmed. Missing observations never mean a fire is out.</span><span class="footlinks">${link("https://firms.modaps.eosdis.nasa.gov/", "NASA FIRMS")}${link("https://open-meteo.com/", "Open-Meteo · CAMS")}</span></footer></div>`;
    const canvas = this.root.querySelector("canvas");
    if (canvas) this.map.attach(canvas);if(this.past)this.attachComparison();
    if(this.isAf)localize(this.root);
    const nav=this.root.querySelector("nav");if(nav) nav.scrollLeft=Math.max(0,nav.querySelector(".active").offsetLeft-nav.clientWidth/2);
  }
}

class CommandBase extends commandCentre(horizon(consoleViews(FireWatchBase,{btn,ico,fmt,stamp,direction,esc,tm,polar,day,title,tone}),{btn,ico,esc,fmt,polar,stamp,tm,title,date,names,localize}),{btn,ico,esc,fmt,polar,stamp,tm,title,date,names,localize}){}
class ReviewBase extends reviewDesk(CommandBase,{btn,esc,fmt,stamp,tm,polar,title,localize}){}
class StudioBase extends studioDesk(ReviewBase,{btn,esc,fmt,stamp,tm,polar,title,localize}){}
class ObservationBase extends observatoryDesk(StudioBase,{btn,esc,fmt,stamp,tm,polar,title,localize}){}
class MissionBase extends missionDesk(ObservationBase,{btn,esc,fmt,stamp,tm,polar,title,localize}){}
class SituationBase extends situationDesk(MissionBase,{btn,esc,fmt,tm,stamp,title,polar,Atlas}){}
const EvidenceBase=command9(SituationBase,{btn,esc,fmt,tm,stamp,title,polar});
class HouseholdBase extends command10(EvidenceBase,{btn,esc,fmt,tm,stamp,title,polar}){}
class AirBase extends command13(command12(command11(HouseholdBase,{btn,esc,fmt,tm,stamp,direction,polar,styles}),{btn,esc,fmt,tm,stamp,direction,polar}),{btn,esc,fmt,tm,stamp,polar,localize}){}
class FireWatch extends daily21(readiness(airReview(AirBase,{esc,tm,stamp,fmt}),{esc}),{esc,stamp,fmt}){}
class Editor extends HTMLElement {
  constructor() {
    super();
    this.root = this.attachShadow({ mode: "open" });
    this.root.addEventListener("change", (e) => {
      const v = e.target;
      this.cfg = { ...this.cfg };
      if (v.dataset.layer)
        this.cfg.layers = { ...defaults, ...this.cfg.layers, [v.dataset.layer]: v.checked };
      else if (v.type === "checkbox") this.cfg[v.name] = v.checked;
      else if (v.value) this.cfg[v.name] = v.value;
      else delete this.cfg[v.name];
      this.dispatchEvent(
        new CustomEvent("config-changed", { detail: { config: this.cfg }, bubbles: true, composed: true }),
      );
    });
  }
  set hass(hass) {
    if (this.got || !hass) return;this.language=hass.language;
    this.got = true;
    hass
      .callWS({ type: "ha_fire_watch_za/dashboard", action: "places" })
      .then((d) => {
        this.places = d.places;
        this.show();
      })
      .catch(() => {});
  }
  setConfig(c) {
    this.cfg = c;
    this.show();
  }
  show() {
    const c = this.cfg || {},
      ls = { ...defaults, ...c.layers };
    const menu = (key, name, options) =>
      `<label>${name}<select name="${key}">${options.map(([k, v]) => `<option value="${esc(k)}" ${String(c[key]??(key==="theme"?"auto":"")) === k ? "selected" : ""}>${esc(v)}</option>`).join("")}</select></label>`;
    this.root.innerHTML = `<style>label{display:flex;gap:12px;align-items:center;justify-content:space-between;margin:12px 0}select{font:inherit;max-width:65%;padding:8px;color:var(--primary-text-color,inherit);background:var(--card-background-color,Canvas);border:1px solid var(--divider-color,currentColor);border-radius:8px}input{width:18px;height:18px}</style>
  ${menu("place", "Location", [["", "First location"], ...(this.places || []).map((p) => [p.id, p.name])])}
  ${menu("language","Language / Taal",[["","Automatic"],["af","Afrikaans"],["en","English"]])}
    ${menu("widget","Card content",[["","Full dashboard"],["overview","Overview"],["map","Map"],["smoke","Smoke"],["weather","Weather"],["properties","Properties"],["air","Air quality"],["timeline","Timeline"],["status","Status strip"],["compass","Wind compass"],["exposure","Smoke exposure outlook"],["nearest","Nearest detection"],["health","Provider health"],["history","Mini fire history"],["corridor","Wind corridor"],["accuracy","Forecast accuracy"],["comparison","Property comparison"],["evidence","Smoke evidence"],["outlook48","Exposure timeline"],["sources","Aligned observations"],["maintenance","Recovery centre"],["influence","Smoke influence"],["investigation","Investigation timeline"],["matrix","Property matrix"],["rooms","Room air quality"],["confidence","Forecast confidence"],["briefing","Fire Watch briefing"]])}
  <label>Shared screen · anonymous counts only<input type="checkbox" name="shared17" ${c.shared17?"checked":""}></label>
  ${menu("display14","Command Centre 11",[["command","Command Centre"],["everyday","Everyday"],["situation","Situation Room"]])}
  ${menu("order","First section",[["","Overview"],["map","Map"]])}
  ${menu("mapSize","Map size",[["","Standard"],["large","Large"]])}
  <label>Rotate wall views<input type="checkbox" name="rotate" ${c.rotate?"checked":""}></label>
  ${menu("interval8","Wall rotation",[["","Default · 45 s"],...["15","30","45","60","120","300"].map(s=>[s,s+" s"])])}
  <label>Focus on new wall alerts<input type="checkbox" name="focus8" ${c.focus8?"checked":""}></label>
  <label>Compact header<input type="checkbox" name="compact" ${c.compact?"checked":""}></label>
  ${menu("layout","Layout",[["command","Command Centre"],["mobile","Mobile Watch"],["wall","Wall Display"]])}
  <label>High contrast<input type="checkbox" name="contrast" ${c.contrast?"checked":""}></label><label>Remember map view on this browser<input type="checkbox" name="remember" ${c.remember?"checked":""}></label>
  ${menu("theme", "Appearance", [
    ["auto", "Home Assistant"],
    ["dark", "Ember Dark"],["night","Satellite Night"],
    ["light", "Daylight"],
  ])}
  ${menu("range", "Playback window", [
    ["24", "24 hours"],
    ["48", "48 hours"],
    ["168", "7 days"],["336","14 days"],["720","30 days"],["1440","60 days"],["2160","90 days"],
  ])}
  <label>Start at national view<input type="checkbox" name="national" ${c.national ? "checked" : ""}></label>
  <h3>Visible layers</h3>${Object.entries(features)
    .map(
      ([k, v]) => `<label>${v}<input type="checkbox" data-layer="${k}" ${ls[k] ? "checked" : ""}></label>`,
    )
    .join("")}
  <label>Reduced motion<input type="checkbox" name="reduced" ${c.reduced?"checked":""}></label><label>Colour-blind palette<input type="checkbox" name="accessible" ${c.accessible?"checked":""}></label><small>Street tiles share the viewed area with OpenStreetMap. GWIS requests use a national extent. Alert rules are managed in integration settings.</small>`;
    if((c.language||this.language)==="af")localize(this.root);
  }
}
if (!customElements.get("fire-watch-za")) {
  customElements.define("fire-watch-za", FireWatch);
  customElements.define("fire-watch-za-editor", Editor);
  window.customCards = window.customCards || [];
  for(const widget of ["overview","map","smoke","weather","properties","air","timeline","status","compass","exposure","nearest","health","history","corridor","accuracy","comparison","evidence","outlook48","sources","maintenance","influence","investigation","matrix","rooms","confidence","briefing"]){
    const type="fire-watch-za-"+widget;
    class MiniView extends FireWatch {
      static getStubConfig(){return {widget,theme:"auto",range:24}}
      setConfig(cfg){super.setConfig({...cfg,widget})}
    }
    if(!customElements.get(type))customElements.define(type,MiniView);
    window.customCards.push({type,name:"Fire Watch ZA · "+widget,description:"Fire Watch ZA",preview:false});
  }
  window.customCards.push({
    type: "fire-watch-za",
    name: "Fire Watch ZA",
    description: "Satellite heat, wind-aware smoke estimates and historical playback.",
    preview: true,
  });
}
