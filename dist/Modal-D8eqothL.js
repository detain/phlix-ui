import { Teleport as e, Transition as t, computed as n, createBlock as r, createCommentVNode as i, createElementBlock as a, createElementVNode as o, createVNode as s, defineComponent as c, mergeProps as l, normalizeClass as u, openBlock as d, ref as f, renderSlot as p, toDisplayString as m, unref as h, useId as g, withCtx as _, withModifiers as v } from "vue";
import { t as y } from "./IconButton-8aotsTxz.js";
import { r as b, s as x } from "./useFocusTrap-P4kHjTIV.js";
import { n as S } from "./useMessages-BOWqzxJk.js";
import { t as C } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/components/ui/Modal.vue?vue&type=script&setup=true&lang.ts
var w = ["aria-labelledby"], T = {
	key: 0,
	class: "phlix-modal__header"
}, E = ["id"], D = { class: "phlix-modal__body" }, O = {
	key: 1,
	class: "phlix-modal__footer"
}, k = /*#__PURE__*/ C(/* @__PURE__ */ c({
	__name: "Modal",
	props: {
		modelValue: { type: Boolean },
		title: {},
		dismissible: {
			type: Boolean,
			default: !0
		},
		hideClose: {
			type: Boolean,
			default: !1
		},
		size: { default: "md" },
		initialFocus: {
			type: [String, Function],
			default: void 0
		}
	},
	emits: ["update:modelValue", "close"],
	setup(c, { emit: C }) {
		let { t: k } = S(), A = c, j = C, M = n(() => A.modelValue), N = f(null), P = g();
		function F() {
			j("update:modelValue", !1), j("close");
		}
		function I() {
			A.dismissible && F();
		}
		return x(N, M, {
			onEscape: () => A.dismissible ? (F(), !0) : !1,
			initialFocus: () => A.initialFocus
		}), (n, f) => (d(), r(e, { to: "body" }, [s(t, { name: "phlix-modal" }, {
			default: _(() => [c.modelValue ? (d(), a("div", {
				key: 0,
				class: "phlix-modal",
				onPointerdown: v(I, ["self"])
			}, [o("div", {
				ref_key: "panelEl",
				ref: N,
				class: u(["phlix-modal__panel", `phlix-modal__panel--${c.size}`]),
				role: "dialog",
				"aria-modal": "true",
				"aria-labelledby": c.title ? h(P) : void 0,
				tabindex: "-1"
			}, [
				c.title || !c.hideClose ? (d(), a("header", T, [c.title ? (d(), a("h2", {
					key: 0,
					id: h(P),
					class: "phlix-modal__title"
				}, m(c.title), 9, E)) : i("", !0), c.hideClose ? i("", !0) : (d(), r(y, l({
					key: 1,
					name: "x",
					label: h(k)("common.close"),
					size: "sm",
					class: "phlix-modal__close"
				}, { [h(b)]: "" }, { onClick: F }), null, 16, ["label"]))])) : i("", !0),
				o("div", D, [p(n.$slots, "default", {}, void 0, !0)]),
				n.$slots.footer ? (d(), a("footer", O, [p(n.$slots, "footer", {}, void 0, !0)])) : i("", !0)
			], 10, w)], 32)) : i("", !0)]),
			_: 3
		})]));
	}
}), [["__scopeId", "data-v-6038742f"]]);
export { k as t };

//# sourceMappingURL=Modal-D8eqothL.js.map