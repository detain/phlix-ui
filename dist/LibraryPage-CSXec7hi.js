import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, isRef as u, normalizeClass as d, normalizeStyle as f, onBeforeUnmount as p, onMounted as m, openBlock as h, ref as g, renderList as _, toDisplayString as v, unref as y, watch as b, withCtx as x, withModifiers as S } from "vue";
import { RouterLink as C, routerKey as w, useRoute as T, useRouter as ee } from "vue-router";
import { n as te } from "./useApiBase-BXD5Hbq6.js";
import { t as ne } from "./useMediaStore-DZvz0qo5.js";
import { t as re } from "./useLibrariesStore-9fF4RBmf.js";
import { r as E } from "./useAuthStore-BJ3CMyif.js";
import { t as D } from "./useUserItemDataStore-83lH3yfk.js";
import { a as ie } from "./usePreferencesStore-D5Y4DAKX.js";
import { r as ae } from "./useProfileStore-DUPunnOR.js";
import { t as oe } from "./MediaGrid-C54j7mef.js";
import { r as O, t as se } from "./MediaCard-Bz2w2yYp.js";
import { a as k, n as ce, t as le } from "./virtual-grid-C-3fQQ5Q.js";
import { t as A } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
import { t as j } from "./useImageSrc-CaP_4WBe.js";
import { t as M } from "./safeUrl-BwQkGg02.js";
import { t as ue } from "./FilterBar-CgqYd7y9.js";
import { t as de } from "./EmptyState-C0b6xKuh.js";
import { t as et } from "./Button-CvISsL1K.js";
import { t as tt } from "./MetadataMatchModal-BDc38M-7.js";
import { t as nt } from "./PosterPicker-BCOdB-nx.js";
import { t as rt } from "./ConfirmDialog-Kbw-F9pi.js";
import { n as it, t as at } from "./useItemInspector-BgwXZWja.js";
import { t as ot } from "./client-C42mtboM.js";
import { r as st } from "./useResolvePlayable-ICjLcyyf.js";
import { r as ct } from "./wireErrors-Cr0wKtAT.js";
import { o as lt } from "./usePlayerStore-B4pFNiYr.js";
import { t as ut } from "./useToastStore-C-q9iRWV.js";
import { i as dt } from "./usePageTitle-B0s_b3Ed.js";
import { n as en } from "./useMessages-Br-x7cJ8.js";
import { n as tn, r as nn, t as rn } from "./BulkActionBar-DdGfIzjz.js";
// src/components/MediaListRow.vue?vue&type=script&setup=true&lang.ts
var an = ["aria-label"], N = { class: "media-list-row__poster" }, P = { class: "media-list-row__body" }, on = { class: "media-list-row__title" }, F = ["href", "onClick"], I = ["href"], sn = { class: "media-list-row__meta" }, L = {
	key: 0,
	class: "numeric"
}, R = {
	key: 1,
	class: "media-list-row__dot"
}, z = {
	key: 2,
	class: "media-list-row__cert"
}, cn = {
	key: 3,
	class: "media-list-row__dot"
}, B = {
	key: 4,
	class: "numeric"
}, V = {
	key: 0,
	class: "media-list-row__overview"
}, ln = {
	key: 1,
	class: "media-list-row__overview media-list-row__overview--empty"
}, un = /*#__PURE__*/ A(/* @__PURE__ */ c({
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
			a("h3", on, [y(p) ? (h(), n(y(C), {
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
			a("div", sn, [
				o.item.year ? (h(), i("span", L, v(o.item.year), 1)) : r("", !0),
				o.item.year && (o.item.rating || o.item.runtime) ? (h(), i("span", R)) : r("", !0),
				o.item.rating ? (h(), i("span", z, v(o.item.rating), 1)) : r("", !0),
				o.item.rating && o.item.runtime ? (h(), i("span", cn)) : r("", !0),
				o.item.runtime ? (h(), i("span", B, v(o.item.runtime) + "m", 1)) : r("", !0),
				(h(!0), i(e, null, _(b.value, (e) => (h(), i("span", {
					key: e,
					class: "media-list-row__genre"
				}, v(e), 1))), 128))
			]),
			o.item.overview ? (h(), i("p", V, v(o.item.overview), 1)) : (h(), i("p", ln, " No description yet. "))
		])], 12, an));
	}
}), [["__scopeId", "data-v-4bb90f01"]]), dn = ["aria-label"], er = ["data-wash"], tr = ["src", "srcset"], nr = { class: "media-backdrop-row__poster" }, rr = { class: "media-backdrop-row__body" }, H = { class: "media-backdrop-row__title" }, U = ["href", "onClick"], ir = ["href"], ar = { class: "media-backdrop-row__meta" }, or = {
	key: 0,
	class: "numeric"
}, sr = {
	key: 1,
	class: "media-backdrop-row__dot"
}, cr = {
	key: 2,
	class: "media-backdrop-row__cert"
}, lr = {
	key: 3,
	class: "media-backdrop-row__dot"
}, ur = {
	key: 4,
	class: "numeric"
}, dr = {
	key: 0,
	class: "media-backdrop-row__overview"
}, ei = {
	key: 1,
	class: "media-backdrop-row__overview media-backdrop-row__overview--empty"
}, ti = /*#__PURE__*/ A(/* @__PURE__ */ c({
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
			}, null, 42, tr)) : (h(), i("div", {
				key: 1,
				class: "media-backdrop-row__ambient",
				style: f(ie.value)
			}, null, 4)), c[10] ||= a("div", { class: "media-backdrop-row__scrim" }, null, -1)], 10, er)) : r("", !0),
			a("div", nr, [s(se, {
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
			a("div", rr, [
				a("h3", H, [y(ee) ? (h(), n(y(C), {
					key: 0,
					to: te.value,
					custom: ""
				}, {
					default: x(({ navigate: e }) => [a("a", {
						href: te.value,
						class: "media-backdrop-row__link",
						onClick: e
					}, v(o.item.name), 9, U)]),
					_: 1
				}, 8, ["to"])) : (h(), i("a", {
					key: 1,
					href: te.value,
					class: "media-backdrop-row__link"
				}, v(o.item.name), 9, ir))]),
				a("div", ar, [
					o.item.year ? (h(), i("span", or, v(o.item.year), 1)) : r("", !0),
					o.item.year && (o.item.rating || o.item.runtime) ? (h(), i("span", sr)) : r("", !0),
					o.item.rating ? (h(), i("span", cr, v(o.item.rating), 1)) : r("", !0),
					o.item.rating && o.item.runtime ? (h(), i("span", lr)) : r("", !0),
					o.item.runtime ? (h(), i("span", ur, v(o.item.runtime) + "m", 1)) : r("", !0),
					(h(!0), i(e, null, _(A.value, (e) => (h(), i("span", {
						key: e,
						class: "media-backdrop-row__genre"
					}, v(e), 1))), 128))
				]),
				o.item.overview ? (h(), i("p", dr, v(o.item.overview), 1)) : (h(), i("p", ei, " No description yet. "))
			])
		], 12, dn));
	}
}), [["__scopeId", "data-v-c9cd8772"]]), ni = ["aria-label", "aria-rowindex"], ri = {
	class: "media-table-row__cell media-table-row__cell--poster",
	role: "cell"
}, ii = {
	class: "media-table-row__cell media-table-row__cell--title",
	role: "cell"
}, ai = { class: "media-table-row__title" }, oi = ["href", "onClick"], W = ["href"], si = {
	class: "media-table-row__cell media-table-row__cell--year numeric",
	role: "cell"
}, ci = {
	class: "media-table-row__cell media-table-row__cell--rating",
	role: "cell"
}, li = {
	key: 0,
	class: "media-table-row__cert"
}, ui = {
	class: "media-table-row__cell media-table-row__cell--runtime numeric",
	role: "cell"
}, G = {
	class: "media-table-row__cell media-table-row__cell--genres",
	role: "cell"
}, di = /*#__PURE__*/ A(/* @__PURE__ */ c({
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
			a("div", ri, [s(se, {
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
			a("div", ii, [a("h3", ai, [y(m) ? (h(), n(y(C), {
				key: 0,
				to: g.value,
				custom: ""
			}, {
				default: x(({ navigate: e }) => [a("a", {
					href: g.value,
					class: "media-table-row__link",
					onClick: e
				}, v(c.item.name), 9, oi)]),
				_: 1
			}, 8, ["to"])) : (h(), i("a", {
				key: 1,
				href: g.value,
				class: "media-table-row__link"
			}, v(c.item.name), 9, W))])]),
			a("div", si, v(c.item.year ?? "—"), 1),
			a("div", ci, [c.item.rating ? (h(), i("span", li, v(c.item.rating), 1)) : (h(), i(e, { key: 1 }, [o("—")], 64))]),
			a("div", ui, v(c.item.runtime ? `${c.item.runtime}m` : "—"), 1),
			a("div", G, [(h(!0), i(e, null, _(T.value, (e) => (h(), i("span", {
				key: e,
				class: "media-table-row__genre"
			}, v(e), 1))), 128)), T.value.length === 0 ? (h(), i(e, { key: 0 }, [o("—")], 64)) : r("", !0)])
		], 12, ni));
	}
}), [["__scopeId", "data-v-f3dbfae9"]]), K = ["aria-label"], ea = [
	"disabled",
	"aria-label",
	"onClick"
], ta = { class: "index-rail__label" }, q = {
	class: "index-rail__full",
	"aria-hidden": "true"
}, na = /*#__PURE__*/ A(/* @__PURE__ */ c({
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
		}, [a("span", ta, v(e.label), 1), a("span", q, v(e.label), 1)], 10, ea))), 128))], 8, K));
	}
}), [["__scopeId", "data-v-0128a376"]]), J = /* @__PURE__ */ new Map();
function Y(e) {
	for (let [t, n] of J) e - n.ts >= 3e5 && J.delete(t);
	for (; J.size >= 64;) {
		let e = null, t = 1e400;
		for (let [n, r] of J) r.ts < t && (t = r.ts, e = n);
		if (e === null) break;
		J.delete(e);
	}
}
function ra(e, t) {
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
function ia(e) {
	return typeof e == "object" && !!e && "name" in e && e.name === "AbortError";
}
async function aa(e, t, n) {
	let r = new ot({ baseUrl: e }), i = new URLSearchParams();
	i.set("field", t.field), t.order && i.set("order", t.order), t.libraryId && i.set("libraryId", t.libraryId), t.query && i.set("search", t.query), t.topLevel && i.set("topLevel", "1"), t.yearMin !== void 0 && i.set("yearFrom", String(t.yearMin)), t.yearMax !== void 0 && i.set("yearTo", String(t.yearMax)), t.match && i.set("match", t.match), t.genres?.forEach((e) => i.append("genres[]", e)), t.ratings?.forEach((e) => i.append("ratings[]", String(e))), t.actors?.forEach((e) => i.append("actors[]", e)), t.studios?.forEach((e) => i.append("companies[]", e));
	let a = await r.get(`/api/v1/media/index?${i.toString()}`, void 0, n);
	return {
		field: a.field ?? t.field,
		buckets: Array.isArray(a.buckets) ? a.buckets : [],
		total: typeof a.total == "number" ? a.total : 0
	};
}
async function oa(e, t, n) {
	let r = ra(e, t), i = J.get(r);
	if (i && Date.now() - i.ts < 3e5) return i.data;
	try {
		let i = await aa(e, t, n);
		return Y(Date.now()), J.set(r, {
			data: i,
			ts: Date.now()
		}), i;
	} catch (e) {
		return n?.aborted || ia(e) ? {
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
var sa = { class: "library-page" }, ca = {
	key: 1,
	class: "library"
}, la = { class: "library-header" }, ua = { class: "library-title" }, da = { class: "library-count numeric" }, eo = [
	"role",
	"aria-label",
	"aria-rowcount"
], to = {
	key: 0,
	class: "library-table__head",
	role: "rowgroup"
}, no = {
	class: "grid-cell",
	role: "presentation"
}, ro = [
	"checked",
	"aria-label",
	"onClick"
], io = 6, ao = 1, X = /*#__PURE__*/ A(/* @__PURE__ */ c({
	__name: "LibraryPage",
	setup(c) {
		let f = te(), C = T(), w = ee(), A = ne(), j = re(), M = E(), an = lt(), N = ut(), { t: P } = en(), on = l("phlixConfig", null), F = D(), I = ie(), sn = ae(), L = nn(), R = g(!1), z = t(() => A.items.filter((e) => e !== void 0).map((e) => e.id)), cn = ["add-to-playlist", "mark-watched"], B = g(null), V = g(!1);
		b(z, (e) => L.prune(e), { flush: "post" });
		function ln() {
			return new ot({ baseUrl: f.value });
		}
		async function dn() {
			if (!(V.value || B.value !== null)) {
				V.value = !0;
				try {
					let e = await ln().getPlaylists();
					B.value = e.filter((e) => O(e.created_by, M.user?.id ?? null, M.isAdmin)).sort((e, t) => e.name.localeCompare(t.name));
				} catch {
					B.value = [];
				} finally {
					V.value = !1;
				}
			}
		}
		async function er() {
			if (R.value) return;
			let e = L.order(z.value).filter((e) => !F.isWatched(e));
			if (e.length === 0) {
				N.info(P("bulk.alreadyWatched"));
				return;
			}
			R.value = !0;
			try {
				await tn(e, io, (e) => F.toggleWatched(e, f.value));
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
		async function tr(e) {
			if (R.value) return;
			let t = (B.value ?? []).find((t) => t.id === e), n = L.order(z.value);
			if (!t || n.length === 0) return;
			R.value = !0;
			let r = ln(), i = 0;
			try {
				await tn(n, io, async (e) => {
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
		let nr = t(() => I.viewMode === "list"), rr = t(() => I.viewMode === "backdrop"), H = t(() => I.viewMode === "table"), U = t(() => H.value && A.items.length > 0), ir = t(() => A.total > 0 ? A.total + 1 : -1), ar = { gridTemplateColumns: ce }, or = k(180), sr = k(300), cr = k(180), lr = t(() => nr.value || rr.value || H.value ? ao : void 0), ur = t(() => nr.value ? or : rr.value ? sr : H.value ? cr : void 0), dr = g(null), ei = g([]), ni = null, ri = t(() => ei.value.some((e) => e.count > 0));
		async function ii() {
			ni?.abort();
			let e = new AbortController();
			ni = e;
			let t = A.queryParams, n = await oa(f.value, {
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
			e.signal.aborted || (ei.value = n.buckets);
		}
		function ai(e) {
			dr.value?.scrollToIndex(e);
		}
		let oi = g(null), W = g(!1), si = g(!1), ci = g(null), { inspectorItem: li, inspectorOpen: ui, openInspector: G } = at();
		function K(e) {
			oi.value = e, W.value = !0;
		}
		function ea() {
			X();
		}
		function ta(e) {
			A.items = A.items.map((t) => t?.id === e.id ? e : t), N.success(P("library.posterUpdated", { name: e.name }));
		}
		let q = t(() => {
			let e = C.params.id;
			return Array.isArray(e) ? e[0] : e ?? "";
		}), J = t(() => j.byId(q.value)?.name ?? "Library");
		dt(() => j.byId(q.value)?.name);
		let Y = t(() => j.byId(q.value)?.type === "music");
		function ra() {
			Y.value && A.sort === "name" ? A.setSort("artist") : !Y.value && A.sort === "artist" && A.setSort("name");
		}
		b(Y, () => {
			if (!q.value || A.libraryId !== q.value) return;
			let e = A.sort;
			ra(), A.sort !== e && (A.reset(), A.fetchMedia(f.value));
		});
		function ia() {
			if (!q.value) return;
			let e = A.sort;
			A.clearFilters(), A.setLibraryId(q.value), A.setTopLevel(!0), aa(), ra(), A.reset(), A.fetchMedia(f.value), A.sort === e && ii();
		}
		function aa() {
			let e = C.query.actors, t = Array.isArray(e) ? e.filter((e) => !!e) : e ? [e] : [];
			t.length && A.setActors(t);
			let n = C.query.genres, r = Array.isArray(n) ? n.filter((e) => !!e) : n ? [n] : [];
			r.length && A.setGenres(r);
			let i = C.query.companies, a = Array.isArray(i) ? i.filter((e) => !!e) : i ? [i] : [];
			a.length && A.setCompanies(a);
			let o = Array.isArray(C.query.match) ? C.query.match[0] : C.query.match;
			(o === "matched" || o === "unmatched") && A.setMatchStatus(o);
		}
		function X() {
			A.reset(), A.fetchMedia(f.value), ii();
		}
		m(() => {
			j.load(f.value), ia();
		}), b(q, ia), b(f, X), b(() => A.sort, () => {
			ii();
		}), b(() => sn.epoch, () => {
			A.cancelScheduled(), A.clearCache(), X();
		}), p(() => {
			A.setLibraryId(void 0), A.setTopLevel(!1), A.clearFilters(), A.reset();
		});
		function oo() {
			X();
		}
		function so(e, t) {
			A.ensureRange(f.value, e, t);
		}
		function co(e, t) {
			w?.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		let lo = null;
		function uo(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function Z(e) {
			lo?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			lo = t;
			let n = () => t !== lo;
			try {
				let r = new ot({ baseUrl: f.value }), i = await st(r, f.value, e, an.resumeMap, t?.signal);
				if (n()) return;
				if (!i) {
					N.info(P("library.nothingToPlay"));
					return;
				}
				co("player", i.id);
			} catch (e) {
				if (n() || uo(e)) return;
				N.error(ct(e, P("library.unknownError"), on?.locale));
			}
		}
		function Q() {}
		function es(e) {
			w?.hasRoute("media") && co("media", e.id);
		}
		function ts(e) {
			F.isWatched(e.id) ? N.success(P("library.markedWatched", { name: e.name })) : N.info(P("library.markedUnwatched", { name: e.name }));
		}
		function ns(e) {
			oi.value = e, W.value = !0;
		}
		function rs(e) {
			ci.value = e, si.value = !0;
		}
		let is = null, $ = g(null);
		function as(e) {
			$.value = e;
		}
		async function os() {
			let e = $.value;
			if ($.value = null, !e) return;
			is?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			is = t;
			let n = () => t !== is;
			try {
				if (await new ot({ baseUrl: f.value }).deleteMediaItem(e.id), n()) return;
				A.items = A.items.filter((t) => t?.id !== e.id), N.success(P("library.itemRemoved", { name: e.name }));
			} catch (t) {
				if (n() || uo(t)) return;
				N.error(P("library.itemRemoveFailed", { name: e.name }), { message: ct(t, P("library.unknownError"), on?.locale) });
			}
		}
		return (t, c) => (h(), i("div", sa, [
			q.value ? (h(), i("section", ca, [
				a("div", la, [
					a("h1", ua, v(J.value), 1),
					a("span", da, v(y(P)("library.titlesCount", {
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
					"show-artist-sort": Y.value,
					onChange: oo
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
						onClick: X
					}, {
						default: x(() => [...c[7] ||= [o("Retry", -1)]]),
						_: 1
					})]),
					_: 1
				}, 8, ["title", "description"])) : (h(), i("div", {
					key: 1,
					class: "library-table",
					role: U.value ? "table" : void 0,
					"aria-label": U.value ? `${J.value} titles` : void 0,
					"aria-rowcount": U.value ? ir.value : void 0
				}, [U.value ? (h(), i("div", to, [a("div", {
					class: "library-table__head-row",
					role: "row",
					"aria-rowindex": "1",
					style: ar
				}, [(h(!0), i(e, null, _(y(le), (e, t) => (h(), i("span", {
					key: e.label,
					class: d(["library-table__head-cell", { "library-table__head-cell--hidden": t === 0 }]),
					role: "columnheader"
				}, v(e.label), 3))), 128))])])) : r("", !0), s(oe, {
					ref_key: "gridRef",
					ref: dr,
					"data-view-mode": y(I).viewMode,
					"grid-role": U.value ? "rowgroup" : void 0,
					items: y(A).items,
					total: y(A).total,
					loading: y(A).loading && y(A).items.length === 0,
					"loading-more": y(A).loading && y(A).items.length > 0,
					"has-more": y(A).hasMore,
					"can-match": y(M).isAdmin,
					columns: lr.value,
					"row-height": ur.value,
					onNeedRange: so,
					onPlay: Z,
					onWatchlist: Q,
					onInfo: es,
					onMatch: K,
					onMarkWatched: ts,
					onRefresh: ns,
					onEditMetadata: K,
					onExploreData: y(G),
					onChoosePoster: rs,
					onRemove: as
				}, {
					card: x(({ item: e, index: t }) => [a("div", no, [y(L).active.value ? (h(), i("input", {
						key: 0,
						type: "checkbox",
						class: "grid-cell__select",
						checked: y(L).has(e.id),
						"aria-label": y(L).has(e.id) ? y(P)("bulk.deselectItem", { name: e.name }) : y(P)("bulk.selectItem", { name: e.name }),
						onClick: S((n) => function(e, t, n) {
							L.toggle(e, t, n instanceof MouseEvent && n.shiftKey, z.value);
						}(e.id, t, n), ["stop"])
					}, null, 8, ro)) : r("", !0), nr.value ? (h(), n(un, {
						key: 1,
						item: e,
						"can-match": y(M).isAdmin,
						onPlay: Z,
						onWatchlist: Q,
						onInfo: es,
						onMatch: K,
						onMarkWatched: ts,
						onRefresh: ns,
						onChoosePoster: rs,
						onRemove: as,
						onEditMetadata: K,
						onExploreData: y(G)
					}, null, 8, [
						"item",
						"can-match",
						"onExploreData"
					])) : rr.value ? (h(), n(ti, {
						key: 2,
						item: e,
						"can-match": y(M).isAdmin,
						onPlay: Z,
						onWatchlist: Q,
						onInfo: es,
						onMatch: K,
						onMarkWatched: ts,
						onRefresh: ns,
						onChoosePoster: rs,
						onRemove: as,
						onEditMetadata: K,
						onExploreData: y(G)
					}, null, 8, [
						"item",
						"can-match",
						"onExploreData"
					])) : H.value ? (h(), n(di, {
						key: 3,
						item: e,
						index: t,
						"can-match": y(M).isAdmin,
						onPlay: Z,
						onWatchlist: Q,
						onInfo: es,
						onMatch: K,
						onMarkWatched: ts,
						onRefresh: ns,
						onChoosePoster: rs,
						onRemove: as,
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
						onPlay: Z,
						onWatchlist: Q,
						onInfo: es,
						onMatch: K,
						onMarkWatched: ts,
						onRefresh: ns,
						onChoosePoster: rs,
						onRemove: as,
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
				])], 8, eo)),
				y(L).active.value ? (h(), n(rn, {
					key: 2,
					count: y(L).count.value,
					total: y(A).items.length,
					busy: R.value,
					actions: cn,
					playlists: B.value,
					"playlists-loading": V.value,
					onSelectAll: c[1] ||= (e) => y(L).selectAll(z.value),
					onClear: c[2] ||= (e) => y(L).clear(),
					onRequestPlaylists: dn,
					onMarkWatched: er,
					onAddToPlaylist: tr
				}, null, 8, [
					"count",
					"total",
					"busy",
					"playlists",
					"playlists-loading"
				])) : r("", !0),
				ri.value ? (h(), n(na, {
					key: 3,
					buckets: ei.value,
					onJump: ai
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
				item: oi.value,
				onApplied: ea
			}, null, 8, ["modelValue", "item"])) : r("", !0),
			y(M).isAdmin ? (h(), n(nt, {
				key: 3,
				modelValue: si.value,
				"onUpdate:modelValue": c[4] ||= (e) => si.value = e,
				item: ci.value,
				onApplied: ta
			}, null, 8, ["modelValue", "item"])) : r("", !0),
			s(rt, {
				open: $.value !== null,
				message: $.value ? `Remove “${$.value.name}” from the library? This cannot be undone.` : "",
				"confirm-label": "Remove",
				danger: "",
				"onUpdate:open": c[5] ||= (e) => {
					e || ($.value = null);
				},
				onConfirm: os
			}, null, 8, ["open", "message"]),
			y(M).isAdmin ? (h(), n(it, {
				key: 4,
				modelValue: y(ui),
				"onUpdate:modelValue": c[6] ||= (e) => u(ui) ? ui.value = e : null,
				item: y(li)
			}, null, 8, ["modelValue", "item"])) : r("", !0)
		]));
	}
}), [["__scopeId", "data-v-bb990085"]]);
export { X as default };

//# sourceMappingURL=LibraryPage-CSXec7hi.js.map