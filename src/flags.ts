function fnv1a(text: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

export function murmurBucket(key: string, modulo = 100): number {
  // FNV-1a bucket in [0, modulo) — deterministic across runs/machines.
  return fnv1a(key) % modulo;
}

export interface FlagRule {
  attribute?: string;
  equals?: unknown;
  percentage?: number;
}

export interface FlagDefinition {
  key: string;
  defaultValue: boolean;
  rules?: FlagRule[];
  rolloutPercentage?: number;
}

export interface FlagContext {
  userId?: string;
  [attribute: string]: unknown;
}

export class FeatureFlags {
  private flags = new Map<string, FlagDefinition>();

  define(flag: FlagDefinition): void {
    this.flags.set(flag.key, flag);
  }

  evaluate(key: string, context: FlagContext = {}): boolean {
    const flag = this.flags.get(key);
    if (!flag) return false;
    for (const rule of flag.rules ?? []) {
      if (this.ruleMatches(rule, context, flag.key)) return true;
    }
    if (flag.rolloutPercentage !== undefined) {
      const subject = context.userId ?? 'anonymous';
      return murmurBucket(`${flag.key}:${subject}`) < flag.rolloutPercentage;
    }
    return flag.defaultValue;
  }

  private ruleMatches(rule: FlagRule, context: FlagContext, flagKey: string): boolean {
    if (rule.equals !== undefined) {
      const attr = rule.attribute ?? 'userId';
      if (context[attr] !== rule.equals) return false;
    }
    if (rule.percentage !== undefined) {
      const subject = context.userId ?? 'anonymous';
      if (murmurBucket(`${flagKey}:${subject}`) >= rule.percentage) return false;
    }
    return true;
  }

  all(context: FlagContext = {}): Record<string, boolean> {
    const out: Record<string, boolean> = {};
    for (const key of this.flags.keys()) out[key] = this.evaluate(key, context);
    return out;
  }
}
