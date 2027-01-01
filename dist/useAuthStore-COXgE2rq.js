import { defineStore as e } from "pinia";
import { computed as t, inject as n, onScopeDispose as r, ref as i, watch as a } from "vue";
import { N as o, d as s, g as c, o as l, t as u } from "./client-CV4M6f86.js";
import { t as d } from "./useApiBase-BXD5Hbq6.js";
import { n as f } from "./useMessages-CcIAZYvI.js";
function p(e) {
	return !(e instanceof o) || !e.body || typeof e.body != "object" || !("code" in e.body) ? null : String(e.body.code ?? "") || null;
}
function m(e) {
	return e === 429 || e >= 500;
}
var h = null, g = Symbol("phlixAuth"), _ = { isAdmin: !1 }, v = e("auth", () => {
	let e = l(), g = d(), { t: _ } = f(), v = n("loginPath", "/login"), y = t(() => {
		var e = v;
		return typeof e == "string" ? e : e?.value ?? "/login";
	}), b = new u({
		tokenStore: e,
		baseUrl: g.value,
		loginPath: y.value
	});
	a(g, (e) => b.setBaseUrl(e));
	let x = i(null), S = i(!1), C = i(null), w = i(null), T = i(e.getAccessToken()), E = i(!1), D = null, O = i(0);
	function k() {
		O.value += 1;
	}
	let A = t(() => T.value !== null), j = t(() => x.value?.is_admin === !0);
	if (typeof window < "u") {
		h && window.removeEventListener("phlix:auth-expired", h);
		let e = () => {
			T.value = null, x.value = null, k();
		};
		window.addEventListener("phlix:auth-expired", e), h = e, r(() => {
			window.removeEventListener("phlix:auth-expired", e), h === e && (h = null);
		});
	}
	function M(t, n) {
		e.setAccessToken(t), e.setRefreshToken(n), T.value = c(e) === "cookie" || t, s();
	}
	async function N() {
		if (!A.value) return "skipped";
		w.value = null;
		try {
			return x.value = await b.getCurrentUser(), "valid";
		} catch (t) {
			return w.value = p(t), x.value = null, t instanceof o && !m(t.status) ? (e.clear(), T.value !== null && (typeof window < "u" && typeof CustomEvent < "u" ? window.dispatchEvent(new CustomEvent("phlix:auth-expired")) : (T.value = null, k())), "invalid") : t instanceof o ? (C.value = t.message || _("auth.serverUnreachable"), "unreachable") : (C.value = t instanceof Error ? t.message : _("auth.serverUnreachable"), "unreachable");
		}
	}
	async function P() {
		if (T.value === null && c(e) === "cookie") {
			let e = await b.probeCookieSession();
			if (e === "session") T.value = !0;
			else if (e === "unreachable") return "unreachable";
		}
		return N();
	}
	return {
		user: x,
		loading: S,
		error: C,
		errorCode: w,
		accessToken: T,
		accountEpoch: O,
		isLoggedIn: A,
		isAdmin: j,
		client: b,
		login: async function(e, t) {
			if (S.value) return !1;
			S.value = !0, C.value = null, w.value = null;
			try {
				let n = {
					username: e,
					password: t
				};
				e.includes("@") && (n.email = e);
				let r = await b.post("/api/v1/auth/login", n);
				return M(r.access_token, r.refresh_token), await N(), A.value && k(), A.value;
			} catch (e) {
				return C.value = e instanceof Error ? e.message : _("auth.signInFailed"), w.value = p(e), !1;
			} finally {
				S.value = !1;
			}
		},
		signup: async function(e, t, n) {
			if (S.value) return !1;
			S.value = !0, C.value = null, w.value = null;
			try {
				let r = await b.post("/api/v1/auth/register", {
					email: e,
					username: t,
					password: n
				});
				return M(r.access_token, r.refresh_token), await N(), A.value && k(), A.value;
			} catch (e) {
				return C.value = e instanceof Error ? e.message : _("auth.signupFailed"), w.value = p(e), !1;
			} finally {
				S.value = !1;
			}
		},
		setTokens: M,
		fetchUser: N,
		init: async function() {
			if (!E.value) return D === null && (D = P().then((e) => {
				e === "unreachable" ? D = null : E.value = !0;
			}, (e) => {
				throw D = null, e;
			})), D;
		},
		logout: async function() {
			T.value = null, x.value = null, k(), await b.logout(!1), typeof window < "u" && (window.location.href = y.value);
		},
		resetAllForAccount: k,
		uploadAvatar: async function(e) {
			S.value = !0, C.value = null, w.value = null;
			try {
				let t = await b.uploadAvatar(e);
				x.value && (x.value.avatar_url = t.avatar_url);
			} catch (e) {
				throw C.value = e instanceof Error ? e.message : "Avatar upload failed", w.value = p(e), e;
			} finally {
				S.value = !1;
			}
		},
		deleteAvatar: async function() {
			S.value = !0, C.value = null, w.value = null;
			try {
				await b.deleteAvatar(), x.value && (x.value.avatar_url = null);
			} catch (e) {
				throw C.value = e instanceof Error ? e.message : "Avatar deletion failed", w.value = p(e), e;
			} finally {
				S.value = !1;
			}
		}
	};
});
export { g as n, v as r, _ as t };

//# sourceMappingURL=useAuthStore-COXgE2rq.js.map