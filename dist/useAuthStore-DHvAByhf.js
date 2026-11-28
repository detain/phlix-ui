import { S as e, o as t, t as n } from "./client-pFBFCebR.js";
import { t as r } from "./useApiBase-DXTBY90j.js";
import { t as i } from "./useMessages-DSxCHSss.js";
import { computed as a, inject as o, onScopeDispose as s, ref as c, watch as l } from "vue";
import { defineStore as u } from "pinia";
// src/stores/useAuthStore.ts
function d(e) {
	return typeof e == "string" ? e : e?.value ?? "/login";
}
function f(t) {
	return !(t instanceof e) || !t.body || typeof t.body != "object" || !("code" in t.body) ? null : String(t.body.code ?? "") || null;
}
var p = null, m = u("auth", () => {
	let u = t(), m = r(), { t: h } = i(), g = o("loginPath", "/login"), _ = a(() => d(g)), v = new n({
		tokenStore: u,
		baseUrl: m.value,
		loginPath: _.value
	});
	l(m, (e) => v.setBaseUrl(e));
	let y = c(null), b = c(!1), x = c(null), S = c(null), C = c(u.getAccessToken()), w = c(!1), T = null, E = a(() => C.value !== null), D = a(() => y.value?.is_admin === !0);
	if (typeof window < "u") {
		p && window.removeEventListener("phlix:auth-expired", p);
		let e = () => {
			C.value = null, y.value = null;
		};
		window.addEventListener("phlix:auth-expired", e), p = e, s(() => {
			window.removeEventListener("phlix:auth-expired", e), p === e && (p = null);
		});
	}
	function O(e, t) {
		u.setAccessToken(e), u.setRefreshToken(t), C.value = e;
	}
	async function k(e, t) {
		if (b.value) return !1;
		b.value = !0, x.value = null, S.value = null;
		try {
			let n = {
				username: e,
				password: t
			};
			e.includes("@") && (n.email = e);
			let r = await v.post("/api/v1/auth/login", n);
			return O(r.access_token, r.refresh_token), await j(), E.value;
		} catch (e) {
			return x.value = e instanceof Error ? e.message : h("auth.signInFailed"), S.value = f(e), !1;
		} finally {
			b.value = !1;
		}
	}
	async function A(e, t, n) {
		if (b.value) return !1;
		b.value = !0, x.value = null, S.value = null;
		try {
			let r = await v.post("/api/v1/auth/register", {
				email: e,
				username: t,
				password: n
			});
			return O(r.access_token, r.refresh_token), await j(), E.value;
		} catch (e) {
			return x.value = e instanceof Error ? e.message : h("auth.signupFailed"), S.value = f(e), !1;
		} finally {
			b.value = !1;
		}
	}
	async function j() {
		if (!E.value) return "valid";
		S.value = null;
		try {
			return y.value = await v.getCurrentUser(), "valid";
		} catch (t) {
			return S.value = f(t), y.value = null, t instanceof e ? (u.clear(), C.value = null, "invalid") : (x.value = t instanceof Error ? t.message : h("auth.serverUnreachable"), "unreachable");
		}
	}
	async function M() {
		if (!w.value) return T === null && (T = j().then((e) => {
			e === "unreachable" ? T = null : w.value = !0;
		})), T;
	}
	async function N() {
		C.value = null, y.value = null, await v.logout(!1), typeof window < "u" && (window.location.href = _.value);
	}
	async function P(e) {
		b.value = !0, x.value = null, S.value = null;
		try {
			let t = await v.uploadAvatar(e);
			y.value && (y.value.avatar_url = t.avatar_url);
		} catch (e) {
			throw x.value = e instanceof Error ? e.message : "Avatar upload failed", S.value = f(e), e;
		} finally {
			b.value = !1;
		}
	}
	async function F() {
		b.value = !0, x.value = null, S.value = null;
		try {
			await v.deleteAvatar(), y.value && (y.value.avatar_url = null);
		} catch (e) {
			throw x.value = e instanceof Error ? e.message : "Avatar deletion failed", S.value = f(e), e;
		} finally {
			b.value = !1;
		}
	}
	return {
		user: y,
		loading: b,
		error: x,
		errorCode: S,
		isLoggedIn: E,
		isAdmin: D,
		client: v,
		login: k,
		signup: A,
		setTokens: O,
		fetchUser: j,
		init: M,
		logout: N,
		uploadAvatar: P,
		deleteAvatar: F
	};
});
export { m as t };

//# sourceMappingURL=useAuthStore-DHvAByhf.js.map