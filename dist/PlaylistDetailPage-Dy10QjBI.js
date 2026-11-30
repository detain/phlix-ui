import { n as e } from "./useMessages-B25uZ8Y2.js";
import { E as t, t as n } from "./client-Uq9jxPhg.js";
import { n as r } from "./useApiBase-DXTBY90j.js";
import { n as i, r as a, t as ee } from "./useMediaItemCache-B7dWHUPS.js";
import { i as te } from "./usePageTitle-j6j9gAmo.js";
import { t as ne } from "./useAuthStore-ZRHcO-2m.js";
import { t as re } from "./useToastStore-C4gUSEOn.js";
import { n as ie } from "./ThumbRating-D9m4nbwJ.js";
import { a as ae } from "./usePlayerStore-02-VMJgj.js";
import { r as oe } from "./useResolvePlayable-C1Fgbq2a.js";
import { r as se, t as ce } from "./MediaCard-COUs295y.js";
import { t as o } from "./Button-BQPTR6UK.js";
import { t as s } from "./Modal-KrURBWw7.js";
import { t as le } from "./Spinner-CABtt3yM.js";
import { t as c } from "./EmptyState-DjfWh3kt.js";
import { n as l, t as ue } from "./Icon-55iG1rR7.js";
import { Fragment as u, computed as d, createBlock as f, createCommentVNode as p, createElementBlock as m, createElementVNode as h, createTextVNode as g, createVNode as _, defineComponent as v, onMounted as de, openBlock as y, ref as b, renderList as x, toDisplayString as S, unref as C, watch as w, withCtx as T } from "vue";
import { useRoute as fe, useRouter as pe } from "vue-router";
// src/pages/PlaylistDetailPage.vue?vue&type=script&setup=true&lang.ts
var me = { class: "playlist-detail" }, he = { class: "playlist-detail__head" }, ge = { class: "playlist-detail__title" }, _e = { class: "playlist-detail__count" }, ve = { class: "playlist-detail__actions" }, ye = {
	key: 2,
	class: "playlist-detail__readonly"
}, E = {
	key: 1,
	class: "playlist-detail__grid"
}, D = [
	"aria-label",
	"disabled",
	"onClick"
], O = 6, k = "movie", A = /*#__PURE__*/ l(/* @__PURE__ */ v({
	__name: "PlaylistDetailPage",
	props: { client: {} },
	setup(l) {
		let { t: v } = e(), A = l;
		function j() {
			return A.client ?? new n({ baseUrl: P.value });
		}
		let M = fe(), N = pe(), P = r(), F = re(), I = ne(), L = ie(), be = ae(), R = d(() => B.value ? se(B.value.created_by, I.user?.id ?? null, I.isAdmin) : !1), z = d(() => String(M.params.id ?? "")), B = b(null), V = b([]), H = b(!0), U = b(null), W = b(/* @__PURE__ */ new Set()), G = b(!1), K = b(!1);
		te(() => B.value ? `${B.value.name} · Playlists` : null);
		async function xe(e, t, n) {
			let r = 0, i = Array.from({ length: Math.min(t, e.length) }, async () => {
				for (; r < e.length;) await n(e[r++]);
			});
			await Promise.all(i);
		}
		let Se = [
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
		function Ce(e) {
			for (let t of Se) if (t === e) return t;
			return k;
		}
		function we(e) {
			return {
				id: e.id,
				name: e.name,
				type: Ce(e.type)
			};
		}
		function Te(e) {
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
		let q = d(() => V.value.map((e) => ({
			tile: e,
			card: Te(e)
		})));
		async function J() {
			let e = z.value;
			if (e) {
				H.value = !0, U.value = null;
				try {
					let t = j(), n = await t.getPlaylist(e);
					B.value = n.collection, V.value = n.items.map(we), H.value = !1, await xe(n.items, O, async (e) => {
						let n = i(e.id);
						if (n && a(n)) Y(e.id, n.item), L.hydrate(n.item);
						else try {
							let n = await t.get(`/api/v1/media/${encodeURIComponent(e.id)}`);
							ee(e.id, n.item), Y(e.id, n.item), L.hydrate(n.item);
						} catch {}
					});
				} catch (e) {
					H.value &&= (U.value = t(e, v("playlist.loadError")), !1);
				}
			}
		}
		function Y(e, t) {
			let n = V.value.findIndex((t) => t.id === e);
			n >= 0 && V.value.splice(n, 1, t);
		}
		function X(e, t) {
			N?.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		let Z = null;
		function Ee(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function Q(e) {
			Z?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			Z = t;
			let n = () => t !== Z;
			try {
				let r = j(), i = await oe(r, P.value, e, be.resumeMap, t?.signal);
				if (n()) return;
				if (!i) {
					F.info(v("library.nothingToPlay"));
					return;
				}
				X("player", i.id);
			} catch (e) {
				if (n() || Ee(e)) return;
				F.info(v("library.nothingToPlay"));
			}
		}
		function $(e) {
			N?.hasRoute("media") ? X("media", e.id) : F.info(v("common.detailsUnavailable", { name: e.name }));
		}
		function De() {
			let e = q.value[0];
			e && Q(e.card);
		}
		function Oe(e) {
			L.isFavorite(e.id) ? F.success(v("itemActions.addedToList", { name: e.name })) : F.info(v("itemActions.removedFromList", { name: e.name }));
		}
		function ke(e) {
			L.isWatched(e.id) ? F.success(v("library.markedWatched", { name: e.name })) : F.info(v("library.markedUnwatched", { name: e.name }));
		}
		async function Ae(e) {
			let n = B.value;
			if (n && R.value && !W.value.has(e.id)) {
				W.value = new Set(W.value).add(e.id);
				try {
					await j().removeFromPlaylist(n.id, e.id);
					let t = V.value.findIndex((t) => t.id === e.id);
					V.value = V.value.filter((t) => t.id !== e.id), F.success(v("playlist.removed", { name: e.name }), { action: {
						label: v("playlist.undo"),
						onClick: () => void je(n.id, e, t)
					} });
				} catch (e) {
					F.error(v("playlist.removeFailed"), { message: t(e) });
				} finally {
					let t = new Set(W.value);
					t.delete(e.id), W.value = t;
				}
			}
		}
		async function je(e, n, r) {
			try {
				if (await j().addToPlaylist(e, n.id), B.value?.id !== e || V.value.some((e) => e.id === n.id)) return;
				let t = V.value.slice();
				t.splice(Math.min(Math.max(r, 0), t.length), 0, n), V.value = t;
			} catch (e) {
				F.error(v("playlist.restoreFailed"), { message: t(e) });
			}
		}
		async function Me() {
			let e = B.value;
			if (e && R.value && !K.value) {
				K.value = !0;
				try {
					await j().deletePlaylist(e.id), F.success(v("playlist.deleted", { name: e.name })), G.value = !1, N?.hasRoute("playlists") && N.replace({ name: "playlists" });
				} catch (e) {
					F.error(v("playlist.deleteFailed"), { message: t(e) });
				} finally {
					K.value = !1;
				}
			}
		}
		return w(z, () => void J()), de(() => void J()), (e, t) => (y(), m("div", me, [H.value ? (y(), f(le, {
			key: 0,
			label: C(v)("playlist.loading")
		}, null, 8, ["label"])) : U.value ? (y(), f(c, {
			key: 1,
			icon: "alert",
			title: C(v)("playlist.loadErrorTitle"),
			description: U.value
		}, {
			actions: T(() => [_(o, {
				variant: "solid",
				size: "sm",
				"left-icon": "refresh",
				onClick: J
			}, {
				default: T(() => [g(S(C(v)("common.retry")), 1)]),
				_: 1
			})]),
			_: 1
		}, 8, ["title", "description"])) : B.value ? (y(), m(u, { key: 2 }, [h("header", he, [h("div", null, [h("h1", ge, S(B.value.name), 1), h("p", _e, S(C(v)("playlist.itemsCount", { count: V.value.length })), 1)]), h("div", ve, [V.value.length ? (y(), f(o, {
			key: 0,
			variant: "solid",
			size: "sm",
			"left-icon": "play",
			onClick: De
		}, {
			default: T(() => [g(S(C(v)("playlist.play")), 1)]),
			_: 1
		})) : p("", !0), R.value ? (y(), f(o, {
			key: 1,
			variant: "ghost",
			size: "sm",
			onClick: t[0] ||= (e) => G.value = !0
		}, {
			default: T(() => [g(S(C(v)("playlist.delete")), 1)]),
			_: 1
		})) : (y(), m("p", ye, S(C(v)("playlist.readOnly")), 1))])]), V.value.length === 0 ? (y(), f(c, {
			key: 0,
			icon: "list",
			title: C(v)("playlist.emptyTitle"),
			description: R.value ? C(v)("playlist.emptyHintManage") : C(v)("playlist.emptyHintReadOnly")
		}, null, 8, ["title", "description"])) : (y(), m("ul", E, [(y(!0), m(u, null, x(q.value, (e) => (y(), m("li", {
			key: e.tile.id,
			class: "playlist-detail__cell"
		}, [_(ce, {
			item: e.card,
			onPlay: Q,
			onInfo: $,
			onWatchlist: Oe,
			onMarkWatched: ke
		}, null, 8, ["item"]), R.value ? (y(), m("button", {
			key: 0,
			type: "button",
			class: "playlist-detail__remove",
			"aria-label": C(v)("playlist.removeAria", { name: e.tile.name }),
			disabled: W.value.has(e.tile.id),
			onClick: (t) => Ae(e.tile)
		}, [_(ue, { name: "x" }), h("span", null, S(C(v)("itemActions.remove")), 1)], 8, D)) : p("", !0)]))), 128))]))], 64)) : p("", !0), R.value ? (y(), f(s, {
			key: 3,
			"model-value": G.value,
			title: C(v)("playlist.delete"),
			size: "sm",
			"onUpdate:modelValue": t[2] ||= (e) => G.value = e
		}, {
			footer: T(() => [_(o, {
				variant: "ghost",
				size: "sm",
				onClick: t[1] ||= (e) => G.value = !1
			}, {
				default: T(() => [g(S(C(v)("confirm.cancel")), 1)]),
				_: 1
			}), _(o, {
				variant: "danger",
				size: "sm",
				loading: K.value,
				onClick: Me
			}, {
				default: T(() => [g(S(C(v)("playlist.confirmDelete")), 1)]),
				_: 1
			}, 8, ["loading"])]),
			default: T(() => [h("p", null, S(C(v)("playlist.deleteConfirm", {
				name: B.value?.name ?? "",
				items: C(v)("playlist.itemsCount", { count: V.value.length })
			})), 1)]),
			_: 1
		}, 8, ["model-value", "title"])) : p("", !0)]));
	}
}), [["__scopeId", "data-v-c30b635a"]]);
export { A as default };

//# sourceMappingURL=PlaylistDetailPage-Dy10QjBI.js.map