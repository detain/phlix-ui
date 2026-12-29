import { Fragment as e, Teleport as t, Transition as n, computed as r, createBlock as i, createCommentVNode as a, createElementBlock as o, createTextVNode as s, createVNode as c, defineComponent as l, mergeModels as u, nextTick as d, normalizeClass as f, normalizeStyle as p, onBeforeUnmount as ee, openBlock as m, ref as h, renderList as g, renderSlot as _, toDisplayString as v, unref as y, useId as b, useModel as x, watch as S, withCtx as C } from "vue";
import { n as w } from "./useMessages-Io0kI8ve.js";
import { a as T, r as E } from "./useFocusTrap-DIGnCghz.js";
import { t as D } from "./useAnchoredPlacement-BQatBxmG.js";
import { n as O, r as te, t as ne } from "./listbox-CDmE1tAs.js";
import { f as k } from "./messages-DK5SZmXa.js";
// src/components/ui/Menu.vue?vue&type=script&setup=true&lang.ts
var A = ["id"], j = [
	"tabindex",
	"aria-disabled",
	"aria-label",
	"onClick",
	"onPointermove"
], M = /*#__PURE__*/ k(/* @__PURE__ */ l({
	__name: "Menu",
	props: /*@__PURE__*/ u({ items: {} }, {
		open: {
			type: Boolean,
			default: !1
		},
		openModifiers: {}
	}),
	emits: /*@__PURE__*/ u(["select"], ["update:open"]),
	setup(l, { emit: u }) {
		let { t: k } = w(), M = l, N = x(l, "open"), P = u, F = b(), I = r(() => `${F}-menu`), L = h(null), R = h(null), z = h(-1), B = ne(), { flipped: V, style: H, updatePosition: U } = D(L, R, {
			gap: 4,
			fallbackWidth: 200,
			fallbackHeight: 280
		}, N), W = !1;
		function G() {
			N.value || (W = !0, N.value = !0, B.dispose(), z.value = O(M.items, "first"));
		}
		function K(e = !0) {
			N.value = !1, z.value = -1, B.dispose(), e && L.value?.querySelector("button,[contenteditable]")?.focus?.();
		}
		function q() {
			N.value ? K() : G();
		}
		function J(e) {
			z.value = te(M.items, z.value, e), d(() => {
				R.value?.querySelector("[tabindex=\"0\"]")?.scrollIntoView?.({ block: "nearest" });
			});
		}
		function Y(e) {
			let t = M.items[e];
			t && !t.disabled && (P("select", t, e), t.onClick?.(), K());
		}
		function X(e) {
			N.value || (W = !0, N.value = !0, z.value = O(M.items, e));
		}
		function re(e) {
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
					e.preventDefault(), z.value = O(M.items, "first"), d(() => R.value?.querySelector("[tabindex=\"0\"]")?.scrollIntoView?.({ block: "nearest" }));
					break;
				case "End":
					e.preventDefault(), z.value = O(M.items, "last"), d(() => R.value?.querySelector("[tabindex=\"0\"]")?.scrollIntoView?.({ block: "nearest" }));
					break;
				case "Enter":
				case " ":
					e.preventDefault(), z.value >= 0 && Y(z.value);
					break;
				case "Escape":
					e.preventDefault(), K();
					break;
				case "Tab":
					if (E() > 1) {
						e.preventDefault(), J(e.shiftKey ? -1 : 1), d(() => R.value?.querySelector("[tabindex=\"0\"]")?.focus());
						break;
					}
					K(!1);
					break;
				default: if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
					let t = B.jump(M.items, e.key);
					t >= 0 && (z.value = t, d(() => R.value?.querySelector("[tabindex=\"0\"]")?.scrollIntoView?.({ block: "nearest" })));
				}
			}
		}
		function Q(e) {
			N.value && L.value && R.value && !L.value.contains(e.target) && !R.value.contains(e.target) && K();
		}
		function ie() {
			document.addEventListener("pointerdown", Q, !0), z.value < 0 && (z.value = O(M.items, "first"));
			let e = W;
			W = !1, d(() => {
				U(), e && R.value?.querySelector("[tabindex=\"0\"]")?.focus();
			});
		}
		function $() {
			document.removeEventListener("pointerdown", Q, !0), B.dispose();
		}
		return S(N, (e) => e ? ie() : $(), { immediate: !0 }), ee($), T(R, N), (r, u) => (m(), o("div", {
			ref_key: "triggerEl",
			ref: L,
			class: "phlix-menu",
			onClick: q,
			onKeydown: re
		}, [_(r.$slots, "default", {
			open: N.value,
			toggle: q,
			openMenu: G
		}, void 0, !0), (m(), i(t, { to: "body" }, [c(n, { name: "phlix-menu" }, {
			default: C(() => [N.value ? (m(), o("div", {
				key: 0,
				id: I.value,
				ref_key: "menuEl",
				ref: R,
				class: f(["phlix-menu__list", { "is-flipped": y(V) }]),
				style: p(y(H)),
				role: "menu",
				onKeydown: Z
			}, [(m(!0), o(e, null, g(l.items, (e, t) => (m(), o("button", {
				key: t,
				type: "button",
				class: f(["phlix-menu__item", {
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
			}, () => [s(v(e.label), 1)], !0)], 42, j))), 128))], 46, A)) : a("", !0)]),
			_: 3
		})]))], 544));
	}
}), [["__scopeId", "data-v-ac743d34"]]);
export { M as t };

//# sourceMappingURL=Menu-BnoMQ5Lq.js.map