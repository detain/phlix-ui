<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * UpNext (R3.8) — the end-of-video "Up next" card.
 *
 * A port of the locked R0 mockup (`src/dev/mockups/player-chrome.html:184-197`):
 * a glass card with the next title's poster, an "Up next" eyebrow, the title, a
 * "Starts in Ns" countdown, Play now / Cancel actions, and the amber depleting
 * countdown ring. The countdown itself is owned by the parent <Player> (which
 * also decides, from the `autoplay` pref, whether to count down at all) — this
 * component is presentational: it renders `remaining`/`total` and emits intent.
 */
import { computed } from 'vue';
import type { MediaItem } from '../../types/media-item';
import Icon from '../Icon.vue';
import { ringDashoffset, UPNEXT_RING_CIRCUMFERENCE, UPNEXT_RING_RADIUS } from './playback';
import { useMessages } from '../../composables/useMessages';
import { useImageSrc } from '../../composables/useImageSrc';

const { t } = useMessages();
/** S241: the poster is a root-relative signed artwork path; resolve against the media base. */
const { imgSrc } = useImageSrc();

const props = withDefaults(
  defineProps<{
    /** The next item to play. */
    media: MediaItem;
    /** Seconds left in the countdown (only shown while `counting`). */
    remaining?: number;
    /** Countdown total (drives the ring fraction). */
    total?: number;
    /** Whether a countdown is running (autoplay on). When false the card is
     *  static — no ring, no "Starts in" text — and only Play now advances. */
    counting?: boolean;
    /** Optional thumbnail override (else the media's poster). */
    posterUrl?: string | null;
  }>(),
  { remaining: 0, total: 0, counting: false, posterUrl: undefined },
);

const emit = defineEmits<{ (e: 'play-now'): void; (e: 'cancel'): void }>();

const thumb = computed(() => props.posterUrl ?? props.media.poster_url ?? null);
const dashOffset = computed(() => ringDashoffset(props.remaining, props.total));
</script>

<template>
  <aside class="upnext" role="region" :aria-label="t('player.upNext')">
    <img v-if="thumb" class="upnext__thumb" :src="imgSrc(thumb)" alt="" loading="lazy" />
    <div class="upnext__body">
      <p class="upnext__eyebrow">{{ t('player.upNext') }}</p>
      <h4 class="upnext__title">{{ media.name }}</h4>
      <p v-if="counting" class="upnext__cd numeric">{{ remaining > 0 ? t('player.startsIn', { count: remaining }) : t('player.startingNow') }}</p>
      <div class="upnext__actions">
        <button type="button" class="upnext__btn upnext__btn--amber" @click="emit('play-now')">
          <Icon name="play" />
          <span>{{ t('player.playNow') }}</span>
        </button>
        <button type="button" class="upnext__btn upnext__btn--ghost" @click="emit('cancel')">{{ t('player.cancel') }}</button>
      </div>
    </div>

    <svg v-if="counting" class="upnext__ring" viewBox="0 0 36 36" aria-hidden="true">
      <circle cx="18" cy="18" :r="UPNEXT_RING_RADIUS" fill="none" stroke="rgba(255, 255, 255, 0.2)" stroke-width="3" />
      <circle
        cx="18"
        cy="18"
        :r="UPNEXT_RING_RADIUS"
        fill="none"
        stroke="var(--accent)"
        stroke-width="3"
        stroke-linecap="round"
        :stroke-dasharray="UPNEXT_RING_CIRCUMFERENCE"
        :stroke-dashoffset="dashOffset"
        transform="rotate(-90 18 18)"
      />
    </svg>
  </aside>
</template>

<style scoped>
.upnext {
  position: absolute;
  z-index: 6;
  right: var(--space-8);
  bottom: 92px;
  width: 320px;
  max-width: calc(100% - 2 * var(--space-6));
  display: flex;
  gap: var(--space-3);
  padding: var(--space-3);
  border-radius: var(--radius-lg);
  /* phlix-ui-player-035: no live `backdrop-filter` over the playing video — a
     frost here is a compositor readback, snapshotted and re-blurred on every
     frame the video below repaints, for the whole life of this always-mounted
     card. That is the measured cost this repo already refuses (Player.vue drops
     the frost on hidden chrome; ambient.ts GLOW_BOX replaced a live blur with a
     pre-computed static proxy). The separation the frost provided is carried
     statically instead: a gradient scrim painted ON the card, over the theme's
     glass token, which stays the base layer so theme overrides still apply. */
  background:
    linear-gradient(to bottom, rgba(20, 20, 20, 0.45), rgba(20, 20, 20, 0.78)),
    var(--surface-glass-strong, rgba(20, 20, 20, 0.7));
  border: 1px solid var(--border-strong, rgba(255, 255, 255, 0.12));
  box-shadow: var(--shadow-3);
}

.upnext__thumb {
  width: 96px;
  aspect-ratio: 16 / 9;
  flex: none;
  border-radius: var(--radius-md);
  object-fit: cover;
  background: #000;
}

.upnext__body {
  min-width: 0;
  flex: 1;
}
.upnext__eyebrow {
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  letter-spacing: var(--tracking-wide);
  text-transform: uppercase;
  color: var(--amber-300, var(--accent));
}
.upnext__title {
  font-family: var(--font-display);
  font-weight: var(--font-semibold);
  font-size: var(--text-base);
  color: #fff;
  margin-top: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.upnext__cd {
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.6);
  margin-top: var(--space-1);
  font-variant-numeric: tabular-nums;
}

.upnext__actions {
  display: flex;
  gap: var(--space-2);
  margin-top: var(--space-3);
}
.upnext__btn {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--text-xs);
  font-weight: var(--font-bold);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  transition: filter var(--dur-fast) var(--ease-out), background var(--dur-fast) var(--ease-out);
}
.upnext__btn :deep(svg) {
  width: 14px;
  height: 14px;
}
.upnext__btn:focus-visible {
  outline: none;
  box-shadow: 0 0 0 3px var(--accent-ring);
}
.upnext__btn--amber {
  background: var(--accent);
  color: var(--accent-contrast, #1a1206);
  box-shadow: var(--glow-amber, none);
}
/* keep the amber glow AND show the focus ring (compose both; the bare
   .upnext__btn:focus-visible would otherwise replace the glow on focus) */
.upnext__btn--amber:focus-visible {
  outline: none;
  box-shadow: var(--glow-amber, none), 0 0 0 3px var(--accent-ring);
}
.upnext__btn--amber:hover {
  filter: brightness(1.08);
}
.upnext__btn--ghost {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
}
.upnext__btn--ghost:hover {
  background: rgba(255, 255, 255, 0.18);
}

.upnext__ring {
  position: absolute;
  right: var(--space-3);
  top: var(--space-3);
  width: 26px;
  height: 26px;
}
.upnext__ring circle:last-child {
  transition: stroke-dashoffset var(--dur-base) linear;
}

@media (prefers-reduced-motion: reduce) {
  .upnext__btn,
  .upnext__ring circle:last-child {
    transition: none;
  }
}
</style>
