import { C as e, S as t, b as n } from "./client-B9-TpTBU.js";
function r(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function i(e, t) {
	if (!r(e)) return null;
	let n = e[t];
	return typeof n == "string" && n !== "" ? n : null;
}
function a(e, r) {
	let a = i(e, "code");
	if (a !== null && t(a)) return n(a, r);
	let o = i(e, "error");
	return o === "AccessScheduled" ? n("access.scheduled", r) : o === "StreamLimitExceeded" ? n("stream.limit_exceeded", r) : null;
}
function o(r, a, o) {
	if (r instanceof e) {
		let e = i(r.body, "code");
		if (e !== null && t(e)) return n(e, a);
	}
	return r instanceof Error && r.message !== "" && console.error("[phlix-ui] unlocalized error detail:", r.message), o;
}
function s(e, t) {
	return o(e, t, n(null, t));
}
export { s as n, a as r, o as t };

//# sourceMappingURL=playerErrors-gyfsaVx1.js.map