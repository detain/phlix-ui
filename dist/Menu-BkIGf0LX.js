import { Fragment as e, Teleport as t, Transition as n, computed as r, createBlock as i, createCommentVNode as a, createElementBlock as o, createTextVNode as s, createVNode as c, defineComponent as l, mergeModels as u, nextTick as d, normalizeClass as f, normalizeStyle as p, onBeforeUnmount as m, openBlock as h, ref as g, renderList as _, renderSlot as v, toDisplayString as y, unref as b, useId as ee, useModel as x, watch as S, withCtx as C } from "vue";
import { n as w } from "./useMessages-CyjUQgsH.js";
import { a as T, r as E } from "./useFocusTrap-DfJZHafb.js";
import { t as D } from "./useAnchoredPlacement-BQatBxmG.js";
import { f as O } from "./messages-DNOvS52D.js";
// src/components/ui/Menu.vue?vue&type=script&setup=true&lang.ts
var k = ["id"], te = [
	"tabindex",
	"aria-disabled",
	"aria-label",
	"onClick",
	"onPointermove"
], A = /*#__PURE__*/ O(/* @__PURE__ */ l({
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
		let { t: O } = w();
		function A(e, t, n) {
			let r = e.length;
			if (r === 0) return -1;
			let i = t;
			for (let t = 0; t < r; t++) if (i = (i + n + r) % r, !e[i]?.disabled) return i;
			return t;
		}
		function j(e, t) {
			if (t === "first") return A(e, -1, 1);
			for (let t = e.length - 1; t >= 0; t--) if (!e[t]?.disabled) return t;
			return -1;
		}
		let M = l, N = x(l, "open"), P = u, F = ee(), I = r(() => `${F}-menu`), L = g(null), R = g(null), z = g(-1), { flipped: B, style: V, updatePosition: H } = D(L, R, {
			gap: 4,
			fallbackWidth: 200,
			fallbackHeight: 280
		}, N), U = !1;
		function W() {
			N.value || (U = !0, N.value = !0, z.value = j(M.items, "first"));
		}
		function G(e = !0) {
			N.value = !1, z.value = -1, e && L.value?.querySelector("button,[contenteditable]")?.focus?.();
		}
		function K() {
			N.value ? G() : W();
		}
		function q(e) {
			z.value = A(M.items, z.value, e), d(() => {
				R.value?.querySelector("[tabindex=\"0\"]")?.scrollIntoView?.({ block: "nearest" });
			});
		}
		function J(e) {
			let t = M.items[e];
			t && !t.disabled && (P("select", t, e), t.onClick?.(), G());
		}
		function Y(e) {
			N.value || (U = !0, N.value = !0, z.value = j(M.items, e));
		}
		function X(e) {
			if (N.value) Z(e);
			else {
				if (e.key === "ArrowDown") {
					e.preventDefault(), Y("first");
					return;
				}
				e.key === "ArrowUp" && (e.preventDefault(), Y("last"));
			}
		}
		function Z(e) {
			switch (e.key) {
				case "ArrowDown":
					e.preventDefault(), q(1);
					break;
				case "ArrowUp":
					e.preventDefault(), q(-1);
					break;
				case "Home":
					e.preventDefault(), z.value = j(M.items, "first"), d(() => R.value?.querySelector("[tabindex=\"0\"]")?.scrollIntoView?.({ block: "nearest" }));
					break;
				case "End":
					e.preventDefault(), z.value = j(M.items, "last"), d(() => R.value?.querySelector("[tabindex=\"0\"]")?.scrollIntoView?.({ block: "nearest" }));
					break;
				case "Enter":
				case " ":
					e.preventDefault(), z.value >= 0 && J(z.value);
					break;
				case "Escape":
					e.preventDefault(), G();
					break;
				case "Tab":
					if (E() > 1) {
						e.preventDefault(), q(e.shiftKey ? -1 : 1), d(() => R.value?.querySelector("[tabindex=\"0\"]")?.focus());
						break;
					}
					G(!1);
			}
		}
		function Q(e) {
			N.value && L.value && R.value && !L.value.contains(e.target) && !R.value.contains(e.target) && G();
		}
		function ne() {
			document.addEventListener("pointerdown", Q, !0), z.value < 0 && (z.value = j(M.items, "first"));
			let e = U;
			U = !1, d(() => {
				H(), e && R.value?.querySelector("[tabindex=\"0\"]")?.focus();
			});
		}
		function $() {
			document.removeEventListener("pointerdown", Q, !0);
		}
		return S(N, (e) => e ? ne() : $(), { immediate: !0 }), m($), T(R, N), (r, u) => (h(), o("div", {
			ref_key: "triggerEl",
			ref: L,
			class: "phlix-menu",
			onClick: K,
			onKeydown: X
		}, [v(r.$slots, "default", {
			open: N.value,
			toggle: K,
			openMenu: W
		}, void 0, !0), (h(), i(t, { to: "body" }, [c(n, { name: "phlix-menu" }, {
			default: C(() => [N.value ? (h(), o("div", {
				key: 0,
				id: I.value,
				ref_key: "menuEl",
				ref: R,
				class: f(["phlix-menu__list", { "is-flipped": b(B) }]),
				style: p(b(V)),
				role: "menu",
				onKeydown: Z
			}, [(h(!0), o(e, null, _(l.items, (e, t) => (h(), o("button", {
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
				"aria-label": e.danger ? b(O)("itemActions.dangerSuffix", { label: e.label }) : e.label,
				onClick: (e) => J(t),
				onPointermove: (n) => !e.disabled && (z.value = t)
			}, [v(r.$slots, "item", {
				item: e,
				index: t
			}, () => [s(y(e.label), 1)], !0)], 42, te))), 128))], 46, k)) : a("", !0)]),
			_: 3
		})]))], 544));
	}
}), [["__scopeId", "data-v-6dbc281c"]]);
export { A as t };

//# sourceMappingURL=Menu-BkIGf0LX.js.map