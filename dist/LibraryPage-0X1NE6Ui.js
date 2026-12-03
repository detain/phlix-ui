import { n as e } from "./useApiBase-DXTBY90j.js";
import { t } from "./useMediaStore-BERJqfcn.js";
import { t as n } from "./useLibrariesStore-C_UU-2N6.js";
import { t as r } from "./useAuthStore-qIPIj4zB.js";
import { n as i } from "./ThumbRating-Blv5p17m.js";
import { a } from "./usePreferencesStore-DsvUnnJJ.js";
import { r as o } from "./useProfileStore-BiWjffhy.js";
import { t as s } from "./MediaGrid-j6yQXdp6.js";
import { r as c, t as ee } from "./MediaCard-scXICxiY.js";
import { a as l, n as u, t as d } from "./virtual-grid-I6U7_iMI.js";
import { f } from "./messages-Ca6dwCDv.js";
import { t as p } from "./useImageSrc-CSM61b-l.js";
import { t as m } from "./safeUrl-CQ7fJ9pi.js";
import { t as te } from "./FilterBar-oBlbykOc.js";
import { t as ne } from "./EmptyState-Cz57Fqfn.js";
import { t as h } from "./Button-Cw7aBDq5.js";
import { t as re } from "./MetadataMatchModal-DtJmpFcX.js";
import { t as ie } from "./PosterPicker-BnQJVIVM.js";
import { t as ae } from "./ConfirmDialog-DG4AvfRS.js";
import { n as oe, t as se } from "./useItemInspector-Djb0MBmF.js";
import { t as ce } from "./client-CUJH-9ca.js";
import { r as le } from "./useResolvePlayable-C1Fgbq2a.js";
import { r as ue } from "./wireErrors-CnJPI8tG.js";
import { a as de } from "./usePlayerStore-D92xJDuV.js";
import { t as fe } from "./useToastStore-C4gUSEOn.js";
import { i as pe } from "./usePageTitle-j6j9gAmo.js";
import { n as me } from "./useMessages-ToYaSjFX.js";
import { n as he, r as ge, t as _e } from "./BulkActionBar-lht1P5WO.js";
import { Fragment as g, computed as _, createBlock as v, createCommentVNode as y, createElementBlock as b, createElementVNode as x, createTextVNode as ve, createVNode as S, defineComponent as C, inject as ye, isRef as be, normalizeClass as xe, normalizeStyle as w, onBeforeUnmount as Se, onMounted as Ce, openBlock as T, ref as E, renderList as D, toDisplayString as O, unref as k, watch as A, withCtx as j, withModifiers as we } from "vue";
import { RouterLink as M, routerKey as N, useRoute as Te, useRouter as Ee } from "vue-router";
// src/components/MediaListRow.vue?vue&type=script&setup=true&lang.ts
var De = ["aria-label"], P = { class: "media-list-row__poster" }, F = { class: "media-list-row__body" }, Oe = { class: "media-list-row__title" }, I = ["href", "onClick"], L = ["href"], ke = { class: "media-list-row__meta" }, R = {
	key: 0,
	class: "numeric"
}, z = {
	key: 1,
	class: "media-list-row__dot"
}, B = {
	key: 2,
	class: "media-list-row__cert"
}, Ae = {
	key: 3,
	class: "media-list-row__dot"
}, V = {
	key: 4,
	class: "numeric"
}, H = {
	key: 0,
	class: "media-list-row__overview"
}, je = {
	key: 1,
	class: "media-list-row__overview media-list-row__overview--empty"
}, Me = /*#__PURE__*/ f(/* @__PURE__ */ C({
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
		let n = e, r = t, i = ye(N, null), a = _(() => `/app/media/${n.item.id}`), o = _(() => ({
			height: "180px",
			gridTemplateColumns: "120px minmax(0, 1fr)"
		})), s = _(() => n.item.genres?.slice(0, 3) ?? []);
		return (t, n) => (T(), b("article", {
			class: "media-list-row",
			style: w(o.value),
			"aria-label": e.item.name
		}, [x("div", P, [S(ee, {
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
		}, null, 8, ["item", "can-match"])]), x("div", F, [
			x("h3", Oe, [k(i) ? (T(), v(k(M), {
				key: 0,
				to: a.value,
				custom: ""
			}, {
				default: j(({ navigate: t }) => [x("a", {
					href: a.value,
					class: "media-list-row__link",
					onClick: t
				}, O(e.item.name), 9, I)]),
				_: 1
			}, 8, ["to"])) : (T(), b("a", {
				key: 1,
				href: a.value,
				class: "media-list-row__link"
			}, O(e.item.name), 9, L))]),
			x("div", ke, [
				e.item.year ? (T(), b("span", R, O(e.item.year), 1)) : y("", !0),
				e.item.year && (e.item.rating || e.item.runtime) ? (T(), b("span", z)) : y("", !0),
				e.item.rating ? (T(), b("span", B, O(e.item.rating), 1)) : y("", !0),
				e.item.rating && e.item.runtime ? (T(), b("span", Ae)) : y("", !0),
				e.item.runtime ? (T(), b("span", V, O(e.item.runtime) + "m", 1)) : y("", !0),
				(T(!0), b(g, null, D(s.value, (e) => (T(), b("span", {
					key: e,
					class: "media-list-row__genre"
				}, O(e), 1))), 128))
			]),
			e.item.overview ? (T(), b("p", H, O(e.item.overview), 1)) : (T(), b("p", je, " No description yet. "))
		])], 12, De));
	}
}), [["__scopeId", "data-v-89a50aa9"]]), Ne = ["aria-label"], Pe = ["data-wash"], Fe = ["src", "srcset"], Ie = { class: "media-backdrop-row__poster" }, Le = { class: "media-backdrop-row__body" }, Re = { class: "media-backdrop-row__title" }, U = ["href", "onClick"], W = ["href"], ze = { class: "media-backdrop-row__meta" }, Be = {
	key: 0,
	class: "numeric"
}, Ve = {
	key: 1,
	class: "media-backdrop-row__dot"
}, He = {
	key: 2,
	class: "media-backdrop-row__cert"
}, Ue = {
	key: 3,
	class: "media-backdrop-row__dot"
}, We = {
	key: 4,
	class: "numeric"
}, Ge = {
	key: 0,
	class: "media-backdrop-row__overview"
}, Ke = {
	key: 1,
	class: "media-backdrop-row__overview media-backdrop-row__overview--empty"
}, qe = /*#__PURE__*/ f(/* @__PURE__ */ C({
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
		let { imgSrc: n, imgSrcset: r } = p(), i = e, a = t, o = ye(N, null), s = _(() => `/app/media/${i.item.id}`), c = _(() => i.item.backdrop_url ?? null), l = _(() => i.item.backdrop_srcset ?? null), u = _(() => c.value !== null || l.value !== null), d = _(() => u.value ? null : i.item.poster_url ?? null), f = _(() => d.value ? { backgroundImage: `url("${m(n(d.value))}")` } : {}), te = _(() => u.value || d.value !== null), ne = _(() => u.value ? "backdrop" : d.value ? "ambient" : null), h = E(!1), re = E(null);
		function ie() {
			h.value = !0;
		}
		Ce(() => {
			re.value?.complete && (h.value = !0);
		}), A([c, l], () => {
			h.value = !1;
		});
		let ae = _(() => ({
			height: "300px",
			"--backdrop-row-poster": "200px",
			"--backdrop-row-poster-narrow": "120px"
		})), oe = _(() => i.item.genres?.slice(0, 3) ?? []);
		return (t, i) => (T(), b("article", {
			class: "media-backdrop-row",
			style: w(ae.value),
			"aria-label": e.item.name
		}, [
			te.value ? (T(), b("div", {
				key: 0,
				class: xe(["media-backdrop-row__wash", `media-backdrop-row__wash--${ne.value}`]),
				"data-wash": ne.value,
				"aria-hidden": "true"
			}, [u.value ? (T(), b("img", {
				key: 0,
				ref_key: "imgEl",
				ref: re,
				class: xe(["media-backdrop-row__img", { "is-loaded": h.value }]),
				loading: "lazy",
				src: k(n)(c.value) || void 0,
				srcset: k(r)(l.value) || void 0,
				sizes: "calc(100vw - 40px)",
				alt: "",
				decoding: "async",
				onLoad: ie
			}, null, 42, Fe)) : (T(), b("div", {
				key: 1,
				class: "media-backdrop-row__ambient",
				style: w(f.value)
			}, null, 4)), i[10] ||= x("div", { class: "media-backdrop-row__scrim" }, null, -1)], 10, Pe)) : y("", !0),
			x("div", Ie, [S(ee, {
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
			x("div", Le, [
				x("h3", Re, [k(o) ? (T(), v(k(M), {
					key: 0,
					to: s.value,
					custom: ""
				}, {
					default: j(({ navigate: t }) => [x("a", {
						href: s.value,
						class: "media-backdrop-row__link",
						onClick: t
					}, O(e.item.name), 9, U)]),
					_: 1
				}, 8, ["to"])) : (T(), b("a", {
					key: 1,
					href: s.value,
					class: "media-backdrop-row__link"
				}, O(e.item.name), 9, W))]),
				x("div", ze, [
					e.item.year ? (T(), b("span", Be, O(e.item.year), 1)) : y("", !0),
					e.item.year && (e.item.rating || e.item.runtime) ? (T(), b("span", Ve)) : y("", !0),
					e.item.rating ? (T(), b("span", He, O(e.item.rating), 1)) : y("", !0),
					e.item.rating && e.item.runtime ? (T(), b("span", Ue)) : y("", !0),
					e.item.runtime ? (T(), b("span", We, O(e.item.runtime) + "m", 1)) : y("", !0),
					(T(!0), b(g, null, D(oe.value, (e) => (T(), b("span", {
						key: e,
						class: "media-backdrop-row__genre"
					}, O(e), 1))), 128))
				]),
				e.item.overview ? (T(), b("p", Ge, O(e.item.overview), 1)) : (T(), b("p", Ke, " No description yet. "))
			])
		], 12, Ne));
	}
}), [["__scopeId", "data-v-54e36cb9"]]), Je = ["aria-label", "aria-rowindex"], Ye = {
	class: "media-table-row__cell media-table-row__cell--poster",
	role: "cell"
}, Xe = {
	class: "media-table-row__cell media-table-row__cell--title",
	role: "cell"
}, Ze = { class: "media-table-row__title" }, Qe = ["href", "onClick"], $e = ["href"], G = {
	class: "media-table-row__cell media-table-row__cell--year numeric",
	role: "cell"
}, et = {
	class: "media-table-row__cell media-table-row__cell--rating",
	role: "cell"
}, tt = {
	key: 0,
	class: "media-table-row__cert"
}, nt = {
	class: "media-table-row__cell media-table-row__cell--runtime numeric",
	role: "cell"
}, rt = {
	class: "media-table-row__cell media-table-row__cell--genres",
	role: "cell"
}, it = /*#__PURE__*/ f(/* @__PURE__ */ C({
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
		let n = e, r = t, i = ye(N, null), a = _(() => `/app/media/${n.item.id}`), o = _(() => Math.max(0, Math.trunc(n.index)) + 2), s = _(() => ({
			height: "180px",
			gridTemplateColumns: u
		})), c = _(() => n.item.genres?.slice(0, 3) ?? []);
		return (t, n) => (T(), b("div", {
			class: "media-table-row",
			role: "row",
			"aria-label": e.item.name,
			"aria-rowindex": o.value,
			style: w(s.value)
		}, [
			x("div", Ye, [S(ee, {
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
			x("div", Xe, [x("h3", Ze, [k(i) ? (T(), v(k(M), {
				key: 0,
				to: a.value,
				custom: ""
			}, {
				default: j(({ navigate: t }) => [x("a", {
					href: a.value,
					class: "media-table-row__link",
					onClick: t
				}, O(e.item.name), 9, Qe)]),
				_: 1
			}, 8, ["to"])) : (T(), b("a", {
				key: 1,
				href: a.value,
				class: "media-table-row__link"
			}, O(e.item.name), 9, $e))])]),
			x("div", G, O(e.item.year ?? "—"), 1),
			x("div", et, [e.item.rating ? (T(), b("span", tt, O(e.item.rating), 1)) : (T(), b(g, { key: 1 }, [ve("—")], 64))]),
			x("div", nt, O(e.item.runtime ? `${e.item.runtime}m` : "—"), 1),
			x("div", rt, [(T(!0), b(g, null, D(c.value, (e) => (T(), b("span", {
				key: e,
				class: "media-table-row__genre"
			}, O(e), 1))), 128)), c.value.length === 0 ? (T(), b(g, { key: 0 }, [ve("—")], 64)) : y("", !0)])
		], 12, Je));
	}
}), [["__scopeId", "data-v-dcad01bb"]]), K = ["aria-label"], q = [
	"disabled",
	"aria-label",
	"onClick"
], at = { class: "index-rail__label" }, ot = {
	class: "index-rail__full",
	"aria-hidden": "true"
}, st = /*#__PURE__*/ f(/* @__PURE__ */ C({
	__name: "IndexRail",
	props: {
		buckets: {},
		cssPrefix: { default: "index-rail" },
		navLabel: { default: "Jump to a bucket" }
	},
	emits: ["jump"],
	setup(e, { emit: t }) {
		let n = t;
		return (t, r) => (T(), b("nav", {
			class: "index-rail",
			"aria-label": e.navLabel
		}, [(T(!0), b(g, null, D(e.buckets, (t) => (T(), b("button", {
			key: t.key,
			type: "button",
			class: xe([`${e.cssPrefix}__btn`, { "is-empty": t.count === 0 }]),
			disabled: t.count === 0,
			"aria-label": t.ariaLabel ?? `Jump to ${t.label} (${t.count})`,
			onClick: (e) => n("jump", t.offset)
		}, [x("span", at, O(t.label), 1), x("span", ot, O(t.label), 1)], 10, q))), 128))], 8, K));
	}
}), [["__scopeId", "data-v-a3a44bb9"]]), J = /* @__PURE__ */ new Map();
function ct(e) {
	for (let [t, n] of J) e - n.ts >= 3e5 && J.delete(t);
	for (; J.size >= 64;) {
		let e = null, t = Infinity;
		for (let [n, r] of J) r.ts < t && (t = r.ts, e = n);
		if (e === null) break;
		J.delete(e);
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
function lt(e) {
	return typeof e == "object" && !!e && "name" in e && e.name === "AbortError";
}
async function ut(e, t, n) {
	let r = new ce({ baseUrl: e }), i = new URLSearchParams();
	i.set("field", t.field), t.order && i.set("order", t.order), t.libraryId && i.set("libraryId", t.libraryId), t.query && i.set("search", t.query), t.topLevel && i.set("topLevel", "1"), t.yearMin !== void 0 && i.set("yearFrom", String(t.yearMin)), t.yearMax !== void 0 && i.set("yearTo", String(t.yearMax)), t.match && i.set("match", t.match), t.genres?.forEach((e) => i.append("genres[]", e)), t.ratings?.forEach((e) => i.append("ratings[]", String(e))), t.actors?.forEach((e) => i.append("actors[]", e)), t.studios?.forEach((e) => i.append("companies[]", e));
	let a = await r.get(`/api/v1/media/index?${i.toString()}`, void 0, n);
	return {
		field: a.field ?? t.field,
		buckets: Array.isArray(a.buckets) ? a.buckets : [],
		total: typeof a.total == "number" ? a.total : 0
	};
}
async function dt(e, t, n) {
	let r = Y(e, t), i = J.get(r);
	if (i && Date.now() - i.ts < 3e5) return i.data;
	try {
		let i = await ut(e, t, n);
		return ct(Date.now()), J.set(r, {
			data: i,
			ts: Date.now()
		}), i;
	} catch (e) {
		return n?.aborted || lt(e) ? {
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
var ft = { class: "library-page" }, pt = {
	key: 1,
	class: "library"
}, mt = { class: "library-header" }, ht = { class: "library-title" }, gt = { class: "library-count numeric" }, _t = [
	"role",
	"aria-label",
	"aria-rowcount"
], vt = {
	key: 0,
	class: "library-table__head",
	role: "rowgroup"
}, yt = {
	class: "grid-cell",
	role: "presentation"
}, bt = [
	"checked",
	"aria-label",
	"onClick"
], xt = 6, St = 1, Ct = /*#__PURE__*/ f(/* @__PURE__ */ C({
	__name: "LibraryPage",
	setup(f) {
		let p = e(), m = Te(), C = Ee(), w = t(), M = n(), N = r(), De = de(), P = fe(), { t: F } = me(), Oe = ye("phlixConfig", null), I = i(), L = a(), ke = o(), R = ge(), z = E(!1), B = _(() => w.items.map((e) => e.id)), Ae = ["add-to-playlist", "mark-watched"], V = E(null), H = E(!1);
		A(B, (e) => R.prune(e), { flush: "post" });
		function je() {
			return new ce({ baseUrl: p.value });
		}
		async function Ne() {
			if (!(H.value || V.value !== null)) {
				H.value = !0;
				try {
					let e = await je().getPlaylists();
					V.value = e.filter((e) => c(e.created_by, N.user?.id ?? null, N.isAdmin)).sort((e, t) => e.name.localeCompare(t.name));
				} catch {
					V.value = [];
				} finally {
					H.value = !1;
				}
			}
		}
		async function Pe() {
			if (z.value) return;
			let e = R.order(B.value).filter((e) => !I.isWatched(e));
			if (e.length === 0) {
				P.info(F("bulk.alreadyWatched"));
				return;
			}
			z.value = !0;
			try {
				await he(e, xt, (e) => I.toggleWatched(e, p.value));
			} finally {
				z.value = !1;
			}
			let t = e.filter((e) => I.isWatched(e)).length, n = e.length - t;
			t > 0 && P.success(F("bulk.markWatchedCount", {
				count: t,
				total: String(t)
			})), n > 0 && P.error(F("bulk.failedCount", {
				count: n,
				total: String(n)
			})), R.mode.value ? R.toggleMode() : R.clear();
		}
		async function Fe(e) {
			if (z.value) return;
			let t = (V.value ?? []).find((t) => t.id === e), n = R.order(B.value);
			if (!t || n.length === 0) return;
			z.value = !0;
			let r = je(), i = 0;
			try {
				await he(n, xt, async (e) => {
					try {
						await r.addToPlaylist(t.id, e), i += 1;
					} catch {}
				});
			} finally {
				z.value = !1;
			}
			let a = n.length - i;
			i > 0 && P.success(F("bulk.addedCount", {
				count: i,
				total: String(i),
				name: t.name
			})), a > 0 && P.error(F("bulk.failedCount", {
				count: a,
				total: String(a)
			})), R.mode.value ? R.toggleMode() : R.clear();
		}
		function Ie(e, t, n) {
			R.toggle(e, t, n instanceof MouseEvent && n.shiftKey, B.value);
		}
		let Le = _(() => L.viewMode === "list"), Re = _(() => L.viewMode === "backdrop"), U = _(() => L.viewMode === "table"), W = _(() => U.value && w.items.length > 0), ze = _(() => w.total > 0 ? w.total + 1 : -1), Be = { gridTemplateColumns: u }, Ve = l(180), He = l(300), Ue = l(180), We = _(() => Le.value || Re.value || U.value ? St : void 0), Ge = _(() => Le.value ? Ve : Re.value ? He : U.value ? Ue : void 0), Ke = E(null), Je = E([]), Ye = null, Xe = _(() => Je.value.some((e) => e.count > 0));
		async function Ze() {
			Ye?.abort();
			let e = new AbortController();
			Ye = e;
			let t = w.queryParams, n = await dt(p.value, {
				field: w.sort,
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
			e.signal.aborted || (Je.value = n.buckets);
		}
		function Qe(e) {
			Ke.value?.scrollToIndex(e);
		}
		let $e = E(null), G = E(!1), et = E(!1), tt = E(null), { inspectorItem: nt, inspectorOpen: rt, openInspector: K } = se();
		function q(e) {
			$e.value = e, G.value = !0;
		}
		function at() {
			X();
		}
		function ot(e) {
			w.items = w.items.map((t) => t.id === e.id ? e : t), P.success(F("library.posterUpdated", { name: e.name }));
		}
		let J = _(() => {
			let e = m.params.id;
			return Array.isArray(e) ? e[0] : e ?? "";
		}), ct = _(() => M.byId(J.value)?.name ?? "Library");
		pe(() => M.byId(J.value)?.name);
		let Y = _(() => M.byId(J.value)?.type === "music");
		function lt() {
			Y.value && w.sort === "name" ? w.setSort("artist") : !Y.value && w.sort === "artist" && w.setSort("name");
		}
		A(Y, () => {
			if (!J.value || w.libraryId !== J.value) return;
			let e = w.sort;
			lt(), w.sort !== e && (w.reset(), w.fetchMedia(p.value));
		});
		function ut() {
			J.value && (w.clearFilters(), w.setLibraryId(J.value), w.setTopLevel(!0), Ct(), lt(), w.reset(), w.fetchMedia(p.value), Ze());
		}
		function Ct() {
			let e = m.query.actors, t = Array.isArray(e) ? e.filter((e) => !!e) : e ? [e] : [];
			t.length && w.setActors(t);
			let n = m.query.genres, r = Array.isArray(n) ? n.filter((e) => !!e) : n ? [n] : [];
			r.length && w.setGenres(r);
			let i = m.query.companies, a = Array.isArray(i) ? i.filter((e) => !!e) : i ? [i] : [];
			a.length && w.setCompanies(a);
			let o = Array.isArray(m.query.match) ? m.query.match[0] : m.query.match;
			(o === "matched" || o === "unmatched") && w.setMatchStatus(o);
		}
		function X() {
			w.reset(), w.fetchMedia(p.value), Ze();
		}
		Ce(() => {
			M.load(p.value), ut();
		}), A(J, ut), A(p, X), A(() => w.sort, () => {
			Ze();
		}), A(() => ke.epoch, () => {
			w.cancelScheduled(), w.clearCache(), X();
		}), Se(() => {
			w.setLibraryId(void 0), w.setTopLevel(!1), w.clearFilters(), w.reset();
		});
		function wt() {
			X();
		}
		function Tt(e, t) {
			w.ensureRange(p.value, e, t);
		}
		function Et(e, t) {
			C?.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		let Dt = null;
		function Ot(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function Z(e) {
			Dt?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			Dt = t;
			let n = () => t !== Dt;
			try {
				let r = new ce({ baseUrl: p.value }), i = await le(r, p.value, e, De.resumeMap, t?.signal);
				if (n()) return;
				if (!i) {
					P.info(F("library.nothingToPlay"));
					return;
				}
				Et("player", i.id);
			} catch (e) {
				if (n() || Ot(e)) return;
				P.error(ue(e, F("library.unknownError"), Oe?.locale));
			}
		}
		function Q() {}
		function kt(e) {
			C?.hasRoute("media") && Et("media", e.id);
		}
		function At(e) {
			I.isWatched(e.id) ? P.success(F("library.markedWatched", { name: e.name })) : P.info(F("library.markedUnwatched", { name: e.name }));
		}
		function jt(e) {
			$e.value = e, G.value = !0;
		}
		function Mt(e) {
			tt.value = e, et.value = !0;
		}
		let Nt = null, $ = E(null);
		function Pt(e) {
			$.value = e;
		}
		async function Ft() {
			let e = $.value;
			if ($.value = null, !e) return;
			Nt?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			Nt = t;
			let n = () => t !== Nt;
			try {
				if (await new ce({ baseUrl: p.value }).deleteMediaItem(e.id), n()) return;
				w.items = w.items.filter((t) => t.id !== e.id), P.success(F("library.itemRemoved", { name: e.name }));
			} catch (t) {
				if (n() || Ot(t)) return;
				P.error(F("library.itemRemoveFailed", { name: e.name }), { message: t instanceof Error ? t.message : F("library.unknownError") });
			}
		}
		return (e, t) => (T(), b("div", ft, [
			J.value ? (T(), b("section", pt, [
				x("div", mt, [
					x("h1", ht, O(ct.value), 1),
					x("span", gt, O(k(F)("library.titlesCount", {
						count: k(w).total,
						total: k(w).total.toLocaleString()
					})), 1),
					k(w).items.length > 0 || k(R).active.value ? (T(), v(h, {
						key: 0,
						class: "library-select-toggle",
						size: "sm",
						variant: "ghost",
						onClick: t[0] ||= (e) => k(R).toggleMode()
					}, {
						default: j(() => [ve(O(k(R).mode.value ? k(F)("bulk.done") : k(F)("bulk.selectMode")), 1)]),
						_: 1
					})) : y("", !0)
				]),
				S(te, {
					"show-artist-sort": Y.value,
					onChange: wt
				}, null, 8, ["show-artist-sort"]),
				k(w).error ? (T(), v(ne, {
					key: 0,
					icon: "alert",
					title: k(F)("library.loadTitlesError"),
					description: k(w).error
				}, {
					actions: j(() => [S(h, {
						variant: "solid",
						size: "sm",
						"left-icon": "rewind",
						onClick: X
					}, {
						default: j(() => [...t[7] ||= [ve("Retry", -1)]]),
						_: 1
					})]),
					_: 1
				}, 8, ["title", "description"])) : (T(), b("div", {
					key: 1,
					class: "library-table",
					role: W.value ? "table" : void 0,
					"aria-label": W.value ? `${ct.value} titles` : void 0,
					"aria-rowcount": W.value ? ze.value : void 0
				}, [W.value ? (T(), b("div", vt, [x("div", {
					class: "library-table__head-row",
					role: "row",
					"aria-rowindex": "1",
					style: Be
				}, [(T(!0), b(g, null, D(k(d), (e, t) => (T(), b("span", {
					key: e.label,
					class: xe(["library-table__head-cell", { "library-table__head-cell--hidden": t === 0 }]),
					role: "columnheader"
				}, O(e.label), 3))), 128))])])) : y("", !0), S(s, {
					ref_key: "gridRef",
					ref: Ke,
					"data-view-mode": k(L).viewMode,
					"grid-role": W.value ? "rowgroup" : void 0,
					items: k(w).items,
					total: k(w).total,
					loading: k(w).loading && k(w).items.length === 0,
					"loading-more": k(w).loading && k(w).items.length > 0,
					"has-more": k(w).hasMore,
					"can-match": k(N).isAdmin,
					columns: We.value,
					"row-height": Ge.value,
					onNeedRange: Tt,
					onPlay: Z,
					onWatchlist: Q,
					onInfo: kt,
					onMatch: q,
					onMarkWatched: At,
					onRefresh: jt,
					onEditMetadata: q,
					onExploreData: k(K),
					onChoosePoster: Mt,
					onRemove: Pt
				}, {
					card: j(({ item: e, index: t }) => [x("div", yt, [k(R).active.value ? (T(), b("input", {
						key: 0,
						type: "checkbox",
						class: "grid-cell__select",
						checked: k(R).has(e.id),
						"aria-label": k(R).has(e.id) ? k(F)("bulk.deselectItem", { name: e.name }) : k(F)("bulk.selectItem", { name: e.name }),
						onClick: we((n) => Ie(e.id, t, n), ["stop"])
					}, null, 8, bt)) : y("", !0), Le.value ? (T(), v(Me, {
						key: 1,
						item: e,
						"can-match": k(N).isAdmin,
						onPlay: Z,
						onWatchlist: Q,
						onInfo: kt,
						onMatch: q,
						onMarkWatched: At,
						onRefresh: jt,
						onChoosePoster: Mt,
						onRemove: Pt,
						onEditMetadata: q,
						onExploreData: k(K)
					}, null, 8, [
						"item",
						"can-match",
						"onExploreData"
					])) : Re.value ? (T(), v(qe, {
						key: 2,
						item: e,
						"can-match": k(N).isAdmin,
						onPlay: Z,
						onWatchlist: Q,
						onInfo: kt,
						onMatch: q,
						onMarkWatched: At,
						onRefresh: jt,
						onChoosePoster: Mt,
						onRemove: Pt,
						onEditMetadata: q,
						onExploreData: k(K)
					}, null, 8, [
						"item",
						"can-match",
						"onExploreData"
					])) : U.value ? (T(), v(it, {
						key: 3,
						item: e,
						index: t,
						"can-match": k(N).isAdmin,
						onPlay: Z,
						onWatchlist: Q,
						onInfo: kt,
						onMatch: q,
						onMarkWatched: At,
						onRefresh: jt,
						onChoosePoster: Mt,
						onRemove: Pt,
						onEditMetadata: q,
						onExploreData: k(K)
					}, null, 8, [
						"item",
						"index",
						"can-match",
						"onExploreData"
					])) : (T(), v(ee, {
						key: 4,
						item: e,
						"can-match": k(N).isAdmin,
						onPlay: Z,
						onWatchlist: Q,
						onInfo: kt,
						onMatch: q,
						onMarkWatched: At,
						onRefresh: jt,
						onChoosePoster: Mt,
						onRemove: Pt,
						onEditMetadata: q,
						onExploreData: k(K)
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
				])], 8, _t)),
				k(R).active.value ? (T(), v(_e, {
					key: 2,
					count: k(R).count.value,
					total: k(w).items.length,
					busy: z.value,
					actions: Ae,
					playlists: V.value,
					"playlists-loading": H.value,
					onSelectAll: t[1] ||= (e) => k(R).selectAll(B.value),
					onClear: t[2] ||= (e) => k(R).clear(),
					onRequestPlaylists: Ne,
					onMarkWatched: Pe,
					onAddToPlaylist: Fe
				}, null, 8, [
					"count",
					"total",
					"busy",
					"playlists",
					"playlists-loading"
				])) : y("", !0),
				Xe.value ? (T(), v(st, {
					key: 3,
					buckets: Je.value,
					onJump: Qe
				}, null, 8, ["buckets"])) : y("", !0)
			])) : (T(), v(ne, {
				key: 0,
				icon: "alert",
				title: "Library not found",
				description: "No library was specified."
			})),
			k(N).isAdmin ? (T(), v(re, {
				key: 2,
				modelValue: G.value,
				"onUpdate:modelValue": t[3] ||= (e) => G.value = e,
				item: $e.value,
				onApplied: at
			}, null, 8, ["modelValue", "item"])) : y("", !0),
			k(N).isAdmin ? (T(), v(ie, {
				key: 3,
				modelValue: et.value,
				"onUpdate:modelValue": t[4] ||= (e) => et.value = e,
				item: tt.value,
				onApplied: ot
			}, null, 8, ["modelValue", "item"])) : y("", !0),
			S(ae, {
				open: $.value !== null,
				message: $.value ? `Remove “${$.value.name}” from the library? This cannot be undone.` : "",
				"confirm-label": "Remove",
				danger: "",
				"onUpdate:open": t[5] ||= (e) => {
					e || ($.value = null);
				},
				onConfirm: Ft
			}, null, 8, ["open", "message"]),
			k(N).isAdmin ? (T(), v(oe, {
				key: 4,
				modelValue: k(rt),
				"onUpdate:modelValue": t[6] ||= (e) => be(rt) ? rt.value = e : null,
				item: k(nt)
			}, null, 8, ["modelValue", "item"])) : y("", !0)
		]));
	}
}), [["__scopeId", "data-v-3249287b"]]);
export { Ct as default };

//# sourceMappingURL=LibraryPage-0X1NE6Ui.js.map