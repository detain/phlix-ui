import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as ee, onBeforeUnmount as te, onMounted as ne, openBlock as l, ref as u, renderList as re, toDisplayString as d, unref as f, watch as p, withCtx as m, withModifiers as ie } from "vue";
import { n as ae } from "./useMessages-CcIAZYvI.js";
import { useRoute as oe, useRouter as se } from "vue-router";
import { t as ce } from "./client-CV4M6f86.js";
import { n as le } from "./useApiBase-BXD5Hbq6.js";
import { a as ue, o as de, r as et, t as tt } from "./useUserItemDataStore-DkkxQIzJ.js";
import { i as nt } from "./usePageTitle-B0s_b3Ed.js";
import { t as rt } from "./useAuthStore-L8MWtMsa.js";
import { t as it } from "./useToastStore-C-q9iRWV.js";
import { r as at } from "./useProfileStore-kmZxMb9R.js";
import { o as ot } from "./usePlayerStore-a19vkIbs.js";
import { r as st } from "./useResolvePlayable-ICjLcyyf.js";
import { r as h } from "./wireErrors-Cm6rYI1z.js";
import { r as ct, t as lt } from "./MediaCard-D0ehvaLL.js";
import { t as g } from "./Button-D2q2A-Hr.js";
import { t as ut } from "./Modal-r0XrTzSe.js";
import { t as dt } from "./Spinner-__rUFi3w.js";
import { t as en } from "./EmptyState-CWbF6ybR.js";
import { n as _, t as tn } from "./Icon-CkPyiVbe.js";
import { n as v, r as nn, t as rn } from "./BulkActionBar-m6wvIRDU.js";
import { c as an } from "./virtual-grid-CuuwzqeS.js";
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
], y = 6, rr = "movie", ir = 12, ar = 250, or = 2, b = /*#__PURE__*/ _(/* @__PURE__ */ c({
	__name: "PlaylistDetailPage",
	props: { client: {} },
	setup(c) {
		let { t: _ } = ae(), b = c;
		function x() {
			return b.client ?? new ce({ baseUrl: C.value });
		}
		let sr = oe(), S = se(), C = le(), w = it(), T = rt(), E = tt(), cr = at(), lr = ot(), D = ee("phlixConfig", null), O = t(() => A.value ? ct(A.value.created_by, T.user?.id ?? null, T.isAdmin) : !1), k = t(() => String(sr.params.id ?? "")), A = u(null), j = u([]), M = u(!0), N = u(null), P = u(/* @__PURE__ */ new Set()), F = u(!1), I = u(!1), L = nn(), R = u(!1), z = t(() => j.value.map((e) => e.id)), ur = t(() => O.value ? ["mark-watched", "remove-from-playlist"] : ["mark-watched"]);
		p(z, (e) => L.prune(e), { flush: "post" });
		async function dr() {
			if (R.value) return;
			let e = L.order(z.value).filter((e) => !E.isWatched(e));
			if (e.length === 0) {
				w.info(_("bulk.alreadyWatched"));
				return;
			}
			R.value = !0;
			try {
				await v(e, y, (e) => E.toggleWatched(e, C.value));
			} finally {
				R.value = !1;
			}
			let t = e.filter((e) => E.isWatched(e)).length, n = e.length - t;
			t > 0 && w.success(_("bulk.markWatchedCount", {
				count: t,
				total: String(t)
			})), n > 0 && w.error(_("bulk.failedCount", {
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
				await v(t, y, async (t) => {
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
				j.value = j.value.filter((n, i) => !r.has(n.id) || (i < e && (t += 1), !1)), V = e - t, t > 0 && K(x(), Y), w.success(_("bulk.removedCount", {
					count: r.size,
					total: String(r.size)
				}));
			}
			i > 0 && w.error(_("bulk.failedCount", {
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
			r >= n || (V = n, await v(j.value.slice(r, n), y, async (n) => {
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
				t === Y && M.value && (N.value = h(e, _("playlist.loadError"), D?.locale), M.value = !1);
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
					w.info(_("library.nothingToPlay"));
					return;
				}
				Z("player", i.id);
			} catch (e) {
				if (n() || si(e)) return;
				w.error(h(e, _("library.unknownError"), D?.locale));
			}
		}
		function ci(e) {
			S?.hasRoute("media") ? Z("media", e.id) : w.info(_("common.detailsUnavailable", { name: e.name }));
		}
		function li() {
			let e = ai.value[0];
			e && $(e.card);
		}
		function ui(e) {
			E.isFavorite(e.id) ? w.success(_("itemActions.addedToList", { name: e.name })) : w.info(_("itemActions.removedFromList", { name: e.name }));
		}
		function di(e) {
			E.isWatched(e.id) ? w.success(_("library.markedWatched", { name: e.name })) : w.info(_("library.markedUnwatched", { name: e.name }));
		}
		async function ea(e) {
			let t = A.value;
			if (t && O.value && !P.value.has(e.id)) {
				P.value = new Set(P.value).add(e.id);
				try {
					await x().removeFromPlaylist(t.id, e.id);
					let n = j.value.findIndex((t) => t.id === e.id);
					j.value = j.value.filter((t) => t.id !== e.id), n >= 0 && n < V && (--V, K(x(), Y)), w.success(_("playlist.removed", { name: e.name }), { action: {
						label: _("playlist.undo"),
						onClick: () => void ta(t.id, e, n)
					} });
				} catch (e) {
					w.error(_("playlist.removeFailed"), { message: h(e, _("playlist.removeFailed"), D?.locale) });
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
				w.error(_("playlist.restoreFailed"), { message: h(e, _("playlist.restoreFailed"), D?.locale) });
			}
		}
		async function na() {
			let e = A.value;
			if (!e || !O.value || I.value) return;
			I.value = !0;
			let t = Y, n = () => t !== Y;
			try {
				if (await x().deletePlaylist(e.id), n()) return;
				w.success(_("playlist.deleted", { name: e.name })), F.value = !1, S?.hasRoute("playlists") && S.replace({ name: "playlists" });
			} catch (e) {
				n() || w.error(_("playlist.deleteFailed"), { message: h(e, _("playlist.deleteFailed"), D?.locale) });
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
			label: f(_)("playlist.loading")
		}, null, 8, ["label"])) : N.value ? (l(), n(en, {
			key: 1,
			icon: "alert",
			title: f(_)("playlist.loadErrorTitle"),
			description: N.value,
			role: "alert"
		}, {
			actions: m(() => [s(g, {
				variant: "solid",
				size: "sm",
				"left-icon": "refresh",
				onClick: X
			}, {
				default: m(() => [o(d(f(_)("common.retry")), 1)]),
				_: 1
			})]),
			_: 1
		}, 8, ["title", "description"])) : A.value ? (l(), i(e, { key: 2 }, [
			a("header", sn, [a("div", null, [a("h1", cn, d(A.value.name), 1), a("p", ln, d(f(_)("playlist.itemsCount", { count: j.value.length })), 1)]), a("div", un, [
				j.value.length ? (l(), n(g, {
					key: 0,
					size: "sm",
					variant: "ghost",
					onClick: c[0] ||= (e) => f(L).toggleMode()
				}, {
					default: m(() => [o(d(f(L).mode.value ? f(_)("bulk.done") : f(_)("bulk.selectMode")), 1)]),
					_: 1
				})) : r("", !0),
				j.value.length ? (l(), n(g, {
					key: 1,
					variant: "solid",
					size: "sm",
					"left-icon": "play",
					onClick: li
				}, {
					default: m(() => [o(d(f(_)("playlist.play")), 1)]),
					_: 1
				})) : r("", !0),
				O.value ? (l(), n(g, {
					key: 2,
					variant: "ghost",
					size: "sm",
					onClick: c[1] ||= (e) => F.value = !0
				}, {
					default: m(() => [o(d(f(_)("playlist.delete")), 1)]),
					_: 1
				})) : (l(), i("p", dn, d(f(_)("playlist.readOnly")), 1))
			])]),
			j.value.length === 0 ? (l(), n(en, {
				key: 0,
				icon: "list",
				title: f(_)("playlist.emptyTitle"),
				description: O.value ? f(_)("playlist.emptyHintManage") : f(_)("playlist.emptyHintReadOnly")
			}, null, 8, ["title", "description"])) : (l(), i("ul", er, [(l(!0), i(e, null, re(ai.value, (e, t) => (l(), i("li", {
				key: e.tile.id,
				class: "playlist-detail__cell"
			}, [
				f(L).active.value ? (l(), i("input", {
					key: 0,
					type: "checkbox",
					class: "playlist-detail__select",
					checked: f(L).has(e.tile.id),
					"aria-label": f(L).has(e.tile.id) ? f(_)("bulk.deselectItem", { name: e.tile.name }) : f(_)("bulk.selectItem", { name: e.tile.name }),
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
					"aria-label": f(_)("playlist.removeAria", { name: e.tile.name }),
					disabled: P.value.has(e.tile.id),
					onClick: (t) => ea(e.tile)
				}, [s(tn, { name: "x" }), a("span", null, d(f(_)("itemActions.remove")), 1)], 8, nr)) : r("", !0)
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
			title: f(_)("playlist.delete"),
			size: "sm",
			"onUpdate:modelValue": c[5] ||= (e) => F.value = e
		}, {
			footer: m(() => [s(g, {
				variant: "ghost",
				size: "sm",
				onClick: c[4] ||= (e) => F.value = !1
			}, {
				default: m(() => [o(d(f(_)("confirm.cancel")), 1)]),
				_: 1
			}), s(g, {
				variant: "danger",
				size: "sm",
				loading: I.value,
				onClick: na
			}, {
				default: m(() => [o(d(f(_)("playlist.confirmDelete")), 1)]),
				_: 1
			}, 8, ["loading"])]),
			default: m(() => [a("p", null, d(f(_)("playlist.deleteConfirm", {
				name: A.value?.name ?? "",
				items: f(_)("playlist.itemsCount", { count: j.value.length })
			})), 1)]),
			_: 1
		}, 8, ["model-value", "title"])) : r("", !0)]));
	}
}), [["__scopeId", "data-v-9f2d99b0"]]);
export { b as default };

//# sourceMappingURL=PlaylistDetailPage-DVEekV2b.js.map