import { C as e, E as t, b as n, x as r } from "./client-B9-TpTBU.js";
// src/utils/wireErrors.ts
function i(t) {
	if (t instanceof e) {
		let e = t.body;
		if (typeof e == "object" && e && typeof e.code == "string") return e.code;
	}
	return null;
}
function a(e, t, i) {
	let a = r(e, i);
	return a === null ? t : {
		title: a,
		description: n(e, i)
	};
}
function o(r, a, o) {
	return r instanceof e ? n(i(r), o, a) : t(r, a);
}
export { a as n, o as r, i as t };

//# sourceMappingURL=wireErrors-C0vJmH98.js.map