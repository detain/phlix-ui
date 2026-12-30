/**
 * Table-driven pins for the shell path derivations (S-once-024 / ui-once-027).
 *
 * shellBase/shellHome are the single resolved source behind PhlixApp's
 * fallback nav and UserMenu's arms (S-ui-shell-32, phlix-ui-shell-006). The
 * bug class they killed: deriving section strings from `home` mints paths no
 * route answers — with the hub-style home ('/app/servers') the recommendations
 * link composes '/app/servers/recommendations', which falls through to the
 * catchall. These pins constrain BOTH sides of the split: every home mint x
 * expected '/app/...' path, and the recommendation that the section nav never
 * rides `home`.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect } from 'vitest';
import { shellBase, shellHome } from './shellPaths';
import type { PhlixAppConfig } from './types';

/** One host configuration and the exact strings it must mint. */
interface MintCase {
    name: string;
    config: PhlixAppConfig;
    /** shellHome — the brand-link / login-landing destination. */
    home: string;
    /** shellBase — the route-table base every section hangs off. */
    base: string;
}

/** Minimal required config fields (app + apiBase) plus the optional pair. */
function cfg(over: Partial<PhlixAppConfig> & Pick<PhlixAppConfig, 'app'>): PhlixAppConfig {
    return { apiBase: 'http://localhost:4380', ...over };
}

// Every home mint the fleet actually ships or documents, x the '/app/...'
// paths it composes. Mutating either derivation reddens a row:
//  - swapping shellHome's `??` for `||` reddens the explicit-empty-string row;
//  - reading `routerBase ?? home` (or dropping the '/app' fallback) reddens
//    every base column and the fallthrough pins below;
//  - composing sections off shellHome reddens the recommendations rows.
const MINT_CASES: MintCase[] = [
    {
        name: 'server app, host omits both routerBase and home',
        config: cfg({ app: 'server' }),
        home: '/app',
        base: '/app',
    },
    {
        name: 'hub app, host omits both routerBase and home',
        config: cfg({ app: 'hub' }),
        home: '/app',
        base: '/app',
    },
    {
        name: 'server app with explicit ROUTER_BASE_DEFAULT values',
        config: cfg({ app: 'server', routerBase: '/app', home: '/app' }),
        home: '/app',
        base: '/app',
    },
    {
        name: 'hub host sets home to the servers list (phlix-hub morphology)',
        config: cfg({ app: 'hub', routerBase: '/app', home: '/app/servers' }),
        home: '/app/servers',
        base: '/app',
    },
    {
        name: 'hub home with routerBase omitted (home wins, base still /app)',
        config: cfg({ app: 'hub', home: '/app/servers' }),
        home: '/app/servers',
        base: '/app',
    },
    {
        name: 'host-mounted base: routerBase /phlix, no home',
        config: cfg({ app: 'server', routerBase: '/phlix' }),
        home: '/phlix',
        base: '/phlix',
    },
    {
        name: 'host-mounted base with home inside it',
        config: cfg({ app: 'server', routerBase: '/phlix', home: '/phlix/library' }),
        home: '/phlix/library',
        base: '/phlix',
    },
    {
        name: 'home outside the base (the shell-006 divergence, server app)',
        config: cfg({ app: 'server', routerBase: '/app', home: '/elsewhere' }),
        home: '/elsewhere',
        base: '/app',
    },
    {
        name: 'explicit empty routerBase is honoured (nullish, not falsy)',
        config: cfg({ app: 'server', routerBase: '' }),
        home: '',
        base: '',
    },
    {
        name: 'explicit empty home falls through to the base (nullish, not falsy)',
        config: cfg({ app: 'server', home: '' }),
        home: '',
        base: '/app',
    },
    {
        name: 'both keys present but undefined behave like omission',
        config: cfg({ app: 'server', routerBase: undefined, home: undefined }),
        home: '/app',
        base: '/app',
    },
];

describe('shellHome / shellBase — every home mint x expected /app/... path', () => {
    it.each(MINT_CASES)('$name', ({ config, home, base }) => {
        expect(shellHome(config)).toBe(home);
        expect(shellBase(config)).toBe(base);
    });

    it('null and undefined configs mint the server-app default pair', () => {
        for (const config of [null, undefined]) {
            expect(shellHome(config)).toBe('/app');
            expect(shellBase(config)).toBe('/app');
        }
    });

    it('home defaults to the base whenever the host omits it', () => {
        // shellHome's fallback is shellBase itself, not the '/app' literal:
        // on a mounted base the default home must travel with the base.
        for (const config of [
            cfg({ app: 'server' }),
            cfg({ app: 'hub', routerBase: '/phlix' }),
            cfg({ app: 'server', routerBase: '' }),
            null,
        ]) {
            expect(shellHome(config)).toBe(shellBase(config));
        }
    });
});

describe('shellPaths — the recommendations fallthrough (phlix-ui-shell-006)', () => {
    it('sections compose off the base, never off home', () => {
        // The exact regression the helper pair exists to kill: with the hub
        // home, `${home}/recommendations` is '/app/servers/recommendations' —
        // an extraRoute surface no section route answers, so the link falls
        // through to the catchall. Sections must ride shellBase.
        const hub = cfg({ app: 'hub', routerBase: '/app', home: '/app/servers' });
        expect(`${shellHome(hub)}/recommendations`).toBe('/app/servers/recommendations'); // the dead path
        expect(`${shellBase(hub)}/recommendations`).toBe('/app/recommendations');          // the live route
    });

    it.each(MINT_CASES)('$name: recommendations lands on the base', ({ config }) => {
        // buildRoutes registers the recommendations route at `${base}/recommendations`
        // (createPhlixApp.ts); the shell nav link is composed the same way, so a
        // pin off shellBase IS the live-route pin.
        expect(`${shellBase(config)}/recommendations`).toBe(
            `${config.routerBase ?? '/app'}/recommendations`,
        );
    });
});
