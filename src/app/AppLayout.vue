<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * AppLayout (R5.1) — the redesigned cross-app shell ("The Marquee bar").
 *
 * A glass sticky top bar over the Nocturne atmosphere (`AppBackdrop`, mounted once
 * here for every in-shell page and gated on `prefs.atmosphere`): a brand `#logo`
 * slot, a primary `#nav` slot, and an `#actions` cluster (the consumer wires ⌘K /
 * theme toggle / user menu). Below the breakpoint the nav collapses behind a
 * hamburger into the focus-trapped `Sheet` drawer (the SAME `#nav` slot). Purely
 * presentational + config-agnostic — all brand/nav/actions content is injected.
 */
import { ref } from 'vue';
import AppBackdrop from '../components/AppBackdrop.vue';
import Sheet from '../components/ui/Sheet.vue';
import IconButton from '../components/ui/IconButton.vue';
import { usePreferencesStore } from '../stores/usePreferencesStore';
import { useMessages } from '../composables/useMessages';
import { useHeaderHideOnScroll } from '../composables/useHeaderHideOnScroll';

const prefs = usePreferencesStore();
const drawer = ref(false);
const barRef = ref<HTMLElement | null>(null);
const { t } = useMessages();
// CU-108: the bar ref hands the composable focus custody — focus entering the
// (visually hidden, still focusable) bar reveals it instead of stealing focus.
const { isHidden: headerHidden } = useHeaderHideOnScroll(barRef);
</script>

<template>
  <div class="shell">
    <a class="shell__skip" href="#main">{{ t('shell.skipToContent') }}</a>
    <AppBackdrop :enabled="prefs.atmosphere" />

    <header ref="barRef" class="shell__bar" :class="{ 'is-hidden': headerHidden }">
      <div class="shell__inner">
        <div class="shell__brand">
          <slot name="logo"><span class="shell__wordmark">Phlix<span class="shell__dot">.</span></span></slot>
        </div>

        <nav class="shell__nav" :aria-label="t('shell.primaryNav')"><slot name="nav" /></nav>

        <span class="shell__spacer" />

        <div class="shell__actions"><slot name="actions" /></div>

        <IconButton
          v-if="$slots.nav"
          class="shell__hamburger"
          name="menu"
          :label="t('shell.openMenu')"
          variant="ghost"
          @click="drawer = true"
        />
      </div>
    </header>

    <main id="main" tabindex="-1" class="shell__main"><slot /></main>

    <footer v-if="$slots.footer" class="shell__footer"><slot name="footer" /></footer>

    <Sheet v-model="drawer" side="left" :title="t('shell.menu')">
      <!-- No aria-label here: the Sheet is a labelled role=dialog ("Menu"), so a
           second "Primary" nav landmark would be redundant. -->
      <nav class="shell__drawer" @click="drawer = false"><slot name="nav" /></nav>
    </Sheet>
  </div>
</template>

<style scoped>
/* phlix-ui-shell-050 / S-ui-shell-34 — `dvh` tracks the mobile dynamic viewport,
   so the shell measures the FULL height once browser chrome collapses instead
   of the smaller initial one (the 100vh reading under mobile chrome left the
   footer + bottom chrome under-cut). The `@supports` block below is the
   fallback for engines without `dvh`.

   S232 law (Player.vue theater-mode comment): the fallback is NOT written as a
   duplicate-property pair (`min-height: 100vh; min-height: 100dvh;`) — the
   production minifier (lightningcss, via Vite) COLLAPSES duplicate declarations,
   so the vh line would be deleted from `dist/style.css` and never ship.
   `@supports not (height: 100dvh)` survives minification; DO NOT "tidy" it back
   into a pair. Pinned by AppLayout.test.ts against BOTH this source and the
   built stylesheet. */
.shell {
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
}
@supports not (height: 100dvh) {
  .shell {
    min-height: 100vh;
  }
}

/* Skip-to-content link — off-screen until focused, then slides in above the
   sticky bar. Stays in the DOM (focusable + AT-reachable) at all times.
   phlix-ui-shell-056 / S-ui-shell-34 — offset by the safe-area insets so a
   notch / punch-hole / overscan edge never covers the revealed link. Each use
   is `var(--safe-area-*, env(safe-area-inset-*, 0px))`: the token layer
   (src/tokens/tv.css :root) declares the vars, and the inline env() fallback
   keeps this rule CORRECT WITHOUT the token stylesheet (belt-and-braces, same
   form as the Player controls edge). */
.shell__skip {
  position: fixed;
  top: calc(var(--space-3) + var(--safe-area-top, env(safe-area-inset-top, 0px)));
  left: calc(var(--space-3) + var(--safe-area-left, env(safe-area-inset-left, 0px)));
  z-index: 100;
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-md);
  background: var(--accent);
  color: var(--text-on-accent);
  font-weight: var(--font-bold);
  font-size: var(--text-sm);
  box-shadow: var(--shadow-3);
  /* Hidden state — phlix-ui-shell-056 safety: the old `-150%` relied on `top`
     being a small fixed 12px (150% of the link's height cleared 100% + 12px).
     Now that `top` carries the safe-area inset, a fixed percentage can leave a
     sliver ON screen when the inset exceeds half the link's height (notched
     phones). Compute the exact clearance instead: own height + the full top
     offset, same var(--token, env(fallback)) form as `top` above. */
  transform: translateY(calc(-100% - var(--space-3) - var(--safe-area-top, env(safe-area-inset-top, 0px))));
  transition: transform var(--dur-base) var(--ease-out);
}
/* `:focus` (not `:focus-visible`) is the skip-link convention: it must reveal
   whenever focused — including programmatic focus, which some browsers don't flag
   as `:focus-visible`. A mouse click elsewhere never focuses it, so there's no flash. */
.shell__skip:focus {
  transform: translateY(0);
  outline: none;
  box-shadow: var(--shadow-3), 0 0 0 3px var(--accent-ring);
}
/* `#main` is a tabindex=-1 scroll/focus target, not an interactive control —
   suppress the focus ring it would otherwise paint when the skip link jumps to it. */
.shell__main:focus {
  outline: none;
}

/* Glass marquee bar — sticky, blurred, faint amber top edge.
   phlix-ui-shell-056 / S-ui-shell-34 — under `viewport-fit=cover` the bar sits at
   the physical viewport top and a notch/punch-hole would cover the brand row.
   The fix is padding, not a sticky-top offset: `top: 0` keeps the glass panel
   bleeding under the cutout (the iOS-correct look — the blur owns the notch
   strip) while `padding-top` parks the CONTENT below the safe area. Sticky
   `top: inset` would instead leave the row under-cut at rest (sticky never
   moves an element in-flow) and double-shift it once pinned. Token-with-
   env-fallback form (see `.shell__skip`); `is-hidden`'s `-100%` needs no
   change — the bar's own box now includes the inset strip, so it clears whole.

   phlix-ui-shell-027 / S-shell-025 — the blur is now a TOKEN lookup with its
   own literal as the fallback, so a `[data-tv]` arm in the token layer
   (src/tokens/tv.css `--marquee-backdrop-filter`) kills the GPU compositor job
   on 10-foot hosts instead of fighting this rule for the cascade. Read with
   the fallback: off the marker (and with no token stylesheet loaded at all) the
   var resolves to nothing and the bar blurs exactly as before, byte-identical.
   Both halves carry it — legacy TV WebKit reads the `-webkit-` one, so a kill
   that reached only the standard property would leave the blur alive there. */
.shell__bar {
  position: sticky;
  top: 0;
  padding-top: var(--safe-area-top, env(safe-area-inset-top, 0px));
  z-index: 50;
  background: var(--surface-glass-strong);
  -webkit-backdrop-filter: var(--marquee-backdrop-filter, blur(18px) saturate(1.2));
  backdrop-filter: var(--marquee-backdrop-filter, blur(18px) saturate(1.2));
  border-bottom: 1px solid var(--border-subtle);
  box-shadow: var(--shadow-2);
  transition: transform 300ms var(--ease-out);
}
.shell__bar::before {
  content: '';
  position: absolute;
  inset: 0 0 auto 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--accent-soft) 30%, var(--accent-soft) 70%, transparent);
  pointer-events: none;
}
/* Hide header on scroll down — slides up out of view. */
.shell__bar.is-hidden {
  transform: translateY(-100%);
}
.shell__inner {
  max-width: none;
  width: 100%;
  margin: 0 auto;
  display: flex;
  align-items: center;
  gap: var(--space-5);
  padding: var(--space-3) var(--space-5);
  /* phlix-ui-shell-056 — the bar row's inline edges clear landscape cutouts /
     rounded-corner overscan. `padding-inline` follows the shorthand above and
     wins the inline axis only (the block-axis var(--space-3) padding stands). */
  padding-inline: calc(var(--space-5) + var(--safe-area-left, env(safe-area-inset-left, 0px))) calc(var(--space-5) + var(--safe-area-right, env(safe-area-inset-right, 0px)));
}
.shell__brand {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
}
.shell__wordmark {
  font-family: var(--font-display);
  font-weight: var(--fw-bold, 700);
  font-size: var(--text-xl);
  letter-spacing: var(--tracking-tight);
  color: var(--text);
}
.shell__dot {
  color: var(--accent-text);
}
.shell__nav {
  display: flex;
  align-items: center;
  gap: var(--space-1);
}
.shell__spacer {
  flex: 1;
}
.shell__actions {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}
.shell__hamburger {
  display: none;
}

.shell__main {
  position: relative;
  z-index: 1;
  flex: 1;
  width: 100%;
  max-width: none;
  margin: 0 auto;
  padding: var(--space-6) var(--space-5);
  /* phlix-ui-shell-056 — route content keeps the same inline safe-area clearance
     as the bar row (landscape cutouts cover page edges under the gutter). */
  padding-inline: calc(var(--space-5) + var(--safe-area-left, env(safe-area-inset-left, 0px))) calc(var(--space-5) + var(--safe-area-right, env(safe-area-inset-right, 0px)));
  /* phlix-ui-shell-028 — the block-end half of that law. `.shell__footer` below
     absorbs the home-indicator / bottom overscan with the same idiom, but the
     footer is CONDITIONAL (`v-if="$slots.footer"`): a page that renders no
     footer left its last row of content under the inset, because `<main>` was
     the bottom of the shell and carried only the flat `var(--space-6)` gutter.
     Same form as the footer's, sized off THIS rule's own block gutter
     (`--space-6`, not the footer's `--space-5`). Not a duplicate-declaration
     pair (S232): `padding`/`padding-inline`/`padding-bottom` are three different
     properties, exactly the shape the footer rule already ships, so
     lightningcss has nothing to collapse. The full-bleed override at the bottom
     of this file is `padding: 0` on a three-class selector, which outranks this
     scoped rule, so the player route still gets zero gutter. */
  padding-bottom: calc(var(--space-6) + var(--safe-area-bottom, env(safe-area-inset-bottom, 0px)));
}
.shell__footer {
  position: relative;
  z-index: 1;
  padding: var(--space-5);
  /* phlix-ui-shell-056 — home-indicator / bottom overscan never eats the footer
     row: block-end padding absorbs the inset on top of the gutter. */
  padding-bottom: calc(var(--space-5) + var(--safe-area-bottom, env(safe-area-inset-bottom, 0px)));
  text-align: center;
  color: var(--text-subtle);
  font-size: var(--text-sm);
  border-top: 1px solid var(--border-subtle);
}
.shell__drawer {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

/* Responsive — nav collapses into the drawer below the bar breakpoint. */
@media (max-width: 720px) {
  .shell__nav {
    display: none;
  }
  .shell__hamburger {
    display: inline-grid;
  }
  .shell__inner {
    gap: var(--space-3);
  }
}

/* Respect motion preference — disable hide animation entirely when set. */
@media (prefers-reduced-motion: reduce) {
  .shell__bar {
    transition: none;
  }
}
</style>

<!-- Full-bleed / "theater" shell (S34). NON-scoped on purpose: `.shell--flush` is a
     fallthrough class added by PhlixApp from the active route's `meta.fullBleed`
     (the player route), and these rules must reach the shell chrome elements. Every
     selector is strictly anchored under `.shell.shell--flush`, so the rules are
     INERT on every route that does not carry the flag — the default (no-flush) shell
     is byte-identical. The `.shell.shell--flush` prefix (three classes) also outranks
     the scoped `.shell__main[data-v]` / `.shell__bar[data-v]` selectors regardless of
     source order, so the overrides always win. Fixed-position overlays
     (MiniPlayer, CommandPalette) live outside this flow and are untouched. -->
<style>
/* Chrome-less: drop the sticky marquee bar and the main gutter so the in-window
   player owns the whole viewport. */
.shell.shell--flush .shell__bar {
  display: none;
}
.shell.shell--flush .shell__main {
  padding: 0;
}
</style>
