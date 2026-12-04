import { M as e, d as t, g as n, o as r, t as i } from "./client-Bt3HbM1L.js";
import { t as a } from "./useApiBase-DXTBY90j.js";
import { n as o } from "./useMessages-Cv_c630o.js";
import { computed as s, inject as c, onScopeDispose as l, ref as u, watch as d } from "vue";
import { defineStore as f } from "pinia";
// src/stores/useAuthStore.ts
function p(e) {
	return typeof e == "string" ? e : e?.value ?? "/login";
}
function m(t) {
	return !(t instanceof e) || !t.body || typeof t.body != "object" || !("code" in t.body) ? null : String(t.body.code ?? "") || null;
}
var h = null, g = f("auth", () => {
	let f = r(), g = a(), { t: _ } = o(), v = c("loginPath", "/login"), y = s(() => p(v)), b = new i({
		tokenStore: f,
		baseUrl: g.value,
		loginPath: y.value
	});
	d(g, (e) => b.setBaseUrl(e));
	let x = u(null), S = u(!1), C = u(null), w = u(null), T = u(f.getAccessToken()), E = u(!1), D = null, O = u(0);
	function k() {
		O.value += 1;
	}
	let A = s(() => T.value !== null), j = s(() => x.value?.is_admin === !0);
	if (typeof window < "u") {
		h && window.removeEventListener("phlix:auth-expired", h);
		let e = () => {
			T.value = null, x.value = null, k();
		};
		window.addEventListener("phlix:auth-expired", e), h = e, l(() => {
			window.removeEventListener("phlix:auth-expired", e), h === e && (h = null);
		});
	}
	function M(e, r) {
		f.setAccessToken(e), f.setRefreshToken(r), T.value = n(f) === "cookie" || e, t();
	}
	async function N(e, t) {
		if (S.value) return !1;
		S.value = !0, C.value = null, w.value = null;
		try {
			let n = {
				username: e,
				password: t
			};
			e.includes("@") && (n.email = e);
			let r = await b.post("/api/v1/auth/login", n);
			return M(r.access_token, r.refresh_token), await F(), A.value && k(), A.value;
		} catch (e) {
			return C.value = e instanceof Error ? e.message : _("auth.signInFailed"), w.value = m(e), !1;
		} finally {
			S.value = !1;
		}
	}
	async function P(e, t, n) {
		if (S.value) return !1;
		S.value = !0, C.value = null, w.value = null;
		try {
			let r = await b.post("/api/v1/auth/register", {
				email: e,
				username: t,
				password: n
			});
			return M(r.access_token, r.refresh_token), await F(), A.value && k(), A.value;
		} catch (e) {
			return C.value = e instanceof Error ? e.message : _("auth.signupFailed"), w.value = m(e), !1;
		} finally {
			S.value = !1;
		}
	}
	async function F() {
		if (!A.value) return "valid";
		w.value = null;
		try {
			return x.value = await b.getCurrentUser(), "valid";
		} catch (t) {
			return w.value = m(t), x.value = null, t instanceof e ? (f.clear(), T.value = null, k(), "invalid") : (C.value = t instanceof Error ? t.message : _("auth.serverUnreachable"), "unreachable");
		}
	}
	async function I() {
		if (T.value === null && n(f) === "cookie") {
			let e = await b.probeCookieSession();
			if (e === "session") T.value = !0;
			else if (e === "unreachable") return "unreachable";
		}
		return F();
	}
	async function L() {
		if (!E.value) return D === null && (D = I().then((e) => {
			e === "unreachable" ? D = null : E.value = !0;
		})), D;
	}
	async function R() {
		T.value = null, x.value = null, k(), await b.logout(!1), typeof window < "u" && (window.location.href = y.value);
	}
	async function z(e) {
		S.value = !0, C.value = null, w.value = null;
		try {
			let t = await b.uploadAvatar(e);
			x.value && (x.value.avatar_url = t.avatar_url);
		} catch (e) {
			throw C.value = e instanceof Error ? e.message : "Avatar upload failed", w.value = m(e), e;
		} finally {
			S.value = !1;
		}
	}
	async function B() {
		S.value = !0, C.value = null, w.value = null;
		try {
			await b.deleteAvatar(), x.value && (x.value.avatar_url = null);
		} catch (e) {
			throw C.value = e instanceof Error ? e.message : "Avatar deletion failed", w.value = m(e), e;
		} finally {
			S.value = !1;
		}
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
		login: N,
		signup: P,
		setTokens: M,
		fetchUser: F,
		init: L,
		logout: R,
		resetAllForAccount: k,
		uploadAvatar: z,
		deleteAvatar: B
	};
});
export { g as t };

//# sourceMappingURL=useAuthStore-BK7z761w.js.map