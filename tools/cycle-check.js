// Tests the cardiac cycle model. Run with: node tools/cycle-check.js
const M = require('../cardiac-cycle/model.js'), P = require('../cardiac-cycle/presets.js');
let bad = 0; const ok = (name, pass, got) => { if (!pass) bad++; console.log(`${pass ? 'ok  ' : 'FAIL'} ${name}${got == null ? '' : ': ' + got}`); };
const f = v => (+v).toFixed(1);

for (const [k, p] of Object.entries(P)) {
  const h = M.run(p);
  for (const s of ['left', 'right']) {
    const m = h[s].m, e = h[s].events;
    for (const [q, [want, tol]] of Object.entries(p.targets[s])) ok(`${k} ${s} ${q} ${want} ± ${tol}`, Math.abs(m[q] - want) <= tol, f(m[q]));
    ok(`${k} ${s} valve order`, e.avClose < e.slOpen && e.slOpen < e.slClose && e.slClose < e.avOpen, [e.avClose, e.slOpen, e.slClose, e.avOpen].map(f).join(' < '));
    const c = h[s].curves, n = c.t.length; ok(`${k} ${s} curves join`, Math.abs(c.v[0] - c.v[n - 1]) < 1.5 && Math.abs(c.pv[0] - c.pv[n - 1]) < .5 && c.pv.every(isFinite));
    // no false second wave in ejection: one rise and one fall
    let turns = 0, dir = 1; for (let i = 1; i < n; i++) if (c.t[i] > e.slOpen && c.t[i] < e.slClose) { const d = c.qout[i] - c.qout[i - 1]; if (Math.abs(d) > .2 && Math.sign(d) !== dir) { turns++; dir = Math.sign(d); } }
    ok(`${k} ${s} ejection has one peak`, turns === 1, turns);
  }
  ok(`${k} both sides eject the same volume`, Math.abs(h.left.m.sv - h.right.m.sv) / h.left.m.sv < .06, `${f(h.left.m.sv)} and ${f(h.right.m.sv)} ml`);
  ok(`${k} aortic valve closes before pulmonary`, h.split > 0, f(h.split) + ' ms');
  ok(`${k} split widens on breathing in`, M.run(p, { breath: 'in' }).split > h.split + 5, f(M.run(p, { breath: 'in' }).split) + ' ms');
}

// the controls must move things the right way
const a = P.adult, base = M.run(a).left.m, c = x => M.run(a, { controls: x }).left.m;
let m = c({ preload: 1.4 }); ok('more filling raises EDV and SV', m.edv > base.edv && m.sv > base.sv, `${f(m.edv)}, ${f(m.sv)}`);
m = c({ afterload: 1.4 }); ok('more afterload raises pressure and ESV, lowers SV', m.sys > base.sys && m.esv > base.esv && m.sv < base.sv, `${f(m.sys)}, ${f(m.esv)}, ${f(m.sv)}`);
m = c({ contractility: 1.4 }); ok('more contractility lowers ESV, raises SV and dP/dt', m.esv < base.esv && m.sv > base.sv && m.dpmax > base.dpmax, `${f(m.esv)}, ${f(m.sv)}, ${f(m.dpmax)}`);
m = c({ relaxation: .6 }); ok('slower relaxation lengthens IVRT and lowers E/A', m.ivr > base.ivr && !(m.ea >= base.ea), `${f(m.ivr)}, ${f(m.ea)}`);
const failing = M.run(a, { controls: { contractility: .5 } }).left.m, eased = M.run(a, { controls: { contractility: .5, afterload: .75 } }).left.m, normal = c({ afterload: .75 });
ok('lower afterload helps the weak ventricle more', (eased.sv - failing.sv) / failing.sv > (normal.sv - base.sv) / base.sv, `${f((eased.sv / failing.sv - 1) * 100)}% against ${f((normal.sv / base.sv - 1) * 100)}%`);
const fast = M.run(a, { rate: 130 }).left.m; ok('a fast rate shortens diastole more than systole', fast.diastole / base.diastole < fast.systole / base.systole, `${f(fast.diastole / base.diastole)} against ${f(fast.systole / base.systole)}`);
ok('a fast rate removes diastasis and lowers DPTI/SPTI', fast.diastasis < base.diastasis && fast.ratio < base.ratio, `${fast.diastasis} ms, ${fast.ratio.toFixed(2)}`);

// the age patterns that the text describes
const ea = (k, r) => M.run(P[k], r ? { rate: r } : {}).left.m;
ok('newborn E/A below 1', ea('newborn').ea < 1, ea('newborn').ea.toFixed(2)); ok('child E/A 2.3 ± 0.6', Math.abs(ea('child').ea - 2.3) < .6, ea('child').ea.toFixed(2));
ok('adult E/A 0.73 to 2.33', ea('adult').ea < 2.33 && ea('adult').ea > .73, ea('adult').ea.toFixed(2)); ok('E and A join at a fast rate', !ea('adult').single && ea('adult', 130).single);
ok('diastasis is lost at a fast rate', M.phases(M.run(a).left).some(p => p[0] === 'diastasis') && !M.phases(M.run(a, { rate: 130 }).left).some(p => p[0] === 'diastasis'));

// every corner the controls allow must still give a working beat
let n = 0, broken = [];
for (const [k, p] of Object.entries(P)) for (const s of ['left', 'right']) for (const rate of p.range) for (let i = 0; i < 16; i++) {
  const w = [[.6, 1.6], [.6, 1.6], [.5, 1.6], [.5, 1.4]].map((r, j) => r[i >> j & 1]), q = { preload: w[0], afterload: w[1], contractility: w[2], relaxation: w[3] };
  const h = M.run(p, { rate, side: s, controls: q })[s], e = h.events; n++;
  if (![e.avClose, e.slOpen, e.slClose, e.avOpen].every(isFinite) || !Object.values(h.m).flat().every(v => typeof v === 'boolean' || isFinite(v) || h.m.single)) broken.push(`${k} ${s} ${rate} ${w}`);
}
ok(`${n} extreme settings all give a beat`, !broken.length, broken.length ? broken.length + ' broken, such as ' + broken.slice(0, 4).join(' | ') : null);
console.log(bad ? `\n${bad} failed` : '\nAll passed'); process.exitCode = bad ? 1 : 0;
