/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import TranscodeNotice from './TranscodeNotice.vue';
import { DEFAULT_MESSAGES } from '../../i18n/messages';
import { ERROR_MESSAGES } from '../../i18n/errors';

describe('TranscodeNotice', () => {
  it('is an assertive alert with a heading and explanation', () => {
    const w = mount(TranscodeNotice);
    expect(w.find('[role="alert"]').exists()).toBe(true);
    expect(w.find('.transcode__heading').exists()).toBe(true);
    // Reworded for the on-demand-transcode era: it now signals a FAILURE to
    // prepare a playable stream, not "transcoding isn't available".
    expect(w.text().toLowerCase()).toContain('play');
  });

  it('mentions the media title when given one', () => {
    const w = mount(TranscodeNotice, { props: { title: 'Big Buck Bunny' } });
    expect(w.text()).toContain('Big Buck Bunny');
  });

  it('falls back to a generic phrasing without a title', () => {
    const w = mount(TranscodeNotice);
    expect(w.text().toLowerCase()).toContain('this title');
  });

  it('emits back from the Go back button', async () => {
    const w = mount(TranscodeNotice, { props: { title: 'X' } });
    await w.find('.transcode__back').trigger('click');
    expect(w.emitted('back')).toHaveLength(1);
  });

  // phlix-ui-player-013: the failure notice used to offer Go back ONLY — once
  // the poll's transient tolerance was exhausted the viewer sat on a dead end
  // even though the job was often perfectly retryable. Retry rides the
  // EXISTING catalog key common.retry: zero new strings minted.
  it('offers a Retry button that emits retry (phlix-ui-player-013)', async () => {
    const w = mount(TranscodeNotice, { props: { title: 'X' } });
    const retry = w.find('.transcode__retry');
    expect(retry.exists()).toBe(true);
    // The label is the existing catalog string — NOT a new key.
    expect(retry.text()).toBe(DEFAULT_MESSAGES.common.retry);
    await retry.trigger('click');
    expect(w.emitted('retry')).toHaveLength(1);
    // Go back stays: Retry adds an action, it never removes the escape path.
    expect(w.find('.transcode__back').exists()).toBe(true);
    // The two buttons are independent: one click never fires both actions.
    expect(w.emitted('back')).toBeUndefined();
  });

  it('renders exactly the two announced actions as buttons', () => {
    const w = mount(TranscodeNotice);
    expect(w.findAll('button')).toHaveLength(2);
  });

  it('uses the alert icon (no emoji glyphs)', () => {
    const w = mount(TranscodeNotice);
    expect(w.find('.transcode__icon').exists()).toBe(true);
    expect(w.html()).not.toMatch(/[🎬▶❚🔊🔇⤢⤓←↑↓]/u);
  });

  // ── ui-player-021 (S-player-025) — a policy block is not a retryable failure ──
  // The host resolves the copy through `playbackBlockingMessage` and hands it in;
  // the card's job is to SHOW that copy instead of the generic body and to stop
  // offering the one action that cannot change the server's answer.
  describe('hard-block arm (ui-player-021)', () => {
    it('renders the blocking copy in place of the generic body', () => {
      const w = mount(TranscodeNotice, {
        props: { title: 'Dune', blockingMessage: ERROR_MESSAGES.en['access.scheduled'] },
      });
      expect(w.find('.transcode__body').text()).toBe(ERROR_MESSAGES.en['access.scheduled']);
      // The generic per-title body is GONE, not appended to it — a member reads
      // one sentence, and "try again later" under a schedule block is a lie.
      expect(w.find('.transcode__body').text()).not.toContain('Dune');
    });

    it('suppresses Retry on a hard block while Go back stays', () => {
      const w = mount(TranscodeNotice, {
        props: { blockingMessage: ERROR_MESSAGES.en['stream.limit_exceeded'] },
      });
      expect(w.find('.transcode__retry').exists()).toBe(false);
      expect(w.emitted('retry')).toBeUndefined();
      // The escape path is the whole point of a card you cannot act on.
      expect(w.find('.transcode__back').exists()).toBe(true);
      expect(w.findAll('button')).toHaveLength(1);
    });

    it('keeps the announced heading so no new string is minted', () => {
      const w = mount(TranscodeNotice, {
        props: { blockingMessage: ERROR_MESSAGES.en['access.scheduled'] },
      });
      expect(w.find('.transcode__heading').text()).toBe(DEFAULT_MESSAGES.player.transcodeHeading);
    });

    it('stays an assertive alert with the block copy', () => {
      const w = mount(TranscodeNotice, {
        props: { blockingMessage: ERROR_MESSAGES.en['access.scheduled'] },
      });
      expect(w.find('[role="alert"]').exists()).toBe(true);
    });

    it('an ABSENT blockingMessage is the old transient arm: generic body + Retry', () => {
      const w = mount(TranscodeNotice, { props: { title: 'Dune' } });
      expect(w.find('.transcode__retry').exists()).toBe(true);
      expect(w.find('.transcode__body').text()).toContain('Dune');
    });

    it('a null blockingMessage degrades to the transient arm, not an empty card', () => {
      // The host's classifier returns null for every 403/429 whose body carries
      // no registered code — the majority of refusals. Those must keep Retry.
      const w = mount(TranscodeNotice, { props: { title: 'Dune', blockingMessage: null } });
      expect(w.find('.transcode__retry').exists()).toBe(true);
      expect(w.find('.transcode__body').text()).toContain('Dune');
    });

    it('an empty-string blockingMessage is not treated as a block', () => {
      // A falsy-but-present value must not render a body of nothing and hide the
      // only actionable button on the card.
      const w = mount(TranscodeNotice, { props: { title: 'Dune', blockingMessage: '' } });
      expect(w.find('.transcode__retry').exists()).toBe(true);
      expect(w.find('.transcode__body').text()).toContain('Dune');
    });

    it('the block copy is rendered verbatim, not re-interpolated', () => {
      // Guards against wiring the raw server `error` TEXT through the titled
      // template: the catalog sentence is the whole body.
      const w = mount(TranscodeNotice, {
        props: { title: 'Dune', blockingMessage: 'Scheduled copy.' },
      });
      expect(w.find('.transcode__body').text()).toBe('Scheduled copy.');
    });
  });
});
