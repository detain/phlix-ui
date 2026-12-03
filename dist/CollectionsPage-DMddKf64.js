import { F as e, t } from "./client-BWfrGOLT.js";
import { t as n } from "./collections-B8p7NGXl.js";
import { t as ee } from "./useToastStore-C4gUSEOn.js";
import { t as te } from "./Badge-DFbUExY4.js";
import { t as ne } from "./PageHint-7S_d7nxC.js";
import { t as r } from "./helpLinks-3xhEuW25.js";
import { t as i } from "./Button-Cw7aBDq5.js";
import { t as a } from "./Modal-DLTjSKBY.js";
import { t as re } from "./Select-DOecifi6.js";
import { t as o } from "./Skeleton-D_aTkTGr.js";
import { t as s } from "./EmptyState-Cz57Fqfn.js";
import { t as ie } from "./useLibrariesStore-Bh5ta-1M.js";
import { f as c } from "./messages-Ca6dwCDv.js";
import { Fragment as l, computed as u, createBlock as d, createCommentVNode as ae, createElementBlock as f, createElementVNode as p, createTextVNode as m, createVNode as h, defineComponent as g, inject as oe, onMounted as se, openBlock as _, ref as v, renderList as y, toDisplayString as b, unref as x, vModelText as S, withCtx as C, withDirectives as w, withModifiers as T } from "vue";
// src/pages/admin/CollectionsPage.vue?vue&type=script&setup=true&lang.ts
var ce = {
	class: "admin-collections",
	"aria-labelledby": "collections-heading"
}, le = { class: "admin-collections__head" }, ue = {
	key: 0,
	class: "admin-collections__skel"
}, de = {
	key: 3,
	class: "admin__table-wrap"
}, fe = {
	class: "admin-collections__table",
	"aria-label": "Collections"
}, pe = { class: "admin-collections__actions" }, me = { class: "admin-collections__field" }, he = {
	key: 0,
	class: "admin-collections__field"
}, ge = {
	key: 0,
	class: "admin-collections__skel"
}, _e = { class: "admin-collections__field admin-collections__field--grow" }, ve = {
	key: 1,
	class: "admin__table-wrap"
}, ye = {
	class: "admin-collections__table",
	"aria-label": "Collection items"
}, E = /*#__PURE__*/ c(/* @__PURE__ */ g({
	__name: "CollectionsPage",
	props: { client: {} },
	setup(c) {
		let g = c, E = oe("apiBase", ""), D = u(() => typeof E == "string" ? E : E?.value ?? ""), O = new n(g.client ?? new t({ baseUrl: D.value })), k = ee(), A = ie(), be = u(() => A.items.map((e) => ({
			value: e.id,
			label: e.name
		}))), j = v([]), M = v(!0), N = v(null);
		async function P() {
			M.value = !0, N.value = null;
			try {
				j.value = await O.list();
			} catch (t) {
				N.value = e(t, "Failed to load collections."), k.error(N.value);
			} finally {
				M.value = !1;
			}
		}
		let F = v(!1), I = v(null), L = v(""), R = v(""), z = v(!1), xe = u(() => I.value ? `Edit collection — ${I.value.name}` : "New collection");
		function B() {
			I.value = null, L.value = "", R.value = "", A.load(D.value), F.value = !0;
		}
		function Se(e) {
			I.value = e, L.value = e.name, R.value = e.library_id, F.value = !0;
		}
		function V() {
			F.value = !1, I.value = null;
		}
		async function H() {
			if (!L.value.trim()) {
				k.error("Name is required.");
				return;
			}
			let t = I.value;
			if (!t && !R.value.trim()) k.error("Library is required.");
			else {
				z.value = !0;
				try {
					if (t) {
						let e = { name: L.value };
						await O.update(t.id, e), k.success("Collection updated.");
					} else {
						let e = {
							name: L.value,
							library_id: R.value
						};
						await O.create(e), k.success("Collection created.");
					}
					V(), await P();
				} catch (t) {
					k.error(e(t, "Failed to save collection."));
				} finally {
					z.value = !1;
				}
			}
		}
		let U = v(null), W = v(!1);
		async function Ce() {
			let t = U.value;
			if (t && !W.value) {
				W.value = !0;
				try {
					await O.remove(t.id), k.success("Collection deleted."), U.value = null, await P();
				} catch (t) {
					k.error(e(t, "Failed to delete collection.")), U.value = null;
				} finally {
					W.value = !1;
				}
			}
		}
		let G = v(null), K = v([]), q = v(!1), J = v(""), Y = v(!1), we = u(() => G.value ? `Items — ${G.value.name}` : "Collection items"), X = u({
			get: () => G.value !== null,
			set: (e) => {
				e || Q();
			}
		});
		async function Z(t) {
			q.value = !0;
			try {
				let e = await O.get(t);
				K.value = e.items;
			} catch (t) {
				k.error(e(t, "Failed to load items."));
			} finally {
				q.value = !1;
			}
		}
		async function Te(e) {
			G.value = e, K.value = [], J.value = "", await Z(e.id);
		}
		function Q() {
			G.value = null, K.value = [], J.value = "";
		}
		async function Ee(t) {
			let n = G.value;
			if (n) try {
				await O.removeItem(n.id, t.id), k.success("Item removed."), await Z(n.id);
			} catch (t) {
				k.error(e(t, "Failed to remove item."));
			}
		}
		async function $() {
			let t = G.value;
			if (t) {
				if (!J.value.trim()) k.error("A query is required to bulk-add items.");
				else {
					Y.value = !0;
					try {
						await O.bulkAdd(t.id, J.value), k.success("Items added."), J.value = "", await Z(t.id);
					} catch (t) {
						k.error(e(t, "Failed to bulk-add items."));
					} finally {
						Y.value = !1;
					}
				}
			}
		}
		async function De(t) {
			try {
				await O.refresh(t.id), k.success("Collection refreshed."), await P();
			} catch (t) {
				k.error(e(t, "Failed to refresh collection."));
			}
		}
		function Oe(e) {
			return typeof e.title == "string" && e.title ? e.title : e.id;
		}
		return se(P), (e, t) => (_(), f("section", ce, [
			p("header", le, [t[8] ||= p("h1", {
				id: "collections-heading",
				class: "admin-collections__title"
			}, "Collections", -1), h(i, {
				variant: "solid",
				size: "sm",
				"left-icon": "plus",
				onClick: B
			}, {
				default: C(() => [...t[7] ||= [m(" New collection ", -1)]]),
				_: 1
			})]),
			h(ne, {
				links: x(r).collections.links,
				details: x(r).collections.details
			}, {
				default: C(() => [...t[9] ||= [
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
			M.value ? (_(), f("div", ue, [h(o, {
				variant: "text",
				lines: 6
			})])) : N.value ? (_(), d(s, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load collections",
				description: N.value
			}, {
				actions: C(() => [h(i, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: P
				}, {
					default: C(() => [...t[10] ||= [m("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : j.value.length === 0 ? (_(), d(s, {
				key: 2,
				icon: "list",
				title: "No collections yet"
			}, {
				actions: C(() => [h(i, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: B
				}, {
					default: C(() => [...t[11] ||= [m(" New collection ", -1)]]),
					_: 1
				})]),
				_: 1
			})) : (_(), f("div", de, [p("table", fe, [t[16] ||= p("thead", null, [p("tr", null, [
				p("th", { scope: "col" }, "Name"),
				p("th", { scope: "col" }, "Items"),
				p("th", {
					scope: "col",
					class: "admin-collections__actions-col"
				}, "Actions")
			])], -1), p("tbody", null, [(_(!0), f(l, null, y(j.value, (e) => (_(), f("tr", { key: e.id }, [
				p("td", null, b(e.name), 1),
				p("td", null, [h(te, {
					tone: "neutral",
					mono: ""
				}, {
					default: C(() => [m(b(e.item_count ?? 0), 1)]),
					_: 2
				}, 1024)]),
				p("td", null, [p("div", pe, [
					h(i, {
						variant: "ghost",
						size: "sm",
						"left-icon": "film",
						"aria-label": `View items in ${e.name}`,
						onClick: (t) => Te(e)
					}, {
						default: C(() => [...t[12] ||= [m(" Items ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					h(i, {
						variant: "ghost",
						size: "sm",
						"left-icon": "rewind",
						"aria-label": `Refresh ${e.name}`,
						onClick: (t) => De(e)
					}, {
						default: C(() => [...t[13] ||= [m(" Refresh ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					h(i, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Edit ${e.name}`,
						onClick: (t) => Se(e)
					}, {
						default: C(() => [...t[14] ||= [m(" Edit ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					h(i, {
						variant: "ghost",
						size: "sm",
						"left-icon": "x",
						"aria-label": `Delete ${e.name}`,
						onClick: (t) => U.value = e
					}, {
						default: C(() => [...t[15] ||= [m(" Delete ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])
				])])
			]))), 128))])])])),
			h(a, {
				modelValue: F.value,
				"onUpdate:modelValue": t[2] ||= (e) => F.value = e,
				title: xe.value,
				onClose: V
			}, {
				footer: C(() => [h(i, {
					variant: "ghost",
					size: "sm",
					onClick: V
				}, {
					default: C(() => [...t[19] ||= [m("Cancel", -1)]]),
					_: 1
				}), h(i, {
					variant: "solid",
					size: "sm",
					loading: z.value,
					onClick: H
				}, {
					default: C(() => [m(b(I.value ? "Save" : "Create"), 1)]),
					_: 1
				}, 8, ["loading"])]),
				default: C(() => [p("form", {
					class: "admin-collections__form",
					onSubmit: T(H, ["prevent"])
				}, [p("label", me, [t[17] ||= p("span", { class: "admin-collections__label" }, "Name", -1), w(p("input", {
					"onUpdate:modelValue": t[0] ||= (e) => L.value = e,
					type: "text",
					class: "admin-collections__input",
					autocomplete: "off",
					required: ""
				}, null, 512), [[S, L.value]])]), I.value ? ae("", !0) : (_(), f("label", he, [t[18] ||= p("span", { class: "admin-collections__label" }, "Library", -1), h(re, {
					"model-value": R.value,
					options: be.value,
					label: "Library",
					placeholder: "Choose a library",
					"onUpdate:modelValue": t[1] ||= (e) => R.value = String(e)
				}, null, 8, ["model-value", "options"])]))], 32)]),
				_: 1
			}, 8, ["modelValue", "title"]),
			h(a, {
				"model-value": U.value !== null,
				title: "Delete collection",
				size: "sm",
				"onUpdate:modelValue": t[4] ||= (e) => U.value = null
			}, {
				footer: C(() => [h(i, {
					variant: "ghost",
					size: "sm",
					onClick: t[3] ||= (e) => U.value = null
				}, {
					default: C(() => [...t[22] ||= [m("Cancel", -1)]]),
					_: 1
				}), h(i, {
					variant: "danger",
					size: "sm",
					loading: W.value,
					onClick: Ce
				}, {
					default: C(() => [...t[23] ||= [m("Delete", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: C(() => [p("p", null, [
					t[20] ||= m(" Delete collection ", -1),
					p("strong", null, b(U.value?.name), 1),
					t[21] ||= m("? This cannot be undone. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"]),
			h(a, {
				modelValue: X.value,
				"onUpdate:modelValue": t[6] ||= (e) => X.value = e,
				title: we.value,
				size: "lg"
			}, {
				footer: C(() => [h(i, {
					variant: "solid",
					size: "sm",
					onClick: Q
				}, {
					default: C(() => [...t[28] ||= [m("Close", -1)]]),
					_: 1
				})]),
				default: C(() => [q.value ? (_(), f("div", ge, [h(o, {
					variant: "text",
					lines: 4
				})])) : (_(), f(l, { key: 1 }, [p("form", {
					class: "admin-collections__bulk",
					onSubmit: T($, ["prevent"])
				}, [p("label", _e, [t[24] ||= p("span", { class: "admin-collections__label" }, "Bulk add by query", -1), w(p("input", {
					"onUpdate:modelValue": t[5] ||= (e) => J.value = e,
					type: "text",
					class: "admin-collections__input",
					autocomplete: "off",
					placeholder: "e.g. genre:action"
				}, null, 512), [[S, J.value]])]), h(i, {
					variant: "outline",
					size: "sm",
					"left-icon": "plus",
					loading: Y.value,
					onClick: $
				}, {
					default: C(() => [...t[25] ||= [m(" Add ", -1)]]),
					_: 1
				}, 8, ["loading"])], 32), K.value.length === 0 ? (_(), d(s, {
					key: 0,
					icon: "image",
					title: "No items in this collection."
				})) : (_(), f("div", ve, [p("table", ye, [t[27] ||= p("thead", null, [p("tr", null, [p("th", { scope: "col" }, "Title"), p("th", {
					scope: "col",
					class: "admin-collections__actions-col"
				}, "Actions")])], -1), p("tbody", null, [(_(!0), f(l, null, y(K.value, (e) => (_(), f("tr", { key: e.id }, [p("td", null, b(Oe(e)), 1), p("td", null, [h(i, {
					variant: "ghost",
					size: "sm",
					"left-icon": "x",
					"aria-label": `Remove ${Oe(e)}`,
					onClick: (t) => Ee(e)
				}, {
					default: C(() => [...t[26] ||= [m(" Remove ", -1)]]),
					_: 1
				}, 8, ["aria-label", "onClick"])])]))), 128))])])]))], 64))]),
				_: 1
			}, 8, ["modelValue", "title"])
		]));
	}
}), [["__scopeId", "data-v-9f761c7a"]]);
export { E as default };

//# sourceMappingURL=CollectionsPage-DMddKf64.js.map