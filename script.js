/* ADEPTUS CUSTODES — The Golden Legion · script.js
   Vanilla JS. Part 1: data, deterministic generators, procedural SVG art.
   Part 2: storage, UI, routing, infinite feeds, viewers. */
'use strict';
(function () {

/* ================= helpers ================= */
var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
function hashStr(s) {
  s = String(s); var h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h1 ^ h2) >>> 0;
}
function rng(seed) {
  var a = seed >>> 0;
  return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function pick(r, a) { return a[Math.floor(r() * a.length)]; }
function wpick(r, items) { var t = 0, i; for (i = 0; i < items.length; i++) t += items[i][1]; var x = r() * t; for (i = 0; i < items.length; i++) { x -= items[i][1]; if (x < 0) return items[i][0]; } return items[0][0]; }
function roman(n) { var m = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']], s = ''; for (var i = 0; i < m.length; i++) while (n >= m[i][0]) { s += m[i][1]; n -= m[i][0]; } return s; }
function gcd(a, b) { return b ? gcd(b, a % b) : a; }
function pad(n, l) { return String(n).padStart(l, '0'); }

/* ================= lore data (fan-made archive summaries) ================= */
var GIVEN = ['Aurelian', 'Basilan', 'Caldrus', 'Decimar', 'Evandor', 'Fabrian', 'Gaiavar', 'Hadrion', 'Ignatar', 'Jularn', 'Kasimir', 'Lucan', 'Marcellan', 'Nerion', 'Octavar', 'Pieron', 'Quintar', 'Rhaedan', 'Septimar', 'Tiberon', 'Ulrion', 'Valerian', 'Wystan', 'Xanthor', 'Yorrick', 'Zenon', 'Alaric', 'Brannoch', 'Corvane', 'Dorian', 'Eryx', 'Florian', 'Galen', 'Hectar', 'Isidar', 'Jorund', 'Kaelen', 'Leontes', 'Magnar', 'Nikor', 'Orsin', 'Perrin', 'Ravenor', 'Sevran', 'Thessar', 'Urien', 'Varro', 'Westor', 'Xerion', 'Aldric', 'Bastian', 'Corin', 'Draven', 'Elric', 'Gideon', 'Harkon', 'Isaric', 'Jovan', 'Kyros', 'Lorcan', 'Maximar', 'Nestor', 'Osric', 'Pallan'];
var SURN = ['Vorlaine', 'Ashgrave', 'Kaldor', 'Morvaine', 'Solarin', 'Tarvos', 'Ulmar', 'Veyrath', 'Xandros', 'Zephran', 'Aurelis', 'Brannock', 'Castellan', 'Dolmar', 'Erebun', 'Ferrant', 'Galdric', 'Hexar', 'Ironvale', 'Jarrek', 'Korvain', 'Lysander', 'Merrow', 'Navarre', 'Orvane', 'Pyrrhan', 'Quillon', 'Roth', 'Sarken', 'Torvald', 'Umbrane', 'Valkenhor', 'Wardane', 'Xylar', 'Yarrow', 'Zorane', 'Thessalor', 'Draymar', 'Corvinus', 'Halcyar', 'Ismarel', 'Judarr', 'Kestrian', 'Lorvane', 'Maxilar', 'Noctaris', 'Oriven', 'Praxar', 'Rhodane', 'Silvane', 'Tyberon', 'Urbanis', 'Vexalor', 'Wyvarn', 'Xerane', 'Ymiril', 'Zaneth', 'Auralon', 'Bellator', 'Cindrar', 'Doraxis', 'Eskandar', 'Fennarch', 'Gravane'];
var ORD = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth', 'Eleventh', 'Twelfth'];
var FSUF = ['Vigil', 'Lance', 'Aegis', 'Spear', 'Banner', 'Sentinel', 'Cohort', 'Watch'];
var HALLS = ['Hall of Quiet Oaths', 'Cloister of Brass Lamps', 'Vault of the Long Dawn', 'Gallery of Unbroken Spears', 'Court of the Seventh Gate', 'Hall of Ember Standards', 'Atrium of Patient Iron', 'Reliquary of the Last Stair'];
var ADJ = ['Gilded', 'Silent', 'Obsidian', 'Radiant', 'Unbroken', 'Hollow', 'Crimson', 'Ashen', 'Sunward', 'Iron'];
var NOUN = ['Reclamation', 'Interdiction', 'Vigil', 'Purge', 'Descent', 'Ascendance', 'Reckoning', 'Passage', 'Sundering', 'Accord'];
var PLACES = ['the Palimpsest Spire', 'Karrow Deep orbital yards', 'the Ninth Cinder Basilica', 'Vesper Ridge fortress', 'the drowned hive of Anselm Reach', 'the Helion Gate approach', 'Tessaly Marches', 'the frozen archive of Orrun', 'Brass Meridian station', 'the Lanthe Wastes'];
var RESULTS = ['Objective secured; no Custodian lost.', 'Threat neutralised. Site sealed by order of the Council.', 'Delegation escorted to Terra without incident.', 'Relic recovered and interred in the Palace vaults.', 'Breach contained; full report filed under seal.', 'Hostile vessel boarded and cleansed.'];
var BIO_A = ['{N} was gene-forged and raised in the {HALL}, and has stood watch for {Y} standard years.', 'Little of {N}\'s early life survives in open records; the {HALL} lists him only as "present, silent, ready".', 'Trained beneath the {HALL}, {N} first drew his {W} in the defence of the Palace and has rarely set it down since.'];
var BIO_B = ['He is known to the {F} for patient doctrine and an exacting eye for ceremony.', 'Fellow guardians remember him for long silences, and for never once failing a vigil.', 'His record shows a preference for the {W}, and a refusal to cede ground that was not his to give.', 'He answers only to the Council of the Emperor\'s Chosen, and speaks of his duties as a promise rather than a posting.'];
var BIO_C = ['Assigned to the {HOST}, he is trusted with missions whose purpose the archive does not record.', 'He serves the {HOST} with a stillness that unsettles those sent to observe him.', 'The {HOST} counts him among its steadiest hands.'];

var CLASSES = {
  guard: { rank: 'Custodian Guard', w: 28, armour: ['Auramite Plate', 'Aquila Pattern Plate', 'Praesidium Plate'], weapons: ['Guardian Spear', 'Sentinel Blade'], bulk: 1 },
  warden: { rank: 'Custodian Warden', w: 14, armour: ['Ceremonial Auramite Plate', 'Plumed Wardens\' Plate'], weapons: ['Guardian Spear', 'Vexilla Standard'], bulk: 1 },
  allarus: { rank: 'Allarus Custodian', w: 14, armour: ['Allarus Terminator Plate'], weapons: ['Guardian Spear', 'Castellan Axe', 'Sentinel Blade and Praesidium Shield'], bulk: 1.2 },
  aquilon: { rank: 'Aquilon Terminator', w: 8, armour: ['Aquilon Terminator Plate'], weapons: ['Adrathic Destructor', 'Lastrum Storm Bolter'], bulk: 1.2 },
  sagittarum: { rank: 'Sagittarum Custodian', w: 8, armour: ['Sagittarum Pattern Plate'], weapons: ['Lastrum Bolt Cannon', 'Lastrum Storm Bolter'], bulk: 1 },
  venatari: { rank: 'Venatari Custodian', w: 8, armour: ['Venatari Jump-pack Plate'], weapons: ['Venatari Kinetic Destroyer', 'Interceptor Lance'], bulk: 1 },
  vertus: { rank: 'Vertus Praetor', w: 8, armour: ['Vertus Praetor Hoverstrike Plate'], weapons: ['Interceptor Lance', 'Misericordia Dagger'], bulk: 1 },
  champion: { rank: 'Blade Champion', w: 6, armour: ['Champion\'s Auramite Plate'], weapons: ['Sentinel Blade and Praesidium Shield', 'Misericordia Dagger'], bulk: 1.05 },
  captain: { rank: 'Shield-Captain', w: 3, armour: ['Shield-Captain\'s Auramite Plate', 'Allarus Captain Plate'], weapons: ['Castellan Axe', 'Guardian Spear', 'Solarite Power Talon'], bulk: 1.08 },
  dreadpilot: { rank: 'Dreadnought Pilot', w: 3, armour: ['Interred Sarcophagus (Contemptor)', 'Interred Sarcophagus (Telemon)'], weapons: ['Achillus Dreadspear', 'Galatus Warblade'], bulk: 1 }
};
var CLS_KEYS = Object.keys(CLASSES);
var CLS_LABEL = { guard: 'Custodian Guard', warden: 'Custodian Wardens', allarus: 'Allarus Custodians', aquilon: 'Aquilon Terminators', sagittarum: 'Sagittarum Custodians', venatari: 'Venatari Custodians', vertus: 'Vertus Praetors', champion: 'Blade Champions', captain: 'Shield-Captains', dreadpilot: 'Dreadnought pilots' };
var CLS_DESC = {
  guard: 'The line of the Legion: tall, disciplined guardians in auramite plate.',
  warden: 'Ceremonial guardians distinguished by tall plumes and standards.',
  allarus: 'Heavier Terminator plate for those who hold the narrowest ground.',
  aquilon: 'Terminator-class bearers of heavy Adrathic and Lastrum weapons.',
  sagittarum: 'Long-range marksmen carrying Lastrum bolt weapons.',
  venatari: 'Jump-pack skirmishers who strike from above.',
  vertus: 'Fast-attack Praetors, drawn here mounted on hover-bikes.',
  champion: 'Duellists who answer challenges with blade and shield.',
  captain: 'Shield-Captains: field commanders in caped, crested plate.',
  dreadpilot: 'Venerable guardians interred within Dreadnought sarcophagi.'
};
var RANKS = CLS_KEYS.map(function (k) { return CLASSES[k].rank; });
var RANK_CLS = {}; CLS_KEYS.forEach(function (k) { RANK_CLS[CLASSES[k].rank] = k; });

var WEAPONS = [
  { n: 'Guardian Spear', fam: 'spear', d: 'A long power spear with a built-in ranged weapon, the signature arm of the Legion.' },
  { n: 'Sentinel Blade', fam: 'blade', d: 'A balanced power blade, often paired with a Praesidium shield.' },
  { n: 'Praesidium Shield', fam: 'shield', d: 'A broad auramite shield carried by duellists and defenders.' },
  { n: 'Castellan Axe', fam: 'axe', d: 'A heavy power axe favoured for breaching and decisive close work.' },
  { n: 'Misericordia Dagger', fam: 'dagger', d: 'A short blade carried as a sidearm and a last answer.' },
  { n: 'Solarite Power Talon', fam: 'talon', d: 'A clawed power gauntlet for tearing through armour.' },
  { n: 'Adrathic Destructor', fam: 'gun', d: 'A heavy Adrathic weapon associated with Terminator-class guardians.' },
  { n: 'Lastrum Storm Bolter', fam: 'gun', d: 'A rapid-fire Lastrum bolt weapon.' },
  { n: 'Venatari Kinetic Destroyer', fam: 'gun', d: 'A kinetic weapon carried by jump-pack skirmishers.' },
  { n: 'Interceptor Lance', fam: 'lance', d: 'A charging lance paired with the Vertus hover-bike.' },
  { n: 'Vexilla Standard', fam: 'standard', d: 'A ceremonial and command standard raised above the formation.' }
];
function wkOf(w) {
  if (/Spear/.test(w)) return 'spear'; if (/Axe/.test(w)) return 'axe'; if (/Blade/.test(w)) return 'blade';
  if (/Dagger/.test(w)) return 'dagger'; if (/Talon/.test(w)) return 'talon'; if (/Lance/.test(w)) return 'lance';
  if (/Standard|Vexilla/.test(w)) return 'standard'; if (/Adrathic|Lastrum|Kinetic/.test(w)) return 'gun'; return 'spear';
}
var HOSTS = [
  { key: 'shadowkeepers', name: 'Shadowkeepers', accent: '#6f7f8c', hc: '#a8b8c4', bg: '#12181d', sym: 'eye',
    tag: 'Watchers of the hidden ways.',
    desc: 'The Shadowkeepers are written up in this archive as the Host that works unseen: guarding the Palace\'s concealed corridors and quiet threats.',
    doctrine: 'Observe first. Strike once. Leave nothing to be reported.', equip: ['Allarus Terminator Plate', 'Guardian Spear', 'Misericordia Dagger'] },
  { key: 'solar-watch', name: 'Solar Watch', accent: '#b88a2c', hc: '#e8c25a', bg: '#2a1e08', sym: 'sun',
    tag: 'Keepers of the bright vigil.',
    desc: 'The Solar Watch stand the ceremonial and sentry duties nearest the Throne, where polish and discipline are the same virtue.',
    doctrine: 'Hold the light. Concede nothing to the dark.', equip: ['Aquila Pattern Plate', 'Vexilla Standard', 'Sentinel Blade'] },
  { key: 'emissaries', name: 'Emissaries Imperatus', accent: '#8e1b24', hc: '#e6d7b4', bg: '#241512', sym: 'wing',
    tag: 'The Emperor\'s voice abroad.',
    desc: 'The Emissaries Imperatus carry the Throne\'s authority beyond the Palace, escorting envoys and judging where the Emperor\'s will must be shown.',
    doctrine: 'Be seen, be unmoved, be obeyed.', equip: ['Ceremonial Auramite Plate', 'Sentinel Blade and Praesidium Shield', 'Vexilla Standard'] },
  { key: 'dread-host', name: 'Dread Host', accent: '#a0362e', hc: '#d4695c', bg: '#26110e', sym: 'cog',
    tag: 'Where the ancient machines walk.',
    desc: 'The Dread Host is linked in this archive with Dreadnoughts and the guardians interred in them, an order of machines and the oldest of memories.',
    doctrine: 'What is interred does not tire.', equip: ['Contemptor-Achillus', 'Contemptor-Galatus', 'Telemon Heavy Dreadnought'] },
  { key: 'aquilan-shield', name: 'Aquilan Shield', accent: '#aab2ba', hc: '#d5dbe0', bg: '#14181d', sym: 'shield',
    tag: 'The wall that does not break.',
    desc: 'The Aquilan Shield stands in defence: bastions, gates and the long, unglamorous work of holding a line.',
    doctrine: 'A wall is a promise made of metal.', equip: ['Praesidium Plate', 'Praesidium Shield', 'Castellan Axe'] },
  { key: 'emperors-chosen', name: 'Emperor\'s Chosen', accent: '#7a1520', hc: '#e0b65a', bg: '#220b10', sym: 'crown',
    tag: 'The nearest to the Throne.',
    desc: 'The Emperor\'s Chosen are shown here as the most exacting Host: crimson-caped captains and champions of the closest duties.',
    doctrine: 'Be worthy of the nearest vigil.', equip: ['Shield-Captain\'s Auramite Plate', 'Castellan Axe', 'Solarite Power Talon'] }
];
var HOST_BY = {}; HOSTS.forEach(function (h) { HOST_BY[h.key] = h; });
var DREADS = [
  { key: 'achillus', name: 'Contemptor-Achillus Dreadnought', short: 'Achillus', weap: 'Achillus dreadspear and a power fist', desc: 'A close-combat Dreadnought, armed with a dreadspear and built to hold a breach.' },
  { key: 'galatus', name: 'Contemptor-Galatus Dreadnought', short: 'Galatus', weap: 'Galatus warblade and a storm shield', desc: 'A blade-armed Dreadnought that fights where a duellist is needed at scale.' },
  { key: 'telemon', name: 'Telemon Heavy Dreadnought', short: 'Telemon', weap: 'Heavy spear and a tower shield', desc: 'A heavier, broader war machine that advances behind its own shield.' }
];
var DREAD_BY = {}; DREADS.forEach(function (d) { DREAD_BY[d.key] = d; });
var DREAD_NAMES = ['Auric Vigil', 'Thessar the Patient', 'Golden Meridian', 'Ember Oath', 'Halcyon Warden', 'Ninth Candle', 'Stillwater', 'Brass Evening', 'Long Dawn', 'Argent Sorrow', 'Lamp of Orrun', 'Iron Sabbath', 'Hollow Bell', 'Late Sun', 'Reliquary Gate', 'Quiet Thunder', 'Anselm\'s Debt', 'The Unspoken Name'];
var SCENES = ['palace', 'battle', 'starship', 'vault', 'planet'];
var SCENE_LABEL = { palace: 'Imperial Palace', battle: 'Battlefield', starship: 'Starship', vault: 'Classified vault', planet: 'Planetary surface' };
var AMB = { palace: '#f0d089', battle: '#d98a4a', starship: '#9fbce0', vault: '#d9b25a', planet: '#c4d0dc' };
var CATS = ['Battlefield', 'Armoury', 'Imperial Palace', 'Dreadnought', 'Formation', 'Space', 'Classified mission', 'Training'];
var CAT_SCENE = { 'Battlefield': 'battle', 'Armoury': 'vault', 'Imperial Palace': 'palace', 'Dreadnought': 'battle', 'Formation': 'palace', 'Space': 'starship', 'Classified mission': 'vault', 'Training': 'planet' };
var CAPS = {
  'Battlefield': ['Holding the breach line at dusk.', 'Smoke clears. The line has not moved.', 'Advance order received.'],
  'Armoury': ['Plate inspection before the vigil.', 'The spear is oiled; the oath is older.', 'Every scratch is logged.'],
  'Imperial Palace': ['Third watch, east colonnade.', 'The Great Hall at the turn of the shift.', 'Standing where the light is thinnest.'],
  'Dreadnought': ['The interred walk again.', 'Systems waking after a long silence.', 'A Telemon crosses the yard.'],
  'Formation': ['The Host assembles for review.', 'Standards raised, ranks dressed.', 'A new vigil takes the stair.'],
  'Space': ['Boarding gantry, vessel in high anchor.', 'Hangar deck at transit.', 'The window shows only the long dark.'],
  'Classified mission': ['Details are held under seal.', 'Briefing concluded. Departure at second bell.', 'Filed. Do not copy.'],
  'Training': ['Spear drill on the Himalazian floor.', 'Blade work until the hall is quiet.', 'Sparring, unhurried and exact.']
};
var ANCHOR = Date.UTC(2026, 10, 28, 12, 0, 0);

function impDate(ts) {
  var d = new Date(ts), y = d.getUTCFullYear(), s = Date.UTC(y, 0, 1), len = (y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0)) ? 366 : 365;
  var day = Math.floor((ts - s) / 864e5), fr = Math.min(999, Math.floor(day / len * 1000));
  return '0' + pad(fr, 3) + '.' + pad(y % 1000, 3) + '.M42';
}
function plainDate(ts) { return new Date(ts).toISOString().slice(0, 10); }

/* ================= IDs: strings only, never Number ================= */
var ID_OFF = 41999000000000000000n, ID_MUL = 1000003n;
function idOf(n) { return (ID_OFF + BigInt(n) * ID_MUL).toString(); }
function nOfId(str) {               // exact string -> index, or -1. Never parseInt/Number on the ID.
  if (!/^[0-9]+$/.test(str) || str.length > 60) return -1;
  var v = BigInt(str) - ID_OFF;
  if (v < 0n || v % ID_MUL !== 0n) return -1;
  var n = v / ID_MUL;
  return n > 9000000000000n ? -1 : Number(n);
}

/* ================= deterministic profile generator ================= */
var GV = GIVEN.length, SV = SURN.length, GSTEP = 37; while (gcd(GSTEP, GV) !== 1) GSTEP++;
var GEN_VERSION = 3, cache = new Map();
function nameOf(n) {
  var g = n % GV, blk = Math.floor(n / GV), s = (blk * 29 + g) % SV, cyc = Math.floor(blk / SV);
  return GIVEN[(g * GSTEP) % GV] + ' ' + SURN[s] + (cyc ? ' ' + roman(cyc + 1) : '');
}
function makeProfile(n) {
  var r = rng(hashStr('ACP' + n)), cls = wpick(r, CLS_KEYS.map(function (k) { return [k, CLASSES[k].w]; })), C = CLASSES[cls];
  var host = cls === 'dreadpilot' ? wpick(r, HOSTS.map(function (h) { return [h.key, h.key === 'dread-host' ? 8 : 1]; })) : cls === 'captain' ? wpick(r, HOSTS.map(function (h) { return [h.key, h.key === 'emperors-chosen' ? 4 : 1]; })) : pick(r, HOSTS).key;
  var name = nameOf(n), H = HOST_BY[host], weapon = pick(r, C.weapons), armour = pick(r, C.armour);
  var formation = pick(r, ORD) + ' ' + pick(r, FSUF), years = Math.floor(80 + r() * 4600), hall = pick(r, HALLS);
  var f = function (t) { return t.replace(/\{N\}/g, name.split(' ')[0]).replace(/\{HALL\}/g, hall).replace(/\{Y\}/g, years).replace(/\{W\}/g, weapon).replace(/\{F\}/g, formation).replace(/\{HOST\}/g, H.name); };
  var ts = ANCHOR - Math.floor(r() * 520) * 864e5 - Math.floor(r() * 86400) * 1000, ms = [];
  for (var i = 0; i < 3; i++) { var mt = ts - (i + 1) * Math.floor(30 + r() * 140) * 864e5; ms.push({ op: 'Operation ' + pick(r, ADJ) + ' ' + pick(r, NOUN), place: pick(r, PLACES), imp: impDate(mt), date: plainDate(mt), result: pick(r, RESULTS) }); }
  return {
    v: GEN_VERSION, n: n, id: idOf(n), name: name, cls: cls, rank: C.rank, host: host, formation: formation, armour: armour, weapon: weapon, wk: wkOf(weapon),
    origin: 'Terra, Himalazian vaults — ' + hall, years: years, height: (2.38 + r() * 0.22).toFixed(2) + ' m', helm: Math.floor(r() * 3), seed: hashStr('FIG' + n), scene: pick(r, SCENES),
    bio: f(pick(r, BIO_A)) + ' ' + f(pick(r, BIO_B)) + ' ' + f(pick(r, BIO_C)), missions: ms, ts: ts, kind: 'generated'
  };
}
function getProfile(n) { var p = cache.get(n); if (!p) { p = makeProfile(n); cache.set(n, p); } return p; }
function hostCls(p) { return HOST_BY[p.host]; }

/* ================= SVG art ================= */
var G = 'url(#gGold)', GD = 'url(#gGoldD)', STL = 'url(#gSteel)';
function P(d, f, s, w) { return '<path d="' + d + '" fill="' + (f || G) + '" stroke="' + (s || '#4a3513') + '" stroke-width="' + (w || 1.2) + '" stroke-linejoin="round"/>'; }

function weaponArt(f) {
  switch (f) {
    case 'spear': return '<rect x="-3.5" y="-310" width="7" height="500" fill="' + GD + '"/><rect x="-5.5" y="-120" width="11" height="24" fill="' + G + '"/><rect x="-5.5" y="-230" width="11" height="12" fill="' + G + '"/>' + P('M0 -400 Q17 -362 0 -300 Q-17 -362 0 -400Z', STL, '#3b3b38') + P('M-12 -300 L12 -300 L7 -284 L-7 -284Z') + P('M-4 190 L4 190 L0 220Z', STL, '#3b3b38');
    case 'lance': return '<rect x="-3.5" y="-310" width="7" height="500" fill="' + GD + '"/>' + P('M0 -420 L10 -310 L-10 -310Z', STL, '#3b3b38') + P('M-3 -300 L-26 -262 L-3 -276Z') + P('M3 -300 L26 -262 L3 -276Z') + P('M-9 -150 L9 -150 L6 -128 L-6 -128Z');
    case 'blade': return P('M-9 -30 L9 -30 L6 -300 L0 -320 L-6 -300Z', STL, '#3b3b38') + '<path d="M0 -300 L0 -40" stroke="#333" stroke-width="1" opacity=".5"/>' + P('M-30 -36 L30 -36 L26 -24 L-26 -24Z') + '<rect x="-4.5" y="-24" width="9" height="44" fill="' + GD + '"/><circle cy="26" r="8" fill="' + G + '" stroke="#4a3513"/>';
    case 'axe': return '<rect x="-3.5" y="-290" width="7" height="470" fill="' + GD + '"/>' + P('M3 -290 Q76 -302 70 -216 Q48 -200 3 -214Z') + P('M-3 -280 L-38 -262 L-3 -244Z') + P('M-3 -290 L0 -320 L3 -290Z', STL, '#3b3b38');
    case 'dagger': return P('M-5 -16 L5 -16 L3 -120 L0 -136 L-3 -120Z', STL, '#3b3b38') + P('M-16 -20 L16 -20 L14 -12 L-14 -12Z') + '<rect x="-3.5" y="-12" width="7" height="32" fill="' + GD + '"/>';
    case 'talon': { var c = ''; [-12, -4, 4, 12].forEach(function (i) { c += P('M' + i + ' -60 Q' + i * 2.4 + ' -120 ' + i * 1.3 + ' -168 Q' + i * 0.3 + ' -110 ' + (i + 3) + ' -60Z', STL, '#3b3b38', 1); }); return c + P('M-18 -8 L18 -8 L13 -64 L-13 -64Z'); }
    case 'gun': return P('M-30 -14 L120 -14 L120 16 L-30 16Z', GD, '#2f220a') + P('M120 -7 L270 -7 L270 7 L120 7Z', STL, '#3b3b38') + P('M30 16 L58 16 L54 52 L34 52Z', GD, '#2f220a') + P('M-30 -14 L-44 -2 L-30 16Z') + '<rect x="40" y="-24" width="46" height="10" fill="' + G + '" stroke="#4a3513"/>';
    case 'standard': return '<rect x="-3" y="-330" width="6" height="520" fill="' + GD + '"/>' + P('M-3 -318 L72 -318 L72 -206 L34 -224 L-3 -206Z', '#8e1b24', '#3b0b10') + '<path d="M10 -300 L58 -300 M10 -280 L58 -280" stroke="#e0b65a" stroke-width="2"/>' + P('M-10 -334 L0 -366 L10 -334Z') + '<circle cy="-340" r="5" fill="' + G + '"/>';
    case 'shield': return P('M0 -150 Q92 -140 98 -40 Q92 74 0 152 Q-92 74 -98 -40 Q-92 -140 0 -150Z') + P('M0 -128 Q70 -118 76 -38 Q70 56 0 124 Q-70 56 -76 -38 Q-70 -118 0 -128Z', '#6d0f18', '#2a0509') + '<path d="M0 -128 L0 124M-76 -38 L76 -38" stroke="#e0b65a" stroke-width="2"/><circle cy="-38" r="16" fill="' + G + '" stroke="#4a3513"/>';
  }
  return '';
}
var WSHOW = { spear: '-120 -430 240 680', lance: '-120 -430 240 680', blade: '-120 -340 240 420', axe: '-120 -330 240 520', dagger: '-90 -150 180 210', talon: '-90 -180 180 220', gun: '-60 -60 360 140', standard: '-120 -380 240 600', shield: '-130 -170 260 340' };
function weaponShow(fam) {
  var inner = weaponArt(fam);
  if (fam === 'gun') inner = '<g transform="translate(-20 20)">' + inner + '</g>';
  return '<svg class="plate" viewBox="' + WSHOW[fam] + '" preserveAspectRatio="xMidYMid meet">' + inner + '</svg>';
}

function crest(key, color) {
  var c = color || '#e8d5a0', s = '<svg class="cr" viewBox="-50 -50 100 100" aria-hidden="true"><circle r="45" fill="none" stroke="' + c + '" stroke-width="3"/><circle r="39" fill="none" stroke="' + c + '" stroke-width=".8" opacity=".6"/>';
  var sym = HOST_BY[key].sym, f = 'fill="' + c + '"';
  if (sym === 'eye') s += '<path d="M-28 0 Q0 -22 28 0 Q0 22 -28 0Z" fill="none" stroke="' + c + '" stroke-width="2.5"/><circle r="7" ' + f + '/>';
  else if (sym === 'sun') { s += '<circle r="11" ' + f + '/>'; for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6; s += '<path d="M' + (Math.cos(a) * 17).toFixed(1) + ' ' + (Math.sin(a) * 17).toFixed(1) + ' L' + (Math.cos(a) * 29).toFixed(1) + ' ' + (Math.sin(a) * 29).toFixed(1) + '" stroke="' + c + '" stroke-width="2.4"/>'; } }
  else if (sym === 'wing') s += '<path d="M0 -22 L9 0 L0 22 L-9 0Z" ' + f + '/><path d="M12 -2 Q28 -16 34 -4 Q24 -2 20 6 Q28 8 24 14 Q16 8 12 6Z M-12 -2 Q-28 -16 -34 -4 Q-24 -2 -20 6 Q-28 8 -24 14 Q-16 8 -12 6Z" ' + f + '/>';
  else if (sym === 'cog') { s += '<circle r="16" fill="none" stroke="' + c + '" stroke-width="5"/><circle r="5" ' + f + '/>'; for (var j = 0; j < 8; j++) s += '<rect x="-4" y="-27" width="8" height="9" ' + f + ' transform="rotate(' + j * 45 + ')"/>'; }
  else if (sym === 'shield') s += '<path d="M0 -28 L22 -20 L20 6 Q16 20 0 28 Q-16 20 -20 6 L-22 -20Z" fill="none" stroke="' + c + '" stroke-width="2.6"/><path d="M0 -16 L0 18M-12 -4 L12 -4" stroke="' + c + '" stroke-width="2.6"/>';
  else s += '<path d="M-26 14 L-26 -14 L-13 0 L0 -22 L13 0 L26 -14 L26 14Z" ' + f + '/><rect x="-26" y="17" width="52" height="5" ' + f + '/>';
  return s + '</svg>';
}

/* ---- scenes ---- */
function scene(kind, w, h, seed, dens) {
  dens = dens == null ? 1 : dens; var r = rng(seed + 101), H = h * 0.78, id = 's' + (seed % 9973) + kind[0] + w, s = '', i, x;
  var part = function (cnt, col, big) { var o = '<g class="m-part-g">'; for (var q = 0; q < Math.round(cnt * dens); q++) o += '<circle class="m-part" cx="' + (r() * w).toFixed(0) + '" cy="' + (r() * h * 0.8).toFixed(0) + '" r="' + (0.8 + r() * (big || 1.6)).toFixed(1) + '" fill="' + col + '" opacity=".6" style="--d:' + (4 + r() * 6).toFixed(1) + 's;animation-delay:-' + (r() * 8).toFixed(1) + 's"/>'; return o + '</g>'; };
  var fog = function (col, op) { return '<ellipse class="fx" cx="' + w * 0.5 + '" cy="' + H + '" rx="' + w * 0.7 + '" ry="' + h * 0.09 + '" fill="' + col + '" opacity="' + op + '" filter="url(#blur)"/>'; };
  s += '<g class="m-bg">';
  if (kind === 'palace') {
    s += '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c150b"/><stop offset=".6" stop-color="#3e2f15"/><stop offset="1" stop-color="#0c0a07"/></linearGradient><linearGradient id="' + id + 'f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d3018"/><stop offset="1" stop-color="#090705"/></linearGradient><linearGradient id="' + id + 'p" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#100c06"/><stop offset=".5" stop-color="#5b4520"/><stop offset="1" stop-color="#140f07"/></linearGradient></defs>';
    s += '<rect x="-30" width="' + (w + 60) + '" height="' + h + '" fill="url(#' + id + ')"/>';
    s += '<rect x="' + w * 0.41 + '" y="' + h * 0.07 + '" width="' + w * 0.18 + '" height="' + H * 0.64 + '" rx="' + w * 0.09 + '" fill="#f4e4b4" opacity=".6"/><polygon points="' + w * 0.41 + ',' + h * 0.2 + ' ' + w * 0.59 + ',' + h * 0.2 + ' ' + w * 0.82 + ',' + H + ' ' + w * 0.18 + ',' + H + '" fill="url(#gGlow)" opacity=".5"/>';
    for (i = 0; i < 5; i++) { var pw = w * (0.075 - i * 0.008), px = w * (0.0 + i * 0.095), top = i * h * 0.035, bot = H - i * h * 0.012; [px, w - px - pw].forEach(function (xx) { s += '<rect x="' + xx.toFixed(1) + '" y="' + top.toFixed(1) + '" width="' + pw.toFixed(1) + '" height="' + (bot - top).toFixed(1) + '" fill="url(#' + id + 'p)"/><path d="M' + (xx + pw * 0.3).toFixed(1) + ' ' + top.toFixed(1) + ' V' + bot.toFixed(1) + ' M' + (xx + pw * 0.7).toFixed(1) + ' ' + top.toFixed(1) + ' V' + bot.toFixed(1) + '" stroke="#0007" stroke-width="1"/><rect x="' + (xx - 3).toFixed(1) + '" y="' + top.toFixed(1) + '" width="' + (pw + 6).toFixed(1) + '" height="' + (h * 0.025).toFixed(1) + '" fill="' + GD + '"/>'; }); if (i % 2 === 0) { var bx = px + pw + w * 0.004; s += '<path d="M' + bx + ' ' + h * 0.18 + ' h' + w * 0.03 + ' v' + h * 0.3 + ' l-' + w * 0.015 + ' ' + h * 0.04 + ' l-' + w * 0.015 + ' -' + h * 0.04 + 'z" fill="#7a1520" opacity=".85"/>'; } }
    s += '<rect y="' + H + '" x="-30" width="' + (w + 60) + '" height="' + (h - H) + '" fill="url(#' + id + 'f)"/>';
    for (x = -5; x <= 5; x++) s += '<path d="M' + (w / 2 + x * w * 0.03) + ' ' + H + ' L' + (w / 2 + x * w * 0.4) + ' ' + h + '" stroke="#c9a24a" stroke-width="1" opacity=".13"/>';
    s += '<path d="M0 ' + (H + (h - H) * 0.35) + ' H' + w + 'M0 ' + (H + (h - H) * 0.7) + ' H' + w + '" stroke="#c9a24a" opacity=".1"/>' + fog('#e8d5a0', 0.18) + '</g>' + part(16, '#f1dfae');
  } else if (kind === 'battle') {
    s += '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1816"/><stop offset=".55" stop-color="#4a3a30"/><stop offset="1" stop-color="#1a1310"/></linearGradient><radialGradient id="' + id + 'r"><stop offset="0" stop-color="#d9743a" stop-opacity=".65"/><stop offset="1" stop-color="#d9743a" stop-opacity="0"/></radialGradient></defs>';
    s += '<rect x="-30" width="' + (w + 60) + '" height="' + h + '" fill="url(#' + id + ')"/><circle cx="' + w * (0.2 + r() * 0.5) + '" cy="' + H * 0.82 + '" r="' + h * 0.4 + '" fill="url(#' + id + 'r)"/>';
    for (i = 0; i < 5; i++) s += '<ellipse class="fx" cx="' + (r() * w).toFixed(0) + '" cy="' + (r() * h * 0.4).toFixed(0) + '" rx="' + w * 0.22 + '" ry="' + h * 0.07 + '" fill="#0c0a09" opacity=".55" filter="url(#blur)"/>';
    var pts = '-30,' + H; for (i = 0; i <= 12; i++) { var yy = H * (0.6 + r() * 0.22); pts += ' ' + (i * w / 12) + ',' + yy.toFixed(0) + ' ' + (i * w / 12 + w / 30) + ',' + (yy - h * 0.05 * r()).toFixed(0); } pts += ' ' + (w + 30) + ',' + H;
    s += '<polygon points="' + pts + ' ' + (w + 30) + ',' + h + ' -30,' + h + '" fill="#1a1411"/>';
    s += '<polygon points="-30,' + h + ' -30,' + H + ' ' + w + ',' + H * 1.02 + ' ' + (w + 30) + ',' + h + '" fill="#241a14"/>';
    for (i = 0; i < 4; i++) { var cx = r() * w; s += '<ellipse cx="' + cx.toFixed(0) + '" cy="' + (H + (h - H) * (0.3 + r() * 0.5)).toFixed(0) + '" rx="' + w * 0.07 + '" ry="' + h * 0.015 + '" fill="#0d0907"/>'; }
    s += '<path d="M' + w * 0.62 + ' ' + H + ' l' + w * 0.04 + ' -' + h * 0.07 + ' h' + w * 0.1 + ' l' + w * 0.03 + ' ' + h * 0.07 + 'z" fill="#14100d"/>' + fog('#8a7a68', 0.3) + '</g>' + part(18, '#e89a52', 2);
  } else if (kind === 'starship') {
    s += '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#151a22"/><stop offset="1" stop-color="#05070a"/></linearGradient><radialGradient id="' + id + 'p" cx=".35" cy=".35"><stop offset="0" stop-color="#9cb3cc"/><stop offset="1" stop-color="#0f1822"/></radialGradient></defs>';
    s += '<rect x="-30" width="' + (w + 60) + '" height="' + h + '" fill="url(#' + id + ')"/><rect x="' + w * 0.15 + '" y="' + h * 0.08 + '" width="' + w * 0.7 + '" height="' + H * 0.6 + '" fill="#02030a" stroke="' + '#6c7580' + '" stroke-width="3"/>';
    for (i = 0; i < 34; i++) s += '<circle cx="' + (w * 0.15 + r() * w * 0.7).toFixed(0) + '" cy="' + (h * 0.08 + r() * H * 0.6).toFixed(0) + '" r="' + (0.5 + r() * 1.2).toFixed(1) + '" fill="#e9eef5" opacity="' + (0.4 + r() * 0.5).toFixed(2) + '"/>';
    s += '<circle cx="' + w * 0.66 + '" cy="' + h * 0.42 + '" r="' + h * 0.14 + '" fill="url(#' + id + 'p)"/>';
    for (i = 0; i <= 6; i++) s += '<rect x="' + (w * 0.15 + i * w * 0.7 / 6 - 4).toFixed(0) + '" y="' + h * 0.06 + '" width="8" height="' + H * 0.66 + '" fill="#1b2029" stroke="#3a424d"/>';
    s += '<rect x="-30" y="' + H + '" width="' + (w + 60) + '" height="' + (h - H) + '" fill="#0c0f14"/>';
    for (i = 0; i < 12; i++) s += '<path d="M' + (i * w / 11) + ' ' + H + ' L' + (w / 2 + (i - 5.5) * w * 0.3) + ' ' + h + '" stroke="#566070" opacity=".25"/>';
    for (i = 0; i < 8; i++) s += '<circle cx="' + (r() * w).toFixed(0) + '" cy="' + (H + h * 0.03).toFixed(0) + '" r="2.4" fill="' + (r() > 0.6 ? '#c9a24a' : '#7fa4c8') + '"/>';
    s += fog('#7f95b0', 0.14) + '</g>' + part(8, '#cdd9e8');
  } else if (kind === 'vault') {
    s += '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c0a07"/><stop offset="1" stop-color="#17120b"/></linearGradient></defs><rect x="-30" width="' + (w + 60) + '" height="' + h + '" fill="url(#' + id + ')"/>';
    for (i = 0; i < 4; i++) { var ax = w * (0.04 + i * 0.3); s += '<path d="M' + ax + ' ' + H + ' V' + h * 0.3 + ' Q' + (ax + w * 0.13) + ' ' + h * 0.04 + ' ' + (ax + w * 0.26) + ' ' + h * 0.3 + ' V' + H + '" fill="none" stroke="#3a2c14" stroke-width="' + w * 0.012 + '"/>'; for (var k2 = 0; k2 < 6; k2++) s += '<path d="M' + (ax + w * (0.03 + k2 * 0.037)) + ' ' + (h * 0.5) + ' V' + (h * 0.74) + '" stroke="#8c6d2c" stroke-width="2" opacity=".55"/>'; }
    s += '<polygon points="' + w * 0.44 + ',0 ' + w * 0.56 + ',0 ' + w * 0.78 + ',' + H + ' ' + w * 0.22 + ',' + H + '" fill="url(#gGlow)" opacity=".42"/><rect x="-30" y="' + H + '" width="' + (w + 60) + '" height="' + (h - H) + '" fill="#0a0806"/>' + fog('#c9a24a', 0.14) + '</g>' + part(10, '#e8d5a0', 1.2);
  } else {
    var sub = r(), snow = sub < 0.4, rain = sub >= 0.75, col0 = snow ? '#8794a2' : rain ? '#26303a' : '#6b5f4d', col1 = snow ? '#cdd8e2' : rain ? '#101820' : '#2b241b';
    s += '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + col0 + '"/><stop offset="1" stop-color="' + col1 + '"/></linearGradient></defs><rect x="-30" width="' + (w + 60) + '" height="' + h + '" fill="url(#' + id + ')"/>';
    for (var L = 0; L < 2; L++) { var mp = '-30,' + H; for (i = 0; i <= 8; i++) mp += ' ' + (i * w / 8) + ',' + (H * (0.45 + L * 0.18) + r() * h * 0.16).toFixed(0); s += '<polygon points="' + mp + ' ' + (w + 30) + ',' + H + '" fill="' + (L ? (snow ? '#a9b6c3' : '#1d1813') : (snow ? '#7c8896' : '#2f2a22')) + '" opacity="' + (L ? 1 : 0.8) + '"/>'; }
    s += '<rect x="-30" y="' + H + '" width="' + (w + 60) + '" height="' + (h - H) + '" fill="' + (snow ? '#c9d3dc' : rain ? '#0b1117' : '#3a3023') + '"/>' + fog(snow ? '#e4eaf0' : '#8a8f94', 0.3) + '</g>' + part(snow ? 26 : rain ? 20 : 12, snow ? '#fff' : rain ? '#a9c0d4' : '#c9b48a', snow ? 2.2 : 1);
  }
  return s + '<rect width="' + w + '" height="' + h + '" fill="url(#gVig)" pointer-events="none"/>';
}

/* ---- Custodian figure (400x600 space, feet near y=585) ---- */
function figure(p, o) {
  o = o || {}; var r = rng(p.seed + 7), k = p.cls, bulk = CLASSES[k].bulk, H = HOST_BY[p.host], ac = H.accent, rear = !!o.rear, amb = o.amb || '#e8d5a0', i, s = '';
  if (k === 'dreadpilot') return dreadArt(/Telemon/.test(p.armour) ? 'telemon' : (p.seed % 2 ? 'achillus' : 'galatus'));
  var X = function (sg, d) { return (200 + sg * d).toFixed(1); };
  if (k === 'venatari') s += P('M150 210 L70 150 L60 250 L150 300Z', GD) + P('M250 210 L330 150 L340 250 L250 300Z', GD) + '<circle cx="78" cy="250" r="10" fill="#e9d9a8" opacity=".5"/><circle cx="322" cy="250" r="10" fill="#e9d9a8" opacity=".5"/>';
  if (k === 'captain' || k === 'warden' || k === 'champion') s += '<path d="M150 200 Q112 390 130 575 L270 575 Q288 390 250 200Z" fill="' + (k === 'champion' ? '#5a1118' : ac) + '" opacity=".92"/><path d="M200 210 V575" stroke="#0005"/>';
  var legs = '', up = '', sg;
  [-1, 1].forEach(function (sg) {
    legs += P('M' + X(sg, 8) + ' 358 L' + X(sg, 48) + ' 358 L' + X(sg, 44) + ' 452 L' + X(sg, 14) + ' 452Z') + '<ellipse cx="' + X(sg, 29) + '" cy="456" rx="19" ry="14" fill="' + G + '" stroke="#4a3513"/>' + P('M' + X(sg, 12) + ' 466 L' + X(sg, 46) + ' 466 L' + X(sg, 41) + ' 562 L' + X(sg, 16) + ' 562Z') + '<path d="M' + X(sg, 29) + ' 470 V556" stroke="#4a3513" opacity=".7"/>' + P('M' + X(sg, 10) + ' 562 L' + X(sg, 46) + ' 562 L' + X(sg, 54) + ' 586 L' + X(sg, 6) + ' 586Z', GD) +
      P('M' + X(sg, 4) + ' 336 L' + X(sg, 54) + ' 342 L' + X(sg, 60) + ' 398 L' + X(sg, 10) + ' 408Z');
    up += P('M' + X(sg, 74) + ' 250 L' + X(sg, 102) + ' 256 L' + X(sg, 106) + ' 314 L' + X(sg, 78) + ' 318Z') + '<circle cx="' + X(sg, 94) + '" cy="324" r="11" fill="' + GD + '" stroke="#4a3513"/>' + P('M' + X(sg, 76) + ' 334 L' + X(sg, 108) + ' 334 L' + X(sg, 114) + ' 394 L' + X(sg, 80) + ' 398Z') + '<path d="M' + X(sg, 86) + ' 340 L' + X(sg, 94) + ' 392" stroke="#e8d5a0" opacity=".5"/><circle cx="' + X(sg, 98) + '" cy="406" r="13" fill="' + GD + '" stroke="#4a3513"/>' +
      P('M' + X(sg, 30) + ' 190 Q' + X(sg, 86) + ' 170 ' + X(sg, 96) + ' 234 Q' + X(sg, 82) + ' 266 ' + X(sg, 38) + ' 242Z') + '<path d="M' + X(sg, 46) + ' 198 Q' + X(sg, 82) + ' 196 ' + X(sg, 86) + ' 234" fill="none" stroke="#f3e3b0" stroke-width="1.6" opacity=".8"/>' + P('M' + X(sg, 40) + ' 238 Q' + X(sg, 88) + ' 252 ' + X(sg, 84) + ' 280 Q' + X(sg, 58) + ' 286 ' + X(sg, 36) + ' 264Z', GD);
  });
  s += '<g transform="translate(200 0) scale(' + (1 + (bulk - 1) * 0.6).toFixed(3) + ' 1) translate(-200 0)">' + legs + '</g>';
  var ub = P('M150 198 Q200 178 250 198 L244 292 Q200 312 156 292Z') + P('M168 300 H232 V316 H168Z', GD) + P('M170 318 H230 V334 H170Z') + P('M174 336 H226 V350 H174Z', GD) + P('M188 166 H212 V198 H188Z', GD);
  if (rear) ub += P('M162 214 H238 V290 H162Z', GD) + '<path d="M200 200 V300M176 224 H224M176 244 H224M176 264 H224" stroke="#e8d5a0" opacity=".45"/>';
  else ub += '<path d="M200 204 V298" stroke="#4a3513" opacity=".6"/>' + [0, 1, 2].map(function (q) { return [-1, 1].map(function (g) { return '<path d="M' + X(g, 4) + ' ' + (232 + q * 12) + ' C' + X(g, 22) + ' ' + (218 + q * 12) + ' ' + X(g, 40) + ' ' + (224 + q * 12) + ' ' + X(g, 48) + ' ' + (244 + q * 12) + '" fill="none" stroke="#f3e3b0" stroke-width="1.6" opacity=".7"/>'; }).join(''); }).join('') + '<circle cx="200" cy="248" r="6" fill="#8e1b24" stroke="#f3e3b0"/>';
  s += '<g transform="translate(200 0) scale(' + bulk + ' 1) translate(-200 0)">' + ub + up + '</g>';
  /* helm */
  var hs = '';
  if (!rear) {
    hs += P('M178 104 Q178 62 200 58 Q222 62 222 104 L218 152 Q200 178 182 152Z') + '<path d="M200 70 V164" stroke="#4a3513" opacity=".5"/>';
    if (p.helm === 0) hs += P('M180 96 Q200 86 220 96 L220 106 L180 106Z', '#f3e3b0', '#4a3513') + '<path d="M184 110 L216 110 L211 118 L189 118Z" fill="#0b0907"/>';
    else if (p.helm === 1) hs += P('M180 94 L200 88 L220 94 L220 104 L180 104Z', '#f3e3b0', '#4a3513') + '<path d="M184 108 L200 120 L216 108 L212 106 L200 114 L188 106Z" fill="#0b0907"/>';
    else hs += P('M178 100 L170 112 L182 120 L182 100Z', GD) + P('M222 100 L230 112 L218 120 L218 100Z', GD) + '<path d="M184 108 H216 V114 H184Z" fill="#0b0907"/><path d="M184 116 H216" stroke="#e8d5a0" opacity=".4"/>';
    hs += '<path d="M190 130 Q200 136 210 130 M192 142 Q200 148 208 142" stroke="#4a3513" fill="none" opacity=".6"/>';
  } else hs += P('M178 104 Q178 62 200 58 Q222 62 222 104 L218 152 Q200 178 182 152Z') + '<path d="M200 62 V170 M186 90 H214 M186 112 H214" stroke="#4a3513" opacity=".6"/>';
  if (k === 'warden') hs += '<path d="M200 60 C 232 -4 300 20 292 140 C 270 74 240 66 206 74Z" fill="' + ac + '" stroke="#3b0b10"/><path d="M214 66 C 250 30 280 50 284 110" stroke="#f3e3b0" stroke-width="1.2" fill="none" opacity=".5"/>';
  else if (k === 'captain') hs += P('M194 60 Q196 12 214 8 Q206 36 208 62Z', '#8e1b24', '#3b0b10') + P('M190 62 H210 L204 74 H196Z');
  else if (p.helm === 0) hs += '<path d="M200 60 C 236 24 276 46 268 116 C 258 82 236 72 206 72Z" fill="' + ac + '" stroke="#3b0b10"/>';
  else if (p.helm === 1) hs += P('M196 58 Q200 20 212 22 Q206 44 208 62Z', G);
  s += hs;
  /* weapon */
  var hx = 200 - 98 * bulk;
  if (k !== 'vertus' || true) {
    if (p.wk === 'gun') s += '<g transform="translate(' + (hx + 6) + ' 372) rotate(-14)">' + weaponArt('gun') + '</g>';
    else if (p.wk === 'talon') s += '<g transform="translate(' + hx + ' 404)">' + weaponArt('talon') + '</g>';
    else s += '<g transform="translate(' + hx + ' 404)">' + weaponArt(p.wk) + '</g>';
    if (/Shield/.test(p.weapon)) s += '<g transform="translate(' + (200 + 100 * bulk) + ' 376) scale(.62)">' + weaponArt('shield') + '</g>';
  }
  if (k === 'vertus') s += P('M30 500 Q70 470 200 478 Q330 470 372 500 L380 530 Q300 556 200 552 Q100 556 20 530Z', GD, '#1a1206') + P('M40 505 Q200 486 360 505 L352 520 Q200 504 48 520Z') + '<ellipse cx="46" cy="538" rx="16" ry="8" fill="#ffe9b0" opacity=".65"/><ellipse cx="354" cy="538" rx="16" ry="8" fill="#ffe9b0" opacity=".65"/>' + P('M170 552 L230 552 L218 580 L182 580Z', STL, '#333');
  /* wear, highlights, rim light */
  for (i = 0; i < 6; i++) { var sx = 150 + r() * 100, sy = 200 + r() * 130; s += '<path d="M' + sx.toFixed(0) + ' ' + sy.toFixed(0) + ' l' + (6 + r() * 14).toFixed(0) + ' ' + (r() * 10 - 3).toFixed(0) + '" stroke="' + (i % 2 ? '#2b1e08' : '#fff0c0') + '" stroke-width=".9" opacity=".45"/>'; }
  s += '<path d="M168 202 Q150 196 140 216" fill="none" stroke="#fff" stroke-width="3" opacity=".22"/><path d="M158 220 L162 288" stroke="#fff" opacity=".12" stroke-width="5"/>';
  s += '<path d="M178 70 Q176 120 184 150" fill="none" stroke="' + amb + '" stroke-width="2" opacity=".5"/><path d="M104 232 Q118 196 150 192" fill="none" stroke="' + amb + '" stroke-width="2" opacity=".4"/>';
  s += '<ellipse cx="200" cy="592" rx="130" ry="9" fill="#000" opacity=".5"/>';
  return '<g class="m-fig">' + s + '</g>';
}

function dreadArt(t) {
  var s = '', big = t === 'telemon' ? 1.08 : 1;
  s += '<g transform="translate(200 0) scale(' + big + ') translate(-200 -20)">';
  s += P('M270 130 h22 v70 h-22Z', GD) + P('M108 130 h22 v70 h-22Z', GD);
  [-1, 1].forEach(function (g) { var x = function (d) { return (200 + g * d).toFixed(1); }; s += P('M' + x(22) + ' 372 L' + x(70) + ' 372 L' + x(62) + ' 470 L' + x(32) + ' 470Z') + '<circle cx="' + x(47) + '" cy="476" r="20" fill="' + GD + '" stroke="#4a3513"/>' + P('M' + x(30) + ' 490 L' + x(66) + ' 490 L' + x(60) + ' 560 L' + x(34) + ' 560Z') + P('M' + x(18) + ' 560 L' + x(78) + ' 560 L' + x(92) + ' 596 L' + x(8) + ' 596Z', GD) + '<path d="M' + x(40) + ' 500 V550M' + x(56) + ' 500 V550" stroke="#e8d5a0" opacity=".35"/>'; });
  s += P('M128 214 Q200 176 272 214 L262 366 Q200 394 138 366Z') + P('M150 252 Q200 226 250 252 L244 330 Q200 350 156 330Z', GD) + '<ellipse cx="200" cy="262" rx="30" ry="42" fill="' + GD + '" stroke="#e8d5a0"/><rect x="186" y="236" width="28" height="22" rx="4" fill="#3b0b10" stroke="#e8d5a0"/><rect x="190" y="240" width="20" height="4" fill="#d07070" opacity=".55"/>';
  s += '<path d="M200 292 C180 284 164 290 154 306 M200 304 C182 296 170 304 164 318 M200 292 C220 284 236 290 246 306 M200 304 C218 296 230 304 236 318" stroke="#f3e3b0" fill="none" opacity=".7" stroke-width="1.6"/>';
  [-1, 1].forEach(function (g) { var x = function (d) { return (200 + g * d).toFixed(1); }; s += '<circle cx="' + x(86) + '" cy="226" r="40" fill="' + G + '" stroke="#4a3513"/><path d="M' + x(60) + ' 214 Q' + x(88) + ' 196 ' + x(112) + ' 222" fill="none" stroke="#f3e3b0" stroke-width="2" opacity=".8"/>'; });
  var wl = '', wr = '';
  if (t === 'achillus') { wl = '<rect x="46" y="60" width="9" height="470" fill="' + GD + '"/>' + P('M50 8 Q70 60 50 112 Q30 60 50 8Z', STL, '#333') + P('M96 238 L72 262 L60 330 L100 316Z') + '<circle cx="54" cy="310" r="16" fill="' + GD + '" stroke="#4a3513"/>'; wr = P('M304 238 L330 266 L336 336 L296 326Z') + P('M292 326 Q350 322 352 372 Q344 410 300 404Z', GD) + '<path d="M312 340 H346M312 358 H348M312 376 H344" stroke="#e8d5a0" opacity=".5"/>'; }
  else if (t === 'galatus') { wl = P('M98 240 L64 270 L50 340 L96 334Z') + P('M26 330 Q70 280 100 300 L100 430 Q60 450 26 430Z', G) + '<circle cx="62" cy="372" r="14" fill="#6d0f18" stroke="#f3e3b0"/>'; wr = P('M302 240 L336 268 L346 338 L300 332Z') + P('M334 330 L358 330 L350 -2 L342 -22 L336 -2Z', STL, '#333') + P('M316 326 L378 326 L376 340 L318 340Z'); }
  else { wl = P('M98 240 L60 272 L44 350 L98 340Z') + P('M-6 196 Q60 176 92 200 L92 470 Q40 520 -6 470Z', G) + '<path d="M44 190 V480 M-6 330 H92" stroke="#6d0f18" stroke-width="5"/>'; wr = P('M302 240 L338 268 L350 340 L300 334Z') + '<rect x="342" y="40" width="11" height="520" fill="' + GD + '"/>' + P('M347 -20 Q372 40 347 100 Q322 40 347 -20Z', STL, '#333'); }
  s += wl + wr;
  s += '<path d="M150 400 Q130 440 140 480 M250 400 Q270 440 260 480" stroke="#1a1206" stroke-width="4" fill="none" opacity=".7"/><path d="M150 300 l22 6 M236 240 l16 -6 M170 220 l12 10" stroke="#2b1e08" opacity=".55"/><ellipse cx="200" cy="596" rx="150" ry="8" fill="#000" opacity=".5"/>';
  return '<g class="m-fig">' + s + '</g></g>';
}

/* ---- composed plates ---- */
var VIEWS = { full: '0 0 400 600', three: '30 10 340 520', bust: '60 40 280 300', helm: '140 40 120 150', detail: '100 170 200 210', wide: null };
var manifest = null, svgCache = new Map(), perfDens = 1;
function setDens(v) { perfDens = v; svgCache.clear(); }
function plateSVG(p, view, o) {
  o = o || {}; var key = p.n + '|' + p.seed + '|' + view + '|' + (o.rear ? 'r' : '') + '|' + (o.sc || '') + '|' + perfDens;
  if (!o.nocache && svgCache.has(key)) return svgCache.get(key);
  var sc = o.sc || p.scene, out;
  if (view === 'wide') out = '<svg class="plate" viewBox="0 0 1200 420" preserveAspectRatio="xMaxYMid slice" role="img" aria-label="' + esc(p.name) + ' — ' + esc(SCENE_LABEL[sc]) + '">' + scene(sc, 1200, 420, p.seed, perfDens) + '<g transform="translate(790 -30) scale(.74)">' + figure(p, { amb: AMB[sc] }) + '</g></svg>';
  else if (view === 'widefull') out = '<svg class="plate" viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice">' + scene(sc, 1200, 420, p.seed, perfDens) + '</svg>';
  else {
    var vb = (o.rear && view === 'detail') ? '100 170 200 210' : VIEWS[view];
    out = '<svg class="plate" viewBox="' + vb + '" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + esc(p.name) + ', ' + esc(p.rank) + '">' + scene(sc, 400, 600, p.seed, perfDens) + figure(p, { amb: AMB[sc], rear: o.rear }) + '</svg>';
  }
  if (!o.nocache) { if (svgCache.size > 260) svgCache.delete(svgCache.keys().next().value); svgCache.set(key, out); }
  return out;
}
function sceneSVG(kind, seed) { return '<svg class="plate" viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + esc(SCENE_LABEL[kind]) + '">' + scene(kind, 1200, 420, seed, perfDens) + '</svg>'; }
function dreadSVG(t, kind, seed) { return '<svg class="plate" viewBox="-40 -40 480 660" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + esc(DREAD_BY[t].name) + '"><g transform="translate(-0 0)">' + scene(kind || 'battle', 400, 600, seed || 5, perfDens) + dreadArt(t) + '</g></svg>'; }

/* pure-function exports for tests when there is no DOM */
if (typeof document === 'undefined') {
  globalThis.__AC = { getProfile: getProfile, idOf: idOf, nOfId: nOfId, plateSVG: plateSVG, nameOf: nameOf, dreadSVG: dreadSVG, crest: crest, weaponShow: weaponShow, impDate: impDate, WEAPONS: WEAPONS, HOSTS: HOSTS, CLS_KEYS: CLS_KEYS };
  return;
}

/* ================= storage: IndexedDB (large) + localStorage (small) ================= */
var idb = null, mem = { me: null, myposts: [], likes: {}, bm: {}, comments: {}, count: 0 };
var SETKEY = 'ac.settings', settings = { perf: false, rm: false, theme: 'gilded' };
try { var ss = JSON.parse(localStorage.getItem(SETKEY) || 'null'); if (ss) settings = Object.assign(settings, ss); } catch (e) { }
function saveSettings() { try { localStorage.setItem(SETKEY, JSON.stringify(settings)); } catch (e) { } }
function dbOpen() {
  return new Promise(function (res) {
    if (!window.indexedDB) return res(null);
    var q; try { q = indexedDB.open('custodes-archive', 1); } catch (e) { return res(null); }
    q.onupgradeneeded = function () { var d = q.result; d.createObjectStore('profiles', { keyPath: 'n' }); d.createObjectStore('kv', { keyPath: 'k' }); };
    q.onsuccess = function () { res(q.result); }; q.onerror = function () { res(null); }; q.onblocked = function () { res(null); };
  });
}
function dbAll(store) { return new Promise(function (res) { if (!idb) return res([]); try { var r = idb.transaction(store).objectStore(store).getAll(); r.onsuccess = function () { res(r.result || []); }; r.onerror = function () { res([]); }; } catch (e) { res([]); } }); }
function dbPut(store, rows) { if (!idb) return; try { var tx = idb.transaction(store, 'readwrite'), os = tx.objectStore(store); rows.forEach(function (x) { os.put(x); }); } catch (e) { } }
function kvSet(k, v) { mem[k] = v; if (idb) dbPut('kv', [{ k: k, v: v }]); else try { localStorage.setItem('ac.kv.' + k, JSON.stringify(v)); } catch (e) { } }
var kvPending = {};
function persistProfiles(from, to) { var rows = []; for (var n = from; n < to; n++) rows.push(getProfile(n)); dbPut('profiles', rows); }

/* ================= small UI helpers ================= */
function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
var toastT; function toast(m) { var t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, 2200); }
function applySettings() {
  var h = document.documentElement; h.classList.toggle('perf', !!settings.perf); h.classList.toggle('rm', !!settings.rm || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches && settings.rm !== false && false));
  h.setAttribute('data-theme', settings.theme); var d = settings.perf ? 0 : 1; if (d !== perfDens) setDens(d);
}
var IO_OK = 'IntersectionObserver' in window;
function lockBody(on) { document.body.classList.toggle('lock', on); }
var openOv = [];
function openOverlay(node) { node.classList.add('open'); lockBody(true); openOv.push(node); }
function closeOverlay(node) { node.classList.remove('open'); openOv = openOv.filter(function (x) { return x !== node; }); if (!openOv.length) lockBody(false); }
function closeAll() { openOv.slice().forEach(function (n) { n.classList.remove('open'); if (n.id === 'story') stopStory(); if (n.id === 'reel') stopReel(); }); openOv = []; lockBody(false); }

/* ================= lazy plates ================= */
function ph(p, view, cls, o) { return '<div class="pw ' + (cls || '') + '" data-lazy="1" data-n="' + p.n + '" data-view="' + view + '"' + (o && o.rear ? ' data-rear="1"' : '') + (o && o.sc ? ' data-sc="' + o.sc + '"' : '') + (p.kind === 'me' ? ' data-me="1"' : '') + '></div>'; }
var lazyIO = null;
function fillPlate(e) {
  var p = e.dataset.me ? meProfile() : getProfile(+e.dataset.n), view = e.dataset.view;
  var cat = manifest && manifest.custodians;
  if (cat && cat.length && !e.dataset.me && (view === 'full' || view === 'three' || view === 'bust')) { e.innerHTML = '<img class="ph" loading="lazy" alt="' + esc(p.name) + '" src="' + esc(cat[p.n % cat.length]) + '">'; }
  else e.innerHTML = plateSVG(p, view, { rear: !!e.dataset.rear, sc: e.dataset.sc || null });
  e.dataset.on = '1';
}
function watchLazy(root) {
  var nodes = $$('[data-lazy]:not([data-w])', root); if (!nodes.length) return;
  if (!IO_OK) { nodes.forEach(function (n) { n.dataset.w = '1'; fillPlate(n); }); return; }
  if (!lazyIO) lazyIO = new IntersectionObserver(function (es) { es.forEach(function (en) { var n = en.target; if (en.isIntersecting) { if (!n.dataset.on) fillPlate(n); } else if (n.dataset.on && n.dataset.big !== '1') { n.innerHTML = ''; n.dataset.on = ''; } }); }, { rootMargin: '900px 0px' });
  nodes.forEach(function (n) { n.dataset.w = '1'; lazyIO.observe(n); });
}
document.addEventListener('error', function (ev) { var t = ev.target; if (t && t.tagName === 'IMG' && t.classList.contains('ph') && !t.dataset.failed) { t.dataset.failed = '1'; var w = t.parentNode; w.dataset.on = ''; manifest = Object.assign({}, manifest, { custodians: [] }); fillPlate(w); } }, true);

/* ================= user profile ================= */
function meProfile() {
  var m = mem.me || {}, rank = m.rank || 'Custodian Guard', cls = RANK_CLS[rank] || 'guard', C = CLASSES[cls], w = m.weapon || C.weapons[0];
  var seed = hashStr('ME' + (m.name || '') + (m.portrait || 0));
  return { kind: 'me', n: -1, id: 'LOCAL-USER', name: m.name || 'Unnamed Guardian', cls: cls, rank: rank, host: m.host || 'solar-watch', formation: 'Local record', armour: C.armour[0], weapon: w, wk: wkOf(w), origin: 'This browser', years: 0, height: '—', helm: seed % 3, seed: seed, scene: m.cover || 'palace', bio: m.bio || 'No biography written yet.', missions: [], ts: m.ts || ANCHOR, img: m.img || null, coverImg: m.coverImg || null };
}
function avatar(p, cls) { if (p.img) return '<div class="pw ' + (cls || '') + '"><img class="ph" alt="" src="' + p.img + '"></div>'; return ph(p, 'helm', cls); }

/* ================= component bits ================= */
function idTag(p) { return '<span class="idt">' + esc(p.id) + '</span>'; }
function card(p, i, mode) {
  var H = HOST_BY[p.host], seq = ['c-feature', 'c-tall', 'c-std', 'c-std', 'c-std', 'c-wide', 'c-wide', 'c-tall', 'c-feature', 'c-std', 'c-std', 'c-std'], c = mode || seq[i % 12];
  var view = c === 'c-feature' || c === 'c-wide' ? 'wide' : c === 'c-tall' ? 'three' : 'bust';
  return '<a class="dossier ' + c + '" href="#/p/' + esc(p.id) + '" style="--hc:' + H.hc + '" aria-label="Open dossier of ' + esc(p.name) + '">' + ph(p, view) + '<div class="dm"><h3>' + esc(p.name) + '</h3><div class="rk">' + esc(p.rank) + '</div>' + idTag(p) + '<div class="hs" style="color:' + H.hc + '">' + crest(p.host, H.hc) + esc(H.name) + '</div></div></a>';
}
function sentinelFeed(host, loadFn) {
  var s = el('div', 'sentinel'); host.appendChild(s); var busy = false;
  function run() { if (busy) return; busy = true; var guard = 0; (function loop() { loadFn(); guard++; var r = s.getBoundingClientRect(); if (r.top < innerHeight + 700 && guard < 8) requestAnimationFrame(loop); else busy = false; })(); }
  if (IO_OK) { var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { run(); io.unobserve(s); setTimeout(function () { if (s.isConnected) io.observe(s); }, 120); } }, { rootMargin: '1200px 0px' }); io.observe(s); }
  else { var t = 0; window.addEventListener('scroll', function () { if (t) return; t = setTimeout(function () { t = 0; if (s.isConnected && s.getBoundingClientRect().top < innerHeight + 1200) run(); }, 120); }, { passive: true }); }
  run(); return s;
}

/* ================= personnel feed (infinite) ================= */
var prepared = 0;
function prepare(upTo) {
  var target = Math.max(upTo, prepared);
  (function chunk() { var end = Math.min(prepared + 60, target); if (prepared < end) { for (var n = prepared; n < end; n++) getProfile(n); persistProfiles(prepared, end); prepared = end; mem.count = prepared; try { kvSet('count', prepared); } catch (e) { } if (prepared < target) setTimeout(chunk, 16); } })();
}
function personnelFeed(opts) {
  opts = opts || {}; var root = el('div'), f = { host: opts.host || '', rank: opts.rank || '', armour: opts.armour || '' }, ptr = 0, shown = 0;
  if (opts.filters) {
    var fm = el('form', 'filters'); fm.setAttribute('aria-label', 'Personnel filters'); fm.onsubmit = function (e) { e.preventDefault(); };
    var sel = function (id, label, list, val) { return '<select id="' + id + '" aria-label="' + label + '"><option value="">' + label + '</option>' + list.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === val ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>'; };
    var arm = []; CLS_KEYS.forEach(function (k) { CLASSES[k].armour.forEach(function (a) { arm.push([a, a]); }); });
    fm.innerHTML = sel('fHost', 'All Shield Hosts', HOSTS.map(function (h) { return [h.key, h.name]; }), f.host) + sel('fRank', 'All ranks', RANKS.map(function (r) { return [r, r]; }), f.rank) + sel('fArm', 'All armour', arm, f.armour) + '<button type="button" class="btn sm ghost" id="fClear">CLEAR FILTERS</button>';
    root.appendChild(fm);
    fm.addEventListener('change', function () { f.host = $('#fHost', fm).value; f.rank = $('#fRank', fm).value; f.armour = $('#fArm', fm).value; reset(); });
    $('#fClear', fm).onclick = function () { $$('select', fm).forEach(function (s) { s.value = ''; }); f.host = f.rank = f.armour = ''; reset(); };
  }
  var grid = el('div', 'pgrid'); root.appendChild(grid); var sent;
  function match(p) { return (!f.host || p.host === f.host) && (!f.rank || p.rank === f.rank) && (!f.armour || p.armour === f.armour); }
  function more() {
    var out = [], guard = 0, i; while (out.length < 12 && guard < 6000) { var p = getProfile(ptr++); guard++; if (match(p)) out.push(p); }
    var frag = document.createDocumentFragment(), html = ''; out.forEach(function (p) { html += card(p, shown++); }); var t = el('div'); t.innerHTML = html; while (t.firstChild) frag.appendChild(t.firstChild);
    grid.appendChild(frag); watchLazy(grid);
    if (prepared - ptr < 150) prepare(ptr + 300);
  }
  function reset() { grid.innerHTML = ''; ptr = 0; shown = 0; more(); }
  prepare(Math.max(300, prepared));
  sent = sentinelFeed(root, more);
  return root;
}

/* ================= posts ================= */
var KINDS = ['wide', 'vert', 'split', 'tech', 'battle', 'video', 'dread', 'formation', 'mission'];
var POST_TXT = {
  wide: ['The east colonnade at third watch. Nothing moved that was not meant to.', 'Hall inspection complete. The gold was clean; the oath was cleaner.', 'Another vigil, another long light across the floor.'],
  vert: ['Formal portrait before the shift change.', 'Plate polished and logged. Standing ready.', 'Posted for the record. The Throne sees all.'],
  split: ['Notes from the armoury floor on a new pattern fitting.', 'A weapon review, kept short and exact.', 'Brief on what changed in this season\'s drill.'],
  tech: ['Armour configuration review. Every joint inspected and signed.', 'Plate audit after the last campaign.', 'Technical record of wear after a long deployment.'],
  battle: ['Field report from the line. Positions held.', 'After-action summary, filed under seal.', 'Skirmish concluded. The ground stayed ours.'],
  video: ['Motion record from the vigil. Procedural animation, not field footage.', 'A short motion record of the hall at shift change.', 'Atmosphere capture: smoke, light, patience.'],
  dread: ['Registry update: an interred guardian has been woken for review.', 'The machine walked the yard for the first time in a decade.', 'Maintenance complete. The sarcophagus reports calm.'],
  formation: ['Formation announcement: the Host reviews its vigils at the next bell.', 'A new vigil is raised. All ranks acknowledge.', 'The Host thanks those who held the stair.'],
  mission: ['Mission dossier opened. Most of it stays closed.', 'Details are held. Departure confirmed.', 'Filed for the Council. Do not copy.']
};
function makePost(k) {
  var r = rng(hashStr('POST' + k)), author = Math.floor(r() * 300), kind = KINDS[(k * 5 + Math.floor(k / 9)) % 9], p = getProfile(author);
  var d = DREADS[Math.floor(r() * 3)];
  return { id: 'post:' + k, k: k, kind: kind, p: p, ts: ANCHOR - k * 5400000 - Math.floor(r() * 3600000), text: pick(r, POST_TXT[kind]), sc: pick(r, SCENES), likes: 20 + Math.floor(r() * 880), com: Math.floor(r() * 30), dread: d, mname: pick(r, DREAD_NAMES), n1: Math.floor(10 + r() * 400), n2: Math.floor(1 + r() * 9), n3: Math.floor(2 + r() * 40), seed: Math.floor(r() * 1e6) };
}
function postHTML(po, isUser) {
  var p = po.p, H = HOST_BY[p.host], liked = mem.likes[po.id], saved = mem.bm[po.id], nc = (mem.comments[po.id] || []).length, body = '', k = po.kind;
  var wide = function (sc) { return '<div class="media w pw" data-lazy="1" data-n="' + p.n + '" data-view="wide"' + (sc ? ' data-sc="' + sc + '"' : '') + '></div>'; };
  if (isUser) body = (po.img ? '<div class="media"><img alt="Attached image" style="width:100%;display:block" src="' + po.img + '"></div>' : '');
  else if (k === 'wide') body = '<div class="media w pw" data-lazy="1" data-n="' + p.n + '" data-view="wide" data-sc="' + po.sc + '"></div>';
  else if (k === 'vert') body = '<div class="media v">' + ph(p, 'full', 'media v') + '</div>';
  else if (k === 'split') body = '<div class="split">' + ph(p, 'three') + '<div class="callouts"><span class="tag">WEAPON RECORD</span><b class="disp">' + esc(p.weapon) + '</b><ul><li>Carried by ' + esc(p.rank) + '</li><li>Formation: ' + esc(p.formation) + '</li><li>Host: ' + esc(H.name) + '</li></ul></div></div>';
  else if (k === 'tech') body = '<div class="split">' + ph(p, 'detail', '', { rear: po.k % 2 === 0 }) + '<ul class="callouts"><span class="tag">ARMOUR CONFIGURATION</span><li>Pattern: ' + esc(p.armour) + '</li><li>Pauldrons: layered auramite lames</li><li>Chest: engraved aquila, crimson gem</li><li>Wear: ' + po.n2 + ' logged scratches</li><li>Height: ' + esc(p.height) + '</li></ul></div>';
  else if (k === 'battle') body = wide('battle') + '<div class="pb"><div class="stats"><div><b>' + po.n1 + '</b><span>hostiles logged</span></div><div><b>' + po.n2 + ' h</b><span>duration</span></div><div><b>0</b><span>Custodians lost</span></div></div></div>';
  else if (k === 'video') body = '<div class="media w pw" data-lazy="1" data-n="' + p.n + '" data-view="wide" data-sc="' + po.sc + '"></div><button class="play" data-reel="' + po.k + '" aria-label="Play motion record"><i></i></button>';
  else if (k === 'dread') body = '<div class="split"><div class="pw" style="min-height:360px">' + dreadSVG(po.dread.key, 'vault', po.seed) + '</div><div class="callouts"><span class="tag">DREADNOUGHT REGISTRY</span><b class="disp">' + esc(po.mname) + '</b><ul><li>Type: ' + esc(po.dread.name) + '</li><li>Pilot: ' + esc(p.name) + '</li><li>Armament: ' + esc(po.dread.weap) + '</li></ul><a class="btn sm" href="#/d/' + po.dread.key + '">VIEW TYPE</a></div></div>';
  else if (k === 'formation') body = '<div class="hostband" style="--hbg:' + H.bg + ';color:' + H.hc + '">' + crest(p.host, H.hc) + '<b class="disp">' + esc(H.name) + '</b><p class="muted">' + esc(H.tag) + '</p></div>';
  else body = '<div class="pb"><span class="tag">CLASSIFIED</span><p style="margin-top:10px">Objective: <span class="red" style="width:' + (60 + po.n2 * 8) + 'px"></span> at ' + esc(PLACES[po.seed % PLACES.length]) + '.</p><p>Authorised by: <span class="red" style="width:90px"></span>. Status: <span class="red" style="width:40px"></span></p></div>';
  var d = po.ts;
  var head = isUser ? '<div class="ph-h"><div class="av">' + avatar(p) + '</div><div><b>' + esc(p.name) + '</b><small>' + esc(p.rank) + ' · local record</small></div><div class="ts">' + impDate(d) + '<br>' + plainDate(d) + '</div></div>' :
    '<div class="ph-h"><a class="av" href="#/p/' + esc(p.id) + '">' + ph(p, 'helm') + '</a><div><b>' + esc(p.name) + '</b><small>' + esc(p.rank) + ' · ' + esc(p.formation) + '</small><small class="mono" style="display:block;overflow-x:auto;white-space:nowrap;max-width:46vw">' + esc(p.id) + '</small></div><div class="ts">IMPERIAL ARCHIVE RECORD<br>' + impDate(d) + '<br>' + plainDate(d) + '</div></div>';
  var actions = '<div class="pact"><button data-act="like" data-id="' + po.id + '" class="' + (liked ? 'on' : '') + '" aria-pressed="' + !!liked + '">' + (liked ? 'Liked' : 'Like') + ' · <span>' + (po.likes + (liked ? 1 : 0)) + '</span></button><button data-act="com" data-id="' + po.id + '">Comment · ' + (po.com + nc) + '</button><button data-act="share" data-id="' + po.id + '">Share</button><button data-act="bm" data-id="' + po.id + '" class="' + (saved ? 'on' : '') + '">' + (saved ? 'Saved' : 'Save') + '</button>' + (isUser ? '<button data-act="del" data-id="' + po.id + '">Delete</button>' : '<a href="#/p/' + esc(p.id) + '">Open dossier</a>') + '</div>';
  return '<article class="post" data-id="' + po.id + '" id="' + po.id.replace(':', '-') + '">' + head + (k === 'video' && !isUser ? '<div class="media" style="position:relative">' + body + '</div>' : body) + '<div class="pb"><p>' + esc(po.text) + '</p></div>' + actions + '</article>';
}
var userPostMap = {};
function userPostObj(u) { userPostMap[u.id] = u; return { id: u.id, kind: 'user', p: meProfile(), ts: u.ts, text: u.text, img: u.img, likes: 0, com: 0 }; }
function bindPosts(root) {
  if (root.dataset.pb) return; root.dataset.pb = '1';
  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act],[data-reel]'); if (!b) return;
    if (b.dataset.reel) { openReel(+b.dataset.reel); return; }
    var id = b.dataset.id, act = b.dataset.act, art = b.closest('.post');
    if (act === 'like') { if (mem.likes[id]) delete mem.likes[id]; else mem.likes[id] = 1; kvSet('likes', mem.likes); rerenderPost(art); }
    else if (act === 'bm') { if (mem.bm[id]) delete mem.bm[id]; else mem.bm[id] = 1; kvSet('bm', mem.bm); rerenderPost(art); toast(mem.bm[id] ? 'Saved to your local bookmarks' : 'Bookmark removed'); }
    else if (act === 'com') openComments(id, art);
    else if (act === 'share') sharePost(id);
    else if (act === 'del') { mem.myposts = mem.myposts.filter(function (u) { return u.id !== id; }); kvSet('myposts', mem.myposts); art.remove(); toast('Post deleted'); }
  });
}
function postById(id) { if (id.indexOf('post:') === 0) return makePost(+id.slice(5)); var u = mem.myposts.filter(function (x) { return x.id === id; })[0]; return u ? userPostObj(u) : null; }
function rerenderPost(art) { var id = art.dataset.id, po = postById(id); if (!po) return; var t = el('div'); t.innerHTML = postHTML(po, po.kind === 'user'); var n = t.firstChild; art.replaceWith(n); watchLazy(n); }
function sharePost(id) {
  var url = location.href.split('#')[0] + '#/archive', text = 'Imperial record ' + id;
  if (navigator.share) navigator.share({ title: 'ADEPTUS CUSTODES', text: text, url: url }).catch(function () { });
  else if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { toast('Link copied to clipboard'); }, function () { toast('Copy failed. Share this page address manually.'); });
  else toast('Sharing is not supported in this browser.');
}
var comTarget = null;
function openComments(id, art) {
  comTarget = { id: id, art: art }; drawComments(); openOverlay($('#sCom'));
}
function drawComments() {
  var id = comTarget.id, r = rng(hashStr('C' + id)), list = [], i;
  if (id.indexOf('post:') === 0) for (i = 0; i < Math.floor(r() * 3); i++) { var q = getProfile(Math.floor(r() * 300)); list.push({ a: q.name, t: pick(r, ['Acknowledged.', 'The Throne endures.', 'Noted for the vigil.', 'Well kept.']), sys: 1 }); }
  list = list.concat(mem.comments[id] || []);
  $('#comList').innerHTML = list.length ? list.map(function (c) { return '<div class="blk"><b class="disp">' + esc(c.a) + '</b>' + (c.sys ? ' <span class="tag">ARCHIVE</span>' : ' <span class="tag">LOCAL</span>') + '<p>' + esc(c.t) + '</p></div>'; }).join('') : '<p class="muted">No comments yet. Write the first one.</p>';
}
function bindComments() {
  $('#comGo').onclick = function () {
    var t = $('#comIn').value.trim(); if (!t) { toast('Write a comment first'); return; }
    var id = comTarget.id; (mem.comments[id] = mem.comments[id] || []).push({ a: (mem.me && mem.me.name) || 'You', t: t, ts: Date.now() }); kvSet('comments', mem.comments); $('#comIn').value = ''; drawComments(); rerenderPost(comTarget.art); comTarget.art = $('#' + id.replace(':', '-')) || comTarget.art;
  };
}
function postsFeed(opts) {
  var root = el('div', 'posts'), next = opts && opts.start || 0, lim = opts && opts.limit || 0;
  if (!(opts && opts.noUser)) mem.myposts.forEach(function (u) { var t = el('div'); t.innerHTML = postHTML(userPostObj(u), true); root.appendChild(t.firstChild); });
  bindPosts(root);
  function more() { var h = ''; for (var i = 0; i < 6; i++) h += postHTML(makePost(next++), false); var t = el('div'); t.innerHTML = h; var fr = document.createDocumentFragment(); while (t.firstChild) fr.appendChild(t.firstChild); root.insertBefore(fr, sent); watchLazy(root); }
  var sent;
  if (lim) { var h = ''; for (var i = 0; i < lim; i++) h += postHTML(makePost(next++), false); root.insertAdjacentHTML('beforeend', h); watchLazy(root); return root; }
  sent = el('div', 'sentinel'); root.appendChild(sent); var busy = false;
  function run() { if (busy) return; busy = true; var g = 0; (function loop() { more(); g++; if (sent.getBoundingClientRect().top < innerHeight + 800 && g < 6) requestAnimationFrame(loop); else busy = false; })(); }
  if (IO_OK) { var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { run(); io.unobserve(sent); setTimeout(function () { if (sent.isConnected) io.observe(sent); }, 150); } }, { rootMargin: '1400px 0px' }); io.observe(sent); }
  else window.addEventListener('scroll', function () { if (sent.isConnected && sent.getBoundingClientRect().top < innerHeight + 1400) run(); }, { passive: true });
  run(); return root;
}

/* ================= stories ================= */
function makeStory(k) {
  var r = rng(hashStr('STORY' + k)), cat = CATS[k % CATS.length], p = getProfile(Math.floor(r() * 300));
  return { k: k, p: p, cat: cat, cap: pick(r, CAPS[cat]), ts: ANCHOR - k * 3600000 * 3 - Math.floor(r() * 3000000), sc: CAT_SCENE[cat], dread: cat === 'Dreadnought' ? DREADS[k % 3] : null, seed: Math.floor(r() * 1e6) };
}
function storyMedia(s) { if (s.dread) return '<div class="pw" style="position:absolute;inset:0">' + dreadSVG(s.dread.key, 'battle', s.seed) + '</div>'; return '<div class="pw" style="position:absolute;inset:0">' + plateSVG(s.p, s.k % 3 === 0 ? 'full' : 'three', { sc: s.sc }) + '</div>'; }
function storyThumb(s, idx) { return '<button class="sthumb" data-story="' + idx + '" aria-label="Open story: ' + esc(s.cat) + ' by ' + esc(s.p.name) + '">' + ph(s.p, 'three', '', { sc: s.sc }) + '<span><em>' + esc(s.cat.toUpperCase()) + '</em>' + esc(s.p.name) + '</span></button>'; }
var stState = { list: [], i: 0, t: null, tick: 0 };
function openStories(list, i) { stState.list = list; stState.i = i; openOverlay($('#story')); showStory(); }
function showStory() {
  var s = stState.list[stState.i]; if (!s) { closeOverlay($('#story')); stopStory(); return; }
  $('#sBars').innerHTML = stState.list.map(function (_, j) { return '<i><b style="width:' + (j < stState.i ? 100 : 0) + '%"></b></i>'; }).join('');
  $('#sBody').innerHTML = storyMedia(s); $('#sAv').innerHTML = plateSVG(s.p, 'helm'); $('#sName').textContent = s.p.name; $('#sMeta').textContent = s.p.rank + ' · ' + HOST_BY[s.p.host].name;
  $('#sCat').textContent = s.cat.toUpperCase(); $('#sCap').textContent = s.cap; $('#sTs').textContent = impDate(s.ts) + ' · ' + plainDate(s.ts);
  stopStory(); stState.tick = 0; var bar = $$('#sBars b')[stState.i];
  stState.t = setInterval(function () { stState.tick += 100; if (bar) bar.style.width = Math.min(100, stState.tick / 60) + '%'; if (stState.tick >= 6000) { stState.i++; showStory(); } }, 100);
}
function stopStory() { clearInterval(stState.t); stState.t = null; }
function bindStory() {
  $('#sNext').onclick = function () { stState.i++; showStory(); };
  $('#sPrev').onclick = function () { stState.i = Math.max(0, stState.i - 1); showStory(); };
  var hold = function () { stopStory(); }, rel = function () { if ($('#story').classList.contains('open') && !stState.t) { var bar = $$('#sBars b')[stState.i]; stState.t = setInterval(function () { stState.tick += 100; if (bar) bar.style.width = Math.min(100, stState.tick / 60) + '%'; if (stState.tick >= 6000) { stState.i++; showStory(); } }, 100); } };
  $('#sBody').addEventListener('pointerdown', hold); $('#sBody').addEventListener('pointerup', rel);
}

/* ================= motion record viewer ================= */
var rv = { t: null, pos: 0, dur: 24, playing: false };
function openReel(k) {
  var po = makePost(k), p = po.p; $('#rTitle').textContent = p.name + ' — ' + SCENE_LABEL[po.sc]; $('#rSub').textContent = 'Procedural motion record · ' + impDate(po.ts);
  $('#rMain').innerHTML = '<div class="reel" id="rBox" style="position:absolute;inset:0">' + plateSVG(p, 'wide', { sc: po.sc, nocache: true }) + '</div>';
  rv.pos = 0; setReelUI(); openOverlay($('#reel')); setPlaying(true);
}
function setPlaying(v) { rv.playing = v; var b = $('#rBox'); if (b) b.classList.toggle('playing', v); $('#rPlay').textContent = v ? 'PAUSE' : 'PLAY'; clearInterval(rv.t); if (v) rv.t = setInterval(function () { rv.pos += 0.2; if (rv.pos >= rv.dur) rv.pos = 0; setReelUI(); }, 200); }
function setReelUI() { $('#rProg b').style.width = (rv.pos / rv.dur * 100) + '%'; var s = Math.floor(rv.pos); $('#rTime').textContent = Math.floor(s / 60) + ':' + pad(s % 60, 2) + ' / 0:' + rv.dur; }
function stopReel() { clearInterval(rv.t); rv.playing = false; }
function bindReel() {
  $('#rPlay').onclick = function () { setPlaying(!rv.playing); };
  $('#rRestart').onclick = function () { rv.pos = 0; setReelUI(); setPlaying(true); };
  $('#rProg').onclick = function (e) { var r = this.getBoundingClientRect(); rv.pos = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * rv.dur; setReelUI(); };
}

/* ================= search ================= */
function searchAll(q, cat) {
  q = q.trim(); var out = [], seen = {}, ql = q.toLowerCase(), i;
  if (!q) return out;
  var add = function (p, tag) { if (!seen[p.id]) { seen[p.id] = 1; out.push({ p: p, tag: tag }); } };
  if (cat === 'dread') { DREADS.forEach(function (d) { if ((d.name + ' ' + d.short).toLowerCase().indexOf(ql) > -1) out.push({ d: d }); }); }
  var n = nOfId(q); if ((cat === 'all' || cat === 'id') && n > -1) add(getProfile(n), 'EXACT ID');
  if (cat === 'dread') return out;
  var lim = Math.max(prepared, 300, 6000), fld = function (p) {
    switch (cat) { case 'name': return p.name; case 'id': return p.id; case 'rank': return p.rank; case 'host': return HOST_BY[p.host].name; case 'formation': return p.formation; case 'weapon': return p.weapon; case 'armour': return p.armour; default: return p.name + '|' + p.id + '|' + p.rank + '|' + HOST_BY[p.host].name + '|' + p.formation + '|' + p.weapon + '|' + p.armour; }
  };
  for (i = 0; i < lim && out.length < 60; i++) { var p = getProfile(i); if (fld(p).toLowerCase().indexOf(ql) > -1) add(p, ''); }
  if (cat === 'all') DREADS.forEach(function (d) { if ((d.name).toLowerCase().indexOf(ql) > -1) out.push({ d: d }); });
  var me = meProfile(); if (mem.me && (cat === 'all' || cat === 'name') && me.name.toLowerCase().indexOf(ql) > -1) out.push({ p: me, tag: 'LOCAL' });
  return out;
}
function bindSearch() {
  var q = $('#q'), c = $('#qc'), res = $('#qres'), t;
  function go() {
    var qq = q.value, out = searchAll(qq, c.value);
    if (!qq.trim()) { res.innerHTML = '<p class="muted">Type a name, a profile ID (any length), a rank, Shield Host, formation, weapon or armour. Name searches cover every loaded profile plus the first 6,000 identities; any valid numeric ID is resolved exactly.</p>'; return; }
    if (!out.length) { res.innerHTML = '<p class="muted">No personnel match. IDs must match exactly, character for character.</p>'; return; }
    res.innerHTML = out.map(function (o) {
      if (o.d) return '<a class="res" href="#/d/' + o.d.key + '"><div class="pw">' + dreadSVG(o.d.key, 'vault', 3) + '</div><div><b>' + esc(o.d.name) + '</b><small>Dreadnought type</small></div></a>';
      var p = o.p; return '<a class="res" href="#/' + (p.kind === 'me' ? 'me' : 'p/' + esc(p.id)) + '">' + ph(p, 'helm') + '<div><b>' + esc(p.name) + (o.tag ? ' <span class="tag">' + o.tag + '</span>' : '') + '</b><small>' + esc(p.rank) + '</small><span class="mono">' + esc(p.id) + '</span></div></a>';
    }).join(''); watchLazy(res);
  }
  q.addEventListener('input', function () { clearTimeout(t); t = setTimeout(go, 140); }); c.addEventListener('change', go);
  res.addEventListener('click', function (e) { if (e.target.closest('a')) closeOverlay($('#sSearch')); });
  $('#bSearch').onclick = function () { openOverlay($('#sSearch')); go(); setTimeout(function () { q.focus(); }, 60); };
}

/* ================= views ================= */
function sec(title, sub, inner, extra) { return '<section class="sec"><div class="sec-h"><h2>' + title + '</h2>' + (sub ? '<p>' + sub + '</p>' : '') + (extra || '') + '</div>' + inner + '</section>'; }
function hostCard(h) { return '<a class="hostc" href="#/f/' + h.key + '" style="--hc:' + h.hc + ';--hbg:' + h.bg + '">' + crest(h.key, h.hc) + '<h3>' + esc(h.name) + '</h3><p>' + esc(h.tag) + ' ' + esc(h.desc.split('. ')[0]) + '.</p></a>'; }
function homeView() {
  var v = el('div'), dayN = Math.floor(Date.now() / 864e5), base = dayN % 280, hero = makeProfile(2); hero = Object.assign({}, hero, { cls: 'captain', rank: 'Shield-Captain', host: 'emperors-chosen', weapon: 'Guardian Spear', wk: 'spear', helm: 1, scene: 'palace', name: 'Hero', seed: 77 });
  var nowTs = Date.now(), liked = Object.keys(mem.likes).length;
  v.innerHTML = '<section class="hero"><svg class="hero-art reel playing" viewBox="' + (innerWidth < 720 ? '620 0 480 760' : '0 0 1200 760') + '" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A Custodian guardian in the Imperial Palace (illustration)">' + scene('palace', 1200, 760, 99, perfDens) + '<g transform="translate(610 24) scale(1.2)">' + figure(hero, { amb: '#f0d089' }) + '</g></svg>' +
    '<dl class="hero-panel"><dt>ARCHIVE RECORD</dt><dd>' + impDate(nowTs) + '</dd><dt>CONVENTIONAL DATE</dt><dd>' + plainDate(nowTs) + '</dd><dt>STATUS</dt><dd>Vigil unbroken</dd></dl>' +
    '<div class="hero-in"><h1>ADEPTUS<span>CUSTODES</span></h1><div class="rule"></div><h2>THE EMPEROR\'S PERSONAL GUARD</h2><p class="cr">TEN THOUSAND GUARDIANS. ONE SACRED DUTY. THE EMPEROR ETERNAL.</p><div class="cta"><a class="btn solid" href="#/archive">ENTER THE ARCHIVE</a><a class="btn" href="#/personnel">EXPLORE PERSONNEL</a><a class="btn" href="#/formations">VIEW SHIELD HOSTS</a></div></div></section>' +
    '<div class="intel"><div class="intel-in"><div><b id="iPers">300+</b><span>personnel profiles generated</span></div><div><b>' + HOSTS.length + '</b><span>Shield Hosts</span></div><div><b>' + DREADS.length + '</b><span>Dreadnought types</span></div><div><b>' + liked + '</b><span>records you liked</span></div><div><b>' + mem.myposts.length + '</b><span>local posts</span></div></div></div>';
  var f = [base, base + 1, base + 2, base + 3, base + 4].map(function (n) { return getProfile(n); });
  v.insertAdjacentHTML('beforeend', sec('FEATURED GUARDIANS', 'Five dossiers from today\'s rotation.', '<div class="feat">' + card(f[0], 0, 'c-feature') + card(f[1], 0, 'c-tall') + card(f[2], 0, 'c-std') + card(f[3], 0, 'c-std') + card(f[4], 0, 'c-wide') + '</div>', '<a class="btn sm" href="#/personnel">ALL PERSONNEL</a>'));
  var s = el('div'); s.innerHTML = sec('RECENT IMPERIAL RECORDS', 'The latest entries from the activity archive.', '<div id="homePosts"></div>', '<a class="btn sm" href="#/archive">OPEN ARCHIVE</a>'); v.appendChild(s.firstChild); var hp = $('#homePosts', v), pf = postsFeed({ limit: 3, noUser: true }); hp.appendChild(pf); bindPosts(pf);
  v.insertAdjacentHTML('beforeend', sec('SHIELD HOST SHOWCASE', 'Six Hosts, six traditions.', '<div class="hosts">' + HOSTS.map(hostCard).join('') + '</div>'));
  v.insertAdjacentHTML('beforeend', sec('DREADNOUGHT REGISTRY', 'The interred, and the machines that carry them.', '<div class="dgrid">' + DREADS.map(dreadCard).join('') + '</div>', '<a class="btn sm" href="#/dreadnoughts">REGISTRY</a>'));
  var sl = []; for (var i = 0; i < 12; i++) sl.push(makeStory(i)); v.insertAdjacentHTML('beforeend', sec('STORIES', 'Short records from the Legion. Tap to open.', '<div class="srow" id="hs">' + sl.map(storyThumb).join('') + '</div>', '<a class="btn sm" href="#/stories">ALL STORIES</a>'));
  v.addEventListener('click', function (e) { var b = e.target.closest('[data-story]'); if (b) openStories(sl, +b.dataset.story); });
  var arch = el('section', 'sec'); arch.innerHTML = '<div class="sec-h"><h2>INFINITE PERSONNEL ARCHIVE</h2><p>Keep scrolling. The archive does not end.</p></div>'; arch.appendChild(personnelFeed({ filters: false })); v.appendChild(arch);
  watchLazy(v); return v;
}
function dreadCard(d) { return '<a class="dcard" href="#/d/' + d.key + '"><div class="pw">' + dreadSVG(d.key, 'vault', d.key.length * 11) + '</div><div class="tx"><h3>' + esc(d.name) + '</h3><p class="muted" style="font-size:.88rem">' + esc(d.desc) + '</p></div></a>'; }
function personnelView(q) {
  var v = el('div', 'page'); var named = '<div class="named"><div><small>NAMED CHARACTER · NOT A GENERATED RECORD</small><h3>Constantin Valdor</h3><p>The first Captain-General of the Adeptus Custodes, remembered for his service at the Emperor\'s side in the Horus Heresy era.</p></div><div><small>NAMED CHARACTER · NOT A GENERATED RECORD</small><h3>Trajann Valoris</h3><p>A Captain-General of the Adeptus Custodes in the 41st Millennium and a leading figure of the Legion.</p></div></div>';
  v.innerHTML = '<h1>PERSONNEL</h1><p class="lead">An endless list of fictional guardians. Filter by Shield Host, rank or armour. Generated classifications are this project\'s own and are not an official rank structure.</p>' + named;
  var params = {}; (q || '').split('&').forEach(function (x) { var a = x.split('='); if (a[0]) params[a[0]] = decodeURIComponent(a[1] || ''); });
  v.appendChild(personnelFeed({ filters: true, host: params.host, rank: params.rank, armour: params.armour })); return v;
}
function formationsView() {
  var v = el('div', 'page'); v.innerHTML = '<h1>SHIELD HOSTS</h1><p class="lead">Short archive summaries for six Hosts. They are written for this fan archive and are not official text; check the Warhammer Community for canon.</p><div class="hlist">' + HOSTS.map(function (h) { return '<a class="hrow" href="#/f/' + h.key + '" style="border-left:3px solid ' + h.hc + '">' + crest(h.key, h.hc) + '<div><b style="color:' + h.hc + '">' + esc(h.name) + '</b><p>' + esc(h.tag) + '</p></div></a>'; }).join('') + '</div>'; return v;
}
function formationDetail(key) {
  var h = HOST_BY[key]; if (!h) return notFound(); var v = el('div', 'page'), lead = getProfile(HOSTS.indexOf(h) * 7 + 3); lead = Object.assign({}, lead, { host: key, scene: ['vault', 'palace', 'palace', 'battle', 'planet', 'palace'][HOSTS.indexOf(h)] });
  var mem2 = []; for (var n = 0; mem2.length < 12 && n < 400; n++) { var p = getProfile(n); if (p.host === key) mem2.push(p); }
  v.innerHTML = '<a class="btn sm ghost" href="#/formations">‹ ALL HOSTS</a><div class="hostbig" style="--hc:' + h.hc + ';margin-top:16px"><div class="pw" style="--hbg:' + h.bg + '">' + plateSVG(lead, 'wide', { nocache: true }) + '</div><div class="tx"><div style="width:76px">' + crest(key, h.hc) + '</div><h1>' + esc(h.name) + '</h1><p style="margin-top:8px">' + esc(h.desc) + '</p><dl class="kv"><dt>Doctrine</dt><dd style="white-space:normal">' + esc(h.doctrine) + '</dd><dt>Equipment</dt><dd style="white-space:normal">' + h.equip.map(esc).join(', ') + '</dd><dt>Colour</dt><dd>' + h.hc + ' / ' + h.bg + '</dd></dl><div class="cta"><a class="btn sm solid" href="#/personnel?host=' + key + '">BROWSE ALL MEMBERS</a></div></div></div>' +
    '<div class="sec-h"><h2>ASSOCIATED PERSONNEL</h2></div><div class="pgrid" id="fm">' + mem2.map(function (p, i) { return card(p, i + 2, i % 5 === 0 ? 'c-tall' : 'c-std'); }).join('') + '</div><div class="sec-h" style="margin-top:36px"><h2>RELATED RECORDS</h2></div><div id="fr"></div>';
  var pf = el('div', 'posts'), c = 0, i = 0; while (c < 2 && i < 400) { var po = makePost(i++); if (po.p.host === key) { pf.insertAdjacentHTML('beforeend', postHTML(po, false)); c++; } } bindPosts(pf); $('#fr', v).appendChild(pf); watchLazy(v); return v;
}
function armouryView() {
  var v = el('div', 'page'); v.innerHTML = '<h1>ARMOURY</h1><p class="lead">Nine armour patterns, drawn in the browser as illustration. Select a pattern to browse the guardians who wear it.</p><div class="agrid">' + CLS_KEYS.filter(function (k) { return k !== 'dreadpilot'; }).map(function (k) {
    var p = Object.assign({}, makeProfile(11), { cls: k, host: 'solar-watch', weapon: CLASSES[k].weapons[0], wk: wkOf(CLASSES[k].weapons[0]), armour: CLASSES[k].armour[0], helm: k === 'guard' ? 0 : 1, scene: 'vault', seed: 400 + k.length * 31, n: 700000 + k.length });
    return '<a class="acard" href="#/personnel?armour=' + encodeURIComponent(CLASSES[k].armour[0]) + '"><div class="pw" style="aspect-ratio:3/4">' + plateSVG(p, 'three') + '</div><div class="tx"><b>' + esc(CLS_LABEL[k]) + '</b><p>' + esc(CLS_DESC[k]) + '</p></div></a>';
  }).join('') + '</div><div class="sec-h" style="margin-top:40px"><h2>WEAPON REGISTRY</h2><p>Illustrated sheets. Descriptions are brief fan-archive summaries.</p></div><div class="wgrid">' + WEAPONS.map(function (w) { return '<div class="wcard"><div class="pw">' + weaponShow(w.fam) + '</div><div class="tx"><b>' + esc(w.n) + '</b><p>' + esc(w.d) + '</p></div></div>'; }).join('') + '</div>'; return v;
}
function dreadnoughtsView() {
  var v = el('div', 'page'); v.innerHTML = '<h1>DREADNOUGHT REGISTRY</h1><p class="lead">Three types of interred war machine, with sample registry entries below.</p><div class="dgrid">' + DREADS.map(dreadCard).join('') + '</div><div class="sec-h" style="margin-top:36px"><h2>MACHINE RECORDS</h2></div><div class="hlist">' + DREAD_NAMES.map(function (nm, i) { var d = DREADS[i % 3]; var pi = machinePilot(i); return '<a class="hrow" href="#/d/' + d.key + '"><div style="width:64px;height:64px" class="pw">' + dreadSVG(d.key, 'vault', i + 3) + '</div><div><b>' + esc(nm) + '</b><p>' + esc(d.short) + ' · pilot ' + esc(pi.name) + '</p></div></a>'; }).join('') + '</div>'; return v;
}
function machinePilot(i) { var n = 0, c = 0; for (n = 0; n < 600; n++) { var p = getProfile(n); if (p.cls === 'dreadpilot') { if (c === i % 8) return p; c++; } } return getProfile(0); }
function dreadDetail(key) {
  var d = DREAD_BY[key]; if (!d) return notFound(); var v = el('div', 'page'), units = []; DREAD_NAMES.forEach(function (nm, i) { if (DREADS[i % 3].key === key) units.push({ nm: nm, i: i }); });
  v.innerHTML = '<a class="btn sm ghost" href="#/dreadnoughts">‹ REGISTRY</a><div class="hostbig" style="margin-top:16px;--hc:var(--gold2)"><div class="pw" style="min-height:460px">' + dreadSVG(key, 'battle', 21) + '</div><div class="tx"><h1>' + esc(d.name) + '</h1><p style="margin-top:8px">' + esc(d.desc) + '</p><dl class="kv"><dt>Type</dt><dd>' + esc(d.name) + '</dd><dt>Armament</dt><dd style="white-space:normal">' + esc(d.weap) + '</dd><dt>Armour</dt><dd style="white-space:normal">Auramite plating, hydraulic joints, ornamented sarcophagus</dd><dt>Formation</dt><dd>Dread Host</dd></dl></div></div><div class="sec-h"><h2>REGISTERED MACHINES</h2></div><div class="hlist">' + units.map(function (u) { var p = machinePilot(u.i); return '<div class="hrow"><div class="pw" style="width:64px;height:64px">' + dreadSVG(key, 'vault', u.i + 3) + '</div><div><b>' + esc(u.nm) + '</b><p>Pilot: <a href="#/p/' + esc(p.id) + '" style="color:var(--gold)">' + esc(p.name) + '</a></p><p>Service: ' + (300 + u.i * 211) + ' years</p></div></div>'; }).join('') + '</div><div class="sec-h" style="margin-top:30px"><h2>PLATES</h2></div><div class="gal"><div class="pw" style="aspect-ratio:3/4">' + dreadSVG(key, 'palace', 4) + '</div><div class="pw" style="aspect-ratio:3/4">' + dreadSVG(key, 'starship', 5) + '</div><div class="pw" style="aspect-ratio:3/4">' + dreadSVG(key, 'planet', 6) + '</div><div class="pw" style="aspect-ratio:3/4">' + dreadSVG(key, 'vault', 7) + '</div></div>';
  return v;
}
function storiesView() {
  var v = el('div', 'page'), list = []; for (var i = 0; i < 40; i++) list.push(makeStory(i)); v.innerHTML = '<h1>STORIES</h1><p class="lead">Forty short records across eight categories. Each lasts six seconds; tap the sides to move, hold to pause.</p><div class="sgrid">' + list.map(storyThumb).join('') + '</div>';
  v.addEventListener('click', function (e) { var b = e.target.closest('[data-story]'); if (b) openStories(list, +b.dataset.story); }); watchLazy(v); return v;
}
function archiveView() {
  var v = el('div', 'page'); v.innerHTML = '<h1>ARCHIVE</h1><p class="lead">Imperial activity records. Likes, comments and bookmarks are saved in this browser only.</p>'; v.appendChild(postsFeed({})); return v;
}
function profileView(id) {
  var n = nOfId(id); if (n < 0) return notFound('No personnel record has this ID.'); var p = getProfile(n); return dossier(p);
}
function dossier(p) {
  var v = el('div', 'page'), H = HOST_BY[p.host], isMe = p.kind === 'me', gal = '';
  var cover = p.coverImg ? '<img class="ph" alt="" src="' + p.coverImg + '">' : '<div class="pw" style="height:100%" data-lazy="1" data-n="' + p.n + '" data-view="widefull" ' + (isMe ? 'data-me="1"' : '') + '></div>';
  if (!p.coverImg) cover = '<div class="pw" style="height:100%">' + plateSVG(p, 'widefull', { nocache: true }) + '</div>';
  var port = p.img ? '<div class="pw pport" style="--hc:' + H.hc + '"><img class="ph" alt="" src="' + p.img + '"></div>' : '<div class="pw pport" style="--hc:' + H.hc + '">' + plateSVG(p, 'three', { nocache: true }) + '</div>';
  var reelK = isMe ? 0 : p.n % 500;
  var figs = [['full', 'Full-body portrait'], ['bust', 'Upper-body portrait'], ['helm', 'Helmet close-up'], ['detail', 'Armour detail'], ['detail', 'Rear armour detail', true], ['wide', 'Environmental portrait']];
  gal = figs.map(function (f) { return '<figure class="pw ' + (f[0] === 'wide' ? 'w' : '') + '" style="position:relative;' + (f[0] === 'wide' ? 'aspect-ratio:2/1' : '') + '" data-lb="' + f[0] + (f[2] ? 'r' : '') + '">' + plateSVG(p, f[0], { rear: !!f[2] }) + '<figcaption>' + f[1] + '</figcaption></figure>'; }).join('');
  gal += '<figure class="pw" style="position:relative"><div class="pw" style="position:absolute;inset:0;background:radial-gradient(circle,#2a2012,#0a0806)">' + weaponShow(p.wk === 'gun' ? 'gun' : p.wk) + '</div><figcaption>Weapon showcase — ' + esc(p.weapon) + '</figcaption></figure>';
  gal += '<figure class="pw" style="position:relative;aspect-ratio:3/4"><div style="position:absolute;inset:0">' + sceneSVG('battle', p.seed) + '</div><figcaption>Battlefield record</figcaption></figure>';
  var rel = ''; if (!isMe) { for (var i = 1; i <= 4; i++) rel += card(getProfile(p.n + i * 13 + 1), i, 'c-std'); }
  var missions = p.missions.map(function (m) { return '<li><b>' + esc(m.op) + '</b> at ' + esc(m.place) + '. ' + esc(m.result) + '<br><span class="mono muted">' + m.imp + ' · ' + m.date + '</span></li>'; }).join('') || '<li class="muted">No missions logged.</li>';
  v.innerHTML = '<a class="btn sm ghost" id="back">‹ BACK</a><div class="pcover" style="margin-top:14px">' + cover + '</div><div class="phead" style="--hc:' + H.hc + '">' + port + '<div class="pinfo"><span class="tag">' + (isMe ? 'LOCAL RECORD · SAVED IN THIS BROWSER' : 'CLASSIFIED PERSONNEL DOSSIER') + '</span><h1 style="margin-top:8px">' + esc(p.name) + '</h1><div class="rk">' + esc(p.rank) + '</div><dl class="kv"><dt>Profile ID</dt><dd>' + esc(p.id) + '</dd><dt>Shield Host</dt><dd><a href="#/f/' + p.host + '" style="color:' + H.hc + '">' + esc(H.name) + '</a></dd><dt>Formation</dt><dd>' + esc(p.formation) + '</dd><dt>Designation</dt><dd>' + esc(p.rank) + '</dd><dt>Archive entry</dt><dd>' + impDate(p.ts) + ' (' + plainDate(p.ts) + ')</dd></dl><div class="cta" style="margin-top:14px">' + (isMe ? '<a class="btn sm solid" href="#/me">EDIT PROFILE</a>' : '<button class="btn sm solid" data-reel="' + reelK + '">PLAY MOTION RECORD</button><a class="btn sm" href="#/personnel?host=' + p.host + '">SAME HOST</a>') + '</div></div></div>' +
    '<div class="pgrid2"><div><div class="blk"><h2>BIOGRAPHY</h2><p>' + esc(p.bio) + '</p></div><div class="blk"><h2>MISSION HISTORY</h2><ul>' + missions + '</ul></div><div class="blk"><h2>SERVICE RECORD</h2><dl class="kv"><dt>Origin</dt><dd style="white-space:normal">' + esc(p.origin) + '</dd><dt>Service</dt><dd>' + (p.years ? p.years + ' standard years' : '—') + '</dd><dt>Height</dt><dd>' + esc(p.height) + '</dd></dl></div></div><div><div class="blk"><h2>ARMOUR CONFIGURATION</h2><dl class="kv"><dt>Pattern</dt><dd style="white-space:normal">' + esc(p.armour) + '</dd><dt>Class</dt><dd>' + esc(CLS_LABEL[p.cls]) + '</dd><dt>Finish</dt><dd style="white-space:normal">Polished auramite, engraved aquila, crimson gem</dd></dl></div><div class="blk"><h2>WEAPON REGISTRY</h2><dl class="kv"><dt>Primary</dt><dd style="white-space:normal">' + esc(p.weapon) + '</dd></dl></div>' + (rel ? '<div class="blk"><h2>RELATED PERSONNEL</h2><div class="rel">' + rel + '</div></div>' : '') + '</div></div><div class="blk"><h2>PROFILE MEDIA</h2><div class="gal">' + gal + '</div></div>' + (isMe ? '<div class="blk"><h2>YOUR POSTS</h2><div id="myp"></div></div>' : '');
  $('#back', v).onclick = function () { if (history.length > 1) history.back(); else location.hash = '#/personnel'; };
  v.addEventListener('click', function (e) { var rb = e.target.closest('[data-reel]'); if (rb) { openReel(+rb.dataset.reel); return; } var fg = e.target.closest('[data-lb]'); if (fg) { $('#lbIn').innerHTML = fg.innerHTML.replace(/<figcaption>.*<\/figcaption>/, '').replace('class="plate"', 'class="plate" style="width:100%;height:100%"'); openOverlay($('#lb')); } });
  if (isMe) { var mp = $('#myp', v), pf = el('div', 'posts'); mem.myposts.forEach(function (u) { pf.insertAdjacentHTML('beforeend', postHTML(userPostObj(u), true)); }); if (!mem.myposts.length) pf.innerHTML = '<p class="muted">No posts yet.</p>'; mp.appendChild(pf); bindPosts(pf); }
  watchLazy(v); return v;
}
function notFound(msg) { var v = el('div', 'page'); v.innerHTML = '<h1>RECORD NOT FOUND</h1><p class="lead">' + esc(msg || 'This page does not exist in the archive.') + '</p><a class="btn" href="#/">RETURN TO COMMAND</a>'; return v; }

function readImage(file, max) {
  return new Promise(function (res, rej) { var fr = new FileReader(); fr.onerror = rej; fr.onload = function () { var im = new Image(); im.onerror = rej; im.onload = function () { var s = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', 0.82)); }; im.src = fr.result; }; fr.readAsDataURL(file); });
}
function meView() {
  var v = el('div', 'page'), m = Object.assign({}, mem.me || {}), draft = Object.assign({ name: '', bio: '', rank: 'Custodian Guard', host: 'solar-watch', weapon: 'Guardian Spear', cover: 'palace', portrait: 0 }, m);
  var opt = function (list, val) { return list.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === val ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join(''); };
  v.innerHTML = '<h1>MY PROFILE</h1><div class="note">Saved locally in this browser (IndexedDB). It is not synchronised to any server or other device, and there is no login. Use Settings → Export to move it.</div><div class="two"><div><div class="field"><label for="mName">DISPLAY NAME</label><input id="mName" maxlength="40" value="' + esc(draft.name) + '"></div><div class="field"><label>PORTRAIT</label><div class="swatches" id="mPort"></div><input type="file" id="mImg" accept="image/*" aria-label="Upload profile image"></div><div class="field"><label>COVER</label><div class="swatches" id="mCov">' + SCENES.map(function (s) { return '<button type="button" data-c="' + s + '" class="' + (draft.cover === s ? 'on' : '') + '" aria-label="' + SCENE_LABEL[s] + '"><div class="pw" style="width:100%;height:100%">' + sceneSVG(s, 5) + '</div></button>'; }).join('') + '</div><input type="file" id="mCovImg" accept="image/*" aria-label="Upload cover image"></div><div class="field"><label for="mBio">BIOGRAPHY</label><textarea id="mBio" maxlength="600">' + esc(draft.bio) + '</textarea></div></div><div><div class="field"><label for="mHost">FORMATION (SHIELD HOST)</label><select id="mHost">' + opt(HOSTS.map(function (h) { return [h.key, h.name]; }), draft.host) + '</select></div><div class="field"><label for="mRank">RANK</label><select id="mRank">' + opt(RANKS.map(function (r) { return [r, r]; }), draft.rank) + '</select></div><div class="field"><label for="mWeap">WEAPON</label><select id="mWeap">' + opt(WEAPONS.map(function (w) { return [w.n, w.n]; }), draft.weapon) + '</select></div><div class="cta" style="margin-top:6px"><button class="btn solid" id="mSave">SAVE PROFILE</button><a class="btn" href="#/p/me">VIEW MY PROFILE</a></div><div class="blk" style="margin-top:28px"><h2>CREATE A POST</h2><div class="field"><textarea id="pText" maxlength="500" aria-label="Post text" placeholder="Write a record for the archive…"></textarea></div><div class="field"><input type="file" id="pImg" accept="image/*" aria-label="Attach an image"></div><button class="btn sm solid" id="pGo">PUBLISH POST</button></div></div></div>';
  function drawPort() { var h = ''; for (var i = 0; i < 8; i++) { var t = Object.assign(meProfile(), { seed: hashStr('ME' + i + 'x'), helm: i % 3, cls: RANK_CLS[$('#mRank', v) ? $('#mRank', v).value : draft.rank] || 'guard', img: null }); h += '<button type="button" data-p="' + i + '" class="' + ((draft.portrait || 0) === i && !draft.img ? 'on' : '') + '" aria-label="Portrait ' + (i + 1) + '"><div class="pw" style="width:100%;height:100%">' + plateSVG(t, 'helm', { nocache: true }) + '</div></button>'; } if (draft.img) h = '<button type="button" class="on" aria-label="Uploaded portrait"><img alt="" src="' + draft.img + '" style="width:100%;height:100%;object-fit:cover"></button>' + h; $('#mPort', v).innerHTML = h; }
  drawPort();
  $('#mPort', v).onclick = function (e) { var b = e.target.closest('[data-p]'); if (!b) return; draft.portrait = +b.dataset.p; draft.img = null; drawPort(); };
  $('#mCov', v).onclick = function (e) { var b = e.target.closest('[data-c]'); if (!b) return; draft.cover = b.dataset.c; draft.coverImg = null; $$('#mCov button', v).forEach(function (x) { x.classList.toggle('on', x === b); }); };
  $('#mRank', v).onchange = drawPort;
  $('#mImg', v).onchange = function () { var f = this.files[0]; if (f) readImage(f, 600).then(function (d) { draft.img = d; drawPort(); }, function () { toast('That image could not be read.'); }); };
  $('#mCovImg', v).onchange = function () { var f = this.files[0]; if (f) readImage(f, 1400).then(function (d) { draft.coverImg = d; toast('Cover image ready. Save to keep it.'); }, function () { toast('That image could not be read.'); }); };
  $('#mSave', v).onclick = function () { draft.name = $('#mName', v).value.trim() || 'Unnamed Guardian'; draft.bio = $('#mBio', v).value.trim(); draft.host = $('#mHost', v).value; draft.rank = $('#mRank', v).value; draft.weapon = $('#mWeap', v).value; draft.ts = draft.ts || Date.now(); kvSet('me', draft); mem.me = draft; toast('Profile saved in this browser'); };
  var pimg = null; $('#pImg', v).onchange = function () { var f = this.files[0]; if (f) readImage(f, 1200).then(function (d) { pimg = d; toast('Image attached'); }, function () { toast('That image could not be read.'); }); };
  $('#pGo', v).onclick = function () { var t = $('#pText', v).value.trim(); if (!t && !pimg) { toast('Write something or attach an image first.'); return; } if (!mem.me) { mem.me = Object.assign(draft, { name: $('#mName', v).value.trim() || 'Unnamed Guardian', ts: Date.now() }); kvSet('me', mem.me); } mem.myposts.unshift({ id: 'mine:' + Date.now(), text: t, img: pimg, ts: Date.now() }); kvSet('myposts', mem.myposts); $('#pText', v).value = ''; pimg = null; $('#pImg', v).value = ''; toast('Post published to your local archive'); };
  return v;
}

/* ================= router ================= */
var keep = { '': 1, personnel: 1, archive: 1 }, viewCache = {}, scrollMap = {}, curKey = null;
function route() {
  closeAll(); $('#nav').classList.remove('open'); $('#bMenu').setAttribute('aria-expanded', 'false');
  var h = location.hash.replace(/^#\/?/, ''), qs = '', qi = h.indexOf('?'); if (qi > -1) { qs = h.slice(qi + 1); h = h.slice(0, qi); }
  var parts = h.split('/'), r = parts[0], arg = parts.slice(1).join('/'), key = h + '?' + qs;
  if (curKey != null) scrollMap[curKey] = window.scrollY;
  var v = viewCache[key];
  if (!v) {
    if (r === '') v = homeView(); else if (r === 'personnel') v = personnelView(qs); else if (r === 'formations') v = formationsView(); else if (r === 'f') v = formationDetail(arg);
    else if (r === 'armoury') v = armouryView(); else if (r === 'dreadnoughts') v = dreadnoughtsView(); else if (r === 'd') v = dreadDetail(arg); else if (r === 'stories') v = storiesView();
    else if (r === 'archive') v = archiveView(); else if (r === 'me') v = meView(); else if (r === 'p' && arg === 'me') v = dossier(meProfile()); else if (r === 'p') v = profileView(arg); else v = notFound();
    if (keep[r] !== undefined && !(r === 'archive' && mem.myposts.length < 0)) viewCache[key] = v;
  }
  if (r === 'archive' || r === 'p') { if (r === 'archive' && v.dataset.up !== String(mem.myposts.length + '|' + Object.keys(mem.likes).length)) { delete viewCache[key]; v = archiveView(); viewCache[key] = v; v.dataset.up = String(mem.myposts.length + '|' + Object.keys(mem.likes).length); } }
  var main = $('#main'); main.replaceChildren(v); curKey = key; window.scrollTo(0, scrollMap[key] || 0); watchLazy(v);
  $$('#nav a').forEach(function (a) { a.classList.toggle('on', a.dataset.r === r || (r === 'f' && a.dataset.r === 'formations') || (r === 'd' && a.dataset.r === 'dreadnoughts') || (r === 'p' && a.dataset.r === 'personnel')); });
  $$('.tools a[data-r]').forEach(function (a) { a.classList.toggle('on', r === 'me'); });
  var t = { '': 'COMMAND', personnel: 'Personnel', formations: 'Shield Hosts', armoury: 'Armoury', dreadnoughts: 'Dreadnoughts', stories: 'Stories', archive: 'Archive', me: 'My Profile', f: 'Shield Host', d: 'Dreadnought', p: 'Dossier' }; document.title = (t[r] || 'Record') + ' — ADEPTUS CUSTODES';
}

/* ================= settings, export / import ================= */
function bindSettings() {
  $('#bSet').onclick = function () { $('#oPerf').checked = settings.perf; $('#oRm').checked = settings.rm; $('#oTheme').value = settings.theme; openOverlay($('#sSet')); };
  $('#oPerf').onchange = function () { settings.perf = this.checked; saveSettings(); applySettings(); rerenderLazy(); };
  $('#oRm').onchange = function () { settings.rm = this.checked; saveSettings(); applySettings(); };
  $('#oTheme').onchange = function () { settings.theme = this.value; saveSettings(); applySettings(); };
  $('#bExp').onclick = function () { var data = { app: 'adeptus-custodes', version: 1, me: mem.me, myposts: mem.myposts, likes: mem.likes, bm: mem.bm, comments: mem.comments, settings: settings }, b = new Blob([JSON.stringify(data)], { type: 'application/json' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'adeptus-custodes-local-data.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000); toast('Exported local data'); };
  $('#bImp').onclick = function () { $('#fImp').click(); };
  $('#fImp').onchange = function () { var f = this.files[0]; if (!f) return; var fr = new FileReader(); fr.onload = function () { try { var d = JSON.parse(fr.result); if (d.app !== 'adeptus-custodes') throw 0; ['me', 'myposts', 'likes', 'bm', 'comments'].forEach(function (k) { if (d[k] != null) kvSet(k, d[k]); }); if (d.settings) { settings = Object.assign(settings, d.settings); saveSettings(); applySettings(); } toast('Import complete'); viewCache = {}; route(); } catch (e) { toast('That file is not a valid export.'); } }; fr.readAsText(f); this.value = ''; };
  $('#bReset').onclick = function () { if (!confirm('Erase your profile, posts, likes, bookmarks and comments from this browser?')) return; ['me', 'myposts', 'likes', 'bm', 'comments'].forEach(function (k) { kvSet(k, k === 'myposts' ? [] : k === 'me' ? null : {}); }); viewCache = {}; toast('Local data erased'); route(); };
}
function rerenderLazy() { svgCache.clear(); $$('[data-lazy][data-on="1"]').forEach(function (n) { fillPlate(n); }); }

/* ================= boot ================= */
function bindGlobal() {
  document.addEventListener('click', function (e) {
    var c = e.target.closest('[data-close]'); if (c) { var o = c.closest('.sheet,.ov'); if (o) { closeOverlay(o); if (o.id === 'story') stopStory(); if (o.id === 'reel') stopReel(); } return; }
    if (e.target.classList && (e.target.classList.contains('sheet'))) { closeOverlay(e.target); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && openOv.length) { var o = openOv[openOv.length - 1]; closeOverlay(o); if (o.id === 'story') stopStory(); if (o.id === 'reel') stopReel(); }
    if ($('#story').classList.contains('open')) { if (e.key === 'ArrowRight') { stState.i++; showStory(); } if (e.key === 'ArrowLeft') { stState.i = Math.max(0, stState.i - 1); showStory(); } }
  });
  $('#bMenu').onclick = function () { var n = $('#nav'), o = n.classList.toggle('open'); this.setAttribute('aria-expanded', String(o)); };
  window.addEventListener('hashchange', route);
}
function boot() {
  applySettings(); bindGlobal(); bindSearch(); bindSettings(); bindComments(); bindStory(); bindReel();
  var go = function () { route(); fetch('assets/manifest.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (m) { if (m && m.custodians && m.custodians.length) { manifest = m; rerenderLazy(); } }).catch(function () { }); };
  dbOpen().then(function (d) {
    idb = d; var ready = idb ? dbAll('kv') : Promise.resolve([]);
    ready.then(function (rows) {
      rows.forEach(function (r) { mem[r.k] = r.v; });
      if (!idb) ['me', 'myposts', 'likes', 'bm', 'comments', 'count'].forEach(function (k) { try { var x = localStorage.getItem('ac.kv.' + k); if (x != null) mem[k] = JSON.parse(x); } catch (e) { } });
      mem.myposts = mem.myposts || []; mem.likes = mem.likes || {}; mem.bm = mem.bm || {}; mem.comments = mem.comments || {};
      prepared = 0; go();
    });
  });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
