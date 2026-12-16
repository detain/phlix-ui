import { defineStore as e } from "pinia";
import { ref as t, watch as n } from "vue";
import { t as r } from "./libraries-CZZVYxWC.js";
import { F as i, M as a } from "./client-QmEItb09.js";
import { n as o } from "./useMessages-CyjUQgsH.js";
import { r as s } from "./useServerStore-XMDpISqo.js";
// src/stores/useLibrariesStore.ts
var c = e("libraries", () => {
	let e = t([]), c = t(!1), l = t(!1), u = t(null), d = t(null), f = null, p = 0, m = s(), { t: h } = o();
	function g() {
		p += 1, f = null, c.value = !1, e.value = [], l.value = !1, u.value = null, d.value = null;
	}
	return n(() => m.epoch, () => g()), {
		items: e,
		loading: c,
		loaded: l,
		error: u,
		errorCode: d,
		load: async function(t, n = !1) {
			if (l.value && !n) return;
			if (f) return f;
			c.value = !0, u.value = null, d.value = null;
			let o = ++p;
			return f = (async () => {
				try {
					let n = await r(t);
					if (o !== p) return;
					e.value = n, l.value = !0;
				} catch (e) {
					if (o !== p) return;
					u.value = i(e, h("browse.loadLibrariesError")), d.value = e instanceof a && e.body && typeof e.body == "object" && "code" in e.body && String(e.body.code ?? "") || null;
				} finally {
					o === p && (c.value = !1, f = null);
				}
			})();
		},
		byId: function(t) {
			return e.value.find((e) => e.id === t);
		},
		reset: g
	};
});
export { c as t };

//# sourceMappingURL=useLibrariesStore-Cxv7ld9d.js.map