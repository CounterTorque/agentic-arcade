# Next Micro Game Plan

## Game: Bubble Pop (ID: `bubble-pop`)

**Status:** Planning (not yet implemented)

---

## Overview

A cluster of colorful bubbles floats on screen. The player must pop all bubbles by clicking or pressing the action button. As the game speeds up, more bubbles appear and they move faster. If any bubble reaches the edge of the screen and escapes, the player loses.

---

## Spec Details

| Field | Value |
|---|---|
| **ID** | `bubble-pop` |
| **Title** | Bubble Pop |
| **Category** | Reflex & Timing |
| **Prompt (verb)** | `POP ALL!` |
| **Duration** | 5 seconds (at speed 1.0) |
| **Controls** | `action` (Space/Click) |
| **Control Hint** | `Space/Click (Pop)` |
| **Outcome on Timeout** | `lose` (must pop all bubbles) |

---

## Win Condition

All bubbles are popped before any escape off the screen or time runs out.

---

## Lose Condition

- Any bubble reaches the edge of the screen and exits, OR
- Time runs out with bubbles remaining

---

## Difficulty Scaling

### Level 1 (Easy)
- 4 bubbles spawn at the start
- Bubbles move at 80 px/s
- Bubble radius: 24 px
- Spawn delay between bubbles: 800 ms

### Level 2 (Medium)
- 6 bubbles spawn at the start
- Bubbles move at 120 px/s
- Bubble radius: 20 px
- Spawn delay between bubbles: 600 ms

### Level 3 (Hard)
- 8 bubbles spawn at the start
- Bubbles move at 160 px/s
- Bubble radius: 16 px
- Spawn delay between bubbles: 400 ms

**Speed Scaling:** All motion values (px/s) are multiplied by `ctx.difficulty.speed` (1.0 to 2.5).

---

## Implementation Notes

### Visual Design
- Bubbles are drawn as circles with a gradient fill (light color with darker outline)
- Each bubble has a subtle shine/highlight to show it's interactive
- When clicked/popped, bubble disappears with a small pop animation (scale down + fade)
- Bubbles drift slowly upward and sideways (random direction per bubble)
- Background is simple (solid color or subtle gradient)

### Interaction
- Click anywhere on a bubble to pop it
- Keyboard: Space or Enter to pop the nearest bubble (or any bubble if multiple are on screen)
- Visual feedback: bubble scales up slightly on hover/focus, then pops when activated

### Game Logic
1. Spawn bubbles at random positions near the center, staggered over time
2. Each bubble drifts in a random direction (up-left, up-right, etc.) at the specified speed
3. Check each frame if any bubble has left the stage bounds → lose
4. Check if all bubbles have been popped → win
5. During settle phase, show success animation (confetti or bubble burst effect) or failure state

### Edge Cases
- Bubbles should not spawn overlapping each other
- Bubbles that are popped should be removed from the list immediately
- Input should work for both keyboard and mouse/touch
- Reduced motion: disable pop animation, just remove bubble instantly

---

## Files to Create

```
src/games/bubble-pop/
├── manifest.ts          # Game metadata
├── index.ts             # Main game logic
├── README.md            # Concept, controls, difficulty notes
├── bubble-pop.test.ts   # Unit tests
└── bubble-pop.e2e.ts    # Optional: Playwright E2E test
```

---

## Testing Strategy

- **Unit tests:** Verify bubble spawning, movement, collision detection, and win/lose conditions
- **Manual play:** Test at speed 1.0, 1.5, and 2.5; test at levels 1, 2, and 3
- **E2E test:** Verify the game can be won and lost in the browser

---

## Known Unknowns / Decisions

- Should bubbles spawn in a specific pattern or randomly?
- Should there be a visual indicator of which bubble is "next" to pop (for keyboard input)?
- Should bubbles have different colors, or all the same?
- Should there be a "pop" sound effect? (No—games use only visual feedback per the contract)

---

## Next Steps

1. Scaffold the game with `npm run new:game -- bubble-pop --title "Bubble Pop" --verb "POP ALL!" --controls "Space/Click (Pop)"`
2. Implement the manifest, game logic, and visuals
3. Write unit tests and verify all difficulty levels
4. Run `npm run verify:game -- bubble-pop` to check lint, types, contract, and budget
5. Open a PR and merge once CI is green
