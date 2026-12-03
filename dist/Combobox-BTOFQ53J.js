import { d as e, f as t } from "./messages-Ca6dwCDv.js";
import { n, r, t as i } from "./listbox-Dr6NFVBJ.js";
import { t as a } from "./useAnchoredPlacement-CXwj2tEU.js";
import { a as o } from "./useFocusTrap-BqEcSVwv.js";
import { n as s } from "./useMessages-ToYaSjFX.js";
import { Fragment as ee, Teleport as te, computed as c, createBlock as l, createCommentVNode as u, createElementBlock as d, createElementVNode as f, createTextVNode as ne, createVNode as p, defineComponent as m, nextTick as h, normalizeClass as g, normalizeStyle as re, onBeforeUnmount as ie, openBlock as _, ref as v, renderList as y, toDisplayString as b, unref as x, useId as S, vShow as C, watch as w, withDirectives as T } from "vue";
// src/components/ui/Combobox.vue?vue&type=script&setup=true&lang.ts
var E = { class: "phlix-combobox__field" }, D = [
	"aria-expanded",
	"aria-controls",
	"aria-activedescendant",
	"aria-label",
	"placeholder",
	"disabled",
	"value"
], O = ["id", "aria-label"], ae = [
	"id",
	"aria-selected",
	"aria-disabled",
	"onClick",
	"onPointermove"
], oe = { class: "phlix-combobox__check" }, se = {
	key: 0,
	class: "phlix-combobox__empty",
	role: "presentation"
}, k = /*#__PURE__*/ t(/* @__PURE__ */ m({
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
		let k = t, { t: A } = s(), j = m, M = c(() => r(k.options)), N = S(), P = v(!1), F = v(-1), I = v(""), L = v(!1), R = v(null), z = v(null), B = v(null), V = c(() => M.value.find((e) => e.value === k.modelValue)?.label ?? ""), H = c(() => {
			if (!L.value || I.value.trim() === "") return M.value;
			let e = I.value.toLowerCase();
			return M.value.filter((t) => t.label.toLowerCase().includes(e));
		}), U = c(() => F.value >= 0 ? `${N}-opt-${F.value}` : void 0), { flipped: W, style: G, updatePosition: ce } = a(R, B, {
			gap: 4,
			fallbackWidth: 200,
			fallbackHeight: 280
		}, P), K = v(""), le = c(() => K.value ? {
			...G.value,
			minWidth: K.value
		} : G.value);
		o(B, P);
		function q() {
			let e = R.value?.getBoundingClientRect();
			e && (K.value = `${e.width}px`), ce();
		}
		w(() => k.modelValue, () => {
			P.value && L.value || (I.value = V.value);
		}, { immediate: !0 });
		function J() {
			k.disabled || P.value || (P.value = !0, F.value = H.value.findIndex((e) => e.value === k.modelValue), F.value < 0 && (F.value = H.value.findIndex((e) => !e.disabled)), h(() => {
				q(), Z();
			}));
		}
		function Y() {
			I.value = V.value, L.value = !1, P.value = !1;
		}
		function X(e) {
			let t = H.value[e];
			t && !t.disabled && (t.value !== k.modelValue && (j("update:modelValue", t.value), j("change", t.value)), I.value = t.label, L.value = !1, P.value = !1, z.value?.focus());
		}
		function ue(e) {
			H.value.length !== 0 && (F.value = n(H.value, F.value, e), h(Z));
		}
		function Z() {
			B.value?.querySelector(".is-active")?.scrollIntoView?.({ block: "nearest" });
		}
		function Q(e) {
			I.value = e.target.value, L.value = !0, P.value = !0, F.value = i(H.value, "first"), h(q);
		}
		function de(e) {
			if (!k.disabled) switch (e.key) {
				case "ArrowDown":
				case "ArrowUp": {
					if (!P.value) {
						e.preventDefault(), J();
						break;
					}
					let t = e.key === "ArrowDown";
					if (H.value.length === 0 || F.value < 0 || F.value === i(H.value, t ? "last" : "first")) break;
					e.preventDefault(), ue(t ? 1 : -1);
					break;
				}
				case "Enter":
					P.value && F.value >= 0 && (e.preventDefault(), X(F.value));
					break;
				case "Escape":
					P.value ? (e.preventDefault(), Y()) : (e.preventDefault(), z.value?.blur());
					break;
				case "Tab": P.value && Y();
			}
		}
		function $(e) {
			if (!P.value) return;
			let t = e.target;
			R.value?.contains(t) || B.value?.contains(t) || Y();
		}
		return w(P, (e) => {
			e ? document.addEventListener("pointerdown", $, !0) : document.removeEventListener("pointerdown", $, !0);
		}), ie(() => document.removeEventListener("pointerdown", $, !0)), (n, r) => (_(), d("div", {
			ref_key: "rootEl",
			ref: R,
			class: g(["phlix-combobox", {
				"is-open": P.value,
				"is-disabled": t.disabled
			}])
		}, [f("div", E, [
			p(e, {
				name: "search",
				class: "phlix-combobox__search"
			}),
			f("input", {
				ref_key: "inputEl",
				ref: z,
				class: "phlix-combobox__input",
				type: "text",
				role: "combobox",
				autocomplete: "off",
				"aria-autocomplete": "list",
				"aria-expanded": P.value,
				"aria-controls": P.value ? `${x(N)}-list` : void 0,
				"aria-activedescendant": P.value ? U.value : void 0,
				"aria-label": t.label,
				placeholder: t.placeholder ?? x(A)("common.searchPlaceholder"),
				disabled: t.disabled,
				value: I.value,
				onInput: Q,
				onFocus: J,
				onKeydown: de
			}, null, 40, D),
			p(e, {
				name: "chevron-down",
				class: "phlix-combobox__caret"
			})
		]), (_(), l(te, { to: "body" }, [T(f("ul", {
			id: `${x(N)}-list`,
			ref_key: "listEl",
			ref: B,
			class: g(["phlix-combobox__list", { "is-flipped": x(W) }]),
			style: re(le.value),
			role: "listbox",
			"aria-label": t.label
		}, [(_(!0), d(ee, null, y(H.value, (n, r) => (_(), d("li", {
			id: `${x(N)}-opt-${r}`,
			key: n.value,
			class: g(["phlix-combobox__option", {
				"is-active": r === F.value,
				"is-disabled": n.disabled
			}]),
			role: "option",
			"aria-selected": n.value === t.modelValue,
			"aria-disabled": n.disabled || void 0,
			onClick: (e) => X(r),
			onPointermove: (e) => !n.disabled && (F.value = r)
		}, [f("span", oe, [n.value === t.modelValue ? (_(), l(e, {
			key: 0,
			name: "check"
		})) : u("", !0)]), ne(" " + b(n.label), 1)], 42, ae))), 128)), H.value.length === 0 ? (_(), d("li", se, b(x(A)("common.noMatches")), 1)) : u("", !0)], 14, O), [[C, P.value]])]))], 2));
	}
}), [["__scopeId", "data-v-fbd97f4c"]]);
export { k as t };

//# sourceMappingURL=Combobox-BTOFQ53J.js.map