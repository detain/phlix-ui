import { C as e, F as t, M as n, S as r } from "./client-WlRfSKmL.js";
// src/utils/wireErrors.ts
function i(e) {
	if (e instanceof n) {
		let t = e.body;
		if (typeof t == "object" && t && typeof t.code == "string") return t.code;
	}
	return null;
}
function a(t, n, i) {
	let a = e(t, i);
	return a === null ? n : {
		title: a,
		description: r(t, i)
	};
}
function o(e, a, o) {
	return e instanceof n ? r(i(e), o, a) : t(e, a);
}
export { a as n, o as r, i as t };

//# sourceMappingURL=wireErrors-IWJvig7q.js.map