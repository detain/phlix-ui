/**
 * How often the open page re-reads the member roster
 * (phlix-ui__player::S-player-043, review ui-player-077).
 *
 * Module scope, not `<script setup>`, so the pin can import the SAME literal
 * the timer is armed with rather than re-typing 10 000 and passing against a
 * cadence nobody chose — the acceptance says "a bounded 10 s poll", and the
 * number has to be one testable value, not two.
 *
 * 10 s is the finding's own figure and it is deliberately slow: this is a
 * people-paced list (who is in the room, what may they do), not a playback
 * clock. The store's own position heartbeat is
 * `POSITION_REPORT_INTERVAL_MS` (`useSyncPlayStore.ts`), which is a different
 * cadence for a different job and is not reused here.
 */
export declare const ROSTER_POLL_MS = 10000;
declare const _default: typeof __VLS_export;
export default _default;
declare const __VLS_export: import("vue").DefineComponent<{}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<{}> & Readonly<{}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
