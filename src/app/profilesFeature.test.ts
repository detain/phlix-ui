/**
 * Table-driven pins for the profiles feature gate (S-once-024 / ui-once-027).
 *
 * profilesFeatureEnabled is the ONE definition of "profiles are enabled for
 * this app" (S462): PhlixApp mounts the Who's-watching gate behind it and
 * UserMenu renders the Switch/Manage arms behind it too. The rule has three
 * branches and every one of them is pinned below — server default (on), hub
 * default (off), and a host `features.profiles` override that can flip either
 * app in either direction. A second, drifting copy of the rule is exactly the
 * bug the docblock records (arms rendering for accounts the feature is off
 * for), so the table constrains the derivation, not a paraphrase of it.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect } from 'vitest';
import { profilesFeatureEnabled, PROFILES_FEATURE_KEY } from './profilesFeature';
import type { PhlixAppConfig } from './types';

function cfg(over: Partial<PhlixAppConfig> & Pick<PhlixAppConfig, 'app'>): PhlixAppConfig {
    return { apiBase: 'http://localhost:4380', ...over };
}

/** One host config and the boolean the gate must resolve for it. */
interface GateCase {
    name: string;
    config: PhlixAppConfig | null | undefined;
    enabled: boolean;
}

// Mutation clause: every branch of
//   config?.features?.[PROFILES_FEATURE_KEY] ?? (config?.app !== 'hub')
// is pinned by at least one row, so no edit of the derivation survives the
// table:
//  - drop the override arm (or read the wrong key) → both override rows flip;
//  - `??` → `||` → the explicit `false` override rows flip to enabled;
//  - default inverted to `app === 'hub'` → both server-default rows flip;
//  - default dropped entirely (undefined ⇒ falsy) → server-default rows flip;
//  - nullish chain broken on features (e.g. config.features.profiles) → the
//    no-features rows throw, which reddens as loudly as a wrong boolean.
const GATE_CASES: GateCase[] = [
    { name: 'server app, no features block', config: cfg({ app: 'server' }), enabled: true },
    {
        name: 'server app, features block without a profiles key',
        config: cfg({ app: 'server', features: { resumeSync: true } }),
        enabled: true,
    },
    { name: 'hub app, no features block', config: cfg({ app: 'hub' }), enabled: false },
    {
        name: 'hub app, features block without a profiles key',
        config: cfg({ app: 'hub', features: { resumeSync: false } }),
        enabled: false,
    },
    {
        name: 'override: hub opts IN via features.profiles = true',
        config: cfg({ app: 'hub', features: { profiles: true } }),
        enabled: true,
    },
    {
        name: 'override: server opts OUT via features.profiles = false',
        config: cfg({ app: 'server', features: { profiles: false } }),
        enabled: false,
    },
    {
        name: 'override true survives a sibling false flag (no AND-ing of the block)',
        config: cfg({ app: 'hub', features: { profiles: true, resumeSync: false } }),
        enabled: true,
    },
    {
        name: 'override false survives a sibling true flag',
        config: cfg({ app: 'server', features: { profiles: false, resumeSync: true } }),
        enabled: false,
    },
];

describe('profilesFeatureEnabled — server default / hub default / override', () => {
    it.each(GATE_CASES)('$name', ({ config, enabled }) => {
        expect(profilesFeatureEnabled(config)).toBe(enabled);
    });

    it('null and undefined configs default to enabled (no host ⇒ media-server rule)', () => {
        // The gate is `app !== 'hub'`; a missing config is not a hub, so the
        // Who's-watching surface mounts. Pinning this also catches a
        // nullish-chain mutation that throws instead of defaulting.
        expect(profilesFeatureEnabled(null)).toBe(true);
        expect(profilesFeatureEnabled(undefined)).toBe(true);
    });

    it('the override key the table uses IS the exported PROFILES_FEATURE_KEY', () => {
        // The rows above spell 'profiles'; if the constant ever changes, the
        // table would silently pin a dead key while the gate reads another.
        expect(PROFILES_FEATURE_KEY).toBe('profiles');
    });

    it('an override set under any other key does not reach the gate', () => {
        // Fail-closed against key drift: `featureProfiles: true` must NOT
        // enable the hub arm — only PROFILES_FEATURE_KEY is honoured.
        expect(profilesFeatureEnabled(cfg({ app: 'hub', features: { featureProfiles: true } }))).toBe(false);
    });
});
