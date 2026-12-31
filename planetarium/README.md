# Night sky planetarium

An interactive sky map and astronomy guide for any night, from anywhere on Earth. Open `index.html` in a browser. There is nothing to install or build.

- **Today**: an object to find tonight, what changed since yesterday, a daily question, a moment from space history, and your logbook.
- **Tour**: a set of stops for the chosen place and night. The sky turns to each one at the time it looks best.
- **Events**: the next 13 months of meteor showers, comets, eclipses, close approaches and conjunctions, with what you will see from your place.
- **Learn**: guided journeys through one big idea each, and short pages on ideas from starlight to dark energy, some with models to play with.
- **Object**: every star, planet, constellation and deep-sky object opens in layers: what you see, what it is, how it works, and what nobody knows yet.

On claude.ai the logbook is saved to the viewer's own account, and each page has a box for asking Claude a question. Elsewhere the logbook stays in the browser and the box is hidden.

## Files

| File | What it holds |
|---|---|
| `engine.js` | Positions, rise and set times, and the event finder |
| `app.js` | Drawing, tour, events and controls |
| `learn.js` | Today, Learn, object pages, models, star physics and logbook |
| `content.js` | Places, tour text and comet orbits |
| `library.js` | In-depth text on the Solar System and stars, with sources |
| `ideas.js` | Ideas, journeys, questions and dates in space history |
| `deep-data.js` | 110 Messier objects and other famous ones |
| `pictures.js`, `images/` | Pictures from images.nasa.gov, with captions and credits |
| `sky-data.js`, `star-data.js` | Star positions, distances, types and known planets |
| `check.js` | Run `node check.js` to test the engine, links and star physics |

To link to another page in any text, write `[[key|words]]`, where the key is `idea:blackhole`, `star:Vega`, `dso:M31`, `con:Ori`, `rad:PER` or `jupiter`.

## Accuracy

Checked against JPL Horizons for December 2026 to January 2028: planets, Moon and Comet Encke were within 0.08°. Planet positions use elements valid from 1800 to 2050. Air refraction is not modelled. Meteor rates and comet brightness are estimates; comets often miss their forecasts.

A star's temperature is estimated from its spectral type, and its power and width from that, its brightness and its distance. Named stars with measured values use those. Dust is ignored, so distant stars can come out too weak.

The text was checked against NASA, ESA and JPL pages in December 2026. Mission news and moon counts will date; `checked` in `library.js` is the date shown to readers.

New comets are not fetched automatically. Add one in the Events tab, or add its orbit to `content.js`.

Pictures: NASA and its partners, credited under each one.

Star data: [d3-celestial](https://github.com/ofrohn/d3-celestial), BSD 3-Clause (`LICENSE-d3-celestial`). Distances and types: HYG database, CC BY-SA 4.0. Planets: Open Exoplanet Catalogue, MIT (`LICENSE-star-data`). Comet orbits: Minor Planet Center.
