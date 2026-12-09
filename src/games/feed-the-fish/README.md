# Feed the Fish

Several fish swim around a sunlit tank. Only one has its mouth wide open and is visibly hungry, marked with a pulsing "!" bubble. Click above the tank to drop a food pellet in that fish's column. Time the drop so the pellet arrives where the hungry mouth will be. Feeding the wrong fish, or letting the pellet sink to the floor, loses the round.

Catalogue: `microgames.md` entry 19. Input: pointer click (`Click (Drop food)`). Timeout: lose.

## Plan

1. **Logic (`logic.ts`).** A pure, DOM-free simulation. Fish follow a bouncing horizontal path with a gentle bob. The pellet falls at a fixed 260 px/s (scaled by speed) and is eaten by the first fish whose mouth it touches. The win is decided by whether that fish is the current hungry one.
2. **Levels.** Level 1: 3 fish, hungry fish fixed. Level 2: 5 fish, hungry fish switches once at 1.7 s. Level 3: 7 fish, switches at 1.3 s and 2.7 s. Each switch picks a different fish at random via `ctx.rng`.
3. **Render (`render.ts`).** Canvas 2D art, described below.
4. **Tests.** Logic unit tests cover fish counts, switch timing, bounds, win, wrong-fish and sink losses, and the drop zone. A bot mirrors the simulation with the same seed, aims at the predicted mouth position, and must win across levels, speeds 1 to 2.5, and seeds. Idle and keyboard play lose.

## Art direction

- **Palette:** warm orange, coral, and gold fish against teal-to-deep-blue water. Sandy floor with pebbles and swaying green weed.
- **Light:** faint diagonal sunbeams drift across the water.
- **Fish:** chunky rounded bodies with a tail, dorsal fin, belly highlight, and eye. They face the direction they swim.
- **Hungry cue:** the target fish opens a wide dark mouth that pulses, shows a white thought bubble with a red "!", and has a faint ring on its mouth.
- **Pellet:** a brown-gold round food pellet with a highlight.
- **Feedback:** "FED!" with a golden ring around the mouth on success; "WRONG FISH!", "SANK!", or "TOO SLOW!" on failure, shown during the settle phase.
- **Reduced motion:** sunbeams, weed, and pulsing stop; the hungry cue stays visible.

## Tuning notes

- Fall speed is 260 px/s and fish speed is 90 px/s at speed 1. A mouth near the bottom needs a longer lead, so the bot and the player have to anticipate the fish's movement.
- Switches are not telegraphed beyond the visual cue. The pellet is judged against whichever fish is hungry when it reaches a mouth, so a switch mid-flight can flip the outcome.
