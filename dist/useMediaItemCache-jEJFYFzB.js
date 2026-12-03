import { r as e } from "./useProfileStore-8GyawqXu.js";
import { r as t } from "./useServerStore-B8--N3pj.js";
import { watch as n } from "vue";
import { getActivePinia as r } from "pinia";
var i = /* @__PURE__ */ new Map(), a = null, o = null;
function s() {
	if (r() == null) return;
	let t = e();
	t !== a && (o?.(), a = t, o = n(() => t.epoch, () => {
		i.clear();
	}));
}
function c(e) {
	return `${r() == null ? "" : t().currentServerId ?? ""}\u0000${e}`;
}
function l(e) {
	return s(), i.get(c(e));
}
function u(e, t = Date.now()) {
	return e !== void 0 && t - e.ts < 6e4;
}
function d(e, t, n = Date.now()) {
	s(), i.set(c(e), {
		item: t,
		ts: n
	});
}
export { l as n, u as r, d as t };

//# sourceMappingURL=useMediaItemCache-jEJFYFzB.js.map