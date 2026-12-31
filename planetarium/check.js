/* node check.js: compares the engine with published values (JPL Horizons, 23 Dec 2026 and event almanacs). */
const A = require('./engine.js'), assert = require('assert'), jd = (...a) => A.jdOf(Date.UTC(...a));
const near = (name, got, want, tol) => { assert(Math.abs(got - want) <= tol, `${name}: got ${got}, want ${want} +/- ${tol}`); console.log('ok', name); };
const E = A.findEvents(jd(2026, 11, 22), 400), at = (sub, id) => E.find(e => e.sub === sub && e.id === id);
near('full Moon 24 Dec 2026 01:28 UT', at('full', 'moon').t, jd(2026, 11, 24, 1, 28), 3/1440);
near('Mars closest, AU', at('closest', 'mars').dist, .677919, .0002);
near('Jupiter closest 10 Feb 2027 15:31 UT', at('closest', 'jupiter').t, jd(2027, 1, 10, 15, 31), .05);
const sun = E.filter(e => e.sub === 'solar'); assert.deepStrictEqual(sun.map(e => e.type), ['annular', 'total']);
near('total eclipse 2 Aug 2027 10:07 UT', sun[1].t, jd(2027, 7, 2, 10, 7), 3/1440);
assert(A.localSolar(sun[1], { lat: 25.69, lon: 32.64 }).cover > .9999, 'Luxor sees totality'); console.log('ok Luxor sees totality');
near('Ursids peak 22 Dec 2026 22h UT', at('shower', 'URS').t, jd(2026, 11, 22, 22), .05);
A.addComet({ id: 'e', name: 'Encke', q: .338583, e: .847331, w: 187.2887, node: 334.0197, i: 11.3479, T: 2461446.7272, H: 12.8, n: 5.9 });
near('Encke position vs JPL, degrees', A.sep(A.body('e', jd(2027, 0, 23)).v, A.sph(335.26121, -.79079)), 0, .02);

/* the library: every link leads somewhere, every table lines up, and the star physics lands near measured values */
global.window = { Astro: A }; for (const f of ['content', 'sky-data', 'star-data', 'deep-data', 'library', 'ideas']) require(`./${f}.js`);
const { LIB: L, DEEP, SKY, STARS, GUIDE } = window, n = SKY.stars.length/4, names = new Set(Object.values(SKY.names)), deep = new Set([...DEEP, ...GUIDE.deep].map(d => d[0])), broken = new Set();
const real = k => { const [a, b] = k.split(':'); return !b ? ['sun', 'moon', ...A.PLANETS, ...GUIDE.comets.map(c => c.id)].includes(a) : a === 'idea' ? b in L.ideas : a === 'star' ? names.has(b) : a === 'dso' ? deep.has(b) : a === 'con' ? b in SKY.cons : a === 'rad' && A.SHOWERS.some(s => s.id === b); }, link = k => { if (!real(k)) broken.add(k); };
for (const m of JSON.stringify([L, DEEP]).matchAll(/\[\[([^|\]"]+)\|/g)) link(m[1]);
Object.values(L.ideas).forEach(i => i.see.forEach(link)); L.journeys.forEach(j => j.s.forEach(s => link(s[0]))); L.quiz.forEach(q => link(q[3])); Object.values(L.history).forEach(h => link(h[2])); Object.keys(L.stars).forEach(s => link('star:' + s));
assert.deepStrictEqual([...broken], []); console.log('ok every link in the library');
for (const k of ['dist', 'spec', 'con']) assert.strictEqual(STARS[k].length, n); assert.strictEqual(DEEP.filter(d => /^M\d+$/.test(d[0])).length, 110); assert(L.quiz.every(q => q[1].length === 4 && new Set(q[1]).size === 4)); assert(Object.keys(L.history).every(k => !isNaN(Date.parse('2024-' + k)))); console.log('ok table sizes');
const box = { addEventListener() {} }, pass = () => ({}); global.window.STARS = STARS; require('./learn.js');
const T = window.Learn({ A, G: { ...GUIDE, deep: DEEP }, SKY, $: () => box, S: {}, mem: { get: (k, d) => d, set() {} }, obj: pass, esc: String }), star = s => T.phys(+Object.keys(SKY.names).find(i => SKY.names[i] === s));
near('Hamal radius, Suns (measured 14.5)', star('Hamal').R, 14.5, 2.5); near('Denebola radius, Suns (measured 1.73)', star('Denebola').R, 1.73, .2); near('Diphda radius, Suns (measured 17)', star('Diphda').R, 17, 2.5);
assert.deepStrictEqual(T.fold({ x: { d: 1, seen: 'a', at: 5 } }, { x: { d: 3, seen: '', at: 9 }, y: { d: 1, at: 1 } }), { x: { d: 3, seen: '', at: 9, i: 0, ok: 0 }, y: { d: 1, at: 1 } }); console.log('ok merging two logbooks');
require('./pictures.js'); for (const [k, p] of Object.entries(window.PICTURES)) assert((k === 'comet' || real(k)) && p.alt && p.c && require('fs').existsSync(`${__dirname}/${p.f}`), k); console.log('ok pictures');
