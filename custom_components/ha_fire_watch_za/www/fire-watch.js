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
  N20: "VIIRS · NOAA-20",
  N21: "VIIRS · NOAA-21",
  MODIS: "MODIS",
  radius: "Monitoring radius",
  places: "Saved locations",
  wind: "Wind at location",
  streets: "Street map · online",
  danger: "GWIS danger · online",
};
const defaults = {
  N20: true,
  N21: true,
  MODIS: true,
  radius: true,
  places: true,
  wind: true,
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
];
const names = {
  detection: "Heat detection",
  particles: "Regional PM2.5",
  smoke: "Possible smoke",
  stale: "Provider delayed",
};
const ok = (text) => `<span class="pill ok"><i class="dot"></i>${text}</span>`;
const warn = (text) => `<span class="pill">${text}</span>`;
const external = `<div class="links">${link("https://www.weathersa.co.za/forecast/FireIndex", "SAWS fire danger")}${link("https://gwis.jrc.ec.europa.eu/apps/gwis_current_situation/", "GWIS")}${link("https://afis.co.za/", "AFIS")}</div>`;
class FireWatch extends HTMLElement {
  constructor() {
    super();
    this.root = this.attachShadow({ mode: "open" });
    this.map = new Atlas(this);
    this.tab = 0;
    this.span = 24;
    this.speed = 1;
    this.limit = 30;
    this.cursor = null;
    this.config = {};
    this.layers = { ...defaults };
    this.root.addEventListener("click", (e) => {
      const b = e.target.closest("[data-do]");
      if (b) this.click(b.dataset.do);
    });
    this.root.addEventListener("change", (e) => this.change(e.target));
    this.root.addEventListener("input", (e) => {
      if (e.target.id === "scrub") {
        this.stop();
        if (!this.past) {
          this.cursor = +e.target.value;
          this.root.querySelector(".forecast-layer")?.remove();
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
    this.config = cfg;
    this.span = +cfg.range || 24;
    this.layers = { ...defaults, ...cfg.layers };
    this.idPlace = cfg.place;
    this.map.z = null;
    this.render();
  }
  set hass(hass) {
    this._hass = hass;
    if (!this.data && this.isConnected && !this.error) this.read();
  }
  connectedCallback() {
    this.start();
    this.read();
  }
  disconnectedCallback() {
    this.stop();
    clearInterval(this.timer);
    clearTimeout(this.retry);
    this.map.resize?.disconnect();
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
          date(this.data.now).slice(0, 10))
    );
  }
  mapError(src) {
    const m = this.root.querySelector("#maperror");
    if (m) m.textContent = src.includes("effis") ? "GWIS layer unavailable" : "Map detail unavailable";
  }
  async read(action = "read", row) {
    if (this.pending || !this._hass || this.data?.demo) return;
    this.pending = true;
    try {
      const cmd = { type: "ha_fire_watch_za/dashboard", action };
      if (action !== "read") cmd.place = this.place.id;
      if (row != null) cmd.row = row;
      else if (action === "read" && this.data) cmd.revision = this.data.revision;
      if (action === "mute") cmd.revision = this.data.revision;
      const d = await this._hass.callWS(cmd);
      if (!d.rows) d.rows = this.data.rows;
      this.data = d;
      this.error = null;
      if (action !== "read")
        this.message = {
          mute: "Muted for 24 hours",
          clear: "Mutes cleared",
          test: "Test sent",
          refresh: "Refresh checked against provider limits",
        }[action];
    } catch (e) {
      this.stop();
      this.error =
        action === "read"
          ? "Disconnected · displayed data may be stale"
          : e.message || "Action unavailable";
    } finally {
      this.pending = false;
    }
    if (!this.playing || this.error) this.render();
    if (this.data && !Object.keys(this.data.snap).length && this.isConnected) {
      clearTimeout(this.retry);
      this.retry = setTimeout(() => this.read(), 8000);
    }
  }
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
    this.visible = this.data.rows.filter((r) => this.layers[r[3]] && r[0] <= to && r[0] > from);
    this.near = this.visible.filter(
      (r) =>
        Math.abs(r[1] - this.place.location.latitude) < 2 &&
        polar(this.place.location, r)[0] <= this.place.radius,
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
      if (next >= this.data.now) this.stop();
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
    this.root.querySelector(".switch-time").innerHTML = this.timeButtons();
    this.root.querySelector(".mapstate").innerHTML = this.mapState();
    this.root.querySelector(".legend").style.display = "";
    this.root.querySelector('[data-do="live"]').textContent = "Go live";
    this.root.querySelector(".selected")?.remove();
    this.root.querySelector(".side").innerHTML = this.sidebar();
    this.root
      .querySelectorAll(".bars i")
      .forEach(
        (n, i) =>
          (n.style.opacity =
            (i + 1) / 48 > (this.end - Number(el.min)) / (this.data.now - Number(el.min)) ? ".26" : "1"),
      );
    this.map.draw();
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
  change(el) {
    if (el.id === "place") {
      this.idPlace = el.value;
      this.map.z = null;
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
    if (a === "tab") {
      this.stop();
      this.tab = +b;
      this.popup = false;
      this.selected = null;
      if (this.tab === 1) this.cursor ??= this.data.now;
      else this.cursor = null;
    } else if (a === "span") {
      this.stop();
      this.span = Number(b);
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
      this.stop();
      this.cursor = null;
      this.tab = 0;
      this.selected = null;
    } else if (a === "prev" || a === "next") {
      this.stop();
      this.cursor = Math.max(
        this.data.now - this.span * 3600,
        Math.min(this.data.now, this.end + (a === "prev" ? -1 : 1) * this.span * 75),
      );
      this.selected = null;
    } else if (a === "play") {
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
        this.data.rows.find((r) => r.slice(0, 4).join() === this.snap.smoke.row.slice(0, 4).join()) ||
          this.snap.smoke.row,
      );
      return;
    }
    this.render();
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
    const min = this.data.now - 3600 * this.span,
      bins = Array(48).fill(0);
    for (const r of this.data.rows)
      if (
        r[0] >= min &&
        r[0] <= this.data.now &&
        this.layers[r[3]] &&
        polar(this.place.location, r)[0] <= this.place.radius
      )
        bins[Math.min(47, Math.floor((r[0] - min) / (75 * this.span)))]++;
    const max = Math.max(...bins, 1);
    return `<section class="card timeline">${title("Detection playback", "clock", `<div class="switch">${(this.data.history ? [24, 48, 168] : [24]).map((n) => btn("span:" + n, null, n + " hours", this.span === n ? "active" : "", n === 168 ? "7 days" : n + "h")).join("")}</div>`)}
   <div class="chart"><div class="bars">${bins.map((v, i) => `<i title="${v} observations" style="height:${v ? Math.max(12, (100 * v) / max) : 4}%;opacity:${(i + 1) / 48 > (this.end - min) / (this.span * 3600) ? 0.26 : 1}"></i>`).join("")}</div><input type="range" id="scrub" aria-label="Historical observations in SAST" min="${min}" max="${this.data.now}" step="${this.span * 75}" value="${this.end}"></div>
   <div class="ticks">${[0, 1, 2, 3, 4].map((n) => `<span>${n === 4 ? "Now" : (this.span > 24 ? day : tm)(min + 900 * n * this.span)}</span>`).join("")}</div>
   <div class="toolbar"><div class="row switch-time">${this.timeButtons()}</div><select aria-label="Playback speed" id="speed">${[1, 2, 4].map((n) => `<option value="${n}" ${n === this.speed ? "selected" : ""}>${n}×</option>`).join("")}</select><strong class="stamp">${stamp(this.end)}</strong>${btn("live", null, "Return to live", "blue", this.past ? "Go live" : "Live")}</div></section>`;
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
      details = `<div class="selected"><div class="row"><b>Satellite heat detection</b>${btn("close", "close", "Close details")}</div><p>${stamp(row[0])} SAST · ${esc(row[5])} · ${esc(row[6])}<br>Confidence · ${esc(row[4])} · ${row[3] === "MODIS" ? "1 km" : "375 m"} pixel<br>${at(this.place.location)} from ${esc(this.place.name)}<br>${at(this.data.home)} from HA Home<br>${row[1].toFixed(4)}, ${row[2].toFixed(4)}</p>
    <div style="margin:10px 0">${link("https://www.google.com/maps/@?api=1&map_action=map&center=" + row[1] + "," + row[2] + "&zoom=16&basemap=satellite", "Satellite close-up")}</div><small>Unconfirmed · map imagery may predate detection.</small>${admin && !this.past ? btn("mute", "bell", "Mute nearby heat and smoke for 24 hours", "", "Mute 1 km area for 24h") : ""}</div>`;
    }
    return `<div class="map"><canvas tabindex="0" aria-label="Observation map. Use arrow keys to pan, plus and minus to zoom. Nearby observations listed separately."></canvas>
    <div class="float"><div class="glass">${btn("fit", "gps", "Fit monitoring radius", "", "Local")}${btn("national", "map", "South Africa", "", "ZA")}</div><div class="glass mapstate">${this.mapState()}</div><div class="glass">${btn("layers", "layers", "Map layers", this.popup ? "active" : "", '<span class="hide-sm">Layers</span>')}</div></div>
    ${
      this.popup
        ? `<div class="pop"><b>Map layers</b>${Object.entries(features)
            .map(
              ([k, v]) =>
                `<label><input type="checkbox" data-layer="${k}" ${this.layers[k] ? "checked" : ""} ${(this.past && ["wind", "danger"].includes(k)) || (this.data.demo && ["danger", "streets"].includes(k)) ? "disabled" : ""}>${v}</label>`,
            )
            .join(
              "",
            )}<small>Display only. Online layers share your viewed area or IP. Wind and forecasts are hidden in replay.</small></div>`
        : ""
    }
    <div class="zoom">${btn("plus", "plus", "Zoom in")}${btn("minus", "minus", "Zoom out")}${btn("fit", "gps", "Centre on location")}</div>
    <div class="legend" style="${row ? "display:none" : ""}"><span class="hide-sm">Confidence</span>${["Low", "Nominal", "High"].map((n, i) => `<span><i class="dot" style="color:${["#ffd770", "#ff953f", "#ff5138"][i]}"></i>${n}</span>`).join("")}</div>
    <div class="credit">${this.layers.streets ? link("https://www.openstreetmap.org/copyright", "© OpenStreetMap contributors") : "Mapzen · geoBoundaries"} · NASA FIRMS <span id="maperror"></span></div>${details}</div>
    ${this.layers.danger && !this.past && !this.data.demo ? `<div class="card pad row forecast-layer"><div><b>GWIS · ECMWF FWI</b><p>${day(this.end)} · Global forecast, separate from SAWS. © European Union, map reprojected.</p></div><img style="background:white" src="${esc(this.fwiURL(true))}" alt="GWIS forecast legend"></div>` : ""}`;
  }

  summary() {
    const s = this.snap;
    return `<section class="card pad overview">${title("Local conditions", "sun", "<small>Forecast · SAST</small>")}<div class="metrics"><div><small>Temperature</small><b>${fmt(s.temperature, " °C")}</b></div><div><small>Relative humidity</small><b>${fmt(s.humidity, "%")}</b></div><div><small>Rain this hour</small><b>${fmt(s.rain, " mm", 1)}</b></div></div><div class="divider">${external}</div></section>`;
  }
  wind() {
    const s = this.snap,
      q = s.smoke;
    return `<section class="card pad wind">${title("Wind & smoke", "wind", q ? warn("Possible") : s.possible === false ? ok("No match") : warn("Unknown"))}
   <div class="reading"><div><div class="big">${fmt(s.wind)} <small>km/h</small></div><h3 class="blue">From ${direction(s.direction)} · ${fmt(s.direction, "°")}</h3><p>Gusts ${fmt(s.gust, " km/h")}</p></div>
    <svg class="compass" viewBox="-60 -60 120 120" role="img" aria-label="Arrow points downwind">
     <circle r="45" fill="#5db6ff08" stroke="#7cb7dd40"/><circle r="39" fill="none" stroke="#89bcd8" stroke-width="4" stroke-dasharray="1 6.66" />
     ${["N", "E", "S", "W"].map((d, i) => `<text x="${[0, 53, 0, -53][i]}" y="${[-49, 4, 57, 4][i]}" font-size="10" font-weight="600" fill="var(--dim)" text-anchor="middle">${d}</text>`).join("")}
     ${s.direction != null && s.wind >= 5 ? `<g transform="rotate(${s.direction})"><path d="M0 33 -11 -15 0 -7 11 -15Z" fill="var(--blue)"/><path d="M0 33V-7L11-15Z" fill="#2e94cb"/></g>` : ""}
     ${q ? `<circle cx="0" cy="-39" r="5" fill="#ff9046" transform="rotate(${q.bearing})"/>` : ""}</svg></div>
   <div class="notice ${q ? "" : "neutral"}"><b>${q ? `Possible smoke · ${tm(q.start)}–${tm(q.end)}` : s.possible === false ? "No matching winds" : "Estimate unavailable"}</b>
    <p>${q ? `Heat ${q.km} km ${direction(q.bearing)} at ${tm(q.row[0])}. Forecast wind could carry smoke towards ${esc(this.place.name)}. Exposure unverified.` : s.possible === false ? "No current match for the selected rules. Local smoke remains possible." : "Requires recent feeds and wind forecasts. Check Sources."}</p>
    <details><summary>${q ? "Why this alert?" : "How it works"}</summary><p>${q ? `${esc(q.row[3])} · ${esc(q.row[4])} confidence. From ${fmt(q.direction, "°")} at ${fmt(q.wind, " km/h")}. PM2.5 ${fmt(q.pm, " µg/m³", 1)}. ` : ""}Within 0.5–25 km and your radius, two forecast hours aligned within 30° at 5+ km/h. Heat must be under six hours old. This is a wind estimate. No smoke arrival time or fire spread is predicted.</p>${q ? btn("alertrow", "pin", "Zoom to observation", "", "Show heat source") : ""}</details></div>
  </section>`;
  }
  air() {
    const s = this.snap,
      hs = s.hours || [],
      p = this.place;
    const local = this._hass?.states?.[p.local_pm],
      max = Math.max(5, ...hs.map((h) => h.pm || 0));
    return `<section class="card pad air">${title("Regional PM2.5", "air", "<small>24h forecast</small>")}
   <div class="row"><div class="big">${fmt(s.pm, "", 1)} <small>µg/m³</small></div><div style="text-align:right"><p>Next 6h peak</p><b class="${s.peak >= p.threshold ? "accent" : "blue"}">${fmt(s.peak, " µg/m³", 1)}</b></div></div>
   ${s.pm != null ? `<svg class="spark" role="img" aria-label="24-hour PM2.5 forecast" viewBox="0 0 288 50" preserveAspectRatio="none">${hs.map((h, i) => (h.pm == null ? "" : `<rect x="${i * 12 + 1}" width="9" y="${47 - (42 * h.pm) / max}" height="${(42 * h.pm) / max + 1}" rx="2" fill="${h.pm >= p.threshold ? "var(--orange)" : "var(--blue)"}" opacity="${i < 6 ? 1 : 0.57}"><title>${tm(h.time)} · ${h.pm}</title></rect>`)).join("")}</svg>` : "<p>Regional forecast unavailable</p>"}
   <p>CAMS · ~45 km grid · includes all particle sources</p>${p.local_pm ? `<div class="divider">Household sensor · <b>${esc(local?.state || "Unavailable")} ${esc(local?.attributes?.unit_of_measurement)}</b><p>Updated ${local?.last_updated ? stamp(Date.parse(local.last_updated) / 1000) : "unknown"}</p></div>` : ""}
   <div class="row divider air-extra"><span>${fmt(s.temperature, " °C")}</span><span>${fmt(s.humidity, "% RH")}</span><span>${fmt(s.rain, " mm", 1)} rain</span></div></section>`;
  }
  observations() {
    return `<section class="card observations"><div class="row" style="padding:14px 16px"><h3>Nearby observations</h3>${warn(this.near.length + " · " + this.place.radius + " km")}</div>
   <div class="scroll">${
     this.near
       .slice(0, this.limit)
       .map((r, i) => {
         const [km, b] = polar(this.place.location, r);
         return `<button class="obs" data-do="select:${i}"><i class="dot" style="color:${["#ffd770", "#ff953f", "#ff5138"][tone(r)]}"></i><span><strong>${km.toFixed(1)} km ${direction(b)}</strong><br><small>${esc(r[3])} · ${esc(r[4])} confidence</small></span><span>${tm(r[0])}<br><small>${day(r[0])}</small></span></button>`;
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
      ? this.observations() + this.coverage()
      : this.wind() + this.air() + this.observations();
  }
  weather() {
    return `<div class="grid">${this.wind()}${this.air()}</div><section class="card pad">${title("Hourly forecast · SAST", "sun")}${external}<div class="table"><table><thead><tr>${["Time", "°C", "RH %", "Rain mm", "Wind km/h", "From", "Gust km/h", "PM2.5 µg/m³"].map((x) => "<th>" + x + "</th>").join("")}</tr></thead><tbody>${(this.snap.hours || []).map((h) => `<tr>${[tm(h.time), fmt(h.temperature, "", 1), fmt(h.humidity), fmt(h.rain, "", 1), fmt(h.wind), direction(h.direction), fmt(h.gust), fmt(h.pm, "", 1)].map((x) => "<td>" + x + "</td>").join("")}</tr>`).join("")}</tbody></table></div><p class="divider">Open-Meteo and CAMS model forecasts. Missing values are shown as dashes.</p></section>`;
  }
  alerts() {
    const p = this.place,
      s = this.snap;
    return `<div class="grid"><section class="card pad">${title("Phone alerts", "bell", p.targets && p.alerts.length ? ok("Enabled") : warn("Off"))}
   <div class="metrics"><div><small>Radius</small><b>${p.radius} km</b></div><div><small>Cooldown</small><b>${p.cooldown} min</b></div><div><small>Devices</small><b>${p.targets}</b></div></div>
   <div class="list">${p.alerts.map((x) => names[x]).join(" · ") || "No events selected"}<p>Quiet hours · ${esc(p.start.slice(0, 5))}–${esc(p.end.slice(0, 5))} SAST</p><p>PM2.5 threshold · ${p.threshold} µg/m³ · ${p.require_pm ? "required for smoke" : "independent of smoke"}</p></div>
   <p>Change places, sensors and notifications under Settings → Devices & services → Fire Watch ZA → Configure.</p>
   ${p.targets ? btn("test", "bell", "Send a test notification", "ghost divider", "Send test") : ""}</section>
   <section class="card pad">${title("Alert preview", "clock")}<div class="big">${s.preview ?? "—"} <small>potential detection alerts</small></div>
   <p>Based on available ${this.data.history ? "seven-day" : "24-hour"} history, acquisition times, quiet hours, mutes, confidence and cooldown. Excludes forecast alerts, digests and delivery delays. No messages are sent by the preview.</p>
   <div class="divider"><h3>Muted sources · ${s.mutes?.length || 0}</h3><p>Open a current observation to mute a 1 km area for 24 hours. Mutes affect detection and smoke matching here. Markers stay visible.</p>${(s.mutes || []).map((m) => `<p>${m[0]}, ${m[1]} · until ${stamp(m[2])}</p>`).join("")}${s.mutes?.length ? btn("clear", null, "Clear all mutes", "ghost", "Clear all mutes") : ""}</div></section></div>
   <section class="card pad">${title("Recent trigger activity", "radar")}<p>Since setup or reload. Triggers are independent of phone delivery and quiet hours.</p>${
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
   <p>Times in SAST · Last check is separate from acquisition and publication. Local request counts include retries. Remote quota remaining is unknown.</p>
   ${Object.entries(this.data.health)
     .map(
       ([
         k,
         h,
       ]) => `<div class="list"><div class="row"><b>${features[k] || { weather: "Open-Meteo · Weather", air: "Open-Meteo · CAMS global" }[k]}</b>${h.failed ? warn(h.error || "Delayed") : ok("Current")}</div>
   <p>Last attempted ${stamp(h.attempt)} · Validated ${stamp(h.ok)} · ${h.valid_until ? "Forecast expires " + stamp(h.valid_until) : "Published " + stamp(h.published)}</p><p>${h.calls || 0} calls · ${h.minutes} min interval · Next eligible ${stamp(h.due)}</p></div>`,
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
      this.root.innerHTML = `<style>${styles}</style><div class="frame pad">Fire Watch ZA · ${esc(this.error || "Connecting…")}</div>`;
      return;
    }
    const d = this.data,
      failed = Object.entries(d.health)
        .filter(([, h]) => h.failed)
        .map(([k]) => k);
    if (!d.history) this.span = 24;
    if (this.data.rows && this.selected && !this.data.rows.includes(this.selected))
      this.selected = this.data.rows.find((r) => r.slice(0, 4).join() == this.selected.slice(0, 4).join());
    this.compute();
    const theme =
      this.config.theme === "light" ||
      (this.config.theme === "auto" && this._hass?.themes?.darkMode === false)
        ? "light"
        : "";
    const last = Math.min(...["N20", "N21", "MODIS"].map((k) => d.health[k]?.ok || 0));
    const notes = [
      this.error,
      this.message,
      failed.length ? "Unavailable or delayed · " + failed.join(", ") + " · coverage incomplete" : "",
      d.truncated ? "History truncated to 75,000 observations" : "",
      d.notification_error ? "Phone delivery failed. Verify Companion App settings." : "",
      !Object.keys(d.snap).length ? "Waiting for the first provider checks…" : "",
    ].filter(Boolean);
    this.map.resize?.disconnect();
    this.root.innerHTML = `<style>${styles}</style><div class="frame ${theme}">
   <header><img src="${this.asset("mark.svg")}" alt=""><div class="grow"><h1>Fire Watch <span>ZA</span></h1><small>${d.demo ? "Fictional sample · " : ""}FIRMS ${last ? tm(last) + " SAST" : "pending"}</small></div>
   <span class="hide-sm">${d.demo ? warn("Demo") : failed.length ? warn("Partial data") : ok("Connected")}</span>
   <div class="location">${ico("pin", 16)}<select id="place" aria-label="Monitoring location">${d.places.map((p) => `<option value="${esc(p.id)}" ${this.place.id === p.id ? "selected" : ""}>${esc(p.name)}</option>`).join("")}</select></div></header>
   <nav>${tabs.map(([n, img], i) => btn("tab:" + i, img, n, i === this.tab ? "active" : "", n)).join("")}</nav>
   ${notes.length ? `<div role="status" class="banner">${notes.map(esc).join(" · ")}</div>` : ""}
   <main class="content">${this.tab < 2 ? `<div class="board"><div class="stack">${this.mapView()}${this.timeline()}${this.past ? "" : this.summary()}</div><div class="stack side">${this.sidebar()}</div></div>` : [null, null, () => this.weather(), () => this.alerts(), () => this.sources(), () => this.help()][this.tab]()}</main>
   <footer><span>Heat detections are unconfirmed. Missing observations never mean a fire is out.</span><span class="footlinks">${link("https://firms.modaps.eosdis.nasa.gov/", "NASA FIRMS")}${link("https://open-meteo.com/", "Open-Meteo · CAMS")}</span></footer></div>`;
    const canvas = this.root.querySelector("canvas");
    if (canvas) this.map.attach(canvas);
  }
}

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
    if (this.got || !hass) return;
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
      `<label>${name}<select name="${key}">${options.map(([k, v]) => `<option value="${esc(k)}" ${String(c[key]) === k ? "selected" : ""}>${esc(v)}</option>`).join("")}</select></label>`;
    this.root.innerHTML = `<style>label{display:flex;gap:12px;align-items:center;justify-content:space-between;margin:12px 0}select{font:inherit;max-width:65%;padding:8px}input{width:18px;height:18px}</style>
  ${menu("place", "Location", [["", "First location"], ...(this.places || []).map((p) => [p.id, p.name])])}
  ${menu("theme", "Appearance", [
    ["auto", "Home Assistant"],
    ["dark", "Dark"],
    ["light", "Light"],
  ])}
  ${menu("range", "Playback window", [
    ["24", "24 hours"],
    ["48", "48 hours"],
    ["168", "7 days"],
  ])}
  <label>Start at national view<input type="checkbox" name="national" ${c.national ? "checked" : ""}></label>
  <h3>Visible layers</h3>${Object.entries(features)
    .map(
      ([k, v]) => `<label>${v}<input type="checkbox" data-layer="${k}" ${ls[k] ? "checked" : ""}></label>`,
    )
    .join("")}
  <small>Street tiles share the viewed area with OpenStreetMap. GWIS requests use a national extent. Alert rules are managed in integration settings.</small>`;
  }
}
if (!customElements.get("fire-watch-za")) {
  customElements.define("fire-watch-za", FireWatch);
  customElements.define("fire-watch-za-editor", Editor);
  window.customCards = window.customCards || [];
  window.customCards.push({
    type: "fire-watch-za",
    name: "Fire Watch ZA",
    description: "Satellite heat, wind-aware smoke estimates and historical playback.",
    preview: true,
  });
}
