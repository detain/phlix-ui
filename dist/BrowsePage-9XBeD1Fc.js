import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as ee, createTextVNode as te, createVNode as ne, defineAsyncComponent as a, defineComponent as re, inject as ie, isRef as ae, onBeforeUnmount as oe, onMounted as se, openBlock as o, reactive as ce, ref as s, renderList as le, renderSlot as ue, toDisplayString as de, unref as c, watch as l, withCtx as et, withDirectives as u } from "vue";
import { useRouter as tt } from "vue-router";
import { n as nt } from "./useApiBase-BXD5Hbq6.js";
import { n as rt } from "./useMessages-du0UkR0w.js";
import { t as it } from "./useLibrariesStore-Ce6RF7LF.js";
import { o as at } from "./usePlayerStore-CSvVmUAE.js";
import { t as ot } from "./useToastStore-C-q9iRWV.js";
import { r as st } from "./useAuthStore-BJfMhGFt.js";
import { t as ct } from "./useUserItemDataStore-C9t59XpG.js";
import { r as lt } from "./useProfileStore-gc9oYquX.js";
import { t as ut } from "./useResumeSync-BKm9uRrV.js";
import { t as d } from "./MediaRow-_hE-_bZY.js";
import { t as dt } from "./HomeRow-Dz5Z0LcW.js";
import { t as en } from "./EmptyState-C6OX1yXY.js";
import { t as tn } from "./Spinner-q4MCONFh.js";
import { t as nn } from "./Button-CvISsL1K.js";
import { t as rn } from "./ConfirmDialog-8ussXG8K.js";
import { n as f } from "./focusable-l1Lj_jgT.js";
import { t as an } from "./useItemInspector-Ve0zNJHf.js";
import { t as p } from "./client-xVUBlPak.js";
import { t as on } from "./recommendations-D2RXXa4e.js";
import { n as sn, r as m } from "./wireErrors-DSe3aD-u.js";
import { r as cn } from "./useResolvePlayable-ICjLcyyf.js";
import { t as ln } from "./usePlaySupersedator-CNi4hqDf.js";
import { t as un } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/api/mostWatched.ts
async function dn(e, t = {}, n) {
	let r = { limit: String(t.limit ?? 20) }, i = await e.get("/api/v1/media/most-watched", r, n);
	return Array.isArray(i.items) ? i.items : [];
}
// src/api/nextUp.ts
async function er(e, t = {}, n) {
	let r = { limit: String(t.limit ?? 20) }, i = await e.get("/api/v1/users/me/next-up", r, n);
	return Array.isArray(i.items) ? i.items : [];
}
// src/pages/BrowsePage.vue?vue&type=script&setup=true&lang.ts
var tr = { class: "browse-page" }, nr = { class: "browse-toolbar" }, rr = {
	key: 5,
	class: "browse-loading"
}, ir = 20, ar = 24, or = 20, sr = 20, cr = /*#__PURE__*/ un(/* @__PURE__ */ re({
	__name: "BrowsePage",
	setup(re) {
		let un = a(() => import("./MetadataMatchModal-BBKETY8g.js")), cr = a(() => import("./PosterPicker-3EnSkCAo.js")), lr = a(() => import("./ItemDataInspector-D9uH6zV0.js")), h = nt(), g = ie("phlixConfig", null), ur = t(() => g?.homeRows ?? []), _ = it(), dr = at(), v = ot(), { t: y } = rt(), b = st(), x = ct(), ei = lt(), ti = tt(), { syncResume: ni, continueWatchingItems: ri } = ut(), ii = ln(), ai = s(null), S = s(!1), C = s(null), oi = s(!1), si = s(null), { inspectorItem: ci, inspectorOpen: w, openInspector: T } = an();
		function E(e) {
			ai.value = e, S.value = !0;
		}
		function li(e) {
			D.set(e.id, e), C.value = { ...e }, v.success(y("library.metadataUpdated", { name: e.name }));
		}
		function ui(e) {
			D.set(e.id, e), C.value = { ...e }, v.success(y("library.posterUpdated", { name: e.name }));
		}
		let di = t(() => _.items.map((e) => ({
			id: `library-${e.id}`,
			title: e.name,
			query: {
				libraryId: e.id,
				topLevel: !0
			}
		}))), D = ce(/* @__PURE__ */ new Map());
		function O(e) {
			e.forEach((e) => D.set(e.id, e));
		}
		let ea = t(() => {
			let e = dr.resumeMap;
			return ri.value.filter((t) => (e[t.id] ?? 0) > 0).sort((t, n) => (e[n.id] ?? 0) - (e[t.id] ?? 0)).slice(0, 12);
		}), k = 0, A = s([]), ta = s(!1), na = s(null), j = null;
		function ra(e) {
			return j ? j.setBaseUrl(e) : j = new p({ baseUrl: e }), j;
		}
		async function ia() {
			let e = k;
			ta.value = !0, na.value = null;
			try {
				let t = await er(ra(h.value), { limit: ir });
				if (e !== k) return;
				A.value = t, O(t);
			} catch (t) {
				if (e !== k) return;
				na.value = m(t, y("browse.loadNextUpError"), g?.locale);
			} finally {
				e === k && (ta.value = !1);
			}
		}
		let aa = t(() => !ta.value && !na.value && A.value.length > 0), M = 0, N = s([]), P = s(!1), F = s(null), I = null;
		function oa(e) {
			return I ? I.setBaseUrl(e) : I = new p({ baseUrl: e }), I;
		}
		async function L() {
			let e = M;
			P.value = !0, F.value = null;
			try {
				let { items: t } = await oa(h.value).listFavorites({ limit: ar });
				if (e !== M) return;
				N.value = t, t.forEach((e) => x.hydrate(e)), O(t), R.clear();
			} catch (t) {
				if (e !== M) return;
				F.value = m(t, y("browse.loadFavoritesError"), g?.locale);
			} finally {
				e === M && (P.value = !1);
			}
		}
		let sa = t(() => !P.value && !F.value && N.value.length > 0), R = ce(/* @__PURE__ */ new Map()), ca = t(() => [...R].filter(([e, t]) => x.isFavorite(e) !== t));
		l(ca, (e) => {
			e.length !== 0 && (e.forEach(([e]) => R.delete(e)), L());
		});
		let z = 0, B = s([]), la = s(!1), V = s(null), H = null;
		function ua(e) {
			return H ? H.setBaseUrl(e) : H = new p({ baseUrl: e }), H;
		}
		async function da() {
			let e = z;
			la.value = !0, V.value = null;
			try {
				let t = await on(ua(h.value), { limit: or });
				if (e !== z) return;
				B.value = t, O(t);
			} catch (t) {
				if (e !== z) return;
				V.value = m(t, y("browse.loadRecommendationsError"), g?.locale);
			} finally {
				e === z && (la.value = !1);
			}
		}
		let eo = t(() => !la.value && !V.value && B.value.length > 0), U = 0, to = s([]), no = s(!1), ro = s(null), W = null;
		function io(e) {
			return W ? W.setBaseUrl(e) : W = new p({ baseUrl: e }), W;
		}
		async function ao() {
			let e = U;
			no.value = !0, ro.value = null;
			try {
				let t = await dn(io(h.value), { limit: sr });
				if (e !== U) return;
				to.value = t, O(t);
			} catch (t) {
				if (e !== U) return;
				ro.value = m(t, y("browse.loadMostWatchedError"), g?.locale);
			} finally {
				e === U && (no.value = !1);
			}
		}
		let oo = t(() => !no.value && !ro.value && to.value.length > 0);
		function so() {
			_.load(h.value, !0), L(), ia(), da(), ao();
		}
		function co(e) {
			if (typeof requestIdleCallback == "function") {
				let t = requestIdleCallback(() => {
					e();
				});
				return () => {
					typeof cancelIdleCallback == "function" && cancelIdleCallback(t);
				};
			}
			let t = setTimeout(e, 0);
			return () => clearTimeout(t);
		}
		let G = null;
		se(() => {
			_.load(h.value), G = co(() => {
				G = null, L(), ia(), da(), ao(), ni();
			});
		}), oe(() => {
			G?.(), G = null;
		}), l(h, () => {
			k += 1, M += 1, z += 1, U += 1, R.clear(), so();
		}), l(() => ei.epoch, () => {
			k += 1, M += 1, z += 1, R.clear(), N.value = [], A.value = [], B.value = [], D.clear(), L(), ia(), da(), ni();
		});
		let lo = t(() => function(e, t, n, r) {
			return sn(e, {
				title: n,
				description: t
			}, r);
		}(_.errorCode ?? null, _.error ?? "", y("browse.loadErrorTitle"), g?.locale)), uo = t(() => _.loaded && _.items.length === 0 && !_.error), es = t(() => _.loading && _.items.length === 0 && !_.error);
		function ts(e, t) {
			ti?.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		function ns(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function K(e) {
			let t = ii.begin();
			try {
				let n = new p({ baseUrl: h.value }), r = await cn(n, h.value, e, dr.resumeMap, t.signal);
				if (t.stale()) return;
				if (!r) {
					v.info(y("library.nothingToPlay"));
					return;
				}
				ts("player", r.id);
			} catch (e) {
				if (t.stale() || ns(e)) return;
				v.error(m(e, y("library.unknownError"), g?.locale));
			}
		}
		function q(e) {
			x.isFavorite(e.id) ? (v.success(y("itemActions.addedToList", { name: e.name })), N.value.some((t) => t.id === e.id) || (N.value = [...N.value, e]), R.set(e.id, !0)) : (v.info(y("itemActions.removedFromList", { name: e.name })), N.value = N.value.filter((t) => t.id !== e.id), R.set(e.id, !1));
		}
		function J(e) {
			ti?.hasRoute("media") ? ts("media", e.id) : v.info(y("common.detailsUnavailable", { name: e.name }));
		}
		function Y(e) {
			x.isWatched(e.id) ? v.success(y("library.markedWatched", { name: e.name })) : v.info(y("library.markedUnwatched", { name: e.name }));
		}
		function X(e) {
			ai.value = e, S.value = !0;
		}
		function Z(e) {
			si.value = e, oi.value = !0;
		}
		let rs = null, Q = s(null);
		function $(e) {
			Q.value = e;
		}
		async function is() {
			let e = Q.value;
			if (Q.value = null, !e) return;
			rs?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			rs = t;
			let n = () => t !== rs;
			try {
				if (await new p({ baseUrl: h.value }).deleteMediaItem(e.id), n()) return;
				N.value = N.value.filter((t) => t.id !== e.id), D.delete(e.id), v.success(y("library.itemRemoved", { name: e.name }));
			} catch (t) {
				if (n() || ns(t)) return;
				v.error(y("library.itemRemoveFailed", { name: e.name }), { message: m(t, y("library.unknownError"), g?.locale) });
			}
		}
		function as(e) {
			let t = e.query?.libraryId;
			t && ti?.push({
				name: "library",
				params: { id: t }
			}).catch(() => {});
		}
		return (t, a) => (o(), i("div", tr, [
			ee("div", nr, [ue(t.$slots, "toolbar-extra", {}, void 0, !0)]),
			ea.value.length ? u((o(), n(d, {
				key: 0,
				title: c(y)("browse.continueWatching"),
				items: ea.value,
				"can-match": c(b).isAdmin,
				"applied-item": C.value,
				"hide-when-empty": "",
				"fetch-priority": "high",
				onPlay: K,
				onWatchlist: q,
				onInfo: J,
				onMatch: E,
				onMarkWatched: Y,
				onRefresh: X,
				onEditMetadata: E,
				onExploreData: c(T),
				onChoosePoster: Z,
				onRemove: $
			}, null, 8, [
				"title",
				"items",
				"can-match",
				"applied-item",
				"onExploreData"
			])), [[c(f), {
				group: "rails",
				order: 0
			}]]) : r("", !0),
			aa.value ? u((o(), n(d, {
				key: 1,
				title: c(y)("browse.nextUp"),
				items: A.value,
				"can-match": c(b).isAdmin,
				"applied-item": C.value,
				"hide-when-empty": "",
				onPlay: K,
				onWatchlist: q,
				onInfo: J,
				onMatch: E,
				onMarkWatched: Y,
				onRefresh: X,
				onEditMetadata: E,
				onExploreData: c(T),
				onChoosePoster: Z,
				onRemove: $
			}, null, 8, [
				"title",
				"items",
				"can-match",
				"applied-item",
				"onExploreData"
			])), [[c(f), {
				group: "rails",
				order: 1
			}]]) : r("", !0),
			sa.value ? u((o(), n(d, {
				key: 2,
				title: c(y)("itemActions.watchlist"),
				items: N.value,
				"can-match": c(b).isAdmin,
				"applied-item": C.value,
				"hide-when-empty": "",
				onPlay: K,
				onWatchlist: q,
				onInfo: J,
				onMatch: E,
				onMarkWatched: Y,
				onRefresh: X,
				onEditMetadata: E,
				onExploreData: c(T),
				onChoosePoster: Z,
				onRemove: $
			}, null, 8, [
				"title",
				"items",
				"can-match",
				"applied-item",
				"onExploreData"
			])), [[c(f), {
				group: "rails",
				order: 2
			}]]) : r("", !0),
			eo.value ? u((o(), n(d, {
				key: 3,
				title: c(y)("browse.recommended"),
				items: B.value,
				"can-match": c(b).isAdmin,
				"applied-item": C.value,
				"hide-when-empty": "",
				onPlay: K,
				onWatchlist: q,
				onInfo: J,
				onMatch: E,
				onMarkWatched: Y,
				onRefresh: X,
				onEditMetadata: E,
				onExploreData: c(T),
				onChoosePoster: Z,
				onRemove: $
			}, null, 8, [
				"title",
				"items",
				"can-match",
				"applied-item",
				"onExploreData"
			])), [[c(f), {
				group: "rails",
				order: 3
			}]]) : r("", !0),
			oo.value ? u((o(), n(d, {
				key: 4,
				title: c(y)("browse.mostWatched"),
				items: to.value,
				"can-match": c(b).isAdmin,
				"applied-item": C.value,
				"hide-when-empty": "",
				onPlay: K,
				onWatchlist: q,
				onInfo: J,
				onMatch: E,
				onMarkWatched: Y,
				onRefresh: X,
				onEditMetadata: E,
				onExploreData: c(T),
				onChoosePoster: Z,
				onRemove: $
			}, null, 8, [
				"title",
				"items",
				"can-match",
				"applied-item",
				"onExploreData"
			])), [[c(f), {
				group: "rails",
				order: 4
			}]]) : r("", !0),
			(o(!0), i(e, null, le(ur.value, (e, t) => u((o(), n(dt, {
				key: e.id,
				row: e,
				"api-base": c(h),
				"show-see-all": !!e.query?.libraryId,
				"can-match": c(b).isAdmin,
				"applied-item": C.value,
				onItemsLoaded: O,
				onSeeAll: as,
				onPlay: K,
				onWatchlist: q,
				onInfo: J,
				onMatch: E,
				onMarkWatched: Y,
				onRefresh: X,
				onEditMetadata: E,
				onExploreData: c(T),
				onChoosePoster: Z,
				onRemove: $
			}, null, 8, [
				"row",
				"api-base",
				"show-see-all",
				"can-match",
				"applied-item",
				"onExploreData"
			])), [[c(f), {
				group: "rails",
				order: 10 + t
			}]])), 128)),
			(o(!0), i(e, null, le(di.value, (e, t) => u((o(), n(dt, {
				key: e.id,
				row: e,
				"api-base": c(h),
				"can-match": c(b).isAdmin,
				"applied-item": C.value,
				onItemsLoaded: O,
				onSeeAll: as,
				onPlay: K,
				onWatchlist: q,
				onInfo: J,
				onMatch: E,
				onMarkWatched: Y,
				onRefresh: X,
				onEditMetadata: E,
				onExploreData: c(T),
				onChoosePoster: Z,
				onRemove: $
			}, null, 8, [
				"row",
				"api-base",
				"can-match",
				"applied-item",
				"onExploreData"
			])), [[c(f), {
				group: "rails",
				order: 20 + t
			}]])), 128)),
			es.value ? (o(), i("div", rr, [ne(tn, { label: c(y)("browse.loadingLibraries") }, null, 8, ["label"])])) : r("", !0),
			c(_).error ? (o(), n(en, {
				key: 6,
				icon: "alert",
				title: lo.value.title,
				description: lo.value.description,
				role: "alert"
			}, {
				actions: et(() => [u((o(), n(nn, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: so
				}, {
					default: et(() => [te(de(c(y)("common.retry")), 1)]),
					_: 1
				})), [[c(f), {
					group: "actions",
					order: 0
				}]])]),
				_: 1
			}, 8, ["title", "description"])) : uo.value ? (o(), n(en, {
				key: 7,
				icon: "film",
				title: c(y)("browse.noLibrariesTitle"),
				description: c(y)("browse.noLibrariesDescription")
			}, null, 8, ["title", "description"])) : r("", !0),
			c(b).isAdmin ? (o(), n(c(un), {
				key: 8,
				modelValue: S.value,
				"onUpdate:modelValue": a[0] ||= (e) => S.value = e,
				item: ai.value,
				onApplied: li
			}, null, 8, ["modelValue", "item"])) : r("", !0),
			c(b).isAdmin ? (o(), n(c(cr), {
				key: 9,
				modelValue: oi.value,
				"onUpdate:modelValue": a[1] ||= (e) => oi.value = e,
				item: si.value,
				onApplied: ui
			}, null, 8, ["modelValue", "item"])) : r("", !0),
			ne(rn, {
				open: Q.value !== null,
				message: Q.value ? c(y)("browse.removeConfirm", { name: Q.value.name }) : "",
				"confirm-label": c(y)("itemActions.remove"),
				danger: "",
				"onUpdate:open": a[2] ||= (e) => {
					e || (Q.value = null);
				},
				onConfirm: is
			}, null, 8, [
				"open",
				"message",
				"confirm-label"
			]),
			c(b).isAdmin ? (o(), n(c(lr), {
				key: 10,
				modelValue: c(w),
				"onUpdate:modelValue": a[3] ||= (e) => ae(w) ? w.value = e : null,
				item: c(ci)
			}, null, 8, ["modelValue", "item"])) : r("", !0)
		]));
	}
}), [["__scopeId", "data-v-0ad512bc"]]);
export { cr as default };

//# sourceMappingURL=BrowsePage-9XBeD1Fc.js.map