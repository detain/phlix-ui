import { F as e, M as t, t as n } from "./client-BnjOmKxh.js";
import { n as r, t as i } from "./media-query-D7hrCu8r.js";
import { n as a } from "./useMessages-ToYaSjFX.js";
import { t as o } from "./useToastStore-C4gUSEOn.js";
import { computed as s, ref as c } from "vue";
import { defineStore as l } from "pinia";
// src/stores/useMediaStore.ts
var u = 6e4, d = 100, ee = 250, f = 3, te = 500;
function p(e) {
	return typeof e == "object" && !!e && e.name === "AbortError";
}
function ne(e) {
	return new Promise((t) => setTimeout(t, e));
}
var m = l("media", () => {
	let l = c([]), m = c(0), h = c(!1), g = c(null), _ = c(null), { t: v } = a(), y = null, b = c(""), x = c([]), S = c(void 0), C = c(void 0), w = c([]), T = c([]), E = c(""), D = c([]), O = c([]), k = c("name"), A = c("asc"), j = c(24), M = c(0), N = c(void 0), P = c(!1), F = c(void 0), I = c(void 0), L = s(() => l.value.length < m.value), R = s(() => {
		let e = {};
		return N.value && (e.libraryId = N.value), P.value && (e.topLevel = !0), b.value && (e.search = b.value), x.value.length && (e.genres = x.value), S.value !== void 0 && (e.yearFrom = S.value), C.value !== void 0 && (e.yearTo = C.value), w.value.length && (e.ratings = w.value), T.value.length && (e.types = T.value), E.value && (e.match = E.value), D.value.length && (e.actors = D.value), O.value.length && (e.companies = O.value), F.value !== void 0 && (e.minRating = F.value), I.value !== void 0 && (e.maxRating = I.value), e.sort = k.value, e.order = A.value, e.limit = j.value, e.offset = M.value, e;
	}), re = s(() => {
		if (_.value?.genres) return [..._.value.genres].sort();
		if (!l.value || l.value.length === 0) return [];
		let e = /* @__PURE__ */ new Set();
		return l.value.forEach((t) => t.genres?.forEach((t) => e.add(t))), Array.from(e).sort();
	}), ie = [
		"G",
		"PG",
		"PG-13",
		"R",
		"NC-17",
		"X",
		"UNRATED"
	], ae = [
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
	function oe(e, t) {
		return r(e, t);
	}
	function z(e) {
		return i(e);
	}
	let B = /* @__PURE__ */ new Map(), V = /* @__PURE__ */ new Map(), H = /* @__PURE__ */ new Map(), U = null, W = null, G, K = 0, q = !1;
	function J(e) {
		return !!e && Date.now() - e.ts < u;
	}
	function Y(e, t, r, i) {
		i && (W && r !== U && W.abort(), U = r);
		let a = H.get(r);
		if (a) return i && (W = a.controller), a.promise;
		let o = new AbortController();
		i && (W = o), y ? y.setBaseUrl(e) : y = new n({ baseUrl: e });
		let s = y.get(oe(e, t), void 0, o.signal).then((e) => {
			if (B.set(r, {
				items: e.items,
				total: e.total,
				ts: Date.now()
			}), B.size > d) {
				let e = B.keys().next().value;
				e !== void 0 && B.delete(e);
			}
			return e;
		}).finally(() => {
			H.delete(r);
		});
		return H.set(r, {
			promise: s,
			controller: o
		}), s;
	}
	function X(e, t) {
		l.value = t ? [...l.value, ...e.items] : e.items, m.value = e.total, t || (K += 1);
	}
	function Z(e, t) {
		if (t.length === 0) return;
		let n = l.value.slice();
		for (let r = 0; r < t.length; r++) n[e + r] = t[r];
		l.value = n;
	}
	async function se(e, t, n, r, i) {
		for (let a = 1; a <= f; a++) {
			if (i !== K) return !0;
			try {
				let a = await Y(e, t, n, !1);
				return i === K && (Z(r, a.items), m.value ||= a.total, q = !1), !0;
			} catch (e) {
				if (p(e) || i !== K) return !0;
				if (a < f) {
					await ne(te);
					continue;
				}
				return !1;
			}
		}
		return !1;
	}
	async function ce(e, t, n) {
		let r = Math.max(1, j.value), i = m.value > 0 ? m.value : Math.max(n, 1), a = Math.max(0, Math.floor(Math.max(0, t) / r) * r), s = Math.min(i - 1, Math.max(a, n - 1)), c = K, u = [];
		for (let t = a; t <= s; t += r) {
			if (l.value[t] !== void 0) continue;
			let n = {
				...R.value,
				offset: t
			}, r = z(n), i = B.get(r);
			J(i) ? (c === K && (Z(t, i.items), q = !1), m.value ||= i.total) : u.push(se(e, n, r, t, c));
		}
		if (!u.length) return;
		let d = await Promise.all(u);
		c === K && d.some((e) => !e) && !q && (q = !0, o().error(v("media.titlesLoadFailed")));
	}
	async function Q(t, n = !1) {
		let r = { ...R.value }, i = z(r), a = B.get(i);
		if (J(a)) {
			X(a, n), g.value = null;
			return;
		}
		h.value = !0, g.value = null;
		let o = U, s = () => n ? o !== U : i !== U;
		try {
			let e = await Y(t, r, i, !n);
			if (s()) return;
			X(e, n);
		} catch (t) {
			if (p(t)) return;
			s() || (g.value = e(t, v("media.loadFailed")));
		} finally {
			s() || (h.value = !1);
		}
	}
	function le(e, t = ee) {
		M.value = 0, clearTimeout(G), G = setTimeout(() => Q(e, !1), t);
	}
	async function ue(e) {
		!h.value && L.value && (M.value = l.value.length, await Q(e, !0));
	}
	async function de(e, t = {}) {
		let n = {
			...R.value,
			...t
		}, r = z(n);
		if (!J(B.get(r))) try {
			await Y(e, n, r, !1);
		} catch {}
	}
	function fe() {
		B.clear();
	}
	function pe() {
		clearTimeout(G);
	}
	function me(e) {
		return e ?? "__all__";
	}
	async function he(e) {
		let r = me(N.value), i = V.get(r);
		if (i && Date.now() - i.ts < u) _.value = i.facets;
		else {
			y ? y.setBaseUrl(e) : y = new n({ baseUrl: e });
			try {
				let e = {};
				N.value && (e.libraryId = N.value);
				let t = await y.get("/api/v1/media/facets", Object.keys(e).length ? e : void 0);
				_.value = t, V.set(r, {
					facets: t,
					ts: Date.now()
				});
			} catch (e) {
				e instanceof t && e.status === 404 && (_.value = null);
			}
		}
	}
	function ge() {
		let e = {};
		return b.value && (e.search = b.value), x.value.length && (e.genres = [...x.value]), S.value !== void 0 && (e.yearFrom = String(S.value)), C.value !== void 0 && (e.yearTo = String(C.value)), w.value.length && (e.ratings = [...w.value]), T.value.length && (e.types = [...T.value]), E.value && (e.match = E.value), D.value.length && (e.actors = [...D.value]), O.value.length && (e.companies = [...O.value]), k.value !== "name" && (e.sort = k.value), A.value !== "asc" && (e.order = A.value), e;
	}
	function $(e) {
		return e == null ? [] : Array.isArray(e) ? e.filter((e) => e != null) : [e];
	}
	function _e(e) {
		b.value = (Array.isArray(e.search) ? e.search[0] : e.search) ?? "", x.value = $(e.genres), w.value = $(e.ratings), T.value = $(e.types);
		let t = Array.isArray(e.match) ? e.match[0] : e.match;
		E.value = t === "matched" || t === "unmatched" ? t : "", D.value = $(e.actors), O.value = $(e.companies);
		let n = Array.isArray(e.yearFrom) ? e.yearFrom[0] : e.yearFrom, r = Array.isArray(e.yearTo) ? e.yearTo[0] : e.yearTo;
		S.value = n ? Number(n) : void 0, C.value = r ? Number(r) : void 0;
		let i = Array.isArray(e.sort) ? e.sort[0] : e.sort, a = Array.isArray(e.order) ? e.order[0] : e.order;
		k.value = i ?? "name", A.value = a ?? "asc", M.value = 0;
	}
	function ve() {
		l.value = [], m.value = 0, M.value = 0, g.value = null, y = null;
	}
	function ye(e) {
		b.value = e, M.value = 0;
	}
	function be(e) {
		x.value = e, M.value = 0;
	}
	function xe(e, t) {
		S.value = e, C.value = t, M.value = 0;
	}
	function Se(e) {
		w.value = e, M.value = 0;
	}
	function Ce(e) {
		T.value = e, M.value = 0;
	}
	function we(e) {
		E.value = e, M.value = 0;
	}
	function Te(e) {
		D.value = e, M.value = 0;
	}
	function Ee(e) {
		O.value = e, M.value = 0;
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
		k.value = e, A.value = t ?? De[e], M.value = 0;
	}
	function ke(e) {
		N.value !== e && (N.value = e, M.value = 0);
	}
	function Ae(e) {
		P.value !== e && (P.value = e, M.value = 0);
	}
	function je() {
		b.value = "", x.value = [], S.value = void 0, C.value = void 0, w.value = [], T.value = [], E.value = "", D.value = [], O.value = [], F.value = void 0, I.value = void 0, k.value = "name", A.value = "asc", M.value = 0;
	}
	function Me(e) {
		F.value = e, M.value = 0;
	}
	function Ne(e) {
		I.value = e, M.value = 0;
	}
	return {
		items: l,
		total: m,
		loading: h,
		error: g,
		serverFacets: _,
		search: b,
		selectedGenres: x,
		yearFrom: S,
		yearTo: C,
		selectedRatings: w,
		selectedTypes: T,
		matchStatus: E,
		selectedActors: D,
		selectedCompanies: O,
		minRating: F,
		maxRating: I,
		sort: k,
		order: A,
		limit: j,
		offset: M,
		libraryId: N,
		topLevel: P,
		hasMore: L,
		queryParams: R,
		availableGenres: re,
		availableRatings: ie,
		availableTypes: ae,
		fetchMedia: Q,
		scheduleFetch: le,
		loadMore: ue,
		ensureRange: ce,
		prefetch: de,
		clearCache: fe,
		cancelScheduled: pe,
		loadFacets: he,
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
			return B;
		},
		cacheKey: z
	};
});
export { m as t };

//# sourceMappingURL=useMediaStore-5rFew00N.js.map