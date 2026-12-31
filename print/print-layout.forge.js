// Preview of the exported print files, side by side on separate "beds".
// Loads the actual STLs in this folder (re-export to refresh).
const files = [
  ['Front bezel', './front-bezel.stl', '#ddd4c0'],
  ['Rear shell', './rear-shell.stl', '#d3c9b3'],
  ['PC hold-down strap', './pc-hold-down-strap.stl', '#5a5a5a'],
];
const bed = 256, gap = 40;
const out = [];
files.forEach(([name, file, color], i) => {
  const x = (i - 1) * (bed + gap);
  const part = importMesh(file).placeReference('bottom', [x, 0, 0]);
  out.push({ name, shape: part.color(color) });
  out.push({ name: `${name} bed (256 mm)`, shape: box(bed, bed, 1).translate(x, 0, -1).color('#2b2f36') });
});
return out;
