import { createCommentVNode as e, createElementBlock as t, createElementVNode as n, createSlots as r, createVNode as i, defineComponent as a, openBlock as o, renderSlot as s, unref as c, withCtx as l } from "vue";
import { t as u } from "./SignupForm-B9uw-6yL.js";
import { t as d } from "./AuthRedirectNotice-0Ikq2paN.js";
import { i as f } from "./safeRedirect-BXRM-OaE.js";
import { a as p } from "./usePreferencesStore-2FthqVWQ.js";
import { f as m } from "./messages-CNOgo03i.js";
// src/pages/SignupPage.vue?vue&type=script&setup=true&lang.ts
var h = { class: "auth-page" }, g = {
	key: 0,
	class: "auth-page__glow",
	"aria-hidden": "true"
}, _ = { class: "auth-page__center" }, v = { class: "auth-page__stack" }, y = /*#__PURE__*/ m(/* @__PURE__ */ a({
	__name: "SignupPage",
	setup(a) {
		let m = p();
		return (a, p) => (o(), t("div", h, [
			i(f, {
				enabled: c(m).atmosphere,
				grain: !0,
				vignette: !0
			}, null, 8, ["enabled"]),
			c(m).atmosphere ? (o(), t("div", g)) : e("", !0),
			n("div", _, [n("div", v, [i(d), i(u, null, r({ _: 2 }, [a.$slots.oauth ? {
				name: "oauth",
				fn: l(() => [s(a.$slots, "oauth", {}, void 0, !0)]),
				key: "0"
			} : void 0]), 1024)])])
		]));
	}
}), [["__scopeId", "data-v-1871a678"]]);
export { y as default };

//# sourceMappingURL=SignupPage-CKfO6WQE.js.map