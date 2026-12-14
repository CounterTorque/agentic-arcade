# Feed the Fish

## Concept

Several fish swim back and forth in a tank, but only one is hungry: it has its mouth wide open and a food bubble floating above it. Click to drop a single pellet from the feeder at the top of the tank, timed and placed so it sinks into the hungry fish's mouth.

## Controls

- `pointer`: move the mouse to aim the feeder (a dashed guide shows the drop column) and left-click to drop the pellet. You get one pellet per round.

## Difficulty scaling

- **speed** (1 to 2.5): all motion (swimming, sinking, hunger switches) runs on game time = real time x speed, and the host shortens the round by the same factor, so the layout stays equally solvable.
- **level 1**: 3 fish, the hungry fish never changes.
- **level 2**: 5 fish, the hungry fish switches once (900 to 1500 ms of game time).
- **level 3**: 7 fish, the hungry fish switches twice (700 to 1000 ms, then 1500 to 1900 ms).

Result: the pellet reaching the hungry fish's mouth wins. A closed-mouth fish eating it, the pellet hitting the sand, or no drop by the time limit loses.

## Tuning

| Constant | Value | Notes |
|---|---|---|
| `SINK_SPEED` | 230 px/s | Pellet falls from y=132 to the floor at y=646 in about 2.2 s of game time |
| `HUNGRY_RADIUS` / `OTHER_RADIUS` | 40 / 30 px | Mouth capture radius; a bit more forgiving for the hungry fish |
| fish swim speed | 55-95, 65-105, 75-115 px/s | Per level; fish bounce between x=90 and x=870, so position is closed-form (`fishPose`) |
| lanes | 7 evenly spaced between y=230 and y=560 | Shuffled with `ctx.rng` |

## Files

- `logic.ts`: pure simulation (`createState`, `step`, `fishPose`), stepped in 8 ms sub-steps so results do not depend on frame rate.
- `render.ts`: Canvas drawing.
- `assets/`: hand-written SVG art: tank scene, four fish colours each with closed and open mouths, feeder can, and pellet.
- `game.test.ts` uses a brute-force bot that searches (frame, x) drops and proves every level/speed/seed is winnable.
