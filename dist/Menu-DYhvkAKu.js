import { Fragment as e, Teleport as t, Transition as n, computed as r, createBlock as i, createCommentVNode as ee, createElementBlock as a, createTextVNode as o, createVNode as s, defineComponent as c, mergeModels as l, nextTick as u, normalizeClass as d, normalizeStyle as f, onBeforeUnmount as p, openBlock as m, ref as h, renderList as g, renderSlot as _, toDisplayString as v, unref as y, useId as b, useModel as x, watch as S, withCtx as C } from "vue";
import { n as w } from "./useMessages-DQ3mfOpP.js";
import { a as T, c as te, t as ne } from "./useFocusTrap-P4kHjTIV.js";
import { t as re } from "./useAnchoredPlacement-BQatBxmG.js";
import { n as E, r as D, t as O } from "./listbox-CDmE1tAs.js";
import { t as k } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/components/ui/Menu.vue?vue&type=script&setup=true&lang.ts
var A = ["id"], j = [
	"tabindex",
	"aria-disabled",
	"aria-label",
	"onClick",
	"onPointermove"
], M = /*#__PURE__*/ k(/* @__PURE__ */ c({
	__name: "Menu",
	props: /*@__PURE__*/ l({ items: {} }, {
		open: {
			type: Boolean,
			default: !1
		},
		openModifiers: {}
	}),
	emits: /*@__PURE__*/ l(["select"], ["update:open"]),
	setup(c, { emit: l }) {
		let { t: k } = w(), M = c, N = x(c, "open"), P = l, F = b(), I = r(() => `${F}-menu`), L = h(null), R = h(null), z = h(-1), B = O(), { flipped: V, style: H, updatePosition: U } = re(L, R, {
			gap: 4,
			fallbackWidth: 200,
			fallbackHeight: 280
		}, N), W = !1;
		function G() {
			N.value || (W = !0, N.value = !0, B.dispose(), z.value = E(M.items, "first"));
		}
		function K(e = !0) {
			N.value = !1, z.value = -1, B.dispose(), e && (L.value?.querySelector(ne) ?? L.value?.querySelector("[contenteditable]:not([contenteditable=\"false\"])"))?.focus?.();
		}
		function q() {
			N.value ? K() : G();
		}
		function J(e) {
			z.value = D(M.items, z.value, e), u(() => {
				R.value?.querySelector("[tabindex=\"0\"]")?.scrollIntoView?.({ block: "nearest" });
			});
		}
		function Y(e) {
			let t = M.items[e];
			t && !t.disabled && (P("select", t, e), t.onClick?.(), K());
		}
		function X(e) {
			N.value || (W = !0, N.value = !0, z.value = E(M.items, e));
		}
		function ie(e) {
			if (N.value) Z(e);
			else {
				if (e.key === "ArrowDown") {
					e.preventDefault(), X("first");
					return;
				}
				e.key === "ArrowUp" && (e.preventDefault(), X("last"));
			}
		}
		function Z(e) {
			switch (e.key) {
				case "ArrowDown":
					e.preventDefault(), J(1);
					break;
				case "ArrowUp":
					e.preventDefault(), J(-1);
					break;
				case "Home":
					e.preventDefault(), z.value = E(M.items, "first"), u(() => R.value?.querySelector("[tabindex=\"0\"]")?.scrollIntoView?.({ block: "nearest" }));
					break;
				case "End":
					e.preventDefault(), z.value = E(M.items, "last"), u(() => R.value?.querySelector("[tabindex=\"0\"]")?.scrollIntoView?.({ block: "nearest" }));
					break;
				case "Enter":
				case " ":
					e.preventDefault(), z.value >= 0 && Y(z.value);
					break;
				case "Escape":
					e.preventDefault(), K();
					break;
				case "Tab":
					if (T() > 1) {
						e.preventDefault(), J(e.shiftKey ? -1 : 1), u(() => R.value?.querySelector("[tabindex=\"0\"]")?.focus());
						break;
					}
					K(!1);
					break;
				default: if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
					let t = B.jump(M.items, e.key);
					t >= 0 && (z.value = t, u(() => R.value?.querySelector("[tabindex=\"0\"]")?.scrollIntoView?.({ block: "nearest" })));
				}
			}
		}
		function Q(e) {
			N.value && L.value && R.value && !L.value.contains(e.target) && !R.value.contains(e.target) && K();
		}
		function ae() {
			document.addEventListener("pointerdown", Q, !0), z.value < 0 && (z.value = E(M.items, "first"));
			let e = W;
			W = !1, u(() => {
				U(), e && R.value?.querySelector("[tabindex=\"0\"]")?.focus();
			});
		}
		function $() {
			document.removeEventListener("pointerdown", Q, !0), B.dispose();
		}
		return S(N, (e) => e ? ae() : $(), { immediate: !0 }), p($), te(R, N), (r, l) => (m(), a("div", {
			ref_key: "triggerEl",
			ref: L,
			class: "phlix-menu",
			onClick: q,
			onKeydown: ie
		}, [_(r.$slots, "default", {
			open: N.value,
			toggle: q,
			openMenu: G
		}, void 0, !0), (m(), i(t, { to: "body" }, [s(n, { name: "phlix-menu" }, {
			default: C(() => [N.value ? (m(), a("div", {
				key: 0,
				id: I.value,
				ref_key: "menuEl",
				ref: R,
				class: d(["phlix-menu__list", { "is-flipped": y(V) }]),
				style: f(y(H)),
				role: "menu",
				onKeydown: Z
			}, [(m(!0), a(e, null, g(c.items, (e, t) => (m(), a("button", {
				key: t,
				type: "button",
				class: d(["phlix-menu__item", {
					"is-active": t === z.value,
					"is-danger": e.danger,
					"is-disabled": e.disabled
				}]),
				role: "menuitem",
				tabindex: t === z.value ? 0 : -1,
				"aria-disabled": e.disabled || void 0,
				"aria-label": e.danger ? y(k)("itemActions.dangerSuffix", { label: e.label }) : e.label,
				onClick: (e) => Y(t),
				onPointermove: (n) => !e.disabled && (z.value = t)
			}, [_(r.$slots, "item", {
				item: e,
				index: t
			}, () => [o(v(e.label), 1)], !0)], 42, j))), 128))], 46, A)) : ee("", !0)]),
			_: 3
		})]))], 544));
	}
}), [["__scopeId", "data-v-418bab94"]]);
export { M as t };

//# sourceMappingURL=Menu-DYhvkAKu.js.map