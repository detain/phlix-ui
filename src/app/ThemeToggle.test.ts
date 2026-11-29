/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, type VueWrapper } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import ThemeToggle from './ThemeToggle.vue';
import { usePreferencesStore } from '../stores/usePreferencesStore';
import { flushPromises } from '@vue/test-utils';
import { createMemoryHistory, createRouter } from 'vue-router';

const wrappers: VueWrapper[] = [];
function mountToggle() {
  const w = mount(ThemeToggle);
  wrappers.push(w);
  return w;
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
});
afterEach(() => {
  while (wrappers.length) wrappers.pop()?.unmount();
  vi.restoreAllMocks();
});

describe('ThemeToggle', () => {
  it('labels the current + next theme', () => {
    const w = mountToggle();
    const label = w.get('button').attributes('aria-label')!;
    expect(label).toContain('Nocturne'); // current
    expect(label).toContain('Daylight'); // next
  });

  it('cycles nocturne -> daylight -> midnight -> nocturne on click', async () => {
    const w = mountToggle();
    const prefs = usePreferencesStore();
    const btn = w.get('button');
    expect(prefs.theme).toBe('nocturne');
    await btn.trigger('click');
    expect(prefs.theme).toBe('daylight');
    await btn.trigger('click');
    expect(prefs.theme).toBe('midnight');
    await btn.trigger('click');
    expect(prefs.theme).toBe('nocturne'); // wraps
  });

  it('updates its label as the theme changes', async () => {
    const w = mountToggle();
    await w.get('button').trigger('click'); // -> daylight
    expect(w.get('button').attributes('aria-label')).toContain('Daylight');
  });

  it('renders icon-only (no emoji)', () => {
    const w = mountToggle();
    expect(/[🌙☀️🖥️🙈👁]/u.test(w.html())).toBe(false);
  });

  describe('plugin-aware arming', () => {
    it('renders when the theme is a built-in', () => {
      const w = mountToggle();
      expect(w.find('button').exists()).toBe(true);
    });

    it('hides when the active theme is a plugin/gallery theme', async () => {
      const w = mountToggle();
      const prefs = usePreferencesStore();
      (prefs as unknown as { theme: string }).theme = 'obsidian-flame';
      await w.vm.$nextTick();
      expect(w.find('button').exists()).toBe(false);
      expect(prefs.theme).toBe('obsidian-flame');
    });

    it('re-arms once a built-in theme is restored', async () => {
      const w = mountToggle();
      const prefs = usePreferencesStore();
      (prefs as unknown as { theme: string }).theme = 'obsidian-flame';
      await w.vm.$nextTick();
      prefs.theme = 'midnight';
      await w.vm.$nextTick();
      expect(w.find('button').exists()).toBe(true);
    });
  });

  describe('never vanishes (phlix-ui-shell-049)', () => {
    // Pins for the unarmed-state redesign: the control must stay visible +
    // announced on a gallery/plugin theme, must never mutate prefs while
    // unarmed, and must deep-link to settings wherever the host route table
    // actually registers that route.

    function mountWithRouter(router: ReturnType<typeof createRouter>) {
      const w = mount(ThemeToggle, { global: { plugins: [router] } });
      wrappers.push(w);
      return w;
    }

    it('keeps the control visible (inert) for a non-catalog theme on a router-free mount', async () => {
      const w = mountToggle();
      const prefs = usePreferencesStore();
      (prefs as unknown as { theme: string }).theme = 'sample-dusk';
      await w.vm.$nextTick();
      expect(w.find('.phlix-themetoggle--inert').exists()).toBe(true); // never vanishes
      const inert = w.get('.phlix-themetoggle--inert');
      expect(inert.attributes('aria-disabled')).toBe('true');
      expect(inert.attributes('role')).toBe('button');
      expect(inert.attributes('tabindex')).toBe('0');
      // Theme indication survives: moon-fallback icon + raw-name label.
      expect(inert.find('svg').exists()).toBe(true);
      expect(inert.attributes('aria-label')).toContain('sample-dusk');
    });

    it('inert activation attempts never mutate prefs.theme', async () => {
      const w = mountToggle();
      const prefs = usePreferencesStore();
      (prefs as unknown as { theme: string }).theme = 'sample-dusk';
      await w.vm.$nextTick();
      const inert = w.get('.phlix-themetoggle--inert');
      await inert.trigger('click');
      await inert.trigger('keydown.enter');
      expect(prefs.theme).toBe('sample-dusk');
    });

    it('built-in cycle behavior is unchanged (armed control is a live non-aria-disabled button)', async () => {
      const w = mountToggle();
      const prefs = usePreferencesStore();
      const btn = w.get('button');
      expect(btn.attributes('aria-disabled')).toBeUndefined();
      await btn.trigger('click');
      expect(prefs.theme).toBe('daylight');
    });

    it('deep-links to the settings route when the host route table registers one', async () => {
      const router = createRouter({
        history: createMemoryHistory(),
        routes: [
          { path: '/settings', name: 'settings', component: { render: () => null } },
          { path: '/:rest(.*)*', component: { render: () => null } },
        ],
      });
      await router.push('/');
      const w = mountWithRouter(router);
      const prefs = usePreferencesStore();
      (prefs as unknown as { theme: string }).theme = 'sample-dusk';
      await w.vm.$nextTick();
      expect(w.find('a.phlix-themetoggle--link').exists()).toBe(true); // settings deep-link arm
      const link = w.get('a.phlix-themetoggle--link');
      expect(link.attributes('href')).toBe('/settings');
      expect(link.attributes('aria-label')).toContain('sample-dusk');
      await link.trigger('click');
      await flushPromises();
      expect(router.currentRoute.value.fullPath).toBe('/settings');
      expect(prefs.theme).toBe('sample-dusk'); // navigating does not cycle
    });

    it('falls back to the inert presentation when a router exists but has no settings route', async () => {
      const router = createRouter({
        history: createMemoryHistory(),
        routes: [{ path: '/:rest(.*)*', component: { render: () => null } }],
      });
      await router.push('/');
      const w = mountWithRouter(router);
      const prefs = usePreferencesStore();
      (prefs as unknown as { theme: string }).theme = 'sample-dusk';
      await w.vm.$nextTick();
      expect(w.find('a.phlix-themetoggle--link').exists()).toBe(false);
      expect(w.get('.phlix-themetoggle--inert').attributes('aria-disabled')).toBe('true');
      expect(prefs.theme).toBe('sample-dusk');
    });
  });
});
