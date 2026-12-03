import { C as e, g as t, o as n, t as r } from "./client-B9-TpTBU.js";
import { t as i } from "./useApiBase-DXTBY90j.js";
import { n as a } from "./useMessages-ToYaSjFX.js";
import { computed as o, inject as s, onScopeDispose as c, ref as l, watch as u } from "vue";
import { defineStore as d } from "pinia";
// src/stores/useAuthStore.ts
function f(e) {
	return typeof e == "string" ? e : e?.value ?? "/login";
}
function p(t) {
	return !(t instanceof e) || !t.body || typeof t.body != "object" || !("code" in t.body) ? null : String(t.body.code ?? "") || null;
}
var m = null, h = d("auth", () => {
	let d = n(), h = i(), { t: g } = a(), _ = s("loginPath", "/login"), v = o(() => f(_)), y = new r({
		tokenStore: d,
		baseUrl: h.value,
		loginPath: v.value
	});
	u(h, (e) => y.setBaseUrl(e));
	let b = l(null), x = l(!1), S = l(null), C = l(null), w = l(d.getAccessToken()), T = l(!1), E = null, D = o(() => w.value !== null), O = o(() => b.value?.is_admin === !0);
	if (typeof window < "u") {
		m && window.removeEventListener("phlix:auth-expired", m);
		let e = () => {
			w.value = null, b.value = null;
		};
		window.addEventListener("phlix:auth-expired", e), m = e, c(() => {
			window.removeEventListener("phlix:auth-expired", e), m === e && (m = null);
		});
	}
	function k(e, n) {
		d.setAccessToken(e), d.setRefreshToken(n), w.value = t(d) === "cookie" || e;
	}
	async function A(e, t) {
		if (x.value) return !1;
		x.value = !0, S.value = null, C.value = null;
		try {
			let n = {
				username: e,
				password: t
			};
			e.includes("@") && (n.email = e);
			let r = await y.post("/api/v1/auth/login", n);
			return k(r.access_token, r.refresh_token), await M(), D.value;
		} catch (e) {
			return S.value = e instanceof Error ? e.message : g("auth.signInFailed"), C.value = p(e), !1;
		} finally {
			x.value = !1;
		}
	}
	async function j(e, t, n) {
		if (x.value) return !1;
		x.value = !0, S.value = null, C.value = null;
		try {
			let r = await y.post("/api/v1/auth/register", {
				email: e,
				username: t,
				password: n
			});
			return k(r.access_token, r.refresh_token), await M(), D.value;
		} catch (e) {
			return S.value = e instanceof Error ? e.message : g("auth.signupFailed"), C.value = p(e), !1;
		} finally {
			x.value = !1;
		}
	}
	async function M() {
		if (!D.value) return "valid";
		C.value = null;
		try {
			return b.value = await y.getCurrentUser(), "valid";
		} catch (t) {
			return C.value = p(t), b.value = null, t instanceof e ? (d.clear(), w.value = null, "invalid") : (S.value = t instanceof Error ? t.message : g("auth.serverUnreachable"), "unreachable");
		}
	}
	async function N() {
		if (w.value === null && t(d) === "cookie") {
			let e = await y.probeCookieSession();
			if (e === "session") w.value = !0;
			else if (e === "unreachable") return "unreachable";
		}
		return M();
	}
	async function P() {
		if (!T.value) return E === null && (E = N().then((e) => {
			e === "unreachable" ? E = null : T.value = !0;
		})), E;
	}
	async function F() {
		w.value = null, b.value = null, await y.logout(!1), typeof window < "u" && (window.location.href = v.value);
	}
	async function I(e) {
		x.value = !0, S.value = null, C.value = null;
		try {
			let t = await y.uploadAvatar(e);
			b.value && (b.value.avatar_url = t.avatar_url);
		} catch (e) {
			throw S.value = e instanceof Error ? e.message : "Avatar upload failed", C.value = p(e), e;
		} finally {
			x.value = !1;
		}
	}
	async function L() {
		x.value = !0, S.value = null, C.value = null;
		try {
			await y.deleteAvatar(), b.value && (b.value.avatar_url = null);
		} catch (e) {
			throw S.value = e instanceof Error ? e.message : "Avatar deletion failed", C.value = p(e), e;
		} finally {
			x.value = !1;
		}
	}
	return {
		user: b,
		loading: x,
		error: S,
		errorCode: C,
		accessToken: w,
		isLoggedIn: D,
		isAdmin: O,
		client: y,
		login: A,
		signup: j,
		setTokens: k,
		fetchUser: M,
		init: P,
		logout: F,
		uploadAvatar: I,
		deleteAvatar: L
	};
});
export { h as t };

//# sourceMappingURL=useAuthStore-DOAQ3oEU.js.map