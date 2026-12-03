import { F as e, M as t, t as n } from "./client-WlRfSKmL.js";
import { n as r, t as i } from "./media-query-D7hrCu8r.js";
import { n as a } from "./useMessages-BB_tWzWy.js";
import { r as o } from "./useServerStore-B8--N3pj.js";
import { t as s } from "./useToastStore-C4gUSEOn.js";
import { computed as c, ref as l, watch as u } from "vue";
import { defineStore as d } from "pinia";
// src/stores/useMediaStore.ts
var f = 6e4, ee = 100, te = 250, p = 3, ne = 500;
function m(e) {
	return typeof e == "object" && !!e && e.name === "AbortError";
}
function re(e) {
	return new Promise((t) => setTimeout(t, e));
}
var h = d("media", () => {
	let d = l([]), h = l(0), g = l(!1), _ = l(null), v = l(null), { t: y } = a(), b = o(), x = null, S = l(""), C = l([]), w = l(void 0), T = l(void 0), E = l([]), D = l([]), O = l(""), k = l([]), A = l([]), j = l("name"), M = l("asc"), N = l(24), P = l(0), F = l(void 0), I = l(!1), L = l(void 0), R = l(void 0), z = c(() => d.value.length < h.value), B = c(() => {
		let e = {};
		return F.value && (e.libraryId = F.value), I.value && (e.topLevel = !0), S.value && (e.search = S.value), C.value.length && (e.genres = C.value), w.value !== void 0 && (e.yearFrom = w.value), T.value !== void 0 && (e.yearTo = T.value), E.value.length && (e.ratings = E.value), D.value.length && (e.types = D.value), O.value && (e.match = O.value), k.value.length && (e.actors = k.value), A.value.length && (e.companies = A.value), L.value !== void 0 && (e.minRating = L.value), R.value !== void 0 && (e.maxRating = R.value), e.sort = j.value, e.order = M.value, e.limit = N.value, e.offset = P.value, e;
	}), ie = c(() => {
		if (v.value?.genres) return [...v.value.genres].sort();
		if (!d.value || d.value.length === 0) return [];
		let e = /* @__PURE__ */ new Set();
		return d.value.forEach((t) => t.genres?.forEach((t) => e.add(t))), Array.from(e).sort();
	}), ae = [
		"G",
		"PG",
		"PG-13",
		"R",
		"NC-17",
		"X",
		"UNRATED"
	], oe = [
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
	function se(e, t) {
		return r(e, t);
	}
	function V(e) {
		return `${b.currentServerId ?? ""}\u0000${i(e)}`;
	}
	let H = /* @__PURE__ */ new Map(), U = /* @__PURE__ */ new Map(), W = /* @__PURE__ */ new Map(), G = null, K = null, q, J = 0, Y = !1;
	u(() => b.epoch, () => {
		d.value = [], h.value = 0, P.value = 0, g.value = !1, _.value = null, v.value = null, ge(), J += 1, Y = !1;
	});
	function X(e) {
		return !!e && Date.now() - e.ts < f;
	}
	function Z(e, t, r, i) {
		i && (K && r !== G && K.abort(), G = r);
		let a = W.get(r);
		if (a) return i && (K = a.controller), a.promise;
		let o = new AbortController();
		i && (K = o), x ? x.setBaseUrl(e) : x = new n({ baseUrl: e });
		let s = x.get(se(e, t), void 0, o.signal).then((e) => {
			if (H.set(r, {
				items: e.items,
				total: e.total,
				ts: Date.now()
			}), H.size > ee) {
				let e = H.keys().next().value;
				e !== void 0 && H.delete(e);
			}
			return e;
		}).finally(() => {
			W.delete(r);
		});
		return W.set(r, {
			promise: s,
			controller: o
		}), s;
	}
	function ce(e, t) {
		d.value = t ? [...d.value, ...e.items] : e.items, h.value = e.total, t || (J += 1);
	}
	function le(e, t) {
		if (t.length === 0) return;
		let n = d.value.slice();
		for (let r = 0; r < t.length; r++) n[e + r] = t[r];
		d.value = n;
	}
	async function ue(e, t, n, r, i) {
		for (let a = 1; a <= p; a++) {
			if (i !== J) return !0;
			try {
				let a = await Z(e, t, n, !1);
				return i === J && (le(r, a.items), h.value ||= a.total, Y = !1), !0;
			} catch (e) {
				if (m(e) || i !== J) return !0;
				if (a < p) {
					await re(ne);
					continue;
				}
				return !1;
			}
		}
		return !1;
	}
	async function de(e, t, n) {
		let r = Math.max(1, N.value), i = h.value > 0 ? h.value : Math.max(n, 1), a = Math.max(0, Math.floor(Math.max(0, t) / r) * r), o = Math.min(i - 1, Math.max(a, n - 1)), c = J, l = [];
		for (let t = a; t <= o; t += r) {
			if (d.value[t] !== void 0) continue;
			let n = {
				...B.value,
				offset: t
			}, r = V(n), i = H.get(r);
			X(i) ? (c === J && (le(t, i.items), Y = !1), h.value ||= i.total) : l.push(ue(e, n, r, t, c));
		}
		if (!l.length) return;
		let u = await Promise.all(l);
		c === J && u.some((e) => !e) && !Y && (Y = !0, s().error(y("media.titlesLoadFailed")));
	}
	async function Q(t, n = !1) {
		let r = { ...B.value }, i = V(r), a = H.get(i);
		if (X(a)) {
			ce(a, n), _.value = null;
			return;
		}
		g.value = !0, _.value = null;
		let o = G, s = b.currentServerId, c = () => (n ? o !== G : i !== G) || s !== b.currentServerId;
		try {
			let e = await Z(t, r, i, !n);
			if (c()) return;
			ce(e, n);
		} catch (t) {
			if (m(t)) return;
			c() || (_.value = e(t, y("media.loadFailed")));
		} finally {
			c() || (g.value = !1);
		}
	}
	function fe(e, t = te) {
		P.value = 0, clearTimeout(q), q = setTimeout(() => Q(e, !1), t);
	}
	async function pe(e) {
		!g.value && z.value && (P.value = d.value.length, await Q(e, !0));
	}
	async function me(e, t = {}) {
		let n = {
			...B.value,
			...t
		}, r = V(n);
		if (!X(H.get(r))) try {
			await Z(e, n, r, !1);
		} catch {}
	}
	function he() {
		H.clear();
	}
	function ge() {
		clearTimeout(q);
	}
	function _e(e) {
		return `${b.currentServerId ?? ""}\u0000${e ?? "__all__"}`;
	}
	async function ve(e) {
		let r = _e(F.value), i = U.get(r);
		if (i && Date.now() - i.ts < f) v.value = i.facets;
		else {
			x ? x.setBaseUrl(e) : x = new n({ baseUrl: e });
			try {
				let e = {};
				F.value && (e.libraryId = F.value);
				let t = await x.get("/api/v1/media/facets", Object.keys(e).length ? e : void 0);
				v.value = t, U.set(r, {
					facets: t,
					ts: Date.now()
				});
			} catch (e) {
				e instanceof t && e.status === 404 && (v.value = null);
			}
		}
	}
	function ye() {
		let e = {};
		return S.value && (e.search = S.value), C.value.length && (e.genres = [...C.value]), w.value !== void 0 && (e.yearFrom = String(w.value)), T.value !== void 0 && (e.yearTo = String(T.value)), E.value.length && (e.ratings = [...E.value]), D.value.length && (e.types = [...D.value]), O.value && (e.match = O.value), k.value.length && (e.actors = [...k.value]), A.value.length && (e.companies = [...A.value]), j.value !== "name" && (e.sort = j.value), M.value !== "asc" && (e.order = M.value), e;
	}
	function $(e) {
		return e == null ? [] : Array.isArray(e) ? e.filter((e) => e != null) : [e];
	}
	function be(e) {
		S.value = (Array.isArray(e.search) ? e.search[0] : e.search) ?? "", C.value = $(e.genres), E.value = $(e.ratings), D.value = $(e.types);
		let t = Array.isArray(e.match) ? e.match[0] : e.match;
		O.value = t === "matched" || t === "unmatched" ? t : "", k.value = $(e.actors), A.value = $(e.companies);
		let n = Array.isArray(e.yearFrom) ? e.yearFrom[0] : e.yearFrom, r = Array.isArray(e.yearTo) ? e.yearTo[0] : e.yearTo;
		w.value = n ? Number(n) : void 0, T.value = r ? Number(r) : void 0;
		let i = Array.isArray(e.sort) ? e.sort[0] : e.sort, a = Array.isArray(e.order) ? e.order[0] : e.order;
		j.value = i ?? "name", M.value = a ?? "asc", P.value = 0;
	}
	function xe() {
		d.value = [], h.value = 0, P.value = 0, _.value = null, x = null;
	}
	function Se(e) {
		S.value = e, P.value = 0;
	}
	function Ce(e) {
		C.value = e, P.value = 0;
	}
	function we(e, t) {
		w.value = e, T.value = t, P.value = 0;
	}
	function Te(e) {
		E.value = e, P.value = 0;
	}
	function Ee(e) {
		D.value = e, P.value = 0;
	}
	function De(e) {
		O.value = e, P.value = 0;
	}
	function Oe(e) {
		k.value = e, P.value = 0;
	}
	function ke(e) {
		A.value = e, P.value = 0;
	}
	let Ae = {
		name: "asc",
		year: "desc",
		rating: "desc",
		runtime: "desc",
		date_added: "desc",
		genre: "asc",
		artist: "asc"
	};
	function je(e, t) {
		j.value = e, M.value = t ?? Ae[e], P.value = 0;
	}
	function Me(e) {
		F.value !== e && (F.value = e, P.value = 0);
	}
	function Ne(e) {
		I.value !== e && (I.value = e, P.value = 0);
	}
	function Pe() {
		S.value = "", C.value = [], w.value = void 0, T.value = void 0, E.value = [], D.value = [], O.value = "", k.value = [], A.value = [], L.value = void 0, R.value = void 0, j.value = "name", M.value = "asc", P.value = 0;
	}
	function Fe(e) {
		L.value = e, P.value = 0;
	}
	function Ie(e) {
		R.value = e, P.value = 0;
	}
	return {
		items: d,
		total: h,
		loading: g,
		error: _,
		serverFacets: v,
		search: S,
		selectedGenres: C,
		yearFrom: w,
		yearTo: T,
		selectedRatings: E,
		selectedTypes: D,
		matchStatus: O,
		selectedActors: k,
		selectedCompanies: A,
		minRating: L,
		maxRating: R,
		sort: j,
		order: M,
		limit: N,
		offset: P,
		libraryId: F,
		topLevel: I,
		hasMore: z,
		queryParams: B,
		availableGenres: ie,
		availableRatings: ae,
		availableTypes: oe,
		fetchMedia: Q,
		scheduleFetch: fe,
		loadMore: pe,
		ensureRange: de,
		prefetch: me,
		clearCache: he,
		cancelScheduled: ge,
		loadFacets: ve,
		toQuery: ye,
		applyQuery: be,
		reset: xe,
		setSearch: Se,
		setGenres: Ce,
		setYearRange: we,
		setRatings: Te,
		setTypes: Ee,
		setMatchStatus: De,
		setActors: Oe,
		setCompanies: ke,
		setMinRating: Fe,
		setMaxRating: Ie,
		setSort: je,
		setLibraryId: Me,
		setTopLevel: Ne,
		clearFilters: Pe,
		get cache() {
			return H;
		},
		cacheKey: V
	};
});
export { h as t };

//# sourceMappingURL=useMediaStore-ClcC2TcA.js.map