import { n as e } from "./useApiBase-DXTBY90j.js";
import { n as t } from "./useMessages-BB_tWzWy.js";
import { t as n } from "./useLibrariesStore-5DlZihZ0.js";
import { a as r } from "./usePlayerStore-D92xJDuV.js";
import { t as i } from "./useToastStore-C4gUSEOn.js";
import { t as ee } from "./useAuthStore-CjJyGxR_.js";
import { n as te } from "./ThumbRating-CxyikE7U.js";
import { r as ne } from "./useProfileStore-8GyawqXu.js";
import { n as re, t as ie } from "./HomeRow-CeYYyI1L.js";
import { t as a } from "./MediaRow-NTC5f0be.js";
import { t as ae } from "./EmptyState-Bb6NljWZ.js";
import { t as oe } from "./Spinner-Z5mLjZNW.js";
import { t as se } from "./Button-BL2R8l_1.js";
import { t as ce } from "./MetadataMatchModal-BpaLmuj4.js";
import { t as le } from "./PosterPicker-DDjGyoDu.js";
import { t as ue } from "./ConfirmDialog-iuaHVvi_.js";
import { n as de, t as fe } from "./useItemInspector-BENISMEc.js";
import { t as o } from "./client-WlRfSKmL.js";
import { t as pe } from "./recommendations-BcfmbNnF.js";
import { n as me, r as s } from "./wireErrors-IWJvig7q.js";
import { r as he } from "./useResolvePlayable-C1Fgbq2a.js";
import { f as c } from "./messages-DJWXoUr6.js";
import { Fragment as ge, computed as l, createBlock as u, createCommentVNode as d, createElementBlock as f, createElementVNode as _e, createTextVNode as ve, createVNode as p, defineComponent as m, inject as ye, isRef as be, onMounted as xe, openBlock as h, reactive as Se, ref as g, renderList as Ce, renderSlot as we, toDisplayString as Te, unref as _, watch as Ee, withCtx as De } from "vue";
import { useRouter as Oe } from "vue-router";
// src/api/mostWatched.ts
async function ke(e, t = {}, n) {
	let r = { limit: String(t.limit ?? 20) }, i = await e.get("/api/v1/media/most-watched", r, n);
	return Array.isArray(i.items) ? i.items : [];
}
// src/api/nextUp.ts
async function Ae(e, t = {}, n) {
	let r = { limit: String(t.limit ?? 20) }, i = await e.get("/api/v1/users/me/next-up", r, n);
	return Array.isArray(i.items) ? i.items : [];
}
// src/pages/browseErrors.ts
function je(e, t, n) {
	return me(e, {
		title: "Couldn’t load your libraries",
		description: t
	}, n);
}
// src/pages/BrowsePage.vue?vue&type=script&setup=true&lang.ts
var Me = { class: "browse-page" }, Ne = { class: "browse-toolbar" }, Pe = {
	key: 5,
	class: "browse-loading"
}, Fe = 20, Ie = 24, Le = 20, Re = 20, ze = /*#__PURE__*/ c(/* @__PURE__ */ m({
	__name: "BrowsePage",
	setup(me) {
		let c = e(), m = ye("phlixConfig", null), ze = l(() => m?.homeRows ?? []), v = n(), Be = r(), y = i(), { t: b } = t(), x = ee(), Ve = te(), He = ne(), S = Oe(), { syncResume: Ue, continueWatchingItems: We } = re(), C = g(null), w = g(!1), T = g(null), E = g(!1), Ge = g(null), { inspectorItem: Ke, inspectorOpen: qe, openInspector: D } = fe();
		function O(e) {
			C.value = e, w.value = !0;
		}
		function Je(e) {
			k.set(e.id, e), T.value = { ...e }, y.success(b("library.metadataUpdated", { name: e.name }));
		}
		function Ye(e) {
			k.set(e.id, e), T.value = { ...e }, y.success(b("library.posterUpdated", { name: e.name }));
		}
		let Xe = l(() => v.items.map((e) => ({
			id: `library-${e.id}`,
			title: e.name,
			query: {
				libraryId: e.id,
				topLevel: !0
			}
		}))), k = Se(/* @__PURE__ */ new Map());
		function A(e) {
			e.forEach((e) => k.set(e.id, e));
		}
		let Ze = l(() => {
			let e = Be.resumeMap;
			return We.value.filter((t) => (e[t.id] ?? 0) > 0).sort((t, n) => (e[n.id] ?? 0) - (e[t.id] ?? 0)).slice(0, 12);
		}), j = 0, M = g([]), Qe = g(!1), $e = g(null), N = null;
		function et(e) {
			return N ? N.setBaseUrl(e) : N = new o({ baseUrl: e }), N;
		}
		async function P() {
			let e = j;
			Qe.value = !0, $e.value = null;
			try {
				let t = await Ae(et(c.value), { limit: Fe });
				if (e !== j) return;
				M.value = t, A(t);
			} catch (t) {
				if (e !== j) return;
				$e.value = s(t, b("browse.loadNextUpError"), m?.locale);
			} finally {
				e === j && (Qe.value = !1);
			}
		}
		let tt = l(() => !Qe.value && !$e.value && M.value.length > 0), F = 0, I = g([]), L = g(!1), R = g(null), z = null;
		function nt(e) {
			return z ? z.setBaseUrl(e) : z = new o({ baseUrl: e }), z;
		}
		async function B() {
			let e = F;
			L.value = !0, R.value = null;
			try {
				let { items: t } = await nt(c.value).listFavorites({ limit: Ie });
				if (e !== F) return;
				I.value = t, t.forEach((e) => Ve.hydrate(e)), A(t);
			} catch (t) {
				if (e !== F) return;
				R.value = s(t, b("browse.loadFavoritesError"), m?.locale);
			} finally {
				e === F && (L.value = !1);
			}
		}
		let rt = l(() => !L.value && !R.value && I.value.length > 0), V = 0, H = g([]), it = g(!1), at = g(null), U = null;
		function ot(e) {
			return U ? U.setBaseUrl(e) : U = new o({ baseUrl: e }), U;
		}
		async function st() {
			let e = V;
			it.value = !0, at.value = null;
			try {
				let t = await pe(ot(c.value), { limit: Le });
				if (e !== V) return;
				H.value = t, A(t);
			} catch (t) {
				if (e !== V) return;
				at.value = s(t, b("browse.loadRecommendationsError"), m?.locale);
			} finally {
				e === V && (it.value = !1);
			}
		}
		let ct = l(() => !it.value && !at.value && H.value.length > 0), W = 0, lt = g([]), ut = g(!1), dt = g(null), G = null;
		function ft(e) {
			return G ? G.setBaseUrl(e) : G = new o({ baseUrl: e }), G;
		}
		async function pt() {
			let e = W;
			ut.value = !0, dt.value = null;
			try {
				let t = await ke(ft(c.value), { limit: Re });
				if (e !== W) return;
				lt.value = t, A(t);
			} catch (t) {
				if (e !== W) return;
				dt.value = s(t, b("browse.loadMostWatchedError"), m?.locale);
			} finally {
				e === W && (ut.value = !1);
			}
		}
		let mt = l(() => !ut.value && !dt.value && lt.value.length > 0);
		function ht() {
			v.load(c.value, !0), B(), P(), st(), pt();
		}
		xe(() => {
			v.load(c.value), B(), P(), st(), pt(), Ue();
		}), Ee(c, () => {
			j += 1, F += 1, V += 1, W += 1, ht();
		}), Ee(() => He.epoch, () => {
			j += 1, F += 1, V += 1, I.value = [], M.value = [], H.value = [], B(), P(), st(), Ue();
		});
		let gt = l(() => je(v.errorCode ?? null, v.error ?? "", m?.locale)), _t = l(() => v.loaded && v.items.length === 0 && !v.error), vt = l(() => v.loading && v.items.length === 0 && !v.error);
		function yt(e, t) {
			S?.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		let bt = null;
		function xt(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function K(e) {
			bt?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			bt = t;
			let n = () => t !== bt;
			try {
				let r = new o({ baseUrl: c.value }), i = await he(r, c.value, e, Be.resumeMap, t?.signal);
				if (n()) return;
				if (!i) {
					y.info(b("library.nothingToPlay"));
					return;
				}
				yt("player", i.id);
			} catch (e) {
				if (n() || xt(e)) return;
				y.error(s(e, b("library.unknownError"), m?.locale));
			}
		}
		function q(e) {
			Ve.isFavorite(e.id) ? (y.success(b("itemActions.addedToList", { name: e.name })), I.value.some((t) => t.id === e.id) || (I.value = [...I.value, e])) : (y.info(b("itemActions.removedFromList", { name: e.name })), I.value = I.value.filter((t) => t.id !== e.id));
		}
		function J(e) {
			S?.hasRoute("media") ? yt("media", e.id) : y.info(b("common.detailsUnavailable", { name: e.name }));
		}
		function Y(e) {
			Ve.isWatched(e.id) ? y.success(b("library.markedWatched", { name: e.name })) : y.info(b("library.markedUnwatched", { name: e.name }));
		}
		function X(e) {
			C.value = e, w.value = !0;
		}
		function Z(e) {
			Ge.value = e, E.value = !0;
		}
		let St = null, Q = g(null);
		function $(e) {
			Q.value = e;
		}
		async function Ct() {
			let e = Q.value;
			if (Q.value = null, !e) return;
			St?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			St = t;
			let n = () => t !== St;
			try {
				if (await new o({ baseUrl: c.value }).deleteMediaItem(e.id), n()) return;
				I.value = I.value.filter((t) => t.id !== e.id), k.delete(e.id), y.success(b("library.itemRemoved", { name: e.name }));
			} catch (t) {
				if (n() || xt(t)) return;
				y.error(b("library.itemRemoveFailed", { name: e.name }), { message: s(t, b("library.unknownError"), m?.locale) });
			}
		}
		function wt(e) {
			let t = e.query?.libraryId;
			t && S?.push({
				name: "library",
				params: { id: t }
			}).catch(() => {});
		}
		return (e, t) => (h(), f("div", Me, [
			_e("div", Ne, [we(e.$slots, "toolbar-extra", {}, void 0, !0)]),
			Ze.value.length ? (h(), u(a, {
				key: 0,
				title: _(b)("browse.continueWatching"),
				items: Ze.value,
				"can-match": _(x).isAdmin,
				"hide-when-empty": "",
				"fetch-priority": "high",
				onPlay: K,
				onWatchlist: q,
				onInfo: J,
				onMatch: O,
				onMarkWatched: Y,
				onRefresh: X,
				onEditMetadata: O,
				onExploreData: _(D),
				onChoosePoster: Z,
				onRemove: $
			}, null, 8, [
				"title",
				"items",
				"can-match",
				"onExploreData"
			])) : d("", !0),
			tt.value ? (h(), u(a, {
				key: 1,
				title: _(b)("browse.nextUp"),
				items: M.value,
				"can-match": _(x).isAdmin,
				"hide-when-empty": "",
				onPlay: K,
				onWatchlist: q,
				onInfo: J,
				onMatch: O,
				onMarkWatched: Y,
				onRefresh: X,
				onEditMetadata: O,
				onExploreData: _(D),
				onChoosePoster: Z,
				onRemove: $
			}, null, 8, [
				"title",
				"items",
				"can-match",
				"onExploreData"
			])) : d("", !0),
			rt.value ? (h(), u(a, {
				key: 2,
				title: _(b)("itemActions.watchlist"),
				items: I.value,
				"can-match": _(x).isAdmin,
				"hide-when-empty": "",
				onPlay: K,
				onWatchlist: q,
				onInfo: J,
				onMatch: O,
				onMarkWatched: Y,
				onRefresh: X,
				onEditMetadata: O,
				onExploreData: _(D),
				onChoosePoster: Z,
				onRemove: $
			}, null, 8, [
				"title",
				"items",
				"can-match",
				"onExploreData"
			])) : d("", !0),
			ct.value ? (h(), u(a, {
				key: 3,
				title: _(b)("browse.recommended"),
				items: H.value,
				"can-match": _(x).isAdmin,
				"hide-when-empty": "",
				onPlay: K,
				onWatchlist: q,
				onInfo: J,
				onMatch: O,
				onMarkWatched: Y,
				onRefresh: X,
				onEditMetadata: O,
				onExploreData: _(D),
				onChoosePoster: Z,
				onRemove: $
			}, null, 8, [
				"title",
				"items",
				"can-match",
				"onExploreData"
			])) : d("", !0),
			mt.value ? (h(), u(a, {
				key: 4,
				title: _(b)("browse.mostWatched"),
				items: lt.value,
				"can-match": _(x).isAdmin,
				"hide-when-empty": "",
				onPlay: K,
				onWatchlist: q,
				onInfo: J,
				onMatch: O,
				onMarkWatched: Y,
				onRefresh: X,
				onEditMetadata: O,
				onExploreData: _(D),
				onChoosePoster: Z,
				onRemove: $
			}, null, 8, [
				"title",
				"items",
				"can-match",
				"onExploreData"
			])) : d("", !0),
			(h(!0), f(ge, null, Ce(ze.value, (e) => (h(), u(ie, {
				key: e.id,
				row: e,
				"api-base": _(c),
				"show-see-all": !!e.query?.libraryId,
				"can-match": _(x).isAdmin,
				"applied-item": T.value,
				onItemsLoaded: A,
				onSeeAll: wt,
				onPlay: K,
				onWatchlist: q,
				onInfo: J,
				onMatch: O,
				onMarkWatched: Y,
				onRefresh: X,
				onEditMetadata: O,
				onExploreData: _(D),
				onChoosePoster: Z,
				onRemove: $
			}, null, 8, [
				"row",
				"api-base",
				"show-see-all",
				"can-match",
				"applied-item",
				"onExploreData"
			]))), 128)),
			(h(!0), f(ge, null, Ce(Xe.value, (e) => (h(), u(ie, {
				key: e.id,
				row: e,
				"api-base": _(c),
				"can-match": _(x).isAdmin,
				"applied-item": T.value,
				onItemsLoaded: A,
				onSeeAll: wt,
				onPlay: K,
				onWatchlist: q,
				onInfo: J,
				onMatch: O,
				onMarkWatched: Y,
				onRefresh: X,
				onEditMetadata: O,
				onExploreData: _(D),
				onChoosePoster: Z,
				onRemove: $
			}, null, 8, [
				"row",
				"api-base",
				"can-match",
				"applied-item",
				"onExploreData"
			]))), 128)),
			vt.value ? (h(), f("div", Pe, [p(oe, { label: _(b)("browse.loadingLibraries") }, null, 8, ["label"])])) : d("", !0),
			_(v).error ? (h(), u(ae, {
				key: 6,
				icon: "alert",
				title: gt.value.title,
				description: gt.value.description
			}, {
				actions: De(() => [p(se, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: ht
				}, {
					default: De(() => [ve(Te(_(b)("common.retry")), 1)]),
					_: 1
				})]),
				_: 1
			}, 8, ["title", "description"])) : _t.value ? (h(), u(ae, {
				key: 7,
				icon: "film",
				title: _(b)("browse.noLibrariesTitle"),
				description: _(b)("browse.noLibrariesDescription")
			}, null, 8, ["title", "description"])) : d("", !0),
			_(x).isAdmin ? (h(), u(ce, {
				key: 8,
				modelValue: w.value,
				"onUpdate:modelValue": t[0] ||= (e) => w.value = e,
				item: C.value,
				onApplied: Je
			}, null, 8, ["modelValue", "item"])) : d("", !0),
			_(x).isAdmin ? (h(), u(le, {
				key: 9,
				modelValue: E.value,
				"onUpdate:modelValue": t[1] ||= (e) => E.value = e,
				item: Ge.value,
				onApplied: Ye
			}, null, 8, ["modelValue", "item"])) : d("", !0),
			p(ue, {
				open: Q.value !== null,
				message: Q.value ? _(b)("browse.removeConfirm", { name: Q.value.name }) : "",
				"confirm-label": _(b)("itemActions.remove"),
				danger: "",
				"onUpdate:open": t[2] ||= (e) => {
					e || (Q.value = null);
				},
				onConfirm: Ct
			}, null, 8, [
				"open",
				"message",
				"confirm-label"
			]),
			_(x).isAdmin ? (h(), u(de, {
				key: 10,
				modelValue: _(qe),
				"onUpdate:modelValue": t[3] ||= (e) => be(qe) ? qe.value = e : null,
				item: _(Ke)
			}, null, 8, ["modelValue", "item"])) : d("", !0)
		]));
	}
}), [["__scopeId", "data-v-f6ddae0a"]]);
export { ze as default };

//# sourceMappingURL=BrowsePage-C3NoS6xW.js.map