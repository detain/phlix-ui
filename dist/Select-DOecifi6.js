import { d as e, f as t } from "./messages-Ca6dwCDv.js";
import { n, r, t as i } from "./listbox-Dr6NFVBJ.js";
import { t as ee } from "./useAnchoredPlacement-CXwj2tEU.js";
import { a as te } from "./useFocusTrap-BqEcSVwv.js";
import { n as a } from "./useMessages-ToYaSjFX.js";
import { Fragment as o, Teleport as s, computed as c, createBlock as l, createCommentVNode as u, createElementBlock as d, createElementVNode as f, createTextVNode as p, createVNode as ne, defineComponent as m, mergeModels as h, nextTick as g, normalizeClass as _, normalizeStyle as v, onBeforeUnmount as y, openBlock as b, ref as x, renderList as S, toDisplayString as C, unref as w, useId as T, useModel as re, vShow as ie, watch as E, withDirectives as D } from "vue";
// src/components/ui/Select.vue?vue&type=script&setup=true&lang.ts
var O = [
	"aria-expanded",
	"aria-controls",
	"aria-activedescendant",
	"aria-label",
	"disabled"
], k = ["id", "aria-label"], A = [
	"id",
	"aria-selected",
	"aria-disabled",
	"onClick",
	"onPointermove"
], ae = { class: "phlix-select__check" }, j = /*#__PURE__*/ t(/* @__PURE__ */ m({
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
		let j = t, { t: oe } = a(), M = h, N = c(() => r(j.options)), P = T(), F = x(!1), I = x(-1), L = x(null), R = x(null), z = x(null);
		function B() {
			F.value ? X() : Y();
		}
		m({ toggleMenu: B });
		let V = "", H, U = re(t, "open"), W = c(() => N.value.findIndex((e) => e.value === j.modelValue));
		E(U, (e) => {
			e && !F.value ? Y() : !e && F.value && X();
		}, { immediate: !0 });
		let G = c(() => N.value[W.value]?.label ?? ""), K = c(() => I.value >= 0 ? `${P}-opt-${I.value}` : void 0), { flipped: se, style: q, updatePosition: ce } = ee(R, z, {
			gap: 4,
			fallbackWidth: 200,
			fallbackHeight: 280
		}, F), J = x(""), le = c(() => J.value ? {
			...q.value,
			minWidth: J.value
		} : q.value);
		te(z, F);
		function Y() {
			j.disabled || F.value || (F.value = !0, U.value = !0, I.value = W.value >= 0 ? W.value : i(N.value, "first"), g(() => {
				let e = R.value?.getBoundingClientRect();
				e && (J.value = `${e.width}px`), ce(), Q();
			}));
		}
		function X() {
			F.value = !1, U.value = !1;
		}
		function Z(e) {
			let t = N.value[e];
			t && !t.disabled && (t.value !== j.modelValue && (M("update:modelValue", t.value), M("change", t.value)), X(), L.value?.querySelector(".phlix-select__trigger")?.focus());
		}
		function ue(e) {
			I.value = n(N.value, I.value, e), g(Q);
		}
		function Q() {
			(z.value?.querySelector(".is-active"))?.scrollIntoView?.({ block: "nearest" });
		}
		function de(e) {
			if (!j.disabled) switch (e.key) {
				case "ArrowDown":
				case "ArrowUp": {
					if (!F.value) {
						e.preventDefault(), Y();
						break;
					}
					let t = e.key === "ArrowDown";
					if (N.value.length === 0 || I.value < 0 || I.value === i(N.value, t ? "last" : "first")) {
						X();
						break;
					}
					e.preventDefault(), ue(t ? 1 : -1);
					break;
				}
				case "Home":
					F.value && (e.preventDefault(), I.value = i(N.value, "first"), g(Q));
					break;
				case "End":
					F.value && (e.preventDefault(), I.value = i(N.value, "last"), g(Q));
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
				default: e.key.length !== 1 || e.metaKey || e.ctrlKey || e.altKey || fe(e.key);
			}
		}
		function fe(e) {
			F.value || Y(), V += e.toLowerCase(), clearTimeout(H), H = setTimeout(() => V = "", 600);
			let t = N.value.findIndex((e) => !e.disabled && e.label.toLowerCase().startsWith(V));
			t < 0 ? V = "" : (I.value = t, g(Q));
		}
		function $(e) {
			if (!F.value) return;
			let t = e.target;
			L.value?.contains(t) || z.value?.contains(t) || X();
		}
		return E(F, (e) => {
			e ? document.addEventListener("pointerdown", $, !0) : document.removeEventListener("pointerdown", $, !0);
		}), y(() => {
			document.removeEventListener("pointerdown", $, !0), clearTimeout(H);
		}), (n, r) => (b(), d("div", {
			ref_key: "rootEl",
			ref: L,
			class: _(["phlix-select", {
				"is-open": F.value,
				"is-disabled": t.disabled,
				"is-glass": t.tone === "glass"
			}])
		}, [f("button", {
			ref_key: "triggerEl",
			ref: R,
			type: "button",
			class: "phlix-select__trigger",
			role: "combobox",
			"aria-haspopup": "listbox",
			"aria-expanded": F.value,
			"aria-controls": F.value ? `${w(P)}-list` : void 0,
			"aria-activedescendant": F.value ? K.value : void 0,
			"aria-label": t.label,
			disabled: t.disabled,
			onClick: r[0] ||= (e) => F.value ? X() : Y(),
			onKeydown: de
		}, [f("span", { class: _(["phlix-select__value", { "is-placeholder": W.value < 0 }]) }, C(W.value >= 0 ? G.value : t.placeholder ?? w(oe)("common.selectPlaceholder")), 3), ne(e, {
			name: "chevron-down",
			class: "phlix-select__caret"
		})], 40, O), (b(), l(s, { to: "body" }, [D(f("ul", {
			id: `${w(P)}-list`,
			ref_key: "listEl",
			ref: z,
			class: _(["phlix-select__list", {
				"is-flipped": w(se),
				"is-glass": t.tone === "glass"
			}]),
			style: v(le.value),
			role: "listbox",
			"aria-label": t.label
		}, [(b(!0), d(o, null, S(N.value, (n, r) => (b(), d("li", {
			id: `${w(P)}-opt-${r}`,
			key: n.value,
			class: _(["phlix-select__option", {
				"is-active": r === I.value,
				"is-disabled": n.disabled
			}]),
			role: "option",
			"aria-selected": n.value === t.modelValue,
			"aria-disabled": n.disabled || void 0,
			onClick: (e) => Z(r),
			onPointermove: (e) => !n.disabled && (I.value = r)
		}, [f("span", ae, [n.value === t.modelValue ? (b(), l(e, {
			key: 0,
			name: "check"
		})) : u("", !0)]), p(" " + C(n.label), 1)], 42, A))), 128))], 14, k), [[ie, F.value]])]))], 2));
	}
}), [["__scopeId", "data-v-89feccaf"]]);
export { j as t };

//# sourceMappingURL=Select-DOecifi6.js.map