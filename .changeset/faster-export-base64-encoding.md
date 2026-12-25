---
"react-sketch-canvas": patch
---

Speed up `exportImage` for large drawings by base64-encoding the SVG in 32K chunks instead of one byte at a time. Output is unchanged.
