import { defineStore as e } from "pinia";
import { computed as t, inject as n, onScopeDispose as r, ref as i, watch as a } from "vue";
import { M as o, d as s, g as c, o as l, t as u } from "./client-CV-XqyPN.js";
import { t as d } from "./useApiBase-BXD5Hbq6.js";
import { n as f } from "./useMessages-C2TY88aH.js";
function p(e) {
	return !(e instanceof o) || !e.body || typeof e.body != "object" || !("code" in e.body) ? null : String(e.body.code ?? "") || null;
}
var m = null, h = e("auth", () => {
	let e = l(), h = d(), { t: g } = f(), _ = n("loginPath", "/login"), v = t(() => {
		var e = _;
		return typeof e == "string" ? e : e?.value ?? "/login";
	}), y = new u({
		tokenStore: e,
		baseUrl: h.value,
		loginPath: v.value
	});
	a(h, (e) => y.setBaseUrl(e));
	let b = i(null), x = i(!1), S = i(null), C = i(null), w = i(e.getAccessToken()), T = i(!1), E = null, D = i(0);
	function O() {
		D.value += 1;
	}
	let k = t(() => w.value !== null), A = t(() => b.value?.is_admin === !0);
	if (typeof window < "u") {
		m && window.removeEventListener("phlix:auth-expired", m);
		let e = () => {
			w.value = null, b.value = null, O();
		};
		window.addEventListener("phlix:auth-expired", e), m = e, r(() => {
			window.removeEventListener("phlix:auth-expired", e), m === e && (m = null);
		});
	}
	function j(t, n) {
		e.setAccessToken(t), e.setRefreshToken(n), w.value = c(e) === "cookie" || t, s();
	}
	async function M() {
		if (!k.value) return "skipped";
		C.value = null;
		try {
			return b.value = await y.getCurrentUser(), "valid";
		} catch (t) {
			return C.value = p(t), b.value = null, t instanceof o ? (e.clear(), w.value = null, O(), "invalid") : (S.value = t instanceof Error ? t.message : g("auth.serverUnreachable"), "unreachable");
		}
	}
	async function N() {
		if (w.value === null && c(e) === "cookie") {
			let e = await y.probeCookieSession();
			if (e === "session") w.value = !0;
			else if (e === "unreachable") return "unreachable";
		}
		return M();
	}
	return {
		user: b,
		loading: x,
		error: S,
		errorCode: C,
		accessToken: w,
		accountEpoch: D,
		isLoggedIn: k,
		isAdmin: A,
		client: y,
		login: async function(e, t) {
			if (x.value) return !1;
			x.value = !0, S.value = null, C.value = null;
			try {
				let n = {
					username: e,
					password: t
				};
				e.includes("@") && (n.email = e);
				let r = await y.post("/api/v1/auth/login", n);
				return j(r.access_token, r.refresh_token), await M(), k.value && O(), k.value;
			} catch (e) {
				return S.value = e instanceof Error ? e.message : g("auth.signInFailed"), C.value = p(e), !1;
			} finally {
				x.value = !1;
			}
		},
		signup: async function(e, t, n) {
			if (x.value) return !1;
			x.value = !0, S.value = null, C.value = null;
			try {
				let r = await y.post("/api/v1/auth/register", {
					email: e,
					username: t,
					password: n
				});
				return j(r.access_token, r.refresh_token), await M(), k.value && O(), k.value;
			} catch (e) {
				return S.value = e instanceof Error ? e.message : g("auth.signupFailed"), C.value = p(e), !1;
			} finally {
				x.value = !1;
			}
		},
		setTokens: j,
		fetchUser: M,
		init: async function() {
			if (!T.value) return E === null && (E = N().then((e) => {
				e === "unreachable" ? E = null : T.value = !0;
			}, (e) => {
				throw E = null, e;
			})), E;
		},
		logout: async function() {
			w.value = null, b.value = null, O(), await y.logout(!1), typeof window < "u" && (window.location.href = v.value);
		},
		resetAllForAccount: O,
		uploadAvatar: async function(e) {
			x.value = !0, S.value = null, C.value = null;
			try {
				let t = await y.uploadAvatar(e);
				b.value && (b.value.avatar_url = t.avatar_url);
			} catch (e) {
				throw S.value = e instanceof Error ? e.message : "Avatar upload failed", C.value = p(e), e;
			} finally {
				x.value = !1;
			}
		},
		deleteAvatar: async function() {
			x.value = !0, S.value = null, C.value = null;
			try {
				await y.deleteAvatar(), b.value && (b.value.avatar_url = null);
			} catch (e) {
				throw S.value = e instanceof Error ? e.message : "Avatar deletion failed", C.value = p(e), e;
			} finally {
				x.value = !1;
			}
		}
	};
});
export { h as t };

//# sourceMappingURL=useAuthStore-B24EnA41.js.map