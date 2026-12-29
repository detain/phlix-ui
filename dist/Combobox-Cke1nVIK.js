import { Fragment as e, Teleport as t, computed as n, createBlock as r, createCommentVNode as i, createElementBlock as a, createElementVNode as o, createTextVNode as ee, createVNode as s, defineComponent as c, mergeModels as l, nextTick as u, normalizeClass as d, normalizeStyle as te, onBeforeUnmount as ne, openBlock as f, ref as p, renderList as re, toDisplayString as m, unref as h, useId as g, useModel as _, vShow as v, watch as y, withDirectives as b } from "vue";
import { d as x, f as S } from "./messages-DK5SZmXa.js";
import { i as C, n as w, r as T } from "./listbox-CDmE1tAs.js";
import { t as ie } from "./useAnchoredPlacement-BQatBxmG.js";
import { a as ae } from "./useFocusTrap-DIGnCghz.js";
import { n as oe } from "./useMessages-Io0kI8ve.js";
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
}, k = /*#__PURE__*/ S(/* @__PURE__ */ c({
	__name: "Combobox",
	props: /*@__PURE__*/ l({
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
	emits: /*@__PURE__*/ l(["update:modelValue", "change"], ["update:open"]),
	setup(c, { expose: l, emit: S }) {
		let k = c, { t: A } = oe(), j = S, M = n(() => C(k.options)), N = g(), P = _(c, "open"), F = p(-1), I = p(""), L = p(!1), R = p(null), z = p(null), B = p(null), V = n(() => M.value.find((e) => e.value === k.modelValue)?.label ?? ""), H = n(() => {
			if (!L.value || I.value.trim() === "") return M.value;
			let e = I.value.toLowerCase();
			return M.value.filter((t) => t.label.toLowerCase().includes(e));
		}), U = n(() => F.value >= 0 ? `${N}-opt-${F.value}` : void 0), { flipped: W, style: G, updatePosition: ue } = ie(R, B, {
			gap: 4,
			fallbackWidth: 200,
			fallbackHeight: 280
		}, P), K = p(""), de = n(() => K.value ? {
			...G.value,
			minWidth: K.value
		} : G.value);
		ae(B, P);
		function q() {
			let e = R.value?.getBoundingClientRect();
			e && (K.value = `${e.width}px`), ue();
		}
		y(() => k.modelValue, () => {
			P.value && L.value || (I.value = V.value);
		}, { immediate: !0 });
		function J() {
			document.removeEventListener("pointerdown", $, !0);
		}
		let et = n(() => {
			let e = M.value.find((e) => e.value === k.modelValue);
			return e ? H.value.indexOf(e) : -1;
		});
		function Y() {
			k.disabled || P.value || (P.value = !0, F.value = et.value, F.value < 0 && (F.value = H.value.findIndex((e) => !e.disabled)));
		}
		function X() {
			I.value = V.value, L.value = !1, P.value = !1;
		}
		function Z(e) {
			let t = H.value[e];
			t && !t.disabled && (t.value !== k.modelValue && (j("update:modelValue", t.value), j("change", t.value)), I.value = t.label, L.value = !1, P.value = !1, z.value?.focus());
		}
		function tt(e) {
			H.value.length !== 0 && (F.value = T(H.value, F.value, e), u(Q));
		}
		function Q() {
			B.value?.querySelector(".is-active")?.scrollIntoView?.({ block: "nearest" });
		}
		function nt() {
			I.value = z.value?.value ?? "", L.value = !0, P.value = !0, F.value = w(H.value, "first"), u(q);
		}
		function rt(e) {
			if (!k.disabled) switch (e.key) {
				case "ArrowDown":
				case "ArrowUp": {
					if (!P.value) {
						e.preventDefault(), Y();
						break;
					}
					let t = e.key === "ArrowDown";
					if (H.value.length === 0 || F.value < 0 || F.value === w(H.value, t ? "last" : "first")) break;
					e.preventDefault(), tt(t ? 1 : -1);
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
			let t = e.target instanceof Node ? e.target : null;
			R.value?.contains(t) || B.value?.contains(t) || X();
		}
		return y(P, (e) => e ? (document.addEventListener("pointerdown", $, !0), F.value < 0 && (F.value = H.value.findIndex((e) => !e.disabled)), u(() => {
			q(), Q();
		}), void 0) : J(), { immediate: !0 }), ne(J), l({
			toggleList: function() {
				P.value ? X() : Y();
			},
			flipped: W
		}), (n, l) => (f(), a("div", {
			ref_key: "rootEl",
			ref: R,
			class: d(["phlix-combobox", {
				"is-open": P.value,
				"is-disabled": c.disabled
			}])
		}, [o("div", se, [
			s(x, {
				name: "search",
				class: "phlix-combobox__search"
			}),
			o("input", {
				ref_key: "inputEl",
				ref: z,
				class: "phlix-combobox__input",
				type: "text",
				role: "combobox",
				autocomplete: "off",
				"aria-autocomplete": "list",
				"aria-expanded": P.value,
				"aria-controls": P.value ? `${h(N)}-list` : void 0,
				"aria-activedescendant": P.value ? U.value : void 0,
				"aria-label": c.label,
				placeholder: c.placeholder ?? h(A)("common.searchPlaceholder"),
				disabled: c.disabled,
				value: I.value,
				onInput: nt,
				onFocus: Y,
				onKeydown: rt
			}, null, 40, E),
			s(x, {
				name: "chevron-down",
				class: "phlix-combobox__caret"
			})
		]), (f(), r(t, { to: "body" }, [b(o("ul", {
			id: `${h(N)}-list`,
			ref_key: "listEl",
			ref: B,
			class: d(["phlix-combobox__list", { "is-flipped": h(W) }]),
			style: te(de.value),
			role: "listbox",
			"aria-label": c.label
		}, [(f(!0), a(e, null, re(H.value, (e, t) => (f(), a("li", {
			id: `${h(N)}-opt-${t}`,
			key: e.value,
			class: d(["phlix-combobox__option", {
				"is-active": t === F.value,
				"is-disabled": e.disabled
			}]),
			role: "option",
			"aria-selected": e.value === c.modelValue,
			"aria-disabled": e.disabled || void 0,
			onClick: (e) => Z(t),
			onPointermove: (n) => !e.disabled && (F.value = t)
		}, [o("span", ce, [e.value === c.modelValue ? (f(), r(x, {
			key: 0,
			name: "check"
		})) : i("", !0)]), ee(" " + m(e.label), 1)], 42, O))), 128)), H.value.length === 0 ? (f(), a("li", le, m(h(A)("common.noMatches")), 1)) : i("", !0)], 14, D), [[v, P.value]])]))], 2));
	}
}), [["__scopeId", "data-v-5d1a9a90"]]);
export { k as t };

//# sourceMappingURL=Combobox-Cke1nVIK.js.map