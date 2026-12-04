/**
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

/**
 * Per-page help content for the admin section (plan_settings.md Phase 9).
 *
 * Every admin page carries a `PageHint` describing what the page does. This
 * module supplies the two slots that were previously unused everywhere: the
 * `links` row of documentation links, and the collapsible `details` panel.
 *
 * ## Why this is a module and not inline in each page
 *
 * The plan records "no owner for the 80+ help links going stale" as an
 * unaddressed gap, and two in-tree Trakt links had already 404'd by the time it
 * was written. Centralising the URLs gives them exactly one owner and makes them
 * mechanically checkable — `helpLinks.test.ts` asserts that every routed admin
 * page has an entry, that every entry is actually rendered by its page, and
 * (opt-in, networked) that every URL still resolves.
 *
 * ## Rules for editing
 *
 * - **Only link to pages that exist.** Every URL here was verified to return 200
 *   against the live docs site, with a deliberately-fake URL checked alongside to
 *   confirm the check discriminates (it 404s). Adding a plausible-looking URL
 *   without probing it is how the four non-existent Wikipedia articles nearly
 *   shipped.
 * - **Do not invent a link to fill a slot.** A page with no genuinely relevant
 *   documentation gets `links: []` and leans on `details` instead. Cast Devices
 *   is the live example.
 * - **`details` is rendered as plain text**, not HTML — `PageHint` interpolates
 *   it with `{{ }}`. Markup will show up literally.
 * - **Only claim what is true.** Everything asserted in `details` below was
 *   checked against the server or SPA source; where a feature is known to be
 *   incomplete (DLNA playback), the text says so rather than implying it works.
 */

/** A single external documentation link, matching `PageHint`'s `links` prop. */
export interface HelpLink {
  /** Visible link text. Mirrors the docs sidebar label so the two stay consistent. */
  text: string;
  /** Absolute URL. Always under {@link DOCS_BASE}. */
  url: string;
}

/** The help payload for one admin page. */
export interface PageHelp {
  /** Documentation links rendered as a row beneath the hint body. May be empty. */
  links: HelpLink[];
  /** Longer explanation shown behind the "Learn more" disclosure. */
  details: string;
}

/** Base URL of the published documentation site (VitePress, GitHub Pages). */
export const DOCS_BASE = 'https://detain.github.io/phlix-docs';

/**
 * Build a docs link. The `.html` suffix is required — VitePress emits one file
 * per page and the site is served without a rewrite for extensionless paths.
 */
const doc = (path: string, text: string): HelpLink => ({ text, url: `${DOCS_BASE}/${path}.html` });

/**
 * Help content keyed by admin page. Keys match the `admin-*` route names in
 * `src/app/admin.ts` with the `admin-` prefix dropped.
 *
 * `admin-webhook-logs` was absent by design until S-ui-admin-30: the page used
 * to be routed by nothing and all three of its API calls targeted endpoints the
 * server does not implement. It is now routed and wired to the one deliveries
 * view the server actually serves, so it carries a real entry below.
 */
export const adminPageHelp = {
  dashboard: {
    links: [doc('admin/dashboard', 'Dashboard'), doc('admin/stats', 'Stats')],
    details:
      'Now playing is computed live, but the activity feed, Top users, Top media and the storage ' +
      'figures all come from recorded statistics — storage in particular is snapshotted ' +
      'periodically rather than measured when you open the page. Turning statistics recording off ' +
      'in Settings blanks all four of those cards; Now playing keeps working.',
  },
  metrics: {
    links: [doc('admin/stats', 'Stats')],
    details:
      'These graphs measure HTTP traffic through the server, which includes media streaming — a ' +
      'single transcoded stream can dominate the chart. The snapshot refreshes every 5 seconds and ' +
      'the history every 15, so a brief spike can appear on one graph slightly before the other. ' +
      'Recording here is governed by the metrics setting, which is separate from the statistics ' +
      'setting behind the Dashboard cards.',
  },
  users: {
    links: [
      doc('admin/user-management', 'User Management'),
      doc('advanced/parental-controls', 'Parental & Session Controls'),
      doc('security/passkeys', 'Passkeys'),
    ],
    details:
      'The server refuses to disable or demote the last remaining administrator, so you cannot ' +
      'lock yourself out from this page. Profiles belong to a user and carry their own content ' +
      'rating and optional PIN — that is where parental limits are set, rather than on the ' +
      'account itself. Disabling an account blocks sign-in while keeping its history and ' +
      'profiles intact.',
  },
  logs: {
    links: [doc('dev/debug-recipes', 'Debug Recipes'), doc('troubleshooting', 'Troubleshooting & FAQ')],
    details:
      'Log files are split by purpose and severity, with app.log acting as a catch-all, so the All ' +
      'logs view is usually the quickest way to catch a failure whose cause sits in a different ' +
      'file from its symptom. Auto-refresh polls the server every 5 seconds, so leave it off on a ' +
      'busy server unless you are actively watching for something.',
  },
  webhooks: {
    links: [doc('admin/webhooks', 'Webhooks'), doc('dev/event-reference', 'Event Reference')],
    details:
      'A webhook fires only for the events you tick, and the payload identifies which event it was, ' +
      'so one endpoint can safely serve several event types. A signing secret is required when you ' +
      'create a webhook, and it is the only way for the receiver to confirm a request genuinely ' +
      'came from your server rather than from someone who guessed the URL.',
  },
  'webhook-logs': {
    links: [doc('admin/webhooks', 'Webhooks'), doc('dev/event-reference', 'Event Reference')],
    details:
      'By default this view is the server’s due retry backlog: deliveries still pending or failed ' +
      'with an attempt window left, whose next retry time has arrived. Enter a numeric event id to ' +
      'see every attempt recorded for that one event instead. Statuses are pending, processing, ' +
      'delivered and failed; retries are scheduled by the server on its own ladder, and the ' +
      'endpoint returns one complete view — there is no pagination, manual re-queue or deletion.',
  },
  services: {
    links: [doc('integrations/trakt', 'Trakt.tv'), doc('integrations/lastfm', 'Last.fm Scrobbling')],
    details:
      'Connect stays greyed out until that service’s API credentials are saved under Settings, ' +
      'because the sign-in flow cannot start without them. Connecting authorizes Phlix to send ' +
      'your watch or listen history to a third party; disconnecting stops future scrobbles but ' +
      'does not retract anything already sent.',
  },
  integrations: {
    links: [
      doc('admin/integrations', 'Integrations'),
      doc('advanced/arr-integration', 'ARR Integration'),
      doc('plugins/auth-providers', 'Auth Providers'),
    ],
    details:
      'Arr sync imports quality-profile settings from TRaSH-Guides for Radarr and Sonarr; it never ' +
      'moves, renames or deletes any media. Test connection in the LDAP dialog checks the host, ' +
      'credentials and base DN without saving anything, so use it before Save rather than after — a ' +
      'bind that fails is far easier to diagnose before the settings are stored.',
  },
  backup: {
    links: [doc('admin/backup', 'Backup'), doc('advanced/backup-restore', 'Backup & Restore')],
    details:
      'A backup captures the server database and its configuration, not your media files. ' +
      'Scheduled backups are re-checked shortly after every server start as well as once per ' +
      'interval, so a restart cannot cause a due backup to be skipped; because the due date is ' +
      'computed from the last backup, frequent restarts still produce at most one backup per ' +
      'interval. Restoring overwrites current settings, so take a fresh snapshot first if you ' +
      'might want to come back.',
  },
  cast: {
    // No link: there is no user-facing casting doc, and developers/discovery.md
    // is developer-level and documents a Roku service string that cannot work.
    // Inventing a link here would be worse than having none.
    links: [],
    details:
      'Devices are discovered with mDNS multicast, which does not cross subnets, and the search ' +
      'runs when you open this page rather than continuously in the background. When a device is ' +
      'missing the usual cause is that it sits on a different VLAN or wireless network from the ' +
      'server, or that the access point has client isolation enabled — not that the device is ' +
      'switched off.',
  },
  dlna: {
    links: [doc('admin/dlna-server', 'DLNA Server'), doc('clients/dlna', 'DLNA / Play To')],
    details:
      'DLNA has no authentication of any kind, so anything on the same network can browse whatever ' +
      'the server shares — leave it off unless you trust the network. This button controls the ' +
      'browse service itself; whether Phlix announces its presence to TVs and consoles is governed ' +
      'separately by the DLNA setting under Settings. Playing a title from a TV\'s own interface ' +
      'does not work yet, so expect to browse the library here but not to start playback from the ' +
      'TV.',
  },
  'remote-access': {
    links: [
      doc('admin/remote-access', 'Remote Access'),
      doc('hub/what-is-the-hub', 'What is the Hub'),
      doc('advanced/reverse-proxy', 'Reverse Proxy'),
    ],
    details:
      'These are not steps to complete in order. Port forwarding stands alone and simply opens a ' +
      'port on your router, which depends on the router accepting automatic requests — many disable ' +
      'that by default. The relay tunnel is different: it needs this server paired with a hub ' +
      'first, because the tunnel runs over that hub connection. Pairing is therefore a prerequisite ' +
      'for the relay, not an alternative to it.',
  },
  livetv: {
    links: [doc('advanced/live-tv', 'Live TV & DVR'), doc('developers/dvr', 'DVR')],
    details:
      'A tuner has to be idle for a recording to start, so how many programmes you can record at ' +
      'once is limited by how many tuners you have. Guide data comes from your configured listings ' +
      'source and is refreshed on demand rather than continuously, so a stale guide usually means ' +
      'Refresh Guide has not run recently. Note that a series rule is currently only STORED — ' +
      'nothing yet matches it against the guide to schedule episodes automatically, so keep using ' +
      'Schedule recording for anything you actually need captured.',
  },
  collections: {
    links: [
      doc('developers/collections', 'Collections'),
      doc('developers/smart-playlists', 'Smart Playlists'),
    ],
    details:
      'A collection can be curated by hand or driven by a query, in which case Refresh ' +
      're-evaluates its membership against the current library — useful after a scan has added ' +
      'new titles. Removing an item from a collection only unlinks it, and deleting a collection ' +
      'leaves every title in place; neither touches the underlying media.',
  },
  history: {
    links: [doc('admin/stats', 'Stats')],
    details:
      'This is a read-only view covering every profile on the server, which is why it is limited ' +
      'to administrators. Progress is recorded as playback happens, so an entry can show as ' +
      'part-watched while that session is still running.',
  },
  syncplay: {
    links: [doc('advanced/syncplay', 'SyncPlay')],
    details:
      'Everyone in a group needs access to the same title on the same server for playback to stay ' +
      'in step. The group\'s position is whatever the host last explicitly set with a play, pause or ' +
      'seek, so someone joining midway is placed at that point rather than at the exact moment the ' +
      'others are currently watching.',
  },
  libraries: {
    links: [
      doc('admin/library-management', 'Library Management'),
      doc('libraries/overview', 'Libraries'),
    ],
    details:
      'Scanning walks the folders for new or changed files, while metadata matching looks titles ' +
      'up with online providers — they are separate steps, so a file can appear in the library ' +
      'before its artwork and description arrive. A library’s type decides which file ' +
      'extensions are scanned, so setting it correctly matters: an audiobook library and a movie ' +
      'library look for very different files.',
  },
  duplicates: {
    links: [doc('admin/library-management', 'Library Management')],
    details:
      'Duplicates are grouped by a canonical key — an IMDb or TMDB id where one is known, otherwise ' +
      'the normalised title and year — so two different editions of the same film can legitimately ' +
      'land in the same group. Check a group before merging it. Merging folds the selected entries ' +
      'into the one marked Keep and removes their database rows; it never deletes anything from ' +
      'disk.',
  },
  plugins: {
    links: [
      doc('plugins/admin-management', 'Managing Plugins (Admin UI)'),
      doc('plugins/plugin-catalog', 'Plugin Catalog'),
      doc('plugins/install-from-url', 'Install from URL'),
    ],
    details:
      'Installing a plugin leaves it disabled until you switch it on, so a freshly installed ' +
      'plugin doing nothing is expected. Updating preserves the settings and the enabled state ' +
      'you already had, including any API keys or account connections. Only install from sources ' +
      'you trust — a plugin runs with the same access as the server itself.',
  },
  tasks: {
    // Both URLs are already used by other entries in this file (`libraries` and
    // `dashboard`), so they were verified live when those landed. There is no
    // `admin/tasks` docs page yet — inventing one would break the "only link to
    // pages that exist" rule this module opens with.
    links: [doc('admin/library-management', 'Library Management'), doc('admin/stats', 'Stats')],
    details:
      'Sync tasks (the reapers, orphaned-stat cleanup) finish inside the request and report their ' +
      'row counts on the page. Queued tasks (storage snapshot, duplicate-path merge) are handed to ' +
      'the maintenance worker and show up under Recent jobs; firing one that is already queued or ' +
      'running does not start a second copy, it just shows you the run already in flight. The ' +
      'duplicate-path merge defaults to a dry run that reports what it would merge without ' +
      'changing anything — Apply mode deletes rows and asks for confirmation first. The scan-job ' +
      'reaper will not accept an age below six hours, because a large library scan can legitimately ' +
      'run for hours without writing anything, and reaping it would kill a healthy scan.',
  },
  transcoding: {
    links: [
      doc('advanced/hardware-transcoding', 'Hardware Transcoding'),
      doc('developers/hardware-acceleration', 'Hardware Acceleration'),
    ],
    details:
      'Accelerators are probed the first time this page is opened and then cached per worker, so a ' +
      'restart is still needed after installing or changing a GPU driver. If no hardware encoder is ' +
      'available the server builds a software command instead, but a hardware encode that fails ' +
      'partway through is not retried in software. Changing preset, CRF or audio bitrate changes ' +
      'the transcode cache key, so titles you have already watched are re-encoded the next time ' +
      'they play — setting every value back to its default restores the original key and reuses the ' +
      'existing cache.',
  },
  settings: {
    links: [
      doc('admin/server-settings', 'Server Settings'),
      doc('reference/config-files', 'Config Files'),
      doc('reference/env-vars', 'Environment Variables'),
    ],
    details:
      'Saving writes only the fields you changed, so anything you leave alone keeps following its ' +
      'built-in default. A custom badge marks a value you have saved here, overriding that default ' +
      '— and a saved value takes precedence over an environment variable, which is the opposite of ' +
      'what many tools do. Settings marked as needing a restart will not take effect until the ' +
      'server restarts.',
  },
  requests: {
    links: [doc('hub/requests', 'Media Requests')],
    details:
      'Requests come from your users and are fulfilled by handing them to Radarr or Sonarr, so ' +
      'an approved request will not appear in the library until those tools have actually ' +
      'downloaded and imported it. Approving does not reserve disk space or check availability ' +
      'in advance.',
  },
  'hub-dashboard': {
    links: [
      doc('hub-admin/overview', 'Hub Admin'),
      doc('hub-admin/admin-console', 'Admin Console'),
      doc('hub-admin/monitoring-alerting', 'Monitoring & Alerting'),
    ],
    details:
      'The metric cards all come from a single summary request while the activity feed is fetched ' +
      'separately, which is why one can fail while the other renders and each carries its own ' +
      'Retry. Server counts reflect what has recently sent a heartbeat rather than what is powered ' +
      'on at this instant, so a server that has just gone offline can linger briefly before it ' +
      'disappears.',
  },
} satisfies Record<string, PageHelp>;

/** Route-name suffixes covered by {@link adminPageHelp}. */
export type AdminHelpKey = keyof typeof adminPageHelp;
