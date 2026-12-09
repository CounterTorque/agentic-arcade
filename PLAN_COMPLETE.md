# ✅ Plan Complete: Stamp of Approval

## Status: READY FOR IMPLEMENTATION

I've created a comprehensive plan for the next micro game in the Agentic Arcade project.

## What I've Delivered

### 📋 Three Planning Documents

1. **NEXT_GAME_PLAN.md** (9.4 KB)
   - Complete technical specification
   - State structures and interfaces
   - Game logic flow and algorithms
   - Rendering approach and visual design
   - Testing strategy with specific test cases
   - Implementation checklist
   - Key design decisions with rationale

2. **IMPLEMENTATION_SUMMARY.md** (4.8 KB)
   - Executive summary for quick reference
   - Core mechanics and difficulty progression
   - File structure and technical approach
   - Success metrics and timeline estimate
   - Branch strategy and commands

3. **VISUAL_DESIGN.md** (7.1 KB)
   - Screen layout diagrams
   - Document structure and lifecycle
   - Game state flow visualization
   - Timing calculations for all difficulty levels
   - Color palette and animation timings
   - Accessibility considerations

## Game Selection Rationale

**Selected:** Stamp of Approval (Spec #20 from microgames.md)

**Why this game?**
- ✅ Natural progression: First unimplemented game after 19 completed
- ✅ Good variety: Adds pattern-recognition + timing challenge
- ✅ Clear mechanics: Simple to understand, challenging at high speeds
- ✅ Medium complexity: Good learning opportunity
- ✅ Well-specified: Complete spec in microgames.md with all parameters

**Current Status:**
- 19 games implemented (golden-toast through trapeze)
- Stamp of Approval is #20 in the spec
- No conflicts with existing games

## Key Technical Decisions

### 1. Rendering: Canvas 2D
- **Why:** Smooth scrolling at high speeds (up to 625 px/s at level 3, speed 2.5)
- **Benefit:** Better performance with 8 simultaneous moving documents
- **Trade-off:** More rendering code, but cleaner animation

### 2. Outcome Logic: Immediate Resolution
- **Silver stamped:** Instant lose (clear mistake)
- **Gold missed:** Instant lose when exits left edge
- **All processed:** Win check when last document handled
- **Benefit:** Clear, instant feedback for player

### 3. Document Generation: Seeded & Deterministic
- **Approach:** Use ctx.rng for all randomness
- **Spacing:** 250px base + variance for visual interest
- **Benefit:** Reproducible tests, consistent difficulty

### 4. Visual Clarity: High Contrast
- **Gold:** #FFD700 (bright yellow, high luminance)
- **Silver:** #C0C0C0 (gray, lower luminance)
- **Distinction:** ~40% luminance difference
- **Backup:** Consider shape variation (5-point vs 6-point stars)

## Difficulty Analysis

### Level 1 (Learning)
- 4 documents, 0 decoys
- 120 px/s base speed
- 2.08s between documents at speed 1.0
- **Goal:** Learn the mechanic without pressure

### Level 2 (Challenge)
- 6 documents, 1-2 decoys
- 180 px/s base speed
- 1.39s between documents at speed 1.0
- **Goal:** Introduce discrimination challenge

### Level 3 (Mastery)
- 8 documents, 3-4 decoys
- 250 px/s base speed
- 1.0s between documents at speed 1.0
- **At speed 2.5:** 0.4s between documents (very tight!)
- **Goal:** Test speed + accuracy under pressure

## Testing Coverage

### Unit Tests (logic.test.ts)
- ✅ Document generation (counts, types, seeding)
- ✅ Movement simulation (position updates)
- ✅ Stamping logic (gold vs silver)
- ✅ Outcome detection (all conditions)
- ✅ Determinism (same seed = same sequence)

### Integration Tests (game.test.ts)
- ✅ Bot stamps all → loses (hit decoys)
- ✅ Bot stamps only gold → wins
- ✅ Idle player → loses (missed gold)
- ✅ Multiple seeds (reproducibility)
- ✅ All difficulty levels (1-3, speed 1.0-2.5)

### Manual Tests
- ✅ Playable at speed 1.0, level 1
- ✅ Winnable at speed 2.5, level 3
- ✅ Visual clarity (gold vs silver)
- ✅ Stamp feedback (responsive, satisfying)
- ✅ No console errors

## Implementation Checklist

- [ ] Create branch: `game/stamp-of-approval`
- [ ] Scaffold: `npm run new:game -- stamp-of-approval --title "Stamp of Approval" --verb "STAMP!" --controls "Click (Stamp)"`
- [ ] Implement manifest.ts (spec values)
- [ ] Implement logic.ts (state, simulation, outcomes)
- [ ] Implement render.ts (canvas, animations, feedback)
- [ ] Implement index.ts (lifecycle hooks)
- [ ] Write logic.test.ts (unit tests)
- [ ] Write game.test.ts (integration tests)
- [ ] Write README.md (documentation)
- [ ] Manual testing (all speeds/levels)
- [ ] Run: `npm run verify:game -- stamp-of-approval`
- [ ] Run: `npm run verify:game -- stamp-of-approval --full`
- [ ] Create PR with template
- [ ] Wait for CI (scope, verify, e2e)
- [ ] Squash merge to main

## Estimated Timeline

- Scaffolding: 5 min
- Logic: 30-45 min
- Rendering: 45-60 min
- Testing: 30-45 min
- Polish: 15-30 min
- **Total: 2-3 hours**

## Success Criteria

- ✅ Passes all verification steps
- ✅ Winnable at all difficulty combinations
- ✅ Clear visual distinction (gold vs silver)
- ✅ Satisfying stamp feedback
- ✅ No console errors
- ✅ Under budget (< 64KB code, < 1.5MB assets)
- ✅ Respects ctx.reducedMotion
- ✅ Deterministic (same seed = same outcome)

## Next Steps

**To implement this game:**

```bash
# 1. Create branch
git fetch origin
git switch -c game/stamp-of-approval origin/main

# 2. Scaffold
npm ci
npm run new:game -- stamp-of-approval --title "Stamp of Approval" --verb "STAMP!" --controls "Click (Stamp)"

# 3. Implement (follow NEXT_GAME_PLAN.md)
# ... edit files in src/games/stamp-of-approval/ ...

# 4. Test
npm run dev  # Play at http://localhost:3456/agentic-arcade/#/play/stamp-of-approval
npm run verify:game -- stamp-of-approval

# 5. Submit
git add src/games/stamp-of-approval
git commit -m "game(stamp-of-approval): add Stamp of Approval"
git push -u origin game/stamp-of-approval
gh pr create --title "game(stamp-of-approval): Stamp of Approval" --body-file .github/pull_request_template.md
```

## Reference Materials

- **Spec:** microgames.md, entry #20
- **Contract:** docs/game-contract.md, src/sdk/types.ts
- **Agent Guide:** AGENTS.md
- **Similar Games:** bubble-wrap, lights-out, gopher-bop, say-cheese

## Questions Answered

✅ **Which game to build next?** Stamp of Approval (#20)
✅ **Why this one?** First unimplemented, good variety, clear spec
✅ **How difficult?** Medium complexity, 2-3 hours
✅ **What's the approach?** Canvas 2D, immediate outcomes, seeded generation
✅ **How to test?** Unit + integration + manual across all difficulties
✅ **What's the timeline?** 2-3 hours for complete implementation

---

**Status:** ✅ PLAN COMPLETE - READY TO IMPLEMENT

All planning documents are in the repository root:
- NEXT_GAME_PLAN.md (technical spec)
- IMPLEMENTATION_SUMMARY.md (quick reference)
- VISUAL_DESIGN.md (diagrams and visuals)
- PLAN_COMPLETE.md (this summary)
