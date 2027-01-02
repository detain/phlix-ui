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
function c() {
	let e = /* @__PURE__ */ new Map();
	return (t, n, r) => {
		let i = `${t}|${n}|${+!!r}`, a = e.get(i);
		return a || (a = r ? {
			group: t,
			order: n,
			disabled: !0
		} : {
			group: t,
			order: n
		}, e.set(i, a)), a;
	};
}
export { r as a, s as i, o as n, i as o, e as r, c as t };

//# sourceMappingURL=focusable-l1Lj_jgT.js.map