import { Fragment as e, Teleport as t, Transition as n, computed as r, createBlock as i, createCommentVNode as ee, createElementBlock as a, createTextVNode as o, createVNode as s, defineComponent as c, mergeModels as l, nextTick as u, normalizeClass as d, normalizeStyle as f, onBeforeUnmount as p, openBlock as m, ref as h, renderList as g, renderSlot as _, toDisplayString as v, unref as y, useId as b, useModel as x, watch as S, withCtx as C } from "vue";
import { n as w } from "./useMessages-jvpG1uPT.js";
import { a as T, c as E, t as te } from "./useFocusTrap-Bhq5su6N.js";
import { t as ne } from "./useAnchoredPlacement-BQatBxmG.js";
import { n as D, r as re, t as ie } from "./listbox-CDmE1tAs.js";
import { t as O } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/components/ui/Menu.vue?vue&type=script&setup=true&lang.ts
var k = ["id"], A = [
	"tabindex",
	"aria-disabled",
	"aria-label",
	"onClick",
	"onPointermove"
], j = /*#__PURE__*/ O(/* @__PURE__ */ c({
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
		let { t: O } = w(), j = c, M = x(c, "open"), N = l, P = b(), F = r(() => `${P}-menu`), I = h(null), L = h(null), R = h(-1), z = ie(), { flipped: B, style: V, updatePosition: H } = ne(I, L, {
			gap: 4,
			fallbackWidth: 200,
			fallbackHeight: 280
		}, M), U = !1;
		function W() {
			M.value || (U = !0, M.value = !0, z.dispose(), R.value = D(j.items, "first"));
		}
		function G(e = !0) {
			M.value = !1, R.value = -1, z.dispose(), e && (I.value?.querySelector(te) ?? I.value?.querySelector("[contenteditable]:not([contenteditable=\"false\"])"))?.focus?.();
		}
		function K() {
			M.value ? G() : W();
		}
		function q() {
			L.value?.querySelector("[tabindex=\"0\"]")?.scrollIntoView?.({ block: "nearest" });
		}
		function J(e) {
			R.value = re(j.items, R.value, e), u(q);
		}
		function Y(e) {
			let t = j.items[e];
			t && !t.disabled && (N("select", t, e), t.onClick?.(), G());
		}
		function X(e) {
			M.value || (U = !0, M.value = !0, R.value = D(j.items, e));
		}
		function ae(e) {
			if (M.value) Z(e);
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
					e.preventDefault(), R.value = D(j.items, "first"), u(q);
					break;
				case "End":
					e.preventDefault(), R.value = D(j.items, "last"), u(q);
					break;
				case "Enter":
				case " ":
					e.preventDefault(), R.value >= 0 && Y(R.value);
					break;
				case "Escape":
					e.preventDefault(), G();
					break;
				case "Tab":
					if (T() > 1) {
						e.preventDefault(), J(e.shiftKey ? -1 : 1), u(() => L.value?.querySelector("[tabindex=\"0\"]")?.focus());
						break;
					}
					G(!1);
					break;
				default: if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
					let t = z.jump(j.items, e.key);
					t >= 0 && (R.value = t, u(q));
				}
			}
		}
		function Q(e) {
			M.value && I.value && L.value && !I.value.contains(e.target) && !L.value.contains(e.target) && G();
		}
		function oe() {
			document.addEventListener("pointerdown", Q, !0), R.value < 0 && (R.value = D(j.items, "first"));
			let e = U;
			U = !1, u(() => {
				H(), e && L.value?.querySelector("[tabindex=\"0\"]")?.focus();
			});
		}
		function $() {
			document.removeEventListener("pointerdown", Q, !0), z.dispose();
		}
		return S(M, (e) => e ? oe() : $(), { immediate: !0 }), p($), E(L, M), (r, l) => (m(), a("div", {
			ref_key: "triggerEl",
			ref: I,
			class: "phlix-menu",
			onClick: K,
			onKeydown: ae
		}, [_(r.$slots, "default", {
			open: M.value,
			toggle: K,
			openMenu: W
		}, void 0, !0), (m(), i(t, { to: "body" }, [s(n, { name: "phlix-menu" }, {
			default: C(() => [M.value ? (m(), a("div", {
				key: 0,
				id: F.value,
				ref_key: "menuEl",
				ref: L,
				class: d(["phlix-menu__list", { "is-flipped": y(B) }]),
				style: f(y(V)),
				role: "menu",
				onKeydown: Z
			}, [(m(!0), a(e, null, g(c.items, (e, t) => (m(), a("button", {
				key: t,
				type: "button",
				class: d(["phlix-menu__item", {
					"is-active": t === R.value,
					"is-danger": e.danger,
					"is-disabled": e.disabled
				}]),
				role: "menuitem",
				tabindex: t === R.value ? 0 : -1,
				"aria-disabled": e.disabled || void 0,
				"aria-label": e.danger ? y(O)("itemActions.dangerSuffix", { label: e.label }) : e.label,
				onClick: (e) => Y(t),
				onPointermove: (e) => function(e) {
					j.items[e]?.disabled || (R.value = e, u(q));
				}(t)
			}, [_(r.$slots, "item", {
				item: e,
				index: t
			}, () => [o(v(e.label), 1)], !0)], 42, A))), 128))], 46, k)) : ee("", !0)]),
			_: 3
		})]))], 544));
	}
}), [["__scopeId", "data-v-c81c8fbb"]]);
export { j as t };

//# sourceMappingURL=Menu-DVE7-yQD.js.map