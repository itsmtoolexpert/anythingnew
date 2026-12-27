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
