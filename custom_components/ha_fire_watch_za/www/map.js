import { outlines } from "./outline.js";
const DEG = Math.PI / 180;
const cities = [
  ["Cape Town", -33.92, 18.42],
  ["Johannesburg", -26.2, 28.05],
  ["Durban", -29.86, 31.02],
  ["Gqeberha", -33.96, 25.6],
  ["Bloemfontein", -29.12, 26.22],
  ["Polokwane", -23.9, 29.45],
  ["Kimberley", -28.74, 24.77],
  ["Mbombela", -25.47, 30.98],
  ["Upington", -28.45, 21.24],
  ["George", -33.96, 22.46],
  ["East London", -33, 27.9],
  ["Pretoria", -25.74, 28.19, 7],
  ["Mahikeng", -25.86, 25.64],
  ["Stellenbosch", -33.936, 18.86, 9],
  ["Paarl", -33.73, 18.96, 9],
  ["Somerset West", -34.08, 18.85, 10],
  ["Atlantis", -33.57, 18.49, 9],
  ["Worcester", -33.65, 19.44, 8],
  ["Grabouw", -34.15, 19.02, 10],
  ["Muizenberg", -34.11, 18.47, 10],
  ["Hout Bay", -34.04, 18.36, 11],
  ["Bellville", -33.9, 18.63, 11],
  ["Milnerton", -33.87, 18.5, 11],
  ["Hermanus", -34.42, 19.24, 9],
  ["Malmesbury", -33.46, 18.73, 9],
  ["Franschhoek", -33.91, 19.12, 10],
];
export function polar(loc, r) {
  const a = loc.latitude * DEG,
    b = r[1] * DEG,
    d = (r[2] - loc.longitude) * DEG;
  const km =
    12742 *
    Math.asin(Math.sqrt(Math.sin((a - b) / 2) ** 2 + Math.cos(a) * Math.cos(b) * Math.sin(d / 2) ** 2));
  return [
    km,
    (360 +
      Math.atan2(
        Math.sin(d) * Math.cos(b),
        Math.cos(a) * Math.sin(b) - Math.sin(a) * Math.cos(b) * Math.cos(d),
      ) /
        DEG) %
      360,
  ];
}
const xlon = (x) => 0.5 + x / 360,
  ylat = (y) => 0.5 - Math.asinh(Math.tan(y * DEG)) / (2 * Math.PI);
const inv = (y) => Math.atan(Math.sinh((0.5 - y) * 2 * Math.PI)) / DEG;
export const tone = (r) =>
  r[3] === "MODIS" ? (r[4] >= 80 ? 2 : r[4] >= 30 ? 1 : 0) : ["low", "nominal", "high"].indexOf(r[4]);
const colors = ["#ffd770", "#ff953f", "#ff7436"];
export class Atlas {
  constructor(card) {
    this.card = card;
    this.pics = new Map();
    this.hits = [];
    this.points = new Map();
  }
  focus(lat, lon, z) {
    this.x = xlon(lon);
    this.y = ylat(lat);
    this.z = z;
  }
  zoom(n, dx = 0, dy = 0) {
    const old = 256 * 2 ** this.z;
    this.z = Math.min(18, Math.max(4, this.z + n));
    const f = 1 / old - 1 / (256 * 2 ** this.z);
    this.x += dx * f;
    this.y += dy * f;
    this.draw();
  }
  fit(national = false) {
    const el = this.el;
    if (!el) return;
    const size = Math.max(190, Math.min(el.clientWidth, el.clientHeight));
    const { latitude, longitude } = this.card.place.location;
    if (national) this.focus(-28.7, 24.5, Math.log2((size * 360) / 19 / 256));
    else
      this.focus(
        latitude,
        longitude,
        Math.min(
          13,
          Math.log2((size * 40075 * Math.cos(latitude * DEG)) / (this.card.place.radius * 2.75 * 256)),
        ),
      );
    this.draw();
  }
  attach(el) {
    this.el = el;
    this.points.clear();
    const xy = (e) => [e.clientX, e.clientY];
    let drag = false,
      span = 0;
    const gap = () => {
      const [a, b] = this.points.values();
      return Math.hypot(a[0] - b[0], a[1] - b[1]);
    };
    el.onpointerdown = (e) => {
      el.setPointerCapture(e.pointerId);
      this.points.set(e.pointerId, xy(e));
      drag = this.points.size > 1;
      if (drag) span = gap();
    };
    el.onpointermove = (e) => {
      const p = this.points.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p[0],
        dy = e.clientY - p[1];
      if (!drag && Math.hypot(dx, dy) < 4) return;
      drag = true;
      this.points.set(e.pointerId, xy(e));
      if (this.points.size === 2) {
        const next = gap();
        if (span && next) this.zoom(Math.log2(next / span));
        span = next;
        return;
      }
      const scale = 256 * 2 ** this.z;
      this.x -= dx / scale;
      this.y -= dy / scale;
      this.draw();
    };
    el.onpointercancel = (e) => this.points.delete(e.pointerId);
    el.onpointerup = (e) => {
      this.points.delete(e.pointerId);
      if (drag) return;
      const box = el.getBoundingClientRect();
      if(this.card.drawing||this.card.measure8){
        const scale=256*2**this.z;
        const lon=(this.x+(e.clientX-box.left-box.width/2)/scale-.5)*360;
        const lat=Math.atan(Math.sinh(2*Math.PI*(.5-this.y-(e.clientY-box.top-box.height/2)/scale)))/DEG;
        if(this.card.measure8){this.card.measurePoint8(lon,lat);return}
        if(this.card.drawing.length<64)this.card.drawing.push([+lon.toFixed(6),+lat.toFixed(6)]);
        this.card.render();return;
      }
      const hit = this.hits.find(
        (h) => Math.hypot(e.clientX - box.left - h.x, e.clientY - box.top - h.y) < 19,
      );
      if (!hit) return;
      if (hit.rows.length > 1 && this.z < 17) {
        let r = hit.rows[0];
        this.focus(r[1], r[2], Math.min(18, this.z + 2));
        this.draw();
      } else this.card.select(hit.rows[0]);
    };
    el.onwheel = (e) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      const amount=e.deltaY<0?.5:-.5,dx=e.offsetX-el.clientWidth/2,dy=e.offsetY-el.clientHeight/2;
      if(this.card.config.reduced||matchMedia("(prefers-reduced-motion: reduce)").matches){this.zoom(amount,dx,dy);return}
      let n=0;const glide=()=>{if(this.el!==el||!el.isConnected)return;this.zoom(amount/4,dx,dy);if(++n<4)requestAnimationFrame(glide)};glide();
    };
    el.onkeydown = (e) => {
      if (["+", "-"].includes(e.key)) this.zoom(e.key === "+" ? 1 : -1);
      const delta = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
      if (delta) {
        e.preventDefault();
        this.x += delta[0] / 2 ** (this.z + 2);
        this.y += delta[1] / 2 ** (this.z + 2);
        this.draw();
      }
    };
    this.resize?.disconnect();
    this.resize = new ResizeObserver(() => this.draw());
    this.resize.observe(el);
    if (!this.z) this.fit(this.card.config.national);
    else this.draw();
  }
  image(src) {
    if (!this.pics.has(src)) {
      if (this.pics.size > 100) this.pics.delete(this.pics.keys().next().value);
      const i = new Image();
      this.pics.set(src, i);
      i.onload = () => {
        cancelAnimationFrame(this.raf);
        this.raf = requestAnimationFrame(() => this.draw());
      };
      i.onerror = () => {
        this.card.mapError(src);
        i.failedAt = Date.now();
      };
      i.src = src;
    }
    const i = this.pics.get(src);
    if (i.failedAt) {
      this.card.mapError(src);
      if (Date.now() - i.failedAt > 3600000) this.pics.delete(src);
      return null;
    }
    return i.complete && i.naturalWidth ? i : null;
  }
  draw() {
    const el = this.el;
    if (!el?.isConnected || !this.z) return;
    const w = el.clientWidth,
      h = el.clientHeight,
      ratio = this.card.config.comparison?2:Math.min(devicePixelRatio || 1, 2);
    if (!w || !h) return;
    el.width = w * ratio;
    el.height = h * ratio;
    const ctx = el.getContext("2d"),
      card = this.card,
      L = card.layers,
      loc = card.place.location;
    ctx.scale(ratio, ratio);
    if(card.config.remember && !card.data.demo && !card.past)card.saveView?.(this);
    this.x = Math.max(xlon(14), Math.min(xlon(35), this.x));
    this.y = Math.max(ylat(-20), Math.min(ylat(-37), this.y));
    const s = 256 * 2 ** this.z,
      X = (lng) => w / 2 + (xlon(lng) - this.x) * s,
      Y = (lat) => h / 2 + (ylat(lat) - this.y) * s;
    const left = this.x - w / (2 * s),
      top = this.y - h / (2 * s),
      km = s / (40075 * Math.cos(loc.latitude * DEG));
    const line = (pts, color, width = 1, dash = []) => {
      ctx.beginPath();
      for (const [x, y] of pts) ctx.lineTo(x, y);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.setLineDash(dash);
      ctx.stroke();
      ctx.setLineDash([]);
    };
    const circle = (x, y, r, fill, edge, width = 1) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      if (edge) {
        ctx.strokeStyle = edge;
        ctx.lineWidth = width;
        ctx.stroke();
      }
    };
    const label = (str, x, y, color = "#fff", sz = 12) => {
      ctx.font = `600 ${sz}px "Segoe UI",sans-serif`;
      ctx.textAlign = "center";
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#0a171ee6";
      ctx.lineWidth = 3;
      ctx.strokeText(str, x, y);
      ctx.fillStyle = color;
      ctx.fillText(str, x, y);
    };
    ctx.fillStyle = "#0b1b2a";
    ctx.fillRect(0, 0, w, h);
    for (const [file, z, x, y] of [
      ["relief", 7, 69, 71],
      ["cape", 10, 563, 613],
    ]) {
      if (z === 10 && (this.z < 8 || X(19.65) < 0 || X(17.9) > w || Y(-34.6) < 0 || Y(-33.38) > h))
        continue;
      const im = this.image(card.asset(file + ".webp"));
      if (im)
        ctx.drawImage(
          im,
          (x / 2 ** z - left) * s,
          (y / 2 ** z - top) * s,
          im.width * 2 ** (this.z - z),
          im.height * 2 ** (this.z - z),
        );
    }
    card.paintGround10?.({ctx,w,h,left,top,s});
    if (L.streets && !card.data.demo && !card.playing) {
      const z = Math.floor(this.z),
        step = 2 ** z,
        sz = s / step;
      for (let x = Math.floor(left * step); x < (left + w / s) * step; x++)
        for (let y = Math.floor(top * step); y < (top + h / s) * step; y++) {
          const tile = this.image(`https://tile.openstreetmap.org/${z}/${x}/${y}.png`);
          if (tile)
            ctx.drawImage(
              tile,
              Math.floor((x / step - left) * s),
              Math.floor((y / step - top) * s),
              Math.ceil(sz) + 1,
              Math.ceil(sz) + 1,
            );
        }
    }
    if (L.danger && !card.past && !card.data.demo) {
      const im = this.image(card.fwiURL(false));
      if (im && (im.width !== 850 || im.height !== 650)) card.mapError(card.fwiURL(false));
      if (im && im.width === 850 && im.height === 650) {
        ctx.globalAlpha = 0.56;
        for (let i = 0; i < 650; i++) {
          const y = Y(-22 - i / 50);
          ctx.drawImage(im, 0, i, 850, 1, X(16), y, X(33) - X(16), Y(-22 - (i + 1) / 50) - y + 0.15);
        }
        ctx.globalAlpha = 1;
      }
    }
    if (!L.streets) {
      if (this.z < 10)
        for (const [, coords] of outlines)
          line(
            coords.map(([a, b]) => [X(a), Y(b)]),
            "#d4e8e075",
            0.9,
          );
      for (const [name, lat, lon, z = 0] of cities)
        if (this.z >= z && X(lon) > -20 && X(lon) < w + 20 && Y(lat) > 0 && Y(lat) < h) {
          circle(X(lon), Y(lat), 2, "#dce7dc");
          label(name, X(lon), Y(lat) - 7, "#e4eee9", this.z > 8 ? 12 : 11);
        }
    }
    const cx = X(loc.longitude),
      cy = Y(loc.latitude),
      r = km * card.place.radius;
    const ring6=({mint:"#58ebc1",orange:"#ffad56"})[card.overlay?.ring]||"#83d2ffda";
    if(L.radius)for (const distance of card.snap.zones||[]){
      ctx.save();ctx.setLineDash([4,6]);ctx.strokeStyle="#ffd08c";ctx.beginPath();ctx.arc(cx,cy,km*distance,0,Math.PI*2);ctx.stroke();ctx.restore();
      if(distance*km>30)label(distance+" km",cx,cy+distance*km-6,"#ffd08c",11);
    }
    for(const area of (card.past?card.archived?.[11]:card.snap.areas)||[]){
      if(card.overlay?.hidden?.includes(area.name))continue;
      const colour={blue:"#75cfff",green:"#71f5bb",purple:"#d0a2ff",amber:"#ffd173"}[area.color];
      ctx.save();ctx.beginPath();
      for(const [x,y] of area.ring)ctx.lineTo(X(x),Y(y));
      ctx.closePath();ctx.fillStyle=colour+"25";ctx.fill();
      ctx.lineWidth=2;ctx.strokeStyle=colour;ctx.stroke();
      if(area.margin){ctx.lineJoin="round";ctx.lineWidth=Math.max(1,2*area.margin*km);ctx.strokeStyle=colour+"20";ctx.stroke()}
      ctx.restore();
      if(this.z>10)label(area.name,X(area.ring[0][0]),Y(area.ring[0][1])-10,colour,12);
    }
    const ring=card.drawing||(card.past?card.archived?.[10]:card.snap.boundary);
    if(ring?.length&&(!card.overlay?.hide||card.drawing)){
      ctx.save();ctx.beginPath();for(const [x,y] of ring)ctx.lineTo(X(x),Y(y));
      ctx.closePath();ctx.fillStyle="#60edc427";ctx.strokeStyle="#75ffcc";ctx.lineWidth=2;ctx.fill();ctx.stroke();ctx.restore();
      if(card.drawing)for(const [x,y] of ring)circle(X(x),Y(y),5,"#75ffcc");
    }
    if (L.radius) {
      ctx.setLineDash([6, 5]);
      circle(cx, cy, r, "#56c3ff0d", ring6, 1.5);
      ctx.setLineDash([]);
      if (r > 75 && r < h) label(card.place.radius + " km", cx, cy + r - 8, "#a9dbff", 11);
    }
    const archived=card.past ? card.archived : null;
    const opts=card.overlay||{};
    const [speed,angle]=card.selectedWind||(card.past?[archived?.[1],archived?.[2]]:[card.snap.wind,card.snap.direction]);
    const flow=el.parentElement.querySelector(".flow");
    if(flow) {
      let markup="";
      if(angle!=null && speed>=5){
        if (L.sector && !card.past) {
          const drawn=[];
          for(const row of card.near){
            if(card.snap.failed?.includes(row[3]) || card.end-row[0]>21600 || (!card.place.low && tone(row)===0)) continue;
            const x=X(row[2]), y=Y(row[1]);
            if (Math.hypot(x-cx,y-cy)<km*.5 || Math.hypot(x-cx,y-cy)>km*25 || drawn.some(([a,b])=>Math.hypot(x-a,y-b)<22)) continue;
            drawn.push([x,y]);
            const bearing=polar(card.place.location,row)[1];
            const intersect=Math.abs((angle-bearing+540)%360-180)<=30;
            if(intersect)circle(x,y,16,"#ffffff00","#be9ef9",2);
            const d=Math.min(230,km*12);
            markup += `<g transform="translate(${x} ${y}) rotate(${angle})">
              <path fill="url(#ember)" d="M0 0 L${-d*.5} ${d*.866} A${d} ${d} 0 0 0 ${d*.5} ${d*.866} Z"/>
              <path class="drift" d="M0 0 V${d*.93}"/></g>`;
            if(drawn.length>=16) break;
          }
        }
        if(L.wind&&!opts.still&&!card.config?.reduced){
          markup+='<g transform="translate('+cx+' '+cy+') rotate('+angle+')" opacity=".78">'+Array.from({length:32},(_,n)=>'<circle class="mist6" fill="#b8f6ff" r="'+(n%3===0?1.8:1.2)+'" cx="'+((n*83)%340-170)+'" cy="0" style="animation-duration:'+Math.max(2,Math.min(10,90/speed+n%3))+'s;animation-delay:-'+(n%17)*.38+'s"/>').join("")+'</g>'
        }
        if (L.wind) markup+=`<g transform="translate(${cx} ${cy}) rotate(${angle})">${[-18,0,18].map(x=>`<path class="stream" d="M${x} -${Math.min(145,r)} V${Math.min(145,r)}"/>`).join("")}</g>`;
      }
      flow.innerHTML=`<defs><linearGradient id="ember" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffac62" stop-opacity=".48"/><stop offset="1" stop-color="#ffb777" stop-opacity="0"/></linearGradient></defs>${markup}`;
    }
    if (L.wind && angle!=null && speed>=5) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle * DEG);
      for (let i = -1; i <= 1; i++) {
        const x = i * 18;
        for (let y = -Math.min(150, r); y <= Math.min(150, r); y += 44)
          if (Math.abs(y) > 20) {
            line(
              [
                [x, y - 14],
                [x, y + 9],
              ],
              "#91eaffb0",
              1.6,
            );
            line(
              [
                [x - 5, y + 3],
                [x, y + 9],
                [x + 5, y + 3],
              ],
              "#91eaffd0",
              1.6,
            );
          }
      }
      ctx.restore();
    }
    card.paint8?.({ctx,X,Y,circle,line,label,w,h,flow});
    const groups = new Map(),
      size = card.saved?.overlay13?.Declutter ? (this.z < 8 ? 64 : 44) : this.z>=12?27:36;
    for (const row of card.visible) {
      const x = X(row[2]),
        y = Y(row[1]);
      if (x < -20 || y < -20 || x > w + 20 || y > h + 20) continue;
      if(L.footprints&&row[9]&&row[10]&&km*row[9]>1){
        ctx.save();ctx.globalAlpha=(opts.density??30)/100;ctx.setLineDash([4,3]);ctx.strokeStyle=card.past?"#89cfff":"#ffb55c";ctx.fillStyle="#fab7792a";
        const box=[x-row[9]*km/2,y-row[10]*km/2,row[9]*km,row[10]*km];
        ctx.fillRect(...box);ctx.strokeRect(...box);ctx.restore()
      }
      const a = Math.floor(x / size),
        b = Math.floor(y / size);
      let found;
      for (let i = -1; i <= 1 && !found; i++)
        for (let j = -1; j <= 1; j++) {
          let other = groups.get(a + i + ":" + (b + j));
          if (other && Math.hypot(other.x - x, other.y - y) < size) {
            found = other;
            break;
          }
        }
      if (found) {
        found.rows.push(row);
        found.level = Math.max(found.level, tone(row));
      } else {
        const key = a + ":" + b;
        const cell = groups.get(key);
        if (cell) {
          cell.rows.push(row);
          cell.level = Math.max(cell.level, tone(row));
        } else groups.set(key, { x, y, level: tone(row), rows: [row] });
      }
    }
    this.hits = [...groups.values()];
    for (const { x, y, rows, level } of this.hits) {
      const c = card.past ? ["#bcdfff","#77c8ff","#4f9dff"][level] : (opts.vision||card.config?.accessible?["#58c9fa","#f4db69","#e383ce"][level]:colors[level]),
        count = rows.length,
        rad = L.frp?Math.min(30,6+(opts.scale??100)/100*Math.sqrt(rows.reduce((max,r)=>Math.max(max,r[8]??0),0))):count === 1 ? 6 : Math.min(21, 11 + 2 * Math.log(count));
      ctx.save();
      ctx.globalAlpha=(opts.opacity??100)/100;
      if(L.age)ctx.globalAlpha*=Math.max(.42,1-(card.end-rows[0][0])/86400);
      if(L.repeat&&rows.some(r=>card.repeatCells?.has(r[1].toFixed(2)+","+r[2].toFixed(2))))circle(x,y,rad+9,"#ffffff00","#f8e68d",1.5);
      circle(x, y, rad + 6, c + "36");
      circle(x, y, rad + 1, "#161d21", "#10181f", 2);
      if (count > 1) {
        circle(x, y, rad, "#261f19", c, 2);
        label(count > 999 ? "999+" : count, x, y + 4, "#fff", 11);
      } else {
        circle(x, y, rad, c, "#fff1d3", 1.35);
        if (level === 2) circle(x, y, 2, "#fff5dc");
        if (level === 0)
          line(
            [
              [x - 3, y],
              [x + 3, y],
            ],
            "#382713",
            1.6,
          );
      }
      if(card.layers8?.confidence)label(["L","N","H"][level],x+rad+7,y-6,"#fff",11);
      ctx.restore();
    }
    if (L.places)
      for (const p of card.data.places) {
        const a = X(p.location.longitude),
          b = Y(p.location.latitude);
        const overlap = this.hits.some((hit) => Math.hypot(hit.x - a, hit.y - b) < 28);
        if (overlap) {
          line(
            [
              [a, b + 14],
              [a, b + 30],
            ],
            "#71beff",
            2,
          );
          circle(a, b + 30, 4, "#379dff", "#fff", 1.5);
          label(p.name, a + 4 + ctx.measureText(p.name).width / 2, b + 34, "#f6fbff");
        } else {
          circle(a, b, 16, "#55baff40");
          circle(a, b, 8, "#379dff", "#fff", 2.5);
          label(p.name, a, b + 27, "#f6fbff");
        }
      }
    if (card.selected) {
      const row = card.selected,
        x = X(row[2]),
        y = Y(row[1]),
        extent = ((row[3] === "MODIS" ? 1 : 0.375) * s) / (40075 * Math.cos(row[1] * DEG));
      circle(x, y, 19, null, "white", 1.8);
      if (extent > 12) {
        ctx.strokeStyle = "#ffc188";
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(x - extent / 2, y - extent / 2, extent, extent);
        ctx.setLineDash([]);
      }
    }
    const distance =
      [0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500]
        .filter((v) => (v * s) / (40075 * Math.cos(inv(this.y) * DEG)) < 95)
        .pop() || 0.01;
    const bar = (distance * s) / (40075 * Math.cos(inv(this.y) * DEG));
    line(
      [
        [16, h - 39],
        [16, h - 35],
        [16 + bar, h - 35],
        [16 + bar, h - 39],
      ],
      "#f4f9ff",
      1.5,
    );
    label(
      distance < 1 ? Math.round(distance * 1000) + " m" : distance + " km",
      16 + bar / 2,
      h - 43,
      "#fff",
      10,
    );
  }
}
