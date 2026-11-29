import { nextTick as e, onBeforeUnmount as t, watch as n } from "vue";
// src/composables/layerFocusStack.ts
function r() {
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
}
var i = r(), a = /* @__PURE__ */ new Set();
function o(e, t) {
	e.hasAttribute("tabindex") || e.setAttribute("tabindex", "-1"), e.setAttribute("data-focusable", ""), t?.group == null ? e.removeAttribute("data-focus-group") : e.setAttribute("data-focus-group", String(t.group)), t?.order == null ? e.removeAttribute("data-focus-order") : e.setAttribute("data-focus-order", String(t.order)), t?.disabled ? a.delete(e) : a.add(e);
}
var s = {
	mounted(e, t) {
		o(e, t.value);
	},
	updated(e, t) {
		o(e, t.value);
	},
	unmounted(e) {
		a.delete(e);
	}
};
function c(e) {
	e.directive("focusable", s);
}
// src/components/ui/useFocusTrap.ts
var l = "a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex=\"-1\"])", u = 0, d = "";
function f() {
	u === 0 && (d = document.body.style.overflow, document.body.style.overflow = "hidden"), u++;
}
function p() {
	u !== 0 && (u--, u === 0 && (document.body.style.overflow = d));
}
var m = i;
function h() {
	return m.depth();
}
function g() {
	let e = document.querySelector("[data-focus-anchor]");
	if (e && document.contains(e)) return e;
	let t = _();
	return t && document.contains(t) ? t : null;
}
function _() {
	let e = (e) => {
		let t = e.getAttribute("data-focus-order");
		if (t === null || t === "") return Infinity;
		let n = Number(t);
		return Number.isFinite(n) ? n : Infinity;
	}, t = Array.from(a).map((t, n) => ({
		el: t,
		i: n,
		order: e(t)
	})).sort((e, t) => e.order - t.order || e.i - t.i);
	return t.length > 0 ? t[0].el : null;
}
function v(e) {
	let t = getComputedStyle(e);
	if (t.visibility === "hidden" || t.visibility === "collapse") return !0;
	for (let t = e; t !== null; t = t.parentElement) if (getComputedStyle(t).display === "none") return !0;
	return !1;
}
function y(e) {
	return Array.from(e.querySelectorAll(l)).filter((e) => !e.hasAttribute("hidden") && e.getAttribute("aria-hidden") !== "true" && !v(e));
}
var b = /* @__PURE__ */ new Set();
function x() {
	let e = null;
	for (let t of b) e = t;
	return e;
}
function S(r, i, a = {}) {
	let o = a.lockScroll ?? !0, s = null, c = null, l = !1, u = !1;
	function d() {
		if (!u) return;
		u = !1, c !== null && b.delete(c);
		let e = [];
		for (; m.depth() > 0;) {
			let t = m.pop();
			if (t === c) break;
			e.push(t);
		}
		for (let t = e.length - 1; t >= 0; t--) m.push(e[t]);
	}
	function h() {
		let e = r.value;
		return e ? y(e) : [];
	}
	function _(e) {
		if (!i.value || !r.value || m.depth() > 0 && !(c !== null && m.isTop(c))) return;
		if (e.key === "Escape") {
			a.onEscape?.() && e.preventDefault();
			return;
		}
		if (e.key !== "Tab") return;
		let t = h();
		if (t.length === 0) {
			e.preventDefault(), r.value.focus();
			return;
		}
		let n = t[0], o = t[t.length - 1], s = document.activeElement;
		r.value.contains(s) ? e.shiftKey && s === n ? (e.preventDefault(), o.focus()) : !e.shiftKey && s === o && (e.preventDefault(), n.focus()) : (e.preventDefault(), n.focus());
	}
	function v() {
		u ||= (s = document.activeElement, c = {
			opener: s,
			container: r
		}, m.push(c), b.add(c), !0), r.value?.setAttribute("data-focus-trap", ""), o && (f(), l = !0), document.addEventListener("keydown", _, !0), e(() => {
			r.value?.setAttribute("data-focus-trap", ""), (h()[0] ?? r.value)?.focus();
		});
	}
	function S() {
		r.value?.removeAttribute("data-focus-trap"), document.removeEventListener("keydown", _, !0), l &&= (p(), !1);
		let e = u, t = e && c !== null && m.isTop(c);
		if (d(), c = null, !e) {
			s = null;
			return;
		}
		let n = document.activeElement;
		if (!t && m.depth() > 0) {
			let e = x()?.container.value ?? null;
			e && !e.contains(n) && (y(e)[0] ?? e).focus?.();
		} else if (s && s !== document.body && document.contains(s)) s.focus?.();
		else if (m.depth() === 0) {
			let e = s !== null && !document.contains(s), t = !n || n === document.body || n === document.documentElement;
			(e || t) && g()?.focus?.();
		}
		s = null;
	}
	n(i, (e) => e ? v() : S(), { immediate: !0 }), t(() => {
		r.value?.removeAttribute("data-focus-trap"), document.removeEventListener("keydown", _, !0), l &&= (p(), !1), d();
	});
}
export { a, s as i, h as n, c as o, S as r, i as s, y as t };

//# sourceMappingURL=useFocusTrap-E5Dlvg_B.js.map