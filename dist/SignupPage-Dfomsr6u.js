import { createCommentVNode as e, createElementBlock as t, createElementVNode as n, createSlots as r, createVNode as i, defineComponent as a, openBlock as o, renderSlot as s, unref as c, withCtx as l } from "vue";
import { t as u } from "./SignupForm-2_Mu69Tv.js";
import { t as d } from "./AuthRedirectNotice-C1Hr7gmk.js";
import { i as f } from "./safeRedirect-DID49tv4.js";
import { a as p } from "./usePreferencesStore-D5Y4DAKX.js";
import { t as m } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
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

//# sourceMappingURL=SignupPage-Dfomsr6u.js.map