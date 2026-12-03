import { a as e, b as t, f as n, v as r } from "./usePreferencesStore-C5XByv3M.js";
import { F as i, t as a } from "./client-BnjOmKxh.js";
import { n as o } from "./useMessages-ToYaSjFX.js";
import { t as s } from "./useAuthStore-WupmHLI2.js";
import { computed as c, ref as l } from "vue";
import { defineStore as u } from "pinia";
// src/api/themes.ts
async function d(e, n) {
	let r = await new a({ baseUrl: e }).get("/api/v1/themes", void 0, n), i = Array.isArray(r.themes) ? r.themes : [], o = [];
	for (let e of i) {
		let n = t(e);
		n !== null && o.push(n);
	}
	return o;
}
// src/stores/useThemesStore.ts
var f = u("themes", () => {
	let e = l([]), t = l(!1), r = l(!1), a = l(null), s = null, { t: u } = o();
	async function f(n, o = !1) {
		if (n !== null && (!r.value || o)) return s || (t.value = !0, a.value = null, s = (async () => {
			try {
				e.value = await d(n), r.value = !0;
			} catch (e) {
				a.value = i(e, u("settings.themeLoadFailed"));
			} finally {
				t.value = !1, s = null;
			}
		})(), s);
	}
	let p = c(() => e.value.filter((e) => !e.builtIn));
	function m(t) {
		return e.value.find((e) => e.id === t);
	}
	function h(t) {
		return n(t, e.value);
	}
	return {
		items: e,
		loading: t,
		loaded: r,
		error: a,
		pluginThemes: p,
		load: f,
		byId: m,
		styleFor: h
	};
});
// src/api/themeSettings.ts
async function p(e, t) {
	let n = (await new a({ baseUrl: e }).get("/api/v1/users/me/settings", void 0, t))?.settings;
	if (typeof n != "object" || !n) return null;
	let r = n.theme;
	return typeof r == "string" && r !== "" ? r : null;
}
async function m(e, t, n) {
	await new a({ baseUrl: e }).put("/api/v1/users/me/settings", { theme: t }, n);
}
// src/stores/useThemeSyncStore.ts
var h = 1e3, g = u("themeSync", () => {
	let t = e(), n = f(), i = s(), a = l(null), o = l(!1), c = !1, u, d = null, g = 0;
	function _() {
		u !== void 0 && (clearTimeout(u), u = void 0);
	}
	async function v(e) {
		if (!(e === null || c)) {
			c = !0;
			try {
				if (await n.load(e), n.error !== null) return;
				let i = await p(e);
				if (i === null || !(r(i) || n.byId(i) !== void 0)) return;
				a.value = i, t.theme !== i && (t.theme = i);
			} catch {}
		}
	}
	function y(e, t) {
		i.isLoggedIn && (_(), (t !== a.value || g !== 0) && (d = t, u = setTimeout(() => {
			u = void 0;
			let t = d;
			t === null || t === a.value && g === 0 || (g += 1, m(typeof e == "function" ? e() : e, t).then(() => {
				t === d && (a.value = t, o.value = !1);
			}).catch(() => {
				t === d && (o.value = !0);
			}).finally(() => {
				--g;
			}));
		}, h)));
	}
	function b() {
		c = !1, _(), d = null, a.value = null, o.value = !1;
	}
	return {
		serverTheme: a,
		putFailed: o,
		syncFromServer: v,
		queuePut: y,
		endSession: b
	};
});
export { f as n, d as r, g as t };

//# sourceMappingURL=useThemeSyncStore-BZDzfn3p.js.map