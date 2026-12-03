import { n as e } from "./useApiBase-DXTBY90j.js";
import { t } from "./useMediaStore-CIugBLH2.js";
import { t as n } from "./useLibrariesStore-CEOE2dU7.js";
import { t as r } from "./useAuthStore-DOAQ3oEU.js";
import { n as i } from "./ThumbRating-CjHdNFlj.js";
import { a } from "./usePreferencesStore-C5XByv3M.js";
import { r as o } from "./useProfileStore-9CWK_Avo.js";
import { i as s, n as c, r as l, t as u } from "./MediaGrid-Buo26X4L.js";
import { r as d, t as ee } from "./MediaCard-B3dZeooP.js";
import { f } from "./messages-Ca6dwCDv.js";
import { t as p } from "./useImageSrc-CSM61b-l.js";
import { t as m } from "./safeUrl-CQ7fJ9pi.js";
import { t as te } from "./FilterBar-C1EMkjSd.js";
import { t as ne } from "./EmptyState-Cz57Fqfn.js";
import { t as h } from "./Button-Cw7aBDq5.js";
import { t as re } from "./MetadataMatchModal-IWFb29mh.js";
import { t as ie } from "./PosterPicker-C5vnC7Av.js";
import { t as ae } from "./ConfirmDialog-DG4AvfRS.js";
import { n as oe, t as se } from "./useItemInspector-Djb0MBmF.js";
import { t as ce } from "./client-B9-TpTBU.js";
import { r as le } from "./useResolvePlayable-C1Fgbq2a.js";
import { a as ue } from "./usePlayerStore-Ds65t_a3.js";
import { t as de } from "./useToastStore-C4gUSEOn.js";
import { i as fe } from "./usePageTitle-j6j9gAmo.js";
import { n as pe } from "./useMessages-ToYaSjFX.js";
import { n as me, r as he, t as ge } from "./BulkActionBar-Dlq5D4hA.js";
import { Fragment as g, computed as _, createBlock as v, createCommentVNode as y, createElementBlock as b, createElementVNode as x, createTextVNode as _e, createVNode as S, defineComponent as C, inject as w, isRef as ve, normalizeClass as ye, normalizeStyle as T, onBeforeUnmount as be, onMounted as xe, openBlock as E, ref as D, renderList as Se, toDisplayString as O, unref as k, watch as A, withCtx as j, withModifiers as Ce } from "vue";
import { RouterLink as M, routerKey as we, useRoute as Te, useRouter as Ee } from "vue-router";
// src/components/MediaListRow.vue?vue&type=script&setup=true&lang.ts
var N = ["aria-label"], P = { class: "media-list-row__poster" }, F = { class: "media-list-row__body" }, I = { class: "media-list-row__title" }, De = ["href", "onClick"], L = ["href"], R = { class: "media-list-row__meta" }, z = {
	key: 0,
	class: "numeric"
}, Oe = {
	key: 1,
	class: "media-list-row__dot"
}, B = {
	key: 2,
	class: "media-list-row__cert"
}, V = {
	key: 3,
	class: "media-list-row__dot"
}, ke = {
	key: 4,
	class: "numeric"
}, Ae = {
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
		let n = e, r = t, i = w(we, null), a = _(() => `/app/media/${n.item.id}`), o = _(() => ({
			height: "180px",
			gridTemplateColumns: "120px minmax(0, 1fr)"
		})), s = _(() => n.item.genres?.slice(0, 3) ?? []);
		return (t, n) => (E(), b("article", {
			class: "media-list-row",
			style: T(o.value),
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
			x("h3", I, [k(i) ? (E(), v(k(M), {
				key: 0,
				to: a.value,
				custom: ""
			}, {
				default: j(({ navigate: t }) => [x("a", {
					href: a.value,
					class: "media-list-row__link",
					onClick: t
				}, O(e.item.name), 9, De)]),
				_: 1
			}, 8, ["to"])) : (E(), b("a", {
				key: 1,
				href: a.value,
				class: "media-list-row__link"
			}, O(e.item.name), 9, L))]),
			x("div", R, [
				e.item.year ? (E(), b("span", z, O(e.item.year), 1)) : y("", !0),
				e.item.year && (e.item.rating || e.item.runtime) ? (E(), b("span", Oe)) : y("", !0),
				e.item.rating ? (E(), b("span", B, O(e.item.rating), 1)) : y("", !0),
				e.item.rating && e.item.runtime ? (E(), b("span", V)) : y("", !0),
				e.item.runtime ? (E(), b("span", ke, O(e.item.runtime) + "m", 1)) : y("", !0),
				(E(!0), b(g, null, Se(s.value, (e) => (E(), b("span", {
					key: e,
					class: "media-list-row__genre"
				}, O(e), 1))), 128))
			]),
			e.item.overview ? (E(), b("p", Ae, O(e.item.overview), 1)) : (E(), b("p", je, " No description yet. "))
		])], 12, N));
	}
}), [["__scopeId", "data-v-89a50aa9"]]), Ne = ["aria-label"], Pe = ["data-wash"], Fe = ["src", "srcset"], Ie = { class: "media-backdrop-row__poster" }, H = { class: "media-backdrop-row__body" }, U = { class: "media-backdrop-row__title" }, Le = ["href", "onClick"], Re = ["href"], ze = { class: "media-backdrop-row__meta" }, Be = {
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
		let { imgSrc: n, imgSrcset: r } = p(), i = e, a = t, o = w(we, null), s = _(() => `/app/media/${i.item.id}`), c = _(() => i.item.backdrop_url ?? null), l = _(() => i.item.backdrop_srcset ?? null), u = _(() => c.value !== null || l.value !== null), d = _(() => u.value ? null : i.item.poster_url ?? null), f = _(() => d.value ? { backgroundImage: `url("${m(n(d.value))}")` } : {}), te = _(() => u.value || d.value !== null), ne = _(() => u.value ? "backdrop" : d.value ? "ambient" : null), h = D(!1), re = D(null);
		function ie() {
			h.value = !0;
		}
		xe(() => {
			re.value?.complete && (h.value = !0);
		}), A([c, l], () => {
			h.value = !1;
		});
		let ae = _(() => ({
			height: "300px",
			"--backdrop-row-poster": "200px",
			"--backdrop-row-poster-narrow": "120px"
		})), oe = _(() => i.item.genres?.slice(0, 3) ?? []);
		return (t, i) => (E(), b("article", {
			class: "media-backdrop-row",
			style: T(ae.value),
			"aria-label": e.item.name
		}, [
			te.value ? (E(), b("div", {
				key: 0,
				class: ye(["media-backdrop-row__wash", `media-backdrop-row__wash--${ne.value}`]),
				"data-wash": ne.value,
				"aria-hidden": "true"
			}, [u.value ? (E(), b("img", {
				key: 0,
				ref_key: "imgEl",
				ref: re,
				class: ye(["media-backdrop-row__img", { "is-loaded": h.value }]),
				loading: "lazy",
				src: k(n)(c.value) || void 0,
				srcset: k(r)(l.value) || void 0,
				sizes: "calc(100vw - 40px)",
				alt: "",
				decoding: "async",
				onLoad: ie
			}, null, 42, Fe)) : (E(), b("div", {
				key: 1,
				class: "media-backdrop-row__ambient",
				style: T(f.value)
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
			x("div", H, [
				x("h3", U, [k(o) ? (E(), v(k(M), {
					key: 0,
					to: s.value,
					custom: ""
				}, {
					default: j(({ navigate: t }) => [x("a", {
						href: s.value,
						class: "media-backdrop-row__link",
						onClick: t
					}, O(e.item.name), 9, Le)]),
					_: 1
				}, 8, ["to"])) : (E(), b("a", {
					key: 1,
					href: s.value,
					class: "media-backdrop-row__link"
				}, O(e.item.name), 9, Re))]),
				x("div", ze, [
					e.item.year ? (E(), b("span", Be, O(e.item.year), 1)) : y("", !0),
					e.item.year && (e.item.rating || e.item.runtime) ? (E(), b("span", Ve)) : y("", !0),
					e.item.rating ? (E(), b("span", He, O(e.item.rating), 1)) : y("", !0),
					e.item.rating && e.item.runtime ? (E(), b("span", Ue)) : y("", !0),
					e.item.runtime ? (E(), b("span", We, O(e.item.runtime) + "m", 1)) : y("", !0),
					(E(!0), b(g, null, Se(oe.value, (e) => (E(), b("span", {
						key: e,
						class: "media-backdrop-row__genre"
					}, O(e), 1))), 128))
				]),
				e.item.overview ? (E(), b("p", Ge, O(e.item.overview), 1)) : (E(), b("p", Ke, " No description yet. "))
			])
		], 12, Ne));
	}
}), [["__scopeId", "data-v-54e36cb9"]]), Je = ["aria-label", "aria-rowindex"], Ye = {
	class: "media-table-row__cell media-table-row__cell--poster",
	role: "cell"
}, Xe = {
	class: "media-table-row__cell media-table-row__cell--title",
	role: "cell"
}, Ze = { class: "media-table-row__title" }, W = ["href", "onClick"], Qe = ["href"], $e = {
	class: "media-table-row__cell media-table-row__cell--year numeric",
	role: "cell"
}, et = {
	class: "media-table-row__cell media-table-row__cell--rating",
	role: "cell"
}, tt = {
	key: 0,
	class: "media-table-row__cert"
}, G = {
	class: "media-table-row__cell media-table-row__cell--runtime numeric",
	role: "cell"
}, K = {
	class: "media-table-row__cell media-table-row__cell--genres",
	role: "cell"
}, nt = /*#__PURE__*/ f(/* @__PURE__ */ C({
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
		let n = e, r = t, i = w(we, null), a = _(() => `/app/media/${n.item.id}`), o = _(() => Math.max(0, Math.trunc(n.index)) + 2), s = _(() => ({
			height: "180px",
			gridTemplateColumns: l
		})), c = _(() => n.item.genres?.slice(0, 3) ?? []);
		return (t, n) => (E(), b("div", {
			class: "media-table-row",
			role: "row",
			"aria-label": e.item.name,
			"aria-rowindex": o.value,
			style: T(s.value)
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
			x("div", Xe, [x("h3", Ze, [k(i) ? (E(), v(k(M), {
				key: 0,
				to: a.value,
				custom: ""
			}, {
				default: j(({ navigate: t }) => [x("a", {
					href: a.value,
					class: "media-table-row__link",
					onClick: t
				}, O(e.item.name), 9, W)]),
				_: 1
			}, 8, ["to"])) : (E(), b("a", {
				key: 1,
				href: a.value,
				class: "media-table-row__link"
			}, O(e.item.name), 9, Qe))])]),
			x("div", $e, O(e.item.year ?? "—"), 1),
			x("div", et, [e.item.rating ? (E(), b("span", tt, O(e.item.rating), 1)) : (E(), b(g, { key: 1 }, [_e("—")], 64))]),
			x("div", G, O(e.item.runtime ? `${e.item.runtime}m` : "—"), 1),
			x("div", K, [(E(!0), b(g, null, Se(c.value, (e) => (E(), b("span", {
				key: e,
				class: "media-table-row__genre"
			}, O(e), 1))), 128)), c.value.length === 0 ? (E(), b(g, { key: 0 }, [_e("—")], 64)) : y("", !0)])
		], 12, Je));
	}
}), [["__scopeId", "data-v-dcad01bb"]]), rt = ["aria-label"], it = [
	"disabled",
	"aria-label",
	"onClick"
], q = { class: "index-rail__label" }, at = {
	class: "index-rail__full",
	"aria-hidden": "true"
}, ot = /*#__PURE__*/ f(/* @__PURE__ */ C({
	__name: "IndexRail",
	props: {
		buckets: {},
		cssPrefix: { default: "index-rail" },
		navLabel: { default: "Jump to a bucket" }
	},
	emits: ["jump"],
	setup(e, { emit: t }) {
		let n = t;
		return (t, r) => (E(), b("nav", {
			class: "index-rail",
			"aria-label": e.navLabel
		}, [(E(!0), b(g, null, Se(e.buckets, (t) => (E(), b("button", {
			key: t.key,
			type: "button",
			class: ye([`${e.cssPrefix}__btn`, { "is-empty": t.count === 0 }]),
			disabled: t.count === 0,
			"aria-label": t.ariaLabel ?? `Jump to ${t.label} (${t.count})`,
			onClick: (e) => n("jump", t.offset)
		}, [x("span", q, O(t.label), 1), x("span", at, O(t.label), 1)], 10, it))), 128))], 8, rt));
	}
}), [["__scopeId", "data-v-a3a44bb9"]]), J = /* @__PURE__ */ new Map();
function st(e) {
	for (let [t, n] of J) e - n.ts >= 3e5 && J.delete(t);
	for (; J.size >= 64;) {
		let e = null, t = Infinity;
		for (let [n, r] of J) r.ts < t && (t = r.ts, e = n);
		if (e === null) break;
		J.delete(e);
	}
}
function ct(e, t) {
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
async function Y(e, t, n) {
	let r = new ce({ baseUrl: e }), i = new URLSearchParams();
	i.set("field", t.field), t.order && i.set("order", t.order), t.libraryId && i.set("libraryId", t.libraryId), t.query && i.set("search", t.query), t.topLevel && i.set("topLevel", "1"), t.yearMin !== void 0 && i.set("yearFrom", String(t.yearMin)), t.yearMax !== void 0 && i.set("yearTo", String(t.yearMax)), t.match && i.set("match", t.match), t.genres?.forEach((e) => i.append("genres[]", e)), t.ratings?.forEach((e) => i.append("ratings[]", String(e))), t.actors?.forEach((e) => i.append("actors[]", e)), t.studios?.forEach((e) => i.append("companies[]", e));
	let a = await r.get(`/api/v1/media/index?${i.toString()}`, void 0, n);
	return {
		field: a.field ?? t.field,
		buckets: Array.isArray(a.buckets) ? a.buckets : [],
		total: typeof a.total == "number" ? a.total : 0
	};
}
async function ut(e, t, n) {
	let r = ct(e, t), i = J.get(r);
	if (i && Date.now() - i.ts < 3e5) return i.data;
	try {
		let i = await Y(e, t, n);
		return st(Date.now()), J.set(r, {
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
var dt = { class: "library-page" }, ft = {
	key: 1,
	class: "library"
}, pt = { class: "library-header" }, mt = { class: "library-title" }, ht = { class: "library-count numeric" }, gt = [
	"role",
	"aria-label",
	"aria-rowcount"
], _t = {
	key: 0,
	class: "library-table__head",
	role: "rowgroup"
}, vt = {
	class: "grid-cell",
	role: "presentation"
}, yt = [
	"checked",
	"aria-label",
	"onClick"
], bt = 6, xt = 1, St = /*#__PURE__*/ f(/* @__PURE__ */ C({
	__name: "LibraryPage",
	setup(f) {
		let p = e(), m = Te(), C = Ee(), w = t(), T = n(), M = r(), we = ue(), N = de(), { t: P } = pe(), F = i(), I = a(), De = o(), L = he(), R = D(!1), z = _(() => w.items.map((e) => e.id)), Oe = ["add-to-playlist", "mark-watched"], B = D(null), V = D(!1);
		A(z, (e) => L.prune(e), { flush: "post" });
		function ke() {
			return new ce({ baseUrl: p.value });
		}
		async function Ae() {
			if (!(V.value || B.value !== null)) {
				V.value = !0;
				try {
					let e = await ke().getPlaylists();
					B.value = e.filter((e) => d(e.created_by, M.user?.id ?? null, M.isAdmin)).sort((e, t) => e.name.localeCompare(t.name));
				} catch {
					B.value = [];
				} finally {
					V.value = !1;
				}
			}
		}
		async function je() {
			if (R.value) return;
			let e = L.order(z.value).filter((e) => !F.isWatched(e));
			if (e.length === 0) {
				N.info(P("bulk.alreadyWatched"));
				return;
			}
			R.value = !0;
			try {
				await me(e, bt, (e) => F.toggleWatched(e, p.value));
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
		async function Ne(e) {
			if (R.value) return;
			let t = (B.value ?? []).find((t) => t.id === e), n = L.order(z.value);
			if (!t || n.length === 0) return;
			R.value = !0;
			let r = ke(), i = 0;
			try {
				await me(n, bt, async (e) => {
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
		function Pe(e, t, n) {
			L.toggle(e, t, n instanceof MouseEvent && n.shiftKey, z.value);
		}
		let Fe = _(() => I.viewMode === "list"), Ie = _(() => I.viewMode === "backdrop"), H = _(() => I.viewMode === "table"), U = _(() => H.value && w.items.length > 0), Le = _(() => w.total > 0 ? w.total + 1 : -1), Re = { gridTemplateColumns: l }, ze = s(180), Be = s(300), Ve = s(180), He = _(() => Fe.value || Ie.value || H.value ? xt : void 0), Ue = _(() => Fe.value ? ze : Ie.value ? Be : H.value ? Ve : void 0), We = D(null), Ge = D([]), Ke = null, Je = _(() => Ge.value.some((e) => e.count > 0));
		async function Ye() {
			Ke?.abort();
			let e = new AbortController();
			Ke = e;
			let t = w.queryParams, n = await ut(p.value, {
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
			e.signal.aborted || (Ge.value = n.buckets);
		}
		function Xe(e) {
			We.value?.scrollToIndex(e);
		}
		let Ze = D(null), W = D(!1), Qe = D(!1), $e = D(null), { inspectorItem: et, inspectorOpen: tt, openInspector: G } = se();
		function K(e) {
			Ze.value = e, W.value = !0;
		}
		function rt() {
			Y();
		}
		function it(e) {
			w.items = w.items.map((t) => t.id === e.id ? e : t), N.success(P("library.posterUpdated", { name: e.name }));
		}
		let q = _(() => {
			let e = m.params.id;
			return Array.isArray(e) ? e[0] : e ?? "";
		}), at = _(() => T.byId(q.value)?.name ?? "Library");
		fe(() => T.byId(q.value)?.name);
		let J = _(() => T.byId(q.value)?.type === "music");
		function st() {
			J.value && w.sort === "name" ? w.setSort("artist") : !J.value && w.sort === "artist" && w.setSort("name");
		}
		A(J, () => {
			if (!q.value || w.libraryId !== q.value) return;
			let e = w.sort;
			st(), w.sort !== e && (w.reset(), w.fetchMedia(p.value));
		});
		function ct() {
			q.value && (w.clearFilters(), w.setLibraryId(q.value), w.setTopLevel(!0), lt(), st(), w.reset(), w.fetchMedia(p.value), Ye());
		}
		function lt() {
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
			w.reset(), w.fetchMedia(p.value), Ye();
		}
		xe(() => {
			T.load(p.value), ct();
		}), A(q, ct), A(p, Y), A(() => w.sort, () => {
			Ye();
		}), A(() => De.epoch, () => {
			w.cancelScheduled(), w.clearCache(), Y();
		}), be(() => {
			w.setLibraryId(void 0), w.setTopLevel(!1), w.clearFilters(), w.reset();
		});
		function St() {
			Y();
		}
		function Ct(e, t) {
			w.ensureRange(p.value, e, t);
		}
		function wt(e, t) {
			C?.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		let Tt = null;
		function Et(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function X(e) {
			Tt?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			Tt = t;
			let n = () => t !== Tt;
			try {
				let r = new ce({ baseUrl: p.value }), i = await le(r, p.value, e, we.resumeMap, t?.signal);
				if (n()) return;
				if (!i) {
					N.info(P("library.nothingToPlay"));
					return;
				}
				wt("player", i.id);
			} catch (e) {
				if (n() || Et(e)) return;
				N.info(P("library.nothingToPlay"));
			}
		}
		function Z() {}
		function Q(e) {
			C?.hasRoute("media") && wt("media", e.id);
		}
		function Dt(e) {
			F.isWatched(e.id) ? N.success(P("library.markedWatched", { name: e.name })) : N.info(P("library.markedUnwatched", { name: e.name }));
		}
		function Ot(e) {
			Ze.value = e, W.value = !0;
		}
		function kt(e) {
			$e.value = e, Qe.value = !0;
		}
		let At = null, $ = D(null);
		function jt(e) {
			$.value = e;
		}
		async function Mt() {
			let e = $.value;
			if ($.value = null, !e) return;
			At?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			At = t;
			let n = () => t !== At;
			try {
				if (await new ce({ baseUrl: p.value }).deleteMediaItem(e.id), n()) return;
				w.items = w.items.filter((t) => t.id !== e.id), N.success(P("library.itemRemoved", { name: e.name }));
			} catch (t) {
				if (n() || Et(t)) return;
				N.error(P("library.itemRemoveFailed", { name: e.name }), { message: t instanceof Error ? t.message : P("library.unknownError") });
			}
		}
		return (e, t) => (E(), b("div", dt, [
			q.value ? (E(), b("section", ft, [
				x("div", pt, [
					x("h1", mt, O(at.value), 1),
					x("span", ht, O(k(P)("library.titlesCount", {
						count: k(w).total,
						total: k(w).total.toLocaleString()
					})), 1),
					k(w).items.length > 0 || k(L).active.value ? (E(), v(h, {
						key: 0,
						class: "library-select-toggle",
						size: "sm",
						variant: "ghost",
						onClick: t[0] ||= (e) => k(L).toggleMode()
					}, {
						default: j(() => [_e(O(k(L).mode.value ? k(P)("bulk.done") : k(P)("bulk.selectMode")), 1)]),
						_: 1
					})) : y("", !0)
				]),
				S(te, {
					"show-artist-sort": J.value,
					onChange: St
				}, null, 8, ["show-artist-sort"]),
				k(w).error ? (E(), v(ne, {
					key: 0,
					icon: "alert",
					title: k(P)("library.loadTitlesError"),
					description: k(w).error
				}, {
					actions: j(() => [S(h, {
						variant: "solid",
						size: "sm",
						"left-icon": "rewind",
						onClick: Y
					}, {
						default: j(() => [...t[7] ||= [_e("Retry", -1)]]),
						_: 1
					})]),
					_: 1
				}, 8, ["title", "description"])) : (E(), b("div", {
					key: 1,
					class: "library-table",
					role: U.value ? "table" : void 0,
					"aria-label": U.value ? `${at.value} titles` : void 0,
					"aria-rowcount": U.value ? Le.value : void 0
				}, [U.value ? (E(), b("div", _t, [x("div", {
					class: "library-table__head-row",
					role: "row",
					"aria-rowindex": "1",
					style: Re
				}, [(E(!0), b(g, null, Se(k(c), (e, t) => (E(), b("span", {
					key: e.label,
					class: ye(["library-table__head-cell", { "library-table__head-cell--hidden": t === 0 }]),
					role: "columnheader"
				}, O(e.label), 3))), 128))])])) : y("", !0), S(u, {
					ref_key: "gridRef",
					ref: We,
					"data-view-mode": k(I).viewMode,
					"grid-role": U.value ? "rowgroup" : void 0,
					items: k(w).items,
					total: k(w).total,
					loading: k(w).loading && k(w).items.length === 0,
					"loading-more": k(w).loading && k(w).items.length > 0,
					"has-more": k(w).hasMore,
					"can-match": k(M).isAdmin,
					columns: He.value,
					"row-height": Ue.value,
					onNeedRange: Ct,
					onPlay: X,
					onWatchlist: Z,
					onInfo: Q,
					onMatch: K,
					onMarkWatched: Dt,
					onRefresh: Ot,
					onEditMetadata: K,
					onExploreData: k(G),
					onChoosePoster: kt,
					onRemove: jt
				}, {
					card: j(({ item: e, index: t }) => [x("div", vt, [k(L).active.value ? (E(), b("input", {
						key: 0,
						type: "checkbox",
						class: "grid-cell__select",
						checked: k(L).has(e.id),
						"aria-label": k(L).has(e.id) ? k(P)("bulk.deselectItem", { name: e.name }) : k(P)("bulk.selectItem", { name: e.name }),
						onClick: Ce((n) => Pe(e.id, t, n), ["stop"])
					}, null, 8, yt)) : y("", !0), Fe.value ? (E(), v(Me, {
						key: 1,
						item: e,
						"can-match": k(M).isAdmin,
						onPlay: X,
						onWatchlist: Z,
						onInfo: Q,
						onMatch: K,
						onMarkWatched: Dt,
						onRefresh: Ot,
						onChoosePoster: kt,
						onRemove: jt,
						onEditMetadata: K,
						onExploreData: k(G)
					}, null, 8, [
						"item",
						"can-match",
						"onExploreData"
					])) : Ie.value ? (E(), v(qe, {
						key: 2,
						item: e,
						"can-match": k(M).isAdmin,
						onPlay: X,
						onWatchlist: Z,
						onInfo: Q,
						onMatch: K,
						onMarkWatched: Dt,
						onRefresh: Ot,
						onChoosePoster: kt,
						onRemove: jt,
						onEditMetadata: K,
						onExploreData: k(G)
					}, null, 8, [
						"item",
						"can-match",
						"onExploreData"
					])) : H.value ? (E(), v(nt, {
						key: 3,
						item: e,
						index: t,
						"can-match": k(M).isAdmin,
						onPlay: X,
						onWatchlist: Z,
						onInfo: Q,
						onMatch: K,
						onMarkWatched: Dt,
						onRefresh: Ot,
						onChoosePoster: kt,
						onRemove: jt,
						onEditMetadata: K,
						onExploreData: k(G)
					}, null, 8, [
						"item",
						"index",
						"can-match",
						"onExploreData"
					])) : (E(), v(ee, {
						key: 4,
						item: e,
						"can-match": k(M).isAdmin,
						onPlay: X,
						onWatchlist: Z,
						onInfo: Q,
						onMatch: K,
						onMarkWatched: Dt,
						onRefresh: Ot,
						onChoosePoster: kt,
						onRemove: jt,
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
				])], 8, gt)),
				k(L).active.value ? (E(), v(ge, {
					key: 2,
					count: k(L).count.value,
					total: k(w).items.length,
					busy: R.value,
					actions: Oe,
					playlists: B.value,
					"playlists-loading": V.value,
					onSelectAll: t[1] ||= (e) => k(L).selectAll(z.value),
					onClear: t[2] ||= (e) => k(L).clear(),
					onRequestPlaylists: Ae,
					onMarkWatched: je,
					onAddToPlaylist: Ne
				}, null, 8, [
					"count",
					"total",
					"busy",
					"playlists",
					"playlists-loading"
				])) : y("", !0),
				Je.value ? (E(), v(ot, {
					key: 3,
					buckets: Ge.value,
					onJump: Xe
				}, null, 8, ["buckets"])) : y("", !0)
			])) : (E(), v(ne, {
				key: 0,
				icon: "alert",
				title: "Library not found",
				description: "No library was specified."
			})),
			k(M).isAdmin ? (E(), v(re, {
				key: 2,
				modelValue: W.value,
				"onUpdate:modelValue": t[3] ||= (e) => W.value = e,
				item: Ze.value,
				onApplied: rt
			}, null, 8, ["modelValue", "item"])) : y("", !0),
			k(M).isAdmin ? (E(), v(ie, {
				key: 3,
				modelValue: Qe.value,
				"onUpdate:modelValue": t[4] ||= (e) => Qe.value = e,
				item: $e.value,
				onApplied: it
			}, null, 8, ["modelValue", "item"])) : y("", !0),
			S(ae, {
				open: $.value !== null,
				message: $.value ? `Remove “${$.value.name}” from the library? This cannot be undone.` : "",
				"confirm-label": "Remove",
				danger: "",
				"onUpdate:open": t[5] ||= (e) => {
					e || ($.value = null);
				},
				onConfirm: Mt
			}, null, 8, ["open", "message"]),
			k(M).isAdmin ? (E(), v(oe, {
				key: 4,
				modelValue: k(tt),
				"onUpdate:modelValue": t[6] ||= (e) => ve(tt) ? tt.value = e : null,
				item: k(et)
			}, null, 8, ["modelValue", "item"])) : y("", !0)
		]));
	}
}), [["__scopeId", "data-v-3b7f74b1"]]);
export { St as default };

//# sourceMappingURL=LibraryPage-CKaj54sN.js.map