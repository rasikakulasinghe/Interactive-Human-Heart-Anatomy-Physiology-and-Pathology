// Cardiac cycle model: every curve in the cardiac cycle section comes from here.
//
// Each side of the heart is one small lumped-parameter circuit:
//   filling source -> atrium -> atrioventricular valve -> ventricle -> semilunar valve -> artery -> tissues
// The chambers are time-varying elastances and the artery is a three-element Windkessel. It is a teaching model:
// it has no reflexes, and changing one side does not change the other. The presets and their sources are in presets.js.
//
// Volumes are worked out for a heart of adult size and then scaled, so one set of equations serves every age.
// Units: ml, mmHg and seconds inside; milliseconds in the results. Time 0 is the start of the P wave.
(function (root) {
'use strict';
const DT = 0.00025, BEATS = 10, STEP = 0.002; // integration step, beats run to reach a steady state, spacing of the stored curves

// Length of mechanical systole (first to second heart sound) against heart rate, as a fraction of its length at 75 per minute.
// Straight line through rest (70 per minute, 315 ms) and peak exercise (123 per minute, 236 ms) in Bombardini 2008.
const systole = rate => 315 - 1.478 * (rate - 70);
const systoleScale = (rate, own) => Math.max(systole(rate), 150) / Math.max(systole(own), 150);

// Rise and fall of contraction: a double Hill curve scaled to a peak of 1.
// relax changes the fall only: below 1 the ventricle relaxes more slowly and some tension lingers into early filling.
function activation(t, up, down, m1, m2, rr, relax) {
  if (t <= 0) return 0;
  const late = t > down ? down + (t - down) * relax : t;
  const e = (t / up) ** m1 / (1 + (t / up) ** m1), fall = 1 / (1 + (late / down) ** m2);
  return e * (fall + (1 - fall) * Math.max(0, 1 - relax) * .32 * Math.max(0, 1 - t / rr) * Math.exp(-Math.max(0, t - down) / (down * .35)));
}
function table(n, onset, up, down, m1, m2, rr, relax = 1) {
  const e = new Float64Array(n); let top = 0;
  for (let i = 0; i < n; i++) { let t = i * DT - onset; if (t < 0) t += rr; e[i] = activation(t, up, down, m1, m2, rr, relax); if (e[i] > top) top = e[i]; }
  for (let i = 0; i < n; i++) e[i] /= top;
  return e;
}

// One side of the heart. p: parameters from presets.js. Returns curves for the last beat.
function side(p, rate, own, pr) {
  const rr = 60 / rate, n = Math.round(rr / DT), k = systoleScale(rate, own), onset = pr + p.delay;
  const ev = table(n, onset, p.up * k, p.down * k, p.m1, p.m2, rr, p.relax), kA = p.aT * Math.sqrt(k), ea = table(n, (p.aO ?? .045) * kA, .07 * kA, .12 * kA, 1.9, 9, rr);
  let V = 110, A = 60, Q = 0, O = 0, C = p.start, av = true, sl = false, avIn = false;
  const every = Math.round(STEP / DT), out = { t: [], pv: [], pa: [], part: [], v: [], va: [], qin: [], qout: [] };
  const events = {}; let last = 0, Pv = 0, up = 0, down = 0, upAt = 0, downAt = 0, inflow = 0;
  for (let b = 0; b < BEATS; b++) for (let i = 0; i < n; i++) {
    const e = ev[i], rec = b === BEATS - 1, ms = i * DT * 1000;
    const passive = p.pA * (Math.exp(p.pB * (V - p.v0)) - 1);
    Pv = (e * p.ees * (V - p.v0) + (1 - e) * passive) * (1 - .0004 * Math.max(0, O));
    // the valve plane is pulled down as the ventricle empties (x descent) and bulges up as pressure rises (c wave)
    const load = av ? 0 : Math.min(1, Math.max(0, Pv / p.bulgeP)), room = A - p.va0 - p.pull * Math.max(0, 118 - V) + p.bulge * load;
    const Pa = ea[i] * p.eAtr * room + (1 - ea[i]) * p.aA * (Math.exp(p.aB * room) - 1);
    const Part = C + p.zc * O;
    // atrioventricular valve: it can only shut while contraction is building, not while the ventricle relaxes
    if (!av && !sl && Pa > Pv) { av = true; if (rec) events.avOpen = ms; }
    if (av) {
      Q += DT * (Pa - Pv - p.rAv * Q - p.bAv * Q * Math.abs(Q)) / p.lAv;
      if (Q < 0) { Q = 0; if (e > .02 && e > ev[i - 1] && Pv > Pa && i * DT > pr) { av = false; if (rec) events.avClose = ms; } }
    }
    // semilunar valve: closes on a brief backflow, which makes the incisura
    if (!sl && Pv > Part) { sl = true; if (av) { av = false; Q = 0; if (rec) events.avClose = ms; } if (rec) events.slOpen = ms; }
    if (sl) { O += DT * (Pv - Part - p.rSl * O - p.bSl * O * Math.abs(O)) / p.lSl; if (O < -p.close) { sl = false; O = 0; if (rec) events.slClose = ms; } }
    if (rec) {
      const d = (Pv - last) / DT; if (i) { if (d > up) { up = d; upAt = ms; } if (d < down) { down = d; downAt = ms; } }
      if (i % every === 0) { out.t.push(ms); out.pv.push(Pv); out.pa.push(Pa); out.part.push(Part); out.v.push(V); out.va.push(A); out.qin.push(Q); out.qout.push(O); }
    }
    last = Pv;
    const fill = (p.source - Pa) / p.rIn; inflow += fill;
    A += DT * (fill - Q); V += DT * (Q - O); C += DT * (O - (C - p.sink) / p.rp) / p.c;
    if (A < 1) A = 1; if (V < p.v0 + 1) V = p.v0 + 1;
  }
  // at fast rates systole runs on past the next P wave: keep the events in the order in which they happen
  for (const k of ['slClose', 'avOpen']) if (events[k] < events.avClose) events[k] += rr * 1000;
  return { rr: rr * 1000, curves: out, events, dpdt: [up, upAt, down, downAt], onset: onset * 1000 };
}

// Value of a stored curve at any time in the beat. The curves join up from the end of one beat to the start of the next.
function at(beat, name, ms) {
  const c = beat.curves[name], n = c.length, x = ((ms % beat.rr) + beat.rr) % beat.rr / (STEP * 1000), i = Math.floor(x);
  return i >= n - 1 ? c[n - 1] + (c[0] - c[n - 1]) * Math.min(1, x - (n - 1)) : c[i] + (c[i + 1] - c[i]) * (x - i);
}

const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
function peak(b, name, from, to, sign = 1) { let v = -Infinity, w = from; for (let m = from; m <= Math.max(from, to); m += 2) { const x = at(b, name, m) * sign; if (x > v) { v = x; w = m; } } return [v * sign, w]; }

// Numbers read off the curves. size: ml of this heart for each ml of the adult-size heart in the model.
function measure(b, p, size, rate, qrs) {
  const c = b.curves, e = b.events, t = c.t, h = STEP, r = {};
  r.edv = at(b, 'v', e.avClose) * size; r.esv = Math.min(...c.v) * size; r.sv = r.edv - r.esv; r.ef = r.sv / r.edv * 100; r.co = r.sv * rate / 1000;
  r.sys = Math.max(...c.part); r.dia = Math.min(...c.part); r.map = mean(c.part); r.vsys = Math.max(...c.pv); r.edp = at(b, 'pv', b.onset);
  r.atrial = mean(c.pa); r.dpmax = b.dpdt[0]; r.dpmaxAt = b.dpdt[1]; r.dpmin = b.dpdt[2]; r.dpminAt = b.dpdt[3];
  r.ivc = e.slOpen - e.avClose; r.et = e.slClose - e.slOpen; r.ivr = e.avOpen - e.slClose; r.mpi = (r.ivc + r.ivr) / r.et;
  r.systole = e.slClose - e.avClose; r.diastole = b.rr - r.systole;
  // waves of atrial pressure
  r.a = peak(b, 'pa', 40, e.avClose); r.c = peak(b, 'pa', e.avClose, e.slOpen + 25); r.v = peak(b, 'pa', e.slOpen + 90, e.avOpen + 25);
  r.x = peak(b, 'pa', r.c[1], r.v[1], -1); r.y = peak(b, 'pa', r.v[1], b.rr + 40, -1);
  // early and atrial filling: E is the first peak after the valve opens, A is the last one before it shuts.
  // When they have run together completely there is only one peak, and E/A cannot be read.
  const end = b.rr, q = m => at(b, 'qin', m), tops = []; for (let m = e.avOpen + 4; m < end + e.avClose - 4; m += 2) if (q(m) > q(m - 2) && q(m) >= q(m + 2)) tops.push([q(m), m]);
  const big = Math.max(...tops.map(p => p[0])), real = tops.filter(p => p[0] > .1 * big), first = real[0] || [0, e.avOpen], final = real.length > 1 ? real.at(-1) : null;
  r.e = first; r.single = !final; r.aw = final ? [final[0], final[1] - end] : [NaN, NaN]; r.ea = final ? r.e[0] / final[0] : NaN;
  let low = Infinity, lowAt = end; if (final) for (let m = first[1]; m <= final[1]; m += 2) if (q(m) < low) { low = q(m); lowAt = m; }
  r.fused = !final || low > .5 * Math.min(first[0], final[0]);
  let still = 0; for (let m = r.e[1]; m <= (final ? final[1] : end); m += 2) if (q(m) < .25 * r.e[0]) still += 2; r.diastasis = still;
  let late = 0, all = 0; for (let m = e.avOpen; m < end + e.avClose; m += 2) { const v = at(b, 'qin', m); all += v; if (final && m >= lowAt) late += v; } r.atrialShare = final ? late / all * 100 : NaN;
  // pressure-volume loop
  r.esp = at(b, 'pv', e.slClose); r.ea2 = r.esp / r.sv; r.ees = p.ees / size; r.v0 = p.v0 * size; let w = 0; for (let i = 0; i < t.length; i++) { const j = (i + 1) % t.length; w -= (c.pv[i] + c.pv[j]) / 2 * (c.v[j] - c.v[i]); } r.work = w * size;
  // supply and demand of oxygen: areas in mmHg x s
  let spti = 0, dpti = 0; for (let i = 0; i < t.length; i++) { if ((t[i] - e.avClose + b.rr) % b.rr <= r.systole) spti += c.pv[i] * h; else dpti += Math.max(0, c.part[i] - c.pv[i]) * h; } r.spti = spti; r.dpti = dpti; r.ratio = dpti / spti;
  r.qrs = qrs; return r;
}

// Start of the QRS after the P wave, and the T wave. Schematic: it follows the length of systole.
const prAt = (preset, rate) => Math.max(.07, (preset.pr - .25 * (rate - preset.rate)) / 1000);

const clone = o => ({ ...o });
// what the controls do to the parameters of the chosen side. Each is a multiplier, and 1 is normal.
function adjust(p, c = {}) {
  const q = clone(p), pre = c.preload ?? 1, aft = c.afterload ?? 1, con = c.contractility ?? 1, rel = c.relaxation ?? 1;
  q.source = p.source * pre; q.rp = p.rp * aft; q.c = p.c / Math.sqrt(aft); q.ees = p.ees * con; q.relax = rel; q.eAtr = p.eAtr / Math.sqrt(Math.min(1, rel)); // the atrium contracts harder against a slowly relaxing ventricle
 
  return q;
}

// The whole heart. state: { rate, side: 'left' | 'right', controls, breath: 'out' | 'in' }
function run(preset, state = {}) {
  const rate = state.rate ?? preset.rate, pr = prAt(preset, rate), made = {};
  for (const s of ['left', 'right']) {
    let p = adjust(preset[s], s === (state.side ?? 'left') ? state.controls : {});
    if (state.breath === 'in') { p = clone(p); if (s === 'right') { p.source += 1.3; p.zc *= .7; p.c *= 1.25; p.rp *= .85; p.down *= 1.06; } else { p.source -= .5; p.down *= .985; } }
    const b = side(p, rate, preset.rate, pr); b.size = preset.size[s]; b.p = p; b.m = measure(b, p, b.size, rate, pr * 1000); made[s] = b;
  }
  return { preset, rate, rr: 60000 / rate, pr: pr * 1000, ...made, split: made.right.events.slClose - made.left.events.slClose };
}

// The phases of one side of the heart as [key, start, end] in ms. Ends can run past the end of the beat.
// Rapid ejection ends at peak ventricular pressure. Early filling ends when flow has fallen to a quarter of its peak; at fast rates it never
// does, so there is no diastasis and the next atrial contraction joins on.
function phases(b) {
  const e = b.events, m = b.m, top = peak(b, 'pv', e.slOpen, e.slClose)[1], atrial = Math.min(50, e.avClose * .3), next = b.rr + atrial;
  let still = m.e[1]; while (still < next && at(b, 'qin', still) > .25 * m.e[0]) still += 2;
  const list = [['atrial', atrial, e.avClose], ['contraction', e.avClose, e.slOpen], ['rapid', e.slOpen, top], ['reduced', top, e.slClose], ['relaxation', e.slClose, e.avOpen], ['filling', e.avOpen, Math.min(still, next)], ['diastasis', still, next]];
  return list.filter(p => p[2] - p[1] >= 2);
}
const phaseAt = (list, rr, ms) => list.find(p => (ms >= p[1] && ms < p[2]) || (ms + rr >= p[1] && ms + rr < p[2])) || list[0];

// How far a valve is open, 0 to 1, with leaflets taking `width` ms to move.
function valve(b, kind, ms, width = 24) {
  const [from, to] = kind === 'av' ? [b.events.avOpen - b.rr, b.events.avClose] : [b.events.slOpen, b.events.slClose], s = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  let v = 0; for (const t of [ms, ms - b.rr, ms + b.rr]) if (t >= from && t <= to + width) v = Math.max(v, Math.min(s((t - from) / width), 1 - s((t - to) / width)));
  return v;
}

// Schematic ECG in millivolts-like units.
const bump = (t, m, s, a) => a * Math.exp(-(((t - m) / s) ** 2));
function ecg(beat, ms) {
  const q = beat.pr, f = Math.min(1, beat.left.m.systole / 308), end = beat.left.events.slClose, T = end - 62 * f, one = t => bump(t, 42 * f, 22 * f, .16) + bump(t, q + 8, 7, -.12) + bump(t, q + 26, 9, 1) + bump(t, q + 46, 8, -.24) + bump(t, T, 40 * f, .3);
  return one(ms) + one(ms - beat.rr) + one(ms + beat.rr);
}

root.CycleModel = { run, at, ecg, phases, phaseAt, valve };
if (typeof module !== 'undefined') module.exports = root.CycleModel;
})(typeof window === 'undefined' ? globalThis : window);
