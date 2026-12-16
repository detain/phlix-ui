import { Teleport as e, Transition as t, computed as n, createBlock as r, createCommentVNode as i, createElementBlock as a, createElementVNode as o, createVNode as s, defineComponent as c, normalizeClass as l, openBlock as u, ref as d, renderSlot as f, toDisplayString as p, unref as m, useId as h, withCtx as g, withModifiers as _ } from "vue";
import { t as v } from "./IconButton-CwjZJXh8.js";
import { i as y } from "./useFocusTrap-DfJZHafb.js";
import { n as b } from "./useMessages-CyjUQgsH.js";
import { f as x } from "./messages-DNOvS52D.js";
// src/components/ui/Modal.vue?vue&type=script&setup=true&lang.ts
var S = ["aria-labelledby"], C = {
	key: 0,
	class: "phlix-modal__header"
}, w = ["id"], T = { class: "phlix-modal__body" }, E = {
	key: 1,
	class: "phlix-modal__footer"
}, D = /*#__PURE__*/ x(/* @__PURE__ */ c({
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
		size: { default: "md" }
	},
	emits: ["update:modelValue", "close"],
	setup(c, { emit: x }) {
		let { t: D } = b(), O = c, k = x, A = n(() => O.modelValue), j = d(null), M = h();
		function N() {
			k("update:modelValue", !1), k("close");
		}
		function P() {
			O.dismissible && N();
		}
		return y(j, A, { onEscape: () => O.dismissible ? (N(), !0) : !1 }), (n, d) => (u(), r(e, { to: "body" }, [s(t, { name: "phlix-modal" }, {
			default: g(() => [c.modelValue ? (u(), a("div", {
				key: 0,
				class: "phlix-modal",
				onPointerdown: _(P, ["self"])
			}, [o("div", {
				ref_key: "panelEl",
				ref: j,
				class: l(["phlix-modal__panel", `phlix-modal__panel--${c.size}`]),
				role: "dialog",
				"aria-modal": "true",
				"aria-labelledby": c.title ? m(M) : void 0,
				tabindex: "-1"
			}, [
				c.title || !c.hideClose ? (u(), a("header", C, [c.title ? (u(), a("h2", {
					key: 0,
					id: m(M),
					class: "phlix-modal__title"
				}, p(c.title), 9, w)) : i("", !0), c.hideClose ? i("", !0) : (u(), r(v, {
					key: 1,
					name: "x",
					label: m(D)("common.close"),
					size: "sm",
					class: "phlix-modal__close",
					onClick: N
				}, null, 8, ["label"]))])) : i("", !0),
				o("div", T, [f(n.$slots, "default", {}, void 0, !0)]),
				n.$slots.footer ? (u(), a("footer", E, [f(n.$slots, "footer", {}, void 0, !0)])) : i("", !0)
			], 10, S)], 32)) : i("", !0)]),
			_: 3
		})]));
	}
}), [["__scopeId", "data-v-66b49e33"]]);
export { D as t };

//# sourceMappingURL=Modal-OX_eRDpc.js.map