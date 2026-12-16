import { createBlock as e, createCommentVNode as t, createElementBlock as n, createElementVNode as r, createVNode as i, defineComponent as a, normalizeClass as o, onBeforeUnmount as s, onMounted as c, openBlock as l, ref as u, renderSlot as d } from "vue";
import { d as f, f as p } from "./messages-DNOvS52D.js";
// src/components/ui/Button.vue?vue&type=script&setup=true&lang.ts
var m = [
	"type",
	"disabled",
	"aria-disabled",
	"aria-busy"
], h = {
	key: 0,
	class: "phlix-btn__spinner"
}, g = { class: "phlix-btn__label" }, _ = /*#__PURE__*/ p(/* @__PURE__ */ a({
	__name: "Button",
	props: {
		variant: { default: "solid" },
		size: { default: "md" },
		type: { default: "button" },
		loading: {
			type: Boolean,
			default: !1
		},
		disabled: {
			type: Boolean,
			default: !1
		},
		block: {
			type: Boolean,
			default: !1
		},
		leftIcon: {},
		rightIcon: {}
	},
	setup(a) {
		let p = a, _ = u(null);
		function v(e) {
			p.loading && (e.preventDefault(), e.stopImmediatePropagation());
		}
		function y(e) {
			p.loading && "submitter" in e && e.submitter === _.value && (e.preventDefault(), e.stopImmediatePropagation());
		}
		let b = null;
		return c(() => {
			let e = _.value?.closest("form");
			e && (e.addEventListener("submit", y, !0), b = e);
		}), s(() => {
			b?.removeEventListener("submit", y, !0), b = null;
		}), (s, c) => (l(), n("button", {
			ref_key: "rootEl",
			ref: _,
			type: a.type,
			class: o(["phlix-btn", [
				`phlix-btn--${a.variant}`,
				`phlix-btn--${a.size}`,
				{
					"phlix-btn--block": a.block,
					"is-loading": a.loading
				}
			]]),
			disabled: a.disabled || void 0,
			"aria-disabled": a.loading || void 0,
			"aria-busy": a.loading || void 0,
			onClick: v
		}, [
			a.loading ? (l(), n("span", h, [i(f, { name: "spinner" })])) : t("", !0),
			a.leftIcon && !a.loading ? (l(), e(f, {
				key: 1,
				name: a.leftIcon,
				class: "phlix-btn__icon"
			}, null, 8, ["name"])) : t("", !0),
			r("span", g, [d(s.$slots, "default", {}, void 0, !0)]),
			a.rightIcon ? (l(), e(f, {
				key: 2,
				name: a.rightIcon,
				class: "phlix-btn__icon"
			}, null, 8, ["name"])) : t("", !0)
		], 10, m));
	}
}), [["__scopeId", "data-v-6b86684a"]]);
export { _ as t };

//# sourceMappingURL=Button-BPdIqb1d.js.map