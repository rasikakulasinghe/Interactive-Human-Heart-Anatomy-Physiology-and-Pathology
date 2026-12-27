// The cardiac cycle section: diagram, loop, controls, sounds, notes and questions.
// Numbers come from model.js, wording from content.js, and the beat from clock.js.
{
const $ = i => document.getElementById(i), K = window.CycleClock, M = window.CycleModel, Sound = window.CycleSound, PRE = window.CYCLE_PRESETS;
const PHASES = window.CYCLE_PHASES, SRC = window.CYCLE_SOURCES, LEVELS = window.CYCLE_LEVELS, CTL = window.CYCLE_CONTROLS, TOPICS = window.CYCLE_TOPICS, QUIZ = window.CYCLE_QUIZ;
// numbered from the start of systole
const FAMILY = { sys: ['Systole', ['contraction', 'rapid', 'reduced']], dia: ['Diastole', ['relaxation', 'filling', 'diastasis', 'atrial']] }, ORDER = [...FAMILY.sys[1], ...FAMILY.dia[1]], fam = k => FAMILY.sys[1].includes(k) ? 'sys' : 'dia', EVENTS = window.CYCLE_EVENTS;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const LEVEL_KEY = 'heart-cycle-depth', NEUTRAL = { preload: 1, afterload: 1, contractility: 1, relaxation: 1 };
let level = 'basic'; try { const v = localStorage.getItem(LEVEL_KEY); if (LEVELS.some(l => l[0] === v)) level = v; } catch { /* storage blocked: start with the essentials */ }
const TRACES = { volume: ['Volume', 1, 1, 1], flow: ['Valve flow', 0, 1, 1], dpdt: ['dP/dt', 0, 0, 1], valves: ['Valve bars', 1, 1, 1] };
let show = {}, zoom = false, areas = false, age = 'adult', side = 'left', rate = PRE.adult.rate, controls = { ...NEUTRAL }, breath = 'out', extra = { s3: false, s4: false }, changed = null, sounds = [], quiz = null, booted = false;
const defaults = () => { const i = LEVELS.findIndex(l => l[0] === level) + 1; for (const k in TRACES) show[k] = !!TRACES[k][i]; };
defaults();

const cap = s => s[0].toUpperCase() + s.slice(1), fx = (v, d = 0) => Number(v).toFixed(d).replace('-', '−'), S = () => K.heart[side], N = () => K.names[side];
const ART = () => side === 'left' ? 'Aorta' : 'Pulmonary artery', SHORT = () => side === 'left' ? ['LV', 'LA', 'Aorta'] : ['RV', 'RA', 'PA'];
const small = () => K.heart.preset.bsa && K.heart.preset.bsa < .5; // babies need a decimal place for ml
const cite = list => `<p class="src">Sources: ${list.map(k => `<a href="#src-${k}" data-src="${k}">${Object.keys(SRC).indexOf(k) + 1}</a>`).join(', ')}</p>`, review = '<p class="check">Needs expert review.</p>';

// ---------- page
$('cycle').innerHTML = `
  <h2>The cardiac cycle</h2>
  <p>One heartbeat, seen in the 3D heart, on a Wiggers diagram and as a pressure-volume loop, all in step. Change the heart and watch what follows.</p>
  <div class="seg" role="group" aria-label="Depth of explanation" id="cdepth">${LEVELS.map(l => `<button data-level="${l[0]}">${l[1]}<small>${l[2]}</small></button>`).join('')}</div>
  <div class="cplayer" role="group" aria-label="Playback">
    <div class="crow"><button id="cplay" class="main">Play</button><p id="cnow"></p><button id="csound" aria-pressed="false" title="Computer-generated heart sounds">Sound off</button></div>
    <div class="cstep"><button id="cprev" aria-label="Previous phase">‹ <span>Previous phase</span></button><input id="ctime" type="range" min="0" max="799" value="0" aria-label="Move through one beat"><button id="cgo" aria-label="Next phase">Next <span>phase</span> ›</button></div>
  </div>
  <div class="crow cset">
    <label>Age<select id="cage">${['adult', 'child', 'infant', 'newborn'].map(k => `<option value="${k}">${PRE[k].name}: ${PRE[k].about.toLowerCase()}, ${PRE[k].rate} per minute</option>`).join('')}</select></label>
    <label>Side<select id="cside"><option value="left">Left heart</option><option value="right">Right heart</option></select></label>
    <label>Speed<select id="cspeed"><option value="1">Real time</option><option value=".5">Half</option><option value=".25">Quarter</option><option value=".1">One tenth</option></select></label>
  </div>

  <div class="crow chead"><h3 id="cw-h">Wiggers diagram</h3><button id="cheart">Hide 3D heart</button></div>
  <div class="chips" role="group" aria-label="Curves to show" id="ctraces"></div>
  <svg id="cwig" class="cchart" role="img" aria-labelledby="cw-h" aria-describedby="cw-d"></svg>
  <p id="cw-d" class="vh"></p>
  <div id="cphase" class="card"></div>
  <h3>Phases</h3>
  <div id="csteps"></div>
  <h3>Values at the line</h3>
  <dl id="cread" aria-label="Values at the line"></dl>
  <div id="cbar"></div>

  <div class="cpair">
    <div><h3 id="cl-h">Pressure-volume loop</h3>
      <svg id="cloop" class="cchart" role="img" aria-labelledby="cl-h" aria-describedby="cl-d"></svg><p id="cl-d" class="vh"></p>
      <p class="small" id="clnote"></p></div>
    <div><h3>Change the heart</h3>
      <div id="cctl">${['rate', 'preload', 'afterload', 'contractility', 'relaxation'].map(k => `<label for="c-${k}">${CTL[k].name} <output id="c-${k}-v"></output></label><input id="c-${k}" data-c="${k}" type="range">`).join('')}</div>
      <div class="crow"><span id="cbl">Breathing</span><div class="seg" role="group" aria-labelledby="cbl" id="cbreath"><button data-b="out">Out</button><button data-b="in">In</button></div><button id="creset">Reset</button></div></div>
  </div>
  <div id="cwhy" class="card" aria-live="polite"></div>
  <table id="cnum"></table>

  <h3>Heart sounds</h3>
  <p>The sounds are computer-generated, not recorded, and start switched off. Use the Sound button at the top. Real time or half speed is best for hearing the split in S2.</p>
  <div class="chips" role="group" aria-label="Extra heart sounds"><button data-x="s3" aria-pressed="false">Add S3</button><button data-x="s4" aria-pressed="false">Add S4</button></div>
  <p id="csplit"></p>

  <h3>Notes</h3>
  <div id="ctopics"></div>
  <h3>Test yourself</h3>
  <div id="cquiz"></div>
  <details><summary>Where the values come from</summary><div id="cbasis"></div></details>
  <details id="csrc"><summary>Sources</summary><ol>${Object.entries(SRC).map(([k, s]) => `<li id="src-${k}" tabindex="-1">${s.u ? `<a href="${s.u}">${s.t}</a>` : s.t}.</li>`).join('')}</ol><p>Chapters are given because page numbers were not visible in the copies searched.</p></details>
  <details><summary>Limits of this model</summary><ul>${window.CYCLE_LIMITS.map(t => `<li>${t}</li>`).join('')}</ul></details>
  <p class="card"><b>For education only.</b> Not for clinical decisions. The text and values have not yet been reviewed by an independent expert.</p>`;

// ---------- Wiggers diagram
const HEAD = 18, CALL = { avClose: [-10, -42], slOpen: [-10, -34], peak: [0, 26, -22], slClose: [12, -34], avOpen: [14, -42], edv: [0, 16], esv: [10, -28], fill: [10, -28], restP: [0, -44], restV: [0, 18] }; // where each label sits from its point
const pen = document.createElement('canvas').getContext('2d'), wordWidth = t => { pen.font = '700 14px "Alegreya Sans",sans-serif'; return pen.measureText(t).width; };
const LEFT = 42, RIGHT = 10; let W = 600, plot = null;
const nice = (top, n) => { const raw = top / n, p = 10 ** Math.floor(Math.log10(raw)), s = [1, 2, 2.5, 5, 10].find(m => m * p >= raw) * p, out = []; for (let v = 0; v <= top + 1e-9; v += s) out.push(v); return out; };
function dpdt(b) { const c = b.curves, n = c.pv.length, raw = c.pv.map((_, i) => (c.pv[(i + 1) % n] - c.pv[(i - 1 + n) % n]) / .004); return raw.map((_, i) => (raw[(i - 1 + n) % n] + raw[i] + raw[(i + 1) % n]) / 3); }

function wiggers() {
  const el = $('cwig'), h = K.heart, b = S(), c = b.curves, e = b.events, m = b.m, rr = h.rr, [V, A, P] = SHORT(); W = el.clientWidth || W; const X = t => LEFT + t / rr * (W - LEFT - RIGHT), wide = W > 560, tight = !wide || innerHeight < 850 + 100 * (show.flow + show.dpdt); // tight: shorter curves, so that the diagram and the text below it fit the screen
  const tabs = HEAD + 3, tabH = wide ? 32 : 20, pill = tabs + tabH + 6; let y = pill + 24, s = '', under = '', tr = '', dots = ''; // tr: the curves, drawn faded and again at full strength for the current phase
  const small74 = tight ? 48 : 74;
  const title = (t, at) => `<text x="${LEFT + 4}" y="${at}" class="ttl">${t}</text>`;
  const line = (f, lo, hi, y0, y1, cls) => { let d = ''; const n = c.t.length; for (let i = 0; i <= n; i += 2) { const j = Math.min(i, n - 1); d += (i ? 'L' : 'M') + X(i >= n ? rr : c.t[j]).toFixed(1) + ',' + (y1 - (Math.max(lo, Math.min(hi, f(j))) - lo) / (hi - lo) * (y1 - y0)).toFixed(1); } tr += `<path d="${d}" class="${cls}"/>`; return ''; };
  const axis = (ticks, lo, hi, y0, y1, unit) => ticks.map(v => { const q = y1 - (v - lo) / (hi - lo) * (y1 - y0); return `<line class="grid" x1="${LEFT}" x2="${W - RIGHT}" y1="${q}" y2="${q}"/><text x="${LEFT - 5}" y="${q + 4}" text-anchor="end" class="tick">${fx(v, v && Math.abs(v) < 1 ? 1 : v % 1 ? 1 : 0)}</text>`; }).join('') + `<text x="${LEFT - 5}" y="${y0 - 5}" text-anchor="end" class="tick">${unit}</text>`;

  s += title('ECG', y + 10) + line(i => M.ecg(h, c.t[i]), -.25, 1.05, y, y + (tight ? 34 : 48), 'ecg'); y += tight ? 38 : 58;
  sounds = Sound.list(h, extra); { let d = ''; for (let t = 0; t <= rr; t += 1) d += (t ? 'L' : 'M') + X(t).toFixed(1) + ',' + (y + (tight ? 16 : 25) - Sound.trace(sounds, rr, t) * (tight ? 11 : 15)).toFixed(1); tr += `<path d="${d}" class="ecg thin"/>`; }
  { const near = {}; const S1 = sounds.filter(q => /1/.test(q[0])), S2 = sounds.filter(q => /2/.test(q[0])); s += title('Sounds', y + 6); const lab = (t, at) => `<text x="${X(at)}" y="${y + (tight ? 38 : 50)}" text-anchor="middle" class="tick">${t}</text>`; s += level === 'basic' ? lab('S1', S1[0][1]) + lab('S2', S2[0][1]) : lab('M1 T1', (S1[0][1] + S1[1][1]) / 2 + 6) + lab('A2 P2', (S2[0][1] + S2[1][1]) / 2 + 6); for (const q of sounds) if (/[34]/.test(q[0])) s += lab(q[0], q[1]); } y += tight ? 56 : 78;

  // pressures
  const hp = tight ? 140 : zoom ? 170 : 200, top = zoom ? (side === 'left' ? 25 : 12) : Math.max(...c.part, ...c.pv) * 1.08, pt = nice(top, 5), hi = Math.max(top, pt.at(-1)), y0 = y, y1 = y + hp, Y = v => y1 - Math.max(0, Math.min(1, v / hi)) * hp;
  s += axis(pt, 0, hi, y0, y1, 'mmHg');
  if (areas && side === 'left') { // demand under the ventricle in systole, supply between the curves in diastole
    let d1 = '', d2 = '', back = '', on = false; c.t.forEach((t, i) => { const sys = t >= e.avClose && t <= e.slClose; if (sys) d1 += (d1 ? 'L' : `M${X(t)},${y1}L`) + X(t).toFixed(1) + ',' + Y(c.pv[i]).toFixed(1); });
    const strip = (from, to) => { let a = '', z = ''; c.t.forEach((t, i) => { if (t < from || t > to) return; a += (a ? 'L' : 'M') + X(t).toFixed(1) + ',' + Y(c.part[i]).toFixed(1); z = 'L' + X(t).toFixed(1) + ',' + Y(Math.min(c.part[i], c.pv[i])).toFixed(1) + z; }); return a + z + 'Z'; };
    under += `<path class="demand" d="${d1}L${X(e.slClose)},${y1}Z"/><path class="supply" d="${strip(0, e.avClose)}"/><path class="supply" d="${strip(e.slClose, rr)}"/>`;
    s += `<text x="${X((e.avClose + e.slClose) / 2)}" y="${y1 - 40}" text-anchor="middle" class="on">Demand</text><text x="${X((e.slClose + rr) / 2 + 30)}" y="${(Y(m.dia) + y1) / 2}" text-anchor="middle" class="on">Supply</text>`;
  }
  s += line(i => c.part[i], 0, hi, y0, y1, 'art') + line(i => c.pv[i], 0, hi, y0, y1, 'vent') + line(i => c.pa[i], 0, hi, y0, y1, 'atr');
  if (zoom) { for (const [n, q, up] of [['a', m.a, 1], ['c', m.c, 1], ['x', m.x, 0], ['v', m.v, 1], ['y', m.y, 0]]) if (q[1] % rr > 0) s += `<text x="${X(q[1] % rr)}" y="${Y(q[0]) + (up ? -7 : 16)}" text-anchor="middle" class="atr wave">${n}</text>`; s += title(`<tspan class="atr">${A}</tspan> and <tspan class="vent">${V}</tspan>, low pressures only`, y0 + 12); }
  else { const ta = e.slClose + (rr - e.slClose) * .42, tv = e.slClose + (rr - e.slClose) * .55; s += `<text x="${Math.min(X(ta), W - RIGHT - wordWidth(ART()))}" y="${Y(M.at(b, 'part', ta)) - 8}" class="art">${ART()}</text><text x="${X(e.slOpen + 14)}" y="${y1 - hp * .3}" class="vent">${wide ? cap(N().V) : V}</text><text x="${X(e.avClose + 20)}" y="${Y(m.v[0]) - 6}" class="atr">${wide ? cap(N().A) : A}</text>`; }
  const inP = v => v <= hi; y = y1 + (tight ? 20 : 30); let volY = null;

  if (show.volume) { const z = b.size, lo = 0, hv = Math.max(...c.v) * z * 1.08, t = nice(hv, 3); s += axis(t, lo, hv, y, y + small74, 'ml') + `<text x="${W - RIGHT - 4}" y="${y + small74 - 4}" text-anchor="end" class="ttl"><tspan class="volu">${V} volume</tspan></text>` + line(i => c.v[i] * z, lo, hv, y, y + small74, 'volu'); { const q = y + small74; volY = v => q - v * z / hv * small74; } y += small74 + (tight ? 20 : 30); }
  if (show.flow) {
    const z = b.size, hf = Math.max(...c.qout, ...c.qin) * z * 1.08, t = nice(hf, 3); s += axis(t, 0, hf, y, y + small74, 'ml/s') + line(i => c.qout[i] * z, 0, hf, y, y + small74, 'art') + line(i => c.qin[i] * z, 0, hf, y, y + small74, 'atr');
    const Q = v => y + small74 - v * z / hf * small74; s += `<text x="${X((e.slOpen + e.slClose) / 2)}" y="${y + small74 - 6}" text-anchor="middle" class="art">${cap(N().SL)}</text>`; { const at = m.e[1] % rr; s += `<text x="${X(at)}" y="${Q(m.e[0]) - 5}" text-anchor="${at < rr * .1 ? "start" : "middle"}" class="atr">${m.single ? "E and A" : "E"}</text>`; } if (!m.single) s += `<text x="${X(m.aw[1])}" y="${Q(m.aw[0]) - 5}" text-anchor="middle" class="atr">A</text>`; s += `<text x="${X(Math.min(rr, e.avOpen + 10))}" y="${y + small74 - 6}" class="atr">${wide ? cap(N().AV) : ''}</text>`; y += small74 + (tight ? 20 : 30);
  }
  if (show.dpdt) { const d = dpdt(b), k = Math.max(...d.map(Math.abs)) * 1.08; s += axis([0], -k, k, y, y + small74, '') + title(`<tspan class="vent">${V} dP/dt</tspan>`, y + 6) + line(i => d[i], -k, k, y, y + small74, 'vent thin') + `<text x="${X(m.dpmaxAt) + 8}" y="${y + 12}" class="tick">max ${fx(m.dpmax)} mmHg/s</text><text x="${X(m.dpminAt) + 8}" y="${y + small74}" class="tick">min ${fx(m.dpmin)}</text>`; y += small74 + 22; }
  if (show.valves) for (const [n, kind, cls] of [[cap(N().AV), 'av', 'atr'], [cap(N().SL), 'sl', 'art']]) {
    const spans = kind === 'av' ? [[0, e.avClose], [e.avOpen, rr]] : [[e.slOpen, Math.min(rr, e.slClose)]]; if (kind === 'av' && e.avOpen > rr) spans[0][0] = e.avOpen - rr, spans.pop();
    s += `<line class="shut" x1="${LEFT}" x2="${W - RIGHT}" y1="${y + 7}" y2="${y + 7}"/>` + spans.filter(q => q[1] > q[0]).map(q => `<rect class="open ${cls}" x="${X(q[0])}" y="${y}" width="${X(q[1]) - X(q[0])}" height="14" rx="2"/>${X(q[1]) - X(q[0]) > 78 ? `<text x="${X(q[0]) + 5}" y="${y + 11.5}" class="in">${n} open</text>` : ''}`).join(''); y += 20;
  }
  y += 6; const gap = rr > 500 ? 200 : 100; for (let t = 0; t <= rr; t += gap) s += `<text x="${X(t)}" y="${y + 10}" text-anchor="${t ? 'middle' : 'start'}" class="tick">${t}${t + gap > rr ? ' ms' : ''}</text>`;
  // phase bands behind everything, with the phases named above them
  let bands = '', head = ''; const spans = {}, strips = { sys: [], dia: [] };
  K.list.forEach(p => { const k = p[0], f = fam(k); for (const o of [0, -rr]) {
    const a = Math.max(0, p[1] + o), z = Math.min(rr, p[2] + o); if (z - a < 1) continue; const x = X(a), w = X(z) - x, words = PHASES[k].name.split(' '), room = w - 6, mid = x + w / 2, q = tabs + tabH / 2 + 4.5; (spans[k] ||= []).push([x, w]); strips[f].push([a, z]);
    bands += `<rect class="band ${f}${ORDER.indexOf(k) % 2 ? ' alt' : ''}" data-ph="${k}" x="${x}" y="${tabs}" width="${w}" height="${y - 4 - tabs}"/>`; head += `<rect class="tab ${f}" data-ph="${k}" x="${x + .75}" y="${tabs}" width="${Math.max(1, w - 1.5)}" height="${tabH}" rx="3"/>`;
    const label = (t, at) => `<text x="${mid}" y="${at}" text-anchor="middle" class="name" data-ph="${k}">${t}</text>`;
    if (wide && words.length > 1 && words.every(t => wordWidth(t) < room)) head += label(words[0], q - 7) + label(words[1], q + 7); else if (wordWidth(PHASES[k].name) < room) head += label(PHASES[k].name, q); else if (w > 11) head += label(ORDER.indexOf(k) + 1, q);
  } });
  for (const f in strips) { const runs = strips[f].sort((a, z) => a[0] - z[0]).reduce((l, q) => { const e = l.at(-1); if (e && q[0] - e[1] < 3) e[1] = q[1]; else l.push([...q]); return l; }, []); for (const [a, z] of runs) { const w = X(z) - X(a); head += `<rect class="fam ${f}" x="${X(a) + .75}" y="0" width="${Math.max(1, w - 1.5)}" height="${HEAD}" rx="3"/>` + (wordWidth(FAMILY[f][0]) < w - 6 ? `<text x="${X(a) + w / 2}" y="${HEAD - 5}" text-anchor="middle" class="famname">${FAMILY[f][0]}</text>` : ''); } }
  // moments that can be marked: [x, y], or nothing if that curve is not in view
  const press = (t, v) => inP(v) ? [X(t % rr), Y(v), y0, y1] : null, vol = (t, v) => volY ? [X(t % rr), volY(v), volY(0) - small74, volY(0)] : null, pvAt = t => M.at(b, 'pv', t % rr), vAt = t => M.at(b, 'v', t % rr), top2 = K.list.find(p => p[0] === 'rapid'), idle = K.list.find(p => p[0] === 'diastasis'), z = b.size, rest = idle && (idle[1] + idle[2]) / 2;
  const spots = { avClose: press(e.avClose, pvAt(e.avClose)), slOpen: press(e.slOpen, pvAt(e.slOpen)), peak: top2 && press(top2[2], pvAt(top2[2])), slClose: press(e.slClose, M.at(b, 'part', e.slClose)), avOpen: press(e.avOpen, pvAt(e.avOpen)), edv: vol(e.avClose, vAt(e.avClose)), esv: vol(e.slClose, vAt(e.slClose)), fill: vol(e.avOpen, vAt(e.avOpen)), restP: idle && press(rest, pvAt(rest)), restV: idle && vol(rest, vAt(rest)) };
  const value = { fill: `${fx(m.esv, small() ? 1 : 0)} ml`, peak: `${fx(m.vsys)} mmHg`, edv: `${fx(m.edv, small() ? 1 : 0)} ml`, esv: `${fx(m.esv, small() ? 1 : 0)} ml` };
  for (const k in spots) if (spots[k] && !/^rest|fill/.test(k)) dots += `<circle class="mark" cx="${spots[k][0]}" cy="${spots[k][1]}" r="3.2"/>`;
  el.setAttribute('height', y + 16); el.innerHTML = `<clipPath id="cclip"></clipPath>` + bands + head + under + s + `<g class="faded">${tr}</g><g clip-path="url(#cclip)">${tr}</g>` + dots + `<line id="ccur" y1="${tabs + tabH}" y2="${y - 4}"/><g id="cpill"></g><g id="ccalls"></g>`; plot = { X, rr, el, wide, spans, spots, value, pill, y, now: '' };
  $('cw-d').textContent = `One beat of the ${side} heart lasting ${fx(rr)} ms. ${side === 'left' ? 'Aortic' : 'Pulmonary artery'} pressure ${fx(m.sys)}/${fx(m.dia)} mmHg. ${cap(N().V)} volume falls from ${fx(m.edv, 1)} to ${fx(m.esv, 1)} ml. Systole lasts ${fx(m.systole)} ms and diastole ${fx(m.diastole)} ms. The box below describes each phase in words.`;
}
// The current phase: its part of every curve at full strength, its name, and labels for what happens in it.
// At faster speeds the labels would only flicker, so they wait until the beat is paused or slowed.
function mark(k) {
  const named = !K.playing || K.speed <= .25, id = k + named; if (!plot || plot.now === id) return; plot.now = id; const f = fam(k), rows = plot.spans[k] || [], main = rows.reduce((a, q) => !a || q[1] > a[1] ? q : a, null);
  $('cclip').innerHTML = rows.map(q => `<rect x="${q[0]}" y="0" width="${q[1]}" height="${plot.y}"/>`).join('');
  for (const r of plot.el.querySelectorAll('[data-ph]')) r.classList.toggle('now', r.dataset.ph === k);
  if (main) { const t = PHASES[k].name, w = wordWidth(t) + 18, mid = main[0] + main[1] / 2, x = Math.max(LEFT, Math.min(W - RIGHT - w, mid - w / 2)); $('cpill').innerHTML = `<path class="tip ${f}" d="M${mid - 5},${plot.pill}h10l-5,-6z"/><rect class="pill ${f}" x="${x}" y="${plot.pill}" width="${w}" height="19" rx="4"/><text x="${x + w / 2}" y="${plot.pill + 14}" text-anchor="middle" class="name now">${t}</text>`; } else $('cpill').innerHTML = '';
  const g = $('ccalls'); g.innerHTML = ''; if (!named) return;
  const H = 21, placed = []; let out = '';
  for (const [spot, words] of EVENTS[k]) {
    const at = plot.spots[spot]; if (!at) continue; const t = (plot.wide ? cap(K.fill(words, side)) : cap(K.fill(words, side)).replace(' valve', '').replace(' pressure', '')) + (plot.value[spot] ? ', ' + plot.value[spot] : ''), w = wordWidth(t) + 14, [dx, dy, from] = CALL[spot]; let x = Math.max(LEFT + 2, Math.min(W - RIGHT - w, at[0] + (from ?? (dx < 0 ? dx - w : dx > 0 ? dx : -w / 2)))), y = Math.max(at[2] - 12, Math.min(at[3] - H, at[1] + dy));
    for (const q of placed) if (x < q[0] + q[2] + 4 && x + w + 4 > q[0] && y < q[1] + H + 3 && y + H + 3 > q[1]) y = q[1] + (y < q[1] ? -H - 4 : H + 4);
    placed.push([x, y, w]); out += `<line class="lead" x1="${at[0]}" y1="${at[1]}" x2="${Math.max(x + 4, Math.min(x + w - 4, at[0]))}" y2="${Math.max(y, Math.min(y + H, at[1]))}"/><rect class="call" x="${x}" y="${y}" width="${w}" height="${H}" rx="4"/><text x="${x + 7}" y="${y + 15}" class="calltext">${t}</text><circle class="mark on" cx="${at[0]}" cy="${at[1]}" r="5"/>`;
  }
  g.innerHTML = out;
}
const chips = () => { $('ctraces').innerHTML = Object.entries(TRACES).map(([k, t]) => `<button data-t="${k}" aria-pressed="${show[k]}">${t[0]}</button>`).join('') + `<button data-t="zoom" aria-pressed="${zoom}">Low pressures</button>` + (level !== 'basic' && side === 'left' ? `<button data-t="areas" aria-pressed="${areas}">Supply and demand</button>` : ''); };
$('ctraces').onclick = e => { const k = e.target.dataset.t; if (!k) return; if (k === 'zoom') { zoom = !zoom; if (zoom) areas = false; } else if (k === 'areas') { areas = !areas; if (areas) zoom = false; } else show[k] = !show[k]; chips(); $('ctraces').querySelector(`[data-t=${k}]`).focus(); wiggers(); tick(); };
const drag = e => { const r = plot.el.getBoundingClientRect(), t = (e.clientX - r.left - LEFT) / (r.width - LEFT - RIGHT) * plot.rr; if (K.playing) K.play(false); K.seek(Math.max(0, Math.min(plot.rr - 1, t))); };
$('cwig').onpointerdown = e => { if (e.pointerType === 'mouse') $('cwig').setPointerCapture(e.pointerId); drag(e); }; $('cwig').onpointermove = e => { if (e.buttons) drag(e); };

function bar() {
  const m = S().m, rr = K.heart.rr, p = m.systole / rr * 100;
  $('cbar').innerHTML = `<div class="split" role="img" aria-label="Systole ${fx(m.systole)} ms, diastole ${fx(m.diastole)} ms"><span style="width:${p}%">Systole ${fx(m.systole)} ms</span><span>Diastole ${fx(m.diastole)} ms</span></div><p class="small">Systole takes ${fx(p)}% of the beat at ${K.heart.rate} per minute.</p>`;
}

// ---------- pressure-volume loop
let loop = null;
function pv() {
  const el = $('cloop'), b = S(), n = K.normal[side], m = b.m, w = el.clientWidth || 340, hgt = Math.min(340, Math.max(260, w * .8)), z = b.size, [V] = SHORT(), L = 42, B = 34;
  const vmax = Math.max(Math.max(...b.curves.v) * z, n.m.edv) * 1.18, pmax = Math.max(m.vsys, n.m.vsys) * 1.18, X = v => L + v / vmax * (w - L - 10), Y = p => hgt - B - Math.max(0, p) / pmax * (hgt - B - 22);
  const path = q => 'M' + q.curves.v.filter((_, i) => i % 2 === 0).map((v, i) => X(v * z).toFixed(1) + ',' + Y(q.curves.pv[i * 2]).toFixed(1)).join('L') + 'Z';
  let s = nice(pmax, 5).map(v => `<line class="grid" x1="${L}" x2="${w - 10}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L - 5}" y="${Y(v) + 4}" text-anchor="end" class="tick">${fx(v, v % 1 ? 1 : 0)}</text>`).join('') + nice(vmax, 5).map(v => `<text x="${X(v)}" y="${hgt - B + 16}" text-anchor="middle" class="tick">${fx(v, v % 1 ? 1 : 0)}</text>`).join('') + `<text x="${L - 5}" y="12" text-anchor="end" class="tick">mmHg</text><text x="${w - 10}" y="${hgt - 3}" text-anchor="end" class="tick">${V} volume, ml</text>`;
  const altered = Object.keys(NEUTRAL).some(k => controls[k] !== 1) || rate !== PRE[age].rate || breath === 'in';
  if (altered) s += `<path class="ghost" d="${path(n)}"/>`;
  if (level !== 'basic') { // end-systolic and end-diastolic relationships
    const p = b.p, far = Math.min(vmax, m.v0 + pmax / m.ees), pass = v => p.pA * (Math.exp(p.pB * (v / z - p.v0)) - 1); let d = ''; for (let v = m.v0; v <= vmax; v += vmax / 60) { if (pass(v) > pmax) break; d += (d ? 'L' : 'M') + X(v).toFixed(1) + ',' + Y(pass(v)).toFixed(1); }
    s += `<line class="espvr" x1="${X(m.v0)}" y1="${Y(0)}" x2="${X(far)}" y2="${Y((far - m.v0) * m.ees)}"/><path class="edpvr" d="${d}"/><text x="${Math.max(L + 2, X(far) - 8)}" y="${Y((far - m.v0) * m.ees) + 12}" text-anchor="end" class="tick on">ESPVR</text><text x="${w - 12}" y="${Y(pass(vmax * .97)) - 8}" text-anchor="end" class="tick on">EDPVR</text>`;
    if (level === 'specialist') s += `<line class="ea" x1="${X(m.edv)}" y1="${Y(0)}" x2="${X(m.esv)}" y2="${Y(m.esp)}"/><text x="${X(m.esv + m.sv * .62)}" y="${Y(m.esp * .38) - 6}" class="tick on">Ea</text>`;
  }
  s += `<path class="loop" d="${path(b)}"/>`; const e = b.events, pt = t => [X(M.at(b, 'v', t) * z), Y(M.at(b, 'pv', t))];
  const lab = side === 'left' ? ['Mitral shuts', 'Aortic opens', 'Aortic shuts', 'Mitral opens'] : ['Tricuspid shuts', 'Pulmonary opens', 'Pulmonary shuts', 'Tricuspid opens']; const near = pt(e.avClose)[1] - pt(e.slOpen)[1] < 18; [e.avClose, e.slOpen, e.slClose, e.avOpen].forEach((t, i) => { const q = pt(t); s += `<circle class="mark" cx="${q[0]}" cy="${q[1]}" r="4"/>${w > 330 ? `<text x="${q[0] + (i < 2 ? -8 : 9)}" y="${q[1] + [near ? 14 : -8, near ? -6 : 4, 4, -9][i]}" text-anchor="${i < 2 ? 'end' : 'start'}" class="tick on">${lab[i]}</text>` : ''}`; });
  el.setAttribute('height', hgt); el.innerHTML = s + '<circle id="cdot" r="7"/>'; loop = { X, Y, z };
  $('clnote').textContent = altered ? `Dashed: the normal ${PRE[age].name.toLowerCase()} loop for comparison.` : 'Move a control to compare the new loop with the normal one.';
  $('cl-d').textContent = `The loop runs from ${fx(m.edv, 1)} ml at the end of filling to ${fx(m.esv, 1)} ml at the end of ejection, a stroke volume of ${fx(m.sv, 1)} ml, with a peak pressure of ${fx(m.vsys)} mmHg.`;
}

// ---------- numbers
function numbers() {
  const ml = small() ? 1 : 0, p = K.heart, q = K.normal, a = p[side].m, n = q[side].m, L = v => LEVELS.findIndex(l => l[0] === v), left = side === 'left', J = 1.33322e-1;
  const ea = m => m.single ? 'joined' : fx(m.ea, 2) + (m.fused ? ', partly joined' : ''), rows = [
    ['basic', 'Heart rate, per minute', q.rate, p.rate], ['basic', 'End-diastolic volume, ml', fx(n.edv, ml), fx(a.edv, ml)], ['basic', 'End-systolic volume, ml', fx(n.esv, ml), fx(a.esv, ml)], ['basic', 'Stroke volume, ml', fx(n.sv, ml), fx(a.sv, ml)],
    ['basic', 'Ejection fraction, %', fx(n.ef), fx(a.ef)], ['basic', 'Cardiac output, l/min', fx(n.co, small() ? 2 : 1), fx(a.co, small() ? 2 : 1)], ['basic', `${left ? 'Aortic' : 'Pulmonary artery'} pressure, mmHg`, `${fx(n.sys)}/${fx(n.dia)}`, `${fx(a.sys)}/${fx(a.dia)}`],
    ['clinical', `Mean ${side} atrial pressure, mmHg`, fx(n.atrial, 1), fx(a.atrial, 1)], ['clinical', 'End-diastolic pressure, mmHg', fx(n.edp, 1), fx(a.edp, 1)], ['clinical', 'E/A ratio', ea(n), ea(a)], ['clinical', 'Filling from atrial contraction, %', n.single ? 'joined' : fx(n.atrialShare), a.single ? 'joined' : fx(a.atrialShare)],
    ['clinical', 'Isovolumetric relaxation time, ms', fx(n.ivr), fx(a.ivr)], ['clinical', 'Gap from A2 to P2, ms', fx(q.split), fx(p.split)],
    ['specialist', 'Corrected IVRT, ms (IVRT ÷ √RR)', fx(n.ivr / Math.sqrt(q.rr / 1000)), fx(a.ivr / Math.sqrt(p.rr / 1000))], ['specialist', 'Isovolumetric contraction time, ms', fx(n.ivc), fx(a.ivc)], ['specialist', 'Ejection time, ms', fx(n.et), fx(a.et)], ['specialist', 'Myocardial performance index', fx(n.mpi, 2), fx(a.mpi, 2)],
    ['specialist', 'dP/dt max, mmHg/s', fx(n.dpmax), fx(a.dpmax)], ['specialist', 'dP/dt min, mmHg/s', fx(n.dpmin), fx(a.dpmin)], ['specialist', 'Ventricular elastance, mmHg/ml', fx(n.ees, 2), fx(a.ees, 2)], ['specialist', 'Arterial elastance (Ea), mmHg/ml', fx(n.ea2, 2), fx(a.ea2, 2)], ['specialist', 'Ventricular ÷ arterial elastance', fx(n.ees / n.ea2, 1), fx(a.ees / a.ea2, 1)],
    ['specialist', 'Stroke work, mJ', fx(n.work * J), fx(a.work * J)], ...(left ? [['specialist', 'DPTI/SPTI', fx(n.ratio, 2), fx(a.ratio, 2)]] : [])];
  $('cnum').innerHTML = `<caption>${PRE[age].name}, ${side} heart. Values worked out by the model.</caption><thead><tr><th scope="col">Measure</th><th scope="col">Normal</th><th scope="col">Now</th></tr></thead><tbody>` + rows.filter(r => L(r[0]) <= L(level)).map(r => `<tr class="${String(r[2]) === String(r[3]) ? '' : 'moved'}"><th scope="row">${r[1]}</th><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('') + '</tbody>';
}

// ---------- controls
const RANGE = { preload: [60, 160], afterload: [60, 160], contractility: [50, 160], relaxation: [50, 140] };
function sliders() {
  const r = $('c-rate'); [r.min, r.max] = PRE[age].range; r.value = rate; $('c-rate-v').textContent = rate + ' per minute';
  for (const k in RANGE) { const i = $('c-' + k); [i.min, i.max] = RANGE[k]; i.step = 5; i.value = controls[k] * 100; $(`c-${k}-v`).textContent = controls[k] === 1 ? 'normal' : Math.round(controls[k] * 100) + '% of normal'; }
}
function why() {
  const el = $('cwhy'); let t = '';
  if (changed === 'breath') t = `<h4>${breath === 'in' ? 'Breathing in' : 'Breathing out'}</h4><p>${window.CYCLE_BREATH[breath]}</p>${cite(window.CYCLE_BREATH.src)}`;
  else if (changed) { const base = changed === 'rate' ? PRE[age].rate : 1, v = changed === 'rate' ? rate : controls[changed], c = CTL[changed]; t = v === base ? `<h4>${c.name}: normal</h4><p>Move the slider to see what changes.</p>` : `<h4>${v > base ? changed === 'relaxation' ? 'Faster relaxation' : 'Higher ' + c.name.toLowerCase() : changed === 'relaxation' ? 'Slower relaxation' : 'Lower ' + c.name.toLowerCase()}</h4><p>${K.fill(v > base ? c.up : c.down)}</p><p class="small">${c.note}</p>${cite(c.src)}`; }
  else t = '<h4>What changes if…</h4><p>Change one control at a time. The loop, the curves, the 3D heart and the table all follow, and this box explains why.</p>';
  if (el.innerHTML !== t) el.innerHTML = t;
}
$('cctl').oninput = e => { const k = e.target.dataset.c; if (!k) return; changed = k; if (k === 'rate') rate = +e.target.value; else controls[k] = +e.target.value / 100; later(); };
$('cbreath').onclick = e => { const b = e.target.dataset.b; if (b) { breath = b; changed = 'breath'; apply(); } };
$('creset').onclick = () => { controls = { ...NEUTRAL }; rate = PRE[age].rate; breath = 'out'; changed = null; apply(); };
$('cage').onchange = e => { age = e.target.value; controls = { ...NEUTRAL }; rate = PRE[age].rate; changed = null; apply(); };
$('cside').onchange = e => { side = e.target.value; if (side === 'right') areas = false; apply(); };
$('cspeed').onchange = e => { K.speed = +e.target.value; mark(K.phase()); };
$('cheart').onclick = () => { // small screens only: give the diagram the space of the 3D heart
  const y = $('cheart').getBoundingClientRect().top, off = document.body.classList.toggle('noheart'); $('cheart').textContent = off ? 'Show 3D heart' : 'Hide 3D heart'; scrollBy(0, $('cheart').getBoundingClientRect().top - y);
};
let waiting = 0; const later = () => { sliders(); if (!waiting) waiting = requestAnimationFrame(() => { waiting = 0; apply(); }); };
function apply() { K.set(PRE[age], { rate, side, controls, breath }); }

// ---------- phases, notes and depth
$('csteps').innerHTML = Object.entries(FAMILY).map(([f, [name, list]]) => `<div class="family ${f}"><h4>${name}</h4><ol>${list.map(k => `<li><button data-ph="${k}"><b>${ORDER.indexOf(k) + 1}</b> ${PHASES[k].name}</button></li>`).join('')}</ol></div>`).join('');
const jump = k => { const p = K.list.find(q => q[0] === k); K.play(false); if (p) K.seek((p[1] + p[2]) / 2); else phaseCard(k, true); };
$('csteps').onclick = e => { const b = e.target.closest('button'); if (b) jump(b.dataset.ph); };
const stepBy = d => { const have = ORDER.filter(k => K.list.some(p => p[0] === k)); jump(have[(have.indexOf(K.phase()) + d + have.length) % have.length]); };
$('cprev').onclick = () => stepBy(-1); $('cgo').onclick = () => stepBy(1);
let card = ''; const cardText = (k, lost) => { const p = PHASES[k], n = N(); return `<h4>${ORDER.indexOf(k) + 1}. ${p.name} <small class="${fam(k)}">${FAMILY[fam(k)][0]}</small></h4>${lost ? `<p><b>At these settings the phase has disappeared.</b>${k === 'diastasis' ? ' Early filling runs straight into atrial contraction.' : ''}</p>` : ''}<p class="valves"><span class="${p.valves[0]}">${cap(n.AV)} valve ${p.valves[0]}</span><span class="${p.valves[1]}">${cap(n.SL)} valve ${p.valves[1]}</span></p><p>${K.fill(p[level], side)}</p>${cite(p.src)}`; };
let sized = ''; function cardRoom() { // keep the box as tall as its longest text, so that the page below does not jump
  const el = $('cphase'), id = [level, side, el.clientWidth].join(); if (id === sized || !el.clientWidth) return; sized = id; el.style.minHeight = ''; let top = 0; for (const k of ORDER) { el.innerHTML = cardText(k); top = Math.max(top, el.offsetHeight); } el.style.minHeight = top + 'px'; card = '';
}
function phaseCard(k, lost) {
  const id = k + level + side + lost; if (id === card) return; card = id;
  for (const b of $('csteps').querySelectorAll('button')) { if (b.dataset.ph === k) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); }
  $('cphase').setAttribute('aria-live', K.playing ? 'off' : 'polite'); $('cphase').innerHTML = cardText(k, lost);
}
function depth() {
  for (const b of $('cdepth').children) b.setAttribute('aria-pressed', b.dataset.level === level);
  const open = new Set([...$('ctopics').querySelectorAll('details[open]')].map(d => d.dataset.id));
  $('ctopics').innerHTML = TOPICS.filter(t => t[level]).map(t => `<details data-id="${t.id}"${open.has(t.id) ? ' open' : ''}><summary>${t.title}</summary><ul>${t[level].map(p => `<li>${p}</li>`).join('')}</ul>${t.check ? review : ''}${cite(t.src)}</details>`).join('');
}
$('cdepth').onclick = e => { const b = e.target.closest('button'); if (!b) return; level = b.dataset.level; try { localStorage.setItem(LEVEL_KEY, level); } catch { /* applies until the page closes */ } defaults(); if (level === 'basic') areas = false; depth(); draw(); };
$('cycle').addEventListener('click', e => { const k = e.target.dataset?.src; if (!k) return; e.preventDefault(); $('csrc').open = true; const li = $('src-' + k); li.focus(); li.scrollIntoView({ block: 'center' }); });

// ---------- questions
function ask(i, right) {
  const q = QUIZ[i]; quiz = { i, right }; if (!q) { $('cquiz').innerHTML = `<p><b>${right} of ${QUIZ.length} right.</b></p><button class="main" id="cagain">Start again</button>`; $('cagain').onclick = () => ask(0, 0); $('cagain').focus({ preventScroll: true }); return; }
  $('cquiz').innerHTML = `<p class="small">Question ${i + 1} of ${QUIZ.length}</p><p><b>${q.q}</b></p><div class="opts">${q.o.map((o, j) => `<button data-o="${j}">${o}</button>`).join('')}</div><div aria-live="polite" id="cfb"></div>`;
  $('cquiz').querySelector('.opts').onclick = e => {
    const j = e.target.dataset.o; if (j == null || quiz.done) return; quiz.done = true; const ok = +j === q.a;
    for (const b of $('cquiz').querySelectorAll('[data-o]')) { b.disabled = true; if (+b.dataset.o === q.a) b.className = 'good'; else if (b === e.target) b.className = 'bad'; }
    $('cfb').innerHTML = `<p><b>${ok ? 'Correct.' : 'Not quite.'}</b> ${q.why}</p>${cite(q.src)}<div class="crow">${q.show ? '<button id="cshow">Show this moment</button>' : ''}<button class="main" id="cnext">${i + 1 < QUIZ.length ? 'Next question' : 'See result'}</button></div>`;
    if (q.show) $('cshow').onclick = () => { jump(q.show); $('cwig').scrollIntoView(); }; $('cnext').onclick = () => ask(i + 1, right + ok); $('cnext').focus({ preventScroll: true });
  };
}

// ---------- sound and playback
$('csound').onclick = async () => { const on = await Sound.turn(!Sound.on); $('csound').setAttribute('aria-pressed', on); $('csound').textContent = on ? 'Sound on' : 'Sound off'; };
document.querySelectorAll('#cycle [data-x]').forEach(b => b.onclick = () => { const k = b.dataset.x; extra[k] = !extra[k]; b.setAttribute('aria-pressed', extra[k]); wiggers(); tick(); });
$('cplay').onclick = () => K.play(!K.playing);
$('ctime').oninput = e => { const t = +e.target.value; if (K.playing) K.play(false); K.seek(t); };
// Sounds are booked a little ahead, so that their spacing stays exact even when the picture is slow to draw.
let booked = []; const AHEAD = 260;
function book() {
  if (!Sound.on || !K.playing) { booked = []; return; }
  const now = performance.now(), rr = K.heart.rr; booked = booked.filter(b => b[1] > now - 30);
  for (const [k, t] of sounds) { const wait = ((t - K.tm + rr) % rr) / K.speed; if (wait < AHEAD && !booked.some(b => b[0] === k && Math.abs(b[1] - now - wait) < rr / K.speed / 2)) { booked.push([k, now + wait]); Sound.play(k, wait / 1000); } }
}
function tick() {
  if (!plot || $('cycle').hidden) return; const b = S(), t = K.tm, z = b.size, ml = small() ? 1 : 0, at = k => M.at(b, k, t), x = plot.X(t), [V, A, P] = SHORT(), c = $('ccur'); c.setAttribute('x1', x); c.setAttribute('x2', x);
  const d = $('cdot'); d.setAttribute('cx', loop.X(at('v') * z)); d.setAttribute('cy', loop.Y(at('pv')));
  const k = K.phase(); $('ctime').value = t; $('ctime').setAttribute('aria-valuetext', `${fx(t)} ms, ${PHASES[k].name}`); $('cnow').innerHTML = `<b>${ORDER.indexOf(k) + 1}. ${PHASES[k].name}</b><span>${fx(t)} of ${fx(K.heart.rr)} ms</span>`; mark(k); phaseCard(k);
  $('cread').innerHTML = [[P, at('part'), 'mmHg', 'art', 0], [V, at('pv'), 'mmHg', 'vent', 0], [A, at('pa'), 'mmHg', 'atr', 1], [V + ' volume', at('v') * z, 'ml', 'volu', ml], [cap(N().AV) + ' flow', Math.max(0, at('qin') * z), 'ml/s', 'atr', 0], [cap(N().SL) + ' flow', Math.max(0, at('qout') * z), 'ml/s', 'art', 0]].map(([n, v, u, cls, dp]) => `<div class="${cls}"><dt>${n}</dt><dd>${fx(v, dp)} <small>${u}</small></dd></div>`).join('');
  book();
}
function draw() {
  $('ctime').max = Math.floor(K.heart.rr - 1); chips(); sliders(); wiggers(); bar(); pv(); numbers(); why(); cardRoom(); card = ''; tick(); $('cside').value = side; $('cage').value = age;
  for (const b of $('cbreath').children) b.setAttribute('aria-pressed', b.dataset.b === breath);
  $('csplit').innerHTML = `A2 to P2 is now <b>${fx(K.heart.split)} ms</b>. ${window.CYCLE_BREATH[breath]}`;
  $('cbasis').innerHTML = `<p><b>${PRE[age].name}</b> (${PRE[age].about.toLowerCase()}). The model was fitted to these values:</p><ul>${PRE[age].basis.map(([t, s]) => `<li>${t}. ${s ? `<a href="#src-${s}" data-src="${s}">Source ${Object.keys(SRC).indexOf(s) + 1}</a>` : '<b>Needs expert review.</b>'}</li>`).join('')}</ul><p>Values without a source here, such as end-diastolic pressure and dP/dt in babies, are what the model gives and need expert review.</p>`;
}
K.on(what => {
  if (what === 'play') { $('cplay').textContent = K.playing ? 'Pause' : 'Play'; if (!$('cycle').hidden) mark(K.phase()); return; }
  if ($('cycle').hidden) return; if (what === 'heart') draw(); else tick();
});
new MutationObserver(() => { // the section was opened or closed
  if ($('cycle').hidden) { if (Sound.on) $('csound').click(); return; }
  $('cspeed').value = 1; apply();
}).observe($('cycle'), { attributes: true, attributeFilter: ['hidden'] });
let lastW = 0; new ResizeObserver(() => { const w = $('cycle').clientWidth; if (!$('cycle').hidden && w !== lastW) { lastW = w; draw(); } }).observe($('cycle'));
document.addEventListener('visibilitychange', () => { booked = []; });
depth(); ask(0, 0);

// Without 3D graphics the section still works: it runs its own clock and opens on its own address.
if (!window.HEART) {
  const go = () => { const on = location.hash === '#cardiac-cycle'; document.body.classList.toggle('cycle', on); $('cycle').hidden = !on; K.play(on && !still); }; addEventListener('hashchange', go); go();
  let last = performance.now(); const run = now => { K.step(Math.min(250, now - last)); last = now; requestAnimationFrame(run); }; requestAnimationFrame(run);
} else if (!$('cycle').hidden) apply();
}
