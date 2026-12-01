import { n as e } from "./useApiBase-DXTBY90j.js";
import { t } from "./useMediaStore-KC0_zSKG.js";
import { t as n } from "./useLibrariesStore-B2_UfPkw.js";
import { t as r } from "./useAuthStore-liZeaTnN.js";
import { n as i } from "./ThumbRating-lLbBkhUz.js";
import { a } from "./usePreferencesStore-DpCTZhsN.js";
import { i as o, n as s, r as c, t as l } from "./MediaGrid-08fbLtMm.js";
import { t as ee } from "./MediaCard-DWbzEfHK.js";
import { n as u } from "./Icon-55iG1rR7.js";
import { t as d } from "./useImageSrc-CSM61b-l.js";
import { t as f } from "./safeUrl-CQ7fJ9pi.js";
import { t as p } from "./FilterBar-Yp9gIDKB.js";
import { t as te } from "./EmptyState-DjfWh3kt.js";
import { t as ne } from "./Button-BQPTR6UK.js";
import { t as re } from "./MetadataMatchModal-DcuTAtHf.js";
import { t as m } from "./PosterPicker-BE169dXo.js";
import { t as ie } from "./ConfirmDialog-z9Azwrij.js";
import { n as ae, t as oe } from "./useItemInspector-BF3-qwuO.js";
import { t as se } from "./client-Uq9jxPhg.js";
import { r as ce } from "./useResolvePlayable-C1Fgbq2a.js";
import { a as le } from "./usePlayerStore-02-VMJgj.js";
import { t as ue } from "./useToastStore-C4gUSEOn.js";
import { i as de } from "./usePageTitle-j6j9gAmo.js";
import { n as fe } from "./useMessages-BPp5BAkV.js";
import { Fragment as h, computed as g, createBlock as _, createCommentVNode as v, createElementBlock as y, createElementVNode as b, createTextVNode as pe, createVNode as x, defineComponent as S, inject as C, isRef as me, normalizeClass as he, normalizeStyle as w, onBeforeUnmount as ge, onMounted as _e, openBlock as T, ref as E, renderList as D, toDisplayString as O, unref as k, watch as A, withCtx as j } from "vue";
import { RouterLink as M, routerKey as ve, useRoute as ye, useRouter as be } from "vue-router";
// src/components/MediaListRow.vue?vue&type=script&setup=true&lang.ts
var N = ["aria-label"], P = { class: "media-list-row__poster" }, xe = { class: "media-list-row__body" }, F = { class: "media-list-row__title" }, I = ["href", "onClick"], L = ["href"], R = { class: "media-list-row__meta" }, z = {
	key: 0,
	class: "numeric"
}, Se = {
	key: 1,
	class: "media-list-row__dot"
}, Ce = {
	key: 2,
	class: "media-list-row__cert"
}, we = {
	key: 3,
	class: "media-list-row__dot"
}, Te = {
	key: 4,
	class: "numeric"
}, Ee = {
	key: 0,
	class: "media-list-row__overview"
}, De = {
	key: 1,
	class: "media-list-row__overview media-list-row__overview--empty"
}, Oe = /*#__PURE__*/ u(/* @__PURE__ */ S({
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
		let n = e, r = t, i = C(ve, null), a = g(() => `/app/media/${n.item.id}`), o = g(() => ({
			height: "180px",
			gridTemplateColumns: "120px minmax(0, 1fr)"
		})), s = g(() => n.item.genres?.slice(0, 3) ?? []);
		return (t, n) => (T(), y("article", {
			class: "media-list-row",
			style: w(o.value),
			"aria-label": e.item.name
		}, [b("div", P, [x(ee, {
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
		}, null, 8, ["item", "can-match"])]), b("div", xe, [
			b("h3", F, [k(i) ? (T(), _(k(M), {
				key: 0,
				to: a.value,
				custom: ""
			}, {
				default: j(({ navigate: t }) => [b("a", {
					href: a.value,
					class: "media-list-row__link",
					onClick: t
				}, O(e.item.name), 9, I)]),
				_: 1
			}, 8, ["to"])) : (T(), y("a", {
				key: 1,
				href: a.value,
				class: "media-list-row__link"
			}, O(e.item.name), 9, L))]),
			b("div", R, [
				e.item.year ? (T(), y("span", z, O(e.item.year), 1)) : v("", !0),
				e.item.year && (e.item.rating || e.item.runtime) ? (T(), y("span", Se)) : v("", !0),
				e.item.rating ? (T(), y("span", Ce, O(e.item.rating), 1)) : v("", !0),
				e.item.rating && e.item.runtime ? (T(), y("span", we)) : v("", !0),
				e.item.runtime ? (T(), y("span", Te, O(e.item.runtime) + "m", 1)) : v("", !0),
				(T(!0), y(h, null, D(s.value, (e) => (T(), y("span", {
					key: e,
					class: "media-list-row__genre"
				}, O(e), 1))), 128))
			]),
			e.item.overview ? (T(), y("p", Ee, O(e.item.overview), 1)) : (T(), y("p", De, " No description yet. "))
		])], 12, N));
	}
}), [["__scopeId", "data-v-89a50aa9"]]), ke = ["aria-label"], Ae = ["data-wash"], je = ["src", "srcset"], Me = { class: "media-backdrop-row__poster" }, Ne = { class: "media-backdrop-row__body" }, Pe = { class: "media-backdrop-row__title" }, Fe = ["href", "onClick"], Ie = ["href"], B = { class: "media-backdrop-row__meta" }, Le = {
	key: 0,
	class: "numeric"
}, Re = {
	key: 1,
	class: "media-backdrop-row__dot"
}, ze = {
	key: 2,
	class: "media-backdrop-row__cert"
}, Be = {
	key: 3,
	class: "media-backdrop-row__dot"
}, V = {
	key: 4,
	class: "numeric"
}, H = {
	key: 0,
	class: "media-backdrop-row__overview"
}, Ve = {
	key: 1,
	class: "media-backdrop-row__overview media-backdrop-row__overview--empty"
}, He = /*#__PURE__*/ u(/* @__PURE__ */ S({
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
		let { imgSrc: n, imgSrcset: r } = d(), i = e, a = t, o = C(ve, null), s = g(() => `/app/media/${i.item.id}`), c = g(() => i.item.backdrop_url ?? null), l = g(() => i.item.backdrop_srcset ?? null), u = g(() => c.value !== null || l.value !== null), p = g(() => u.value ? null : i.item.poster_url ?? null), te = g(() => p.value ? { backgroundImage: `url("${f(n(p.value))}")` } : {}), ne = g(() => u.value || p.value !== null), re = g(() => u.value ? "backdrop" : p.value ? "ambient" : null), m = E(!1), ie = E(null);
		function ae() {
			m.value = !0;
		}
		_e(() => {
			ie.value?.complete && (m.value = !0);
		}), A([c, l], () => {
			m.value = !1;
		});
		let oe = g(() => ({
			height: "300px",
			"--backdrop-row-poster": "200px",
			"--backdrop-row-poster-narrow": "120px"
		})), se = g(() => i.item.genres?.slice(0, 3) ?? []);
		return (t, i) => (T(), y("article", {
			class: "media-backdrop-row",
			style: w(oe.value),
			"aria-label": e.item.name
		}, [
			ne.value ? (T(), y("div", {
				key: 0,
				class: he(["media-backdrop-row__wash", `media-backdrop-row__wash--${re.value}`]),
				"data-wash": re.value,
				"aria-hidden": "true"
			}, [u.value ? (T(), y("img", {
				key: 0,
				ref_key: "imgEl",
				ref: ie,
				class: he(["media-backdrop-row__img", { "is-loaded": m.value }]),
				loading: "lazy",
				src: k(n)(c.value) || void 0,
				srcset: k(r)(l.value) || void 0,
				sizes: "calc(100vw - 40px)",
				alt: "",
				decoding: "async",
				onLoad: ae
			}, null, 42, je)) : (T(), y("div", {
				key: 1,
				class: "media-backdrop-row__ambient",
				style: w(te.value)
			}, null, 4)), i[10] ||= b("div", { class: "media-backdrop-row__scrim" }, null, -1)], 10, Ae)) : v("", !0),
			b("div", Me, [x(ee, {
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
			b("div", Ne, [
				b("h3", Pe, [k(o) ? (T(), _(k(M), {
					key: 0,
					to: s.value,
					custom: ""
				}, {
					default: j(({ navigate: t }) => [b("a", {
						href: s.value,
						class: "media-backdrop-row__link",
						onClick: t
					}, O(e.item.name), 9, Fe)]),
					_: 1
				}, 8, ["to"])) : (T(), y("a", {
					key: 1,
					href: s.value,
					class: "media-backdrop-row__link"
				}, O(e.item.name), 9, Ie))]),
				b("div", B, [
					e.item.year ? (T(), y("span", Le, O(e.item.year), 1)) : v("", !0),
					e.item.year && (e.item.rating || e.item.runtime) ? (T(), y("span", Re)) : v("", !0),
					e.item.rating ? (T(), y("span", ze, O(e.item.rating), 1)) : v("", !0),
					e.item.rating && e.item.runtime ? (T(), y("span", Be)) : v("", !0),
					e.item.runtime ? (T(), y("span", V, O(e.item.runtime) + "m", 1)) : v("", !0),
					(T(!0), y(h, null, D(se.value, (e) => (T(), y("span", {
						key: e,
						class: "media-backdrop-row__genre"
					}, O(e), 1))), 128))
				]),
				e.item.overview ? (T(), y("p", H, O(e.item.overview), 1)) : (T(), y("p", Ve, " No description yet. "))
			])
		], 12, ke));
	}
}), [["__scopeId", "data-v-54e36cb9"]]), Ue = ["aria-label", "aria-rowindex"], U = {
	class: "media-table-row__cell media-table-row__cell--poster",
	role: "cell"
}, We = {
	class: "media-table-row__cell media-table-row__cell--title",
	role: "cell"
}, W = { class: "media-table-row__title" }, Ge = ["href", "onClick"], Ke = ["href"], qe = {
	class: "media-table-row__cell media-table-row__cell--year numeric",
	role: "cell"
}, G = {
	class: "media-table-row__cell media-table-row__cell--rating",
	role: "cell"
}, Je = {
	key: 0,
	class: "media-table-row__cert"
}, Ye = {
	class: "media-table-row__cell media-table-row__cell--runtime numeric",
	role: "cell"
}, Xe = {
	class: "media-table-row__cell media-table-row__cell--genres",
	role: "cell"
}, Ze = /*#__PURE__*/ u(/* @__PURE__ */ S({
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
		let n = e, r = t, i = C(ve, null), a = g(() => `/app/media/${n.item.id}`), o = g(() => Math.max(0, Math.trunc(n.index)) + 2), s = g(() => ({
			height: "180px",
			gridTemplateColumns: c
		})), l = g(() => n.item.genres?.slice(0, 3) ?? []);
		return (t, n) => (T(), y("div", {
			class: "media-table-row",
			role: "row",
			"aria-label": e.item.name,
			"aria-rowindex": o.value,
			style: w(s.value)
		}, [
			b("div", U, [x(ee, {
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
			b("div", We, [b("h3", W, [k(i) ? (T(), _(k(M), {
				key: 0,
				to: a.value,
				custom: ""
			}, {
				default: j(({ navigate: t }) => [b("a", {
					href: a.value,
					class: "media-table-row__link",
					onClick: t
				}, O(e.item.name), 9, Ge)]),
				_: 1
			}, 8, ["to"])) : (T(), y("a", {
				key: 1,
				href: a.value,
				class: "media-table-row__link"
			}, O(e.item.name), 9, Ke))])]),
			b("div", qe, O(e.item.year ?? "—"), 1),
			b("div", G, [e.item.rating ? (T(), y("span", Je, O(e.item.rating), 1)) : (T(), y(h, { key: 1 }, [pe("—")], 64))]),
			b("div", Ye, O(e.item.runtime ? `${e.item.runtime}m` : "—"), 1),
			b("div", Xe, [(T(!0), y(h, null, D(l.value, (e) => (T(), y("span", {
				key: e,
				class: "media-table-row__genre"
			}, O(e), 1))), 128)), l.value.length === 0 ? (T(), y(h, { key: 0 }, [pe("—")], 64)) : v("", !0)])
		], 12, Ue));
	}
}), [["__scopeId", "data-v-dcad01bb"]]), Qe = ["aria-label"], $e = [
	"disabled",
	"aria-label",
	"onClick"
], K = { class: "index-rail__label" }, q = {
	class: "index-rail__full",
	"aria-hidden": "true"
}, et = /*#__PURE__*/ u(/* @__PURE__ */ S({
	__name: "IndexRail",
	props: {
		buckets: {},
		cssPrefix: { default: "index-rail" },
		navLabel: { default: "Jump to a bucket" }
	},
	emits: ["jump"],
	setup(e, { emit: t }) {
		let n = t;
		return (t, r) => (T(), y("nav", {
			class: "index-rail",
			"aria-label": e.navLabel
		}, [(T(!0), y(h, null, D(e.buckets, (t) => (T(), y("button", {
			key: t.key,
			type: "button",
			class: he([`${e.cssPrefix}__btn`, { "is-empty": t.count === 0 }]),
			disabled: t.count === 0,
			"aria-label": t.ariaLabel ?? `Jump to ${t.label} (${t.count})`,
			onClick: (e) => n("jump", t.offset)
		}, [b("span", K, O(t.label), 1), b("span", q, O(t.label), 1)], 10, $e))), 128))], 8, Qe));
	}
}), [["__scopeId", "data-v-a3a44bb9"]]), J = /* @__PURE__ */ new Map();
function Y(e) {
	for (let [t, n] of J) e - n.ts >= 3e5 && J.delete(t);
	for (; J.size >= 64;) {
		let e = null, t = Infinity;
		for (let [n, r] of J) r.ts < t && (t = r.ts, e = n);
		if (e === null) break;
		J.delete(e);
	}
}
function X(e, t) {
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
function Z(e) {
	return typeof e == "object" && !!e && "name" in e && e.name === "AbortError";
}
async function tt(e, t, n) {
	let r = new se({ baseUrl: e }), i = new URLSearchParams();
	i.set("field", t.field), t.order && i.set("order", t.order), t.libraryId && i.set("libraryId", t.libraryId), t.query && i.set("search", t.query), t.topLevel && i.set("topLevel", "1"), t.yearMin !== void 0 && i.set("yearFrom", String(t.yearMin)), t.yearMax !== void 0 && i.set("yearTo", String(t.yearMax)), t.match && i.set("match", t.match), t.genres?.forEach((e) => i.append("genres[]", e)), t.ratings?.forEach((e) => i.append("ratings[]", String(e))), t.actors?.forEach((e) => i.append("actors[]", e)), t.studios?.forEach((e) => i.append("companies[]", e));
	let a = await r.get(`/api/v1/media/index?${i.toString()}`, void 0, n);
	return {
		field: a.field ?? t.field,
		buckets: Array.isArray(a.buckets) ? a.buckets : [],
		total: typeof a.total == "number" ? a.total : 0
	};
}
async function nt(e, t, n) {
	let r = X(e, t), i = J.get(r);
	if (i && Date.now() - i.ts < 3e5) return i.data;
	try {
		let i = await tt(e, t, n);
		return Y(Date.now()), J.set(r, {
			data: i,
			ts: Date.now()
		}), i;
	} catch (e) {
		return n?.aborted || Z(e) ? {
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
var rt = { class: "library-page" }, it = {
	key: 1,
	class: "library"
}, at = { class: "library-header" }, ot = { class: "library-title" }, st = { class: "library-count numeric" }, ct = [
	"role",
	"aria-label",
	"aria-rowcount"
], lt = {
	key: 0,
	class: "library-table__head",
	role: "rowgroup"
}, ut = 1, Q = /*#__PURE__*/ u(/* @__PURE__ */ S({
	__name: "LibraryPage",
	setup(u) {
		let d = e(), f = ye(), S = be(), C = t(), w = n(), M = r(), ve = le(), N = ue(), { t: P } = fe(), xe = i(), F = a(), I = g(() => F.viewMode === "list"), L = g(() => F.viewMode === "backdrop"), R = g(() => F.viewMode === "table"), z = g(() => R.value && C.items.length > 0), Se = g(() => C.total > 0 ? C.total + 1 : -1), Ce = { gridTemplateColumns: c }, we = o(180), Te = o(300), Ee = o(180), De = g(() => I.value || L.value || R.value ? ut : void 0), ke = g(() => I.value ? we : L.value ? Te : R.value ? Ee : void 0), Ae = E(null), je = E([]), Me = null, Ne = g(() => je.value.some((e) => e.count > 0));
		async function Pe() {
			Me?.abort();
			let e = new AbortController();
			Me = e;
			let t = C.queryParams, n = await nt(d.value, {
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
			e.signal.aborted || (je.value = n.buckets);
		}
		function Fe(e) {
			Ae.value?.scrollToIndex(e);
		}
		let Ie = E(null), B = E(!1), Le = E(!1), Re = E(null), { inspectorItem: ze, inspectorOpen: Be, openInspector: V } = oe();
		function H(e) {
			Ie.value = e, B.value = !0;
		}
		function Ve() {
			G();
		}
		function Ue(e) {
			C.items = C.items.map((t) => t.id === e.id ? e : t), N.success(P("library.posterUpdated", { name: e.name }));
		}
		let U = g(() => {
			let e = f.params.id;
			return Array.isArray(e) ? e[0] : e ?? "";
		}), We = g(() => w.byId(U.value)?.name ?? "Library");
		de(() => w.byId(U.value)?.name);
		let W = g(() => w.byId(U.value)?.type === "music");
		function Ge() {
			W.value && C.sort === "name" ? C.setSort("artist") : !W.value && C.sort === "artist" && C.setSort("name");
		}
		A(W, () => {
			if (!U.value || C.libraryId !== U.value) return;
			let e = C.sort;
			Ge(), C.sort !== e && (C.reset(), C.fetchMedia(d.value));
		});
		function Ke() {
			U.value && (C.clearFilters(), C.setLibraryId(U.value), C.setTopLevel(!0), qe(), Ge(), C.reset(), C.fetchMedia(d.value), Pe());
		}
		function qe() {
			let e = f.query.actors, t = Array.isArray(e) ? e.filter((e) => !!e) : e ? [e] : [];
			t.length && C.setActors(t);
			let n = f.query.genres, r = Array.isArray(n) ? n.filter((e) => !!e) : n ? [n] : [];
			r.length && C.setGenres(r);
			let i = f.query.companies, a = Array.isArray(i) ? i.filter((e) => !!e) : i ? [i] : [];
			a.length && C.setCompanies(a);
			let o = Array.isArray(f.query.match) ? f.query.match[0] : f.query.match;
			(o === "matched" || o === "unmatched") && C.setMatchStatus(o);
		}
		function G() {
			C.reset(), C.fetchMedia(d.value), Pe();
		}
		_e(() => {
			w.load(d.value), Ke();
		}), A(U, Ke), A(d, G), A(() => C.sort, () => {
			Pe();
		}), ge(() => {
			C.setLibraryId(void 0), C.setTopLevel(!1), C.clearFilters(), C.reset();
		});
		function Je() {
			G();
		}
		function Ye(e, t) {
			C.ensureRange(d.value, e, t);
		}
		function Xe(e, t) {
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
				let r = new se({ baseUrl: d.value }), i = await ce(r, d.value, e, ve.resumeMap, t?.signal);
				if (n()) return;
				if (!i) {
					N.info(P("library.nothingToPlay"));
					return;
				}
				Xe("player", i.id);
			} catch (e) {
				if (n() || $e(e)) return;
				N.info(P("library.nothingToPlay"));
			}
		}
		function q() {}
		function J(e) {
			S?.hasRoute("media") && Xe("media", e.id);
		}
		function Y(e) {
			xe.isWatched(e.id) ? N.success(P("library.markedWatched", { name: e.name })) : N.info(P("library.markedUnwatched", { name: e.name }));
		}
		function X(e) {
			Ie.value = e, B.value = !0;
		}
		function Z(e) {
			Re.value = e, Le.value = !0;
		}
		let tt = null, Q = E(null);
		function $(e) {
			Q.value = e;
		}
		async function dt() {
			let e = Q.value;
			if (Q.value = null, !e) return;
			tt?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			tt = t;
			let n = () => t !== tt;
			try {
				if (await new se({ baseUrl: d.value }).deleteMediaItem(e.id), n()) return;
				C.items = C.items.filter((t) => t.id !== e.id), N.success(P("library.itemRemoved", { name: e.name }));
			} catch (t) {
				if (n() || $e(t)) return;
				N.error(P("library.itemRemoveFailed", { name: e.name }), { message: t instanceof Error ? t.message : P("library.unknownError") });
			}
		}
		return (e, t) => (T(), y("div", rt, [
			U.value ? (T(), y("section", it, [
				b("div", at, [b("h1", ot, O(We.value), 1), b("span", st, O(k(P)("library.titlesCount", {
					count: k(C).total,
					total: k(C).total.toLocaleString()
				})), 1)]),
				x(p, {
					"show-artist-sort": W.value,
					onChange: Je
				}, null, 8, ["show-artist-sort"]),
				k(C).error ? (T(), _(te, {
					key: 0,
					icon: "alert",
					title: k(P)("library.loadTitlesError"),
					description: k(C).error
				}, {
					actions: j(() => [x(ne, {
						variant: "solid",
						size: "sm",
						"left-icon": "rewind",
						onClick: G
					}, {
						default: j(() => [...t[4] ||= [pe("Retry", -1)]]),
						_: 1
					})]),
					_: 1
				}, 8, ["title", "description"])) : (T(), y("div", {
					key: 1,
					class: "library-table",
					role: z.value ? "table" : void 0,
					"aria-label": z.value ? `${We.value} titles` : void 0,
					"aria-rowcount": z.value ? Se.value : void 0
				}, [z.value ? (T(), y("div", lt, [b("div", {
					class: "library-table__head-row",
					role: "row",
					"aria-rowindex": "1",
					style: Ce
				}, [(T(!0), y(h, null, D(k(s), (e, t) => (T(), y("span", {
					key: e.label,
					class: he(["library-table__head-cell", { "library-table__head-cell--hidden": t === 0 }]),
					role: "columnheader"
				}, O(e.label), 3))), 128))])])) : v("", !0), x(l, {
					ref_key: "gridRef",
					ref: Ae,
					"data-view-mode": k(F).viewMode,
					"grid-role": z.value ? "rowgroup" : void 0,
					items: k(C).items,
					total: k(C).total,
					loading: k(C).loading && k(C).items.length === 0,
					"loading-more": k(C).loading && k(C).items.length > 0,
					"has-more": k(C).hasMore,
					"can-match": k(M).isAdmin,
					columns: De.value,
					"row-height": ke.value,
					onNeedRange: Ye,
					onPlay: K,
					onWatchlist: q,
					onInfo: J,
					onMatch: H,
					onMarkWatched: Y,
					onRefresh: X,
					onEditMetadata: H,
					onExploreData: k(V),
					onChoosePoster: Z,
					onRemove: $
				}, {
					card: j(({ item: e, index: t }) => [I.value ? (T(), _(Oe, {
						key: 0,
						item: e,
						"can-match": k(M).isAdmin,
						onPlay: K,
						onWatchlist: q,
						onInfo: J,
						onMatch: H,
						onMarkWatched: Y,
						onRefresh: X,
						onChoosePoster: Z,
						onRemove: $,
						onEditMetadata: H,
						onExploreData: k(V)
					}, null, 8, [
						"item",
						"can-match",
						"onExploreData"
					])) : L.value ? (T(), _(He, {
						key: 1,
						item: e,
						"can-match": k(M).isAdmin,
						onPlay: K,
						onWatchlist: q,
						onInfo: J,
						onMatch: H,
						onMarkWatched: Y,
						onRefresh: X,
						onChoosePoster: Z,
						onRemove: $,
						onEditMetadata: H,
						onExploreData: k(V)
					}, null, 8, [
						"item",
						"can-match",
						"onExploreData"
					])) : R.value ? (T(), _(Ze, {
						key: 2,
						item: e,
						index: t,
						"can-match": k(M).isAdmin,
						onPlay: K,
						onWatchlist: q,
						onInfo: J,
						onMatch: H,
						onMarkWatched: Y,
						onRefresh: X,
						onChoosePoster: Z,
						onRemove: $,
						onEditMetadata: H,
						onExploreData: k(V)
					}, null, 8, [
						"item",
						"index",
						"can-match",
						"onExploreData"
					])) : (T(), _(ee, {
						key: 3,
						item: e,
						"can-match": k(M).isAdmin,
						onPlay: K,
						onWatchlist: q,
						onInfo: J,
						onMatch: H,
						onMarkWatched: Y,
						onRefresh: X,
						onChoosePoster: Z,
						onRemove: $,
						onEditMetadata: H,
						onExploreData: k(V)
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
				])], 8, ct)),
				Ne.value ? (T(), _(et, {
					key: 2,
					buckets: je.value,
					onJump: Fe
				}, null, 8, ["buckets"])) : v("", !0)
			])) : (T(), _(te, {
				key: 0,
				icon: "alert",
				title: "Library not found",
				description: "No library was specified."
			})),
			k(M).isAdmin ? (T(), _(re, {
				key: 2,
				modelValue: B.value,
				"onUpdate:modelValue": t[0] ||= (e) => B.value = e,
				item: Ie.value,
				onApplied: Ve
			}, null, 8, ["modelValue", "item"])) : v("", !0),
			k(M).isAdmin ? (T(), _(m, {
				key: 3,
				modelValue: Le.value,
				"onUpdate:modelValue": t[1] ||= (e) => Le.value = e,
				item: Re.value,
				onApplied: Ue
			}, null, 8, ["modelValue", "item"])) : v("", !0),
			x(ie, {
				open: Q.value !== null,
				message: Q.value ? `Remove “${Q.value.name}” from the library? This cannot be undone.` : "",
				"confirm-label": "Remove",
				danger: "",
				"onUpdate:open": t[2] ||= (e) => {
					e || (Q.value = null);
				},
				onConfirm: dt
			}, null, 8, ["open", "message"]),
			k(M).isAdmin ? (T(), _(ae, {
				key: 4,
				modelValue: k(Be),
				"onUpdate:modelValue": t[3] ||= (e) => me(Be) ? Be.value = e : null,
				item: k(ze)
			}, null, 8, ["modelValue", "item"])) : v("", !0)
		]));
	}
}), [["__scopeId", "data-v-bd265ede"]]);
export { Q as default };

//# sourceMappingURL=LibraryPage-B0P3siae.js.map