{
const A = Astro, G = GUIDE, SKY = window.SKY, $ = s => document.querySelector(s), { D } = A;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const mem = { get(k, d) { try { return JSON.parse(localStorage.getItem('planetarium.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('planetarium.' + k, JSON.stringify(v)); } catch {} } };

/* ---------- place and time ---------- */
const zone = Intl.DateTimeFormat().resolvedOptions().timeZone, same = { 'Asia/Calcutta':'Asia/Kolkata', 'Asia/Katmandu':'Asia/Kathmandu' }[zone] || zone;
const toPlace = q => ({ name: q[0], lat: q[1], lon: q[2], tz: q[3] });
const guess = () => { const pref = { 'Asia/Kolkata':'Mumbai', 'America/Los_Angeles':'Los Angeles', 'Africa/Cairo':'Cairo', 'Africa/Johannesburg':'Johannesburg' }[same], hit = G.places.find(q => pref ? q[0] === pref : q[3] === same); if (hit) return toPlace(hit);
  const off = -new Date().getTimezoneOffset(); return toPlace(G.places.find(q => Math.abs(tzOff(Date.now(), q[3]) - off) < 31 && q[1] > 0) || G.places.find(q => q[0] === 'London')); };
const fmts = {}, fmt = (tz, o) => fmts[tz + JSON.stringify(o)] ||= new Intl.DateTimeFormat('en-GB', { timeZone: tz, ...o });
function tzOff(ms, tz) { const p = Object.fromEntries(fmt(tz, { year:'numeric', month:'numeric', day:'numeric', hour:'numeric', minute:'numeric', hourCycle:'h23' }).formatToParts(ms).map(x => [x.type, +x.value])); return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - ms)/60000); }
const S = { place: null, day: '', jd: 0, run: false, tab: 'today', trail: [], journey: null, stop: -1, playing: false, filter: 'all', sel: null, site: mem.get('site', 6), voice: false,
  layers: Object.assign({ lines: true, names: true, grid: false, ecliptic: false, milky: true, meteors: true }, mem.get('layers', {})) };
const tf = (jd, o) => fmt(S.place.tz, o).format(A.msOf(jd)), clock = jd => tf(jd, { hour:'2-digit', minute:'2-digit', hourCycle:'h23' }), dayText = jd => tf(jd, { weekday:'short', day:'numeric', month:'short', year:'numeric' });
const dayKey = jd => { const p = Object.fromEntries(fmt(S.place.tz, { year:'numeric', month:'2-digit', day:'2-digit' }).formatToParts(A.msOf(jd)).map(x => [x.type, x.value])); return `${p.year}-${p.month}-${p.day}`; };
const noonOf = key => { const u = Date.parse(key + 'T12:00:00Z'); return A.jdOf(u - tzOff(u, S.place.tz)*60000); };
const nightKey = jd => dayKey(jd - .5), addDays = (key, n) => new Date(Date.parse(key + 'T12:00:00Z') + n*864e5).toISOString().slice(0, 10);
const nights = new Map(), nightOf = key => { const k = key + S.place.lat + S.place.lon; if (!nights.has(k)) nights.set(k, A.night(noonOf(key), S.place)); return nights.get(k); };
const compass = az => ['north','north-east','east','south-east','south','south-west','west','north-west'][Math.round(az/45) % 8];
const hi = alt => alt > 65 ? 'almost overhead' : alt > 35 ? 'high' : alt > 15 ? 'part-way up' : 'low';
const km = au => { const m = au*A.AU/1e6; return m < 1 ? `${Math.round(au*A.AU).toLocaleString('en')} km` : m < 1000 ? `${m.toFixed(1)} million km` : `${(m/1000).toFixed(2)} billion km`; };
const sizeOf = b => b.diam >= 60 ? `${(b.diam/60).toFixed(1)} arcminutes` : `${b.diam.toFixed(1)} arcseconds`;
const few = x => x < 1.5 ? 'one' : Math.round(x);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1), an = s => s.replace(/^the /, '');

/* ---------- objects ---------- */
const plain = s => s.replace(/\[\[[^|\]]+\|([^\]]+)\]\]/g, '$1');
/* the guide's own deep-sky text wins; deep-data.js adds the rest and every object's distance and width */
{ const own = new Map(G.deep.map(d => [d[0], d])), more = { 'NGC 869': [7500, 60, '', ''], 'NGC 5139': [17000, 55, '', ''], 'NGC 3372': [8500, 120, '', ''], LMC: [163000, 650, '', 'irregular'] }, ids = new Set(window.DEEP.map(d => d[0]));
  G.deep = window.DEEP.map(d => { const o = own.get(d[0]); return o ? [d[0], o[1], o[2], o[3], o[4], d[5], o[6], ...d.slice(7)] : d; }).concat(G.deep.filter(d => !ids.has(d[0])).map(d => [...d, ...more[d[0]]])); }
const starNo = {}; for (const i in SKY.names) starNo[SKY.names[i]] ??= i;
for (const c of G.comets.concat(mem.get('comets', []))) A.addComet(c);
const N = SKY.stars.length/4, starDir = new Float64Array(N*3), starCol = [];
const bvCol = b => b < -.1 ? '#b9d0ff' : b < .15 ? '#d6e2ff' : b < .45 ? '#f5f6ff' : b < .8 ? '#fff4dd' : b < 1.2 ? '#ffe0b3' : '#ffc48f';
for (let i = 0; i < N; i++) { const v = A.sph(SKY.stars[i*4], SKY.stars[i*4+1]); starDir.set(v, i*3); starCol.push(bvCol(SKY.stars[i*4+3])); }
function obj(key) {
  const [k, id] = key.split(':');
  if (k === 'idea') { const q = LIB.ideas[id]; return { key, idea: true, type: 'Idea', name: q.t, vec: () => [0, 0, 1], fov: 60 }; }
  if (k === 'star') { const i = +(starNo[id] ?? id), s = SKY.stars; return { key, type: 'Star', name: SKY.names[i] || SKY.desig[i] || 'Unnamed star', vec: A.fixed(s[i*4], s[i*4+1]), mag: s[i*4+2], fov: 40 }; }
  if (k === 'con') { const g = G.constellations[id], c = SKY.cons[id]; return { key, type: 'Constellation', name: c[0], title: g?.[3], text: g?.[4], vec: g ? A.fixed(g[0], g[1]) : A.fixed(c[1], c[2]), fov: g ? g[2]*1.5 : 50 }; }
  if (k === 'dso') { const q = G.deep.find(d => d[0] === id); const no = /^(M|NGC) ?\d/.test(q[0]) ? q[0] : ''; return { key, type: cap(q[5] === 'globular' ? 'globular cluster' : q[5]), name: q[1] ? cap(q[1]) + (no ? ` (${no})` : '') : no, vec: A.fixed(q[2], q[3]), mag: q[4] > 50 ? null : q[4], text: plain(q[6]), fov: 26 }; }
  if (k === 'rad') { const s = A.SHOWERS.find(q => q.id === id); return { key, type: 'Meteor shower radiant', name: s.name, vec: A.fixed(s.ra, s.dec), shower: s, text: `Meteors appear all over the sky but trace back to this point. The dust comes from ${s.parent}. ${s.note}`, fov: 95 }; }
  const c = A.COMETS[k]; return { key, body: k, type: c ? 'Comet' : k === 'sun' ? 'Star' : k === 'moon' ? 'Moon' : 'Planet', name: an(A.nameOf(k)), vec: jd => A.topo(k, jd, S.place).v, text: c ? c.text : G.planets[k], fov: 45, comet: c };
}
const where = (o, jd) => A.altAz(A.local(o.vec(jd), jd, S.place)), altF = o => jd => where(o, jd).alt;
const conOf = (b, jd) => A.zodiac(b.lon, jd);

/* ---------- events ---------- */
let events = [], base = 0;
const targetOf = e => e.sub === 'shower' ? 'rad:' + e.id : e.id;
/* When and how well an event shows from here */
function evaluate(e) {
  const p = S.place, o = obj(targetOf(e));
  if (e.sub === 'solar') { const l = A.localSolar(e, p); return { t: l.t, key: nightKey(l.t), ok: l.cover > .01, cover: l.cover, says: l.cover > .01 ? `${l.cover > .9995 ? 'Total' : l.cover > .99 ? 'Over 99% of the Sun covered' : Math.round(l.cover*100) + '% of the Sun covered'} from ${p.name} at ${clock(l.t)}` : `Not visible from ${p.name}` }; }
  if (e.sub === 'lunar') { const a = where(o, e.t).alt; return { t: e.t, key: nightKey(e.t), ok: a > 0, says: a > 0 ? `Moon ${Math.round(a)}° up at the middle of the eclipse, ${clock(e.t)}` : `The Moon is below the horizon from ${p.name}` }; }
  if (e.sub === 'new') return { t: noonOf(nightKey(e.t)) + .4, key: nightKey(e.t), ok: true, says: 'No moonlight: the darkest nights of the month' };
  const mid = nightKey(e.t), today = nightKey(A.jdOf(Date.now())); let r = null;
  for (const key of [mid, addDays(mid, -1), addDays(mid, 1)]) {
    if (key < today && mid >= today) continue; const noon = noonOf(key); let b;
    if (e.sub === 'shower') { b = null; for (let i = 0; i <= 48; i++) { const t = noon + i/48; if (A.altOf('sun', t, p) > -10) continue; const rate = A.meteorRate(e.shower, t, p, S.site); if (!b || rate > b.rate) b = { t, rate, alt: 0 }; } if (b) { b.alt = altF(o)(b.t); b.score = b.rate; } }
    else { b = A.best(altF(o), noon, p, e.id === 'mercury' || e.id === 'venus' || o.comet ? -6 : -9); if (b) b.score = Math.min(b.alt, 20) - Math.abs(b.t - e.t)*14; }
    if (b && b.alt > 3 && (!r || b.score > r.score)) r = { ...b, key, ok: true };
    if (r && e.sub !== 'shower' && r.alt > 20) break;
  }
  if (!r) return { t: e.t, key: mid, ok: false, says: `Not visible from ${p.name}: ${e.elong < 20 ? 'too close to the Sun' : 'too low or below the horizon after dark'}` };
  const w = where(o, r.t); r.az = w.az;
  r.says = e.sub === 'shower' ? `Best ${tf(r.t, { weekday:'short', day:'numeric', month:'short' })} at ${clock(r.t)}: about ${few(r.rate)} an hour` : `Best at ${clock(r.t)}, ${hi(r.alt)} in the ${compass(r.az)}`;
  if (o.comet && e.mag > S.site) r.says += e.mag > 10 ? '. Telescope needed' : '. Binoculars needed';
  return r;
}
const title = e => { const n = cap(an(A.nameOf(e.id))), m = e.id2 && A.nameOf(e.id2); return { closest: `${n} closest to Earth`, opposition: `${n} opposite the Sun`, elongation: `${n} at its best, ${e.east ? 'evening' : 'morning'} sky`, conjunction: `${n} meets ${m}`, perihelion: `${n} closest to the Sun`, best: `${n} at its best in the dark`, full: e.sup ? 'Full Moon, a supermoon' : 'Full Moon', new: 'New Moon', lunar: `${cap(e.type || '')} eclipse of the Moon`, solar: `${cap(e.type || '')} eclipse of the Sun`, pairing: `Moon beside ${m}`, shower: e.shower?.name + ' peak' }[e.sub]; };
const about = e => ({ closest: () => `${km(e.dist)} away (${e.dist.toFixed(3)} AU), ${e.diam ? `${e.diam.toFixed(1)} arcseconds wide, ` : ''}magnitude ${e.mag.toFixed(1)}`, opposition: () => `Up all night, magnitude ${e.mag.toFixed(1)}`, elongation: () => `${e.elong.toFixed(0)}° from the Sun, magnitude ${e.mag.toFixed(1)}`, conjunction: () => `${e.sep.toFixed(1)}° apart`, pairing: () => `${e.sep.toFixed(1)}° apart as seen from Earth’s centre`,
  perihelion: () => `${km(e.r)} from the Sun, forecast magnitude ${e.mag.toFixed(1)}`, best: () => `Forecast magnitude ${e.mag.toFixed(1)}, ${e.elong.toFixed(0)}° from the Sun`, full: () => `${e.km.toLocaleString('en', { maximumFractionDigits: 0 })} km away`, new: () => '', lunar: () => e.type === 'penumbral' ? 'A soft grey shading, easy to miss' : `${Math.round(Math.min(1, e.umb)*100)}% of the Moon in Earth’s dark shadow`, solar: () => `Greatest at ${clock(e.t)} your time`, shower: () => `Peak ${tf(e.t, { day:'numeric', month:'short' })}, ${clock(e.t)}; up to ${e.shower.zhr} an hour under perfect skies` }[e.sub])();
function loadEvents() {
  const today = noonOf(nightKey(A.jdOf(Date.now()))), sel = noonOf(S.day); base = sel < today - 1 || sel > today + 380 ? sel : today;
  events = A.findEvents(base - .5, 400); const run = ++loadEvents.id; let i = 0;
  const step = () => { if (run !== loadEvents.id) return; const end = performance.now() + 14; while (i < events.length && performance.now() < end) { const e = events[i++]; e.at = evaluate(e); } if (i < events.length) setTimeout(step); else { events.sort((x, y) => (x.at.ok ? x.at.t : x.t) - (y.at.ok ? y.at.t : y.t)); if (!S.playing && S.stop < 0) buildTour(); render(); } };
  for (; i < Math.min(events.length, 6); i++) events[i].at = evaluate(events[i]); setTimeout(step);
}
loadEvents.id = 0;

/* ---------- the tour ---------- */
let tour = [];
const dirText = (o, t) => { const w = where(o, t); return `${hi(w.alt)} in the ${compass(w.az)}, ${Math.round(w.alt)}° up`; };
function eventStop(e) {
  const at = e.at || (e.at = evaluate(e)), o = obj(targetOf(e)), t = at.t, base = { key: targetOf(e), t, title: title(e), ev: e };
  if (!at.ok) return { ...base, text: `${about(e)}. ${at.says}, so there is nothing to look for here. Try another place to see it.`, fov: 60 };
  if (e.sub === 'shower') { const m = A.topo('moon', t, S.place), up = A.altAz(A.local(m.v, t, S.place)).alt > 0;
    return { ...base, fov: 110, text: `Look ${dirText(o, t)}, but take in as much sky as you can: meteors appear anywhere and trace back to this point. ${up && m.lit < .3 ? 'Only a slim Moon is up, which does little harm.' : up ? `The Moon is ${Math.round(m.lit*100)}% lit and up, so faint ones will be lost.` : 'The Moon is out of the way.'} Expect about ${few(at.rate)} an hour at your sky darkness. ${e.shower.note} The dust comes from ${e.shower.parent}.` }; }
  if (e.sub === 'solar') return { ...base, fov: 3, text: `${at.says}. Never look at the Sun without certified eclipse glasses${at.cover > .9995 ? ', except during the short time it is totally covered' : ''}. The Moon crosses straight between us and the Sun, and its shadow races over the ground.` };
  if (e.sub === 'lunar') return { ...base, fov: 4, text: `${about(e)}. ${at.says}. The Moon slides through Earth’s shadow. It is safe to watch with nothing but your eyes.` };
  if (e.sub === 'conjunction' || e.sub === 'pairing') { const s = A.sep(o.vec(t), obj(e.id2).vec(t)); return { ...base, fov: clamp(s*7, 6, 30), text: `${dirText(o, t).replace(/^./, c => c.toUpperCase())}. They sit ${s.toFixed(1)}° apart at this moment; your little finger at arm’s length covers about 1°. They only look close: ${cap(A.nameOf(e.id2))} is ${km(A.body(e.id2, t).dist)} away and ${A.nameOf(e.id)} ${km(A.body(e.id, t).dist)}.` }; }
  if (e.sub === 'closest' && !o.comet) { const far = A.EL[e.id][0] + 1; return { ...base, fov: 40, tab: 'object', text: `${cap(dirText(o, t))}. It is ${about(e)}. On the far side of the Sun it can be about ${(far/e.dist).toFixed(1)} times farther away. Even now it is a point to the eye; the difference you notice is brightness. The Object tab shows its orbit and how its distance changes.` }; }
  if (o.comet) return { ...base, fov: 35, tab: 'object', text: `${cap(dirText(o, t))}. ${about(e)}. Look for a soft smudge rather than a sharp star, with the tail pointing away from the Sun. ${o.comet.text || ''} Comet brightness is a forecast and can be off by a magnitude or more.` };
  if (e.sub === 'opposition') return { ...base, fov: 45, text: `${cap(dirText(o, t))}. Earth is passing between ${A.nameOf(e.id)} and the Sun, so it rises around sunset, stays up all night and is at its brightest. ${G.planets[e.id]}` };
  return { ...base, fov: e.sub === 'full' ? 8 : 50, text: `${cap(dirText(o, t))}. ${about(e)}. ${e.sub === 'full' ? (e.sup ? 'The Moon is near its closest point, so it looks a little larger and brighter than an average full Moon. ' : '') + 'It washes out faint stars, so save the galaxies for another night.' : G.planets[e.id] || ''}` };
}
let picked = null;
function buildTour() {
  const n = nightOf(S.day), p = S.place, dusk = n.nautical[0] || n.civil[0], out = [];
  const dark0 = n.nautical[0] ?? n.noon + .5, dark1 = n.nautical[1] ?? dark0 + .02;
  const near = events.filter(e => e.at?.key === S.day && (e.at.ok || e === picked) && e !== picked && !['new','perihelion'].includes(e.sub) && !(e.sub === 'opposition' && events.some(q => q.sub === 'closest' && q.id === e.id && q.at?.key === S.day))).slice(0, 4);
  const evs = (picked ? [picked] : []).concat(near), done = new Set(evs.flatMap(e => [e.id, e.sub === 'conjunction' ? e.id2 : '']));
  const open = { title: 'Your sky this night', t: n.civil[0] ?? n.noon + .5, look: [250, 18], fov: 95, text: n.set ? `The Sun sets at ${clock(n.set)} in ${p.name}${n.astro[0] ? ` and the sky is fully dark by ${clock(n.astro[0])}` : ', but the sky never gets fully dark'}. Give your eyes twenty minutes away from bright screens. ` : n.alwaysUp ? 'The Sun does not set tonight, so stars stay hidden. You can still turn back the calendar. ' : 'The Sun does not rise today. ' };
  if (n.set) open.look[0] = where(obj('sun'), n.set).az;
  const moon = A.best(altF(obj('moon')), n.noon, p, -9), mb = A.body('moon', n.noon + .5);
  open.text += moon && moon.alt > 3 ? `The Moon is ${Math.round(mb.lit*100)}% lit.` : 'The Moon stays out of sight during the dark hours.';
  for (const id of ['mercury','venus','mars','jupiter','saturn']) { if (done.has(id)) continue; const o = obj(id), dim = id === 'mercury' ? -6 : id === 'venus' ? -8 : -13, b = A.best(altF(o), n.noon, p, dim); if (!b || b.alt < 7) continue;
    /* first comfortable moment, not always the highest */
    let t = b.t; for (let q = n.noon; q < n.noon + 1; q += 1/96) if (A.altOf('sun', q, p) < dim && altF(o)(q) > Math.min(28, b.alt - 1)) { t = q; break; }
    const x = A.body(id, t); out.push({ key: id, t, title: o.name, fov: 45, text: `${cap(dirText(o, t))}, in ${conOf(x, t)}. Magnitude ${x.mag.toFixed(1)}, ${km(x.dist)} away. ${G.planets[id]}` }); }
  if (moon && moon.alt > 6 && !done.has('moon')) { let t = moon.t; for (let q = n.noon; q < n.noon + 1; q += 1/96) if (A.altOf('sun', q, p) < -9 && altF(obj('moon'))(q) > Math.min(25, moon.alt - 1)) { t = q; break; } const x = A.body('moon', t);
    out.push({ key: 'moon', t, title: 'The Moon', fov: 9, text: `${cap(dirText(obj('moon'), t))} and ${Math.round(x.lit*100)}% lit, ${km(x.dist)} away. ${x.lit > .9 ? 'With the Sun shining straight down on it the surface looks flat; come back near half Moon for the best craters.' : 'Look along the line between light and dark, where low sunlight throws crater shadows into relief.'}` }); }
  for (const id in A.COMETS) if (!done.has(id)) { const o = obj(id), x = A.body(id, n.noon + .5); if (x.mag > 9) continue; const b = A.best(altF(o), n.noon, p, -9); if (b && b.alt > 8) out.push({ key: id, t: b.t, title: o.name, fov: 35, text: `${cap(dirText(o, b.t))}. Forecast magnitude ${x.mag.toFixed(1)}${x.mag > S.site - .5 ? ', so bring binoculars' : ''}. A soft smudge with a tail pointing away from the Sun. ${o.comet.text || ''}` }); }
  const t1 = Math.min(dark0 + .07, (dark0 + dark1)/2), pick = (list, fn, count, t) => list.map(k => ({ k, a: altF(obj(k))(t) })).filter(q => q.a > 22).sort((a, b) => fn(b) - fn(a)).slice(0, count);
  const cons = Object.keys(G.constellations).map(k => 'con:' + k), used = new Set(), star = { 'con:Ori': 40, 'con:Sco': 34, 'con:Cru': 40, 'con:UMa': 26, 'con:Cyg': 20, 'con:Leo': 14, 'con:Sgr': 18, 'con:Cas': 10, 'con:Tau': 8, 'con:Cen': 12 };
  const dark = t => A.altOf('sun', t, p) < -9;
  for (const [t, c] of [[t1, 2], [(dark0 + dark1)/2, 1], [dark1 - .05, 1]]) if (dark(t)) for (const q of pick(cons.filter(k => !used.has(k)), x => x.a + (star[x.k] || 0), c, t)) { used.add(q.k); const o = obj(q.k); out.push({ key: q.k, t, title: o.title, fov: o.fov, text: `${cap(dirText(o, t))}. ${o.text}` }); }
  const mw = mb.lit < .6 || !(moon && moon.alt > 3); if (dark(t1 + .04)) for (const q of pick(G.deep.filter(d => d[4] < (mw ? 5 : 3) && d[5] !== 'pattern' && d[5] !== 'star system').map(d => 'dso:' + d[0]), x => x.a - obj(x.k).mag*9, mw ? 2 : 1, t1 + .04)) { const o = obj(q.k), t = t1 + .04; out.push({ key: q.k, t, title: o.name, fov: 30, text: `${cap(dirText(o, t))}. ${o.text}` }); }
  tour = [open, ...evs.filter(e => e === picked).map(eventStop), ...[...evs.filter(e => e !== picked).map(eventStop), ...out].sort((a, b) => a.t - b.t)];
}

/* ---------- camera ---------- */
const cam = { az: 180, alt: 30, fov: 90 }; let fly = null, follow = null;
const aim = st => st.key ? where(obj(st.key), st.t ?? S.jd) : { az: st.look[0], alt: st.look[1] };
function flyTo({ t = S.jd, fov = cam.fov, key, look }) {
  const a = aim({ key, look, t }), lift = fov > 25 ? fov*.12 : 0;
  fly = { p: 0, from: { ...cam, jd: S.jd }, az: A.mod180(a.az - cam.az), alt: clamp(a.alt + (a.alt < 50 ? lift*.4 : 0), -5, 89), fov, jd: t, far: Math.abs(t - S.jd) > 1.1 }; follow = key ? { key, dy: fly.alt - a.alt } : null;
  if (fly.far) { S.jd = t; fly.from.jd = t; } if (calm) fly.p = 1; setRun(false);
}

/* ---------- drawing ---------- */
const cv = $('#sky'), g = cv.getContext('2d'); let W = 0, H = 0, K = 1, M = null, C = null, hits = [];
const E3 = A.sph; // azimuth measured from north through east: x=east, y=north
const enuOf = (az, alt) => { const c = Math.cos(alt/D); return [c*Math.sin(az/D), c*Math.cos(az/D), Math.sin(alt/D)]; };
function setCam() { const f = enuOf(cam.az, cam.alt), r = [Math.cos(cam.az/D), -Math.sin(cam.az/D), 0], u = A.cross(r, f); C = [...r, ...u, ...f]; K = Math.min(W, H*1.25)/(4*Math.tan(cam.fov/4/D)); }
const proj = (e, back = -.6) => { const z = C[6]*e[0] + C[7]*e[1] + C[8]*e[2]; if (z < back) return null; const k = 2*K/Math.max(1 + z, 1e-4); return [W/2 + k*(C[0]*e[0] + C[1]*e[1] + C[2]*e[2]), H/2 - k*(C[3]*e[0] + C[4]*e[1] + C[5]*e[2])]; };
const unproj = (x, y) => { const a = (x - W/2)/(2*K), b = (H/2 - y)/(2*K), r2 = a*a + b*b, z = (1 - r2)/(1 + r2), k = 1 + z, q = [a*k, b*k, z]; return A.mulT(C, q); };
const onView = p => p && p[0] > -60 && p[0] < W + 60 && p[1] > -60 && p[1] < H + 60;
const pxDeg = () => K*2*Math.tan(.5/D)*1; // pixels per degree at the centre
const glow = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), q = x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#fff'); q.addColorStop(.25, '#ffffff66'); q.addColorStop(1, '#fff0'); x.fillStyle = q; x.fillRect(0, 0, 64, 64); return c; })();
/* Milky Way: soft puffs along the galactic plane, denser toward the centre, with a dark rift */
const milky = (() => { let s = 7; const rnd = () => (s = s*16807 % 2147483647)/2147483647, pole = A.sph(192.859, 27.128), cen = A.sph(266.405, -28.936), y = A.cross(pole, cen), a = [];
  for (let i = 0; i < 1500; i++) { const l = rnd()*360, toC = Math.abs(A.mod180(l)), wide = 5 + 7*Math.exp(-toC*toC/900), b = (rnd() + rnd() + rnd() - 1.5)*wide*1.5, core = .35 + .65*Math.exp(-toC*toC/2600), rift = l < 85 && Math.abs(b - 1.5) < 2.2 ? .25 : 1;
    const c = Math.cos(b/D), v = [0,1,2].map(k => c*Math.cos(l/D)*cen[k] + c*Math.sin(l/D)*y[k] + Math.sin(b/D)*pole[k]); a.push([v, (4 + rnd()*7), core*rift*(.5 + rnd()*.5)]); } return a; })();
const mix = (a, b, t) => a.map((x, i) => Math.round(x + (b[i] - x)*t)), rgb = c => `rgb(${c})`;
const RAMP = [[-18,[5,13,20],[13,31,38]],[-12,[8,20,38],[30,54,70]],[-6,[22,46,84],[196,116,96]],[-1,[58,96,150],[246,178,128]],[6,[82,140,196],[196,220,228]],[90,[64,132,200],[176,212,232]]];
function skyCols(alt) { let i = 0; while (i < RAMP.length - 2 && alt > RAMP[i+1][0]) i++; const a = RAMP[i], b = RAMP[i+1], t = clamp((alt - a[0])/(b[0] - a[0]), 0, 1); return [mix(a[1], b[1], t), mix(a[2], b[2], t)]; }
const hill = az => 1.1 + .9*Math.sin(az/D*3 + 1) + .7*Math.sin(az/D*7 + 2) + .35*Math.sin(az/D*19) + .18*Math.sin(az/D*53);
let sunB, moonB, planets = [], lim = 6, cover = 0, rates = [], meteors = [], lastT = 0;
function text(s, x, y, col, size = 13, al = 'left') { g.font = `500 ${size}px Figtree,system-ui,sans-serif`; g.textAlign = al; g.lineWidth = 3; g.strokeStyle = '#0510149c'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); }
function curve(pts, close) { let on = false; g.beginPath(); for (const e of pts) { const p = proj(e); if (!p || Math.abs(p[0]) > 9000 || Math.abs(p[1]) > 9000) { on = false; continue; } on ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); on = true; } }
function phaseDisc(x, y, r, b, id, col) { // lit limb faces the Sun
  const e = A.local(b.v, S.jd, S.place), s = A.local(sunB.v, S.jd, S.place), p = proj(A.unit(e)), step = A.unit(A.unit(e).map((c, i) => c + A.unit(s)[i]*.02)), q = proj(step) || p, ang = Math.atan2(q[1] - p[1], q[0] - p[0]);
  g.save(); g.translate(x, y); g.rotate(ang); g.fillStyle = id === 'moon' ? '#2b3439' : '#1c2226'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
  g.fillStyle = col; g.beginPath(); g.arc(0, 0, r, -Math.PI/2, Math.PI/2); const k = 1 - 2*b.lit; g.ellipse(0, 0, Math.abs(k)*r, r, 0, Math.PI/2, -Math.PI/2, k > 0); g.fill();
  if (id === 'moon' && r > 9) { g.clip(); g.rotate(-ang); g.fillStyle = '#8f938a66'; for (const [a, c, w, h] of [[-.35,-.35,.3,.26],[.1,-.42,.2,.18],[.38,-.2,.24,.2],[.62,.05,.12,.16],[-.5,.1,.3,.42],[-.2,.42,.22,.18],[.72,-.35,.1,.08]]) { g.beginPath(); g.ellipse(a*r, c*r, w*r, h*r, .3, 0, 7); g.fill(); } }
  g.restore(); }
const PCOL = { mercury:'#e8ddcf', venus:'#fffbe8', mars:'#ff9d6e', jupiter:'#ffe9cc', saturn:'#f7dfa8', uranus:'#b9ecec', neptune:'#9ab9ff' };
function drawPlanet(ctx, id, x, y, r, b, tilt = 0) {
  if (id === 'saturn') { const s = Math.abs(Math.sin((b.tilt || 0)/D)), ring = (a0, a1) => { ctx.strokeStyle = '#d9c08c'; for (const [k, w] of [[1.95,.42],[1.4,.3]]) { ctx.lineWidth = r*w*.9; ctx.beginPath(); ctx.ellipse(0, 0, r*k, Math.max(r*k*s, .4), 0, a0, a1); ctx.stroke(); } };
    ctx.save(); ctx.translate(x, y); ring(Math.PI, 2*Math.PI); ctx.fillStyle = PCOL.saturn; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ring(0, Math.PI); ctx.restore(); return; }
  ctx.save(); ctx.fillStyle = PCOL[id]; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.clip();
  if (id === 'jupiter') { ctx.fillStyle = '#b98660'; for (const [k, h] of [[-.42,.2],[.2,.22],[.68,.1],[-.8,.1]]) ctx.fillRect(x - r, y + k*r, 2*r, h*r); }
  if (id === 'mars') { ctx.fillStyle = '#a4552f88'; ctx.beginPath(); ctx.ellipse(x + r*.1, y + r*.15, r*.6, r*.25, .3, 0, 7); ctx.fill(); ctx.fillStyle = '#fff6ec'; ctx.beginPath(); ctx.ellipse(x, y - r*.97, r*.26, r*.1, 0, 0, 7); ctx.fill(); }
  ctx.restore(); }
function draw(now) {
  const p = S.place, jd = S.jd; hits = [];
  const hor = A.horizonMatrix(jd, p.lat, p.lon), pre = A.precession(jd); M = [0,1,2].flatMap(i => [0,1,2].map(j => hor[i*3]*pre[j] + hor[i*3+1]*pre[3+j] + hor[i*3+2]*pre[6+j]));
  setCam(); sunB = A.topo('sun', jd, p); moonB = A.topo('moon', jd, p); const se = A.unit(A.mul(hor, sunB.v)), me = A.unit(A.mul(hor, moonB.v)), sAlt = Math.asin(se[2])*D, mAlt = Math.asin(me[2])*D;
  cover = A.sep(sunB.v, moonB.v) < .6 && sAlt > -1 ? A.sunCover(jd, p) : 0; const total = cover > .9995, eff = total ? -9 : cover > .9 ? sAlt - (cover - .9)*60 : sAlt;
  lim = total ? 2.5 : A.limitMag(jd, p, S.site); let [top, low] = skyCols(eff);
  if (eff < -8) { const l = clamp((6.4 - S.site)/2.4, 0, 1)*.55; low = mix(low, [92, 84, 80], l); top = mix(top, [34, 40, 50], l*.6); if (mAlt > 0) { const k = moonB.lit**1.6*Math.sqrt(me[2])*.24; top = mix(top, [30, 66, 104], k); low = mix(low, [58, 104, 128], k); } }
  const Y = a => { const e = a > 90 ? enuOf(cam.az + 180, 180 - a) : enuOf(cam.az, a), q = proj(e); return q ? q[1] : -4*H; }, y0 = Y(0), y1 = Math.min(Y(75), y0 - 10), gr = g.createLinearGradient(0, y0, 0, y1);
  for (const a of [0, 4, 10, 20, 40, 75]) gr.addColorStop(clamp((Y(a) - y0)/(y1 - y0), 0, 1), rgb(mix(low, top, Math.pow(a/75, .5)))); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  if (sAlt > -17 && !total) { const q = proj(A.unit([se[0], se[1], Math.max(se[2], -.02)])); if (q) { const r = W*.75*(90/cam.fov)**.5, k = clamp((sAlt + 17)/14, 0, 1)*(sAlt > 5 ? .5 : .75), c = g.createRadialGradient(q[0], q[1], 0, q[0], q[1], r), col = sAlt > 4 ? '255,246,220' : '255,170,120'; c.addColorStop(0, `rgba(${col},${k})`); c.addColorStop(.4, `rgba(${col},${k*.28})`); c.addColorStop(1, `rgba(${col},0)`); g.fillStyle = c; g.fillRect(0, 0, W, H); } }
  const pd = pxDeg();
  if (S.layers.milky && lim > 4) { const a0 = clamp((lim - 4)/2.2, 0, 1)*.082; for (const [v, r, k] of milky) { const e = A.mul(M, v); if (e[2] < -.1) continue; const q = proj(e), s = r*pd*2; if (!q || q[0] < -s || q[0] > W + s || q[1] < -s || q[1] > H + s) continue; g.globalAlpha = a0*k*Math.min(1, cam.fov/30); g.drawImage(glow, q[0] - s/2, q[1] - s/2, s, s); } g.globalAlpha = 1; }
  if (S.layers.grid) { g.strokeStyle = '#7fb0b03d'; g.lineWidth = 1; for (let a = 15; a < 90; a += 15) { curve(Array.from({ length: 121 }, (_, i) => enuOf(i*3, a))); g.stroke(); } for (let z = 0; z < 360; z += 30) { curve(Array.from({ length: 31 }, (_, i) => enuOf(z, i*3))); g.stroke(); } }
  if (S.layers.ecliptic) { g.strokeStyle = '#ffc9a377'; g.setLineDash([6, 6]); g.lineWidth = 1.2; const T = A.cent(jd); curve(Array.from({ length: 121 }, (_, i) => A.mul(hor, A.eclToEq(A.sph(i*3, 0), T)))); g.stroke(); g.setLineDash([]); }
  const conA = clamp((lim - 1)/2.5, 0, 1), selCon = S.sel?.startsWith('con:') ? S.sel.slice(4) : '';
  if (S.layers.lines && conA > 0) for (const id in SKY.lines) { const on = id === selCon; g.strokeStyle = on ? '#ff8f7a' : '#8dc3c4'; g.globalAlpha = conA*(on ? .95 : .34); g.lineWidth = on ? 2 : 1; for (const l of SKY.lines[id]) { curve(l.map(q => A.mul(M, A.sph(q[0], q[1])))); g.stroke(); } } g.globalAlpha = 1;
  /* stars */
  const zoom = Math.max(0, 2.2*Math.log2(60/cam.fov)*.6), L = lim + (lim > 0 ? .5 : 0) + (cam.fov < 60 ? zoom : 0), s = SKY.stars;
  for (let i = 0; i < N; i++) { const m = s[i*4+2]; if (m > L) break; const x = starDir[i*3], y = starDir[i*3+1], z = starDir[i*3+2], u = M[6]*x + M[7]*y + M[8]*z; if (u < -.03) continue;
    const q = proj([M[0]*x + M[1]*y + M[2]*z, M[3]*x + M[4]*y + M[5]*z, u]); if (!onView(q)) continue; const d = L - m, r = clamp(Math.max(.7 + .085*Math.pow(Math.max(d, 0), 1.75), (3.4 - m)*.55) + (m < 1.5 ? (1.5 - m)*.6 : 0), .6, 5.5), tw = calm || m > 3 ? 1 : 1 + .13*Math.sin(now/130 + i*7)*(1.25 - u);
    g.globalAlpha = clamp(.42 + d*.3, 0, 1); g.fillStyle = starCol[i]; if (r < 1) g.fillRect(q[0] - r, q[1] - r, 2*r, 2*r); else { g.beginPath(); g.arc(q[0], q[1], r*tw, 0, 7); g.fill(); if (m < 1.6) { g.globalAlpha = .3; g.drawImage(glow, q[0] - r*5, q[1] - r*5, r*10, r*10); } }
    if (m < 5.5) hits.push([q[0], q[1], 12, 'star:' + i, m]); if (S.layers.names && SKY.names[i] && m < (cam.fov > 80 ? 1.3 : cam.fov > 40 ? 2.1 : 3.6) && d > .8) { g.globalAlpha = .85; text(SKY.names[i], q[0] + r + 5, q[1] + 4, '#cfdedc'); } }
  g.globalAlpha = 1;
  if (S.layers.names && conA > 0 && cam.fov > 22) for (const id in SKY.cons) { const c = SKY.cons[id], q = proj(A.mul(M, A.sph(c[1], c[2]))); if (!onView(q) || A.mul(M, A.sph(c[1], c[2]))[2] < .02) continue; if (cam.fov > 75 && !G.constellations[id]) continue; g.globalAlpha = conA*.75; g.font = '16px Marcellus,Georgia,serif'; g.textAlign = 'center'; g.fillStyle = id === selCon ? '#ff8f7a' : '#9fcbc9'; g.fillText(c[0], q[0], q[1]); hits.push([q[0], q[1] - 5, 26, 'con:' + id, 9]); }
  g.globalAlpha = 1;
  for (const d of G.deep) { if (d[4] > lim + (cam.fov < 30 ? 4 : 1.5) && S.sel !== 'dso:' + d[0]) continue; const e = A.mul(M, A.sph(d[2], d[3])), q = proj(e); if (!onView(q) || e[2] < 0) continue; const r = clamp(pd*(d[8] || 12)/100, 4, 70); g.globalAlpha = .4; g.drawImage(glow, q[0] - r, q[1] - r*.7, r*2, r*1.4); g.globalAlpha = 1; hits.push([q[0], q[1], 16, 'dso:' + d[0], 4]); if (S.layers.names && (cam.fov < 62 && d[4] < 4.6 || cam.fov < 24 || S.sel === 'dso:' + d[0])) text(d[1] ? cap(d[1]) : d[0], q[0] + 9, q[1] + 16, '#a8d4ff'); }
  /* active radiants */
  for (const { s: w, zhr } of rates) if (zhr > 1.5) { const e = A.mul(M, A.sph(w.ra, w.dec)), q = proj(e); if (!onView(q) || e[2] < 0 || lim < 2) continue; g.strokeStyle = '#8fe0cf'; g.lineWidth = 1.4; for (let k = 0; k < 8; k++) { const a = k*Math.PI/4; g.beginPath(); g.moveTo(q[0] + 6*Math.cos(a), q[1] + 6*Math.sin(a)); g.lineTo(q[0] + 13*Math.cos(a), q[1] + 13*Math.sin(a)); g.stroke(); } if (S.layers.names) text(w.name, q[0] + 17, q[1] + 4, '#8fe0cf', 14); hits.push([q[0], q[1], 20, 'rad:' + w.id, 0]); }
  /* comets */
  for (const id in A.COMETS) { const b = A.topo(id, jd, p); if (b.mag > 14 && S.sel !== id) continue; const u = A.unit(b.v), e = A.mul(hor, u), q = proj(e); if (!onView(q) || e[2] < -.01 || (b.mag > lim + 4 && S.sel !== id)) continue;
    const away = A.unit(A.sub(b.v, sunB.v)), len = clamp(9 - b.mag*.8, 1.5, 9)/D, f = A.unit(u.map((c, i) => c + away[i]*len)), t = proj(A.mul(hor, f)), k = clamp((lim + 4 - b.mag)/5, .25, 1), a = Math.atan2(t[1] - q[1], t[0] - q[0]), l = Math.max(26, Math.hypot(t[0] - q[0], t[1] - q[1]));
    g.save(); g.translate(q[0], q[1]); g.rotate(a); const c = g.createLinearGradient(0, 0, l, 0); c.addColorStop(0, `rgba(190,226,255,${.65*k})`); c.addColorStop(1, 'rgba(190,226,255,0)'); g.fillStyle = c; g.beginPath(); g.moveTo(0, -3); g.quadraticCurveTo(l*.6, -l*.05, l, -l*.12); g.lineTo(l, l*.1); g.quadraticCurveTo(l*.6, l*.05, 0, 3); g.fill(); g.restore(); g.globalAlpha = k; g.drawImage(glow, q[0] - 11, q[1] - 11, 22, 22); g.globalAlpha = 1; if (S.layers.names) text(an(A.nameOf(id)), q[0] + 10, q[1] + 18, '#a8d4ff', 14); hits.push([q[0], q[1], 20, id, -3]); }
  /* planets, Sun, Moon */
  for (const id of A.PLANETS) { const b = A.topo(id, jd, p); if (b.mag > L + .5 && S.sel !== id) continue; const e = A.mul(hor, A.unit(b.v)), q = proj(e); if (!onView(q) || e[2] < -.01) continue; const tr = b.diam/7200*pd, r = Math.max(tr, clamp(3.6 - b.mag*.75, 1.8, 7)), al = clamp((L + 1.5 - b.mag)/2, .2, 1);
    g.globalAlpha = al*.4; g.drawImage(glow, q[0] - r*4, q[1] - r*4, r*8, r*8); g.globalAlpha = al; if (tr > 5) drawPlanet(g, id, q[0], q[1], tr, b); else { g.fillStyle = PCOL[id]; g.beginPath(); g.arc(q[0], q[1], r, 0, 7); g.fill(); } if (S.layers.names) text(cap(id), q[0] + r + 6, q[1] + 5, '#ffd9bd', 15); g.globalAlpha = 1; hits.push([q[0], q[1], Math.max(18, r), id, -5]); }
  { const q = proj(se); if (onView(q) && sAlt > -1.5) { const r = Math.max(sunB.diam/7200*pd, 11); if (total) { g.globalAlpha = .9; g.drawImage(glow, q[0] - r*4.5, q[1] - r*3.6, r*9, r*7.2); g.globalAlpha = 1; } g.fillStyle = sAlt < 6 ? '#ffd9a0' : '#fffbe6'; g.beginPath(); g.arc(q[0], q[1], r, 0, 7); g.fill(); hits.push([q[0], q[1], r + 6, 'sun', -9]); if (S.layers.names && cam.fov > 10) text('Sun', q[0] + r + 6, q[1] + 5, '#fff'); } }
  { const q = proj(me), near = A.sep(sunB.v, moonB.v) < 2; if (onView(q) && mAlt > -1.5 && (!near || cover > 0 || cam.fov < 12)) { const real = moonB.diam/7200*pd, r = near ? (cam.fov < 25 ? real : 11) : Math.max(real, 10); if (near) { if (cover > 0 || cam.fov < 6) { g.fillStyle = total ? '#0b0f12' : rgb(mix(low, top, .8)); g.beginPath(); g.arc(q[0], q[1], r, 0, 7); g.fill(); } }
      else { g.globalAlpha = .1 + .3*moonB.lit; g.drawImage(glow, q[0] - r*4, q[1] - r*4, r*8, r*8); g.globalAlpha = 1; phaseDisc(q[0], q[1], r, moonB, 'moon', '#f3efdd'); shadow(q, r); } hits.push([q[0], q[1], r + 6, 'moon', -8]); if (S.layers.names && cam.fov > 10) text('Moon', q[0] + r + 6, q[1] + 5, '#f3efdd', 15); } }
  drawMeteors(now);
  /* ground */
  g.fillStyle = eff > 0 ? '#2c3f38' : eff > -8 ? '#142322' : '#081315'; /* the skyline is one closed curve; the point opposite the view lies at infinity, which tells us which side is ground */
  g.beginPath(); for (let z = -180; z < 180; z += Math.abs(z) < 60 ? .5 : 2) { const q = proj(enuOf(cam.az + z, hill(cam.az + z)), -2); z > -180 ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); } g.closePath();
  if (-cam.alt < hill(cam.az + 180)) g.rect(-10, -10, W + 20, H + 20); g.fill('evenodd');
  for (const [n, z] of [['N',0],['NE',45],['E',90],['SE',135],['S',180],['SW',225],['W',270],['NW',315]]) { const q = proj(enuOf(z, -2.2*cam.fov/70)); if (onView(q)) { g.font = `${n.length > 1 ? 15 : 21}px Marcellus,Georgia,serif`; g.textAlign = 'center'; g.fillStyle = '#ff8f7a'; g.fillText(n, q[0], q[1] + 8); } }
  if (S.sel && !/^(con|idea):/.test(S.sel) && cam.fov > 12) { const e = A.unit(A.mul(hor, obj(S.sel).vec(jd))), q = proj(e); if (onView(q)) { const b = obj(S.sel).body, r = Math.max(20, b && (b === 'moon' || b === 'sun') ? A.body(b, jd).diam/7200*pd + 10 : 0); g.strokeStyle = '#ff8f7a'; g.lineWidth = 2; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(q[0], q[1], r, k*Math.PI/2 + .35, k*Math.PI/2 + 1.2); g.stroke(); } } }
}
/* Earth's shadow on the Moon */
function shadow(q, r) { const d = A.sep(moonB.v, sunB.v); if (d < 177.5) return; const jd = S.jd, sb = A.body('sun', jd), mb = A.body('moon', jd), anti = sb.v.map(x => -x/sb.dist), rel = A.sub(A.unit(mb.v), anti), hor = A.horizonMatrix(jd, S.place.lat, S.place.lon), e = A.unit(A.sub(A.unit(A.mul(hor, moonB.v)), A.mul(hor, rel))), c = proj(e); if (!c) return;
  const k = r/(mb.diam/7200), par = Math.asin(6378.14/A.AU/mb.dist)*D, um = 1.01*par + .0024 - sb.diam/7200, pe = um + sb.diam/3600; g.save(); g.beginPath(); g.arc(q[0], q[1], r, 0, 7); g.clip(); const x = q[0] + (c[0] - q[0])*k/pxDeg(), y = q[1] + (c[1] - q[1])*k/pxDeg(), w = g.createRadialGradient(x, y, um*k*.97, x, y, pe*k); w.addColorStop(0, '#5a1f12e6'); w.addColorStop(.03, '#2a2a2ab0'); w.addColorStop(1, '#2a2a2a00'); g.fillStyle = w; g.beginPath(); g.arc(x, y, pe*k, 0, 7); g.fill(); g.restore(); }
/* Meteors: real hourly rate, sped up so there is something to watch */
const BOOST = 60; let mClock = 0;
function drawMeteors(now) {
  if (now - mClock > 500 || !rates.length) { mClock = now; rates = A.SHOWERS.map(s => ({ ...A.showerNow(s, S.jd), rate: A.meteorRate(s, S.jd, S.place, S.site) })).filter(q => q.zhr > 0); }
  const dt = Math.min(.1, (now - lastT)/1000); lastT = now; if (!S.layers.meteors || lim < 1) { meteors = []; return; }
  if (!calm) for (const q of rates) if (Math.random() < q.rate*BOOST/3600*dt) { const rad = A.unit(A.mul(M, A.sph(q.s.ra, q.s.dec))); let e; for (let k = 0; k < 20; k++) { e = A.unit([Math.random()*2 - 1, Math.random()*2 - 1, Math.random()]); if (e[2] > .12 && onView(proj(e))) break; } const d = A.sep(rad, e); if (d < 4 || d > 150) continue; const away = A.unit(A.sub(e, rad.map(x => x*A.dot(rad, e)))); meteors.push({ e, away, len: Math.sin(d/D)*(8 + Math.random()*14)/D, t: 0, life: .35 + 14/q.s.v, b: Math.random()**2 }); }
  g.lineCap = 'round'; for (const m of meteors) { m.t += dt/m.life; const at = k => proj(A.unit(m.e.map((x, i) => x + m.away[i]*m.len*k))), a = at(clamp(m.t*1.4 - .4, 0, 1)), b = at(clamp(m.t*1.4, 0, 1)); if (!a || !b) continue; const c = g.createLinearGradient(a[0], a[1], b[0], b[1]); c.addColorStop(0, '#8fe0cf00'); c.addColorStop(1, `rgba(244,255,250,${.6 + .4*m.b})`); g.strokeStyle = c; g.lineWidth = 1.3 + 2*m.b; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } g.lineCap = 'butt'; meteors = meteors.filter(m => m.t < 1.3);
}

/* ---------- loop ---------- */
let prev = 0, dwell = 0, uiT = 0;
const ease = x => x < .5 ? 4*x**3 : 1 - (-2*x + 2)**3/2;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.1, (now - prev)/1000); prev = now; if (!W) return;
  if (fly) { fly.p = Math.min(1, fly.p + dt/2.2 + (calm ? 1 : 0)); const k = ease(fly.p), f = fly.from; cam.az = A.mod(f.az + fly.az*k, 360); cam.alt = f.alt + (fly.alt - f.alt)*k; const w = Math.max(f.fov, fly.fov, 55); cam.fov = Math.abs(fly.az) > 40 && Math.min(f.fov, fly.fov) < 40 ? (k < .5 ? f.fov + (w - f.fov)*ease(k*2) : w + (fly.fov - w)*ease(k*2 - 1)) : f.fov + (fly.fov - f.fov)*k; if (!fly.far) S.jd = f.jd + (fly.jd - f.jd)*k; if (fly.p >= 1) fly = null; }
  else if (S.run) { S.jd += dt*+$('#speed').value/86400; const k = nightKey(S.jd); if (k !== S.day) setDay(k, true); if (follow) { const a = aim({ key: follow.key }); cam.az = a.az; cam.alt = clamp(a.alt + follow.dy, -5, 89); } }
  if (S.playing && !fly && S.stop >= 0) { const need = clamp(tour[S.stop].text.length/15, 7, 26); if (!speaking) dwell += dt; const b = $('#now .bar div'); if (b) b.style.width = Math.min(100, dwell/need*100) + '%'; if (dwell > need) S.stop < tour.length - 1 ? go(S.stop + 1) : (S.playing = false, render()); }
  draw(now); if (now - uiT > 120) { uiT = now; tick(); }
}
function tick() {
  $('#clock').textContent = clock(S.jd); const n = noonOf(S.day), r = $('#night'); if (document.activeElement !== r || S.run || fly) r.value = Math.round((S.jd - n)*1440);
  const sa = A.altOf('sun', S.jd, S.place), tw = sa > -.8 ? 'daylight' : sa > -6 ? 'bright twilight' : sa > -12 ? 'twilight' : sa > -18 ? 'nearly dark' : 'full darkness'; $('#tz').textContent = `${dayText(S.jd)}, ${tw}`;
  const st = S.stop >= 0 ? tour[S.stop] : null, m = rates.reduce((s, q) => s + q.rate, 0), o = S.sel && obj(S.sel), w = o && !o.idea && where(o, S.jd);
  $('#cap b').textContent = st ? st.title : o ? o.name : S.place.name; let c = w ? (w.alt < 0 ? 'Below the horizon now' : `${Math.round(w.alt)}° up, ${compass(w.az)}`) : `Looking ${compass(cam.az)}`; if (cover > .005) c += `. Sun ${Math.floor(cover*100)}% covered`; if (S.layers.meteors && m > .7 && sa < -8 && !calm) c += `. Meteors shown ${BOOST}× faster than the real ${Math.round(m)} an hour`; $('#cap span').textContent = c;
  if (S.tab === 'object' && S.sel && S.run) live();
}
function setRun(v) { S.run = v; $('#run').setAttribute('aria-pressed', v); $('#run').textContent = v ? 'Pause time' : 'Run time'; }
function setDay(key, keep) { S.day = key; $('#date').value = key; const n = nightOf(key), stops = []; for (let i = 0; i <= 24; i++) { const [a, b] = skyCols(A.altOf('sun', n.noon + i/24, S.place)); stops.push(`${rgb(mix(a, b, .45))} ${(i/24*100).toFixed(1)}%`); } $('#night').style.setProperty('--track', `linear-gradient(90deg,${stops})`);
  const mk = [['Sunset', n.set, 1], ['Dark', n.astro[0], 0], ['Dawn', n.astro[1], 1], ['Sunrise', n.rise, 0]].filter(q => q[1]); $('#marks').innerHTML = mk.map(([l, t, left]) => `<span class="${l[0]}${l.length}" style="${left ? `right:min(${100 - (t - n.noon)*100}%, 100% - 92px)` : `left:min(${(t - n.noon)*100}%, 100% - 92px)`}">${l} ${clock(t)}</span>`).join('');
  if (!keep) { picked = null; S.stop = -1; S.playing = false; hush(); if (Math.abs(noonOf(key) - base) > 380 || noonOf(key) < base - 1) loadEvents(); buildTour(); } }
const restTime = () => { const n = nightOf(S.day), now = A.jdOf(Date.now()); return nightKey(now) === S.day && A.altOf('sun', now, S.place) < -9 ? now : (n.nautical[0] ? Math.min(n.nautical[0] + .06, ((n.nautical[0] + (n.nautical[1] || n.nautical[0] + .1))/2)) : n.noon + .5); };
/* Face the liveliest part of the sky */
function opening() { S.jd = restTime(); S.sel = null; const v = ['moon','jupiter','venus','mars','saturn','con:Ori','con:Sco','con:Cru','con:Cyg','con:UMa'].map(k => ({ ...where(obj(k), S.jd), k })).filter(q => q.alt > 8 && q.alt < 75), w = v.find(q => q.k === 'con:Ori' || q.k === 'con:Sco') || v[0]; flyTo({ look: [w ? w.az : 180, w ? clamp(w.alt - 6, 26, 52) : 32], fov: 92 }); }

/* ---------- speech ---------- */
let tts = null, speaking = false; (async () => { try { tts = window.claude?.use ? await claude.use('tts') : null; } catch {} if (tts || window.speechSynthesis && !window.claude) { say.ok = true; render(); } })();
function hush() { speaking = false; say.n++; try { tts ? tts.stop() : window.speechSynthesis?.cancel(); } catch {} }
function say(t) { hush(); if (!S.voice || !say.ok) return; const id = say.n, end = () => { if (id === say.n) { speaking = false; dwell = Math.max(dwell, 1e3); } }; speaking = true; if (tts) tts.speak(t, { language: 'en' }).then(end, e => { if (id !== say.n) return; speaking = false; if (['not_granted','unavailable'].includes(e?.code)) { say.ok = false; } S.voice = false; render(); }); else { const u = new SpeechSynthesisUtterance(t); u.lang = 'en'; u.onend = u.onerror = end; speechSynthesis.speak(u); } }
say.n = 0; say.ok = false;

/* ---------- panels ---------- */
function go(i) { S.stop = i; dwell = 0; const s = tour[i]; S.sel = s.key || null; S.tab = 'tour'; flyTo(s); say(`${s.title}. ${s.text}`); render(); if (innerWidth > 820) $('#body').scrollTop = 0; }
const KINDS = [['all','All'],['meteor','Meteors'],['planet','Planets'],['comet','Comets'],['eclipse','Eclipses'],['moon','Moon']];
const TABS = ['today','tour','events','learn','object'];
function render() {
  if (!S.place) return;
  for (const t of TABS) $('#t-' + t).setAttribute('aria-selected', S.tab === t); const B = $('#body'), foc = document.activeElement?.id;
  if (S.tab === 'today') guide.todayTab(B);
  else if (S.tab === 'learn') guide.learnTab(B);
  else if (S.tab === 'tour') { const s = tour[S.stop];
    B.innerHTML = `<div id="now">${s ? `<h2>${esc(s.title)}</h2><p>${esc(s.text)}</p><div class="bar"><div></div></div>` : `<h2>${esc(picked ? title(picked) : 'Tour for ' + tf(noonOf(S.day), { weekday:'long', day:'numeric', month:'long' }))}</h2><p>${tour.length} stops, about ${Math.max(2, Math.round(tour.reduce((a, q) => a + clamp(q.text.length/15, 7, 26) + 2, 0)/60))} minutes. It turns the sky to each sight at the time it looks best from ${esc(S.place.name)}.</p>`}
     <div class="row"><button class="go grow" id="play">${S.playing ? 'Pause tour' : s ? 'Continue tour' : 'Start tour'}</button>${s ? `<button id="back" ${S.stop ? '' : 'disabled'}>Back</button><button id="fwd" ${S.stop < tour.length - 1 ? '' : 'disabled'}>Next</button>` : ''}${say.ok ? `<button id="voice" aria-pressed="${S.voice}">${S.voice ? 'Voice on' : 'Voice off'}</button>` : ''}${s?.key ? '<button id="more">Details</button>' : ''}</div></div>
     <ol>${tour.map((q, i) => `<li><button class="stop" data-stop="${i}" ${i === S.stop ? 'aria-current="step" style="color:var(--hot)"' : ''}><time>${clock(q.t)}</time><b>${esc(q.title)}</b></button></li>`).join('')}</ol>`; }
  else if (S.tab === 'events') { let m = ''; const list = events.filter(e => S.filter === 'all' ? !['new','pairing'].includes(e.sub) && !(e.sub === 'full' && !e.sup) && e.sub !== 'opposition' : e.kind === S.filter);
    B.innerHTML = `<div class="chips">${KINDS.map(([k, l]) => `<button data-f="${k}" aria-pressed="${S.filter === k}">${l}</button>`).join('')}</div>` + (list.map(e => { const t = e.at?.ok ? e.at.t : e.t, k = tf(t, { month:'long', year:'numeric' }), h = k !== m ? `<h2 class="month">${m = k}</h2>` : ''; return `${h}<button class="ev ${e.at && !e.at.ok ? 'dim' : ''}" data-ev="${events.indexOf(e)}" style="--c:var(--${e.kind})"><time>${tf(t, { day:'numeric', month:'short' })}</time><b><i></i>${esc(title(e))}</b><small>${esc(about(e))}${e.at ? `${about(e) ? '. ' : ''}${esc(e.at.says)}.` : ''}</small></button>`; }).join('') || '<p class="note">Nothing of this kind in the next 13 months.</p>')
     + (S.filter === 'comet' || S.filter === 'all' ? `<details><summary>Add a newly found comet</summary><form id="cform"><p class="note">New comets turn up at short notice. Copy the orbit from the Minor Planet Center or JPL Small-Body Database.</p><label class="f">Name<input id="c-name" required maxlength="40"></label><div class="six">${[['q','Perihelion distance q (AU)'],['e','Eccentricity e'],['i','Inclination i (°)'],['w','Argument of perihelion ω (°)'],['node','Ascending node Ω (°)'],['T','Perihelion date (UTC)'],['H','Absolute magnitude'],['n','Activity n (usually 4)']].map(([k, l]) => `<label class="f">${l}<input id="c-${k}" ${k === 'T' ? 'type="date"' : 'type="number" step="any"'} ${k === 'n' ? 'value="4"' : ''} required></label>`).join('')}</div><button class="go">Add comet</button><p class="note" id="cerr" role="alert"></p></form>${mem.get('comets', []).map(c => `<p class="row"><span class="grow">${esc(c.name)}</span><button data-rm="${esc(c.id)}">Remove</button></p>`).join('')}</details>` : ''); }
  else if (!S.sel) B.innerHTML = `<div class="obj"><h2>Pick anything in the sky</h2><p>Tap a star, planet or constellation name, or search.</p>${finder()}</div>`;
  else guide.page(B, finder());
  if (foc && document.activeElement?.id !== foc) document.getElementById(foc)?.focus({ preventScroll: true });
}
const all = () => ['moon','sun',...A.PLANETS,...Object.keys(A.COMETS),...Object.keys(SKY.cons).map(k => 'con:' + k),...Object.keys(SKY.names).map(k => 'star:' + k),...G.deep.map(d => 'dso:' + d[0]),...A.SHOWERS.map(s => 'rad:' + s.id),...Object.keys(LIB.ideas).map(k => 'idea:' + k)].map(k => [obj(k).name, k]);
let index = null; const finder = () => { index ||= all(); return `<label class="f">Find an object or idea<input id="find" list="names" placeholder="Sirius, M87, black holes"></label><datalist id="names">${index.map(q => `<option value="${esc(q[0])}">`).join('')}</datalist>`; };
function live() { const o = obj(S.sel); if (o.idea) return; const w = where(o, S.jd), n = nightOf(S.day), c = A.crossings(altF(o), n.noon, -.57), b = o.body ? A.body(o.body, S.jd) : null, top = A.best(altF(o), n.noon, S.place, 90), F = [];
  F.push(['Now', w.alt < 0 ? 'below the horizon' : `${Math.round(w.alt)}° up, ${compass(w.az)}`], ['Rises', c.up[0] ? clock(c.up[0]) : w.alt > 0 ? 'never sets' : 'does not rise'], ['Highest', `${clock(top.t)}, ${Math.round(top.alt)}°`], ['Sets', c.down[0] ? clock(c.down[0]) : '–']); if (o.mag != null || b) F.push(['Magnitude', (b ? b.mag : o.mag).toFixed(1) + (o.comet ? ' (forecast)' : '')]);
  if (b) { F.push(['From Earth', km(b.dist)]); if (b.dist > .01) F.push(['Light takes', b.dist*8.317 < 90 ? `${(b.dist*8.317).toFixed(1)} minutes` : `${(b.dist*8.317/60).toFixed(1)} hours`]); if (b.r) F.push(['From the Sun', km(b.r)]); if (b.diam) F.push(['Looks', sizeOf(b) + ' wide']); if (o.body !== 'sun' && !o.comet) F.push(['Sunlit', Math.round(b.lit*100) + '%']); }
  if (o.shower) { const q = A.showerNow(o.shower, S.jd); F.push(['Peak', dayText(q.peak)], ['Speed', o.shower.v + ' km/s'], ['Perfect-sky rate', o.shower.zhr + ' an hour'], ['From here now', `about ${Math.round(A.meteorRate(o.shower, S.jd, S.place, S.site))} an hour`]); }
  const el = $('#facts'); if (el) el.innerHTML = F.map(q => `<dt>${q[0]}</dt><dd>${esc(q[1])}</dd>`).join(''); }
const fit = c => { const r = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = +c.getAttribute('height')/2; if (c.dataset.h) return; c.dataset.h = h; c.style.height = h + 'px'; c.width = w*r; c.height = h*r; const x = c.getContext('2d'); x.scale(r, r); x.font = '500 13px Figtree,sans-serif'; return [x, w, h]; };
function orbit(id) { const [x, w, h] = fit($('#orbit')), jd = S.jd, cm = A.COMETS[id], P = A.helio(id, jd), Eh = A.helio('earth', jd), a = cm ? cm.q/Math.max(.02, 1 - cm.e) : A.EL[id][0], far = cm ? Math.max(1.5, Math.min(4.5, A.len(P)*1.15)) : Math.max(1.2, a*1.12), k = (h/2 - 14)/far, X = v => w/2 + v[0]*k, Y = v => h/2 - v[1]*k;
  const path = (f, per, n, col) => { x.strokeStyle = col; x.lineWidth = 1.5; x.beginPath(); for (let i = 0; i <= n; i++) { const v = f(jd - per/2 + per*i/n); i ? x.lineTo(X(v), Y(v)) : x.moveTo(X(v), Y(v)); } x.stroke(); };
  path(t => A.helio('earth', t), 365.3, 90, '#5b8f95'); path(t => A.helio(id, t), cm ? Math.min(1600, cm.e < 1 ? 365.25*a**1.5 : 1600) : 365.25*a**1.5, cm ? 700 : 160, '#ff8f7a99'); x.setLineDash([5, 5]); x.strokeStyle = '#eef4ef'; x.beginPath(); x.moveTo(X(Eh), Y(Eh)); x.lineTo(X(P), Y(P)); x.stroke(); x.setLineDash([]);
  const dotAt = (v, r, c, l) => { x.fillStyle = c; x.beginPath(); x.arc(X(v), Y(v), r, 0, 7); x.fill(); const right = l === 'Earth' ? X(Eh) > X(P) : X(v) < w/2 + 20; x.textAlign = right ? 'left' : 'right'; x.fillStyle = '#eef4ef'; x.fillText(l, X(v) + (right ? r + 5 : -r - 5), Y(v) + (l === 'Earth' ? 14 : -6)); }; dotAt([0,0,0], 6, '#ffe7a3', a > 6 ? '' : 'Sun'); dotAt(Eh, 5, '#7fc4e8', 'Earth'); dotAt(P, 5, cm ? '#a8d4ff' : PCOL[id], an(A.nameOf(id))); }
function distance(id) { const el = $('#dist'), w = el.clientWidth, h = 190, t0 = S.jd - 180, n = 146, pts = Array.from({ length: n + 1 }, (_, i) => [t0 + i*5, A.body(id, t0 + i*5).dist]), hiD = Math.max(...pts.map(q => q[1])), X = t => 12 + (t - t0)/730*(w - 24), top = 34, bot = h - 30, Y = d => bot - d/hiD*(bot - top), mi = pts.reduce((a, b) => b[1] < a[1] ? b : a), lx = clamp(X(mi[0]), 112, w - 112), ny = Y(A.body(id, S.jd).dist);
  el.setAttribute('viewBox', `0 0 ${w} ${h}`); el.innerHTML = `<path d="M${X(t0)} ${bot}L${pts.map(q => X(q[0]).toFixed(1) + ' ' + Y(q[1]).toFixed(1)).join('L')}L${X(t0 + 730)} ${bot}Z" fill="#1d3a40"/><path d="M${pts.map(q => X(q[0]).toFixed(1) + ' ' + Y(q[1]).toFixed(1)).join('L')}" fill="none" stroke="#8dc3c4" stroke-width="2"/><circle cx="${X(mi[0])}" cy="${Y(mi[1])}" r="5" fill="#ff8f7a"/><text x="${lx}" y="16" text-anchor="middle" style="fill:#ff8f7a">Closest ${tf(mi[0], { month:'short', year:'numeric' })}: ${km(mi[1])}</text><line x1="${X(mi[0])}" x2="${X(mi[0])}" y1="22" y2="${Y(mi[1]) - 6}" stroke="#ff8f7a" stroke-dasharray="3 3"/><circle cx="${X(S.jd)}" cy="${ny}" r="4" fill="#eef4ef"/>${Math.abs(X(S.jd) - X(mi[0])) > 30 ? `<text x="${X(S.jd) + 8}" y="${ny + 18}" style="fill:#eef4ef">This night</text>` : ''}` + [0, 1, 2].map(i => `<text x="${[12, w/2, w - 12][i]}" y="${h - 10}" text-anchor="${['start','middle','end'][i]}">${tf(t0 + i*365, { month:'short', year:'numeric' })}</text>`).join(''); }
function scope(id) { const [x, w, h] = fit($('#scope')), jd = S.jd; let near = jd; for (let t = jd; t < jd + 800; t += 4) if (A.body(id, t).dist < A.body(id, near).dist) near = t; const a = A.body(id, jd), b = A.body(id, near), k = Math.min(48/(Math.max(a.diam, b.diam)/2)/(id === 'saturn' ? 2.1 : 1), 14); [[a, w*.27, jd], [b, w*.73, near]].forEach(([q, cx, t]) => { const r = q.diam/2*k; drawPlanet(x, id, cx, h/2 - 12, r, q); if (q.lit < .97) { x.save(); x.translate(cx, h/2 - 12); x.fillStyle = '#08151af2'; x.beginPath(); x.arc(0, 0, r + .7, Math.PI/2, -Math.PI/2); const m = 1 - 2*q.lit; x.ellipse(0, 0, Math.abs(m)*r, r + .7, 0, -Math.PI/2, Math.PI/2, m < 0); x.fill(); x.restore(); } x.textAlign = 'center'; x.fillStyle = '#a9c0bf'; x.fillText(`${tf(t, { day:'numeric', month:'short', year:'numeric' })}: ${q.diam.toFixed(1)}″`, cx, h - 12); }); }

/* ---------- input ---------- */
function choose(key, keep) { if (!keep) { S.trail = []; S.journey = null; } S.sel = guide.canon(key); S.stop = -1; S.playing = false; hush(); S.tab = 'object'; render(); $('#body').scrollTop = 0; if (innerWidth <= 820 && keep) $('#body').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); }
$('#body').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (guide.click(b, d)) return;
  if (d.stop) { S.playing = false; go(+d.stop); } else if (d.f) { S.filter = d.f; render(); } else if (d.rm) { mem.set('comets', mem.get('comets', []).filter(c => c.id !== d.rm)); delete A.COMETS[d.rm]; index = null; if (S.sel === d.rm) S.sel = null; if (picked?.id === d.rm) picked = null; S.stop = -1; loadEvents(); buildTour(); render(); }
  else if (d.ev) { const v = events[+d.ev]; v.at ||= evaluate(v); setDay(v.at.key); picked = v; buildTour(); S.playing = false; go(1); if (innerWidth <= 820) $('#skybox').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); }
  else if (b.id === 'play') { S.playing = !S.playing; if (S.playing) { if (S.stop < 0 || S.stop === tour.length - 1) go(0); else { say(tour[S.stop].text); render(); } } else { hush(); render(); } }
  else if (b.id === 'back') go(S.stop - 1); else if (b.id === 'fwd') go(S.stop + 1); else if (b.id === 'more') { S.playing = false; hush(); S.tab = 'object'; render(); }
  else if (b.id === 'voice') { S.voice = !S.voice; if (S.voice && S.stop >= 0) say(tour[S.stop].text); else hush(); render(); } else if (b.id === 'center') { guide.show(obj(S.sel), true); if (innerWidth <= 820) $('#skybox').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); } });
$('#body').addEventListener('change', e => { if (e.target.id === 'find') { index ||= all(); const v = e.target.value.trim().toLowerCase(), q = v && (index.find(x => x[0].toLowerCase() === v) || index.find(x => x[0].toLowerCase().startsWith(v)) || index.find(x => x[0].toLowerCase().includes(v))); if (q) { choose(q[1]); $('#center')?.click(); } else if (v) { e.target.setCustomValidity('Nothing by that name. Try a planet, a bright star, a Messier number or an idea.'); e.target.reportValidity(); } } });
$('#body').addEventListener('input', e => { if (e.target.id === 'find') e.target.setCustomValidity(''); else guide.input(e); });
$('#body').addEventListener('submit', e => { e.preventDefault(); if (e.target.id === 'ask') { guide.askNow(); return; } if (e.target.id !== 'cform') return; const v = k => +$('#c-' + k).value, c = { id: 'user' + Date.now(), name: $('#c-name').value.trim(), q: v('q'), e: v('e'), i: v('i'), w: v('w'), node: v('node'), T: A.jdOf(Date.parse($('#c-T').value + 'T00:00:00Z')), H: v('H'), n: v('n') }; if (!(c.q > 0) || !(c.e >= 0) || !c.name || !isFinite(c.T)) { $('#cerr').textContent = 'Check the name, date, and that q is above 0.'; return; } A.addComet(c); mem.set('comets', mem.get('comets', []).concat(c)); index = null; S.filter = 'comet'; loadEvents(); choose(c.id); $('#center').click(); });
for (const t of TABS) $('#t-' + t).onclick = () => { S.tab = t; render(); $('#body').scrollTop = 0; };
$('[role=tablist]').onkeydown = e => { const i = TABS.indexOf(S.tab), k = { ArrowRight: 1, ArrowLeft: 4 }[e.key]; if (k) { S.tab = TABS[(i + k) % 5]; render(); $('#t-' + S.tab).focus(); } };
$('#place').onchange = e => { const v = e.target.value; $('#custom').hidden = v !== 'custom'; if (v !== 'custom') setPlace(toPlace(G.places[+v])); };
$('#custom').onsubmit = e => { e.preventDefault(); const lat = +$('#lat').value, lon = +$('#lon').value; setPlace({ name: `${Math.abs(lat).toFixed(1)}°${lat < 0 ? 'S' : 'N'} ${Math.abs(lon).toFixed(1)}°${lon < 0 ? 'W' : 'E'}`, lat, lon, tz: zone, custom: true }); };
function setPlace(p) { const day = S.day; S.place = p; mem.set('place', p); S.playing = false; hush(); S.stop = -1; const keep = picked; S.day = day || nightKey(A.jdOf(Date.now())); loadEvents(); setDay(S.day); if (keep) { const e = events.find(q => q.sub === keep.sub && q.id === keep.id && Math.abs(q.t - keep.t) < 1); if (e) { e.at ||= evaluate(e); setDay(e.at.key); picked = e; buildTour(); go(1); return; } } opening(); render(); }
$('#date').onchange = e => { if (!e.target.value) return; setDay(e.target.value); opening(); render(); };
$('#prev').onclick = () => step(-1); $('#next').onclick = () => step(1); const step = n => { const t = S.jd + n; setDay(addDays(S.day, n)); S.jd = t; fly = null; render(); };
$('#nowb').onclick = () => { const t = A.jdOf(Date.now()); setDay(nightKey(t)); S.jd = t; fly = null; $('#speed').value = 1; setRun(true); render(); };
$('#run').onclick = () => { fly = null; S.playing = false; setRun(!S.run); if (S.tab === 'tour') render(); };
$('#night').oninput = e => { fly = null; S.playing = false; S.jd = noonOf(S.day) + e.target.value/1440; if (S.tab === 'object' && S.sel) live(); };
const zoomBy = k => { fly = null; cam.fov = clamp(cam.fov*k, .6, 150); }; $('#zin').onclick = () => zoomBy(.7); $('#zout').onclick = () => zoomBy(1.4);
$('#layers').innerHTML = [['lines','Constellation lines'],['names','Names'],['milky','Milky Way'],['meteors','Meteors'],['ecliptic','Path of the planets'],['grid','Altitude grid']].map(([k, l]) => `<label><input type="checkbox" id="l-${k}" ${S.layers[k] ? 'checked' : ''}>${l}</label>`).join('') + `<label class="f" style="display:grid;padding-bottom:8px">Your sky<select id="site"><option value="4">City</option><option value="5">Suburbs</option><option value="6">Countryside</option><option value="6.6">Remote and dark</option></select></label>`;
$('#site').value = S.site; $('#layers').onchange = e => { if (e.target.id === 'site') { S.site = +e.target.value; mem.set('site', S.site); rates = []; loadEvents(); } else { S.layers[e.target.id.slice(2)] = e.target.checked; mem.set('layers', S.layers); } };
/* drag, pinch, wheel, tap */
const pt = new Map(); let moved = 0, pinch = 0;
cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); pt.set(e.pointerId, [e.offsetX, e.offsetY]); moved = 0; pinch = 0; cv.classList.add('drag'); };
cv.onpointermove = e => { const o = pt.get(e.pointerId); if (!o) return; const q = [e.offsetX, e.offsetY], dx = q[0] - o[0], dy = q[1] - o[1]; moved += Math.abs(dx) + Math.abs(dy); pt.set(e.pointerId, q); if (moved < 5) return; fly = null; follow = null; if (S.playing) { S.playing = false; hush(); render(); }
  if (pt.size === 2) { const [a, b] = [...pt.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoomBy(pinch/d); pinch = d; return; } const k = 1/pxDeg(); cam.az = A.mod(cam.az - dx*k/Math.max(.25, Math.cos(cam.alt/D)), 360); cam.alt = clamp(cam.alt + dy*k, -8, 89); };
cv.onpointerup = cv.onpointercancel = e => { pt.delete(e.pointerId); pinch = 0; cv.classList.remove('drag'); if (e.type === 'pointerup' && moved < 6) { const h = hits.map(q => [Math.hypot(q[0] - e.offsetX, q[1] - e.offsetY), q]).filter(q => q[0] < q[1][2] + 6).sort((a, b) => a[0] + a[1][4]*2.5 - b[0] - b[1][4]*2.5)[0]; if (h) choose(h[1][3]); } };
cv.addEventListener('wheel', e => { e.preventDefault(); zoomBy(Math.exp(clamp(e.deltaY, -80, 80)*.0022)); }, { passive: false });
cv.onkeydown = e => { const k = cam.fov*.06, m = { ArrowLeft: [-k, 0], ArrowRight: [k, 0], ArrowUp: [0, k], ArrowDown: [0, -k] }[e.key]; if (m) { fly = null; follow = null; cam.az = A.mod(cam.az + m[0], 360); cam.alt = clamp(cam.alt + m[1], -8, 89); e.preventDefault(); } else if (e.key === '+' || e.key === '=') zoomBy(.8); else if (e.key === '-') zoomBy(1.25); };
const ro = new ResizeObserver(() => { const r = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W*r; cv.height = H*r; g.setTransform(r, 0, 0, r, 0, 0); }); ro.observe(cv);

const guide = Learn({ A, G, SKY, $, S, mem, esc, clamp, cap, obj, where, altF, compass, hi, km, clock, tf, dayKey, nightKey, addDays, noonOf, nightOf, fit, choose, flyTo, setDay, title, about, calm, render, live, orbit, distance, scope, events: () => events });
function start(d) {
  const p = mem.get('place') || guess(); if (d?.site) S.site = d.site; const i = G.places.findIndex(q => q[0] === p.name); $('#place').innerHTML = G.places.map((q, k) => `<option value="${k}">${q[0]}</option>`).join('') + '<option value="custom">Other: enter coordinates</option>'; $('#place').value = i < 0 ? 'custom' : i; if (i < 0) { $('#custom').hidden = false; $('#lat').value = p.lat; $('#lon').value = p.lon; }
  S.day = d?.day || ''; setPlace(p); if (d?.jd) { S.jd = d.jd; fly = null; Object.assign(cam, d.cam); if (d.tab) { S.tab = d.tab; S.sel = d.sel || null; S.journey = d.journey || null; render(); } } requestAnimationFrame(frame);
}
window.planetarium = { S, cam, go, guide, choose, obj, get tour() { return tour; }, get events() { return events; }, get meteors() { return meteors; } };
window.claude?.hot?.snapshot?.(() => ({ day: S.day, jd: S.jd, cam: { ...cam }, tab: S.tab, sel: S.sel, journey: S.journey }));
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
}
