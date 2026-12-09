import { defineManifest } from '@arcade/sdk';

export const manifest = defineManifest({
  contractVersion: 1,
  id: 'color-cue',
  title: 'Color Cue',
  verb: 'TAP ON CUE!',
  description: 'Wait for the cue to change, then tap once. Tapping before the cue loses.',
  controls: ['action'],
  controlHint: 'Space/Click (Tap)',
  baseDurationMs: 5000,
  outcomeOnTimeout: 'lose',
  tags: ['reflex', 'timing'],
});
