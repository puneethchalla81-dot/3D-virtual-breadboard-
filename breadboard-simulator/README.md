# Virtual Breadboard Simulator
Run serve.sh (Mac/Linux) or serve.bat (Windows), then open http://localhost:8000.
Hole alignment: see calibration constants at top of app.js (or use Flip board).

## v5 – Component library
- Library sits in the left sidebar (v5): search, category chips, recently-used row, drag cards onto the board.
- New parts live in `components.js` (catalog, 3D models, info panel). `app.js` only gained small hooks.
- Each part is tagged Simulated / Partial / Visual only. Click a part for its info panel; R or "Rotate part" flips it 180°.
- v7: new photo background with light pulses travelling along its blue traces (`backdrop.js`, `assets/circuit-flow.png`; speed is `SPEED` at the top of `backdrop.js`). Left click sends a silent shock wave. Hole positions re-measured from `breadboard.glb`; bigger parts and LED glow.
