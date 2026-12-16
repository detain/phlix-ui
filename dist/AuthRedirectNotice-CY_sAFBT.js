import { computed as e, createCommentVNode as t, createElementBlock as n, defineComponent as r, inject as i, normalizeClass as a, openBlock as o, toDisplayString as s } from "vue";
import { useRoute as c } from "vue-router";
import { E as l, S as u } from "./client-QmEItb09.js";
import { f as d } from "./messages-DNOvS52D.js";
// src/utils/redirectEnvelope.ts
var f = {
	internal: "unknown_error",
	password_change_required: "auth.password_change_required"
}, p = /^[a-z][a-z0-9_]*(\.[a-z0-9_]+)*$/;
function m(e) {
	let t = Array.isArray(e) ? e[0] : e;
	return typeof t == "string" && t.trim() !== "" ? t : null;
}
function h(e, t) {
	let n = m(e.error), r = m(e.notice), i = n ?? r;
	if (i === null) return null;
	let a = m(e.code), o = a === null && n !== null && p.test(n) ? n : null, s = a ?? o;
	s !== null && !l(s) && f[s] && (s = f[s]);
	let c = o !== null && !l(s) ? null : i;
	return {
		kind: n === null ? "notice" : "error",
		message: u(s, t, c),
		code: s
	};
}
// src/components/auth/AuthRedirectNotice.vue?vue&type=script&setup=true&lang.ts
var g = ["role", "data-code"], _ = /*#__PURE__*/ d(/* @__PURE__ */ r({
	__name: "AuthRedirectNotice",
	setup(r) {
		let l = c(), u = i("phlixConfig", null), d = e(() => h(l.query, u?.locale));
		return (e, r) => d.value ? (o(), n("p", {
			key: 0,
			class: a(["auth-redirect", `auth-redirect--${d.value.kind}`]),
			role: d.value.kind === "error" ? "alert" : "status",
			"data-code": d.value.code ?? void 0
		}, s(d.value.message), 11, g)) : t("", !0);
	}
}), [["__scopeId", "data-v-967789c5"]]);
export { _ as t };

//# sourceMappingURL=AuthRedirectNotice-CY_sAFBT.js.map