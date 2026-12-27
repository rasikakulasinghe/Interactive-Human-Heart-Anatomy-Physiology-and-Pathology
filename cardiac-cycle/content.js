// All teaching text for the cardiac cycle section, kept apart from the code so that it can be reviewed on its own.
//
// Three depths: basic (beginner MBBS), clinical (senior MBBS) and specialist (postgraduate trainees).
// Every entry lists its sources by key. A chapter is cited because page numbers were not visible in the files searched.
// `check: true` marks something that still needs expert review. No text here has had an independent clinical review yet.
(function (root) {
'use strict';

root.CYCLE_SOURCES = {
  summary: { t: 'Kulasinghe R. Cardiac Cycle: From Basic to Advanced. Teaching summary based on Moss & Adams, 11th ed.' },
  moss4: { t: 'Moss & Adams’ Heart Disease in Infants, Children, and Adolescents, 11th ed., ch. 4 (postnatal maturation of myocardial structure and function)' },
  moss5: { t: 'Moss & Adams, 11th ed., ch. 5 (cardiovascular physiology)' },
  moss6: { t: 'Moss & Adams, 11th ed., ch. 6 (history and physical examination)' },
  moss9: { t: 'Moss & Adams, 11th ed., ch. 9 (echocardiographic assessment of cardiac function)' },
  moss10: { t: 'Moss & Adams, 11th ed., ch. 10 (fetal and perinatal cardiology)' },
  moss16: { t: 'Moss & Adams, 11th ed., ch. 16 (cardiac catheterisation and angiography)' },
  moss45: { t: 'Moss & Adams, 11th ed., ch. 45 (mitral valve abnormalities)' },
  moss46: { t: 'Moss & Adams, 11th ed., ch. 46 (aortic stenosis)' },
  moss59: { t: 'Moss & Adams, 11th ed., ch. 59 (restrictive cardiomyopathy)' },
  feig6: { t: 'Feigenbaum’s Echocardiography, 8th ed., ch. 6 (evaluation of diastolic function)' },
  feig8: { t: 'Feigenbaum’s Echocardiography, 8th ed., ch. 8 (haemodynamics)' },
  bombardini: { t: 'Bombardini T, et al. Diastolic time during stress echocardiography. Cardiovasc Ultrasound 2008;6:15', u: 'https://doi.org/10.1186/1476-7120-6-15' },
  merck: { t: 'Merck Manual, Professional Version. Normal pressures in the heart and great vessels (after Fowler, 1980). Adult' },
  kawel: { t: 'Kawel-Boehm N, et al. Reference ranges for cardiovascular magnetic resonance in adults and children: 2020 update. J Cardiovasc Magn Reson 2020', u: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7734766/' },
  ase2009: { t: 'Nagueh SF, et al. ASE/EAE recommendations for evaluating left ventricular diastolic function, 2009. Used only for its table of normal values by age; the grading advice has been replaced' },
  buechel: { t: 'Buechel EV, et al. Normal right- and left-ventricular volumes and myocardial mass in children by steady state free precession MRI. J Cardiovasc Magn Reson 2009', u: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2718870/' },
  jhaveri: { t: 'Jhaveri S, et al. Normative ranges of biventricular volumes and function in healthy term newborns. J Cardiovasc Magn Reson 2023;25:26', u: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10127416/' },
  fleming: { t: 'Fleming S, et al. Normal ranges of heart rate and respiratory rate in children from birth to 18 years. Lancet 2011', u: 'https://pubmed.ncbi.nlm.nih.gov/21411136/' },
  flemingtable: { t: 'Heart rates by age from Fleming 2011, as tabulated in Paediatric Anaesthesia 2022', u: 'https://doi.org/10.1111/pan.14416' },
  aap: { t: 'Flynn JT, et al. Clinical practice guideline for high blood pressure in children and adolescents. American Academy of Pediatrics, 2017', u: 'https://pubmed.ncbi.nlm.nih.gov/28827377/' },
  vallevik: { t: 'Vallevik, et al. Oscillometric blood pressure values in infants at 3, 6 and 12 months of age: a cohort study. BMJ Paediatrics Open 2026', u: 'https://doi.org/10.1136/bmjpo-2026-004761' },
  kentday: { t: 'Kent AL, et al. Normative blood pressure data in the early neonatal period. Pediatr Nephrol 2007', u: 'https://doi.org/10.1007/s00467-007-0480-8' }
};

root.CYCLE_LEVELS = [
  ['basic', 'Essentials', 'Beginner MBBS'],
  ['clinical', 'Clinical', 'Senior MBBS'],
  ['specialist', 'Specialist', 'Cardiology trainees']
];

// ---------- the seven phases. {AV}, {SL}, {V}, {A} and {ART} become the names of the chosen side.
root.CYCLE_PHASES = {
  atrial: {
    name: 'Atrial systole', valves: ['open', 'shut'],
    basic: 'The atrium contracts just after the P wave and pushes the last part of the blood into the {V}. The {AV} valve is still open and the {SL} valve is shut.',
    clinical: 'Atrial contraction makes the a wave in the {A} and the A wave of {AV} inflow on Doppler. It adds about 15% of normal filling, and more when the ventricle is stiff or slow to relax. Atrial fibrillation removes it. A fourth heart sound, if there is one, falls here.',
    specialist: 'How much the atrium adds in late diastole depends largely on ventricular compliance. The mitral annulus starts to contract with the atrium and reaches its smallest area just before ventricular systole, which helps the leaflets to meet. Filling is best when the A wave ends as the QRS begins and the mitral valve closes.',
    src: ['summary', 'moss9', 'moss16', 'moss45', 'moss59']
  },
  contraction: {
    name: 'Isovolumetric contraction', valves: ['shut', 'shut'],
    basic: 'The {V} contracts and its pressure rises above the {A} pressure, so the {AV} valve shuts. For a moment all its valves are closed: pressure climbs steeply but the volume cannot change.',
    clinical: 'This follows the QRS. Closure of the mitral valve and then the tricuspid valve gives the first heart sound (M1, then T1). The {AV} valve bulges towards the {A} and makes the c wave.',
    specialist: 'Pressure rises fastest here (dP/dt max). It is used as an index of contractility, but it also depends on heart rate and preload. Long isovolumetric contraction with short ejection suggests systolic dysfunction.',
    src: ['summary', 'moss5', 'moss6', 'feig8']
  },
  rapid: {
    name: 'Rapid ejection', valves: ['shut', 'open'],
    basic: 'Pressure in the {V} passes pressure in the {ART}. The {SL} valve opens and blood leaves quickly. The volume of the {V} falls steeply.',
    clinical: 'A normal {SL} valve opens silently. A click at this moment suggests an abnormal valve, such as a bicuspid aortic valve. The S′ wave on tissue Doppler shows the base moving towards the apex.',
    specialist: 'As the base moves down, the annulus becomes more saddle-shaped and leaflet stress falls. Its descent also enlarges the atrium and draws atrial pressure down after the c wave. The left ventricle twists: the base and the apex turn in opposite directions.',
    src: ['summary', 'moss6', 'moss9', 'moss45']
  },
  reduced: {
    name: 'Reduced ejection', valves: ['shut', 'open'],
    basic: 'The {V} begins to relax and blood leaves more slowly. The T wave of the ECG falls in this phase. Meanwhile the {A} is filling behind the closed {AV} valve.',
    clinical: 'Blood returning to the {A} against the shut {AV} valve builds the v wave. Regurgitation through that valve makes the v wave taller.',
    specialist: 'Late in ejection, ventricular pressure is already a little lower than arterial pressure, and the momentum of the blood keeps it moving forwards. In the right heart this lag is longer because the pulmonary bed has a low impedance.',
    src: ['summary', 'moss5', 'moss16']
  },
  relaxation: {
    name: 'Isovolumetric relaxation', valves: ['shut', 'shut'],
    basic: 'Pressure in the {V} drops below pressure in the {ART} and the {SL} valve shuts. All its valves are closed again: pressure falls quickly while the volume stays the same.',
    clinical: 'Closure of the aortic valve and then the pulmonary valve gives the second heart sound (A2, then P2). The length of this phase is the isovolumetric relaxation time (IVRT). It is long when relaxation is slow and short when atrial pressure is high.',
    specialist: 'Most of the active, energy-dependent relaxation happens here, and pressure falls fastest (dP/dt min). In children the IVRT is corrected for rate by dividing it by the square root of the cycle length in seconds; the normal corrected value is 63 ± 7 ms. Whether the right ventricle has a true isovolumetric relaxation period is debated.',
    src: ['summary', 'moss5', 'moss6', 'moss9', 'feig6']
  },
  filling: {
    name: 'Rapid filling', valves: ['open', 'shut'],
    basic: 'Pressure in the {V} falls below pressure in the {A}, the {AV} valve opens, and blood stored in the {A} rushes in. Most filling happens now, without any help from atrial contraction.',
    clinical: 'This is the E wave of {AV} inflow and the y descent of the {A}. A third heart sound, about 150 ms after the second, falls here. It is common and normal in younger children and adolescents, but in adults it is more likely to mean raised filling pressure.',
    specialist: 'Filling is partly suction: continued relaxation, recoil and untwisting of the left ventricle pull blood in at a low atrial pressure. Children rarely show isolated slow relaxation. Diastolic disease in childhood is more often a loss of compliance with relaxation preserved.',
    src: ['summary', 'moss6', 'moss9', 'moss16', 'feig6']
  },
  diastasis: {
    name: 'Diastasis', valves: ['open', 'shut'],
    basic: 'Pressures in the {A} and {V} are nearly equal, so filling almost stops. The {AV} valve is still open. This is the first phase to disappear when the heart beats faster.',
    clinical: 'There is almost no inflow on Doppler between the E and A waves. When the rate rises, diastasis shortens and is lost, then the E and A waves join.',
    specialist: 'Clear forward flow in this phase, called an L wave, is abnormal and suggests delayed relaxation with raised filling pressure. E/A is best read when inflow has nearly stopped before atrial contraction, which is often not the case in young children.',
    src: ['summary', 'moss9', 'moss59']
  }
};

// ---------- labels on the Wiggers diagram, by phase: [moment, words]. The model gives the position and any value.
root.CYCLE_EVENTS = {
  contraction: [['avClose', '{AV} valve shuts'], ['slOpen', '{SL} valve opens'], ['edv', 'End-diastolic volume']],
  rapid: [['slOpen', '{SL} valve opens'], ['peak', 'Peak pressure']],
  reduced: [['peak', 'Peak pressure'], ['slClose', '{SL} valve shuts'], ['esv', 'End-systolic volume']],
  relaxation: [['slClose', '{SL} valve shuts'], ['avOpen', '{AV} valve opens'], ['esv', 'Volume stays the same']],
  filling: [['avOpen', '{AV} valve opens'], ['fill', 'Filling starts']],
  diastasis: [['restP', 'Pressures nearly equal'], ['restV', 'Filling almost stops']],
  atrial: [['avClose', '{AV} valve shuts'], ['edv', 'End-diastolic volume']]
};

// ---------- what each control does and what to look for
root.CYCLE_CONTROLS = {
  rate: {
    name: 'Heart rate', unit: 'per minute',
    up: 'Diastole shortens much more than systole. Diastasis goes first, then the E and A waves join. Each beat fills less, and the coronary arteries have less time to supply the left ventricle.',
    down: 'Diastole lengthens, so diastasis is longer and each beat fills more. Cardiac output still falls because there are fewer beats.',
    note: 'The model has no reflexes. In exercise, contractility rises and blood vessels in muscle open, so stroke volume is better kept than you see here.', src: ['moss6', 'bombardini']
  },
  preload: {
    name: 'Preload', unit: 'filling pressure',
    up: 'The ventricle starts from a larger volume and ejects more. The loop widens to the right. The gain gets smaller at high volumes because the filling curve becomes steep, so pressure rises more than volume.',
    down: 'The ventricle starts smaller and ejects less, and blood pressure falls. This is the pattern of dehydration or blood loss.',
    note: 'In a stiff ventricle, extra volume adds little output and can cause pulmonary oedema.', src: ['summary', 'moss5']
  },
  afterload: {
    name: 'Afterload', unit: 'vascular resistance',
    up: 'Pressure must rise higher before the {SL} valve opens, and less blood is ejected. The loop becomes tall and narrow, and the end-systolic volume rises.',
    down: 'Blood is ejected against less pressure, so stroke volume rises. The benefit is larger when contractility is poor: lower contractility first, then lower afterload, and compare.',
    note: 'Newborns and patients with heart failure are especially sensitive to a rise in afterload.', src: ['summary', 'moss4', 'moss5']
  },
  contractility: {
    name: 'Contractility', unit: 'strength of contraction',
    up: 'The end-systolic line becomes steeper. The ventricle empties further, so stroke volume, ejection fraction and dP/dt max rise.',
    down: 'The end-systolic line becomes flatter. More blood is left behind, and ejection fraction and dP/dt max fall.',
    note: 'The model shows the immediate effect only. A failing heart later retains fluid and dilates, which would move the loop to the right.', src: ['summary', 'moss5']
  },
  relaxation: {
    name: 'Relaxation', unit: 'speed of relaxation',
    up: 'Pressure falls faster after ejection, so the {AV} valve opens sooner and early filling has more time.',
    down: 'Pressure falls slowly, so the IVRT lengthens, the E wave shrinks and filling depends more on the atrium. E/A falls.',
    note: 'This changes the speed of relaxation, not stiffness. To imitate the pattern the model also makes the atrium contract harder.', src: ['summary', 'moss9', 'feig6']
  }
};

root.CYCLE_BREATH = {
  out: 'Breathing out: the aortic and pulmonary valves shut close together, so S2 sounds nearly single.',
  in: 'Breathing in: more blood returns to the right heart and the pulmonary bed offers less impedance, so the right ventricle ejects for longer. P2 comes later and S2 splits.',
  src: ['moss6'], check: true
};

// ---------- fuller notes. Each depth has its own list of points; a topic without an entry at a depth is not shown there.
root.CYCLE_TOPICS = [
  {
    id: 'frame', title: 'How the cycle works',
    basic: ['Blood only moves when there is a pressure difference, and valves only let it move one way. Every valve in the diagram opens or shuts at a point where two pressure lines cross.', 'Systole is the time the ventricle contracts and ejects. Diastole is the time it relaxes and fills. At 60 beats per minute about one third of the beat is systole and two thirds is diastole.', 'Blood crosses the mitral and tricuspid valves in diastole, and the aortic and pulmonary valves in systole.'],
    clinical: ['The order of events is always electrical, then mechanical: P wave then atrial contraction, QRS then ventricular contraction, T wave then relaxation.', 'Measure systole at the bedside from S1 to S2, and diastole from S2 to the next S1. In tachycardia the two become nearly equal and are harder to tell apart.'],
    specialist: ['Dividing the beat into neat phases is a simplification. Ventricular pressure starts to fall during ejection, and some segments begin to relax before others have finished contracting.', 'The ventricle turns filling into pressure work, and the arteries turn that into flow. The same stroke volume can therefore cost very different amounts of work on the two sides of the heart.'],
    src: ['summary', 'moss5', 'moss6', 'moss9']
  },
  {
    id: 'atrial', title: 'Atrial pressure waves',
    basic: ['Atrial pressure has three small peaks: a when the atrium contracts, c when the ventricle starts to contract, and v as the atrium fills behind the closed valve.', 'After a comes the x descent as the atrium relaxes. After v comes the y descent as the valve opens and the atrium empties.', 'Turn on “Low pressures” above the diagram to see them clearly.'],
    clinical: ['In the left atrium the v wave is normally taller than the a wave. In the right atrium the a wave is the taller, by about 2 to 3 mmHg in children.', 'A tall a wave means the atrium is pushing against resistance: a narrowed atrioventricular valve or a stiff ventricle. A tall v wave suggests regurgitation through that valve.', 'The jugular venous pulse shows the right atrial waves.'],
    specialist: ['Normal mean left atrial pressure is about 6 to 10 mmHg and is a few mmHg above the right. In the left atrium neither wave is normally more than 5 mmHg above the mean.', 'Causes of a tall left atrial a wave include mitral stenosis, a supravalvar mitral ring, aortic stenosis and coarctation.'],
    src: ['summary', 'moss6', 'moss16']
  },
  {
    id: 'sounds', title: 'Heart sounds and splitting of S2',
    basic: ['S1 is the closing of the mitral and tricuspid valves. S2 is the closing of the aortic and pulmonary valves. Normal valves open silently.', 'On breathing in, S2 splits into A2 and then P2. Set breathing to “In” and turn the sound on to hear the gap widen.'],
    clinical: ['Left-sided valves close just before right-sided ones: M1 then T1, and A2 then P2.', 'Louder S1: tachycardia, hyperthyroidism, mitral stenosis, atrial septal defect. Softer S1: long PR interval, poor left ventricular function, a thick chest wall, pericardial effusion, mitral regurgitation.', 'A large atrial septal defect splits S2 widely with little change on breathing. Right bundle branch block splits it widely but breathing still changes it. In severe aortic stenosis A2 can come after P2, so the split is heard on breathing out.', 'S3 can be normal in the young. S4 is never normal: it means the atrium is filling a stiff ventricle.', 'An opening snap suggests fused atrioventricular valve leaflets, as in rheumatic mitral stenosis.'],
    specialist: ['S1 has four components, but only M1 and T1 are usually audible. The first and last are low-frequency vibrations of the ventricle and of blood in the great arteries.', 'Hearing a normal split S2 in a newborn is reassuring. It makes pulmonary or aortic atresia, common arterial trunk, transposition and hypoplastic left heart unlikely, but it does not exclude them. It is hard to hear above 120 beats per minute, when breathing changes right ventricular volume by only a few millilitres.', 'S4 falls more than 70 ms after the start of the P wave and before the QRS. When the rate is fast or the PR interval is long, S3 and S4 can merge into a summation gallop.'],
    src: ['summary', 'moss6', 'moss46']
  },
  {
    id: 'loop', title: 'Reading the pressure-volume loop',
    basic: ['The loop plots pressure against volume and runs anticlockwise, once for each beat.', 'Bottom edge: filling. Right edge: isovolumetric contraction. Top edge: ejection. Left edge: isovolumetric relaxation.', 'The width of the loop is the stroke volume.'],
    clinical: ['More preload widens the loop to the right. More afterload makes it taller and narrower. More contractility moves its left edge further left.', 'Ejection fraction is the width of the loop divided by the end-diastolic volume. It changes with loading, so it is not a pure measure of contractility.'],
    specialist: ['The end-systolic pressure-volume relationship (ESPVR) is close to a straight line at a steady level of contractility. Its slope is the maximal elastance.', 'The end-diastolic pressure-volume relationship (EDPVR) is curved: the fuller the ventricle, the stiffer it behaves.', 'Effective arterial elastance (Ea) is end-systolic pressure divided by stroke volume. With a normal ejection fraction, ventricular elastance is about twice Ea. In heart failure the ratio falls and the ventricle and arteries become uncoupled.', 'The area inside the loop is the external stroke work.'],
    src: ['summary', 'moss5']
  },
  {
    id: 'right', title: 'The right heart',
    basic: ['Both ventricles eject the same volume, but the right does it at about one fifth of the pressure because the lungs offer little resistance. Choose “Right heart” to compare.'],
    clinical: ['The right ventricle is very sensitive to pressure: a small rise in afterload makes it work much harder.', 'Tricuspid closure follows mitral closure, and pulmonary closure follows aortic closure.'],
    specialist: ['The right ventricular loop is closer to a trapezium than a rectangle, with short isovolumetric phases and much less external work.', 'Forward flow through the pulmonary valve continues after right ventricular pressure has dropped below pulmonary artery pressure. This lag, or hangout interval, is why the presence of a true isovolumetric relaxation period is debated.', 'Small rises in afterload cause large rises in workload, and the loop becomes more like that of the left ventricle.'],
    src: ['summary', 'moss5', 'moss6']
  },
  {
    id: 'oxygen', title: 'Oxygen supply and demand',
    basic: ['The muscle of the left ventricle gets most of its own blood in diastole, when it is relaxed. A fast heart rate shortens diastole, so supply falls just as demand rises.'],
    clinical: ['Three things reduce supply: a short diastole, a low diastolic blood pressure and a high left ventricular diastolic pressure.', 'Tachycardia may be poorly tolerated in severe aortic stenosis for this reason.'],
    specialist: ['Turn on “Supply and demand” in the diagram. The diastolic pressure-time index (DPTI) is the area between the aortic and left ventricular curves in diastole and estimates subendocardial supply. The systolic pressure-time index (SPTI) is the area under the left ventricular curve in systole and estimates demand.', 'In aortic stenosis, a DPTI/SPTI ratio below about 0.4 to 0.5 is generally taken as the level at which subendocardial ischaemia becomes more likely. The threshold of 10 that is used when arterial oxygen content is included came from work in dogs. Treat both as teaching indices, not clinical cut-offs.'],
    src: ['summary', 'moss46']
  },
  {
    id: 'interaction', title: 'How the ventricles affect each other',
    clinical: ['The ventricles share a septum, a pericardium and muscle fibres, so a problem on one side changes the other.', 'In pulmonary hypertension the septum moves towards the left ventricle in diastole. The left ventricle then fills less easily in early diastole and depends more on the atrium.'],
    specialist: ['Left ventricular contraction makes a large contribution to right ventricular pressure. In experiments the right ventricle still generated pressure when its free wall was electrically isolated.', 'Normal inspiratory splitting of S2 also depends on this interaction. It implies that the septum can still move, and so that left ventricular end-diastolic pressure is low.', 'This model runs the two sides separately, so changing one side does not move the other.'],
    src: ['summary', 'moss5', 'moss6']
  },
  {
    id: 'timing', title: 'Timing faults: dyssynchrony',
    clinical: ['The heart pumps best when the atria, the two ventricles and the walls of each ventricle contract in the right order. Heart block, bundle branch block and pacing can disturb this.'],
    specialist: ['Atrioventricular: if the delay is too short, the A wave is cut off by ventricular contraction. If it is too long, E and A join and the mitral valve may leak in late diastole.', 'Interventricular: compare the time from QRS onset to ejection in the right and left outflow tracts.', 'Intraventricular: in the classic pattern with left bundle branch block, the septum contracts early (septal flash) while the opposite wall is stretched. The late wall then contracts and pushes the septum back.'],
    src: ['summary', 'moss9'], check: true
  },
  {
    id: 'age', title: 'From fetus to adult',
    basic: ['A baby’s heart is small and beats fast. Stroke volume cannot rise much, so the heart rate matters most for output. Change the age above to compare.'],
    clinical: ['At birth, pulmonary vascular resistance falls and systemic vascular resistance rises. The work of the right ventricle falls and that of the left rises.', 'In the first weeks the A wave can be larger than the E wave. By about 3 months the pattern becomes like that of a child, with a larger E wave.'],
    specialist: ['Before birth the ventricles work in parallel, and the right ejects more than half of the combined output. The fetal ventricle is stiff, responds poorly to volume and is very sensitive to afterload. Its energy comes mainly from glucose.', 'Immature calcium handling by the sarcoplasmic reticulum explains the slow relaxation of the newborn: E/A below 1, E′/A′ below 1 and a long IVRT.', 'From about 3 years of age, normal E/A is 2.3 ± 0.6 and A wave duration is 140 ± 21 ms.', 'There is no fetal preset, because this model cannot show two ventricles working in parallel.'],
    src: ['summary', 'moss4', 'moss9', 'moss10']
  },
  {
    id: 'echo', title: 'Time intervals and indices',
    clinical: ['Ejection fraction, stroke volume and cardiac output are in the table below the controls. Watch which ones move when you change one control at a time.'],
    specialist: ['Myocardial performance index = (IVCT + IVRT) / ejection time. Normal adult values are 0.39 ± 0.05 for the left ventricle and 0.28 ± 0.04 for the right.', 'It rises in systolic dysfunction (longer IVCT, shorter ejection) and in diastolic dysfunction (longer IVRT).', 'The systolic to diastolic duration ratio rises with heart rate and with ventricular dysfunction.'],
    src: ['moss9', 'feig8']
  },
  {
    id: 'flags', title: 'Red flags',
    clinical: ['Severe aortic stenosis with tachycardia: a short diastole can starve the subendocardium. Tachycardia may be poorly tolerated.', 'Restrictive filling: the ventricle fills early and then abruptly stops. Both dehydration and too much fluid are risky.', 'Newborns and patients with heart failure: a sharp rise in afterload can cause low cardiac output.'],
    specialist: ['Severe aortic stenosis is defined by an indexed valve area of 0.6 cm²/m² or less, together with velocity and gradient.', 'In restrictive cardiomyopathy the ventricular trace may show a dip and plateau (“square root sign”), with little or no atrial contribution. Left ventricular end-diastolic pressure tends to be 20 to 27 mmHg, but it can look only mildly raised in a dehydrated patient.', 'In tachycardia with ventricular dysfunction, systole can take up more of the beat than diastole and filling fails.', 'These states are described here but are not yet simulated.'],
    src: ['summary', 'moss5', 'moss9', 'moss46', 'moss59']
  }
];

root.CYCLE_QUIZ = [
  { q: 'Which valves are open during isovolumetric contraction?', o: ['None of the four', 'Mitral and tricuspid', 'Aortic and pulmonary', 'Mitral only'], a: 0, why: 'All four valves are shut, so pressure rises while volume stays the same.', show: 'contraction', src: ['summary'] },
  { q: 'What does the first heart sound mark?', o: ['Closure of the aortic and pulmonary valves', 'Opening of the aortic valve', 'Closure of the mitral and tricuspid valves', 'Rapid filling'], a: 2, why: 'The atrioventricular valves shut as ventricular pressure passes atrial pressure.', show: 'contraction', src: ['moss6'] },
  { q: 'The heart rate rises from 75 to 130 per minute. What shortens most?', o: ['Systole', 'Diastole', 'Both equally', 'The QRS complex'], a: 1, why: 'Diastole gives up far more time than systole, and diastasis is lost first.', show: 'diastasis', src: ['moss6', 'bombardini'] },
  { q: 'What causes the v wave of atrial pressure?', o: ['Atrial contraction', 'Atrial filling against a closed atrioventricular valve', 'Opening of the atrioventricular valve', 'The T wave'], a: 1, why: 'Blood keeps returning to the atrium during ventricular systole while the valve below it is shut.', show: 'reduced', src: ['moss16'] },
  { q: 'Which change makes the pressure-volume loop taller and narrower?', o: ['More preload', 'More afterload', 'More contractility', 'Faster relaxation'], a: 1, why: 'The ventricle must reach a higher pressure and ejects less, so the end-systolic volume rises.', src: ['moss5'] },
  { q: 'Why does S2 split on breathing in?', o: ['The aortic valve closes later', 'Right ventricular ejection lasts longer, so P2 is delayed', 'The mitral valve closes earlier', 'The heart rate falls'], a: 1, why: 'More venous return and a lower pulmonary impedance prolong right ventricular ejection.', show: 'relaxation', src: ['moss6'] },
  { q: 'A 60-year-old has a sound just before S1. What does it suggest?', o: ['A normal finding at any age', 'A stiff ventricle', 'Mitral regurgitation', 'An atrial septal defect'], a: 1, why: 'This is S4. It is caused by atrial contraction into a stiff ventricle and is never normal.', show: 'atrial', src: ['moss6'] },
  { q: 'What is the usual mitral E/A ratio in a healthy newborn?', o: ['Below 1', 'About 1.5', 'About 2.3', 'Above 3'], a: 0, why: 'Relaxation is immature, so the ventricle relies more on atrial contraction. The childhood pattern appears by about 3 months.', show: 'atrial', src: ['moss9'] }
];

root.CYCLE_LIMITS = [
  'The curves come from a teaching model, not from patient recordings. The model has no reflexes, no breathing cycle and no link between the two sides of the heart.',
  'Heart sounds are computer-generated and pitched a little higher than real ones, so that a phone speaker can play them.',
  'The ECG, the PR interval at each age, the gap between M1 and T1 and the amount of splitting are schematic.',
  'The adult model fills a little more from atrial contraction (about 19%) than the 15% given in Moss & Adams, ch. 59.',
  'Changing the age changes the curves and numbers. The 3D heart stays an adult heart.',
  'Flow is given in ml per second from the model. Doppler measures velocity, so E/A here is a ratio of flows and is only close to the Doppler value.'
];
if (typeof module !== 'undefined') module.exports = root;
})(typeof window === 'undefined' ? {} : window);
