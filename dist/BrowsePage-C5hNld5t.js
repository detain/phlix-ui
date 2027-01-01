import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as ee, createTextVNode as te, createVNode as ne, defineComponent as a, inject as re, isRef as ie, onBeforeUnmount as ae, onMounted as oe, openBlock as o, reactive as se, ref as s, renderList as ce, renderSlot as le, toDisplayString as ue, unref as c, watch as de, withCtx as et, withDirectives as l } from "vue";
import { useRouter as tt } from "vue-router";
import { n as nt } from "./useApiBase-BXD5Hbq6.js";
import { n as rt } from "./useMessages-DQ3mfOpP.js";
import { t as it } from "./useLibrariesStore-BMvSvRbG.js";
import { o as at } from "./usePlayerStore-C6VYyGem.js";
import { t as ot } from "./useToastStore-C-q9iRWV.js";
import { r as st } from "./useAuthStore-DePrAjea.js";
import { t as ct } from "./useUserItemDataStore-ClS2Xnsg.js";
import { r as lt } from "./useProfileStore-shQ9t3HO.js";
import { t as ut } from "./useResumeSync-HJO9IDYz.js";
import { t as u } from "./MediaRow-D-EXK1Hg.js";
import { t as dt } from "./HomeRow-BzEKtzMw.js";
import { t as en } from "./EmptyState-C0b6xKuh.js";
import { t as tn } from "./Spinner-CoXmt1Qo.js";
import { t as nn } from "./Button-CvISsL1K.js";
import { t as rn } from "./MetadataMatchModal-Cki4dB6O.js";
import { t as an } from "./PosterPicker-j-K06pye.js";
import { t as on } from "./ConfirmDialog-DqzM_oMm.js";
import { n as sn, t as cn } from "./useItemInspector-D7kQnQFD.js";
import { t as d } from "./focusable-ZipMrs2x.js";
import { t as f } from "./client-8Rvw_Gil.js";
import { t as ln } from "./recommendations-D2RXXa4e.js";
import { n as un, r as p } from "./wireErrors-5kOR09Rr.js";
import { r as dn } from "./useResolvePlayable-ICjLcyyf.js";
import { t as m } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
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
}, ar = 20, or = 24, sr = 20, cr = 20, h = /*#__PURE__*/ m(/* @__PURE__ */ a({
	__name: "BrowsePage",
	setup(a) {
		let m = nt(), h = re("phlixConfig", null), lr = t(() => h?.homeRows ?? []), g = it(), ur = at(), _ = ot(), { t: v } = rt(), y = st(), b = ct(), dr = lt(), x = tt(), { syncResume: ei, continueWatchingItems: ti } = ut(), S = s(null), C = s(!1), w = s(null), T = s(!1), ni = s(null), { inspectorItem: ri, inspectorOpen: E, openInspector: D } = cn();
		function O(e) {
			S.value = e, C.value = !0;
		}
		function ii(e) {
			k.set(e.id, e), w.value = { ...e }, _.success(v("library.metadataUpdated", { name: e.name }));
		}
		function ai(e) {
			k.set(e.id, e), w.value = { ...e }, _.success(v("library.posterUpdated", { name: e.name }));
		}
		let oi = t(() => g.items.map((e) => ({
			id: `library-${e.id}`,
			title: e.name,
			query: {
				libraryId: e.id,
				topLevel: !0
			}
		}))), k = se(/* @__PURE__ */ new Map());
		function A(e) {
			e.forEach((e) => k.set(e.id, e));
		}
		let si = t(() => {
			let e = ur.resumeMap;
			return ti.value.filter((t) => (e[t.id] ?? 0) > 0).sort((t, n) => (e[n.id] ?? 0) - (e[t.id] ?? 0)).slice(0, 12);
		}), j = 0, M = s([]), N = s(!1), ci = s(null), P = null;
		function li(e) {
			return P ? P.setBaseUrl(e) : P = new f({ baseUrl: e }), P;
		}
		async function ui() {
			let e = j;
			N.value = !0, ci.value = null;
			try {
				let t = await tr(li(m.value), { limit: ar });
				if (e !== j) return;
				M.value = t, A(t);
			} catch (t) {
				if (e !== j) return;
				ci.value = p(t, v("browse.loadNextUpError"), h?.locale);
			} finally {
				e === j && (N.value = !1);
			}
		}
		let di = t(() => !N.value && !ci.value && M.value.length > 0), F = 0, I = s([]), ea = s(!1), ta = s(null), L = null;
		function na(e) {
			return L ? L.setBaseUrl(e) : L = new f({ baseUrl: e }), L;
		}
		async function ra() {
			let e = F;
			ea.value = !0, ta.value = null;
			try {
				let { items: t } = await na(m.value).listFavorites({ limit: or });
				if (e !== F) return;
				I.value = t, t.forEach((e) => b.hydrate(e)), A(t);
			} catch (t) {
				if (e !== F) return;
				ta.value = p(t, v("browse.loadFavoritesError"), h?.locale);
			} finally {
				e === F && (ea.value = !1);
			}
		}
		let ia = t(() => !ea.value && !ta.value && I.value.length > 0), R = 0, z = s([]), aa = s(!1), oa = s(null), B = null;
		function sa(e) {
			return B ? B.setBaseUrl(e) : B = new f({ baseUrl: e }), B;
		}
		async function ca() {
			let e = R;
			aa.value = !0, oa.value = null;
			try {
				let t = await ln(sa(m.value), { limit: sr });
				if (e !== R) return;
				z.value = t, A(t);
			} catch (t) {
				if (e !== R) return;
				oa.value = p(t, v("browse.loadRecommendationsError"), h?.locale);
			} finally {
				e === R && (aa.value = !1);
			}
		}
		let la = t(() => !aa.value && !oa.value && z.value.length > 0), V = 0, ua = s([]), da = s(!1), eo = s(null), H = null;
		function to(e) {
			return H ? H.setBaseUrl(e) : H = new f({ baseUrl: e }), H;
		}
		async function no() {
			let e = V;
			da.value = !0, eo.value = null;
			try {
				let t = await er(to(m.value), { limit: cr });
				if (e !== V) return;
				ua.value = t, A(t);
			} catch (t) {
				if (e !== V) return;
				eo.value = p(t, v("browse.loadMostWatchedError"), h?.locale);
			} finally {
				e === V && (da.value = !1);
			}
		}
		let ro = t(() => !da.value && !eo.value && ua.value.length > 0);
		function io() {
			g.load(m.value, !0), ra(), ui(), ca(), no();
		}
		function ao(e) {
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
			g.load(m.value), U = ao(() => {
				U = null, ra(), ui(), ca(), no(), ei();
			});
		}), ae(() => {
			U?.(), U = null;
		}), de(m, () => {
			j += 1, F += 1, R += 1, V += 1, io();
		}), de(() => dr.epoch, () => {
			j += 1, F += 1, R += 1, I.value = [], M.value = [], z.value = [], ra(), ui(), ca(), ei();
		});
		let oo = t(() => function(e, t, n) {
			return un(e, {
				title: "Couldn’t load your libraries",
				description: t
			}, n);
		}(g.errorCode ?? null, g.error ?? "", h?.locale)), so = t(() => g.loaded && g.items.length === 0 && !g.error), co = t(() => g.loading && g.items.length === 0 && !g.error);
		function lo(e, t) {
			x?.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		let W = null;
		function uo(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function G(e) {
			W?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			W = t;
			let n = () => t !== W;
			try {
				let r = new f({ baseUrl: m.value }), i = await dn(r, m.value, e, ur.resumeMap, t?.signal);
				if (n()) return;
				if (!i) {
					_.info(v("library.nothingToPlay"));
					return;
				}
				lo("player", i.id);
			} catch (e) {
				if (n() || uo(e)) return;
				_.error(p(e, v("library.unknownError"), h?.locale));
			}
		}
		function K(e) {
			b.isFavorite(e.id) ? (_.success(v("itemActions.addedToList", { name: e.name })), I.value.some((t) => t.id === e.id) || (I.value = [...I.value, e])) : (_.info(v("itemActions.removedFromList", { name: e.name })), I.value = I.value.filter((t) => t.id !== e.id));
		}
		function q(e) {
			x?.hasRoute("media") ? lo("media", e.id) : _.info(v("common.detailsUnavailable", { name: e.name }));
		}
		function J(e) {
			b.isWatched(e.id) ? _.success(v("library.markedWatched", { name: e.name })) : _.info(v("library.markedUnwatched", { name: e.name }));
		}
		function Y(e) {
			S.value = e, C.value = !0;
		}
		function X(e) {
			ni.value = e, T.value = !0;
		}
		let Z = null, Q = s(null);
		function $(e) {
			Q.value = e;
		}
		async function es() {
			let e = Q.value;
			if (Q.value = null, !e) return;
			Z?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			Z = t;
			let n = () => t !== Z;
			try {
				if (await new f({ baseUrl: m.value }).deleteMediaItem(e.id), n()) return;
				I.value = I.value.filter((t) => t.id !== e.id), k.delete(e.id), _.success(v("library.itemRemoved", { name: e.name }));
			} catch (t) {
				if (n() || uo(t)) return;
				_.error(v("library.itemRemoveFailed", { name: e.name }), { message: p(t, v("library.unknownError"), h?.locale) });
			}
		}
		function ts(e) {
			let t = e.query?.libraryId;
			t && x?.push({
				name: "library",
				params: { id: t }
			}).catch(() => {});
		}
		return (t, a) => (o(), i("div", nr, [
			ee("div", rr, [le(t.$slots, "toolbar-extra", {}, void 0, !0)]),
			si.value.length ? l((o(), n(u, {
				key: 0,
				title: c(v)("browse.continueWatching"),
				items: si.value,
				"can-match": c(y).isAdmin,
				"hide-when-empty": "",
				"fetch-priority": "high",
				onPlay: G,
				onWatchlist: K,
				onInfo: q,
				onMatch: O,
				onMarkWatched: J,
				onRefresh: Y,
				onEditMetadata: O,
				onExploreData: c(D),
				onChoosePoster: X,
				onRemove: $
			}, null, 8, [
				"title",
				"items",
				"can-match",
				"onExploreData"
			])), [[c(d), {
				group: "rails",
				order: 0
			}]]) : r("", !0),
			di.value ? l((o(), n(u, {
				key: 1,
				title: c(v)("browse.nextUp"),
				items: M.value,
				"can-match": c(y).isAdmin,
				"hide-when-empty": "",
				onPlay: G,
				onWatchlist: K,
				onInfo: q,
				onMatch: O,
				onMarkWatched: J,
				onRefresh: Y,
				onEditMetadata: O,
				onExploreData: c(D),
				onChoosePoster: X,
				onRemove: $
			}, null, 8, [
				"title",
				"items",
				"can-match",
				"onExploreData"
			])), [[c(d), {
				group: "rails",
				order: 1
			}]]) : r("", !0),
			ia.value ? l((o(), n(u, {
				key: 2,
				title: c(v)("itemActions.watchlist"),
				items: I.value,
				"can-match": c(y).isAdmin,
				"hide-when-empty": "",
				onPlay: G,
				onWatchlist: K,
				onInfo: q,
				onMatch: O,
				onMarkWatched: J,
				onRefresh: Y,
				onEditMetadata: O,
				onExploreData: c(D),
				onChoosePoster: X,
				onRemove: $
			}, null, 8, [
				"title",
				"items",
				"can-match",
				"onExploreData"
			])), [[c(d), {
				group: "rails",
				order: 2
			}]]) : r("", !0),
			la.value ? l((o(), n(u, {
				key: 3,
				title: c(v)("browse.recommended"),
				items: z.value,
				"can-match": c(y).isAdmin,
				"hide-when-empty": "",
				onPlay: G,
				onWatchlist: K,
				onInfo: q,
				onMatch: O,
				onMarkWatched: J,
				onRefresh: Y,
				onEditMetadata: O,
				onExploreData: c(D),
				onChoosePoster: X,
				onRemove: $
			}, null, 8, [
				"title",
				"items",
				"can-match",
				"onExploreData"
			])), [[c(d), {
				group: "rails",
				order: 3
			}]]) : r("", !0),
			ro.value ? l((o(), n(u, {
				key: 4,
				title: c(v)("browse.mostWatched"),
				items: ua.value,
				"can-match": c(y).isAdmin,
				"hide-when-empty": "",
				onPlay: G,
				onWatchlist: K,
				onInfo: q,
				onMatch: O,
				onMarkWatched: J,
				onRefresh: Y,
				onEditMetadata: O,
				onExploreData: c(D),
				onChoosePoster: X,
				onRemove: $
			}, null, 8, [
				"title",
				"items",
				"can-match",
				"onExploreData"
			])), [[c(d), {
				group: "rails",
				order: 4
			}]]) : r("", !0),
			(o(!0), i(e, null, ce(lr.value, (e, t) => l((o(), n(dt, {
				key: e.id,
				row: e,
				"api-base": c(m),
				"show-see-all": !!e.query?.libraryId,
				"can-match": c(y).isAdmin,
				"applied-item": w.value,
				onItemsLoaded: A,
				onSeeAll: ts,
				onPlay: G,
				onWatchlist: K,
				onInfo: q,
				onMatch: O,
				onMarkWatched: J,
				onRefresh: Y,
				onEditMetadata: O,
				onExploreData: c(D),
				onChoosePoster: X,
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
			(o(!0), i(e, null, ce(oi.value, (e, t) => l((o(), n(dt, {
				key: e.id,
				row: e,
				"api-base": c(m),
				"can-match": c(y).isAdmin,
				"applied-item": w.value,
				onItemsLoaded: A,
				onSeeAll: ts,
				onPlay: G,
				onWatchlist: K,
				onInfo: q,
				onMatch: O,
				onMarkWatched: J,
				onRefresh: Y,
				onEditMetadata: O,
				onExploreData: c(D),
				onChoosePoster: X,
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
			co.value ? (o(), i("div", ir, [ne(tn, { label: c(v)("browse.loadingLibraries") }, null, 8, ["label"])])) : r("", !0),
			c(g).error ? (o(), n(en, {
				key: 6,
				icon: "alert",
				title: oo.value.title,
				description: oo.value.description,
				role: "alert"
			}, {
				actions: et(() => [l((o(), n(nn, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: io
				}, {
					default: et(() => [te(ue(c(v)("common.retry")), 1)]),
					_: 1
				})), [[c(d), {
					group: "actions",
					order: 0
				}]])]),
				_: 1
			}, 8, ["title", "description"])) : so.value ? (o(), n(en, {
				key: 7,
				icon: "film",
				title: c(v)("browse.noLibrariesTitle"),
				description: c(v)("browse.noLibrariesDescription")
			}, null, 8, ["title", "description"])) : r("", !0),
			c(y).isAdmin ? (o(), n(rn, {
				key: 8,
				modelValue: C.value,
				"onUpdate:modelValue": a[0] ||= (e) => C.value = e,
				item: S.value,
				onApplied: ii
			}, null, 8, ["modelValue", "item"])) : r("", !0),
			c(y).isAdmin ? (o(), n(an, {
				key: 9,
				modelValue: T.value,
				"onUpdate:modelValue": a[1] ||= (e) => T.value = e,
				item: ni.value,
				onApplied: ai
			}, null, 8, ["modelValue", "item"])) : r("", !0),
			ne(on, {
				open: Q.value !== null,
				message: Q.value ? c(v)("browse.removeConfirm", { name: Q.value.name }) : "",
				"confirm-label": c(v)("itemActions.remove"),
				danger: "",
				"onUpdate:open": a[2] ||= (e) => {
					e || (Q.value = null);
				},
				onConfirm: es
			}, null, 8, [
				"open",
				"message",
				"confirm-label"
			]),
			c(y).isAdmin ? (o(), n(sn, {
				key: 10,
				modelValue: c(E),
				"onUpdate:modelValue": a[3] ||= (e) => ie(E) ? E.value = e : null,
				item: c(ri)
			}, null, 8, ["modelValue", "item"])) : r("", !0)
		]));
	}
}), [["__scopeId", "data-v-11e94f3e"]]);
export { h as default };

//# sourceMappingURL=BrowsePage-C5hNld5t.js.map