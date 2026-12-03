import { n as e } from "./useMessages-ToYaSjFX.js";
import { a as t, r as n } from "./useFocusTrap-BqEcSVwv.js";
import { t as r } from "./useAnchoredPlacement-CXwj2tEU.js";
import { f as i } from "./messages-Ca6dwCDv.js";
import { Fragment as a, Teleport as o, Transition as s, computed as c, createBlock as l, createCommentVNode as u, createElementBlock as d, createTextVNode as f, createVNode as p, defineComponent as m, nextTick as h, normalizeClass as g, normalizeStyle as _, onBeforeUnmount as v, openBlock as y, ref as b, renderList as x, renderSlot as S, toDisplayString as C, unref as w, useId as T, watch as E, withCtx as D } from "vue";
// src/components/ui/Menu.vue?vue&type=script&setup=true&lang.ts
var O = ["id"], k = [
	"tabindex",
	"aria-disabled",
	"aria-label",
	"onClick",
	"onPointermove"
], A = /*#__PURE__*/ i(/* @__PURE__ */ m({
	__name: "Menu",
	props: {
		items: {},
		open: {
			type: Boolean,
			default: !1
		}
	},
	emits: ["update:open", "select"],
	setup(i, { emit: m }) {
		let { t: A } = e();
		function j(e, t, n) {
			let r = e.length;
			if (r === 0) return -1;
			let i = t;
			for (let t = 0; t < r; t++) if (i = (i + n + r) % r, !e[i]?.disabled) return i;
			return t;
		}
		function M(e, t) {
			return t === "first" ? j(e, -1, 1) : j(e, 0, -1);
		}
		let N = i, P = m, F = T(), I = c(() => `${F}-menu`), L = b(N.open);
		E(() => N.open, (e) => L.value = e), E(L, (e) => P("update:open", e));
		let R = b(null), z = b(null), B = b(-1), { flipped: V, style: H, updatePosition: U } = r(R, z, {
			gap: 4,
			fallbackWidth: 200,
			fallbackHeight: 280
		}, L);
		function W() {
			L.value || (L.value = !0, B.value = M(N.items, "first"), h(() => {
				U(), z.value?.querySelector("[tabindex=\"0\"]")?.focus();
			}));
		}
		function G(e = !0) {
			L.value = !1, B.value = -1, e && R.value?.querySelector("button,[contenteditable]")?.focus?.();
		}
		function K() {
			L.value ? G() : W();
		}
		function q(e) {
			B.value = j(N.items, B.value, e), h(() => {
				z.value?.querySelector("[tabindex=\"0\"]")?.scrollIntoView?.({ block: "nearest" });
			});
		}
		function J(e) {
			let t = N.items[e];
			t && !t.disabled && (P("select", t, e), t.onClick?.(), G());
		}
		function Y(e) {
			L.value || (L.value = !0, B.value = M(N.items, e), h(() => {
				U(), z.value?.querySelector("[tabindex=\"0\"]")?.focus();
			}));
		}
		function X(e) {
			if (L.value) Z(e);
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
					e.preventDefault(), B.value = M(N.items, "first"), h(() => z.value?.querySelector("[tabindex=\"0\"]")?.scrollIntoView?.({ block: "nearest" }));
					break;
				case "End":
					e.preventDefault(), B.value = M(N.items, "last"), h(() => z.value?.querySelector("[tabindex=\"0\"]")?.scrollIntoView?.({ block: "nearest" }));
					break;
				case "Enter":
				case " ":
					e.preventDefault(), B.value >= 0 && J(B.value);
					break;
				case "Escape":
					e.preventDefault(), G();
					break;
				case "Tab":
					if (n() > 1) {
						e.preventDefault(), q(e.shiftKey ? -1 : 1), h(() => z.value?.querySelector("[tabindex=\"0\"]")?.focus());
						break;
					}
					G(!1);
			}
		}
		function Q(e) {
			L.value && R.value && z.value && !R.value.contains(e.target) && !z.value.contains(e.target) && G();
		}
		return E(L, (e) => {
			e ? document.addEventListener("pointerdown", Q, !0) : document.removeEventListener("pointerdown", Q, !0);
		}), v(() => {
			document.removeEventListener("pointerdown", Q, !0);
		}), t(z, L), (e, t) => (y(), d("div", {
			ref_key: "triggerEl",
			ref: R,
			class: "phlix-menu",
			onClick: K,
			onKeydown: X
		}, [S(e.$slots, "default", {
			open: L.value,
			toggle: K,
			openMenu: W
		}, void 0, !0), (y(), l(o, { to: "body" }, [p(s, { name: "phlix-menu" }, {
			default: D(() => [L.value ? (y(), d("div", {
				key: 0,
				id: I.value,
				ref_key: "menuEl",
				ref: z,
				class: g(["phlix-menu__list", { "is-flipped": w(V) }]),
				style: _(w(H)),
				role: "menu",
				onKeydown: Z
			}, [(y(!0), d(a, null, x(i.items, (t, n) => (y(), d("button", {
				key: n,
				type: "button",
				class: g(["phlix-menu__item", {
					"is-active": n === B.value,
					"is-danger": t.danger,
					"is-disabled": t.disabled
				}]),
				role: "menuitem",
				tabindex: n === B.value ? 0 : -1,
				"aria-disabled": t.disabled || void 0,
				"aria-label": t.danger ? w(A)("itemActions.dangerSuffix", { label: t.label }) : t.label,
				onClick: (e) => J(n),
				onPointermove: (e) => !t.disabled && (B.value = n)
			}, [S(e.$slots, "item", {
				item: t,
				index: n
			}, () => [f(C(t.label), 1)], !0)], 42, k))), 128))], 46, O)) : u("", !0)]),
			_: 3
		})]))], 544));
	}
}), [["__scopeId", "data-v-4639f8dd"]]);
export { A as t };

//# sourceMappingURL=Menu-CcTgjO_W.js.map