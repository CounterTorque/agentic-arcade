# 🎮 Quick Reference: Stamp of Approval

## One-Line Summary
Click to stamp documents with gold stars; avoid silver-star decoys on a moving conveyor belt.

## Key Numbers

| Metric | Value |
|--------|-------|
| Game ID | `stamp-of-approval` |
| Spec # | 20 (first unimplemented) |
| Duration | 6000ms (6 seconds) |
| Complexity | Medium |
| Est. Time | 2-3 hours |

## Difficulty Matrix

| Level | Speed (px/s) | Docs | Decoys | Time Between (speed 1.0) |
|-------|-------------|------|--------|-------------------------|
| 1 | 120 | 4 | 0 | 2.08s |
| 2 | 180 | 6 | 1-2 | 1.39s |
| 3 | 250 | 8 | 3-4 | 1.00s |

At speed 2.5: multiply speed by 2.5, divide time by 2.5

## Win/Lose

✅ **Win:** All gold stamped + no silver stamped + all processed
❌ **Lose:** Silver stamped OR gold missed OR timeout

## Tech Stack

- **Render:** Canvas 2D
- **Input:** Pointer clicks
- **State:** Array of documents with position/type/status
- **Logic:** Immediate outcome resolution

## File Structure

```
src/games/stamp-of-approval/
├── manifest.ts      # Metadata
├── index.ts         # Lifecycle
├── logic.ts         # Simulation
├── render.ts        # Canvas
├── logic.test.ts    # Unit tests
├── game.test.ts     # Integration
└── README.md        # Docs
```

## Colors

- Gold star: `#FFD700`
- Silver star: `#C0C0C0`
- Stamp: `#DC143C` (crimson)
- Document: `#F5F5DC` (beige)

## Commands

```bash
# Scaffold
npm run new:game -- stamp-of-approval --title "Stamp of Approval" --verb "STAMP!" --controls "Click (Stamp)"

# Test
npm run verify:game -- stamp-of-approval
npm run verify:game -- stamp-of-approval --full

# Play
npm run dev
# → http://localhost:3456/agentic-arcade/#/play/stamp-of-approval
```

## Critical Checks

- [ ] Gold/silver visually distinct
- [ ] Immediate lose on silver stamp
- [ ] Immediate lose on gold miss
- [ ] Win when all gold stamped
- [ ] Deterministic (seeded RNG)
- [ ] Respects reducedMotion
- [ ] Under budget (< 64KB)

## Full Docs

- **NEXT_GAME_PLAN.md** - Complete technical spec
- **IMPLEMENTATION_SUMMARY.md** - Executive summary
- **VISUAL_DESIGN.md** - Diagrams and visuals
- **PLAN_COMPLETE.md** - Status and next steps

---

**Ready to implement!** Follow NEXT_GAME_PLAN.md for details.
