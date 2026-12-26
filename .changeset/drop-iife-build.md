---
"react-sketch-canvas": patch
---

Stop publishing `dist/index.global.js`. The IIFE bundle was not referenced by any `package.json` field and defined no global, so it could not be used from a `<script>` tag. CDN URLs hard-coded to this file will 404 on this release and later; URLs pinned to 8.0.0 or earlier keep working. The ESM and CommonJS builds are unchanged.
