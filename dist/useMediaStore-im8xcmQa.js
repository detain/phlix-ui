import { F as e, t } from "./client-BgW9vvQv.js";
import { n, t as r } from "./media-query-D7hrCu8r.js";
import { n as i } from "./useMessages-YyT0f4xD.js";
import { r as a } from "./useServerStore-B8--N3pj.js";
import { t as o } from "./useAuthStore-BZ22xe6x.js";
import { t as s } from "./useToastStore-C4gUSEOn.js";
import { computed as c, ref as l, watch as u } from "vue";
import { defineStore as d } from "pinia";
// src/stores/useMediaStore.ts
var ee = 6e4, te = 100, ne = 250, f = 3, re = 500;
function p(e) {
	return typeof e == "object" && !!e && e.name === "AbortError";
}
function ie(e) {
	return new Promise((t) => setTimeout(t, e));
}
var m = d("media", () => {
	let d = l([]), m = l(0), h = l(!1), g = l(null), { t: _ } = i(), v = a(), y = o(), b = null, x = l(""), S = l([]), C = l(void 0), w = l(void 0), T = l([]), E = l([]), D = l(""), O = l([]), k = l([]), A = l("name"), j = l("asc"), M = l(24), N = l(0), P = l(void 0), F = l(!1), I = l(void 0), L = l(void 0), R = c(() => d.value.length < m.value), z = c(() => {
		let e = {};
		return P.value && (e.libraryId = P.value), F.value && (e.topLevel = !0), x.value && (e.search = x.value), S.value.length && (e.genres = S.value), C.value !== void 0 && (e.yearFrom = C.value), w.value !== void 0 && (e.yearTo = w.value), T.value.length && (e.ratings = T.value), E.value.length && (e.types = E.value), D.value && (e.match = D.value), O.value.length && (e.actors = O.value), k.value.length && (e.companies = k.value), I.value !== void 0 && (e.minRating = I.value), L.value !== void 0 && (e.maxRating = L.value), e.sort = A.value, e.order = j.value, e.limit = M.value, e.offset = N.value, e;
	}), ae = c(() => {
		if (!d.value || d.value.length === 0) return [];
		let e = /* @__PURE__ */ new Set();
		return d.value.forEach((t) => t.genres?.forEach((t) => e.add(t))), Array.from(e).sort();
	}), oe = [
		"G",
		"PG",
		"PG-13",
		"R",
		"NC-17",
		"X",
		"UNRATED"
	], se = [
		"movie",
		"series",
		"episode",
		"video",
		"music",
		"album",
		"artist",
		"track",
		"audio",
		"book",
		"audiobook",
		"photo"
	];
	function ce(e, t) {
		return n(e, t);
	}
	function B(e) {
		return `${v.currentServerId ?? ""}\u0000${r(e)}`;
	}
	let V = /* @__PURE__ */ new Map(), H = /* @__PURE__ */ new Map(), U = null, W = null, G, K = 0, q = !1;
	u(() => v.epoch, () => {
		d.value = [], m.value = 0, N.value = 0, h.value = !1, g.value = null, Q(), K += 1, q = !1;
	}), u(() => y.accountEpoch, () => {
		d.value = [], m.value = 0, N.value = 0, h.value = !1, g.value = null, Q(), K += 1, q = !1, V.clear();
	});
	function J(e) {
		return !!e && Date.now() - e.ts < ee;
	}
	function Y(e, n, r, i) {
		i && (W && r !== U && W.abort(), U = r);
		let a = y.accountEpoch, o = H.get(r);
		if (o && o.epoch === y.accountEpoch) return i && (W = o.controller), o.promise;
		let s = new AbortController();
		i && (W = s), b ? b.setBaseUrl(e) : b = new t({ baseUrl: e });
		let c = b.get(ce(e, n), void 0, s.signal).then((e) => {
			if (y.accountEpoch === a && (V.set(r, {
				items: e.items,
				total: e.total,
				ts: Date.now()
			}), V.size > te)) {
				let e = V.keys().next().value;
				e !== void 0 && V.delete(e);
			}
			return e;
		}).finally(() => {
			H.get(r)?.controller === s && H.delete(r);
		});
		return H.set(r, {
			promise: c,
			controller: s,
			epoch: a
		}), c;
	}
	function X(e, t) {
		d.value = t ? [...d.value, ...e.items] : e.items, m.value = e.total, t || (K += 1);
	}
	function le(e, t) {
		if (t.length === 0) return;
		let n = d.value.slice();
		for (let r = 0; r < t.length; r++) n[e + r] = t[r];
		d.value = n;
	}
	async function ue(e, t, n, r, i) {
		for (let a = 1; a <= f; a++) {
			if (i !== K) return !0;
			try {
				let a = await Y(e, t, n, !1);
				return i === K && (le(r, a.items), m.value ||= a.total, q = !1), !0;
			} catch (e) {
				if (p(e) || i !== K) return !0;
				if (a < f) {
					await ie(re);
					continue;
				}
				return !1;
			}
		}
		return !1;
	}
	async function de(e, t, n) {
		let r = Math.max(1, M.value), i = m.value > 0 ? m.value : Math.max(n, 1), a = Math.max(0, Math.floor(Math.max(0, t) / r) * r), o = Math.min(i - 1, Math.max(a, n - 1)), c = K, l = [];
		for (let t = a; t <= o; t += r) {
			if (d.value[t] !== void 0) continue;
			let n = {
				...z.value,
				offset: t
			}, r = B(n), i = V.get(r);
			J(i) ? (c === K && (le(t, i.items), q = !1), m.value ||= i.total) : l.push(ue(e, n, r, t, c));
		}
		if (!l.length) return;
		let u = await Promise.all(l);
		c === K && u.some((e) => !e) && !q && (q = !0, s().error(_("media.titlesLoadFailed")));
	}
	async function Z(t, n = !1) {
		let r = { ...z.value }, i = B(r), a = V.get(i);
		if (J(a)) {
			X(a, n), g.value = null;
			return;
		}
		h.value = !0, g.value = null;
		let o = U, s = v.currentServerId, c = y.accountEpoch, l = () => (n ? o !== U : i !== U) || s !== v.currentServerId || c !== y.accountEpoch;
		try {
			let e = await Y(t, r, i, !n);
			if (l()) return;
			X(e, n);
		} catch (t) {
			if (p(t)) return;
			l() || (g.value = e(t, _("media.loadFailed")));
		} finally {
			l() || (h.value = !1);
		}
	}
	function fe(e, t = ne) {
		N.value = 0, clearTimeout(G), G = setTimeout(() => Z(e, !1), t);
	}
	async function pe(e) {
		!h.value && R.value && (N.value = d.value.length, await Z(e, !0));
	}
	async function me(e, t = {}) {
		let n = {
			...z.value,
			...t
		}, r = B(n);
		if (!J(V.get(r))) try {
			await Y(e, n, r, !1);
		} catch {}
	}
	function he() {
		V.clear();
	}
	function Q() {
		clearTimeout(G);
	}
	function ge() {
		let e = {};
		return x.value && (e.search = x.value), S.value.length && (e.genres = [...S.value]), C.value !== void 0 && (e.yearFrom = String(C.value)), w.value !== void 0 && (e.yearTo = String(w.value)), T.value.length && (e.ratings = [...T.value]), E.value.length && (e.types = [...E.value]), D.value && (e.match = D.value), O.value.length && (e.actors = [...O.value]), k.value.length && (e.companies = [...k.value]), A.value !== "name" && (e.sort = A.value), j.value !== "asc" && (e.order = j.value), e;
	}
	function $(e) {
		return e == null ? [] : Array.isArray(e) ? e.filter((e) => e != null) : [e];
	}
	function _e(e) {
		x.value = (Array.isArray(e.search) ? e.search[0] : e.search) ?? "", S.value = $(e.genres), T.value = $(e.ratings), E.value = $(e.types);
		let t = Array.isArray(e.match) ? e.match[0] : e.match;
		D.value = t === "matched" || t === "unmatched" ? t : "", O.value = $(e.actors), k.value = $(e.companies);
		let n = Array.isArray(e.yearFrom) ? e.yearFrom[0] : e.yearFrom, r = Array.isArray(e.yearTo) ? e.yearTo[0] : e.yearTo;
		C.value = n ? Number(n) : void 0, w.value = r ? Number(r) : void 0;
		let i = Array.isArray(e.sort) ? e.sort[0] : e.sort, a = Array.isArray(e.order) ? e.order[0] : e.order;
		A.value = i ?? "name", j.value = a ?? "asc", N.value = 0;
	}
	function ve() {
		d.value = [], m.value = 0, N.value = 0, g.value = null, b = null;
	}
	function ye(e) {
		x.value = e, N.value = 0;
	}
	function be(e) {
		S.value = e, N.value = 0;
	}
	function xe(e, t) {
		C.value = e, w.value = t, N.value = 0;
	}
	function Se(e) {
		T.value = e, N.value = 0;
	}
	function Ce(e) {
		E.value = e, N.value = 0;
	}
	function we(e) {
		D.value = e, N.value = 0;
	}
	function Te(e) {
		O.value = e, N.value = 0;
	}
	function Ee(e) {
		k.value = e, N.value = 0;
	}
	let De = {
		name: "asc",
		year: "desc",
		rating: "desc",
		runtime: "desc",
		date_added: "desc",
		genre: "asc",
		artist: "asc"
	};
	function Oe(e, t) {
		A.value = e, j.value = t ?? De[e], N.value = 0;
	}
	function ke(e) {
		P.value !== e && (P.value = e, N.value = 0);
	}
	function Ae(e) {
		F.value !== e && (F.value = e, N.value = 0);
	}
	function je() {
		x.value = "", S.value = [], C.value = void 0, w.value = void 0, T.value = [], E.value = [], D.value = "", O.value = [], k.value = [], I.value = void 0, L.value = void 0, A.value = "name", j.value = "asc", N.value = 0;
	}
	function Me(e) {
		I.value = e, N.value = 0;
	}
	function Ne(e) {
		L.value = e, N.value = 0;
	}
	return {
		items: d,
		total: m,
		loading: h,
		error: g,
		search: x,
		selectedGenres: S,
		yearFrom: C,
		yearTo: w,
		selectedRatings: T,
		selectedTypes: E,
		matchStatus: D,
		selectedActors: O,
		selectedCompanies: k,
		minRating: I,
		maxRating: L,
		sort: A,
		order: j,
		limit: M,
		offset: N,
		libraryId: P,
		topLevel: F,
		hasMore: R,
		queryParams: z,
		availableGenres: ae,
		availableRatings: oe,
		availableTypes: se,
		fetchMedia: Z,
		scheduleFetch: fe,
		loadMore: pe,
		ensureRange: de,
		prefetch: me,
		clearCache: he,
		cancelScheduled: Q,
		toQuery: ge,
		applyQuery: _e,
		reset: ve,
		setSearch: ye,
		setGenres: be,
		setYearRange: xe,
		setRatings: Se,
		setTypes: Ce,
		setMatchStatus: we,
		setActors: Te,
		setCompanies: Ee,
		setMinRating: Me,
		setMaxRating: Ne,
		setSort: Oe,
		setLibraryId: ke,
		setTopLevel: Ae,
		clearFilters: je,
		get cache() {
			return V;
		},
		cacheKey: B
	};
});
export { m as t };

//# sourceMappingURL=useMediaStore-im8xcmQa.js.map