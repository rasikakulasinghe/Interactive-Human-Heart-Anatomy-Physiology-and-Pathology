// Computer-generated heart sounds, off until the reader turns them on. Nothing here is a recording.
// Each sound is a few short, fading tones. They are pitched above real heart sounds so that phone speakers can play them.
{
const KINDS = { // tones as [pitch in Hz, loudness], fade in seconds, and size on the phonocardiogram
  M1: { tones: [[72, 1], [118, .7], [190, .4]], fade: .030, size: 1 },
  T1: { tones: [[80, .6], [135, .45], [205, .25]], fade: .024, size: .6 },
  A2: { tones: [[105, .9], [170, .6], [260, .35]], fade: .019, size: .85 },
  P2: { tones: [[98, .55], [155, .4], [235, .2]], fade: .018, size: .5 },
  S3: { tones: [[58, .5], [92, .35]], fade: .030, size: .35 },
  S4: { tones: [[54, .5], [86, .35]], fade: .030, size: .35 }
};
let ctx = null, out = null;
const Sound = window.CycleSound = {
  on: false,
  // Must be called from a tap or key press, because browsers block sound until then. Returns whether sound is now on.
  async turn(on) {
    if (on && !ctx) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return false;
      try { ctx = new A(); out = ctx.createDynamicsCompressor(); const g = ctx.createGain(); g.gain.value = .9; out.connect(g); g.connect(ctx.destination); } catch { ctx = null; return false; }
    }
    if (ctx) try { await (on ? ctx.resume() : ctx.suspend()); } catch { return Sound.on = false; }
    return Sound.on = on;
  },
  play(kind, delay) { // delay in seconds from now
    if (!Sound.on || !ctx) return; const k = KINDS[kind], t = ctx.currentTime + Math.max(.005, delay);
    for (const [pitch, loud] of k.tones) {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(pitch * 1.25, t); o.frequency.exponentialRampToValueAtTime(pitch * .85, t + k.fade * 4);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(loud * .55, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + .004 + k.fade * 5);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + k.fade * 6);
    }
  },
  // When each sound falls in the beat, in ms
  list(heart, extra = {}) {
    const L = heart.left.events, R = heart.right.events, s = [['M1', L.avClose], ['T1', R.avClose], ['A2', L.slClose], ['P2', R.slClose]];
    if (extra.s3) s.push(['S3', L.slClose + 150 * Math.min(1, Math.sqrt(heart.rr / 800))]);
    if (extra.s4) s.push(['S4', Math.max(70, L.avClose - 135)]);
    return s.map(([k, t]) => [k, t % heart.rr]);
  },
  // Height of the phonocardiogram at a given time
  trace(list, rr, ms) {
    let y = 0; for (const [k, t] of list) { const d = (ms - t + rr) % rr, f = KINDS[k].fade * 1000; if (d < f * 4) y += KINDS[k].size * Math.exp(-d / f) * Math.sin(d * .55); }
    return y;
  }
};
}
