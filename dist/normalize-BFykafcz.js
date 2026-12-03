// src/api/normalize.ts
function e(e) {
	if (e != null && e !== "") {
		if (typeof e == "string") return /^\d+$/.test(e) ? (/* @__PURE__ */ new Date(Number(e) * 1e3)).toISOString() : e;
		if (typeof e == "number" && Number.isFinite(e)) return (/* @__PURE__ */ new Date(e * 1e3)).toISOString();
	}
}
export { e as t };

//# sourceMappingURL=normalize-BFykafcz.js.map