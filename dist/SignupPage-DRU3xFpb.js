import { t as e } from "./SignupForm-BX58kLw8.js";
import { t } from "./AuthRedirectNotice-CQ3DRPrY.js";
import { i as n } from "./safeRedirect-BWtidLKh.js";
import { a as r } from "./usePreferencesStore-lEBBATdY.js";
import { f as i } from "./messages-Ca6dwCDv.js";
import { createCommentVNode as a, createElementBlock as o, createElementVNode as s, createSlots as c, createVNode as l, defineComponent as u, openBlock as d, renderSlot as f, unref as p, withCtx as m } from "vue";
// src/pages/SignupPage.vue?vue&type=script&setup=true&lang.ts
var h = { class: "auth-page" }, g = {
	key: 0,
	class: "auth-page__glow",
	"aria-hidden": "true"
}, _ = { class: "auth-page__center" }, v = { class: "auth-page__stack" }, y = /*#__PURE__*/ i(/* @__PURE__ */ u({
	__name: "SignupPage",
	setup(i) {
		let u = r();
		return (r, i) => (d(), o("div", h, [
			l(n, {
				enabled: p(u).atmosphere,
				grain: !0,
				vignette: !0
			}, null, 8, ["enabled"]),
			p(u).atmosphere ? (d(), o("div", g)) : a("", !0),
			s("div", _, [s("div", v, [l(t), l(e, null, c({ _: 2 }, [r.$slots.oauth ? {
				name: "oauth",
				fn: m(() => [f(r.$slots, "oauth", {}, void 0, !0)]),
				key: "0"
			} : void 0]), 1024)])])
		]));
	}
}), [["__scopeId", "data-v-4fdc229e"]]);
export { y as default };

//# sourceMappingURL=SignupPage-DRU3xFpb.js.map