import { t as e } from "./IconButton-DklI1qDM.js";
import { r as t } from "./useFocusTrap-Dq-NVJWl.js";
import { t as n } from "./useMessages-DSxCHSss.js";
import { n as r } from "./Icon-55iG1rR7.js";
import { Teleport as i, Transition as a, computed as o, createBlock as s, createCommentVNode as c, createElementBlock as l, createElementVNode as u, createVNode as d, defineComponent as f, normalizeClass as p, openBlock as m, ref as h, renderSlot as g, toDisplayString as _, unref as v, useId as y, withCtx as b, withModifiers as x } from "vue";
// src/components/ui/Modal.vue?vue&type=script&setup=true&lang.ts
var S = ["aria-labelledby"], C = {
	key: 0,
	class: "phlix-modal__header"
}, w = ["id"], T = { class: "phlix-modal__body" }, E = {
	key: 1,
	class: "phlix-modal__footer"
}, D = /*#__PURE__*/ r(/* @__PURE__ */ f({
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
	setup(r, { emit: f }) {
		let { t: D } = n(), O = r, k = f, A = o(() => O.modelValue), j = h(null), M = y();
		function N() {
			k("update:modelValue", !1), k("close");
		}
		function P() {
			O.dismissible && N();
		}
		return t(j, A, { onEscape: () => O.dismissible ? (N(), !0) : !1 }), (t, n) => (m(), s(i, { to: "body" }, [d(a, { name: "phlix-modal" }, {
			default: b(() => [r.modelValue ? (m(), l("div", {
				key: 0,
				class: "phlix-modal",
				onPointerdown: x(P, ["self"])
			}, [u("div", {
				ref_key: "panelEl",
				ref: j,
				class: p(["phlix-modal__panel", `phlix-modal__panel--${r.size}`]),
				role: "dialog",
				"aria-modal": "true",
				"aria-labelledby": r.title ? v(M) : void 0,
				tabindex: "-1"
			}, [
				r.title || !r.hideClose ? (m(), l("header", C, [r.title ? (m(), l("h2", {
					key: 0,
					id: v(M),
					class: "phlix-modal__title"
				}, _(r.title), 9, w)) : c("", !0), r.hideClose ? c("", !0) : (m(), s(e, {
					key: 1,
					name: "x",
					label: v(D)("common.close"),
					size: "sm",
					class: "phlix-modal__close",
					onClick: N
				}, null, 8, ["label"]))])) : c("", !0),
				u("div", T, [g(t.$slots, "default", {}, void 0, !0)]),
				t.$slots.footer ? (m(), l("footer", E, [g(t.$slots, "footer", {}, void 0, !0)])) : c("", !0)
			], 10, S)], 32)) : c("", !0)]),
			_: 3
		})]));
	}
}), [["__scopeId", "data-v-e2d15186"]]);
export { D as t };

//# sourceMappingURL=Modal-BDkeoVCD.js.map