import { defineStore as e } from "pinia";
import { onScopeDispose as t, ref as n } from "vue";
import { a as r, k as i } from "./usePreferencesStore-DCF7U7J6.js";
import { t as a } from "./useThemesStore-kmNTcg8j.js";
import { t as o } from "./useAuthStore-wzXJJbqD.js";
import { t as s } from "./client-BcECtrP-.js";
// src/api/themeSettings.ts
async function c(e, t) {
	let n = (await new s({ baseUrl: e }).get("/api/v1/users/me/settings", void 0, t))?.settings;
	if (typeof n != "object" || !n) return null;
	let r = n.theme;
	return typeof r == "string" && r !== "" ? r : null;
}
async function l(e, t, n) {
	await new s({ baseUrl: e }).put("/api/v1/users/me/settings", { theme: t }, n);
}
// src/stores/useThemeSyncStore.ts
var u = 1e3, d = e("themeSync", () => {
	let e = r(), s = a(), d = o(), f = n(null), p = n(!1), m = !1, h, g = null, _ = 0;
	function v() {
		h !== void 0 && (clearTimeout(h), h = void 0);
	}
	return t(v), {
		serverTheme: f,
		putFailed: p,
		syncFromServer: async function(t) {
			if (!(t === null || m)) {
				m = !0;
				try {
					if (await s.load(t), s.error !== null) return;
					let n = await c(t);
					if (n === null || !(i(n) || s.byId(n) !== void 0)) return;
					f.value = n, e.theme !== n && (e.theme = n);
				} catch {}
			}
		},
		queuePut: function(e, t) {
			d.isLoggedIn && (v(), t !== f.value || _ !== 0) && (g = t, h = setTimeout(() => {
				h = void 0;
				let t = g;
				t === null || t === f.value && _ === 0 || (_ += 1, l(typeof e == "function" ? e() : e, t).then(() => {
					t === g && (f.value = t, p.value = !1);
				}).catch(() => {
					t === g && (p.value = !0);
				}).finally(() => {
					--_;
				}));
			}, u));
		},
		endSession: function() {
			m = !1, v(), g = null, f.value = null, p.value = !1;
		}
	};
});
export { d as t };

//# sourceMappingURL=useThemeSyncStore-BnvdSDwm.js.map