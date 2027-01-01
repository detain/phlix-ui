<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * Admin Remote Access visual harness (ui-once-024). Mounts the REAL
 * `pages/admin/RemoteAccessPage.vue` against the offline mock transport from
 * `./admin-fixtures`.
 *
 * The page ships with only the Hub Pairing section expanded, so a first-paint
 * capture would baseline four of its five sections as absent. The harness
 * therefore replays what an operator does — expand every collapsed header, then
 * poll the Network health section twice more. The extra polls are load-bearing:
 * `RemoteAccessPage` dedupes latency samples by `measuredAt` (S251), so ONE
 * poll draws ONE bar, while three distinct samples baseline all three bar
 * classes (`good` / `warn` / `bad`) plus the pluralised history heading.
 *
 * `data-ready` flips once every expanded body has left its skeleton.
 */
import { onMounted, ref, nextTick } from 'vue';
import RemoteAccessPage from '../../pages/admin/RemoteAccessPage.vue';
import { makeAdminMockClient, waitForAdminLoad } from './admin-fixtures';

const client = makeAdminMockClient();
const root = ref<HTMLElement | null>(null);
const ready = ref(false);

onMounted(async () => {
  const el = root.value;
  if (el === null) return;

  for (const header of Array.from(
    el.querySelectorAll<HTMLElement>('.admin-remote__section-header'),
  )) {
    if (header.getAttribute('aria-expanded') === 'false') header.click();
  }
  await nextTick();
  await waitForAdminLoad(el);

  const refresh = Array.from(
    el.querySelectorAll<HTMLButtonElement>('#remote-networkhealth-body button'),
  ).find((b) => (b.textContent ?? '').trim() === 'Refresh');
  if (refresh !== undefined) {
    for (let poll = 0; poll < 2; poll += 1) {
      refresh.click();
      await nextTick();
      await waitForAdminLoad(el);
    }
  }
  ready.value = true;
});
</script>

<template>
  <div ref="root" class="vh-admin-remote" :data-ready="ready ? '1' : '0'">
    <RemoteAccessPage :client="client" />
  </div>
</template>

<style scoped>
.vh-admin-remote {
  min-height: 100vh;
}
</style>
