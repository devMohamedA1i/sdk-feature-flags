# sdk-feature-flags

Deterministic percentage-rollout (hash-bucketed) and attribute-targeting feature-flag evaluator. Written in TypeScript for TypeScript SDK primitives, auth, telemetry, and developer tooling, it runs locally and is fully testable offline with Vitest.

## Problem

Rollouts must be consistent per user across servers and restarts. Hash bucketing on `flag:userId` gives stable assignments; targeting rules override for attributes like role.

## Quickstart

1. Install:

```bash
npm install
```

2. Use it:

```ts
import { FeatureFlags } from './src/index';
const flags = new FeatureFlags();
flags.define({ key: 'beta', defaultValue: false, rolloutPercentage: 10 });
```

3. Run checks:

```bash
npm run lint && npm test && npm run build
```

## Architecture

Buckets use FNV-1a over `key:userId` modulo 100. Rules evaluate in order (attribute equality plus optional percentage gate); otherwise rollout percentage or the default decides.

## Usage

```ts
flags.evaluate('beta', { userId: 'user-7' });
```

## License

Apache-2.0. See [LICENSE](LICENSE).
