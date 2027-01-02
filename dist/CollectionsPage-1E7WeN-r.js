import { Fragment as e, computed as t, createBlock as n, createCommentVNode as ee, createElementBlock as r, createElementVNode as i, createTextVNode as a, createVNode as o, defineComponent as s, inject as c, onMounted as te, openBlock as l, ref as u, renderList as d, toDisplayString as f, unref as p, vModelText as m, withCtx as h, withDirectives as g, withModifiers as _ } from "vue";
import { t as ne } from "./client-atArSQuh.js";
import { t as re } from "./collections-Ys2oYYLf.js";
import { t as ie } from "./useToastStore-C-q9iRWV.js";
import { r as v } from "./wireErrors-C8rdHvcP.js";
import { t as ae } from "./Badge-CU4oiu5A.js";
import { t as oe } from "./PageHint-CmS4_z9e.js";
import { t as y } from "./helpLinks-CN9XVFOD.js";
import { t as b } from "./Button-CvISsL1K.js";
import { t as x } from "./Modal-A9ByWEK8.js";
import { t as se } from "./Select-Bfmbiw96.js";
import { t as S } from "./Skeleton-BYvmo4Wh.js";
import { t as C } from "./EmptyState-C6OX1yXY.js";
import { t as ce } from "./useLibrariesStore-Duv4J_4P.js";
import { t as le } from "./useSequencedFetch-CL2OpUsD.js";
import { t as w } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/admin/CollectionsPage.vue?vue&type=script&setup=true&lang.ts
var ue = {
	class: "admin-collections",
	"aria-labelledby": "collections-heading"
}, de = { class: "admin-collections__head" }, et = {
	key: 0,
	class: "admin-collections__skel"
}, tt = {
	key: 3,
	class: "admin__table-wrap"
}, nt = {
	class: "admin-collections__table",
	"aria-label": "Collections"
}, rt = { class: "admin-collections__actions" }, it = { class: "admin-collections__field" }, at = {
	key: 0,
	class: "admin-collections__field"
}, ot = {
	key: 0,
	class: "admin-collections__skel"
}, st = { class: "admin-collections__field admin-collections__field--grow" }, ct = {
	key: 1,
	class: "admin__table-wrap"
}, lt = {
	class: "admin-collections__table",
	"aria-label": "Collection items"
}, T = "Couldn’t load collections", E = /*#__PURE__*/ w(/* @__PURE__ */ s({
	__name: "CollectionsPage",
	props: { client: {} },
	setup(s) {
		let w = s, E = c("apiBase", ""), D = c("phlixConfig", null), O = t(() => typeof E == "string" ? E : E?.value ?? ""), k = new re(w.client ?? new ne({ baseUrl: O.value })), A = ie(), j = ce(), ut = t(() => j.items.map((e) => ({
			value: e.id,
			label: e.name
		}))), M = u([]), N = u(!0), P = u(null);
		async function F() {
			N.value = !0, P.value = null;
			try {
				M.value = await k.list();
			} catch (e) {
				P.value = v(e, T, D?.locale), A.error(P.value);
			} finally {
				N.value = !1;
			}
		}
		let I = u(!1), L = u(null), R = u(""), z = u(""), B = u(!1), dt = t(() => L.value ? `Edit collection — ${L.value.name}` : "New collection");
		function V() {
			L.value = null, R.value = "", z.value = "", j.load(O.value), I.value = !0;
		}
		function H() {
			I.value = !1, L.value = null;
		}
		async function U() {
			if (!R.value.trim()) {
				A.error("Name is required.");
				return;
			}
			let e = L.value;
			if (!e && !z.value.trim()) A.error("Library is required.");
			else {
				B.value = !0;
				try {
					if (e) {
						let t = { name: R.value };
						await k.update(e.id, t), A.success("Collection updated.");
					} else {
						let e = {
							name: R.value,
							library_id: z.value
						};
						await k.create(e), A.success("Collection created.");
					}
					H(), await F();
				} catch (e) {
					A.error(v(e, "Couldn’t save collection.", D?.locale));
				} finally {
					B.value = !1;
				}
			}
		}
		let W = u(null), G = u(!1);
		async function en() {
			let e = W.value;
			if (e && !G.value) {
				G.value = !0;
				try {
					await k.remove(e.id), A.success("Collection deleted."), W.value = null, await F();
				} catch (e) {
					A.error(v(e, "Couldn’t delete collection.", D?.locale)), W.value = null;
				} finally {
					G.value = !1;
				}
			}
		}
		let K = u(null), q = u([]), J = u(!1), Y = u(""), X = u(!1), tn = t(() => K.value ? `Items — ${K.value.name}` : "Collection items"), nn = le(), Z = t({
			get: () => K.value !== null,
			set: (e) => {
				e || $();
			}
		});
		async function Q(e) {
			J.value = !0, await nn.run(() => k.get(e), {
				apply: (t) => {
					K.value?.id === e && (q.value = t.items);
				},
				fail: (t) => {
					K.value?.id === e && A.error(v(t, "Couldn’t load items.", D?.locale));
				},
				settle: () => {
					J.value = !1;
				}
			});
		}
		async function rn(e) {
			K.value = e, q.value = [], Y.value = "", await Q(e.id);
		}
		function $() {
			K.value = null, q.value = [], Y.value = "";
		}
		async function an(e) {
			let t = K.value;
			if (t) {
				try {
					await k.removeItem(t.id, e.id);
				} catch (e) {
					A.error(v(e, "Couldn’t remove item.", D?.locale));
					return;
				}
				K.value?.id === t.id && (A.success("Item removed."), await Q(t.id));
			}
		}
		async function on() {
			let e = K.value;
			if (e) {
				if (!Y.value.trim()) A.error("A query is required to bulk-add items.");
				else {
					X.value = !0;
					try {
						await k.bulkAdd(e.id, Y.value);
					} catch (e) {
						A.error(v(e, "Couldn’t bulk-add items.", D?.locale));
						return;
					} finally {
						X.value = !1;
					}
					K.value?.id === e.id && (A.success("Items added."), Y.value = "", await Q(e.id));
				}
			}
		}
		async function sn(e) {
			try {
				await k.refresh(e.id), A.success("Collection refreshed."), await F();
			} catch (e) {
				A.error(v(e, "Couldn’t refresh collection.", D?.locale));
			}
		}
		function cn(e) {
			return typeof e.title == "string" && e.title ? e.title : e.id;
		}
		return te(F), (t, s) => (l(), r("section", ue, [
			i("header", de, [s[8] ||= i("h1", {
				id: "collections-heading",
				class: "admin-collections__title"
			}, "Collections", -1), o(b, {
				variant: "solid",
				size: "sm",
				"left-icon": "plus",
				onClick: V
			}, {
				default: h(() => [...s[7] ||= [a(" New collection ", -1)]]),
				_: 1
			})]),
			o(oe, {
				links: p(y).collections.links,
				details: p(y).collections.details
			}, {
				default: h(() => [...s[9] ||= [
					a(" Group titles into curated sets (like “Marvel” or “Christmas movies”) that appear on the browse screen. ", -1),
					i("strong", null, "New collection", -1),
					a(" creates one; on each row, ", -1),
					i("strong", null, "Items", -1),
					a(" opens its contents where you can add titles by query (e.g. ", -1),
					i("em", null, "genre:action", -1),
					a(") or ", -1),
					i("strong", null, "Remove", -1),
					a(" them, ", -1),
					i("strong", null, "Refresh", -1),
					a(" re-evaluates membership, ", -1),
					i("strong", null, "Edit", -1),
					a(" renames it, and ", -1),
					i("strong", null, "Delete", -1),
					a(" removes it. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			N.value ? (l(), r("div", et, [o(S, {
				variant: "text",
				lines: 6
			})])) : P.value ? (l(), n(C, {
				key: 1,
				icon: "alert",
				title: T,
				description: P.value && P.value !== T ? P.value : void 0,
				role: "alert"
			}, {
				actions: h(() => [o(b, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: F
				}, {
					default: h(() => [...s[10] ||= [a("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : M.value.length === 0 ? (l(), n(C, {
				key: 2,
				icon: "list",
				title: "No collections yet"
			}, {
				actions: h(() => [o(b, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: V
				}, {
					default: h(() => [...s[11] ||= [a(" New collection ", -1)]]),
					_: 1
				})]),
				_: 1
			})) : (l(), r("div", tt, [i("table", nt, [s[16] ||= i("thead", null, [i("tr", null, [
				i("th", { scope: "col" }, "Name"),
				i("th", { scope: "col" }, "Items"),
				i("th", {
					scope: "col",
					class: "admin-collections__actions-col"
				}, "Actions")
			])], -1), i("tbody", null, [(l(!0), r(e, null, d(M.value, (e) => (l(), r("tr", { key: e.id }, [
				i("td", null, f(e.name), 1),
				i("td", null, [o(ae, {
					tone: "neutral",
					mono: ""
				}, {
					default: h(() => [a(f(e.item_count ?? 0), 1)]),
					_: 2
				}, 1024)]),
				i("td", null, [i("div", rt, [
					o(b, {
						variant: "ghost",
						size: "sm",
						"left-icon": "film",
						"aria-label": `View items in ${e.name}`,
						onClick: (t) => rn(e)
					}, {
						default: h(() => [...s[12] ||= [a(" Items ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					o(b, {
						variant: "ghost",
						size: "sm",
						"left-icon": "rewind",
						"aria-label": `Refresh ${e.name}`,
						onClick: (t) => sn(e)
					}, {
						default: h(() => [...s[13] ||= [a(" Refresh ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					o(b, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Edit ${e.name}`,
						onClick: (t) => function(e) {
							L.value = e, R.value = e.name, z.value = e.library_id, I.value = !0;
						}(e)
					}, {
						default: h(() => [...s[14] ||= [a(" Edit ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					o(b, {
						variant: "ghost",
						size: "sm",
						"left-icon": "x",
						"aria-label": `Delete ${e.name}`,
						onClick: (t) => W.value = e
					}, {
						default: h(() => [...s[15] ||= [a(" Delete ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])
				])])
			]))), 128))])])])),
			o(x, {
				modelValue: I.value,
				"onUpdate:modelValue": s[2] ||= (e) => I.value = e,
				title: dt.value,
				onClose: H
			}, {
				footer: h(() => [o(b, {
					variant: "ghost",
					size: "sm",
					onClick: H
				}, {
					default: h(() => [...s[19] ||= [a("Cancel", -1)]]),
					_: 1
				}), o(b, {
					variant: "solid",
					size: "sm",
					loading: B.value,
					onClick: U
				}, {
					default: h(() => [a(f(L.value ? "Save" : "Create"), 1)]),
					_: 1
				}, 8, ["loading"])]),
				default: h(() => [i("form", {
					class: "admin-collections__form",
					onSubmit: _(U, ["prevent"])
				}, [i("label", it, [s[17] ||= i("span", { class: "admin-collections__label" }, "Name", -1), g(i("input", {
					"onUpdate:modelValue": s[0] ||= (e) => R.value = e,
					type: "text",
					class: "admin-collections__input",
					autocomplete: "off",
					required: ""
				}, null, 512), [[m, R.value]])]), L.value ? ee("", !0) : (l(), r("label", at, [s[18] ||= i("span", { class: "admin-collections__label" }, "Library", -1), o(se, {
					"model-value": z.value,
					options: ut.value,
					label: "Library",
					placeholder: "Choose a library",
					"onUpdate:modelValue": s[1] ||= (e) => z.value = String(e)
				}, null, 8, ["model-value", "options"])]))], 32)]),
				_: 1
			}, 8, ["modelValue", "title"]),
			o(x, {
				"model-value": W.value !== null,
				title: "Delete collection",
				size: "sm",
				"onUpdate:modelValue": s[4] ||= (e) => W.value = null
			}, {
				footer: h(() => [o(b, {
					variant: "ghost",
					size: "sm",
					onClick: s[3] ||= (e) => W.value = null
				}, {
					default: h(() => [...s[22] ||= [a("Cancel", -1)]]),
					_: 1
				}), o(b, {
					variant: "danger",
					size: "sm",
					loading: G.value,
					onClick: en
				}, {
					default: h(() => [...s[23] ||= [a("Delete", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: h(() => [i("p", null, [
					s[20] ||= a(" Delete collection ", -1),
					i("strong", null, f(W.value?.name), 1),
					s[21] ||= a("? This cannot be undone. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"]),
			o(x, {
				modelValue: Z.value,
				"onUpdate:modelValue": s[6] ||= (e) => Z.value = e,
				title: tn.value,
				size: "lg"
			}, {
				footer: h(() => [o(b, {
					variant: "solid",
					size: "sm",
					onClick: $
				}, {
					default: h(() => [...s[28] ||= [a("Close", -1)]]),
					_: 1
				})]),
				default: h(() => [J.value ? (l(), r("div", ot, [o(S, {
					variant: "text",
					lines: 4
				})])) : (l(), r(e, { key: 1 }, [i("form", {
					class: "admin-collections__bulk",
					onSubmit: _(on, ["prevent"])
				}, [i("label", st, [s[24] ||= i("span", { class: "admin-collections__label" }, "Bulk add by query", -1), g(i("input", {
					"onUpdate:modelValue": s[5] ||= (e) => Y.value = e,
					type: "text",
					class: "admin-collections__input",
					autocomplete: "off",
					placeholder: "e.g. genre:action"
				}, null, 512), [[m, Y.value]])]), o(b, {
					variant: "outline",
					size: "sm",
					"left-icon": "plus",
					loading: X.value,
					onClick: on
				}, {
					default: h(() => [...s[25] ||= [a(" Add ", -1)]]),
					_: 1
				}, 8, ["loading"])], 32), q.value.length === 0 ? (l(), n(C, {
					key: 0,
					icon: "image",
					title: "No items in this collection"
				})) : (l(), r("div", ct, [i("table", lt, [s[27] ||= i("thead", null, [i("tr", null, [i("th", { scope: "col" }, "Title"), i("th", {
					scope: "col",
					class: "admin-collections__actions-col"
				}, "Actions")])], -1), i("tbody", null, [(l(!0), r(e, null, d(q.value, (e) => (l(), r("tr", { key: e.id }, [i("td", null, f(cn(e)), 1), i("td", null, [o(b, {
					variant: "ghost",
					size: "sm",
					"left-icon": "x",
					"aria-label": `Remove ${cn(e)}`,
					onClick: (t) => an(e)
				}, {
					default: h(() => [...s[26] ||= [a(" Remove ", -1)]]),
					_: 1
				}, 8, ["aria-label", "onClick"])])]))), 128))])])]))], 64))]),
				_: 1
			}, 8, ["modelValue", "title"])
		]));
	}
}), [["__scopeId", "data-v-2ffa9717"]]);
export { E as default };

//# sourceMappingURL=CollectionsPage-1E7WeN-r.js.map