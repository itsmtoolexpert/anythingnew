/* Ephemeris + event finder. No dependencies; runs in the browser (window.Astro) and in Node.
   Sun: truncated VSOP87 (a few arcsec). Moon: truncated ELP (Meeus ch. 47, ~20 arcsec).
   Planets: JPL approximate Keplerian elements 1800-2050 (Standish), good to ~0.1 deg.
   Positions are returned in the true-ish equator of date; units are AU, days (JD, UT) and degrees. */
(function (root) {
'use strict';
const R = Math.PI / 180, D = 180 / Math.PI, AU = 149597870.7, TAU = 2 * Math.PI;
const sin = Math.sin, cos = Math.cos, mod = (a, n) => ((a % n) + n) % n, mod180 = a => mod(a + 180, 360) - 180;
const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2], len = a => Math.hypot(a[0], a[1], a[2]);
const sub = (a, b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]], unit = a => { const l = len(a); return [a[0]/l, a[1]/l, a[2]/l]; };
const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const sph = (lon, lat, r = 1) => [r*cos(lat*R)*cos(lon*R), r*cos(lat*R)*sin(lon*R), r*sin(lat*R)];
const lonLat = v => [mod(Math.atan2(v[1], v[0])*D, 360), Math.asin(v[2]/len(v))*D];
const sep = (a, b) => Math.atan2(len(cross(a, b)), dot(a, b))*D;
const jdOf = ms => ms/86400000 + 2440587.5, msOf = jd => (jd - 2440587.5)*86400000;
const DT = 69.2/86400;                                   // TT - UT for the 2020s
const cent = jd => (jd + DT - 2451545)/36525;
const obliq = T => 23.4392911 - 0.0130042*T;
const eclToEq = (v, T) => { const e = obliq(T)*R; return [v[0], v[1]*cos(e) - v[2]*sin(e), v[1]*sin(e) + v[2]*cos(e)]; };
const rotZ = (v, deg) => { const c = cos(deg*R), s = sin(deg*R); return [v[0]*c - v[1]*s, v[0]*s + v[1]*c, v[2]]; };
const precLon = T => 1.396971*T + 0.0003086*T*T;         // general precession in longitude since J2000

/* J2000 equatorial -> equator of date, as a row-major 3x3 matrix */
function precession(jd) {
  const T = cent(jd), z1 = (0.6406161*T + 0.0000839*T*T)*R, z2 = (0.6406161*T + 0.0003041*T*T)*R, th = (0.5567530*T - 0.0001185*T*T)*R;
  const a = cos(z1), b = sin(z1), c = cos(z2), d = sin(z2), e = cos(th), f = sin(th);
  return [a*e*c - b*d, -b*e*c - a*d, -f*c, a*e*d + b*c, -b*e*d + a*c, -f*d, a*f, -b*f, e];
}
const mul = (m, v) => [m[0]*v[0]+m[1]*v[1]+m[2]*v[2], m[3]*v[0]+m[4]*v[1]+m[5]*v[2], m[6]*v[0]+m[7]*v[1]+m[8]*v[2]];
const mulT = (m, v) => [m[0]*v[0]+m[3]*v[1]+m[6]*v[2], m[1]*v[0]+m[4]*v[1]+m[7]*v[2], m[2]*v[0]+m[5]*v[1]+m[8]*v[2]];

const L0 = [[175347046,0,0],[3341656,4.6692568,6283.07585],[34894,4.6261,12566.1517],[3497,2.7441,5753.3849],[3418,2.8289,3.5231],[3136,3.6277,77713.7715],[2676,4.4181,7860.4194],[2343,6.1352,3930.2097],[1324,.7425,11506.7698],[1273,2.0371,529.691],[1199,1.1096,1577.3435],[990,5.233,5884.927],[902,2.045,26.298],[857,3.508,398.149],[780,1.179,5223.694],[753,2.533,5507.553],[505,4.583,18849.228],[492,4.205,775.523],[357,2.92,.067],[317,5.849,11790.629],[284,1.899,796.298],[271,.315,10977.079]];
const L1 = [[628331966747,0,0],[206059,2.678235,6283.07585],[4303,2.6351,12566.1517],[425,1.59,3.523],[119,5.796,26.298],[109,2.966,1577.344]];
const R0 = [[100013989,0,0],[1670700,3.0984635,6283.07585],[13956,3.05525,12566.1517],[3084,5.1985,77713.7715],[1628,1.1739,5753.3849],[1576,2.8469,7860.4194],[925,5.453,11506.77]];
const R1 = [[103019,1.10749,6283.07585],[1721,1.0644,12566.1517]];
const series = (t, S) => S.reduce((s, q) => s + q[0]*cos(q[1] + q[2]*t), 0);
/* Geocentric Sun, ecliptic of date */
function sunEcl(jd) {
  const T = cent(jd), t = T/10;
  const L = (series(t, L0) + series(t, L1)*t + 52919*t*t)/1e8*D, r = (series(t, R0) + series(t, R1)*t)/1e8;
  return { lon: mod(L + 180, 360), r, T };
}
const sunVecEcl = jd => { const s = sunEcl(jd); return sph(s.lon, 0, s.r); };

/* Moon: [D,M,M',F, sin-lon 1e-6 deg, cos-dist 1e-3 km] and [D,M,M',F, sin-lat] */
const ML = [[0,0,1,0,6288774,-20905355],[2,0,-1,0,1274027,-3699111],[2,0,0,0,658314,-2955968],[0,0,2,0,213618,-569925],[0,1,0,0,-185116,48888],[0,0,0,2,-114332,-3149],[2,0,-2,0,58793,246158],[2,-1,-1,0,57066,-152138],[2,0,1,0,53322,-170733],[2,-1,0,0,45758,-204586],[0,1,-1,0,-40923,-129620],[1,0,0,0,-34720,108743],[0,1,1,0,-30383,104755],[2,0,0,-2,15327,10321],[0,0,1,2,-12528,0],[0,0,1,-2,10980,79661],[4,0,-1,0,10675,-34782],[0,0,3,0,10034,-23210],[4,0,-2,0,8548,-21636],[2,1,-1,0,-7888,24208],[2,1,0,0,-6766,30824],[1,0,-1,0,-5163,-8379],[1,1,0,0,4987,-16675],[2,-1,1,0,4036,-12831],[2,0,2,0,3994,-10445],[4,0,0,0,3861,-11650],[2,0,-3,0,3665,14403],[0,1,-2,0,-2689,-7003],[2,0,-1,2,-2602,0],[2,-1,-2,0,2390,10056],[1,0,1,0,-2348,6322],[2,-2,0,0,2236,-9884],[0,1,2,0,-2120,5751],[0,2,0,0,-2069,0],[2,-2,-1,0,2048,-4950],[2,0,1,-2,-1773,4130],[2,0,0,2,-1595,0],[4,-1,-1,0,1215,-3958],[0,0,2,2,-1110,0],[3,0,-1,0,-892,3258],[2,1,1,0,-810,2616],[4,-1,-2,0,759,-1897],[0,2,-1,0,-713,-2117],[2,2,-1,0,-700,2354],[2,1,-2,0,691,0],[2,-1,0,-2,596,0],[4,0,1,0,549,-1423],[0,0,4,0,537,-1117],[4,-1,0,0,520,-1571],[1,0,-2,0,-487,-1739]];
const MB = [[0,0,0,1,5128122],[0,0,1,1,280602],[0,0,1,-1,277693],[2,0,0,-1,173237],[2,0,-1,1,55413],[2,0,-1,-1,46271],[2,0,0,1,32573],[0,0,2,1,17198],[2,0,1,-1,9266],[0,0,2,-1,8822],[2,-1,0,-1,8216],[2,0,-2,-1,4324],[2,0,1,1,4200],[2,1,0,-1,-3359],[2,-1,-1,1,2463],[2,-1,0,1,2211],[2,-1,-1,-1,2065],[0,1,-1,-1,-1870],[4,0,-1,-1,1828],[0,1,0,1,-1794],[0,0,0,3,-1749],[0,1,-1,1,-1565],[1,0,0,1,-1491],[0,1,1,1,-1475],[0,1,1,-1,-1410],[0,1,0,-1,-1344],[1,0,0,-1,-1335],[0,0,3,1,1107],[4,0,0,-1,1021],[4,0,-1,1,833]];
function moonEcl(jd) {
  const T = cent(jd), T2 = T*T;
  const Lp = 218.3164477 + 481267.88123421*T - .0015786*T2, d = (297.8501921 + 445267.1114034*T - .0018819*T2)*R, M = (357.5291092 + 35999.0502909*T)*R,
    Mp = (134.9633964 + 477198.8675055*T + .0087414*T2)*R, F = (93.272095 + 483202.0175233*T - .0036539*T2)*R, E = 1 - .002516*T;
  const A1 = (119.75 + 131.849*T)*R, A2 = (53.09 + 479264.29*T)*R, A3 = (313.45 + 481266.484*T)*R;
  let l = 3958*sin(A1) + 1962*sin(Lp*R - F) + 318*sin(A2), b = -2235*sin(Lp*R) + 382*sin(A3) + 175*sin(A1 - F) + 175*sin(A1 + F) + 127*sin(Lp*R - Mp) - 115*sin(Lp*R + Mp), r = 0;
  for (const q of ML) { const a = q[0]*d + q[1]*M + q[2]*Mp + q[3]*F, k = E**Math.abs(q[1]); l += q[4]*k*sin(a); r += q[5]*k*cos(a); }
  for (const q of MB) b += q[4]*E**Math.abs(q[1])*sin(q[0]*d + q[1]*M + q[2]*Mp + q[3]*F);
  return { lon: mod(Lp + l/1e6, 360), lat: b/1e6, km: 385000.56 + r/1000 };
}
const moonVecEcl = jd => { const m = moonEcl(jd); return sph(m.lon, m.lat, m.km/AU); };

/* a, e, i, L, peri, node and their rates per century */
const EL = {
  mercury:[.38709927,.20563593,7.00497902,252.2503235,77.45779628,48.33076593,.00000037,.00001906,-.00594749,149472.67411175,.16047689,-.12534081],
  venus:[.72333566,.00677672,3.39467605,181.9790995,131.60246718,76.67984255,.0000039,-.00004107,-.0007889,58517.81538729,.00268329,-.27769418],
  mars:[1.52371034,.0933941,1.84969142,-4.55343205,-23.94362959,49.55953891,.00001847,.00007882,-.00813131,19140.30268499,.44441088,-.29257343],
  jupiter:[5.202887,.04838624,1.30439695,34.39644051,14.72847983,100.47390909,-.00011607,-.00013253,-.00183714,3034.74612775,.21252668,.20469106],
  saturn:[9.53667594,.05386179,2.48599187,49.95424423,92.59887831,113.66242448,-.0012506,-.00050991,.00193609,1222.49362201,-.41897216,-.28867794],
  uranus:[19.18916464,.04725744,.77263783,313.23810451,170.9542763,74.01692503,-.00196176,-.00004397,-.00242939,428.48202785,.40805281,.04240589],
  neptune:[30.06992276,.00859048,1.77004347,-55.12002969,44.96476227,131.78422574,.00026291,.00005105,.00035372,218.45945325,-.32241464,-.00508664]
};
const PLANETS = Object.keys(EL);
const KM = { mercury:2439.7, venus:6051.8, mars:3396.2, jupiter:71492, saturn:60268, uranus:25559, neptune:24764, moon:1737.4, sun:695700 };
function kepler(M, e) { M = mod(M + Math.PI, TAU) - Math.PI; let E = e > .8 ? Math.PI*Math.sign(M || 1) : M; for (let i = 0; i < 60; i++) { const d = (E - e*sin(E) - M)/(1 - e*cos(E)); E -= d; if (Math.abs(d) < 1e-11) break; } return E; }
const orient = (x, y, w, i, O) => { w *= R; i *= R; O *= R; const cw = cos(w), sw = sin(w), cO = cos(O), sO = sin(O), ci = cos(i), si = sin(i);
  return [(cw*cO - sw*sO*ci)*x + (-sw*cO - cw*sO*ci)*y, (cw*sO + sw*cO*ci)*x + (-sw*sO + cw*cO*ci)*y, sw*si*x + cw*si*y]; };
/* Heliocentric, ecliptic of J2000 */
function helioPlanet(id, jd) {
  const T = cent(jd), q = EL[id], v = k => q[k] + q[k + 6]*T, a = v(0), e = v(1), E = kepler((v(3) - v(4))*R, e);
  return orient(a*(cos(E) - e), a*Math.sqrt(1 - e*e)*sin(E), v(4) - v(5), v(2), v(5));
}
const GK = 0.01720209895;
/* Comet {q,e,i,w,node,T}: ellipse, parabola or hyperbola; heliocentric, ecliptic of J2000 */
function helioComet(c, jd) {
  const dt = jd + DT - c.T; let x, y;
  if (Math.abs(c.e - 1) < 1e-5) {
    const W = 3*GK/Math.sqrt(2)*dt/Math.pow(c.q, 1.5), Y = Math.cbrt(W/2 + Math.sqrt(W*W/4 + 1)), s = Y - 1/Y;
    x = c.q*(1 - s*s); y = 2*c.q*s;
  } else if (c.e < 1) {
    const a = c.q/(1 - c.e), E = kepler(GK/Math.pow(a, 1.5)*dt, c.e);
    x = a*(cos(E) - c.e); y = a*Math.sqrt(1 - c.e*c.e)*sin(E);
  } else {
    const a = c.q/(c.e - 1), M = GK/Math.pow(a, 1.5)*dt; let H = Math.asinh(M/c.e);
    for (let i = 0; i < 80; i++) { const d = (c.e*Math.sinh(H) - H - M)/(c.e*Math.cosh(H) - 1); H -= d; if (Math.abs(d) < 1e-11) break; }
    x = a*(c.e - Math.cosh(H)); y = a*Math.sqrt(c.e*c.e - 1)*Math.sinh(H);
  }
  return orient(x, y, c.w, c.i, c.node);
}
const COMETS = {};
const addComet = c => { COMETS[c.id] = c; return c; };
const helio = (id, jd) => COMETS[id] ? helioComet(COMETS[id], jd) : id === 'earth' ? rotZ(sunVecEcl(jd).map(v => -v), -precLon(cent(jd))) : helioPlanet(id, jd);

/* Everything about a solar-system body as seen from Earth's centre. v: equator of date, AU */
function body(id, jd) {
  const T = cent(jd);
  if (id === 'sun') { const s = sunEcl(jd), e = sph(s.lon - .0057, 0, s.r); return { id, v: eclToEq(e, T), dist: s.r, r: 0, elong: 0, phase: 0, mag: -26.7, lon: s.lon, diam: 2*Math.asin(KM.sun/AU/s.r)*D*3600 }; }
  const S = sunVecEcl(jd);
  if (id === 'moon') {
    const e = moonVecEcl(jd), dist = len(e), elong = sep(e, S), i = sep(e.map(x => -x), sub(S, e));
    return { id, v: eclToEq(e, T), dist, r: len(sub(e, S)), elong, phase: i, lit: (1 + cos(i*R))/2, mag: -12.73 + .026*i + 4e-9*i**4, lon: lonLat(e)[0], age: mod(lonLat(e)[0] - lonLat(S)[0], 360), diam: 2*Math.asin(KM.moon/AU/dist)*D*3600 };
  }
  const p = precLon(T); let h = helio(id, jd), g = null;
  for (let k = 0; k < 2; k++) { g = [0,1,2].map((_, j) => rotZ(h, p)[j] + S[j]); h = helio(id, jd - len(g)*.0057755183); }
  g = rotZ(h, p).map((x, j) => x + S[j]);
  const dist = len(g), r = len(h), i = sep(g, g.map((x, j) => x - S[j])), lr = 5*Math.log10(r*dist), eq = eclToEq(g, T); let mag, tilt;
  if (id === 'saturn') { const pole = mul(precession(jd), sph(40.589, 83.537)); tilt = -Math.asin(dot(pole, unit(eq)))*D; const B = Math.abs(sin(tilt*R)); mag = -8.88 + lr - 2.6*B + 1.25*B*B; }
  else mag = COMETS[id] ? COMETS[id].H + 5*Math.log10(dist) + 2.5*COMETS[id].n*Math.log10(r)
    : { mercury: -.42 + lr + .038*i - .000273*i*i + .000002*i**3, venus: -4.4 + lr + .0009*i + .000239*i*i - .00000065*i**3, mars: -1.52 + lr + .016*i, jupiter: -9.4 + lr + .005*i, uranus: -7.19 + lr, neptune: -6.87 + lr }[id];
  return { id, v: eq, dist, r, elong: sep(g, S), east: mod180(lonLat(g)[0] - lonLat(S)[0]) > 0, phase: i, lit: (1 + cos(i*R))/2, mag, tilt, lon: lonLat(g)[0], diam: KM[id] ? 2*Math.asin(KM[id]/AU/dist)*D*3600 : 0 };
}

/* ---- observer ---- */
const gmst = jd => { const d = jd - 2451545, T = d/36525; return mod(280.46061837 + 360.98564736629*d + .000387933*T*T, 360); };
/* rows: East, North, Up in the equator of date */
function horizonMatrix(jd, lat, lon) { const s = (gmst(jd) + lon)*R, f = lat*R; return [-sin(s), cos(s), 0, -sin(f)*cos(s), -sin(f)*sin(s), cos(f), cos(f)*cos(s), cos(f)*sin(s), sin(f)]; }
const observer = (jd, lat, lon) => sph(gmst(jd) + lon, lat, 6371/AU);
const altAz = enu => { const l = len(enu); return { alt: Math.asin(enu[2]/l)*D, az: mod(Math.atan2(enu[0], enu[1])*D, 360) }; };
const local = (v, jd, p) => mul(horizonMatrix(jd, p.lat, p.lon), v);
const topo = (id, jd, p) => { const b = body(id, jd); b.v = sub(b.v, observer(jd, p.lat, p.lon)); return b; };
const altOf = (id, jd, p) => altAz(local(topo(id, jd, p).v, jd, p)).alt;
const fixed = (ra, dec) => jd => mul(precession(jd), sph(ra, dec));

function bisect(f, a, b, n = 40) { let fa = f(a); for (let i = 0; i < n; i++) { const m = (a + b)/2, fm = f(m); if ((fm > 0) === (fa > 0)) { a = m; fa = fm; } else b = m; } return (a + b)/2; }
function golden(f, a, b, n = 45) { const g = .6180339887; let c = b - g*(b - a), d = a + g*(b - a), fc = f(c), fd = f(d);
  for (let i = 0; i < n; i++) if (fc < fd) { b = d; d = c; fd = fc; c = b - g*(b - a); fc = f(c); } else { a = c; c = d; fc = fd; d = a + g*(b - a); fd = f(d); } return (a + b)/2; }

/* Rise/set in [t0, t0+1], altitude function f(jd) against h0 */
function crossings(f, t0, h0 = -.567, span = 1) { const o = { up: [], down: [] }; const n = 48*span; let a = f(t0) - h0;
  for (let i = 1; i <= n; i++) { const t = t0 + i/48, b = f(t) - h0; if ((a > 0) !== (b > 0)) o[b > 0 ? 'up' : 'down'].push(bisect(x => f(x) - h0, t - 1/48, t, 18)); a = b; } return o; }
function night(noon, p) {
  const s = h => { const c = crossings(t => altOf('sun', t, p), noon, h); return [c.down[0], c.up.find(u => !c.down[0] || u > c.down[0])]; };
  const a = s(-.833), b = s(-6), c = s(-12), d = s(-18);
  return { noon, set: a[0], rise: a[1], civil: b, nautical: c, astro: d, alwaysUp: !a[0] && altOf('sun', noon + .5, p) > 0 };
}
/* Highest-scoring instant of the night for altitude function f, needing the Sun below sunMax */
function best(f, noon, p, sunMax = -9, extra) { let r = null;
  for (let i = 0; i <= 96; i++) { const t = noon + i/96; if (altOf('sun', t, p) > sunMax) continue; const alt = f(t), s = alt + (extra ? extra(t) : 0); if (!r || s > r.score) r = { t, alt, score: s }; } return r; }

/* ---- meteor showers: peak by solar longitude (J2000), IMO working-list values ---- */
const SHOWERS = [
  { id:'QUA', name:'Quadrantids', sl:283.15, ra:230, dec:49, v:41, r:2.1, zhr:80, w:.35, act:[-7,8], parent:'asteroid 2003 EH1', note:'The peak is only a few hours wide, so timing matters more than for any other major shower.' },
  { id:'LYR', name:'Lyrids', sl:32.32, ra:271, dec:34, v:49, r:2.1, zhr:18, w:1.2, act:[-8,8], parent:'Comet Thatcher (C/1861 G1)', note:'Watched for more than 2,600 years, with the occasional surprise outburst.' },
  { id:'ETA', name:'Eta Aquariids', sl:45.5, ra:338, dec:-1, v:66, r:2.4, zhr:50, w:5, act:[-17,22], parent:'Halley’s Comet', note:'Best from the tropics and southern hemisphere, in the last two hours before dawn.' },
  { id:'SDA', name:'Southern Delta Aquariids', sl:127, ra:340, dec:-16, v:41, r:2.5, zhr:25, w:5, act:[-18,24], parent:'probably comet 96P/Machholz', note:'Faint, steady meteors that suit a dark southern horizon.' },
  { id:'PER', name:'Perseids', sl:140, ra:48, dec:58, v:59, r:2.2, zhr:100, w:1.8, act:[-26,12], parent:'comet 109P/Swift–Tuttle', note:'Fast and bright, with many persistent trains and fireballs.' },
  { id:'DRA', name:'Draconids', sl:195.4, ra:263, dec:56, v:21, r:2.6, zhr:5, w:.4, act:[-2,2], parent:'comet 21P/Giacobini–Zinner', note:'Unusually slow meteors, best straight after dusk. Usually quiet.' },
  { id:'ORI', name:'Orionids', sl:208, ra:95, dec:16, v:66, r:2.5, zhr:20, w:3.5, act:[-19,17], parent:'Halley’s Comet', note:'The second shower each year made of dust from Halley’s Comet.' },
  { id:'NTA', name:'Northern Taurids', sl:230, ra:58, dec:22, v:29, r:2.3, zhr:5, w:9, act:[-23,28], parent:'the Encke complex', note:'Few but slow and often bright: this is the fireball shower.' },
  { id:'LEO', name:'Leonids', sl:235.27, ra:152, dec:22, v:71, r:2.5, zhr:10, w:1.5, act:[-11,13], parent:'comet 55P/Tempel–Tuttle', note:'The fastest meteors of the year.' },
  { id:'GEM', name:'Geminids', sl:262.2, ra:112, dec:33, v:35, r:2.6, zhr:150, w:.9, act:[-10,6], parent:'asteroid 3200 Phaethon', note:'The strongest dependable shower of the year, and visible from early evening.' },
  { id:'URS', name:'Ursids', sl:270.7, ra:217, dec:76, v:33, r:2.8, zhr:10, w:.7, act:[-5,4], parent:'comet 8P/Tuttle', note:'A small northern shower whose radiant stays up all night for most northern observers.' }
];
const sl2000 = jd => mod(sunEcl(jd).lon - precLon(cent(jd)), 360);
const slTime = (sl, near) => { let t = near + mod180(sl - sl2000(near))/.98565; for (let i = 0; i < 5; i++) t += mod180(sl - sl2000(t))/.98565; return t; };
/* nearest peak to jd, days from it, and ZHR at jd (0 outside the activity period) */
function showerNow(s, jd) { const peak = slTime(s.sl, jd), d = jd - peak; return { s, peak, d, zhr: d < s.act[0] || d > s.act[1] ? 0 : s.zhr*Math.max(Math.pow(2, -Math.abs(d)/s.w), .03) }; }
/* naked-eye limit: site darkness, twilight, moonlight */
function limitMag(jd, p, site = 6) { const sa = altOf('sun', jd, p), m = topo('moon', jd, p), ma = altAz(local(m.v, jd, p)).alt;
  let l = site - (sa > -18 ? Math.min(12, (sa + 18)*.42) : 0); if (ma > 0) l -= 2.3*Math.pow(m.lit, 1.6)*Math.sqrt(sin(ma*R))*Math.max(.25, (site - 3)/3); return l; }
function meteorRate(s, jd, p, site) { const z = showerNow(s, jd).zhr, a = altAz(local(fixed(s.ra, s.dec)(jd), jd, p)).alt; return a <= 0 ? 0 : z*sin(a*R)*Math.pow(s.r, Math.min(0, limitMag(jd, p, site) - 6.5)); }

/* ---- eclipses ---- */
function lunarEclipse(full) {
  const f = t => { const s = sunVecEcl(t).map(x => -x); return sep(moonVecEcl(t), s); }, t = golden(f, full - .15, full + .15, 30), m = moonEcl(t), s = sunEcl(t);
  const pi = Math.asin(6378.14/m.km)*D, ss = Math.asin(KM.sun/AU/s.r)*D, ps = 8.794/3600/s.r, sm = Math.asin(KM.moon/m.km)*D, g = f(t), k = .99834*pi*1.01;
  const pen = (k + ps + ss + sm - g)/(2*sm), umb = (k + ps - ss + sm - g)/(2*sm);
  return pen > .02 ? { t, pen, umb, type: umb >= 1 ? 'total' : umb > 0 ? 'partial' : 'penumbral' } : null;
}
function solarEclipse(nw) {
  const f = t => { const s = sunVecEcl(t), m = moonVecEcl(t), d = unit(sub(m, s)); return len(cross(m, d))*AU/6378.14; };   // shadow axis distance from Earth's centre
  const t = golden(f, nw - .2, nw + .2, 35), g = f(t); if (g > 1.55) return null;
  const m = moonEcl(t), s = sunEcl(t), near = m.km - 6378*Math.sqrt(Math.max(0, 1 - g*g)), ratio = (KM.moon/near)/(KM.sun/(s.r*AU));
  return { t, gamma: g, type: g > .997 ? 'partial' : ratio > 1 ? 'total' : 'annular', ratio };
}
/* share of the Sun's disc covered, at a place */
function sunCover(jd, p) { const s = topo('sun', jd, p), m = topo('moon', jd, p), a = Math.asin(KM.sun/AU/len(s.v))*D, b = Math.asin(KM.moon/AU/len(m.v))*D, d = sep(s.v, m.v);
  if (d >= a + b) return 0; if (d <= Math.abs(a - b)) return b >= a ? 1 : b*b/a/a;
  const x = Math.acos((d*d + a*a - b*b)/(2*d*a)), y = Math.acos((d*d + b*b - a*a)/(2*d*b));
  return (a*a*(x - sin(2*x)/2) + b*b*(y - sin(2*y)/2))/(Math.PI*a*a); }
function localSolar(ecl, p) { let b = { t: ecl.t, cover: 0 }; for (let k = -150; k <= 150; k++) { const t = ecl.t + k/720; if (altOf('sun', t, p) < -.5) continue; const c = sunCover(t, p); if (c > b.cover) b = { t, cover: c }; }
  if (b.cover > .9) for (let k = -20; k <= 20; k++) { const t = b.t + k/8640, c = sunCover(t, p); if (c > b.cover) b = { t, cover: c }; } return b; }

const phaseLon = t => mod(moonEcl(t).lon - sunEcl(t).lon, 360);
const phaseTime = (deg, near) => { let t = near + mod180(deg - phaseLon(near))/12.19; for (let i = 0; i < 6; i++) t += mod180(deg - phaseLon(t))/12.19; return t; };

const NAME = { mercury:'Mercury', venus:'Venus', mars:'Mars', jupiter:'Jupiter', saturn:'Saturn', uranus:'Uranus', neptune:'Neptune', moon:'the Moon', sun:'the Sun' };
const nameOf = id => NAME[id] || (COMETS[id] ? COMETS[id].name : id);

/* All events in [t0, t0+days], independent of where you stand */
function findEvents(t0, days) {
  const ev = [], t1 = t0 + days, push = e => { if (e.t >= t0 && e.t <= t1) ev.push(e); };
  const ids = PLANETS.concat(Object.keys(COMETS)), P = {}, n = Math.ceil(days) + 2;
  for (const id of ids) { P[id] = []; for (let i = 0; i <= n; i++) P[id].push(body(id, t0 - 1 + i)); }
  const extreme = (arr, f, i, sign) => sign*f(arr[i]) < sign*f(arr[i-1]) && sign*f(arr[i]) <= sign*f(arr[i+1]);
  for (const id of ids) { const A = P[id], cm = COMETS[id];
    for (let i = 1; i < n; i++) { const c = t0 - 1 + i;
      if (extreme(A, b => b.dist, i, 1) && (cm || id !== 'mercury')) { const t = golden(x => body(id, x).dist, c - 1, c + 1), b = body(id, t); if (!cm || b.mag < 11) push({ kind: cm ? 'comet' : 'planet', sub:'closest', id, t, dist: b.dist, mag: b.mag, diam: b.diam, elong: b.elong }); }
      if (!cm && EL[id][0] > 1) { const f = t => mod180(body(id, t).lon - sunEcl(t).lon - 180), a = mod180(A[i].lon - sunEcl(c).lon - 180), z = mod180(A[i+1].lon - sunEcl(c + 1).lon - 180);
        if (a > 0 && z <= 0 && a - z < 20) { const t = bisect(f, c, c + 1), b = body(id, t); push({ kind:'planet', sub:'opposition', id, t, dist: b.dist, mag: b.mag, diam: b.diam, elong: 180 }); } }
      if ((id === 'mercury' || id === 'venus') && extreme(A, b => b.elong, i, -1) && A[i].elong > 15) { const t = golden(x => -body(id, x).elong, c - 1, c + 1), b = body(id, t); push({ kind:'planet', sub:'elongation', id, t, elong: b.elong, east: b.east, mag: b.mag, dist: b.dist, diam: b.diam }); }
    }
    if (cm) { push({ kind:'comet', sub:'perihelion', id, t: cm.T, dist: body(id, cm.T).dist, r: cm.q, mag: body(id, cm.T).mag, elong: body(id, cm.T).elong });
      /* brightest day of each spell in which the comet is well clear of the Sun */
      let k = -1; const flush = () => { if (k > 0 && A[k].mag < 10.5) push({ kind:'comet', sub:'best', id, t: t0 - 1 + k, mag: A[k].mag, dist: A[k].dist, elong: A[k].elong }); k = -1; };
      for (let i = 1; i < n; i++) if (A[i].elong > 25) { if (k < 0 || A[i].mag < A[k].mag) k = i; } else flush(); flush(); }
  }
  for (let a = 0; a < PLANETS.length; a++) for (let b = a + 1; b < PLANETS.length; b++) { const A = P[PLANETS[a]], B = P[PLANETS[b]], s = A.map((x, i) => sep(x.v, B[i].v));
    for (let i = 1; i < n; i++) if (s[i] < 4 && s[i] < s[i-1] && s[i] <= s[i+1]) { const c = t0 - 1 + i, t = golden(x => sep(body(PLANETS[a], x).v, body(PLANETS[b], x).v), c - 1, c + 1), d = sep(body(PLANETS[a], t).v, body(PLANETS[b], t).v), e = body(PLANETS[a], t).elong; if (d < 2.5 && e > 12) push({ kind:'planet', sub:'conjunction', id: PLANETS[a], id2: PLANETS[b], t, sep: d, elong: e }); } }
  for (let m = t0 - 30; m < t1 + 30; m += 29.53) {
    const f = phaseTime(180, m), w = phaseTime(0, m), le = lunarEclipse(f), se = solarEclipse(w), k = moonEcl(f).km;
    push({ kind:'moon', sub:'full', id:'moon', t: f, km: k, sup: k < 361000 }); push({ kind:'moon', sub:'new', id:'moon', t: w });
    if (le) push({ kind:'eclipse', sub:'lunar', id:'moon', ...le }); if (se) push({ kind:'eclipse', sub:'solar', id:'sun', ...se });
    for (const id of ['venus','mars','jupiter','saturn']) { let bst = null; for (let h = 0; h < 29.6; h += .5) { const s = sep(body('moon', w + h).v, body(id, w + h).v); if (!bst || s < bst.s) bst = { s, t: w + h }; }
      const t = golden(x => sep(body('moon', x).v, body(id, x).v), bst.t - .5, bst.t + .5, 25), s = sep(body('moon', t).v, body(id, t).v); if (s < 2 && body(id, t).elong > 15) push({ kind:'moon', sub:'pairing', id:'moon', id2: id, t, sep: s, elong: body(id, t).elong }); }
  }
  for (const s of SHOWERS) for (let y = 0; y < days/365 + 1; y++) push({ kind:'meteor', sub:'shower', id: s.id, shower: s, t: slTime(s.sl, t0 + 182 + y*365.25) });
  const uniq = new Map(); for (const e of ev.sort((a, b) => a.t - b.t)) { const k = [e.sub, e.id, e.id2, Math.round(e.t*2)].join(); if (![...uniq.values()].some(q => q.sub === e.sub && q.id === e.id && q.id2 === e.id2 && Math.abs(q.t - e.t) < .6)) uniq.set(k, e); }
  return [...uniq.values()];
}
const Z = [[29,'Pisces'],[53.4,'Aries'],[90.4,'Taurus'],[118.2,'Gemini'],[138,'Cancer'],[173.8,'Leo'],[217.8,'Virgo'],[241,'Libra'],[247.6,'Scorpius'],[266.2,'Ophiuchus'],[299.7,'Sagittarius'],[327.5,'Capricornus'],[351.6,'Aquarius'],[361,'Pisces']];
const zodiac = (lon, jd) => { const l = mod(lon - precLon(cent(jd)), 360); return Z.find(z => l < z[0])[1]; };

root.Astro = { R, D, AU, KM, PLANETS, COMETS, SHOWERS, addComet, mod, mod180, dot, len, sub, unit, cross, sph, lonLat, sep, jdOf, msOf, cent, eclToEq, rotZ, precLon, precession, mul, mulT, body, topo, helio, EL,
  gmst, horizonMatrix, observer, altAz, local, altOf, fixed, crossings, night, best, golden, showerNow, limitMag, meteorRate, sunCover, localSolar, sunEcl, moonEcl, phaseTime, findEvents, nameOf, zodiac };
})(typeof window === 'undefined' ? globalThis : window);
if (typeof module !== 'undefined') module.exports = globalThis.Astro;
