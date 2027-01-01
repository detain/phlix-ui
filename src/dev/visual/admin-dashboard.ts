/**
 * Visual-harness entry mounting the admin dashboard for the playwright visual suite.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { mountVisual } from './harness';
import { pinAdminClock } from './admin-fixtures';
import AdminDashboardHarness from './AdminDashboardHarness.vue';

// Pin the clock BEFORE mounting: DashboardPage's activity stamps are computed
// from `Date.now()` during the first render pass.
pinAdminClock();
mountVisual(AdminDashboardHarness);
