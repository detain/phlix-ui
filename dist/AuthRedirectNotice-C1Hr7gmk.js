import { computed as e, createCommentVNode as t, createElementBlock as n, defineComponent as r, inject as i, normalizeClass as a, openBlock as o, toDisplayString as s } from "vue";
import { useRoute as c } from "vue-router";
import { D as l, S as u, w as d } from "./client-BX-_lJa2.js";
import { t as f } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/utils/redirectEnvelope.ts
var p = {
	internal: "unknown_error",
	password_change_required: "auth.password_change_required"
}, m = /^[a-z][a-z0-9_]*(\.[a-z0-9_]+)*$/;
function h(e) {
	let t = Array.isArray(e) ? e[0] : e;
	return typeof t == "string" && t.trim() !== "" ? t : null;
}
function g(e, t) {
	let n = h(e.error), r = h(e.notice);
	if (n === null && r === null) return null;
	if (n === null) return {
		kind: "notice",
		message: r,
		code: null
	};
	let i = h(e.code), a = i === null && m.test(n) ? n : null, o = i ?? a;
	return o !== null && !l(o) && p[o] && (o = p[o]), o === null || !l(o) ? (console.warn("[phlix-ui] auth redirect carried an unmapped error — rendering the generic sign-in-failed line.", "raw:", n, o === null ? "" : "code: " + o), {
		kind: "error",
		message: d(t),
		code: o
	}) : {
		kind: "error",
		message: u(o, t),
		code: o
	};
}
// src/components/auth/AuthRedirectNotice.vue?vue&type=script&setup=true&lang.ts
var _ = ["role", "data-code"], v = /*#__PURE__*/ f(/* @__PURE__ */ r({
	__name: "AuthRedirectNotice",
	setup(r) {
		let l = c(), u = i("phlixConfig", null), d = e(() => g(l.query, u?.locale));
		return (e, r) => d.value ? (o(), n("p", {
			key: 0,
			class: a(["auth-redirect", `auth-redirect--${d.value.kind}`]),
			role: d.value.kind === "error" ? "alert" : "status",
			"data-code": d.value.code ?? void 0
		}, s(d.value.message), 11, _)) : t("", !0);
	}
}), [["__scopeId", "data-v-1b42f75e"]]);
export { v as t };

//# sourceMappingURL=AuthRedirectNotice-C1Hr7gmk.js.map