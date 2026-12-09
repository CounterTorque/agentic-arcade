# Next Micro Game Plan: Feed the Fish

## Game Overview

**ID:** `feed-the-fish`  
**Title:** Feed the Fish  
**Number:** 19 in microgames.md  
**Category:** Aim & Click  
**Prompt:** `FEED!`  
**Duration:** 4 seconds (base)  
**Outcome on timeout:** lose

## Concept

Several fish swim around a tank, but only one has its mouth open wide and is visibly hungry. The player clicks above that fish to drop a food pellet into its path. At higher speeds there are more fish and the hungry one keeps switching. Feeding the wrong fish, or letting the pellet sink to the bottom, loses the microgame.

## Win/Lose Conditions

- **Win:** A pellet reaches the hungry fish's mouth
- **Lose:** 
  - Wrong fish eats the pellet
  - The pellet hits the bottom without being eaten
  - Time runs out before successfully feeding

## Controls

- **Input type:** pointer-click
- **Controls:** `[pointer]`
- **Control hint:** `Click (Drop food)`
- Player clicks anywhere in the tank to drop a food pellet from that x-position at the top

## Difficulty Scaling

### By Level (content changes)
| Level | Fish Count | Hungry Fish Behavior |
|-------|-----------|---------------------|
| 1 | 3 fish | Hungry fish stays the same throughout |
| 2 | 5 fish | Hungry fish switches once during the round |
| 3 | 7 fish | Hungry fish switches twice during the round |

### By Speed (motion scaling)
- Fish swim speed scales by `difficulty.speed` (1.0 to 2.5)
- Pellet fall speed scales by `difficulty.speed`
- At higher speeds, fish move faster making it harder to predict their paths

## Visual Design

### Tank Layout
- 960×720 stage with a fish tank occupying most of the space
- Water background (blue gradient)
- Tank boundaries visible
- Bottom of tank clearly marked

### Fish
- Each fish is a simple sprite/shape
- **Hungry fish:** mouth wide open, possibly with visual indicators (bigger mouth, different color, animation)
- **Non-hungry fish:** mouth closed or small
- Fish swim in horizontal patterns at different depths
- Each fish has its own swim path/pattern

### Food Pellet
- Small circular pellet
- Drops from the top at the clicked x-position
- Falls straight down (gravity)
- Visual feedback when eaten or hits bottom

### Feedback States
- **Success:** Pellet enters hungry fish's mouth → fish glows/sparkles, happy animation
- **Failure (wrong fish):** Wrong fish eats pellet → that fish looks sick/unhappy
- **Failure (bottom):** Pellet hits bottom → pellet disappears in a small puff
- **Failure (timeout):** Hungry fish looks sad/disappointed

## Technical Implementation Plan

### File Structure
```
src/games/feed-the-fish/
├── manifest.ts          # Game metadata
├── index.ts            # Main game entry point
├── logic.ts            # Pure game logic (state, simulation)
├── render.ts           # Canvas rendering
├── game.test.ts        # Unit tests
├── README.md           # Documentation
└── assets/             # (if needed for fish sprites)
```

### State Structure (logic.ts)

```typescript
interface Fish {
  id: number;
  x: number;
  y: number;
  vx: number;          // horizontal velocity
  direction: 1 | -1;   // facing direction
  isHungry: boolean;
  mouthRadius: number; // collision detection
}

interface Pellet {
  x: number;
  y: number;
  vy: number;          // vertical velocity
  active: boolean;
}

interface GameState {
  fish: Fish[];
  pellet: Pellet | null;
  hungryFishId: number;
  switchTimes: number[];  // times when hungry fish switches
  nextSwitchIndex: number;
  outcome: 'win' | 'lose' | null;
}
```

### Core Logic Functions

1. **`createInitialState(level: number, speed: number, rng: RNG): GameState`**
   - Create fish array based on level (3, 5, or 7 fish)
   - Assign random initial positions and velocities
   - Select initial hungry fish
   - Calculate switch times for levels 2 and 3

2. **`step(state: GameState, dt: number, speed: number): void`**
   - Update fish positions (wrap around at edges)
   - Check for hungry fish switches based on elapsed time
   - If pellet exists:
     - Update pellet position (fall with gravity)
     - Check collision with hungry fish → win
     - Check collision with wrong fish → lose
     - Check if hit bottom → lose

3. **`dropPellet(state: GameState, x: number): void`**
   - Create new pellet at (x, 0) if no active pellet
   - Set initial fall velocity

4. **`checkCollision(pellet: Pellet, fish: Fish): boolean`**
   - Circle-circle collision detection
   - Pellet must be near fish's mouth position

### Rendering Strategy (render.ts)

Use Canvas 2D for smooth animation:

1. **Background:** Blue gradient for water, darker at bottom
2. **Tank boundaries:** Subtle border lines
3. **Fish:** 
   - Draw as simple shapes (ellipse body, triangle tail)
   - Hungry fish: larger open mouth (arc), possibly different color
   - Non-hungry fish: closed mouth (line)
   - Flip sprite based on direction
4. **Pellet:** Small filled circle, brown/tan color
5. **Visual feedback:**
   - Particle effects for success/failure
   - Flash/glow for hungry fish when fed
   - Sad face or indicator when time runs out

### Game Flow (index.ts)

```typescript
create(ctx, assets) {
  const { canvas, g } = ctx.createCanvas();
  const state = createInitialState(
    ctx.difficulty.level,
    ctx.difficulty.speed,
    ctx.rng
  );
  
  // Click handler
  ctx.root.addEventListener('click', (e) => {
    if (ctx.resolved || !ctx.input.pointer.inside) return;
    dropPellet(state, ctx.input.pointer.x);
  }, { signal: ctx.signal });
  
  return {
    tick(frame) {
      if (frame.phase === 'play' && !state.outcome) {
        step(state, frame.dt, ctx.difficulty.speed);
        if (state.outcome) {
          ctx.resolve(state.outcome);
        }
      }
      render(g, state, frame.phase);
    },
    end(outcome) {
      // Show final state with appropriate feedback
    }
  };
}
```

### Testing Strategy (game.test.ts)

1. **Unit tests for logic:**
   - Fish movement and wrapping
   - Hungry fish switching at correct times
   - Pellet collision detection
   - Win condition: pellet hits hungry fish
   - Lose conditions: wrong fish, bottom, timeout

2. **Integration tests:**
   - Full game runs with bot that clicks on hungry fish → wins
   - Full game with no clicks → loses (timeout)
   - Full game clicking on wrong fish → loses

3. **Determinism tests:**
   - Same seed produces same fish positions and switch times
   - Same inputs produce same outcome

### Tuning Parameters

```typescript
// Fish behavior
const FISH_BASE_SPEED = 80;        // px/s at speed 1.0
const FISH_Y_SPACING = 100;        // vertical spacing between fish
const FISH_BODY_LENGTH = 60;
const FISH_BODY_HEIGHT = 30;
const HUNGRY_MOUTH_RADIUS = 20;
const NORMAL_MOUTH_RADIUS = 8;

// Pellet behavior  
const PELLET_RADIUS = 6;
const PELLET_FALL_SPEED = 200;     // px/s at speed 1.0
const PELLET_COLLISION_TOLERANCE = 25; // px

// Tank dimensions
const TANK_TOP = 50;
const TANK_BOTTOM = 670;
const TANK_LEFT = 80;
const TANK_RIGHT = 880;

// Switch timing (for levels 2 and 3)
const SWITCH_TIME_LEVEL_2 = [2000]; // ms, one switch at 2s
const SWITCH_TIME_LEVEL_3 = [1300, 2600]; // ms, two switches
```

## Implementation Steps

1. **Scaffold the game:**
   ```bash
   npm run new:game -- feed-the-fish --title "Feed the Fish" --verb "FEED!" --controls "Click (Drop food)"
   ```

2. **Implement logic.ts:**
   - Define types and interfaces
   - Implement `createInitialState`
   - Implement `step` with fish movement
   - Implement pellet physics and collision detection
   - Implement hungry fish switching logic

3. **Implement render.ts:**
   - Tank background
   - Fish rendering (hungry vs normal)
   - Pellet rendering
   - Visual feedback states

4. **Wire up index.ts:**
   - Create canvas
   - Initialize state
   - Set up click handler
   - Implement tick loop
   - Handle end state

5. **Write tests:**
   - Unit tests for all logic functions
   - Integration tests with fake host
   - Determinism verification

6. **Manual testing:**
   - Play at different speeds (1.0, 2.5)
   - Play at different levels (1, 2, 3)
   - Verify win/lose conditions
   - Check visual feedback
   - Test with different seeds

7. **Polish:**
   - Tune fish speeds and spacing
   - Adjust collision detection tolerance
   - Improve visual feedback
   - Ensure hungry fish is clearly identifiable

8. **Verify and submit:**
   ```bash
   npm run verify:game -- feed-the-fish
   npm run verify:game -- feed-the-fish --full
   ```

## Potential Challenges

1. **Fish path prediction:** Players need to lead the shot. Fish should move in predictable patterns but not be too easy.

2. **Hungry fish identification:** Must be immediately obvious which fish is hungry. Consider:
   - Larger, more prominent mouth
   - Different color or glow effect
   - Animation (mouth opening/closing)
   - Indicator above the fish

3. **Collision detection:** Pellet-to-mouth collision needs to feel fair. Too strict = frustrating, too loose = too easy.

4. **Switch timing:** When hungry fish switches, there should be a brief visual cue so players can react.

5. **Multiple pellets:** Spec doesn't explicitly forbid multiple pellets, but implementation should probably allow only one active pellet at a time for clarity.

## Success Criteria

- [ ] Game is winnable at all speed/level combinations
- [ ] Hungry fish is immediately identifiable
- [ ] Collision detection feels fair
- [ ] Visual feedback is clear for all outcomes
- [ ] Fish movement is smooth and predictable
- [ ] All tests pass
- [ ] Game runs at 60fps with no performance issues
- [ ] Respects `ctx.reducedMotion` (no flashing effects)
- [ ] Budget constraints met (code and assets)

## Estimated Complexity

**Medium complexity** - Similar to existing "Aim & Click" games like Swat or Gopher Bop, but with added complexity of:
- Multiple moving targets
- Projectile physics (falling pellet)
- Dynamic target switching
- Collision detection between moving objects

Estimated implementation time: 3-4 hours for a skilled developer.
