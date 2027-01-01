import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as ee, createTextVNode as te, createVNode as ne, defineComponent as a, inject as re, isRef as ie, onBeforeUnmount as ae, onMounted as oe, openBlock as o, reactive as se, ref as s, renderList as ce, renderSlot as le, toDisplayString as ue, unref as c, watch as de, withCtx as et, withDirectives as l } from "vue";
import { useRouter as tt } from "vue-router";
import { n as nt } from "./useApiBase-BXD5Hbq6.js";
import { n as rt } from "./useMessages-js6mzIvO.js";
import { t as it } from "./useLibrariesStore-7LljuX2j.js";
import { o as at } from "./usePlayerStore-DLniyEh1.js";
import { t as ot } from "./useToastStore-C-q9iRWV.js";
import { r as st } from "./useAuthStore-DUwt_yAM.js";
import { t as ct } from "./useUserItemDataStore-3IwOyXNv.js";
import { r as lt } from "./useProfileStore-Dwkah2Ts.js";
import { t as ut } from "./useResumeSync-C3ZwuG79.js";
import { t as u } from "./MediaRow-BiMpKcaJ.js";
import { t as dt } from "./HomeRow-bfirKO_E.js";
import { t as en } from "./EmptyState-C0b6xKuh.js";
import { t as tn } from "./Spinner-yW2jg4Ds.js";
import { t as nn } from "./Button-CvISsL1K.js";
import { t as rn } from "./MetadataMatchModal-DZQu617f.js";
import { t as an } from "./PosterPicker-NrVPLY10.js";
import { t as on } from "./ConfirmDialog-CM12GFBR.js";
import { n as sn, t as cn } from "./useItemInspector-zW2CTylQ.js";
import { t as d } from "./focusable-ZipMrs2x.js";
import { t as f } from "./client-BWZ05dEV.js";
import { t as ln } from "./recommendations-D2RXXa4e.js";
import { n as un, r as p } from "./wireErrors-XXRZpLT4.js";
import { r as dn } from "./useResolvePlayable-ICjLcyyf.js";
import { t as er } from "./usePlaySupersedator-CNi4hqDf.js";
import { t as m } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/api/mostWatched.ts
async function tr(e, t = {}, n) {
	let r = { limit: String(t.limit ?? 20) }, i = await e.get("/api/v1/media/most-watched", r, n);
	return Array.isArray(i.items) ? i.items : [];
}
// src/api/nextUp.ts
async function nr(e, t = {}, n) {
	let r = { limit: String(t.limit ?? 20) }, i = await e.get("/api/v1/users/me/next-up", r, n);
	return Array.isArray(i.items) ? i.items : [];
}
// src/pages/BrowsePage.vue?vue&type=script&setup=true&lang.ts
var rr = { class: "browse-page" }, ir = { class: "browse-toolbar" }, ar = {
	key: 5,
	class: "browse-loading"
}, or = 20, sr = 24, cr = 20, lr = 20, h = /*#__PURE__*/ m(/* @__PURE__ */ a({
	__name: "BrowsePage",
	setup(a) {
		let m = nt(), h = re("phlixConfig", null), ur = t(() => h?.homeRows ?? []), g = it(), dr = at(), _ = ot(), { t: v } = rt(), y = st(), b = ct(), ei = lt(), ti = tt(), { syncResume: ni, continueWatchingItems: ri } = ut(), ii = er(), ai = s(null), x = s(!1), S = s(null), C = s(!1), oi = s(null), { inspectorItem: si, inspectorOpen: w, openInspector: T } = cn();
		function E(e) {
			ai.value = e, x.value = !0;
		}
		function ci(e) {
			D.set(e.id, e), S.value = { ...e }, _.success(v("library.metadataUpdated", { name: e.name }));
		}
		function li(e) {
			D.set(e.id, e), S.value = { ...e }, _.success(v("library.posterUpdated", { name: e.name }));
		}
		let ui = t(() => g.items.map((e) => ({
			id: `library-${e.id}`,
			title: e.name,
			query: {
				libraryId: e.id,
				topLevel: !0
			}
		}))), D = se(/* @__PURE__ */ new Map());
		function O(e) {
			e.forEach((e) => D.set(e.id, e));
		}
		let di = t(() => {
			let e = dr.resumeMap;
			return ri.value.filter((t) => (e[t.id] ?? 0) > 0).sort((t, n) => (e[n.id] ?? 0) - (e[t.id] ?? 0)).slice(0, 12);
		}), k = 0, A = s([]), ea = s(!1), j = s(null), M = null;
		function ta(e) {
			return M ? M.setBaseUrl(e) : M = new f({ baseUrl: e }), M;
		}
		async function na() {
			let e = k;
			ea.value = !0, j.value = null;
			try {
				let t = await nr(ta(m.value), { limit: or });
				if (e !== k) return;
				A.value = t, O(t);
			} catch (t) {
				if (e !== k) return;
				j.value = p(t, v("browse.loadNextUpError"), h?.locale);
			} finally {
				e === k && (ea.value = !1);
			}
		}
		let ra = t(() => !ea.value && !j.value && A.value.length > 0), N = 0, P = s([]), ia = s(!1), F = s(null), I = null;
		function aa(e) {
			return I ? I.setBaseUrl(e) : I = new f({ baseUrl: e }), I;
		}
		async function L() {
			let e = N;
			ia.value = !0, F.value = null;
			try {
				let { items: t } = await aa(m.value).listFavorites({ limit: sr });
				if (e !== N) return;
				P.value = t, t.forEach((e) => b.hydrate(e)), O(t), R.clear();
			} catch (t) {
				if (e !== N) return;
				F.value = p(t, v("browse.loadFavoritesError"), h?.locale);
			} finally {
				e === N && (ia.value = !1);
			}
		}
		let oa = t(() => !ia.value && !F.value && P.value.length > 0), R = se(/* @__PURE__ */ new Map()), sa = t(() => [...R].filter(([e, t]) => b.isFavorite(e) !== t));
		de(sa, (e) => {
			e.length !== 0 && (e.forEach(([e]) => R.delete(e)), L());
		});
		let z = 0, B = s([]), V = s(!1), ca = s(null), H = null;
		function la(e) {
			return H ? H.setBaseUrl(e) : H = new f({ baseUrl: e }), H;
		}
		async function ua() {
			let e = z;
			V.value = !0, ca.value = null;
			try {
				let t = await ln(la(m.value), { limit: cr });
				if (e !== z) return;
				B.value = t, O(t);
			} catch (t) {
				if (e !== z) return;
				ca.value = p(t, v("browse.loadRecommendationsError"), h?.locale);
			} finally {
				e === z && (V.value = !1);
			}
		}
		let da = t(() => !V.value && !ca.value && B.value.length > 0), U = 0, eo = s([]), to = s(!1), no = s(null), W = null;
		function ro(e) {
			return W ? W.setBaseUrl(e) : W = new f({ baseUrl: e }), W;
		}
		async function io() {
			let e = U;
			to.value = !0, no.value = null;
			try {
				let t = await tr(ro(m.value), { limit: lr });
				if (e !== U) return;
				eo.value = t, O(t);
			} catch (t) {
				if (e !== U) return;
				no.value = p(t, v("browse.loadMostWatchedError"), h?.locale);
			} finally {
				e === U && (to.value = !1);
			}
		}
		let ao = t(() => !to.value && !no.value && eo.value.length > 0);
		function oo() {
			g.load(m.value, !0), L(), na(), ua(), io();
		}
		function so(e) {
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
		oe(() => {
			g.load(m.value), G = so(() => {
				G = null, L(), na(), ua(), io(), ni();
			});
		}), ae(() => {
			G?.(), G = null;
		}), de(m, () => {
			k += 1, N += 1, z += 1, U += 1, R.clear(), oo();
		}), de(() => ei.epoch, () => {
			k += 1, N += 1, z += 1, R.clear(), P.value = [], A.value = [], B.value = [], L(), na(), ua(), ni();
		});
		let co = t(() => function(e, t, n) {
			return un(e, {
				title: "Couldn’t load your libraries",
				description: t
			}, n);
		}(g.errorCode ?? null, g.error ?? "", h?.locale)), lo = t(() => g.loaded && g.items.length === 0 && !g.error), uo = t(() => g.loading && g.items.length === 0 && !g.error);
		function es(e, t) {
			ti?.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		function ts(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function K(e) {
			let t = ii.begin();
			try {
				let n = new f({ baseUrl: m.value }), r = await dn(n, m.value, e, dr.resumeMap, t.signal);
				if (t.stale()) return;
				if (!r) {
					_.info(v("library.nothingToPlay"));
					return;
				}
				es("player", r.id);
			} catch (e) {
				if (t.stale() || ts(e)) return;
				_.error(p(e, v("library.unknownError"), h?.locale));
			}
		}
		function q(e) {
			b.isFavorite(e.id) ? (_.success(v("itemActions.addedToList", { name: e.name })), P.value.some((t) => t.id === e.id) || (P.value = [...P.value, e]), R.set(e.id, !0)) : (_.info(v("itemActions.removedFromList", { name: e.name })), P.value = P.value.filter((t) => t.id !== e.id), R.set(e.id, !1));
		}
		function J(e) {
			ti?.hasRoute("media") ? es("media", e.id) : _.info(v("common.detailsUnavailable", { name: e.name }));
		}
		function Y(e) {
			b.isWatched(e.id) ? _.success(v("library.markedWatched", { name: e.name })) : _.info(v("library.markedUnwatched", { name: e.name }));
		}
		function X(e) {
			ai.value = e, x.value = !0;
		}
		function Z(e) {
			oi.value = e, C.value = !0;
		}
		let ns = null, Q = s(null);
		function $(e) {
			Q.value = e;
		}
		async function rs() {
			let e = Q.value;
			if (Q.value = null, !e) return;
			ns?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			ns = t;
			let n = () => t !== ns;
			try {
				if (await new f({ baseUrl: m.value }).deleteMediaItem(e.id), n()) return;
				P.value = P.value.filter((t) => t.id !== e.id), D.delete(e.id), _.success(v("library.itemRemoved", { name: e.name }));
			} catch (t) {
				if (n() || ts(t)) return;
				_.error(v("library.itemRemoveFailed", { name: e.name }), { message: p(t, v("library.unknownError"), h?.locale) });
			}
		}
		function is(e) {
			let t = e.query?.libraryId;
			t && ti?.push({
				name: "library",
				params: { id: t }
			}).catch(() => {});
		}
		return (t, a) => (o(), i("div", rr, [
			ee("div", ir, [le(t.$slots, "toolbar-extra", {}, void 0, !0)]),
			di.value.length ? l((o(), n(u, {
				key: 0,
				title: c(v)("browse.continueWatching"),
				items: di.value,
				"can-match": c(y).isAdmin,
				"applied-item": S.value,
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
			])), [[c(d), {
				group: "rails",
				order: 0
			}]]) : r("", !0),
			ra.value ? l((o(), n(u, {
				key: 1,
				title: c(v)("browse.nextUp"),
				items: A.value,
				"can-match": c(y).isAdmin,
				"applied-item": S.value,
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
			])), [[c(d), {
				group: "rails",
				order: 1
			}]]) : r("", !0),
			oa.value ? l((o(), n(u, {
				key: 2,
				title: c(v)("itemActions.watchlist"),
				items: P.value,
				"can-match": c(y).isAdmin,
				"applied-item": S.value,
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
			])), [[c(d), {
				group: "rails",
				order: 2
			}]]) : r("", !0),
			da.value ? l((o(), n(u, {
				key: 3,
				title: c(v)("browse.recommended"),
				items: B.value,
				"can-match": c(y).isAdmin,
				"applied-item": S.value,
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
			])), [[c(d), {
				group: "rails",
				order: 3
			}]]) : r("", !0),
			ao.value ? l((o(), n(u, {
				key: 4,
				title: c(v)("browse.mostWatched"),
				items: eo.value,
				"can-match": c(y).isAdmin,
				"applied-item": S.value,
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
			])), [[c(d), {
				group: "rails",
				order: 4
			}]]) : r("", !0),
			(o(!0), i(e, null, ce(ur.value, (e, t) => l((o(), n(dt, {
				key: e.id,
				row: e,
				"api-base": c(m),
				"show-see-all": !!e.query?.libraryId,
				"can-match": c(y).isAdmin,
				"applied-item": S.value,
				onItemsLoaded: O,
				onSeeAll: is,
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
			])), [[c(d), {
				group: "rails",
				order: 10 + t
			}]])), 128)),
			(o(!0), i(e, null, ce(ui.value, (e, t) => l((o(), n(dt, {
				key: e.id,
				row: e,
				"api-base": c(m),
				"can-match": c(y).isAdmin,
				"applied-item": S.value,
				onItemsLoaded: O,
				onSeeAll: is,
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
			])), [[c(d), {
				group: "rails",
				order: 20 + t
			}]])), 128)),
			uo.value ? (o(), i("div", ar, [ne(tn, { label: c(v)("browse.loadingLibraries") }, null, 8, ["label"])])) : r("", !0),
			c(g).error ? (o(), n(en, {
				key: 6,
				icon: "alert",
				title: co.value.title,
				description: co.value.description,
				role: "alert"
			}, {
				actions: et(() => [l((o(), n(nn, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: oo
				}, {
					default: et(() => [te(ue(c(v)("common.retry")), 1)]),
					_: 1
				})), [[c(d), {
					group: "actions",
					order: 0
				}]])]),
				_: 1
			}, 8, ["title", "description"])) : lo.value ? (o(), n(en, {
				key: 7,
				icon: "film",
				title: c(v)("browse.noLibrariesTitle"),
				description: c(v)("browse.noLibrariesDescription")
			}, null, 8, ["title", "description"])) : r("", !0),
			c(y).isAdmin ? (o(), n(rn, {
				key: 8,
				modelValue: x.value,
				"onUpdate:modelValue": a[0] ||= (e) => x.value = e,
				item: ai.value,
				onApplied: ci
			}, null, 8, ["modelValue", "item"])) : r("", !0),
			c(y).isAdmin ? (o(), n(an, {
				key: 9,
				modelValue: C.value,
				"onUpdate:modelValue": a[1] ||= (e) => C.value = e,
				item: oi.value,
				onApplied: li
			}, null, 8, ["modelValue", "item"])) : r("", !0),
			ne(on, {
				open: Q.value !== null,
				message: Q.value ? c(v)("browse.removeConfirm", { name: Q.value.name }) : "",
				"confirm-label": c(v)("itemActions.remove"),
				danger: "",
				"onUpdate:open": a[2] ||= (e) => {
					e || (Q.value = null);
				},
				onConfirm: rs
			}, null, 8, [
				"open",
				"message",
				"confirm-label"
			]),
			c(y).isAdmin ? (o(), n(sn, {
				key: 10,
				modelValue: c(w),
				"onUpdate:modelValue": a[3] ||= (e) => ie(w) ? w.value = e : null,
				item: c(si)
			}, null, 8, ["modelValue", "item"])) : r("", !0)
		]));
	}
}), [["__scopeId", "data-v-b5fc0e24"]]);
export { h as default };

//# sourceMappingURL=BrowsePage-CnUTAJ5p.js.map