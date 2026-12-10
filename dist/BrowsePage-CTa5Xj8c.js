import { n as e } from "./useApiBase-DXTBY90j.js";
import { n as t } from "./useMessages-YyT0f4xD.js";
import { t as n } from "./useLibrariesStore-CQJ51_ns.js";
import { a as r } from "./usePlayerStore-D92xJDuV.js";
import { t as i } from "./useToastStore-C4gUSEOn.js";
import { t as ee } from "./useAuthStore-B8zIwpSe.js";
import { n as te } from "./ThumbRating-D_g2-YF_.js";
import { r as ne } from "./useProfileStore-B3JkBlbF.js";
import { n as re, t as ie } from "./HomeRow-I25rf-CP.js";
import { t as a } from "./MediaRow-CDE5DpcO.js";
import { t as ae } from "./EmptyState-BkTKUlNZ.js";
import { t as oe } from "./Spinner-Dlurm9HU.js";
import { t as se } from "./Button-vXcAhJq4.js";
import { t as ce } from "./MetadataMatchModal-BiDKbQsm.js";
import { t as le } from "./PosterPicker-N6n-lytL.js";
import { t as ue } from "./ConfirmDialog-D4LUEVUT.js";
import { n as de, t as fe } from "./useItemInspector-BVNhp4wo.js";
import { t as o } from "./focusable-D38xI3He.js";
import { t as s } from "./client-CK5-Gw7N.js";
import { t as pe } from "./recommendations-BcfmbNnF.js";
import { n as me, r as c } from "./wireErrors-DheLYjp4.js";
import { r as he } from "./useResolvePlayable-C1Fgbq2a.js";
import { f as l } from "./messages-CJrHtZON.js";
import { Fragment as ge, computed as u, createBlock as d, createCommentVNode as f, createElementBlock as p, createElementVNode as _e, createTextVNode as ve, createVNode as ye, defineComponent as m, inject as be, isRef as xe, onMounted as Se, openBlock as h, reactive as Ce, ref as g, renderList as we, renderSlot as Te, toDisplayString as Ee, unref as _, watch as De, withCtx as Oe, withDirectives as v } from "vue";
import { useRouter as ke } from "vue-router";
// src/api/mostWatched.ts
async function Ae(e, t = {}, n) {
	let r = { limit: String(t.limit ?? 20) }, i = await e.get("/api/v1/media/most-watched", r, n);
	return Array.isArray(i.items) ? i.items : [];
}
// src/api/nextUp.ts
async function je(e, t = {}, n) {
	let r = { limit: String(t.limit ?? 20) }, i = await e.get("/api/v1/users/me/next-up", r, n);
	return Array.isArray(i.items) ? i.items : [];
}
// src/pages/browseErrors.ts
function Me(e, t, n) {
	return me(e, {
		title: "Couldn’t load your libraries",
		description: t
	}, n);
}
// src/pages/BrowsePage.vue?vue&type=script&setup=true&lang.ts
var Ne = { class: "browse-page" }, Pe = { class: "browse-toolbar" }, Fe = {
	key: 5,
	class: "browse-loading"
}, Ie = 20, Le = 24, Re = 20, ze = 20, Be = /*#__PURE__*/ l(/* @__PURE__ */ m({
	__name: "BrowsePage",
	setup(me) {
		let l = e(), m = be("phlixConfig", null), Be = u(() => m?.homeRows ?? []), y = n(), Ve = r(), b = i(), { t: x } = t(), S = ee(), C = te(), He = ne(), w = ke(), { syncResume: Ue, continueWatchingItems: We } = re(), T = g(null), E = g(!1), D = g(null), O = g(!1), Ge = g(null), { inspectorItem: Ke, inspectorOpen: qe, openInspector: k } = fe();
		function A(e) {
			T.value = e, E.value = !0;
		}
		function Je(e) {
			j.set(e.id, e), D.value = { ...e }, b.success(x("library.metadataUpdated", { name: e.name }));
		}
		function Ye(e) {
			j.set(e.id, e), D.value = { ...e }, b.success(x("library.posterUpdated", { name: e.name }));
		}
		let Xe = u(() => y.items.map((e) => ({
			id: `library-${e.id}`,
			title: e.name,
			query: {
				libraryId: e.id,
				topLevel: !0
			}
		}))), j = Ce(/* @__PURE__ */ new Map());
		function M(e) {
			e.forEach((e) => j.set(e.id, e));
		}
		let Ze = u(() => {
			let e = Ve.resumeMap;
			return We.value.filter((t) => (e[t.id] ?? 0) > 0).sort((t, n) => (e[n.id] ?? 0) - (e[t.id] ?? 0)).slice(0, 12);
		}), N = 0, P = g([]), Qe = g(!1), $e = g(null), F = null;
		function et(e) {
			return F ? F.setBaseUrl(e) : F = new s({ baseUrl: e }), F;
		}
		async function tt() {
			let e = N;
			Qe.value = !0, $e.value = null;
			try {
				let t = await je(et(l.value), { limit: Ie });
				if (e !== N) return;
				P.value = t, M(t);
			} catch (t) {
				if (e !== N) return;
				$e.value = c(t, x("browse.loadNextUpError"), m?.locale);
			} finally {
				e === N && (Qe.value = !1);
			}
		}
		let nt = u(() => !Qe.value && !$e.value && P.value.length > 0), I = 0, L = g([]), rt = g(!1), it = g(null), R = null;
		function at(e) {
			return R ? R.setBaseUrl(e) : R = new s({ baseUrl: e }), R;
		}
		async function ot() {
			let e = I;
			rt.value = !0, it.value = null;
			try {
				let { items: t } = await at(l.value).listFavorites({ limit: Le });
				if (e !== I) return;
				L.value = t, t.forEach((e) => C.hydrate(e)), M(t);
			} catch (t) {
				if (e !== I) return;
				it.value = c(t, x("browse.loadFavoritesError"), m?.locale);
			} finally {
				e === I && (rt.value = !1);
			}
		}
		let st = u(() => !rt.value && !it.value && L.value.length > 0), z = 0, B = g([]), ct = g(!1), lt = g(null), V = null;
		function ut(e) {
			return V ? V.setBaseUrl(e) : V = new s({ baseUrl: e }), V;
		}
		async function dt() {
			let e = z;
			ct.value = !0, lt.value = null;
			try {
				let t = await pe(ut(l.value), { limit: Re });
				if (e !== z) return;
				B.value = t, M(t);
			} catch (t) {
				if (e !== z) return;
				lt.value = c(t, x("browse.loadRecommendationsError"), m?.locale);
			} finally {
				e === z && (ct.value = !1);
			}
		}
		let ft = u(() => !ct.value && !lt.value && B.value.length > 0), H = 0, pt = g([]), mt = g(!1), U = g(null), W = null;
		function ht(e) {
			return W ? W.setBaseUrl(e) : W = new s({ baseUrl: e }), W;
		}
		async function gt() {
			let e = H;
			mt.value = !0, U.value = null;
			try {
				let t = await Ae(ht(l.value), { limit: ze });
				if (e !== H) return;
				pt.value = t, M(t);
			} catch (t) {
				if (e !== H) return;
				U.value = c(t, x("browse.loadMostWatchedError"), m?.locale);
			} finally {
				e === H && (mt.value = !1);
			}
		}
		let _t = u(() => !mt.value && !U.value && pt.value.length > 0);
		function vt() {
			y.load(l.value, !0), ot(), tt(), dt(), gt();
		}
		Se(() => {
			y.load(l.value), ot(), tt(), dt(), gt(), Ue();
		}), De(l, () => {
			N += 1, I += 1, z += 1, H += 1, vt();
		}), De(() => He.epoch, () => {
			N += 1, I += 1, z += 1, L.value = [], P.value = [], B.value = [], ot(), tt(), dt(), Ue();
		});
		let yt = u(() => Me(y.errorCode ?? null, y.error ?? "", m?.locale)), bt = u(() => y.loaded && y.items.length === 0 && !y.error), xt = u(() => y.loading && y.items.length === 0 && !y.error);
		function St(e, t) {
			w?.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		let Ct = null;
		function wt(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function G(e) {
			Ct?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			Ct = t;
			let n = () => t !== Ct;
			try {
				let r = new s({ baseUrl: l.value }), i = await he(r, l.value, e, Ve.resumeMap, t?.signal);
				if (n()) return;
				if (!i) {
					b.info(x("library.nothingToPlay"));
					return;
				}
				St("player", i.id);
			} catch (e) {
				if (n() || wt(e)) return;
				b.error(c(e, x("library.unknownError"), m?.locale));
			}
		}
		function K(e) {
			C.isFavorite(e.id) ? (b.success(x("itemActions.addedToList", { name: e.name })), L.value.some((t) => t.id === e.id) || (L.value = [...L.value, e])) : (b.info(x("itemActions.removedFromList", { name: e.name })), L.value = L.value.filter((t) => t.id !== e.id));
		}
		function q(e) {
			w?.hasRoute("media") ? St("media", e.id) : b.info(x("common.detailsUnavailable", { name: e.name }));
		}
		function J(e) {
			C.isWatched(e.id) ? b.success(x("library.markedWatched", { name: e.name })) : b.info(x("library.markedUnwatched", { name: e.name }));
		}
		function Y(e) {
			T.value = e, E.value = !0;
		}
		function X(e) {
			Ge.value = e, O.value = !0;
		}
		let Z = null, Q = g(null);
		function $(e) {
			Q.value = e;
		}
		async function Tt() {
			let e = Q.value;
			if (Q.value = null, !e) return;
			Z?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			Z = t;
			let n = () => t !== Z;
			try {
				if (await new s({ baseUrl: l.value }).deleteMediaItem(e.id), n()) return;
				L.value = L.value.filter((t) => t.id !== e.id), j.delete(e.id), b.success(x("library.itemRemoved", { name: e.name }));
			} catch (t) {
				if (n() || wt(t)) return;
				b.error(x("library.itemRemoveFailed", { name: e.name }), { message: c(t, x("library.unknownError"), m?.locale) });
			}
		}
		function Et(e) {
			let t = e.query?.libraryId;
			t && w?.push({
				name: "library",
				params: { id: t }
			}).catch(() => {});
		}
		return (e, t) => (h(), p("div", Ne, [
			_e("div", Pe, [Te(e.$slots, "toolbar-extra", {}, void 0, !0)]),
			Ze.value.length ? v((h(), d(a, {
				key: 0,
				title: _(x)("browse.continueWatching"),
				items: Ze.value,
				"can-match": _(S).isAdmin,
				"hide-when-empty": "",
				"fetch-priority": "high",
				onPlay: G,
				onWatchlist: K,
				onInfo: q,
				onMatch: A,
				onMarkWatched: J,
				onRefresh: Y,
				onEditMetadata: A,
				onExploreData: _(k),
				onChoosePoster: X,
				onRemove: $
			}, null, 8, [
				"title",
				"items",
				"can-match",
				"onExploreData"
			])), [[_(o), {
				group: "rails",
				order: 0
			}]]) : f("", !0),
			nt.value ? v((h(), d(a, {
				key: 1,
				title: _(x)("browse.nextUp"),
				items: P.value,
				"can-match": _(S).isAdmin,
				"hide-when-empty": "",
				onPlay: G,
				onWatchlist: K,
				onInfo: q,
				onMatch: A,
				onMarkWatched: J,
				onRefresh: Y,
				onEditMetadata: A,
				onExploreData: _(k),
				onChoosePoster: X,
				onRemove: $
			}, null, 8, [
				"title",
				"items",
				"can-match",
				"onExploreData"
			])), [[_(o), {
				group: "rails",
				order: 1
			}]]) : f("", !0),
			st.value ? v((h(), d(a, {
				key: 2,
				title: _(x)("itemActions.watchlist"),
				items: L.value,
				"can-match": _(S).isAdmin,
				"hide-when-empty": "",
				onPlay: G,
				onWatchlist: K,
				onInfo: q,
				onMatch: A,
				onMarkWatched: J,
				onRefresh: Y,
				onEditMetadata: A,
				onExploreData: _(k),
				onChoosePoster: X,
				onRemove: $
			}, null, 8, [
				"title",
				"items",
				"can-match",
				"onExploreData"
			])), [[_(o), {
				group: "rails",
				order: 2
			}]]) : f("", !0),
			ft.value ? v((h(), d(a, {
				key: 3,
				title: _(x)("browse.recommended"),
				items: B.value,
				"can-match": _(S).isAdmin,
				"hide-when-empty": "",
				onPlay: G,
				onWatchlist: K,
				onInfo: q,
				onMatch: A,
				onMarkWatched: J,
				onRefresh: Y,
				onEditMetadata: A,
				onExploreData: _(k),
				onChoosePoster: X,
				onRemove: $
			}, null, 8, [
				"title",
				"items",
				"can-match",
				"onExploreData"
			])), [[_(o), {
				group: "rails",
				order: 3
			}]]) : f("", !0),
			_t.value ? v((h(), d(a, {
				key: 4,
				title: _(x)("browse.mostWatched"),
				items: pt.value,
				"can-match": _(S).isAdmin,
				"hide-when-empty": "",
				onPlay: G,
				onWatchlist: K,
				onInfo: q,
				onMatch: A,
				onMarkWatched: J,
				onRefresh: Y,
				onEditMetadata: A,
				onExploreData: _(k),
				onChoosePoster: X,
				onRemove: $
			}, null, 8, [
				"title",
				"items",
				"can-match",
				"onExploreData"
			])), [[_(o), {
				group: "rails",
				order: 4
			}]]) : f("", !0),
			(h(!0), p(ge, null, we(Be.value, (e, t) => v((h(), d(ie, {
				key: e.id,
				row: e,
				"api-base": _(l),
				"show-see-all": !!e.query?.libraryId,
				"can-match": _(S).isAdmin,
				"applied-item": D.value,
				onItemsLoaded: M,
				onSeeAll: Et,
				onPlay: G,
				onWatchlist: K,
				onInfo: q,
				onMatch: A,
				onMarkWatched: J,
				onRefresh: Y,
				onEditMetadata: A,
				onExploreData: _(k),
				onChoosePoster: X,
				onRemove: $
			}, null, 8, [
				"row",
				"api-base",
				"show-see-all",
				"can-match",
				"applied-item",
				"onExploreData"
			])), [[_(o), {
				group: "rails",
				order: 10 + t
			}]])), 128)),
			(h(!0), p(ge, null, we(Xe.value, (e, t) => v((h(), d(ie, {
				key: e.id,
				row: e,
				"api-base": _(l),
				"can-match": _(S).isAdmin,
				"applied-item": D.value,
				onItemsLoaded: M,
				onSeeAll: Et,
				onPlay: G,
				onWatchlist: K,
				onInfo: q,
				onMatch: A,
				onMarkWatched: J,
				onRefresh: Y,
				onEditMetadata: A,
				onExploreData: _(k),
				onChoosePoster: X,
				onRemove: $
			}, null, 8, [
				"row",
				"api-base",
				"can-match",
				"applied-item",
				"onExploreData"
			])), [[_(o), {
				group: "rails",
				order: 20 + t
			}]])), 128)),
			xt.value ? (h(), p("div", Fe, [ye(oe, { label: _(x)("browse.loadingLibraries") }, null, 8, ["label"])])) : f("", !0),
			_(y).error ? (h(), d(ae, {
				key: 6,
				icon: "alert",
				title: yt.value.title,
				description: yt.value.description
			}, {
				actions: Oe(() => [v((h(), d(se, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: vt
				}, {
					default: Oe(() => [ve(Ee(_(x)("common.retry")), 1)]),
					_: 1
				})), [[_(o), {
					group: "actions",
					order: 0
				}]])]),
				_: 1
			}, 8, ["title", "description"])) : bt.value ? (h(), d(ae, {
				key: 7,
				icon: "film",
				title: _(x)("browse.noLibrariesTitle"),
				description: _(x)("browse.noLibrariesDescription")
			}, null, 8, ["title", "description"])) : f("", !0),
			_(S).isAdmin ? (h(), d(ce, {
				key: 8,
				modelValue: E.value,
				"onUpdate:modelValue": t[0] ||= (e) => E.value = e,
				item: T.value,
				onApplied: Je
			}, null, 8, ["modelValue", "item"])) : f("", !0),
			_(S).isAdmin ? (h(), d(le, {
				key: 9,
				modelValue: O.value,
				"onUpdate:modelValue": t[1] ||= (e) => O.value = e,
				item: Ge.value,
				onApplied: Ye
			}, null, 8, ["modelValue", "item"])) : f("", !0),
			ye(ue, {
				open: Q.value !== null,
				message: Q.value ? _(x)("browse.removeConfirm", { name: Q.value.name }) : "",
				"confirm-label": _(x)("itemActions.remove"),
				danger: "",
				"onUpdate:open": t[2] ||= (e) => {
					e || (Q.value = null);
				},
				onConfirm: Tt
			}, null, 8, [
				"open",
				"message",
				"confirm-label"
			]),
			_(S).isAdmin ? (h(), d(de, {
				key: 10,
				modelValue: _(qe),
				"onUpdate:modelValue": t[3] ||= (e) => xe(qe) ? qe.value = e : null,
				item: _(Ke)
			}, null, 8, ["modelValue", "item"])) : f("", !0)
		]));
	}
}), [["__scopeId", "data-v-59efacad"]]);
export { Be as default };

//# sourceMappingURL=BrowsePage-CTa5Xj8c.js.map