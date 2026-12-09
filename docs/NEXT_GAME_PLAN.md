# Plan for the Next Micro Game

## Executive Summary

This document outlines a strategic plan for implementing the next micro game in the Agentic Arcade. Currently, **19 of 50 games** from the spec are implemented. This plan identifies the next game to build, provides detailed implementation guidance, and suggests a sequence for future games.

---

## Current Status

### Implemented Games (19)

**Timing (one button):** Golden Toast, Thread the Needle, Bite, Cheese Heist, Grand Opening, Trapeze, Pour It Up, Crane Stack, Safecracker, Pancake Flip

**Aim & Click:** Swat, Bullseye, Gopher Bop, Lights Out, Odd One Out, Bubble Wrap, Say Cheese, Lasso

**Other:** Jump (custom, not in spec)

### Not Yet Implemented (31)

| Category | Games | Count |
|----------|-------|-------|
| Drag & Trace | Plug It In, Zip It Up, Peel Out, Fresh Coat, Laundry Day, Balance the Scale, Maze Dash, Price Check, Last Piece, Top of the Tree | 10 |
| Mash & Hold | Pump It, Tug of War, Wake Up Call, Candle Blowout, Soft Landing | 5 |
| Move & Dodge | Lane Change, Brolly, Egg Catcher, Duckling Dash, Freeze, Tightrope, Save, Scoop Stack | 8 |
| Memory & Logic | Echo Pads, Shell Game, Count the Sheep, Shadow Match, Arrow Rush, Quick Math, Key Fit | 7 |
| Aim & Click (continued) | Feed the Fish, Stamp of Approval | 2 |

---

## Recommended Next Game: **Pump It** (ID: `pump-it`)

### Why This Game?

1. **Fills a gap:** No "Mash & Hold" category games are implemented yet, providing variety.
2. **Moderate complexity:** More complex than simple timing games but simpler than multi-phase games like Crane Stack.
3. **Clear mechanics:** Straightforward pressure gauge simulation with visual feedback.
4. **Good difficulty scaling:** Three levels with clear parameter changes (pressure per press, green zone narrowing).
5. **Reusable patterns:** Gauge/meter mechanics are useful for future games (Soft Landing, Tug of War).

### Spec Summary

**Category:** Mash & Hold  
**ID:** `pump-it`  
**Title:** Pump It  
**Verb:** `PUMP!`  
**Controls:** `action` (Space/Click)  
**Control Hint:** `Mash Space/Click (Pump)`  
**Duration:** 5 seconds  
**Outcome on Timeout:** `lose`

#### Concept
A deflated bicycle tire is attached to a hand pump with a pressure gauge on top. The player mashes the button to pump air, and the needle must stop in the green zone. Under-filling leaves a flat tire; over-pumping makes it burst in a starburst of rubber scraps.

#### Win Condition
Gauge needle is in the green zone on the final tick (evaluated when time runs out).

#### Lose Condition
Needle below green (flat) or above green (burst) on the final tick; a burst ends the round immediately.

#### Difficulty Levels

| Level | Pressure per Press | Green Zone | Notes |
|-------|-------------------|-----------|-------|
| 1 | +6% | 60–80% | Easiest: wide zone, slow accumulation |
| 2 | +9% | 65–78% | Medium: narrower zone, faster accumulation |
| 3 | +12% | 70–76% | Hardest: very narrow zone, rapid accumulation |

#### Speed Scaling
All pressure values and rates scale by `difficulty.speed` (1.0 to 2.5). At speed 2.5, the player must pump much faster to reach the target zone.

---

## Implementation Approach

### File Structure
```
src/games/pump-it/
├── manifest.ts          # Game metadata
├── index.ts             # Main game module with create/tick/end hooks
├── logic.ts             # Pure simulation (state, step function)
├── logic.test.ts        # Unit tests for logic
├── render.ts            # Canvas rendering
├── game.test.ts         # Integration tests using fake-host
├── README.md            # Concept, controls, difficulty, tuning notes
└── assets/              # Optional: pump, tire, gauge images (or draw with canvas)
```

### Key Implementation Details

#### State Structure (`logic.ts`)
```typescript
interface PumpState {
  pressure: number;           // 0–100%
  pumpCount: number;          // Total presses
  burst: boolean;             // True if over-pressurized
  greenZoneMin: number;       // e.g., 60 at level 1
  greenZoneMax: number;       // e.g., 80 at level 1
  pressurePerPress: number;   // e.g., 6 at level 1, scaled by speed
}
```

#### Tick Logic
1. **Input handling:** Detect `input.wasPressed('action')` each frame.
2. **Pressure increase:** Add `pressurePerPress * (dt / 1000)` per press (smooth accumulation).
3. **Burst check:** If `pressure > 100`, set `burst = true` and resolve immediately as `lose`.
4. **Final evaluation:** On the tick where `frame.remaining === 0`, check if pressure is in the green zone:
   - If yes: `ctx.resolve('win')`
   - If no: `ctx.resolve('lose')`

#### Rendering
- **Pump:** Simple SVG or canvas drawing of a hand pump.
- **Tire:** Deflated → inflated visual progression.
- **Gauge:** Circular or linear pressure meter with:
  - Red zone (0–59% or below green)
  - Green zone (60–80% or per level)
  - Red zone (81–100% or above green)
  - Animated needle pointing to current pressure
- **Burst effect:** If burst, show starburst animation and rubber scraps flying.
- **Settle phase:** Show final state (flat tire, safe, or burst).

### Difficulty Scaling Checklist
- [ ] Pressure per press increases with level (6% → 9% → 12%)
- [ ] Green zone narrows with level (20% → 13% → 6%)
- [ ] All values scale by `difficulty.speed`
- [ ] Game is winnable and losable at all speed/level combinations
- [ ] Burst happens immediately when pressure exceeds 100%

### Testing Strategy

#### Unit Tests (`logic.test.ts`)
- Test pressure accumulation over time
- Test burst detection
- Test win/lose conditions at each level
- Test speed scaling
- Test edge cases (exactly at green zone boundaries)

#### Integration Tests (`game.test.ts`)
- Simulate rapid mashing to reach green zone
- Simulate slow mashing to stay below green zone
- Simulate over-mashing to trigger burst
- Test at multiple speeds and levels
- Verify settle phase shows correct final state

#### Manual Testing
- Play at speed 1.0, level 1 (should be easy to win)
- Play at speed 2.5, level 3 (should be challenging)
- Verify burst animation plays correctly
- Verify gauge needle moves smoothly
- Check that no console errors occur

---

## Implementation Checklist

- [ ] Scaffold game with `npm run new:game -- pump-it --title "Pump It" --verb "PUMP!" --controls "Mash Space/Click (Pump)"`
- [ ] Implement `logic.ts` with state and step function
- [ ] Implement `render.ts` or canvas drawing in `index.ts`
- [ ] Write unit tests in `logic.test.ts` (pure logic)
- [ ] Write integration tests in `game.test.ts` (full lifecycle)
- [ ] Create `README.md` with concept, controls, difficulty scaling, tuning notes
- [ ] Test locally with `npm run dev` at multiple speeds/levels
- [ ] Run `npm run verify:game -- pump-it` (must pass all checks)
- [ ] Commit: `git add src/games/pump-it && git commit -m "game(pump-it): add Pump It"`
- [ ] Open PR with template
- [ ] Merge once CI passes

---

## Future Game Sequence

### Recommended Order (by complexity and category balance)

1. **Pump It** (Mash & Hold) — *Recommended next*
2. **Soft Landing** (Mash & Hold) — Similar gauge mechanics, adds gravity simulation
3. **Lane Change** (Move & Dodge) — Simple directional input, good for variety
4. **Echo Pads** (Memory & Logic) — Sequence memory, introduces new mechanic
5. **Plug It In** (Drag & Trace) — Drag mechanics, simpler than Maze Dash
6. **Tug of War** (Mash & Hold) — Extends gauge concept with opposing force
7. **Brolly** (Move & Dodge) — Directional movement with falling objects
8. **Shell Game** (Memory & Logic) — Tracking and memory
9. **Maze Dash** (Drag & Trace) — Complex path tracing
10. **Quick Math** (Memory & Logic) — Simple logic puzzle

### Rationale
- **Balance:** Alternate between categories to avoid fatigue.
- **Complexity:** Start with simpler games, build to complex ones.
- **Reusability:** Games that share mechanics (gauges, directional movement) are grouped.
- **Variety:** Mix input types (mash, directional, pointer, drag) throughout.

---

## Known Challenges & Mitigations

| Challenge | Mitigation |
|-----------|-----------|
| Pressure accumulation feels too fast or slow | Tune `pressurePerPress` values; test at multiple speeds |
| Gauge needle jitters or doesn't animate smoothly | Use `frame.dt` for smooth interpolation; render at 60 FPS |
| Burst animation is jarring | Use `ctx.reducedMotion` to skip for accessibility |
| Green zone too easy to hit | Narrow zone further at level 3; increase speed scaling |
| Player can't tell if they won or lost during settle | Show clear visual feedback: green checkmark for win, red X for burst |

---

## Code Budget & Assets

### Estimated Code Size
- `logic.ts`: ~150 lines (state, step, validation)
- `render.ts`: ~200 lines (gauge, pump, tire, burst animation)
- `index.ts`: ~100 lines (hooks, integration)
- **Total:** ~450 lines, likely **< 10 KB gzip** (well under 32 KB warning)

### Assets
- **Option 1 (Canvas):** Draw pump, tire, gauge with canvas 2D (no assets needed)
- **Option 2 (SVG):** Import simple SVG shapes for pump and tire (~5 KB total)
- **Recommendation:** Canvas-only to minimize asset budget

---

## References

- **Spec:** `microgames.md` lines 680–699
- **Contract:** `docs/game-contract.md`
- **Similar games:** `src/games/pour-it-up/` (gauge/meter mechanics)
- **Testing helpers:** `tests/helpers/fake-host.ts`

---

## Conclusion

**Pump It** is an ideal next game because it:
1. Fills a missing category (Mash & Hold)
2. Has clear, implementable mechanics
3. Provides good difficulty scaling
4. Establishes reusable gauge patterns for future games
5. Is achievable in a single focused PR

Once implemented, it will bring the total to **20 of 50 games** and establish momentum for the remaining 30.
