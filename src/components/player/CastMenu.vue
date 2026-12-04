<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * CastMenu (S-ui-once-03) — the member-facing cast button + device popover.
 *
 * Lists the four user-scoped families the server exposes under auth-only
 * middleware (Chromecast, AirPlay, Roku, DLNA) and lets the viewer take the
 * CURRENT item over onto a device ("Take over") and return it to this Player
 * ("Send back"). The take-over payload hands the server the Player's resolved
 * signed stream URL verbatim — that is exactly what `CastStreamTargetGuard`
 * demands on the wire; the menu never constructs a media URL itself.
 *
 * Scope cut (deliberate, per the step): no volume control, no quality
 * negotiation, no per-device status polling. Roku has no member-side stop
 * route on the manifest (only send/launch/key), so Roku rows offer take-over
 * only — no send-back leg is rendered for that family.
 *
 * The admin-side fleet surface (`src/pages/admin/CastDevicesPage.vue`) stays
 * untouched: this menu is the Player companion, not a fleet console.
 *
 * Mirrors CaptionsMenu semantics: Esc / click-outside close and return focus,
 * the Player suppresses the global key map while `open` is true, and the
 * envelope-malformed error is a localized "could not list devices" line — a
 * malformed 200 never renders as a silent "no devices" (cast.ts law).
 */
import { computed, ref, toRef, inject, onBeforeUnmount, watch } from 'vue';
import Icon from '../Icon.vue';
import IconButton from '../ui/IconButton.vue';
import { useFocusTrap } from '../ui/useFocusTrap';
import { useMessages } from '../../composables/useMessages';
import { useToastStore } from '../../stores/useToastStore';
import { wireErrorLine } from '../../utils/wireErrors';
import type { PhlixAppConfig } from '../../app/types';
import {
  listCastDevices,
  listRokuDevices,
  listAirPlayDevices,
  listDlnaRenderers,
  takeOverCast,
  stopCast,
  sendToRoku,
  startAirPlay,
  stopAirPlay,
  startDlna,
  stopDlna,
  type CastDevice,
  type AirPlayDevice,
  type DlnaRenderer,
} from '../../api/cast';

const props = withDefaults(
  defineProps<{
    /** Server origin the family endpoints are dialed against (Player-threaded). */
    apiBase?: string;
    /** The Player's resolved signed stream URL — the take-over `media_url`. */
    mediaUrl: string;
    /** Media item id (required by the DLNA launch leg; the others take the URL). */
    mediaItemId: string;
    /** Title handed to Chromecast/Roku launch bodies (server default ''). */
    title?: string;
    /** Duration in seconds (Chromecast/AirPlay bodies); 0 = omit from body. */
    durationSeconds?: number;
    /** Popover open state (v-model:open). */
    open?: boolean;
  }>(),
  { apiBase: '', title: '', durationSeconds: 0, open: false },
);

const emit = defineEmits<{
  (e: 'update:open', v: boolean): void;
}>();

const { t: translate } = useMessages();
const toasts = useToastStore();
// Locale plumbing for wireErrorLine (phlix-ui-player-018 precedent): error
// classification is locale-aware; the raw server message is never surfaced.
const config = inject<PhlixAppConfig | null>('phlixConfig', null);

const rootEl = ref<HTMLElement | null>(null);
const panelEl = ref<HTMLElement | null>(null);

type Family = 'cast' | 'roku' | 'airplay' | 'dlna';

const loading = ref(false);
const loaded = ref(false);
const loadFailed = ref(false);
const castDevices = ref<CastDevice[]>([]);
const rokuDevices = ref<CastDevice[]>([]);
const airPlayDevices = ref<AirPlayDevice[]>([]);
const dlnaRenderers = ref<DlnaRenderer[]>([]);
/** Families we launched this session (Chromecast/AirPlay have no member-side
 *  status poll in scope — the key flips "Take over" to "Send back"). */
const active = ref<string[]>([]);
/** Row key currently mid-request (disables every action while in flight). */
const busy = ref<string | null>(null);

const totalRows = computed(
  () => castDevices.value.length + rokuDevices.value.length + airPlayDevices.value.length + dlnaRenderers.value.length,
);
const keyOf = (family: Family, id: string) => `${family}:${id}`;
function isActive(family: Family, id: string): boolean {
  if (active.value.includes(keyOf(family, id))) return true;
  // DLNA reports server-side session truth on the row itself.
  if (family === 'dlna') return dlnaRenderers.value.some((r) => r.id === id && r.has_active_session);
  return false;
}

async function load(): Promise<void> {
  loading.value = true;
  loadFailed.value = false;
  const [cast, roku, airplay, dlna] = await Promise.allSettled([
    listCastDevices(props.apiBase),
    listRokuDevices(props.apiBase),
    listAirPlayDevices(props.apiBase),
    listDlnaRenderers(props.apiBase),
  ]);
  // A family that failed stays empty (its absence is honest — the others
  // still render); total failure surfaces the localized load-error line.
  castDevices.value = cast.status === 'fulfilled' ? cast.value : [];
  rokuDevices.value = roku.status === 'fulfilled' ? roku.value : [];
  airPlayDevices.value = airplay.status === 'fulfilled' ? airplay.value : [];
  dlnaRenderers.value = dlna.status === 'fulfilled' ? dlna.value : [];
  loadFailed.value = [cast, roku, airplay, dlna].every((r) => r.status === 'rejected');
  loading.value = false;
  loaded.value = true;
}

// Reopening after a failure retries discovery; a fresh open of a never-loaded
// menu loads once. `immediate` so a host that mounts with open=true loads too.
watch(
  () => props.open,
  (v) => {
    if (v && !loading.value && (loadFailed.value || !loaded.value)) void load();
  },
  { immediate: true },
);

function setOpen(v: boolean): void {
  emit('update:open', v);
}
function close(): void {
  setOpen(false);
}

async function act(family: Family, id: string, name: string): Promise<void> {
  if (busy.value !== null) return;
  const key = keyOf(family, id);
  const wasActive = isActive(family, id);
  busy.value = key;
  try {
    // Roku is EXCLUDED from active tracking: the member manifest exposes no
    // stop verb for it, so its row always reads "Take over" and a second
    // launch simply replaces the receiver's session.
    if (wasActive) {
      if (family === 'cast') await stopCast(props.apiBase, id);
      else if (family === 'airplay') await stopAirPlay(props.apiBase, id);
      else {
        await stopDlna(props.apiBase, id);
        const row = dlnaRenderers.value.find((r) => r.id === id);
        if (row) row.has_active_session = false;
      }
      // Silent row flip: the button visibly returns to "Take over". No new
      // toast key was minted for stop-success; adding one here would widen
      // the locale surface beyond the step's set.
      active.value = active.value.filter((k) => k !== key);
    } else {
      if (family === 'cast') {
        await takeOverCast(props.apiBase, id, {
          mediaUrl: props.mediaUrl,
          title: props.title,
          durationSeconds: props.durationSeconds > 0 ? props.durationSeconds : undefined,
        });
      } else if (family === 'roku') {
        await sendToRoku(props.apiBase, id, { mediaUrl: props.mediaUrl, title: props.title });
      } else if (family === 'airplay') {
        await startAirPlay(props.apiBase, id, {
          audioUrl: props.mediaUrl,
          durationSeconds: props.durationSeconds > 0 ? props.durationSeconds : undefined,
        });
      } else {
        await startDlna(props.apiBase, id, { mediaItemId: props.mediaItemId, uri: props.mediaUrl });
        const row = dlnaRenderers.value.find((r) => r.id === id);
        if (row) row.has_active_session = true;
      }
      if (family !== 'roku' && !active.value.includes(key)) active.value = [...active.value, key];
      toasts.show({
        message: translate('player.castStarted', { device: name }),
        tone: 'info',
        duration: 3000,
      });
    }
  } catch (e) {
    toasts.error(
      wireErrorLine(e, wasActive ? translate('player.castStopFailed') : translate('player.castStartFailed'), config?.locale ?? null),
    );
  } finally {
    busy.value = null;
  }
}

// Real modal-ish semantics (CaptionsMenu precedent): trap Tab inside the
// panel, focus it on open, Esc closes. No scroll-lock inside the player.
useFocusTrap(panelEl, toRef(props, 'open'), {
  lockScroll: false,
  onEscape: () => {
    close();
    return true;
  },
});

function onDocPointer(e: PointerEvent): void {
  if (rootEl.value && !rootEl.value.contains(e.target as Node)) close();
}
watch(
  () => props.open,
  (v) => {
    if (typeof document === 'undefined') return;
    if (v) document.addEventListener('pointerdown', onDocPointer, true);
    else document.removeEventListener('pointerdown', onDocPointer, true);
  },
  { immediate: true },
);
onBeforeUnmount(() => {
  if (typeof document !== 'undefined') document.removeEventListener('pointerdown', onDocPointer, true);
});
</script>

<template>
  <div ref="rootEl" class="castmenu">
    <button
      type="button"
      class="castmenu__btn"
      :class="{ 'is-active': active.length > 0 }"
      :aria-label="translate('player.castButton')"
      aria-haspopup="dialog"
      :aria-expanded="open"
      @click="setOpen(!open)"
    >
      <Icon name="cast" />
    </button>

    <div
      v-if="open"
      ref="panelEl"
      class="castmenu__panel"
      role="dialog"
      aria-modal="true"
      :aria-label="translate('player.castMenuTitle')"
      tabindex="-1"
    >
      <div class="castmenu__head">
        <h3 class="castmenu__title">{{ translate('player.castMenuTitle') }}</h3>
        <IconButton name="x" :label="translate('common.close')" size="sm" @click="close" />
      </div>

      <p v-if="loading" class="castmenu__state">{{ translate('player.castSearching') }}</p>
      <p v-else-if="loadFailed" class="castmenu__state castmenu__state--failed">
        {{ translate('player.castLoadFailed') }}
      </p>
      <p v-else-if="loaded && totalRows === 0" class="castmenu__state">
        {{ translate('player.castNoneFound') }}
      </p>

      <template v-else-if="loaded">
        <section v-if="castDevices.length" class="castmenu__section">
          <h4 class="castmenu__title castmenu__title--sub">{{ translate('player.castFamilyChromecast') }}</h4>
          <div class="castmenu__group">
            <div v-for="d in castDevices" :key="d.device_id" class="castmenu__row">
              <span class="castmenu__name">{{ d.name }}</span>
              <button
                type="button"
                class="castmenu__action"
                :disabled="busy !== null"
                :aria-label="`${isActive('cast', d.device_id) ? translate('player.castSendBack') : translate('player.castTakeOver')}: ${d.name}`"
                @click="act('cast', d.device_id, d.name)"
              >
                {{ isActive('cast', d.device_id) ? translate('player.castSendBack') : translate('player.castTakeOver') }}
              </button>
            </div>
          </div>
        </section>

        <section v-if="airPlayDevices.length" class="castmenu__section">
          <h4 class="castmenu__title castmenu__title--sub">{{ translate('player.castFamilyAirplay') }}</h4>
          <div class="castmenu__group">
            <div v-for="d in airPlayDevices" :key="d.device_id" class="castmenu__row">
              <span class="castmenu__name">{{ d.name }}</span>
              <button
                type="button"
                class="castmenu__action"
                :disabled="busy !== null"
                :aria-label="`${isActive('airplay', d.device_id) ? translate('player.castSendBack') : translate('player.castTakeOver')}: ${d.name}`"
                @click="act('airplay', d.device_id, d.name)"
              >
                {{ isActive('airplay', d.device_id) ? translate('player.castSendBack') : translate('player.castTakeOver') }}
              </button>
            </div>
          </div>
        </section>

        <!-- Roku: manifest exposes send only (no stop/play/pause/seek member
             routes) — take-over is the whole leg; there is no send-back. -->
        <section v-if="rokuDevices.length" class="castmenu__section">
          <h4 class="castmenu__title castmenu__title--sub">{{ translate('player.castFamilyRoku') }}</h4>
          <div class="castmenu__group">
            <div v-for="d in rokuDevices" :key="d.device_id" class="castmenu__row">
              <span class="castmenu__name">{{ d.name }}</span>
              <button
                type="button"
                class="castmenu__action"
                :disabled="busy !== null"
                :aria-label="`${translate('player.castTakeOver')}: ${d.name}`"
                @click="act('roku', d.device_id, d.name)"
              >
                {{ translate('player.castTakeOver') }}
              </button>
            </div>
          </div>
        </section>

        <section v-if="dlnaRenderers.length" class="castmenu__section">
          <h4 class="castmenu__title castmenu__title--sub">{{ translate('player.castFamilyDlna') }}</h4>
          <div class="castmenu__group">
            <div v-for="d in dlnaRenderers" :key="d.id" class="castmenu__row">
              <span class="castmenu__name">{{ d.name }}</span>
              <span v-if="isActive('dlna', d.id)" class="castmenu__badge">{{ translate('player.castActiveSession') }}</span>
              <button
                type="button"
                class="castmenu__action"
                :disabled="busy !== null"
                :aria-label="`${isActive('dlna', d.id) ? translate('player.castSendBack') : translate('player.castTakeOver')}: ${d.name}`"
                @click="act('dlna', d.id, d.name)"
              >
                {{ isActive('dlna', d.id) ? translate('player.castSendBack') : translate('player.castTakeOver') }}
              </button>
            </div>
          </div>
        </section>
      </template>
    </div>
  </div>
</template>

<style scoped>
.castmenu {
  position: relative;
  display: inline-flex;
}
/* control-bar button on the dark video (mirrors .capmenu__btn) */
.castmenu__btn {
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  border-radius: var(--radius-md);
  color: rgba(255, 255, 255, 0.92);
  transition: background var(--dur-fast) var(--ease-out), color var(--dur-fast) var(--ease-out);
}
.castmenu__btn:hover {
  background: rgba(255, 255, 255, 0.12);
}
.castmenu__btn:focus-visible {
  outline: none;
  box-shadow: 0 0 0 3px var(--accent-ring);
}
.castmenu__btn.is-active {
  color: var(--amber-300, var(--accent));
}
.castmenu__btn :deep(svg) {
  width: 21px;
  height: 21px;
}

.castmenu__panel {
  position: absolute;
  z-index: 20;
  right: 0;
  bottom: calc(100% + 8px);
  width: 280px;
  max-height: 60vh;
  overflow-y: auto;
  padding: var(--space-4);
  border-radius: var(--radius-lg);
  background: var(--surface-2);
  border: 1px solid var(--border-strong);
  box-shadow: var(--shadow-4);
  outline: none;
}
.castmenu__panel:focus-visible {
  box-shadow: var(--shadow-4), 0 0 0 3px var(--accent-ring);
}
.castmenu__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--space-2);
}
.castmenu__title {
  font-family: var(--font-display);
  font-weight: var(--font-semibold);
  font-size: var(--text-base);
  letter-spacing: var(--tracking-tight);
  color: var(--text);
}
.castmenu__title--sub {
  margin-top: var(--space-4);
  margin-bottom: var(--space-2);
  font-size: var(--text-sm);
  color: var(--text-muted);
}
.castmenu__state {
  margin: var(--space-2) 0;
  font-size: var(--text-sm);
  color: var(--text-muted);
}
.castmenu__state--failed {
  color: var(--danger, #e5484d);
}
.castmenu__group {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.castmenu__row {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2);
  border-radius: var(--radius-sm);
  font-size: var(--text-sm);
  color: var(--text-muted);
  transition: background var(--dur-fast) var(--ease-out);
}
.castmenu__row:hover {
  background: var(--surface-3);
}
.castmenu__name {
  flex: 1;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: var(--text);
}
.castmenu__badge {
  font-size: var(--text-xs);
  color: var(--accent-text);
  white-space: nowrap;
}
.castmenu__action {
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-sm);
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--accent-text);
  cursor: pointer;
  white-space: nowrap;
}
.castmenu__action:hover {
  background: var(--surface-3);
}
.castmenu__action:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px var(--accent-ring);
}
.castmenu__action:disabled {
  opacity: 0.6;
  cursor: default;
}
</style>
