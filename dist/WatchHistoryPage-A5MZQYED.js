import { n as e } from "./useApiBase-DXTBY90j.js";
import { t } from "./useImageSrc-CSM61b-l.js";
import { n } from "./useMessages-BB_tWzWy.js";
import { t as r } from "./client-CeOWigCl.js";
import { t as i } from "./EmptyState-Bb6NljWZ.js";
import { t as a } from "./Spinner-Z5mLjZNW.js";
import { t as o } from "./Button-BL2R8l_1.js";
import { d as s, f as c } from "./messages-DJWXoUr6.js";
import { t as ee } from "./useToastStore-C4gUSEOn.js";
import { r as te } from "./useProfileStore-D8Sz8j_M.js";
import { r as l } from "./useResolvePlayable-C1Fgbq2a.js";
import { r as u } from "./wireErrors-D3U4fL0a.js";
import { t as d } from "./usePlaySupersedator-BqN9vMJF.js";
import { a as f } from "./usePlayerStore-D92xJDuV.js";
import { t as ne } from "./mediaTypeIcon-CNNqtg-w.js";
import { Fragment as p, computed as re, createBlock as m, createCommentVNode as h, createElementBlock as g, createElementVNode as _, createTextVNode as v, createVNode as y, defineComponent as b, inject as ie, normalizeStyle as ae, onMounted as oe, openBlock as x, ref as S, renderList as C, toDisplayString as w, unref as T, watch as se, withCtx as E, withModifiers as D } from "vue";
import { useRouter as ce } from "vue-router";
// src/pages/WatchHistoryPage.vue?vue&type=script&setup=true&lang.ts
var le = { class: "history-page" }, ue = {
	key: 3,
	class: "history-groups"
}, de = { class: "history-group__date" }, fe = { class: "history-group__items" }, pe = ["href", "aria-label"], me = ["src", "alt"], he = {
	key: 1,
	class: "history-item__fallback"
}, ge = ["aria-valuenow"], _e = { class: "history-item__info" }, ve = { class: "history-item__title" }, ye = { class: "history-item__meta numeric" }, be = { class: "history-item__actions" }, xe = ["aria-label", "onClick"], O = ["aria-label", "onClick"], k = { class: "history-pager" }, A = {
	key: 0,
	class: "history-pager__error"
}, j = {
	key: 2,
	class: "history-pager__done"
}, M = 100, N = /*#__PURE__*/ c(/* @__PURE__ */ b({
	__name: "WatchHistoryPage",
	props: { client: { default: null } },
	setup(c) {
		let b = c, N = ce(), P = e(), { imgSrc: Se } = t(), F = ee(), { t: I } = n(), Ce = f(), we = d(), L = ie("phlixConfig", null), R = d(), Te = te();
		function z() {
			return b.client ? b.client : new r({ baseUrl: P.value });
		}
		let B = S([]), V = S(!1), H = S(null), U = 0, W = S(!1), G = S(null), K = S(!1), q = /* @__PURE__ */ new Set(), J = null, Ee = re(() => {
			let e = /* @__PURE__ */ new Map();
			for (let t of B.value) {
				let n = new Date(t.updated_at).toISOString().split("T")[0];
				e.has(n) || e.set(n, []), e.get(n).push(t);
			}
			return Array.from(e.entries()).sort(([e], [t]) => t.localeCompare(e)).map(([e, t]) => ({
				date: e,
				items: t
			}));
		});
		function De(e) {
			let t = new Date(e), n = /* @__PURE__ */ new Date(), r = new Date(n);
			return r.setDate(r.getDate() - 1), e === n.toISOString().split("T")[0] ? "Today" : e === r.toISOString().split("T")[0] ? "Yesterday" : t.toLocaleDateString(void 0, {
				weekday: "long",
				month: "long",
				day: "numeric"
			});
		}
		async function Y(e, t) {
			let n = z(), r = {
				limit: String(M),
				offset: String(e)
			};
			return J === "progress" ? ((await n.get("/api/v1/me/progress", r, t)).items ?? []).filter((e) => e.progress > 0).map((e) => ({
				id: e.id,
				media: e.media,
				progress: e.progress,
				updated_at: e.updated_at
			})) : (await n.get("/api/v1/me/history", r, t)).items ?? [];
		}
		function X(e) {
			U += M;
			let t = e.filter((e) => !q.has(e.id));
			for (let e of t) q.add(e.id);
			t.length > 0 && (B.value = [...B.value, ...t]), t.length === 0 && (K.value = !0);
		}
		async function Z() {
			let e = R.begin();
			V.value = !0, H.value = null, G.value = null, B.value = [], q.clear(), K.value = !1, U = 0, J = null;
			try {
				let t;
				J = "history";
				try {
					t = await Y(0, e.signal);
				} catch (n) {
					if (e.stale() || $(n)) return;
					J = "progress", t = await Y(0, e.signal);
				}
				if (e.stale()) return;
				X(t);
			} catch (t) {
				if (e.stale() || $(t)) return;
				H.value = u(t, "Failed to load watch history", L?.locale);
			} finally {
				e.stale() || (V.value = !1);
			}
		}
		async function Oe() {
			if (V.value || W.value || K.value) return;
			let e = R.begin();
			W.value = !0, G.value = null;
			try {
				let t = await Y(U, e.signal);
				if (e.stale()) return;
				X(t);
			} catch (t) {
				if (e.stale() || $(t)) return;
				G.value = u(t, "Failed to load more history", L?.locale);
			} finally {
				e.stale() || (W.value = !1);
			}
		}
		function Q(e, t) {
			N?.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		function $(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function ke(e) {
			let t = we.begin();
			try {
				let n = z(), r = await l(n, P.value, e, Ce.resumeMap, t.signal);
				if (t.stale()) return;
				if (!r) {
					F.info(I("library.nothingToPlay"));
					return;
				}
				Q("player", r.id);
			} catch (e) {
				if (t.stale() || $(e)) return;
				F.error(u(e, I("library.unknownError"), L?.locale));
			}
		}
		function Ae(e) {
			N?.hasRoute("media") ? Q("media", e.id) : F.info(I("common.detailsUnavailable", { name: e.name }));
		}
		function je() {
			Z();
		}
		return oe(() => {
			Z();
		}), se(() => Te.epoch, () => {
			B.value = [], Z();
		}), (e, t) => (x(), g("div", le, [t[2] ||= _("div", { class: "history-header" }, [_("h1", { class: "history-title" }, "Watch history")], -1), V.value && B.value.length === 0 ? (x(), m(a, {
			key: 0,
			label: "Loading watch history"
		})) : H.value ? (x(), m(i, {
			key: 1,
			icon: "alert",
			title: "Couldn’t load watch history",
			description: H.value
		}, {
			actions: E(() => [y(o, {
				variant: "solid",
				size: "sm",
				"left-icon": "rewind",
				onClick: je
			}, {
				default: E(() => [...t[0] ||= [v("Retry", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["description"])) : !V.value && B.value.length === 0 ? (x(), m(i, {
			key: 2,
			icon: "film",
			title: "No watch history yet",
			description: "Titles you watch will appear here so you can easily pick up where you left off."
		})) : (x(), g("div", ue, [(x(!0), g(p, null, C(Ee.value, (e) => (x(), g("section", {
			key: e.date,
			class: "history-group"
		}, [_("h2", de, w(De(e.date)), 1), _("div", fe, [(x(!0), g(p, null, C(e.items, (e) => (x(), g("article", {
			key: e.id,
			class: "history-item"
		}, [_("a", {
			href: `/app/media/${e.media.id}`,
			class: "history-item__poster",
			"aria-label": e.media.name
		}, [e.media.poster_url ? (x(), g("img", {
			key: 0,
			src: T(Se)(e.media.poster_url),
			alt: e.media.name,
			loading: "lazy",
			decoding: "async"
		}, null, 8, me)) : (x(), g("div", he, [y(s, { name: T(ne)(e.media.type) }, null, 8, ["name"])])), e.progress > 0 ? (x(), g("div", {
			key: 2,
			class: "history-item__progress",
			role: "progressbar",
			"aria-valuenow": Math.round(e.progress * 100),
			"aria-valuemin": "0",
			"aria-valuemax": "100"
		}, [_("i", { style: ae({ width: `${e.progress * 100}%` }) }, null, 4)], 8, ge)) : h("", !0)], 8, pe), _("div", _e, [
			_("h3", ve, w(e.media.name), 1),
			_("p", ye, [
				e.media.year ? (x(), g(p, { key: 0 }, [v(w(e.media.year), 1)], 64)) : h("", !0),
				e.media.year && e.media.runtime ? (x(), g(p, { key: 1 }, [v(" · ")], 64)) : h("", !0),
				e.media.runtime ? (x(), g(p, { key: 2 }, [v(w(e.media.runtime) + "m", 1)], 64)) : h("", !0)
			]),
			_("div", be, [_("button", {
				type: "button",
				class: "history-item__btn",
				"aria-label": `Play ${e.media.name}`,
				onClick: D((t) => ke(e.media), ["prevent"])
			}, [y(s, { name: "play" })], 8, xe), _("button", {
				type: "button",
				class: "history-item__btn",
				"aria-label": `Info for ${e.media.name}`,
				onClick: D((t) => Ae(e.media), ["prevent"])
			}, [y(s, { name: "info" })], 8, O)])
		])]))), 128))])]))), 128)), _("div", k, [W.value ? (x(), m(a, {
			key: 0,
			label: "Loading more"
		})) : K.value ? (x(), g("p", j, "No more history to load.")) : (x(), g(p, { key: 1 }, [G.value ? (x(), g("p", A, w(G.value), 1)) : h("", !0), y(o, {
			variant: "outline",
			size: "sm",
			onClick: Oe
		}, {
			default: E(() => [...t[1] ||= [v("Load more", -1)]]),
			_: 1
		})], 64))])]))]));
	}
}), [["__scopeId", "data-v-6c129c00"]]);
export { N as default };

//# sourceMappingURL=WatchHistoryPage-A5MZQYED.js.map