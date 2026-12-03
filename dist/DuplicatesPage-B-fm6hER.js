import { L as e, t } from "./client-CeOWigCl.js";
import { t as n } from "./libraries-9v0loe9q.js";
import { t as r } from "./useToastStore-C4gUSEOn.js";
import { c as i, f as a } from "./messages-DJWXoUr6.js";
import { r as o } from "./wireErrors-D3U4fL0a.js";
import { t as s } from "./useSequencedFetch-0ec7MUMi.js";
import { t as c } from "./Badge-Ig175Oq8.js";
import { t as ee } from "./PageHint-C5JRxIfZ.js";
import { t as l } from "./helpLinks-Bdocw1Yg.js";
import { t as u } from "./Button-BL2R8l_1.js";
import { t as te } from "./Select-BGUgQWBn.js";
import { t as d } from "./Skeleton-DZ88oZf2.js";
import { t as f } from "./EmptyState-Bb6NljWZ.js";
import { Fragment as p, computed as m, createBlock as h, createElementBlock as g, createElementVNode as _, createTextVNode as v, createVNode as y, defineComponent as b, inject as x, onMounted as S, openBlock as C, ref as w, renderList as T, toDisplayString as E, unref as D, withCtx as O } from "vue";
// src/api/admin/duplicates.ts
var ne = class {
	constructor(t) {
		e(this, "client", void 0), this.client = t;
	}
	async listDuplicates(e) {
		let { groups: t } = await this.client.get(`/api/v1/admin/libraries/${encodeURIComponent(e)}/duplicates`);
		return Array.isArray(t) ? t : [];
	}
	mergeDuplicates(e, t) {
		return this.client.post("/api/v1/admin/media/merge", {
			primary_id: e,
			duplicate_ids: t
		});
	}
}, re = {
	class: "admin-duplicates",
	"aria-labelledby": "duplicates-heading"
}, ie = {
	key: 0,
	class: "admin-duplicates__skel"
}, ae = { class: "admin-duplicates__picker" }, oe = {
	key: 0,
	class: "admin-duplicates__skel"
}, se = {
	key: 3,
	class: "admin-duplicates__groups"
}, ce = ["data-testid"], le = { class: "admin-duplicates__group-head" }, ue = { class: "admin-duplicates__group-key" }, k = { class: "admin-duplicates__canonical" }, de = {
	class: "admin-duplicates__members",
	"aria-label": "Group members"
}, fe = { class: "admin-duplicates__member admin-duplicates__member--primary" }, pe = { class: "admin-duplicates__member-mark" }, A = { class: "admin-duplicates__member-name" }, j = { class: "admin-duplicates__member-count" }, M = { class: "admin-duplicates__member-check" }, N = [
	"checked",
	"aria-label",
	"data-testid",
	"onChange"
], P = { class: "admin-duplicates__member-name" }, F = { class: "admin-duplicates__member-count" }, I = /*#__PURE__*/ a(/* @__PURE__ */ b({
	__name: "DuplicatesPage",
	props: { client: {} },
	setup(e) {
		let a = e, b = x("apiBase", ""), I = x("phlixConfig", null), L = m(() => typeof b == "string" ? b : b?.value ?? ""), R = a.client ?? new t({ baseUrl: L.value }), z = new n(R), B = new ne(R), V = r(), H = w([]), U = w(!0), W = w(null), G = w(""), me = m(() => H.value.map((e) => ({
			value: e.id,
			label: e.name
		})));
		async function K() {
			U.value = !0, W.value = null;
			try {
				H.value = await z.list(), !G.value && H.value.length > 0 && (G.value = H.value[0].id, await $());
			} catch (e) {
				W.value = o(e, "Failed to load libraries.", I?.locale), V.error(W.value);
			} finally {
				U.value = !1;
			}
		}
		function he(e) {
			G.value = String(e), $();
		}
		let q = w([]), J = w(!1), Y = w(null), X = w({}), Z = w(null), ge = s();
		function Q(e) {
			return e.title || e.name || e.id;
		}
		function _e(e, t) {
			return X.value[e.canonical_key]?.has(t.id) ?? !1;
		}
		function ve(e, t, n) {
			let r = new Set(X.value[e.canonical_key] ?? []);
			n ? r.add(t.id) : r.delete(t.id), X.value = {
				...X.value,
				[e.canonical_key]: r
			};
		}
		function ye(e) {
			return X.value[e.canonical_key]?.size ?? 0;
		}
		function be(e) {
			let t = {};
			for (let n of e) t[n.canonical_key] = new Set(n.duplicates.map((e) => e.id));
			X.value = t;
		}
		async function $() {
			let e = G.value;
			e ? (J.value = !0, Y.value = null, await ge.run(() => B.listDuplicates(e), {
				apply: (e) => {
					q.value = e, be(e);
				},
				fail: (e) => {
					Y.value = o(e, "Failed to load duplicates.", I?.locale), V.error(Y.value);
				},
				settle: () => {
					J.value = !1;
				}
			})) : q.value = [];
		}
		async function xe(e) {
			let t = Array.from(X.value[e.canonical_key] ?? []);
			if (t.length === 0) V.error("Select at least one duplicate to merge.");
			else {
				Z.value = e.canonical_key;
				try {
					let { moved: n, deleted: r } = await B.mergeDuplicates(e.primary.id, t);
					V.success(`Merged ${i(t.length, "duplicate", "duplicates")}: ${n} moved, ${r} removed.`), await $();
				} catch (e) {
					V.error(o(e, "Failed to merge duplicates.", I?.locale));
				} finally {
					Z.value = null;
				}
			}
		}
		return S(K), (e, t) => (C(), g("section", re, [
			t[5] ||= _("header", { class: "admin-duplicates__head" }, [_("h1", {
				id: "duplicates-heading",
				class: "admin-duplicates__title"
			}, "Duplicates")], -1),
			y(ee, {
				links: D(l).duplicates.links,
				details: D(l).duplicates.details
			}, {
				default: O(() => [...t[0] ||= [
					v(" Finds titles that appear more than once (matched by a canonical key) so you can tidy them up. Pick a ", -1),
					_("strong", null, "library", -1),
					v(" to scope the search; each group keeps one entry marked ", -1),
					_("strong", null, "Keep", -1),
					v(" as the primary. Tick the duplicates you want to fold in, then ", -1),
					_("strong", null, "Merge selected", -1),
					v(" to combine them into that primary — the extras' data is merged in and their rows removed. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			t[6] ||= _("p", { class: "admin-duplicates__hint" }, [
				v(" When the same series or movie was scanned more than once, its copies show up here grouped by a shared key. Pick the copy to "),
				_("strong", null, "keep"),
				v(" (the primary, pre-selected) and check the duplicates to fold into it. "),
				_("strong", null, "Merge"),
				v(" re-parents the duplicates' episodes/seasons onto the primary and removes the empty leftovers. ")
			], -1),
			U.value ? (C(), g("div", ie, [y(d, {
				variant: "text",
				lines: 3
			})])) : W.value ? (C(), h(f, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load libraries",
				description: W.value
			}, {
				actions: O(() => [y(u, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: K
				}, {
					default: O(() => [...t[1] ||= [v("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : H.value.length === 0 ? (C(), h(f, {
				key: 2,
				icon: "film",
				title: "No libraries yet",
				description: "Add a library before scanning for duplicates."
			})) : (C(), g(p, { key: 3 }, [_("div", ae, [y(te, {
				"model-value": G.value,
				options: me.value,
				label: "Library",
				"onUpdate:modelValue": he
			}, null, 8, ["model-value", "options"])]), J.value ? (C(), g("div", oe, [y(d, {
				variant: "text",
				lines: 6
			})])) : Y.value ? (C(), h(f, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load duplicates",
				description: Y.value
			}, {
				actions: O(() => [y(u, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: $
				}, {
					default: O(() => [...t[2] ||= [v("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : q.value.length === 0 ? (C(), h(f, {
				key: 2,
				icon: "check",
				title: "No duplicates",
				description: "This library has no duplicate groups."
			})) : (C(), g("ul", se, [(C(!0), g(p, null, T(q.value, (e) => (C(), g("li", {
				key: e.canonical_key,
				class: "admin-duplicates__group",
				"data-testid": `group-${e.canonical_key}`
			}, [_("div", le, [_("div", ue, [y(c, { tone: "info" }, {
				default: O(() => [v(E(e.type), 1)]),
				_: 2
			}, 1024), _("code", k, E(e.canonical_key), 1)]), y(u, {
				variant: "solid",
				size: "sm",
				loading: Z.value === e.canonical_key,
				disabled: ye(e) === 0,
				"aria-label": `Merge duplicates of ${e.canonical_key}`,
				onClick: (t) => xe(e)
			}, {
				default: O(() => [...t[3] ||= [v(" Merge selected ", -1)]]),
				_: 1
			}, 8, [
				"loading",
				"disabled",
				"aria-label",
				"onClick"
			])]), _("ul", de, [_("li", fe, [
				_("span", pe, [y(c, { tone: "success" }, {
					default: O(() => [...t[4] ||= [v("Keep", -1)]]),
					_: 1
				})]),
				_("span", A, E(Q(e.primary)), 1),
				_("span", j, E(e.primary.descendant_count) + " children ", 1)
			]), (C(!0), g(p, null, T(e.duplicates, (t) => (C(), g("li", {
				key: t.id,
				class: "admin-duplicates__member"
			}, [_("label", M, [_("input", {
				type: "checkbox",
				checked: _e(e, t),
				"aria-label": `Merge ${Q(t)} into ${Q(e.primary)}`,
				"data-testid": `dup-${e.canonical_key}-${t.id}`,
				onChange: (n) => ve(e, t, n.target.checked)
			}, null, 40, N), _("span", P, E(Q(t)), 1)]), _("span", F, E(t.descendant_count) + " children", 1)]))), 128))])], 8, ce))), 128))]))], 64))
		]));
	}
}), [["__scopeId", "data-v-c8f7b8f3"]]);
export { I as default };

//# sourceMappingURL=DuplicatesPage-B-fm6hER.js.map