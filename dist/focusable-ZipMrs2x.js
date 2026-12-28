// src/directives/focusable.ts
var e = /* @__PURE__ */ new Set(), t = !1, n = /* @__PURE__ */ new Map();
function r(e) {
	if (t = e, e) for (let [e, t] of n) a(e, t);
}
function i() {
	return t;
}
function a(n, r) {
	t && (n.hasAttribute("tabindex") || n.setAttribute("tabindex", "0"), n.setAttribute("data-focusable", ""), r?.group == null ? n.removeAttribute("data-focus-group") : n.setAttribute("data-focus-group", String(r.group)), r?.order == null ? n.removeAttribute("data-focus-order") : n.setAttribute("data-focus-order", String(r.order)), r?.disabled ? e.delete(n) : e.add(n));
}
var o = {
	mounted(e, t) {
		n.set(e, t.value), a(e, t.value);
	},
	updated(e, t) {
		n.set(e, t.value), a(e, t.value);
	},
	unmounted(t) {
		n.delete(t), e.delete(t);
	}
};
function s(e) {
	e.directive("focusable", o);
}
export { i as a, r as i, e as n, s as r, o as t };

//# sourceMappingURL=focusable-ZipMrs2x.js.map