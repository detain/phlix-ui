import { defineStore as e } from "pinia";
import { computed as t, ref as n, watch as r } from "vue";
import { I as i, t as a } from "./client-BX-_lJa2.js";
import { M as o, w as s } from "./usePreferencesStore-D5Y4DAKX.js";
import { n as c } from "./useMessages-jvpG1uPT.js";
import { r as l } from "./useServerStore-XMDpISqo.js";
// src/api/themes.ts
async function u(e, t) {
	let n = await new a({ baseUrl: e }).get("/api/v1/themes", void 0, t), r = Array.isArray(n.themes) ? n.themes : [], i = [];
	for (let e of r) {
		let t = o(e);
		t !== null && i.push(t);
	}
	return i;
}
// src/stores/useThemesStore.ts
var d = e("themes", () => {
	let e = n([]), a = n(!1), o = n(!1), d = n(null), f = null, p = 0, m = l(), { t: h } = c();
	function g() {
		p += 1, f = null, a.value = !1, e.value = [], o.value = !1, d.value = null;
	}
	return r(() => m.epoch, () => g()), {
		items: e,
		loading: a,
		loaded: o,
		error: d,
		pluginThemes: t(() => e.value.filter((e) => !e.builtIn)),
		load: async function(t, n = !1) {
			if (t === null || o.value && !n) return;
			if (f) return f;
			a.value = !0, d.value = null;
			let r = ++p;
			return f = (async () => {
				try {
					let n = await u(t);
					if (r !== p) return;
					e.value = n, o.value = !0;
				} catch (e) {
					if (r !== p) return;
					d.value = i(e, h("settings.themeLoadFailed"));
				} finally {
					r === p && (a.value = !1, f = null);
				}
			})();
		},
		byId: function(t) {
			return e.value.find((e) => e.id === t);
		},
		styleFor: function(t) {
			return s(t, e.value);
		},
		reset: g
	};
});
export { u as n, d as t };

//# sourceMappingURL=useThemesStore-B5fyyk8U.js.map