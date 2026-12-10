import { n as e } from "./useMessages-YyT0f4xD.js";
import { a as t, r as n } from "./useFocusTrap-COFjLSDs.js";
import { t as r } from "./useAnchoredPlacement-CXwj2tEU.js";
import { f as i } from "./messages-CJrHtZON.js";
import { Fragment as a, Teleport as o, Transition as s, computed as c, createBlock as l, createCommentVNode as u, createElementBlock as d, createTextVNode as f, createVNode as p, defineComponent as m, mergeModels as h, nextTick as g, normalizeClass as _, normalizeStyle as v, onBeforeUnmount as y, openBlock as b, ref as x, renderList as ee, renderSlot as S, toDisplayString as C, unref as w, useId as T, useModel as E, watch as D, withCtx as O } from "vue";
// src/components/ui/Menu.vue?vue&type=script&setup=true&lang.ts
var k = ["id"], te = [
	"tabindex",
	"aria-disabled",
	"aria-label",
	"onClick",
	"onPointermove"
], A = /*#__PURE__*/ i(/* @__PURE__ */ m({
	__name: "Menu",
	props: /*@__PURE__*/ h({ items: {} }, {
		open: {
			type: Boolean,
			default: !1
		},
		openModifiers: {}
	}),
	emits: /*@__PURE__*/ h(["select"], ["update:open"]),
	setup(i, { emit: m }) {
		let { t: h } = e();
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
		let M = i, N = E(i, "open"), P = m, F = T(), I = c(() => `${F}-menu`), L = x(null), R = x(null), z = x(-1), { flipped: B, style: V, updatePosition: H } = r(L, R, {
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
			z.value = A(M.items, z.value, e), g(() => {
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
				if (e.key === "ArrowUp") {
					e.preventDefault(), Y("last");
					return;
				}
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
					e.preventDefault(), z.value = j(M.items, "first"), g(() => R.value?.querySelector("[tabindex=\"0\"]")?.scrollIntoView?.({ block: "nearest" }));
					break;
				case "End":
					e.preventDefault(), z.value = j(M.items, "last"), g(() => R.value?.querySelector("[tabindex=\"0\"]")?.scrollIntoView?.({ block: "nearest" }));
					break;
				case "Enter":
				case " ":
					e.preventDefault(), z.value >= 0 && J(z.value);
					break;
				case "Escape":
					e.preventDefault(), G();
					break;
				case "Tab":
					if (n() > 1) {
						e.preventDefault(), q(e.shiftKey ? -1 : 1), g(() => R.value?.querySelector("[tabindex=\"0\"]")?.focus());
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
			U = !1, g(() => {
				H(), e && R.value?.querySelector("[tabindex=\"0\"]")?.focus();
			});
		}
		function $() {
			document.removeEventListener("pointerdown", Q, !0);
		}
		return D(N, (e) => e ? ne() : $(), { immediate: !0 }), y($), t(R, N), (e, t) => (b(), d("div", {
			ref_key: "triggerEl",
			ref: L,
			class: "phlix-menu",
			onClick: K,
			onKeydown: X
		}, [S(e.$slots, "default", {
			open: N.value,
			toggle: K,
			openMenu: W
		}, void 0, !0), (b(), l(o, { to: "body" }, [p(s, { name: "phlix-menu" }, {
			default: O(() => [N.value ? (b(), d("div", {
				key: 0,
				id: I.value,
				ref_key: "menuEl",
				ref: R,
				class: _(["phlix-menu__list", { "is-flipped": w(B) }]),
				style: v(w(V)),
				role: "menu",
				onKeydown: Z
			}, [(b(!0), d(a, null, ee(i.items, (t, n) => (b(), d("button", {
				key: n,
				type: "button",
				class: _(["phlix-menu__item", {
					"is-active": n === z.value,
					"is-danger": t.danger,
					"is-disabled": t.disabled
				}]),
				role: "menuitem",
				tabindex: n === z.value ? 0 : -1,
				"aria-disabled": t.disabled || void 0,
				"aria-label": t.danger ? w(h)("itemActions.dangerSuffix", { label: t.label }) : t.label,
				onClick: (e) => J(n),
				onPointermove: (e) => !t.disabled && (z.value = n)
			}, [S(e.$slots, "item", {
				item: t,
				index: n
			}, () => [f(C(t.label), 1)], !0)], 42, te))), 128))], 46, k)) : u("", !0)]),
			_: 3
		})]))], 544));
	}
}), [["__scopeId", "data-v-6dbc281c"]]);
export { A as t };

//# sourceMappingURL=Menu-D-Zrss3K.js.map