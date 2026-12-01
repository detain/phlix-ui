import { r as e } from "./useProfileStore-Ca4pivxL.js";
import { watch as t } from "vue";
import { getActivePinia as n } from "pinia";
var r = /* @__PURE__ */ new Map(), i = null, a = null;
function o() {
	if (n() == null) return;
	let o = e();
	o !== i && (a?.(), i = o, a = t(() => o.epoch, () => {
		r.clear();
	}));
}
function s(e) {
	return o(), r.get(e);
}
function c(e, t = Date.now()) {
	return e !== void 0 && t - e.ts < 6e4;
}
function l(e, t, n = Date.now()) {
	o(), r.set(e, {
		item: t,
		ts: n
	});
}
export { s as n, c as r, l as t };

//# sourceMappingURL=useMediaItemCache-qgg0DAH5.js.map