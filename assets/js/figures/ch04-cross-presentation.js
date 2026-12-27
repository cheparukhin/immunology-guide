// ch04-cross-presentation · Figure 4.3 "Cross-presentation", on the Focus kit (assets/js/focus/).
// FIGURE-AUDIT §1: stepper; route B starts in the phagosome. §4 rules 2, 3, 5, 8, 11, 14, 17, 22.
//
// The stage follows one specialist dendritic cell. In the tumor it eats debris and danger signals
// from a dying tumor cell; a lymphatic vessel carries it to the lymph node that drains the tumor,
// where the same cell, now mature, meets a helper and a killer T cell, docked in two notches between
// its processes on a side the window's lines reach over clear ground. A rectangular window magnifies
// that contact (the chapter's three-signals window: T cells above, the dendritic cell below, at nm
// scale); until the cell is in the node it is an empty frame with a hint of what it will show. Inside
// the cell every route out of the phagosome ends in the groove it loads: route A to class II, always;
// route B, the cross-presentation route, through the class I pathway (the proteasome) to two of the
// three class I.
//   Step 1  the tumor cell bursts, spilling debris and danger signals; the cell engulfs a fragment
//           (its membrane closing round one, another in a phagosome), leaves along the vessel and
//           appears mature in the node; the window, as context, shows class II with tumor peptide and
//           class I with self only.
//   Step 2  both T cells dock. The helper's receptor seats on class II (ring and "+"). The killer's
//           finds only self on class I, so no close contact forms: its membrane stays held off,
//           the receptor hanging a visible gap above the groove and CD28 above B7 (dashed "no
//           signal" rings); CD8 stays on class I's α3, whatever the peptide. The killer moves on.
//   Step 3  with the switch on, route B runs: tumor peptide reaches 2 of the 3 class I, the killer
//           comes back, its membrane comes down, the same receptor seats (ring and "+") and CD28
//           binds B7 ("+"). Off: the step-2 outcome; the killer tries again, is held off, moves on.
// Captions are the draft's (content/drafts/04-presentation.md). Hover, tap or keyboard names every
// part (F.namer). Nothing moves on its own; reduced motion lands on end states.
//
// Every part is the kit's. The figure composes some of them itself: tissuePiece() (the tumour, a piece of tissue with
// its own edge that runs off the plate's side), sac() (the phagosome in the window, with what is left of the debris in
// it) and the T cells docked in the dendritic cell's notches, each on the pin its receptor reads. The node is the kit's
// bean, the vessel opening through its capsule; on a wide stage the window lies over its right side. The dendritic
// cells' seeds were searched for notches that hold a T cell clear of every process. Local helpers: drive() (a seek-safe
// tween of a render function, for the peptides on the routes, the cup and the cell in the vessel) and path helpers.
import * as F from '../focus/index.js';

const ID = 'ch04-cross-presentation';
const { INK, ROLE } = F;
const MOVE = F.EASE.move;
const ARRIVE = 4.5;     // nm: how far above the synapse the T cells' membranes start, arriving
const HELD = 4;         // nm: the killer's membrane held off when its receptor finds only self (the gap)
const NEAR = 0.45;      // how near the killer's receptor comes to a self peptide in the node, as a share of where it rests
const CUP = [0.94, 0.56];   // how far round its scrap the eating cell's two lips have come, at rest: one runs ahead of the other

// ------------------------------------------------------------------ layouts (1 unit = 1 px)
const LAYOUTS = { desktop: { w: 1152, h: 652 }, tablet: { w: 600, h: 924 }, compact: { w: 328, h: 996 } };

// ------------------------------------------------------------------ text (captions are the draft's)
const NAMES = {
  tumor: ['Dying tumor cell', 'It spills its contents as it dies, danger signals among them.'],
  debris: ['Tumor-cell debris', 'Pieces of the burst cell, holding its proteins.'],
  danger: ['Danger signals', 'Contents released by dying cells. Sensing them, the dendritic cell matures.'],
  dcT: ['Specialist dendritic cell, immature', 'Eating debris in the tumor; it makes none of the tumor’s proteins itself.'],
  phagoT: ['Phagosome', 'A bubble of membrane round the debris it engulfed.'],
  info: ['cDC1', 'Immunologists call this kind cDC1 (type 1 conventional dendritic cell).'],
  vessel: ['Lymphatic vessel', 'Carries lymph, and the cells in it, from the tumor to the lymph node that drains it; valves keep the flow one way.'],
  transit: ['The same dendritic cell, traveling', 'Maturing on the way: it takes up much less of the fluid around it and raises its MHC and B7.'],
  dcN: ['The same dendritic cell, now mature', 'Matured by the danger signals: it takes up much less of the fluid around it and has raised its MHC molecules and B7.'],
  helper: ['Helper T cell (CD4)', 'Naive; its receptor fits the tumor peptide on class II. Recognizing it, the helper also licenses this cell (CD40L on CD40) to prime killer T cells.'],
  killerWait: ['Killer T cell (CD8)', 'Naive; its receptor fits a tumor peptide, but only on class I.'],
  killerNo: ['Killer T cell (CD8)', 'Its receptor fits a tumor peptide, but this cell’s class I shows only self: it is not primed, and moves on.'],
  killerYes: ['Killer T cell (CD8)', 'Its receptor seats on the tumor peptide on class I, and its CD28 on B7: it is primed.'],
  mhc2: ['MHC class II', 'Shows peptides from what the cell took in: here a tumor peptide from the debris. Read by helper T cells.'],
  mhc1Self: ['MHC class I', 'Shows peptides of proteins the cell makes itself: here only self. Read by killer T cells.'],
  mhc1Tumor: ['MHC class I', 'Now holds a tumor peptide, routed from the phagosome by cross-presentation.'],
  tcrH: ['T-cell receptor', 'The helper’s: it reads the peptide held in class II.'],
  tcrKNo: ['T-cell receptor', 'The killer’s: it finds only a self peptide on class I, so it does not seat.'],
  tcrKYes: ['T-cell receptor', 'The killer’s: it seats on the tumor peptide in class I.'],
  cd4: ['CD4', 'The helper’s co-receptor: binds class II beside the receptor.'],
  cd8: ['CD8', 'The killer’s co-receptor: binds class I at its α3 domain, beside the receptor, whatever the peptide.'],
  b7: ['B7', 'The confirmation signal a mature dendritic cell raises, read by CD28 on the T cell (“Two-factor authentication”, below).'],
  cd28Off: ['CD28', 'The killer’s confirmation receptor. Held off with its receptor, it cannot reach B7.'],
  cd28On: ['CD28', 'The killer’s confirmation receptor: bound to B7, it sends the confirming “+”.'],
  c28Off: ['No confirmation', 'CD28 does not reach B7: no signal (the dashed ring).'],
  c28On: ['Confirmation', 'CD28 bound to B7: the “+” is the confirmation signal.'],
  phago: ['Phagosome', 'The engulfed debris, broken down, with some of the cell’s own protein (green); peptides load onto class II here.'],
  prot: ['Proteasome', 'The class I pathway. On the main known route, engulfed protein leaves the phagosome, is cut here, and TAP carries the peptides into the ER or back into the phagosome, where class I is loaded.'],
  routeA: ['Route A', 'Phagosome to class II: the ordinary rule for engulfed material.'],
  routeB: ['Cross-presentation route', 'Phagosome to the class I pathway: specialist dendritic cells send some engulfed material this way.'],
  ringH: ['Recognition', 'The receptor’s loops sit on the peptide: the “+” is the recognition signal.'],
  offK: ['No recognition', 'The receptor does not fit self, so it is held off: no signal (the dashed ring).'],
};

// ------------------------------------------------------------------ geometry per layout
// Tumor: edge is the tissue's outline and nests its packed cells, both running off the plate where they pass its side.
// Window: xII, xB7 and kI are px from the split between the two T cells (cx); turn is the radius at which each T cell's
// edge curves up beside it. Node: dock holds the directions of the two contacts, src the box round them that the window
// magnifies ([x0, y0, x1, y1] from the cell's centre), aim the direction of the process its label points at; medulla:
// whether the paler field by the hilum shows (on a wide stage the window would cut it in half). Eating:
// cup is [the direction the eating cell faces, its scrap's radius, which lip leads].
function geom(name) {
  if (name === 'desktop') {
    return {
      name, narrow: false,
      tumor: {
        caps: [24, 40], edge: [[-60, 112], [60, 112], [150, 104], [262, 112], [290, 160], [288, 224], [276, 290], [287, 350], [285, 412], [242, 466], [214, 520], [192, 576], [176, 640], [176, 700], [-60, 700]],
        cell: [124, 142, 50], tear: 48, nests: [
          { cell: 21, seed: 6, pts: [[-26, 74], [70, 70], [180, 72], [292, 76], [298, 176], [246, 196], [120, 196], [40, 190], [-26, 196]], clear: [[196, 214, 46], [60, 222, 26]] },
          { cell: 19, seed: 3, pts: [[-26, 552], [40, 542], [110, 548], [168, 562], [206, 602], [198, 690], [-26, 690]] },
        ],
        stars: [[210, 178, 7.5, 10], [168, 222, 6.5, 130], [226, 222, 6.5, 250], [244, 270, 6, 60], [116, 306, 6, 190]],
        debris: [[192, 246, 10, 1], [162, 302, 7, 2], [208, 286, 5.5, 3]],
        dc: [112, 404, 45, 6], cup: [-62, 12, 1], phago: [0.62, 0.14, 0.27],
        lab: {
          tumor: { x: 24, y: 234, gloss: ['burst, spilling debris', 'and danger signals'] },
          phago: { x: 274, y: 386, anchor: 'end', name: 'Engulfed debris', gloss: ['in a phagosome'] },
          dc: { x: 24, y: 498, name: 'Specialist dendritic cell', gloss: ['immature, eating debris'] },
        },
      },
      vessel: { pts: [[176, 440], [218, 457], [264, 451], [308, 424], [346, 398]], w: 28, valves: [0.6], transit: 0.36, tr: 8,
        lab: { x: 232, y: 552, gloss: ['to the lymph node', 'that drains the tumor'], at: 0.5 } },
      node: { cx: 462, cy: 312, rx: 150, ry: 248, hilum: 62, follicles: [216, 251, 287], fr: 0.17, core: [0.86, 0.88], caps: [462, 40, 'middle'], dc: [418, 314, 46, 185], rT: 21, dock: [-36, 36], nucleus: [-0.16, 0], wait: [[-22, -96], [18, 82]], leave: 13, sac: [-0.46, 0.42, 0.2],
        crowd: [[492, 210, 17, 'cd8'], [366, 424, 18, 'cd4'], [406, 174, 14.5, 'cd8']],
        src: [21, -72, 92, 70], lab: { x: 441, y: 468, anchor: 'middle', name: ['Same cell,', 'now mature'], gloss: ['matured by', 'danger signals'], clear: [394, 453, 94, 70] } },
      win: { x: 548, y: 66, w: 580, h: 494, s: 8, split: 0.395, turn: 25, tFace: 114, xII: -131, xB7: 57, kI: [150, 242, 304],
        ph: [0.45, 0.63, 50], pr: [0.725, 0.55, 3.6], conn: 'left', labels: 'row',
        m1Gloss: { self: ['self peptide', 'on all 3'], tum: ['tumor peptide', 'on 2 of 3'] } },
      out: { y: 594, x: [548, 800], killNo: ['class I shows only self: nothing fits; it moves on'] },
    };
  }
  if (name === 'tablet') {
    return {
      name, narrow: true,
      tumor: {
        caps: [16, 30], edge: [[-60, 90], [60, 84], [140, 80], [190, 50], [320, 44], [440, 50], [520, 88], [660, 96], [660, 178], [560, 188], [470, 182], [404, 204], [330, 222], [240, 214], [180, 236], [90, 246], [-60, 242]],
        cell: [98, 124, 42], tear: 6, nests: [{ cell: 18, seed: 4, pts: [[-26, 58], [60, 54], [150, 56], [150, 84], [120, 176], [40, 168], [-26, 174]], clear: [[172, 128, 40]] },
          { cell: 17, seed: 9, pts: [[506, 68], [560, 60], [626, 62], [626, 196], [576, 192], [530, 160], [500, 112]] }],
        stars: [[166, 92, 6.5, 10], [176, 160, 6, 130], [212, 104, 6, 250], [232, 164, 5.5, 60], [206, 142, 5, 190]],
        debris: [[196, 122, 9, 1], [220, 134, 6, 2], [196, 176, 5, 3]],
        dc: [306, 142, 38, 6], cup: [188, 10.5, -1], phago: [0.46, 0.2, 0.28],
        lab: {
          tumor: { x: 16, y: 200, gloss: ['burst, spilling debris', 'and danger signals'] },
          phago: { x: 376, y: 104, name: 'Engulfed debris', gloss: ['in a phagosome'] },
          dc: { x: 196, y: 66, name: 'Specialist dendritic cell', gloss: ['immature, eating debris'] },
        },
      },
      vessel: { pts: [[354, 186], [381, 205], [396, 232], [400, 262], [398, 286]], w: 27, valves: [0.5], transit: 0.33, tr: 7.4,
        lab: { x: 440, y: 214, gloss: ['to the lymph node', 'that drains the tumor'], at: 0.52 } },
      node: { cx: 302, cy: 364, rx: 228, ry: 110, hilum: 14, follicles: [-92, -31], fr: 0.2, caps: [16, 290], dc: [186, 380, 38, 151], rT: 17, dock: [-126, -54], nucleus: [-0.04, 0.13], medulla: true, wait: [null, [128, -5]], leave: 10, sac: [0.46, 0.54, 0.19], aim: 60,
        crowd: [[394, 334, 15, 'cd4'], [434, 368, 14, 'cd8'], [478, 352, 14, 'cd4']],
        src: [-62, -78, 62, -15], lab: { x: 280, y: 426, name: 'Same cell, now mature', gloss: ['matured by danger signals'] } },
      win: { x: 16, y: 488, w: 568, h: 372, s: 5.7, split: 0.4, turn: 19, tFace: 96, xII: -116, xB7: 48, kI: [134, 222, 298],
        ph: [0.43, 0.58, 36], pr: [0.72, 0.48, 2.3], conn: 'top', labels: 'row',
        m1Gloss: { self: ['self peptide', 'on all 3'], tum: ['tumor peptide', 'on 2 of 3'] } },
      out: { y: 888, x: [16, 300], killNo: ['class I shows only self: nothing fits;', 'it moves on'] },
    };
  }
  return {
    name, narrow: true, compact: true,
    tumor: {
      caps: [16, 28], edge: [[-60, 52], [50, 46], [130, 47], [178, 50], [206, 60], [250, 80], [320, 96], [388, 96], [388, 232], [300, 238], [220, 232], [150, 219], [90, 227], [20, 221], [-60, 226]],
      cell: [230, 121, 39], tear: 158, nests: [{ cell: 16, seed: 4, pts: [[186, 68], [354, 64], [354, 168], [262, 168], [196, 90]], clear: [[162, 148, 32]] }],
      stars: [[172, 108, 5.6, 10], [184, 176, 5.4, 130], [140, 112, 5.2, 250], [136, 176, 5, 60]],
      debris: [[144, 138, 7.5, 1], [158, 178, 5, 2]],
      dc: [70, 148, 32, 6], cup: [-8, 9, 1], phago: [0.2, 0.52, 0.3],
      lab: {
        tumor: { x: 312, y: 190, anchor: 'end', gloss: ['burst, spilling debris', 'and danger signals'] },
        phago: null,
        dc: { x: 16, y: 66, name: 'Specialist dendritic cell', gloss: ['immature, eating debris'] },
      },
    },
    vessel: { pts: [[64, 199], [53, 232], [54, 268], [66, 304], [80, 330]], w: 25, valves: [0.6], transit: 0.32, tr: 5.9,
      lab: { x: 96, y: 254, gloss: ['to the node that drains the tumor'], at: 0.48 } },
    node: { cx: 164, cy: 392, rx: 151, ry: 95, hilum: 172, follicles: [-102, 206], fr: 0.19, caps: [314, 294, 'end'], dc: [222, 384, 32, 151], rT: 14, dock: [-126, -54], nucleus: [-0.04, 0.13], medulla: true, wait: [[-68, 60], [26, 54]], via: [null, [31, 18]], leave: 8, sac: [0.46, 0.54, 0.2], aim: 129,
      crowd: [[106, 346, 13, 'cd8'], [74, 394, 12, 'cd4']],
      src: [-52, -64, 52, -13], lab: { x: 84, y: 449, name: 'Same cell, now mature', gloss: ['matured by danger signals'] } },
    win: { x: 8, y: 504, w: 312, h: 386, s: 4.15, split: 0.381, turn: 13, tFace: 80, xII: -80, xB7: 27, kI: [73.5, 126, 166],
      ph: [0.24, 0.56, 31], pr: [0.88, 0.47, 2.3], conn: 'top', labels: 'cleft',
      m1Gloss: { self: ['self on all 3'], tum: ['tumor on 2 of 3'] } },
    out: { y: 920, x: [16, 16], stacked: 45, killNo: ['class I shows only self: it moves on'] },
  };
}

/** where the packing puts the cells of each layout's nests ([x, y, r]): a long search that always ends the same. of: the sign of the numbers
 *  it was made from (the plate's sides, the tumor cell, the nests); a nest that has been changed since is packed again */
const PACKED = {
  desktop: { of: 2978261374, nests: [[[277.91330794,108.02624388,21.65914622],[273.46454594,148.24202468,21.38457591],[238.23898393,123.54967861,21.6521769],[234.60818261,164.93374718,20.41986967],[205.50831093,99.41909727,20.32618061],[203.00266199,141.09734752,20.22434553],[58.49596039,169.80249792,19.70471914],[29.78284135,102.65152498,22.13979704],[29.65527645,143.78337497,21.62228656],[-7.80060142,119.51018726,21.32325245],[-5.85616153,159.74555735,19.79897612],[70.55597398,86.81631044,16.02530796],[-4.07286968,78.23382736,16.50637595],[167.45710661,90.37377198,15.78910381]],[[163.38926154,679.33276745,20.31969545],[92.24985587,689.8559842,19.49812157],[177.70055575,644.20819827,19.71008337],[141.00933216,649.63289706,19.28188293],[104.27289248,654.05206993,20.12665133],[66.83321188,660.31682895,19.30566334],[-3.534015,673.49029981,19.08535537],[154.22570109,615.55310873,19.64625462],[80.70561278,626.60434842,18.39927069],[12.1448948,640.05123099,20.2697549],[-26.41748245,645.07088956,18.94066463],[132.34385063,587.47523165,18.22949468],[95.79056214,593.34693499,18.10877585],[60.96385672,598.22120819,18.40511783],[25.23749734,604.39553386,20.1844534],[75.30642063,566.21915926,18.02254784],[38.85098635,571.57391898,17.62869789],[3.25624573,573.68708146,20.00194621],[-24.11329177,608.01886313,15.88657931],[35.74648678,669.13771097,14.86715215],[130.27529937,692.17902775,15.26026966],[49.37237795,631.95014325,15.4161478],[175.46538174,591.30414139,14.66466284],[55.24152513,696.42718394,14.49900295],[115.93622285,619.39889884,15.6301116]]] },
  tablet: { of: 101955463, nests: [[[21.03621148,144.89375338,17.2557101],[-11.35736119,153.69037188,18.47047578],[22.92267087,111.51272552,18.38103557],[-39.74947369,135.87538283,17.20095245],[-71.40290901,144.83837564,17.87680413],[-102.83646447,157.96497848,18.37365768],[29.61340673,76.69321153,19.29432144],[-3.63353521,90.2074882,18.01965113],[-132.22942348,138.43334952,18.83863193],[-162.61877908,151.98812521,16.56139449],[-194.77059256,161.55593203,19.1253832],[-29.09130365,66.65888186,19.0723642],[-59.923586,83.30862652,18.34936231],[-93.62313624,89.73894387,16.8238497],[-125.75557114,102.20211589,18.2145419],[-186.99883278,128.52678272,16.60113239],[-222.76786035,139.16175538,19.01491294],[-254.16256553,158.68536943,17.50641658],[-154.4980577,81.46117163,18.68827543],[-186.80455687,93.81822022,17.63575557],[-212.59110366,72.81655985,17.23023394],[-243.6736734,88.83853818,16.5676934],[-266.68295785,128.80659651,13.67183671],[137.64565199,78.14542474,13.66785168],[-86.6838511,58.47152159,13.56994916],[94.24840449,66.85026129,13.88845089],[-219.38413545,104.14967819,13.97761222],[-125.94063194,71.47101732,13.49727485],[-96.33291412,126.13755633,15.28144955],[-12.09458979,121.15010559,16.16988672],[-183.15302405,63.16122419,14.29906979],[-35.88608929,105.54533348,13.67459377],[61.202112,72.2412545,14.64301887],[-160.62061787,117.51717487,13.80694343],[-73.31208952,110.43816067,13.87966479],[48.93141202,154.17541534,13.9857189]],[[525.01491722,112.70216673,16.71004381],[517.91483904,82.65929921,16.13466567],[555.09635934,157.1855032,17.44556977],[555.42034196,124.04500546,17.82374152],[550.11767891,92.28763554,16.42788912],[583.49325348,171.87228683,16.56737379],[581.29551156,105.35126808,16.14320934],[579.17982429,75.34240357,15.86453504],[612.74436871,150.65195279,15.90903757],[607.81367119,119.20410028,15.68751306],[642.21190448,165.84100618,17.8367973],[637.01316017,132.33339385,16.43835903],[634.19793801,101.72181656,16.2647325],[672.50680755,178.65668992,17.00177301],[668.59976424,144.59123059,18.3407182],[659.37177577,85.26927975,15.72830182],[701.8502081,192.02191455,16.89160349],[699.62384057,159.11419978,17.78546243],[695.46542237,125.65611355,16.72839532],[689.60264558,63.30610832,16.02811709],[721.78613309,108.28477603,16.89058794],[753.20792914,187.44219297,15.80552641],[749.83185241,154.50662924,15.99231605],[749.00916647,123.94724752,16.52850457],[749.59151582,91.97917726,17.41839406],[740.24687192,61.04210415,16.96432133],[782.59865084,168.83360229,16.36574237],[776.25490456,137.75419452,15.96875422],[809.65658538,182.43497747,15.85143125],[808.3931291,150.80499516,17.00489512],[805.57721234,118.74338564,15.8004884],[800.43302802,88.69847028,16.63094043],[838.41291241,164.11533182,16.20544786],[834.93666162,129.61500653,17.5069748],[829.88235992,68.96747896,15.78200676],[861.60292279,111.28563729,16.91703098],[780.95925066,200.21778287,14.12856362],[619.69330918,183.72280144,12.79867229],[726.00117873,140.38284307,13.43299149],[857.53035456,75.96115786,13.89905425],[868.3343682,159.06518667,13.22884553],[688.48863574,98.15898801,13.4461265],[609.02085298,74.41654415,15.88980619],[727.20973854,174.07764231,14.15578932],[583.73436132,136.3807475,13.94251161],[637.51786895,67.1821054,14.23244729],[798.5206623,59.68866413,14.29937398],[710.04106497,82.06736942,12.86601754]]] },
  compact: { of: 832537364, nests: [[[732.14990442,127.66235295,14.75656213],[701.42994068,137.7942832,16.90214483],[672.91536688,154.22246047,15.56125918],[646.06057189,163.90948451,14.83160035],[676.24135834,121.6140284,14.94646356],[622.94822271,144.70848804,17.22294922],[594.02765316,155.71278347,15.31012653],[566.57932755,164.48168393,14.78744078],[538.57819826,173.14200057,15.43757241],[709.72783624,81.56969197,15.64533695],[656.62584866,99.20494343,16.63107128],[624.55644526,110.91685038,16.240737],[597.81604554,125.71708087,16.36696781],[568.53017736,135.26981087,16.51494923],[514.0103526,157.7787263,15.17259375],[485.70546455,170.44235729,15.57990624],[661.770491,69.9857134,14.93135988],[576.87301836,103.1005047,16.43312576],[546.17470842,113.06472777,17.16600345],[517.29915849,127.55481751,17.17121697],[459.16470775,150.80381414,16.2571906],[578.66963314,73.50734588,15.11223051],[522.21755241,92.23260699,16.7403819],[493.46863472,106.38004734,16.74288074],[464.28751825,120.34702995,15.82875311],[410.13250393,142.89000863,17.07917091],[380.14343563,154.23786953,15.94591335],[350.99756673,163.37170872,16.54723036],[496.51202186,74.31312665,16.65356581],[468.03935525,89.28096495,15.54529774],[414.81804452,111.14171029,17.05780972],[382.51767349,121.80007481,16.06255378],[300.05763165,156.21976101,16.35682796],[445.53273073,69.78144574,15.50524191],[418.21757152,80.24724278,15.61338644],[390.5409997,93.4745503,14.88373179],[335.11790697,111.11206776,16.53571066],[302.88363383,124.08138546,16.56499469],[364.79146937,74.40428563,14.93020653],[282.65376181,102.35279991,15.01801876],[486.5631949,134.99023477,12.22082813],[261.19758795,77.05947415,13.23883857],[429.50007976,169.57476338,14.52502997],[605.80187064,64.12934024,13.76576507],[687.54894246,96.86012988,12.19726533],[314.08006186,89.19501402,12.71956174],[545.50102147,61.85762228,13.62299204],[628.95620848,78.94882272,13.01601677],[292.84658072,74.15664659,12.30251935],[602.67808866,93.10906366,12.83637405],[362.5899872,103.65317799,12.2917523],[272.31573031,152.46773282,12.08825044],[335.42037765,80.10125226,11.95820746],[389.20493446,65.7242815,12.13004388],[555.27637433,85.80175231,12.95209909],[358.1790779,134.02855425,12.51696411]]] },
};
const sign = (v) => [...JSON.stringify(v)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;

const STYLE = `
[data-figure="${ID}"] .xp-toggle[hidden] { display: none; }
@container fig (max-width: 599.98px) {
  [data-figure="${ID}"] .xp-toggle { flex: 1 1 100%; width: 100%; flex-direction: row-reverse; justify-content: space-between; min-height: 2.75rem; }
}
`;

// ------------------------------------------------------------------ helpers
/** a seek-safe tween of a render function: GSAP sets p (0..1) through a setter, which renders */
function drive(tl, render, { duration = 1, ease = 'none', at } = {}) {
  let v = 0;
  const proxy = {};
  Object.defineProperty(proxy, 'p', { get: () => v, set: (x) => { v = x; render(x); }, enumerable: true });
  tl.fromTo(proxy, { p: 0 }, { p: 1, duration, ease, immediateRender: false }, at);
}
/** a point at fraction p along points sampled evenly by arc length (spline().pts) */
function along(pts, p) {
  const k = Math.max(0, Math.min(1, p)) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(k)), f = k - i;
  return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f];
}
/** pts resampled to n points evenly spaced by length (for a bead's even speed) */
function resample(pts, n = 40) {
  const seg = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1])), tot = seg.reduce((a, b) => a + b, 0);
  const out = [];
  for (let k = 0, i = 0, acc = 0; k < n; k++) {
    const d = (k / (n - 1)) * tot;
    while (i < seg.length - 1 && acc + seg[i] < d) acc += seg[i++];
    const f = seg[i] ? (d - acc) / seg[i] : 0;
    out.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]);
  }
  return out;
}
/** the eating cell's two lips, k of the way to CUP; lead: which of them runs ahead */
const lips = (k, lead) => { const [a, b] = CUP.map((v) => F.lerp(0.1, v, k)); return lead > 0 ? [a, b] : [b, a]; };
/** what a tween from a to b goes through: straight, or along a curve by way of a point */
const arc = (a, via, b) => { const pts = via ? resample(curve([a, via, b]), 12) : [b], [x, y] = [0, 1].map((k) => pts.map((q) => q[k])); return via ? { keyframes: { x, y, easeEach: 'none' } } : { x: x[0], y: y[0] }; };
const lenOf = (pts) => pts.reduce((s, q, i) => (i ? s + Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) : 0), 0);
const curve = (ctrl, n = 48) => F.spline(ctrl, n).pts.map(([x, y]) => [x, y]);

// ------------------------------------------------------------------ local parts
/** a peptide of the tumour's, mutated: beads at pts, grey, the changed one vermilion, larger and raised a little toward the top of the page; r a bead's radius */
function mutated(p, pts, r) {
  const i = Math.floor(pts.length / 2), a = pts[i - 1], b = pts[Math.min(i + 1, pts.length - 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = ((b[0] < a[0] ? -1 : 1) * 0.55 * r) / l;
  return F.beadChain(p, { pts: pts.map(([x, y], j) => (j === i ? [x + (b[1] - a[1]) * k, y - (b[0] - a[0]) * k] : [x, y])), r, role: 'pep', marks: [{ i, role: 'hot', r: 1.25 }] }).grp;
}
/** one strung along a route's points about the fraction t, of n beads */
function onRoute(p, pts, t, n, r) {
  const len = lenOf(pts), pitch = 2.35 * r;
  return mutated(p, Array.from({ length: n }, (_, i) => along(pts, t + ((i - (n - 1) / 2) * pitch) / len)), r);
}
/** one lying loose: a short bowed string about (x, y), lying along ang */
function peptideAt(p, x, y, ang, n, r, bow = 0.5) {
  const pitch = 2.35 * r, pts = Array.from({ length: n }, (_, i) => { const u = i - (n - 1) / 2; return F.polar(...F.polar(x, y, u * pitch, ang), bow * r * (u * u * 0.7 - 1), ang + 90); });
  return mutated(p, pts, r);
}
/**
 * The phagosome in the window: a bubble of the cell's own membrane round what is left of the debris. Scraps of the dead
 * cell not yet broken down (plum), tumor peptides cut from it (grey, the changed residue vermilion) and a little of the cell's own protein (green).
 */
function sac(p, { x, y, r, th, bead }) {
  const wob = (k) => Array.from({ length: 72 }, (_, i) => { const t = (i / 72) * 2 * Math.PI; return [x + Math.cos(t) * r * k * (1 + 0.028 * Math.sin(2 * t + 0.7) + 0.016 * Math.sin(3 * t + 2)), y + Math.sin(t) * r * k * (1 + 0.028 * Math.sin(2 * t + 0.7) + 0.016 * Math.sin(3 * t + 2))]; });
  const grp = F.g(p), pts = wob(1), ri = r - th / 2, at = (u, v) => [x + u * ri, y + v * ri];
  F.el('path', { d: F.polyD(pts, true), fill: F.mix(F.tone('dc').wash, INK.paper, 0.62) }, grp);
  F.membranePath(grp, pts, th, F.membraneTone('dc', 'subject'), { level: 'bands', closed: true });
  for (const [u, v, k, seed] of [[-0.46, -0.46, 0.33, 2], [0.56, 0.4, 0.28, 5], [-0.56, 0.36, 0.22, 8]]) { const [cx, cy] = at(u, v); F.cellDebris(grp, { x: cx, y: cy, r: ri * k, seed }); }
  for (const [u, v, k, seed] of [[0.64, -0.24, 0.14, 3], [0.44, 0.0, 0.085, 6]]) { const [cx, cy] = at(u, v); F.foldedProtein(grp, { x: cx, y: cy, rx: ri * k * 1.2, ry: ri * k, seed, beads: false, role: F.CELL.dc.nuc }); }
  for (const [u, v, ang, n] of [[0.2, -0.63, 8, 4], [-0.14, -0.06, -14, 5], [0.0, 0.62, 14, 4]]) { const [cx, cy] = at(u, v); peptideAt(grp, cx, cy, ang, n, bead); }
  return grp;
}
/** an outline through a few points, however far apart, rounded and a little uneven (by u px): a closed polygon */
function outline(pts, u = 0) {
  const n = pts.length, at = (i) => pts[(i + n) % n], dir = (i) => { const a = at(i - 1), b = at(i + 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const segs = pts.map((b, i) => { const c = at(i + 1), h = Math.hypot(c[0] - b[0], c[1] - b[1]) / 3, [s, t] = [dir(i), dir(i + 1)]; return [b[0] + s[0] * h, b[1] + s[1] * h, c[0] - t[0] * h, c[1] - t[1] * h, c[0], c[1]]; });
  const P = F.I.flat({ p: pts[0], segs, closed: true }, 12);
  let l = 0;
  return P.map((q, i) => { const a = P[(i || P.length) - 1], b = P[(i + 1) % P.length], w = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; l += i ? Math.hypot(q[0] - a[0], q[1] - a[1]) : 0; const k = u * (Math.sin(l / 9) + 0.8 * Math.sin(l / 21 + 1)); return [q[0] + ((b[1] - a[1]) / w) * k, q[1] - ((b[0] - a[0]) / w) * k]; });
}
/**
 * A piece of the tumour that runs off the plate: its tint, with a fine line along the free edge, loose fibres on it, and
 * nests of living cells whose outer faces are the tissue's border where they reach it.
 * edge: the tint's outline; nests: [{ pts, cell, seed, clear, packed }]; keep: places left for the figure's own cells;
 * packed: the cells of a nest where the packing puts them, [[x, y, r]], if it is known; view: { x0, x1 }, what the plate shows now:
 * a cell out of it is given to later(work), to be drawn for a wider plate
 */
function tissuePiece(p, { edge, nests, keep, view, later }) {
  const pts = outline(edge, 1.1), field = { pts, seed: 4, cell: 44, fill: F.mix(F.GROUND.tumour, INK.plate, 0.25) };
  F.tissueGround(p, { kind: 'tumour', ...field });
  F.setAlpha(F.tissueGround(p, { kind: 'stroma', ...field }).grp, 0.55);   // loose fibres, hardly there
  F.el('path', { d: F.polyD(pts, true), fill: 'none', stroke: F.mix(F.GROUND.tumour, F.CELL.cancer.cyt.deep, 0.5), 'stroke-width': 1, 'data-fk-ground': '' }, p);
  for (const { pts: q, cell, seed, clear = [], packed = null } of nests) {
    // laid out within q, then drawn with nothing to flatten their outer faces: the border is the cells' own
    const special = [...keep, ...clear].map(([x, y, r]) => ({ x, y, r }));
    const cells = packed ? packed.map(([x, y, r]) => ({ x, y, r })) : F.tumourNest(p, { pts: outline(q), cell, seed, draw: false, ground: false, special }).cells.map((c) => ({ x: c.x, y: c.y, r: c.r / 1.3 }));
    const nest = F.tumourNest(p, { cells, special, cell, seed, emph: 0.12, draw: false, ground: false, dividing: 0 }), host = F.g(nest.grp);
    for (const c of nest.cells) {
      const own = F.g(host), draw = () => nest.nucleate(c, F.cancerCell(own, { x: c.x, y: c.y, r: c.r, seed: c.seed, flat: c.flat, nucleus: c.nucleus, emph: 0.12 }));
      const out = 1.3 * c.r + 5;   // as far as it and its ink may reach
      if (c.x + out > view.x0 && c.x - out < view.x1) draw(); else later(draw);
    }
  }
}

/**
 * The fibre network of a node's T-cell zone (node: a lymphNode()), in the zone's own tint: left out round the follicles,
 * behind a label (clear: [x, y, w, h]) and, where it shows, by the medulla.
 */
function zoneNet(p, node, { medulla, clear: [x, y, w, h] }) {
  const xs = node.zone.map((q) => q[0]), ys = node.zone.map((q) => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), W = Math.max(...xs) - x0, H = Math.max(...ys) - y0;
  const clip = (q, d) => { const id = F.uid(q, 'xpz'); F.el('path', { d, 'clip-rule': 'evenodd' }, F.el('clipPath', { id }, q)); return F.g(q, { 'clip-path': `url(#${id})` }); };
  let g = clip(p, F.polyD(node.zone, true));
  for (const f of [...node.follicles.map((q) => [q.x, q.y, q.r * 1.14]), ...(medulla ? [[node.medulla.x, node.medulla.y, node.medulla.r * 1.9]] : [])]) g = clip(g, `M${x0 - 99},${y0 - 99}h${W + 198}v${H + 198}h${-W - 198}Z${F.circleD(...f)}`);
  F.lymphNodeInterior(g, { x: x0, y: y0, w: W, h: H, seed: 5 });
  F.el('rect', { x, y, width: w, height: h, rx: 6, fill: F.GROUND.zone, class: 'fk-ground' }, g);
}
/** a lymphatic's valves in a firmer line than the kit's, to be found at a small size: its leaves in the wall's own tan */
function firmValves(v) {
  if (!v.leaves) return;
  v.leaves.setAttribute('fill', F.mix(v.paint.wall, v.paint.lumen, 0.12));
  v.leaves.setAttribute('stroke', F.mix(v.paint.ink, v.paint.line, 0.35));
  v.leaves.setAttribute('stroke-width', 1.1);
}

// ------------------------------------------------------------------ mount
export default async function mount(fig, ctx) {
  const { gsap } = ctx;
  if (!document.getElementById(`${ID}-style`)) document.head.append(ctx.h('style', { id: `${ID}-style`, html: STYLE }));
  ctx.tag('Not to scale');
  ctx.tag('Time compressed');

  let E = null;            // the drawing's elements (refilled by draw())
  let stepper = null;
  let crossOn = true;
  let replayTw = null;
  // What the first moment does not show waits: [the step (0..2) that first shows it, its drawing]. It is drawn in the browser's idle time,
  // or when the stepper comes to its step (need()); its groups are there from the start, in their places and with their names.
  let todo = [], idle = null, cupNow = null;
  const at = (step, work) => { if (step < 0) work(); else todo.push([step, work]); };
  // Drawing it the moment its step is asked for would count as time played, and the step would start partway in: GSAP's next
  // tick passes for one frame, however long it took (then its own limits are back)
  const uncounted = () => { const { ticker } = ctx.gsap; ticker.lagSmoothing(33, 16); requestAnimationFrame(() => ticker.lagSmoothing(500, 33)); };
  const need = (step) => { const now = todo.filter((q) => q[0] <= step); todo = todo.filter((q) => q[0] > step); for (const [, work] of now) work(); if (now.length) uncounted(); };

  const stepIdx = () => (stepper ? stepper.index : 0);
  const routeBOn = () => stepIdx() === 2 && crossOn;
  const ORDER = [
    ['tumor', 'debris', 'danger', 'dcT', 'info', 'phagoT', 'vessel', 'transit', 'dcN', 'mhc2', 'mhc1', 'phago', 'routeA'],
    ['helper', 'killer', 'tcrH', 'mhc2', 'cd4', 'ringH', 'tcrK', 'mhc1', 'cd8', 'offK', 'cd28', 'c28Off', 'b7', 'routeA', 'phago', 'dcN'],
    ['routeB', 'prot', 'mhc1', 'tcrK', 'killer', 'ringK', 'cd28', 'c28On', 'b7', 'offK', 'c28Off', 'cd8', 'phago', 'helper', 'mhc2', 'dcN'],
  ];
  const names = F.namer(ctx, {
    chars: 40,
    order: () => ORDER[stepIdx()] || ORDER[0],
    onChange: (rec) => { if (rec) seatCard(rec); },
  });
  /**
   * Three cards whose nearest free place is on what they speak of, or across a cell from it: B7's stands in the
   * dendritic cell, right of its stalk, off CD28; the proteasome's on the class II side, off the route it tells of; and
   * on a phone the "i" chip's under the cell it names, in line with that cell's label.
   */
  function seatCard({ kind }) {
    const layer = E?.root.querySelector('.fk-card'), plate = layer?.querySelector('.fk-card-plate'), { G } = E || {};
    if (!plate) return;
    const [x, y, w, h] = ['x', 'y', 'width', 'height'].map((q) => Number(plate.getAttribute(q)));
    const [, dy, dr] = G.tumor.dc, W = G.win;
    const to = kind === 'b7' ? [Math.min(E.xB7 + 13, W.x + W.w - 5 - w), E.yCi + 10]
      : kind === 'prot' ? [W.x + (G.compact ? 3 : 5), G.compact ? E.ph.y - E.ph.r - 14 - h : W.y + W.h - 5 - h]
        : kind === 'info' && G.compact ? [6, dy + 1.38 * dr] : null;
    if (!to) return;
    const text = plate.nextElementSibling, [tx, ty] = text.getAttribute('transform').match(/-?[\d.]+/g).map(Number);
    text.setAttribute('transform', `translate(${F.fx(tx + to[0] - x)},${F.fx(ty + to[1] - y)})`);
    plate.setAttribute('x', F.fx(to[0])); plate.setAttribute('y', F.fx(to[1]));
    layer.querySelector('.fk-lead')?.remove();
    if (kind === 'prot' && G.compact) { const ring = layer.querySelector(':scope > rect:not(.fk-card-plate)'), y1 = to[1] + h - 8; if (ring) F.el('path', { d: F.polyD([[to[0] + w, y1], [Number(ring.getAttribute('x')), Math.max(y1, Number(ring.getAttribute('y')) + 7)]]), class: 'fk-lead' }, layer); }
  }
  /** a gloss broken to fit where seatCard() stands it: n characters a line (whole when it is read aloud) */
  const seated = (gl, n) => () => (!E.root.querySelector('.fk-card text') ? F.wrap(gl.replace(/class I/g, 'class\u00a0I'), n) : gl);
  const nm = (key, fill, extra = {}) => ({ kind: key, fill, name: NAMES[key][0], gloss: NAMES[key][1], ...extra });
  const dcText = F.tone('dc').text;

  // ================================================================ drawing
  function* draw(root, L, st) {
    const G = geom(L.name);
    const e = { G, L, root, view: st.view, lab: {} };
    idle?.cancel(); todo = []; cupNow = null;
    e.back = F.g(root);
    e.vessels = F.g(root);
    e.edge = F.g(root);
    e.conn = F.g(root);
    e.cells = F.g(root);
    e.winArt = F.g(root);
    e.labs = F.g(root);
    e.outs = F.g(root);
    e.batch = F.labelBatch();   // every label measured in one pass, at the end
    e.chips = F.g(root);   // the "i" chip
    yield* drawTumor(e);
    drawVessel(e);
    drawNode(e);
    yield;
    drawWindow(e);
    drawOutcomes(e);
    yield;
    e.batch.end();
    drawInfo(e);
    E = e;
    todo.sort((a, b) => a[0] - b[0]);
    need(stepper ? stepIdx() : -1);
    idle = F.later(() => { todo.shift()?.[1](); if (todo.length) return false; names.sync(); return true; });
  }

  const hidden = (n) => { F.setAlpha(n, 0); return n; };
  /** a thing drawn in two looks, cross-faded by the steps: fn(parent, emph) for each; when: the step that first shows each (-1: at once) */
  function twoLooks(p, fn, when = [-1, 1], a = 'subject', b = 'context') {
    const w = F.g(p), T = { w, A: F.g(w), B: F.g(w), ra: null };
    at(when[0], () => { T.ra = fn(T.A, a); });
    at(when[1], () => { fn(T.B, b); });
    return T;
  }
  /** a leader's target on a cell's rim, on the side that faces the label */
  const rimOf = (cell, deg) => { const [x, y] = cell.edge(deg, -1); return [x, y]; };
  function lab(e, key, o, to) {
    const lb = e.batch.add(e.labs, { anchor: 'start', ...o, to });
    e.lab[key] = lb.grp;
    return lb;
  }

  // ---------------------------------------------------------------- the tumor
  function* drawTumor(e) {
    const T = e.G.tumor;
    F.caps(e.labs, T.caps[0], T.caps[1], 'In the tumor', { fill: F.tone('cancer').text });
    const [tx, ty, tr] = T.cell;
    // the tissue it stood in, its living neighbours packed round it, running off the plate's side: ground
    const id = F.uid(e.back, 'tis'), { x0, x1, h } = e.L;
    F.el('rect', { x: x0, y: 0, width: x1 - x0, height: h }, F.el('clipPath', { id }, e.back));
    const wide = ([x, y]) => [x < 0 ? x + x0 : x > e.L.w ? x + x1 - e.L.w : x, y];   // (on a wide plate, as far as its side)
    const known = PACKED[e.G.name], packed = known?.of === sign([Math.round(x0), Math.round(x1), T.cell, T.nests]) ? known.nests : [];
    tissuePiece(F.g(e.back, { 'clip-path': `url(#${id})`, class: 'fk-ground', 'data-fk-ground': '' }), {
      edge: T.edge.map(wide), nests: T.nests.map((n, i) => ({ ...n, pts: n.pts.map(wide), packed: packed[i] })), keep: [[tx, ty, tr * 1.12]],
      view: e.view, later: (work) => at(9, work),
    });
    yield;
    // the tumor cell, alive (before step 1) and burst
    const tc = F.g(e.cells);
    e.tumorAlive = F.g(tc);
    F.cancerCell(e.tumorAlive, { x: tx, y: ty, r: tr, seed: 4, state: 'alive' });
    e.tumorDead = twoLooks(tc, (p, emph) => F.burstCell(p, { x: tx, y: ty, r: tr, seed: 4, tear: T.tear, debris: 4, emph }));
    const burst = e.tumorDead.ra, mouth = burst.at.mouth;
    names.add(tc, nm('tumor', F.tone('cancer').text));
    const fromMouth = (x, y, k = 0) => [mouth[0] + (x - mouth[0]) * k - x, mouth[1] + (y - mouth[1]) * k - y];
    // danger signals, spilt with the rest: what will mature the dendritic cell
    e.danger = F.g(e.cells);
    e.stars = T.stars.map(([x, y, r, rot]) => { const w = F.g(e.danger); at(0, () => F.danger(w, { x, y, r, rot })); return { w, from: fromMouth(x, y, 0.2) }; });
    // each named on its own, so their spread does not cover the cell's own hit area
    for (const { w } of e.stars) names.add(w, { ...nm('danger', F.tone('cancer').text), pad: 6 });
    // scraps of the cell spilling out of the tear and drifting toward the dendritic cell
    e.debris = F.g(e.cells);
    e.bits = T.debris.map(([x, y, r, seed]) => {
      const w = F.g(e.debris);
      at(0, () => F.cellDebris(w, { x, y, r, seed }));
      names.add(w, { ...nm('debris', F.tone('cancer').text), pad: 4 });
      return { w, from: fromMouth(x, y, 0.1) };
    });
    // the immature dendritic cell, eating: its membrane closes round one scrap, another is already in a phagosome
    const [dx, dy, dr, dseed] = T.dc, [cupDeg, preyR, lead] = T.cup;
    e.cups = [];
    const dc = twoLooks(e.cells, (p, emph) => {
      const c = F.dendritic(p, { x: dx, y: dy, r: dr, arms: 5, seed: dseed, state: 'immature', emph });
      const cup = F.engulfCup(c, { deg: cupDeg, prey: { r: preyR }, close: lips(1, lead) });
      e.cups.push({ cup, lead });
      if (cupNow != null) cup.set(lips(cupNow, lead));   // (one drawn later closes as far as the other has)
      return c;
    });
    e.dcT = dc;
    const [ex, ey] = e.cups[0].cup.at.prey;
    e.edgeBit = twoLooks(e.cells, (p, emph) => F.cellDebris(p, { x: ex, y: ey, r: preyR * 0.86, seed: 4, emph }), [0, 1]);
    e.edgeFrom = fromMouth(ex, ey, 0.05);
    const [px, py, pr] = [dx + T.phago[0] * dr, dy + T.phago[1] * dr, T.phago[2] * dr];
    e.phagoT = twoLooks(e.cells, (p, emph) => F.phagosome(p, { x: px, y: py, r: pr, holds: 'debris', host: 'dc', entity: 'cancer', seed: 4, emph, cargo: emph }), [0, 1]);
    e.inBit = F.g(e.cells);
    at(0, () => F.cellDebris(e.inBit, { x: px, y: py, r: pr * 0.6, seed: 5 }));
    e.inFrom = fromMouth(px, py, 0.05);
    names.add(dc.w, nm('dcT', dcText));
    names.add(e.edgeBit.w, { ...nm('debris', F.tone('cancer').text), kind: 'debris' });
    names.add(e.phagoT.w, { ...nm('phagoT', dcText), pad: 6 });
    // labels: each leader ends on its cell's rim
    const L = T.lab, below = (y0, y) => (y > y0 ? 90 : -90);
    lab(e, 'tumor', { ...L.tumor, name: 'Dying tumor cell', fill: F.tone('cancer').text }, rimOf(burst, below(ty, L.tumor.y) + (e.G.narrow ? 0 : 12)));
    if (L.phago) { const lb = lab(e, 'phagoT', { ...L.phago, fill: dcText }, F.polar(px, py, pr * 0.95, Math.atan2(L.phago.y - py, (L.phago.anchor === 'end' ? L.phago.x - 40 : L.phago.x) - px) / F.D2R)); hidden(lb.grp); }
    e.dcLab = lab(e, 'dcT', { ...L.dc, fill: dcText }, rimOf(dc.ra, below(dy, L.dc.y)));
  }
  /** the "i" chip after the dendritic cell's name: a name card ("Immunologists call this kind cDC1") */
  function drawInfo(e) {
    const { box } = e.dcLab, iw = F.g(e.chips, { class: 'xp-i' }), [x, y, r] = e.G.tumor.dc;
    F.badge(iw, box.x1 + 17, box.nameY - 5, 'i', { fill: INK.type2, r: 9 });
    names.add(iw, { ...nm('info', INK.type), label: 'About the specialist dendritic cell', pad: 14, keepOut: [[x - 1.3 * r, y - 1.5 * r, 2.6 * r, 2.8 * r]] });   // (the card stays off the cell it is about)
  }

  // ---------------------------------------------------------------- the lymphatic vessel
  function drawVessel(e) {
    const V = e.G.vessel;
    const c = F.spline(V.pts, 80);
    e.vc = c;
    const vg = F.g(e.vessels);
    firmValves(F.vesselAlong(vg, { c, w: V.w, kind: 'lymph', emph: 'context', blind: true, valves: V.valves }));
    names.add(vg, nm('vessel', F.tone('lymph').text));
    // the same cell, in transit (small, its processes within the vessel), and where it rests: part-way along
    e.transitPts = c.pts.slice(0, Math.round(V.transit * (c.pts.length - 1)) + 1).map(([x, y]) => [x, y]);
    const [rx, ry] = e.transitPts[e.transitPts.length - 1];
    e.transit = F.g(e.cells);
    e.transitIn = F.g(e.transit);
    e.transitLook = twoLooks(e.transitIn, (p, emph) => F.dendritic(p, { x: rx, y: ry, r: V.tr, arms: 5, seed: 3, state: 'mature', emph }), [0, 1]);
    e.transitRest = [rx, ry];
    names.add(e.transit, { ...nm('transit', dcText), pad: 6 });
    if (V.lab) {
      const [lx0, ly0, ld] = c.at(V.lab.at);
      const [lx, ly] = F.polar(lx0, ly0, V.w / 2, ld + 90 * (V.lab.x < lx0 || e.G.name === 'desktop' ? 1 : -1));
      lab(e, 'vessel', { x: V.lab.x, y: V.lab.y, name: 'Lymphatic vessel', gloss: V.lab.gloss, fill: F.tone('lymph').text }, [lx, ly]);
    }
  }
  function transitAt(p) {
    if (!E) return;
    const [x, y] = along(E.transitPts, p), [rx, ry] = E.transitRest;
    E.transitIn.setAttribute('transform', `translate(${F.fx(x - rx)} ${F.fx(y - ry)})`);
  }
  /** the immature cell's membrane, k of its way round its prey */
  const cupAt = (k) => { cupNow = k; for (const { cup, lead } of E?.cups || []) cup.set(lips(k, lead)); };

  // ---------------------------------------------------------------- the lymph node, seen whole
  function drawNode(e) {
    const { G } = e, N = G.node, V = G.vessel;
    const node = F.lymphNode(e.edge, { cx: N.cx, cy: N.cy, rx: N.rx, ry: N.ry, hilum: N.hilum, follicles: N.follicles, fr: N.fr, core: N.core, ports: [{ c: e.vc, w: V.w }] });
    zoneNet(e.edge, node, { medulla: !!N.medulla, clear: N.lab.clear || [N.lab.x - 5, N.lab.y - 15, 164, 37] });
    F.caps(e.labs, N.caps[0], N.caps[1], 'Lymph node', { fill: F.tone('lymph').text, anchor: N.caps[2] || null });
    // the node's other T cells, among which it settles: ground
    const crowd = F.g(e.edge, { class: 'fk-ground', 'data-fk-ground': '' });
    N.crowd.forEach(([x, y, r, kind], i) => F.tCell(crowd, { x, y, r, kind, state: 'naive', emph: 'faint', seed: 11 + i }));
    const [dx, dy, dr, dseed] = N.dc;
    // the same dendritic cell, mature: long processes, and in the notches between them its MHC and B7
    e.dcN = F.g(e.cells);
    const dc = F.dendritic(e.dcN, { x: dx, y: dy, r: dr, arms: 5, seed: dseed, state: 'mature', emph: 'subject', nucleus: { at: N.nucleus } });
    const onDc = F.g(e.dcN);   // what it holds and shows
    at(0, () => F.phagosome(onDc, { x: dx + dr * N.sac[0], y: dy + dr * N.sac[1], r: dr * N.sac[2], holds: 'debris', host: 'dc', entity: 'cancer', seed: 2, cargo: 'subject' }));
    names.add(e.dcN, nm('dcN', dcText, G.compact ? { at: () => [dx, dy, 1.42 * dr] } : {}));   // (a ring close enough to clear its own label)
    const vEnd = e.vc.at(1);
    e.dcNFrom = [(vEnd[0] - dx) * 0.2, (vEnd[1] - dy) * 0.2];   // (a short way, clear of the waiting T cells)
    // the T cells dock in the notches nearest the two wanted directions, each on the pin it reads
    const near = (a, b) => Math.abs(((a - b + 540) % 360) - 180), notches = dc.at.notches;
    const dockN = N.dock.map((want) => notches.slice().sort((u, v) => near(u, want) - near(v, want))[0]);
    const pin = { len: dr * 0.1, r: dr * 0.074 }, tcr = { len: dr * 0.12, cup: dr * 0.092 };
    const reach = F.REACH.mhc({ ...pin, role: 'hot' }).dock + F.REACH.tcr(tcr).dock - 0.3;
    const place = (deg) => { const [x, y, ang] = dc.edge(deg, 0); return { x, y, ang }; };
    e.pinSelf = F.g(e.dcN); e.pinTum = F.g(e.dcN);
    at(0, () => {
      notches.filter((a) => !dockN.includes(a)).forEach((a, i) => {
        if (i % 2) F.mhcPin(onDc, { ...place(a), ...pin, role: 'hot', cls: 2 }); else F.b7Pin(onDc, { ...place(a), len: dr * 0.13, r: dr * 0.08 });
      });
      F.mhcPin(onDc, { ...place(dockN[0]), ...pin, role: 'hot', cls: 2 });
      F.mhcPin(e.pinSelf, { ...place(dockN[1]), ...pin, role: 'pep' });
    });
    at(2, () => F.mhcPin(e.pinTum, { ...place(dockN[1]), ...pin, role: 'hot' }));
    e.tCells = ['cd4', 'cd8'].map((kind, i) => {
      const { x: px, y: py, ang: n } = place(dockN[i]), face = N.rT * 0.9, [x, y] = F.polar(px, py, reach + face, n);
      const T = twoLooks(e.cells, (p, emph) => {
        const c = F.tCell(p, { x, y, r: N.rT, kind, state: 'naive', emph, seed: 3 + i, flat: { ang: n + 180, d: face } });
        const [ex, ey] = c.edge(n + 180, 0);
        F.tcrPin(p, { x: ex, y: ey, ang: n + 180, ...tcr, emph });
        return c;
      }, [N.wait[i] ? -1 : 1, 1], 'context', 'subject');
      T.at = [x, y];
      T.from = N.wait[i] || F.polar(0, 0, N.rT, n);   // (one with no room to wait in sight comes in from just outside its place)
      T.via = N.via?.[i];              // (a point it passes, to go round a process)
      T.shown = !!N.wait[i];
      // the killer, finding only self, is held off and lets go: a gap between its receptor and the pin
      T.off = F.polar(0, 0, N.leave, n);
      return T;
    });
    names.add(e.tCells[0].w, nm('helper', F.tone('cd4').text));
    names.add(e.tCells[1].w, {
      kind: 'killer', fill: F.tone('cd8').text, name: NAMES.killerWait[0],
      gloss: () => (stepIdx() === 0 ? NAMES.killerWait : routeBOn() ? NAMES.killerYes : NAMES.killerNo)[1],
    });
    // the box round the two contacts that the window magnifies
    const [x0, y0, x1, y1] = N.src;
    e.src = { x0: dx + x0, y0: dy + y0, x1: dx + x1, y1: dy + y1 };
    e.srcG = F.g(e.cells);
    const L = N.lab;
    // its label points at a process outside that box, clear of the T cells (in a column, the one its layout names)
    const free = ([x, y]) => (x < e.src.x0 || y > e.src.y1 || y < e.src.y0) && (N.aim == null || near(Math.atan2(y - dy, x - dx) / F.D2R, N.aim) < 12);
    const [first, ...more] = [L.name].flat();   // (a name on two lines, where the node is narrow)
    lab(e, 'dcN', { x: L.x, y: L.y, anchor: L.anchor, name: first, gloss: [...more.map((q) => [[q, 'fk-name', dcText]]), ...L.gloss], fill: dcText }, F.nearestClear(dc.at.tips.filter(free).map(([x, y]) => [x, y, 1]), { blockers: e.tCells.map((T) => [...T.at, N.rT + 2]), others: 30 }));
  }

  // ---------------------------------------------------------------- the contact, magnified
  function drawWindow(e) {
    const { G } = e, W = G.win, s = W.s, C = !!G.compact;
    const X1 = W.x + W.w, Y1 = W.y + W.h, cx = W.x + W.w * W.split;
    const th = F.SYN.th * s, yTf = W.y + W.tFace, yT = yTf - th / 2, yCf = yTf + F.SYN.gap * s, yC = yCf + th / 2, yCi = yC + th / 2;
    Object.assign(e, { yT, yTf, yCf, yC, yCi, cxW: cx });
    // the source box and the two lines that tie it to the window
    const S = e.src, src = F.sourceRing(e.srcG, S);
    const ends = W.conn === 'left' ? [[S.x1, S.y0, W.x, W.y], [S.x1, S.y1, W.x, Y1]] : [[S.x0, S.y0, W.x, W.y], [S.x1, S.y0, X1, W.y]];
    e.connEls = [src.grp, ...ends.map(([x1, y1, x2, y2]) => F.el('line', { x1, y1, x2, y2, stroke: F.INK2, 'stroke-width': 0.75 }, e.conn))];
    const mg = F.magnifier(e.winArt, { x: W.x, y: W.y, w: W.w, h: W.h });
    e.mg = mg;
    const I = mg.inner;
    // three cells' edges, gently curved and all alike, so that every pair meets: the dendritic cell below; above it the
    // two T cells side by side, each one's edge turning up and away beside the other's
    const flat = W.turn + th / 2 + (C ? 2.5 : 4), turnH = cx - flat, turnK = cx + flat;
    const dcB = F.cellBand(I, { entity: 'dc', y: yCf, dir: -1, s, x0: W.x, x1: X1, far: Y1, over: 4, level: 'bands', wave: { amp: 0.36 * s, length: 46 * s, phase: 0.4, still: [turnH, turnK] } });
    const bend = dcB.wave, low = (x) => ({ x, y: yCf + bend(x), s, dir: -1, labels: false }), up = (x) => ({ x, y: yTf + bend(x), s, dir: 1, labels: false });
    // outside the cell before the T cells arrive: the node's lymph
    e.outside = F.el('path', { d: `M${W.x},${W.y}H${X1}${dcB.pts.slice().reverse().map(([x, y]) => `L${F.fx(F.clamp(x, W.x, X1))},${F.fx(y - th / 2 + 1)}`).join('')}Z`, fill: F.mix(F.GROUND.zone, INK.paper, 0.35), class: 'fk-ground' }, I);
    // ---- the dendritic cell's display (the helper's side in two looks: it steps back in step 3)
    const xII = cx + W.xII;
    e.m2 = twoLooks(I, (p, emph) => F.mhc2(p, { ...low(xII), peptide: 'neo', emph }), [-1, 2]);
    const m2 = e.m2.ra;
    names.add(e.m2.w, { ...nm('mhc2', ROLE.self.text), pad: 6 });
    // the killer's half: B7, then CD8 beside the first class I
    const xB7 = cx + W.xB7;
    e.b7 = F.g(I);
    const b7 = F.b7(e.b7, low(xB7));
    names.add(e.b7, { ...nm('b7', ROLE.b7.text), gloss: seated(NAMES.b7[1], 42), pad: 6 });
    const xsI = W.kI.map((d) => cx + d);
    e.m1 = xsI.map((x, i) => {
      const lean = [0, 4, -5][i], foot = low(x), w = F.g(I, { transform: `rotate(${lean} ${F.fx(x)} ${F.fx(foot.y)})` });   // (only the one a receptor reads stands straight)
      const self = F.g(w), tum = F.g(w);
      const mS = F.mhc1(self, { ...foot, peptide: 'self', form: `self${i + 1}` });
      if (i < 2) at(2, () => F.mhc1(tum, { ...foot, peptide: 'neo' })); else tum.remove();
      names.add(w, { kind: 'mhc1', fill: ROLE.self.text, name: NAMES.mhc1Self[0], gloss: () => (i < 2 && routeBOn() ? NAMES.mhc1Tumor : NAMES.mhc1Self)[1], pad: 6 });
      return { w, self, tum: i < 2 ? tum : null, m: mS, x, at: ([u, v]) => { const c = Math.cos(lean * F.D2R), t = Math.sin(lean * F.D2R); return [x + (u - x) * c - (v - foot.y) * t, foot.y + (u - x) * t + (v - foot.y) * c]; } };
    });
    // ---- the T cells: their cytoplasm, membranes and receptors (they arrive in step 2)
    // each T cell's side moves as a whole: both arrive from above; the killer's stays held off (its
    // receptor finds only self, so no close contact forms) until its receptor can seat. CD8 binds
    // class I's α3 whatever the peptide, so it stays seated: drawn under the killer's cytoplasm, its
    // stalks reach the held-off membrane, and the extra length lies hidden once the membrane is down.
    e.cd8 = F.g(I);
    at(1, () => F.cd8(e.cd8, { y: yTf - HELD * s + bend(xsI[0] - 5 * s), gap: F.SYN.gap + HELD, s, dir: 1, beside: e.m1[0].m, labels: false }));
    names.add(e.cd8, { ...nm('cd8', ROLE.ink.text), pad: 6 });
    e.tSide = F.g(I);
    e.tH = F.g(e.tSide); e.tK = F.g(e.tSide);
    const band = { dir: 1, y: yTf, s, far: W.y, over: 70, level: 'bands', wave: bend }, edgeH = F.g(e.tH), edgeK = F.g(e.tK);
    at(1, () => F.cellBand(edgeH, { ...band, entity: 'cd4', x0: W.x, x1: cx, turn: { x: turnH, r: W.turn, side: 1 } }));
    at(1, () => F.cellBand(edgeK, { ...band, entity: 'cd8', x0: cx, x1: X1, turn: { x: turnK, r: W.turn, side: -1 } }));
    const chipR = Math.max(7, 1.05 * s);
    const co = twoLooks(e.tH, (p, emph) => F.cd4(p, { y: yTf + bend(xII + 9 * s), s, dir: 1, beside: m2, labels: false, emph }), [1, 2]);
    names.add(co.w, { ...nm('cd4', ROLE.ink.text), pad: 6 });
    const twH = twoLooks(e.tH, (p, emph) => F.tcr(p, { ...up(xII), emph }), [1, 2]);
    e.tcrH = { tw: twH, co };
    names.add(twH.w, { ...nm('tcrH', ROLE.ink.text), pad: 6 });
    const twK = F.g(e.tK);
    at(1, () => F.tcr(twK, up(xsI[0])));
    e.tcrK = { tw: twK };
    names.add(twK, { kind: 'tcrK', fill: ROLE.ink.text, name: NAMES.tcrKNo[0], gloss: () => (routeBOn() ? NAMES.tcrKYes : NAMES.tcrKNo)[1], pad: 6 });
    // CD28 on the killer, over B7: free while the killer is held off, bound once its membrane comes
    // down; its "+" (signalling) or dashed ring (no signal) inside the cell, as in "Two-factor authentication"
    e.cd28 = F.g(e.tK);
    at(1, () => F.cd28(e.cd28, up(xB7)));
    names.add(e.cd28, { kind: 'cd28', fill: ROLE.cd28.text, name: 'CD28', gloss: () => (routeBOn() ? NAMES.cd28On : NAMES.cd28Off)[1], pad: 4 });
    const yIn = yT - th / 2 + bend(xB7), yChip = yIn - chipR - Math.max(4, 0.9 * s);
    e.c28On = F.g(e.tK);
    at(2, () => F.chip(e.c28On, { x: xB7, y: yChip, r: chipR, sign: 1, state: 'on' }));
    names.add(e.c28On, { ...nm('c28On', F.tone('cd8').text), pad: 4 });
    e.c28Off = F.g(e.tK);
    at(1, () => F.chip(e.c28Off, { x: xB7, y: yChip, r: chipR, sign: 1, state: 'off' }));
    names.add(e.c28Off, { ...nm('c28Off', INK.type), pad: 6 });
    e.s = s;
    // recognition: the ring and "+" (helper on class II; killer on class I once it holds tumor peptide);
    // the killer held off: the dashed "no signal" ring beside the gap its receptor cannot close
    const pkH = m2.at.peptide[6], pkK = e.m1[0].m.at.peptide[4];
    e.ringH = F.g(I);
    at(1, () => F.recognition(e.ringH, { x: pkH[0], y: pkH[1] - 0.6 * s, r: 3.4 * s, line: 'cd4', ang: -140, chipR }));
    names.add(e.ringH, { ...nm('ringH', F.tone('cd4').text), pad: 4 });
    e.ringK = F.g(I);
    const angK = C ? 34 : -40;   // (on a phone the class I label stands to its upper right)
    at(2, () => F.recognition(e.ringK, { x: pkK[0], y: pkK[1] - 0.6 * s, r: 3.4 * s, line: 'cd8', ang: angK, chipR }));
    names.add(e.ringK, { ...nm('ringH', F.tone('cd8').text), kind: 'ringK' });
    e.offK = F.g(I);
    const [ox, oy] = F.polar(pkK[0], pkK[1] - 0.6 * s, 3.4 * s + chipR + 4, angK);
    at(1, () => F.chip(e.offK, { x: ox, y: oy, r: chipR, sign: 1, state: 'off' }));
    names.add(e.offK, { ...nm('offK', INK.type), pad: 8 });
    // ---- inside the dendritic cell: the phagosome and the routes out of it
    const Hc = Y1 - yCi;
    const ph = { x: W.x + W.w * W.ph[0], y: yCi + Hc * W.ph[1], r: W.ph[2] };
    const pr = { x: W.x + W.w * W.pr[0], y: yCi + Hc * W.pr[1], s: W.pr[2] };
    const phTh = C ? 7 : 10, bead = C ? 2.1 : G.narrow ? 2.4 : 3;
    const out = ph.r + phTh / 2 + 4;
    e.prot = twoLooks(I, (p, emph) => F.proteasome(p, { x: pr.x, y: pr.y, s: pr.s, ang: 180, emph }), [-1, 2], 'faint', 'subject');
    names.add(e.prot.w, { ...nm('prot', dcText), gloss: seated(NAMES.prot[1], G.compact ? 23 : G.narrow ? 30 : 28), pad: 6 });
    // (turned half round: its mouth below, where the engulfed protein comes in, its exit above)
    const ends2 = [e.prot.ra.at.mouth, e.prot.ra.at.exit].sort((a, b) => b[1] - a[1]), mouth = [pr.x, ends2[0][1] + 5], exit = [pr.x, ends2[1][1] - 4];
    const top = yCi + (C ? 9 : 13);
    const lw = C ? 1.8 : 2.2, head = C ? 6 : 8;
    const colOn = dcText;
    // route A: phagosome → class II (always): up to its β2 foot (its α2 foot on a phone, where the
    // label sits to the right of the arrow)
    const footA = C ? xII - 1.35 * s : xII + 1.35 * s;
    const ptsA = C
      ? curve([F.polar(ph.x, ph.y, out, 250), [footA + 3, (ph.y + top) / 2], [footA, top]])
      : curve([F.polar(ph.x, ph.y, out, 222), [footA + 0.46 * (ph.x - ph.r * 0.7 - footA), ph.y - ph.r * 0.98], [footA + 5, top + 34], [footA, top]]);
    e.routeA = F.g(I);
    F.arrow(e.routeA, ptsA, { color: colOn, w: lw, head });
    e.routeADots = F.g(e.routeA);
    for (const t of C ? [0.42] : [0.26, 0.62]) onRoute(e.routeADots, ptsA, t, C ? 4 : 5, bead);
    names.add(e.routeA, { ...nm('routeA', dcText), pad: 8 });
    e.ptsA = ptsA;
    // route B: phagosome → class I pathway (the proteasome) → class I #1 and #2
    const b1 = C
      ? curve([F.polar(ph.x, ph.y, out, 24), [(ph.x + pr.x) / 2, mouth[1] + 34], [pr.x - 8, mouth[1] + 22], mouth])
      : curve([F.polar(ph.x, ph.y, out, 34), [ph.x + (pr.x - ph.x) * 0.62, mouth[1] + 15], [pr.x - 8, mouth[1] + 12], mouth]);
    // one trunk out of the exit, forking to two feet, each reached from straight below
    const fork = [pr.x, exit[1] - (exit[1] - top) * (C ? 0.22 : 0.26)], rise = fork[1] - top;
    const legs = [xsI[0] - s * 0.9, xsI[1] - s * 0.9].map((xi) => [exit, ...Array.from({ length: 41 }, (_, i) => {
      const t = i / 40, u = 1 - t, y1 = fork[1] - rise * 0.62, y2 = top + rise * 0.72;
      return [u * u * u * pr.x + 3 * u * u * t * pr.x + 3 * u * t * t * xi + t * t * t * xi, u * u * u * fork[1] + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * top];
    })]);
    e.routeB = F.g(I);
    e.legs = [b1, ...legs].map((pts) => {
      const grp = F.arrow(e.routeB, pts, { color: colOn, w: lw, head });
      const { shaft: path, head: hd } = grp;
      const len = lenOf(pts);
      path.setAttribute('stroke-dasharray', `${F.fx(len)} ${F.fx(len)}`);
      return { grp, path, head: hd, len, pts };
    });
    // at rest on the routes: a long piece of engulfed protein on its way in, short peptides on their way out
    e.routeBDots = F.g(e.routeB);
    at(2, () => {
      onRoute(e.routeBDots, e.legs[0].pts, C ? 0.36 : 0.45, 9, bead);
      for (const k of [1, 2]) onRoute(e.routeBDots, resample(e.legs[k].pts, 80), C ? 0.64 : 0.58, 4, bead);
    });
    names.add(e.routeB, { ...nm('routeB', dcText), pad: 8 });
    e.phago = sac(I, { ...ph, th: phTh, bead });
    names.add(e.phago, nm('phago', dcText));
    // what travels the routes during a step (hidden at rest)
    const bit = (n, step) => { const w = F.g(I); at(step, () => peptideAt(w, 0, 0, 0, n, bead, 0.12)); return hidden(w); };
    e.beadsA = [bit(4, 1), bit(4, 1)];
    e.beadB = bit(7, 2);
    e.beadsC = [bit(4, 2), bit(4, 2)];
    // step 1 shows the window as context: a veil of the paper over all of it, under the labels
    e.veil = F.el('rect', { x: W.x, y: W.y, width: W.w, height: W.h, fill: INK.paper, class: 'fk-ground' }, I);
    Object.assign(e, { ph, pr, xII, xB7, xsI, top, footA, phTh });
    windowLabels(e, { W, X1, Y1, s, m2, b7, mouth });
  }

  function windowLabels(e, { W, X1, Y1, s, m2, b7, mouth }) {
    const { G } = e, C = !!G.compact;
    const tl = G.narrow ? 8 : 12;
    // which side is which
    e.lab.winCaps = F.caps(e.labs, W.x + tl, W.y + (C ? 20 : 24), C ? 'Dendritic cell, magnified' : 'The dendritic cell, magnified', { fill: INK.type2 });
    const ty = W.y + (C ? 22 : 26);
    e.lab.helperT = e.batch.add(e.labs, { x: W.x + tl, y: ty, name: 'Helper T cell', gloss: ['reads class II'], fill: F.tone('cd4').text }).grp;
    e.lab.killerT = e.batch.add(e.labs, { x: X1 - tl, y: ty, anchor: 'end', name: 'Killer T cell', gloss: ['reads class I'], fill: F.tone('cd8').text }).grp;
    // the dendritic cell's display: named under its membrane (on a phone, class I in the cleft above
    // the two it holds free, and B7 by name only, a row lower)
    const ly = e.yCi + (C ? 20 : 26);
    const m2Pt = C ? [m2.at.b2[0] + 0.3 * s, m2.at.b2[1] + 1.2 * s] : [m2.at.a2[0] - 1.25 * s, m2.at.a2[1] + 0.6 * s];
    e.lab.mhc2 = e.batch.add(e.labs, { x: C ? e.xII + 6 : W.x + tl, y: ly, name: 'MHC class II', gloss: ['tumor peptide'], fill: ROLE.self.text, to: m2Pt }).grp;
    const b7Pt = [e.xB7, b7.at.igc[1] + 1.6 * s];
    e.lab.b7 = (C
      ? e.batch.add(e.labs, { x: e.xB7 + 1, y: ly + 40, anchor: 'middle', name: 'B7', gloss: [], fill: ROLE.b7.text, to: b7Pt })
      : e.batch.add(e.labs, { x: e.xB7, y: ly, anchor: 'middle', name: 'B7', gloss: ['confirmation'], fill: ROLE.b7.text, to: b7Pt })).grp;
    // the two co-receptors, by name only (their cards say what they do): CD4 beside its rod, CD8 under the heads that hold
    // the side of the first class I (on a phone between B7's leader and the tip of a route)
    const d1 = [m2.at.b2Side[0] + 1.35 * s, m2.at.b2Side[1]], rod = (t, off) => [d1[0] + 5.5 * s * t + off, F.lerp(d1[1], e.yTf, t)], a3 = e.m1[0].m.at.a3Side, h8 = a3[0] - 2.7 * s;
    e.lab.cd4 = hidden(e.batch.add(e.labs, { x: d1[0] + 6.4 * s, y: a3[1] - 3.2 * s, name: 'CD4', gloss: [], fill: ROLE.ink.text, to: rod(0.5, -s) }).grp);
    e.lab.cd8 = hidden(e.batch.add(e.labs, { x: h8 - (C ? 4 : 0), y: ly, anchor: 'middle', name: 'CD8', gloss: [], fill: ROLE.ink.text, to: [h8 - 0.4 * s, a3[1] + 1.2 * s] }).grp);
    const { m: m1, at: on1 } = e.m1[1];   // (the middle one, which holds a tumor peptide in step 3)
    const m1Spec = C
      ? { x: X1 - 6, y: e.yTf + 17, to: on1([m1.at.floor[0] + 0.9 * s, m1.at.floor[1] + 0.2 * s]) }
      : { x: X1 - tl, y: ly, to: on1([m1.at.b2m[0] + 1.25 * s, m1.at.b2m[1] + 0.6 * s]) };
    const mk = (gl) => e.batch.add(e.labs, { ...m1Spec, anchor: 'end', name: 'MHC class I', gloss: gl, fill: ROLE.self.text }).grp;
    e.lab.m1Self = mk(G.win.m1Gloss.self);
    e.lab.m1Tum = hidden(mk(G.win.m1Gloss.tum));
    // inside: the phagosome, the class I pathway, the cross-presentation route
    const { ph, pr } = e, half = 6.4 * pr.s;
    const phL = C ? { x: ph.x, y: ph.y + ph.r + 22, anchor: 'middle' } : { x: ph.x - ph.r - 16, y: ph.y + ph.r * 0.3, anchor: 'end' };
    e.lab.phago = e.batch.add(e.labs, { ...phL, name: 'Phagosome', gloss: ['engulfed debris'], fill: dcText }).grp;
    const prL = C ? { x: pr.x - half - 5, y: pr.y + 5, anchor: 'end' } : { x: pr.x + half + 9, y: pr.y + (G.narrow ? 21 : 5), anchor: 'start' };   // (clear of the class I label above it)
    e.lab.pathOff = e.batch.add(e.labs, { ...prL, name: 'Class I pathway', gloss: [], fill: INK.type3 }).grp;
    e.lab.pathOn = hidden(e.batch.add(e.labs, { ...prL, name: 'Class I pathway', gloss: [], fill: dcText }).grp);
    const rbL = C ? { x: X1 - tl, y: Y1 - 12, anchor: 'end' } : { x: (ph.x + ph.r + pr.x) / 2 + 22, y: Math.min(mouth[1] + 40, Y1 - 10), anchor: 'middle' };
    e.lab.routeB = hidden(e.batch.add(e.labs, { ...rbL, name: 'Cross-presentation route', gloss: [], fill: dcText }).grp);
  }

  // ---------------------------------------------------------------- outcomes, under the window
  function drawOutcomes(e) {
    const { G } = e, O = G.out, C = !!G.compact;
    const row = (x, y, kind, name, gloss, fill) => {
      const grp = F.g(e.outs);
      F.verdictMark(grp, { x: x + 8, y: y - 5, kind, s: 12, color: kind === 'no' ? INK.type2 : fill });
      e.batch.add(grp, { x: x + 24, y, name, gloss, fill });
      return hidden(grp);
    };
    const y2 = O.y + (O.stacked || 0), x2 = O.x[1];
    e.out = {
      wait: hidden(e.batch.add(e.outs, { x: O.x[0], y: O.y, name: C ? 'No T cell has met it yet' : 'No T cell has met it yet', gloss: C ? ['class II: tumor peptide', 'class I: self only'] : ['class II shows tumor peptide; class I, only self'], fill: INK.type2 }).grp),
      helper: row(O.x[0], O.y, 'yes', 'Helper T cell recognizes it', ['tumor peptide on class II'], F.tone('cd4').text),
      killNo: row(x2, y2, 'no', 'The killer T cell is not primed.', O.killNo, F.tone('cd8').text),
      killYes: row(x2, y2, 'yes', 'Killer T cell recognizes it', [C ? 'tumor peptide on 2 of 3 class I' : 'tumor peptide, now on class I too'], F.tone('cd8').text),
    };
  }

  // ================================================================ states
  const look = (T, toB, tl, at, d = 0.5) => { F.fade(tl, T.A, toB ? 0 : 1, at, d); F.fade(tl, T.B, toB ? 1 : 0, at, d); };
  const lookSet = (T, toB) => { F.setAutoAlpha(T.A, toB ? 0 : 1); F.setAutoAlpha(T.B, toB ? 1 : 0); };

  /** before step 1 (and the base of every rebuild) */
  function reset() {
    replayTw?.kill(); replayTw = null;
    if (!E) return;
    const e = E, put = (el, x, y) => gsap.set(el, { x, y });
    F.readTransforms(gsap, [...e.stars, ...e.bits].map((q) => q.w).concat(e.edgeBit.w, e.inBit, e.dcN, e.tCells.map((T) => T.w), e.tSide, e.tK));
    // tumor: alive, no debris, no danger; the dendritic cell has not eaten yet
    F.setAutoAlpha(e.tumorAlive, 1); F.setAutoAlpha(e.tumorDead.w, 0);
    for (const q of [...e.stars, ...e.bits]) { put(q.w, ...q.from); F.setAutoAlpha(q.w, 0); }
    put(e.edgeBit.w, ...e.edgeFrom); F.setAutoAlpha(e.edgeBit.w, 0);
    put(e.inBit, ...e.inFrom); F.setAutoAlpha(e.inBit, 0);
    cupAt(0);
    F.setAutoAlpha(e.phagoT.w, 0);
    for (const T of [e.tumorDead, e.dcT, e.edgeBit, e.phagoT, e.transitLook]) lookSet(T, false);
    if (e.lab.phagoT) F.setAutoAlpha(e.lab.phagoT, 0);
    F.setAutoAlpha(e.lab.tumor, 0);
    // the trip: nobody in the vessel or the node yet
    transitAt(0); F.setAutoAlpha(e.transit, 0);
    put(e.dcN, ...e.dcNFrom); F.setAutoAlpha(e.dcN, 0);
    F.setAutoAlpha(e.pinSelf, 1); F.setAutoAlpha(e.pinTum, 0);
    F.setAutoAlpha(e.lab.dcN, 0);
    for (const T of e.tCells) { put(T.w, ...T.from); lookSet(T, false); F.setAutoAlpha(T.w, T.shown ? 1 : 0); }
    // the window: its frame, and under the veil only a hint of what it will show
    for (const n of e.connEls) F.setAutoAlpha(n, 0);
    F.setAutoAlpha(e.veil, 0.88);
    put(e.tSide, 0, -ARRIVE * e.s); F.setAutoAlpha(e.tSide, 0);
    put(e.tK, 0, -HELD * e.s);
    F.setAutoAlpha(e.outside, 1);
    for (const n of [e.ringH, e.ringK, e.offK, e.cd8, e.c28On, e.c28Off]) F.setAutoAlpha(n, 0);
    for (const T of [e.m2, e.tcrH.tw, e.tcrH.co]) lookSet(T, false);
    F.setAutoAlpha(e.routeA, 1); F.setAutoAlpha(e.routeADots, 1);
    for (const m of e.m1) { F.setAutoAlpha(m.self, 1); if (m.tum) F.setAutoAlpha(m.tum, 0); }
    F.setAutoAlpha(e.routeB, 0);
    for (const L of e.legs) { L.path.setAttribute('stroke-dashoffset', F.fx(L.len)); F.setAutoAlpha(L.head, 0); }
    F.setAutoAlpha(e.routeBDots, 0);
    lookSet(e.prot, false);
    for (const b of [...e.beadsA, e.beadB, ...e.beadsC]) F.setAutoAlpha(b, 0);
    for (const k of ['winCaps', 'helperT', 'killerT', 'cd4', 'cd8', 'mhc2', 'b7', 'm1Self', 'm1Tum', 'pathOn', 'routeB', 'phago']) if (e.lab[k]) F.setAutoAlpha(e.lab[k], 0);
    F.setAutoAlpha(e.lab.pathOff, 0);
    for (const n of Object.values(e.out)) F.setAutoAlpha(n, 0);
  }

  /** a peptide along a route, turning with it: fade in, travel, fade out at the end */
  function beadAlong(tl, b, pts, at, duration) {
    drive(tl, (p) => {
      const [x, y] = along(pts, p), [x0, y0] = along(pts, p - 0.06), [x1, y1] = along(pts, p + 0.06);
      b.setAttribute('transform', `translate(${F.fx(x)} ${F.fx(y)}) rotate(${F.fx(Math.atan2(y1 - y0, x1 - x0) / F.D2R)})`);
      F.setAlpha(b, Math.min(1, p * 6, (1 - p) * 6));
    }, { duration, ease: 'power1.inOut', at });
  }

  // step 1 · engulf and travel
  function enter1(tl) {
    const e = E;
    F.fade(tl, e.tumorAlive, 0, 0.1, 0.6);
    F.fade(tl, e.tumorDead.w, 1, 0.1, 0.6);
    F.fade(tl, e.lab.tumor, 1, 0.2);
    e.stars.forEach((q, i) => { tl.to(q.w, { x: 0, y: 0, duration: 0.9, ease: MOVE }, 0.4 + i * 0.07); F.fade(tl, q.w, 1, 0.4 + i * 0.07, 0.3); });
    e.bits.forEach((b, i) => { tl.to(b.w, { x: 0, y: 0, duration: 0.9, ease: MOVE }, 0.4 + i * 0.12); F.fade(tl, b.w, 1, 0.4 + i * 0.12, 0.3); });
    // eating: the cell's membrane closes round one scrap; another goes inside and is the phagosome's
    tl.to(e.edgeBit.w, { x: 0, y: 0, duration: 0.9, ease: MOVE }, 0.8);
    F.fade(tl, e.edgeBit.w, 1, 0.8, 0.3);
    drive(tl, cupAt, { duration: 0.8, ease: 'power1.inOut', at: 1.2 });
    tl.to(e.inBit, { x: 0, y: 0, duration: 0.9, ease: MOVE }, 0.6);
    F.fade(tl, e.inBit, 1, 0.6, 0.3);
    F.fade(tl, e.phagoT.w, 1, 1.3, 0.4);
    F.fade(tl, e.inBit, 0, 1.5, 0.3);
    if (e.lab.phagoT) F.fade(tl, e.lab.phagoT, 1, 1.5);
    // the trip: along the vessel, then into the node, mature
    F.fade(tl, e.transit, 1, 1.7, 0.3);
    drive(tl, transitAt, { duration: 1.0, ease: 'power1.inOut', at: 1.7 });
    tl.to(e.dcN, { x: 0, y: 0, duration: 0.9, ease: MOVE }, 2.3);
    F.fade(tl, e.dcN, 1, 2.3, 0.4);
    F.fade(tl, e.lab.dcN, 1, 2.7);
    // the window, as context: what the cell now displays, before any T cell reads it
    for (const n of e.connEls) F.fade(tl, n, 1, 2.7, 0.4);
    F.fade(tl, e.veil, 0.36, 2.6, 0.5);
    for (const k of ['winCaps', 'mhc2', 'm1Self', 'pathOff', 'phago']) F.fade(tl, e.lab[k], 1, 2.9);
    F.fade(tl, e.out.wait, 1, 3.0);
  }

  // step 2 · without cross-presentation
  function enter2(tl) {
    const e = E;
    // the tumor and the trip step back
    for (const T of [e.tumorDead, e.dcT, e.edgeBit, e.phagoT, e.transitLook]) look(T, true, tl, 0, 0.5);
    F.fade(tl, [e.debris, e.danger], 0.55, 0, 0.5);
    if (e.lab.phagoT) F.fade(tl, e.lab.phagoT, 0, 0);
    F.fade(tl, e.veil, 0, 0.1, 0.5);
    F.fade(tl, e.out.wait, 0, 0);
    F.fade(tl, e.lab.winCaps, 0, 0);
    // both T cells dock on the mature cell; the killer, finding only self, then lets go
    // (its receptor comes close, and never touches the self peptide)
    const K = e.tCells[1];
    e.tCells.forEach((T, i) => { tl.to(T.w, { ...arc(T.from, T.via, [T.off[0] * NEAR * i, T.off[1] * NEAR * i]), duration: 1.1, ease: MOVE }, 0.2 + i * 0.15); look(T, true, tl, 0.2 + i * 0.15, 0.6); if (!T.shown) F.fade(tl, T.w, 1, 0.3 + i * 0.15, 0.4); });
    tl.to(K.w, { x: K.off[0], y: K.off[1], duration: 0.7, ease: MOVE }, 2.4);
    // in the window: their membranes arrive, receptors high
    F.fade(tl, e.tSide, 1, 0.7, 0.4);
    tl.to(e.tSide, { y: 0, duration: 1.0, ease: MOVE }, 0.7);
    F.fade(tl, e.outside, 0, 0.9, 0.4);
    F.fade(tl, e.cd8, 1, 1.55, 0.35);
    F.fade(tl, e.lab.helperT, 1, 1.0);
    F.fade(tl, e.lab.killerT, 1, 1.0);
    F.fade(tl, e.lab.cd4, 1, 1.55);
    F.fade(tl, e.lab.cd8, 1, 1.55);
    if (e.lab.b7) F.fade(tl, e.lab.b7, 1, 1.0);
    // route A: engulfed material onto class II
    const ptsA = resample(e.ptsA);
    F.fade(tl, e.routeADots, 0, 0.6, 0.25);
    e.beadsA.forEach((b, i) => beadAlong(tl, b, ptsA, 0.8 + i * 0.42, 1.0));
    F.fade(tl, e.routeADots, 1, 2.1, 0.3);
    // the helper's receptor seats on class II: recognition. The killer's finds only self and is
    // held off, a gap above the groove
    F.fade(tl, e.ringH, 1, 1.8);
    F.fade(tl, e.out.helper, 1, 1.9);
    F.fade(tl, e.offK, 1, 2.0);
    F.fade(tl, e.c28Off, 1, 2.0);
    F.fade(tl, e.out.killNo, 1, 2.2);
  }

  // step 3 · with cross-presentation (or, switched off, the step-2 outcome)
  function enter3(tl) {
    const e = E;
    const K = e.tCells[1];
    if (!crossOn) {
      // the killer tries again: it docks, is held off again, and lets go
      tl.to(K.w, { x: K.off[0] * NEAR, y: K.off[1] * NEAR, duration: 0.5, ease: MOVE }, 0.1);
      tl.to(e.tK, { y: -HELD * 0.55 * e.s, duration: 0.45, ease: MOVE }, 0.35);
      tl.to(e.tK, { y: -HELD * e.s, duration: 0.55, ease: MOVE }, 0.85);
      tl.to(K.w, { x: K.off[0], y: K.off[1], duration: 0.6, ease: MOVE }, 1.0);
      return;
    }
    // the helper's side recedes, for this step is about class I; its recognition ring and "+" stay whole (a half-faded
    // plus would read as a weak signal)
    for (const T of [e.m2, e.tcrH.tw, e.tcrH.co]) look(T, true, tl, 0, 0.4);
    look(e.tCells[0], false, tl, 0, 0.4);
    F.fade(tl, e.routeA, 0.5, 0, 0.4);
    F.fade(tl, e.out.killNo, 0, 0);
    F.fade(tl, e.offK, 0, 0.2, 0.3);
    F.fade(tl, e.c28Off, 0, 0.2, 0.3);
    // route B draws itself: phagosome → class I pathway → class I
    F.fade(tl, e.routeB, 1, 0.1, 0.1);
    tl.to(e.legs[0].path, { attr: { 'stroke-dashoffset': 0 }, duration: 0.7, ease: 'power1.inOut' }, 0.2);
    F.fade(tl, e.legs[0].head, 1, 0.8, 0.2);
    look(e.prot, true, tl, 0.6, 0.4);
    F.fade(tl, e.lab.pathOff, 0, 0.6); F.fade(tl, e.lab.pathOn, 1, 0.6);
    F.fade(tl, e.lab.routeB, 1, 0.5);
    for (const k of [1, 2]) { tl.to(e.legs[k].path, { attr: { 'stroke-dashoffset': 0 }, duration: 0.7, ease: 'power1.inOut' }, 1.0); F.fade(tl, e.legs[k].head, 1, 1.6, 0.2); }
    F.fade(tl, e.routeBDots, 1, 2.45, 0.3);
    // engulfed protein goes in, tumor peptides come out and load two class I
    beadAlong(tl, e.beadB, resample(e.legs[0].pts).slice(0, 35), 0.85, 0.8);
    e.beadsC.forEach((b, i) => beadAlong(tl, b, resample(e.legs[i + 1].pts), 1.6 + i * 0.3, 0.7));
    e.m1.forEach((m, i) => { if (!m.tum) return; F.fade(tl, m.tum, 1, 2.2 + i * 0.12, 0.4); F.fade(tl, m.self, 0, 2.2 + i * 0.12, 0.4); });
    F.fade(tl, e.pinTum, 1, 2.2, 0.4); F.fade(tl, e.pinSelf, 0, 2.2, 0.4);
    F.fade(tl, e.lab.m1Self, 0, 2.3); F.fade(tl, e.lab.m1Tum, 1, 2.3);
    // the killer comes back and the same receptor now seats, in the node and in the window: recognition
    tl.to(K.w, { x: 0, y: 0, duration: 0.8, ease: MOVE }, 2.5);
    tl.to(e.tK, { y: 0, duration: 0.8, ease: MOVE }, 2.5);
    F.fade(tl, e.ringK, 1, 3.2);
    F.fade(tl, e.c28On, 1, 3.25);
    F.fade(tl, e.out.killYes, 1, 3.3);
  }

  // ================================================================ stage and stepper
  await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Figure 4.3: a dendritic cell carries tumor debris from a tumor to a lymph node and shows it to T cells' },
    draw,
    onLayout: () => { names.hide(); stepper?.rebuild(); names.sync(); },
  });

  await F.breathe();

  const toggle = ctx.ui.toggle({
    label: 'Cross-presentation', checked: true,
    onChange: (on) => {
      crossOn = on;
      ctx.announce(on ? 'Cross-presentation on: tumor peptides reach class I, and the killer T cell recognizes them.' : 'Cross-presentation off: class I shows only self, and the killer T cell is not primed.');
      replay();
    },
  });
  toggle.el.classList.add('xp-toggle');
  toggle.el.hidden = true;

  /** rebuild for the switch, then play step 3 from its start (lands at once under reduced motion) */
  function replay() {
    names.hide();
    replayTw?.kill(); replayTw = null;
    stepper.rebuild();
    if (ctx.reducedMotion || stepper.index !== 2) { names.sync(); return; }
    const m = stepper.timeline;
    const a = m.labels['s2:start'], b = m.labels.s2;
    if (a == null || b == null || b - a < 0.05) { names.sync(); return; }
    m.seek(a, true);
    replayTw = gsap.to(m, { time: b, duration: b - a, ease: 'none', onComplete: () => { replayTw = null; names.sync(); } });
  }

  stepper = ctx.ui.stepper({
    steps: [{ enter: enter1 }, { enter: enter2 }, { enter: enter3 }],
    reset,
    onChange(i) {
      need(i);
      replayTw?.kill(); replayTw = null;
      toggle.el.hidden = i !== 2;
      names.hide();
      names.syncAfter(stepper);
    },
  });
  ctx.controls.append(toggle.el);

  return { destroy() { idle?.cancel(); replayTw?.kill(); names.hide(); } };
}
