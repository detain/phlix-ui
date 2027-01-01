<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * ConnectPage — the first-run "point this app at your Phlix server" screen for
 * native clients (Windows/Tizen/…) that ship with NO server baked in.
 *
 * A web-hosted server/hub never reaches here (its origin IS the API base, so
 * `requireConnection` is false). A native client boots with no stored connection
 * and `createPhlixApp`'s guard redirects every route here until one is chosen.
 * The user enters their server (or hub) address; we infer a scheme, probe its
 * public `/health`, and on success persist it to {@link useConnectionStore}
 * (which re-points every API call reactively and notifies the host shell so it
 * can mirror the URL into its own durable store). On a failed probe we surface a
 * "couldn't reach" message but still offer "Connect anyway" — some back ends
 * don't expose `/health` cross-origin, and the chosen base must still be usable.
 *
 * Reuses the cinematic auth chrome (AppBackdrop + AuthCard + AuthField + Button)
 * so it reads as part of the same "box office" entry flow as Login/Signup.
 *
 * S532 adds the D-pad-friendly discovery seam: when the native host injects a
 * `connectScan` callback on `PhlixAppConfig`, a "Scan" button and the bounded
 * candidate list it yields render beneath the address field, and picking a row
 * prefills the field and commits through the SAME `commitWithGuards` gauntlet
 * manual entry rides (plaintext warning + one-time new-origin confirm stay in
 * force; the row is only pre-probed by the host, so the page never re-runs
 * `probeServer` for it). Without an injected scanner the affordance is hidden
 * outright — no dead button, no ui-side subnet guessing, no second engine.
 */
import { computed, inject, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import AppBackdrop from '../components/AppBackdrop.vue';
import AuthCard from '../components/auth/AuthCard.vue';
import AuthField from '../components/auth/AuthField.vue';
import Button from '../components/ui/Button.vue';
import Icon from '../components/Icon.vue';
import { usePreferencesStore } from '../stores/usePreferencesStore';
import {
  useConnectionStore,
  withScheme,
  isPlaintextPublic,
  originOf,
  probeServer,
} from '../stores/useConnectionStore';
import { useMessages } from '../composables/useMessages';
import { safeRedirect } from '../utils/safeRedirect';
import type { ConnectCandidate, PhlixAppConfig } from '../app/types';

const prefs = usePreferencesStore();
const connection = useConnectionStore();
const route = useRoute();
const router = useRouter();
const { t } = useMessages();

const config = inject<PhlixAppConfig | null>('phlixConfig', null);
const homePath = computed(() => config?.home ?? config?.routerBase ?? '/app');

const address = ref('');
const fieldError = ref<string | null>(null);
const probing = ref(false);
// Set after a failed probe so we can reveal a non-blocking "Connect anyway"
// affordance (the URL may still be valid behind a CORS-restricted /health).
const unreachable = ref(false);
// Holds the resolved ORIGIN for which the plaintext-public warning has been
// acknowledged. Keying the acknowledgement to the exact origin (rather than a
// one-shot boolean) means editing the address to a DIFFERENT plaintext-public
// host re-warns on its own — a stale ack can never wave a new host through.
const plaintextWarnedOrigin = ref<string | null>(null);
// True only while the CURRENT resolved origin is the one that was acknowledged.
const plaintextWarned = computed(
  () =>
    plaintextWarnedOrigin.value !== null &&
    plaintextWarnedOrigin.value === originOf(address.value),
);
// Set when committing would point the client (and its Bearer token) at an origin
// the user has not confirmed before — require a one-time explicit confirm. Holds
// the origin string for the prompt copy; null when no confirm is pending.
const pendingOrigin = ref<string | null>(null);
// The resolved (scheme-prefixed) base awaiting a pending confirm, so the confirm
// button commits exactly what was probed — not a value the user has since edited.
const pendingUrl = ref<string | null>(null);

// Editing the address invalidates any state keyed to the PREVIOUS value: the
// "couldn't reach" affordance and a pending new-origin confirm both describe a
// URL the user has now changed, so clear them. (The plaintext acknowledgement is
// keyed to its origin via `plaintextWarned`, so it self-invalidates and needs no
// reset here.)
watch(address, () => {
  unreachable.value = false;
  pendingOrigin.value = null;
  pendingUrl.value = null;
});

// CU-114 — the origin-confirm alertdialog arms asynchronously (after the probe
// resolves), OUTSIDE the user's focus path: a keyboard or remote-driven (Tizen/
// Roku-style) user had no idea it opened. Move focus to Continue the moment it
// appears; `aria-labelledby` names it for AT once focus lands.
const continueBtnRef = ref<InstanceType<typeof Button> | null>(null);
watch(pendingOrigin, async (origin) => {
  if (!origin) return;
  await nextTick();
  (continueBtnRef.value?.$el as HTMLElement | undefined)?.focus?.();
});

// S-pages-007 (ui-pages-007): flipped the moment this instance unmounts. A
// probe started while the page was alive can resolve AFTER the shell has moved
// on (route guard redirect, host teardown); committing the GLOBAL API base from
// a dead page would re-point every live client with no user in the loop.
let disposed = false;
onBeforeUnmount(() => {
  disposed = true;
});

/** Resolve where to go once connected: the route that bounced us here, else home.
 *  secaudit m3: the same `safeRedirect` law LoginForm and SignupForm honor —
 *  vue-router keeps a rejected value inside the SPA, but the asymmetry invited
 *  a future copy of this pattern into a `location.href` sink.
 *  CU-112: the guard is checked against the CONFIGURED SPA root (config), not
 *  a hardcoded '/app'. */
function destination(): string {
  return safeRedirect(route.query['redirect'], config?.routerBase ?? '/app') ?? homePath.value;
}

function commit(url: string): void {
  // setApiBase records this origin as confirmed, so a later return visit to the
  // same origin won't re-prompt.
  //
  // S-ui-admin-17 (phlix-ui-admin-009) — this is the ONLY production call site
  // of setApiBase, an exact set pinned by
  // src/__tests__/api-base-snapshot-contract.test.ts. Its correctness rests on
  // ORDER, not reactivity: admin pages snapshot the provided `apiBase` into
  // their API clients at setup, so a committed base only reaches them through
  // remount — which holds here because this page is reachable only in place of
  // the admin view (no KeepAlive anywhere in src, pinned by the same test) and
  // the push below lands on a non-admin route. A new call site that mutates the
  // base while admin pages stay mounted would silently keep their old clients —
  // read the provide-site contract in src/app/createPhlixApp.ts first.
  connection.setApiBase(url);
  // Not authenticated yet — pushing home lets the auth guard route on to login.
  void router.push(destination());
}

/**
 * Run the gauntlet for a resolved base before committing:
 *  0. the url must still be what the field resolves to AND the page must still
 *     be mounted (S-pages-007 — the single enforcement point every caller
 *     passes through, including the post-`await` probe and scan paths),
 *  1. plaintext-public → one-time warning + explicit confirm,
 *  2. new origin (token recipient) → one-time send confirm.
 * Returns true if `url` was committed; false if a confirm step is now pending
 * or the stale/dead guard rejected the url outright.
 */
function commitWithGuards(url: string): boolean {
  if (disposed || withScheme(address.value) !== url) return false;
  if (isPlaintextPublic(url) && !plaintextWarned.value) {
    plaintextWarnedOrigin.value = originOf(url);
    fieldError.value = null;
    return false;
  }
  if (connection.isNewOrigin(url)) {
    pendingUrl.value = url;
    pendingOrigin.value = originOf(url);
    return false;
  }
  commit(url);
  return true;
}

async function handleConnect(): Promise<void> {
  fieldError.value = null;
  unreachable.value = false;
  // A fresh attempt clears any stale pending-origin confirm.
  pendingOrigin.value = null;
  pendingUrl.value = null;
  const url = withScheme(address.value);
  if (!url) {
    // '' = empty OR a non-http(s) / malformed value (javascript:, data:, file:…).
    fieldError.value = address.value.trim()
      ? t('connect.invalidAddress')
      : t('connect.addressRequired');
    return;
  }
  // Surface the plaintext-public warning up front (before any network call), so
  // the user acknowledges it before we probe/commit.
  if (isPlaintextPublic(url) && !plaintextWarned.value) {
    plaintextWarnedOrigin.value = originOf(url);
    return;
  }
  probing.value = true;
  try {
    const ok = await probeServer(url);
    // S-pages-007: the field may have been edited, or the page disposed, while
    // the probe was in flight. A stale result must not commit (commitWithGuards
    // carries the same guard as its enforcement point) and must not even
    // surface the "couldn't reach" affordance for a URL nobody asked about.
    if (disposed || withScheme(address.value) !== url) return;
    if (ok) {
      commitWithGuards(url);
    } else {
      unreachable.value = true;
      fieldError.value = t('connect.unreachable');
    }
  } finally {
    probing.value = false;
  }
}

function connectAnyway(): void {
  const url = withScheme(address.value);
  if (url) commitWithGuards(url);
}

/** User confirmed sending the token to the pending NEW origin. */
function confirmOrigin(): void {
  const url = pendingUrl.value;
  pendingOrigin.value = null;
  pendingUrl.value = null;
  if (url) commit(url);
}

/** User backed out of the new-origin token-send confirm. */
function cancelOrigin(): void {
  pendingOrigin.value = null;
  pendingUrl.value = null;
}

// ── S532 — host-injected LAN scan ───────────────────────────────────────────
// The scanner itself is the HOST's engine (never imported here); the page only
// renders whatever candidates it yields. No injected callback ⇒ `scanner` is
// null and the whole affordance stays out of the DOM (zero dead UI).
const scanner = computed(() => config?.connectScan ?? null);
const scanning = ref(false);
// A scan RESOLVED with a list at least once — distinguishes "never scanned"
// from "scanned, found nothing" for the note copy.
const scanDone = ref(false);
const scanFailed = ref(false);
const candidates = ref<ConnectCandidate[]>([]);

/** Ask the host to scan. Fails soft and LOUD: a rejection becomes a visible
 *  inline note — never half-rendered rows and never a silent no-op. */
async function handleScan(): Promise<void> {
  const scan = scanner.value;
  if (!scan) return;
  scanning.value = true;
  scanFailed.value = false;
  candidates.value = [];
  try {
    candidates.value = await scan();
    scanDone.value = true;
  } catch {
    scanFailed.value = true;
  } finally {
    scanning.value = false;
  }
}

/** Pick a candidate row: render-as-given prefill, then the SAME guarded commit
 *  manual entry uses — the plaintext warning and one-time origin confirm remain
 *  in force. `probeServer` is deliberately NOT re-run: the host already probed
 *  what it handed us (probe construction lives only in the store regardless). */
async function chooseCandidate(candidate: ConnectCandidate): Promise<void> {
  address.value = candidate.url;
  // Flush the address watcher BEFORE committing: it clears pending/ unreachable
  // state keyed to the OLD value, so committing synchronously first would have
  // its freshly-set confirm wiped.
  await nextTick();
  fieldError.value = null;
  const url = withScheme(candidate.url);
  if (!url) {
    // '' = empty or a non-http(s) scheme — the same boundary reject manual
    // entry gets; a malformed candidate can never reach commitWithGuards.
    fieldError.value = candidate.url.trim()
      ? t('connect.invalidAddress')
      : t('connect.addressRequired');
    return;
  }
  commitWithGuards(url);
}
</script>

<template>
  <div class="auth-page">
    <AppBackdrop :enabled="prefs.atmosphere" :grain="true" :vignette="true" />
    <div v-if="prefs.atmosphere" class="auth-page__glow" aria-hidden="true" />
    <div class="auth-page__center">
      <AuthCard
        :eyebrow="t('connect.eyebrow')"
        :title="t('connect.title')"
        :subtitle="t('connect.subtitle')"
      >
        <form class="connect__form" novalidate @submit.prevent="handleConnect">
          <AuthField
            v-model="address"
            name="server-address"
            :label="t('connect.addressLabel')"
            type="text"
            inputmode="url"
            autocomplete="url"
            :placeholder="t('connect.addressPlaceholder')"
            :error="fieldError"
            :disabled="probing"
            required
          />

          <p class="connect__hint">{{ t('connect.hint') }}</p>

          <!-- Host-injected LAN scan (S532): renders ONLY when the shell wired
               `connectScan` into PhlixAppConfig; candidates are the host's,
               shown as yielded. Rows are native buttons — focusable + Enter
               activates, so a D-pad reaches them with no extra wiring. -->
          <div v-if="scanner" class="connect__scan">
            <Button
              type="button"
              variant="outline"
              size="md"
              block
              left-icon="search"
              :loading="scanning"
              @click="handleScan"
            >
              {{ scanning ? t('connect.scanning') : t('connect.scan') }}
            </Button>
            <p v-if="scanFailed" class="connect__scan-note" role="status">
              {{ t('connect.scanFailed') }}
            </p>
            <p
              v-else-if="scanDone && candidates.length === 0"
              class="connect__scan-note"
              role="status"
            >
              {{ t('connect.scanEmpty') }}
            </p>
            <ul
              v-else-if="scanDone"
              class="connect__scan-list"
              :aria-label="t('connect.scanListLabel')"
            >
              <li v-for="(candidate, index) in candidates" :key="`${candidate.url}:${index}`">
                <button
                  type="button"
                  class="connect__scan-row"
                  @click="chooseCandidate(candidate)"
                >
                  <span class="connect__scan-url">{{ candidate.url }}</span>
                  <span v-if="candidate.label" class="connect__scan-label">
                    {{ candidate.label }}
                  </span>
                </button>
              </li>
            </ul>
          </div>

          <p
            v-if="plaintextWarned && !pendingOrigin"
            class="connect__warning"
            role="alert"
          >
            <Icon name="alert" class="connect__warning-icon" />
            <span>{{ t('connect.plaintextWarning') }}</span>
          </p>

          <Button type="submit" variant="solid" size="lg" block :loading="probing">
            {{ probing ? t('connect.connecting') : t('connect.connect') }}
          </Button>

          <button
            v-if="unreachable"
            type="button"
            class="connect__anyway"
            @click="connectAnyway"
          >
            <Icon name="alert" class="connect__anyway-icon" />
            <span>{{ t('connect.connectAnyway') }}</span>
          </button>

          <!-- One-time confirm before the first authed call sends the Bearer
               token to a NEW origin (typo / hostile-address guard).
               CU-114: this alertdialog ARMS outside the user's focus path (it
               appears after submit resolves), so keyboard/TV users were never
               told it exists. Focus moves to Continue when it opens, and the
               dialog is NAME-ABLE via aria-labelledby for AT announcement. -->
          <div
            v-if="pendingOrigin"
            class="connect__confirm"
            role="alertdialog"
            aria-labelledby="connect-origin-confirm-text"
          >
            <p id="connect-origin-confirm-text" class="connect__confirm-text">
              {{ t('connect.originConfirm', { origin: pendingOrigin }) }}
            </p>
            <div class="connect__confirm-actions">
              <Button ref="continueBtnRef" type="button" variant="solid" size="md" @click="confirmOrigin">
                {{ t('connect.confirmContinue') }}
              </Button>
              <Button type="button" variant="ghost" size="md" @click="cancelOrigin">
                {{ t('connect.confirmCancel') }}
              </Button>
            </div>
          </div>
        </form>
      </AuthCard>
    </div>
  </div>
</template>

<style scoped>
.auth-page {
  position: relative;
  min-height: 100%;
}
.auth-page__glow {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background:
    radial-gradient(60% 50% at 50% -8%, color-mix(in srgb, var(--accent) 20%, transparent), transparent 62%),
    radial-gradient(40% 36% at 84% 110%, color-mix(in srgb, var(--accent) 10%, transparent), transparent 70%);
}
.auth-page__center {
  position: relative;
  z-index: 1;
  min-height: inherit;
  display: grid;
  place-items: center;
  padding: var(--space-12) var(--space-4);
}
.connect__form {
  margin-top: var(--space-6);
  display: grid;
  gap: var(--space-5);
}
.connect__hint {
  margin-top: calc(-1 * var(--space-2));
  font-size: var(--text-sm);
  color: var(--text-muted);
}
.connect__anyway {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  background: none;
  border: none;
  cursor: pointer;
  color: var(--text-muted);
  font-size: var(--text-sm);
}
.connect__anyway:hover {
  color: var(--text);
  text-decoration: underline;
}
.connect__anyway-icon {
  flex-shrink: 0;
  font-size: 1.05em;
  color: var(--accent-text);
}
.connect__scan {
  display: grid;
  gap: var(--space-3);
}
.connect__scan-note {
  margin: 0;
  font-size: var(--text-sm);
  color: var(--text-muted);
}
.connect__scan-list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: var(--space-2);
}
.connect__scan-row {
  width: 100%;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-3);
  border-radius: var(--radius-md, 8px);
  background: var(--surface-2, rgba(255, 255, 255, 0.04));
  border: 1px solid var(--border, rgba(255, 255, 255, 0.12));
  color: var(--text);
  font-size: var(--text-sm);
  text-align: start;
  cursor: pointer;
}
.connect__scan-row:hover {
  border-color: var(--accent-text);
}
.connect__scan-url {
  min-width: 0;
  overflow-wrap: anywhere;
}
.connect__scan-label {
  flex-shrink: 0;
  color: var(--text-muted);
}
.connect__warning {
  display: flex;
  align-items: flex-start;
  gap: var(--space-2);
  margin: 0;
  padding: var(--space-3);
  border-radius: var(--radius-md, 8px);
  background: color-mix(in srgb, var(--accent) 12%, transparent);
  border: 1px solid color-mix(in srgb, var(--accent) 40%, transparent);
  color: var(--text);
  font-size: var(--text-sm);
}
.connect__warning-icon {
  flex-shrink: 0;
  margin-top: 0.1em;
  font-size: 1.1em;
  color: var(--accent-text);
}
.connect__confirm {
  display: grid;
  gap: var(--space-3);
  padding: var(--space-4);
  border-radius: var(--radius-md, 8px);
  background: var(--surface-2, rgba(255, 255, 255, 0.04));
  border: 1px solid var(--border, rgba(255, 255, 255, 0.12));
}
.connect__confirm-text {
  margin: 0;
  font-size: var(--text-sm);
  color: var(--text);
}
.connect__confirm-actions {
  display: flex;
  gap: var(--space-3);
}

  /* CU-076 (review ui__crossfe): color-mix() needs Chrome/Edge 111+ (2023);
     Tizen 6.5's Chromium and other declared-floor engines predate it, where the
     declaration would be DROPPED and the surface degrade to the initial value.
     Static approximations from the default (Nocturne) palette, per the repo's
     own @supports-not doctrine (cf. the dvh block in Player.vue). Themed
     consumers get the default-palette approximation on older engines. */
@supports not (color: color-mix(in srgb, red, blue)) {
  /* The glow wash and the warning tint are accent-derived, and phlix-ui-pages-042 bars a static
     amber approximation here: a hardcoded fallback would contradict the accent
     override and every plugin theme on the surfaces this law exists to protect.
     Per the Chip.vue hover-tint precedent the accent washes are the declared
     loss on pre-color-mix engines. */
  .auth-page__glow { background: transparent; }
.connect__warning { background: transparent; border: none; }
  }
</style>
