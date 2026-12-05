import { L as e, t } from "./client-BgW9vvQv.js";
import { t as n } from "./libraries-Bd_2ZfQT.js";
import { t as r } from "./useToastStore-C4gUSEOn.js";
import { c as i, f as a } from "./messages-CJrHtZON.js";
import { r as o } from "./wireErrors-DOtiuZUq.js";
import { t as s } from "./useSequencedFetch-0ec7MUMi.js";
import { t as c } from "./Badge-WI8cqfTf.js";
import { t as ee } from "./PageHint-DW6JDPyw.js";
import { t as l } from "./helpLinks-BiOTyPos.js";
import { t as u } from "./Button-vXcAhJq4.js";
import { t as d } from "./Select-CHGtoOdq.js";
import { t as f } from "./Skeleton-hadcC6aV.js";
import { t as p } from "./EmptyState-BkTKUlNZ.js";
import { Fragment as m, computed as h, createBlock as g, createElementBlock as _, createElementVNode as v, createTextVNode as y, createVNode as b, defineComponent as x, inject as S, onMounted as C, openBlock as w, ref as T, renderList as E, toDisplayString as D, unref as O, withCtx as k } from "vue";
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
}, se = ["data-testid"], ce = { class: "admin-duplicates__group-head" }, le = { class: "admin-duplicates__group-key" }, A = { class: "admin-duplicates__canonical" }, ue = {
	class: "admin-duplicates__members",
	"aria-label": "Group members"
}, de = { class: "admin-duplicates__member admin-duplicates__member--primary" }, fe = { class: "admin-duplicates__member-mark" }, pe = { class: "admin-duplicates__member-name" }, me = { class: "admin-duplicates__member-count" }, j = { class: "admin-duplicates__member-check" }, M = [
	"checked",
	"aria-label",
	"data-testid",
	"onChange"
], N = { class: "admin-duplicates__member-name" }, P = { class: "admin-duplicates__member-count" }, F = "Couldn’t load libraries", I = "Couldn’t load duplicates", L = /*#__PURE__*/ a(/* @__PURE__ */ x({
	__name: "DuplicatesPage",
	props: { client: {} },
	setup(e) {
		let a = e, x = S("apiBase", ""), L = S("phlixConfig", null), R = h(() => typeof x == "string" ? x : x?.value ?? ""), z = a.client ?? new t({ baseUrl: R.value }), he = new n(z), B = new te(z), V = r(), H = T([]), U = T(!0), W = T(null), G = T(""), ge = h(() => H.value.map((e) => ({
			value: e.id,
			label: e.name
		})));
		async function K() {
			U.value = !0, W.value = null;
			try {
				H.value = await he.list(), !G.value && H.value.length > 0 && (G.value = H.value[0].id, await $());
			} catch (e) {
				W.value = o(e, F, L?.locale), V.error(W.value);
			} finally {
				U.value = !1;
			}
		}
		function _e(e) {
			G.value = String(e), $();
		}
		let q = T([]), J = T(!1), Y = T(null), X = T({}), Z = T(null), ve = s();
		function Q(e) {
			return e.title || e.name || e.id;
		}
		function ye(e, t) {
			return X.value[e.canonical_key]?.has(t.id) ?? !1;
		}
		function be(e, t, n) {
			let r = new Set(X.value[e.canonical_key] ?? []);
			n ? r.add(t.id) : r.delete(t.id), X.value = {
				...X.value,
				[e.canonical_key]: r
			};
		}
		function xe(e) {
			return X.value[e.canonical_key]?.size ?? 0;
		}
		function Se(e) {
			let t = {};
			for (let n of e) t[n.canonical_key] = new Set(n.duplicates.map((e) => e.id));
			X.value = t;
		}
		async function $() {
			let e = G.value;
			e ? (J.value = !0, Y.value = null, await ve.run(() => B.listDuplicates(e), {
				apply: (e) => {
					q.value = e, Se(e);
				},
				fail: (e) => {
					Y.value = o(e, I, L?.locale), V.error(Y.value);
				},
				settle: () => {
					J.value = !1;
				}
			})) : q.value = [];
		}
		async function Ce(e) {
			let t = Array.from(X.value[e.canonical_key] ?? []);
			if (t.length === 0) V.error("Select at least one duplicate to merge.");
			else {
				Z.value = e.canonical_key;
				try {
					let { moved: n, deleted: r } = await B.mergeDuplicates(e.primary.id, t);
					V.success(`Merged ${i(t.length, "duplicate", "duplicates")}: ${n} moved, ${r} removed.`), await $();
				} catch (e) {
					V.error(o(e, "Couldn’t merge duplicates.", L?.locale));
				} finally {
					Z.value = null;
				}
			}
		}
		return C(K), (e, t) => (w(), _("section", ne, [
			t[5] ||= v("header", { class: "admin-duplicates__head" }, [v("h1", {
				id: "duplicates-heading",
				class: "admin-duplicates__title"
			}, "Duplicates")], -1),
			b(ee, {
				links: O(l).duplicates.links,
				details: O(l).duplicates.details
			}, {
				default: k(() => [...t[0] ||= [
					y(" Finds titles that appear more than once (matched by a canonical key) so you can tidy them up. Pick a ", -1),
					v("strong", null, "library", -1),
					y(" to scope the search; each group keeps one entry marked ", -1),
					v("strong", null, "Keep", -1),
					y(" as the primary. Tick the duplicates you want to fold in, then ", -1),
					v("strong", null, "Merge selected", -1),
					y(" to combine them into that primary — the extras' data is merged in and their rows removed. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			t[6] ||= v("p", { class: "admin-duplicates__hint" }, [
				y(" When the same series or movie was scanned more than once, its copies show up here grouped by a shared key. Pick the copy to "),
				v("strong", null, "keep"),
				y(" (the primary, pre-selected) and check the duplicates to fold into it. "),
				v("strong", null, "Merge"),
				y(" re-parents the duplicates' episodes/seasons onto the primary and removes the empty leftovers. ")
			], -1),
			U.value ? (w(), _("div", re, [b(f, {
				variant: "text",
				lines: 3
			})])) : W.value ? (w(), g(p, {
				key: 1,
				icon: "alert",
				title: F,
				description: W.value && W.value !== F ? W.value : void 0
			}, {
				actions: k(() => [b(u, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: K
				}, {
					default: k(() => [...t[1] ||= [y("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : H.value.length === 0 ? (w(), g(p, {
				key: 2,
				icon: "film",
				title: "No libraries yet",
				description: "Add a library before scanning for duplicates."
			})) : (w(), _(m, { key: 3 }, [v("div", ie, [b(d, {
				"model-value": G.value,
				options: ge.value,
				label: "Library",
				"onUpdate:modelValue": _e
			}, null, 8, ["model-value", "options"])]), J.value ? (w(), _("div", ae, [b(f, {
				variant: "text",
				lines: 6
			})])) : Y.value ? (w(), g(p, {
				key: 1,
				icon: "alert",
				title: I,
				description: Y.value && Y.value !== I ? Y.value : void 0
			}, {
				actions: k(() => [b(u, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: $
				}, {
					default: k(() => [...t[2] ||= [y("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : q.value.length === 0 ? (w(), g(p, {
				key: 2,
				icon: "check",
				title: "No duplicates",
				description: "This library has no duplicate groups."
			})) : (w(), _("ul", oe, [(w(!0), _(m, null, E(q.value, (e) => (w(), _("li", {
				key: e.canonical_key,
				class: "admin-duplicates__group",
				"data-testid": `group-${e.canonical_key}`
			}, [v("div", ce, [v("div", le, [b(c, { tone: "info" }, {
				default: k(() => [y(D(e.type), 1)]),
				_: 2
			}, 1024), v("code", A, D(e.canonical_key), 1)]), b(u, {
				variant: "solid",
				size: "sm",
				loading: Z.value === e.canonical_key,
				disabled: xe(e) === 0,
				"aria-label": `Merge duplicates of ${e.canonical_key}`,
				onClick: (t) => Ce(e)
			}, {
				default: k(() => [...t[3] ||= [y(" Merge selected ", -1)]]),
				_: 1
			}, 8, [
				"loading",
				"disabled",
				"aria-label",
				"onClick"
			])]), v("ul", ue, [v("li", de, [
				v("span", fe, [b(c, { tone: "success" }, {
					default: k(() => [...t[4] ||= [y("Keep", -1)]]),
					_: 1
				})]),
				v("span", pe, D(Q(e.primary)), 1),
				v("span", me, D(e.primary.descendant_count) + " children ", 1)
			]), (w(!0), _(m, null, E(e.duplicates, (t) => (w(), _("li", {
				key: t.id,
				class: "admin-duplicates__member"
			}, [v("label", j, [v("input", {
				type: "checkbox",
				checked: ye(e, t),
				"aria-label": `Merge ${Q(t)} into ${Q(e.primary)}`,
				"data-testid": `dup-${e.canonical_key}-${t.id}`,
				onChange: (n) => be(e, t, n.target.checked)
			}, null, 40, M), v("span", N, D(Q(t)), 1)]), v("span", P, D(t.descendant_count) + " children", 1)]))), 128))])], 8, se))), 128))]))], 64))
		]));
	}
}), [["__scopeId", "data-v-e10917ac"]]);
export { L as default };

//# sourceMappingURL=DuplicatesPage-BPXuCdIT.js.map