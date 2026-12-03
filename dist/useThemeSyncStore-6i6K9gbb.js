import { a as e, k as t } from "./usePreferencesStore-lEBBATdY.js";
import { t as n } from "./useThemesStore-DQQN6fy6.js";
import { t as r } from "./useAuthStore-WupmHLI2.js";
import { t as i } from "./client-BnjOmKxh.js";
import { ref as a } from "vue";
import { defineStore as o } from "pinia";
// src/api/themeSettings.ts
async function s(e, t) {
	let n = (await new i({ baseUrl: e }).get("/api/v1/users/me/settings", void 0, t))?.settings;
	if (typeof n != "object" || !n) return null;
	let r = n.theme;
	return typeof r == "string" && r !== "" ? r : null;
}
async function c(e, t, n) {
	await new i({ baseUrl: e }).put("/api/v1/users/me/settings", { theme: t }, n);
}
// src/stores/useThemeSyncStore.ts
var l = 1e3, u = o("themeSync", () => {
	let i = e(), o = n(), u = r(), d = a(null), f = a(!1), p = !1, m, h = null, g = 0;
	function _() {
		m !== void 0 && (clearTimeout(m), m = void 0);
	}
	async function v(e) {
		if (!(e === null || p)) {
			p = !0;
			try {
				if (await o.load(e), o.error !== null) return;
				let n = await s(e);
				if (n === null || !(t(n) || o.byId(n) !== void 0)) return;
				d.value = n, i.theme !== n && (i.theme = n);
			} catch {}
		}
	}
	function y(e, t) {
		u.isLoggedIn && (_(), (t !== d.value || g !== 0) && (h = t, m = setTimeout(() => {
			m = void 0;
			let t = h;
			t === null || t === d.value && g === 0 || (g += 1, c(typeof e == "function" ? e() : e, t).then(() => {
				t === h && (d.value = t, f.value = !1);
			}).catch(() => {
				t === h && (f.value = !0);
			}).finally(() => {
				--g;
			}));
		}, l)));
	}
	function b() {
		p = !1, _(), h = null, d.value = null, f.value = !1;
	}
	return {
		serverTheme: d,
		putFailed: f,
		syncFromServer: v,
		queuePut: y,
		endSession: b
	};
});
export { u as t };

//# sourceMappingURL=useThemeSyncStore-6i6K9gbb.js.map