import { F as e, M as t, t as n } from "./client-CeOWigCl.js";
import { n as r, t as i } from "./media-query-D7hrCu8r.js";
import { n as a } from "./useMessages-BB_tWzWy.js";
import { r as o } from "./useServerStore-B8--N3pj.js";
import { t as s } from "./useAuthStore-B6Orh9D_.js";
import { t as c } from "./useToastStore-C4gUSEOn.js";
import { computed as l, ref as u, watch as ee } from "vue";
import { defineStore as d } from "pinia";
// src/stores/useMediaStore.ts
var f = 6e4, te = 100, ne = 250, re = 3, ie = 500;
function ae(e) {
	return typeof e == "object" && !!e && e.name === "AbortError";
}
function oe(e) {
	return new Promise((t) => setTimeout(t, e));
}
var p = d("media", () => {
	let d = u([]), p = u(0), m = u(!1), h = u(null), g = u(null), { t: se } = a(), _ = o(), v = s(), y = null, b = u(""), x = u([]), S = u(void 0), C = u(void 0), w = u([]), T = u([]), E = u(""), D = u([]), O = u([]), k = u("name"), A = u("asc"), j = u(24), M = u(0), N = u(void 0), P = u(!1), F = u(void 0), I = u(void 0), L = l(() => d.value.length < p.value), R = l(() => {
		let e = {};
		return N.value && (e.libraryId = N.value), P.value && (e.topLevel = !0), b.value && (e.search = b.value), x.value.length && (e.genres = x.value), S.value !== void 0 && (e.yearFrom = S.value), C.value !== void 0 && (e.yearTo = C.value), w.value.length && (e.ratings = w.value), T.value.length && (e.types = T.value), E.value && (e.match = E.value), D.value.length && (e.actors = D.value), O.value.length && (e.companies = O.value), F.value !== void 0 && (e.minRating = F.value), I.value !== void 0 && (e.maxRating = I.value), e.sort = k.value, e.order = A.value, e.limit = j.value, e.offset = M.value, e;
	}), ce = l(() => {
		if (g.value?.genres) return [...g.value.genres].sort();
		if (!d.value || d.value.length === 0) return [];
		let e = /* @__PURE__ */ new Set();
		return d.value.forEach((t) => t.genres?.forEach((t) => e.add(t))), Array.from(e).sort();
	}), le = [
		"G",
		"PG",
		"PG-13",
		"R",
		"NC-17",
		"X",
		"UNRATED"
	], ue = [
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
	function de(e, t) {
		return r(e, t);
	}
	function z(e) {
		return `${_.currentServerId ?? ""}\u0000${i(e)}`;
	}
	let B = /* @__PURE__ */ new Map(), V = /* @__PURE__ */ new Map(), H = /* @__PURE__ */ new Map(), U = null, W = null, G, K = 0, q = !1;
	ee(() => _.epoch, () => {
		d.value = [], p.value = 0, M.value = 0, m.value = !1, h.value = null, g.value = null, Q(), K += 1, q = !1;
	}), ee(() => v.accountEpoch, () => {
		d.value = [], p.value = 0, M.value = 0, m.value = !1, h.value = null, g.value = null, Q(), K += 1, q = !1, B.clear(), V.clear();
	});
	function J(e) {
		return !!e && Date.now() - e.ts < f;
	}
	function Y(e, t, r, i) {
		i && (W && r !== U && W.abort(), U = r);
		let a = v.accountEpoch, o = H.get(r);
		if (o && o.epoch === v.accountEpoch) return i && (W = o.controller), o.promise;
		let s = new AbortController();
		i && (W = s), y ? y.setBaseUrl(e) : y = new n({ baseUrl: e });
		let c = y.get(de(e, t), void 0, s.signal).then((e) => {
			if (v.accountEpoch === a && (B.set(r, {
				items: e.items,
				total: e.total,
				ts: Date.now()
			}), B.size > te)) {
				let e = B.keys().next().value;
				e !== void 0 && B.delete(e);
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
	function fe(e, t) {
		d.value = t ? [...d.value, ...e.items] : e.items, p.value = e.total, t || (K += 1);
	}
	function X(e, t) {
		if (t.length === 0) return;
		let n = d.value.slice();
		for (let r = 0; r < t.length; r++) n[e + r] = t[r];
		d.value = n;
	}
	async function pe(e, t, n, r, i) {
		for (let a = 1; a <= re; a++) {
			if (i !== K) return !0;
			try {
				let a = await Y(e, t, n, !1);
				return i === K && (X(r, a.items), p.value ||= a.total, q = !1), !0;
			} catch (e) {
				if (ae(e) || i !== K) return !0;
				if (a < re) {
					await oe(ie);
					continue;
				}
				return !1;
			}
		}
		return !1;
	}
	async function me(e, t, n) {
		let r = Math.max(1, j.value), i = p.value > 0 ? p.value : Math.max(n, 1), a = Math.max(0, Math.floor(Math.max(0, t) / r) * r), o = Math.min(i - 1, Math.max(a, n - 1)), s = K, l = [];
		for (let t = a; t <= o; t += r) {
			if (d.value[t] !== void 0) continue;
			let n = {
				...R.value,
				offset: t
			}, r = z(n), i = B.get(r);
			J(i) ? (s === K && (X(t, i.items), q = !1), p.value ||= i.total) : l.push(pe(e, n, r, t, s));
		}
		if (!l.length) return;
		let u = await Promise.all(l);
		s === K && u.some((e) => !e) && !q && (q = !0, c().error(se("media.titlesLoadFailed")));
	}
	async function Z(t, n = !1) {
		let r = { ...R.value }, i = z(r), a = B.get(i);
		if (J(a)) {
			fe(a, n), h.value = null;
			return;
		}
		m.value = !0, h.value = null;
		let o = U, s = _.currentServerId, c = v.accountEpoch, l = () => (n ? o !== U : i !== U) || s !== _.currentServerId || c !== v.accountEpoch;
		try {
			let e = await Y(t, r, i, !n);
			if (l()) return;
			fe(e, n);
		} catch (t) {
			if (ae(t)) return;
			l() || (h.value = e(t, se("media.loadFailed")));
		} finally {
			l() || (m.value = !1);
		}
	}
	function he(e, t = ne) {
		M.value = 0, clearTimeout(G), G = setTimeout(() => Z(e, !1), t);
	}
	async function ge(e) {
		!m.value && L.value && (M.value = d.value.length, await Z(e, !0));
	}
	async function _e(e, t = {}) {
		let n = {
			...R.value,
			...t
		}, r = z(n);
		if (!J(B.get(r))) try {
			await Y(e, n, r, !1);
		} catch {}
	}
	function ve() {
		B.clear();
	}
	function Q() {
		clearTimeout(G);
	}
	function ye(e) {
		return `${_.currentServerId ?? ""}\u0000${e ?? "__all__"}`;
	}
	async function be(e) {
		let r = ye(N.value), i = V.get(r);
		if (i && Date.now() - i.ts < f) {
			g.value = i.facets;
			return;
		}
		y ? y.setBaseUrl(e) : y = new n({ baseUrl: e });
		let a = v.accountEpoch;
		try {
			let e = {};
			N.value && (e.libraryId = N.value);
			let t = await y.get("/api/v1/media/facets", Object.keys(e).length ? e : void 0);
			if (v.accountEpoch !== a) return;
			g.value = t, V.set(r, {
				facets: t,
				ts: Date.now()
			});
		} catch (e) {
			e instanceof t && e.status === 404 && v.accountEpoch === a && (g.value = null);
		}
	}
	function xe() {
		let e = {};
		return b.value && (e.search = b.value), x.value.length && (e.genres = [...x.value]), S.value !== void 0 && (e.yearFrom = String(S.value)), C.value !== void 0 && (e.yearTo = String(C.value)), w.value.length && (e.ratings = [...w.value]), T.value.length && (e.types = [...T.value]), E.value && (e.match = E.value), D.value.length && (e.actors = [...D.value]), O.value.length && (e.companies = [...O.value]), k.value !== "name" && (e.sort = k.value), A.value !== "asc" && (e.order = A.value), e;
	}
	function $(e) {
		return e == null ? [] : Array.isArray(e) ? e.filter((e) => e != null) : [e];
	}
	function Se(e) {
		b.value = (Array.isArray(e.search) ? e.search[0] : e.search) ?? "", x.value = $(e.genres), w.value = $(e.ratings), T.value = $(e.types);
		let t = Array.isArray(e.match) ? e.match[0] : e.match;
		E.value = t === "matched" || t === "unmatched" ? t : "", D.value = $(e.actors), O.value = $(e.companies);
		let n = Array.isArray(e.yearFrom) ? e.yearFrom[0] : e.yearFrom, r = Array.isArray(e.yearTo) ? e.yearTo[0] : e.yearTo;
		S.value = n ? Number(n) : void 0, C.value = r ? Number(r) : void 0;
		let i = Array.isArray(e.sort) ? e.sort[0] : e.sort, a = Array.isArray(e.order) ? e.order[0] : e.order;
		k.value = i ?? "name", A.value = a ?? "asc", M.value = 0;
	}
	function Ce() {
		d.value = [], p.value = 0, M.value = 0, h.value = null, y = null;
	}
	function we(e) {
		b.value = e, M.value = 0;
	}
	function Te(e) {
		x.value = e, M.value = 0;
	}
	function Ee(e, t) {
		S.value = e, C.value = t, M.value = 0;
	}
	function De(e) {
		w.value = e, M.value = 0;
	}
	function Oe(e) {
		T.value = e, M.value = 0;
	}
	function ke(e) {
		E.value = e, M.value = 0;
	}
	function Ae(e) {
		D.value = e, M.value = 0;
	}
	function je(e) {
		O.value = e, M.value = 0;
	}
	let Me = {
		name: "asc",
		year: "desc",
		rating: "desc",
		runtime: "desc",
		date_added: "desc",
		genre: "asc",
		artist: "asc"
	};
	function Ne(e, t) {
		k.value = e, A.value = t ?? Me[e], M.value = 0;
	}
	function Pe(e) {
		N.value !== e && (N.value = e, M.value = 0);
	}
	function Fe(e) {
		P.value !== e && (P.value = e, M.value = 0);
	}
	function Ie() {
		b.value = "", x.value = [], S.value = void 0, C.value = void 0, w.value = [], T.value = [], E.value = "", D.value = [], O.value = [], F.value = void 0, I.value = void 0, k.value = "name", A.value = "asc", M.value = 0;
	}
	function Le(e) {
		F.value = e, M.value = 0;
	}
	function Re(e) {
		I.value = e, M.value = 0;
	}
	return {
		items: d,
		total: p,
		loading: m,
		error: h,
		serverFacets: g,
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
		availableGenres: ce,
		availableRatings: le,
		availableTypes: ue,
		fetchMedia: Z,
		scheduleFetch: he,
		loadMore: ge,
		ensureRange: me,
		prefetch: _e,
		clearCache: ve,
		cancelScheduled: Q,
		loadFacets: be,
		toQuery: xe,
		applyQuery: Se,
		reset: Ce,
		setSearch: we,
		setGenres: Te,
		setYearRange: Ee,
		setRatings: De,
		setTypes: Oe,
		setMatchStatus: ke,
		setActors: Ae,
		setCompanies: je,
		setMinRating: Le,
		setMaxRating: Re,
		setSort: Ne,
		setLibraryId: Pe,
		setTopLevel: Fe,
		clearFilters: Ie,
		get cache() {
			return B;
		},
		cacheKey: z
	};
});
export { p as t };

//# sourceMappingURL=useMediaStore-BCSzqFhP.js.map