import { defineManifest } from '@arcade/sdk';

export const manifest = defineManifest({
  contractVersion: 1,
  id: 'feed-the-fish',
  title: 'Feed the Fish',
  verb: 'FEED!',
  description: 'Drop a food pellet into the path of the one hungry fish with its mouth open wide.',
  controls: ['pointer'],
  controlHint: 'Click (Drop food)',
  baseDurationMs: 4000,
  outcomeOnTimeout: 'lose',
  tags: ['aim', 'pointer'],
});
