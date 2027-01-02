import { Fragment as e, Teleport as t, computed as n, createBlock as r, createCommentVNode as i, createElementBlock as a, createElementVNode as o, createTextVNode as s, createVNode as c, defineComponent as l, mergeModels as u, mergeProps as d, nextTick as f, normalizeClass as p, normalizeStyle as ee, onBeforeUnmount as te, openBlock as m, ref as h, renderList as g, toDisplayString as _, unref as v, useId as ne, useModel as re, watch as y } from "vue";
import { t as b } from "./Icon-CW9FfPUX.js";
import { i as ie, n as x, r as ae } from "./listbox-CDmE1tAs.js";
import { t as oe } from "./useAnchoredPlacement-BQatBxmG.js";
import { c as se } from "./useFocusTrap-Bhq5su6N.js";
import { n as ce } from "./useMessages-DSwvWYMl.js";
import { i as le, n as S, r as C, t as ue } from "./formField-StMKtOG8.js";
import { t as w } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/components/ui/Select.vue?vue&type=script&setup=true&lang.ts
var de = ["id"], T = [
	"aria-expanded",
	"aria-controls",
	"aria-activedescendant",
	"aria-label",
	"aria-labelledby",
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
], et = { class: "phlix-select__check" }, tt = ["id"], k = /*#__PURE__*/ w(/* @__PURE__ */ l({
	__name: "Select",
	props: /*@__PURE__*/ u({
		label: {},
		error: { default: null },
		labelVisible: {
			type: Boolean,
			default: !1
		},
		modelValue: {},
		options: {},
		placeholder: {},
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
	setup(l, { expose: u, emit: w }) {
		let k = l, { t: A } = ce(), j = w, M = n(() => ie(k.options)), N = ne(), { labelId: P, msgId: F } = S(N), I = n(() => le(k.label, P.value, k.labelVisible)), L = h(!1), R = h(-1), z = h(null), B = h(null), V = h(null), H = "", U, W = re(l, "open"), G = n(() => M.value.findIndex((e) => e.value === k.modelValue));
		y(W, (e) => {
			e && !L.value ? Y() : !e && L.value && X();
		}, { immediate: !0 });
		let nt = n(() => M.value[G.value]?.label ?? ""), rt = n(() => R.value >= 0 ? `${N}-opt-${R.value}` : void 0), { flipped: K, style: q, updatePosition: it } = oe(B, V, {
			gap: 4,
			fallbackWidth: 200,
			fallbackHeight: 280
		}, L);
		u({
			toggleMenu: function() {
				L.value ? X() : Y();
			},
			flipped: K
		});
		let J = h(""), at = n(() => J.value ? {
			...q.value,
			minWidth: J.value
		} : q.value);
		se(V, L);
		function Y() {
			k.disabled || L.value || (L.value = !0, W.value = !0, R.value = G.value >= 0 ? G.value : x(M.value, "first"), f(() => {
				let e = B.value?.getBoundingClientRect();
				e && (J.value = `${e.width}px`), it(), Q();
			}));
		}
		function X() {
			L.value = !1, W.value = !1;
		}
		function Z(e) {
			let t = M.value[e];
			t && !t.disabled && (t.value !== k.modelValue && (j("update:modelValue", t.value), j("change", t.value)), X(), B.value?.focus());
		}
		function ot(e) {
			R.value = ae(M.value, R.value, e), f(Q);
		}
		function Q() {
			(V.value?.querySelector(".is-active"))?.scrollIntoView?.({ block: "nearest" });
		}
		function st(e) {
			if (!k.disabled) switch (e.key) {
				case "ArrowDown":
				case "ArrowUp": {
					if (!L.value) {
						e.preventDefault(), Y();
						break;
					}
					let t = e.key === "ArrowDown";
					if (M.value.length === 0 || R.value < 0 || R.value === x(M.value, t ? "last" : "first")) {
						X();
						break;
					}
					e.preventDefault(), ot(t ? 1 : -1);
					break;
				}
				case "Home":
					L.value && (e.preventDefault(), R.value = x(M.value, "first"), f(Q));
					break;
				case "End":
					L.value && (e.preventDefault(), R.value = x(M.value, "last"), f(Q));
					break;
				case "Enter":
				case " ":
					e.preventDefault(), L.value && R.value >= 0 ? Z(R.value) : Y();
					break;
				case "Escape":
					L.value ? (e.preventDefault(), X()) : (e.preventDefault(), B.value?.focus());
					break;
				case "Tab":
					X();
					break;
				default: e.key.length !== 1 || e.metaKey || e.ctrlKey || e.altKey || ct(e.key);
			}
		}
		function ct(e) {
			L.value || Y(), H += e.toLowerCase(), clearTimeout(U), U = setTimeout(() => H = "", 600);
			let t = M.value.findIndex((e) => !e.disabled && e.label.toLowerCase().startsWith(H));
			t < 0 ? H = "" : (R.value = t, f(Q));
		}
		function $(e) {
			if (!L.value) return;
			let t = e.target instanceof Node ? e.target : null;
			z.value?.contains(t) || V.value?.contains(t) || X();
		}
		return y(L, (e) => {
			e ? document.addEventListener("pointerdown", $, !0) : document.removeEventListener("pointerdown", $, !0);
		}), te(() => {
			document.removeEventListener("pointerdown", $, !0), clearTimeout(U);
		}), (n, u) => (m(), a("div", {
			ref_key: "rootEl",
			ref: z,
			class: p(["phlix-select", {
				"is-open": L.value,
				"is-disabled": l.disabled,
				"is-invalid": v(C)(l.error),
				"is-glass": l.tone === "glass"
			}])
		}, [
			l.label && l.labelVisible ? (m(), a("span", {
				key: 0,
				id: v(P),
				class: "phlix-select__label"
			}, _(l.label), 9, de)) : i("", !0),
			o("button", d({
				ref_key: "triggerEl",
				ref: B,
				type: "button",
				class: "phlix-select__trigger",
				role: "combobox",
				"aria-haspopup": "listbox",
				"aria-expanded": L.value,
				"aria-controls": L.value ? `${v(N)}-list` : void 0,
				"aria-activedescendant": L.value ? rt.value : void 0,
				"aria-label": I.value["aria-label"],
				"aria-labelledby": I.value["aria-labelledby"]
			}, v(ue)(l.error, v(F)), {
				disabled: l.disabled,
				onClick: u[0] ||= (e) => L.value ? X() : Y(),
				onKeydown: st
			}), [o("span", { class: p(["phlix-select__value", { "is-placeholder": G.value < 0 }]) }, _(G.value >= 0 ? nt.value : l.placeholder ?? v(A)("common.selectPlaceholder")), 3), c(b, {
				name: "chevron-down",
				class: "phlix-select__caret"
			})], 16, T),
			(m(), r(t, { to: "body" }, [L.value ? (m(), a("ul", {
				key: 0,
				id: `${v(N)}-list`,
				ref_key: "listEl",
				ref: V,
				class: p(["phlix-select__list", {
					"is-flipped": v(K),
					"is-glass": l.tone === "glass"
				}]),
				style: ee(at.value),
				role: "listbox",
				"aria-label": l.label
			}, [M.value.length === 0 ? (m(), a("li", D, _(v(A)("common.noOptions")), 1)) : i("", !0), (m(!0), a(e, null, g(M.value, (e, t) => (m(), a("li", {
				id: `${v(N)}-opt-${t}`,
				key: e.value,
				class: p(["phlix-select__option", {
					"is-active": t === R.value,
					"is-disabled": e.disabled
				}]),
				role: "option",
				"aria-selected": e.value === l.modelValue,
				"aria-disabled": e.disabled || void 0,
				onClick: (e) => Z(t),
				onPointermove: (e) => function(e) {
					M.value[e]?.disabled || (R.value = e, f(Q));
				}(t)
			}, [o("span", et, [e.value === l.modelValue ? (m(), r(b, {
				key: 0,
				name: "check"
			})) : i("", !0)]), s(" " + _(e.label), 1)], 42, O))), 128))], 14, E)) : i("", !0)])),
			o("p", {
				id: v(F),
				class: "phlix-select__error",
				"aria-live": "polite"
			}, _(l.error || ""), 9, tt)
		], 2));
	}
}), [["__scopeId", "data-v-72acb38b"]]);
export { k as t };

//# sourceMappingURL=Select-Bfmbiw96.js.map