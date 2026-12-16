import { Fragment as e, Teleport as t, computed as n, createBlock as r, createCommentVNode as ee, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, mergeModels as l, nextTick as u, normalizeClass as d, normalizeStyle as te, onBeforeUnmount as f, openBlock as p, ref as m, renderList as h, toDisplayString as g, unref as _, useId as ne, useModel as v, vShow as y, watch as b, withDirectives as x } from "vue";
import { d as S, f as C } from "./messages-DNOvS52D.js";
import { n as w, r as T, t as E } from "./listbox-DGqPjnqk.js";
import { t as D } from "./useAnchoredPlacement-BQatBxmG.js";
import { a as O } from "./useFocusTrap-DfJZHafb.js";
import { n as k } from "./useMessages-CyjUQgsH.js";
// src/components/ui/Select.vue?vue&type=script&setup=true&lang.ts
var re = [
	"aria-expanded",
	"aria-controls",
	"aria-activedescendant",
	"aria-label",
	"disabled"
], ie = ["id", "aria-label"], ae = [
	"id",
	"aria-selected",
	"aria-disabled",
	"onClick",
	"onPointermove"
], A = { class: "phlix-select__check" }, j = /*#__PURE__*/ C(/* @__PURE__ */ c({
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
	setup(c, { expose: l, emit: C }) {
		let j = c, { t: oe } = k(), M = C, N = n(() => T(j.options)), P = ne(), F = m(!1), I = m(-1), L = m(null), R = m(null), z = m(null), B = "", V, H = v(c, "open"), U = n(() => N.value.findIndex((e) => e.value === j.modelValue));
		b(H, (e) => {
			e && !F.value ? Y() : !e && F.value && X();
		}, { immediate: !0 });
		let W = n(() => N.value[U.value]?.label ?? ""), G = n(() => I.value >= 0 ? `${P}-opt-${I.value}` : void 0), { flipped: K, style: q, updatePosition: se } = D(R, z, {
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
		let J = m(""), ce = n(() => J.value ? {
			...q.value,
			minWidth: J.value
		} : q.value);
		O(z, F);
		function Y() {
			j.disabled || F.value || (F.value = !0, H.value = !0, I.value = U.value >= 0 ? U.value : E(N.value, "first"), u(() => {
				let e = R.value?.getBoundingClientRect();
				e && (J.value = `${e.width}px`), se(), Q();
			}));
		}
		function X() {
			F.value = !1, H.value = !1;
		}
		function Z(e) {
			let t = N.value[e];
			t && !t.disabled && (t.value !== j.modelValue && (M("update:modelValue", t.value), M("change", t.value)), X(), L.value?.querySelector(".phlix-select__trigger")?.focus());
		}
		function le(e) {
			I.value = w(N.value, I.value, e), u(Q);
		}
		function Q() {
			(z.value?.querySelector(".is-active"))?.scrollIntoView?.({ block: "nearest" });
		}
		function ue(e) {
			if (!j.disabled) switch (e.key) {
				case "ArrowDown":
				case "ArrowUp": {
					if (!F.value) {
						e.preventDefault(), Y();
						break;
					}
					let t = e.key === "ArrowDown";
					if (N.value.length === 0 || I.value < 0 || I.value === E(N.value, t ? "last" : "first")) {
						X();
						break;
					}
					e.preventDefault(), le(t ? 1 : -1);
					break;
				}
				case "Home":
					F.value && (e.preventDefault(), I.value = E(N.value, "first"), u(Q));
					break;
				case "End":
					F.value && (e.preventDefault(), I.value = E(N.value, "last"), u(Q));
					break;
				case "Enter":
				case " ":
					e.preventDefault(), F.value && I.value >= 0 ? Z(I.value) : Y();
					break;
				case "Escape":
					F.value ? (e.preventDefault(), X()) : (e.preventDefault(), L.value?.querySelector(".phlix-select__trigger")?.blur());
					break;
				case "Tab":
					X();
					break;
				default: e.key.length !== 1 || e.metaKey || e.ctrlKey || e.altKey || de(e.key);
			}
		}
		function de(e) {
			F.value || Y(), B += e.toLowerCase(), clearTimeout(V), V = setTimeout(() => B = "", 600);
			let t = N.value.findIndex((e) => !e.disabled && e.label.toLowerCase().startsWith(B));
			t < 0 ? B = "" : (I.value = t, u(Q));
		}
		function $(e) {
			if (!F.value) return;
			let t = e.target;
			L.value?.contains(t) || z.value?.contains(t) || X();
		}
		return b(F, (e) => {
			e ? document.addEventListener("pointerdown", $, !0) : document.removeEventListener("pointerdown", $, !0);
		}), f(() => {
			document.removeEventListener("pointerdown", $, !0), clearTimeout(V);
		}), (n, l) => (p(), i("div", {
			ref_key: "rootEl",
			ref: L,
			class: d(["phlix-select", {
				"is-open": F.value,
				"is-disabled": c.disabled,
				"is-glass": c.tone === "glass"
			}])
		}, [a("button", {
			ref_key: "triggerEl",
			ref: R,
			type: "button",
			class: "phlix-select__trigger",
			role: "combobox",
			"aria-haspopup": "listbox",
			"aria-expanded": F.value,
			"aria-controls": F.value ? `${_(P)}-list` : void 0,
			"aria-activedescendant": F.value ? G.value : void 0,
			"aria-label": c.label,
			disabled: c.disabled,
			onClick: l[0] ||= (e) => F.value ? X() : Y(),
			onKeydown: ue
		}, [a("span", { class: d(["phlix-select__value", { "is-placeholder": U.value < 0 }]) }, g(U.value >= 0 ? W.value : c.placeholder ?? _(oe)("common.selectPlaceholder")), 3), s(S, {
			name: "chevron-down",
			class: "phlix-select__caret"
		})], 40, re), (p(), r(t, { to: "body" }, [x(a("ul", {
			id: `${_(P)}-list`,
			ref_key: "listEl",
			ref: z,
			class: d(["phlix-select__list", {
				"is-flipped": _(K),
				"is-glass": c.tone === "glass"
			}]),
			style: te(ce.value),
			role: "listbox",
			"aria-label": c.label
		}, [(p(!0), i(e, null, h(N.value, (e, t) => (p(), i("li", {
			id: `${_(P)}-opt-${t}`,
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
		}, [a("span", A, [e.value === c.modelValue ? (p(), r(S, {
			key: 0,
			name: "check"
		})) : ee("", !0)]), o(" " + g(e.label), 1)], 42, ae))), 128))], 14, ie), [[y, F.value]])]))], 2));
	}
}), [["__scopeId", "data-v-00cd26b9"]]);
export { j as t };

//# sourceMappingURL=Select-DVeoh14h.js.map