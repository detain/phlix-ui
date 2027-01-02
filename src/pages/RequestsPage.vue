<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 -->

<!-- PHLIX-COPY-CARVEOUT (ui-pages-058, phlix-ui__pages::S-pages-042): documented copy carve-out — this page's body copy is raw English until its own catalog-adoption step lands. The roster is pinned in copySweepPins.test.ts; adding this marker to a page not on that roster reddens the suite. Template-literal SENTENCES on carved surfaces still ride catalog param keys. -->

<script setup lang="ts">
/**
 * RequestsPage (D-HUB-1) — the hub's media-requests page, replacing the
 * Smarty-rendered requests.tpl with a Vue page powered by Nocturne tokens +
 * `@phlix/ui` primitives.
 *
 * S519 / AD-16: debounced (500 ms, drop-superseded) search +
 * status filter over the loaded `HubRequest[]`, and one-promise-source load hygiene
 * (sequence-guarded so a late create/delete reload cannot clobber a newer result).
 * No server surface added (era law) and no request-list cache fabricated — AD-17's
 * `caches.open` artwork layer does not exist in `@phlix/ui` and the bounded
 * `useMediaItemCache` (perf-claim-5 JSON) is deliberately untouched.
 *
 * Data flows (API contract — DO NOT MODIFY):
 *   - GET    /api/v1/me/requests        → { requests[], count }
 *   - POST   /api/v1/me/requests        → { request, message }  201
 *   - DELETE /api/v1/me/requests/{id}  → 204 No Content
 *
 * `client` is an injectable test seam; it defaults to the shared `api` singleton.
 */
import { inject, ref, onMounted, onUnmounted, computed, watch } from 'vue';
import type { PhlixAppConfig } from '../app/types';

import { api, ApiClient } from '../api/client';
import { useToastStore } from '../stores/useToastStore';
import { useProfileStore } from '../stores/useProfileStore';
import { wireErrorLine } from '../utils/wireErrors';
import type { HubRequest, CreateRequestInput } from '../types/request';
import { debounce, REQUEST_SEARCH_DEBOUNCE_MS } from '../utils/debounce';
import Badge from '../components/ui/Badge.vue';
import Button from '../components/ui/Button.vue';
import Skeleton from '../components/ui/Skeleton.vue';
import EmptyState from '../components/ui/EmptyState.vue';
import PageHint from '../components/ui/PageHint.vue';
import { hubPageHelp } from './hubHelpLinks';
import Modal from '../components/ui/Modal.vue';
import ConfirmDialog from '../components/ui/ConfirmDialog.vue';
import Input from '../components/ui/Input.vue';
import { useImageSrc } from '../composables/useImageSrc';

/** S241: image URLs in a media payload are ROOT-RELATIVE server paths (`/api/v1/artwork/…`),
 *  so bound verbatim they resolve against the HUB origin instead of the selected server's
 *  relay-proxy base. Resolve every image binding through this seam; absolute CDN URLs and
 *  `blob:`/`data:` values pass through byte-for-byte. */
const { imgSrc } = useImageSrc();

const config = inject<PhlixAppConfig | null>('phlixConfig', null);
const props = defineProps<{
  /** Inject an API client for tests; defaults to the shared `api` singleton. */
  client?: ApiClient;
}>();

const http: Pick<ApiClient, 'get' | 'post' | 'delete'> = props.client ?? api;
const toasts = useToastStore();
const profiles = useProfileStore();

const requests = ref<HubRequest[]>([]);
const loading = ref(true);
/** One voice per event (pages-029): the card title doubles as the generic
 * wire line; the description hides itself when that line would echo the title. */
const REQUESTS_LOAD_ERROR = "Couldn’t load requests";
const error = ref<string | null>(null);
const showCreateModal = ref(false);

// Create-form state
const formType = ref<'movie' | 'series'>('movie');
const formTmdbId = ref<number | string>('');
const formTitle = ref('');
const formPosterUrl = ref('');
const formSeason = ref<number | string>('');
const formEpisode = ref<number | string>('');
const submitting = ref(false);

/**
 * S-pages-031 (ui-pages-039): the Submit request button is no longer
 * disabled-while-incomplete — a native-disabled submit tells a screen-reader
 * user the action is unavailable and nothing about WHY. The button stays
 * enabled (Button's `loading` still blocks double-submit) and a missing
 * required field is named inline through Input's ui__webux M19 channel
 * (aria-invalid + aria-describedby + aria-live).
 */
const formTmdbIdError = ref<string | null>(null);
const formTitleError = ref<string | null>(null);

// A field's error clears the moment it has content again, so the inline
// message never outlives the problem it describes.
watch(formTmdbId, (v) => { if (v !== '' && v !== null) formTmdbIdError.value = null; });
watch(formTitle, (v) => { if (v.trim()) formTitleError.value = null; });

// ── S519 / AD-16: debounced search + status filter on the requests list ──────
// The list is already fetched in full from `GET /api/v1/me/requests`, so filtering
// is a pure client-side pass over the loaded rows — no new server surface (era law).
// `searchInput` holds raw keystrokes; `searchQuery` holds the DEBOUNCED value the
// filter actually reads. `debounce` owns one timer and supersedes any in-flight fire,
// so a burst of typing recomputes the list once, after it settles — never per
// character (the AD-16 "no boolean soup/flicker" contract).
const searchInput = ref('');
const searchQuery = ref('');
type StatusFilter = 'all' | HubRequest['status'];
const statusFilter = ref<StatusFilter>('all');

const applySearch = debounce((raw: string): void => {
  searchQuery.value = raw.trim().toLowerCase();
}, REQUEST_SEARCH_DEBOUNCE_MS);

watch(searchInput, (v) => applySearch(v));

/** True when either filter would hide rows the user has loaded. */
const filtersActive = computed(
  () => searchQuery.value !== '' || statusFilter.value !== 'all',
);

/** Reset both filters (used by the no-matches empty state). */
function clearFilters(): void {
  applySearch.cancel(); // drop a keystroke that has not yet settled
  searchInput.value = '';
  searchQuery.value = '';
  statusFilter.value = 'all';
}

const sortedRequests = computed(() =>
  [...requests.value].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  ),
);

/** The rendered list: `sortedRequests` narrowed by the debounced query + status. */
const filteredRequests = computed(() => {
  const q = searchQuery.value;
  const status = statusFilter.value;
  return sortedRequests.value.filter((req) => {
    const matchesStatus = status === 'all' || req.status === status;
    const matchesQuery = q === '' || req.title.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });
});

/** Monotonic load counter — the "one promise source" identity for {@link loadRequests}. */
let loadSeq = 0;

/** Load requests. `initial` shows the full-page skeleton on mount/retry; the
 * after-delete/create reload updates the list in place so it doesn't flash out.
 *
 * AD-17 hygiene (no store, no cache): a create/delete reload can resolve AFTER a
 * newer load started, which would clobber the fresher result and re-flash rows the
 * user just acted on. Each call stamps a sequence number and a resolution is applied
 * ONLY while it is still the latest — a superseded late arrival is discarded silently.
 * Mirrors the repo's established `gen !== generation` discipline (useMediaStore,
 * MusicLibraryPage). */
async function loadRequests(initial = false): Promise<void> {
  const seq = ++loadSeq;
  if (initial) loading.value = true;
  error.value = null;
  try {
    const data = await http.get<{ requests?: HubRequest[]; count?: number }>('/api/v1/me/requests');
    if (seq !== loadSeq) return; // superseded by a newer load — discard the late arrival
    requests.value = data.requests ?? [];
  } catch (e) {
    if (seq !== loadSeq) return; // a newer load owns the UI now — don't surface a stale error
    error.value = wireErrorLine(e, REQUESTS_LOAD_ERROR, config?.locale);
    toasts.error(error.value);
  } finally {
    if (initial && seq === loadSeq) loading.value = false;
  }
}

/** Create a new request, then refresh the list and close the modal. */
async function createRequest(): Promise<void> {
  // S-pages-031: name the missing fields inline instead of silently refusing
  // (the button is never disabled-without-a-reason); still no POST without
  // the required fields.
  formTmdbIdError.value =
    formTmdbId.value === '' || formTmdbId.value === null ? 'TMDB ID is required.' : null;
  formTitleError.value = formTitle.value.trim() ? null : 'Title is required.';
  if (formTmdbIdError.value || formTitleError.value) return;
  submitting.value = true;
  try {
    const input: CreateRequestInput = {
      type: formType.value,
      tmdb_id: Number(formTmdbId.value),
      title: formTitle.value.trim(),
    };
    if (formPosterUrl.value.trim()) {
      input.poster_url = formPosterUrl.value.trim();
    }
    if (formType.value === 'series') {
      if (formSeason.value !== '') input.season = Number(formSeason.value);
      if (formEpisode.value !== '') input.episode = Number(formEpisode.value);
    }
    await http.post('/api/v1/me/requests', input);
    toasts.success('Request submitted.');
    resetForm();
    showCreateModal.value = false;
    await loadRequests();
  } catch (e) {
    toasts.error(wireErrorLine(e, 'Couldn’t submit request.', config?.locale));
  } finally {
    submitting.value = false;
  }
}

/**
 * ui-pages-016 (S-pages-014): the row Delete button no longer issues the
 * DELETE on the first click. It ARMS the shared ConfirmDialog — the same gate
 * ManageSharesPage, InviteLinksPage and DeviceSessionsPage put in front of a
 * one-way action — and the request is deleted only when the member affirms.
 * A request has no undo, so an accidental click used to be the deletion.
 */
const deleteTarget = ref<HubRequest | null>(null);

/**
 * Ids with a DELETE in flight (ui-pages-016). A Set, not a boolean, because
 * the list keeps every row actionable: one request being deleted must not
 * lock the others, while a second affirmation aimed at the SAME pending
 * request is a no-op. Mirrors PlaylistDetailPage's `removingIds` — the page's
 * own create path already guards this way through `submitting` + Button's
 * `loading`, and this is its delete-side twin.
 */
const removingIds = ref<Set<string>>(new Set());

/** Arm the confirm gate for one request. */
function askDelete(req: HubRequest): void {
  deleteTarget.value = req;
}

/** Drop the armed target when the gate closes (dismiss or affirm). */
function onDeleteOpenChange(open: boolean): void {
  if (!open) deleteTarget.value = null;
}

/**
 * Execute the deletion the armed ConfirmDialog affirmed.
 *
 * ConfirmDialog emits `confirm` BEFORE `update:open`, so the snapshot below is
 * always the row the member actually affirmed — the close cannot clear the
 * target first. The `removingIds` check is the in-flight half of the same
 * guard: while a DELETE is pending, a second affirmation of that request
 * returns here instead of issuing a second request.
 */
async function confirmDelete(): Promise<void> {
  const target = deleteTarget.value;
  if (target === null || removingIds.value.has(target.id)) return;
  removingIds.value = new Set(removingIds.value).add(target.id);
  try {
    await http.delete(`/api/v1/me/requests/${target.id}`);
    toasts.success('Request deleted.');
    await loadRequests();
  } catch (e) {
    toasts.error(wireErrorLine(e, 'Couldn’t delete request.', config?.locale));
  } finally {
    const next = new Set(removingIds.value);
    next.delete(target.id);
    removingIds.value = next;
  }
}

function resetForm(): void {
  formType.value = 'movie';
  formTmdbId.value = '';
  formTitle.value = '';
  formPosterUrl.value = '';
  formSeason.value = '';
  formEpisode.value = '';
  formTmdbIdError.value = null;
  formTitleError.value = null;
}

/** Badge tone + label for a request type. */
function typeBadge(type: string): { tone: 'info' | 'accent'; label: string } {
  return type === 'series'
    ? { tone: 'info', label: 'Series' }
    : { tone: 'accent', label: 'Movie' };
}

/**
 * Bold committed color for each status — follows the 5-pillar philosophy.
 *
 * phlix-ui-pages-037 (ui-pages-050): the switch became a table keyed by the
 * closed union `HubRequest['status']` and pinned with `satisfies`, so a new
 * request status in the type must gain a row here at COMPILE time.
 *
 * r1 cure (phlix-ui__pages::S-pages-037): the first cut of that table read the
 * wire value straight out of the table and deleted the tolerant `default:` arm.
 * That arm was load-bearing, because the union is what the client BELIEVES and
 * not what the hub WRITES — `phlix-hub/migrations/067_requests_arr_dedup.sql:58`
 * restates the domain as a FIVE-member ENUM whose extra arm `unknown` is written
 * on the ordinary `ADD_UNCERTAIN` path (`RequestManager.php:619`), is never
 * filtered out of `listUserRequests()` (:922) and is echoed verbatim by
 * `hydrateRequest()` (:1534). The loader does not parse either — `http.get<{
 * requests?: HubRequest[] }>` (:157) is an annotation — so one banked-uncertain
 * row made `REQUEST_STATUS_BADGES[status]` undefined and the template's
 * `.tone` deref threw, blanking the list for that member.
 *
 * So the lookup is guarded by a runtime OWN-key check (the `Spinner.vue`
 * `isSpinnerSize` idiom) and an off-union value keeps the neutral raw echo the
 * pre-037 arm gave — the posture MyServersPage.vue:225-249 and
 * FederationPage.vue:196-226 disclose for `degraded`/`blocked`. Widening the
 * parameter to `string` is the price of that tolerance: an off-union LITERAL at
 * a call site no longer type-errors. What the closed union still buys is exact
 * coverage of every arm the type claims — `satisfies` rejects a missing row and
 * an extra one — and the table is the single mirror: the guard asks the table
 * itself, so guard and coverage cannot drift apart (no hand-written VALUES list
 * to rot, unlike PlaylistDetailPage's, which needs its own conditional-type
 * assertion for that reason). RequestsPage.test.ts pins both halves by
 * rendering them.
 */
type RequestBadgeTone = 'warning' | 'info' | 'success' | 'error' | 'neutral';

interface RequestBadge {
  tone: RequestBadgeTone;
  label: string;
}

const REQUEST_STATUS_BADGES = {
  pending: { tone: 'warning', label: 'Pending' },
  approved: { tone: 'info', label: 'Approved' },
  available: { tone: 'success', label: 'Available' },
  rejected: { tone: 'error', label: 'Rejected' },
} satisfies Record<HubRequest['status'], RequestBadge>;

/**
 * True for a wire status the badge table actually has a row for. `hasOwnProperty`
 * (not `in`) so inherited names — `toString`, `constructor`, `__proto__` — take
 * the raw echo instead of indexing through the prototype chain.
 */
function isRequestStatus(status: string): status is HubRequest['status'] {
  return Object.prototype.hasOwnProperty.call(REQUEST_STATUS_BADGES, status);
}

/** Badge tone + label for a request status AS IT ARRIVES ON THE WIRE. */
function statusBadge(status: string): RequestBadge {
  return isRequestStatus(status)
    ? REQUEST_STATUS_BADGES[status]
    : { tone: 'neutral', label: status };
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleString();
}

onMounted(() => loadRequests(true));

// S-pages-034 (ui-pages-043): GET /api/v1/me/requests is per-actor (server-side
// profile claim, S79-S81), so a real profile switch (epoch bumps only on
// id → different id, per useProfileStore — the same law PlaylistsPage:104 and
// WatchHistoryPage follow) must re-read under the new token. Without this the
// previous profile's rows stayed painted with live affordances until remount.
// The loadSeq guard already discards a superseded old-profile arrival.
// `initial` is deliberate: the scope changed wholesale, so the full-page
// skeleton is the honest state (the old rows are hidden, not re-painted in
// place) AND it is the only arm that owns the `loading` flag — an in-place
// reload started while the mount load was still in flight would strand the
// skeleton, since the superseded initial load never reaches its clear arm.
watch(() => profiles.epoch, () => void loadRequests(true));

// Drop any pending debounce fire when the page unmounts so a late keystroke cannot
// write to a torn-down instance.
onUnmounted(() => applySearch.cancel());
</script>

<template>
  <section class="requests" aria-labelledby="requests-heading">
    <header class="requests__head">
      <div class="requests__head-text">
        <h1 id="requests-heading" class="requests__title">Media requests</h1>
        <p class="requests__subtitle">Request movies or TV series to be added to your library.</p>
      </div>
      <Button variant="solid" size="sm" @click="showCreateModal = true">New request</Button>
    </header>

    <PageHint :links="hubPageHelp.requests.links" :details="hubPageHelp.requests.details">
      Ask a server owner to add a specific movie or show. <strong>New request</strong> takes
      the title and its TMDB id; a request moves from Pending to Approved or Rejected as the
      owner acts on it. Requesting something does not download it.
    </PageHint>

    <div v-if="loading" class="requests__skel"><Skeleton variant="text" :lines="6" /></div>

    <EmptyState
      v-else-if="error"
      icon="alert"
      :title="REQUESTS_LOAD_ERROR"
      :description="error && error !== REQUESTS_LOAD_ERROR ? error : undefined"
      role="alert">
      <template #actions>
        <Button variant="solid" size="sm" left-icon="rewind" @click="loadRequests(true)">Retry</Button>
      </template>
    </EmptyState>

    <EmptyState
      v-else-if="requests.length === 0"
      icon="film"
      title="No requests yet"
      description="Movies or series you request will appear here."
    />

    <!-- Populated: search/filter toolbar, then either the matched cards or a no-matches state. -->
    <template v-else>
      <div class="requests__toolbar">
        <Input
          v-model="searchInput"
          class="requests__search"
          label="Search requests"
          type="search"
          dir="auto"
          placeholder="Filter by title…"
        />
        <div class="requests__filter-group">
          <label class="requests__filter-label" for="requests-status">Status</label>
          <select id="requests-status" v-model="statusFilter" class="requests__filter">
            <option value="all">All</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="available">Available</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
        <p v-if="filtersActive" class="requests__count" role="status">
          <!-- S-ui-pages-44: counts run through toLocaleString() with the
               implicit locale (house number idiom, cf. search.showingOf's
               pre-formatted call sites) — 1234 renders '1,234' not '1234'. -->
          {{ filteredRequests.length.toLocaleString() }} of {{ requests.length.toLocaleString() }} shown
        </p>
      </div>

      <EmptyState
        v-if="filteredRequests.length === 0"
        icon="search"
        title="No matching requests"
        description="Nothing matches your search or filter. Try clearing them."
      >
        <template #actions>
          <Button variant="ghost" size="sm" @click="clearFilters">Clear filters</Button>
        </template>
      </EmptyState>

      <div v-else class="requests__list">
      <article
        v-for="req in filteredRequests"
        :key="req.id"
        class="request-card"
      >
        <div class="request-card__poster" aria-hidden="true">
          <img
            v-if="req.poster_url"
            :src="imgSrc(req.poster_url)"
            :alt="req.title"
            class="request-card__poster-img"
            loading="lazy"
          />
          <div v-else class="request-card__poster-placeholder">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <path d="M21 15l-5-5L5 21" />
            </svg>
          </div>
        </div>

        <div class="request-card__body">
          <div class="request-card__title-row">
            <h2 class="request-card__title">{{ req.title }}</h2>
            <div class="request-card__badges">
              <Badge :tone="typeBadge(req.type).tone">{{ typeBadge(req.type).label }}</Badge>
              <Badge :tone="statusBadge(req.status).tone">{{ statusBadge(req.status).label }}</Badge>
            </div>
          </div>

          <div class="request-card__meta">
            <span class="request-card__tmdb">TMDB {{ req.tmdb_id }}</span>
            <span v-if="req.type === 'series'" class="request-card__episode">
              S{{ String(req.season).padStart(2, '0') }}E{{ String(req.episode).padStart(2, '0') }}
            </span>
            <span class="request-card__date">Submitted {{ formatDate(req.created_at) }}</span>
          </div>

          <p v-if="req.status === 'rejected' && req.rejection_reason" class="request-card__rejection">
            {{ req.rejection_reason }}
          </p>
        </div>

        <div class="request-card__actions">
          <Button
            variant="ghost"
            size="sm"
            :aria-label="`Delete request for ${req.title}`"
            :loading="removingIds.has(req.id)"
            @click="askDelete(req)"
          >
            Delete
          </Button>
        </div>
      </article>
      </div>
    </template>

    <!-- Create Request Modal -->
    <Modal v-model="showCreateModal" title="New media request" size="md" @close="resetForm">
      <form class="request-form" @submit.prevent="createRequest">
        <div class="request-form__row">
          <div class="request-form__field">
            <label class="request-form__label" for="req-type">Type</label>
            <select
              id="req-type"
              v-model="formType"
              class="request-form__select"
            >
              <option value="movie">Movie</option>
              <option value="series">TV series</option>
            </select>
          </div>

          <div class="request-form__field">
            <Input
              v-model="formTmdbId"
              label="TMDB ID"
              type="number"
              placeholder="e.g. 550"
              :min="1"
              :error="formTmdbIdError"
            />
          </div>
        </div>

        <div class="request-form__field">
          <Input
            v-model="formTitle"
            label="Title"
            type="text"
            dir="auto"
            placeholder="e.g. The Matrix"
            :error="formTitleError"
          />
        </div>

        <div class="request-form__field">
          <Input
            v-model="formPosterUrl"
            label="Poster URL (optional)"
            type="text"
            placeholder="https://image.tmdb.org/t/p/w500/..."
          />
        </div>

        <template v-if="formType === 'series'">
          <div class="request-form__row">
            <div class="request-form__field">
              <Input
                v-model="formSeason"
                label="Season"
                type="number"
                placeholder="e.g. 1"
                :min="1"
              />
            </div>

            <div class="request-form__field">
              <Input
                v-model="formEpisode"
                label="Episode"
                type="number"
                placeholder="e.g. 1"
                :min="1"
              />
            </div>
          </div>
        </template>
      </form>

      <template #footer>
        <Button variant="ghost" size="sm" @click="showCreateModal = false; resetForm()">
          Cancel
        </Button>
        <Button
          variant="solid"
          size="sm"
          :loading="submitting"
          @click="createRequest"
        >
          Submit request
        </Button>
      </template>
    </Modal>

    <!-- ui-pages-016: the delete gate. Scenario copy is the caller's job
         (ConfirmDialog's docblock), and this page is a documented copy
         carve-out (PHLIX-COPY-CARVEOUT above), so the sentence sits here as
         raw English like the rest of the page's body copy — the catalog
         sweep for this surface is its own row, not this one. -->
    <ConfirmDialog
      :open="deleteTarget !== null"
      message="This request is deleted immediately and cannot be undone."
      confirm-label="Delete request"
      danger
      @update:open="onDeleteOpenChange"
      @confirm="confirmDelete"
    />
  </section>
</template>

<style scoped>
.requests {
  max-width: 900px;
  margin: 0 auto;
  padding: var(--space-6);
}
.requests__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-4);
  margin-bottom: var(--space-6);
}
.requests__head-text { flex: 1; }
.requests__title {
  font-family: var(--font-display);
  font-weight: var(--font-semibold);
  font-size: var(--text-xl);
  letter-spacing: var(--tracking-tight);
  color: var(--text);
  margin: 0 0 var(--space-1);
}
.requests__subtitle {
  font-size: var(--text-sm);
  color: var(--text-subtle);
  margin: 0;
}
.requests__skel { padding-block: var(--space-2); }

/* ── Search / filter toolbar (S519 / AD-16) ────────── */
.requests__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: var(--space-3);
  margin-bottom: var(--space-4);
}
.requests__search { flex: 1 1 14rem; min-width: 0; }
.requests__filter-group { display: flex; flex-direction: column; gap: var(--space-1); }
.requests__filter-label {
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--text);
}
.requests__filter {
  display: block;
  height: var(--control-h);
  padding-inline: var(--control-pad-x);
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  font: inherit;
  font-size: var(--text-sm);
  cursor: pointer;
  transition: border-color var(--dur-fast) var(--ease-out);
}
.requests__filter:focus-visible {
  outline: none;
  border-color: var(--accent-ring);
  box-shadow: 0 0 0 3px var(--accent-soft);
}
.requests__count {
  margin: 0 0 var(--space-1);
  font-size: var(--text-xs);
  color: var(--text-subtle);
  font-variant-numeric: tabular-nums;
}

/* ── Request list ─────────────────────────────────── */
.requests__list {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.request-card {
  display: flex;
  align-items: flex-start;
  gap: var(--space-4);
  padding: var(--space-4);
  background: var(--surface-2);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  transition: border-color var(--dur-fast) var(--ease-out),
              box-shadow var(--dur-base) var(--ease-out);
}
.request-card:hover {
  border-color: var(--border-strong);
  box-shadow: var(--shadow-2);
}

/* ── Poster thumbnail ──────────────────────────────── */
.request-card__poster {
  flex-shrink: 0;
  width: 3.5rem;
  height: 5rem;
  border-radius: var(--radius-md);
  overflow: hidden;
  background: var(--surface-glass-strong);
}
.request-card__poster-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.request-card__poster-placeholder {
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
  color: var(--text-subtle);
}
.request-card__poster-placeholder svg {
  width: 1.5rem;
  height: 1.5rem;
}

/* ── Card body ────────────────────────────────────── */
.request-card__body { flex: 1; min-width: 0; }
.request-card__title-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin-bottom: var(--space-1);
}
.request-card__title {
  font-family: var(--font-display);
  font-weight: var(--font-semibold);
  font-size: var(--text-base);
  letter-spacing: var(--tracking-tight);
  color: var(--text);
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.request-card__badges {
  display: flex;
  gap: var(--space-2);
  flex-shrink: 0;
}
.request-card__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3);
  font-size: var(--text-xs);
  color: var(--text-subtle);
  font-variant-numeric: tabular-nums;
}
.request-card__tmdb {
  font-family: var(--font-mono);
  font-size: var(--text-2xs);
}
.request-card__rejection {
  margin: var(--space-2) 0 0;
  padding: var(--space-2) var(--space-3);
  font-size: var(--text-xs);
  color: var(--error);
  background: var(--error-bg);
  border-radius: var(--radius-sm);
  border: 1px solid color-mix(in srgb, var(--error) 25%, transparent);
}

/* ── Actions ─────────────────────────────────────── */
.request-card__actions { flex-shrink: 0; }

/* ── Create modal form ────────────────────────────── */
.request-form { display: flex; flex-direction: column; gap: var(--space-4); }
.request-form__row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-4);
}
.request-form__field { display: flex; flex-direction: column; gap: var(--space-1); }
.request-form__label {
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--text);
}
.request-form__select {
  display: block;
  width: 100%;
  height: var(--control-h);
  padding-inline: var(--control-pad-x);
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  font: inherit;
  font-size: var(--text-sm);
  cursor: pointer;
  transition: border-color var(--dur-fast) var(--ease-out);
}
.request-form__select:focus-visible {
  outline: none;
  border-color: var(--accent-ring);
  box-shadow: 0 0 0 3px var(--accent-soft);
}
  /* CU-076 (review ui__crossfe): color-mix() needs Chrome/Edge 111+ (2023);
     Tizen 6.5's Chromium and other declared-floor engines predate it, where the
     declaration would be DROPPED and the surface degrade to the initial value.
     Static approximations from the default (Nocturne) palette, per the repo's
     own @supports-not doctrine (cf. the dvh block in Player.vue). Themed
     consumers get the default-palette approximation on older engines. */
@supports not (color: color-mix(in srgb, red, blue)) {
  .request-card__rejection { border: 1px solid rgba(239, 94, 87, 0.25); }
}

</style>
