# Stamp of Approval - Visual Design & Flow

## Screen Layout (960×720 stage)

```
┌─────────────────────────────────────────────────────────────┐
│                     STAMP OF APPROVAL                        │ y=0
│                                                              │
│                         🖊️ STAMP                            │ y=150
│                      (fixed position)                        │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │ y=250
│  │  ═══════════════════════════════════════════════════  │  │ Belt top
│  │                                                        │  │
│  │    [Doc]──→  [Doc]──→  [Doc]──→  [Doc]──→           │  │ y=300
│  │      ⭐         ⭐         ⭐         ⭐                │  │ (documents)
│  │                                                        │  │
│  │  ═══════════════════════════════════════════════════  │  │ Belt bottom
│  └──────────────────────────────────────────────────────┘  │ y=500
│                                                              │
│  ← Movement direction                                       │
│                                                              │
└─────────────────────────────────────────────────────────────┘ y=720
x=0                                                        x=960
```

## Document Structure

```
┌─────────────────┐
│                 │ ← Top edge
│   DOCUMENT      │
│                 │
│   [Content]     │
│   [Lines]       │
│                 │
│              ⭐ │ ← Star in top-right corner
└─────────────────┘
  140px × 180px

Gold Star: ⭐ (#FFD700 - bright yellow/gold)
Silver Star: ⭐ (#C0C0C0 - gray/silver)
```

## Game State Flow

```
START
  ↓
Generate Documents (seeded)
  ├─ Level 1: 4 docs, 0 decoys
  ├─ Level 2: 6 docs, 1-2 decoys
  └─ Level 3: 8 docs, 3-4 decoys
  ↓
Documents spawn off-screen right (x > 960)
  ↓
┌─────────────────────────────────────┐
│         MAIN GAME LOOP              │
│                                     │
│  Each tick:                         │
│  1. Move documents left             │
│  2. Check for passed documents      │
│  3. Update stamp animation          │
│  4. Check win/lose conditions       │
│                                     │
│  On click:                          │
│  1. Find document under pointer     │
│  2. Mark as stamped                 │
│  3. Trigger stamp animation         │
│  4. Check if silver → LOSE          │
│                                     │
│  Lose triggers:                     │
│  • Silver star stamped              │
│  • Gold star exits left unstamped   │
│                                     │
│  Win trigger:                       │
│  • All documents processed AND      │
│  • All gold stamped AND             │
│  • No silver stamped                │
└─────────────────────────────────────┘
  ↓
END (win/lose)
```

## Document Lifecycle

```
State: APPROACHING
┌─────────────────────────────────────────────────────────┐
│                                              [Doc]──→    │
│                                                ⭐        │
│  x > 960 (off-screen right)                            │
└─────────────────────────────────────────────────────────┘

State: IN RANGE (can be stamped)
┌─────────────────────────────────────────────────────────┐
│                    [Doc]──→                             │
│                      ⭐                                  │
│  100 < x < 860 (visible on belt)                       │
└─────────────────────────────────────────────────────────┘

State: STAMPED (gold star - good!)
┌─────────────────────────────────────────────────────────┐
│         [Doc]──→                                        │
│           ⭐                                             │
│         🖊️ APPROVED                                     │
│  Continues moving left with stamp mark                 │
└─────────────────────────────────────────────────────────┘

State: STAMPED (silver star - LOSE!)
┌─────────────────────────────────────────────────────────┐
│         [Doc]──→                                        │
│           ⭐                                             │
│         🖊️ APPROVED                                     │
│         ❌ GAME OVER                                    │
└─────────────────────────────────────────────────────────┘

State: PASSED (gold star - LOSE!)
┌─────────────────────────────────────────────────────────┐
│  [Doc]──→                                               │
│    ⭐                                                    │
│  ❌ MISSED!                                             │
│  x < -200 (exited left without stamp)                  │
└─────────────────────────────────────────────────────────┘
```

## Timing Examples

### Level 1, Speed 1.0
- Belt speed: 120 px/s
- 4 documents, spacing ~250px
- Time to cross screen: 960px / 120px/s = 8 seconds
- Time between documents: 250px / 120px/s = 2.08 seconds
- Round duration: 6 seconds (plenty of time)

### Level 3, Speed 2.5
- Belt speed: 250 px/s × 2.5 = 625 px/s
- 8 documents, spacing ~250px
- Time to cross screen: 960px / 625px/s = 1.54 seconds
- Time between documents: 250px / 625px/s = 0.4 seconds
- Round duration: 6s / 2.5 = 2.4 seconds (tight!)

## Visual Feedback States

### Normal Play
```
Document with gold star:
┌─────────────┐
│   DOCUMENT  │
│             │
│          ⭐ │ ← Gold (#FFD700)
└─────────────┘
```

### Successfully Stamped (gold)
```
┌─────────────┐
│   DOCUMENT  │
│  APPROVED   │ ← Red stamp
│          ⭐ │
└─────────────┘
✓ Continue playing
```

### Wrong Stamp (silver)
```
┌─────────────┐
│   DOCUMENT  │
│  APPROVED   │ ← Red stamp
│          ⭐ │ ← Silver (#C0C0C0)
└─────────────┘
❌ IMMEDIATE LOSE
```

### Missed Gold Star
```
[Doc]──→ ⭐
    ↓
    Exits left edge
    ↓
❌ IMMEDIATE LOSE
```

## Color Palette

```
Background:     #2C3E50 (dark blue-gray)
Belt:           #34495E (darker gray)
Belt lines:     #4A5F7F (lighter gray, moving)
Document:       #F5F5DC (beige/cream)
Document shadow: #00000033 (subtle)
Gold star:      #FFD700 (bright gold)
Silver star:    #C0C0C0 (silver/gray)
Stamp text:     #DC143C (crimson red)
Stamp ink:      #DC143C88 (semi-transparent)
Success glow:   #00FF0044 (green, subtle)
Error flash:    #FF000044 (red, subtle)
```

## Animation Timings

- **Stamp animation:** 200ms (scale 0.5 → 1.0, fade in)
- **Stamp linger:** 400ms (visible on document)
- **Error flash:** 150ms (red overlay on wrong stamp)
- **Miss indicator:** 200ms (red X as document exits)
- **Belt texture:** Continuous scroll at belt speed

## Accessibility Considerations

- **Color contrast:** Gold (#FFD700) vs Silver (#C0C0C0) have distinct luminance
- **Shape distinction:** Consider adding subtle shape difference (5-point vs 6-point star)
- **Reduced motion:** Disable belt texture animation, keep document movement
- **Clear feedback:** Visual indicators for all state changes
- **Size:** Stars are 30×30px minimum for easy clicking

---

This visual guide complements the technical plan in `NEXT_GAME_PLAN.md`.
