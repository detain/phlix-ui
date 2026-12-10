import { d as e, f as t } from "./messages-CJrHtZON.js";
import { n, r, t as i } from "./listbox-DHdXHPTc.js";
import { t as ee } from "./useAnchoredPlacement-CXwj2tEU.js";
import { a as te } from "./useFocusTrap-COFjLSDs.js";
import { n as ne } from "./useMessages-YyT0f4xD.js";
import { Fragment as a, Teleport as o, computed as s, createBlock as c, createCommentVNode as l, createElementBlock as u, createElementVNode as d, createTextVNode as re, createVNode as f, defineComponent as p, mergeModels as m, nextTick as h, normalizeClass as g, normalizeStyle as _, onBeforeUnmount as v, openBlock as y, ref as b, renderList as ie, toDisplayString as x, unref as S, useId as C, useModel as w, vShow as ae, watch as T, withDirectives as oe } from "vue";
// src/components/ui/Combobox.vue?vue&type=script&setup=true&lang.ts
var se = { class: "phlix-combobox__field" }, E = [
	"aria-expanded",
	"aria-controls",
	"aria-activedescendant",
	"aria-label",
	"placeholder",
	"disabled",
	"value"
], D = ["id", "aria-label"], O = [
	"id",
	"aria-selected",
	"aria-disabled",
	"onClick",
	"onPointermove"
], ce = { class: "phlix-combobox__check" }, le = {
	key: 0,
	class: "phlix-combobox__empty",
	role: "presentation"
}, k = /*#__PURE__*/ t(/* @__PURE__ */ p({
	__name: "Combobox",
	props: /*@__PURE__*/ m({
		modelValue: {},
		options: {},
		placeholder: {},
		label: {},
		disabled: {
			type: Boolean,
			default: !1
		}
	}, {
		open: {
			type: Boolean,
			default: !1
		},
		openModifiers: {}
	}),
	emits: /*@__PURE__*/ m(["update:modelValue", "change"], ["update:open"]),
	setup(t, { expose: p, emit: m }) {
		let k = t, { t: A } = ne(), j = m, M = s(() => r(k.options)), N = C(), P = w(t, "open"), F = b(-1), I = b(""), L = b(!1), R = b(null), z = b(null), B = b(null), V = s(() => M.value.find((e) => e.value === k.modelValue)?.label ?? ""), H = s(() => {
			if (!L.value || I.value.trim() === "") return M.value;
			let e = I.value.toLowerCase();
			return M.value.filter((t) => t.label.toLowerCase().includes(e));
		}), U = s(() => F.value >= 0 ? `${N}-opt-${F.value}` : void 0), { flipped: W, style: G, updatePosition: ue } = ee(R, B, {
			gap: 4,
			fallbackWidth: 200,
			fallbackHeight: 280
		}, P), K = b(""), de = s(() => K.value ? {
			...G.value,
			minWidth: K.value
		} : G.value);
		te(B, P);
		function q() {
			let e = R.value?.getBoundingClientRect();
			e && (K.value = `${e.width}px`), ue();
		}
		T(() => k.modelValue, () => {
			P.value && L.value || (I.value = V.value);
		}, { immediate: !0 });
		function fe() {
			document.addEventListener("pointerdown", $, !0), F.value < 0 && (F.value = H.value.findIndex((e) => !e.disabled)), h(() => {
				q(), Q();
			});
		}
		function J() {
			document.removeEventListener("pointerdown", $, !0);
		}
		let pe = s(() => {
			let e = M.value.find((e) => e.value === k.modelValue);
			return e ? H.value.indexOf(e) : -1;
		});
		function Y() {
			k.disabled || P.value || (P.value = !0, F.value = pe.value, F.value < 0 && (F.value = H.value.findIndex((e) => !e.disabled)));
		}
		function X() {
			I.value = V.value, L.value = !1, P.value = !1;
		}
		function Z(e) {
			let t = H.value[e];
			t && !t.disabled && (t.value !== k.modelValue && (j("update:modelValue", t.value), j("change", t.value)), I.value = t.label, L.value = !1, P.value = !1, z.value?.focus());
		}
		function me(e) {
			H.value.length !== 0 && (F.value = n(H.value, F.value, e), h(Q));
		}
		function Q() {
			B.value?.querySelector(".is-active")?.scrollIntoView?.({ block: "nearest" });
		}
		function he(e) {
			I.value = e.target.value, L.value = !0, P.value = !0, F.value = i(H.value, "first"), h(q);
		}
		function ge(e) {
			if (!k.disabled) switch (e.key) {
				case "ArrowDown":
				case "ArrowUp": {
					if (!P.value) {
						e.preventDefault(), Y();
						break;
					}
					let t = e.key === "ArrowDown";
					if (H.value.length === 0 || F.value < 0 || F.value === i(H.value, t ? "last" : "first")) break;
					e.preventDefault(), me(t ? 1 : -1);
					break;
				}
				case "Enter":
					P.value && F.value >= 0 && (e.preventDefault(), Z(F.value));
					break;
				case "Escape":
					P.value ? (e.preventDefault(), X()) : (e.preventDefault(), z.value?.blur());
					break;
				case "Tab": P.value && X();
			}
		}
		function $(e) {
			if (!P.value) return;
			let t = e.target;
			R.value?.contains(t) || B.value?.contains(t) || X();
		}
		T(P, (e) => e ? fe() : J(), { immediate: !0 }), v(J);
		function _e() {
			P.value ? X() : Y();
		}
		return p({
			toggleList: _e,
			flipped: W
		}), (n, r) => (y(), u("div", {
			ref_key: "rootEl",
			ref: R,
			class: g(["phlix-combobox", {
				"is-open": P.value,
				"is-disabled": t.disabled
			}])
		}, [d("div", se, [
			f(e, {
				name: "search",
				class: "phlix-combobox__search"
			}),
			d("input", {
				ref_key: "inputEl",
				ref: z,
				class: "phlix-combobox__input",
				type: "text",
				role: "combobox",
				autocomplete: "off",
				"aria-autocomplete": "list",
				"aria-expanded": P.value,
				"aria-controls": P.value ? `${S(N)}-list` : void 0,
				"aria-activedescendant": P.value ? U.value : void 0,
				"aria-label": t.label,
				placeholder: t.placeholder ?? S(A)("common.searchPlaceholder"),
				disabled: t.disabled,
				value: I.value,
				onInput: he,
				onFocus: Y,
				onKeydown: ge
			}, null, 40, E),
			f(e, {
				name: "chevron-down",
				class: "phlix-combobox__caret"
			})
		]), (y(), c(o, { to: "body" }, [oe(d("ul", {
			id: `${S(N)}-list`,
			ref_key: "listEl",
			ref: B,
			class: g(["phlix-combobox__list", { "is-flipped": S(W) }]),
			style: _(de.value),
			role: "listbox",
			"aria-label": t.label
		}, [(y(!0), u(a, null, ie(H.value, (n, r) => (y(), u("li", {
			id: `${S(N)}-opt-${r}`,
			key: n.value,
			class: g(["phlix-combobox__option", {
				"is-active": r === F.value,
				"is-disabled": n.disabled
			}]),
			role: "option",
			"aria-selected": n.value === t.modelValue,
			"aria-disabled": n.disabled || void 0,
			onClick: (e) => Z(r),
			onPointermove: (e) => !n.disabled && (F.value = r)
		}, [d("span", ce, [n.value === t.modelValue ? (y(), c(e, {
			key: 0,
			name: "check"
		})) : l("", !0)]), re(" " + x(n.label), 1)], 42, O))), 128)), H.value.length === 0 ? (y(), u("li", le, x(S(A)("common.noMatches")), 1)) : l("", !0)], 14, D), [[ae, P.value]])]))], 2));
	}
}), [["__scopeId", "data-v-8939c4e9"]]);
export { k as t };

//# sourceMappingURL=Combobox-Cc8kp6_l.js.map