import { t as e } from "./libraries-BiUGC2WC.js";
import { C as t, E as n } from "./client-B9-TpTBU.js";
import { n as r } from "./useMessages-ToYaSjFX.js";
import { ref as i } from "vue";
import { defineStore as a } from "pinia";
// src/stores/useLibrariesStore.ts
var o = a("libraries", () => {
	let a = i([]), o = i(!1), s = i(!1), c = i(null), l = i(null), u = null, { t: d } = r();
	async function f(r, i = !1) {
		if (!s.value || i) return u || (o.value = !0, c.value = null, l.value = null, u = (async () => {
			try {
				a.value = await e(r), s.value = !0;
			} catch (e) {
				c.value = n(e, d("browse.loadLibrariesError")), l.value = e instanceof t && e.body && typeof e.body == "object" && "code" in e.body && String(e.body.code ?? "") || null;
			} finally {
				o.value = !1, u = null;
			}
		})(), u);
	}
	function p(e) {
		return a.value.find((t) => t.id === e);
	}
	return {
		items: a,
		loading: o,
		loaded: s,
		error: c,
		errorCode: l,
		load: f,
		byId: p
	};
});
export { o as t };

//# sourceMappingURL=useLibrariesStore-CEOE2dU7.js.map