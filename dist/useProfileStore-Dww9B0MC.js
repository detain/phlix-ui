import { C as e, E as t, O as n, t as r } from "./client-Uq9jxPhg.js";
import { t as i } from "./users-D0Xwn42T.js";
import { t as a } from "./useApiBase-DXTBY90j.js";
import { t as o } from "./useAuthStore-CWIwYYWk.js";
import { computed as s, ref as c, watch as l } from "vue";
import { defineStore as u } from "pinia";
// src/api/profiles.ts
var d = class {
	constructor(e) {
		n(this, "client", void 0), this.client = e;
	}
	verifyPin(e, t) {
		return this.client.post(`/api/v1/profiles/${encodeURIComponent(e)}/pin/verify`, { pin: t });
	}
}, f = "phlix.active_profile", p = f;
function m(e) {
	return `${f}.${e}`;
}
function h(e) {
	if (typeof localStorage > "u" || e === null) return null;
	let t = localStorage.getItem(m(e));
	return typeof t == "string" && t !== "" ? t : null;
}
function g(e, t) {
	if (typeof localStorage > "u" || e === null) return;
	let n = m(e);
	t === null ? localStorage.removeItem(n) : localStorage.setItem(n, t);
}
function _() {
	typeof localStorage < "u" && localStorage.removeItem(p);
}
var v = u("profile", () => {
	let n = o(), u = a();
	function f() {
		let e = n.user?.id;
		return typeof e == "string" && e !== "" ? e : null;
	}
	let p = f();
	_();
	let m = c([]), v = c(!1), y = c(!1), b = c(null), x = c(h(p)), S = c(null), C = c(!1), w = c(!1), T = c(0), E = null;
	function D(e) {
		return E ? E.setBaseUrl(e) : E = new r({ baseUrl: e }), E;
	}
	function O(e) {
		return new i(D(e));
	}
	let k = s(() => m.value.length > 1), A = s(() => m.value.find((e) => e.id === x.value) ?? null), j = s(() => y.value && m.value.length > 1 && !C.value), M = s(() => x.value ?? "account");
	async function N(e = !1) {
		if (!v.value && (!y.value || e)) {
			v.value = !0, b.value = null;
			try {
				let e = await O(u.value).listOwnProfiles();
				m.value = e, y.value = !0;
				let t = e.find((e) => e.is_active)?.id ?? null;
				t !== null && t !== x.value && (x.value = t, g(p, t));
			} catch (e) {
				b.value = t(e, "Could not load your profiles.");
			} finally {
				v.value = !1;
			}
		}
	}
	function P() {
		return y.value = !1, N();
	}
	async function F(e) {
		if (e === "") return b.value = "Cannot switch to an unknown profile.", !1;
		if (e === x.value) return C.value = !0, w.value = !1, !0;
		S.value = e, b.value = null;
		try {
			let t = await O(u.value).switchProfile(e);
			return n.setTokens(t.access_token, t.refresh_token), t.user && typeof t.user == "object" && (n.user = t.user), x.value = t.profile_id ?? e, g(p, x.value), C.value = !0, w.value = !1, m.value = m.value.map((e) => ({
				...e,
				is_active: e.id === x.value
			})), !0;
		} catch (e) {
			return b.value = t(e, "Could not switch profiles."), !1;
		} finally {
			S.value = null;
		}
	}
	async function I(n, r) {
		try {
			return await new d(D(u.value)).verifyPin(n, r), { kind: "ok" };
		} catch (n) {
			if (n instanceof e) {
				if (n.status === 403) return {
					kind: "mismatch",
					message: t(n, "That PIN is not correct.")
				};
				if (n.status === 409) return { kind: "no-pin" };
				if (n.status === 429) return {
					kind: "throttled",
					message: t(n, "Too many PIN attempts.")
				};
			}
			return {
				kind: "error",
				message: t(n, "Could not verify the PIN.")
			};
		}
	}
	function L() {
		C.value = !0, w.value = !1;
	}
	function R() {
		C.value = !1, w.value = !0, !y.value && !v.value && P();
	}
	async function z(e) {
		b.value = null;
		try {
			return await O(u.value).createOwnProfile({ name: e }), await N(!0), !0;
		} catch (e) {
			return b.value = t(e, "Could not create the profile."), !1;
		}
	}
	async function B(e, n) {
		b.value = null;
		try {
			return await O(u.value).updateOwnProfile(e, { name: n }), await N(!0), !0;
		} catch (e) {
			return b.value = t(e, "Could not rename the profile."), !1;
		}
	}
	async function V(e) {
		b.value = null;
		try {
			await O(u.value).removeOwnProfile(e);
			let t = e === x.value;
			return t && (x.value = null, g(p, null)), await N(!0), t && x.value !== null && (T.value += 1), !0;
		} catch (e) {
			return b.value = t(e, "Could not delete the profile."), !1;
		}
	}
	function H() {
		m.value = [], v.value = !1, y.value = !1, b.value = null, S.value = null, C.value = !1, w.value = !1, x.value = null, g(p, null);
	}
	return l(x, (e, t) => {
		t !== null && e !== t && (T.value += 1);
	}), l(() => n.isLoggedIn, (e) => {
		e || H();
	}), l(f, (e, t) => {
		e !== null && e !== t && (p = e, x.value === null && (x.value = h(e)));
	}), {
		profiles: m,
		loading: v,
		loaded: y,
		error: b,
		activeProfileId: x,
		switchingId: S,
		choiceMade: C,
		arming: w,
		epoch: T,
		hasMultipleProfiles: k,
		activeProfile: A,
		gateOpen: j,
		scopeKey: M,
		load: N,
		retry: P,
		switchTo: F,
		verifyPin: I,
		createProfile: z,
		rename: B,
		removeProfile: V,
		acknowledgeChoice: L,
		openGate: R,
		reset: H
	};
});
export { m as n, v as r, f as t };

//# sourceMappingURL=useProfileStore-Dww9B0MC.js.map