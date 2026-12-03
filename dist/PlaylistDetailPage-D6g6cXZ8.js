import { n as e } from "./useMessages-ToYaSjFX.js";
import { F as t, t as n } from "./client-CUJH-9ca.js";
import { n as r } from "./useApiBase-DXTBY90j.js";
import { n as i, r as ee, t as te } from "./useMediaItemCache-NVk3o5Ub.js";
import { i as ne } from "./usePageTitle-j6j9gAmo.js";
import { t as re } from "./useAuthStore-qIPIj4zB.js";
import { t as ie } from "./useToastStore-C4gUSEOn.js";
import { n as ae } from "./ThumbRating-Blv5p17m.js";
import { r as oe } from "./useProfileStore-BiWjffhy.js";
import { a as se } from "./usePlayerStore-D92xJDuV.js";
import { r as ce } from "./useResolvePlayable-C1Fgbq2a.js";
import { r as le } from "./wireErrors-CnJPI8tG.js";
import { r as ue, t as de } from "./MediaCard-scXICxiY.js";
import { t as a } from "./Button-Cw7aBDq5.js";
import { t as fe } from "./Modal-DLTjSKBY.js";
import { t as pe } from "./Spinner-Ddx9twB8.js";
import { t as o } from "./EmptyState-Cz57Fqfn.js";
import { d as me, f as s } from "./messages-Ca6dwCDv.js";
import { n as c, r as he, t as l } from "./BulkActionBar-lht1P5WO.js";
import { Fragment as u, computed as d, createBlock as f, createCommentVNode as p, createElementBlock as m, createElementVNode as h, createTextVNode as g, createVNode as _, defineComponent as v, inject as ge, onBeforeUnmount as _e, onMounted as ve, openBlock as y, ref as b, renderList as ye, toDisplayString as x, unref as S, watch as C, withCtx as w, withModifiers as be } from "vue";
import { useRoute as xe, useRouter as Se } from "vue-router";
// src/pages/PlaylistDetailPage.vue?vue&type=script&setup=true&lang.ts
var Ce = { class: "playlist-detail" }, we = { class: "playlist-detail__head" }, Te = { class: "playlist-detail__title" }, Ee = { class: "playlist-detail__count" }, De = { class: "playlist-detail__actions" }, T = {
	key: 3,
	class: "playlist-detail__readonly"
}, E = {
	key: 1,
	class: "playlist-detail__grid"
}, Oe = [
	"checked",
	"aria-label",
	"onClick"
], ke = [
	"aria-label",
	"disabled",
	"onClick"
], D = 6, Ae = "movie", O = /*#__PURE__*/ s(/* @__PURE__ */ v({
	__name: "PlaylistDetailPage",
	props: { client: {} },
	setup(s) {
		let { t: v } = e(), O = s;
		function k() {
			return O.client ?? new n({ baseUrl: j.value });
		}
		let je = xe(), A = Se(), j = r(), M = ie(), N = re(), P = ae(), Me = oe(), Ne = se(), Pe = ge("phlixConfig", null), F = d(() => L.value ? ue(L.value.created_by, N.user?.id ?? null, N.isAdmin) : !1), I = d(() => String(je.params.id ?? "")), L = b(null), R = b([]), z = b(!0), B = b(null), V = b(/* @__PURE__ */ new Set()), H = b(!1), U = b(!1), W = he(), G = b(!1), K = d(() => R.value.map((e) => e.id)), Fe = d(() => F.value ? ["mark-watched", "remove-from-playlist"] : ["mark-watched"]);
		C(K, (e) => W.prune(e), { flush: "post" });
		function Ie(e, t, n) {
			W.toggle(e, t, n instanceof MouseEvent && n.shiftKey, K.value);
		}
		async function Le() {
			if (G.value) return;
			let e = W.order(K.value).filter((e) => !P.isWatched(e));
			if (e.length === 0) {
				M.info(v("bulk.alreadyWatched"));
				return;
			}
			G.value = !0;
			try {
				await c(e, D, (e) => P.toggleWatched(e, j.value));
			} finally {
				G.value = !1;
			}
			let t = e.filter((e) => P.isWatched(e)).length, n = e.length - t;
			t > 0 && M.success(v("bulk.markWatchedCount", {
				count: t,
				total: String(t)
			})), n > 0 && M.error(v("bulk.failedCount", {
				count: n,
				total: String(n)
			})), W.mode.value ? W.toggleMode() : W.clear();
		}
		async function Re() {
			if (G.value) return;
			let e = L.value;
			if (!e || !F.value) return;
			let t = W.order(K.value);
			if (t.length === 0) return;
			G.value = !0;
			let n = k(), r = /* @__PURE__ */ new Set(), i = 0;
			try {
				await c(t, D, async (t) => {
					try {
						await n.removeFromPlaylist(e.id, t), r.add(t);
					} catch {
						i += 1;
					}
				});
			} finally {
				G.value = !1;
			}
			r.size > 0 && (R.value = R.value.filter((e) => !r.has(e.id)), M.success(v("bulk.removedCount", {
				count: r.size,
				total: String(r.size)
			}))), i > 0 && M.error(v("bulk.failedCount", {
				count: i,
				total: String(i)
			})), W.mode.value ? W.toggleMode() : W.clear();
		}
		ne(() => L.value ? `${L.value.name} · Playlists` : null);
		let ze = [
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
		function Be(e) {
			for (let t of ze) if (t === e) return t;
			return Ae;
		}
		function Ve(e) {
			return {
				id: e.id,
				name: e.name,
				type: Be(e.type)
			};
		}
		function He(e) {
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
		let q = d(() => R.value.map((e) => ({
			tile: e,
			card: He(e)
		}))), J = 0;
		async function Y() {
			let e = I.value;
			if (!e) return;
			let n = ++J;
			z.value = !0, B.value = null;
			try {
				let t = k(), r = await t.getPlaylist(e);
				if (n !== J) return;
				L.value = r.collection, R.value = r.items.map(Ve), z.value = !1, await c(r.items, D, async (e) => {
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
				n === J && z.value && (B.value = t(e, v("playlist.loadError")), z.value = !1);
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
		function Ue(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function $(e) {
			Q?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			Q = t;
			let n = () => t !== Q;
			try {
				let r = k(), i = await ce(r, j.value, e, Ne.resumeMap, t?.signal);
				if (n()) return;
				if (!i) {
					M.info(v("library.nothingToPlay"));
					return;
				}
				Z("player", i.id);
			} catch (e) {
				if (n() || Ue(e)) return;
				M.error(le(e, v("library.unknownError"), Pe?.locale));
			}
		}
		function We(e) {
			A?.hasRoute("media") ? Z("media", e.id) : M.info(v("common.detailsUnavailable", { name: e.name }));
		}
		function Ge() {
			let e = q.value[0];
			e && $(e.card);
		}
		function Ke(e) {
			P.isFavorite(e.id) ? M.success(v("itemActions.addedToList", { name: e.name })) : M.info(v("itemActions.removedFromList", { name: e.name }));
		}
		function qe(e) {
			P.isWatched(e.id) ? M.success(v("library.markedWatched", { name: e.name })) : M.info(v("library.markedUnwatched", { name: e.name }));
		}
		async function Je(e) {
			let n = L.value;
			if (n && F.value && !V.value.has(e.id)) {
				V.value = new Set(V.value).add(e.id);
				try {
					await k().removeFromPlaylist(n.id, e.id);
					let t = R.value.findIndex((t) => t.id === e.id);
					R.value = R.value.filter((t) => t.id !== e.id), M.success(v("playlist.removed", { name: e.name }), { action: {
						label: v("playlist.undo"),
						onClick: () => void Ye(n.id, e, t)
					} });
				} catch (e) {
					M.error(v("playlist.removeFailed"), { message: t(e) });
				} finally {
					let t = new Set(V.value);
					t.delete(e.id), V.value = t;
				}
			}
		}
		async function Ye(e, n, r) {
			try {
				if (await k().addToPlaylist(e, n.id), L.value?.id !== e || R.value.some((e) => e.id === n.id)) return;
				let t = R.value.slice();
				t.splice(Math.min(Math.max(r, 0), t.length), 0, n), R.value = t;
			} catch (e) {
				M.error(v("playlist.restoreFailed"), { message: t(e) });
			}
		}
		async function Xe() {
			let e = L.value;
			if (e && F.value && !U.value) {
				U.value = !0;
				try {
					await k().deletePlaylist(e.id), M.success(v("playlist.deleted", { name: e.name })), H.value = !1, A?.hasRoute("playlists") && A.replace({ name: "playlists" });
				} catch (e) {
					M.error(v("playlist.deleteFailed"), { message: t(e) });
				} finally {
					U.value = !1;
				}
			}
		}
		return C(I, () => void Y()), C(() => Me.epoch, () => void Y()), ve(() => void Y()), _e(() => {
			J += 1;
		}), (e, t) => (y(), m("div", Ce, [z.value ? (y(), f(pe, {
			key: 0,
			label: S(v)("playlist.loading")
		}, null, 8, ["label"])) : B.value ? (y(), f(o, {
			key: 1,
			icon: "alert",
			title: S(v)("playlist.loadErrorTitle"),
			description: B.value
		}, {
			actions: w(() => [_(a, {
				variant: "solid",
				size: "sm",
				"left-icon": "refresh",
				onClick: Y
			}, {
				default: w(() => [g(x(S(v)("common.retry")), 1)]),
				_: 1
			})]),
			_: 1
		}, 8, ["title", "description"])) : L.value ? (y(), m(u, { key: 2 }, [
			h("header", we, [h("div", null, [h("h1", Te, x(L.value.name), 1), h("p", Ee, x(S(v)("playlist.itemsCount", { count: R.value.length })), 1)]), h("div", De, [
				R.value.length ? (y(), f(a, {
					key: 0,
					size: "sm",
					variant: "ghost",
					onClick: t[0] ||= (e) => S(W).toggleMode()
				}, {
					default: w(() => [g(x(S(W).mode.value ? S(v)("bulk.done") : S(v)("bulk.selectMode")), 1)]),
					_: 1
				})) : p("", !0),
				R.value.length ? (y(), f(a, {
					key: 1,
					variant: "solid",
					size: "sm",
					"left-icon": "play",
					onClick: Ge
				}, {
					default: w(() => [g(x(S(v)("playlist.play")), 1)]),
					_: 1
				})) : p("", !0),
				F.value ? (y(), f(a, {
					key: 2,
					variant: "ghost",
					size: "sm",
					onClick: t[1] ||= (e) => H.value = !0
				}, {
					default: w(() => [g(x(S(v)("playlist.delete")), 1)]),
					_: 1
				})) : (y(), m("p", T, x(S(v)("playlist.readOnly")), 1))
			])]),
			R.value.length === 0 ? (y(), f(o, {
				key: 0,
				icon: "list",
				title: S(v)("playlist.emptyTitle"),
				description: F.value ? S(v)("playlist.emptyHintManage") : S(v)("playlist.emptyHintReadOnly")
			}, null, 8, ["title", "description"])) : (y(), m("ul", E, [(y(!0), m(u, null, ye(q.value, (e, t) => (y(), m("li", {
				key: e.tile.id,
				class: "playlist-detail__cell"
			}, [
				S(W).active.value ? (y(), m("input", {
					key: 0,
					type: "checkbox",
					class: "playlist-detail__select",
					checked: S(W).has(e.tile.id),
					"aria-label": S(W).has(e.tile.id) ? S(v)("bulk.deselectItem", { name: e.tile.name }) : S(v)("bulk.selectItem", { name: e.tile.name }),
					onClick: be((n) => Ie(e.tile.id, t, n), ["stop"])
				}, null, 8, Oe)) : p("", !0),
				_(de, {
					item: e.card,
					onPlay: $,
					onInfo: We,
					onWatchlist: Ke,
					onMarkWatched: qe
				}, null, 8, ["item"]),
				F.value ? (y(), m("button", {
					key: 1,
					type: "button",
					class: "playlist-detail__remove",
					"aria-label": S(v)("playlist.removeAria", { name: e.tile.name }),
					disabled: V.value.has(e.tile.id),
					onClick: (t) => Je(e.tile)
				}, [_(me, { name: "x" }), h("span", null, x(S(v)("itemActions.remove")), 1)], 8, ke)) : p("", !0)
			]))), 128))])),
			S(W).active.value ? (y(), f(l, {
				key: 2,
				count: S(W).count.value,
				total: R.value.length,
				busy: G.value,
				actions: Fe.value,
				onSelectAll: t[2] ||= (e) => S(W).selectAll(K.value),
				onClear: t[3] ||= (e) => S(W).clear(),
				onMarkWatched: Le,
				onRemoveFromPlaylist: Re
			}, null, 8, [
				"count",
				"total",
				"busy",
				"actions"
			])) : p("", !0)
		], 64)) : p("", !0), F.value ? (y(), f(fe, {
			key: 3,
			"model-value": H.value,
			title: S(v)("playlist.delete"),
			size: "sm",
			"onUpdate:modelValue": t[5] ||= (e) => H.value = e
		}, {
			footer: w(() => [_(a, {
				variant: "ghost",
				size: "sm",
				onClick: t[4] ||= (e) => H.value = !1
			}, {
				default: w(() => [g(x(S(v)("confirm.cancel")), 1)]),
				_: 1
			}), _(a, {
				variant: "danger",
				size: "sm",
				loading: U.value,
				onClick: Xe
			}, {
				default: w(() => [g(x(S(v)("playlist.confirmDelete")), 1)]),
				_: 1
			}, 8, ["loading"])]),
			default: w(() => [h("p", null, x(S(v)("playlist.deleteConfirm", {
				name: L.value?.name ?? "",
				items: S(v)("playlist.itemsCount", { count: R.value.length })
			})), 1)]),
			_: 1
		}, 8, ["model-value", "title"])) : p("", !0)]));
	}
}), [["__scopeId", "data-v-10a11aba"]]);
export { O as default };

//# sourceMappingURL=PlaylistDetailPage-D6g6cXZ8.js.map