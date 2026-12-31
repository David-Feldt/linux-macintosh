# Compact Retro Linux Case

A 3D-printable all-in-one case for a mini PC and a 7" HDMI display, inspired by
classic compact Macs. It is a parametric [ForgeCAD](https://forgecad.io) model.

![Assembled case, front left](renders/case-front-left.png)

The finished build:

![Printed case with the display on](images/linux_mac.jpg)

| Back | Side section (front at left) |
| --- | --- |
| ![Back view](renders/case-back.png) | ![Side section](renders/section-side.png) |

The case is about 212 × 187 × 138 mm (W × H × D), plus 3 mm feet. Each part is
sized to fit a 256 mm print bed.

## Parts

**Measure your own PC and display before printing.** The defaults describe the
parts below, and other revisions may differ.

| Qty | Part | Notes |
| --- | --- | --- |
| 1 | Bosgame P3 mini PC | Modeled as 130 × 130 × 45 mm |
| 1 | LCDwiki 7inch HDMI Display-C (`MPI7002`) | 164.9 × 124.27 mm including mounting tabs |
| 6 | M3 × 10 mm pan-head screws | 4 for the seam, 2 for the strap |
| 4 | M2.5 × 8 mm pan-head screws | Display |
| 6 | M3 heat-set inserts, 5 mm long | For 4.0 mm holes |
| 4 | M2.5 heat-set inserts, 4 mm long | For 3.5 mm holes |
| 4 | Stick-on rubber feet, 12 mm diameter × 3 mm | |

You also need HDMI and micro-USB cables for the display. There is about 17 mm of
room beside its ports, so use low-profile or right-angle plugs.

## Printing

The design is intended for PETG or ASA. The STLs in `print/` are already oriented.

1. Print `insert-test.stl` first and try your heat-set inserts in it. The left hole
   is M3 and the right is M2.5. If the fit is off, change the insert hole
   parameters and export the parts again.
2. Print the case:

| File | Orientation |
| --- | --- |
| `front-bezel.stl` | Front face down |
| `rear-shell.stl` | Back wall down; check whether your slicer wants supports |
| `pc-hold-down-strap.stl` | Flat |

## Assembly

1. Press the heat-set inserts into the display posts, seam pads and strap posts.
2. Screw the display to the four bezel posts with the M2.5 screws.
3. Slide the PC onto the rails in the rear shell and screw the strap over it.
4. Connect the display cables, routing them through the opening above the PC's
   rear ports.
5. Slide the bezel over the rear shell's sleeve and fasten the four seam screws,
   two on top and two underneath.
6. Stick on the feet.

## Customizing

The model is `src/main.forge.js`. PC size, case size, clearances and insert holes
are parameters. The display dimensions are constants near the top of the file.

```sh
# Run the model and its built-in fit checks
forgecad run src/main.forge.js

# Export a part, oriented for printing
forgecad export stl src/main.forge.js \
  -p "Show=Rear shell" -p "Print orientation=1" \
  --output print/rear-shell.stl
```

`Show` accepts `Front bezel`, `Rear shell` or `PC hold-down strap`. To see the
exported STLs side by side, open `print/print-layout.forge.js`.

## License

© 2026 David Feldt. Licensed under [CC BY 4.0](LICENSE): you can share and adapt
this design, including commercially, as long as you give credit.

This is an independent project. It is not affiliated with or endorsed by Apple,
Bosgame or LCDwiki. Product names are trademarks of their owners.
