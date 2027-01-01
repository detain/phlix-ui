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
function i(e, t = "") {
	return typeof e == "string" ? e : e == null ? t : typeof e == "number" || typeof e == "boolean" ? String(e) : t;
}
function a(e, t = 0) {
	return typeof e == "number" && Number.isFinite(e) ? e : typeof e == "string" && e.trim() !== "" && Number.isFinite(Number(e)) ? Number(e) : t;
}
function o(e, t = !1) {
	return typeof e == "boolean" ? e : e === 0 || e === "0" || e === "false" ? !1 : e === 1 || e === "1" || e === "true" || t;
}
export { i as a, t as i, o as n, r as o, a as r, e as s, n as t };

//# sourceMappingURL=boundaries-Cu77OdsC.js.map