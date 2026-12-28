import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as ee, createTextVNode as te, createVNode as ne, defineComponent as a, inject as re, isRef as ie, onMounted as ae, openBlock as o, reactive as oe, ref as s, renderList as se, renderSlot as ce, toDisplayString as le, unref as c, watch as ue, withCtx as de, withDirectives as l } from "vue";
import { useRouter as et } from "vue-router";
import { n as tt } from "./useApiBase-BXD5Hbq6.js";
import { n as nt } from "./useMessages-BKlx9AVz.js";
import { t as rt } from "./useLibrariesStore-BR4IcQXh.js";
import { a as it } from "./usePlayerStore-COIkrReu.js";
import { t as at } from "./useToastStore-C-q9iRWV.js";
import { t as ot } from "./useAuthStore-2IdvkuaM.js";
import { n as st } from "./ThumbRating-gTrrkBh9.js";
import { r as ct } from "./useProfileStore-2a6DwjYi.js";
import { n as lt, t as ut } from "./HomeRow-5aq6tDdy.js";
import { t as u } from "./MediaRow-CpYhRGJ-.js";
import { t as dt } from "./EmptyState-CfjhD5Pn.js";
import { t as en } from "./Spinner-DRQrJ3QN.js";
import { t as tn } from "./Button-CVU3keNo.js";
import { t as nn } from "./MetadataMatchModal-CqGL_uwR.js";
import { t as rn } from "./PosterPicker-Ck1QaV6I.js";
import { t as an } from "./ConfirmDialog-BaG_JasK.js";
import { n as on, t as sn } from "./useItemInspector-CGaph_nO.js";
import { t as d } from "./focusable-ahrMYzj0.js";
import { t as f } from "./client-29N8GYin.js";
import { t as cn } from "./recommendations-D2RXXa4e.js";
import { n as ln, r as p } from "./wireErrors-CuTNNGNM.js";
import { r as un } from "./useResolvePlayable-ICjLcyyf.js";
import { f as m } from "./messages-CB1FMGCV.js";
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
}, ir = 20, ar = 24, or = 20, sr = 20, h = /*#__PURE__*/ m(/* @__PURE__ */ a({
	__name: "BrowsePage",
	setup(a) {
		let m = tt(), h = re("phlixConfig", null), cr = t(() => h?.homeRows ?? []), g = rt(), lr = it(), _ = at(), { t: v } = nt(), y = ot(), ur = st(), dr = ct(), ei = et(), { syncResume: ti, continueWatchingItems: ni } = lt(), ri = s(null), b = s(!1), x = s(null), ii = s(!1), ai = s(null), { inspectorItem: oi, inspectorOpen: si, openInspector: S } = sn();
		function C(e) {
			ri.value = e, b.value = !0;
		}
		function ci(e) {
			w.set(e.id, e), x.value = { ...e }, _.success(v("library.metadataUpdated", { name: e.name }));
		}
		function li(e) {
			w.set(e.id, e), x.value = { ...e }, _.success(v("library.posterUpdated", { name: e.name }));
		}
		let ui = t(() => g.items.map((e) => ({
			id: `library-${e.id}`,
			title: e.name,
			query: {
				libraryId: e.id,
				topLevel: !0
			}
		}))), w = oe(/* @__PURE__ */ new Map());
		function T(e) {
			e.forEach((e) => w.set(e.id, e));
		}
		let di = t(() => {
			let e = lr.resumeMap;
			return ni.value.filter((t) => (e[t.id] ?? 0) > 0).sort((t, n) => (e[n.id] ?? 0) - (e[t.id] ?? 0)).slice(0, 12);
		}), E = 0, D = s([]), O = s(!1), k = s(null), A = null;
		function ea(e) {
			return A ? A.setBaseUrl(e) : A = new f({ baseUrl: e }), A;
		}
		async function j() {
			let e = E;
			O.value = !0, k.value = null;
			try {
				let t = await er(ea(m.value), { limit: ir });
				if (e !== E) return;
				D.value = t, T(t);
			} catch (t) {
				if (e !== E) return;
				k.value = p(t, v("browse.loadNextUpError"), h?.locale);
			} finally {
				e === E && (O.value = !1);
			}
		}
		let ta = t(() => !O.value && !k.value && D.value.length > 0), M = 0, N = s([]), P = s(!1), F = s(null), I = null;
		function na(e) {
			return I ? I.setBaseUrl(e) : I = new f({ baseUrl: e }), I;
		}
		async function L() {
			let e = M;
			P.value = !0, F.value = null;
			try {
				let { items: t } = await na(m.value).listFavorites({ limit: ar });
				if (e !== M) return;
				N.value = t, t.forEach((e) => ur.hydrate(e)), T(t);
			} catch (t) {
				if (e !== M) return;
				F.value = p(t, v("browse.loadFavoritesError"), h?.locale);
			} finally {
				e === M && (P.value = !1);
			}
		}
		let ra = t(() => !P.value && !F.value && N.value.length > 0), R = 0, z = s([]), B = s(!1), V = s(null), H = null;
		function ia(e) {
			return H ? H.setBaseUrl(e) : H = new f({ baseUrl: e }), H;
		}
		async function U() {
			let e = R;
			B.value = !0, V.value = null;
			try {
				let t = await cn(ia(m.value), { limit: or });
				if (e !== R) return;
				z.value = t, T(t);
			} catch (t) {
				if (e !== R) return;
				V.value = p(t, v("browse.loadRecommendationsError"), h?.locale);
			} finally {
				e === R && (B.value = !1);
			}
		}
		let aa = t(() => !B.value && !V.value && z.value.length > 0), W = 0, oa = s([]), sa = s(!1), ca = s(null), G = null;
		function la(e) {
			return G ? G.setBaseUrl(e) : G = new f({ baseUrl: e }), G;
		}
		async function ua() {
			let e = W;
			sa.value = !0, ca.value = null;
			try {
				let t = await dn(la(m.value), { limit: sr });
				if (e !== W) return;
				oa.value = t, T(t);
			} catch (t) {
				if (e !== W) return;
				ca.value = p(t, v("browse.loadMostWatchedError"), h?.locale);
			} finally {
				e === W && (sa.value = !1);
			}
		}
		let da = t(() => !sa.value && !ca.value && oa.value.length > 0);
		function eo() {
			g.load(m.value, !0), L(), j(), U(), ua();
		}
		ae(() => {
			g.load(m.value), L(), j(), U(), ua(), ti();
		}), ue(m, () => {
			E += 1, M += 1, R += 1, W += 1, eo();
		}), ue(() => dr.epoch, () => {
			E += 1, M += 1, R += 1, N.value = [], D.value = [], z.value = [], L(), j(), U(), ti();
		});
		let to = t(() => function(e, t, n) {
			return ln(e, {
				title: "Couldn’t load your libraries",
				description: t
			}, n);
		}(g.errorCode ?? null, g.error ?? "", h?.locale)), no = t(() => g.loaded && g.items.length === 0 && !g.error), ro = t(() => g.loading && g.items.length === 0 && !g.error);
		function io(e, t) {
			ei?.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		let ao = null;
		function oo(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function K(e) {
			ao?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			ao = t;
			let n = () => t !== ao;
			try {
				let r = new f({ baseUrl: m.value }), i = await un(r, m.value, e, lr.resumeMap, t?.signal);
				if (n()) return;
				if (!i) {
					_.info(v("library.nothingToPlay"));
					return;
				}
				io("player", i.id);
			} catch (e) {
				if (n() || oo(e)) return;
				_.error(p(e, v("library.unknownError"), h?.locale));
			}
		}
		function q(e) {
			ur.isFavorite(e.id) ? (_.success(v("itemActions.addedToList", { name: e.name })), N.value.some((t) => t.id === e.id) || (N.value = [...N.value, e])) : (_.info(v("itemActions.removedFromList", { name: e.name })), N.value = N.value.filter((t) => t.id !== e.id));
		}
		function J(e) {
			ei?.hasRoute("media") ? io("media", e.id) : _.info(v("common.detailsUnavailable", { name: e.name }));
		}
		function Y(e) {
			ur.isWatched(e.id) ? _.success(v("library.markedWatched", { name: e.name })) : _.info(v("library.markedUnwatched", { name: e.name }));
		}
		function X(e) {
			ri.value = e, b.value = !0;
		}
		function Z(e) {
			ai.value = e, ii.value = !0;
		}
		let so = null, Q = s(null);
		function $(e) {
			Q.value = e;
		}
		async function co() {
			let e = Q.value;
			if (Q.value = null, !e) return;
			so?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			so = t;
			let n = () => t !== so;
			try {
				if (await new f({ baseUrl: m.value }).deleteMediaItem(e.id), n()) return;
				N.value = N.value.filter((t) => t.id !== e.id), w.delete(e.id), _.success(v("library.itemRemoved", { name: e.name }));
			} catch (t) {
				if (n() || oo(t)) return;
				_.error(v("library.itemRemoveFailed", { name: e.name }), { message: p(t, v("library.unknownError"), h?.locale) });
			}
		}
		function lo(e) {
			let t = e.query?.libraryId;
			t && ei?.push({
				name: "library",
				params: { id: t }
			}).catch(() => {});
		}
		return (t, a) => (o(), i("div", tr, [
			ee("div", nr, [ce(t.$slots, "toolbar-extra", {}, void 0, !0)]),
			di.value.length ? l((o(), n(u, {
				key: 0,
				title: c(v)("browse.continueWatching"),
				items: di.value,
				"can-match": c(y).isAdmin,
				"hide-when-empty": "",
				"fetch-priority": "high",
				onPlay: K,
				onWatchlist: q,
				onInfo: J,
				onMatch: C,
				onMarkWatched: Y,
				onRefresh: X,
				onEditMetadata: C,
				onExploreData: c(S),
				onChoosePoster: Z,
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
			ta.value ? l((o(), n(u, {
				key: 1,
				title: c(v)("browse.nextUp"),
				items: D.value,
				"can-match": c(y).isAdmin,
				"hide-when-empty": "",
				onPlay: K,
				onWatchlist: q,
				onInfo: J,
				onMatch: C,
				onMarkWatched: Y,
				onRefresh: X,
				onEditMetadata: C,
				onExploreData: c(S),
				onChoosePoster: Z,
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
			ra.value ? l((o(), n(u, {
				key: 2,
				title: c(v)("itemActions.watchlist"),
				items: N.value,
				"can-match": c(y).isAdmin,
				"hide-when-empty": "",
				onPlay: K,
				onWatchlist: q,
				onInfo: J,
				onMatch: C,
				onMarkWatched: Y,
				onRefresh: X,
				onEditMetadata: C,
				onExploreData: c(S),
				onChoosePoster: Z,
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
			aa.value ? l((o(), n(u, {
				key: 3,
				title: c(v)("browse.recommended"),
				items: z.value,
				"can-match": c(y).isAdmin,
				"hide-when-empty": "",
				onPlay: K,
				onWatchlist: q,
				onInfo: J,
				onMatch: C,
				onMarkWatched: Y,
				onRefresh: X,
				onEditMetadata: C,
				onExploreData: c(S),
				onChoosePoster: Z,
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
			da.value ? l((o(), n(u, {
				key: 4,
				title: c(v)("browse.mostWatched"),
				items: oa.value,
				"can-match": c(y).isAdmin,
				"hide-when-empty": "",
				onPlay: K,
				onWatchlist: q,
				onInfo: J,
				onMatch: C,
				onMarkWatched: Y,
				onRefresh: X,
				onEditMetadata: C,
				onExploreData: c(S),
				onChoosePoster: Z,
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
			(o(!0), i(e, null, se(cr.value, (e, t) => l((o(), n(ut, {
				key: e.id,
				row: e,
				"api-base": c(m),
				"show-see-all": !!e.query?.libraryId,
				"can-match": c(y).isAdmin,
				"applied-item": x.value,
				onItemsLoaded: T,
				onSeeAll: lo,
				onPlay: K,
				onWatchlist: q,
				onInfo: J,
				onMatch: C,
				onMarkWatched: Y,
				onRefresh: X,
				onEditMetadata: C,
				onExploreData: c(S),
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
			(o(!0), i(e, null, se(ui.value, (e, t) => l((o(), n(ut, {
				key: e.id,
				row: e,
				"api-base": c(m),
				"can-match": c(y).isAdmin,
				"applied-item": x.value,
				onItemsLoaded: T,
				onSeeAll: lo,
				onPlay: K,
				onWatchlist: q,
				onInfo: J,
				onMatch: C,
				onMarkWatched: Y,
				onRefresh: X,
				onEditMetadata: C,
				onExploreData: c(S),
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
			ro.value ? (o(), i("div", rr, [ne(en, { label: c(v)("browse.loadingLibraries") }, null, 8, ["label"])])) : r("", !0),
			c(g).error ? (o(), n(dt, {
				key: 6,
				icon: "alert",
				title: to.value.title,
				description: to.value.description,
				role: "alert"
			}, {
				actions: de(() => [l((o(), n(tn, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: eo
				}, {
					default: de(() => [te(le(c(v)("common.retry")), 1)]),
					_: 1
				})), [[c(d), {
					group: "actions",
					order: 0
				}]])]),
				_: 1
			}, 8, ["title", "description"])) : no.value ? (o(), n(dt, {
				key: 7,
				icon: "film",
				title: c(v)("browse.noLibrariesTitle"),
				description: c(v)("browse.noLibrariesDescription")
			}, null, 8, ["title", "description"])) : r("", !0),
			c(y).isAdmin ? (o(), n(nn, {
				key: 8,
				modelValue: b.value,
				"onUpdate:modelValue": a[0] ||= (e) => b.value = e,
				item: ri.value,
				onApplied: ci
			}, null, 8, ["modelValue", "item"])) : r("", !0),
			c(y).isAdmin ? (o(), n(rn, {
				key: 9,
				modelValue: ii.value,
				"onUpdate:modelValue": a[1] ||= (e) => ii.value = e,
				item: ai.value,
				onApplied: li
			}, null, 8, ["modelValue", "item"])) : r("", !0),
			ne(an, {
				open: Q.value !== null,
				message: Q.value ? c(v)("browse.removeConfirm", { name: Q.value.name }) : "",
				"confirm-label": c(v)("itemActions.remove"),
				danger: "",
				"onUpdate:open": a[2] ||= (e) => {
					e || (Q.value = null);
				},
				onConfirm: co
			}, null, 8, [
				"open",
				"message",
				"confirm-label"
			]),
			c(y).isAdmin ? (o(), n(on, {
				key: 10,
				modelValue: c(si),
				"onUpdate:modelValue": a[3] ||= (e) => ie(si) ? si.value = e : null,
				item: c(oi)
			}, null, 8, ["modelValue", "item"])) : r("", !0)
		]));
	}
}), [["__scopeId", "data-v-ff9824b9"]]);
export { h as default };

//# sourceMappingURL=BrowsePage-DYyufxUt.js.map