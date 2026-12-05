import { t as e } from "./client-BgW9vvQv.js";
import { t } from "./collections-BVJfWkPi.js";
import { t as ee } from "./useToastStore-C4gUSEOn.js";
import { r as n } from "./wireErrors-DOtiuZUq.js";
import { t as te } from "./Badge-WI8cqfTf.js";
import { t as ne } from "./PageHint-DW6JDPyw.js";
import { t as r } from "./helpLinks-BiOTyPos.js";
import { t as i } from "./Button-vXcAhJq4.js";
import { t as a } from "./Modal-92dBsKaJ.js";
import { t as re } from "./Select-CHGtoOdq.js";
import { t as o } from "./Skeleton-hadcC6aV.js";
import { t as s } from "./EmptyState-BkTKUlNZ.js";
import { t as ie } from "./useLibrariesStore-DIO0WjAJ.js";
import { f as c } from "./messages-CJrHtZON.js";
import { Fragment as l, computed as u, createBlock as d, createCommentVNode as ae, createElementBlock as f, createElementVNode as p, createTextVNode as m, createVNode as h, defineComponent as g, inject as _, onMounted as oe, openBlock as v, ref as y, renderList as b, toDisplayString as x, unref as S, vModelText as C, withCtx as w, withDirectives as se, withModifiers as ce } from "vue";
// src/pages/admin/CollectionsPage.vue?vue&type=script&setup=true&lang.ts
var le = {
	class: "admin-collections",
	"aria-labelledby": "collections-heading"
}, ue = { class: "admin-collections__head" }, de = {
	key: 0,
	class: "admin-collections__skel"
}, fe = {
	key: 3,
	class: "admin__table-wrap"
}, pe = {
	class: "admin-collections__table",
	"aria-label": "Collections"
}, me = { class: "admin-collections__actions" }, he = { class: "admin-collections__field" }, ge = {
	key: 0,
	class: "admin-collections__field"
}, _e = {
	key: 0,
	class: "admin-collections__skel"
}, ve = { class: "admin-collections__field admin-collections__field--grow" }, ye = {
	key: 1,
	class: "admin__table-wrap"
}, be = {
	class: "admin-collections__table",
	"aria-label": "Collection items"
}, T = "Couldn’t load collections", E = /*#__PURE__*/ c(/* @__PURE__ */ g({
	__name: "CollectionsPage",
	props: { client: {} },
	setup(c) {
		let g = c, E = _("apiBase", ""), D = _("phlixConfig", null), O = u(() => typeof E == "string" ? E : E?.value ?? ""), k = new t(g.client ?? new e({ baseUrl: O.value })), A = ee(), j = ie(), xe = u(() => j.items.map((e) => ({
			value: e.id,
			label: e.name
		}))), M = y([]), N = y(!0), P = y(null);
		async function F() {
			N.value = !0, P.value = null;
			try {
				M.value = await k.list();
			} catch (e) {
				P.value = n(e, T, D?.locale), A.error(P.value);
			} finally {
				N.value = !1;
			}
		}
		let I = y(!1), L = y(null), R = y(""), z = y(""), B = y(!1), Se = u(() => L.value ? `Edit collection — ${L.value.name}` : "New collection");
		function V() {
			L.value = null, R.value = "", z.value = "", j.load(O.value), I.value = !0;
		}
		function Ce(e) {
			L.value = e, R.value = e.name, z.value = e.library_id, I.value = !0;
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
					A.error(n(e, "Couldn’t save collection.", D?.locale));
				} finally {
					B.value = !1;
				}
			}
		}
		let W = y(null), G = y(!1);
		async function we() {
			let e = W.value;
			if (e && !G.value) {
				G.value = !0;
				try {
					await k.remove(e.id), A.success("Collection deleted."), W.value = null, await F();
				} catch (e) {
					A.error(n(e, "Couldn’t delete collection.", D?.locale)), W.value = null;
				} finally {
					G.value = !1;
				}
			}
		}
		let K = y(null), q = y([]), J = y(!1), Y = y(""), X = y(!1), Te = u(() => K.value ? `Items — ${K.value.name}` : "Collection items"), Z = u({
			get: () => K.value !== null,
			set: (e) => {
				e || De();
			}
		});
		async function Q(e) {
			J.value = !0;
			try {
				let t = await k.get(e);
				q.value = t.items;
			} catch (e) {
				A.error(n(e, "Couldn’t load items.", D?.locale));
			} finally {
				J.value = !1;
			}
		}
		async function Ee(e) {
			K.value = e, q.value = [], Y.value = "", await Q(e.id);
		}
		function De() {
			K.value = null, q.value = [], Y.value = "";
		}
		async function Oe(e) {
			let t = K.value;
			if (t) try {
				await k.removeItem(t.id, e.id), A.success("Item removed."), await Q(t.id);
			} catch (e) {
				A.error(n(e, "Couldn’t remove item.", D?.locale));
			}
		}
		async function ke() {
			let e = K.value;
			if (e) {
				if (!Y.value.trim()) A.error("A query is required to bulk-add items.");
				else {
					X.value = !0;
					try {
						await k.bulkAdd(e.id, Y.value), A.success("Items added."), Y.value = "", await Q(e.id);
					} catch (e) {
						A.error(n(e, "Couldn’t bulk-add items.", D?.locale));
					} finally {
						X.value = !1;
					}
				}
			}
		}
		async function Ae(e) {
			try {
				await k.refresh(e.id), A.success("Collection refreshed."), await F();
			} catch (e) {
				A.error(n(e, "Couldn’t refresh collection.", D?.locale));
			}
		}
		function $(e) {
			return typeof e.title == "string" && e.title ? e.title : e.id;
		}
		return oe(F), (e, t) => (v(), f("section", le, [
			p("header", ue, [t[8] ||= p("h1", {
				id: "collections-heading",
				class: "admin-collections__title"
			}, "Collections", -1), h(i, {
				variant: "solid",
				size: "sm",
				"left-icon": "plus",
				onClick: V
			}, {
				default: w(() => [...t[7] ||= [m(" New collection ", -1)]]),
				_: 1
			})]),
			h(ne, {
				links: S(r).collections.links,
				details: S(r).collections.details
			}, {
				default: w(() => [...t[9] ||= [
					m(" Group titles into curated sets (like “Marvel” or “Christmas movies”) that appear on the browse screen. ", -1),
					p("strong", null, "New collection", -1),
					m(" creates one; on each row, ", -1),
					p("strong", null, "Items", -1),
					m(" opens its contents where you can add titles by query (e.g. ", -1),
					p("em", null, "genre:action", -1),
					m(") or ", -1),
					p("strong", null, "Remove", -1),
					m(" them, ", -1),
					p("strong", null, "Refresh", -1),
					m(" re-evaluates membership, ", -1),
					p("strong", null, "Edit", -1),
					m(" renames it, and ", -1),
					p("strong", null, "Delete", -1),
					m(" removes it. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			N.value ? (v(), f("div", de, [h(o, {
				variant: "text",
				lines: 6
			})])) : P.value ? (v(), d(s, {
				key: 1,
				icon: "alert",
				title: T,
				description: P.value && P.value !== T ? P.value : void 0
			}, {
				actions: w(() => [h(i, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: F
				}, {
					default: w(() => [...t[10] ||= [m("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : M.value.length === 0 ? (v(), d(s, {
				key: 2,
				icon: "list",
				title: "No collections yet"
			}, {
				actions: w(() => [h(i, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: V
				}, {
					default: w(() => [...t[11] ||= [m(" New collection ", -1)]]),
					_: 1
				})]),
				_: 1
			})) : (v(), f("div", fe, [p("table", pe, [t[16] ||= p("thead", null, [p("tr", null, [
				p("th", { scope: "col" }, "Name"),
				p("th", { scope: "col" }, "Items"),
				p("th", {
					scope: "col",
					class: "admin-collections__actions-col"
				}, "Actions")
			])], -1), p("tbody", null, [(v(!0), f(l, null, b(M.value, (e) => (v(), f("tr", { key: e.id }, [
				p("td", null, x(e.name), 1),
				p("td", null, [h(te, {
					tone: "neutral",
					mono: ""
				}, {
					default: w(() => [m(x(e.item_count ?? 0), 1)]),
					_: 2
				}, 1024)]),
				p("td", null, [p("div", me, [
					h(i, {
						variant: "ghost",
						size: "sm",
						"left-icon": "film",
						"aria-label": `View items in ${e.name}`,
						onClick: (t) => Ee(e)
					}, {
						default: w(() => [...t[12] ||= [m(" Items ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					h(i, {
						variant: "ghost",
						size: "sm",
						"left-icon": "rewind",
						"aria-label": `Refresh ${e.name}`,
						onClick: (t) => Ae(e)
					}, {
						default: w(() => [...t[13] ||= [m(" Refresh ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					h(i, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Edit ${e.name}`,
						onClick: (t) => Ce(e)
					}, {
						default: w(() => [...t[14] ||= [m(" Edit ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					h(i, {
						variant: "ghost",
						size: "sm",
						"left-icon": "x",
						"aria-label": `Delete ${e.name}`,
						onClick: (t) => W.value = e
					}, {
						default: w(() => [...t[15] ||= [m(" Delete ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])
				])])
			]))), 128))])])])),
			h(a, {
				modelValue: I.value,
				"onUpdate:modelValue": t[2] ||= (e) => I.value = e,
				title: Se.value,
				onClose: H
			}, {
				footer: w(() => [h(i, {
					variant: "ghost",
					size: "sm",
					onClick: H
				}, {
					default: w(() => [...t[19] ||= [m("Cancel", -1)]]),
					_: 1
				}), h(i, {
					variant: "solid",
					size: "sm",
					loading: B.value,
					onClick: U
				}, {
					default: w(() => [m(x(L.value ? "Save" : "Create"), 1)]),
					_: 1
				}, 8, ["loading"])]),
				default: w(() => [p("form", {
					class: "admin-collections__form",
					onSubmit: ce(U, ["prevent"])
				}, [p("label", he, [t[17] ||= p("span", { class: "admin-collections__label" }, "Name", -1), se(p("input", {
					"onUpdate:modelValue": t[0] ||= (e) => R.value = e,
					type: "text",
					class: "admin-collections__input",
					autocomplete: "off",
					required: ""
				}, null, 512), [[C, R.value]])]), L.value ? ae("", !0) : (v(), f("label", ge, [t[18] ||= p("span", { class: "admin-collections__label" }, "Library", -1), h(re, {
					"model-value": z.value,
					options: xe.value,
					label: "Library",
					placeholder: "Choose a library",
					"onUpdate:modelValue": t[1] ||= (e) => z.value = String(e)
				}, null, 8, ["model-value", "options"])]))], 32)]),
				_: 1
			}, 8, ["modelValue", "title"]),
			h(a, {
				"model-value": W.value !== null,
				title: "Delete collection",
				size: "sm",
				"onUpdate:modelValue": t[4] ||= (e) => W.value = null
			}, {
				footer: w(() => [h(i, {
					variant: "ghost",
					size: "sm",
					onClick: t[3] ||= (e) => W.value = null
				}, {
					default: w(() => [...t[22] ||= [m("Cancel", -1)]]),
					_: 1
				}), h(i, {
					variant: "danger",
					size: "sm",
					loading: G.value,
					onClick: we
				}, {
					default: w(() => [...t[23] ||= [m("Delete", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: w(() => [p("p", null, [
					t[20] ||= m(" Delete collection ", -1),
					p("strong", null, x(W.value?.name), 1),
					t[21] ||= m("? This cannot be undone. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"]),
			h(a, {
				modelValue: Z.value,
				"onUpdate:modelValue": t[6] ||= (e) => Z.value = e,
				title: Te.value,
				size: "lg"
			}, {
				footer: w(() => [h(i, {
					variant: "solid",
					size: "sm",
					onClick: De
				}, {
					default: w(() => [...t[28] ||= [m("Close", -1)]]),
					_: 1
				})]),
				default: w(() => [J.value ? (v(), f("div", _e, [h(o, {
					variant: "text",
					lines: 4
				})])) : (v(), f(l, { key: 1 }, [p("form", {
					class: "admin-collections__bulk",
					onSubmit: ce(ke, ["prevent"])
				}, [p("label", ve, [t[24] ||= p("span", { class: "admin-collections__label" }, "Bulk add by query", -1), se(p("input", {
					"onUpdate:modelValue": t[5] ||= (e) => Y.value = e,
					type: "text",
					class: "admin-collections__input",
					autocomplete: "off",
					placeholder: "e.g. genre:action"
				}, null, 512), [[C, Y.value]])]), h(i, {
					variant: "outline",
					size: "sm",
					"left-icon": "plus",
					loading: X.value,
					onClick: ke
				}, {
					default: w(() => [...t[25] ||= [m(" Add ", -1)]]),
					_: 1
				}, 8, ["loading"])], 32), q.value.length === 0 ? (v(), d(s, {
					key: 0,
					icon: "image",
					title: "No items in this collection"
				})) : (v(), f("div", ye, [p("table", be, [t[27] ||= p("thead", null, [p("tr", null, [p("th", { scope: "col" }, "Title"), p("th", {
					scope: "col",
					class: "admin-collections__actions-col"
				}, "Actions")])], -1), p("tbody", null, [(v(!0), f(l, null, b(q.value, (e) => (v(), f("tr", { key: e.id }, [p("td", null, x($(e)), 1), p("td", null, [h(i, {
					variant: "ghost",
					size: "sm",
					"left-icon": "x",
					"aria-label": `Remove ${$(e)}`,
					onClick: (t) => Oe(e)
				}, {
					default: w(() => [...t[26] ||= [m(" Remove ", -1)]]),
					_: 1
				}, 8, ["aria-label", "onClick"])])]))), 128))])])]))], 64))]),
				_: 1
			}, 8, ["modelValue", "title"])
		]));
	}
}), [["__scopeId", "data-v-a20be509"]]);
export { E as default };

//# sourceMappingURL=CollectionsPage-sGJI28qG.js.map