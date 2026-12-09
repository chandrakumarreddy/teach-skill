# Embedded fonts

Every woff2 here is base64-embedded into `library.html` at build time, so the viewer's
typography renders the same **fully offline**.

- `inter-latin-<weight>-normal.woff2` → font-family "Inter", the viewer's UI font, weights
  400 to 800 (Latin subset, from `@fontsource/inter` 5.2.8). Licence: `inter-OFL.txt`.
- `jetbrains-mono*.woff2` → font-family "JetBrains Mono" (optional, not shipped).

A file name with `-<weight>-` in it is embedded at that weight; any other is treated as a
variable font covering 100 to 900. Text outside the Latin subset falls back to the system font.
