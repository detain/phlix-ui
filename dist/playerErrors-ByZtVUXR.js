import { E as e, M as t, S as n } from "./client-DL2E_ucP.js";
function r(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function i(e, t) {
	if (!r(e)) return null;
	let n = e[t];
	return typeof n == "string" && n !== "" ? n : null;
}
function a(t, r) {
	let a = i(t, "code");
	if (a !== null && e(a)) return n(a, r);
	let o = i(t, "error");
	return o === "AccessScheduled" ? n("access.scheduled", r) : o === "StreamLimitExceeded" ? n("stream.limit_exceeded", r) : null;
}
function o(r, a, o) {
	if (r instanceof t) {
		let t = i(r.body, "code");
		if (t !== null && e(t)) return n(t, a);
	}
	return r instanceof Error && r.message !== "" && console.error("[phlix-ui] unlocalized error detail:", r.message), o;
}
function s(e, t) {
	return o(e, t, n(null, t));
}
export { s as n, a as r, o as t };

//# sourceMappingURL=playerErrors-ByZtVUXR.js.map