import { n as e } from "./useMessages-Cv_c630o.js";
import { a as t, r as n } from "./useFocusTrap-BqEcSVwv.js";
import { t as r } from "./useAnchoredPlacement-CXwj2tEU.js";
import { f as i } from "./messages-otwvvF1J.js";
import { Fragment as a, Teleport as o, Transition as s, computed as c, createBlock as l, createCommentVNode as u, createElementBlock as d, createTextVNode as f, createVNode as ee, defineComponent as p, nextTick as m, normalizeClass as h, normalizeStyle as g, onBeforeUnmount as _, openBlock as v, ref as y, renderList as b, renderSlot as x, toDisplayString as S, unref as C, useId as w, watch as T, withCtx as E } from "vue";
// src/components/ui/Menu.vue?vue&type=script&setup=true&lang.ts
var D = ["id"], O = [
	"tabindex",
	"aria-disabled",
	"aria-label",
	"onClick",
	"onPointermove"
], k = /*#__PURE__*/ i(/* @__PURE__ */ p({
	__name: "Menu",
	props: {
		items: {},
		open: {
			type: Boolean,
			default: !1
		}
	},
	emits: ["update:open", "select"],
	setup(i, { emit: p }) {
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
		let M = i, N = p, P = w(), F = c(() => `${P}-menu`), I = y(M.open);
		T(() => M.open, (e) => I.value = e), T(I, (e) => N("update:open", e));
		let L = y(null), R = y(null), z = y(-1), { flipped: B, style: V, updatePosition: H } = r(L, R, {
			gap: 4,
			fallbackWidth: 200,
			fallbackHeight: 280
		}, I), U = !1;
		function W() {
			I.value || (U = !0, I.value = !0, z.value = j(M.items, "first"));
		}
		function G(e = !0) {
			I.value = !1, z.value = -1, e && L.value?.querySelector("button,[contenteditable]")?.focus?.();
		}
		function K() {
			I.value ? G() : W();
		}
		function q(e) {
			z.value = A(M.items, z.value, e), m(() => {
				R.value?.querySelector("[tabindex=\"0\"]")?.scrollIntoView?.({ block: "nearest" });
			});
		}
		function J(e) {
			let t = M.items[e];
			t && !t.disabled && (N("select", t, e), t.onClick?.(), G());
		}
		function Y(e) {
			I.value || (U = !0, I.value = !0, z.value = j(M.items, e));
		}
		function X(e) {
			if (I.value) Z(e);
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
					e.preventDefault(), z.value = j(M.items, "first"), m(() => R.value?.querySelector("[tabindex=\"0\"]")?.scrollIntoView?.({ block: "nearest" }));
					break;
				case "End":
					e.preventDefault(), z.value = j(M.items, "last"), m(() => R.value?.querySelector("[tabindex=\"0\"]")?.scrollIntoView?.({ block: "nearest" }));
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
						e.preventDefault(), q(e.shiftKey ? -1 : 1), m(() => R.value?.querySelector("[tabindex=\"0\"]")?.focus());
						break;
					}
					G(!1);
			}
		}
		function Q(e) {
			I.value && L.value && R.value && !L.value.contains(e.target) && !R.value.contains(e.target) && G();
		}
		function te() {
			document.addEventListener("pointerdown", Q, !0), z.value < 0 && (z.value = j(M.items, "first"));
			let e = U;
			U = !1, m(() => {
				H(), e && R.value?.querySelector("[tabindex=\"0\"]")?.focus();
			});
		}
		function $() {
			document.removeEventListener("pointerdown", Q, !0);
		}
		return T(I, (e) => e ? te() : $(), { immediate: !0 }), _($), t(R, I), (e, t) => (v(), d("div", {
			ref_key: "triggerEl",
			ref: L,
			class: "phlix-menu",
			onClick: K,
			onKeydown: X
		}, [x(e.$slots, "default", {
			open: I.value,
			toggle: K,
			openMenu: W
		}, void 0, !0), (v(), l(o, { to: "body" }, [ee(s, { name: "phlix-menu" }, {
			default: E(() => [I.value ? (v(), d("div", {
				key: 0,
				id: F.value,
				ref_key: "menuEl",
				ref: R,
				class: h(["phlix-menu__list", { "is-flipped": C(B) }]),
				style: g(C(V)),
				role: "menu",
				onKeydown: Z
			}, [(v(!0), d(a, null, b(i.items, (t, n) => (v(), d("button", {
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
				onClick: (e) => J(n),
				onPointermove: (e) => !t.disabled && (z.value = n)
			}, [x(e.$slots, "item", {
				item: t,
				index: n
			}, () => [f(S(t.label), 1)], !0)], 42, O))), 128))], 46, D)) : u("", !0)]),
			_: 3
		})]))], 544));
	}
}), [["__scopeId", "data-v-e760b932"]]);
export { k as t };

//# sourceMappingURL=Menu-B58xJZYM.js.map