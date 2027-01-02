import { Fragment as e, Teleport as t, computed as n, createBlock as r, createCommentVNode as i, createElementBlock as a, createElementVNode as o, createTextVNode as s, createVNode as c, defineComponent as l, mergeModels as u, mergeProps as d, nextTick as f, normalizeClass as p, normalizeStyle as ee, onBeforeUnmount as te, openBlock as m, ref as h, renderList as ne, toDisplayString as g, unref as _, useId as re, useModel as ie, vShow as ae, watch as v, withDirectives as oe } from "vue";
import { t as y } from "./Icon-CW9FfPUX.js";
import { i as se, n as b, r as x } from "./listbox-CDmE1tAs.js";
import { t as ce } from "./useAnchoredPlacement-BQatBxmG.js";
import { c as le } from "./useFocusTrap-Bhq5su6N.js";
import { n as S } from "./useMessages-du0UkR0w.js";
import { i as C, n as ue, r as de, t as w } from "./formField-StMKtOG8.js";
import { t as T } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/components/ui/Combobox.vue?vue&type=script&setup=true&lang.ts
var E = ["id"], et = { class: "phlix-combobox__field" }, tt = [
	"aria-expanded",
	"aria-controls",
	"aria-activedescendant",
	"aria-label",
	"aria-labelledby",
	"placeholder",
	"disabled",
	"value"
], nt = ["id", "aria-label"], rt = [
	"id",
	"aria-selected",
	"aria-disabled",
	"onClick",
	"onPointermove"
], it = { class: "phlix-combobox__check" }, at = {
	key: 0,
	class: "phlix-combobox__empty",
	role: "presentation"
}, ot = ["id"], D = /*#__PURE__*/ T(/* @__PURE__ */ l({
	__name: "Combobox",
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
		}
	}, {
		open: {
			type: Boolean,
			default: !1
		},
		openModifiers: {}
	}),
	emits: /*@__PURE__*/ u(["update:modelValue", "change"], ["update:open"]),
	setup(l, { expose: u, emit: T }) {
		let D = l, { t: O } = S(), k = T, A = n(() => se(D.options)), j = re(), { labelId: M, msgId: N } = ue(j), P = n(() => C(D.label, M.value, D.labelVisible)), F = ie(l, "open"), I = h(-1), L = h(""), R = h(!1), z = h(null), B = h(null), V = h(null), H = n(() => A.value.find((e) => e.value === D.modelValue)?.label ?? ""), U = n(() => {
			if (!R.value || L.value.trim() === "") return A.value;
			let e = L.value.toLowerCase();
			return A.value.filter((t) => t.label.toLowerCase().includes(e));
		}), st = n(() => I.value >= 0 ? `${j}-opt-${I.value}` : void 0), { flipped: W, style: G, updatePosition: ct } = ce(z, V, {
			gap: 4,
			fallbackWidth: 200,
			fallbackHeight: 280
		}, F), K = h(""), lt = n(() => K.value ? {
			...G.value,
			minWidth: K.value
		} : G.value);
		le(V, F);
		function q() {
			let e = z.value?.getBoundingClientRect();
			e && (K.value = `${e.width}px`), ct();
		}
		v(() => D.modelValue, () => {
			F.value && R.value || (L.value = H.value);
		}, { immediate: !0 });
		function J() {
			document.removeEventListener("pointerdown", $, !0);
		}
		let ut = n(() => {
			let e = A.value.find((e) => e.value === D.modelValue);
			return e ? U.value.indexOf(e) : -1;
		});
		function Y() {
			D.disabled || F.value || (F.value = !0, I.value = ut.value, I.value < 0 && (I.value = U.value.findIndex((e) => !e.disabled)));
		}
		function X() {
			L.value = H.value, R.value = !1, F.value = !1;
		}
		function Z(e) {
			let t = U.value[e];
			t && !t.disabled && (t.value !== D.modelValue && (k("update:modelValue", t.value), k("change", t.value)), L.value = t.label, R.value = !1, F.value = !1, B.value?.focus());
		}
		function dt(e) {
			U.value.length !== 0 && (I.value = x(U.value, I.value, e), f(Q));
		}
		function Q() {
			V.value?.querySelector(".is-active")?.scrollIntoView?.({ block: "nearest" });
		}
		function en() {
			L.value = B.value?.value ?? "", R.value = !0, F.value = !0, I.value = b(U.value, "first"), f(q);
		}
		function tn(e) {
			if (!D.disabled) switch (e.key) {
				case "ArrowDown":
				case "ArrowUp": {
					if (!F.value) {
						e.preventDefault(), Y();
						break;
					}
					let t = e.key === "ArrowDown";
					if (U.value.length === 0 || I.value < 0 || I.value === b(U.value, t ? "last" : "first")) break;
					e.preventDefault(), dt(t ? 1 : -1);
					break;
				}
				case "Enter":
					F.value && I.value >= 0 && (e.preventDefault(), Z(I.value));
					break;
				case "Escape":
					F.value ? (e.preventDefault(), X()) : (e.preventDefault(), B.value?.focus());
					break;
				case "Tab": F.value && X();
			}
		}
		function $(e) {
			if (!F.value) return;
			let t = e.target instanceof Node ? e.target : null;
			z.value?.contains(t) || V.value?.contains(t) || X();
		}
		return v(F, (e) => e ? (document.addEventListener("pointerdown", $, !0), I.value < 0 && (I.value = U.value.findIndex((e) => !e.disabled)), f(() => {
			q(), Q();
		}), void 0) : J(), { immediate: !0 }), te(J), u({
			toggleList: function() {
				F.value ? X() : Y();
			},
			flipped: W
		}), (n, u) => (m(), a("div", {
			ref_key: "rootEl",
			ref: z,
			class: p(["phlix-combobox", {
				"is-open": F.value,
				"is-disabled": l.disabled,
				"is-invalid": _(de)(l.error)
			}])
		}, [
			l.label && l.labelVisible ? (m(), a("span", {
				key: 0,
				id: _(M),
				class: "phlix-combobox__label"
			}, g(l.label), 9, E)) : i("", !0),
			o("div", et, [
				c(y, {
					name: "search",
					class: "phlix-combobox__search"
				}),
				o("input", d({
					ref_key: "inputEl",
					ref: B,
					class: "phlix-combobox__input",
					type: "text",
					role: "combobox",
					autocomplete: "off",
					"aria-autocomplete": "list",
					"aria-expanded": F.value,
					"aria-controls": F.value ? `${_(j)}-list` : void 0,
					"aria-activedescendant": F.value ? st.value : void 0,
					"aria-label": P.value["aria-label"],
					"aria-labelledby": P.value["aria-labelledby"]
				}, _(w)(l.error, _(N)), {
					placeholder: l.placeholder ?? _(O)("common.searchPlaceholder"),
					disabled: l.disabled,
					value: L.value,
					onInput: en,
					onFocus: Y,
					onKeydown: tn
				}), null, 16, tt),
				c(y, {
					name: "chevron-down",
					class: "phlix-combobox__caret"
				})
			]),
			(m(), r(t, { to: "body" }, [oe(o("ul", {
				id: `${_(j)}-list`,
				ref_key: "listEl",
				ref: V,
				class: p(["phlix-combobox__list", { "is-flipped": _(W) }]),
				style: ee(lt.value),
				role: "listbox",
				"aria-label": l.label
			}, [(m(!0), a(e, null, ne(U.value, (e, t) => (m(), a("li", {
				id: `${_(j)}-opt-${t}`,
				key: e.value,
				class: p(["phlix-combobox__option", {
					"is-active": t === I.value,
					"is-disabled": e.disabled
				}]),
				role: "option",
				"aria-selected": e.value === l.modelValue,
				"aria-disabled": e.disabled || void 0,
				onClick: (e) => Z(t),
				onPointermove: (e) => function(e) {
					U.value[e]?.disabled || (I.value = e, f(Q));
				}(t)
			}, [o("span", it, [e.value === l.modelValue ? (m(), r(y, {
				key: 0,
				name: "check"
			})) : i("", !0)]), s(" " + g(e.label), 1)], 42, rt))), 128)), U.value.length === 0 ? (m(), a("li", at, g(_(O)("common.noMatches")), 1)) : i("", !0)], 14, nt), [[ae, F.value]])])),
			o("p", {
				id: _(N),
				class: "phlix-combobox__error",
				"aria-live": "polite"
			}, g(l.error || ""), 9, ot)
		], 2));
	}
}), [["__scopeId", "data-v-75d49acc"]]);
export { D as t };

//# sourceMappingURL=Combobox-D6ote8sm.js.map