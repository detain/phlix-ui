function e(e, t) {
	if (typeof e != "number" || !Number.isFinite(e) || e <= 0) return 56;
	let n = typeof t == "number" && Number.isFinite(t) && t > 0 ? t : 1, r = e / 16;
	return n === 1 ? 54 * r + 2 : 15.899999999999999 * r + 38.1 * r * n + 2;
}
var t = [
	{
		label: "Poster",
		track: "120px"
	},
	{
		label: "Title",
		track: "minmax(0, 3fr)"
	},
	{
		label: "Year",
		track: "80px"
	},
	{
		label: "Cert",
		track: "88px"
	},
	{
		label: "Runtime",
		track: "88px"
	},
	{
		label: "Genres",
		track: "minmax(0, 2fr)"
	}
], n = t.map((e) => e.track).join(" ");
function r(e, t, n = 20) {
	return e <= 0 || t <= 0 ? 1 : Math.max(1, Math.floor((e + n) / (t + n)));
}
function i(e, t, n = 20) {
	return t <= 0 || e <= 0 ? 0 : (e - n * (t - 1)) / t;
}
function a(e, t = 56, n = 24) {
	return e <= 0 ? 0 : e * 1.5 + t + n;
}
function o(e) {
	return e <= 0 ? 0 : e + 24;
}
function s(e) {
	return Math.max(0, e - 24);
}
function c(e, t) {
	return typeof t != "number" || !Number.isFinite(t) ? e : Math.max(e, Math.trunc(t));
}
function l(e, t, n) {
	return n.hasMore && !n.loading && !n.loadingMore && e >= t;
}
function u() {
	let e = !0, t = !1, n = null;
	return {
		noteAppend(r) {
			let i = n;
			n = r, i && (r.loadingMore && (t = !1), r.hasMore !== i.hasMore || r.loadedCount !== i.loadedCount ? (e = !0, t = !1) : i.loadingMore && !r.loadingMore && r.hasMore && (e = !1, t = !0));
		},
		noteScroll() {
			e = !0;
		},
		allowsEmission(t) {
			return e && !t;
		},
		appendFailed() {
			return t;
		}
	};
}
function d(e) {
	let { scrollTop: t, viewportHeight: n, rowHeight: r, columns: i, itemCount: a, overscan: o } = e, s = Math.max(1, i), c = Math.ceil(a / s), l = c * r;
	if (c === 0 || r <= 0) return {
		startRow: 0,
		endRow: c,
		startIndex: 0,
		endIndex: a,
		rowCount: c,
		padTop: 0,
		totalHeight: l
	};
	let u = Math.floor(Math.max(0, t) / r), d = Math.ceil(Math.max(0, n) / r) + 1, f = Math.max(0, u - o), p = Math.min(c, u + d + o);
	return {
		startRow: f,
		endRow: p,
		startIndex: f * s,
		endIndex: Math.min(a, p * s),
		rowCount: c,
		padTop: f * r,
		totalHeight: l
	};
}
function f(e) {
	let { scrollTop: t, viewportHeight: n, rowHeight: r, columns: i, itemCount: a } = e, o = Math.max(1, i), s = Math.ceil(a / o);
	if (s === 0 || r <= 0) return a;
	let c = Math.floor(Math.max(0, t) / r), l = Math.ceil(Math.max(0, n) / r) + 1, u = Math.min(s, c + l);
	return Math.min(a, u * o);
}
function p(e) {
	let { focusIndex: t, startIndex: n, endIndex: r, visibleEndIndex: i } = e;
	if (t === null || !Number.isFinite(t) || r <= n) return null;
	if (t < n) return n;
	if (t >= r) {
		let e = i !== void 0 && Number.isFinite(i) ? Math.min(i, r) : r;
		return e > n ? e - 1 : n;
	}
	return t;
}
function m(e) {
	let { index: t, itemCount: n, radius: r } = e, i = Number.isFinite(n) ? Math.trunc(n) : 0;
	if (i <= 0) return {
		startIndex: 0,
		endIndex: 0
	};
	let a = Math.min(Math.max(0, Number.isFinite(t) ? Math.trunc(t) : 0), i - 1), o = Number.isFinite(r) ? Math.max(0, Math.trunc(r)) : 0, s = Math.min(i, 2 * o + 1), c = a - o;
	return c < 0 && (c = 0), c > i - s && (c = i - s), {
		startIndex: c,
		endIndex: c + s
	};
}
export { o as a, d as c, s as d, e as f, f as h, r as i, u as l, l as m, n, a as o, p, i as r, m as s, t, c as u };

//# sourceMappingURL=virtual-grid-C-3fQQ5Q.js.map