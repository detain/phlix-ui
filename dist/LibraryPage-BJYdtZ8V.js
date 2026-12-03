import { n as e } from "./useApiBase-DXTBY90j.js";
import { t } from "./useMediaStore-BERJqfcn.js";
import { t as n } from "./useLibrariesStore-C_UU-2N6.js";
import { t as r } from "./useAuthStore-qIPIj4zB.js";
import { n as i } from "./ThumbRating-Blv5p17m.js";
import { a } from "./usePreferencesStore-DsvUnnJJ.js";
import { r as o } from "./useProfileStore-BiWjffhy.js";
import { i as s, n as c, r as l, t as u } from "./MediaGrid-dxw8pUWQ.js";
import { r as d, t as ee } from "./MediaCard-Cqn3aiLf.js";
import { f } from "./messages-Ca6dwCDv.js";
import { t as p } from "./useImageSrc-CSM61b-l.js";
import { t as m } from "./safeUrl-CQ7fJ9pi.js";
import { t as te } from "./FilterBar-DL6EdAfV.js";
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
var De = ["aria-label"], P = { class: "media-list-row__poster" }, F = { class: "media-list-row__body" }, Oe = { class: "media-list-row__title" }, ke = ["href", "onClick"], I = ["href"], Ae = { class: "media-list-row__meta" }, L = {
	key: 0,
	class: "numeric"
}, R = {
	key: 1,
	class: "media-list-row__dot"
}, z = {
	key: 2,
	class: "media-list-row__cert"
}, je = {
	key: 3,
	class: "media-list-row__dot"
}, B = {
	key: 4,
	class: "numeric"
}, V = {
	key: 0,
	class: "media-list-row__overview"
}, Me = {
	key: 1,
	class: "media-list-row__overview media-list-row__overview--empty"
}, Ne = /*#__PURE__*/ f(/* @__PURE__ */ C({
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
				}, O(e.item.name), 9, ke)]),
				_: 1
			}, 8, ["to"])) : (T(), b("a", {
				key: 1,
				href: a.value,
				class: "media-list-row__link"
			}, O(e.item.name), 9, I))]),
			x("div", Ae, [
				e.item.year ? (T(), b("span", L, O(e.item.year), 1)) : y("", !0),
				e.item.year && (e.item.rating || e.item.runtime) ? (T(), b("span", R)) : y("", !0),
				e.item.rating ? (T(), b("span", z, O(e.item.rating), 1)) : y("", !0),
				e.item.rating && e.item.runtime ? (T(), b("span", je)) : y("", !0),
				e.item.runtime ? (T(), b("span", B, O(e.item.runtime) + "m", 1)) : y("", !0),
				(T(!0), b(g, null, D(s.value, (e) => (T(), b("span", {
					key: e,
					class: "media-list-row__genre"
				}, O(e), 1))), 128))
			]),
			e.item.overview ? (T(), b("p", V, O(e.item.overview), 1)) : (T(), b("p", Me, " No description yet. "))
		])], 12, De));
	}
}), [["__scopeId", "data-v-89a50aa9"]]), Pe = ["aria-label"], Fe = ["data-wash"], Ie = ["src", "srcset"], Le = { class: "media-backdrop-row__poster" }, Re = { class: "media-backdrop-row__body" }, ze = { class: "media-backdrop-row__title" }, H = ["href", "onClick"], U = ["href"], Be = { class: "media-backdrop-row__meta" }, Ve = {
	key: 0,
	class: "numeric"
}, He = {
	key: 1,
	class: "media-backdrop-row__dot"
}, Ue = {
	key: 2,
	class: "media-backdrop-row__cert"
}, We = {
	key: 3,
	class: "media-backdrop-row__dot"
}, Ge = {
	key: 4,
	class: "numeric"
}, Ke = {
	key: 0,
	class: "media-backdrop-row__overview"
}, qe = {
	key: 1,
	class: "media-backdrop-row__overview media-backdrop-row__overview--empty"
}, Je = /*#__PURE__*/ f(/* @__PURE__ */ C({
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
			}, null, 42, Ie)) : (T(), b("div", {
				key: 1,
				class: "media-backdrop-row__ambient",
				style: w(f.value)
			}, null, 4)), i[10] ||= x("div", { class: "media-backdrop-row__scrim" }, null, -1)], 10, Fe)) : y("", !0),
			x("div", Le, [S(ee, {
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
			x("div", Re, [
				x("h3", ze, [k(o) ? (T(), v(k(M), {
					key: 0,
					to: s.value,
					custom: ""
				}, {
					default: j(({ navigate: t }) => [x("a", {
						href: s.value,
						class: "media-backdrop-row__link",
						onClick: t
					}, O(e.item.name), 9, H)]),
					_: 1
				}, 8, ["to"])) : (T(), b("a", {
					key: 1,
					href: s.value,
					class: "media-backdrop-row__link"
				}, O(e.item.name), 9, U))]),
				x("div", Be, [
					e.item.year ? (T(), b("span", Ve, O(e.item.year), 1)) : y("", !0),
					e.item.year && (e.item.rating || e.item.runtime) ? (T(), b("span", He)) : y("", !0),
					e.item.rating ? (T(), b("span", Ue, O(e.item.rating), 1)) : y("", !0),
					e.item.rating && e.item.runtime ? (T(), b("span", We)) : y("", !0),
					e.item.runtime ? (T(), b("span", Ge, O(e.item.runtime) + "m", 1)) : y("", !0),
					(T(!0), b(g, null, D(oe.value, (e) => (T(), b("span", {
						key: e,
						class: "media-backdrop-row__genre"
					}, O(e), 1))), 128))
				]),
				e.item.overview ? (T(), b("p", Ke, O(e.item.overview), 1)) : (T(), b("p", qe, " No description yet. "))
			])
		], 12, Pe));
	}
}), [["__scopeId", "data-v-54e36cb9"]]), Ye = ["aria-label", "aria-rowindex"], Xe = {
	class: "media-table-row__cell media-table-row__cell--poster",
	role: "cell"
}, Ze = {
	class: "media-table-row__cell media-table-row__cell--title",
	role: "cell"
}, Qe = { class: "media-table-row__title" }, $e = ["href", "onClick"], et = ["href"], W = {
	class: "media-table-row__cell media-table-row__cell--year numeric",
	role: "cell"
}, tt = {
	class: "media-table-row__cell media-table-row__cell--rating",
	role: "cell"
}, nt = {
	key: 0,
	class: "media-table-row__cert"
}, rt = {
	class: "media-table-row__cell media-table-row__cell--runtime numeric",
	role: "cell"
}, it = {
	class: "media-table-row__cell media-table-row__cell--genres",
	role: "cell"
}, at = /*#__PURE__*/ f(/* @__PURE__ */ C({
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
			gridTemplateColumns: l
		})), c = _(() => n.item.genres?.slice(0, 3) ?? []);
		return (t, n) => (T(), b("div", {
			class: "media-table-row",
			role: "row",
			"aria-label": e.item.name,
			"aria-rowindex": o.value,
			style: w(s.value)
		}, [
			x("div", Xe, [S(ee, {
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
			x("div", Ze, [x("h3", Qe, [k(i) ? (T(), v(k(M), {
				key: 0,
				to: a.value,
				custom: ""
			}, {
				default: j(({ navigate: t }) => [x("a", {
					href: a.value,
					class: "media-table-row__link",
					onClick: t
				}, O(e.item.name), 9, $e)]),
				_: 1
			}, 8, ["to"])) : (T(), b("a", {
				key: 1,
				href: a.value,
				class: "media-table-row__link"
			}, O(e.item.name), 9, et))])]),
			x("div", W, O(e.item.year ?? "—"), 1),
			x("div", tt, [e.item.rating ? (T(), b("span", nt, O(e.item.rating), 1)) : (T(), b(g, { key: 1 }, [ve("—")], 64))]),
			x("div", rt, O(e.item.runtime ? `${e.item.runtime}m` : "—"), 1),
			x("div", it, [(T(!0), b(g, null, D(c.value, (e) => (T(), b("span", {
				key: e,
				class: "media-table-row__genre"
			}, O(e), 1))), 128)), c.value.length === 0 ? (T(), b(g, { key: 0 }, [ve("—")], 64)) : y("", !0)])
		], 12, Ye));
	}
}), [["__scopeId", "data-v-dcad01bb"]]), G = ["aria-label"], K = [
	"disabled",
	"aria-label",
	"onClick"
], ot = { class: "index-rail__label" }, st = {
	class: "index-rail__full",
	"aria-hidden": "true"
}, ct = /*#__PURE__*/ f(/* @__PURE__ */ C({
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
		}, [x("span", ot, O(t.label), 1), x("span", st, O(t.label), 1)], 10, K))), 128))], 8, G));
	}
}), [["__scopeId", "data-v-a3a44bb9"]]), q = /* @__PURE__ */ new Map();
function lt(e) {
	for (let [t, n] of q) e - n.ts >= 3e5 && q.delete(t);
	for (; q.size >= 64;) {
		let e = null, t = Infinity;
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
function ut(e) {
	return typeof e == "object" && !!e && "name" in e && e.name === "AbortError";
}
async function dt(e, t, n) {
	let r = new ce({ baseUrl: e }), i = new URLSearchParams();
	i.set("field", t.field), t.order && i.set("order", t.order), t.libraryId && i.set("libraryId", t.libraryId), t.query && i.set("search", t.query), t.topLevel && i.set("topLevel", "1"), t.yearMin !== void 0 && i.set("yearFrom", String(t.yearMin)), t.yearMax !== void 0 && i.set("yearTo", String(t.yearMax)), t.match && i.set("match", t.match), t.genres?.forEach((e) => i.append("genres[]", e)), t.ratings?.forEach((e) => i.append("ratings[]", String(e))), t.actors?.forEach((e) => i.append("actors[]", e)), t.studios?.forEach((e) => i.append("companies[]", e));
	let a = await r.get(`/api/v1/media/index?${i.toString()}`, void 0, n);
	return {
		field: a.field ?? t.field,
		buckets: Array.isArray(a.buckets) ? a.buckets : [],
		total: typeof a.total == "number" ? a.total : 0
	};
}
async function ft(e, t, n) {
	let r = J(e, t), i = q.get(r);
	if (i && Date.now() - i.ts < 3e5) return i.data;
	try {
		let i = await dt(e, t, n);
		return lt(Date.now()), q.set(r, {
			data: i,
			ts: Date.now()
		}), i;
	} catch (e) {
		return n?.aborted || ut(e) ? {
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
var pt = { class: "library-page" }, mt = {
	key: 1,
	class: "library"
}, ht = { class: "library-header" }, gt = { class: "library-title" }, _t = { class: "library-count numeric" }, vt = [
	"role",
	"aria-label",
	"aria-rowcount"
], yt = {
	key: 0,
	class: "library-table__head",
	role: "rowgroup"
}, bt = {
	class: "grid-cell",
	role: "presentation"
}, xt = [
	"checked",
	"aria-label",
	"onClick"
], St = 6, Ct = 1, wt = /*#__PURE__*/ f(/* @__PURE__ */ C({
	__name: "LibraryPage",
	setup(f) {
		let p = e(), m = Te(), C = Ee(), w = t(), M = n(), N = r(), De = de(), P = fe(), { t: F } = me(), Oe = ye("phlixConfig", null), ke = i(), I = a(), Ae = o(), L = ge(), R = E(!1), z = _(() => w.items.map((e) => e.id)), je = ["add-to-playlist", "mark-watched"], B = E(null), V = E(!1);
		A(z, (e) => L.prune(e), { flush: "post" });
		function Me() {
			return new ce({ baseUrl: p.value });
		}
		async function Pe() {
			if (!(V.value || B.value !== null)) {
				V.value = !0;
				try {
					let e = await Me().getPlaylists();
					B.value = e.filter((e) => d(e.created_by, N.user?.id ?? null, N.isAdmin)).sort((e, t) => e.name.localeCompare(t.name));
				} catch {
					B.value = [];
				} finally {
					V.value = !1;
				}
			}
		}
		async function Fe() {
			if (R.value) return;
			let e = L.order(z.value).filter((e) => !ke.isWatched(e));
			if (e.length === 0) {
				P.info(F("bulk.alreadyWatched"));
				return;
			}
			R.value = !0;
			try {
				await he(e, St, (e) => ke.toggleWatched(e, p.value));
			} finally {
				R.value = !1;
			}
			let t = e.filter((e) => ke.isWatched(e)).length, n = e.length - t;
			t > 0 && P.success(F("bulk.markWatchedCount", {
				count: t,
				total: String(t)
			})), n > 0 && P.error(F("bulk.failedCount", {
				count: n,
				total: String(n)
			})), L.mode.value ? L.toggleMode() : L.clear();
		}
		async function Ie(e) {
			if (R.value) return;
			let t = (B.value ?? []).find((t) => t.id === e), n = L.order(z.value);
			if (!t || n.length === 0) return;
			R.value = !0;
			let r = Me(), i = 0;
			try {
				await he(n, St, async (e) => {
					try {
						await r.addToPlaylist(t.id, e), i += 1;
					} catch {}
				});
			} finally {
				R.value = !1;
			}
			let a = n.length - i;
			i > 0 && P.success(F("bulk.addedCount", {
				count: i,
				total: String(i),
				name: t.name
			})), a > 0 && P.error(F("bulk.failedCount", {
				count: a,
				total: String(a)
			})), L.mode.value ? L.toggleMode() : L.clear();
		}
		function Le(e, t, n) {
			L.toggle(e, t, n instanceof MouseEvent && n.shiftKey, z.value);
		}
		let Re = _(() => I.viewMode === "list"), ze = _(() => I.viewMode === "backdrop"), H = _(() => I.viewMode === "table"), U = _(() => H.value && w.items.length > 0), Be = _(() => w.total > 0 ? w.total + 1 : -1), Ve = { gridTemplateColumns: l }, He = s(180), Ue = s(300), We = s(180), Ge = _(() => Re.value || ze.value || H.value ? Ct : void 0), Ke = _(() => Re.value ? He : ze.value ? Ue : H.value ? We : void 0), qe = E(null), Ye = E([]), Xe = null, Ze = _(() => Ye.value.some((e) => e.count > 0));
		async function Qe() {
			Xe?.abort();
			let e = new AbortController();
			Xe = e;
			let t = w.queryParams, n = await ft(p.value, {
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
			e.signal.aborted || (Ye.value = n.buckets);
		}
		function $e(e) {
			qe.value?.scrollToIndex(e);
		}
		let et = E(null), W = E(!1), tt = E(!1), nt = E(null), { inspectorItem: rt, inspectorOpen: it, openInspector: G } = se();
		function K(e) {
			et.value = e, W.value = !0;
		}
		function ot() {
			Y();
		}
		function st(e) {
			w.items = w.items.map((t) => t.id === e.id ? e : t), P.success(F("library.posterUpdated", { name: e.name }));
		}
		let q = _(() => {
			let e = m.params.id;
			return Array.isArray(e) ? e[0] : e ?? "";
		}), lt = _(() => M.byId(q.value)?.name ?? "Library");
		pe(() => M.byId(q.value)?.name);
		let J = _(() => M.byId(q.value)?.type === "music");
		function ut() {
			J.value && w.sort === "name" ? w.setSort("artist") : !J.value && w.sort === "artist" && w.setSort("name");
		}
		A(J, () => {
			if (!q.value || w.libraryId !== q.value) return;
			let e = w.sort;
			ut(), w.sort !== e && (w.reset(), w.fetchMedia(p.value));
		});
		function dt() {
			q.value && (w.clearFilters(), w.setLibraryId(q.value), w.setTopLevel(!0), wt(), ut(), w.reset(), w.fetchMedia(p.value), Qe());
		}
		function wt() {
			let e = m.query.actors, t = Array.isArray(e) ? e.filter((e) => !!e) : e ? [e] : [];
			t.length && w.setActors(t);
			let n = m.query.genres, r = Array.isArray(n) ? n.filter((e) => !!e) : n ? [n] : [];
			r.length && w.setGenres(r);
			let i = m.query.companies, a = Array.isArray(i) ? i.filter((e) => !!e) : i ? [i] : [];
			a.length && w.setCompanies(a);
			let o = Array.isArray(m.query.match) ? m.query.match[0] : m.query.match;
			(o === "matched" || o === "unmatched") && w.setMatchStatus(o);
		}
		function Y() {
			w.reset(), w.fetchMedia(p.value), Qe();
		}
		Ce(() => {
			M.load(p.value), dt();
		}), A(q, dt), A(p, Y), A(() => w.sort, () => {
			Qe();
		}), A(() => Ae.epoch, () => {
			w.cancelScheduled(), w.clearCache(), Y();
		}), Se(() => {
			w.setLibraryId(void 0), w.setTopLevel(!1), w.clearFilters(), w.reset();
		});
		function Tt() {
			Y();
		}
		function Et(e, t) {
			w.ensureRange(p.value, e, t);
		}
		function Dt(e, t) {
			C?.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		let Ot = null;
		function kt(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function X(e) {
			Ot?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			Ot = t;
			let n = () => t !== Ot;
			try {
				let r = new ce({ baseUrl: p.value }), i = await le(r, p.value, e, De.resumeMap, t?.signal);
				if (n()) return;
				if (!i) {
					P.info(F("library.nothingToPlay"));
					return;
				}
				Dt("player", i.id);
			} catch (e) {
				if (n() || kt(e)) return;
				P.error(ue(e, F("library.unknownError"), Oe?.locale));
			}
		}
		function Z() {}
		function Q(e) {
			C?.hasRoute("media") && Dt("media", e.id);
		}
		function At(e) {
			ke.isWatched(e.id) ? P.success(F("library.markedWatched", { name: e.name })) : P.info(F("library.markedUnwatched", { name: e.name }));
		}
		function jt(e) {
			et.value = e, W.value = !0;
		}
		function Mt(e) {
			nt.value = e, tt.value = !0;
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
				if (n() || kt(t)) return;
				P.error(F("library.itemRemoveFailed", { name: e.name }), { message: t instanceof Error ? t.message : F("library.unknownError") });
			}
		}
		return (e, t) => (T(), b("div", pt, [
			q.value ? (T(), b("section", mt, [
				x("div", ht, [
					x("h1", gt, O(lt.value), 1),
					x("span", _t, O(k(F)("library.titlesCount", {
						count: k(w).total,
						total: k(w).total.toLocaleString()
					})), 1),
					k(w).items.length > 0 || k(L).active.value ? (T(), v(h, {
						key: 0,
						class: "library-select-toggle",
						size: "sm",
						variant: "ghost",
						onClick: t[0] ||= (e) => k(L).toggleMode()
					}, {
						default: j(() => [ve(O(k(L).mode.value ? k(F)("bulk.done") : k(F)("bulk.selectMode")), 1)]),
						_: 1
					})) : y("", !0)
				]),
				S(te, {
					"show-artist-sort": J.value,
					onChange: Tt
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
						onClick: Y
					}, {
						default: j(() => [...t[7] ||= [ve("Retry", -1)]]),
						_: 1
					})]),
					_: 1
				}, 8, ["title", "description"])) : (T(), b("div", {
					key: 1,
					class: "library-table",
					role: U.value ? "table" : void 0,
					"aria-label": U.value ? `${lt.value} titles` : void 0,
					"aria-rowcount": U.value ? Be.value : void 0
				}, [U.value ? (T(), b("div", yt, [x("div", {
					class: "library-table__head-row",
					role: "row",
					"aria-rowindex": "1",
					style: Ve
				}, [(T(!0), b(g, null, D(k(c), (e, t) => (T(), b("span", {
					key: e.label,
					class: xe(["library-table__head-cell", { "library-table__head-cell--hidden": t === 0 }]),
					role: "columnheader"
				}, O(e.label), 3))), 128))])])) : y("", !0), S(u, {
					ref_key: "gridRef",
					ref: qe,
					"data-view-mode": k(I).viewMode,
					"grid-role": U.value ? "rowgroup" : void 0,
					items: k(w).items,
					total: k(w).total,
					loading: k(w).loading && k(w).items.length === 0,
					"loading-more": k(w).loading && k(w).items.length > 0,
					"has-more": k(w).hasMore,
					"can-match": k(N).isAdmin,
					columns: Ge.value,
					"row-height": Ke.value,
					onNeedRange: Et,
					onPlay: X,
					onWatchlist: Z,
					onInfo: Q,
					onMatch: K,
					onMarkWatched: At,
					onRefresh: jt,
					onEditMetadata: K,
					onExploreData: k(G),
					onChoosePoster: Mt,
					onRemove: Pt
				}, {
					card: j(({ item: e, index: t }) => [x("div", bt, [k(L).active.value ? (T(), b("input", {
						key: 0,
						type: "checkbox",
						class: "grid-cell__select",
						checked: k(L).has(e.id),
						"aria-label": k(L).has(e.id) ? k(F)("bulk.deselectItem", { name: e.name }) : k(F)("bulk.selectItem", { name: e.name }),
						onClick: we((n) => Le(e.id, t, n), ["stop"])
					}, null, 8, xt)) : y("", !0), Re.value ? (T(), v(Ne, {
						key: 1,
						item: e,
						"can-match": k(N).isAdmin,
						onPlay: X,
						onWatchlist: Z,
						onInfo: Q,
						onMatch: K,
						onMarkWatched: At,
						onRefresh: jt,
						onChoosePoster: Mt,
						onRemove: Pt,
						onEditMetadata: K,
						onExploreData: k(G)
					}, null, 8, [
						"item",
						"can-match",
						"onExploreData"
					])) : ze.value ? (T(), v(Je, {
						key: 2,
						item: e,
						"can-match": k(N).isAdmin,
						onPlay: X,
						onWatchlist: Z,
						onInfo: Q,
						onMatch: K,
						onMarkWatched: At,
						onRefresh: jt,
						onChoosePoster: Mt,
						onRemove: Pt,
						onEditMetadata: K,
						onExploreData: k(G)
					}, null, 8, [
						"item",
						"can-match",
						"onExploreData"
					])) : H.value ? (T(), v(at, {
						key: 3,
						item: e,
						index: t,
						"can-match": k(N).isAdmin,
						onPlay: X,
						onWatchlist: Z,
						onInfo: Q,
						onMatch: K,
						onMarkWatched: At,
						onRefresh: jt,
						onChoosePoster: Mt,
						onRemove: Pt,
						onEditMetadata: K,
						onExploreData: k(G)
					}, null, 8, [
						"item",
						"index",
						"can-match",
						"onExploreData"
					])) : (T(), v(ee, {
						key: 4,
						item: e,
						"can-match": k(N).isAdmin,
						onPlay: X,
						onWatchlist: Z,
						onInfo: Q,
						onMatch: K,
						onMarkWatched: At,
						onRefresh: jt,
						onChoosePoster: Mt,
						onRemove: Pt,
						onEditMetadata: K,
						onExploreData: k(G)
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
				])], 8, vt)),
				k(L).active.value ? (T(), v(_e, {
					key: 2,
					count: k(L).count.value,
					total: k(w).items.length,
					busy: R.value,
					actions: je,
					playlists: B.value,
					"playlists-loading": V.value,
					onSelectAll: t[1] ||= (e) => k(L).selectAll(z.value),
					onClear: t[2] ||= (e) => k(L).clear(),
					onRequestPlaylists: Pe,
					onMarkWatched: Fe,
					onAddToPlaylist: Ie
				}, null, 8, [
					"count",
					"total",
					"busy",
					"playlists",
					"playlists-loading"
				])) : y("", !0),
				Ze.value ? (T(), v(ct, {
					key: 3,
					buckets: Ye.value,
					onJump: $e
				}, null, 8, ["buckets"])) : y("", !0)
			])) : (T(), v(ne, {
				key: 0,
				icon: "alert",
				title: "Library not found",
				description: "No library was specified."
			})),
			k(N).isAdmin ? (T(), v(re, {
				key: 2,
				modelValue: W.value,
				"onUpdate:modelValue": t[3] ||= (e) => W.value = e,
				item: et.value,
				onApplied: ot
			}, null, 8, ["modelValue", "item"])) : y("", !0),
			k(N).isAdmin ? (T(), v(ie, {
				key: 3,
				modelValue: tt.value,
				"onUpdate:modelValue": t[4] ||= (e) => tt.value = e,
				item: nt.value,
				onApplied: st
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
				modelValue: k(it),
				"onUpdate:modelValue": t[6] ||= (e) => be(it) ? it.value = e : null,
				item: k(rt)
			}, null, 8, ["modelValue", "item"])) : y("", !0)
		]));
	}
}), [["__scopeId", "data-v-3249287b"]]);
export { wt as default };

//# sourceMappingURL=LibraryPage-BJYdtZ8V.js.map