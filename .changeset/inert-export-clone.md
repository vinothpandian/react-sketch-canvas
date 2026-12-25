---
"react-sketch-canvas": patch
---

Avoid redundant downloads of cross-origin background images on repeat exports (seen in Chromium when the server sends `Vary: Origin`, and in WebKit). The canvas is now cloned into an inert document, so the clone no longer loads its `<image href>`.
