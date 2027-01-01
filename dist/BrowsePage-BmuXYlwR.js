import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as ee, createTextVNode as te, createVNode as ne, defineComponent as a, inject as re, isRef as ie, onBeforeUnmount as ae, onMounted as oe, openBlock as o, reactive as se, ref as s, renderList as ce, renderSlot as le, toDisplayString as ue, unref as c, watch as l, withCtx as de, withDirectives as u } from "vue";
import { useRouter as et } from "vue-router";
import { n as tt } from "./useApiBase-BXD5Hbq6.js";
import { n as nt } from "./useMessages-BOWqzxJk.js";
import { t as rt } from "./useLibrariesStore-C7GR6_MA.js";
import { o as it } from "./usePlayerStore-BoRNEsBj.js";
import { t as at } from "./useToastStore-C-q9iRWV.js";
import { r as ot } from "./useAuthStore-IAHn3JDC.js";
import { t as st } from "./useUserItemDataStore-tJrX0WhC.js";
import { r as ct } from "./useProfileStore-0-GSdIJk.js";
import { t as lt } from "./useResumeSync-DevU4h_7.js";
import { t as d } from "./MediaRow-Bi-5d6MC.js";
import { t as ut } from "./HomeRow-DWUh1_4B.js";
import { t as dt } from "./EmptyState-C0b6xKuh.js";
import { t as en } from "./Spinner-i_v90oav.js";
import { t as tn } from "./Button-CvISsL1K.js";
import { t as nn } from "./MetadataMatchModal-BDx9zvsc.js";
import { t as rn } from "./PosterPicker-B0SMoPmn.js";
import { t as an } from "./ConfirmDialog-MHPUnNQy.js";
import { n as on, t as sn } from "./useItemInspector-DrCdQdr4.js";
import { t as f } from "./focusable-ZipMrs2x.js";
import { t as p } from "./client-Gi6lB8DW.js";
import { t as cn } from "./recommendations-D2RXXa4e.js";
import { n as ln, r as m } from "./wireErrors-DEq1PSP-.js";
import { r as un } from "./useResolvePlayable-ICjLcyyf.js";
import { t as h } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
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
}, ir = 20, ar = 24, or = 20, sr = 20, g = /*#__PURE__*/ h(/* @__PURE__ */ a({
	__name: "BrowsePage",
	setup(a) {
		let h = tt(), g = re("phlixConfig", null), cr = t(() => g?.homeRows ?? []), _ = rt(), lr = it(), v = at(), { t: y } = nt(), b = ot(), x = st(), ur = ct(), S = et(), { syncResume: dr, continueWatchingItems: ei } = lt(), C = s(null), w = s(!1), T = s(null), ti = s(!1), ni = s(null), { inspectorItem: ri, inspectorOpen: ii, openInspector: E } = sn();
		function D(e) {
			C.value = e, w.value = !0;
		}
		function ai(e) {
			O.set(e.id, e), T.value = { ...e }, v.success(y("library.metadataUpdated", { name: e.name }));
		}
		function oi(e) {
			O.set(e.id, e), T.value = { ...e }, v.success(y("library.posterUpdated", { name: e.name }));
		}
		let si = t(() => _.items.map((e) => ({
			id: `library-${e.id}`,
			title: e.name,
			query: {
				libraryId: e.id,
				topLevel: !0
			}
		}))), O = se(/* @__PURE__ */ new Map());
		function k(e) {
			e.forEach((e) => O.set(e.id, e));
		}
		let ci = t(() => {
			let e = lr.resumeMap;
			return ei.value.filter((t) => (e[t.id] ?? 0) > 0).sort((t, n) => (e[n.id] ?? 0) - (e[t.id] ?? 0)).slice(0, 12);
		}), A = 0, j = s([]), li = s(!1), ui = s(null), M = null;
		function di(e) {
			return M ? M.setBaseUrl(e) : M = new p({ baseUrl: e }), M;
		}
		async function ea() {
			let e = A;
			li.value = !0, ui.value = null;
			try {
				let t = await er(di(h.value), { limit: ir });
				if (e !== A) return;
				j.value = t, k(t);
			} catch (t) {
				if (e !== A) return;
				ui.value = m(t, y("browse.loadNextUpError"), g?.locale);
			} finally {
				e === A && (li.value = !1);
			}
		}
		let ta = t(() => !li.value && !ui.value && j.value.length > 0), N = 0, P = s([]), na = s(!1), ra = s(null), F = null;
		function ia(e) {
			return F ? F.setBaseUrl(e) : F = new p({ baseUrl: e }), F;
		}
		async function I() {
			let e = N;
			na.value = !0, ra.value = null;
			try {
				let { items: t } = await ia(h.value).listFavorites({ limit: ar });
				if (e !== N) return;
				P.value = t, t.forEach((e) => x.hydrate(e)), k(t), L.clear();
			} catch (t) {
				if (e !== N) return;
				ra.value = m(t, y("browse.loadFavoritesError"), g?.locale);
			} finally {
				e === N && (na.value = !1);
			}
		}
		let aa = t(() => !na.value && !ra.value && P.value.length > 0), L = se(/* @__PURE__ */ new Map()), oa = t(() => [...L].filter(([e, t]) => x.isFavorite(e) !== t));
		l(oa, (e) => {
			e.length !== 0 && (e.forEach(([e]) => L.delete(e)), I());
		});
		let R = 0, z = s([]), sa = s(!1), ca = s(null), B = null;
		function la(e) {
			return B ? B.setBaseUrl(e) : B = new p({ baseUrl: e }), B;
		}
		async function ua() {
			let e = R;
			sa.value = !0, ca.value = null;
			try {
				let t = await cn(la(h.value), { limit: or });
				if (e !== R) return;
				z.value = t, k(t);
			} catch (t) {
				if (e !== R) return;
				ca.value = m(t, y("browse.loadRecommendationsError"), g?.locale);
			} finally {
				e === R && (sa.value = !1);
			}
		}
		let da = t(() => !sa.value && !ca.value && z.value.length > 0), V = 0, eo = s([]), to = s(!1), no = s(null), H = null;
		function ro(e) {
			return H ? H.setBaseUrl(e) : H = new p({ baseUrl: e }), H;
		}
		async function io() {
			let e = V;
			to.value = !0, no.value = null;
			try {
				let t = await dn(ro(h.value), { limit: sr });
				if (e !== V) return;
				eo.value = t, k(t);
			} catch (t) {
				if (e !== V) return;
				no.value = m(t, y("browse.loadMostWatchedError"), g?.locale);
			} finally {
				e === V && (to.value = !1);
			}
		}
		let ao = t(() => !to.value && !no.value && eo.value.length > 0);
		function oo() {
			_.load(h.value, !0), I(), ea(), ua(), io();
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
		let U = null;
		oe(() => {
			_.load(h.value), U = so(() => {
				U = null, I(), ea(), ua(), io(), dr();
			});
		}), ae(() => {
			U?.(), U = null;
		}), l(h, () => {
			A += 1, N += 1, R += 1, V += 1, L.clear(), oo();
		}), l(() => ur.epoch, () => {
			A += 1, N += 1, R += 1, L.clear(), P.value = [], j.value = [], z.value = [], I(), ea(), ua(), dr();
		});
		let co = t(() => function(e, t, n) {
			return ln(e, {
				title: "Couldn’t load your libraries",
				description: t
			}, n);
		}(_.errorCode ?? null, _.error ?? "", g?.locale)), lo = t(() => _.loaded && _.items.length === 0 && !_.error), uo = t(() => _.loading && _.items.length === 0 && !_.error);
		function es(e, t) {
			S?.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		let W = null;
		function ts(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function G(e) {
			W?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			W = t;
			let n = () => t !== W;
			try {
				let r = new p({ baseUrl: h.value }), i = await un(r, h.value, e, lr.resumeMap, t?.signal);
				if (n()) return;
				if (!i) {
					v.info(y("library.nothingToPlay"));
					return;
				}
				es("player", i.id);
			} catch (e) {
				if (n() || ts(e)) return;
				v.error(m(e, y("library.unknownError"), g?.locale));
			}
		}
		function K(e) {
			x.isFavorite(e.id) ? (v.success(y("itemActions.addedToList", { name: e.name })), P.value.some((t) => t.id === e.id) || (P.value = [...P.value, e]), L.set(e.id, !0)) : (v.info(y("itemActions.removedFromList", { name: e.name })), P.value = P.value.filter((t) => t.id !== e.id), L.set(e.id, !1));
		}
		function q(e) {
			S?.hasRoute("media") ? es("media", e.id) : v.info(y("common.detailsUnavailable", { name: e.name }));
		}
		function J(e) {
			x.isWatched(e.id) ? v.success(y("library.markedWatched", { name: e.name })) : v.info(y("library.markedUnwatched", { name: e.name }));
		}
		function Y(e) {
			C.value = e, w.value = !0;
		}
		function X(e) {
			ni.value = e, ti.value = !0;
		}
		let Z = null, Q = s(null);
		function $(e) {
			Q.value = e;
		}
		async function ns() {
			let e = Q.value;
			if (Q.value = null, !e) return;
			Z?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			Z = t;
			let n = () => t !== Z;
			try {
				if (await new p({ baseUrl: h.value }).deleteMediaItem(e.id), n()) return;
				P.value = P.value.filter((t) => t.id !== e.id), O.delete(e.id), v.success(y("library.itemRemoved", { name: e.name }));
			} catch (t) {
				if (n() || ts(t)) return;
				v.error(y("library.itemRemoveFailed", { name: e.name }), { message: m(t, y("library.unknownError"), g?.locale) });
			}
		}
		function rs(e) {
			let t = e.query?.libraryId;
			t && S?.push({
				name: "library",
				params: { id: t }
			}).catch(() => {});
		}
		return (t, a) => (o(), i("div", tr, [
			ee("div", nr, [le(t.$slots, "toolbar-extra", {}, void 0, !0)]),
			ci.value.length ? u((o(), n(d, {
				key: 0,
				title: c(y)("browse.continueWatching"),
				items: ci.value,
				"can-match": c(b).isAdmin,
				"applied-item": T.value,
				"hide-when-empty": "",
				"fetch-priority": "high",
				onPlay: G,
				onWatchlist: K,
				onInfo: q,
				onMatch: D,
				onMarkWatched: J,
				onRefresh: Y,
				onEditMetadata: D,
				onExploreData: c(E),
				onChoosePoster: X,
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
			ta.value ? u((o(), n(d, {
				key: 1,
				title: c(y)("browse.nextUp"),
				items: j.value,
				"can-match": c(b).isAdmin,
				"applied-item": T.value,
				"hide-when-empty": "",
				onPlay: G,
				onWatchlist: K,
				onInfo: q,
				onMatch: D,
				onMarkWatched: J,
				onRefresh: Y,
				onEditMetadata: D,
				onExploreData: c(E),
				onChoosePoster: X,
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
			aa.value ? u((o(), n(d, {
				key: 2,
				title: c(y)("itemActions.watchlist"),
				items: P.value,
				"can-match": c(b).isAdmin,
				"applied-item": T.value,
				"hide-when-empty": "",
				onPlay: G,
				onWatchlist: K,
				onInfo: q,
				onMatch: D,
				onMarkWatched: J,
				onRefresh: Y,
				onEditMetadata: D,
				onExploreData: c(E),
				onChoosePoster: X,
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
			da.value ? u((o(), n(d, {
				key: 3,
				title: c(y)("browse.recommended"),
				items: z.value,
				"can-match": c(b).isAdmin,
				"applied-item": T.value,
				"hide-when-empty": "",
				onPlay: G,
				onWatchlist: K,
				onInfo: q,
				onMatch: D,
				onMarkWatched: J,
				onRefresh: Y,
				onEditMetadata: D,
				onExploreData: c(E),
				onChoosePoster: X,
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
			ao.value ? u((o(), n(d, {
				key: 4,
				title: c(y)("browse.mostWatched"),
				items: eo.value,
				"can-match": c(b).isAdmin,
				"applied-item": T.value,
				"hide-when-empty": "",
				onPlay: G,
				onWatchlist: K,
				onInfo: q,
				onMatch: D,
				onMarkWatched: J,
				onRefresh: Y,
				onEditMetadata: D,
				onExploreData: c(E),
				onChoosePoster: X,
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
			(o(!0), i(e, null, ce(cr.value, (e, t) => u((o(), n(ut, {
				key: e.id,
				row: e,
				"api-base": c(h),
				"show-see-all": !!e.query?.libraryId,
				"can-match": c(b).isAdmin,
				"applied-item": T.value,
				onItemsLoaded: k,
				onSeeAll: rs,
				onPlay: G,
				onWatchlist: K,
				onInfo: q,
				onMatch: D,
				onMarkWatched: J,
				onRefresh: Y,
				onEditMetadata: D,
				onExploreData: c(E),
				onChoosePoster: X,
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
			(o(!0), i(e, null, ce(si.value, (e, t) => u((o(), n(ut, {
				key: e.id,
				row: e,
				"api-base": c(h),
				"can-match": c(b).isAdmin,
				"applied-item": T.value,
				onItemsLoaded: k,
				onSeeAll: rs,
				onPlay: G,
				onWatchlist: K,
				onInfo: q,
				onMatch: D,
				onMarkWatched: J,
				onRefresh: Y,
				onEditMetadata: D,
				onExploreData: c(E),
				onChoosePoster: X,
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
			uo.value ? (o(), i("div", rr, [ne(en, { label: c(y)("browse.loadingLibraries") }, null, 8, ["label"])])) : r("", !0),
			c(_).error ? (o(), n(dt, {
				key: 6,
				icon: "alert",
				title: co.value.title,
				description: co.value.description,
				role: "alert"
			}, {
				actions: de(() => [u((o(), n(tn, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: oo
				}, {
					default: de(() => [te(ue(c(y)("common.retry")), 1)]),
					_: 1
				})), [[c(f), {
					group: "actions",
					order: 0
				}]])]),
				_: 1
			}, 8, ["title", "description"])) : lo.value ? (o(), n(dt, {
				key: 7,
				icon: "film",
				title: c(y)("browse.noLibrariesTitle"),
				description: c(y)("browse.noLibrariesDescription")
			}, null, 8, ["title", "description"])) : r("", !0),
			c(b).isAdmin ? (o(), n(nn, {
				key: 8,
				modelValue: w.value,
				"onUpdate:modelValue": a[0] ||= (e) => w.value = e,
				item: C.value,
				onApplied: ai
			}, null, 8, ["modelValue", "item"])) : r("", !0),
			c(b).isAdmin ? (o(), n(rn, {
				key: 9,
				modelValue: ti.value,
				"onUpdate:modelValue": a[1] ||= (e) => ti.value = e,
				item: ni.value,
				onApplied: oi
			}, null, 8, ["modelValue", "item"])) : r("", !0),
			ne(an, {
				open: Q.value !== null,
				message: Q.value ? c(y)("browse.removeConfirm", { name: Q.value.name }) : "",
				"confirm-label": c(y)("itemActions.remove"),
				danger: "",
				"onUpdate:open": a[2] ||= (e) => {
					e || (Q.value = null);
				},
				onConfirm: ns
			}, null, 8, [
				"open",
				"message",
				"confirm-label"
			]),
			c(b).isAdmin ? (o(), n(on, {
				key: 10,
				modelValue: c(ii),
				"onUpdate:modelValue": a[3] ||= (e) => ie(ii) ? ii.value = e : null,
				item: c(ri)
			}, null, 8, ["modelValue", "item"])) : r("", !0)
		]));
	}
}), [["__scopeId", "data-v-fb619449"]]);
export { g as default };

//# sourceMappingURL=BrowsePage-BmuXYlwR.js.map