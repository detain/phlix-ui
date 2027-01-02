import { defineStore as e } from "pinia";
import { computed as t, inject as n, onScopeDispose as r, ref as i, watch as a } from "vue";
import { N as o, d as s, g as c, o as l, t as u } from "./client-56H697Xo.js";
import { t as d } from "./useApiBase-BXD5Hbq6.js";
import { n as f } from "./useMessages-DsjD9pAf.js";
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
	let x = i(null), S = i(!1), C = i(!1), w = i(null), T = i(null), E = i(e.getAccessToken()), D = i(!1), O = null, k = i(0);
	function A() {
		k.value += 1;
	}
	let j = t(() => E.value !== null), M = t(() => x.value?.is_admin === !0);
	if (typeof window < "u") {
		h && window.removeEventListener("phlix:auth-expired", h);
		let e = () => {
			E.value = null, x.value = null, A();
		};
		window.addEventListener("phlix:auth-expired", e), h = e, r(() => {
			window.removeEventListener("phlix:auth-expired", e), h === e && (h = null);
		});
	}
	function N(t, n) {
		e.setAccessToken(t), e.setRefreshToken(n), E.value = c(e) === "cookie" || t, s();
	}
	async function P() {
		if (!j.value) return "skipped";
		T.value = null;
		try {
			return x.value = await b.getCurrentUser(), "valid";
		} catch (t) {
			return T.value = p(t), x.value = null, t instanceof o && !m(t.status) ? (e.clear(), E.value !== null && (typeof window < "u" && typeof CustomEvent < "u" ? window.dispatchEvent(new CustomEvent("phlix:auth-expired")) : (E.value = null, A())), "invalid") : t instanceof o ? (w.value = t.message || _("auth.serverUnreachable"), "unreachable") : (w.value = t instanceof Error ? t.message : _("auth.serverUnreachable"), "unreachable");
		}
	}
	async function F() {
		if (E.value === null && c(e) === "cookie") {
			let e = await b.probeCookieSession();
			if (e === "session") E.value = !0;
			else if (e === "unreachable") return "unreachable";
		}
		return P();
	}
	return {
		user: x,
		loading: S,
		avatarBusy: C,
		error: w,
		errorCode: T,
		accessToken: E,
		accountEpoch: k,
		isLoggedIn: j,
		isAdmin: M,
		client: b,
		login: async function(e, t) {
			if (S.value) return !1;
			S.value = !0, w.value = null, T.value = null;
			try {
				let n = {
					username: e,
					password: t
				};
				e.includes("@") && (n.email = e);
				let r = await b.post("/api/v1/auth/login", n);
				return N(r.access_token, r.refresh_token), await P(), j.value && A(), j.value;
			} catch (e) {
				return w.value = e instanceof Error ? e.message : _("auth.signInFailed"), T.value = p(e), !1;
			} finally {
				S.value = !1;
			}
		},
		signup: async function(e, t, n) {
			if (S.value) return !1;
			S.value = !0, w.value = null, T.value = null;
			try {
				let r = await b.post("/api/v1/auth/register", {
					email: e,
					username: t,
					password: n
				});
				return N(r.access_token, r.refresh_token), await P(), j.value && A(), j.value;
			} catch (e) {
				return w.value = e instanceof Error ? e.message : _("auth.signupFailed"), T.value = p(e), !1;
			} finally {
				S.value = !1;
			}
		},
		setTokens: N,
		fetchUser: P,
		init: async function() {
			if (!D.value) return O === null && (O = F().then((e) => {
				e === "unreachable" ? O = null : D.value = !0;
			}, (e) => {
				throw O = null, e;
			})), O;
		},
		logout: async function() {
			E.value = null, x.value = null, A(), await b.logout(!1), typeof window < "u" && (window.location.href = y.value);
		},
		resetAllForAccount: A,
		uploadAvatar: async function(e) {
			if (!C.value) {
				C.value = !0, w.value = null, T.value = null;
				try {
					let t = await b.uploadAvatar(e);
					x.value && (x.value.avatar_url = t.avatar_url);
				} catch (e) {
					throw w.value = e instanceof Error ? e.message : _("profiles.avatarUploadFailed"), T.value = p(e), e;
				} finally {
					C.value = !1;
				}
			}
		},
		deleteAvatar: async function() {
			if (!C.value) {
				C.value = !0, w.value = null, T.value = null;
				try {
					await b.deleteAvatar(), x.value && (x.value.avatar_url = null);
				} catch (e) {
					throw w.value = e instanceof Error ? e.message : _("profiles.avatarRemoveFailed"), T.value = p(e), e;
				} finally {
					C.value = !1;
				}
			}
		}
	};
});
export { g as n, v as r, _ as t };

//# sourceMappingURL=useAuthStore-Be9TVDhE.js.map