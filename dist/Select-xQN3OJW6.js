import { Fragment as e, Teleport as t, computed as n, createBlock as r, createCommentVNode as i, createElementBlock as a, createElementVNode as o, createTextVNode as s, createVNode as c, defineComponent as l, mergeModels as u, nextTick as d, normalizeClass as f, normalizeStyle as p, onBeforeUnmount as ee, openBlock as m, ref as h, renderList as te, toDisplayString as g, unref as _, useId as v, useModel as y, watch as b } from "vue";
import { n as x, t as S } from "./Icon-CkPyiVbe.js";
import { i as C, n as w, r as ne } from "./listbox-CDmE1tAs.js";
import { t as re } from "./useAnchoredPlacement-BQatBxmG.js";
import { c as ie } from "./useFocusTrap-Ckdbygze.js";
import { n as ae } from "./useMessages-CHsy9sAJ.js";
// src/components/ui/Select.vue?vue&type=script&setup=true&lang.ts
var T = [
	"aria-expanded",
	"aria-controls",
	"aria-activedescendant",
	"aria-label",
	"disabled"
], E = ["id", "aria-label"], D = {
	key: 0,
	class: "phlix-select__empty",
	role: "presentation"
}, O = [
	"id",
	"aria-selected",
	"aria-disabled",
	"onClick",
	"onPointermove"
], k = { class: "phlix-select__check" }, A = /*#__PURE__*/ x(/* @__PURE__ */ l({
	__name: "Select",
	props: /*@__PURE__*/ u({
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
	emits: /*@__PURE__*/ u(["update:modelValue", "change"], ["update:open"]),
	setup(l, { expose: u, emit: x }) {
		let A = l, { t: j } = ae(), M = x, N = n(() => C(A.options)), P = v(), F = h(!1), I = h(-1), L = h(null), R = h(null), z = h(null), B = "", V, H = y(l, "open"), U = n(() => N.value.findIndex((e) => e.value === A.modelValue));
		b(H, (e) => {
			e && !F.value ? Y() : !e && F.value && X();
		}, { immediate: !0 });
		let W = n(() => N.value[U.value]?.label ?? ""), G = n(() => I.value >= 0 ? `${P}-opt-${I.value}` : void 0), { flipped: K, style: q, updatePosition: oe } = re(R, z, {
			gap: 4,
			fallbackWidth: 200,
			fallbackHeight: 280
		}, F);
		u({
			toggleMenu: function() {
				F.value ? X() : Y();
			},
			flipped: K
		});
		let J = h(""), se = n(() => J.value ? {
			...q.value,
			minWidth: J.value
		} : q.value);
		ie(z, F);
		function Y() {
			A.disabled || F.value || (F.value = !0, H.value = !0, I.value = U.value >= 0 ? U.value : w(N.value, "first"), d(() => {
				let e = R.value?.getBoundingClientRect();
				e && (J.value = `${e.width}px`), oe(), Q();
			}));
		}
		function X() {
			F.value = !1, H.value = !1;
		}
		function Z(e) {
			let t = N.value[e];
			t && !t.disabled && (t.value !== A.modelValue && (M("update:modelValue", t.value), M("change", t.value)), X(), R.value?.focus());
		}
		function ce(e) {
			I.value = ne(N.value, I.value, e), d(Q);
		}
		function Q() {
			(z.value?.querySelector(".is-active"))?.scrollIntoView?.({ block: "nearest" });
		}
		function le(e) {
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
					e.preventDefault(), ce(t ? 1 : -1);
					break;
				}
				case "Home":
					F.value && (e.preventDefault(), I.value = w(N.value, "first"), d(Q));
					break;
				case "End":
					F.value && (e.preventDefault(), I.value = w(N.value, "last"), d(Q));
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
				default: e.key.length !== 1 || e.metaKey || e.ctrlKey || e.altKey || ue(e.key);
			}
		}
		function ue(e) {
			F.value || Y(), B += e.toLowerCase(), clearTimeout(V), V = setTimeout(() => B = "", 600);
			let t = N.value.findIndex((e) => !e.disabled && e.label.toLowerCase().startsWith(B));
			t < 0 ? B = "" : (I.value = t, d(Q));
		}
		function $(e) {
			if (!F.value) return;
			let t = e.target instanceof Node ? e.target : null;
			L.value?.contains(t) || z.value?.contains(t) || X();
		}
		return b(F, (e) => {
			e ? document.addEventListener("pointerdown", $, !0) : document.removeEventListener("pointerdown", $, !0);
		}), ee(() => {
			document.removeEventListener("pointerdown", $, !0), clearTimeout(V);
		}), (n, u) => (m(), a("div", {
			ref_key: "rootEl",
			ref: L,
			class: f(["phlix-select", {
				"is-open": F.value,
				"is-disabled": l.disabled,
				"is-glass": l.tone === "glass"
			}])
		}, [o("button", {
			ref_key: "triggerEl",
			ref: R,
			type: "button",
			class: "phlix-select__trigger",
			role: "combobox",
			"aria-haspopup": "listbox",
			"aria-expanded": F.value,
			"aria-controls": F.value ? `${_(P)}-list` : void 0,
			"aria-activedescendant": F.value ? G.value : void 0,
			"aria-label": l.label,
			disabled: l.disabled,
			onClick: u[0] ||= (e) => F.value ? X() : Y(),
			onKeydown: le
		}, [o("span", { class: f(["phlix-select__value", { "is-placeholder": U.value < 0 }]) }, g(U.value >= 0 ? W.value : l.placeholder ?? _(j)("common.selectPlaceholder")), 3), c(S, {
			name: "chevron-down",
			class: "phlix-select__caret"
		})], 40, T), (m(), r(t, { to: "body" }, [F.value ? (m(), a("ul", {
			key: 0,
			id: `${_(P)}-list`,
			ref_key: "listEl",
			ref: z,
			class: f(["phlix-select__list", {
				"is-flipped": _(K),
				"is-glass": l.tone === "glass"
			}]),
			style: p(se.value),
			role: "listbox",
			"aria-label": l.label
		}, [N.value.length === 0 ? (m(), a("li", D, g(_(j)("common.noOptions")), 1)) : i("", !0), (m(!0), a(e, null, te(N.value, (e, t) => (m(), a("li", {
			id: `${_(P)}-opt-${t}`,
			key: e.value,
			class: f(["phlix-select__option", {
				"is-active": t === I.value,
				"is-disabled": e.disabled
			}]),
			role: "option",
			"aria-selected": e.value === l.modelValue,
			"aria-disabled": e.disabled || void 0,
			onClick: (e) => Z(t),
			onPointermove: (n) => !e.disabled && (I.value = t)
		}, [o("span", k, [e.value === l.modelValue ? (m(), r(S, {
			key: 0,
			name: "check"
		})) : i("", !0)]), s(" " + g(e.label), 1)], 42, O))), 128))], 14, E)) : i("", !0)]))], 2));
	}
}), [["__scopeId", "data-v-9896706b"]]);
export { A as t };

//# sourceMappingURL=Select-xQN3OJW6.js.map