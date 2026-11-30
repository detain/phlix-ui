import { E as e, O as t, t as n } from "./client-Uq9jxPhg.js";
import { t as r } from "./libraries-Dl5knI0G.js";
import { t as i } from "./useToastStore-C4gUSEOn.js";
import { t as a } from "./useSequencedFetch-0ec7MUMi.js";
import { t as o } from "./Badge-D7vacFbh.js";
import { t as s } from "./PageHint-CbvgasGc.js";
import { t as c } from "./helpLinks-3xhEuW25.js";
import { t as l } from "./Button-BQPTR6UK.js";
import { t as ee } from "./Select-yiJF2MmE.js";
import { t as u } from "./Skeleton-GS8NHLEh.js";
import { t as d } from "./EmptyState-DjfWh3kt.js";
import { n as f } from "./Icon-55iG1rR7.js";
import { Fragment as p, computed as m, createBlock as h, createElementBlock as g, createElementVNode as _, createTextVNode as v, createVNode as y, defineComponent as b, inject as x, onMounted as S, openBlock as C, ref as w, renderList as T, toDisplayString as E, unref as D, withCtx as O } from "vue";
// src/api/admin/duplicates.ts
var te = class {
	constructor(e) {
		t(this, "client", void 0), this.client = e;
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
}, se = ["data-testid"], ce = { class: "admin-duplicates__group-head" }, le = { class: "admin-duplicates__group-key" }, ue = { class: "admin-duplicates__canonical" }, k = {
	class: "admin-duplicates__members",
	"aria-label": "Group members"
}, de = { class: "admin-duplicates__member admin-duplicates__member--primary" }, A = { class: "admin-duplicates__member-mark" }, j = { class: "admin-duplicates__member-name" }, M = { class: "admin-duplicates__member-count" }, N = { class: "admin-duplicates__member-check" }, P = [
	"checked",
	"aria-label",
	"data-testid",
	"onChange"
], F = { class: "admin-duplicates__member-name" }, I = { class: "admin-duplicates__member-count" }, L = /*#__PURE__*/ f(/* @__PURE__ */ b({
	__name: "DuplicatesPage",
	props: { client: {} },
	setup(t) {
		let f = t, b = x("apiBase", ""), L = m(() => typeof b == "string" ? b : b?.value ?? ""), R = f.client ?? new n({ baseUrl: L.value }), z = new r(R), B = new te(R), V = i(), H = w([]), U = w(!0), W = w(null), G = w(""), fe = m(() => H.value.map((e) => ({
			value: e.id,
			label: e.name
		})));
		async function K() {
			U.value = !0, W.value = null;
			try {
				H.value = await z.list(), !G.value && H.value.length > 0 && (G.value = H.value[0].id, await $());
			} catch (t) {
				W.value = e(t, "Failed to load libraries."), V.error(W.value);
			} finally {
				U.value = !1;
			}
		}
		function pe(e) {
			G.value = String(e), $();
		}
		let q = w([]), J = w(!1), Y = w(null), X = w({}), Z = w(null), me = a();
		function Q(e) {
			return e.title || e.name || e.id;
		}
		function he(e, t) {
			return X.value[e.canonical_key]?.has(t.id) ?? !1;
		}
		function ge(e, t, n) {
			let r = new Set(X.value[e.canonical_key] ?? []);
			n ? r.add(t.id) : r.delete(t.id), X.value = {
				...X.value,
				[e.canonical_key]: r
			};
		}
		function _e(e) {
			return X.value[e.canonical_key]?.size ?? 0;
		}
		function ve(e) {
			let t = {};
			for (let n of e) t[n.canonical_key] = new Set(n.duplicates.map((e) => e.id));
			X.value = t;
		}
		async function $() {
			let t = G.value;
			t ? (J.value = !0, Y.value = null, await me.run(() => B.listDuplicates(t), {
				apply: (e) => {
					q.value = e, ve(e);
				},
				fail: (t) => {
					Y.value = e(t, "Failed to load duplicates."), V.error(Y.value);
				},
				settle: () => {
					J.value = !1;
				}
			})) : q.value = [];
		}
		async function ye(t) {
			let n = Array.from(X.value[t.canonical_key] ?? []);
			if (n.length === 0) V.error("Select at least one duplicate to merge.");
			else {
				Z.value = t.canonical_key;
				try {
					let { moved: e, deleted: r } = await B.mergeDuplicates(t.primary.id, n);
					V.success(`Merged: ${e} moved, ${r} removed.`), await $();
				} catch (t) {
					V.error(e(t, "Failed to merge duplicates."));
				} finally {
					Z.value = null;
				}
			}
		}
		return S(K), (e, t) => (C(), g("section", ne, [
			t[5] ||= _("header", { class: "admin-duplicates__head" }, [_("h1", {
				id: "duplicates-heading",
				class: "admin-duplicates__title"
			}, "Duplicates")], -1),
			y(s, {
				links: D(c).duplicates.links,
				details: D(c).duplicates.details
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
			U.value ? (C(), g("div", re, [y(u, {
				variant: "text",
				lines: 3
			})])) : W.value ? (C(), h(d, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load libraries",
				description: W.value
			}, {
				actions: O(() => [y(l, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: K
				}, {
					default: O(() => [...t[1] ||= [v("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : H.value.length === 0 ? (C(), h(d, {
				key: 2,
				icon: "film",
				title: "No libraries yet",
				description: "Add a library before scanning for duplicates."
			})) : (C(), g(p, { key: 3 }, [_("div", ie, [y(ee, {
				"model-value": G.value,
				options: fe.value,
				label: "Library",
				"onUpdate:modelValue": pe
			}, null, 8, ["model-value", "options"])]), J.value ? (C(), g("div", ae, [y(u, {
				variant: "text",
				lines: 6
			})])) : Y.value ? (C(), h(d, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load duplicates",
				description: Y.value
			}, {
				actions: O(() => [y(l, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: $
				}, {
					default: O(() => [...t[2] ||= [v("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : q.value.length === 0 ? (C(), h(d, {
				key: 2,
				icon: "check",
				title: "No duplicates",
				description: "This library has no duplicate groups."
			})) : (C(), g("ul", oe, [(C(!0), g(p, null, T(q.value, (e) => (C(), g("li", {
				key: e.canonical_key,
				class: "admin-duplicates__group",
				"data-testid": `group-${e.canonical_key}`
			}, [_("div", ce, [_("div", le, [y(o, { tone: "info" }, {
				default: O(() => [v(E(e.type), 1)]),
				_: 2
			}, 1024), _("code", ue, E(e.canonical_key), 1)]), y(l, {
				variant: "solid",
				size: "sm",
				loading: Z.value === e.canonical_key,
				disabled: _e(e) === 0,
				"aria-label": `Merge duplicates of ${e.canonical_key}`,
				onClick: (t) => ye(e)
			}, {
				default: O(() => [...t[3] ||= [v(" Merge selected ", -1)]]),
				_: 1
			}, 8, [
				"loading",
				"disabled",
				"aria-label",
				"onClick"
			])]), _("ul", k, [_("li", de, [
				_("span", A, [y(o, { tone: "success" }, {
					default: O(() => [...t[4] ||= [v("Keep", -1)]]),
					_: 1
				})]),
				_("span", j, E(Q(e.primary)), 1),
				_("span", M, E(e.primary.descendant_count) + " children ", 1)
			]), (C(!0), g(p, null, T(e.duplicates, (t) => (C(), g("li", {
				key: t.id,
				class: "admin-duplicates__member"
			}, [_("label", N, [_("input", {
				type: "checkbox",
				checked: he(e, t),
				"aria-label": `Merge ${Q(t)} into ${Q(e.primary)}`,
				"data-testid": `dup-${e.canonical_key}-${t.id}`,
				onChange: (n) => ge(e, t, n.target.checked)
			}, null, 40, P), _("span", F, E(Q(t)), 1)]), _("span", I, E(t.descendant_count) + " children", 1)]))), 128))])], 8, se))), 128))]))], 64))
		]));
	}
}), [["__scopeId", "data-v-1014b3e8"]]);
export { L as default };

//# sourceMappingURL=DuplicatesPage-EB6EBpGx.js.map