import { defineManifest } from '@arcade/sdk';

export const manifest = defineManifest({
  contractVersion: 1,
  id: 'feed-the-fish',
  title: 'Feed the Fish',
  verb: 'FEED!',
  description: 'Only one fish is hungry. Drop a pellet so it lands in the right mouth!',
  controls: ['pointer'],
  controlHint: 'Click (Drop food)',
  baseDurationMs: 4000,
  outcomeOnTimeout: 'lose',
  tags: ['aim', 'pointer'],
});
