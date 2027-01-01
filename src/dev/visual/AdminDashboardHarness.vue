<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * Admin Dashboard visual harness (ui-once-024). Mounts the REAL
 * `pages/admin/DashboardPage.vue` against the offline mock transport from
 * `./admin-fixtures`, so the five cards baseline in their LOADED state: the
 * now-playing progress bars, the top-users table, the ranked top-media list,
 * the storage breakdown and the activity feed with its "Load more" control.
 *
 * `data-ready` flips once every card has left its skeleton; the Playwright
 * surface waits on that attribute so a capture can never race the fetches.
 * No network is involved — the fixture answers synchronously — this only
 * waits out Vue's own render ticks.
 */
import { onMounted, ref } from 'vue';
import DashboardPage from '../../pages/admin/DashboardPage.vue';
import { makeAdminMockClient, waitForAdminLoad } from './admin-fixtures';

const client = makeAdminMockClient();
const root = ref<HTMLElement | null>(null);
const ready = ref(false);

onMounted(async () => {
  await waitForAdminLoad(root.value);
  ready.value = true;
});
</script>

<template>
  <div ref="root" class="vh-admin-dashboard" :data-ready="ready ? '1' : '0'">
    <DashboardPage :client="client" />
  </div>
</template>

<style scoped>
.vh-admin-dashboard {
  min-height: 100vh;
}
</style>
