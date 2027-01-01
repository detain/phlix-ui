import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, isRef as u, normalizeClass as d, normalizeStyle as f, onBeforeUnmount as p, onMounted as m, openBlock as h, ref as g, renderList as _, toDisplayString as v, unref as y, watch as b, withCtx as x, withModifiers as S } from "vue";
import { RouterLink as C, routerKey as w, useRoute as T, useRouter as ee } from "vue-router";
import { n as te } from "./useApiBase-BXD5Hbq6.js";
import { t as ne } from "./useMediaStore-QFiGcfAT.js";
import { t as re } from "./useLibrariesStore-7LljuX2j.js";
import { r as E } from "./useAuthStore-DUwt_yAM.js";
import { t as D } from "./useUserItemDataStore-3IwOyXNv.js";
import { a as ie } from "./usePreferencesStore-D5Y4DAKX.js";
import { r as ae } from "./useProfileStore-Dwkah2Ts.js";
import { t as oe } from "./MediaGrid-BRUVjNCb.js";
import { r as O, t as se } from "./MediaCard-gg2doZvX.js";
import { a as k, n as ce, t as le } from "./virtual-grid-C-3fQQ5Q.js";
import { t as A } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
import { t as j } from "./useImageSrc-CaP_4WBe.js";
import { t as M } from "./safeUrl-BwQkGg02.js";
import { t as ue } from "./FilterBar-COYCDvTm.js";
import { t as de } from "./EmptyState-C0b6xKuh.js";
import { t as et } from "./Button-CvISsL1K.js";
import { t as tt } from "./MetadataMatchModal-DZQu617f.js";
import { t as nt } from "./PosterPicker-NrVPLY10.js";
import { t as rt } from "./ConfirmDialog-CM12GFBR.js";
import { n as it, t as at } from "./useItemInspector-zW2CTylQ.js";
import { t as ot } from "./client-BWZ05dEV.js";
import { r as st } from "./useResolvePlayable-ICjLcyyf.js";
import { t as ct } from "./usePlaySupersedator-CNi4hqDf.js";
import { r as lt } from "./wireErrors-XXRZpLT4.js";
import { o as ut } from "./usePlayerStore-DLniyEh1.js";
import { t as dt } from "./useToastStore-C-q9iRWV.js";
import { i as en } from "./usePageTitle-B0s_b3Ed.js";
import { n as tn } from "./useMessages-js6mzIvO.js";
import { n as nn, r as rn, t as an } from "./BulkActionBar-DeNiUOub.js";
// src/components/MediaListRow.vue?vue&type=script&setup=true&lang.ts
var on = ["aria-label"], N = { class: "media-list-row__poster" }, P = { class: "media-list-row__body" }, sn = { class: "media-list-row__title" }, F = ["href", "onClick"], I = ["href"], cn = { class: "media-list-row__meta" }, ln = {
	key: 0,
	class: "numeric"
}, L = {
	key: 1,
	class: "media-list-row__dot"
}, R = {
	key: 2,
	class: "media-list-row__cert"
}, z = {
	key: 3,
	class: "media-list-row__dot"
}, un = {
	key: 4,
	class: "numeric"
}, B = {
	key: 0,
	class: "media-list-row__overview"
}, V = {
	key: 1,
	class: "media-list-row__overview media-list-row__overview--empty"
}, dn = /*#__PURE__*/ A(/* @__PURE__ */ c({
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
	setup(o, { emit: c }) {
		let u = o, d = c, p = l(w, null), m = t(() => `/app/media/${u.item.id}`), g = t(() => ({
			height: "180px",
			gridTemplateColumns: "120px minmax(0, 1fr)"
		})), b = t(() => u.item.genres?.slice(0, 3) ?? []);
		return (t, c) => (h(), i("article", {
			class: "media-list-row",
			style: f(g.value),
			"aria-label": o.item.name
		}, [a("div", N, [s(se, {
			item: o.item,
			"can-match": o.canMatch,
			"hide-caption": "",
			onPlay: c[0] ||= (e) => d("play", o.item),
			onWatchlist: c[1] ||= (e) => d("watchlist", o.item),
			onInfo: c[2] ||= (e) => d("info", o.item),
			onMatch: c[3] ||= (e) => d("match", o.item),
			onMarkWatched: c[4] ||= (e) => d("mark-watched", o.item),
			onRefresh: c[5] ||= (e) => d("refresh", o.item),
			onChoosePoster: c[6] ||= (e) => d("choose-poster", o.item),
			onRemove: c[7] ||= (e) => d("remove", o.item),
			onEditMetadata: c[8] ||= (e) => d("edit-metadata", o.item),
			onExploreData: c[9] ||= (e) => d("explore-data", o.item)
		}, null, 8, ["item", "can-match"])]), a("div", P, [
			a("h3", sn, [y(p) ? (h(), n(y(C), {
				key: 0,
				to: m.value,
				custom: ""
			}, {
				default: x(({ navigate: e }) => [a("a", {
					href: m.value,
					class: "media-list-row__link",
					onClick: e
				}, v(o.item.name), 9, F)]),
				_: 1
			}, 8, ["to"])) : (h(), i("a", {
				key: 1,
				href: m.value,
				class: "media-list-row__link"
			}, v(o.item.name), 9, I))]),
			a("div", cn, [
				o.item.year ? (h(), i("span", ln, v(o.item.year), 1)) : r("", !0),
				o.item.year && (o.item.rating || o.item.runtime) ? (h(), i("span", L)) : r("", !0),
				o.item.rating ? (h(), i("span", R, v(o.item.rating), 1)) : r("", !0),
				o.item.rating && o.item.runtime ? (h(), i("span", z)) : r("", !0),
				o.item.runtime ? (h(), i("span", un, v(o.item.runtime) + "m", 1)) : r("", !0),
				(h(!0), i(e, null, _(b.value, (e) => (h(), i("span", {
					key: e,
					class: "media-list-row__genre"
				}, v(e), 1))), 128))
			]),
			o.item.overview ? (h(), i("p", B, v(o.item.overview), 1)) : (h(), i("p", V, " No description yet. "))
		])], 12, on));
	}
}), [["__scopeId", "data-v-4bb90f01"]]), er = ["aria-label"], tr = ["data-wash"], nr = ["src", "srcset"], rr = { class: "media-backdrop-row__poster" }, ir = { class: "media-backdrop-row__body" }, ar = { class: "media-backdrop-row__title" }, H = ["href", "onClick"], U = ["href"], or = { class: "media-backdrop-row__meta" }, sr = {
	key: 0,
	class: "numeric"
}, cr = {
	key: 1,
	class: "media-backdrop-row__dot"
}, lr = {
	key: 2,
	class: "media-backdrop-row__cert"
}, ur = {
	key: 3,
	class: "media-backdrop-row__dot"
}, dr = {
	key: 4,
	class: "numeric"
}, ei = {
	key: 0,
	class: "media-backdrop-row__overview"
}, ti = {
	key: 1,
	class: "media-backdrop-row__overview media-backdrop-row__overview--empty"
}, ni = /*#__PURE__*/ A(/* @__PURE__ */ c({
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
	setup(o, { emit: c }) {
		let { imgSrc: u, imgSrcset: p } = j(), S = o, T = c, ee = l(w, null), te = t(() => `/app/media/${S.item.id}`), ne = t(() => S.item.backdrop_url ?? null), re = t(() => S.item.backdrop_srcset ?? null), E = t(() => ne.value !== null || re.value !== null), D = t(() => E.value ? null : S.item.poster_url ?? null), ie = t(() => D.value ? { backgroundImage: `url("${M(u(D.value))}")` } : {}), ae = t(() => E.value || D.value !== null), oe = t(() => E.value ? "backdrop" : D.value ? "ambient" : null), O = g(!1), k = g(null);
		function ce() {
			O.value = !0;
		}
		m(() => {
			k.value?.complete && (O.value = !0);
		}), b([ne, re], () => {
			O.value = !1;
		});
		let le = t(() => ({
			height: "300px",
			"--backdrop-row-poster": "200px",
			"--backdrop-row-poster-narrow": "120px"
		})), A = t(() => S.item.genres?.slice(0, 3) ?? []);
		return (t, c) => (h(), i("article", {
			class: "media-backdrop-row",
			style: f(le.value),
			"aria-label": o.item.name
		}, [
			ae.value ? (h(), i("div", {
				key: 0,
				class: d(["media-backdrop-row__wash", `media-backdrop-row__wash--${oe.value}`]),
				"data-wash": oe.value,
				"aria-hidden": "true"
			}, [E.value ? (h(), i("img", {
				key: 0,
				ref_key: "imgEl",
				ref: k,
				class: d(["media-backdrop-row__img", { "is-loaded": O.value }]),
				loading: "lazy",
				src: y(u)(ne.value) || void 0,
				srcset: y(p)(re.value) || void 0,
				sizes: "calc(100vw - 40px)",
				alt: "",
				decoding: "async",
				onLoad: ce
			}, null, 42, nr)) : (h(), i("div", {
				key: 1,
				class: "media-backdrop-row__ambient",
				style: f(ie.value)
			}, null, 4)), c[10] ||= a("div", { class: "media-backdrop-row__scrim" }, null, -1)], 10, tr)) : r("", !0),
			a("div", rr, [s(se, {
				item: o.item,
				"can-match": o.canMatch,
				"poster-sizes": "200px",
				"hide-caption": "",
				role: "presentation",
				onPlay: c[0] ||= (e) => T("play", o.item),
				onWatchlist: c[1] ||= (e) => T("watchlist", o.item),
				onInfo: c[2] ||= (e) => T("info", o.item),
				onMatch: c[3] ||= (e) => T("match", o.item),
				onMarkWatched: c[4] ||= (e) => T("mark-watched", o.item),
				onRefresh: c[5] ||= (e) => T("refresh", o.item),
				onChoosePoster: c[6] ||= (e) => T("choose-poster", o.item),
				onRemove: c[7] ||= (e) => T("remove", o.item),
				onEditMetadata: c[8] ||= (e) => T("edit-metadata", o.item),
				onExploreData: c[9] ||= (e) => T("explore-data", o.item)
			}, null, 8, ["item", "can-match"])]),
			a("div", ir, [
				a("h3", ar, [y(ee) ? (h(), n(y(C), {
					key: 0,
					to: te.value,
					custom: ""
				}, {
					default: x(({ navigate: e }) => [a("a", {
						href: te.value,
						class: "media-backdrop-row__link",
						onClick: e
					}, v(o.item.name), 9, H)]),
					_: 1
				}, 8, ["to"])) : (h(), i("a", {
					key: 1,
					href: te.value,
					class: "media-backdrop-row__link"
				}, v(o.item.name), 9, U))]),
				a("div", or, [
					o.item.year ? (h(), i("span", sr, v(o.item.year), 1)) : r("", !0),
					o.item.year && (o.item.rating || o.item.runtime) ? (h(), i("span", cr)) : r("", !0),
					o.item.rating ? (h(), i("span", lr, v(o.item.rating), 1)) : r("", !0),
					o.item.rating && o.item.runtime ? (h(), i("span", ur)) : r("", !0),
					o.item.runtime ? (h(), i("span", dr, v(o.item.runtime) + "m", 1)) : r("", !0),
					(h(!0), i(e, null, _(A.value, (e) => (h(), i("span", {
						key: e,
						class: "media-backdrop-row__genre"
					}, v(e), 1))), 128))
				]),
				o.item.overview ? (h(), i("p", ei, v(o.item.overview), 1)) : (h(), i("p", ti, " No description yet. "))
			])
		], 12, er));
	}
}), [["__scopeId", "data-v-c9cd8772"]]), ri = ["aria-label", "aria-rowindex"], ii = {
	class: "media-table-row__cell media-table-row__cell--poster",
	role: "cell"
}, ai = {
	class: "media-table-row__cell media-table-row__cell--title",
	role: "cell"
}, oi = { class: "media-table-row__title" }, si = ["href", "onClick"], ci = ["href"], W = {
	class: "media-table-row__cell media-table-row__cell--year numeric",
	role: "cell"
}, li = {
	class: "media-table-row__cell media-table-row__cell--rating",
	role: "cell"
}, ui = {
	key: 0,
	class: "media-table-row__cert"
}, di = {
	class: "media-table-row__cell media-table-row__cell--runtime numeric",
	role: "cell"
}, ea = {
	class: "media-table-row__cell media-table-row__cell--genres",
	role: "cell"
}, ta = /*#__PURE__*/ A(/* @__PURE__ */ c({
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
	setup(c, { emit: u }) {
		let d = c, p = u, m = l(w, null), g = t(() => `/app/media/${d.item.id}`), b = t(() => Math.max(0, Math.trunc(d.index)) + 2), S = t(() => ({
			height: "180px",
			gridTemplateColumns: ce
		})), T = t(() => d.item.genres?.slice(0, 3) ?? []);
		return (t, l) => (h(), i("div", {
			class: "media-table-row",
			role: "row",
			"aria-label": c.item.name,
			"aria-rowindex": b.value,
			style: f(S.value)
		}, [
			a("div", ii, [s(se, {
				item: c.item,
				"can-match": c.canMatch,
				"poster-sizes": "120px",
				"hide-caption": "",
				role: "presentation",
				onPlay: l[0] ||= (e) => p("play", c.item),
				onWatchlist: l[1] ||= (e) => p("watchlist", c.item),
				onInfo: l[2] ||= (e) => p("info", c.item),
				onMatch: l[3] ||= (e) => p("match", c.item),
				onMarkWatched: l[4] ||= (e) => p("mark-watched", c.item),
				onRefresh: l[5] ||= (e) => p("refresh", c.item),
				onChoosePoster: l[6] ||= (e) => p("choose-poster", c.item),
				onRemove: l[7] ||= (e) => p("remove", c.item),
				onEditMetadata: l[8] ||= (e) => p("edit-metadata", c.item),
				onExploreData: l[9] ||= (e) => p("explore-data", c.item)
			}, null, 8, ["item", "can-match"])]),
			a("div", ai, [a("h3", oi, [y(m) ? (h(), n(y(C), {
				key: 0,
				to: g.value,
				custom: ""
			}, {
				default: x(({ navigate: e }) => [a("a", {
					href: g.value,
					class: "media-table-row__link",
					onClick: e
				}, v(c.item.name), 9, si)]),
				_: 1
			}, 8, ["to"])) : (h(), i("a", {
				key: 1,
				href: g.value,
				class: "media-table-row__link"
			}, v(c.item.name), 9, ci))])]),
			a("div", W, v(c.item.year ?? "—"), 1),
			a("div", li, [c.item.rating ? (h(), i("span", ui, v(c.item.rating), 1)) : (h(), i(e, { key: 1 }, [o("—")], 64))]),
			a("div", di, v(c.item.runtime ? `${c.item.runtime}m` : "—"), 1),
			a("div", ea, [(h(!0), i(e, null, _(T.value, (e) => (h(), i("span", {
				key: e,
				class: "media-table-row__genre"
			}, v(e), 1))), 128)), T.value.length === 0 ? (h(), i(e, { key: 0 }, [o("—")], 64)) : r("", !0)])
		], 12, ri));
	}
}), [["__scopeId", "data-v-f3dbfae9"]]), G = ["aria-label"], K = [
	"disabled",
	"aria-label",
	"onClick"
], na = { class: "index-rail__label" }, ra = {
	class: "index-rail__full",
	"aria-hidden": "true"
}, ia = /*#__PURE__*/ A(/* @__PURE__ */ c({
	__name: "IndexRail",
	props: {
		buckets: {},
		cssPrefix: { default: "index-rail" },
		navLabel: { default: "Jump to a bucket" }
	},
	emits: ["jump"],
	setup(t, { emit: n }) {
		let r = n;
		return (n, o) => (h(), i("nav", {
			class: "index-rail",
			"aria-label": t.navLabel
		}, [(h(!0), i(e, null, _(t.buckets, (e) => (h(), i("button", {
			key: e.key,
			type: "button",
			class: d([`${t.cssPrefix}__btn`, { "is-empty": e.count === 0 }]),
			disabled: e.count === 0,
			"aria-label": e.ariaLabel ?? `Jump to ${e.label} (${e.count})`,
			onClick: (t) => r("jump", e.offset)
		}, [a("span", na, v(e.label), 1), a("span", ra, v(e.label), 1)], 10, K))), 128))], 8, G));
	}
}), [["__scopeId", "data-v-0128a376"]]), q = /* @__PURE__ */ new Map();
function aa(e) {
	for (let [t, n] of q) e - n.ts >= 3e5 && q.delete(t);
	for (; q.size >= 64;) {
		let e = null, t = 1e400;
		for (let [n, r] of q) r.ts < t && (t = r.ts, e = n);
		if (e === null) break;
		q.delete(e);
	}
}
function J(e, t) {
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
function oa(e) {
	return typeof e == "object" && !!e && "name" in e && e.name === "AbortError";
}
async function sa(e, t, n) {
	let r = new ot({ baseUrl: e }), i = new URLSearchParams();
	i.set("field", t.field), t.order && i.set("order", t.order), t.libraryId && i.set("libraryId", t.libraryId), t.query && i.set("search", t.query), t.topLevel && i.set("topLevel", "1"), t.yearMin !== void 0 && i.set("yearFrom", String(t.yearMin)), t.yearMax !== void 0 && i.set("yearTo", String(t.yearMax)), t.match && i.set("match", t.match), t.genres?.forEach((e) => i.append("genres[]", e)), t.ratings?.forEach((e) => i.append("ratings[]", String(e))), t.actors?.forEach((e) => i.append("actors[]", e)), t.studios?.forEach((e) => i.append("companies[]", e));
	let a = await r.get(`/api/v1/media/index?${i.toString()}`, void 0, n);
	return {
		field: a.field ?? t.field,
		buckets: Array.isArray(a.buckets) ? a.buckets : [],
		total: typeof a.total == "number" ? a.total : 0
	};
}
async function ca(e, t, n) {
	let r = J(e, t), i = q.get(r);
	if (i && Date.now() - i.ts < 3e5) return i.data;
	try {
		let i = await sa(e, t, n);
		return aa(Date.now()), q.set(r, {
			data: i,
			ts: Date.now()
		}), i;
	} catch (e) {
		return n?.aborted || oa(e) ? {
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
var la = { class: "library-page" }, ua = {
	key: 1,
	class: "library"
}, da = { class: "library-header" }, eo = { class: "library-title" }, to = { class: "library-count numeric" }, no = [
	"role",
	"aria-label",
	"aria-rowcount"
], ro = {
	key: 0,
	class: "library-table__head",
	role: "rowgroup"
}, io = {
	class: "grid-cell",
	role: "presentation"
}, ao = [
	"checked",
	"aria-label",
	"onClick"
], oo = 6, so = 1, co = /*#__PURE__*/ A(/* @__PURE__ */ c({
	__name: "LibraryPage",
	setup(c) {
		let f = te(), C = T(), w = ee(), A = ne(), j = re(), M = E(), on = ut(), N = dt(), { t: P } = tn(), sn = l("phlixConfig", null), F = D(), I = ie(), cn = ae(), ln = ct(), L = rn(), R = g(!1), z = t(() => A.items.filter((e) => e !== void 0).map((e) => e.id)), un = ["add-to-playlist", "mark-watched"], B = g(null), V = g(!1);
		b(z, (e) => L.prune(e), { flush: "post" });
		function er() {
			return new ot({ baseUrl: f.value });
		}
		async function tr() {
			if (!(V.value || B.value !== null)) {
				V.value = !0;
				try {
					let e = await er().getPlaylists();
					B.value = e.filter((e) => O(e.created_by, M.user?.id ?? null, M.isAdmin)).sort((e, t) => e.name.localeCompare(t.name));
				} catch {
					B.value = [];
				} finally {
					V.value = !1;
				}
			}
		}
		async function nr() {
			if (R.value) return;
			let e = L.order(z.value).filter((e) => !F.isWatched(e));
			if (e.length === 0) {
				N.info(P("bulk.alreadyWatched"));
				return;
			}
			R.value = !0;
			try {
				await nn(e, oo, (e) => F.toggleWatched(e, f.value));
			} finally {
				R.value = !1;
			}
			let t = e.filter((e) => F.isWatched(e)).length, n = e.length - t;
			t > 0 && N.success(P("bulk.markWatchedCount", {
				count: t,
				total: String(t)
			})), n > 0 && N.error(P("bulk.failedCount", {
				count: n,
				total: String(n)
			})), L.mode.value ? L.toggleMode() : L.clear();
		}
		async function rr(e) {
			if (R.value) return;
			let t = (B.value ?? []).find((t) => t.id === e), n = L.order(z.value);
			if (!t || n.length === 0) return;
			R.value = !0;
			let r = er(), i = 0;
			try {
				await nn(n, oo, async (e) => {
					try {
						await r.addToPlaylist(t.id, e), i += 1;
					} catch {}
				});
			} finally {
				R.value = !1;
			}
			let a = n.length - i;
			i > 0 && N.success(P("bulk.addedCount", {
				count: i,
				total: String(i),
				name: t.name
			})), a > 0 && N.error(P("bulk.failedCount", {
				count: a,
				total: String(a)
			})), L.mode.value ? L.toggleMode() : L.clear();
		}
		let ir = t(() => I.viewMode === "list"), ar = t(() => I.viewMode === "backdrop"), H = t(() => I.viewMode === "table"), U = t(() => H.value && A.items.length > 0), or = t(() => A.total > 0 ? A.total + 1 : -1), sr = { gridTemplateColumns: ce }, cr = k(180), lr = k(300), ur = k(180), dr = t(() => ir.value || ar.value || H.value ? so : void 0), ei = t(() => ir.value ? cr : ar.value ? lr : H.value ? ur : void 0), ti = g(null), ri = g([]), ii = null, ai = t(() => ri.value.some((e) => e.count > 0));
		async function oi() {
			ii?.abort();
			let e = new AbortController();
			ii = e;
			let t = A.queryParams, n = await ca(f.value, {
				field: A.sort,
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
			e.signal.aborted || (ri.value = n.buckets);
		}
		function si(e) {
			ti.value?.scrollToIndex(e);
		}
		let ci = g(null), W = g(!1), li = g(!1), ui = g(null), { inspectorItem: di, inspectorOpen: ea, openInspector: G } = at();
		function K(e) {
			ci.value = e, W.value = !0;
		}
		function na() {
			Y();
		}
		function ra(e) {
			A.items = A.items.map((t) => t?.id === e.id ? e : t), N.success(P("library.posterUpdated", { name: e.name }));
		}
		let q = t(() => {
			let e = C.params.id;
			return Array.isArray(e) ? e[0] : e ?? "";
		}), aa = t(() => j.byId(q.value)?.name ?? "Library");
		en(() => j.byId(q.value)?.name);
		let J = t(() => j.byId(q.value)?.type === "music");
		function oa() {
			J.value && A.sort === "name" ? A.setSort("artist") : !J.value && A.sort === "artist" && A.setSort("name");
		}
		b(J, () => {
			if (!q.value || A.libraryId !== q.value) return;
			let e = A.sort;
			oa(), A.sort !== e && (A.reset(), A.fetchMedia(f.value));
		});
		function sa() {
			if (!q.value) return;
			let e = A.sort;
			A.clearFilters(), A.setLibraryId(q.value), A.setTopLevel(!0), co(), oa(), A.reset(), A.fetchMedia(f.value), A.sort === e && oi();
		}
		function co() {
			let e = C.query.actors, t = Array.isArray(e) ? e.filter((e) => !!e) : e ? [e] : [];
			t.length && A.setActors(t);
			let n = C.query.genres, r = Array.isArray(n) ? n.filter((e) => !!e) : n ? [n] : [];
			r.length && A.setGenres(r);
			let i = C.query.companies, a = Array.isArray(i) ? i.filter((e) => !!e) : i ? [i] : [];
			a.length && A.setCompanies(a);
			let o = Array.isArray(C.query.match) ? C.query.match[0] : C.query.match;
			(o === "matched" || o === "unmatched") && A.setMatchStatus(o);
		}
		function Y() {
			A.reset(), A.fetchMedia(f.value), oi();
		}
		m(() => {
			j.load(f.value), sa();
		}), b(q, sa), b(f, Y), b(() => A.sort, () => {
			oi();
		}), b(() => cn.epoch, () => {
			A.cancelScheduled(), A.clearCache(), Y();
		}), p(() => {
			A.setLibraryId(void 0), A.setTopLevel(!1), A.clearFilters(), A.reset();
		});
		function lo() {
			Y();
		}
		function uo(e, t) {
			A.ensureRange(f.value, e, t);
		}
		function es(e, t) {
			w?.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		function ts(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function X(e) {
			let t = ln.begin();
			try {
				let n = new ot({ baseUrl: f.value }), r = await st(n, f.value, e, on.resumeMap, t.signal);
				if (t.stale()) return;
				if (!r) {
					N.info(P("library.nothingToPlay"));
					return;
				}
				es("player", r.id);
			} catch (e) {
				if (t.stale() || ts(e)) return;
				N.error(lt(e, P("library.unknownError"), sn?.locale));
			}
		}
		function Z() {}
		function Q(e) {
			w?.hasRoute("media") && es("media", e.id);
		}
		function ns(e) {
			F.isWatched(e.id) ? N.success(P("library.markedWatched", { name: e.name })) : N.info(P("library.markedUnwatched", { name: e.name }));
		}
		function rs(e) {
			ci.value = e, W.value = !0;
		}
		function is(e) {
			ui.value = e, li.value = !0;
		}
		let as = null, $ = g(null);
		function os(e) {
			$.value = e;
		}
		async function ss() {
			let e = $.value;
			if ($.value = null, !e) return;
			as?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			as = t;
			let n = () => t !== as;
			try {
				if (await new ot({ baseUrl: f.value }).deleteMediaItem(e.id), n()) return;
				A.items = A.items.filter((t) => t?.id !== e.id), N.success(P("library.itemRemoved", { name: e.name }));
			} catch (t) {
				if (n() || ts(t)) return;
				N.error(P("library.itemRemoveFailed", { name: e.name }), { message: lt(t, P("library.unknownError"), sn?.locale) });
			}
		}
		return (t, c) => (h(), i("div", la, [
			q.value ? (h(), i("section", ua, [
				a("div", da, [
					a("h1", eo, v(aa.value), 1),
					a("span", to, v(y(P)("library.titlesCount", {
						count: y(A).total,
						total: y(A).total.toLocaleString()
					})), 1),
					y(A).items.length > 0 || y(L).active.value ? (h(), n(et, {
						key: 0,
						class: "library-select-toggle",
						size: "sm",
						variant: "ghost",
						onClick: c[0] ||= (e) => y(L).toggleMode()
					}, {
						default: x(() => [o(v(y(L).mode.value ? y(P)("bulk.done") : y(P)("bulk.selectMode")), 1)]),
						_: 1
					})) : r("", !0)
				]),
				s(ue, {
					"show-artist-sort": J.value,
					onChange: lo
				}, null, 8, ["show-artist-sort"]),
				y(A).error ? (h(), n(de, {
					key: 0,
					icon: "alert",
					title: y(P)("library.loadTitlesError"),
					description: y(A).error,
					role: "alert"
				}, {
					actions: x(() => [s(et, {
						variant: "solid",
						size: "sm",
						"left-icon": "rewind",
						onClick: Y
					}, {
						default: x(() => [...c[7] ||= [o("Retry", -1)]]),
						_: 1
					})]),
					_: 1
				}, 8, ["title", "description"])) : (h(), i("div", {
					key: 1,
					class: "library-table",
					role: U.value ? "table" : void 0,
					"aria-label": U.value ? `${aa.value} titles` : void 0,
					"aria-rowcount": U.value ? or.value : void 0
				}, [U.value ? (h(), i("div", ro, [a("div", {
					class: "library-table__head-row",
					role: "row",
					"aria-rowindex": "1",
					style: sr
				}, [(h(!0), i(e, null, _(y(le), (e, t) => (h(), i("span", {
					key: e.label,
					class: d(["library-table__head-cell", { "library-table__head-cell--hidden": t === 0 }]),
					role: "columnheader"
				}, v(e.label), 3))), 128))])])) : r("", !0), s(oe, {
					ref_key: "gridRef",
					ref: ti,
					"data-view-mode": y(I).viewMode,
					"grid-role": U.value ? "rowgroup" : void 0,
					items: y(A).items,
					total: y(A).total,
					loading: y(A).loading && y(A).items.length === 0,
					"loading-more": y(A).loading && y(A).items.length > 0,
					"has-more": y(A).hasMore,
					"can-match": y(M).isAdmin,
					columns: dr.value,
					"row-height": ei.value,
					onNeedRange: uo,
					onPlay: X,
					onWatchlist: Z,
					onInfo: Q,
					onMatch: K,
					onMarkWatched: ns,
					onRefresh: rs,
					onEditMetadata: K,
					onExploreData: y(G),
					onChoosePoster: is,
					onRemove: os
				}, {
					card: x(({ item: e, index: t }) => [a("div", io, [y(L).active.value ? (h(), i("input", {
						key: 0,
						type: "checkbox",
						class: "grid-cell__select",
						checked: y(L).has(e.id),
						"aria-label": y(L).has(e.id) ? y(P)("bulk.deselectItem", { name: e.name }) : y(P)("bulk.selectItem", { name: e.name }),
						onClick: S((n) => function(e, t, n) {
							L.toggle(e, t, n instanceof MouseEvent && n.shiftKey, z.value);
						}(e.id, t, n), ["stop"])
					}, null, 8, ao)) : r("", !0), ir.value ? (h(), n(dn, {
						key: 1,
						item: e,
						"can-match": y(M).isAdmin,
						onPlay: X,
						onWatchlist: Z,
						onInfo: Q,
						onMatch: K,
						onMarkWatched: ns,
						onRefresh: rs,
						onChoosePoster: is,
						onRemove: os,
						onEditMetadata: K,
						onExploreData: y(G)
					}, null, 8, [
						"item",
						"can-match",
						"onExploreData"
					])) : ar.value ? (h(), n(ni, {
						key: 2,
						item: e,
						"can-match": y(M).isAdmin,
						onPlay: X,
						onWatchlist: Z,
						onInfo: Q,
						onMatch: K,
						onMarkWatched: ns,
						onRefresh: rs,
						onChoosePoster: is,
						onRemove: os,
						onEditMetadata: K,
						onExploreData: y(G)
					}, null, 8, [
						"item",
						"can-match",
						"onExploreData"
					])) : H.value ? (h(), n(ta, {
						key: 3,
						item: e,
						index: t,
						"can-match": y(M).isAdmin,
						onPlay: X,
						onWatchlist: Z,
						onInfo: Q,
						onMatch: K,
						onMarkWatched: ns,
						onRefresh: rs,
						onChoosePoster: is,
						onRemove: os,
						onEditMetadata: K,
						onExploreData: y(G)
					}, null, 8, [
						"item",
						"index",
						"can-match",
						"onExploreData"
					])) : (h(), n(se, {
						key: 4,
						item: e,
						"can-match": y(M).isAdmin,
						onPlay: X,
						onWatchlist: Z,
						onInfo: Q,
						onMatch: K,
						onMarkWatched: ns,
						onRefresh: rs,
						onChoosePoster: is,
						onRemove: os,
						onEditMetadata: K,
						onExploreData: y(G)
					}, null, 8, [
						"item",
						"can-match",
						"onExploreData"
					]))])]),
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
				])], 8, no)),
				y(L).active.value ? (h(), n(an, {
					key: 2,
					count: y(L).count.value,
					total: y(A).items.length,
					busy: R.value,
					actions: un,
					playlists: B.value,
					"playlists-loading": V.value,
					onSelectAll: c[1] ||= (e) => y(L).selectAll(z.value),
					onClear: c[2] ||= (e) => y(L).clear(),
					onRequestPlaylists: tr,
					onMarkWatched: nr,
					onAddToPlaylist: rr
				}, null, 8, [
					"count",
					"total",
					"busy",
					"playlists",
					"playlists-loading"
				])) : r("", !0),
				ai.value ? (h(), n(ia, {
					key: 3,
					buckets: ri.value,
					onJump: si
				}, null, 8, ["buckets"])) : r("", !0)
			])) : (h(), n(de, {
				key: 0,
				icon: "alert",
				title: "Library not found",
				description: "No library was specified."
			})),
			y(M).isAdmin ? (h(), n(tt, {
				key: 2,
				modelValue: W.value,
				"onUpdate:modelValue": c[3] ||= (e) => W.value = e,
				item: ci.value,
				onApplied: na
			}, null, 8, ["modelValue", "item"])) : r("", !0),
			y(M).isAdmin ? (h(), n(nt, {
				key: 3,
				modelValue: li.value,
				"onUpdate:modelValue": c[4] ||= (e) => li.value = e,
				item: ui.value,
				onApplied: ra
			}, null, 8, ["modelValue", "item"])) : r("", !0),
			s(rt, {
				open: $.value !== null,
				message: $.value ? `Remove “${$.value.name}” from the library? This cannot be undone.` : "",
				"confirm-label": "Remove",
				danger: "",
				"onUpdate:open": c[5] ||= (e) => {
					e || ($.value = null);
				},
				onConfirm: ss
			}, null, 8, ["open", "message"]),
			y(M).isAdmin ? (h(), n(it, {
				key: 4,
				modelValue: y(ea),
				"onUpdate:modelValue": c[6] ||= (e) => u(ea) ? ea.value = e : null,
				item: y(di)
			}, null, 8, ["modelValue", "item"])) : r("", !0)
		]));
	}
}), [["__scopeId", "data-v-75a137a4"]]);
export { co as default };

//# sourceMappingURL=LibraryPage-Dv75VtDv.js.map