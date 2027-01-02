import { Fragment as e, computed as t, createBlock as n, createElementBlock as r, createElementVNode as i, createTextVNode as a, createVNode as o, defineComponent as s, inject as c, onMounted as ee, openBlock as l, ref as u, renderList as d, toDisplayString as f, unref as p, withCtx as m } from "vue";
import { R as h, t as g } from "./client-zzAxaS7L.js";
import { t as te } from "./libraries-DuE_eCcb.js";
import { t as ne } from "./useToastStore-C-q9iRWV.js";
import { c as _ } from "./messages-BSikB7pl.js";
import { r as v } from "./wireErrors-B2uk8Cbg.js";
import { t as y } from "./useSequencedFetch-CL2OpUsD.js";
import { t as b } from "./Badge-CU4oiu5A.js";
import { t as x } from "./PageHint-CisNonli.js";
import { t as S } from "./helpLinks-CN9XVFOD.js";
import { t as C } from "./Button-CvISsL1K.js";
import { t as re } from "./Select-BmxOiF7M.js";
import { t as w } from "./Skeleton-BYvmo4Wh.js";
import { t as T } from "./EmptyState-C0b6xKuh.js";
import { t as ie } from "./ConfirmDialog-S-Mx-ZKj.js";
import { t as E } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/api/admin/duplicates.ts
var ae = class {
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
}, oe = {
	class: "admin-duplicates",
	"aria-labelledby": "duplicates-heading"
}, se = {
	key: 0,
	class: "admin-duplicates__skel"
}, ce = { class: "admin-duplicates__picker" }, D = {
	key: 0,
	class: "admin-duplicates__skel"
}, le = {
	key: 3,
	class: "admin-duplicates__groups"
}, ue = ["data-testid"], de = { class: "admin-duplicates__group-head" }, et = { class: "admin-duplicates__group-key" }, tt = { class: "admin-duplicates__canonical" }, nt = {
	class: "admin-duplicates__members",
	"aria-label": "Group members"
}, rt = { class: "admin-duplicates__member admin-duplicates__member--primary" }, it = { class: "admin-duplicates__member-mark" }, at = { class: "admin-duplicates__member-name" }, ot = { class: "admin-duplicates__member-count" }, O = { class: "admin-duplicates__member-check" }, k = [
	"checked",
	"aria-label",
	"data-testid",
	"onChange"
], A = { class: "admin-duplicates__member-name" }, j = { class: "admin-duplicates__member-count" }, M = "Couldn’t load libraries", N = "Couldn’t load duplicates", P = /*#__PURE__*/ E(/* @__PURE__ */ s({
	__name: "DuplicatesPage",
	props: { client: {} },
	setup(s) {
		let h = s, E = c("apiBase", ""), P = c("phlixConfig", null), F = t(() => typeof E == "string" ? E : E?.value ?? ""), I = h.client ?? new g({ baseUrl: F.value }), st = new te(I), L = new ae(I), R = ne(), z = u([]), B = u(!0), V = u(null), H = u(""), ct = t(() => z.value.map((e) => ({
			value: e.id,
			label: e.name
		})));
		async function U() {
			B.value = !0, V.value = null;
			try {
				z.value = await st.list(), !H.value && z.value.length > 0 && (H.value = z.value[0].id, await $());
			} catch (e) {
				V.value = v(e, M, P?.locale), R.error(V.value);
			} finally {
				B.value = !1;
			}
		}
		function lt(e) {
			H.value = String(e), $();
		}
		let W = u([]), G = u(!1), K = u(null), q = u({}), J = u(null), Y = u(null), X = null, ut = y();
		function Z(e) {
			return e.title || e.name || e.id;
		}
		function Q(e) {
			let t = {};
			for (let n of e) t[n.canonical_key] = new Set(n.duplicates.map((e) => e.id));
			q.value = t;
		}
		async function $() {
			let e = H.value;
			e ? (G.value = !0, K.value = null, await ut.run(() => L.listDuplicates(e), {
				apply: (e) => {
					Y.value === null ? (W.value = e, Q(e)) : X = e;
				},
				fail: (e) => {
					K.value = v(e, N, P?.locale), R.error(K.value);
				},
				settle: () => {
					G.value = !1;
				}
			})) : W.value = [];
		}
		let dt = t(() => {
			let e = Y.value;
			if (!e) return "";
			let t = W.value.find((t) => t.canonical_key === e.groupKey), n = e.ids.map((e) => {
				let n = t?.duplicates.find((t) => t.id === e);
				return n ? Z(n) : e;
			}), r = t ? Z(t.primary) : e.primaryId;
			return `Merge ${_(e.ids.length, "duplicate", "duplicates")} into “${r}”? The duplicate rows are deleted: ${n.join(", ")}.`;
		});
		function en(e) {
			if (J.value !== null || Y.value !== null) return;
			let t = Array.from(q.value[e.canonical_key] ?? []);
			t.length === 0 ? R.error("Select at least one duplicate to merge.") : Y.value = {
				groupKey: e.canonical_key,
				primaryId: e.primary.id,
				ids: t
			};
		}
		function tn(e) {
			if (!e && (Y.value = null, X !== null)) {
				let e = X;
				X = null, W.value = e, Q(e);
			}
		}
		async function nn() {
			let e = Y.value;
			if (e && J.value === null) {
				Y.value = null, J.value = e.groupKey;
				try {
					let { moved: t, deleted: n } = await L.mergeDuplicates(e.primaryId, e.ids);
					R.success(`Merged ${_(e.ids.length, "duplicate", "duplicates")}: ${t} moved, ${n} removed.`), await $();
				} catch (e) {
					R.error(v(e, "Couldn’t merge duplicates.", P?.locale));
				} finally {
					J.value = null;
				}
			}
		}
		return ee(U), (t, s) => (l(), r("section", oe, [
			s[5] ||= i("header", { class: "admin-duplicates__head" }, [i("h1", {
				id: "duplicates-heading",
				class: "admin-duplicates__title"
			}, "Duplicates")], -1),
			o(x, {
				links: p(S).duplicates.links,
				details: p(S).duplicates.details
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
			B.value ? (l(), r("div", se, [o(w, {
				variant: "text",
				lines: 3
			})])) : V.value ? (l(), n(T, {
				key: 1,
				icon: "alert",
				title: M,
				description: V.value && V.value !== M ? V.value : void 0,
				role: "alert"
			}, {
				actions: m(() => [o(C, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: U
				}, {
					default: m(() => [...s[1] ||= [a("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : z.value.length === 0 ? (l(), n(T, {
				key: 2,
				icon: "film",
				title: "No libraries yet",
				description: "Add a library before scanning for duplicates."
			})) : (l(), r(e, { key: 3 }, [i("div", ce, [o(re, {
				"model-value": H.value,
				options: ct.value,
				label: "Library",
				"onUpdate:modelValue": lt
			}, null, 8, ["model-value", "options"])]), G.value ? (l(), r("div", D, [o(w, {
				variant: "text",
				lines: 6
			})])) : K.value ? (l(), n(T, {
				key: 1,
				icon: "alert",
				title: N,
				description: K.value && K.value !== N ? K.value : void 0,
				role: "alert"
			}, {
				actions: m(() => [o(C, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: $
				}, {
					default: m(() => [...s[2] ||= [a("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : W.value.length === 0 ? (l(), n(T, {
				key: 2,
				icon: "check",
				title: "No duplicates",
				description: "This library has no duplicate groups."
			})) : (l(), r("ul", le, [(l(!0), r(e, null, d(W.value, (t) => (l(), r("li", {
				key: t.canonical_key,
				class: "admin-duplicates__group",
				"data-testid": `group-${t.canonical_key}`
			}, [i("div", de, [i("div", et, [o(b, { tone: "info" }, {
				default: m(() => [a(f(t.type), 1)]),
				_: 2
			}, 1024), i("code", tt, f(t.canonical_key), 1)]), o(C, {
				variant: "solid",
				size: "sm",
				loading: J.value === t.canonical_key,
				disabled: function(e) {
					return q.value[e.canonical_key]?.size ?? 0;
				}(t) === 0 || J.value !== null || Y.value !== null,
				"aria-label": `Merge duplicates of ${t.canonical_key}`,
				onClick: (e) => en(t)
			}, {
				default: m(() => [...s[3] ||= [a(" Merge selected ", -1)]]),
				_: 1
			}, 8, [
				"loading",
				"disabled",
				"aria-label",
				"onClick"
			])]), i("ul", nt, [i("li", rt, [
				i("span", it, [o(b, { tone: "success" }, {
					default: m(() => [...s[4] ||= [a("Keep", -1)]]),
					_: 1
				})]),
				i("span", at, f(Z(t.primary)), 1),
				i("span", ot, f(t.primary.descendant_count) + " children ", 1)
			]), (l(!0), r(e, null, d(t.duplicates, (e) => (l(), r("li", {
				key: e.id,
				class: "admin-duplicates__member"
			}, [i("label", O, [i("input", {
				type: "checkbox",
				checked: function(e, t) {
					return q.value[e.canonical_key]?.has(t.id) ?? !1;
				}(t, e),
				"aria-label": `Merge ${Z(e)} into ${Z(t.primary)}`,
				"data-testid": `dup-${t.canonical_key}-${e.id}`,
				onChange: (n) => function(e, t, n) {
					let r = new Set(q.value[e.canonical_key] ?? []);
					n ? r.add(t.id) : r.delete(t.id), q.value = {
						...q.value,
						[e.canonical_key]: r
					};
				}(t, e, n.target.checked)
			}, null, 40, k), i("span", A, f(Z(e)), 1)]), i("span", j, f(e.descendant_count) + " children", 1)]))), 128))])], 8, ue))), 128))]))], 64)),
			o(ie, {
				open: Y.value !== null,
				title: "Merge duplicates",
				message: dt.value,
				"confirm-label": "Merge",
				danger: "",
				"onUpdate:open": tn,
				onConfirm: nn
			}, null, 8, ["open", "message"])
		]));
	}
}), [["__scopeId", "data-v-4731f72c"]]);
export { P as default };

//# sourceMappingURL=DuplicatesPage-W1uBwW9e.js.map