import { nextTick as e, onBeforeUnmount as t, watch as n } from "vue";
import { n as r } from "./focusable-ahrMYzj0.js";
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
}(), a = "data-focus-trap", o = "a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex=\"-1\"])", s = 0, c = "";
function l() {
	s !== 0 && --s === 0 && (document.body.style.overflow = c);
}
var u = i;
function d() {
	return u.depth();
}
function f() {
	let e = document.querySelector("[data-focus-anchor]");
	if (e && document.contains(e)) return e;
	let t = p();
	return t && document.contains(t) ? t : null;
}
function p() {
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
function m(e) {
	let t = getComputedStyle(e);
	if (t.visibility === "hidden" || t.visibility === "collapse") return !0;
	for (let t = e; t !== null; t = t.parentElement) if (getComputedStyle(t).display === "none") return !0;
	return !1;
}
function h(e) {
	return Array.from(e.querySelectorAll(o)).filter((e) => !e.hasAttribute("hidden") && e.getAttribute("aria-hidden") !== "true" && !m(e));
}
var g = /* @__PURE__ */ new Set();
function _() {
	let e = null;
	for (let t of g) e = t;
	return e;
}
function v(e) {
	let t = [];
	for (; u.depth() > 0;) {
		let n = u.pop();
		if (n === e) break;
		t.push(n);
	}
	for (let e = t.length - 1; e >= 0; e--) u.push(t[e]);
}
function y(r, i, o = {}) {
	let d = o.lockScroll ?? !0, p = null, m = null, y = !1, b = !1;
	function x() {
		b && (b = !1, m !== null && g.delete(m), v(m));
	}
	function S() {
		let e = r.value;
		return e ? h(e) : [];
	}
	function C(e) {
		if (!i.value || !r.value || u.depth() > 0 && !(m !== null && u.isTop(m))) return;
		if (e.key === "Escape") {
			o.onEscape?.() && e.preventDefault();
			return;
		}
		if (e.key !== "Tab") return;
		let t = S();
		if (t.length === 0) {
			e.preventDefault(), r.value.focus();
			return;
		}
		let n = t[0], a = t[t.length - 1], s = document.activeElement;
		r.value.contains(s) ? e.shiftKey && s === n ? (e.preventDefault(), a.focus()) : !e.shiftKey && s === a && (e.preventDefault(), n.focus()) : (e.preventDefault(), n.focus());
	}
	function w() {
		b ||= (p = document.activeElement, m = {
			opener: p,
			container: r
		}, u.push(m), g.add(m), !0), r.value?.setAttribute(a, ""), d && (s === 0 && (c = document.body.style.overflow, document.body.style.overflow = "hidden"), s++, y = !0), document.addEventListener("keydown", C, !0), e(() => {
			r.value?.setAttribute(a, ""), (S()[0] ?? r.value)?.focus();
		});
	}
	function T() {
		r.value?.removeAttribute(a), document.removeEventListener("keydown", C, !0), y &&= (l(), !1);
		let e = b, t = e && m !== null && u.isTop(m);
		if (x(), m = null, !e) {
			p = null;
			return;
		}
		let n = document.activeElement;
		if (!t && u.depth() > 0) {
			let e = _()?.container.value ?? null;
			e && !e.contains(n) && (h(e)[0] ?? e).focus?.();
		} else if (p && p !== document.body && document.contains(p)) p.focus?.();
		else if (u.depth() === 0) {
			let e = p !== null && !document.contains(p), t = !n || n === document.body || n === document.documentElement;
			(e || t) && f()?.focus?.();
		}
		p = null;
	}
	n(i, (e) => e ? w() : T(), { immediate: !0 }), t(() => {
		r.value?.removeAttribute(a), document.removeEventListener("keydown", C, !0), y &&= (l(), !1), x();
	});
}
function b(r, i) {
	let o = null, s = null;
	function c() {
		if (o !== null) return;
		o = {
			opener: document.activeElement,
			container: r
		}, u.push(o), g.add(o);
		let t = r.value;
		t && (s = t, t.setAttribute(a, "")), e(() => {
			if (o === null) return;
			let e = r.value ?? s;
			e && (s = e, e.setAttribute(a, ""));
		});
	}
	function l() {
		(s ?? r.value)?.removeAttribute(a), s = null, o !== null && g.delete(o), v(o), o = null;
	}
	n(i, (e) => e ? c() : l(), { immediate: !0 }), t(l);
}
export { b as a, y as i, h as n, i as o, d as r, a as t };

//# sourceMappingURL=useFocusTrap-DfJZHafb.js.map