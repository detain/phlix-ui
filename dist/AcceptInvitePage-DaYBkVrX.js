import { Fragment as e, computed as t, createCommentVNode as n, createElementBlock as r, createElementVNode as i, createTextVNode as a, createVNode as o, defineComponent as s, inject as c, openBlock as l, ref as u, toDisplayString as d, unref as f, withCtx as p } from "vue";
import { useRouter as m } from "vue-router";
import { N as h, S as g, i as _ } from "./client-atArSQuh.js";
import { r as v } from "./wireErrors-C8rdHvcP.js";
import { n as y } from "./useMessages-DSwvWYMl.js";
import { r as b } from "./useAuthStore-CZXucUh2.js";
import { t as x } from "./Button-CvISsL1K.js";
import { t as S } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/AcceptInvitePage.vue?vue&type=script&setup=true&lang.ts
var C = {
	class: "accept-invite",
	"aria-labelledby": "accept-invite-heading"
}, w = { class: "accept-invite__card" }, T = {
	id: "accept-invite-heading",
	class: "accept-invite__title"
}, E = {
	class: "accept-invite__success",
	role: "status"
}, D = { class: "accept-invite__lead" }, O = {
	key: 0,
	class: "accept-invite__error",
	role: "alert"
}, k = { class: "accept-invite__lead" }, A = { class: "accept-invite__actions" }, j = /*#__PURE__*/ S(/* @__PURE__ */ s({
	__name: "AcceptInvitePage",
	props: {
		token: {},
		client: {}
	},
	setup(s) {
		let S = s, j = S.client ?? _, M = b(), N = m(), P = c("phlixConfig", null), { t: F } = y(), I = t(() => M.isLoggedIn), L = u(!1), R = u(!1), z = u(null), B = t(() => P?.routerBase ?? "/app"), V = t(() => ({
			path: `${B.value}/login`,
			query: { redirect: `${B.value}/invite/${S.token}` }
		})), H = t(() => ({
			path: `${B.value}/signup`,
			query: { redirect: `${B.value}/invite/${S.token}` }
		}));
		async function U() {
			if (!S.token) z.value = F("invite.invalidToken");
			else {
				L.value = !0, z.value = null;
				try {
					await j.post(`/api/v1/me/invite-links/${encodeURIComponent(S.token)}/redeem`), R.value = !0;
				} catch (e) {
					let t = e instanceof h ? e.status : 0;
					if (t === 401) z.value = F("invite.sessionExpired"), N.replace(V.value);
					else if (t === 410) z.value = F("invite.expired");
					else if (t === 404) z.value = F("invite.notFound");
					else {
						let t = e instanceof h ? e.body : null, n = typeof t == "object" && t ? t.code : null;
						z.value = g(typeof n == "string" && n !== "" ? n : null, P?.locale, v(e, F("invite.failed"), P?.locale));
					}
				} finally {
					L.value = !1;
				}
			}
		}
		function W() {
			N.replace(`${B.value}/shared-with-me`);
		}
		return (t, s) => (l(), r("section", C, [i("div", w, [i("h1", T, d(f(F)("invite.title")), 1), I.value ? (l(), r(e, { key: 0 }, [R.value ? (l(), r(e, { key: 0 }, [i("div", E, [i("p", null, d(f(F)("invite.granted")), 1)]), o(x, {
			variant: "solid",
			size: "lg",
			block: "",
			onClick: W
		}, {
			default: p(() => [a(d(f(F)("invite.viewShared")), 1)]),
			_: 1
		})], 64)) : (l(), r(e, { key: 1 }, [
			i("p", D, d(f(F)("invite.lead")), 1),
			z.value ? (l(), r("p", O, d(z.value), 1)) : n("", !0),
			o(x, {
				variant: "solid",
				size: "lg",
				block: "",
				loading: L.value,
				onClick: U
			}, {
				default: p(() => [a(d(L.value ? f(F)("invite.accepting") : f(F)("invite.title")), 1)]),
				_: 1
			}, 8, ["loading"])
		], 64))], 64)) : (l(), r(e, { key: 1 }, [i("p", k, d(f(F)("invite.needAuth")), 1), i("div", A, [o(x, {
			variant: "solid",
			size: "lg",
			block: "",
			onClick: s[0] ||= (e) => f(N).push(V.value)
		}, {
			default: p(() => [a(d(f(F)("auth.signIn")), 1)]),
			_: 1
		}), o(x, {
			variant: "ghost",
			size: "lg",
			block: "",
			onClick: s[1] ||= (e) => f(N).push(H.value)
		}, {
			default: p(() => [a(d(f(F)("auth.createAccount")), 1)]),
			_: 1
		})])], 64))])]));
	}
}), [["__scopeId", "data-v-68ac5fc0"]]);
export { j as default };

//# sourceMappingURL=AcceptInvitePage-DaYBkVrX.js.map