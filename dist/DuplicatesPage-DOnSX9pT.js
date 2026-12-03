import { L as e, t } from "./client-WlRfSKmL.js";
import { t as n } from "./libraries-CgZEo0-u.js";
import { t as r } from "./useToastStore-C4gUSEOn.js";
import { r as i } from "./wireErrors-IWJvig7q.js";
import { t as a } from "./useSequencedFetch-0ec7MUMi.js";
import { t as o } from "./Badge-Ig175Oq8.js";
import { t as ee } from "./PageHint-C5JRxIfZ.js";
import { t as s } from "./helpLinks-3xhEuW25.js";
import { t as c } from "./Button-BL2R8l_1.js";
import { t as l } from "./Select-BGUgQWBn.js";
import { t as u } from "./Skeleton-DZ88oZf2.js";
import { t as d } from "./EmptyState-Bb6NljWZ.js";
import { f } from "./messages-DJWXoUr6.js";
import { Fragment as p, computed as m, createBlock as h, createElementBlock as g, createElementVNode as _, createTextVNode as v, createVNode as y, defineComponent as b, inject as x, onMounted as S, openBlock as C, ref as w, renderList as T, toDisplayString as E, unref as D, withCtx as O } from "vue";
// src/api/admin/duplicates.ts
var te = class {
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
}, ne = {
	class: "admin-duplicates",
	"aria-labelledby": "duplicates-heading"
}, re = {
	key: 0,
	class: "admin-duplicates__skel"
}, ie = { class: "admin-duplicates__picker" }, ae = {
	key: 0,
	class: "admin-duplicates__skel"
}, oe = {
	key: 3,
	class: "admin-duplicates__groups"
}, se = ["data-testid"], ce = { class: "admin-duplicates__group-head" }, le = { class: "admin-duplicates__group-key" }, ue = { class: "admin-duplicates__canonical" }, de = {
	class: "admin-duplicates__members",
	"aria-label": "Group members"
}, fe = { class: "admin-duplicates__member admin-duplicates__member--primary" }, pe = { class: "admin-duplicates__member-mark" }, k = { class: "admin-duplicates__member-name" }, A = { class: "admin-duplicates__member-count" }, j = { class: "admin-duplicates__member-check" }, M = [
	"checked",
	"aria-label",
	"data-testid",
	"onChange"
], N = { class: "admin-duplicates__member-name" }, P = { class: "admin-duplicates__member-count" }, F = /*#__PURE__*/ f(/* @__PURE__ */ b({
	__name: "DuplicatesPage",
	props: { client: {} },
	setup(e) {
		let f = e, b = x("apiBase", ""), F = x("phlixConfig", null), I = m(() => typeof b == "string" ? b : b?.value ?? ""), L = f.client ?? new t({ baseUrl: I.value }), R = new n(L), z = new te(L), B = r(), V = w([]), H = w(!0), U = w(null), W = w(""), me = m(() => V.value.map((e) => ({
			value: e.id,
			label: e.name
		})));
		async function G() {
			H.value = !0, U.value = null;
			try {
				V.value = await R.list(), !W.value && V.value.length > 0 && (W.value = V.value[0].id, await $());
			} catch (e) {
				U.value = i(e, "Failed to load libraries.", F?.locale), B.error(U.value);
			} finally {
				H.value = !1;
			}
		}
		function he(e) {
			W.value = String(e), $();
		}
		let K = w([]), q = w(!1), J = w(null), Y = w({}), X = w(null), ge = a();
		function Z(e) {
			return e.title || e.name || e.id;
		}
		function _e(e, t) {
			return Y.value[e.canonical_key]?.has(t.id) ?? !1;
		}
		function Q(e, t, n) {
			let r = new Set(Y.value[e.canonical_key] ?? []);
			n ? r.add(t.id) : r.delete(t.id), Y.value = {
				...Y.value,
				[e.canonical_key]: r
			};
		}
		function ve(e) {
			return Y.value[e.canonical_key]?.size ?? 0;
		}
		function ye(e) {
			let t = {};
			for (let n of e) t[n.canonical_key] = new Set(n.duplicates.map((e) => e.id));
			Y.value = t;
		}
		async function $() {
			let e = W.value;
			e ? (q.value = !0, J.value = null, await ge.run(() => z.listDuplicates(e), {
				apply: (e) => {
					K.value = e, ye(e);
				},
				fail: (e) => {
					J.value = i(e, "Failed to load duplicates.", F?.locale), B.error(J.value);
				},
				settle: () => {
					q.value = !1;
				}
			})) : K.value = [];
		}
		async function be(e) {
			let t = Array.from(Y.value[e.canonical_key] ?? []);
			if (t.length === 0) B.error("Select at least one duplicate to merge.");
			else {
				X.value = e.canonical_key;
				try {
					let { moved: n, deleted: r } = await z.mergeDuplicates(e.primary.id, t);
					B.success(`Merged: ${n} moved, ${r} removed.`), await $();
				} catch (e) {
					B.error(i(e, "Failed to merge duplicates.", F?.locale));
				} finally {
					X.value = null;
				}
			}
		}
		return S(G), (e, t) => (C(), g("section", ne, [
			t[5] ||= _("header", { class: "admin-duplicates__head" }, [_("h1", {
				id: "duplicates-heading",
				class: "admin-duplicates__title"
			}, "Duplicates")], -1),
			y(ee, {
				links: D(s).duplicates.links,
				details: D(s).duplicates.details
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
			H.value ? (C(), g("div", re, [y(u, {
				variant: "text",
				lines: 3
			})])) : U.value ? (C(), h(d, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load libraries",
				description: U.value
			}, {
				actions: O(() => [y(c, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: G
				}, {
					default: O(() => [...t[1] ||= [v("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : V.value.length === 0 ? (C(), h(d, {
				key: 2,
				icon: "film",
				title: "No libraries yet",
				description: "Add a library before scanning for duplicates."
			})) : (C(), g(p, { key: 3 }, [_("div", ie, [y(l, {
				"model-value": W.value,
				options: me.value,
				label: "Library",
				"onUpdate:modelValue": he
			}, null, 8, ["model-value", "options"])]), q.value ? (C(), g("div", ae, [y(u, {
				variant: "text",
				lines: 6
			})])) : J.value ? (C(), h(d, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load duplicates",
				description: J.value
			}, {
				actions: O(() => [y(c, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: $
				}, {
					default: O(() => [...t[2] ||= [v("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : K.value.length === 0 ? (C(), h(d, {
				key: 2,
				icon: "check",
				title: "No duplicates",
				description: "This library has no duplicate groups."
			})) : (C(), g("ul", oe, [(C(!0), g(p, null, T(K.value, (e) => (C(), g("li", {
				key: e.canonical_key,
				class: "admin-duplicates__group",
				"data-testid": `group-${e.canonical_key}`
			}, [_("div", ce, [_("div", le, [y(o, { tone: "info" }, {
				default: O(() => [v(E(e.type), 1)]),
				_: 2
			}, 1024), _("code", ue, E(e.canonical_key), 1)]), y(c, {
				variant: "solid",
				size: "sm",
				loading: X.value === e.canonical_key,
				disabled: ve(e) === 0,
				"aria-label": `Merge duplicates of ${e.canonical_key}`,
				onClick: (t) => be(e)
			}, {
				default: O(() => [...t[3] ||= [v(" Merge selected ", -1)]]),
				_: 1
			}, 8, [
				"loading",
				"disabled",
				"aria-label",
				"onClick"
			])]), _("ul", de, [_("li", fe, [
				_("span", pe, [y(o, { tone: "success" }, {
					default: O(() => [...t[4] ||= [v("Keep", -1)]]),
					_: 1
				})]),
				_("span", k, E(Z(e.primary)), 1),
				_("span", A, E(e.primary.descendant_count) + " children ", 1)
			]), (C(!0), g(p, null, T(e.duplicates, (t) => (C(), g("li", {
				key: t.id,
				class: "admin-duplicates__member"
			}, [_("label", j, [_("input", {
				type: "checkbox",
				checked: _e(e, t),
				"aria-label": `Merge ${Z(t)} into ${Z(e.primary)}`,
				"data-testid": `dup-${e.canonical_key}-${t.id}`,
				onChange: (n) => Q(e, t, n.target.checked)
			}, null, 40, M), _("span", N, E(Z(t)), 1)]), _("span", P, E(t.descendant_count) + " children", 1)]))), 128))])], 8, se))), 128))]))], 64))
		]));
	}
}), [["__scopeId", "data-v-db4fbcf3"]]);
export { F as default };

//# sourceMappingURL=DuplicatesPage-DOnSX9pT.js.map