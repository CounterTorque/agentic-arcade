# Color Cue

## Concept

A panel reads **WAIT** for a short, seeded delay. Then it changes to **TAP!** with a triangle, a new label and a green fill. The player taps once, as soon as the change happens. Tapping while it still reads WAIT loses at once ("TOO EARLY"). Not tapping at all loses at the timer ("TOO SLOW").

The cue is never color alone: the shape (square → triangle), the label (WAIT → TAP!) and the color all change together.

## Controls

- `action` (Space / Enter / Z / J / left click): tap once. Only the first press counts.

## Difficulty scaling

- `speed`: the wait before the cue is divided by `speed` (1400–2600 ms at speed 1, so 560–1040 ms at speed 2.5). The timer already shrinks with speed, so the reaction window stays about 1 s at the fastest speed.
- `level`: level 1 has no decoys. Level 2 adds one decoy flicker during the wait and level 3 adds two. A decoy is a thin outline ring around the panel. It is not the cue, so tapping during it is still an early tap.

## Tuning

- `WAIT_MIN_MS` / `WAIT_MAX_MS` (1400 / 2600): the seeded wait at speed 1. The upper bound leaves at least 2.4 s of the 5 s round for the reaction at speed 1, and at least ~0.9 s at speed 2.5.
- `DECOY_MS` (140): how long a decoy stays up. It is shorter than a typical reaction time, so it reads as a flicker rather than a second cue.
- `baseDurationMs` (5000): the round length at speed 1.
- Tie-break: a tap in the same tick the cue first draws counts as early, because the player could not have seen the cue yet.

## Known issues

None yet.
