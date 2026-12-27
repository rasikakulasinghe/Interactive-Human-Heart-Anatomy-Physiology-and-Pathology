// Age presets for the cardiac cycle model: what each heart should look like, where that comes from, and the
// parameters fitted to it by a numerical search. Source keys refer to CYCLE_SOURCES in content.js.
// targets: [value, tolerance] in ml, mmHg or ms. tools/cycle-check.js tests the model against them.
(function (root) {
'use strict';
root.CYCLE_PRESETS = {
  newborn: {
    name: 'Newborn', about: 'Term baby, first days of life', rate: 127, range: [90,190], pr: 105, bsa: 0.23,
    size: { left: 0.075, right: 0.09083 },
    targets: {
      left: {edv: [9, 1], esv: [3.35, 0.6], sys: [65, 6], dia: [45, 5]},
      right: {edv: [10.9, 1.2], esv: [5.2, 0.8], sys: [42, 6], dia: [24, 5]}
    },
    basis: [
      ['Heart rate 127 per minute, the median at birth', 'fleming'],
      ['Left ventricle 9.0 to 3.3 ml and right ventricle 10.9 to 5.2 ml, from 39.0 and 14.5 ml/m² (left) and 47.4 and 22.6 ml/m² (right) at 0.23 m²', 'jhaveri'],
      ['Blood pressure 65/45 mmHg, the median on day 1', 'kentday'],
      ['Atrial filling at least as large as early filling, with slower relaxation', 'moss9'],
      ['Pulmonary artery pressure of about 42/24 mmHg is an estimate for the fall after birth, not a reference value', null]
    ],
    left: { ees: 1.788, v0: 10, pA: 0.6, pB: 0.02678, delay: 0.02098, up: 0.2406, down: 0.2672, m1: 1.7, m2: 14.39, source: 12.28, rIn: 0.03422, eAtr: 0.4285, aA: 2.797, aB: 0.02579, va0: 12, pull: 0.2147, bulge: 2.517, bulgeP: 26.36, lAv: 0.000389, rAv: 0.0009786, bAv: 0.00001, lSl: 0.0003907, rSl: 0.004, bSl: 0.00001, close: 35, zc: 0.04, c: 4.827, rp: 0.2736, sink: 4, start: 85, aT: 1.05 },
    right: { ees: 0.8104, v0: 10, pA: 0.5, pB: 0.01866, delay: 0.02757, up: 0.08872, down: 0.274, m1: 1.7, m2: 39.63, source: 5.795, rIn: 0.01911, eAtr: 0.2293, aA: 1.414, aB: 0.04878, va0: 12, pull: 0.6176, bulge: 1.122, bulgeP: 55.65, lAv: 0.0006, rAv: 0.002, bAv: 0.00001, lSl: 0.0008865, rSl: 0.002, bSl: 0.00001, close: 25, zc: 0.011, c: 2.413, rp: 0.1833, sink: 8, start: 12, aT: 0.7094 }
  },
  infant: {
    name: 'Infant', about: 'About 6 months old', rate: 134, range: [90,190], pr: 110, bsa: 0.38,
    size: { left: 0.17, right: 0.16833 },
    targets: {
      left: {edv: [20.4, 2], esv: [7.9, 1], sys: [96, 6], dia: [57, 5]},
      right: {edv: [20.2, 2], esv: [7.7, 1], sys: [22, 5], dia: [10, 5]}
    },
    basis: [
      ['Heart rate 134 per minute, the median at 6 to 9 months', 'flemingtable'],
      ['Blood pressure 96/57 mmHg, the median at 6 months', 'vallevik'],
      ['Volumes for a body surface area of 0.38 m² (boys’ equation)', 'buechel'],
      ['Right heart pressures in children', 'moss16']
    ],
    left: { ees: 2.381, v0: 10, pA: 0.6, pB: 0.02626, delay: 0.02626, up: 0.1219, down: 0.2215, m1: 1.7, m2: 21.07, source: 13.66, rIn: 0.03156, eAtr: 0.2789, aA: 3.401, aB: 0.03339, va0: 12, pull: 0.3374, bulge: 1.416, bulgeP: 9.816, lAv: 0.0004146, rAv: 0.0008166, bAv: 0.00001, lSl: 0.0007708, rSl: 0.004, bSl: 0.00001, close: 35, zc: 0.04, c: 2.104, rp: 0.4024, sink: 4, start: 85, aT: 1.039 },
    right: { ees: 0.5072, v0: 10, pA: 0.5, pB: 0.01725, delay: 0.03106, up: 0.07596, down: 0.2203, m1: 1.7, m2: 25.36, source: 6.6, rIn: 0.02235, eAtr: 0.2377, aA: 1.609, aB: 0.05189, va0: 12, pull: 0.6745, bulge: 1.139, bulgeP: 53.83, lAv: 0.00015, rAv: 0.002, bAv: 0.00001, lSl: 0.0007545, rSl: 0.002, bSl: 0.00001, close: 25, zc: 0.008306, c: 3.468, rp: 0.03912, sink: 8, start: 12, aT: 0.8931 }
  },
  child: {
    name: 'Child', about: 'About 6 years old', rate: 91, range: [60,170], pr: 135, bsa: 0.85,
    size: { left: 0.51667, right: 0.55 },
    targets: {
      left: {edv: [62, 3], esv: [24, 2], sys: [95, 5], dia: [56, 5]},
      right: {edv: [66, 4], esv: [28, 3], sys: [22, 4], dia: [10, 3]}
    },
    basis: [
      ['Heart rate 91 per minute, the median at 6 to 8 years', 'flemingtable'],
      ['Blood pressure 95/56 mmHg, the 50th centile for a boy of 6 years and average height', 'aap'],
      ['Volumes for a body surface area of 0.85 m² (boys’ equation)', 'buechel'],
      ['E/A ratio about 2.3; corrected isovolumetric relaxation time about 63 ms', 'moss9'],
      ['Right heart pressures in children', 'moss16']
    ],
    left: { aO: 0.05072, ees: 2.413, v0: 10, pA: 0.6, pB: 0.02583, delay: 0.03086, up: 0.2005, down: 0.3232, m1: 1.7, m2: 21.39, source: 12.61, rIn: 0.0428, eAtr: 0.3938, aA: 3.12, aB: 0.04541, va0: 12, pull: 0.2795, bulge: 1.437, bulgeP: 9.954, lAv: 0.000575, rAv: 0.0009201, bAv: 0.00001, lSl: 0.0008895, rSl: 0.004, bSl: 0.00001, close: 35, zc: 0.04, c: 1.626, rp: 0.6003, sink: 4, start: 85, aT: 1.05 },
    right: { aO: 0.045, ees: 0.4651, v0: 10, pA: 0.5, pB: 0.0222, delay: 0.05532, up: 0.08111, down: 0.3009, m1: 1.7, m2: 37.59, source: 5.5, rIn: 0.02323, eAtr: 0.2725, aA: 2.042, aB: 0.04524, va0: 12, pull: 0.5383, bulge: 1.36, bulgeP: 45.59, lAv: 0.0006, rAv: 0.002, bAv: 0.00001, lSl: 0.0005271, rSl: 0.002, bSl: 0.00001, close: 25, zc: 0.008178, c: 3.937, rp: 0.06639, sink: 8, start: 12, aT: 0.9138 }
  },
  adult: {
    name: 'Adult', about: 'Healthy adult at rest', rate: 75, range: [45,150], pr: 160, bsa: null,
    size: { left: 1, right: 1.08333 },
    targets: {
      left: {edv: [120, 3], esv: [50, 3], sys: [120, 3], dia: [80, 3], atrial: [8, 1], ivr: [67, 8], systole: [308, 8]},
      right: {edv: [130, 3], esv: [60, 3], sys: [25, 2], dia: [9.5, 2], atrial: [3, 1]}
    },
    basis: [
      ['Left ventricle 120 to 50 ml and right ventricle 130 to 60 ml: teaching values inside the adult ranges', 'kawel'],
      ['Blood pressure 120/80 mmHg: conventional teaching value', null],
      ['Atrial, right ventricular and pulmonary artery pressures', 'merck'],
      ['Isovolumetric relaxation time about 67 ms at 21 to 40 years', 'ase2009'],
      ['Length of systole and how it shortens with rate', 'bombardini']
    ],
    left: { aO: 0.05167, ees: 2.833, v0: 10, pA: 0.6, pB: 0.02382, delay: 0.03672, up: 0.1235, down: 0.3464, m1: 1.7, m2: 22.24, source: 12.71, rIn: 0.05363, eAtr: 0.2668, aA: 2.62, aB: 0.03317, va0: 12, pull: 0.255, bulge: 1.053, bulgeP: 10.41, lAv: 0.0006331, rAv: 0.006854, bAv: 0.00001, lSl: 0.0007624, rSl: 0.004, bSl: 0.00001, close: 35, zc: 0.04, c: 1.594, rp: 1.015, sink: 4, start: 85, aT: 0.6545 },
    right: { aO: 0.045, ees: 0.4658, v0: 10, pA: 0.5, pB: 0.02015, delay: 0.05483, up: 0.08289, down: 0.3313, m1: 1.7, m2: 21.03, source: 4.682, rIn: 0.02086, eAtr: 0.2302, aA: 1.685, aB: 0.03668, va0: 12, pull: 0.3937, bulge: 1.058, bulgeP: 52.22, lAv: 0.0006, rAv: 0.002, bAv: 0.00001, lSl: 0.0009479, rSl: 0.002, bSl: 0.00001, close: 25, zc: 0.008374, c: 2.82, rp: 0.08737, sink: 8, start: 12, aT: 0.6518 }
  }
};
if (typeof module !== 'undefined') module.exports = root.CYCLE_PRESETS;
})(typeof window === 'undefined' ? globalThis : window);
