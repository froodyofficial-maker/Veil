// A 3D dot-matrix Earth drawn on canvas 2D (no WebGL needed): orthographic
// projection, axial tilt, depth lighting, a see-through back hemisphere,
// atmosphere glow, an orbiting satellite and a live route arc with comets.
import { LAND } from "./globe-data.js";

const D2R = Math.PI / 180;

// Cloudflare edge locations (IATA) → [lat, lon]; used for the route arc.
export const COLOS = {
  FRA: [50.03, 8.57], AMS: [52.31, 4.76], LHR: [51.47, -0.45], CDG: [49.01, 2.55], MAD: [40.47, -3.56], MXP: [45.63, 8.72],
  WAW: [52.17, 20.97], ARN: [59.65, 17.92], CPH: [55.62, 12.65], VIE: [48.11, 16.57], ZRH: [47.46, 8.55], DUB: [53.42, -6.27],
  HEL: [60.32, 24.95], OSL: [60.19, 11.1], PRG: [50.1, 14.26], BUD: [47.44, 19.26], OTP: [44.57, 26.08], IST: [41.26, 28.74],
  KBP: [50.34, 30.89], DME: [55.41, 37.9], LIS: [38.77, -9.13], BCN: [41.3, 2.08], MRS: [43.44, 5.22], MUC: [48.35, 11.79],
  DUS: [51.29, 6.77], HAM: [53.63, 9.99], BRU: [50.9, 4.48], ATH: [37.94, 23.94], SOF: [42.7, 23.41], BEG: [44.82, 20.31],
  MAN: [53.35, -2.27], EDI: [55.95, -3.37], TXL: [52.56, 13.29], BER: [52.37, 13.5], RIX: [56.92, 23.97], VNO: [54.63, 25.29],
  IAD: [38.95, -77.46], EWR: [40.69, -74.17], JFK: [40.64, -73.78], BOS: [42.36, -71.01], ORD: [41.97, -87.91], ATL: [33.64, -84.43],
  DFW: [32.9, -97.04], IAH: [29.98, -95.34], LAX: [33.94, -118.41], SJC: [37.36, -121.93], SFO: [37.62, -122.38], SEA: [47.45, -122.31],
  MIA: [25.79, -80.29], DEN: [39.86, -104.67], PHX: [33.43, -112.01], MSP: [44.88, -93.22], YYZ: [43.68, -79.63], YVR: [49.19, -123.18],
  YUL: [45.47, -73.74], GRU: [-23.43, -46.47], GIG: [-22.81, -43.25], EZE: [-34.82, -58.54], SCL: [-33.39, -70.79], BOG: [4.7, -74.15],
  LIM: [-12.02, -77.11], MEX: [19.44, -99.07], QRO: [20.62, -100.19], NRT: [35.77, 140.39], HND: [35.55, 139.78], KIX: [34.43, 135.24],
  ICN: [37.46, 126.44], HKG: [22.31, 113.91], SIN: [1.36, 103.99], BOM: [19.09, 72.87], DEL: [28.56, 77.1], MAA: [12.99, 80.17],
  BLR: [13.2, 77.71], HYD: [17.24, 78.43], SYD: [-33.94, 151.18], MEL: [-37.67, 144.84], BNE: [-27.38, 153.12], PER: [-31.94, 115.97],
  AKL: [-37.01, 174.79], JNB: [-26.13, 28.24], CPT: [-33.97, 18.6], LOS: [6.58, 3.32], NBO: [-1.32, 36.93], CAI: [30.12, 31.41],
  DXB: [25.25, 55.36], DOH: [25.27, 51.61], TLV: [32.01, 34.89], KUL: [2.75, 101.71], BKK: [13.69, 100.75], MNL: [14.51, 121.02],
  CGK: [-6.13, 106.66], TPE: [25.08, 121.23], SGN: [10.82, 106.65], HAN: [21.22, 105.81],
};

const TZ = {
  "Europe/London": [51.5, -0.1], "Europe/Dublin": [53.3, -6.3], "Europe/Lisbon": [38.7, -9.1], "Europe/Madrid": [40.4, -3.7],
  "Europe/Paris": [48.9, 2.35], "Europe/Brussels": [50.85, 4.35], "Europe/Amsterdam": [52.37, 4.9], "Europe/Berlin": [52.52, 13.4],
  "Europe/Zurich": [47.37, 8.54], "Europe/Rome": [41.9, 12.5], "Europe/Vienna": [48.2, 16.37], "Europe/Prague": [50.08, 14.43],
  "Europe/Warsaw": [52.23, 21.0], "Europe/Stockholm": [59.33, 18.07], "Europe/Oslo": [59.91, 10.75], "Europe/Copenhagen": [55.68, 12.57],
  "Europe/Helsinki": [60.17, 24.94], "Europe/Athens": [37.98, 23.73], "Europe/Istanbul": [41.0, 28.97], "Europe/Kiev": [50.45, 30.52],
  "Europe/Kyiv": [50.45, 30.52], "Europe/Moscow": [55.75, 37.62], "Europe/Bucharest": [44.43, 26.1], "Europe/Budapest": [47.5, 19.04],
  "America/New_York": [40.71, -74.0], "America/Toronto": [43.65, -79.38], "America/Chicago": [41.88, -87.63], "America/Denver": [39.74, -104.99],
  "America/Phoenix": [33.45, -112.07], "America/Los_Angeles": [34.05, -118.24], "America/Vancouver": [49.28, -123.12],
  "America/Mexico_City": [19.43, -99.13], "America/Sao_Paulo": [-23.55, -46.63], "America/Argentina/Buenos_Aires": [-34.6, -58.38],
  "America/Bogota": [4.71, -74.07], "America/Lima": [-12.05, -77.04], "America/Santiago": [-33.45, -70.67],
  "Asia/Tokyo": [35.68, 139.69], "Asia/Seoul": [37.57, 126.98], "Asia/Shanghai": [31.23, 121.47], "Asia/Hong_Kong": [22.32, 114.17],
  "Asia/Singapore": [1.35, 103.82], "Asia/Kolkata": [19.08, 72.88], "Asia/Calcutta": [19.08, 72.88], "Asia/Dubai": [25.2, 55.27],
  "Asia/Jakarta": [-6.2, 106.85], "Asia/Bangkok": [13.76, 100.5], "Asia/Manila": [14.6, 120.98], "Asia/Taipei": [25.03, 121.57],
  "Asia/Jerusalem": [31.77, 35.21], "Asia/Tehran": [35.69, 51.39], "Asia/Karachi": [24.86, 67.0], "Asia/Ho_Chi_Minh": [10.82, 106.63],
  "Australia/Sydney": [-33.87, 151.21], "Australia/Melbourne": [-37.81, 144.96], "Australia/Brisbane": [-27.47, 153.03],
  "Australia/Perth": [-31.95, 115.86], "Pacific/Auckland": [-36.85, 174.76], "Africa/Johannesburg": [-26.2, 28.05],
  "Africa/Lagos": [6.52, 3.38], "Africa/Cairo": [30.04, 31.24], "Africa/Nairobi": [-1.29, 36.82],
};
const TZ_REGION = { Europe: [50, 10], America: [39, -95], Asia: [30, 100], Africa: [5, 20], Australia: [-27, 135], Pacific: [-15, -150], Atlantic: [40, -30], Indian: [-10, 75] };

/** Approximate home location from the OS time zone (never leaves the machine). */
export function guessHome() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (TZ[tz]) return { lat: TZ[tz][0], lon: TZ[tz][1] };
    const r = TZ_REGION[tz.split("/")[0]];
    if (r) return { lat: r[0], lon: r[1] };
  } catch { /* fall through */ }
  return { lat: 35, lon: -new Date().getTimezoneOffset() / 4 };
}

export function coloLocation(code) {
  const c = COLOS[(code || "").toUpperCase()];
  return c ? { lat: c[0], lon: c[1], code: code.toUpperCase() } : null;
}

const unit = (lat, lon) => {
  const p = lat * D2R, l = lon * D2R;
  return [Math.cos(p) * Math.sin(l), Math.sin(p), Math.cos(p) * Math.cos(l)];
};
const mixRGB = (w, cols) => {
  const out = [0, 0, 0];
  let t = 0;
  for (const k in w) { t += w[k]; for (let i = 0; i < 3; i++) out[i] += cols[k][i] * w[k]; }
  return out.map((v) => Math.round(v / (t || 1)));
};
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const wrapPi = (a) => Math.atan2(Math.sin(a), Math.cos(a));

const PAL = {
  a: { gray: [125, 138, 168], brand: [90, 209, 230], red: [248, 113, 113] }, // dot gradient start
  b: { gray: [92, 101, 128], brand: [181, 116, 245], red: [251, 146, 60] }, // dot gradient end
  rim: { gray: [110, 125, 170], brand: [72, 190, 235], red: [248, 113, 113] },
};

export class Globe {
  constructor() {
    const n = LAND.length / 2;
    this.n = n;
    this.x0 = new Float32Array(n); this.y0 = new Float32Array(n); this.z0 = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const [x, y, z] = unit(LAND[2 * i] / 10, LAND[2 * i + 1] / 10);
      this.x0[i] = x; this.y0[i] = y; this.z0[i] = z;
    }
    this.home = guessHome();
    this.rot = -this.home.lon * D2R + 0.9; // start a little west of home, then spin toward it
    this.tilt = 0.38;
    this.exit = null;
    this.comets = [];
    this.spawnAcc = 0;
    this.activity = 0;
    this.sat = 0;
    this.buckets = Array.from({ length: 10 }, () => []);
  }

  setExit(loc) { this.exit = loc; }
  setActivity(bytesPerSec) { this.activity = bytesPerSec || 0; }

  // rotate (about y) then tilt (about x) a unit-sphere vector
  project(v, cr, sr, ct, st) {
    const x = v[0] * cr + v[2] * sr;
    const zr = v[2] * cr - v[0] * sr;
    return [x, v[1] * ct - zr * st, v[1] * st + zr * ct];
  }

  /**
   * m: eased mode values from OrbFX
   *   spin (rad/s), focus 0..1, scan 0..1, arcs 0..1, orbit 0..1, glow 0..1, dot 0..1,
   *   wGray/wBrand/wRed palette weights.
   */
  draw(g, cx, cy, R, now, dt, m) {
    // --- rotation: free spin, or swing round to face the route and sway gently
    if (m.focus > 0.5) {
      const a = this.home, b = this.exit || this.home;
      const midLon = Math.atan2(Math.sin(a.lon * D2R) + Math.sin(b.lon * D2R), Math.cos(a.lon * D2R) + Math.cos(b.lon * D2R));
      // frame the route up-left of the power icon, with a slow sway
      const want = -midLon - 0.5 + Math.sin(now / 5200) * 0.28;
      this.rot += wrapPi(want - this.rot) * Math.min(1, dt * 1.6);
      const wantTilt = Math.max(-0.45, Math.min(0.8, ((a.lat + b.lat) / 2) * D2R - 0.5));
      this.tilt += (wantTilt - this.tilt) * Math.min(1, dt * 1.2);
    } else {
      this.rot += m.spin * dt;
      this.tilt += (0.38 - this.tilt) * Math.min(1, dt * 0.8);
    }
    const cr = Math.cos(this.rot), sr = Math.sin(this.rot), ct = Math.cos(this.tilt), st = Math.sin(this.tilt);
    const w = { gray: m.wGray, brand: m.wBrand, red: m.wRed };
    const cA = mixRGB(w, PAL.a), cB = mixRGB(w, PAL.b), cRim = mixRGB(w, PAL.rim);

    // --- orbit (back half, behind the globe)
    const orbit = m.orbit;
    const orx = R * 1.36, ory = R * 0.34, orot = -0.38;
    this.sat += dt * (0.55 + m.spin * 0.6);
    if (orbit > 0.01) {
      g.save(); g.translate(cx, cy); g.rotate(orot);
      g.strokeStyle = rgba(cRim, 0.16 * orbit); g.lineWidth = 1;
      g.beginPath(); g.ellipse(0, 0, orx, ory, 0, Math.PI, Math.PI * 2); g.stroke();
      g.restore();
      if (Math.sin(this.sat) < 0) this.drawSat(g, cx, cy, orx, ory, orot, cRim, orbit * 0.45);
    }

    // --- atmosphere
    const atm = g.createRadialGradient(cx, cy, R * 0.92, cx, cy, R * 1.3);
    atm.addColorStop(0, rgba(cRim, 0.28 * m.glow + 0.06));
    atm.addColorStop(0.35, rgba(cRim, 0.1 * m.glow + 0.02));
    atm.addColorStop(1, rgba(cRim, 0));
    g.fillStyle = atm;
    g.beginPath(); g.arc(cx, cy, R * 1.3, 0, Math.PI * 2); g.fill();

    // --- ocean shell
    const oc = g.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.05, cx, cy, R);
    oc.addColorStop(0, `rgba(${34 + 20 * m.wBrand | 0},${44 + 40 * m.wBrand | 0},${78 + 40 * m.wBrand | 0},0.75)`);
    oc.addColorStop(0.7, "rgba(14,18,30,0.85)");
    oc.addColorStop(1, "rgba(8,10,18,0.92)");
    g.fillStyle = oc;
    g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill();

    // --- dots, bucketed by brightness so each bucket is one path + one fill
    const grad = g.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
    grad.addColorStop(0, rgba(cA, 1)); grad.addColorStop(1, rgba(cB, 1));
    const B = this.buckets;
    for (const b of B) b.length = 0;
    const back = [];
    const bandY = m.scan > 0.01 ? Math.sin(now / 520) * 1.05 : 9;
    const { x0, y0, z0, n } = this;
    for (let i = 0; i < n; i++) {
      const x = x0[i] * cr + z0[i] * sr;
      const zr = z0[i] * cr - x0[i] * sr;
      const y = y0[i] * ct - zr * st;
      const z = y0[i] * st + zr * ct;
      const sx = cx + R * x, sy = cy - R * y;
      if (z <= 0) { if (z > -0.92) back.push(sx, sy); continue; }
      const light = 0.55 + 0.45 * Math.max(0, -0.42 * x + 0.5 * y + 0.76 * z);
      let a = (0.16 + 0.84 * z) * light;
      if (m.scan > 0.01) a += m.scan * 0.9 * Math.exp(-(((y - bandY) / 0.09) ** 2));
      const k = Math.max(0, Math.min(9, (a * 10) | 0));
      B[k].push(sx, sy, 0.55 + 0.75 * z);
    }
    g.fillStyle = grad;
    // see-through back hemisphere (mirrored, faint)
    g.globalAlpha = 0.07 * m.dot + 0.02;
    g.beginPath();
    for (let j = 0; j < back.length; j += 2) { g.moveTo(back[j] + 0.6, back[j + 1]); g.arc(back[j], back[j + 1], 0.6, 0, 6.2832); }
    g.fill();
    const ds = R / 92; // dot scale
    for (let k = 0; k < 10; k++) {
      const b = B[k];
      if (!b.length) continue;
      g.globalAlpha = Math.min(1, ((k + 0.5) / 10) * m.dot);
      g.beginPath();
      for (let j = 0; j < b.length; j += 3) {
        const r = b[j + 2] * ds;
        g.moveTo(b[j] + r, b[j + 1]); g.arc(b[j], b[j + 1], r, 0, 6.2832);
      }
      g.fill();
    }
    g.globalAlpha = 1;

    // --- limb highlight
    g.strokeStyle = rgba(cRim, 0.18 + 0.22 * m.glow); g.lineWidth = 1;
    g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.stroke();
    const spec = g.createRadialGradient(cx - R * 0.45, cy - R * 0.5, 0, cx - R * 0.45, cy - R * 0.5, R * 0.9);
    spec.addColorStop(0, "rgba(255,255,255,0.07)"); spec.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = spec; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill();

    // --- route: home pin, exit pin, arc and comets
    if (m.arcs > 0.01) this.drawRoute(g, cx, cy, R, now, dt, m, cr, sr, ct, st);

    // --- orbit (front half)
    if (orbit > 0.01) {
      g.save(); g.translate(cx, cy); g.rotate(orot);
      g.strokeStyle = rgba(cRim, 0.32 * orbit); g.lineWidth = 1;
      g.beginPath(); g.ellipse(0, 0, orx, ory, 0, 0, Math.PI); g.stroke();
      g.restore();
      if (Math.sin(this.sat) >= 0) this.drawSat(g, cx, cy, orx, ory, orot, cRim, orbit);
    }
  }

  drawSat(g, cx, cy, orx, ory, orot, col, a) {
    const ex = Math.cos(this.sat) * orx, ey = Math.sin(this.sat) * ory;
    const x = cx + ex * Math.cos(orot) - ey * Math.sin(orot);
    const y = cy + ex * Math.sin(orot) + ey * Math.cos(orot);
    const halo = g.createRadialGradient(x, y, 0, x, y, 9);
    halo.addColorStop(0, rgba([255, 255, 255], 0.9 * a)); halo.addColorStop(0.25, rgba(col, 0.6 * a)); halo.addColorStop(1, rgba(col, 0));
    g.fillStyle = halo; g.beginPath(); g.arc(x, y, 9, 0, Math.PI * 2); g.fill();
  }

  drawRoute(g, cx, cy, R, now, dt, m, cr, sr, ct, st) {
    const A = unit(this.home.lat, this.home.lon);
    const E = this.exit ? unit(this.exit.lat, this.exit.lon) : null;
    const P = (v) => this.project(v, cr, sr, ct, st);
    const toS = (p) => [cx + R * p[0], cy - R * p[1]];
    const seen = (p) => p[2] > 0 || p[0] * p[0] + p[1] * p[1] > 1;
    const pin = (v, col, label, phase) => {
      const p = P(v);
      if (p[2] < 0.05) return;
      const [x, y] = toS(p);
      const f = Math.min(1, p[2] * 3) * m.arcs;
      const t = ((now + phase) % 2200) / 2200;
      g.strokeStyle = rgba(col, (1 - t) * 0.8 * f); g.lineWidth = 1.2;
      g.beginPath(); g.arc(x, y, 3 + t * 13, 0, Math.PI * 2); g.stroke();
      const h = g.createRadialGradient(x, y, 0, x, y, 8);
      h.addColorStop(0, rgba([255, 255, 255], f)); h.addColorStop(0.3, rgba(col, 0.9 * f)); h.addColorStop(1, rgba(col, 0));
      g.fillStyle = h; g.beginPath(); g.arc(x, y, 8, 0, Math.PI * 2); g.fill();
      if (label) {
        g.font = "600 10px 'Segoe UI Variable Text','Segoe UI',system-ui,sans-serif";
        g.textBaseline = "middle"; g.textAlign = "left";
        g.fillStyle = "rgba(9,11,16,0.7)";
        const w = g.measureText(label).width;
        g.beginPath(); g.roundRect(x + 9, y - 8, w + 10, 16, 8); g.fill();
        g.fillStyle = rgba([235, 240, 255], 0.95 * f);
        g.fillText(label, x + 14, y + 0.5);
      }
    };
    const cyan = [90, 209, 230], violet = [181, 116, 245];

    if (E) {
      const dot = Math.max(-1, Math.min(1, A[0] * E[0] + A[1] * E[1] + A[2] * E[2]));
      const om = Math.acos(dot);
      if (om > 0.035) {
        const so = Math.sin(om), lift = 0.12 + 0.26 * (om / Math.PI);
        const at = (t) => {
          const a = Math.sin((1 - t) * om) / so, b = Math.sin(t * om) / so, h = 1 + lift * Math.sin(Math.PI * t);
          return [(a * A[0] + b * E[0]) * h, (a * A[1] + b * E[1]) * h, (a * A[2] + b * E[2]) * h];
        };
        // arc: soft glow pass + crisp line, split where it dips behind the globe
        const N = 56, pts = [];
        for (let i = 0; i <= N; i++) { const p = P(at(i / N)); pts.push([...toS(p), seen(p)]); }
        const stroke = (lw, a) => {
          const gr = g.createLinearGradient(pts[0][0], pts[0][1], pts[N][0], pts[N][1]);
          gr.addColorStop(0, rgba(cyan, a)); gr.addColorStop(1, rgba(violet, a));
          g.strokeStyle = gr; g.lineWidth = lw; g.lineCap = "round";
          g.beginPath();
          let pen = false;
          for (const [x, y, v] of pts) { if (v) { pen ? g.lineTo(x, y) : g.moveTo(x, y); pen = true; } else pen = false; }
          g.stroke();
        };
        stroke(6, 0.12 * m.arcs);
        stroke(1.6, 0.85 * m.arcs);
        // comets: more and faster with throughput
        const act = Math.min(1, Math.log10(1 + this.activity / 2e4) / 3);
        this.spawnAcc += dt * (0.7 + act * 4.5) * m.arcs;
        while (this.spawnAcc > 1) {
          this.spawnAcc -= 1;
          this.comets.push({ t: 0, down: Math.random() < 0.65, v: 0.38 + act * 0.5 + Math.random() * 0.15 });
        }
        this.comets = this.comets.filter((c) => (c.t += dt * c.v) < 1);
        for (const c of this.comets) {
          const tt = c.down ? 1 - c.t : c.t;
          const p = P(at(tt));
          if (!seen(p)) continue;
          const [x, y] = toS(p);
          const col = c.down ? cyan : violet;
          const fade = Math.sin(Math.PI * c.t) * m.arcs;
          const h = g.createRadialGradient(x, y, 0, x, y, 7);
          h.addColorStop(0, rgba([255, 255, 255], fade)); h.addColorStop(0.3, rgba(col, 0.85 * fade)); h.addColorStop(1, rgba(col, 0));
          g.fillStyle = h; g.beginPath(); g.arc(x, y, 7, 0, Math.PI * 2); g.fill();
        }
      }
      pin(E, violet, this.exit.code, 1100);
    }
    pin(A, cyan, "You", 0);
  }
}
