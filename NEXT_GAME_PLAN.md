# Plan for Next Micro Game: Stamp of Approval

## Overview
**Game ID:** `stamp-of-approval`  
**Game Number:** #20 from microgames.md  
**Category:** Aim & Click  
**Complexity:** Medium (conveyor belt system, timing, differentiation)

## Game Description
Documents slide past on a conveyor belt beneath a rubber stamp. Only the documents with a gold star in the corner should be stamped. The player clicks to stamp each valid one as it passes. As the game speeds up, the belt moves faster and decoy documents with silver stars appear. Stamping a decoy or missing a valid document loses the round.

## Specification Reference
From `microgames.md`:

```yaml
id: stamp-of-approval
category: "Aim & Click"
input: "pointer-click"
controls: [pointer]
control_hint: "Click (Stamp)"
prompt: "STAMP!"
duration_s: 6
outcome_on_timeout: lose
win: "Every gold-star document stamped and no decoys stamped."
lose: "A decoy is stamped, or a gold-star document passes unstamped."
levels:
  1: "Belt 120px/s; 4 documents; no decoys."
  2: "Belt 180px/s; 6 documents; 1-2 silver-star decoys."
  3: "Belt 250px/s; 8 documents; 3-4 decoys."
```

## Technical Architecture

### File Structure
```
src/games/stamp-of-approval/
├── manifest.ts        # Game metadata and contract
├── index.ts           # Main game entry point
├── logic.ts           # Game state and logic
├── render.ts          # Canvas rendering
├── game.test.ts       # Contract compliance tests
├── logic.test.ts      # Unit tests for game logic
└── README.md          # Design notes and tuning
```

### Core Components

#### 1. Manifest (`manifest.ts`)
- **Contract Version:** 1
- **ID:** `stamp-of-approval`
- **Title:** "Stamp of Approval"
- **Verb:** "STAMP!"
- **Description:** "Stamp only the documents with gold stars as they pass by."
- **Controls:** `['pointer']`
- **Control Hint:** "Click (Stamp)"
- **Base Duration:** 6000ms (6 seconds)
- **Outcome on Timeout:** `'lose'`
- **Tags:** `['aim', 'timing', 'sorting']`

#### 2. Game Logic (`logic.ts`)

##### State Interface
```typescript
interface Document {
  id: number;
  x: number;              // Current x position on belt
  y: number;              // Y position (vertical placement on belt)
  hasGoldStar: boolean;   // true = valid, false = decoy
  stamped: boolean;       // Has been stamped by player
  width: number;          // Document width
  height: number;         // Document height
}

interface GameState {
  documents: Document[];
  beltSpeed: number;      // px/s at speed 1.0
  stamped: boolean;       // Stamp animation flag
  stampX: number;
  stampY: number;
  beltWidth: number;      // Width of visible belt area
  spawnTimer: number;     // Time tracking for document spawning
}
```

##### Difficulty Configuration
Based on `difficulty.level`:
- **Level 1:**
  - Belt speed: 120 px/s
  - Total documents: 4
  - Gold star documents: 4
  - Silver star (decoy) documents: 0
  
- **Level 2:**
  - Belt speed: 180 px/s
  - Total documents: 6-7
  - Gold star: 5
  - Silver star: 1-2
  
- **Level 3:**
  - Belt speed: 250 px/s
  - Total documents: 8-11
  - Gold star: 7-8
  - Silver star: 3-4

##### Core Functions
- `initState(ctx: GameContext): GameState` - Initialize game with documents
- `spawnDocument(state, rng, hasGoldStar): Document` - Create new document
- `updateDocuments(state, dt, speed): void` - Move documents along belt
- `checkClick(state, x, y): 'gold' | 'silver' | 'miss'` - Detect stamp target
- `checkWinCondition(state): 'win' | 'lose' | null` - Evaluate game outcome

##### Document Generation Strategy
- Pre-generate all documents at initialization with deterministic spacing
- Use `ctx.rng` for:
  - Shuffling order of gold/silver documents
  - Slight vertical position variance (±20px)
  - Document width variance (90-110px)
- Documents spawn off-screen to the right
- Spacing between documents: 180-220px (randomized per document)

##### Win/Loss Logic
- **Win:** All gold-star documents stamped AND no silver-star documents stamped
- **Lose:** 
  - Any silver-star document stamped (immediate)
  - Any gold-star document exits left side of screen unstamped
  - Timer expires with unstamped gold documents

#### 3. Rendering (`render.ts`)

##### Visual Design
- **Stage dimensions:** 960×720 (4:3)
- **Conveyor belt:** Horizontal belt across middle of screen
  - Position: Y = 300-400 (height: 100px)
  - Dark gray/brown color with roller indicators on edges
  - Moving diagonal lines to show motion
  
- **Documents:**
  - White/cream paper rectangles
  - Dimensions: 90-110px wide × 70px tall
  - Slight shadow underneath
  - Star in top-right corner (25px diameter)
    - Gold star: `#FFD700` with shine effect
    - Silver star: `#C0C0C0` with metallic look
  
- **Rubber Stamp:**
  - Position: Centered above belt at pointer X
  - Red stamp icon (handle + pad)
  - Hover state: Slightly larger, ready to stamp
  - Stamping animation: Quick downward motion + "APPROVED" mark
  - Stamped mark: Red circular stamp with "✓ APPROVED" text

- **UI Elements:**
  - Document counter: "Gold: X/Y" (top-left)
  - Warning when silver stamped: Red flash + "WRONG!" text
  - Exit indicator: Red arrow on left edge when document escapes

##### Animation Details
- Belt movement: Diagonal lines scroll left at belt speed
- Stamp descent: 150ms animation when clicking
- Document shadow: Subtle, moves with document
- Star sparkle: Gentle rotation/pulse on gold stars
- Fail state: Document that escaped highlights in red briefly

#### 4. Game Instance (`index.ts`)

##### Lifecycle
```typescript
start() {
  // Initialize any animation timers
  // Reset stamp position
}

tick(frame) {
  if (frame.phase === 'play') {
    // Update document positions
    updateDocuments(state, frame.dt, ctx.difficulty.speed);
    
    // Check for documents that escaped
    // Check for click input
    if (ctx.input.wasPressed('action') || pointer clicked) {
      const result = checkClick(state, pointer.x, pointer.y);
      if (result === 'silver') ctx.resolve('lose');
      // Apply stamp animation
    }
    
    // Check win/loss conditions
    const outcome = checkWinCondition(state);
    if (outcome) ctx.resolve(outcome);
  }
  
  // Render current state
  render(state, canvas, frame.phase);
}

end(outcome) {
  // Show success/failure feedback
  // Freeze final state for settle phase
}
```

## Implementation Strategy

### Phase 1: Core Mechanics (Basic Implementation)
1. Set up file structure and manifest
2. Implement basic document state and movement
3. Create simple rendering (rectangles + stars)
4. Implement click detection for stamping
5. Add win/loss logic

### Phase 2: Visual Polish
1. Enhance conveyor belt visual (rollers, motion lines)
2. Add stamp graphics and animation
3. Improve document appearance (shadows, texture)
4. Add star differentiation (gold shine vs silver metallic)
5. Implement stamped mark appearance

### Phase 3: Difficulty Scaling
1. Configure level 1, 2, 3 parameters
2. Add speed scaling integration
3. Adjust document spawning for each level
4. Balance timing and spacing

### Phase 4: Feedback & Polish
1. Add visual feedback for stamping
2. Implement fail states (wrong stamp, escaped document)
3. Add settle phase celebration/failure animation
4. Polish timing and feel

### Phase 5: Testing
1. Write unit tests for logic.ts
2. Verify contract compliance
3. Test all three difficulty levels
4. Test win/loss conditions
5. Edge case testing (rapid clicking, etc.)

## Success Criteria

### Must Have
- ✓ All gold-star documents must be stampable
- ✓ Stamping a silver-star document immediately loses
- ✓ Unstamped gold document escaping loses
- ✓ Belt speed scales with difficulty.speed
- ✓ Three distinct difficulty levels work correctly
- ✓ Win condition properly detects all gold stamped, no silver stamped
- ✓ Visual distinction between gold and silver stars is clear
- ✓ Stamp interaction feels responsive

### Should Have
- ✓ Smooth belt animation with motion indicators
- ✓ Satisfying stamp animation and feedback
- ✓ Clear counter showing progress
- ✓ Escape indication when document exits
- ✓ Stamped mark visible on documents

### Nice to Have
- Document texture/details (text lines, borders)
- Particle effects on stamp
- Star sparkle/shine effects
- Sound effect hooks (prepared for future audio)
- Reduced motion support

## Potential Challenges

### 1. Timing Precision
**Challenge:** Players need enough time to identify and stamp documents  
**Solution:** Careful tuning of belt speed and document spacing. Level 1 should be forgiving, level 3 demanding but fair.

### 2. Star Differentiation
**Challenge:** Gold and silver stars must be instantly distinguishable  
**Solution:** Strong color contrast + distinctive visual effects (gold = warm shine, silver = cool metallic). Consider adding shape cues if needed.

### 3. Click Detection
**Challenge:** Detecting when player clicks on a moving document  
**Solution:** Generous hitbox on documents with clear visual feedback. Consider slight "slow down on hover" effect for accessibility.

### 4. Loss Feedback
**Challenge:** Player needs immediate feedback when they stamp wrong document  
**Solution:** Instant visual feedback (flash, wrong mark) + immediate loss with clear indication in settle phase.

### 5. Document Spawning
**Challenge:** Ensuring consistent, fair document distribution across levels  
**Solution:** Pre-calculate all documents at start using seeded RNG. Deterministic replay for same seed.

## Testing Strategy

### Unit Tests (`logic.test.ts`)
- Document initialization for each level
- Document movement and position updates
- Click detection accuracy
- Win condition evaluation (all combinations)
- Loss condition evaluation (silver stamp, escape)
- Edge cases (clicking between documents, rapid clicking)

### Integration Tests (`game.test.ts`)
- Contract compliance (all hooks called correctly)
- Seed determinism (same seed = same game)
- Difficulty scaling (speed effect on belt)
- Timeout behavior
- Input handling

### Manual Testing Checklist
- [ ] Level 1 is completable by beginner
- [ ] Level 2 adds meaningful challenge
- [ ] Level 3 is difficult but fair
- [ ] Speed scaling feels smooth across speeds 1.0-2.5
- [ ] Stars are clearly distinguishable
- [ ] Stamping feels responsive
- [ ] Loss conditions trigger correctly
- [ ] Win condition properly validated
- [ ] Settle phase shows appropriate feedback
- [ ] No documents spawn overlapping
- [ ] Belt animation looks smooth
- [ ] Reduced motion is respected

## Accessibility Considerations
- High contrast between gold and silver stars
- Clear visual boundaries for documents
- Generous click hitboxes
- No essential information conveyed by color alone
- Respects `ctx.reducedMotion` for animations
- Clear loss feedback (not just sudden ending)

## References
- Spec: `microgames.md` lines 548-570 (approximately)
- Similar implemented games: 
  - `swat` - moving target clicking
  - `bubble-wrap` - multiple targets with scrolling
  - `lights-out` - multiple targets with timeout check
- Contract: `src/sdk/types.ts`
- Architecture: `docs/game-contract.md`

## Estimated Effort
- **Initial Implementation:** 3-4 hours
- **Visual Polish:** 2-3 hours
- **Testing & Refinement:** 2-3 hours
- **Total:** 7-10 hours

## Next Steps
1. Create branch: `game/stamp-of-approval`
2. Run `npm run new-game stamp-of-approval` (if script exists)
3. Implement manifest.ts with spec values
4. Create basic logic.ts structure
5. Implement core game loop in index.ts
6. Add basic rendering in render.ts
7. Iterate on polish and testing
8. Submit PR when all checks pass

---

**Status:** Planning Complete - Ready for Implementation  
**Date:** 2024  
**Next Implementer:** AI Agent or Human Developer
