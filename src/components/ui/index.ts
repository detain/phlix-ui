/**
 * Primitive component barrel — the token-driven, a11y, theme-aware UI exports (R0.4).
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

// @phlix/ui — primitive component layer (R0.4). Token-driven, a11y, theme-aware.
export { default as Button } from './Button.vue';
export { default as IconButton } from './IconButton.vue';
export { default as Badge } from './Badge.vue';
export { default as Slider } from './Slider.vue';
export { default as Switch } from './Switch.vue';
export { default as Chip } from './Chip.vue';
export { default as Select } from './Select.vue';
export { default as Combobox } from './Combobox.vue';
export type { SelectOption, SelectOptionInput, SelectionModel, SelectionValue } from './listbox';
// ui-design-034 (S-design-026) — the family's prop contract, published so a
// consumer can annotate a wrapper/helper against the SAME set instead of a bare
// `string` that widens the narrowed `type` prop back to nothing at the call site.
export type { FormFieldProps, InputType } from './formField';
export { default as Modal } from './Modal.vue';
export { default as ConfirmDialog } from './ConfirmDialog.vue';
export { default as Sheet } from './Sheet.vue';
export { default as Tooltip } from './Tooltip.vue';
export { useFocusTrap, OVERLAY_CLOSE_ATTR, resolveOverlayLanding } from './useFocusTrap';
export type { InitialFocusTarget } from './useFocusTrap';
export { default as ToastHost } from './ToastHost.vue';
export { default as Skeleton } from './Skeleton.vue';
export { default as Spinner } from './Spinner.vue';
export { default as EmptyState } from './EmptyState.vue';
export { default as PageHint } from './PageHint.vue';
export { default as Tabs } from './Tabs.vue';
export type { TabItem } from './Tabs.vue';
export { default as Kbd } from './Kbd.vue';
export { default as Reveal } from './Reveal.vue';
export { default as PageTransition } from './PageTransition.vue';
export { default as Menu } from './Menu.vue';
export type { MenuItem } from './Menu.vue';
export { default as HelpText } from './HelpText.vue';
export type { HelpLink } from './HelpText.vue';
export { default as HelpPopover } from './HelpPopover.vue';
/**
 * @deprecated ui-once-013 (S-once-014) — RATIFIED PUBLIC, DO NOT ADOPT.
 * `Input` is internal composition of the built-in pages that reached the
 * package root by accident of `export * from './components/ui'`
 * (src/index.ts), never by design. Dropping the re-export would reverse
 * published behavior under the v1 semver promise, so the owner call (n22,
 * 2026-12-27 — build-out preference) keeps it shipping with its signature
 * intact and marks the root surface deprecated: the mechanism the README
 * release-policy note on deprecated surface defines. Removal routes through
 * a new MAJOR. In-repo pages import `Input.vue` directly and are unaffected.
 */
export { default as Input } from './Input.vue';
/**
 * @deprecated ui-once-013 (S-once-014) — same posture as `Input` above:
 * accidental root surface, ratified public, not for adoption; removal is a
 * MAJOR event.
 */
export { default as Card } from './Card.vue';
