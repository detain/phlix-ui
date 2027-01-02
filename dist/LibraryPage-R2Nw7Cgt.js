import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineAsyncComponent as c, defineComponent as l, inject as ee, isRef as u, normalizeClass as d, normalizeStyle as f, onBeforeUnmount as p, onMounted as m, openBlock as h, ref as g, renderList as _, toDisplayString as v, unref as y, watch as b, withCtx as x, withModifiers as S } from "vue";
import { RouterLink as te, routerKey as ne, useRoute as re, useRouter as ie } from "vue-router";
import { n as ae } from "./useApiBase-BXD5Hbq6.js";
import { t as oe } from "./useMediaStore-CWjgeo-i.js";
import { t as C } from "./useLibrariesStore-Duv4J_4P.js";
import { r as w } from "./useAuthStore-CZXucUh2.js";
import { t as se } from "./useUserItemDataStore-CldFPUtH.js";
import { a as ce } from "./usePreferencesStore-C7JiIWty.js";
import { r as le } from "./useProfileStore-BftxzT9w.js";
import { t as T } from "./MediaGrid-B_RV3dw6.js";
import { r as ue, t as de } from "./MediaCard-8TefILlt.js";
import { i as et, r as tt, s as nt } from "./virtual-grid-Bw0S3cZm.js";
import { t as E } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
import { t as D } from "./useImageSrc-CaP_4WBe.js";
import { t as rt } from "./safeUrl-BwQkGg02.js";
import { t as it } from "./FilterBar-DIwCYO_D.js";
import { t as at } from "./EmptyState-C6OX1yXY.js";
import { t as ot } from "./Button-CvISsL1K.js";
import { t as st } from "./ConfirmDialog-BA6E4RIP.js";
import { t as ct } from "./useItemInspector-Ve0zNJHf.js";
import { t as lt } from "./client-atArSQuh.js";
import { r as ut } from "./useResolvePlayable-ICjLcyyf.js";
import { t as dt } from "./usePlaySupersedator-CNi4hqDf.js";
import { r as en } from "./wireErrors-C8rdHvcP.js";
import { o as tn } from "./usePlayerStore-BK5Rhqez.js";
import { t as nn } from "./useToastStore-C-q9iRWV.js";
import { i as rn } from "./usePageTitle-B0s_b3Ed.js";
import { n as an } from "./useMessages-DSwvWYMl.js";
import { n as on, r as sn, t as cn } from "./BulkActionBar-DGyGIj_-.js";
// src/components/MediaListRow.vue?vue&type=script&setup=true&lang.ts
var O = ["aria-label"], k = { class: "media-list-row__poster" }, A = { class: "media-list-row__body" }, ln = { class: "media-list-row__title" }, j = ["href", "onClick"], M = ["href"], un = { class: "media-list-row__meta" }, N = {
	key: 0,
	class: "numeric"
}, P = {
	key: 1,
	class: "media-list-row__dot"
}, dn = {
	key: 2,
	class: "media-list-row__cert"
}, er = {
	key: 3,
	class: "media-list-row__dot"
}, F = {
	key: 4,
	class: "numeric"
}, I = {
	key: 0,
	class: "media-list-row__overview"
}, L = {
	key: 1,
	class: "media-list-row__overview media-list-row__overview--empty"
}, tr = /*#__PURE__*/ E(/* @__PURE__ */ l({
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
		let l = o, u = c, d = ee(ne, null), p = t(() => `/app/media/${l.item.id}`), m = t(() => ({
			height: "180px",
			gridTemplateColumns: "120px minmax(0, 1fr)"
		})), g = t(() => l.item.genres?.slice(0, 3) ?? []);
		return (t, c) => (h(), i("article", {
			class: "media-list-row",
			style: f(m.value),
			"aria-label": o.item.name
		}, [a("div", k, [s(de, {
			item: o.item,
			"can-match": o.canMatch,
			"hide-caption": "",
			onPlay: c[0] ||= (e) => u("play", o.item),
			onWatchlist: c[1] ||= (e) => u("watchlist", o.item),
			onInfo: c[2] ||= (e) => u("info", o.item),
			onMatch: c[3] ||= (e) => u("match", o.item),
			onMarkWatched: c[4] ||= (e) => u("mark-watched", o.item),
			onRefresh: c[5] ||= (e) => u("refresh", o.item),
			onChoosePoster: c[6] ||= (e) => u("choose-poster", o.item),
			onRemove: c[7] ||= (e) => u("remove", o.item),
			onEditMetadata: c[8] ||= (e) => u("edit-metadata", o.item),
			onExploreData: c[9] ||= (e) => u("explore-data", o.item)
		}, null, 8, ["item", "can-match"])]), a("div", A, [
			a("h3", ln, [y(d) ? (h(), n(y(te), {
				key: 0,
				to: p.value,
				custom: ""
			}, {
				default: x(({ navigate: e }) => [a("a", {
					href: p.value,
					class: "media-list-row__link",
					onClick: e
				}, v(o.item.name), 9, j)]),
				_: 1
			}, 8, ["to"])) : (h(), i("a", {
				key: 1,
				href: p.value,
				class: "media-list-row__link"
			}, v(o.item.name), 9, M))]),
			a("div", un, [
				o.item.year ? (h(), i("span", N, v(o.item.year), 1)) : r("", !0),
				o.item.year && (o.item.rating || o.item.runtime) ? (h(), i("span", P)) : r("", !0),
				o.item.rating ? (h(), i("span", dn, v(o.item.rating), 1)) : r("", !0),
				o.item.rating && o.item.runtime ? (h(), i("span", er)) : r("", !0),
				o.item.runtime ? (h(), i("span", F, v(o.item.runtime) + "m", 1)) : r("", !0),
				(h(!0), i(e, null, _(g.value, (e) => (h(), i("span", {
					key: e,
					class: "media-list-row__genre"
				}, v(e), 1))), 128))
			]),
			o.item.overview ? (h(), i("p", I, v(o.item.overview), 1)) : (h(), i("p", L, " No description yet. "))
		])], 12, O));
	}
}), [["__scopeId", "data-v-4bb90f01"]]), nr = ["aria-label"], R = ["data-wash"], z = ["src", "srcset"], B = { class: "media-backdrop-row__poster" }, rr = { class: "media-backdrop-row__body" }, ir = { class: "media-backdrop-row__title" }, ar = ["href", "onClick"], or = ["href"], sr = { class: "media-backdrop-row__meta" }, cr = {
	key: 0,
	class: "numeric"
}, V = {
	key: 1,
	class: "media-backdrop-row__dot"
}, H = {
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
}, ti = /*#__PURE__*/ E(/* @__PURE__ */ l({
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
		let { imgSrc: l, imgSrcset: u } = D(), p = o, S = c, re = ee(ne, null), ie = t(() => `/app/media/${p.item.id}`), ae = t(() => p.item.backdrop_url ?? null), oe = t(() => p.item.backdrop_srcset ?? null), C = t(() => ae.value !== null || oe.value !== null), w = t(() => C.value ? null : p.item.poster_url ?? null), se = t(() => w.value ? { backgroundImage: `url("${rt(l(w.value))}")` } : {}), ce = t(() => C.value || w.value !== null), le = t(() => C.value ? "backdrop" : w.value ? "ambient" : null), T = g(!1), ue = g(null);
		function et() {
			T.value = !0;
		}
		m(() => {
			ue.value?.complete && (T.value = !0);
		}), b([ae, oe], () => {
			T.value = !1;
		});
		let tt = t(() => ({
			height: "300px",
			"--backdrop-row-poster": "200px",
			"--backdrop-row-poster-narrow": "120px"
		})), nt = t(() => p.item.genres?.slice(0, 3) ?? []);
		return (t, c) => (h(), i("article", {
			class: "media-backdrop-row",
			style: f(tt.value),
			"aria-label": o.item.name
		}, [
			ce.value ? (h(), i("div", {
				key: 0,
				class: d(["media-backdrop-row__wash", `media-backdrop-row__wash--${le.value}`]),
				"data-wash": le.value,
				"aria-hidden": "true"
			}, [C.value ? (h(), i("img", {
				key: 0,
				ref_key: "imgEl",
				ref: ue,
				class: d(["media-backdrop-row__img", { "is-loaded": T.value }]),
				loading: "lazy",
				src: y(l)(ae.value) || void 0,
				srcset: y(u)(oe.value) || void 0,
				sizes: "calc(100vw - 40px)",
				alt: "",
				decoding: "async",
				onLoad: et
			}, null, 42, z)) : (h(), i("div", {
				key: 1,
				class: "media-backdrop-row__ambient",
				style: f(se.value)
			}, null, 4)), c[10] ||= a("div", { class: "media-backdrop-row__scrim" }, null, -1)], 10, R)) : r("", !0),
			a("div", B, [s(de, {
				item: o.item,
				"can-match": o.canMatch,
				"poster-sizes": "200px",
				"hide-caption": "",
				role: "presentation",
				onPlay: c[0] ||= (e) => S("play", o.item),
				onWatchlist: c[1] ||= (e) => S("watchlist", o.item),
				onInfo: c[2] ||= (e) => S("info", o.item),
				onMatch: c[3] ||= (e) => S("match", o.item),
				onMarkWatched: c[4] ||= (e) => S("mark-watched", o.item),
				onRefresh: c[5] ||= (e) => S("refresh", o.item),
				onChoosePoster: c[6] ||= (e) => S("choose-poster", o.item),
				onRemove: c[7] ||= (e) => S("remove", o.item),
				onEditMetadata: c[8] ||= (e) => S("edit-metadata", o.item),
				onExploreData: c[9] ||= (e) => S("explore-data", o.item)
			}, null, 8, ["item", "can-match"])]),
			a("div", rr, [
				a("h3", ir, [y(re) ? (h(), n(y(te), {
					key: 0,
					to: ie.value,
					custom: ""
				}, {
					default: x(({ navigate: e }) => [a("a", {
						href: ie.value,
						class: "media-backdrop-row__link",
						onClick: e
					}, v(o.item.name), 9, ar)]),
					_: 1
				}, 8, ["to"])) : (h(), i("a", {
					key: 1,
					href: ie.value,
					class: "media-backdrop-row__link"
				}, v(o.item.name), 9, or))]),
				a("div", sr, [
					o.item.year ? (h(), i("span", cr, v(o.item.year), 1)) : r("", !0),
					o.item.year && (o.item.rating || o.item.runtime) ? (h(), i("span", V)) : r("", !0),
					o.item.rating ? (h(), i("span", H, v(o.item.rating), 1)) : r("", !0),
					o.item.rating && o.item.runtime ? (h(), i("span", lr)) : r("", !0),
					o.item.runtime ? (h(), i("span", ur, v(o.item.runtime) + "m", 1)) : r("", !0),
					(h(!0), i(e, null, _(nt.value, (e) => (h(), i("span", {
						key: e,
						class: "media-backdrop-row__genre"
					}, v(e), 1))), 128))
				]),
				o.item.overview ? (h(), i("p", dr, v(o.item.overview), 1)) : (h(), i("p", ei, " No description yet. "))
			])
		], 12, nr));
	}
}), [["__scopeId", "data-v-e402390e"]]), ni = ["aria-label", "aria-rowindex"], ri = {
	class: "media-table-row__cell media-table-row__cell--poster",
	role: "cell"
}, ii = {
	class: "media-table-row__cell media-table-row__cell--title",
	role: "cell"
}, ai = { class: "media-table-row__title" }, oi = ["href", "onClick"], si = ["href"], ci = {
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
}, U = {
	class: "media-table-row__cell media-table-row__cell--genres",
	role: "cell"
}, ea = /*#__PURE__*/ E(/* @__PURE__ */ l({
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
	setup(c, { emit: l }) {
		let u = c, d = l, p = ee(ne, null), m = t(() => `/app/media/${u.item.id}`), g = t(() => Math.max(0, Math.trunc(u.index)) + 2), b = t(() => ({
			height: "180px",
			gridTemplateColumns: et
		})), S = t(() => u.item.genres?.slice(0, 3) ?? []);
		return (t, l) => (h(), i("div", {
			class: "media-table-row",
			role: "row",
			"aria-label": c.item.name,
			"aria-rowindex": g.value,
			style: f(b.value)
		}, [
			a("div", ri, [s(de, {
				item: c.item,
				"can-match": c.canMatch,
				"poster-sizes": "120px",
				"hide-caption": "",
				role: "presentation",
				onPlay: l[0] ||= (e) => d("play", c.item),
				onWatchlist: l[1] ||= (e) => d("watchlist", c.item),
				onInfo: l[2] ||= (e) => d("info", c.item),
				onMatch: l[3] ||= (e) => d("match", c.item),
				onMarkWatched: l[4] ||= (e) => d("mark-watched", c.item),
				onRefresh: l[5] ||= (e) => d("refresh", c.item),
				onChoosePoster: l[6] ||= (e) => d("choose-poster", c.item),
				onRemove: l[7] ||= (e) => d("remove", c.item),
				onEditMetadata: l[8] ||= (e) => d("edit-metadata", c.item),
				onExploreData: l[9] ||= (e) => d("explore-data", c.item)
			}, null, 8, ["item", "can-match"])]),
			a("div", ii, [a("h3", ai, [y(p) ? (h(), n(y(te), {
				key: 0,
				to: m.value,
				custom: ""
			}, {
				default: x(({ navigate: e }) => [a("a", {
					href: m.value,
					class: "media-table-row__link",
					onClick: e
				}, v(c.item.name), 9, oi)]),
				_: 1
			}, 8, ["to"])) : (h(), i("a", {
				key: 1,
				href: m.value,
				class: "media-table-row__link"
			}, v(c.item.name), 9, si))])]),
			a("div", ci, v(c.item.year ?? "—"), 1),
			a("div", li, [c.item.rating ? (h(), i("span", ui, v(c.item.rating), 1)) : (h(), i(e, { key: 1 }, [o("—")], 64))]),
			a("div", di, v(c.item.runtime ? `${c.item.runtime}m` : "—"), 1),
			a("div", U, [(h(!0), i(e, null, _(S.value, (e) => (h(), i("span", {
				key: e,
				class: "media-table-row__genre"
			}, v(e), 1))), 128)), S.value.length === 0 ? (h(), i(e, { key: 0 }, [o("—")], 64)) : r("", !0)])
		], 12, ni));
	}
}), [["__scopeId", "data-v-b9fa35f5"]]), ta = ["aria-label"], na = [
	"disabled",
	"aria-label",
	"onClick"
], ra = { class: "index-rail__label" }, ia = {
	class: "index-rail__full",
	"aria-hidden": "true"
}, aa = /*#__PURE__*/ E(/* @__PURE__ */ l({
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
		}, [a("span", ra, v(e.label), 1), a("span", ia, v(e.label), 1)], 10, na))), 128))], 8, ta));
	}
}), [["__scopeId", "data-v-0128a376"]]), W = /* @__PURE__ */ new Map();
function G(e) {
	for (let [t, n] of W) e - n.ts >= 3e5 && W.delete(t);
	for (; W.size >= 64;) {
		let e = null, t = 1e400;
		for (let [n, r] of W) r.ts < t && (t = r.ts, e = n);
		if (e === null) break;
		W.delete(e);
	}
}
function oa(e, t) {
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
function sa(e) {
	return typeof e == "object" && !!e && "name" in e && e.name === "AbortError";
}
async function K(e, t, n) {
	let r = new lt({ baseUrl: e }), i = new URLSearchParams();
	i.set("field", t.field), t.order && i.set("order", t.order), t.libraryId && i.set("libraryId", t.libraryId), t.query && i.set("search", t.query), t.topLevel && i.set("topLevel", "1"), t.yearMin !== void 0 && i.set("yearFrom", String(t.yearMin)), t.yearMax !== void 0 && i.set("yearTo", String(t.yearMax)), t.match && i.set("match", t.match), t.genres?.forEach((e) => i.append("genres[]", e)), t.ratings?.forEach((e) => i.append("ratings[]", String(e))), t.actors?.forEach((e) => i.append("actors[]", e)), t.studios?.forEach((e) => i.append("companies[]", e));
	let a = await r.get(`/api/v1/media/index?${i.toString()}`, void 0, n);
	return {
		field: a.field ?? t.field,
		buckets: Array.isArray(a.buckets) ? a.buckets : [],
		total: typeof a.total == "number" ? a.total : 0
	};
}
async function ca(e, t, n) {
	let r = oa(e, t), i = W.get(r);
	if (i && Date.now() - i.ts < 3e5) return i.data;
	try {
		let i = await K(e, t, n);
		return G(Date.now()), W.set(r, {
			data: i,
			ts: Date.now()
		}), i;
	} catch (e) {
		return n?.aborted || sa(e) ? {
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
], oo = 6, so = 1, co = /*#__PURE__*/ E(/* @__PURE__ */ l({
	__name: "LibraryPage",
	setup(l) {
		let f = c(() => import("./MetadataMatchModal-Cl1YfpWN.js")), te = c(() => import("./PosterPicker-D40rmTXG.js")), ne = c(() => import("./ItemDataInspector-B9c04n8N.js")), E = ae(), D = re(), rt = ie(), O = oe(), k = C(), A = w(), ln = tn(), j = nn(), { t: M } = an(), un = ee("phlixConfig", null), N = se(), P = ce(), dn = le(), er = dt(), F = sn(), I = g(!1), L = t(() => O.items.filter((e) => e !== void 0).map((e) => e.id)), nr = ["add-to-playlist", "mark-watched"], R = g(null), z = g(!1), B = g(!1);
		b(L, (e) => F.prune(e), { flush: "post" });
		function rr() {
			return new lt({ baseUrl: E.value });
		}
		async function ir() {
			if (!(z.value || R.value !== null)) {
				z.value = !0, B.value = !1;
				try {
					let e = await rr().getPlaylists();
					R.value = e.filter((e) => ue(e.created_by, A.user?.id ?? null, A.isAdmin)).sort((e, t) => e.name.localeCompare(t.name));
				} catch {
					R.value = null, B.value = !0;
				} finally {
					z.value = !1;
				}
			}
		}
		async function ar() {
			if (I.value) return;
			let e = F.order(L.value).filter((e) => !N.isWatched(e));
			if (e.length === 0) {
				j.info(M("bulk.alreadyWatched"));
				return;
			}
			I.value = !0;
			try {
				await on(e, oo, (e) => N.toggleWatched(e, E.value));
			} finally {
				I.value = !1;
			}
			let t = e.filter((e) => N.isWatched(e)).length, n = e.length - t;
			t > 0 && j.success(M("bulk.markWatchedCount", {
				count: t,
				total: String(t)
			})), n > 0 && j.error(M("bulk.failedCount", {
				count: n,
				total: String(n)
			})), F.mode.value ? F.toggleMode() : F.clear();
		}
		async function or(e) {
			if (I.value) return;
			let t = (R.value ?? []).find((t) => t.id === e), n = F.order(L.value);
			if (!t || n.length === 0) return;
			I.value = !0;
			let r = rr(), i = 0;
			try {
				await on(n, oo, async (e) => {
					try {
						await r.addToPlaylist(t.id, e), i += 1;
					} catch {}
				});
			} finally {
				I.value = !1;
			}
			let a = n.length - i;
			i > 0 && j.success(M("bulk.addedCount", {
				count: i,
				total: String(i),
				name: t.name
			})), a > 0 && j.error(M("bulk.failedCount", {
				count: a,
				total: String(a)
			})), F.mode.value ? F.toggleMode() : F.clear();
		}
		let sr = t(() => P.viewMode === "list"), cr = t(() => P.viewMode === "backdrop"), V = t(() => P.viewMode === "table"), H = t(() => V.value && O.items.length > 0), lr = t(() => O.total > 0 ? O.total + 1 : -1), ur = { gridTemplateColumns: et }, dr = nt(180), ei = nt(300), ni = nt(180), ri = t(() => sr.value || cr.value || V.value ? so : void 0), ii = t(() => sr.value ? dr : cr.value ? ei : V.value ? ni : void 0), ai = g(null), oi = g([]), si = null, ci = t(() => oi.value.some((e) => e.count > 0));
		async function li() {
			si?.abort();
			let e = new AbortController();
			si = e;
			let t = O.queryParams, n = await ca(E.value, {
				field: O.sort,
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
			e.signal.aborted || (oi.value = n.buckets);
		}
		function ui(e) {
			ai.value?.scrollToIndex(e);
		}
		let di = g(null), U = g(!1), ta = g(!1), na = g(null), { inspectorItem: ra, inspectorOpen: ia, openInspector: W } = ct();
		function G(e) {
			di.value = e, U.value = !0;
		}
		function oa() {
			q();
		}
		function sa(e) {
			O.items = O.items.map((t) => t?.id === e.id ? e : t), j.success(M("library.posterUpdated", { name: e.name }));
		}
		let K = t(() => {
			let e = D.params.id;
			return Array.isArray(e) ? e[0] : e ?? "";
		}), co = t(() => k.byId(K.value)?.name ?? "Library");
		rn(() => k.byId(K.value)?.name);
		let lo = t(() => k.byId(K.value)?.type === "music");
		function uo() {
			lo.value && O.sort === "name" ? O.setSort("artist") : !lo.value && O.sort === "artist" && O.setSort("name");
		}
		b(lo, () => {
			if (!K.value || O.libraryId !== K.value) return;
			let e = O.sort;
			uo(), O.sort !== e && (O.reset(), O.fetchMedia(E.value));
		});
		function es() {
			if (!K.value) return;
			let e = O.sort;
			O.clearFilters(), O.setLibraryId(K.value), O.setTopLevel(!0), ts(), uo(), O.reset(), O.fetchMedia(E.value), O.sort === e && li();
		}
		function ts() {
			let e = D.query.actors, t = Array.isArray(e) ? e.filter((e) => !!e) : e ? [e] : [];
			t.length && O.setActors(t);
			let n = D.query.genres, r = Array.isArray(n) ? n.filter((e) => !!e) : n ? [n] : [];
			r.length && O.setGenres(r);
			let i = D.query.companies, a = Array.isArray(i) ? i.filter((e) => !!e) : i ? [i] : [];
			a.length && O.setCompanies(a);
			let o = Array.isArray(D.query.match) ? D.query.match[0] : D.query.match;
			(o === "matched" || o === "unmatched") && O.setMatchStatus(o);
		}
		function q() {
			O.reset(), O.fetchMedia(E.value), li();
		}
		m(() => {
			k.load(E.value), es();
		}), b(K, es), b(E, q), b(() => O.sort, () => {
			li();
		}), b(() => dn.epoch, () => {
			O.cancelScheduled(), O.clearCache(), R.value = null, B.value = !1, q();
		}), p(() => {
			O.setLibraryId(void 0), O.setTopLevel(!1), O.clearFilters(), O.reset();
		});
		function ns() {
			q();
		}
		function rs(e, t) {
			O.ensureRange(E.value, e, t);
		}
		function is(e, t) {
			rt?.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		function as(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function J(e) {
			let t = er.begin();
			try {
				let n = new lt({ baseUrl: E.value }), r = await ut(n, E.value, e, ln.resumeMap, t.signal);
				if (t.stale()) return;
				if (!r) {
					j.info(M("library.nothingToPlay"));
					return;
				}
				is("player", r.id);
			} catch (e) {
				if (t.stale() || as(e)) return;
				j.error(en(e, M("library.unknownError"), un?.locale));
			}
		}
		function Y() {}
		function X(e) {
			rt?.hasRoute("media") && is("media", e.id);
		}
		function Z(e) {
			N.isWatched(e.id) ? j.success(M("library.markedWatched", { name: e.name })) : j.info(M("library.markedUnwatched", { name: e.name }));
		}
		function os(e) {
			di.value = e, U.value = !0;
		}
		function ss(e) {
			na.value = e, ta.value = !0;
		}
		let cs = null, Q = g(null);
		function $(e) {
			Q.value = e;
		}
		async function ls() {
			let e = Q.value;
			if (Q.value = null, !e) return;
			cs?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			cs = t;
			let n = () => t !== cs;
			try {
				if (await new lt({ baseUrl: E.value }).deleteMediaItem(e.id), n()) return;
				O.items = O.items.filter((t) => t?.id !== e.id), j.success(M("library.itemRemoved", { name: e.name }));
			} catch (t) {
				if (n() || as(t)) return;
				j.error(M("library.itemRemoveFailed", { name: e.name }), { message: en(t, M("library.unknownError"), un?.locale) });
			}
		}
		return (t, c) => (h(), i("div", la, [
			K.value ? (h(), i("section", ua, [
				a("div", da, [
					a("h1", eo, v(co.value), 1),
					a("span", to, v(y(M)("library.titlesCount", {
						count: y(O).total,
						total: y(O).total.toLocaleString()
					})), 1),
					y(O).items.length > 0 || y(F).active.value ? (h(), n(ot, {
						key: 0,
						class: "library-select-toggle",
						size: "sm",
						variant: "ghost",
						onClick: c[0] ||= (e) => y(F).toggleMode()
					}, {
						default: x(() => [o(v(y(F).mode.value ? y(M)("bulk.done") : y(M)("bulk.selectMode")), 1)]),
						_: 1
					})) : r("", !0)
				]),
				s(it, {
					"show-artist-sort": lo.value,
					onChange: ns
				}, null, 8, ["show-artist-sort"]),
				y(O).error ? (h(), n(at, {
					key: 0,
					icon: "alert",
					title: y(M)("library.loadTitlesError"),
					description: y(O).error,
					role: "alert"
				}, {
					actions: x(() => [s(ot, {
						variant: "solid",
						size: "sm",
						"left-icon": "rewind",
						onClick: q
					}, {
						default: x(() => [...c[7] ||= [o("Retry", -1)]]),
						_: 1
					})]),
					_: 1
				}, 8, ["title", "description"])) : (h(), i("div", {
					key: 1,
					class: "library-table",
					role: H.value ? "table" : void 0,
					"aria-label": H.value ? `${co.value} titles` : void 0,
					"aria-rowcount": H.value ? lr.value : void 0
				}, [H.value ? (h(), i("div", ro, [a("div", {
					class: "library-table__head-row",
					role: "row",
					"aria-rowindex": "1",
					style: ur
				}, [(h(!0), i(e, null, _(y(tt), (e, t) => (h(), i("span", {
					key: e.label,
					class: d(["library-table__head-cell", { "library-table__head-cell--hidden": t === 0 }]),
					role: "columnheader"
				}, v(e.label), 3))), 128))])])) : r("", !0), s(T, {
					ref_key: "gridRef",
					ref: ai,
					"data-view-mode": y(P).viewMode,
					"grid-role": H.value ? "rowgroup" : void 0,
					items: y(O).items,
					total: y(O).total,
					loading: y(O).loading && y(O).items.length === 0,
					"loading-more": y(O).loading && y(O).items.length > 0,
					"has-more": y(O).hasMore,
					"can-match": y(A).isAdmin,
					columns: ri.value,
					"row-height": ii.value,
					onNeedRange: rs,
					onPlay: J,
					onWatchlist: Y,
					onInfo: X,
					onMatch: G,
					onMarkWatched: Z,
					onRefresh: os,
					onEditMetadata: G,
					onExploreData: y(W),
					onChoosePoster: ss,
					onRemove: $
				}, {
					card: x(({ item: e, index: t }) => [a("div", io, [y(F).active.value ? (h(), i("input", {
						key: 0,
						type: "checkbox",
						class: "grid-cell__select",
						checked: y(F).has(e.id),
						"aria-label": y(F).has(e.id) ? y(M)("bulk.deselectItem", { name: e.name }) : y(M)("bulk.selectItem", { name: e.name }),
						onClick: S((n) => function(e, t, n) {
							F.toggle(e, t, n instanceof MouseEvent && n.shiftKey, L.value);
						}(e.id, t, n), ["stop"])
					}, null, 8, ao)) : r("", !0), sr.value ? (h(), n(tr, {
						key: 1,
						item: e,
						"can-match": y(A).isAdmin,
						onPlay: J,
						onWatchlist: Y,
						onInfo: X,
						onMatch: G,
						onMarkWatched: Z,
						onRefresh: os,
						onChoosePoster: ss,
						onRemove: $,
						onEditMetadata: G,
						onExploreData: y(W)
					}, null, 8, [
						"item",
						"can-match",
						"onExploreData"
					])) : cr.value ? (h(), n(ti, {
						key: 2,
						item: e,
						"can-match": y(A).isAdmin,
						onPlay: J,
						onWatchlist: Y,
						onInfo: X,
						onMatch: G,
						onMarkWatched: Z,
						onRefresh: os,
						onChoosePoster: ss,
						onRemove: $,
						onEditMetadata: G,
						onExploreData: y(W)
					}, null, 8, [
						"item",
						"can-match",
						"onExploreData"
					])) : V.value ? (h(), n(ea, {
						key: 3,
						item: e,
						index: t,
						"can-match": y(A).isAdmin,
						onPlay: J,
						onWatchlist: Y,
						onInfo: X,
						onMatch: G,
						onMarkWatched: Z,
						onRefresh: os,
						onChoosePoster: ss,
						onRemove: $,
						onEditMetadata: G,
						onExploreData: y(W)
					}, null, 8, [
						"item",
						"index",
						"can-match",
						"onExploreData"
					])) : (h(), n(de, {
						key: 4,
						item: e,
						"can-match": y(A).isAdmin,
						onPlay: J,
						onWatchlist: Y,
						onInfo: X,
						onMatch: G,
						onMarkWatched: Z,
						onRefresh: os,
						onChoosePoster: ss,
						onRemove: $,
						onEditMetadata: G,
						onExploreData: y(W)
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
				y(F).active.value ? (h(), n(cn, {
					key: 2,
					count: y(F).count.value,
					total: y(O).items.length,
					busy: I.value,
					actions: nr,
					playlists: R.value,
					"playlists-loading": z.value,
					"playlists-error": B.value,
					onSelectAll: c[1] ||= (e) => y(F).selectAll(L.value),
					onClear: c[2] ||= (e) => y(F).clear(),
					onRequestPlaylists: ir,
					onMarkWatched: ar,
					onAddToPlaylist: or
				}, null, 8, [
					"count",
					"total",
					"busy",
					"playlists",
					"playlists-loading",
					"playlists-error"
				])) : r("", !0),
				ci.value ? (h(), n(aa, {
					key: 3,
					buckets: oi.value,
					onJump: ui
				}, null, 8, ["buckets"])) : r("", !0)
			])) : (h(), n(at, {
				key: 0,
				icon: "alert",
				title: "Library not found",
				description: "No library was specified."
			})),
			y(A).isAdmin ? (h(), n(y(f), {
				key: 2,
				modelValue: U.value,
				"onUpdate:modelValue": c[3] ||= (e) => U.value = e,
				item: di.value,
				onApplied: oa
			}, null, 8, ["modelValue", "item"])) : r("", !0),
			y(A).isAdmin ? (h(), n(y(te), {
				key: 3,
				modelValue: ta.value,
				"onUpdate:modelValue": c[4] ||= (e) => ta.value = e,
				item: na.value,
				onApplied: sa
			}, null, 8, ["modelValue", "item"])) : r("", !0),
			s(st, {
				open: Q.value !== null,
				message: Q.value ? `Remove “${Q.value.name}” from the library? This cannot be undone.` : "",
				"confirm-label": "Remove",
				danger: "",
				"onUpdate:open": c[5] ||= (e) => {
					e || (Q.value = null);
				},
				onConfirm: ls
			}, null, 8, ["open", "message"]),
			y(A).isAdmin ? (h(), n(y(ne), {
				key: 4,
				modelValue: y(ia),
				"onUpdate:modelValue": c[6] ||= (e) => u(ia) ? ia.value = e : null,
				item: y(ra)
			}, null, 8, ["modelValue", "item"])) : r("", !0)
		]));
	}
}), [["__scopeId", "data-v-1a1c7400"]]);
export { co as default };

//# sourceMappingURL=LibraryPage-R2Nw7Cgt.js.map