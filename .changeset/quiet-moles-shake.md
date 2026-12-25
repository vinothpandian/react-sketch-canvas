---
"react-sketch-canvas": patch
---

Declare `"sideEffects": false`, so bundlers can drop the package when nothing from it is used, such as an unused re-export in a barrel file or an inline `import { type ... }` under `verbatimModuleSyntax`. Apps that render a component get no size change.
