// Print first: checks your heat-set inserts. Left hole = M3 (4.0 mm), right = M2.5 (3.5 mm).
// If either is too loose/tight, change the insert hole parameters in main.forge.js.
return [{ name: 'Insert test block', shape: box(26, 12, 9)
  .subtract(cylinder(9, 2.0).translate(-6, 0, 1.5), cylinder(9, 1.75).translate(7, 0, 1.5)).color('#ddd4c0') }];
