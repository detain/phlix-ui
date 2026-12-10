import { d as e, f as t } from "./messages-CJrHtZON.js";
import { n, r, t as i } from "./listbox-DHdXHPTc.js";
import { t as ee } from "./useAnchoredPlacement-CXwj2tEU.js";
import { a as te } from "./useFocusTrap-COFjLSDs.js";
import { n as a } from "./useMessages-YyT0f4xD.js";
import { Fragment as o, Teleport as s, computed as c, createBlock as l, createCommentVNode as u, createElementBlock as d, createElementVNode as f, createTextVNode as p, createVNode as ne, defineComponent as m, mergeModels as h, nextTick as g, normalizeClass as _, normalizeStyle as v, onBeforeUnmount as y, openBlock as b, ref as x, renderList as S, toDisplayString as C, unref as w, useId as T, useModel as re, vShow as ie, watch as E, withDirectives as D } from "vue";
// src/components/ui/Select.vue?vue&type=script&setup=true&lang.ts
var O = [
	"aria-expanded",
	"aria-controls",
	"aria-activedescendant",
	"aria-label",
	"disabled"
], ae = ["id", "aria-label"], k = [
	"id",
	"aria-selected",
	"aria-disabled",
	"onClick",
	"onPointermove"
], oe = { class: "phlix-select__check" }, A = /*#__PURE__*/ t(/* @__PURE__ */ m({
	__name: "Select",
	props: /*@__PURE__*/ h({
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
	emits: /*@__PURE__*/ h(["update:modelValue", "change"], ["update:open"]),
	setup(t, { expose: m, emit: h }) {
		let A = t, { t: se } = a(), j = h, M = c(() => r(A.options)), N = T(), P = x(!1), F = x(-1), I = x(null), L = x(null), R = x(null);
		function z() {
			P.value ? X() : Y();
		}
		let B = "", V, H = re(t, "open"), U = c(() => M.value.findIndex((e) => e.value === A.modelValue));
		E(H, (e) => {
			e && !P.value ? Y() : !e && P.value && X();
		}, { immediate: !0 });
		let W = c(() => M.value[U.value]?.label ?? ""), G = c(() => F.value >= 0 ? `${N}-opt-${F.value}` : void 0), { flipped: K, style: q, updatePosition: ce } = ee(L, R, {
			gap: 4,
			fallbackWidth: 200,
			fallbackHeight: 280
		}, P);
		m({
			toggleMenu: z,
			flipped: K
		});
		let J = x(""), le = c(() => J.value ? {
			...q.value,
			minWidth: J.value
		} : q.value);
		te(R, P);
		function Y() {
			A.disabled || P.value || (P.value = !0, H.value = !0, F.value = U.value >= 0 ? U.value : i(M.value, "first"), g(() => {
				let e = L.value?.getBoundingClientRect();
				e && (J.value = `${e.width}px`), ce(), Q();
			}));
		}
		function X() {
			P.value = !1, H.value = !1;
		}
		function Z(e) {
			let t = M.value[e];
			t && !t.disabled && (t.value !== A.modelValue && (j("update:modelValue", t.value), j("change", t.value)), X(), I.value?.querySelector(".phlix-select__trigger")?.focus());
		}
		function ue(e) {
			F.value = n(M.value, F.value, e), g(Q);
		}
		function Q() {
			(R.value?.querySelector(".is-active"))?.scrollIntoView?.({ block: "nearest" });
		}
		function de(e) {
			if (!A.disabled) switch (e.key) {
				case "ArrowDown":
				case "ArrowUp": {
					if (!P.value) {
						e.preventDefault(), Y();
						break;
					}
					let t = e.key === "ArrowDown";
					if (M.value.length === 0 || F.value < 0 || F.value === i(M.value, t ? "last" : "first")) {
						X();
						break;
					}
					e.preventDefault(), ue(t ? 1 : -1);
					break;
				}
				case "Home":
					P.value && (e.preventDefault(), F.value = i(M.value, "first"), g(Q));
					break;
				case "End":
					P.value && (e.preventDefault(), F.value = i(M.value, "last"), g(Q));
					break;
				case "Enter":
				case " ":
					e.preventDefault(), P.value && F.value >= 0 ? Z(F.value) : Y();
					break;
				case "Escape":
					P.value ? (e.preventDefault(), X()) : (e.preventDefault(), I.value?.querySelector(".phlix-select__trigger")?.blur());
					break;
				case "Tab":
					X();
					break;
				default: e.key.length !== 1 || e.metaKey || e.ctrlKey || e.altKey || fe(e.key);
			}
		}
		function fe(e) {
			P.value || Y(), B += e.toLowerCase(), clearTimeout(V), V = setTimeout(() => B = "", 600);
			let t = M.value.findIndex((e) => !e.disabled && e.label.toLowerCase().startsWith(B));
			t < 0 ? B = "" : (F.value = t, g(Q));
		}
		function $(e) {
			if (!P.value) return;
			let t = e.target;
			I.value?.contains(t) || R.value?.contains(t) || X();
		}
		return E(P, (e) => {
			e ? document.addEventListener("pointerdown", $, !0) : document.removeEventListener("pointerdown", $, !0);
		}), y(() => {
			document.removeEventListener("pointerdown", $, !0), clearTimeout(V);
		}), (n, r) => (b(), d("div", {
			ref_key: "rootEl",
			ref: I,
			class: _(["phlix-select", {
				"is-open": P.value,
				"is-disabled": t.disabled,
				"is-glass": t.tone === "glass"
			}])
		}, [f("button", {
			ref_key: "triggerEl",
			ref: L,
			type: "button",
			class: "phlix-select__trigger",
			role: "combobox",
			"aria-haspopup": "listbox",
			"aria-expanded": P.value,
			"aria-controls": P.value ? `${w(N)}-list` : void 0,
			"aria-activedescendant": P.value ? G.value : void 0,
			"aria-label": t.label,
			disabled: t.disabled,
			onClick: r[0] ||= (e) => P.value ? X() : Y(),
			onKeydown: de
		}, [f("span", { class: _(["phlix-select__value", { "is-placeholder": U.value < 0 }]) }, C(U.value >= 0 ? W.value : t.placeholder ?? w(se)("common.selectPlaceholder")), 3), ne(e, {
			name: "chevron-down",
			class: "phlix-select__caret"
		})], 40, O), (b(), l(s, { to: "body" }, [D(f("ul", {
			id: `${w(N)}-list`,
			ref_key: "listEl",
			ref: R,
			class: _(["phlix-select__list", {
				"is-flipped": w(K),
				"is-glass": t.tone === "glass"
			}]),
			style: v(le.value),
			role: "listbox",
			"aria-label": t.label
		}, [(b(!0), d(o, null, S(M.value, (n, r) => (b(), d("li", {
			id: `${w(N)}-opt-${r}`,
			key: n.value,
			class: _(["phlix-select__option", {
				"is-active": r === F.value,
				"is-disabled": n.disabled
			}]),
			role: "option",
			"aria-selected": n.value === t.modelValue,
			"aria-disabled": n.disabled || void 0,
			onClick: (e) => Z(r),
			onPointermove: (e) => !n.disabled && (F.value = r)
		}, [f("span", oe, [n.value === t.modelValue ? (b(), l(e, {
			key: 0,
			name: "check"
		})) : u("", !0)]), p(" " + C(n.label), 1)], 42, k))), 128))], 14, ae), [[ie, P.value]])]))], 2));
	}
}), [["__scopeId", "data-v-00cd26b9"]]);
export { A as t };

//# sourceMappingURL=Select-DVYWeYbz.js.map