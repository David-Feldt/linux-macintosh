// Compact all-in-one case (classic compact-Mac proportions) for a
// Bosgame P3 mini PC + 7" HDMI LCD module.
//
// Process: FDM-printed PETG/ASA, two main shells (front bezel + tapered rear
// shell) sized to fit a 256 mm printer bed. Joined by a spigot sleeve and four
// M3 screws (2 bottom, 2 top). Display PCB screwed by its corner tabs to four
// bezel posts (M2.5). Mini PC lies flat at the back on rails, rear ports exposed through a
// back window, held by a screwed strap.
//
// Axes: X = width, Y = depth (front face at y = 0, facing -Y), Z = up.

// ---------- Parameters ----------
const showPart = Param.choice("Show", "Assembly",
  ["Assembly", "Front bezel", "Rear shell", "PC hold-down strap"]);
const printOrient = Param.bool("Print orientation", false); // lay single parts on the bed for export

// Purchased parts (MEASURE YOURS and update these)
const pcW = param("PC width", 130, { min: 100, max: 160, unit: "mm" });
const pcD = param("PC depth", 130, { min: 100, max: 160, unit: "mm" });
const pcH = param("PC height", 45, { min: 30, max: 70, unit: "mm" });

// Display: LCDwiki "7inch HDMI Display-C" (SKU MPI7002), from its outline drawing.
// All offsets are seen from the FRONT; HDMI + micro-USB are on the right (+X) edge.
const pcbW = 164.9, pcbH = 124.27, pcbBodyH = 106.96, pcbT = 1.6;
const holeDX = 156.9, holeDZ = 114.96;        // corner-tab holes, dia 3.0
const lcdW = 164.9, lcdH = 100, lcdTop = 9.52; // LCD body; top edge below PCB top
const stackT = 7.28;                          // glass front to PCB front
const hdmiT = 6.27;                           // HDMI height behind PCB
const viewW = 154.21, viewH = 85.92;          // lit area
const viewTop = 14.35, viewRight = 6.99;      // lit area edges from PCB top / right
const portZs = { hdmi: 20.25, usb1: 38.62, usb2: 51.73 }; // port centers below PCB top
const glassGap = 0.2;                         // keeps screw load off the glass
const plugRoom = param("Side plug room", 17, { min: 10, max: 45, unit: "mm" });

// Case
const W = param("Case width", 212, { min: 180, max: 250, unit: "mm" });
const H = param("Case height", 187, { min: 170, max: 300, unit: "mm" });
const pcSide = param("PC side clearance", 1, { min: 0.3, max: 3, unit: "mm" });
const pcGap = param("PC front/back gap", 1, { min: 0.5, max: 10, unit: "mm" });
const ioW = param("Front I/O slot width", 116, { min: 40, max: 126, unit: "mm" });
const ioH = param("Front I/O slot height", 34, { min: 10, max: 42, unit: "mm" });
const R = param("Corner radius", 14, { min: 4, max: 30, unit: "mm" });
const Db = param("Bezel depth", 40, { min: 25, max: 60, unit: "mm" });
const screenZ = param("Screen center height", 124, { min: 110, max: 220, unit: "mm" });
const taperX = param("Rear taper width", 0.86, { min: 0.7, max: 1 });
const taperZ = param("Rear taper height", 0.92, { min: 0.7, max: 1 });

const t = 2.5;     // general wall
const tf = 3;      // front wall
const tb = 3;      // back wall
const D = tf + pcGap + pcD + pcGap + tb; // case depth follows the PC depth
const railTop = 8; // PC underside height
const fit = 0.3;   // spigot clearance per side
const st = 2;      // spigot sleeve wall
const F = 8;       // thick flange length inside rear shell
const sleeveLen = 10; // sleeve projection into bezel
const footH = 3;

// M3 hardware
const m3Clear = 1.7, m3Shank = 1.2, m3HeadR = 2.75, m3HeadH = 2;
// Heat-set insert holes (diameter): match these to your insert maker's spec
const m3Insert = param("M3 insert hole", 4.0, { min: 3.6, max: 5, unit: "mm" }) / 2;
const m25Insert = param("M2.5 insert hole", 3.5, { min: 3, max: 4.2, unit: "mm" }) / 2;
const m3InsertLen = 5, m25InsertLen = 4;
const m25Shank = 1.0, m25HeadR = 2.4, m25HeadH = 1.8; // display screws

// ---------- Helpers ----------
// Rounded-rect profile in the XZ plane, bottom at z = zb.
const profile = (w, h, r, zb) => roundedRect(w, h, Math.max(0.5, r)).translate(0, zb + h / 2);
// Extrude a profile along +Y starting at y0 (optionally tapering about z = 0).
function prismY(sk, y0, len, scale) {
  const s = scale ? sk.extrude(len, { scaleTop: scale }) : sk.extrude(len);
  return s.rotateX(90).rotateZ(180).translate(0, y0, 0);
}
const alongY = (h, r) => cylinder(h, r).pointAlong([0, 1, 0]);

// ---------- Front bezel ----------
// PCB placed so the lit area is centered on x = 0, z = screenZ
const pcbX = viewRight + viewW / 2 - pcbW / 2;
const pcbTopZ = screenZ + viewH / 2 + viewTop;
const pcbZ = pcbTopZ - pcbH / 2;
const pcbY = tf + glassGap + stackT;         // PCB front face = post tops
const lcdHoles = [];
for (const sx of [-1, 1]) for (const sz of [-1, 1])
  lcdHoles.push([pcbX + sx * holeDX / 2, pcbZ + sz * holeDZ / 2]);

const bezelShell = prismY(profile(W, H, R, 0), 0, Db)
  .subtract(prismY(profile(W - 2 * t, H - 2 * t, R - t, t), tf, Db));

const lcdBosses = [];
for (const [x, z] of lcdHoles)
  lcdBosses.push(alongY(pcbY - tf + 0.5, 4).translate(x, tf - 0.5, z));

const seamScrewXs = [-78, 78]; // outboard of the PC, which now crosses the seam
const seamY = Db - 5;

const bezelCuts = [
  // display window + shallow recessed surround
  prismY(roundedRect(viewW + 1, viewH + 1, 2).translate(0, screenZ), -1, tf + 2),
  prismY(roundedRect(viewW + 22, viewH + 18, 6).translate(0, screenZ), -1, 2),
  // front slot: PC power button + front I/O
  prismY(roundedRect(ioW, ioH, 4).translate(0, railTop + pcH / 2), -1, tf + 2),
];
for (const [x, z] of lcdHoles)
  bezelCuts.push(alongY(pcbY, m25Insert).translate(x, tf + 0.2, z)); // blind: front face stays closed
for (const x of seamScrewXs) {
  bezelCuts.push(cylinder(t + 2, m3Clear).translate(x, seamY, -1));          // bottom
  bezelCuts.push(cylinder(t + 2, m3Clear).translate(x, seamY, H - t - 1));   // top
}
// front PC rails, stopping short of the rear shell's sleeve
const frontRails = [-45, 45].map((x) =>
  box(10, Db - sleeveLen - 2 - (tf - 0.5), railTop - 1).translate(x, (Db - sleeveLen - 2 + tf - 0.5) / 2, 1));
const bezel = union(bezelShell, ...lcdBosses, ...frontRails).subtract(...bezelCuts);

// ---------- Rear shell ----------
const Lr = D - Db;
const sxAt = (y) => 1 - (1 - taperX) * (y - Db) / Lr;
const szAt = (y) => 1 - (1 - taperZ) * (y - Db) / Lr;
const innerProfileAt = (y) => profile((W - 2 * t) * sxAt(y), (H - 2 * t) * szAt(y), R - t, t * szAt(y));

const outer = prismY(profile(W, H, R, 0), Db, Lr, [taperX, taperZ]);
const yIn0 = Db + F, yIn1 = D - tb;
const inner = prismY(innerProfileAt(yIn0), yIn0, yIn1 - yIn0,
  [sxAt(yIn1) / sxAt(yIn0), szAt(yIn1) / szAt(yIn0)]);

const sleeveOuterP = profile(W - 2 * t - 2 * fit, H - 2 * t - 2 * fit, R - t - fit, t + fit);
const sleeveInnerP = profile(W - 2 * t - 2 * fit - 2 * st, H - 2 * t - 2 * fit - 2 * st, R - t - fit - st, t + fit + st);
const sleeve = prismY(sleeveOuterP, Db - sleeveLen, sleeveLen + 0.5);
const sleeveCavity = prismY(sleeveInnerP, Db - sleeveLen - 1, sleeveLen + F + 1.5);

// seam screw pads on the sleeve (bottom + top)
const sleeveBotZ = t + fit + st, sleeveTopZ = H - t - fit - st;
const seamPads = [];
for (const x of seamScrewXs) {
  seamPads.push(box(10, 10, 6).translate(x, seamY, sleeveBotZ - 0.5));
  seamPads.push(box(10, 10, 6).translate(x, seamY, sleeveTopZ - 5.5));
}

// mini PC cradle (rails + side lips), hold-down posts
const pcY = tf + pcGap + pcD / 2;
const railY0 = Db + 1, railY1 = yIn1 - 8; // rear-shell rails start behind the seam
const railLen = railY1 - railY0, railY = (railY0 + railY1) / 2;
const cradle = [];
for (const x of [-45, 45]) cradle.push(box(10, railLen, railTop - 1).translate(x, railY, 1));
for (const s of [-1, 1]) cradle.push(box(3, railLen, 13).translate(s * (pcW / 2 + pcSide + 1.5), railY, 1));
const postX = pcW / 2 + 10;
const posts = [-postX, postX].map((x) => cylinder(railTop + pcH - 1, 5).translate(x, pcY, 1));

const vents = [];
for (let i = -3; i <= 3; i++) vents.push(box(3, yIn1 - 20 - (yIn0 + 4), 10).translate(i * 10, (yIn1 - 20 + yIn0 + 4) / 2, -2));          // floor intake
for (let y = yIn0 + 8; y <= yIn1 - 15; y += 10) vents.push(box(110, 4, 60).translate(0, y, H - 40)); // top exhaust
for (let i = 0; i < 6; i++) vents.push(box(100, 14, 4).translate(0, D - 1, railTop + pcH + 34 + i * 10));          // back exhaust

const cableW = 70, cableH = 22, cableZ = railTop + pcH + 4;
const shellCuts = [
  ...vents,
  box(pcW - 14, 14, pcH - 8).translate(0, D - 1, railTop + 4),  // rear I/O window
  box(cableW, 14, cableH).translate(0, D - 1, cableZ),          // cable return: PC rear ports -> display
];
for (const x of seamScrewXs) {
  shellCuts.push(cylinder(9, m3Insert).translate(x, seamY, t));
  shellCuts.push(cylinder(11, m3Insert).translate(x, seamY, H - t - 10.5));
}
for (const x of [-postX, postX]) shellCuts.push(cylinder(12, m3Insert).translate(x, pcY, railTop + pcH - 10));

const rearHollow = union(outer, sleeve).subtract(inner, sleeveCavity);
const rearShell = union(rearHollow, ...seamPads, ...cradle, ...posts).subtract(...shellCuts);

// PC hold-down strap
const strapZ = railTop + pcH;
const strap = box(2 * postX + 10, 16, 3).translate(0, pcY, strapZ)
  .subtract(...[-postX, postX].map((x) => cylinder(5, m3Clear).translate(x, pcY, strapZ - 1)));

// ---------- Purchased parts ----------
const edgeX = pcbX + pcbW / 2; // ports sit on this edge
const tabs = lcdHoles.map(([x, z]) => {
  const inward = z > pcbZ ? -1 : 1;
  return union(alongY(pcbT, 4).translate(x, pcbY, z),
    box(8, pcbT, 6).translate(x, pcbY + pcbT / 2, z + inward * 3 - 3));
});
const portBox = (w, d, h, below) =>
  box(d, h + 0.2, w).translate(edgeX - d / 2, pcbY + pcbT + h / 2 - 0.1, pcbTopZ - below - w / 2);
const lcd = union(
  box(pcbW, pcbT, pcbBodyH).translate(pcbX, pcbY + pcbT / 2, pcbZ - pcbBodyH / 2),
  ...tabs,
  box(lcdW, stackT + 0.1, lcdH).translate(pcbX, tf + glassGap + (stackT + 0.1) / 2, pcbTopZ - lcdTop - lcdH),
  portBox(15, 11, hdmiT, portZs.hdmi), portBox(8, 6, 3, portZs.usb1), portBox(8, 6, 3, portZs.usb2),
).subtract(...lcdHoles.map(([x, z]) => alongY(pcbT + 2, 1.5).translate(x, pcbY - 1, z)));
const pc = box(pcW, pcD, pcH).translate(0, pcY, railTop);

// M3 pan-head screws: head + minor-diameter shank (threads into pilot)
const screwUp = (len) => union(cylinder(m3HeadH, m3HeadR).translate(0, 0, -m3HeadH), cylinder(len, m3Shank));
const screwDown = (len) => screwUp(len).rotateX(180);
const screwY = (len) => union(alongY(m25HeadH, m25HeadR), alongY(len, m25Shank).translate(0, -len, 0));

const screws = [];
for (const x of seamScrewXs) {
  screws.push({ name: `Seam screw bottom ${x > 0 ? "R" : "L"}`, shape: screwUp(10).translate(x, seamY, 0) });
  screws.push({ name: `Seam screw top ${x > 0 ? "R" : "L"}`, shape: screwDown(10).translate(x, seamY, H) });
}
for (const [x, z] of lcdHoles)
  screws.push({ name: `LCD screw ${x > 0 ? "R" : "L"} ${z > screenZ ? "top" : "bottom"}`, shape: screwY(8).translate(x, pcbY + pcbT, z) });
for (const x of [-postX, postX])
  screws.push({ name: `Strap screw ${x > 0 ? "R" : "L"}`, shape: screwDown(10).translate(x, pcY, strapZ + 3 + m3HeadH) });

// Brass heat-set inserts. Each is trapped by the part that screws onto it.
const insert = (len, ro, ri) => cylinder(len, ro - 0.02).subtract(cylinder(len + 2, ri).translate(0, 0, -1));
const inserts = [];
for (const x of seamScrewXs) {
  inserts.push(insert(m3InsertLen, m3Insert, 1.25).translate(x, seamY, t + fit));
  inserts.push(insert(m3InsertLen, m3Insert, 1.25).translate(x, seamY, H - t - fit - m3InsertLen));
}
for (const x of [-postX, postX])
  inserts.push(insert(m3InsertLen, m3Insert, 1.25).translate(x, pcY, strapZ - m3InsertLen));
for (const [x, z] of lcdHoles)
  inserts.push(insert(m25InsertLen, m25Insert, 1.05).pointAlong([0, 1, 0]).translate(x, pcbY - m25InsertLen, z));

const footPts = [[-84, 15], [84, 15], [-70, D - 15], [70, D - 15]];
const feet = footPts.map(([x, y], i) => ({
  name: `Rubber foot ${i + 1}`, shape: cylinder(footH, 6).translate(x, y, -footH),
}));

// ---------- Checks ----------
verify.clearanceBetween("rear shell seats against bezel", rearShell, bezel, -0.01, 0.05);
verify.clearanceBetween("display PCB seated on posts", lcd, bezel, -0.01, 0.05);
verify.greaterThan("plug room beside HDMI/USB (to seam sleeve)", W / 2 - t - fit - st - edgeX, plugRoom - 0.01);
verify.greaterThan("cable opening clears PC top", cableZ - (railTop + pcH), 3);
verify.greaterThan("insert wall, seam pads", 5 - m3Insert, 1.6);
verify.greaterThan("insert wall, display posts", 4 - m25Insert, 1.6);
verify.greaterThan("display PCB clears case top", H - t - pcbTopZ, 1);
verify.clearanceBetween("PC sits on cradle rails", pc, rearShell, -0.01, 0.05);
verify.clearanceBetween("strap holds PC down", strap, pc, -0.01, 0.05);
verify.clearanceBetween("PC front face behind bezel wall", pc, bezel, -0.01, pcGap + 0.05);
verify.greaterThan("front slot clears screen recess", (screenZ - (viewH + 18) / 2) - (railTop + pcH / 2 + ioH / 2), 4);
verify.greaterThan("PC clears rear-shell top", (H - 2 * t) * szAt(D) + t - (railTop + pcH), 20);
verify.greaterThan("display tabs clear PC top", pcbTopZ - pcbH - (railTop + pcH), 2);
verify.lessThan("bezel fits 256 bed", Math.max(W, H), 256);
verify.lessThan("rear shell fits 256 build height", Lr + sleeveLen, 256);

// ---------- Scene ----------
scene({
  background: { top: '#c3ccd7', bottom: '#566474' },
  camera: { position: [-380, -520, 380], target: [0, 90, 120], fov: 36 },
  environment: { preset: 'studio', intensity: 0.2, background: false },
  lights: [
    { type: 'ambient', color: '#efe7dc', intensity: 0.16 },
    { type: 'directional', position: [-260, -320, 420], color: '#ffe2bf', intensity: 2.8, castShadow: true },
    { type: 'directional', position: [260, 210, 220], color: '#d4e6fb', intensity: 0.8 },
  ],
  ground: { visible: true, color: '#6b7682', height: -footH, receiveShadow: true },
  postProcessing: { vignette: { darkness: 0.4, offset: 0.32 }, toneMappingExposure: 1.1 },
});

const beige = '#ddd4c0';

// Single-part views (selected with the "Show" dropdown). With "Print orientation"
// on, each part is laid on the bed (z = 0) the way it should be printed:
//   bezel: front face down; rear shell: back wall down (open front up);
//   strap: flat.
const onBed = (s) => s.placeReference('bottom', [0, 0, 0]);
const bezelP = printOrient ? onBed(bezel.rotateX(90)) : bezel;
const rearP = printOrient ? onBed(rearShell.rotateX(-90)) : rearShell;
const strapP = printOrient ? onBed(strap) : strap;
if (printOrient) {
  verify.lessThan("bezel print footprint fits 256 bed", Math.max(W, H), 256);
  const rb = rearP.boundingBox();
  verify.lessThan("rear shell print footprint fits 256 bed", Math.max(rb.max[0] - rb.min[0], rb.max[1] - rb.min[1]), 256);
}
if (showPart === "Front bezel")
  return [{ name: 'Front bezel', shape: bezelP.color(beige).material({ roughness: 0.7 }) }];
if (showPart === "Rear shell")
  return [{ name: 'Rear shell', shape: rearP.color('#d3c9b3').material({ roughness: 0.7 }) }];
if (showPart === "PC hold-down strap")
  return [{ name: 'PC hold-down strap', shape: strapP.color('#5a5a5a') }];

// Viewport explode slider: pull the case apart along its assembly directions
const fwd = [0, -1, 0], back = [0, 1, 0], up = [0, 0, 1], down = [0, 0, -1];
const explodeDirs = {
  'Front bezel': { direction: fwd, stage: 1.4 },
  'LCD module (purchased)': { direction: fwd, stage: 0.7 },
  'Rear shell': { direction: back, stage: 1.4 },
  'Bosgame P3 (purchased)': { direction: up, stage: 1.6 },
  'PC hold-down strap': { direction: up, stage: 2.4 },
};
for (const s of screws) explodeDirs[s.name] = {
  direction: s.name.includes('bottom') && s.name.startsWith('Seam') ? down
    : s.name.startsWith('LCD') ? back : up,
  stage: s.name.startsWith('Strap') ? 3 : s.name.startsWith('LCD') ? 0.5 : 2,
};
for (const f of feet) explodeDirs[f.name] = { direction: down, stage: 1 };
explodeView({ amountScale: 1.5, byName: explodeDirs });

return [
  { name: 'Front bezel', tags: ['printed'], shape: bezel.color(beige).material({ roughness: 0.7 }) },
  { name: 'Rear shell', tags: ['printed'], shape: rearShell.color('#d3c9b3').material({ roughness: 0.7 }) },
  { name: 'PC hold-down strap', tags: ['printed'], shape: strap.color('#5a5a5a') },
  { name: 'LCD module (purchased)', tags: ['purchased'], shape: lcd.color('#111418').material({ roughness: 0.15, metalness: 0.1 }) },
  { name: 'Bosgame P3 (purchased)', tags: ['purchased'], shape: pc.color('#3a3d42').material({ roughness: 0.5, metalness: 0.3 }) },
  ...screws.map((s) => ({ ...s, tags: ['fastener'], shape: s.shape.color('#b8bcc2').material({ metalness: 0.8, roughness: 0.3 }) })),
  ...inserts.map((shape, i) => ({ name: `Heat-set insert ${i < 6 ? 'M3' : 'M2.5'} ${i + 1}`, tags: ['fastener'], shape: shape.color('#c9a24b').material({ metalness: 0.8, roughness: 0.35 }) })),
  ...feet.map((f) => ({ ...f, tags: ['purchased'], shape: f.shape.color('#1b1b1b') })),
];
