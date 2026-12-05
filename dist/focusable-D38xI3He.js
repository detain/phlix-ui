// src/directives/focusable.ts
var e = /* @__PURE__ */ new Set(), t = !1;
function n(e) {
	t = e;
}
function r() {
	return t;
}
function i(n, r) {
	t && (n.hasAttribute("tabindex") || n.setAttribute("tabindex", "0"), n.setAttribute("data-focusable", ""), r?.group == null ? n.removeAttribute("data-focus-group") : n.setAttribute("data-focus-group", String(r.group)), r?.order == null ? n.removeAttribute("data-focus-order") : n.setAttribute("data-focus-order", String(r.order)), r?.disabled ? e.delete(n) : e.add(n));
}
var a = {
	mounted(e, t) {
		i(e, t.value);
	},
	updated(e, t) {
		i(e, t.value);
	},
	unmounted(t) {
		e.delete(t);
	}
};
function o(e) {
	e.directive("focusable", a);
}
export { r as a, n as i, e as n, o as r, a as t };

//# sourceMappingURL=focusable-D38xI3He.js.map