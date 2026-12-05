import { M as e, S as t, i as n } from "./client-BgW9vvQv.js";
import { r } from "./wireErrors-DOtiuZUq.js";
import { n as i } from "./useMessages-YyT0f4xD.js";
import { t as a } from "./useAuthStore-BZ22xe6x.js";
import { t as o } from "./Button-vXcAhJq4.js";
import { f as s } from "./messages-CJrHtZON.js";
import { Fragment as c, computed as l, createCommentVNode as u, createElementBlock as d, createElementVNode as f, createTextVNode as p, createVNode as m, defineComponent as h, inject as g, openBlock as _, ref as v, toDisplayString as y, unref as b, withCtx as x } from "vue";
import { useRouter as S } from "vue-router";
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
}, k = { class: "accept-invite__lead" }, A = { class: "accept-invite__actions" }, j = /*#__PURE__*/ s(/* @__PURE__ */ h({
	__name: "AcceptInvitePage",
	props: {
		token: {},
		client: {}
	},
	setup(s) {
		let h = s, j = h.client ?? n, M = a(), N = S(), P = g("phlixConfig", null), { t: F } = i(), I = l(() => M.isLoggedIn), L = v(!1), R = v(!1), z = v(null), B = l(() => P?.routerBase ?? "/app"), V = l(() => ({
			path: `${B.value}/login`,
			query: { redirect: `${B.value}/invite/${h.token}` }
		})), H = l(() => ({
			path: `${B.value}/signup`,
			query: { redirect: `${B.value}/invite/${h.token}` }
		}));
		async function U() {
			if (!h.token) z.value = F("invite.invalidToken");
			else {
				L.value = !0, z.value = null;
				try {
					await j.post(`/api/v1/me/invite-links/${encodeURIComponent(h.token)}/redeem`), R.value = !0;
				} catch (n) {
					let i = n instanceof e ? n.status : 0;
					if (i === 401) z.value = F("invite.sessionExpired"), N.push(V.value);
					else if (i === 410) z.value = F("invite.expired");
					else if (i === 404) z.value = F("invite.notFound");
					else {
						let i = n instanceof e ? n.body : null, a = typeof i == "object" && i ? i.code : null;
						z.value = t(typeof a == "string" && a !== "" ? a : null, P?.locale, r(n, F("invite.failed"), P?.locale));
					}
				} finally {
					L.value = !1;
				}
			}
		}
		function W() {
			N.push(`${B.value}/shared-with-me`);
		}
		return (e, t) => (_(), d("section", C, [f("div", w, [f("h1", T, y(b(F)("invite.title")), 1), I.value ? (_(), d(c, { key: 0 }, [R.value ? (_(), d(c, { key: 0 }, [f("div", E, [f("p", null, y(b(F)("invite.granted")), 1)]), m(o, {
			variant: "solid",
			size: "lg",
			block: "",
			onClick: W
		}, {
			default: x(() => [p(y(b(F)("invite.viewShared")), 1)]),
			_: 1
		})], 64)) : (_(), d(c, { key: 1 }, [
			f("p", D, y(b(F)("invite.lead")), 1),
			z.value ? (_(), d("p", O, y(z.value), 1)) : u("", !0),
			m(o, {
				variant: "solid",
				size: "lg",
				block: "",
				loading: L.value,
				onClick: U
			}, {
				default: x(() => [p(y(L.value ? b(F)("invite.accepting") : b(F)("invite.title")), 1)]),
				_: 1
			}, 8, ["loading"])
		], 64))], 64)) : (_(), d(c, { key: 1 }, [f("p", k, y(b(F)("invite.needAuth")), 1), f("div", A, [m(o, {
			variant: "solid",
			size: "lg",
			block: "",
			onClick: t[0] ||= (e) => b(N).push(V.value)
		}, {
			default: x(() => [p(y(b(F)("auth.signIn")), 1)]),
			_: 1
		}), m(o, {
			variant: "ghost",
			size: "lg",
			block: "",
			onClick: t[1] ||= (e) => b(N).push(H.value)
		}, {
			default: x(() => [p(y(b(F)("auth.createAccount")), 1)]),
			_: 1
		})])], 64))])]));
	}
}), [["__scopeId", "data-v-cb9c844b"]]);
export { j as default };

//# sourceMappingURL=AcceptInvitePage-C8v1RBLM.js.map