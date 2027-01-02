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
var h = {
	cardMin: 220,
	gap: 16,
	coverRatio: 1,
	infoHeight: 44,
	fallbackWidth: 1600,
	overscan: 3
}, g = {
	cardMin: 280,
	gap: 20,
	coverRatio: .75,
	infoHeight: 79,
	fallbackWidth: 1400,
	overscan: 2
};
function _(e) {
	let t = {
		cardMin: e.cardMin ?? h.cardMin,
		gap: e.gap ?? h.gap,
		coverRatio: e.coverRatio ?? h.coverRatio,
		infoHeight: e.infoHeight ?? h.infoHeight,
		fallbackWidth: e.fallbackWidth ?? h.fallbackWidth,
		overscan: e.overscan ?? h.overscan
	}, n = Number.isFinite(e.containerWidth) && e.containerWidth > 0 ? e.containerWidth : t.fallbackWidth, a = Number.isFinite(t.gap) && t.gap > 0 ? t.gap : 20, o = r(n, t.cardMin, a), s = i(n, o, a) * t.coverRatio + t.infoHeight + a;
	return {
		...d({
			scrollTop: Number.isFinite(e.scrollTop) ? Math.max(0, e.scrollTop) : 0,
			viewportHeight: Number.isFinite(e.viewportHeight) ? Math.max(0, e.viewportHeight) : 0,
			rowHeight: s,
			columns: o,
			itemCount: Number.isFinite(e.itemCount) ? Math.max(0, Math.trunc(e.itemCount)) : 0,
			overscan: t.overscan
		}),
		columns: o,
		rowHeight: s
	};
}
function v(e) {
	let t = Math.max(1, Number.isFinite(e.columns) ? Math.trunc(e.columns) : 1), n = Number.isFinite(e.rowHeight) && e.rowHeight > 0 ? e.rowHeight : 0, r = Number.isFinite(e.headerHeight) && e.headerHeight > 0 ? e.headerHeight : 0, i = Number.isFinite(e.separator) && e.separator > 0 ? e.separator : 0, a = Number.isFinite(e.overscan) ? Math.max(0, Math.trunc(e.overscan)) : 0, o = Number.isFinite(e.scrollTop) ? Math.max(0, e.scrollTop) : 0, s = Number.isFinite(e.viewportHeight) && e.viewportHeight > 0 ? e.viewportHeight : 768, c = e.groupSizes.map((e) => Number.isFinite(e) ? Math.max(0, Math.trunc(e)) : 0), l = [], u = [], f = 0;
	for (let e = 0; e < c.length; e++) {
		let a = n > 0 ? Math.ceil(c[e] / t) : 0;
		l.push(f), u.push(a), f += r + a * n + i;
	}
	let p = c.length > 0 ? Math.max(0, f - i) : 0, m = o - a * n, h = o + s + a * n, g = 0, _ = c.length;
	for (; g < _;) {
		let e = g + _ >>> 1;
		l[e] + r + u[e] * n < m ? g = e + 1 : _ = e;
	}
	let v = [];
	for (let e = g; e < c.length && l[e] <= h; e++) {
		let i = l[e] + r, f = Math.max(0, o - i), p = n > 0 && u[e] > 0 ? d({
			scrollTop: f,
			viewportHeight: s,
			rowHeight: n,
			columns: t,
			itemCount: c[e],
			overscan: a
		}) : {
			startIndex: 0,
			endIndex: 0,
			padTop: 0
		};
		v.push({
			groupIndex: e,
			top: l[e],
			startIndex: p.startIndex,
			endIndex: p.endIndex,
			padTop: p.padTop,
			gridHeight: u[e] * n
		});
	}
	return {
		groups: v,
		totalHeight: p
	};
}
export { p as _, i as a, v as c, m as d, d as f, e as g, s as h, n as i, _ as l, c as m, h as n, r as o, u as p, t as r, o as s, g as t, a as u, l as v, f as y };

//# sourceMappingURL=virtual-grid-Bw0S3cZm.js.map