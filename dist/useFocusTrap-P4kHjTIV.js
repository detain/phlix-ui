import { nextTick as e, onBeforeUnmount as t, watch as n } from "vue";
import { n as r } from "./focusable-ZipMrs2x.js";
var i = function() {
	let e = [];
	return {
		push: (t) => {
			e.push(t);
		},
		pop: () => e.length > 0 ? e.pop() : null,
		isTop: (t) => e.length > 0 && e[e.length - 1] === t,
		depth: () => e.length,
		clear: () => {
			e.length = 0;
		}
	};
}(), a = "data-focus-trap", o = "data-phlix-overlay-close", s = "a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex=\"-1\"])", c = 0, l = "";
function u() {
	c !== 0 && --c === 0 && (document.body.style.overflow = l);
}
var d = i;
function f() {
	return d.depth();
}
function p() {
	let e = document.querySelector("[data-focus-anchor]");
	if (e && document.contains(e)) return e;
	let t = m();
	return t && document.contains(t) ? t : null;
}
function m() {
	let e = (e) => {
		let t = e.getAttribute("data-focus-order");
		if (t === null || t === "") return 1e400;
		let n = Number(t);
		return Number.isFinite(n) ? n : 1e400;
	}, t = Array.from(r).map((t, n) => ({
		el: t,
		i: n,
		order: e(t)
	})).sort((e, t) => e.order - t.order || e.i - t.i);
	return t.length > 0 ? t[0].el : null;
}
function h(e, t) {
	let n = getComputedStyle(e);
	if (n.visibility === "hidden" || n.visibility === "collapse") return !0;
	let r = t.get(e);
	if (r !== void 0) return r;
	if (n.display === "none") return t.set(e, !0), !0;
	let i = !1, a = [];
	for (let n = e.parentElement; n !== null; n = n.parentElement) {
		let e = t.get(n);
		if (e !== void 0) {
			i = e;
			break;
		}
		if (a.push(n), getComputedStyle(n).display === "none") {
			i = !0;
			break;
		}
	}
	for (let e of a) t.set(e, i);
	return t.set(e, i), i;
}
function g(e) {
	let t = /* @__PURE__ */ new Map();
	return Array.from(e.querySelectorAll(s)).filter((e) => !e.hasAttribute("hidden") && e.getAttribute("aria-hidden") !== "true" && !h(e, t));
}
function _(e, t) {
	let n = typeof t == "function" ? t() : t;
	if (n == null) return null;
	if (typeof n == "string") {
		let t = n.trim(), r;
		if (t === "") return null;
		try {
			r = e.querySelector(t);
		} catch {
			return null;
		}
		return r && e.contains(r) ? r : null;
	}
	return e.contains(n) ? n : null;
}
function v(e, t) {
	var n;
	let r = _(e, t), i = r ?? (n = g(e)).find((e) => !e.hasAttribute("data-phlix-overlay-close")) ?? n[0] ?? null;
	return r && !r.matches(s) && r.setAttribute("tabindex", "-1"), i;
}
var y = /* @__PURE__ */ new Set();
function b() {
	let e = null;
	for (let t of y) e = t;
	return e;
}
function x(e) {
	let t = [];
	for (; d.depth() > 0;) {
		let n = d.pop();
		if (n === e) break;
		t.push(n);
	}
	for (let e = t.length - 1; e >= 0; e--) d.push(t[e]);
}
function S(r, i, o = {}) {
	let s = o.lockScroll ?? !0, f = null, m = null, h = !1, _ = !1;
	function S() {
		_ && (_ = !1, m !== null && y.delete(m), x(m));
	}
	function C(e) {
		if (!i.value || !r.value || d.depth() > 0 && !(m !== null && d.isTop(m))) return;
		if (e.key === "Escape") {
			o.onEscape?.() && e.preventDefault();
			return;
		}
		if (e.key !== "Tab") return;
		let t = function() {
			let e = r.value;
			return e ? g(e) : [];
		}();
		if (t.length === 0) {
			e.preventDefault(), r.value.focus();
			return;
		}
		let n = t[0], a = t[t.length - 1], s = document.activeElement;
		r.value.contains(s) ? e.shiftKey && s === n ? (e.preventDefault(), a.focus()) : !e.shiftKey && s === a && (e.preventDefault(), n.focus()) : (e.preventDefault(), n.focus());
	}
	function w() {
		_ ||= (f = document.activeElement, m = {
			opener: f,
			container: r
		}, d.push(m), y.add(m), !0), r.value?.setAttribute(a, ""), s && (c === 0 && (l = document.body.style.overflow, document.body.style.overflow = "hidden"), c++, h = !0), document.addEventListener("keydown", C, !0), e(() => {
			r.value?.setAttribute(a, "");
			let e = r.value;
			e && (v(e, o.initialFocus?.()) ?? e).focus();
		});
	}
	function T() {
		r.value?.removeAttribute(a), document.removeEventListener("keydown", C, !0), h &&= (u(), !1);
		let e = _, t = e && m !== null && d.isTop(m);
		if (S(), m = null, !e) {
			f = null;
			return;
		}
		let n = document.activeElement;
		if (!t && d.depth() > 0) {
			let e = b()?.container.value ?? null;
			e && !e.contains(n) && (g(e)[0] ?? e).focus?.();
		} else if (f && f !== document.body && document.contains(f)) f.focus?.();
		else if (d.depth() === 0) {
			let e = f !== null && !document.contains(f), t = !n || n === document.body || n === document.documentElement;
			(e || t) && p()?.focus?.();
		}
		f = null;
	}
	n(i, (e) => e ? w() : T(), { immediate: !0 }), t(() => {
		r.value?.removeAttribute(a), document.removeEventListener("keydown", C, !0), h &&= (u(), !1), S();
	});
}
function C(r, i) {
	let o = null, s = null;
	function c(e) {
		if (e.key !== "Escape" || o !== null && d.depth() > 0 && !d.isTop(o)) return;
		let t = r.value ?? s;
		if (!t || t.contains(e.target)) return;
		let n = new KeyboardEvent("keydown", {
			key: "Escape",
			bubbles: !1,
			cancelable: !0
		});
		t.dispatchEvent(n), n.defaultPrevented && e.preventDefault();
	}
	function l() {
		if (o !== null) return;
		o = {
			opener: document.activeElement,
			container: r
		}, d.push(o), y.add(o), document.addEventListener("keydown", c, !0);
		let t = r.value;
		t && (s = t, t.setAttribute(a, "")), e(() => {
			if (o === null) return;
			let e = r.value ?? s;
			e && (s = e, e.setAttribute(a, ""));
		});
	}
	function u() {
		document.removeEventListener("keydown", c, !0), (s ?? r.value)?.removeAttribute(a), s = null, o !== null && y.delete(o), x(o), o = null;
	}
	n(i, (e) => e ? l() : u(), { immediate: !0 }), t(u);
}
export { f as a, C as c, g as i, i as l, a as n, v as o, o as r, S as s, s as t };

//# sourceMappingURL=useFocusTrap-P4kHjTIV.js.map