import { Fragment as e, computed as t, createBlock as n, createElementBlock as r, createElementVNode as i, createTextVNode as a, createVNode as o, defineComponent as s, inject as c, onMounted as ee, openBlock as l, ref as u, renderList as d, toDisplayString as f, unref as p, withCtx as m } from "vue";
import { L as h, t as g } from "./client-CLFnaJ8r.js";
import { t as _ } from "./libraries-BxbcRO0w.js";
import { t as te } from "./useToastStore-C-q9iRWV.js";
import { c as ne, f as v } from "./messages-DWWyXumD.js";
import { r as y } from "./wireErrors-CSnvt3ac.js";
import { t as re } from "./useSequencedFetch-CL2OpUsD.js";
import { t as b } from "./Badge-BYhCQhTs.js";
import { t as ie } from "./PageHint-BeBbZDK6.js";
import { t as x } from "./helpLinks-CN9XVFOD.js";
import { t as S } from "./Button-CT9-m_Qs.js";
import { t as ae } from "./Select-CiAMMC8t.js";
import { t as C } from "./Skeleton-qPrcvaO_.js";
import { t as w } from "./EmptyState-CRaoFq3q.js";
// src/api/admin/duplicates.ts
var oe = class {
	constructor(e) {
		h(this, "client", void 0), this.client = e;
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
}, T = {
	class: "admin-duplicates",
	"aria-labelledby": "duplicates-heading"
}, se = {
	key: 0,
	class: "admin-duplicates__skel"
}, E = { class: "admin-duplicates__picker" }, D = {
	key: 0,
	class: "admin-duplicates__skel"
}, ce = {
	key: 3,
	class: "admin-duplicates__groups"
}, le = ["data-testid"], ue = { class: "admin-duplicates__group-head" }, de = { class: "admin-duplicates__group-key" }, et = { class: "admin-duplicates__canonical" }, tt = {
	class: "admin-duplicates__members",
	"aria-label": "Group members"
}, nt = { class: "admin-duplicates__member admin-duplicates__member--primary" }, O = { class: "admin-duplicates__member-mark" }, k = { class: "admin-duplicates__member-name" }, A = { class: "admin-duplicates__member-count" }, j = { class: "admin-duplicates__member-check" }, M = [
	"checked",
	"aria-label",
	"data-testid",
	"onChange"
], N = { class: "admin-duplicates__member-name" }, P = { class: "admin-duplicates__member-count" }, F = "Couldn’t load libraries", I = "Couldn’t load duplicates", L = /*#__PURE__*/ v(/* @__PURE__ */ s({
	__name: "DuplicatesPage",
	props: { client: {} },
	setup(s) {
		let h = s, v = c("apiBase", ""), L = c("phlixConfig", null), R = t(() => typeof v == "string" ? v : v?.value ?? ""), z = h.client ?? new g({ baseUrl: R.value }), rt = new _(z), B = new oe(z), V = te(), H = u([]), U = u(!0), W = u(null), G = u(""), it = t(() => H.value.map((e) => ({
			value: e.id,
			label: e.name
		})));
		async function K() {
			U.value = !0, W.value = null;
			try {
				H.value = await rt.list(), !G.value && H.value.length > 0 && (G.value = H.value[0].id, await $());
			} catch (e) {
				W.value = y(e, F, L?.locale), V.error(W.value);
			} finally {
				U.value = !1;
			}
		}
		function at(e) {
			G.value = String(e), $();
		}
		let q = u([]), J = u(!1), Y = u(null), X = u({}), Z = u(null), ot = re();
		function Q(e) {
			return e.title || e.name || e.id;
		}
		function st(e) {
			let t = {};
			for (let n of e) t[n.canonical_key] = new Set(n.duplicates.map((e) => e.id));
			X.value = t;
		}
		async function $() {
			let e = G.value;
			e ? (J.value = !0, Y.value = null, await ot.run(() => B.listDuplicates(e), {
				apply: (e) => {
					q.value = e, st(e);
				},
				fail: (e) => {
					Y.value = y(e, I, L?.locale), V.error(Y.value);
				},
				settle: () => {
					J.value = !1;
				}
			})) : q.value = [];
		}
		async function ct(e) {
			let t = Array.from(X.value[e.canonical_key] ?? []);
			if (t.length === 0) V.error("Select at least one duplicate to merge.");
			else {
				Z.value = e.canonical_key;
				try {
					let { moved: n, deleted: r } = await B.mergeDuplicates(e.primary.id, t);
					V.success(`Merged ${ne(t.length, "duplicate", "duplicates")}: ${n} moved, ${r} removed.`), await $();
				} catch (e) {
					V.error(y(e, "Couldn’t merge duplicates.", L?.locale));
				} finally {
					Z.value = null;
				}
			}
		}
		return ee(K), (t, s) => (l(), r("section", T, [
			s[5] ||= i("header", { class: "admin-duplicates__head" }, [i("h1", {
				id: "duplicates-heading",
				class: "admin-duplicates__title"
			}, "Duplicates")], -1),
			o(ie, {
				links: p(x).duplicates.links,
				details: p(x).duplicates.details
			}, {
				default: m(() => [...s[0] ||= [
					a(" Finds titles that appear more than once (matched by a canonical key) so you can tidy them up. Pick a ", -1),
					i("strong", null, "library", -1),
					a(" to scope the search; each group keeps one entry marked ", -1),
					i("strong", null, "Keep", -1),
					a(" as the primary. Tick the duplicates you want to fold in, then ", -1),
					i("strong", null, "Merge selected", -1),
					a(" to combine them into that primary — the extras' data is merged in and their rows removed. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			s[6] ||= i("p", { class: "admin-duplicates__hint" }, [
				a(" When the same series or movie was scanned more than once, its copies show up here grouped by a shared key. Pick the copy to "),
				i("strong", null, "keep"),
				a(" (the primary, pre-selected) and check the duplicates to fold into it. "),
				i("strong", null, "Merge"),
				a(" re-parents the duplicates' episodes/seasons onto the primary and removes the empty leftovers. ")
			], -1),
			U.value ? (l(), r("div", se, [o(C, {
				variant: "text",
				lines: 3
			})])) : W.value ? (l(), n(w, {
				key: 1,
				icon: "alert",
				title: F,
				description: W.value && W.value !== F ? W.value : void 0,
				role: "alert"
			}, {
				actions: m(() => [o(S, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: K
				}, {
					default: m(() => [...s[1] ||= [a("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : H.value.length === 0 ? (l(), n(w, {
				key: 2,
				icon: "film",
				title: "No libraries yet",
				description: "Add a library before scanning for duplicates."
			})) : (l(), r(e, { key: 3 }, [i("div", E, [o(ae, {
				"model-value": G.value,
				options: it.value,
				label: "Library",
				"onUpdate:modelValue": at
			}, null, 8, ["model-value", "options"])]), J.value ? (l(), r("div", D, [o(C, {
				variant: "text",
				lines: 6
			})])) : Y.value ? (l(), n(w, {
				key: 1,
				icon: "alert",
				title: I,
				description: Y.value && Y.value !== I ? Y.value : void 0,
				role: "alert"
			}, {
				actions: m(() => [o(S, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: $
				}, {
					default: m(() => [...s[2] ||= [a("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : q.value.length === 0 ? (l(), n(w, {
				key: 2,
				icon: "check",
				title: "No duplicates",
				description: "This library has no duplicate groups."
			})) : (l(), r("ul", ce, [(l(!0), r(e, null, d(q.value, (t) => (l(), r("li", {
				key: t.canonical_key,
				class: "admin-duplicates__group",
				"data-testid": `group-${t.canonical_key}`
			}, [i("div", ue, [i("div", de, [o(b, { tone: "info" }, {
				default: m(() => [a(f(t.type), 1)]),
				_: 2
			}, 1024), i("code", et, f(t.canonical_key), 1)]), o(S, {
				variant: "solid",
				size: "sm",
				loading: Z.value === t.canonical_key,
				disabled: function(e) {
					return X.value[e.canonical_key]?.size ?? 0;
				}(t) === 0,
				"aria-label": `Merge duplicates of ${t.canonical_key}`,
				onClick: (e) => ct(t)
			}, {
				default: m(() => [...s[3] ||= [a(" Merge selected ", -1)]]),
				_: 1
			}, 8, [
				"loading",
				"disabled",
				"aria-label",
				"onClick"
			])]), i("ul", tt, [i("li", nt, [
				i("span", O, [o(b, { tone: "success" }, {
					default: m(() => [...s[4] ||= [a("Keep", -1)]]),
					_: 1
				})]),
				i("span", k, f(Q(t.primary)), 1),
				i("span", A, f(t.primary.descendant_count) + " children ", 1)
			]), (l(!0), r(e, null, d(t.duplicates, (e) => (l(), r("li", {
				key: e.id,
				class: "admin-duplicates__member"
			}, [i("label", j, [i("input", {
				type: "checkbox",
				checked: function(e, t) {
					return X.value[e.canonical_key]?.has(t.id) ?? !1;
				}(t, e),
				"aria-label": `Merge ${Q(e)} into ${Q(t.primary)}`,
				"data-testid": `dup-${t.canonical_key}-${e.id}`,
				onChange: (n) => function(e, t, n) {
					let r = new Set(X.value[e.canonical_key] ?? []);
					n ? r.add(t.id) : r.delete(t.id), X.value = {
						...X.value,
						[e.canonical_key]: r
					};
				}(t, e, n.target.checked)
			}, null, 40, M), i("span", N, f(Q(e)), 1)]), i("span", P, f(e.descendant_count) + " children", 1)]))), 128))])], 8, le))), 128))]))], 64))
		]));
	}
}), [["__scopeId", "data-v-aa3da3ba"]]);
export { L as default };

//# sourceMappingURL=DuplicatesPage-BNi1wGKA.js.map