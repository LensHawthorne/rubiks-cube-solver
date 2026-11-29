# Rubik's Cube solver — make.fun entry

Entry for the make.fun bounty **"Build the best Rubik's Cube solver, 29 Nov 2026"**
(`rubiks-cube-solver-01-run-20261129`, $175 total). The program (`main.ts`, Node 22)
solves a set of 10 scrambled cubes in one run, within one 60-second wall budget.

## How it works

Kociemba's two-phase algorithm (the kit's `twophase.mjs`, derived from cubejs,
MIT) is run under four cube rotations — identity, X, Y, Z (`rot.mjs`) — and the
shortest solution any rotation finds wins. Each rotation puts a different face
pair on the U/D axis, so each rotation searches a genuinely different tree.
The search is budgeted in nodes (4,000,000 per rotation per cube), never in
wall time, so two runs are byte-identical.

## Practice-set result

`grade-local` on the kit's practice set: **score 684,838** (10/10 answered,
all solutions verified to solve their cube), vs the house baseline two-phase
1.0.0 at 564,967. Per-cube lengths: 16, 19, 20, 20, 17, 20, 20, 19, 20, 20
(par 14, 15, 14, 14, 16, 14, 14, 15, 16, 15). Whole run ≈ 10 s on this machine.

## Files

- `main.ts` — entrypoint: reads `/input/<id>/cube.txt`, writes
  `/output/<id>/solution.txt` for each of the 10 cubes.
- `twophase.mjs` — two-phase solver (kit's, with one change: `pruningTable()`
  uses a queue BFS; the distances it writes are identical).
- `cube.mjs` — the kit's cubie model (unchanged).
- `rot.mjs` — cube rotations for axis diversification.
- `LICENSE`, `NOTICE` — MIT; see NOTICE for the cubejs attribution.
