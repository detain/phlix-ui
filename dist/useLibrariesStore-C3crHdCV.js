import { t as e } from "./libraries-CvX46Uth.js";
import { F as t, M as n } from "./client-DL2E_ucP.js";
import { n as r } from "./useMessages--3m1KR6Q.js";
import { r as i } from "./useServerStore-B8--N3pj.js";
import { ref as a, watch as o } from "vue";
import { defineStore as s } from "pinia";
// src/stores/useLibrariesStore.ts
var c = s("libraries", () => {
	let s = a([]), c = a(!1), l = a(!1), u = a(null), d = a(null), f = null, p = 0, m = i(), { t: h } = r();
	async function g(r, i = !1) {
		if (l.value && !i) return;
		if (f) return f;
		c.value = !0, u.value = null, d.value = null;
		let a = ++p;
		return f = (async () => {
			try {
				let t = await e(r);
				if (a !== p) return;
				s.value = t, l.value = !0;
			} catch (e) {
				if (a !== p) return;
				u.value = t(e, h("browse.loadLibrariesError")), d.value = e instanceof n && e.body && typeof e.body == "object" && "code" in e.body && String(e.body.code ?? "") || null;
			} finally {
				a === p && (c.value = !1, f = null);
			}
		})(), f;
	}
	function _() {
		p += 1, f = null, c.value = !1, s.value = [], l.value = !1, u.value = null, d.value = null;
	}
	o(() => m.epoch, () => _());
	function v(e) {
		return s.value.find((t) => t.id === e);
	}
	return {
		items: s,
		loading: c,
		loaded: l,
		error: u,
		errorCode: d,
		load: g,
		byId: v,
		reset: _
	};
});
export { c as t };

//# sourceMappingURL=useLibrariesStore-C3crHdCV.js.map