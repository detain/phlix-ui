import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as ee, createTextVNode as te, createVNode as ne, defineAsyncComponent as a, defineComponent as re, inject as ie, isRef as ae, onBeforeUnmount as oe, onMounted as se, openBlock as o, reactive as ce, ref as s, renderList as le, renderSlot as ue, toDisplayString as de, unref as c, watch as et, withCtx as tt, withDirectives as l } from "vue";
import { useRouter as nt } from "vue-router";
import { n as rt } from "./useApiBase-BXD5Hbq6.js";
import { n as it } from "./useMessages-DSwvWYMl.js";
import { t as at } from "./useLibrariesStore-Duv4J_4P.js";
import { o as ot } from "./usePlayerStore-BK5Rhqez.js";
import { t as st } from "./useToastStore-C-q9iRWV.js";
import { r as ct } from "./useAuthStore-CZXucUh2.js";
import { t as lt } from "./useUserItemDataStore-CldFPUtH.js";
import { r as ut } from "./useProfileStore-BftxzT9w.js";
import { t as dt } from "./useResumeSync-CaQSGk5V.js";
import { t as u } from "./MediaRow-CIzx8o-Q.js";
import { t as en } from "./HomeRow-DrBww48b.js";
import { t as tn } from "./EmptyState-C6OX1yXY.js";
import { t as nn } from "./Spinner-Bfhgdlnf.js";
import { t as rn } from "./Button-CvISsL1K.js";
import { t as an } from "./ConfirmDialog-BA6E4RIP.js";
import { n as d } from "./focusable-l1Lj_jgT.js";
import { t as on } from "./useItemInspector-Ve0zNJHf.js";
import { t as f } from "./client-atArSQuh.js";
import { t as sn } from "./recommendations-D2RXXa4e.js";
import { n as cn, r as p } from "./wireErrors-C8rdHvcP.js";
import { r as ln } from "./useResolvePlayable-ICjLcyyf.js";
import { t as un } from "./usePlaySupersedator-CNi4hqDf.js";
import { t as dn } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/api/mostWatched.ts
async function er(e, t = {}, n) {
	let r = { limit: String(t.limit ?? 20) }, i = await e.get("/api/v1/media/most-watched", r, n);
	return Array.isArray(i.items) ? i.items : [];
}
// src/api/nextUp.ts
async function tr(e, t = {}, n) {
	let r = { limit: String(t.limit ?? 20) }, i = await e.get("/api/v1/users/me/next-up", r, n);
	return Array.isArray(i.items) ? i.items : [];
}
// src/pages/BrowsePage.vue?vue&type=script&setup=true&lang.ts
var nr = { class: "browse-page" }, rr = { class: "browse-toolbar" }, ir = {
	key: 5,
	class: "browse-loading"
}, ar = 20, or = 24, sr = 20, cr = 20, lr = /*#__PURE__*/ dn(/* @__PURE__ */ re({
	__name: "BrowsePage",
	setup(re) {
		let dn = a(() => import("./MetadataMatchModal-Cl1YfpWN.js")), lr = a(() => import("./PosterPicker-D40rmTXG.js")), ur = a(() => import("./ItemDataInspector-B9c04n8N.js")), m = rt(), h = ie("phlixConfig", null), dr = t(() => h?.homeRows ?? []), g = at(), ei = ot(), _ = st(), { t: v } = it(), y = ct(), b = lt(), ti = ut(), ni = nt(), { syncResume: ri, continueWatchingItems: ii } = dt(), ai = un(), oi = s(null), x = s(!1), S = s(null), si = s(!1), ci = s(null), { inspectorItem: li, inspectorOpen: C, openInspector: w } = on();
		function T(e) {
			oi.value = e, x.value = !0;
		}
		function ui(e) {
			E.set(e.id, e), S.value = { ...e }, _.success(v("library.metadataUpdated", { name: e.name }));
		}
		function di(e) {
			E.set(e.id, e), S.value = { ...e }, _.success(v("library.posterUpdated", { name: e.name }));
		}
		let ea = t(() => g.items.map((e) => ({
			id: `library-${e.id}`,
			title: e.name,
			query: {
				libraryId: e.id,
				topLevel: !0
			}
		}))), E = ce(/* @__PURE__ */ new Map());
		function D(e) {
			e.forEach((e) => E.set(e.id, e));
		}
		let ta = t(() => {
			let e = ei.resumeMap;
			return ii.value.filter((t) => (e[t.id] ?? 0) > 0).sort((t, n) => (e[n.id] ?? 0) - (e[t.id] ?? 0)).slice(0, 12);
		}), O = 0, k = s([]), A = s(!1), j = s(null), M = null;
		function na(e) {
			return M ? M.setBaseUrl(e) : M = new f({ baseUrl: e }), M;
		}
		async function N() {
			let e = O;
			A.value = !0, j.value = null;
			try {
				let t = await tr(na(m.value), { limit: ar });
				if (e !== O) return;
				k.value = t, D(t);
			} catch (t) {
				if (e !== O) return;
				j.value = p(t, v("browse.loadNextUpError"), h?.locale);
			} finally {
				e === O && (A.value = !1);
			}
		}
		let ra = t(() => !A.value && !j.value && k.value.length > 0), P = 0, F = s([]), I = s(!1), ia = s(null), L = null;
		function aa(e) {
			return L ? L.setBaseUrl(e) : L = new f({ baseUrl: e }), L;
		}
		async function R() {
			let e = P;
			I.value = !0, ia.value = null;
			try {
				let { items: t } = await aa(m.value).listFavorites({ limit: or });
				if (e !== P) return;
				F.value = t, t.forEach((e) => b.hydrate(e)), D(t), z.clear();
			} catch (t) {
				if (e !== P) return;
				ia.value = p(t, v("browse.loadFavoritesError"), h?.locale);
			} finally {
				e === P && (I.value = !1);
			}
		}
		let oa = t(() => !I.value && !ia.value && F.value.length > 0), z = ce(/* @__PURE__ */ new Map()), sa = t(() => [...z].filter(([e, t]) => b.isFavorite(e) !== t));
		et(sa, (e) => {
			e.length !== 0 && (e.forEach(([e]) => z.delete(e)), R());
		});
		let B = 0, V = s([]), ca = s(!1), la = s(null), H = null;
		function ua(e) {
			return H ? H.setBaseUrl(e) : H = new f({ baseUrl: e }), H;
		}
		async function da() {
			let e = B;
			ca.value = !0, la.value = null;
			try {
				let t = await sn(ua(m.value), { limit: sr });
				if (e !== B) return;
				V.value = t, D(t);
			} catch (t) {
				if (e !== B) return;
				la.value = p(t, v("browse.loadRecommendationsError"), h?.locale);
			} finally {
				e === B && (ca.value = !1);
			}
		}
		let eo = t(() => !ca.value && !la.value && V.value.length > 0), U = 0, to = s([]), no = s(!1), ro = s(null), W = null;
		function io(e) {
			return W ? W.setBaseUrl(e) : W = new f({ baseUrl: e }), W;
		}
		async function ao() {
			let e = U;
			no.value = !0, ro.value = null;
			try {
				let t = await er(io(m.value), { limit: cr });
				if (e !== U) return;
				to.value = t, D(t);
			} catch (t) {
				if (e !== U) return;
				ro.value = p(t, v("browse.loadMostWatchedError"), h?.locale);
			} finally {
				e === U && (no.value = !1);
			}
		}
		let oo = t(() => !no.value && !ro.value && to.value.length > 0);
		function so() {
			g.load(m.value, !0), R(), N(), da(), ao();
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
			g.load(m.value), G = co(() => {
				G = null, R(), N(), da(), ao(), ri();
			});
		}), oe(() => {
			G?.(), G = null;
		}), et(m, () => {
			O += 1, P += 1, B += 1, U += 1, z.clear(), so();
		}), et(() => ti.epoch, () => {
			O += 1, P += 1, B += 1, z.clear(), F.value = [], k.value = [], V.value = [], R(), N(), da(), ri();
		});
		let lo = t(() => function(e, t, n, r) {
			return cn(e, {
				title: n,
				description: t
			}, r);
		}(g.errorCode ?? null, g.error ?? "", v("browse.loadErrorTitle"), h?.locale)), uo = t(() => g.loaded && g.items.length === 0 && !g.error), es = t(() => g.loading && g.items.length === 0 && !g.error);
		function ts(e, t) {
			ni?.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		function ns(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function K(e) {
			let t = ai.begin();
			try {
				let n = new f({ baseUrl: m.value }), r = await ln(n, m.value, e, ei.resumeMap, t.signal);
				if (t.stale()) return;
				if (!r) {
					_.info(v("library.nothingToPlay"));
					return;
				}
				ts("player", r.id);
			} catch (e) {
				if (t.stale() || ns(e)) return;
				_.error(p(e, v("library.unknownError"), h?.locale));
			}
		}
		function q(e) {
			b.isFavorite(e.id) ? (_.success(v("itemActions.addedToList", { name: e.name })), F.value.some((t) => t.id === e.id) || (F.value = [...F.value, e]), z.set(e.id, !0)) : (_.info(v("itemActions.removedFromList", { name: e.name })), F.value = F.value.filter((t) => t.id !== e.id), z.set(e.id, !1));
		}
		function J(e) {
			ni?.hasRoute("media") ? ts("media", e.id) : _.info(v("common.detailsUnavailable", { name: e.name }));
		}
		function Y(e) {
			b.isWatched(e.id) ? _.success(v("library.markedWatched", { name: e.name })) : _.info(v("library.markedUnwatched", { name: e.name }));
		}
		function X(e) {
			oi.value = e, x.value = !0;
		}
		function Z(e) {
			ci.value = e, si.value = !0;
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
				if (await new f({ baseUrl: m.value }).deleteMediaItem(e.id), n()) return;
				F.value = F.value.filter((t) => t.id !== e.id), E.delete(e.id), _.success(v("library.itemRemoved", { name: e.name }));
			} catch (t) {
				if (n() || ns(t)) return;
				_.error(v("library.itemRemoveFailed", { name: e.name }), { message: p(t, v("library.unknownError"), h?.locale) });
			}
		}
		function as(e) {
			let t = e.query?.libraryId;
			t && ni?.push({
				name: "library",
				params: { id: t }
			}).catch(() => {});
		}
		return (t, a) => (o(), i("div", nr, [
			ee("div", rr, [ue(t.$slots, "toolbar-extra", {}, void 0, !0)]),
			ta.value.length ? l((o(), n(u, {
				key: 0,
				title: c(v)("browse.continueWatching"),
				items: ta.value,
				"can-match": c(y).isAdmin,
				"applied-item": S.value,
				"hide-when-empty": "",
				"fetch-priority": "high",
				onPlay: K,
				onWatchlist: q,
				onInfo: J,
				onMatch: T,
				onMarkWatched: Y,
				onRefresh: X,
				onEditMetadata: T,
				onExploreData: c(w),
				onChoosePoster: Z,
				onRemove: $
			}, null, 8, [
				"title",
				"items",
				"can-match",
				"applied-item",
				"onExploreData"
			])), [[c(d), {
				group: "rails",
				order: 0
			}]]) : r("", !0),
			ra.value ? l((o(), n(u, {
				key: 1,
				title: c(v)("browse.nextUp"),
				items: k.value,
				"can-match": c(y).isAdmin,
				"applied-item": S.value,
				"hide-when-empty": "",
				onPlay: K,
				onWatchlist: q,
				onInfo: J,
				onMatch: T,
				onMarkWatched: Y,
				onRefresh: X,
				onEditMetadata: T,
				onExploreData: c(w),
				onChoosePoster: Z,
				onRemove: $
			}, null, 8, [
				"title",
				"items",
				"can-match",
				"applied-item",
				"onExploreData"
			])), [[c(d), {
				group: "rails",
				order: 1
			}]]) : r("", !0),
			oa.value ? l((o(), n(u, {
				key: 2,
				title: c(v)("itemActions.watchlist"),
				items: F.value,
				"can-match": c(y).isAdmin,
				"applied-item": S.value,
				"hide-when-empty": "",
				onPlay: K,
				onWatchlist: q,
				onInfo: J,
				onMatch: T,
				onMarkWatched: Y,
				onRefresh: X,
				onEditMetadata: T,
				onExploreData: c(w),
				onChoosePoster: Z,
				onRemove: $
			}, null, 8, [
				"title",
				"items",
				"can-match",
				"applied-item",
				"onExploreData"
			])), [[c(d), {
				group: "rails",
				order: 2
			}]]) : r("", !0),
			eo.value ? l((o(), n(u, {
				key: 3,
				title: c(v)("browse.recommended"),
				items: V.value,
				"can-match": c(y).isAdmin,
				"applied-item": S.value,
				"hide-when-empty": "",
				onPlay: K,
				onWatchlist: q,
				onInfo: J,
				onMatch: T,
				onMarkWatched: Y,
				onRefresh: X,
				onEditMetadata: T,
				onExploreData: c(w),
				onChoosePoster: Z,
				onRemove: $
			}, null, 8, [
				"title",
				"items",
				"can-match",
				"applied-item",
				"onExploreData"
			])), [[c(d), {
				group: "rails",
				order: 3
			}]]) : r("", !0),
			oo.value ? l((o(), n(u, {
				key: 4,
				title: c(v)("browse.mostWatched"),
				items: to.value,
				"can-match": c(y).isAdmin,
				"applied-item": S.value,
				"hide-when-empty": "",
				onPlay: K,
				onWatchlist: q,
				onInfo: J,
				onMatch: T,
				onMarkWatched: Y,
				onRefresh: X,
				onEditMetadata: T,
				onExploreData: c(w),
				onChoosePoster: Z,
				onRemove: $
			}, null, 8, [
				"title",
				"items",
				"can-match",
				"applied-item",
				"onExploreData"
			])), [[c(d), {
				group: "rails",
				order: 4
			}]]) : r("", !0),
			(o(!0), i(e, null, le(dr.value, (e, t) => l((o(), n(en, {
				key: e.id,
				row: e,
				"api-base": c(m),
				"show-see-all": !!e.query?.libraryId,
				"can-match": c(y).isAdmin,
				"applied-item": S.value,
				onItemsLoaded: D,
				onSeeAll: as,
				onPlay: K,
				onWatchlist: q,
				onInfo: J,
				onMatch: T,
				onMarkWatched: Y,
				onRefresh: X,
				onEditMetadata: T,
				onExploreData: c(w),
				onChoosePoster: Z,
				onRemove: $
			}, null, 8, [
				"row",
				"api-base",
				"show-see-all",
				"can-match",
				"applied-item",
				"onExploreData"
			])), [[c(d), {
				group: "rails",
				order: 10 + t
			}]])), 128)),
			(o(!0), i(e, null, le(ea.value, (e, t) => l((o(), n(en, {
				key: e.id,
				row: e,
				"api-base": c(m),
				"can-match": c(y).isAdmin,
				"applied-item": S.value,
				onItemsLoaded: D,
				onSeeAll: as,
				onPlay: K,
				onWatchlist: q,
				onInfo: J,
				onMatch: T,
				onMarkWatched: Y,
				onRefresh: X,
				onEditMetadata: T,
				onExploreData: c(w),
				onChoosePoster: Z,
				onRemove: $
			}, null, 8, [
				"row",
				"api-base",
				"can-match",
				"applied-item",
				"onExploreData"
			])), [[c(d), {
				group: "rails",
				order: 20 + t
			}]])), 128)),
			es.value ? (o(), i("div", ir, [ne(nn, { label: c(v)("browse.loadingLibraries") }, null, 8, ["label"])])) : r("", !0),
			c(g).error ? (o(), n(tn, {
				key: 6,
				icon: "alert",
				title: lo.value.title,
				description: lo.value.description,
				role: "alert"
			}, {
				actions: tt(() => [l((o(), n(rn, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: so
				}, {
					default: tt(() => [te(de(c(v)("common.retry")), 1)]),
					_: 1
				})), [[c(d), {
					group: "actions",
					order: 0
				}]])]),
				_: 1
			}, 8, ["title", "description"])) : uo.value ? (o(), n(tn, {
				key: 7,
				icon: "film",
				title: c(v)("browse.noLibrariesTitle"),
				description: c(v)("browse.noLibrariesDescription")
			}, null, 8, ["title", "description"])) : r("", !0),
			c(y).isAdmin ? (o(), n(c(dn), {
				key: 8,
				modelValue: x.value,
				"onUpdate:modelValue": a[0] ||= (e) => x.value = e,
				item: oi.value,
				onApplied: ui
			}, null, 8, ["modelValue", "item"])) : r("", !0),
			c(y).isAdmin ? (o(), n(c(lr), {
				key: 9,
				modelValue: si.value,
				"onUpdate:modelValue": a[1] ||= (e) => si.value = e,
				item: ci.value,
				onApplied: di
			}, null, 8, ["modelValue", "item"])) : r("", !0),
			ne(an, {
				open: Q.value !== null,
				message: Q.value ? c(v)("browse.removeConfirm", { name: Q.value.name }) : "",
				"confirm-label": c(v)("itemActions.remove"),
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
			c(y).isAdmin ? (o(), n(c(ur), {
				key: 10,
				modelValue: c(C),
				"onUpdate:modelValue": a[3] ||= (e) => ae(C) ? C.value = e : null,
				item: c(li)
			}, null, 8, ["modelValue", "item"])) : r("", !0)
		]));
	}
}), [["__scopeId", "data-v-13421f4b"]]);
export { lr as default };

//# sourceMappingURL=BrowsePage-BLmQQQg9.js.map