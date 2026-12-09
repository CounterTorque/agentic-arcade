# Next Micro Game Implementation Summary

## Selected Game: **Stamp of Approval** (Spec #20)

### Quick Facts
- **ID:** `stamp-of-approval`
- **Category:** Aim & Click (pointer-based)
- **Difficulty:** Medium complexity
- **Status:** 19 games implemented, this is #20

### One-Line Concept
Click to stamp documents with gold stars as they pass on a conveyor belt; avoid stamping silver-star decoys.

### Why This Game?
1. **Natural progression:** First unimplemented game in the spec after 19 completed games
2. **Good variety:** Adds a pattern-recognition + timing challenge
3. **Clear mechanics:** Simple to understand, challenging to execute at high speeds
4. **Testable:** Clear win/lose conditions with deterministic behavior

### Core Mechanics

**Win Condition:**
- Stamp ALL gold-star documents
- Stamp NO silver-star decoys
- All documents must be processed

**Lose Conditions:**
- Stamp a silver-star decoy (immediate)
- Let a gold-star document pass unstamped (immediate)
- Timeout with incomplete task

**Difficulty Progression:**

| Level | Belt Speed | Documents | Decoys | Challenge |
|-------|-----------|-----------|--------|-----------|
| 1 | 120 px/s | 4 | 0 | Learn mechanics |
| 2 | 180 px/s | 6 | 1-2 | Discrimination |
| 3 | 250 px/s | 8 | 3-4 | Speed + accuracy |

All speeds scale by `difficulty.speed` (1.0 to 2.5).

### Technical Approach

**Rendering:** Canvas 2D
- Smooth scrolling conveyor belt
- Clear visual distinction between gold/silver stars
- Satisfying stamp animation on click
- Visual feedback for success/failure states

**State Management:**
- Array of documents with position, type, and status
- Track stamped vs. passed documents
- Immediate outcome resolution on violations

**Input:** Pointer clicks
- Click on document → stamp it
- Hit detection based on document bounds
- Stamp animation at click location

### Implementation Files

```
src/games/stamp-of-approval/
├── manifest.ts       # Game metadata (from spec)
├── index.ts          # Game lifecycle hooks
├── logic.ts          # Pure simulation logic
├── render.ts         # Canvas rendering
├── logic.test.ts     # Unit tests for logic
├── game.test.ts      # Integration tests
└── README.md         # Documentation
```

### Key Design Decisions

1. **Canvas over DOM:** Better performance for 8 moving documents at 2.5× speed
2. **Immediate feedback:** Lose instantly on wrong stamp or missed document
3. **Seeded generation:** Deterministic document sequences for testing
4. **Visual clarity:** High contrast between gold (#FFD700) and silver (#C0C0C0)

### Testing Strategy

**Unit Tests:**
- Document generation (correct counts per level)
- Movement simulation
- Stamping logic (gold vs. silver)
- Outcome detection

**Integration Tests:**
- Bot that stamps everything → loses (hit decoys)
- Bot that stamps only gold → wins
- Idle player → loses (missed gold)
- Multiple seeds and difficulty levels

**Manual Testing:**
- Playable at speed 1.0, level 1
- Challenging but winnable at speed 2.5, level 3
- Clear visual feedback throughout

### Success Metrics

- ✅ Passes `npm run verify:game -- stamp-of-approval`
- ✅ Passes `npm run verify:game -- stamp-of-approval --full`
- ✅ Winnable at all speed/level combinations
- ✅ Clear distinction between gold and silver stars
- ✅ No console errors
- ✅ Under budget limits (< 64KB code, < 1.5MB assets)
- ✅ Respects `ctx.reducedMotion`

### Branch Strategy

```bash
git switch -c game/stamp-of-approval origin/main
npm run new:game -- stamp-of-approval --title "Stamp of Approval" --verb "STAMP!" --controls "Click (Stamp)"
# ... implement ...
npm run verify:game -- stamp-of-approval
git add src/games/stamp-of-approval
git commit -m "game(stamp-of-approval): add Stamp of Approval"
git push -u origin game/stamp-of-approval
gh pr create --title "game(stamp-of-approval): Stamp of Approval" --body-file .github/pull_request_template.md
```

### Estimated Timeline

- **Scaffolding:** 5 minutes
- **Logic implementation:** 30-45 minutes
- **Rendering implementation:** 45-60 minutes
- **Testing:** 30-45 minutes
- **Polish & verification:** 15-30 minutes
- **Total:** ~2-3 hours for complete implementation

---

## Full Plan Document

See `NEXT_GAME_PLAN.md` for complete technical specifications, state structures, rendering details, and comprehensive implementation checklist.

## Repository Context

- **Base branch:** `main`
- **Current games:** 19 implemented
- **Framework:** Vite + Svelte 5 + TypeScript
- **Contract version:** 1
- **Stage size:** 960×720 (4:3)
- **Deployment:** GitHub Pages (automatic on merge to main)

## Reference Games

Similar mechanics to study:
- **Bubble Wrap** (click multiple targets)
- **Lights Out** (click to change state)
- **Gopher Bop** (click moving targets)
- **Say Cheese** (pointer + timing)

---

**Ready to implement!** 🎮
