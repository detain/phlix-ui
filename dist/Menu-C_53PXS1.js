import { n as e } from "./useMessages-ToYaSjFX.js";
import { a as t, r as n } from "./useFocusTrap-BqEcSVwv.js";
import { f as r } from "./messages-Ca6dwCDv.js";
import { Fragment as i, Teleport as a, Transition as o, computed as s, createBlock as c, createCommentVNode as l, createElementBlock as u, createTextVNode as d, createVNode as f, defineComponent as p, nextTick as m, normalizeClass as h, normalizeStyle as g, onBeforeUnmount as _, openBlock as v, ref as y, renderList as b, renderSlot as x, toDisplayString as S, unref as C, useId as w, watch as T, withCtx as E } from "vue";
// src/components/ui/Menu.vue?vue&type=script&setup=true&lang.ts
var D = ["id"], O = [
	"tabindex",
	"aria-disabled",
	"aria-label",
	"onClick",
	"onPointermove"
], k = /*#__PURE__*/ r(/* @__PURE__ */ p({
	__name: "Menu",
	props: {
		items: {},
		open: {
			type: Boolean,
			default: !1
		}
	},
	emits: ["update:open", "select"],
	setup(r, { emit: p }) {
		let { t: k } = e();
		function A(e, t, n) {
			let r = e.length;
			if (r === 0) return -1;
			let i = t;
			for (let t = 0; t < r; t++) if (i = (i + n + r) % r, !e[i]?.disabled) return i;
			return t;
		}
		function j(e, t) {
			return t === "first" ? A(e, -1, 1) : A(e, 0, -1);
		}
		let M = r, N = p, P = w(), F = s(() => `${P}-menu`), I = y(M.open);
		T(() => M.open, (e) => I.value = e), T(I, (e) => N("update:open", e));
		let L = y(null), R = y(null), z = y(-1), B = y(!1), V = y({});
		function H() {
			I.value || (I.value = !0, z.value = j(M.items, "first"), m(() => {
				q(), R.value?.querySelector("[tabindex=\"0\"]")?.focus();
			}));
		}
		function U(e = !0) {
			I.value = !1, z.value = -1, e && L.value?.querySelector("button,[contenteditable]")?.focus?.();
		}
		function W() {
			I.value ? U() : H();
		}
		function G(e) {
			z.value = A(M.items, z.value, e), m(() => {
				R.value?.querySelector("[tabindex=\"0\"]")?.scrollIntoView?.({ block: "nearest" });
			});
		}
		function K(e) {
			let t = M.items[e];
			t && !t.disabled && (N("select", t, e), t.onClick?.(), U());
		}
		function q() {
			if (!L.value) return;
			let e = L.value.getBoundingClientRect(), t = window.innerWidth, n = window.innerHeight, r = R.value?.offsetWidth ?? 200, i = R.value?.offsetHeight ?? 280, a = n - e.bottom;
			B.value = a < i + 4 && e.top > a;
			let o = e.left;
			o + r > t - 8 && (o = t - r - 8), o < 8 && (o = 8);
			let s = B.value ? Math.max(8, e.top - i - 4) : e.bottom + 4;
			V.value = {
				left: `${Math.round(o)}px`,
				top: `${Math.round(s)}px`
			};
		}
		function J(e) {
			I.value || (I.value = !0, z.value = j(M.items, e), m(() => {
				q(), R.value?.querySelector("[tabindex=\"0\"]")?.focus();
			}));
		}
		function Y(e) {
			if (I.value) X(e);
			else {
				if (e.key === "ArrowDown") {
					e.preventDefault(), J("first");
					return;
				}
				if (e.key === "ArrowUp") {
					e.preventDefault(), J("last");
					return;
				}
			}
		}
		function X(e) {
			switch (e.key) {
				case "ArrowDown":
					e.preventDefault(), G(1);
					break;
				case "ArrowUp":
					e.preventDefault(), G(-1);
					break;
				case "Home":
					e.preventDefault(), z.value = j(M.items, "first"), m(() => R.value?.querySelector("[tabindex=\"0\"]")?.scrollIntoView?.({ block: "nearest" }));
					break;
				case "End":
					e.preventDefault(), z.value = j(M.items, "last"), m(() => R.value?.querySelector("[tabindex=\"0\"]")?.scrollIntoView?.({ block: "nearest" }));
					break;
				case "Enter":
				case " ":
					e.preventDefault(), z.value >= 0 && K(z.value);
					break;
				case "Escape":
					e.preventDefault(), U();
					break;
				case "Tab":
					if (n() > 1) {
						e.preventDefault(), G(e.shiftKey ? -1 : 1), m(() => R.value?.querySelector("[tabindex=\"0\"]")?.focus());
						break;
					}
					U(!1);
			}
		}
		function Z(e) {
			I.value && L.value && R.value && !L.value.contains(e.target) && !R.value.contains(e.target) && U();
		}
		return T(I, (e) => {
			e ? document.addEventListener("pointerdown", Z, !0) : document.removeEventListener("pointerdown", Z, !0);
		}), _(() => {
			document.removeEventListener("pointerdown", Z, !0);
		}), t(R, I), (e, t) => (v(), u("div", {
			ref_key: "triggerEl",
			ref: L,
			class: "phlix-menu",
			onClick: W,
			onKeydown: Y
		}, [x(e.$slots, "default", {
			open: I.value,
			toggle: W,
			openMenu: H
		}, void 0, !0), (v(), c(a, { to: "body" }, [f(o, { name: "phlix-menu" }, {
			default: E(() => [I.value ? (v(), u("div", {
				key: 0,
				id: F.value,
				ref_key: "menuEl",
				ref: R,
				class: h(["phlix-menu__list", { "is-flipped": B.value }]),
				style: g(V.value),
				role: "menu",
				onKeydown: X
			}, [(v(!0), u(i, null, b(r.items, (t, n) => (v(), u("button", {
				key: n,
				type: "button",
				class: h(["phlix-menu__item", {
					"is-active": n === z.value,
					"is-danger": t.danger,
					"is-disabled": t.disabled
				}]),
				role: "menuitem",
				tabindex: n === z.value ? 0 : -1,
				"aria-disabled": t.disabled || void 0,
				"aria-label": t.danger ? C(k)("itemActions.dangerSuffix", { label: t.label }) : t.label,
				onClick: (e) => K(n),
				onPointermove: (e) => !t.disabled && (z.value = n)
			}, [x(e.$slots, "item", {
				item: t,
				index: n
			}, () => [d(S(t.label), 1)], !0)], 42, O))), 128))], 46, D)) : l("", !0)]),
			_: 3
		})]))], 544));
	}
}), [["__scopeId", "data-v-8bc516ca"]]);
export { k as t };

//# sourceMappingURL=Menu-C_53PXS1.js.map