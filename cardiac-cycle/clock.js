// The beat that everything on the page follows: which heart is simulated, the time within the beat, and play or pause.
// The 3D heart, the Heartbeat tab and the cardiac cycle section all listen to it.
{
const M = window.CycleModel, listeners = [];
const tell = what => { for (const f of listeners) f(what); };
const K = window.CycleClock = {
  tm: 0, playing: false, speed: 1, side: 'left', heart: null, normal: null, list: [],
  on(f) { listeners.push(f); },
  // what is one of 'heart' (new curves), 'play' (started or paused), 'time' (moved within the beat)
  set(preset, state = {}) {
    const part = K.heart ? K.tm / K.heart.rr : 0; K.side = state.side || 'left';
    K.heart = M.run(preset, state); K.normal = M.run(preset); K.tm = part * K.heart.rr; K.list = M.phases(K.heart[K.side]); tell('heart');
  },
  play(on) { K.playing = on; tell('play'); },
  seek(ms) { const rr = K.heart.rr; K.tm = ((ms % rr) + rr) % rr; tell('time'); },
  step(dt) { if (K.playing) K.seek(K.tm + dt * K.speed); },
  phase() { return M.phaseAt(K.list, K.heart.rr, K.tm)[0]; }
};
const NAMES = { left: { AV: 'mitral', SL: 'aortic', V: 'left ventricle', A: 'left atrium', ART: 'aorta' }, right: { AV: 'tricuspid', SL: 'pulmonary', V: 'right ventricle', A: 'right atrium', ART: 'pulmonary artery' } };
K.names = NAMES; K.fill = (text, side = K.side) => text.replace(/\{(\w+)\}/g, (_, k) => NAMES[side][k]);
K.set(window.CYCLE_PRESETS.adult);
}
