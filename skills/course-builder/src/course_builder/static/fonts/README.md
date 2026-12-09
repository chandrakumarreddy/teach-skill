# Embedded fonts (optional)

Drop woff2 files here and they are base64-embedded into `library.html` at build
time, so the design's typography renders pixel-true **fully offline**.

Recognized names (prefix match, any subset/weights — a variable woff2 is ideal):
- `plus-jakarta-sans*.woff2`  → font-family "Plus Jakarta Sans"
- `jetbrains-mono*.woff2`     → font-family "JetBrains Mono"

If no files are present, the viewer falls back to the system font stack. Both
families are OFL-licensed (Google Fonts), so embedding is permitted.
