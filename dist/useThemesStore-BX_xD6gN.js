import { F as e, t } from "./client-BgW9vvQv.js";
import { C as n, j as r } from "./usePreferencesStore-DsvUnnJJ.js";
import { n as i } from "./useMessages-YyT0f4xD.js";
import { r as a } from "./useServerStore-B8--N3pj.js";
import { computed as o, ref as s, watch as c } from "vue";
import { defineStore as l } from "pinia";
// src/api/themes.ts
async function u(e, n) {
	let i = await new t({ baseUrl: e }).get("/api/v1/themes", void 0, n), a = Array.isArray(i.themes) ? i.themes : [], o = [];
	for (let e of a) {
		let t = r(e);
		t !== null && o.push(t);
	}
	return o;
}
// src/stores/useThemesStore.ts
var d = l("themes", () => {
	let t = s([]), r = s(!1), l = s(!1), d = s(null), f = null, p = 0, m = a(), { t: h } = i();
	async function g(n, i = !1) {
		if (n === null || l.value && !i) return;
		if (f) return f;
		r.value = !0, d.value = null;
		let a = ++p;
		return f = (async () => {
			try {
				let e = await u(n);
				if (a !== p) return;
				t.value = e, l.value = !0;
			} catch (t) {
				if (a !== p) return;
				d.value = e(t, h("settings.themeLoadFailed"));
			} finally {
				a === p && (r.value = !1, f = null);
			}
		})(), f;
	}
	function _() {
		p += 1, f = null, r.value = !1, t.value = [], l.value = !1, d.value = null;
	}
	c(() => m.epoch, () => _());
	let v = o(() => t.value.filter((e) => !e.builtIn));
	function y(e) {
		return t.value.find((t) => t.id === e);
	}
	function b(e) {
		return n(e, t.value);
	}
	return {
		items: t,
		loading: r,
		loaded: l,
		error: d,
		pluginThemes: v,
		load: g,
		byId: y,
		styleFor: b,
		reset: _
	};
});
export { u as n, d as t };

//# sourceMappingURL=useThemesStore-BX_xD6gN.js.map