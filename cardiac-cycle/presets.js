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
    left: {ees: 1.707, v0: 10, pA: 0.6, pB: 0.02403, delay: 0.03643, up: 0.1792, down: 0.2494, m1: 1.7, m2: 12.65, source: 10.93, rIn: 0.0252, eAtr: 0.2417, aA: 2.141, aB: 0.02334, va0: 12, pull: 0.2312, bulge: 2.266, bulgeP: 42.61, lAv: 0.0001609, rAv: 0.001635, bAv: 0.00001, lSl: 0.0001511, rSl: 0.004, bSl: 0.00001, close: 35, zc: 0.04, c: 9.615, rp: 0.2285, sink: 4, start: 85, aT: 0.7387},
    right: {ees: 0.8115, v0: 10, pA: 0.5, pB: 0.01568, delay: 0.01824, up: 0.1045, down: 0.273, m1: 1.7, m2: 38.83, source: 6.006, rIn: 0.02143, eAtr: 0.3708, aA: 1.441, aB: 0.03708, va0: 12, pull: 0.1776, bulge: 1.871, bulgeP: 11.41, lAv: 0.0006, rAv: 0.002, bAv: 0.00001, lSl: 0.0008299, rSl: 0.002, bSl: 0.00001, close: 25, zc: 0.02117, c: 2.816, rp: 0.1726, sink: 8, start: 12, aT: 0.9577}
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
    left: {ees: 2.51, v0: 10, pA: 0.6, pB: 0.02677, delay: 0.0224, up: 0.1679, down: 0.2249, m1: 1.7, m2: 21.32, source: 13.65, rIn: 0.03226, eAtr: 0.3639, aA: 3.319, aB: 0.03212, va0: 12, pull: 0.2136, bulge: 1.693, bulgeP: 52.18, lAv: 0.0004211, rAv: 0.00111, bAv: 0.00001, lSl: 0.0003889, rSl: 0.004, bSl: 0.00001, close: 35, zc: 0.04, c: 2.043, rp: 0.3955, sink: 4, start: 85, aT: 0.8455},
    right: {ees: 0.6176, v0: 10, pA: 0.5, pB: 0.014, delay: 0.015, up: 0.1789, down: 0.2575, m1: 1.7, m2: 35.58, source: 6.422, rIn: 0.01892, eAtr: 0.4554, aA: 2.237, aB: 0.0402, va0: 12, pull: 0.3264, bulge: 1.273, bulgeP: 19.01, lAv: 0.0006, rAv: 0.002, bAv: 0.00001, lSl: 0.000426, rSl: 0.002, bSl: 0.00001, close: 25, zc: 0.01076, c: 6.369, rp: 0.05731, sink: 8, start: 12, aT: 0.7748}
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
    left: {ees: 2.445, v0: 10, pA: 0.6, pB: 0.02536, delay: 0.03193, up: 0.2002, down: 0.321, m1: 1.7, m2: 22.17, source: 12.24, rIn: 0.0379, eAtr: 0.349, aA: 3.217, aB: 0.03609, va0: 12, pull: 0.137, bulge: 1.809, bulgeP: 23.14, lAv: 0.0006104, rAv: 0.0009972, bAv: 0.00001, lSl: 0.0006581, rSl: 0.004, bSl: 0.00001, close: 35, zc: 0.04, c: 1.614, rp: 0.5988, sink: 4, start: 85, aT: 1.017},
    right: {ees: 0.4842, v0: 10, pA: 0.5, pB: 0.02153, delay: 0.02354, up: 0.148, down: 0.3286, m1: 1.7, m2: 38.72, source: 5.43, rIn: 0.02053, eAtr: 0.187, aA: 1.592, aB: 0.03143, va0: 12, pull: 0.2538, bulge: 1.303, bulgeP: 15.77, lAv: 0.0006, rAv: 0.002, bAv: 0.00001, lSl: 0.0003209, rSl: 0.002, bSl: 0.00001, close: 25, zc: 0.01637, c: 4.311, rp: 0.0608, sink: 8, start: 12, aT: 0.9206}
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
    left: {ees: 2.877, v0: 10, pA: 0.6, pB: 0.02373, delay: 0.04071, up: 0.1361, down: 0.3482, m1: 1.7, m2: 22.14, source: 11.82, rIn: 0.04458, eAtr: 0.2619, aA: 2.643, aB: 0.03056, va0: 12, pull: 0.05371, bulge: 1.726, bulgeP: 24.61, lAv: 0.0007033, rAv: 0.00323, bAv: 0.00001, lSl: 0.0006538, rSl: 0.004, bSl: 0.00001, close: 35, zc: 0.04, c: 1.531, rp: 1.046, sink: 4, start: 85, aT: 0.6807},
    right: {ees: 0.4973, v0: 10, pA: 0.5, pB: 0.02001, delay: 0.04131, up: 0.1156, down: 0.3468, m1: 1.7, m2: 28.18, source: 4.693, rIn: 0.02079, eAtr: 0.1861, aA: 1.569, aB: 0.03049, va0: 12, pull: 0.2037, bulge: 1.027, bulgeP: 36.96, lAv: 0.0006, rAv: 0.002, bAv: 0.00001, lSl: 0.0004896, rSl: 0.002, bSl: 0.00001, close: 25, zc: 0.01402, c: 2.659, rp: 0.08868, sink: 8, start: 12, aT: 0.9037}
  }
};
if (typeof module !== 'undefined') module.exports = root.CYCLE_PRESETS;
})(typeof window === 'undefined' ? globalThis : window);
