import { d as e, f as t } from "./messages-Ca6dwCDv.js";
import { createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createVNode as o, defineComponent as s, normalizeClass as c, onBeforeUnmount as l, onMounted as u, openBlock as d, ref as f, renderSlot as p } from "vue";
// src/components/ui/Button.vue?vue&type=script&setup=true&lang.ts
var m = [
	"type",
	"disabled",
	"aria-disabled",
	"aria-busy"
], h = {
	key: 0,
	class: "phlix-btn__spinner"
}, g = { class: "phlix-btn__label" }, _ = /*#__PURE__*/ t(/* @__PURE__ */ s({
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
	setup(t) {
		let s = t, _ = f(null);
		function v(e) {
			s.loading && (e.preventDefault(), e.stopImmediatePropagation());
		}
		function y(e) {
			s.loading && "submitter" in e && e.submitter === _.value && (e.preventDefault(), e.stopImmediatePropagation());
		}
		let b = null;
		return u(() => {
			let e = _.value?.closest("form");
			e && (e.addEventListener("submit", y, !0), b = e);
		}), l(() => {
			b?.removeEventListener("submit", y, !0), b = null;
		}), (s, l) => (d(), i("button", {
			ref_key: "rootEl",
			ref: _,
			type: t.type,
			class: c(["phlix-btn", [
				`phlix-btn--${t.variant}`,
				`phlix-btn--${t.size}`,
				{
					"phlix-btn--block": t.block,
					"is-loading": t.loading
				}
			]]),
			disabled: t.disabled || void 0,
			"aria-disabled": t.loading || void 0,
			"aria-busy": t.loading || void 0,
			onClick: v
		}, [
			t.loading ? (d(), i("span", h, [o(e, { name: "spinner" })])) : r("", !0),
			t.leftIcon && !t.loading ? (d(), n(e, {
				key: 1,
				name: t.leftIcon,
				class: "phlix-btn__icon"
			}, null, 8, ["name"])) : r("", !0),
			a("span", g, [p(s.$slots, "default", {}, void 0, !0)]),
			t.rightIcon ? (d(), n(e, {
				key: 2,
				name: t.rightIcon,
				class: "phlix-btn__icon"
			}, null, 8, ["name"])) : r("", !0)
		], 10, m));
	}
}), [["__scopeId", "data-v-6b86684a"]]);
export { _ as t };

//# sourceMappingURL=Button-Cw7aBDq5.js.map