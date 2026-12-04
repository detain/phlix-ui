import { d as e, f as t } from "./messages-otwvvF1J.js";
import { n, r, t as i } from "./listbox-Dr6NFVBJ.js";
import { t as a } from "./useAnchoredPlacement-CXwj2tEU.js";
import { a as o } from "./useFocusTrap-BqEcSVwv.js";
import { n as s } from "./useMessages-Cv_c630o.js";
import { Fragment as ee, Teleport as te, computed as c, createBlock as l, createCommentVNode as u, createElementBlock as d, createElementVNode as f, createTextVNode as ne, createVNode as p, defineComponent as m, nextTick as h, normalizeClass as g, normalizeStyle as re, onBeforeUnmount as ie, openBlock as _, ref as v, renderList as ae, toDisplayString as y, unref as b, useId as x, vShow as S, watch as C, withDirectives as w } from "vue";
// src/components/ui/Combobox.vue?vue&type=script&setup=true&lang.ts
var T = { class: "phlix-combobox__field" }, E = [
	"aria-expanded",
	"aria-controls",
	"aria-activedescendant",
	"aria-label",
	"placeholder",
	"disabled",
	"value"
], D = ["id", "aria-label"], oe = [
	"id",
	"aria-selected",
	"aria-disabled",
	"onClick",
	"onPointermove"
], se = { class: "phlix-combobox__check" }, ce = {
	key: 0,
	class: "phlix-combobox__empty",
	role: "presentation"
}, O = /*#__PURE__*/ t(/* @__PURE__ */ m({
	__name: "Combobox",
	props: {
		modelValue: {},
		options: {},
		placeholder: {},
		label: {},
		disabled: {
			type: Boolean,
			default: !1
		}
	},
	emits: ["update:modelValue", "change"],
	setup(t, { emit: m }) {
		let O = t, { t: k } = s(), A = m, j = c(() => r(O.options)), M = x(), N = v(!1), P = v(-1), F = v(""), I = v(!1), L = v(null), R = v(null), z = v(null), B = c(() => j.value.find((e) => e.value === O.modelValue)?.label ?? ""), V = c(() => {
			if (!I.value || F.value.trim() === "") return j.value;
			let e = F.value.toLowerCase();
			return j.value.filter((t) => t.label.toLowerCase().includes(e));
		}), H = c(() => P.value >= 0 ? `${M}-opt-${P.value}` : void 0), { flipped: U, style: W, updatePosition: le } = a(L, z, {
			gap: 4,
			fallbackWidth: 200,
			fallbackHeight: 280
		}, N), G = v(""), ue = c(() => G.value ? {
			...W.value,
			minWidth: G.value
		} : W.value);
		o(z, N);
		function K() {
			let e = L.value?.getBoundingClientRect();
			e && (G.value = `${e.width}px`), le();
		}
		C(() => O.modelValue, () => {
			N.value && I.value || (F.value = B.value);
		}, { immediate: !0 });
		function de() {
			document.addEventListener("pointerdown", $, !0), P.value < 0 && (P.value = V.value.findIndex((e) => !e.disabled)), h(() => {
				K(), Q();
			});
		}
		function q() {
			document.removeEventListener("pointerdown", $, !0);
		}
		function J() {
			O.disabled || N.value || (N.value = !0, P.value = V.value.findIndex((e) => e.value === O.modelValue), P.value < 0 && (P.value = V.value.findIndex((e) => !e.disabled)));
		}
		function Y() {
			F.value = B.value, I.value = !1, N.value = !1;
		}
		function X(e) {
			let t = V.value[e];
			t && !t.disabled && (t.value !== O.modelValue && (A("update:modelValue", t.value), A("change", t.value)), F.value = t.label, I.value = !1, N.value = !1, R.value?.focus());
		}
		function Z(e) {
			V.value.length !== 0 && (P.value = n(V.value, P.value, e), h(Q));
		}
		function Q() {
			z.value?.querySelector(".is-active")?.scrollIntoView?.({ block: "nearest" });
		}
		function fe(e) {
			F.value = e.target.value, I.value = !0, N.value = !0, P.value = i(V.value, "first"), h(K);
		}
		function pe(e) {
			if (!O.disabled) switch (e.key) {
				case "ArrowDown":
				case "ArrowUp": {
					if (!N.value) {
						e.preventDefault(), J();
						break;
					}
					let t = e.key === "ArrowDown";
					if (V.value.length === 0 || P.value < 0 || P.value === i(V.value, t ? "last" : "first")) break;
					e.preventDefault(), Z(t ? 1 : -1);
					break;
				}
				case "Enter":
					N.value && P.value >= 0 && (e.preventDefault(), X(P.value));
					break;
				case "Escape":
					N.value ? (e.preventDefault(), Y()) : (e.preventDefault(), R.value?.blur());
					break;
				case "Tab": N.value && Y();
			}
		}
		function $(e) {
			if (!N.value) return;
			let t = e.target;
			L.value?.contains(t) || z.value?.contains(t) || Y();
		}
		return C(N, (e) => e ? de() : q(), { immediate: !0 }), ie(q), (n, r) => (_(), d("div", {
			ref_key: "rootEl",
			ref: L,
			class: g(["phlix-combobox", {
				"is-open": N.value,
				"is-disabled": t.disabled
			}])
		}, [f("div", T, [
			p(e, {
				name: "search",
				class: "phlix-combobox__search"
			}),
			f("input", {
				ref_key: "inputEl",
				ref: R,
				class: "phlix-combobox__input",
				type: "text",
				role: "combobox",
				autocomplete: "off",
				"aria-autocomplete": "list",
				"aria-expanded": N.value,
				"aria-controls": N.value ? `${b(M)}-list` : void 0,
				"aria-activedescendant": N.value ? H.value : void 0,
				"aria-label": t.label,
				placeholder: t.placeholder ?? b(k)("common.searchPlaceholder"),
				disabled: t.disabled,
				value: F.value,
				onInput: fe,
				onFocus: J,
				onKeydown: pe
			}, null, 40, E),
			p(e, {
				name: "chevron-down",
				class: "phlix-combobox__caret"
			})
		]), (_(), l(te, { to: "body" }, [w(f("ul", {
			id: `${b(M)}-list`,
			ref_key: "listEl",
			ref: z,
			class: g(["phlix-combobox__list", { "is-flipped": b(U) }]),
			style: re(ue.value),
			role: "listbox",
			"aria-label": t.label
		}, [(_(!0), d(ee, null, ae(V.value, (n, r) => (_(), d("li", {
			id: `${b(M)}-opt-${r}`,
			key: n.value,
			class: g(["phlix-combobox__option", {
				"is-active": r === P.value,
				"is-disabled": n.disabled
			}]),
			role: "option",
			"aria-selected": n.value === t.modelValue,
			"aria-disabled": n.disabled || void 0,
			onClick: (e) => X(r),
			onPointermove: (e) => !n.disabled && (P.value = r)
		}, [f("span", se, [n.value === t.modelValue ? (_(), l(e, {
			key: 0,
			name: "check"
		})) : u("", !0)]), ne(" " + y(n.label), 1)], 42, oe))), 128)), V.value.length === 0 ? (_(), d("li", ce, y(b(k)("common.noMatches")), 1)) : u("", !0)], 14, D), [[S, N.value]])]))], 2));
	}
}), [["__scopeId", "data-v-50e0d614"]]);
export { O as t };

//# sourceMappingURL=Combobox-jh4K7Fjm.js.map