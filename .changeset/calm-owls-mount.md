---
"react-sketch-canvas": patch
---

Behaviour change: `onChange` is no longer called with `[]` when the canvas mounts. It is now first called when the paths change, so an autosave handler can no longer overwrite stored drawings before they are restored. If you relied on the mount call to initialise your own state, start that state as `[]` instead. Calls after drawing, erasing, `undo`, `redo`, `clearCanvas`, `resetCanvas`, and `loadPaths` are unchanged.
