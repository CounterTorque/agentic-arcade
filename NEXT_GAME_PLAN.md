# Plan: Stamp of Approval (Game #20)

## Game Overview

**ID:** `stamp-of-approval`  
**Category:** Aim & Click  
**Spec Position:** #20 in microgames.md

### Concept
Documents slide past on a conveyor belt beneath a rubber stamp. Only documents with a **gold star** in the corner should be stamped. The player clicks to stamp each valid one as it passes. As the game speeds up, the belt moves faster and decoy documents with **silver stars** appear. Stamping a decoy or missing a valid document loses the round.

### Win/Lose Conditions
- **Win:** Every gold-star document stamped AND no decoys (silver stars) stamped
- **Lose:** A silver-star decoy is stamped, OR a gold-star document passes unstamped
- **Timeout:** `lose` (must-act game)

## Manifest Specification

```yaml
id: stamp-of-approval
title: "Stamp of Approval"
verb: "STAMP!"
controls: [pointer]
controlHint: "Click (Stamp)"
baseDurationMs: 6000
outcomeOnTimeout: lose
description: "Stamp documents with gold stars as they pass on a conveyor belt. Avoid silver-star decoys!"
tags: ["reflex", "precision", "pattern-recognition"]
```

## Difficulty Scaling

### Level 1
- Belt speed: 120 px/s (× speed)
- Documents: 4 total
- Decoys: 0 (no silver stars)
- Simple learning level

### Level 2
- Belt speed: 180 px/s (× speed)
- Documents: 6 total
- Decoys: 1-2 silver-star documents
- Introduces the challenge of discrimination

### Level 3
- Belt speed: 250 px/s (× speed)
- Documents: 8 total
- Decoys: 3-4 silver-star documents
- High speed with many decoys to avoid

### Speed Scaling
All motion (belt speed, document movement) scales by `difficulty.speed` (1.0 to 2.5).

## Technical Design

### State Structure
```typescript
interface Document {
  id: number;
  x: number;           // Current x position
  y: number;           // Y position (fixed per lane)
  isGold: boolean;     // true = gold star (valid), false = silver star (decoy)
  stamped: boolean;    // Has been stamped
  passed: boolean;     // Has left the screen without being stamped
}

interface GameState {
  documents: Document[];
  beltSpeed: number;   // px/s, scaled by difficulty.speed
  stampX: number;      // X position where stamp appears (center of screen)
  stampY: number;      // Y position of stamp
  stampActive: boolean;
  stampTimer: number;  // Animation timer for stamp visual
  outcome: 'win' | 'lose' | null;
}
```

### Layout
- **Stage:** 960×720 px
- **Belt:** Horizontal conveyor, visible area roughly x=100 to x=860
- **Documents:** Enter from right (x=960+), exit left (x=-200)
- **Stamp:** Fixed position at center-top (x=480, y=150), clicks anywhere on a document trigger it
- **Document size:** ~140×180 px (portrait orientation)
- **Star position:** Top-right corner of document
- **Star size:** ~30×30 px

### Rendering Approach
**Canvas 2D** for smooth animation and visual effects:
- Conveyor belt with moving texture/lines
- Documents as rectangles with paper texture
- Stars rendered as filled shapes (gold = #FFD700, silver = #C0C0C0)
- Stamp animation: red "APPROVED" stamp appears on click with brief scale/fade effect
- Visual feedback: stamped documents show red stamp mark, missed documents flash red as they exit

### Game Logic Flow

1. **Initialization (`create`):**
   - Generate document sequence based on level (seeded RNG)
   - Calculate spawn times to ensure proper spacing
   - Position documents off-screen to the right
   - Set belt speed based on difficulty

2. **Per-Tick (`tick`):**
   - Update document positions: `x -= beltSpeed * dt / 1000`
   - Check for documents that have passed the left edge without being stamped
   - Update stamp animation timer if active
   - Check win condition: all gold stamped, no silver stamped, all documents processed
   - Check lose condition: silver stamped OR gold passed unstamped

3. **Input Handling:**
   - On `pointer.wasPressed`:
     - Find document under pointer (if any)
     - If document found:
       - Mark as stamped
       - Trigger stamp animation
       - If silver star: immediate lose
       - If gold star: continue (check win when all processed)

4. **Outcome Resolution:**
   - **Immediate lose:** Silver star stamped
   - **Immediate lose:** Gold star passes left edge unstamped
   - **Win check:** When all documents have either been stamped or passed:
     - All gold stars stamped AND no silver stars stamped = win
     - Otherwise = lose (already handled above)

### Document Generation Strategy
```typescript
function generateDocuments(level: number, rng: Rng): Document[] {
  const config = LEVEL_CONFIG[level];
  const totalDocs = config.documentCount;
  const decoyCount = rng.int(config.decoyMin, config.decoyMax);
  const goldCount = totalDocs - decoyCount;
  
  // Create array with correct counts
  const types = [
    ...Array(goldCount).fill(true),
    ...Array(decoyCount).fill(false)
  ];
  
  // Shuffle using seeded RNG
  shuffle(types, rng);
  
  // Space documents evenly with some variance
  const spacing = 250; // Base spacing between documents
  return types.map((isGold, i) => ({
    id: i,
    x: 960 + 200 + i * spacing + rng.int(-30, 30),
    y: 300 + rng.int(-40, 40), // Slight vertical variance
    isGold,
    stamped: false,
    passed: false
  }));
}
```

### Visual Design Elements
- **Belt texture:** Repeating diagonal lines or dots moving left
- **Documents:** White/cream rectangles with subtle shadow
- **Gold star:** Bright yellow/gold (#FFD700) with slight shine
- **Silver star:** Gray/silver (#C0C0C0) with metallic look
- **Stamp effect:** Red "APPROVED" text with ink splatter effect, scales from 0.5 to 1.0 over 200ms
- **Miss indicator:** Red X or flash on document as it exits unstamped

### Testing Strategy

1. **Unit Tests (`logic.test.ts`):**
   - Document generation produces correct counts per level
   - Document movement updates positions correctly
   - Stamping gold star doesn't trigger lose
   - Stamping silver star triggers immediate lose
   - Gold star passing unstamped triggers lose
   - All gold stamped (no silver) triggers win
   - Seeded RNG produces deterministic document sequences

2. **Integration Tests (`game.test.ts`):**
   - Full round with bot that stamps all documents → should lose (stamped decoys)
   - Full round with bot that stamps only gold → should win
   - Full round with idle player → should lose (gold passed)
   - Test across multiple seeds and difficulty levels

3. **Manual Testing:**
   - Play at speed 1.0, level 1: easy to stamp all gold
   - Play at speed 2.5, level 3: challenging but possible
   - Verify visual feedback is clear (gold vs silver distinction)
   - Verify stamp animation feels responsive

## Implementation Checklist

- [ ] Create `src/games/stamp-of-approval/` directory
- [ ] Scaffold with `npm run new:game -- stamp-of-approval --title "Stamp of Approval" --verb "STAMP!" --controls "Click (Stamp)"`
- [ ] Implement `manifest.ts` with correct spec values
- [ ] Implement `logic.ts`:
  - [ ] State interfaces
  - [ ] `createState()` with document generation
  - [ ] `step()` for document movement and outcome checks
  - [ ] `handleClick()` for stamping logic
- [ ] Implement `render.ts`:
  - [ ] Canvas setup with proper scaling
  - [ ] Belt rendering with moving texture
  - [ ] Document rendering with stars
  - [ ] Stamp animation
  - [ ] Visual feedback for outcomes
- [ ] Implement `index.ts` with game lifecycle
- [ ] Write `logic.test.ts` with comprehensive unit tests
- [ ] Write `game.test.ts` with integration tests
- [ ] Write `README.md` with tuning notes
- [ ] Test manually at various speeds/levels
- [ ] Run `npm run verify:game -- stamp-of-approval`
- [ ] Run `npm run verify:game -- stamp-of-approval --full`

## Key Design Decisions

1. **Why Canvas over DOM?**
   - Smooth scrolling animation at high speeds
   - Easy to render stamp effects and visual feedback
   - Better performance with 8 documents moving simultaneously

2. **Why fixed stamp position vs. following pointer?**
   - Spec says "clicks to stamp" suggesting click-to-activate
   - Fixed position is clearer for player (stamp is always visible)
   - Clicking on document triggers stamp at that location

3. **Document spacing strategy:**
   - Base spacing of 250px ensures documents don't overlap
   - Random variance (-30 to +30) adds visual interest
   - At level 3, speed 2.5: 250px / (250 px/s × 2.5) = 0.4s between documents

4. **Lose condition timing:**
   - Immediate lose on silver stamp (clear mistake)
   - Lose when gold exits left edge (missed opportunity)
   - This gives clear, instant feedback

## Estimated Complexity

- **Logic complexity:** Medium (document tracking, multiple lose conditions)
- **Rendering complexity:** Medium (canvas animation, stamp effects)
- **Testing complexity:** Medium (multiple outcome paths to test)
- **Overall:** Medium difficulty, good progression from simpler games

## Success Criteria

- [ ] Game is winnable at all speed/level combinations
- [ ] Gold and silver stars are clearly distinguishable
- [ ] Stamp feedback is immediate and satisfying
- [ ] All tests pass with good coverage
- [ ] No console errors during play
- [ ] Budget limits respected (< 32KB warning, < 64KB hard limit)
- [ ] Respects `ctx.reducedMotion` (no flashing effects)

---

**Status:** Ready for implementation  
**Next Step:** Create branch `game/stamp-of-approval` and scaffold the game
