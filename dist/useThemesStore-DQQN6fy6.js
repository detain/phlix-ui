import { F as e, t } from "./client-BnjOmKxh.js";
import { C as n, j as r } from "./usePreferencesStore-lEBBATdY.js";
import { n as i } from "./useMessages-ToYaSjFX.js";
import { computed as a, ref as o } from "vue";
import { defineStore as s } from "pinia";
// src/api/themes.ts
async function c(e, n) {
	let i = await new t({ baseUrl: e }).get("/api/v1/themes", void 0, n), a = Array.isArray(i.themes) ? i.themes : [], o = [];
	for (let e of a) {
		let t = r(e);
		t !== null && o.push(t);
	}
	return o;
}
// src/stores/useThemesStore.ts
var l = s("themes", () => {
	let t = o([]), r = o(!1), s = o(!1), l = o(null), u = null, { t: d } = i();
	async function f(n, i = !1) {
		if (n !== null && (!s.value || i)) return u || (r.value = !0, l.value = null, u = (async () => {
			try {
				t.value = await c(n), s.value = !0;
			} catch (t) {
				l.value = e(t, d("settings.themeLoadFailed"));
			} finally {
				r.value = !1, u = null;
			}
		})(), u);
	}
	let p = a(() => t.value.filter((e) => !e.builtIn));
	function m(e) {
		return t.value.find((t) => t.id === e);
	}
	function h(e) {
		return n(e, t.value);
	}
	return {
		items: t,
		loading: r,
		loaded: s,
		error: l,
		pluginThemes: p,
		load: f,
		byId: m,
		styleFor: h
	};
});
export { c as n, l as t };

//# sourceMappingURL=useThemesStore-DQQN6fy6.js.map