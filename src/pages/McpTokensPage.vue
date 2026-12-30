<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 -->

<script setup lang="ts">
/**
 * McpTokensPage (S243) — the hub user's MCP personal-access-token manager.
 *
 * S62 shipped the API (`phlix-hub` PR #215) and named an "admin list/revoke UI"
 * that was never built in either repo. This is that surface.
 *
 * API (all three inside the hub's auth-gated group, so the ordinary hub session
 * JWT authenticates them — an MCP token is useless here and is never sent):
 *
 *   GET    /api/v1/me/mcp-tokens       → { tokens, available_scopes }
 *   POST   /api/v1/me/mcp-tokens       → 201 { id, token, name, scopes, expires_at }
 *   DELETE /api/v1/me/mcp-tokens/{id}  → { revoked, id }   (404 = unknown/not yours)
 *
 * ## Why the reveal dialog is built the way it is
 *
 * The plaintext is **show-once**: `POST` is the only response that has ever
 * carried a `token` field, because `McpTokenService::mint()` persists only its
 * SHA-256 hash and `listForUser()` has no column that could return it. A user
 * who dismisses the reveal without copying has lost the credential for good —
 * the only recovery is revoke-and-remint.
 *
 * So the reveal is deliberately hostile to accidental dismissal:
 *
 *  - `:dismissible="false"` — Esc and a backdrop click do nothing;
 *  - `hide-close` — there is no ✕;
 *  - the Done button is gated on an explicit "I have saved this token" checkbox,
 *    and {@link closeReveal} re-checks that flag itself, so the gate holds even
 *    if something dispatches a click straight at the disabled button (a
 *    disabled-attribute-only guard is not a guard — VTU's `trigger()` cannot
 *    even reach one, which is how such guards get deleted unnoticed).
 *
 * ## Why the scope list is not hardcoded
 *
 * The checkboxes are built from `available_scopes` in the list response, which
 * the hub fills from a flag-filtered subset of `McpScopes::all()`. A value the
 * server does not recognise is dropped by `McpScopes::fromArray()`, and a
 * request whose scopes all drop is a 400 (`mcp_token.no_valid_scopes`) — so
 * offering a guessed scope is a broken form. {@link submittableScopes}
 * additionally intersects the user's selection with the server's list before
 * the POST, and {@link createToken} refuses to fire on an empty result rather
 * than sending a request that can only 400.
 *
 * ## Which boxes arrive TICKED is a separate question (S261)
 *
 * *Offered* and *pre-selected* are two different sets and are computed by two
 * different rules. The offer is the hub's, whatever it says. The pre-selection
 * is {@link defaultScopeSelection} — the offer narrowed to the enumerated
 * read-only list, so the write scope `mcp:playback:control` is never ticked for
 * a user who expressed no opinion. It stays fully mintable by ticking it.
 */
import { inject, computed, onMounted, ref } from 'vue';
import type { PhlixAppConfig } from '../app/types';

import { api, ApiClient } from '../api/client';
import {
    McpTokensApi,
    MCP_SCOPES,
    MCP_DEFAULT_SCOPES,
    MCP_TOKEN_PREFIX,
    scopeLabel,
    scopeDescription,
    type McpTokenSummary,
    type McpTokenMinted,
} from '../api/mcp-tokens';
import { useToastStore } from '../stores/useToastStore';
import { useMessages } from '../composables/useMessages';
import { wireErrorLine } from '../utils/wireErrors';
import Badge from '../components/ui/Badge.vue';
import Button from '../components/ui/Button.vue';
import Input from '../components/ui/Input.vue';
import Modal from '../components/ui/Modal.vue';
import Skeleton from '../components/ui/Skeleton.vue';
import EmptyState from '../components/ui/EmptyState.vue';
import PageHint from '../components/ui/PageHint.vue';
import { hubPageHelp } from './hubHelpLinks';

const config = inject<PhlixAppConfig | null>('phlixConfig', null);
const props = defineProps<{
    /** Inject an API client for tests; defaults to the shared `api` singleton. */
    client?: ApiClient;
}>();

const http = props.client ?? api;
const tokensApi = new McpTokensApi(http);
const toasts = useToastStore();
const { t } = useMessages();

// ─── List state ──────────────────────────────────────────────────────────────

const tokens = ref<McpTokenSummary[]>([]);
/** The hub's own scope vocabulary; falls back to this build's constant. */
const availableScopes = ref<string[]>([...MCP_SCOPES]);
const loading = ref(true);
const error = ref<string | null>(null);

// ─── Create-form state ───────────────────────────────────────────────────────

const showCreateModal = ref(false);
const creating = ref(false);
const formName = ref('');
/**
 * The user's scope selection. Seeded from {@link defaultScopeSelection} on the
 * FIRST successful load and then STICKY across modal opens — a user who always
 * wants a read-only token should not re-uncheck the same boxes every time.
 *
 * ⚠ That stickiness is exactly why {@link submittableScopes} exists rather than
 * being redundant: the vocabulary is re-read on every refresh, so a hub that
 * drops a scope leaves a selection naming a value the server would reject.
 */
const selectedScopes = ref<string[]>([]);
/** Whether {@link selectedScopes} has been seeded from the hub's vocabulary. */
const scopesSeeded = ref(false);

// ─── Show-once reveal state ──────────────────────────────────────────────────

/** The just-minted token. Non-null ONLY while the reveal dialog is open. */
const minted = ref<McpTokenMinted | null>(null);
/** The explicit "I have saved this" acknowledgement gating the reveal's Done. */
const ackSaved = ref(false);
const copying = ref(false);

/**
 * The reveal's how-to-use sentence, split for rendering (S-pages-026 /
 * ui-pages-033). ONE catalog key — `mcpTokens.revealUse` — owns the copy AND
 * the position of the three chips inside it, so word order is the
 * translator's, not the markup's. The chip VALUES are protocol facts, not
 * copy: the header the hub reads, the endpoint it serves (phlix-hub
 * `Application.php` registers the MCP leg at `POST /mcp`), and the minted-
 * token prefix (`McpTokenService::TOKEN_PREFIX` via {@link MCP_TOKEN_PREFIX})
 * — a hub that renamed any of them would break clients, not labels. They ride
 * the sentence as {header}/{endpoint}/{prefix} params; this computed reads the
 * RAW template (t() with no params leaves placeholders intact) and cuts it
 * into text legs and chip legs.
 */
const REVEAL_CHIPS: Record<string, string> = {
    header: 'Authorization: Bearer',
    endpoint: 'POST /mcp',
    prefix: MCP_TOKEN_PREFIX,
};

/** One rendered piece of the reveal sentence: plain text or a <code> chip. */
interface RevealLeg {
    kind: 'text' | 'chip';
    value: string;
}

const revealUseLegs = computed<RevealLeg[]>(() => {
    const template = t('mcpTokens.revealUse');
    const legs: RevealLeg[] = [];
    const PLACEHOLDER = /\{(\w+)\}/g;
    let last = 0;
    let m: RegExpExecArray | null;
    while ((m = PLACEHOLDER.exec(template)) !== null) {
        if (m.index > last) legs.push({ kind: 'text', value: template.slice(last, m.index) });
        const chip = REVEAL_CHIPS[m[1] as string];
        // An unknown placeholder in an override bundle degrades to its literal
        // text rather than vanishing — same honesty rule as t()'s key echo.
        legs.push(chip === undefined ? { kind: 'text', value: m[0] } : { kind: 'chip', value: chip });
        last = m.index + m[0].length;
    }
    if (last < template.length) legs.push({ kind: 'text', value: template.slice(last) });
    return legs;
});

/**
 * The PageHint paragraph, split for rendering (S-pages-042 / ui-pages-058):
 * the last markup-carrying slot on this page. It shipped as raw template text
 * whose three <strong> chips locked English word order; the same legs idiom
 * as revealUseLegs moves the sentence onto the catalog as mcpTokens.hintUse
 * with {you}/{once}/{revoke} params. Unlike the reveal chips these values ARE
 * copy, so each rides its own catalog key ({revoke} reuses the button label).
 * The COPY-012 tone leg rode here: the casual register of the old closing
 * sentence becomes 'removes it immediately' in the catalog value.
 */
const hintLegs = computed<RevealLeg[]>(() => {
    const template = t('mcpTokens.hintUse');
    const chips: Record<string, string> = {
        you: t('mcpTokens.hintYou'),
        once: t('mcpTokens.hintOnce'),
        revoke: t('mcpTokens.revoke'),
    };
    const legs: RevealLeg[] = [];
    const PLACEHOLDER = /\{(\w+)\}/g;
    let last = 0;
    let m: RegExpExecArray | null;
    while ((m = PLACEHOLDER.exec(template)) !== null) {
        if (m.index > last) legs.push({ kind: 'text', value: template.slice(last, m.index) });
        const chip = chips[m[1] as string];
        legs.push(chip === undefined ? { kind: 'text', value: m[0] } : { kind: 'chip', value: chip });
        last = m.index + m[0].length;
    }
    if (last < template.length) legs.push({ kind: 'text', value: template.slice(last) });
    return legs;
});

// ─── Revoke-confirm state ────────────────────────────────────────────────────

const revokeTarget = ref<McpTokenSummary | null>(null);
const revoking = ref(false);

// ─── Computed ────────────────────────────────────────────────────────────────

/**
 * The scopes actually sent to the server: the user's selection intersected with
 * the vocabulary the hub reported. A selection the server would drop never
 * leaves the browser, so the form cannot produce a 400 by offering a stale
 * scope after a list refresh.
 */
const submittableScopes = computed(() =>
    selectedScopes.value.filter((s) => availableScopes.value.includes(s)),
);

/** Whether the create form is in a state the server would accept. */
const canSubmit = computed(() => submittableScopes.value.length > 0);

// ─── Display helpers ─────────────────────────────────────────────────────────

function formatDate(unixSeconds: number | null): string {
    if (unixSeconds === null || unixSeconds === 0) return '—';
    return new Date(unixSeconds * 1000).toLocaleDateString();
}

function formatLastUsed(unixSeconds: number | null): string {
    if (unixSeconds === null || unixSeconds === 0) return t('mcpTokens.neverUsed');
    return t('sessions.lastUsed', { date: new Date(unixSeconds * 1000).toLocaleDateString() });
}

/** Revoked wins over expired: a revoked token is dead regardless of its clock. */
function statusLabel(token: McpTokenSummary): string {
    if (token.revoked) return t('mcpTokens.statusRevoked');
    if (token.expired) return t('mcpTokens.statusExpired');
    return t('mcpTokens.statusActive');
}

function statusTone(token: McpTokenSummary): 'error' | 'warning' | 'success' {
    if (token.revoked) return 'error';
    if (token.expired) return 'warning';
    return 'success';
}

function displayName(token: McpTokenSummary): string {
    return token.name.trim() === '' ? t('mcpTokens.unnamed') : token.name;
}

/** A revoked token has nothing left to revoke; the action is hidden, not disabled. */
function canRevoke(token: McpTokenSummary): boolean {
    return !token.revoked;
}

// ─── Default scope selection (S261) ──────────────────────────────────────────

/**
 * The boxes the create form arrives **ticked**: the hub's advertised
 * vocabulary narrowed to {@link MCP_DEFAULT_SCOPES}, in the hub's own order.
 *
 * This replaces a seed of `[...availableScopes]`, which pre-ticked every scope
 * the hub offered — so the *most privileged* thing on offer was what a user got
 * for expressing no opinion, and least privilege required actively unticking.
 * Today's hub omits `mcp:playback:control` from `available_scopes` while the
 * `playback_control` flag is off, which masked the problem; the day an operator
 * turns that flag on, the old seed would have started silently pre-ticking the
 * write scope on every mint.
 *
 * ⚠ **Filtering, not substituting.** The result is a subset of what the hub
 * advertised, so a scope the hub has withdrawn can never be re-introduced here,
 * and {@link submittableScopes} stays a genuine second line rather than a
 * tautology.
 *
 * ⚠ **Exact equality on every comparison.** `mcp:playback` is a strict prefix
 * of `mcp:playback:control`; a `startsWith`/`includes` test would either drop
 * `mcp:playback:read` or admit the write scope, depending on which way it was
 * written.
 *
 * ⚠ **This is a default, not a ban.** Every advertised scope still renders a
 * tickable checkbox, and {@link toggleScope} + {@link submittableScopes} will
 * post `mcp:playback:control` the moment a user ticks it. Refusing to offer it
 * would be a different (and wrong) decision: the hub honours an explicit
 * request for it regardless of the flag, on purpose.
 *
 * An empty result — a hub advertising only scopes this build has never heard of
 * — is deliberately left empty rather than falling back to "tick everything".
 * The fallback would pre-tick unknown capabilities in precisely the case where
 * the UI understands them least. The form then shows its own
 * "Select at least one scope" warning, which is the honest outcome.
 */
function defaultScopeSelection(offered: readonly string[]): string[] {
    return offered.filter((scope) => MCP_DEFAULT_SCOPES.some((d) => d === scope));
}

// ─── Load ────────────────────────────────────────────────────────────────────

async function loadTokens(initial = false): Promise<void> {
    if (initial) loading.value = true;
    error.value = null;
    try {
        const data = await tokensApi.list();
        tokens.value = data.tokens ?? [];
        // Only adopt a non-empty list: an older hub that omits the field must not
        // leave the create form with zero selectable scopes.
        if (Array.isArray(data.available_scopes) && data.available_scopes.length > 0) {
            availableScopes.value = data.available_scopes;
        }
        // Seed the selection once: the read-only default, matching the API's
        // own default when `scopes` is omitted. Later refreshes must NOT
        // re-seed, or a deliberate narrowing would be silently undone under the
        // user.
        if (!scopesSeeded.value) {
            selectedScopes.value = defaultScopeSelection(availableScopes.value);
            scopesSeeded.value = true;
        }
    } catch (e) {
        error.value = wireErrorLine(e, t('mcpTokens.loadFailedToast'), config?.locale);
        toasts.error(error.value);
    } finally {
        if (initial) loading.value = false;
    }
}

// ─── Create ──────────────────────────────────────────────────────────────────

function openCreateModal(): void {
    formName.value = '';
    // The scope selection is deliberately NOT reset — see `selectedScopes`.
    showCreateModal.value = true;
}

function closeCreateModal(): void {
    showCreateModal.value = false;
    formName.value = '';
}

function toggleScope(scope: string): void {
    const i = selectedScopes.value.indexOf(scope);
    if (i === -1) selectedScopes.value = [...selectedScopes.value, scope];
    else selectedScopes.value = selectedScopes.value.filter((s) => s !== scope);
}

function isScopeSelected(scope: string): boolean {
    return selectedScopes.value.includes(scope);
}

async function createToken(): Promise<void> {
    // The real guard. The Create button is also `:disabled`, but a disabled
    // attribute is presentation — this is what stops a request the server can
    // only answer with 400 `mcp_token.no_valid_scopes`.
    if (!canSubmit.value) {
        toasts.error(t('mcpTokens.scopeRequiredToast'));
        return;
    }
    if (creating.value) return;
    creating.value = true;
    try {
        const result = await tokensApi.create({
            name: formName.value.trim(),
            scopes: submittableScopes.value,
        });
        showCreateModal.value = false;
        // Open the show-once reveal BEFORE refreshing the list: the plaintext is
        // unrecoverable, so it must be on screen even if the refresh fails.
        ackSaved.value = false;
        minted.value = result;
        await loadTokens();
    } catch (e) {
        toasts.error(wireErrorLine(e, t('mcpTokens.createFailedToast'), config?.locale));
    } finally {
        creating.value = false;
    }
}

// ─── Show-once reveal ────────────────────────────────────────────────────────

async function copyMinted(): Promise<void> {
    const token = minted.value?.token;
    if (!token) return;
    copying.value = true;
    try {
        await navigator.clipboard.writeText(token);
        toasts.success(t('mcpTokens.copied'));
    } catch {
        toasts.error(t('mcpTokens.copyFailed'));
    } finally {
        copying.value = false;
    }
}

/**
 * Dismiss the reveal. Refuses unless the user ticked the acknowledgement, so
 * the only way past this dialog is a deliberate one. Clearing `minted` drops
 * the plaintext from the component's state as well as the DOM.
 */
function closeReveal(): void {
    if (!ackSaved.value) return;
    minted.value = null;
    ackSaved.value = false;
}

// ─── Revoke ──────────────────────────────────────────────────────────────────

function askRevoke(token: McpTokenSummary): void {
    revokeTarget.value = token;
}

function cancelRevoke(): void {
    revokeTarget.value = null;
}

async function confirmRevoke(): Promise<void> {
    const target = revokeTarget.value;
    if (!target || revoking.value) return;
    revoking.value = true;
    try {
        await tokensApi.revoke(target.id);
        toasts.success(t('mcpTokens.revokeSuccess', { name: displayName(target) }));
        revokeTarget.value = null;
        await loadTokens();
    } catch (e) {
        toasts.error(wireErrorLine(e, t('mcpTokens.revokeFailed'), config?.locale));
    } finally {
        revoking.value = false;
    }
}

onMounted(() => loadTokens(true));
</script>

<template>
  <section class="mcp-tokens" aria-labelledby="mcp-tokens-heading">
    <header class="mcp-tokens__head">
      <div class="mcp-tokens__head-text">
        <h1 id="mcp-tokens-heading" class="mcp-tokens__title">{{ t('mcpTokens.title') }}</h1>
        <p class="mcp-tokens__subtitle">{{ t('mcpTokens.subtitle') }}</p>
      </div>
      <Button variant="solid" size="md" left-icon="plus" @click="openCreateModal">
        {{ t('mcpTokens.newToken') }}
      </Button>
    </header>

    <PageHint
      :links="hubPageHelp['mcp-tokens'].links"
      :details="hubPageHelp['mcp-tokens'].details"
    ><template
      v-for="(leg, i) in hintLegs"
      :key="i"
    ><strong v-if="leg.kind === 'chip'">{{ leg.value }}</strong><span v-else>{{ leg.value }}</span></template></PageHint>

    <!-- Loading skeleton -->
    <div v-if="loading" class="mcp-tokens__skel">
      <Skeleton variant="rect" height="96px" />
      <Skeleton variant="rect" height="96px" />
    </div>

    <!-- Error state -->
    <EmptyState
      v-else-if="error"
      icon="alert"
      :title="t('mcpTokens.loadErrorTitle')"
      :description="error"
      role="alert">
      <template #actions>
        <Button variant="solid" size="sm" left-icon="refresh" @click="loadTokens(true)">
          {{ t('common.retry') }}
        </Button>
      </template>
    </EmptyState>

    <!-- Empty state -->
    <EmptyState
      v-else-if="tokens.length === 0"
      icon="key"
      :title="t('mcpTokens.emptyTitle')"
      :description="t('mcpTokens.emptyDescription')"
    />

    <!-- Token list -->
    <div v-else class="mcp-tokens__list">
      <article v-for="token in tokens" :key="token.id" class="mcp-token-card">
        <div class="mcp-token-card__main">
          <div class="mcp-token-card__names">
            <span class="mcp-token-card__name">{{ displayName(token) }}</span>
            <Badge :tone="statusTone(token)">{{ statusLabel(token) }}</Badge>
          </div>
          <div class="mcp-token-card__scopes">
            <Badge v-for="scope in token.scopes" :key="scope" tone="info" mono>{{ scope }}</Badge>
            <span v-if="token.scopes.length === 0" class="mcp-token-card__noscope">{{ t('mcpTokens.noScopes') }}</span>
          </div>
          <div class="mcp-token-card__meta">
            <span>{{ t('mcpTokens.created', { date: formatDate(token.created_at) }) }}</span>
            <span class="mcp-token-card__divider">·</span>
            <span>{{ t('mcpTokens.expires', { date: formatDate(token.expires_at) }) }}</span>
            <span class="mcp-token-card__divider">·</span>
            <span>{{ formatLastUsed(token.last_used_at) }}</span>
          </div>
        </div>
        <div class="mcp-token-card__actions">
          <Button
            v-if="canRevoke(token)"
            variant="ghost"
            size="sm"
            @click="askRevoke(token)"
          >
            {{ t('mcpTokens.revoke') }}
          </Button>
        </div>
      </article>
    </div>

    <!-- Create modal -->
    <Modal
      :model-value="showCreateModal"
      :title="t('mcpTokens.newTitle')"
      @update:model-value="closeCreateModal"
    >
      <div class="mcp-tokens__form">
        <Input v-model="formName" :label="t('mcpTokens.nameLabel')" :placeholder="t('mcpTokens.namePlaceholder')" />

        <fieldset class="mcp-scopes">
          <legend class="mcp-scopes__legend">{{ t('mcpTokens.scopesLegend') }}</legend>
          <p class="mcp-scopes__hint">{{ t('mcpTokens.scopesHint') }}</p>
          <label v-for="scope in availableScopes" :key="scope" class="mcp-scope">
            <input
              class="mcp-scope__box"
              type="checkbox"
              :value="scope"
              :checked="isScopeSelected(scope)"
              @change="toggleScope(scope)"
            />
            <span class="mcp-scope__text">
              <span class="mcp-scope__label">{{ scopeLabel(scope) }}</span>
              <span class="mcp-scope__code">{{ scope }}</span>
              <span v-if="scopeDescription(scope)" class="mcp-scope__desc">
                {{ scopeDescription(scope) }}
              </span>
            </span>
          </label>
          <p v-if="!canSubmit" class="mcp-scopes__warn">{{ t('mcpTokens.scopesWarn') }}</p>
        </fieldset>
      </div>

      <template #footer>
        <Button variant="ghost" size="sm" @click="closeCreateModal">{{ t('confirm.cancel') }}</Button>
        <Button
          variant="solid"
          size="sm"
          class="mcp-tokens__create"
          :disabled="!canSubmit"
          :loading="creating"
          @click="createToken"
        >
          {{ t('mcpTokens.createButton') }}
        </Button>
      </template>
    </Modal>

    <!--
      Show-once reveal. Not dismissible by Esc or backdrop, and has no ✕ — the
      plaintext exists nowhere else, so an accidental dismissal is a permanent loss.
    -->
    <Modal
      :model-value="minted !== null"
      :title="t('mcpTokens.revealTitle')"
      :dismissible="false"
      hide-close
      size="lg"
      @update:model-value="closeReveal"
    >
      <div class="mcp-reveal">
        <p class="mcp-reveal__warn" role="alert">{{ t('mcpTokens.revealWarn') }}</p>

        <div class="mcp-reveal__value">
          <code class="mcp-reveal__token" data-testid="mcp-token-plaintext">{{ minted?.token }}</code>
          <Button
            variant="solid"
            size="sm"
            left-icon="bookmark"
            :loading="copying"
            class="mcp-reveal__copy"
            @click="copyMinted"
          >
            {{ t('mcpTokens.copy') }}
          </Button>
        </div>

        <p class="mcp-reveal__use" data-testid="mcp-token-reveal-use"><template
          v-for="(leg, i) in revealUseLegs"
          :key="i"
        ><code v-if="leg.kind === 'chip'" class="mcp-reveal__chip">{{ leg.value }}</code><span v-else>{{ leg.value }}</span></template></p>

        <ul class="mcp-reveal__facts">
          <li>{{ t('mcpTokens.scopesOf', { list: minted?.scopes.join(', ') || t('mcpTokens.scopesNone') }) }}</li>
          <li>{{ t('mcpTokens.expires', { date: formatDate(minted?.expires_at ?? null) }) }}</li>
        </ul>

        <label class="mcp-reveal__ack">
          <input
            v-model="ackSaved"
            class="mcp-reveal__ack-box"
            type="checkbox"
            data-testid="mcp-token-ack"
          />
          <span>{{ t('mcpTokens.ackSaved') }}</span>
        </label>
      </div>

      <template #footer>
        <Button
          variant="solid"
          size="sm"
          class="mcp-reveal__done"
          :disabled="!ackSaved"
          @click="closeReveal"
        >
          {{ t('mcpTokens.done') }}
        </Button>
      </template>
    </Modal>

    <!-- Revoke confirm -->
    <Modal
      :model-value="revokeTarget !== null"
      :title="revokeTarget ? t('mcpTokens.revokeConfirmTitle') : ''"
      @update:model-value="cancelRevoke"
    >
      <p>{{ t('mcpTokens.revokeConfirmBody', { name: revokeTarget ? displayName(revokeTarget) : '' }) }}</p>
      <template #footer>
        <Button variant="ghost" size="sm" @click="cancelRevoke">{{ t('confirm.cancel') }}</Button>
        <Button
          variant="danger"
          size="sm"
          class="mcp-tokens__revoke-confirm"
          :loading="revoking"
          @click="confirmRevoke"
        >
          {{ t('mcpTokens.revokeToken') }}
        </Button>
      </template>
    </Modal>
  </section>
</template>

<style scoped>
.mcp-tokens {
  max-width: 900px;
  margin: 0 auto;
  padding: var(--space-6) var(--space-4) var(--space-16);
}

.mcp-tokens__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-4);
  flex-wrap: wrap;
  margin-bottom: var(--space-4);
}

.mcp-tokens__title {
  font-family: var(--font-display);
  font-size: var(--text-2xl);
  font-weight: var(--font-semibold);
  letter-spacing: var(--tracking-tight);
  color: var(--text);
}

.mcp-tokens__subtitle {
  margin-top: var(--space-1);
  font-size: var(--text-sm);
  color: var(--text-muted);
  max-width: 52ch;
}

.mcp-tokens__skel {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.mcp-tokens__list {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.mcp-token-card {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-4);
  padding: var(--space-4);
  background: var(--surface-1);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
}

.mcp-token-card__main {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.mcp-token-card__names {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex-wrap: wrap;
}

.mcp-token-card__name {
  font-weight: var(--font-semibold);
  color: var(--text);
}

.mcp-token-card__scopes {
  display: flex;
  gap: var(--space-2);
  flex-wrap: wrap;
}

.mcp-token-card__noscope,
.mcp-token-card__meta {
  font-size: var(--text-xs);
  color: var(--text-subtle);
}

.mcp-token-card__meta {
  display: flex;
  gap: var(--space-2);
  flex-wrap: wrap;
}

.mcp-token-card__divider {
  opacity: 0.5;
}

.mcp-tokens__form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.mcp-scopes {
  border: 0;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.mcp-scopes__legend {
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--text);
  padding: 0;
}

.mcp-scopes__hint {
  font-size: var(--text-xs);
  color: var(--text-subtle);
}

.mcp-scopes__warn {
  font-size: var(--text-xs);
  color: var(--warning, var(--text));
}

.mcp-scope {
  display: flex;
  gap: var(--space-3);
  align-items: flex-start;
  padding: var(--space-2);
  border-radius: var(--radius-md);
  background: var(--surface-2);
  cursor: pointer;
}

.mcp-scope__text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.mcp-scope__label {
  font-size: var(--text-sm);
  color: var(--text);
}

.mcp-scope__code {
  font-family: var(--font-mono, monospace);
  font-size: var(--text-2xs);
  color: var(--text-subtle);
}

.mcp-scope__desc {
  font-size: var(--text-xs);
  color: var(--text-muted);
}

.mcp-reveal {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.mcp-reveal__warn {
  padding: var(--space-3);
  border: 1px solid var(--warning, var(--border-strong));
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  color: var(--text);
  line-height: 1.5;
}

.mcp-reveal__value {
  display: flex;
  gap: var(--space-3);
  align-items: center;
  flex-wrap: wrap;
}

.mcp-reveal__token {
  flex: 1;
  min-width: 0;
  padding: var(--space-3);
  border-radius: var(--radius-md);
  background: var(--surface-3, var(--surface-2));
  font-family: var(--font-mono, monospace);
  font-size: var(--text-sm);
  color: var(--text);
  word-break: break-all;
  user-select: all;
}

.mcp-reveal__use,
.mcp-reveal__facts {
  font-size: var(--text-xs);
  color: var(--text-muted);
}

.mcp-reveal__facts {
  margin: 0;
  padding-left: var(--space-4);
}

.mcp-reveal__ack {
  display: flex;
  gap: var(--space-2);
  align-items: center;
  font-size: var(--text-sm);
  color: var(--text);
  cursor: pointer;
}
</style>
