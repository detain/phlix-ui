import { n as e } from "./useMessages-ToYaSjFX.js";
import { F as t, t as n } from "./client-BnjOmKxh.js";
import { n as r } from "./useApiBase-DXTBY90j.js";
import { n as i, r as ee, t as te } from "./useMediaItemCache-Dlmfchnm.js";
import { i as ne } from "./usePageTitle-j6j9gAmo.js";
import { t as re } from "./useAuthStore-WupmHLI2.js";
import { t as ie } from "./useToastStore-C4gUSEOn.js";
import { n as ae } from "./ThumbRating-D-IBAWD_.js";
import { r as oe } from "./useProfileStore-COYl5r1o.js";
import { a } from "./usePlayerStore-Ds65t_a3.js";
import { r as se } from "./useResolvePlayable-C1Fgbq2a.js";
import { r as ce, t as le } from "./MediaCard-CLYLccuX.js";
import { t as o } from "./Button-Cw7aBDq5.js";
import { t as s } from "./Modal-DLTjSKBY.js";
import { t as ue } from "./Spinner-Ddx9twB8.js";
import { t as c } from "./EmptyState-Cz57Fqfn.js";
import { d as de, f as l } from "./messages-Ca6dwCDv.js";
import { n as u, r as fe, t as pe } from "./BulkActionBar-Dlq5D4hA.js";
import { Fragment as d, computed as f, createBlock as p, createCommentVNode as m, createElementBlock as h, createElementVNode as g, createTextVNode as _, createVNode as v, defineComponent as y, onMounted as me, openBlock as b, ref as x, renderList as he, toDisplayString as S, unref as C, watch as w, withCtx as T, withModifiers as ge } from "vue";
import { useRoute as _e, useRouter as ve } from "vue-router";
// src/pages/PlaylistDetailPage.vue?vue&type=script&setup=true&lang.ts
var ye = { class: "playlist-detail" }, be = { class: "playlist-detail__head" }, xe = { class: "playlist-detail__title" }, Se = { class: "playlist-detail__count" }, Ce = { class: "playlist-detail__actions" }, we = {
	key: 3,
	class: "playlist-detail__readonly"
}, Te = {
	key: 1,
	class: "playlist-detail__grid"
}, Ee = [
	"checked",
	"aria-label",
	"onClick"
], E = [
	"aria-label",
	"disabled",
	"onClick"
], D = 6, De = "movie", O = /*#__PURE__*/ l(/* @__PURE__ */ y({
	__name: "PlaylistDetailPage",
	props: { client: {} },
	setup(l) {
		let { t: y } = e(), O = l;
		function k() {
			return O.client ?? new n({ baseUrl: j.value });
		}
		let Oe = _e(), A = ve(), j = r(), M = ie(), N = re(), P = ae(), ke = oe(), Ae = a(), F = f(() => L.value ? ce(L.value.created_by, N.user?.id ?? null, N.isAdmin) : !1), I = f(() => String(Oe.params.id ?? "")), L = x(null), R = x([]), z = x(!0), B = x(null), V = x(/* @__PURE__ */ new Set()), H = x(!1), U = x(!1), W = fe(), G = x(!1), K = f(() => R.value.map((e) => e.id)), je = f(() => F.value ? ["mark-watched", "remove-from-playlist"] : ["mark-watched"]);
		w(K, (e) => W.prune(e), { flush: "post" });
		function Me(e, t, n) {
			W.toggle(e, t, n instanceof MouseEvent && n.shiftKey, K.value);
		}
		async function Ne() {
			if (G.value) return;
			let e = W.order(K.value).filter((e) => !P.isWatched(e));
			if (e.length === 0) {
				M.info(y("bulk.alreadyWatched"));
				return;
			}
			G.value = !0;
			try {
				await u(e, D, (e) => P.toggleWatched(e, j.value));
			} finally {
				G.value = !1;
			}
			let t = e.filter((e) => P.isWatched(e)).length, n = e.length - t;
			t > 0 && M.success(y("bulk.markWatchedCount", {
				count: t,
				total: String(t)
			})), n > 0 && M.error(y("bulk.failedCount", {
				count: n,
				total: String(n)
			})), W.mode.value ? W.toggleMode() : W.clear();
		}
		async function Pe() {
			if (G.value) return;
			let e = L.value;
			if (!e || !F.value) return;
			let t = W.order(K.value);
			if (t.length === 0) return;
			G.value = !0;
			let n = k(), r = /* @__PURE__ */ new Set(), i = 0;
			try {
				await u(t, D, async (t) => {
					try {
						await n.removeFromPlaylist(e.id, t), r.add(t);
					} catch {
						i += 1;
					}
				});
			} finally {
				G.value = !1;
			}
			r.size > 0 && (R.value = R.value.filter((e) => !r.has(e.id)), M.success(y("bulk.removedCount", {
				count: r.size,
				total: String(r.size)
			}))), i > 0 && M.error(y("bulk.failedCount", {
				count: i,
				total: String(i)
			})), W.mode.value ? W.toggleMode() : W.clear();
		}
		ne(() => L.value ? `${L.value.name} · Playlists` : null);
		let Fe = [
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
		function Ie(e) {
			for (let t of Fe) if (t === e) return t;
			return De;
		}
		function Le(e) {
			return {
				id: e.id,
				name: e.name,
				type: Ie(e.type)
			};
		}
		function Re(e) {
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
		let q = f(() => R.value.map((e) => ({
			tile: e,
			card: Re(e)
		}))), J = 0;
		async function Y() {
			let e = I.value;
			if (!e) return;
			let n = ++J;
			z.value = !0, B.value = null;
			try {
				let t = k(), r = await t.getPlaylist(e);
				if (n !== J) return;
				L.value = r.collection, R.value = r.items.map(Le), z.value = !1, await u(r.items, D, async (e) => {
					if (n !== J) return;
					let r = i(e.id);
					if (r && ee(r)) X(e.id, r.item), P.hydrate(r.item);
					else try {
						let r = await t.get(`/api/v1/media/${encodeURIComponent(e.id)}`);
						if (n !== J) return;
						te(e.id, r.item), X(e.id, r.item), P.hydrate(r.item);
					} catch {}
				});
			} catch (e) {
				n === J && z.value && (B.value = t(e, y("playlist.loadError")), z.value = !1);
			}
		}
		function X(e, t) {
			let n = R.value.findIndex((t) => t.id === e);
			n >= 0 && R.value.splice(n, 1, t);
		}
		function Z(e, t) {
			A?.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		let Q = null;
		function ze(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function $(e) {
			Q?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			Q = t;
			let n = () => t !== Q;
			try {
				let r = k(), i = await se(r, j.value, e, Ae.resumeMap, t?.signal);
				if (n()) return;
				if (!i) {
					M.info(y("library.nothingToPlay"));
					return;
				}
				Z("player", i.id);
			} catch (e) {
				if (n() || ze(e)) return;
				M.info(y("library.nothingToPlay"));
			}
		}
		function Be(e) {
			A?.hasRoute("media") ? Z("media", e.id) : M.info(y("common.detailsUnavailable", { name: e.name }));
		}
		function Ve() {
			let e = q.value[0];
			e && $(e.card);
		}
		function He(e) {
			P.isFavorite(e.id) ? M.success(y("itemActions.addedToList", { name: e.name })) : M.info(y("itemActions.removedFromList", { name: e.name }));
		}
		function Ue(e) {
			P.isWatched(e.id) ? M.success(y("library.markedWatched", { name: e.name })) : M.info(y("library.markedUnwatched", { name: e.name }));
		}
		async function We(e) {
			let n = L.value;
			if (n && F.value && !V.value.has(e.id)) {
				V.value = new Set(V.value).add(e.id);
				try {
					await k().removeFromPlaylist(n.id, e.id);
					let t = R.value.findIndex((t) => t.id === e.id);
					R.value = R.value.filter((t) => t.id !== e.id), M.success(y("playlist.removed", { name: e.name }), { action: {
						label: y("playlist.undo"),
						onClick: () => void Ge(n.id, e, t)
					} });
				} catch (e) {
					M.error(y("playlist.removeFailed"), { message: t(e) });
				} finally {
					let t = new Set(V.value);
					t.delete(e.id), V.value = t;
				}
			}
		}
		async function Ge(e, n, r) {
			try {
				if (await k().addToPlaylist(e, n.id), L.value?.id !== e || R.value.some((e) => e.id === n.id)) return;
				let t = R.value.slice();
				t.splice(Math.min(Math.max(r, 0), t.length), 0, n), R.value = t;
			} catch (e) {
				M.error(y("playlist.restoreFailed"), { message: t(e) });
			}
		}
		async function Ke() {
			let e = L.value;
			if (e && F.value && !U.value) {
				U.value = !0;
				try {
					await k().deletePlaylist(e.id), M.success(y("playlist.deleted", { name: e.name })), H.value = !1, A?.hasRoute("playlists") && A.replace({ name: "playlists" });
				} catch (e) {
					M.error(y("playlist.deleteFailed"), { message: t(e) });
				} finally {
					U.value = !1;
				}
			}
		}
		return w(I, () => void Y()), w(() => ke.epoch, () => void Y()), me(() => void Y()), (e, t) => (b(), h("div", ye, [z.value ? (b(), p(ue, {
			key: 0,
			label: C(y)("playlist.loading")
		}, null, 8, ["label"])) : B.value ? (b(), p(c, {
			key: 1,
			icon: "alert",
			title: C(y)("playlist.loadErrorTitle"),
			description: B.value
		}, {
			actions: T(() => [v(o, {
				variant: "solid",
				size: "sm",
				"left-icon": "refresh",
				onClick: Y
			}, {
				default: T(() => [_(S(C(y)("common.retry")), 1)]),
				_: 1
			})]),
			_: 1
		}, 8, ["title", "description"])) : L.value ? (b(), h(d, { key: 2 }, [
			g("header", be, [g("div", null, [g("h1", xe, S(L.value.name), 1), g("p", Se, S(C(y)("playlist.itemsCount", { count: R.value.length })), 1)]), g("div", Ce, [
				R.value.length ? (b(), p(o, {
					key: 0,
					size: "sm",
					variant: "ghost",
					onClick: t[0] ||= (e) => C(W).toggleMode()
				}, {
					default: T(() => [_(S(C(W).mode.value ? C(y)("bulk.done") : C(y)("bulk.selectMode")), 1)]),
					_: 1
				})) : m("", !0),
				R.value.length ? (b(), p(o, {
					key: 1,
					variant: "solid",
					size: "sm",
					"left-icon": "play",
					onClick: Ve
				}, {
					default: T(() => [_(S(C(y)("playlist.play")), 1)]),
					_: 1
				})) : m("", !0),
				F.value ? (b(), p(o, {
					key: 2,
					variant: "ghost",
					size: "sm",
					onClick: t[1] ||= (e) => H.value = !0
				}, {
					default: T(() => [_(S(C(y)("playlist.delete")), 1)]),
					_: 1
				})) : (b(), h("p", we, S(C(y)("playlist.readOnly")), 1))
			])]),
			R.value.length === 0 ? (b(), p(c, {
				key: 0,
				icon: "list",
				title: C(y)("playlist.emptyTitle"),
				description: F.value ? C(y)("playlist.emptyHintManage") : C(y)("playlist.emptyHintReadOnly")
			}, null, 8, ["title", "description"])) : (b(), h("ul", Te, [(b(!0), h(d, null, he(q.value, (e, t) => (b(), h("li", {
				key: e.tile.id,
				class: "playlist-detail__cell"
			}, [
				C(W).active.value ? (b(), h("input", {
					key: 0,
					type: "checkbox",
					class: "playlist-detail__select",
					checked: C(W).has(e.tile.id),
					"aria-label": C(W).has(e.tile.id) ? C(y)("bulk.deselectItem", { name: e.tile.name }) : C(y)("bulk.selectItem", { name: e.tile.name }),
					onClick: ge((n) => Me(e.tile.id, t, n), ["stop"])
				}, null, 8, Ee)) : m("", !0),
				v(le, {
					item: e.card,
					onPlay: $,
					onInfo: Be,
					onWatchlist: He,
					onMarkWatched: Ue
				}, null, 8, ["item"]),
				F.value ? (b(), h("button", {
					key: 1,
					type: "button",
					class: "playlist-detail__remove",
					"aria-label": C(y)("playlist.removeAria", { name: e.tile.name }),
					disabled: V.value.has(e.tile.id),
					onClick: (t) => We(e.tile)
				}, [v(de, { name: "x" }), g("span", null, S(C(y)("itemActions.remove")), 1)], 8, E)) : m("", !0)
			]))), 128))])),
			C(W).active.value ? (b(), p(pe, {
				key: 2,
				count: C(W).count.value,
				total: R.value.length,
				busy: G.value,
				actions: je.value,
				onSelectAll: t[2] ||= (e) => C(W).selectAll(K.value),
				onClear: t[3] ||= (e) => C(W).clear(),
				onMarkWatched: Ne,
				onRemoveFromPlaylist: Pe
			}, null, 8, [
				"count",
				"total",
				"busy",
				"actions"
			])) : m("", !0)
		], 64)) : m("", !0), F.value ? (b(), p(s, {
			key: 3,
			"model-value": H.value,
			title: C(y)("playlist.delete"),
			size: "sm",
			"onUpdate:modelValue": t[5] ||= (e) => H.value = e
		}, {
			footer: T(() => [v(o, {
				variant: "ghost",
				size: "sm",
				onClick: t[4] ||= (e) => H.value = !1
			}, {
				default: T(() => [_(S(C(y)("confirm.cancel")), 1)]),
				_: 1
			}), v(o, {
				variant: "danger",
				size: "sm",
				loading: U.value,
				onClick: Ke
			}, {
				default: T(() => [_(S(C(y)("playlist.confirmDelete")), 1)]),
				_: 1
			}, 8, ["loading"])]),
			default: T(() => [g("p", null, S(C(y)("playlist.deleteConfirm", {
				name: L.value?.name ?? "",
				items: C(y)("playlist.itemsCount", { count: R.value.length })
			})), 1)]),
			_: 1
		}, 8, ["model-value", "title"])) : m("", !0)]));
	}
}), [["__scopeId", "data-v-2900d8c9"]]);
export { O as default };

//# sourceMappingURL=PlaylistDetailPage-C3rVJAoQ.js.map