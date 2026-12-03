import { n as e } from "./useMessages-BB_tWzWy.js";
import { t } from "./client-WlRfSKmL.js";
import { n } from "./useApiBase-DXTBY90j.js";
import { n as r, r as i, t as ee } from "./useMediaItemCache-jEJFYFzB.js";
import { i as a } from "./usePageTitle-j6j9gAmo.js";
import { t as te } from "./useAuthStore-CjJyGxR_.js";
import { t as ne } from "./useToastStore-C4gUSEOn.js";
import { n as re } from "./ThumbRating-CxyikE7U.js";
import { r as ie } from "./useProfileStore-8GyawqXu.js";
import { a as ae } from "./usePlayerStore-D92xJDuV.js";
import { r as oe } from "./useResolvePlayable-C1Fgbq2a.js";
import { r as o } from "./wireErrors-IWJvig7q.js";
import { r as se, t as ce } from "./MediaCard-Bv995VcI.js";
import { t as s } from "./Button-BL2R8l_1.js";
import { t as le } from "./Modal-riQDi8kI.js";
import { t as ue } from "./Spinner-Z5mLjZNW.js";
import { t as de } from "./EmptyState-Bb6NljWZ.js";
import { d as fe, f as pe } from "./messages-DJWXoUr6.js";
import { n as c, r as me, t as he } from "./BulkActionBar--etT07Rj.js";
import { c as ge } from "./virtual-grid-I6U7_iMI.js";
import { Fragment as l, computed as u, createBlock as d, createCommentVNode as f, createElementBlock as p, createElementVNode as m, createTextVNode as h, createVNode as g, defineComponent as _, inject as _e, onBeforeUnmount as ve, onMounted as ye, openBlock as v, ref as y, renderList as be, toDisplayString as b, unref as x, watch as S, withCtx as C, withModifiers as xe } from "vue";
import { useRoute as Se, useRouter as Ce } from "vue-router";
// src/pages/PlaylistDetailPage.vue?vue&type=script&setup=true&lang.ts
var we = { class: "playlist-detail" }, Te = { class: "playlist-detail__head" }, Ee = { class: "playlist-detail__title" }, De = { class: "playlist-detail__count" }, Oe = { class: "playlist-detail__actions" }, ke = {
	key: 3,
	class: "playlist-detail__readonly"
}, Ae = {
	key: 1,
	class: "playlist-detail__grid"
}, je = [
	"checked",
	"aria-label",
	"onClick"
], Me = [
	"aria-label",
	"disabled",
	"onClick"
], w = 6, Ne = "movie", Pe = 12, Fe = 250, Ie = 2, T = /*#__PURE__*/ pe(/* @__PURE__ */ _({
	__name: "PlaylistDetailPage",
	props: { client: {} },
	setup(pe) {
		let { t: _ } = e(), T = pe;
		function E() {
			return T.client ?? new t({ baseUrl: O.value });
		}
		let Le = Se(), D = Ce(), O = n(), k = ne(), A = te(), j = re(), Re = ie(), ze = ae(), M = _e("phlixConfig", null), N = u(() => F.value ? se(F.value.created_by, A.user?.id ?? null, A.isAdmin) : !1), P = u(() => String(Le.params.id ?? "")), F = y(null), I = y([]), L = y(!0), R = y(null), z = y(/* @__PURE__ */ new Set()), B = y(!1), V = y(!1), H = me(), U = y(!1), W = u(() => I.value.map((e) => e.id)), Be = u(() => N.value ? ["mark-watched", "remove-from-playlist"] : ["mark-watched"]);
		S(W, (e) => H.prune(e), { flush: "post" });
		function Ve(e, t, n) {
			H.toggle(e, t, n instanceof MouseEvent && n.shiftKey, W.value);
		}
		async function He() {
			if (U.value) return;
			let e = H.order(W.value).filter((e) => !j.isWatched(e));
			if (e.length === 0) {
				k.info(_("bulk.alreadyWatched"));
				return;
			}
			U.value = !0;
			try {
				await c(e, w, (e) => j.toggleWatched(e, O.value));
			} finally {
				U.value = !1;
			}
			let t = e.filter((e) => j.isWatched(e)).length, n = e.length - t;
			t > 0 && k.success(_("bulk.markWatchedCount", {
				count: t,
				total: String(t)
			})), n > 0 && k.error(_("bulk.failedCount", {
				count: n,
				total: String(n)
			})), H.mode.value ? H.toggleMode() : H.clear();
		}
		async function Ue() {
			if (U.value) return;
			let e = F.value;
			if (!e || !N.value) return;
			let t = H.order(W.value);
			if (t.length === 0) return;
			U.value = !0;
			let n = E(), r = /* @__PURE__ */ new Set(), i = 0;
			try {
				await c(t, w, async (t) => {
					try {
						await n.removeFromPlaylist(e.id, t), r.add(t);
					} catch {
						i += 1;
					}
				});
			} finally {
				U.value = !1;
			}
			if (r.size > 0) {
				let e = K, t = 0;
				I.value = I.value.filter((n, i) => !r.has(n.id) || (i < e && (t += 1), !1)), K = e - t, t > 0 && J(E(), X), k.success(_("bulk.removedCount", {
					count: r.size,
					total: String(r.size)
				}));
			}
			i > 0 && k.error(_("bulk.failedCount", {
				count: i,
				total: String(i)
			})), H.mode.value ? H.toggleMode() : H.clear();
		}
		a(() => F.value ? `${F.value.name} · Playlists` : null);
		let We = [
			"movie",
			"series",
			"season",
			"episode",
			"track",
			"music",
			"album",
			"artist",
			"video",
			"audio",
			"book",
			"photo",
			"audiobook"
		];
		function Ge(e) {
			for (let t of We) if (t === e) return t;
			return Ne;
		}
		function Ke(e) {
			return {
				id: e.id,
				name: e.name,
				type: Ge(e.type)
			};
		}
		function qe(e) {
			return {
				poster_url: null,
				genres: [],
				year: null,
				rating: null,
				runtime: null,
				overview: null,
				actors: [],
				director: null,
				created_at: null,
				updated_at: null,
				...e
			};
		}
		let G = y(0), K = 0, q = 0, Je = 0;
		function Ye() {
			Je = typeof window < "u" ? window.innerHeight : 0, q = typeof window < "u" ? window.scrollY : 0;
		}
		function Xe() {
			return ge({
				scrollTop: q,
				viewportHeight: Je,
				rowHeight: Fe,
				columns: Pe,
				itemCount: I.value.length,
				overscan: Ie
			}).endIndex;
		}
		async function J(e, t) {
			let n = G.value, a = Math.min(K, n);
			a >= n || (K = n, await c(I.value.slice(a, n), w, async (n) => {
				if (t !== X) return;
				let a = r(n.id);
				if (a && i(a)) et(n.id, a.item), j.hydrate(a.item);
				else try {
					let r = await e.get(`/api/v1/media/${encodeURIComponent(n.id)}`);
					if (t !== X) return;
					ee(n.id, r.item), et(n.id, r.item), j.hydrate(r.item);
				} catch {}
			}));
		}
		function Ze() {
			let e = Xe();
			e > G.value && (G.value = e, J(E(), X));
		}
		function Qe() {
			q = typeof window < "u" ? window.scrollY : 0, Ze();
		}
		function Y() {
			Ye(), Ze();
		}
		let $e = u(() => I.value.slice(0, G.value).map((e) => ({
			tile: e,
			card: qe(e)
		}))), X = 0;
		async function Z() {
			let e = P.value;
			if (!e) return;
			let t = ++X;
			L.value = !0, R.value = null, G.value = 0, K = 0;
			try {
				let n = E(), r = await n.getPlaylist(e);
				if (t !== X) return;
				F.value = r.collection, I.value = r.items.map(Ke), L.value = !1, q = typeof window < "u" ? window.scrollY : 0, G.value = Xe(), await J(n, t);
			} catch (e) {
				t === X && L.value && (R.value = o(e, _("playlist.loadError"), M?.locale), L.value = !1);
			}
		}
		function et(e, t) {
			let n = I.value.findIndex((t) => t.id === e);
			n >= 0 && I.value.splice(n, 1, t);
		}
		function tt(e, t) {
			D?.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		let Q = null;
		function nt(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function $(e) {
			Q?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			Q = t;
			let n = () => t !== Q;
			try {
				let r = E(), i = await oe(r, O.value, e, ze.resumeMap, t?.signal);
				if (n()) return;
				if (!i) {
					k.info(_("library.nothingToPlay"));
					return;
				}
				tt("player", i.id);
			} catch (e) {
				if (n() || nt(e)) return;
				k.error(o(e, _("library.unknownError"), M?.locale));
			}
		}
		function rt(e) {
			D?.hasRoute("media") ? tt("media", e.id) : k.info(_("common.detailsUnavailable", { name: e.name }));
		}
		function it() {
			let e = $e.value[0];
			e && $(e.card);
		}
		function at(e) {
			j.isFavorite(e.id) ? k.success(_("itemActions.addedToList", { name: e.name })) : k.info(_("itemActions.removedFromList", { name: e.name }));
		}
		function ot(e) {
			j.isWatched(e.id) ? k.success(_("library.markedWatched", { name: e.name })) : k.info(_("library.markedUnwatched", { name: e.name }));
		}
		async function st(e) {
			let t = F.value;
			if (t && N.value && !z.value.has(e.id)) {
				z.value = new Set(z.value).add(e.id);
				try {
					await E().removeFromPlaylist(t.id, e.id);
					let n = I.value.findIndex((t) => t.id === e.id);
					I.value = I.value.filter((t) => t.id !== e.id), n >= 0 && n < K && (--K, J(E(), X)), k.success(_("playlist.removed", { name: e.name }), { action: {
						label: _("playlist.undo"),
						onClick: () => void ct(t.id, e, n)
					} });
				} catch (e) {
					k.error(_("playlist.removeFailed"), { message: o(e, _("playlist.removeFailed"), M?.locale) });
				} finally {
					let t = new Set(z.value);
					t.delete(e.id), z.value = t;
				}
			}
		}
		async function ct(e, t, n) {
			try {
				if (await E().addToPlaylist(e, t.id), F.value?.id !== e || I.value.some((e) => e.id === t.id)) return;
				let r = I.value.slice(), i = Math.min(Math.max(n, 0), r.length);
				r.splice(i, 0, t), I.value = r, i < K && (K += 1);
			} catch (e) {
				k.error(_("playlist.restoreFailed"), { message: o(e, _("playlist.restoreFailed"), M?.locale) });
			}
		}
		async function lt() {
			let e = F.value;
			if (e && N.value && !V.value) {
				V.value = !0;
				try {
					await E().deletePlaylist(e.id), k.success(_("playlist.deleted", { name: e.name })), B.value = !1, D?.hasRoute("playlists") && D.replace({ name: "playlists" });
				} catch (e) {
					k.error(_("playlist.deleteFailed"), { message: o(e, _("playlist.deleteFailed"), M?.locale) });
				} finally {
					V.value = !1;
				}
			}
		}
		return S(P, () => void Z()), S(() => Re.epoch, () => void Z()), ye(() => {
			Ye(), window.addEventListener("scroll", Qe, { passive: !0 }), window.addEventListener("resize", Y), Z();
		}), ve(() => {
			X += 1, window.removeEventListener("scroll", Qe), window.removeEventListener("resize", Y);
		}), (e, t) => (v(), p("div", we, [L.value ? (v(), d(ue, {
			key: 0,
			label: x(_)("playlist.loading")
		}, null, 8, ["label"])) : R.value ? (v(), d(de, {
			key: 1,
			icon: "alert",
			title: x(_)("playlist.loadErrorTitle"),
			description: R.value
		}, {
			actions: C(() => [g(s, {
				variant: "solid",
				size: "sm",
				"left-icon": "refresh",
				onClick: Z
			}, {
				default: C(() => [h(b(x(_)("common.retry")), 1)]),
				_: 1
			})]),
			_: 1
		}, 8, ["title", "description"])) : F.value ? (v(), p(l, { key: 2 }, [
			m("header", Te, [m("div", null, [m("h1", Ee, b(F.value.name), 1), m("p", De, b(x(_)("playlist.itemsCount", { count: I.value.length })), 1)]), m("div", Oe, [
				I.value.length ? (v(), d(s, {
					key: 0,
					size: "sm",
					variant: "ghost",
					onClick: t[0] ||= (e) => x(H).toggleMode()
				}, {
					default: C(() => [h(b(x(H).mode.value ? x(_)("bulk.done") : x(_)("bulk.selectMode")), 1)]),
					_: 1
				})) : f("", !0),
				I.value.length ? (v(), d(s, {
					key: 1,
					variant: "solid",
					size: "sm",
					"left-icon": "play",
					onClick: it
				}, {
					default: C(() => [h(b(x(_)("playlist.play")), 1)]),
					_: 1
				})) : f("", !0),
				N.value ? (v(), d(s, {
					key: 2,
					variant: "ghost",
					size: "sm",
					onClick: t[1] ||= (e) => B.value = !0
				}, {
					default: C(() => [h(b(x(_)("playlist.delete")), 1)]),
					_: 1
				})) : (v(), p("p", ke, b(x(_)("playlist.readOnly")), 1))
			])]),
			I.value.length === 0 ? (v(), d(de, {
				key: 0,
				icon: "list",
				title: x(_)("playlist.emptyTitle"),
				description: N.value ? x(_)("playlist.emptyHintManage") : x(_)("playlist.emptyHintReadOnly")
			}, null, 8, ["title", "description"])) : (v(), p("ul", Ae, [(v(!0), p(l, null, be($e.value, (e, t) => (v(), p("li", {
				key: e.tile.id,
				class: "playlist-detail__cell"
			}, [
				x(H).active.value ? (v(), p("input", {
					key: 0,
					type: "checkbox",
					class: "playlist-detail__select",
					checked: x(H).has(e.tile.id),
					"aria-label": x(H).has(e.tile.id) ? x(_)("bulk.deselectItem", { name: e.tile.name }) : x(_)("bulk.selectItem", { name: e.tile.name }),
					onClick: xe((n) => Ve(e.tile.id, t, n), ["stop"])
				}, null, 8, je)) : f("", !0),
				g(ce, {
					item: e.card,
					onPlay: $,
					onInfo: rt,
					onWatchlist: at,
					onMarkWatched: ot
				}, null, 8, ["item"]),
				N.value ? (v(), p("button", {
					key: 1,
					type: "button",
					class: "playlist-detail__remove",
					"aria-label": x(_)("playlist.removeAria", { name: e.tile.name }),
					disabled: z.value.has(e.tile.id),
					onClick: (t) => st(e.tile)
				}, [g(fe, { name: "x" }), m("span", null, b(x(_)("itemActions.remove")), 1)], 8, Me)) : f("", !0)
			]))), 128))])),
			x(H).active.value ? (v(), d(he, {
				key: 2,
				count: x(H).count.value,
				total: I.value.length,
				busy: U.value,
				actions: Be.value,
				onSelectAll: t[2] ||= (e) => x(H).selectAll(W.value),
				onClear: t[3] ||= (e) => x(H).clear(),
				onMarkWatched: He,
				onRemoveFromPlaylist: Ue
			}, null, 8, [
				"count",
				"total",
				"busy",
				"actions"
			])) : f("", !0)
		], 64)) : f("", !0), N.value ? (v(), d(le, {
			key: 3,
			"model-value": B.value,
			title: x(_)("playlist.delete"),
			size: "sm",
			"onUpdate:modelValue": t[5] ||= (e) => B.value = e
		}, {
			footer: C(() => [g(s, {
				variant: "ghost",
				size: "sm",
				onClick: t[4] ||= (e) => B.value = !1
			}, {
				default: C(() => [h(b(x(_)("confirm.cancel")), 1)]),
				_: 1
			}), g(s, {
				variant: "danger",
				size: "sm",
				loading: V.value,
				onClick: lt
			}, {
				default: C(() => [h(b(x(_)("playlist.confirmDelete")), 1)]),
				_: 1
			}, 8, ["loading"])]),
			default: C(() => [m("p", null, b(x(_)("playlist.deleteConfirm", {
				name: F.value?.name ?? "",
				items: x(_)("playlist.itemsCount", { count: I.value.length })
			})), 1)]),
			_: 1
		}, 8, ["model-value", "title"])) : f("", !0)]));
	}
}), [["__scopeId", "data-v-b3083cf2"]]);
export { T as default };

//# sourceMappingURL=PlaylistDetailPage-KRCpkMi5.js.map