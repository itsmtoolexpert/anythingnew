/* Hand-written guide content: places, constellations, deep-sky objects, comets. */
window.GUIDE = {
places: [
['Amsterdam',52.37,4.9,'Europe/Amsterdam'],['Athens',37.98,23.73,'Europe/Athens'],['Auckland',-36.85,174.76,'Pacific/Auckland'],['Bengaluru',12.97,77.59,'Asia/Kolkata'],['Berlin',52.52,13.4,'Europe/Berlin'],['Buenos Aires',-34.6,-58.38,'America/Argentina/Buenos_Aires'],['Cairo',30.04,31.24,'Africa/Cairo'],['Cape Town',-33.92,18.42,'Africa/Johannesburg'],['Chicago',41.88,-87.63,'America/Chicago'],['Delhi',28.61,77.21,'Asia/Kolkata'],['Denver',39.74,-104.99,'America/Denver'],['Dubai',25.2,55.27,'Asia/Dubai'],['Dublin',53.35,-6.26,'Europe/Dublin'],['Hong Kong',22.32,114.17,'Asia/Hong_Kong'],['Honolulu',21.31,-157.86,'Pacific/Honolulu'],['Istanbul',41.01,28.98,'Europe/Istanbul'],['Jakarta',-6.21,106.85,'Asia/Jakarta'],['Johannesburg',-26.2,28.05,'Africa/Johannesburg'],['Karachi',24.86,67.01,'Asia/Karachi'],['Kathmandu',27.72,85.32,'Asia/Kathmandu'],['Lagos',6.52,3.38,'Africa/Lagos'],['Lima',-12.05,-77.04,'America/Lima'],['London',51.51,-.13,'Europe/London'],['Los Angeles',34.05,-118.24,'America/Los_Angeles'],['Luxor',25.69,32.64,'Africa/Cairo'],['Madrid',40.42,-3.7,'Europe/Madrid'],['Melbourne',-37.81,144.96,'Australia/Melbourne'],['Mexico City',19.43,-99.13,'America/Mexico_City'],['Mumbai',19.08,72.88,'Asia/Kolkata'],['Nairobi',-1.29,36.82,'Africa/Nairobi'],['New York',40.71,-74.01,'America/New_York'],['Oslo',59.91,10.75,'Europe/Oslo'],['Paris',48.86,2.35,'Europe/Paris'],['Perth',-31.95,115.86,'Australia/Perth'],['Phoenix',33.45,-112.07,'America/Phoenix'],['Pune',18.52,73.86,'Asia/Kolkata'],['Reykjavík',64.15,-21.94,'Atlantic/Reykjavik'],['Rome',41.9,12.5,'Europe/Rome'],['San Francisco',37.77,-122.42,'America/Los_Angeles'],['Santiago',-33.45,-70.67,'America/Santiago'],['São Paulo',-23.55,-46.63,'America/Sao_Paulo'],['Seattle',47.61,-122.33,'America/Los_Angeles'],['Seoul',37.57,126.98,'Asia/Seoul'],['Singapore',1.35,103.82,'Asia/Singapore'],['Stockholm',59.33,18.07,'Europe/Stockholm'],['Sydney',-33.87,151.21,'Australia/Sydney'],['Tokyo',35.68,139.69,'Asia/Tokyo'],['Toronto',43.65,-79.38,'America/Toronto'],['Vancouver',49.28,-123.12,'America/Vancouver'],['Warsaw',52.23,21.01,'Europe/Warsaw']],
/* id: [ra, dec, fov, title, text] */
constellations: {
Ori:[83.8,-1,38,'Orion, the Hunter','Three stars in a short straight row make the Belt. Orange Betelgeuse marks a shoulder and blue-white Rigel the opposite foot. Follow the Belt one way to Sirius and the other way to Aldebaran.'],
Tau:[66,18,34,'Taurus, the Bull','Aldebaran is the orange eye, set in a V of stars called the Hyades. A little way off sits the Pleiades, a tight misty knot of blue stars.'],
Gem:[108,23,36,'Gemini, the Twins','Castor and Pollux sit side by side as the heads of the twins. Pollux is the brighter and slightly more golden of the two.'],
CMa:[104,-20,34,'Canis Major and Sirius','Sirius is the brightest star in the night sky, partly because it is only 8.6 light-years away. Low down it flashes colours as our air bends its light.'],
Aur:[82,42,36,'Auriga and Capella','Capella is a bright yellow star at the edge of a lopsided pentagon. What looks like one star is really two golden giants orbiting closely, with a faint pair far off.'],
Cas:[15,60,34,'Cassiopeia','Five stars in a clear W or M shape, on the other side of the Pole Star from the Plough. It lies in the Milky Way, so binoculars show plenty here.'],
UMa:[180,55,46,'The Plough, or Big Dipper','Seven stars of Ursa Major. The two at the end of the bowl point to Polaris, the Pole Star, which marks true north.'],
Leo:[161,17,38,'Leo, the Lion','Look for a backwards question mark, the Sickle, with Regulus at its foot. A triangle of stars to the east forms the hindquarters.'],
Boo:[216,28,42,'Boötes and Arcturus','Follow the curve of the Plough’s handle and arc to Arcturus, the brightest star in the northern half of the sky. It is an orange giant about 37 light-years away.'],
Vir:[200,-3,44,'Virgo and Spica','From Arcturus, carry on the same curve to blue-white Spica. The dark space above it holds the Virgo Cluster, more than a thousand galaxies.'],
Sco:[253,-30,38,'Scorpius','One of the few constellations that looks like its name: a heart in red Antares and a long hooked tail. Antares is hundreds of times wider than the Sun.'],
Sgr:[284,-28,36,'Sagittarius and the Teapot','The brightest stars draw a teapot. The centre of our galaxy lies just off the spout, behind the thickest part of the Milky Way.'],
Lyr:[283,36,28,'Lyra and Vega','Vega is a brilliant blue-white star 25 light-years away. A small parallelogram of fainter stars hangs beside it.'],
Cyg:[306,42,40,'Cygnus, the Swan','A large cross flying along the Milky Way, with Deneb at the tail. Deneb is well over a thousand light-years away yet still among the brightest stars we see.'],
Aql:[296,4,36,'Aquila and Altair','Altair has a fainter star on each side. With Vega and Deneb it makes the Summer Triangle.'],
Peg:[349,20,46,'The Square of Pegasus','Four stars mark a big, nearly empty square. Count the stars you can see inside it: more than a handful means a properly dark sky.'],
Cru:[187,-60,26,'Crux, the Southern Cross','The smallest constellation and one of the brightest. Extend the long arm about four and a half times to find the south celestial pole.'],
Cen:[204,-52,42,'Centaurus and the Pointers','Alpha and Beta Centauri point to the Southern Cross. Alpha Centauri is the closest star system to ours, 4.3 light-years away.'],
Car:[115,-57,38,'Carina and Canopus','Canopus is the second brightest star in the night sky, and spacecraft have long used it to work out which way they face.'],
Eri:[45,-40,54,'Eridanus and Achernar','A long river of faint stars that starts by Rigel and winds south to bright Achernar, a star spinning so fast that it bulges at the equator.']},
deep: [
['M42','Orion Nebula',83.82,-5.39,4,'nebula','A cloud where stars are forming, about 1,350 light-years away. You can see it by eye as a fuzzy spot below Orion’s Belt.'],
['M45','Pleiades',56.75,24.12,1.6,'cluster','A young star cluster about 440 light-years off. Most people see six stars; binoculars show dozens.'],
['M31','Andromeda Galaxy',10.68,41.27,3.4,'galaxy','The farthest thing most people can see without a telescope. Its light left about 2.5 million years ago.'],
['M13','Hercules Cluster',250.42,36.46,5.8,'globular','A ball of several hundred thousand old stars. A soft dot in binoculars, a swarm in a telescope.'],
['M8','Lagoon Nebula',270.9,-24.38,6,'nebula','A star-forming cloud near the centre of the Milky Way, visible in binoculars.'],
['M44','Beehive Cluster',130.1,19.67,3.7,'cluster','A misty patch in Cancer that breaks into dozens of stars in binoculars.'],
['NGC 869','Double Cluster',35.2,57.14,3.7,'cluster','Two star clusters side by side, between Cassiopeia and Perseus. One of the best sights in binoculars.'],
['NGC 5139','Omega Centauri',201.7,-47.48,3.9,'globular','The largest globular cluster of our galaxy, with around ten million stars.'],
['NGC 3372','Carina Nebula',161.27,-59.87,3,'nebula','A huge glowing cloud, larger and brighter than the Orion Nebula but only well seen from the south.'],
['LMC','Large Magellanic Cloud',80.9,-69.76,.9,'galaxy','A small companion galaxy of the Milky Way, about 160,000 light-years away.']],
planets: {
mercury:'The closest planet to the Sun, so it only ever shows low in twilight.',
venus:'The brightest planet. Its clouds reflect most of the sunlight that hits them, and it shows phases like the Moon in a small telescope.',
mars:'The colour is rust. Mars swings widely in brightness because its distance from us changes so much.',
jupiter:'Binoculars held steady show up to four moons in a line beside it. A small telescope adds cloud belts.',
saturn:'A steady, pale yellow light. Any small telescope shows the rings.',
uranus:'Just at the edge of naked-eye sight from a very dark place. Use binoculars and this map.',
neptune:'Too faint for the eye. It takes binoculars, a dark sky and patience.'},
/* Orbits: Minor Planet Center, 22 Dec 2026. T is a Julian date. mag = H + 5 log(delta) + 2.5 n log(r).
   Encke's H and n are fitted to published 2027 forecasts (about 9.5 in mid-January, about 5 at perihelion);
   45P uses the Minor Planet Center's values, which are more cautious than some forecasts. */
comets: [
{id:'encke',name:'Comet Encke',q:.338583,e:.847331,w:187.2887,node:334.0197,i:11.3479,T:2461446.7272,H:12.8,n:5.9,text:'Encke returns every 3.3 years, one of the shortest periods of any bright comet, and its dust feeds the Taurid meteors.'},
{id:'c45p',name:'Comet 45P',q:.558404,e:.817333,w:327.9632,node:87.6667,i:4.3235,T:2461649.3036,H:13.5,n:8,text:'Its full name is Honda–Mrkos–Pajdušáková, after its three discoverers. It comes back about every 5.3 years.'}]
};
