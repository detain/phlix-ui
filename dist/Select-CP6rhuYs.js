import { d as e, f as t } from "./messages-Ca6dwCDv.js";
import { n, r, t as i } from "./listbox-Dr6NFVBJ.js";
import { n as a } from "./useMessages-ToYaSjFX.js";
import { Fragment as o, computed as s, createBlock as c, createCommentVNode as l, createElementBlock as u, createElementVNode as d, createTextVNode as f, createVNode as p, defineComponent as m, mergeModels as h, nextTick as g, normalizeClass as _, onBeforeUnmount as v, openBlock as y, ref as b, renderList as x, toDisplayString as S, unref as C, useId as w, useModel as T, vShow as ee, watch as E, withDirectives as te } from "vue";
// src/components/ui/Select.vue?vue&type=script&setup=true&lang.ts
var D = [
	"aria-expanded",
	"aria-controls",
	"aria-activedescendant",
	"aria-label",
	"disabled"
], O = ["id", "aria-label"], k = [
	"id",
	"aria-selected",
	"aria-disabled",
	"onClick",
	"onPointermove"
], A = { class: "phlix-select__check" }, j = /*#__PURE__*/ t(/* @__PURE__ */ m({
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
		let j = t, { t: M } = a(), N = h, P = s(() => r(j.options)), F = w(), I = b(!1), L = b(-1), R = b(null), z = b(null);
		function B() {
			I.value ? X() : Y();
		}
		m({ toggleMenu: B });
		let V = "", H, U = T(t, "open"), W = s(() => P.value.findIndex((e) => e.value === j.modelValue));
		E(U, (e) => {
			e && !I.value ? Y() : !e && I.value && X();
		}, { immediate: !0 });
		let G = s(() => P.value[W.value]?.label ?? ""), K = s(() => L.value >= 0 ? `${F}-opt-${L.value}` : void 0), q = b(!1);
		function J() {
			let e = R.value;
			if (!e) return;
			let t = e.getBoundingClientRect(), n = (window.innerHeight || document.documentElement.clientHeight) - t.bottom, r = t.top;
			q.value = n < 284 && r > n;
		}
		function Y() {
			j.disabled || I.value || (J(), I.value = !0, U.value = !0, L.value = W.value >= 0 ? W.value : i(P.value, "first"), g(Q));
		}
		function X() {
			I.value = !1, U.value = !1;
		}
		function Z(e) {
			let t = P.value[e];
			t && !t.disabled && (t.value !== j.modelValue && (N("update:modelValue", t.value), N("change", t.value)), X(), R.value?.querySelector(".phlix-select__trigger")?.focus());
		}
		function ne(e) {
			L.value = n(P.value, L.value, e), g(Q);
		}
		function Q() {
			(z.value?.querySelector(".is-active"))?.scrollIntoView?.({ block: "nearest" });
		}
		function re(e) {
			if (!j.disabled) switch (e.key) {
				case "ArrowDown":
				case "ArrowUp": {
					if (!I.value) {
						e.preventDefault(), Y();
						break;
					}
					let t = e.key === "ArrowDown";
					if (P.value.length === 0 || L.value < 0 || L.value === i(P.value, t ? "last" : "first")) {
						X();
						break;
					}
					e.preventDefault(), ne(t ? 1 : -1);
					break;
				}
				case "Home":
					I.value && (e.preventDefault(), L.value = i(P.value, "first"), g(Q));
					break;
				case "End":
					I.value && (e.preventDefault(), L.value = i(P.value, "last"), g(Q));
					break;
				case "Enter":
				case " ":
					e.preventDefault(), I.value && L.value >= 0 ? Z(L.value) : Y();
					break;
				case "Escape":
					I.value ? (e.preventDefault(), X()) : (e.preventDefault(), R.value?.querySelector(".phlix-select__trigger")?.blur());
					break;
				case "Tab":
					X();
					break;
				default: e.key.length !== 1 || e.metaKey || e.ctrlKey || e.altKey || ie(e.key);
			}
		}
		function ie(e) {
			I.value || Y(), V += e.toLowerCase(), clearTimeout(H), H = setTimeout(() => V = "", 600);
			let t = P.value.findIndex((e) => !e.disabled && e.label.toLowerCase().startsWith(V));
			t < 0 ? V = "" : (L.value = t, g(Q));
		}
		function $(e) {
			I.value && R.value && !R.value.contains(e.target) && X();
		}
		return E(I, (e) => {
			e ? document.addEventListener("pointerdown", $, !0) : document.removeEventListener("pointerdown", $, !0);
		}), v(() => {
			document.removeEventListener("pointerdown", $, !0), clearTimeout(H);
		}), (n, r) => (y(), u("div", {
			ref_key: "rootEl",
			ref: R,
			class: _(["phlix-select", {
				"is-open": I.value,
				"is-disabled": t.disabled,
				"is-glass": t.tone === "glass"
			}])
		}, [d("button", {
			type: "button",
			class: "phlix-select__trigger",
			role: "combobox",
			"aria-haspopup": "listbox",
			"aria-expanded": I.value,
			"aria-controls": I.value ? `${C(F)}-list` : void 0,
			"aria-activedescendant": I.value ? K.value : void 0,
			"aria-label": t.label,
			disabled: t.disabled,
			onClick: r[0] ||= (e) => I.value ? X() : Y(),
			onKeydown: re
		}, [d("span", { class: _(["phlix-select__value", { "is-placeholder": W.value < 0 }]) }, S(W.value >= 0 ? G.value : t.placeholder ?? C(M)("common.selectPlaceholder")), 3), p(e, {
			name: "chevron-down",
			class: "phlix-select__caret"
		})], 40, D), te(d("ul", {
			id: `${C(F)}-list`,
			ref_key: "listEl",
			ref: z,
			class: _(["phlix-select__list", { "is-up": q.value }]),
			role: "listbox",
			"aria-label": t.label
		}, [(y(!0), u(o, null, x(P.value, (n, r) => (y(), u("li", {
			id: `${C(F)}-opt-${r}`,
			key: n.value,
			class: _(["phlix-select__option", {
				"is-active": r === L.value,
				"is-disabled": n.disabled
			}]),
			role: "option",
			"aria-selected": n.value === t.modelValue,
			"aria-disabled": n.disabled || void 0,
			onClick: (e) => Z(r),
			onPointermove: (e) => !n.disabled && (L.value = r)
		}, [d("span", A, [n.value === t.modelValue ? (y(), c(e, {
			key: 0,
			name: "check"
		})) : l("", !0)]), f(" " + S(n.label), 1)], 42, k))), 128))], 10, O), [[ee, I.value]])], 2));
	}
}), [["__scopeId", "data-v-9a3811e2"]]);
export { j as t };

//# sourceMappingURL=Select-CP6rhuYs.js.map