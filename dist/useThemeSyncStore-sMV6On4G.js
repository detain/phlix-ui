import { defineStore as e } from "pinia";
import { ref as t } from "vue";
import { a as n, k as r } from "./usePreferencesStore-DCF7U7J6.js";
import { t as i } from "./useThemesStore-WQL1pRuc.js";
import { t as a } from "./useAuthStore-CRoAd_39.js";
import { t as o } from "./client-QmEItb09.js";
// src/api/themeSettings.ts
async function s(e, t) {
	let n = (await new o({ baseUrl: e }).get("/api/v1/users/me/settings", void 0, t))?.settings;
	if (typeof n != "object" || !n) return null;
	let r = n.theme;
	return typeof r == "string" && r !== "" ? r : null;
}
async function c(e, t, n) {
	await new o({ baseUrl: e }).put("/api/v1/users/me/settings", { theme: t }, n);
}
// src/stores/useThemeSyncStore.ts
var l = 1e3, u = e("themeSync", () => {
	let e = n(), o = i(), u = a(), d = t(null), f = t(!1), p = !1, m, h = null, g = 0;
	function _() {
		m !== void 0 && (clearTimeout(m), m = void 0);
	}
	return {
		serverTheme: d,
		putFailed: f,
		syncFromServer: async function(t) {
			if (!(t === null || p)) {
				p = !0;
				try {
					if (await o.load(t), o.error !== null) return;
					let n = await s(t);
					if (n === null || !(r(n) || o.byId(n) !== void 0)) return;
					d.value = n, e.theme !== n && (e.theme = n);
				} catch {}
			}
		},
		queuePut: function(e, t) {
			u.isLoggedIn && (_(), t !== d.value || g !== 0) && (h = t, m = setTimeout(() => {
				m = void 0;
				let t = h;
				t === null || t === d.value && g === 0 || (g += 1, c(typeof e == "function" ? e() : e, t).then(() => {
					t === h && (d.value = t, f.value = !1);
				}).catch(() => {
					t === h && (f.value = !0);
				}).finally(() => {
					--g;
				}));
			}, l));
		},
		endSession: function() {
			p = !1, _(), h = null, d.value = null, f.value = !1;
		}
	};
});
export { u as t };

//# sourceMappingURL=useThemeSyncStore-sMV6On4G.js.map