import { Fragment as e, Teleport as t, computed as n, createBlock as r, createCommentVNode as i, createElementBlock as a, createElementVNode as o, createTextVNode as s, createVNode as ee, defineComponent as c, mergeModels as l, nextTick as u, normalizeClass as d, normalizeStyle as f, onBeforeUnmount as te, openBlock as p, ref as m, renderList as ne, toDisplayString as h, unref as g, useId as _, useModel as v, vShow as y, watch as b, withDirectives as x } from "vue";
import { n as S, t as C } from "./Icon-CkPyiVbe.js";
import { i as re, n as w, r as ie } from "./listbox-CDmE1tAs.js";
import { t as ae } from "./useAnchoredPlacement-BQatBxmG.js";
import { c as T } from "./useFocusTrap-Ckdbygze.js";
import { n as E } from "./useMessages-Czz1alkl.js";
// src/components/ui/Select.vue?vue&type=script&setup=true&lang.ts
var oe = [
	"aria-expanded",
	"aria-controls",
	"aria-activedescendant",
	"aria-label",
	"disabled"
], se = ["id", "aria-label"], D = {
	key: 0,
	class: "phlix-select__empty",
	role: "presentation"
}, O = [
	"id",
	"aria-selected",
	"aria-disabled",
	"onClick",
	"onPointermove"
], k = { class: "phlix-select__check" }, A = /*#__PURE__*/ S(/* @__PURE__ */ c({
	__name: "Select",
	props: /*@__PURE__*/ l({
		modelValue: {},
		options: {},
		placeholder: {},
		label: {},
		disabled: {
			type: Boolean,
			default: !1
		},
		tone: { default: "default" }
	}, {
		open: {
			type: Boolean,
			default: !1
		},
		openModifiers: {}
	}),
	emits: /*@__PURE__*/ l(["update:modelValue", "change"], ["update:open"]),
	setup(c, { expose: l, emit: S }) {
		let A = c, { t: j } = E(), M = S, N = n(() => re(A.options)), P = _(), F = m(!1), I = m(-1), L = m(null), R = m(null), z = m(null), B = "", V, H = v(c, "open"), U = n(() => N.value.findIndex((e) => e.value === A.modelValue));
		b(H, (e) => {
			e && !F.value ? Y() : !e && F.value && X();
		}, { immediate: !0 });
		let W = n(() => N.value[U.value]?.label ?? ""), G = n(() => I.value >= 0 ? `${P}-opt-${I.value}` : void 0), { flipped: K, style: q, updatePosition: ce } = ae(R, z, {
			gap: 4,
			fallbackWidth: 200,
			fallbackHeight: 280
		}, F);
		l({
			toggleMenu: function() {
				F.value ? X() : Y();
			},
			flipped: K
		});
		let J = m(""), le = n(() => J.value ? {
			...q.value,
			minWidth: J.value
		} : q.value);
		T(z, F);
		function Y() {
			A.disabled || F.value || (F.value = !0, H.value = !0, I.value = U.value >= 0 ? U.value : w(N.value, "first"), u(() => {
				let e = R.value?.getBoundingClientRect();
				e && (J.value = `${e.width}px`), ce(), Q();
			}));
		}
		function X() {
			F.value = !1, H.value = !1;
		}
		function Z(e) {
			let t = N.value[e];
			t && !t.disabled && (t.value !== A.modelValue && (M("update:modelValue", t.value), M("change", t.value)), X(), R.value?.focus());
		}
		function ue(e) {
			I.value = ie(N.value, I.value, e), u(Q);
		}
		function Q() {
			(z.value?.querySelector(".is-active"))?.scrollIntoView?.({ block: "nearest" });
		}
		function de(e) {
			if (!A.disabled) switch (e.key) {
				case "ArrowDown":
				case "ArrowUp": {
					if (!F.value) {
						e.preventDefault(), Y();
						break;
					}
					let t = e.key === "ArrowDown";
					if (N.value.length === 0 || I.value < 0 || I.value === w(N.value, t ? "last" : "first")) {
						X();
						break;
					}
					e.preventDefault(), ue(t ? 1 : -1);
					break;
				}
				case "Home":
					F.value && (e.preventDefault(), I.value = w(N.value, "first"), u(Q));
					break;
				case "End":
					F.value && (e.preventDefault(), I.value = w(N.value, "last"), u(Q));
					break;
				case "Enter":
				case " ":
					e.preventDefault(), F.value && I.value >= 0 ? Z(I.value) : Y();
					break;
				case "Escape":
					F.value ? (e.preventDefault(), X()) : (e.preventDefault(), R.value?.focus());
					break;
				case "Tab":
					X();
					break;
				default: e.key.length !== 1 || e.metaKey || e.ctrlKey || e.altKey || et(e.key);
			}
		}
		function et(e) {
			F.value || Y(), B += e.toLowerCase(), clearTimeout(V), V = setTimeout(() => B = "", 600);
			let t = N.value.findIndex((e) => !e.disabled && e.label.toLowerCase().startsWith(B));
			t < 0 ? B = "" : (I.value = t, u(Q));
		}
		function $(e) {
			if (!F.value) return;
			let t = e.target instanceof Node ? e.target : null;
			L.value?.contains(t) || z.value?.contains(t) || X();
		}
		return b(F, (e) => {
			e ? document.addEventListener("pointerdown", $, !0) : document.removeEventListener("pointerdown", $, !0);
		}), te(() => {
			document.removeEventListener("pointerdown", $, !0), clearTimeout(V);
		}), (n, l) => (p(), a("div", {
			ref_key: "rootEl",
			ref: L,
			class: d(["phlix-select", {
				"is-open": F.value,
				"is-disabled": c.disabled,
				"is-glass": c.tone === "glass"
			}])
		}, [o("button", {
			ref_key: "triggerEl",
			ref: R,
			type: "button",
			class: "phlix-select__trigger",
			role: "combobox",
			"aria-haspopup": "listbox",
			"aria-expanded": F.value,
			"aria-controls": F.value ? `${g(P)}-list` : void 0,
			"aria-activedescendant": F.value ? G.value : void 0,
			"aria-label": c.label,
			disabled: c.disabled,
			onClick: l[0] ||= (e) => F.value ? X() : Y(),
			onKeydown: de
		}, [o("span", { class: d(["phlix-select__value", { "is-placeholder": U.value < 0 }]) }, h(U.value >= 0 ? W.value : c.placeholder ?? g(j)("common.selectPlaceholder")), 3), ee(C, {
			name: "chevron-down",
			class: "phlix-select__caret"
		})], 40, oe), (p(), r(t, { to: "body" }, [x(o("ul", {
			id: `${g(P)}-list`,
			ref_key: "listEl",
			ref: z,
			class: d(["phlix-select__list", {
				"is-flipped": g(K),
				"is-glass": c.tone === "glass"
			}]),
			style: f(le.value),
			role: "listbox",
			"aria-label": c.label
		}, [N.value.length === 0 ? (p(), a("li", D, h(g(j)("common.noOptions")), 1)) : i("", !0), (p(!0), a(e, null, ne(N.value, (e, t) => (p(), a("li", {
			id: `${g(P)}-opt-${t}`,
			key: e.value,
			class: d(["phlix-select__option", {
				"is-active": t === I.value,
				"is-disabled": e.disabled
			}]),
			role: "option",
			"aria-selected": e.value === c.modelValue,
			"aria-disabled": e.disabled || void 0,
			onClick: (e) => Z(t),
			onPointermove: (n) => !e.disabled && (I.value = t)
		}, [o("span", k, [e.value === c.modelValue ? (p(), r(C, {
			key: 0,
			name: "check"
		})) : i("", !0)]), s(" " + h(e.label), 1)], 42, O))), 128))], 14, se), [[y, F.value]])]))], 2));
	}
}), [["__scopeId", "data-v-e72ea9f3"]]);
export { A as t };

//# sourceMappingURL=Select-CkVzPbuZ.js.map