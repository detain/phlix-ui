// src/api/admin/internal/boundaries.ts
function e(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function t(t) {
	return e(t) ? t : {};
}
function n(t) {
	return Array.isArray(t) ? t.filter(e) : [];
}
function r(e) {
	return Array.isArray(e) ? e.filter((e) => typeof e == "string") : [];
}
export { e as i, t as n, r, n as t };

//# sourceMappingURL=boundaries-CppO2YVJ.js.map