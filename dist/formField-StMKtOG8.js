import { computed as e, useId as t } from "vue";
// src/components/ui/formField.ts
function n(t) {
	let n = e(() => typeof t == "string" ? t : t.value);
	return {
		fieldId: n,
		labelId: e(() => `${n.value}-label`),
		msgId: e(() => `${n.value}-msg`)
	};
}
function r(r = {}) {
	let i = t();
	return n(e(() => r.override?.() ?? `${r.prefix ?? ""}${i}`));
}
function i(e) {
	return !!e;
}
function a(e, t) {
	return {
		"aria-invalid": e ? "true" : void 0,
		"aria-describedby": e ? t : void 0
	};
}
function o(e, t) {
	return t ? void 0 : e || void 0;
}
function s(e, t, n) {
	return e && n ? {
		"aria-labelledby": t,
		"aria-label": void 0
	} : {
		"aria-labelledby": void 0,
		"aria-label": e || void 0
	};
}
export { o as a, s as i, n, r as o, i as r, a as t };

//# sourceMappingURL=formField-StMKtOG8.js.map