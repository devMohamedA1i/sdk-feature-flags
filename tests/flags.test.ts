import { describe, expect, it } from 'vitest';
import { FeatureFlags, murmurBucket } from '../src/index';

describe('FeatureFlags', () => {
  it('is deterministic for the same subject', () => {
    expect(murmurBucket('flag:user-1')).toBe(murmurBucket('flag:user-1'));
    expect(murmurBucket('flag:user-1')).toBeGreaterThanOrEqual(0);
    expect(murmurBucket('flag:user-1')).toBeLessThan(100);
  });

  it('percentage rollout is stable per user', () => {
    const flags = new FeatureFlags();
    flags.define({ key: 'beta', defaultValue: false, rolloutPercentage: 50 });
    const a = flags.evaluate('beta', { userId: 'user-7' });
    expect(a).toBe(flags.evaluate('beta', { userId: 'user-7' }));
    flags.define({ key: 'all', defaultValue: false, rolloutPercentage: 100 });
    flags.define({ key: 'none', defaultValue: true, rolloutPercentage: 0 });
    expect(flags.evaluate('all', { userId: 'anyone' })).toBe(true);
    expect(flags.evaluate('none', { userId: 'anyone' })).toBe(false);
  });

  it('targeting rules match attributes before rollout', () => {
    const flags = new FeatureFlags();
    flags.define({
      key: 'admin-tools', defaultValue: false,
      rules: [{ attribute: 'role', equals: 'admin' }],
    });
    expect(flags.evaluate('admin-tools', { userId: 'u1', role: 'admin' })).toBe(true);
    expect(flags.evaluate('admin-tools', { userId: 'u1', role: 'viewer' })).toBe(false);
    expect(flags.evaluate('missing', {})).toBe(false);
  });
});
