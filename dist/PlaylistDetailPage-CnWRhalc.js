import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as ee, onBeforeUnmount as te, onMounted as ne, openBlock as l, ref as u, renderList as re, toDisplayString as d, unref as f, watch as p, withCtx as m, withModifiers as ie } from "vue";
import { n as ae } from "./useMessages-Br-x7cJ8.js";
import { useRoute as oe, useRouter as se } from "vue-router";
import { t as ce } from "./client-C42mtboM.js";
import { n as le } from "./useApiBase-BXD5Hbq6.js";
import { a as ue, o as de, r as et, t as tt } from "./useUserItemDataStore-83lH3yfk.js";
import { i as nt } from "./usePageTitle-B0s_b3Ed.js";
import { r as rt } from "./useAuthStore-BJ3CMyif.js";
import { t as it } from "./useToastStore-C-q9iRWV.js";
import { r as at } from "./useProfileStore-DUPunnOR.js";
import { o as ot } from "./usePlayerStore-B4pFNiYr.js";
import { r as st } from "./useResolvePlayable-ICjLcyyf.js";
import { r as h } from "./wireErrors-Cr0wKtAT.js";
import { r as ct, t as lt } from "./MediaCard-Bz2w2yYp.js";
import { t as g } from "./Button-CvISsL1K.js";
import { t as ut } from "./Modal-DhIDMG22.js";
import { t as dt } from "./Spinner-DcMzlYVe.js";
import { t as en } from "./EmptyState-C0b6xKuh.js";
import { t as tn } from "./Icon-CW9FfPUX.js";
import { n as _, r as nn, t as rn } from "./BulkActionBar-DdGfIzjz.js";
import { c as an } from "./virtual-grid-C-3fQQ5Q.js";
import { t as v } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/PlaylistDetailPage.vue?vue&type=script&setup=true&lang.ts
var on = { class: "playlist-detail" }, sn = { class: "playlist-detail__head" }, cn = { class: "playlist-detail__title" }, ln = { class: "playlist-detail__count" }, un = { class: "playlist-detail__actions" }, dn = {
	key: 3,
	class: "playlist-detail__readonly"
}, er = {
	key: 1,
	class: "playlist-detail__grid"
}, tr = [
	"checked",
	"aria-label",
	"onClick"
], nr = [
	"aria-label",
	"disabled",
	"onClick"
], y = 6, rr = "movie", ir = 12, ar = 250, or = 2, b = /*#__PURE__*/ v(/* @__PURE__ */ c({
	__name: "PlaylistDetailPage",
	props: { client: {} },
	setup(c) {
		let { t: v } = ae(), b = c;
		function x() {
			return b.client ?? new ce({ baseUrl: C.value });
		}
		let sr = oe(), S = se(), C = le(), w = it(), T = rt(), E = tt(), cr = at(), lr = ot(), D = ee("phlixConfig", null), O = t(() => A.value ? ct(A.value.created_by, T.user?.id ?? null, T.isAdmin) : !1), k = t(() => String(sr.params.id ?? "")), A = u(null), j = u([]), M = u(!0), N = u(null), P = u(/* @__PURE__ */ new Set()), F = u(!1), I = u(!1), L = nn(), R = u(!1), z = t(() => j.value.map((e) => e.id)), ur = t(() => O.value ? ["mark-watched", "remove-from-playlist"] : ["mark-watched"]);
		p(z, (e) => L.prune(e), { flush: "post" });
		async function dr() {
			if (R.value) return;
			let e = L.order(z.value).filter((e) => !E.isWatched(e));
			if (e.length === 0) {
				w.info(v("bulk.alreadyWatched"));
				return;
			}
			R.value = !0;
			try {
				await _(e, y, (e) => E.toggleWatched(e, C.value));
			} finally {
				R.value = !1;
			}
			let t = e.filter((e) => E.isWatched(e)).length, n = e.length - t;
			t > 0 && w.success(v("bulk.markWatchedCount", {
				count: t,
				total: String(t)
			})), n > 0 && w.error(v("bulk.failedCount", {
				count: n,
				total: String(n)
			})), L.mode.value ? L.toggleMode() : L.clear();
		}
		async function ei() {
			if (R.value) return;
			let e = A.value;
			if (!e || !O.value) return;
			let t = L.order(z.value);
			if (t.length === 0) return;
			R.value = !0;
			let n = x(), r = /* @__PURE__ */ new Set(), i = 0;
			try {
				await _(t, y, async (t) => {
					try {
						await n.removeFromPlaylist(e.id, t), r.add(t);
					} catch {
						i += 1;
					}
				});
			} finally {
				R.value = !1;
			}
			if (r.size > 0) {
				let e = V, t = 0;
				j.value = j.value.filter((n, i) => !r.has(n.id) || (i < e && (t += 1), !1)), V = e - t, t > 0 && K(x(), Y), w.success(v("bulk.removedCount", {
					count: r.size,
					total: String(r.size)
				}));
			}
			i > 0 && w.error(v("bulk.failedCount", {
				count: i,
				total: String(i)
			})), L.mode.value ? L.toggleMode() : L.clear();
		}
		nt(() => A.value ? `${A.value.name} · Playlists` : null);
		let ti = [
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
		function ni(e) {
			for (let t of ti) if (t === e) return t;
			return rr;
		}
		function ri(e) {
			return {
				id: e.id,
				name: e.name,
				type: ni(e.type)
			};
		}
		let B = u(0), V = 0, H = 0, U = 0;
		function W() {
			U = typeof window < "u" ? window.innerHeight : 0, H = typeof window < "u" ? window.scrollY : 0;
		}
		function G() {
			return an({
				scrollTop: H,
				viewportHeight: U,
				rowHeight: ar,
				columns: ir,
				itemCount: j.value.length,
				overscan: or
			}).endIndex;
		}
		async function K(e, t) {
			let n = B.value, r = Math.min(V, n);
			r >= n || (V = n, await _(j.value.slice(r, n), y, async (n) => {
				if (t !== Y) return;
				let r = ue(n.id);
				if (r && de(r)) oi(n.id, r.item), E.hydrate(r.item);
				else try {
					let r = await e.get(`/api/v1/media/${encodeURIComponent(n.id)}`);
					if (t !== Y) return;
					et(n.id, r.item), oi(n.id, r.item), E.hydrate(r.item);
				} catch {}
			}));
		}
		function q() {
			let e = G();
			e > B.value && (B.value = e, K(x(), Y));
		}
		function J() {
			H = typeof window < "u" ? window.scrollY : 0, q();
		}
		function ii() {
			W(), q();
		}
		let ai = t(() => j.value.slice(0, B.value).map((e) => ({
			tile: e,
			card: function(e) {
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
			}(e)
		}))), Y = 0;
		async function X() {
			let e = k.value;
			if (!e) return;
			let t = ++Y;
			M.value = !0, N.value = null, B.value = 0, V = 0;
			try {
				let n = x(), r = await n.getPlaylist(e);
				if (t !== Y) return;
				A.value = r.collection, j.value = r.items.map(ri), M.value = !1, H = typeof window < "u" ? window.scrollY : 0, B.value = G(), await K(n, t);
			} catch (e) {
				t === Y && M.value && (N.value = h(e, v("playlist.loadError"), D?.locale), M.value = !1);
			}
		}
		function oi(e, t) {
			let n = j.value.findIndex((t) => t.id === e);
			n >= 0 && j.value.splice(n, 1, t);
		}
		function Z(e, t) {
			S?.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		let Q = null;
		function si(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function $(e) {
			Q?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			Q = t;
			let n = () => t !== Q;
			try {
				let r = x(), i = await st(r, C.value, e, lr.resumeMap, t?.signal);
				if (n()) return;
				if (!i) {
					w.info(v("library.nothingToPlay"));
					return;
				}
				Z("player", i.id);
			} catch (e) {
				if (n() || si(e)) return;
				w.error(h(e, v("library.unknownError"), D?.locale));
			}
		}
		function ci(e) {
			S?.hasRoute("media") ? Z("media", e.id) : w.info(v("common.detailsUnavailable", { name: e.name }));
		}
		function li() {
			let e = ai.value[0];
			e && $(e.card);
		}
		function ui(e) {
			E.isFavorite(e.id) ? w.success(v("itemActions.addedToList", { name: e.name })) : w.info(v("itemActions.removedFromList", { name: e.name }));
		}
		function di(e) {
			E.isWatched(e.id) ? w.success(v("library.markedWatched", { name: e.name })) : w.info(v("library.markedUnwatched", { name: e.name }));
		}
		async function ea(e) {
			let t = A.value;
			if (t && O.value && !P.value.has(e.id)) {
				P.value = new Set(P.value).add(e.id);
				try {
					await x().removeFromPlaylist(t.id, e.id);
					let n = j.value.findIndex((t) => t.id === e.id);
					j.value = j.value.filter((t) => t.id !== e.id), n >= 0 && n < V && (--V, K(x(), Y)), w.success(v("playlist.removed", { name: e.name }), { action: {
						label: v("playlist.undo"),
						onClick: () => void ta(t.id, e, n)
					} });
				} catch (e) {
					w.error(v("playlist.removeFailed"), { message: h(e, v("playlist.removeFailed"), D?.locale) });
				} finally {
					let t = new Set(P.value);
					t.delete(e.id), P.value = t;
				}
			}
		}
		async function ta(e, t, n) {
			try {
				if (await x().addToPlaylist(e, t.id), A.value?.id !== e || j.value.some((e) => e.id === t.id)) return;
				let r = j.value.slice(), i = Math.min(Math.max(n, 0), r.length);
				r.splice(i, 0, t), j.value = r, i < V && (V += 1);
			} catch (e) {
				w.error(v("playlist.restoreFailed"), { message: h(e, v("playlist.restoreFailed"), D?.locale) });
			}
		}
		async function na() {
			let e = A.value;
			if (!e || !O.value || I.value) return;
			I.value = !0;
			let t = Y, n = () => t !== Y;
			try {
				if (await x().deletePlaylist(e.id), n()) return;
				w.success(v("playlist.deleted", { name: e.name })), F.value = !1, S?.hasRoute("playlists") && S.replace({ name: "playlists" });
			} catch (e) {
				n() || w.error(v("playlist.deleteFailed"), { message: h(e, v("playlist.deleteFailed"), D?.locale) });
			} finally {
				I.value = !1;
			}
		}
		return p(k, () => void X()), p(() => cr.epoch, () => void X()), ne(() => {
			W(), window.addEventListener("scroll", J, { passive: !0 }), window.addEventListener("resize", ii), X();
		}), te(() => {
			Y += 1, window.removeEventListener("scroll", J), window.removeEventListener("resize", ii);
		}), (t, c) => (l(), i("div", on, [M.value ? (l(), n(dt, {
			key: 0,
			label: f(v)("playlist.loading")
		}, null, 8, ["label"])) : N.value ? (l(), n(en, {
			key: 1,
			icon: "alert",
			title: f(v)("playlist.loadErrorTitle"),
			description: N.value,
			role: "alert"
		}, {
			actions: m(() => [s(g, {
				variant: "solid",
				size: "sm",
				"left-icon": "refresh",
				onClick: X
			}, {
				default: m(() => [o(d(f(v)("common.retry")), 1)]),
				_: 1
			})]),
			_: 1
		}, 8, ["title", "description"])) : A.value ? (l(), i(e, { key: 2 }, [
			a("header", sn, [a("div", null, [a("h1", cn, d(A.value.name), 1), a("p", ln, d(f(v)("playlist.itemsCount", { count: j.value.length })), 1)]), a("div", un, [
				j.value.length ? (l(), n(g, {
					key: 0,
					size: "sm",
					variant: "ghost",
					onClick: c[0] ||= (e) => f(L).toggleMode()
				}, {
					default: m(() => [o(d(f(L).mode.value ? f(v)("bulk.done") : f(v)("bulk.selectMode")), 1)]),
					_: 1
				})) : r("", !0),
				j.value.length ? (l(), n(g, {
					key: 1,
					variant: "solid",
					size: "sm",
					"left-icon": "play",
					onClick: li
				}, {
					default: m(() => [o(d(f(v)("playlist.play")), 1)]),
					_: 1
				})) : r("", !0),
				O.value ? (l(), n(g, {
					key: 2,
					variant: "ghost",
					size: "sm",
					onClick: c[1] ||= (e) => F.value = !0
				}, {
					default: m(() => [o(d(f(v)("playlist.delete")), 1)]),
					_: 1
				})) : (l(), i("p", dn, d(f(v)("playlist.readOnly")), 1))
			])]),
			j.value.length === 0 ? (l(), n(en, {
				key: 0,
				icon: "list",
				title: f(v)("playlist.emptyTitle"),
				description: O.value ? f(v)("playlist.emptyHintManage") : f(v)("playlist.emptyHintReadOnly")
			}, null, 8, ["title", "description"])) : (l(), i("ul", er, [(l(!0), i(e, null, re(ai.value, (e, t) => (l(), i("li", {
				key: e.tile.id,
				class: "playlist-detail__cell"
			}, [
				f(L).active.value ? (l(), i("input", {
					key: 0,
					type: "checkbox",
					class: "playlist-detail__select",
					checked: f(L).has(e.tile.id),
					"aria-label": f(L).has(e.tile.id) ? f(v)("bulk.deselectItem", { name: e.tile.name }) : f(v)("bulk.selectItem", { name: e.tile.name }),
					onClick: ie((n) => function(e, t, n) {
						L.toggle(e, t, n instanceof MouseEvent && n.shiftKey, z.value);
					}(e.tile.id, t, n), ["stop"])
				}, null, 8, tr)) : r("", !0),
				s(lt, {
					item: e.card,
					onPlay: $,
					onInfo: ci,
					onWatchlist: ui,
					onMarkWatched: di
				}, null, 8, ["item"]),
				O.value ? (l(), i("button", {
					key: 1,
					type: "button",
					class: "playlist-detail__remove",
					"aria-label": f(v)("playlist.removeAria", { name: e.tile.name }),
					disabled: P.value.has(e.tile.id),
					onClick: (t) => ea(e.tile)
				}, [s(tn, { name: "x" }), a("span", null, d(f(v)("itemActions.remove")), 1)], 8, nr)) : r("", !0)
			]))), 128))])),
			f(L).active.value ? (l(), n(rn, {
				key: 2,
				count: f(L).count.value,
				total: j.value.length,
				busy: R.value,
				actions: ur.value,
				onSelectAll: c[2] ||= (e) => f(L).selectAll(z.value),
				onClear: c[3] ||= (e) => f(L).clear(),
				onMarkWatched: dr,
				onRemoveFromPlaylist: ei
			}, null, 8, [
				"count",
				"total",
				"busy",
				"actions"
			])) : r("", !0)
		], 64)) : r("", !0), O.value ? (l(), n(ut, {
			key: 3,
			"model-value": F.value,
			title: f(v)("playlist.delete"),
			size: "sm",
			"onUpdate:modelValue": c[5] ||= (e) => F.value = e
		}, {
			footer: m(() => [s(g, {
				variant: "ghost",
				size: "sm",
				onClick: c[4] ||= (e) => F.value = !1
			}, {
				default: m(() => [o(d(f(v)("confirm.cancel")), 1)]),
				_: 1
			}), s(g, {
				variant: "danger",
				size: "sm",
				loading: I.value,
				onClick: na
			}, {
				default: m(() => [o(d(f(v)("playlist.confirmDelete")), 1)]),
				_: 1
			}, 8, ["loading"])]),
			default: m(() => [a("p", null, d(f(v)("playlist.deleteConfirm", {
				name: A.value?.name ?? "",
				items: f(v)("playlist.itemsCount", { count: j.value.length })
			})), 1)]),
			_: 1
		}, 8, ["model-value", "title"])) : r("", !0)]));
	}
}), [["__scopeId", "data-v-9f2d99b0"]]);
export { b as default };

//# sourceMappingURL=PlaylistDetailPage-CnWRhalc.js.map