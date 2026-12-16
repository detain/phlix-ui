import { E as e, M as t, S as n } from "./client-QmEItb09.js";
function r(e, t) {
	if (typeof e != "object" || !e || Array.isArray(e)) return null;
	let n = e[t];
	return typeof n == "string" && n !== "" ? n : null;
}
function i(t, i) {
	let a = r(t, "code");
	if (a !== null && e(a)) return n(a, i);
	let o = r(t, "error");
	return o === "AccessScheduled" ? n("access.scheduled", i) : o === "StreamLimitExceeded" ? n("stream.limit_exceeded", i) : null;
}
function a(i, a, o) {
	if (i instanceof t) {
		let t = r(i.body, "code");
		if (t !== null && e(t)) return n(t, a);
	}
	return i instanceof Error && i.message !== "" && console.error("[phlix-ui] unlocalized error detail:", i.message), o;
}
function o(e, t) {
	return a(e, t, n(null, t));
}
export { o as n, i as r, a as t };

//# sourceMappingURL=playerErrors-Bs5AbVUH.js.map