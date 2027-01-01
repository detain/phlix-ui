/**
 * Visual-harness entry mounting the admin remote-access page for the playwright visual suite.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { mountVisual } from './harness';
import { pinAdminClock } from './admin-fixtures';
import AdminRemoteAccessHarness from './AdminRemoteAccessHarness.vue';

// Pin the clock BEFORE mounting: RemoteAccessPage renders absolute dates through
// `Date#toLocaleString()`, which is locale- AND timezone-dependent.
pinAdminClock();
mountVisual(AdminRemoteAccessHarness);
