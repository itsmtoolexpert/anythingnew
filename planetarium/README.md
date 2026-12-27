# Night sky planetarium

An interactive sky map with a guided tour of any night, from anywhere on Earth. Open `index.html` in a browser. There is nothing to install or build.

- **Tour**: builds a set of stops for the chosen place and night, and turns the sky to each one at the time it looks best.
- **Events**: the next 13 months of meteor showers, comets, eclipses, planet close approaches and conjunctions, with what you will see from your place. Pick one to start that night's tour with it.
- **Object**: tap or search for anything to see when it rises and sets, its orbit, and how its distance from Earth changes.

## Files

| File | What it holds |
|---|---|
| `engine.js` | Positions, rise and set times, and the event finder |
| `content.js` | Places, tour text and comet orbits |
| `sky-data.js` | Star catalogue and constellation figures |
| `app.js` | Drawing, tour and controls |
| `check.js` | Run `node check.js` to compare the engine with published values |

## Accuracy

Checked against JPL Horizons for December 2026 to January 2028: planets, Moon and Comet Encke were within 0.08°. Planet positions use elements valid from 1800 to 2050. Air refraction is not modelled. Meteor rates and comet brightness are estimates; comets often miss their forecasts.

New comets are not fetched automatically. Add one in the Events tab, or add its orbit to `content.js`.

Star data: [d3-celestial](https://github.com/ofrohn/d3-celestial), BSD 3-Clause (`LICENSE-d3-celestial`). Comet orbits: Minor Planet Center.
