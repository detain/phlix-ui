import { Fragment as e, computed as t, createBlock as n, createCommentVNode as ee, createElementBlock as r, createElementVNode as i, createTextVNode as a, createVNode as o, defineComponent as s, inject as c, onMounted as te, openBlock as l, ref as u, renderList as d, toDisplayString as f, unref as p, vModelText as m, withCtx as h, withDirectives as g, withModifiers as _ } from "vue";
import { t as ne } from "./client-B6JBH9Bq.js";
import { t as re } from "./collections-k4YVZbEx.js";
import { t as ie } from "./useToastStore-C-q9iRWV.js";
import { r as v } from "./wireErrors-DnB4vTAI.js";
import { t as ae } from "./Badge-EFGTgCXr.js";
import { t as oe } from "./PageHint-BACy9HjS.js";
import { t as y } from "./helpLinks-CN9XVFOD.js";
import { t as b } from "./Button-NsYddPs-.js";
import { t as x } from "./Modal-hUt9AEuF.js";
import { t as se } from "./Select-Btv2mAHR.js";
import { t as S } from "./Skeleton-iPg0HIoW.js";
import { t as C } from "./EmptyState-Cd1jDiuj.js";
import { t as ce } from "./useLibrariesStore-Txg5aw3F.js";
import { f as w } from "./messages-BRovIb0Y.js";
// src/pages/admin/CollectionsPage.vue?vue&type=script&setup=true&lang.ts
var le = {
	class: "admin-collections",
	"aria-labelledby": "collections-heading"
}, ue = { class: "admin-collections__head" }, de = {
	key: 0,
	class: "admin-collections__skel"
}, et = {
	key: 3,
	class: "admin__table-wrap"
}, tt = {
	class: "admin-collections__table",
	"aria-label": "Collections"
}, nt = { class: "admin-collections__actions" }, rt = { class: "admin-collections__field" }, it = {
	key: 0,
	class: "admin-collections__field"
}, at = {
	key: 0,
	class: "admin-collections__skel"
}, ot = { class: "admin-collections__field admin-collections__field--grow" }, st = {
	key: 1,
	class: "admin__table-wrap"
}, ct = {
	class: "admin-collections__table",
	"aria-label": "Collection items"
}, T = "Couldn’t load collections", E = /*#__PURE__*/ w(/* @__PURE__ */ s({
	__name: "CollectionsPage",
	props: { client: {} },
	setup(s) {
		let w = s, E = c("apiBase", ""), D = c("phlixConfig", null), O = t(() => typeof E == "string" ? E : E?.value ?? ""), k = new re(w.client ?? new ne({ baseUrl: O.value })), A = ie(), j = ce(), lt = t(() => j.items.map((e) => ({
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
		let I = u(!1), L = u(null), R = u(""), z = u(""), B = u(!1), ut = t(() => L.value ? `Edit collection — ${L.value.name}` : "New collection");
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
		async function dt() {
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
		let K = u(null), q = u([]), J = u(!1), Y = u(""), X = u(!1), en = t(() => K.value ? `Items — ${K.value.name}` : "Collection items"), Z = t({
			get: () => K.value !== null,
			set: (e) => {
				e || $();
			}
		});
		async function Q(e) {
			J.value = !0;
			try {
				let t = await k.get(e);
				q.value = t.items;
			} catch (e) {
				A.error(v(e, "Couldn’t load items.", D?.locale));
			} finally {
				J.value = !1;
			}
		}
		async function tn(e) {
			K.value = e, q.value = [], Y.value = "", await Q(e.id);
		}
		function $() {
			K.value = null, q.value = [], Y.value = "";
		}
		async function nn(e) {
			let t = K.value;
			if (t) try {
				await k.removeItem(t.id, e.id), A.success("Item removed."), await Q(t.id);
			} catch (e) {
				A.error(v(e, "Couldn’t remove item.", D?.locale));
			}
		}
		async function rn() {
			let e = K.value;
			if (e) {
				if (!Y.value.trim()) A.error("A query is required to bulk-add items.");
				else {
					X.value = !0;
					try {
						await k.bulkAdd(e.id, Y.value), A.success("Items added."), Y.value = "", await Q(e.id);
					} catch (e) {
						A.error(v(e, "Couldn’t bulk-add items.", D?.locale));
					} finally {
						X.value = !1;
					}
				}
			}
		}
		async function an(e) {
			try {
				await k.refresh(e.id), A.success("Collection refreshed."), await F();
			} catch (e) {
				A.error(v(e, "Couldn’t refresh collection.", D?.locale));
			}
		}
		function on(e) {
			return typeof e.title == "string" && e.title ? e.title : e.id;
		}
		return te(F), (t, s) => (l(), r("section", le, [
			i("header", ue, [s[8] ||= i("h1", {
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
			N.value ? (l(), r("div", de, [o(S, {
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
			})) : (l(), r("div", et, [i("table", tt, [s[16] ||= i("thead", null, [i("tr", null, [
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
				i("td", null, [i("div", nt, [
					o(b, {
						variant: "ghost",
						size: "sm",
						"left-icon": "film",
						"aria-label": `View items in ${e.name}`,
						onClick: (t) => tn(e)
					}, {
						default: h(() => [...s[12] ||= [a(" Items ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					o(b, {
						variant: "ghost",
						size: "sm",
						"left-icon": "rewind",
						"aria-label": `Refresh ${e.name}`,
						onClick: (t) => an(e)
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
				title: ut.value,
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
				}, [i("label", rt, [s[17] ||= i("span", { class: "admin-collections__label" }, "Name", -1), g(i("input", {
					"onUpdate:modelValue": s[0] ||= (e) => R.value = e,
					type: "text",
					class: "admin-collections__input",
					autocomplete: "off",
					required: ""
				}, null, 512), [[m, R.value]])]), L.value ? ee("", !0) : (l(), r("label", it, [s[18] ||= i("span", { class: "admin-collections__label" }, "Library", -1), o(se, {
					"model-value": z.value,
					options: lt.value,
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
					onClick: dt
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
				title: en.value,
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
				default: h(() => [J.value ? (l(), r("div", at, [o(S, {
					variant: "text",
					lines: 4
				})])) : (l(), r(e, { key: 1 }, [i("form", {
					class: "admin-collections__bulk",
					onSubmit: _(rn, ["prevent"])
				}, [i("label", ot, [s[24] ||= i("span", { class: "admin-collections__label" }, "Bulk add by query", -1), g(i("input", {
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
					onClick: rn
				}, {
					default: h(() => [...s[25] ||= [a(" Add ", -1)]]),
					_: 1
				}, 8, ["loading"])], 32), q.value.length === 0 ? (l(), n(C, {
					key: 0,
					icon: "image",
					title: "No items in this collection"
				})) : (l(), r("div", st, [i("table", ct, [s[27] ||= i("thead", null, [i("tr", null, [i("th", { scope: "col" }, "Title"), i("th", {
					scope: "col",
					class: "admin-collections__actions-col"
				}, "Actions")])], -1), i("tbody", null, [(l(!0), r(e, null, d(q.value, (e) => (l(), r("tr", { key: e.id }, [i("td", null, f(on(e)), 1), i("td", null, [o(b, {
					variant: "ghost",
					size: "sm",
					"left-icon": "x",
					"aria-label": `Remove ${on(e)}`,
					onClick: (t) => nn(e)
				}, {
					default: h(() => [...s[26] ||= [a(" Remove ", -1)]]),
					_: 1
				}, 8, ["aria-label", "onClick"])])]))), 128))])])]))], 64))]),
				_: 1
			}, 8, ["modelValue", "title"])
		]));
	}
}), [["__scopeId", "data-v-04bd4fb8"]]);
export { E as default };

//# sourceMappingURL=CollectionsPage-B6Ncsg_H.js.map