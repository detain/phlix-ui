import { n as e } from "./useApiBase-DXTBY90j.js";
import { t } from "./useMediaStore-D9WWEyxF.js";
import { t as n } from "./useLibrariesStore-B-8387ti.js";
import { t as r } from "./useAuthStore-BosnHI0H.js";
import { n as i } from "./ThumbRating-D5eSM9y2.js";
import { a } from "./usePreferencesStore-DpCTZhsN.js";
import { i as o, n as s, r as c, t as l } from "./MediaGrid-Cka5603S.js";
import { t as ee } from "./MediaCard-CJ94U3v1.js";
import { n as u } from "./Icon-55iG1rR7.js";
import { t as d } from "./useImageSrc-CSM61b-l.js";
import { t as f } from "./FilterBar-DQH-cPBP.js";
import { t as te } from "./EmptyState-DjfWh3kt.js";
import { t as ne } from "./Button-BQPTR6UK.js";
import { t as re } from "./MetadataMatchModal-OzTobYon.js";
import { t as p } from "./PosterPicker-KNdnPZny.js";
import { t as ie } from "./ConfirmDialog-B15mtndj.js";
import { n as ae, t as oe } from "./useItemInspector-87J8YIJt.js";
import { t as se } from "./client-DSrX78E5.js";
import { r as ce } from "./useResolvePlayable-C1Fgbq2a.js";
import { a as le } from "./usePlayerStore-02-VMJgj.js";
import { t as ue } from "./useToastStore-C4gUSEOn.js";
import { i as de } from "./usePageTitle-j6j9gAmo.js";
import { n as fe } from "./useMessages-B25uZ8Y2.js";
import { Fragment as m, computed as h, createBlock as g, createCommentVNode as _, createElementBlock as v, createElementVNode as y, createTextVNode as pe, createVNode as b, defineComponent as x, inject as S, isRef as me, normalizeClass as he, normalizeStyle as C, onBeforeUnmount as ge, onMounted as _e, openBlock as w, ref as T, renderList as E, toDisplayString as D, unref as O, watch as k, withCtx as A } from "vue";
import { RouterLink as j, routerKey as M, useRoute as ve, useRouter as ye } from "vue-router";
// src/components/MediaListRow.vue?vue&type=script&setup=true&lang.ts
var be = ["aria-label"], N = { class: "media-list-row__poster" }, P = { class: "media-list-row__body" }, xe = { class: "media-list-row__title" }, F = ["href", "onClick"], Se = ["href"], Ce = { class: "media-list-row__meta" }, I = {
	key: 0,
	class: "numeric"
}, L = {
	key: 1,
	class: "media-list-row__dot"
}, we = {
	key: 2,
	class: "media-list-row__cert"
}, Te = {
	key: 3,
	class: "media-list-row__dot"
}, Ee = {
	key: 4,
	class: "numeric"
}, De = {
	key: 0,
	class: "media-list-row__overview"
}, Oe = {
	key: 1,
	class: "media-list-row__overview media-list-row__overview--empty"
}, ke = /*#__PURE__*/ u(/* @__PURE__ */ x({
	__name: "MediaListRow",
	props: {
		item: {},
		canMatch: {
			type: Boolean,
			default: !1
		}
	},
	emits: [
		"play",
		"watchlist",
		"info",
		"match",
		"mark-watched",
		"refresh",
		"choose-poster",
		"remove",
		"edit-metadata",
		"explore-data"
	],
	setup(e, { emit: t }) {
		let n = e, r = t, i = S(M, null), a = h(() => `/app/media/${n.item.id}`), o = h(() => ({
			height: "180px",
			gridTemplateColumns: "120px minmax(0, 1fr)"
		})), s = h(() => n.item.genres?.slice(0, 3) ?? []);
		return (t, n) => (w(), v("article", {
			class: "media-list-row",
			style: C(o.value),
			"aria-label": e.item.name
		}, [y("div", N, [b(ee, {
			item: e.item,
			"can-match": e.canMatch,
			"hide-caption": "",
			onPlay: n[0] ||= (t) => r("play", e.item),
			onWatchlist: n[1] ||= (t) => r("watchlist", e.item),
			onInfo: n[2] ||= (t) => r("info", e.item),
			onMatch: n[3] ||= (t) => r("match", e.item),
			onMarkWatched: n[4] ||= (t) => r("mark-watched", e.item),
			onRefresh: n[5] ||= (t) => r("refresh", e.item),
			onChoosePoster: n[6] ||= (t) => r("choose-poster", e.item),
			onRemove: n[7] ||= (t) => r("remove", e.item),
			onEditMetadata: n[8] ||= (t) => r("edit-metadata", e.item),
			onExploreData: n[9] ||= (t) => r("explore-data", e.item)
		}, null, 8, ["item", "can-match"])]), y("div", P, [
			y("h3", xe, [O(i) ? (w(), g(O(j), {
				key: 0,
				to: a.value,
				custom: ""
			}, {
				default: A(({ navigate: t }) => [y("a", {
					href: a.value,
					class: "media-list-row__link",
					onClick: t
				}, D(e.item.name), 9, F)]),
				_: 1
			}, 8, ["to"])) : (w(), v("a", {
				key: 1,
				href: a.value,
				class: "media-list-row__link"
			}, D(e.item.name), 9, Se))]),
			y("div", Ce, [
				e.item.year ? (w(), v("span", I, D(e.item.year), 1)) : _("", !0),
				e.item.year && (e.item.rating || e.item.runtime) ? (w(), v("span", L)) : _("", !0),
				e.item.rating ? (w(), v("span", we, D(e.item.rating), 1)) : _("", !0),
				e.item.rating && e.item.runtime ? (w(), v("span", Te)) : _("", !0),
				e.item.runtime ? (w(), v("span", Ee, D(e.item.runtime) + "m", 1)) : _("", !0),
				(w(!0), v(m, null, E(s.value, (e) => (w(), v("span", {
					key: e,
					class: "media-list-row__genre"
				}, D(e), 1))), 128))
			]),
			e.item.overview ? (w(), v("p", De, D(e.item.overview), 1)) : (w(), v("p", Oe, " No description yet. "))
		])], 12, be));
	}
}), [["__scopeId", "data-v-89a50aa9"]]), Ae = ["aria-label"], je = ["data-wash"], Me = ["src", "srcset"], Ne = { class: "media-backdrop-row__poster" }, Pe = { class: "media-backdrop-row__body" }, Fe = { class: "media-backdrop-row__title" }, Ie = ["href", "onClick"], Le = ["href"], R = { class: "media-backdrop-row__meta" }, z = {
	key: 0,
	class: "numeric"
}, B = {
	key: 1,
	class: "media-backdrop-row__dot"
}, Re = {
	key: 2,
	class: "media-backdrop-row__cert"
}, ze = {
	key: 3,
	class: "media-backdrop-row__dot"
}, Be = {
	key: 4,
	class: "numeric"
}, V = {
	key: 0,
	class: "media-backdrop-row__overview"
}, H = {
	key: 1,
	class: "media-backdrop-row__overview media-backdrop-row__overview--empty"
}, Ve = /*#__PURE__*/ u(/* @__PURE__ */ x({
	__name: "MediaBackdropRow",
	props: {
		item: {},
		canMatch: {
			type: Boolean,
			default: !1
		}
	},
	emits: [
		"play",
		"watchlist",
		"info",
		"match",
		"mark-watched",
		"refresh",
		"choose-poster",
		"remove",
		"edit-metadata",
		"explore-data"
	],
	setup(e, { emit: t }) {
		let { imgSrc: n, imgSrcset: r } = d(), i = e, a = t, o = S(M, null), s = h(() => `/app/media/${i.item.id}`), c = h(() => i.item.backdrop_url ?? null), l = h(() => i.item.backdrop_srcset ?? null), u = h(() => c.value !== null || l.value !== null), f = h(() => u.value ? null : i.item.poster_url ?? null), te = h(() => f.value ? { backgroundImage: `url(${n(f.value)})` } : {}), ne = h(() => u.value || f.value !== null), re = h(() => u.value ? "backdrop" : f.value ? "ambient" : null), p = T(!1), ie = T(null);
		function ae() {
			p.value = !0;
		}
		_e(() => {
			ie.value?.complete && (p.value = !0);
		}), k([c, l], () => {
			p.value = !1;
		});
		let oe = h(() => ({
			height: "300px",
			"--backdrop-row-poster": "200px",
			"--backdrop-row-poster-narrow": "120px"
		})), se = h(() => i.item.genres?.slice(0, 3) ?? []);
		return (t, i) => (w(), v("article", {
			class: "media-backdrop-row",
			style: C(oe.value),
			"aria-label": e.item.name
		}, [
			ne.value ? (w(), v("div", {
				key: 0,
				class: he(["media-backdrop-row__wash", `media-backdrop-row__wash--${re.value}`]),
				"data-wash": re.value,
				"aria-hidden": "true"
			}, [u.value ? (w(), v("img", {
				key: 0,
				ref_key: "imgEl",
				ref: ie,
				class: he(["media-backdrop-row__img", { "is-loaded": p.value }]),
				loading: "lazy",
				src: O(n)(c.value) || void 0,
				srcset: O(r)(l.value) || void 0,
				sizes: "calc(100vw - 40px)",
				alt: "",
				decoding: "async",
				onLoad: ae
			}, null, 42, Me)) : (w(), v("div", {
				key: 1,
				class: "media-backdrop-row__ambient",
				style: C(te.value)
			}, null, 4)), i[10] ||= y("div", { class: "media-backdrop-row__scrim" }, null, -1)], 10, je)) : _("", !0),
			y("div", Ne, [b(ee, {
				item: e.item,
				"can-match": e.canMatch,
				"poster-sizes": "200px",
				"hide-caption": "",
				role: "presentation",
				onPlay: i[0] ||= (t) => a("play", e.item),
				onWatchlist: i[1] ||= (t) => a("watchlist", e.item),
				onInfo: i[2] ||= (t) => a("info", e.item),
				onMatch: i[3] ||= (t) => a("match", e.item),
				onMarkWatched: i[4] ||= (t) => a("mark-watched", e.item),
				onRefresh: i[5] ||= (t) => a("refresh", e.item),
				onChoosePoster: i[6] ||= (t) => a("choose-poster", e.item),
				onRemove: i[7] ||= (t) => a("remove", e.item),
				onEditMetadata: i[8] ||= (t) => a("edit-metadata", e.item),
				onExploreData: i[9] ||= (t) => a("explore-data", e.item)
			}, null, 8, ["item", "can-match"])]),
			y("div", Pe, [
				y("h3", Fe, [O(o) ? (w(), g(O(j), {
					key: 0,
					to: s.value,
					custom: ""
				}, {
					default: A(({ navigate: t }) => [y("a", {
						href: s.value,
						class: "media-backdrop-row__link",
						onClick: t
					}, D(e.item.name), 9, Ie)]),
					_: 1
				}, 8, ["to"])) : (w(), v("a", {
					key: 1,
					href: s.value,
					class: "media-backdrop-row__link"
				}, D(e.item.name), 9, Le))]),
				y("div", R, [
					e.item.year ? (w(), v("span", z, D(e.item.year), 1)) : _("", !0),
					e.item.year && (e.item.rating || e.item.runtime) ? (w(), v("span", B)) : _("", !0),
					e.item.rating ? (w(), v("span", Re, D(e.item.rating), 1)) : _("", !0),
					e.item.rating && e.item.runtime ? (w(), v("span", ze)) : _("", !0),
					e.item.runtime ? (w(), v("span", Be, D(e.item.runtime) + "m", 1)) : _("", !0),
					(w(!0), v(m, null, E(se.value, (e) => (w(), v("span", {
						key: e,
						class: "media-backdrop-row__genre"
					}, D(e), 1))), 128))
				]),
				e.item.overview ? (w(), v("p", V, D(e.item.overview), 1)) : (w(), v("p", H, " No description yet. "))
			])
		], 12, Ae));
	}
}), [["__scopeId", "data-v-ba813cb2"]]), He = ["aria-label", "aria-rowindex"], Ue = {
	class: "media-table-row__cell media-table-row__cell--poster",
	role: "cell"
}, U = {
	class: "media-table-row__cell media-table-row__cell--title",
	role: "cell"
}, We = { class: "media-table-row__title" }, W = ["href", "onClick"], Ge = ["href"], Ke = {
	class: "media-table-row__cell media-table-row__cell--year numeric",
	role: "cell"
}, qe = {
	class: "media-table-row__cell media-table-row__cell--rating",
	role: "cell"
}, G = {
	key: 0,
	class: "media-table-row__cert"
}, Je = {
	class: "media-table-row__cell media-table-row__cell--runtime numeric",
	role: "cell"
}, Ye = {
	class: "media-table-row__cell media-table-row__cell--genres",
	role: "cell"
}, Xe = /*#__PURE__*/ u(/* @__PURE__ */ x({
	__name: "MediaTableRow",
	props: {
		item: {},
		index: { default: 0 },
		canMatch: {
			type: Boolean,
			default: !1
		}
	},
	emits: [
		"play",
		"watchlist",
		"info",
		"match",
		"mark-watched",
		"refresh",
		"choose-poster",
		"remove",
		"edit-metadata",
		"explore-data"
	],
	setup(e, { emit: t }) {
		let n = e, r = t, i = S(M, null), a = h(() => `/app/media/${n.item.id}`), o = h(() => Math.max(0, Math.trunc(n.index)) + 2), s = h(() => ({
			height: "180px",
			gridTemplateColumns: c
		})), l = h(() => n.item.genres?.slice(0, 3) ?? []);
		return (t, n) => (w(), v("div", {
			class: "media-table-row",
			role: "row",
			"aria-label": e.item.name,
			"aria-rowindex": o.value,
			style: C(s.value)
		}, [
			y("div", Ue, [b(ee, {
				item: e.item,
				"can-match": e.canMatch,
				"poster-sizes": "120px",
				"hide-caption": "",
				role: "presentation",
				onPlay: n[0] ||= (t) => r("play", e.item),
				onWatchlist: n[1] ||= (t) => r("watchlist", e.item),
				onInfo: n[2] ||= (t) => r("info", e.item),
				onMatch: n[3] ||= (t) => r("match", e.item),
				onMarkWatched: n[4] ||= (t) => r("mark-watched", e.item),
				onRefresh: n[5] ||= (t) => r("refresh", e.item),
				onChoosePoster: n[6] ||= (t) => r("choose-poster", e.item),
				onRemove: n[7] ||= (t) => r("remove", e.item),
				onEditMetadata: n[8] ||= (t) => r("edit-metadata", e.item),
				onExploreData: n[9] ||= (t) => r("explore-data", e.item)
			}, null, 8, ["item", "can-match"])]),
			y("div", U, [y("h3", We, [O(i) ? (w(), g(O(j), {
				key: 0,
				to: a.value,
				custom: ""
			}, {
				default: A(({ navigate: t }) => [y("a", {
					href: a.value,
					class: "media-table-row__link",
					onClick: t
				}, D(e.item.name), 9, W)]),
				_: 1
			}, 8, ["to"])) : (w(), v("a", {
				key: 1,
				href: a.value,
				class: "media-table-row__link"
			}, D(e.item.name), 9, Ge))])]),
			y("div", Ke, D(e.item.year ?? "—"), 1),
			y("div", qe, [e.item.rating ? (w(), v("span", G, D(e.item.rating), 1)) : (w(), v(m, { key: 1 }, [pe("—")], 64))]),
			y("div", Je, D(e.item.runtime ? `${e.item.runtime}m` : "—"), 1),
			y("div", Ye, [(w(!0), v(m, null, E(l.value, (e) => (w(), v("span", {
				key: e,
				class: "media-table-row__genre"
			}, D(e), 1))), 128)), l.value.length === 0 ? (w(), v(m, { key: 0 }, [pe("—")], 64)) : _("", !0)])
		], 12, He));
	}
}), [["__scopeId", "data-v-dcad01bb"]]), Ze = ["aria-label"], Qe = [
	"disabled",
	"aria-label",
	"onClick"
], $e = { class: "index-rail__label" }, K = {
	class: "index-rail__full",
	"aria-hidden": "true"
}, et = /*#__PURE__*/ u(/* @__PURE__ */ x({
	__name: "IndexRail",
	props: {
		buckets: {},
		cssPrefix: { default: "index-rail" },
		navLabel: { default: "Jump to a bucket" }
	},
	emits: ["jump"],
	setup(e, { emit: t }) {
		let n = t;
		return (t, r) => (w(), v("nav", {
			class: "index-rail",
			"aria-label": e.navLabel
		}, [(w(!0), v(m, null, E(e.buckets, (t) => (w(), v("button", {
			key: t.key,
			type: "button",
			class: he([`${e.cssPrefix}__btn`, { "is-empty": t.count === 0 }]),
			disabled: t.count === 0,
			"aria-label": t.ariaLabel ?? `Jump to ${t.label} (${t.count})`,
			onClick: (e) => n("jump", t.offset)
		}, [y("span", $e, D(t.label), 1), y("span", K, D(t.label), 1)], 10, Qe))), 128))], 8, Ze));
	}
}), [["__scopeId", "data-v-a3a44bb9"]]), q = /* @__PURE__ */ new Map();
function J(e) {
	for (let [t, n] of q) e - n.ts >= 3e5 && q.delete(t);
	for (; q.size >= 64;) {
		let e = null, t = Infinity;
		for (let [n, r] of q) r.ts < t && (t = r.ts, e = n);
		if (e === null) break;
		q.delete(e);
	}
}
function Y(e, t) {
	return JSON.stringify([
		e,
		t.libraryId ?? "",
		t.field,
		t.order ?? "",
		t.query ?? "",
		t.genres ?? [],
		t.ratings ?? [],
		t.actors ?? [],
		t.studios ?? [],
		t.yearMin ?? "",
		t.yearMax ?? "",
		t.match ?? "",
		+!!t.topLevel
	]);
}
function X(e) {
	return typeof e == "object" && !!e && "name" in e && e.name === "AbortError";
}
async function Z(e, t, n) {
	let r = new se({ baseUrl: e }), i = new URLSearchParams();
	i.set("field", t.field), t.order && i.set("order", t.order), t.libraryId && i.set("libraryId", t.libraryId), t.query && i.set("search", t.query), t.topLevel && i.set("topLevel", "1"), t.yearMin !== void 0 && i.set("yearFrom", String(t.yearMin)), t.yearMax !== void 0 && i.set("yearTo", String(t.yearMax)), t.match && i.set("match", t.match), t.genres?.forEach((e) => i.append("genres[]", e)), t.ratings?.forEach((e) => i.append("ratings[]", String(e))), t.actors?.forEach((e) => i.append("actors[]", e)), t.studios?.forEach((e) => i.append("companies[]", e));
	let a = await r.get(`/api/v1/media/index?${i.toString()}`, void 0, n);
	return {
		field: a.field ?? t.field,
		buckets: Array.isArray(a.buckets) ? a.buckets : [],
		total: typeof a.total == "number" ? a.total : 0
	};
}
async function tt(e, t, n) {
	let r = Y(e, t), i = q.get(r);
	if (i && Date.now() - i.ts < 3e5) return i.data;
	try {
		let i = await Z(e, t, n);
		return J(Date.now()), q.set(r, {
			data: i,
			ts: Date.now()
		}), i;
	} catch (e) {
		return n?.aborted || X(e) ? {
			field: t.field,
			buckets: [],
			total: 0,
			aborted: !0
		} : {
			field: t.field,
			buckets: [],
			total: 0,
			error: !0
		};
	}
}
// src/pages/LibraryPage.vue?vue&type=script&setup=true&lang.ts
var nt = { class: "library-page" }, rt = {
	key: 1,
	class: "library"
}, it = { class: "library-header" }, at = { class: "library-title" }, ot = { class: "library-count numeric" }, st = [
	"role",
	"aria-label",
	"aria-rowcount"
], ct = {
	key: 0,
	class: "library-table__head",
	role: "rowgroup"
}, lt = 1, ut = /*#__PURE__*/ u(/* @__PURE__ */ x({
	__name: "LibraryPage",
	setup(u) {
		let d = e(), x = ve(), S = ye(), C = t(), j = n(), M = r(), be = le(), N = ue(), { t: P } = fe(), xe = i(), F = a(), Se = h(() => F.viewMode === "list"), Ce = h(() => F.viewMode === "backdrop"), I = h(() => F.viewMode === "table"), L = h(() => I.value && C.items.length > 0), we = h(() => C.total > 0 ? C.total + 1 : -1), Te = { gridTemplateColumns: c }, Ee = o(180), De = o(300), Oe = o(180), Ae = h(() => Se.value || Ce.value || I.value ? lt : void 0), je = h(() => Se.value ? Ee : Ce.value ? De : I.value ? Oe : void 0), Me = T(null), Ne = T([]), Pe = null, Fe = h(() => Ne.value.some((e) => e.count > 0));
		async function Ie() {
			Pe?.abort();
			let e = new AbortController();
			Pe = e;
			let t = C.queryParams, n = await tt(d.value, {
				field: C.sort,
				order: t.order,
				libraryId: t.libraryId,
				query: t.search,
				topLevel: t.topLevel,
				yearMin: t.yearFrom,
				yearMax: t.yearTo,
				match: t.match,
				genres: t.genres,
				ratings: t.ratings?.map((e) => Number(e)),
				actors: t.actors,
				studios: t.companies
			}, e.signal);
			e.signal.aborted || (Ne.value = n.buckets);
		}
		function Le(e) {
			Me.value?.scrollToIndex(e);
		}
		let R = T(null), z = T(!1), B = T(!1), Re = T(null), { inspectorItem: ze, inspectorOpen: Be, openInspector: V } = oe();
		function H(e) {
			R.value = e, z.value = !0;
		}
		function He() {
			G();
		}
		function Ue(e) {
			C.items = C.items.map((t) => t.id === e.id ? e : t), N.success(P("library.posterUpdated", { name: e.name }));
		}
		let U = h(() => {
			let e = x.params.id;
			return Array.isArray(e) ? e[0] : e ?? "";
		}), We = h(() => j.byId(U.value)?.name ?? "Library");
		de(() => j.byId(U.value)?.name);
		let W = h(() => j.byId(U.value)?.type === "music");
		function Ge() {
			W.value && C.sort === "name" ? C.setSort("artist") : !W.value && C.sort === "artist" && C.setSort("name");
		}
		k(W, () => {
			if (!U.value || C.libraryId !== U.value) return;
			let e = C.sort;
			Ge(), C.sort !== e && (C.reset(), C.fetchMedia(d.value));
		});
		function Ke() {
			U.value && (C.clearFilters(), C.setLibraryId(U.value), C.setTopLevel(!0), qe(), Ge(), C.reset(), C.fetchMedia(d.value), Ie());
		}
		function qe() {
			let e = x.query.actors, t = Array.isArray(e) ? e.filter((e) => !!e) : e ? [e] : [];
			t.length && C.setActors(t);
			let n = x.query.genres, r = Array.isArray(n) ? n.filter((e) => !!e) : n ? [n] : [];
			r.length && C.setGenres(r);
			let i = x.query.companies, a = Array.isArray(i) ? i.filter((e) => !!e) : i ? [i] : [];
			a.length && C.setCompanies(a);
			let o = Array.isArray(x.query.match) ? x.query.match[0] : x.query.match;
			(o === "matched" || o === "unmatched") && C.setMatchStatus(o);
		}
		function G() {
			C.reset(), C.fetchMedia(d.value), Ie();
		}
		_e(() => {
			j.load(d.value), Ke();
		}), k(U, Ke), k(d, G), k(() => C.sort, () => {
			Ie();
		}), ge(() => {
			C.setLibraryId(void 0), C.setTopLevel(!1), C.clearFilters(), C.reset();
		});
		function Je() {
			G();
		}
		function Ye(e, t) {
			C.ensureRange(d.value, e, t);
		}
		function Ze(e, t) {
			S?.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		let Qe = null;
		function $e(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function K(e) {
			Qe?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			Qe = t;
			let n = () => t !== Qe;
			try {
				let r = new se({ baseUrl: d.value }), i = await ce(r, d.value, e, be.resumeMap, t?.signal);
				if (n()) return;
				if (!i) {
					N.info(P("library.nothingToPlay"));
					return;
				}
				Ze("player", i.id);
			} catch (e) {
				if (n() || $e(e)) return;
				N.info(P("library.nothingToPlay"));
			}
		}
		function q() {}
		function J(e) {
			S?.hasRoute("media") && Ze("media", e.id);
		}
		function Y(e) {
			xe.isWatched(e.id) ? N.success(P("library.markedWatched", { name: e.name })) : N.info(P("library.markedUnwatched", { name: e.name }));
		}
		function X(e) {
			R.value = e, z.value = !0;
		}
		function Z(e) {
			Re.value = e, B.value = !0;
		}
		let ut = null, Q = T(null);
		function $(e) {
			Q.value = e;
		}
		async function dt() {
			let e = Q.value;
			if (Q.value = null, !e) return;
			ut?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			ut = t;
			let n = () => t !== ut;
			try {
				if (await new se({ baseUrl: d.value }).deleteMediaItem(e.id), n()) return;
				C.items = C.items.filter((t) => t.id !== e.id), N.success(P("library.itemRemoved", { name: e.name }));
			} catch (t) {
				if (n() || $e(t)) return;
				N.error(P("library.itemRemoveFailed", { name: e.name }), { message: t instanceof Error ? t.message : P("library.unknownError") });
			}
		}
		return (e, t) => (w(), v("div", nt, [
			U.value ? (w(), v("section", rt, [
				y("div", it, [y("h1", at, D(We.value), 1), y("span", ot, D(O(P)("library.titlesCount", {
					count: O(C).total,
					total: O(C).total.toLocaleString()
				})), 1)]),
				b(f, {
					"show-artist-sort": W.value,
					onChange: Je
				}, null, 8, ["show-artist-sort"]),
				O(C).error ? (w(), g(te, {
					key: 0,
					icon: "alert",
					title: O(P)("library.loadTitlesError"),
					description: O(C).error
				}, {
					actions: A(() => [b(ne, {
						variant: "solid",
						size: "sm",
						"left-icon": "rewind",
						onClick: G
					}, {
						default: A(() => [...t[4] ||= [pe("Retry", -1)]]),
						_: 1
					})]),
					_: 1
				}, 8, ["title", "description"])) : (w(), v("div", {
					key: 1,
					class: "library-table",
					role: L.value ? "table" : void 0,
					"aria-label": L.value ? `${We.value} titles` : void 0,
					"aria-rowcount": L.value ? we.value : void 0
				}, [L.value ? (w(), v("div", ct, [y("div", {
					class: "library-table__head-row",
					role: "row",
					"aria-rowindex": "1",
					style: Te
				}, [(w(!0), v(m, null, E(O(s), (e, t) => (w(), v("span", {
					key: e.label,
					class: he(["library-table__head-cell", { "library-table__head-cell--hidden": t === 0 }]),
					role: "columnheader"
				}, D(e.label), 3))), 128))])])) : _("", !0), b(l, {
					ref_key: "gridRef",
					ref: Me,
					"data-view-mode": O(F).viewMode,
					"grid-role": L.value ? "rowgroup" : void 0,
					items: O(C).items,
					total: O(C).total,
					loading: O(C).loading && O(C).items.length === 0,
					"loading-more": O(C).loading && O(C).items.length > 0,
					"has-more": O(C).hasMore,
					"can-match": O(M).isAdmin,
					columns: Ae.value,
					"row-height": je.value,
					onNeedRange: Ye,
					onPlay: K,
					onWatchlist: q,
					onInfo: J,
					onMatch: H,
					onMarkWatched: Y,
					onRefresh: X,
					onEditMetadata: H,
					onExploreData: O(V),
					onChoosePoster: Z,
					onRemove: $
				}, {
					card: A(({ item: e, index: t }) => [Se.value ? (w(), g(ke, {
						key: 0,
						item: e,
						"can-match": O(M).isAdmin,
						onPlay: K,
						onWatchlist: q,
						onInfo: J,
						onMatch: H,
						onMarkWatched: Y,
						onRefresh: X,
						onChoosePoster: Z,
						onRemove: $,
						onEditMetadata: H,
						onExploreData: O(V)
					}, null, 8, [
						"item",
						"can-match",
						"onExploreData"
					])) : Ce.value ? (w(), g(Ve, {
						key: 1,
						item: e,
						"can-match": O(M).isAdmin,
						onPlay: K,
						onWatchlist: q,
						onInfo: J,
						onMatch: H,
						onMarkWatched: Y,
						onRefresh: X,
						onChoosePoster: Z,
						onRemove: $,
						onEditMetadata: H,
						onExploreData: O(V)
					}, null, 8, [
						"item",
						"can-match",
						"onExploreData"
					])) : I.value ? (w(), g(Xe, {
						key: 2,
						item: e,
						index: t,
						"can-match": O(M).isAdmin,
						onPlay: K,
						onWatchlist: q,
						onInfo: J,
						onMatch: H,
						onMarkWatched: Y,
						onRefresh: X,
						onChoosePoster: Z,
						onRemove: $,
						onEditMetadata: H,
						onExploreData: O(V)
					}, null, 8, [
						"item",
						"index",
						"can-match",
						"onExploreData"
					])) : (w(), g(ee, {
						key: 3,
						item: e,
						"can-match": O(M).isAdmin,
						onPlay: K,
						onWatchlist: q,
						onInfo: J,
						onMatch: H,
						onMarkWatched: Y,
						onRefresh: X,
						onChoosePoster: Z,
						onRemove: $,
						onEditMetadata: H,
						onExploreData: O(V)
					}, null, 8, [
						"item",
						"can-match",
						"onExploreData"
					]))]),
					_: 1
				}, 8, [
					"data-view-mode",
					"grid-role",
					"items",
					"total",
					"loading",
					"loading-more",
					"has-more",
					"can-match",
					"columns",
					"row-height",
					"onExploreData"
				])], 8, st)),
				Fe.value ? (w(), g(et, {
					key: 2,
					buckets: Ne.value,
					onJump: Le
				}, null, 8, ["buckets"])) : _("", !0)
			])) : (w(), g(te, {
				key: 0,
				icon: "alert",
				title: "Library not found",
				description: "No library was specified."
			})),
			O(M).isAdmin ? (w(), g(re, {
				key: 2,
				modelValue: z.value,
				"onUpdate:modelValue": t[0] ||= (e) => z.value = e,
				item: R.value,
				onApplied: He
			}, null, 8, ["modelValue", "item"])) : _("", !0),
			O(M).isAdmin ? (w(), g(p, {
				key: 3,
				modelValue: B.value,
				"onUpdate:modelValue": t[1] ||= (e) => B.value = e,
				item: Re.value,
				onApplied: Ue
			}, null, 8, ["modelValue", "item"])) : _("", !0),
			b(ie, {
				open: Q.value !== null,
				message: Q.value ? `Remove “${Q.value.name}” from the library? This cannot be undone.` : "",
				"confirm-label": "Remove",
				danger: "",
				"onUpdate:open": t[2] ||= (e) => {
					e || (Q.value = null);
				},
				onConfirm: dt
			}, null, 8, ["open", "message"]),
			O(M).isAdmin ? (w(), g(ae, {
				key: 4,
				modelValue: O(Be),
				"onUpdate:modelValue": t[3] ||= (e) => me(Be) ? Be.value = e : null,
				item: O(ze)
			}, null, 8, ["modelValue", "item"])) : _("", !0)
		]));
	}
}), [["__scopeId", "data-v-bd265ede"]]);
export { ut as default };

//# sourceMappingURL=LibraryPage-De5o9fXv.js.map