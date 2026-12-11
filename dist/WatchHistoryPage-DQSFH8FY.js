import { n as e } from "./useApiBase-DXTBY90j.js";
import { t } from "./useImageSrc-CSM61b-l.js";
import { n } from "./useMessages-YyT0f4xD.js";
import { t as r } from "./client-CK5-Gw7N.js";
import { t as i } from "./EmptyState-BkTKUlNZ.js";
import { t as a } from "./Spinner-Dlurm9HU.js";
import { t as o } from "./Button-vXcAhJq4.js";
import { d as s, f as c } from "./messages-CJrHtZON.js";
import { t as ee } from "./useToastStore-C4gUSEOn.js";
import { r as te } from "./useProfileStore-rWYGZHgn.js";
import { r as ne } from "./useResolvePlayable-C1Fgbq2a.js";
import { r as l } from "./wireErrors-DheLYjp4.js";
import { t as u } from "./usePlaySupersedator-BqN9vMJF.js";
import { a as re } from "./usePlayerStore-DjtN-_d3.js";
import { t as ie } from "./mediaTypeIcon-CNNqtg-w.js";
import { Fragment as d, computed as ae, createBlock as f, createCommentVNode as p, createElementBlock as m, createElementVNode as h, createTextVNode as g, createVNode as _, defineComponent as v, inject as oe, normalizeStyle as y, onMounted as se, openBlock as b, ref as x, renderList as S, toDisplayString as C, unref as w, watch as ce, withCtx as T, withModifiers as E } from "vue";
import { useRouter as le } from "vue-router";
// src/pages/WatchHistoryPage.vue?vue&type=script&setup=true&lang.ts
var ue = { class: "history-page" }, de = {
	key: 3,
	class: "history-groups"
}, fe = { class: "history-group__date" }, pe = { class: "history-group__items" }, me = ["href", "aria-label"], he = ["src", "alt"], ge = {
	key: 1,
	class: "history-item__fallback"
}, _e = ["aria-valuenow"], ve = { class: "history-item__info" }, ye = { class: "history-item__title" }, be = { class: "history-item__meta numeric" }, xe = { class: "history-item__actions" }, Se = ["aria-label", "onClick"], Ce = ["aria-label", "onClick"], D = { class: "history-pager" }, O = {
	key: 0,
	class: "history-pager__error"
}, k = {
	key: 2,
	class: "history-pager__done"
}, A = "Couldn’t load watch history", j = 100, M = /*#__PURE__*/ c(/* @__PURE__ */ v({
	__name: "WatchHistoryPage",
	props: { client: { default: null } },
	setup(c) {
		let v = c, M = le(), N = e(), { imgSrc: we } = t(), P = ee(), { t: F } = n(), Te = re(), Ee = u(), I = oe("phlixConfig", null), L = u(), De = te();
		function R() {
			return v.client ? v.client : new r({ baseUrl: N.value });
		}
		let z = x([]), B = x(!1), V = x(null), H = 0, U = x(!1), W = x(null), G = x(!1), K = /* @__PURE__ */ new Set(), q = null, Oe = ae(() => {
			let e = /* @__PURE__ */ new Map();
			for (let t of z.value) {
				let n = new Date(t.updated_at).toISOString().split("T")[0];
				e.has(n) || e.set(n, []), e.get(n).push(t);
			}
			return Array.from(e.entries()).sort(([e], [t]) => t.localeCompare(e)).map(([e, t]) => ({
				date: e,
				items: t
			}));
		});
		function ke(e) {
			let t = new Date(e), n = /* @__PURE__ */ new Date(), r = new Date(n);
			return r.setDate(r.getDate() - 1), e === n.toISOString().split("T")[0] ? "Today" : e === r.toISOString().split("T")[0] ? "Yesterday" : t.toLocaleDateString(void 0, {
				weekday: "long",
				month: "long",
				day: "numeric"
			});
		}
		async function J(e, t) {
			let n = R(), r = {
				limit: String(j),
				offset: String(e)
			};
			return q === "progress" ? ((await n.get("/api/v1/me/progress", r, t)).items ?? []).filter((e) => e.progress > 0).map((e) => ({
				id: e.id,
				media: e.media,
				progress: e.progress,
				updated_at: e.updated_at
			})) : (await n.get("/api/v1/me/history", r, t)).items ?? [];
		}
		function Y(e) {
			H += j;
			let t = e.filter((e) => !K.has(e.id));
			for (let e of t) K.add(e.id);
			t.length > 0 && (z.value = [...z.value, ...t]), t.length === 0 && (G.value = !0);
		}
		async function X() {
			let e = L.begin();
			B.value = !0, V.value = null, W.value = null, z.value = [], K.clear(), G.value = !1, H = 0, q = null;
			try {
				let t;
				q = "history";
				try {
					t = await J(0, e.signal);
				} catch (n) {
					if (e.stale() || $(n)) return;
					q = "progress", t = await J(0, e.signal);
				}
				if (e.stale()) return;
				Y(t);
			} catch (t) {
				if (e.stale() || $(t)) return;
				V.value = l(t, A, I?.locale);
			} finally {
				e.stale() || (B.value = !1);
			}
		}
		async function Z() {
			if (B.value || U.value || G.value) return;
			let e = L.begin();
			U.value = !0, W.value = null;
			try {
				let t = await J(H, e.signal);
				if (e.stale()) return;
				Y(t);
			} catch (t) {
				if (e.stale() || $(t)) return;
				W.value = l(t, "Couldn’t load more history", I?.locale);
			} finally {
				e.stale() || (U.value = !1);
			}
		}
		function Q(e, t) {
			M?.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		function $(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function Ae(e) {
			let t = Ee.begin();
			try {
				let n = R(), r = await ne(n, N.value, e, Te.resumeMap, t.signal);
				if (t.stale()) return;
				if (!r) {
					P.info(F("library.nothingToPlay"));
					return;
				}
				Q("player", r.id);
			} catch (e) {
				if (t.stale() || $(e)) return;
				P.error(l(e, F("library.unknownError"), I?.locale));
			}
		}
		function je(e) {
			M?.hasRoute("media") ? Q("media", e.id) : P.info(F("common.detailsUnavailable", { name: e.name }));
		}
		function Me(e) {
			return e == null ? "" : F("history.minutesWatched", {
				minutes: e,
				count: e
			});
		}
		function Ne() {
			X();
		}
		return se(() => {
			X();
		}), ce(() => De.epoch, () => {
			z.value = [], X();
		}), (e, t) => (b(), m("div", ue, [t[2] ||= h("div", { class: "history-header" }, [h("h1", { class: "history-title" }, "Watch history")], -1), B.value && z.value.length === 0 ? (b(), f(a, {
			key: 0,
			label: "Loading watch history"
		})) : V.value ? (b(), f(i, {
			key: 1,
			icon: "alert",
			title: A,
			description: V.value && V.value !== A ? V.value : void 0
		}, {
			actions: T(() => [_(o, {
				variant: "solid",
				size: "sm",
				"left-icon": "rewind",
				onClick: Ne
			}, {
				default: T(() => [...t[0] ||= [g("Retry", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["description"])) : !B.value && z.value.length === 0 ? (b(), f(i, {
			key: 2,
			icon: "film",
			title: "No watch history yet",
			description: "Titles you watch will appear here so you can easily pick up where you left off."
		})) : (b(), m("div", de, [(b(!0), m(d, null, S(Oe.value, (e) => (b(), m("section", {
			key: e.date,
			class: "history-group"
		}, [h("h2", fe, C(ke(e.date)), 1), h("div", pe, [(b(!0), m(d, null, S(e.items, (e) => (b(), m("article", {
			key: e.id,
			class: "history-item"
		}, [h("a", {
			href: `/app/media/${e.media.id}`,
			class: "history-item__poster",
			"aria-label": e.media.name
		}, [e.media.poster_url ? (b(), m("img", {
			key: 0,
			src: w(we)(e.media.poster_url),
			alt: e.media.name,
			loading: "lazy",
			decoding: "async"
		}, null, 8, he)) : (b(), m("div", ge, [_(s, { name: w(ie)(e.media.type) }, null, 8, ["name"])])), e.progress > 0 ? (b(), m("div", {
			key: 2,
			class: "history-item__progress",
			role: "progressbar",
			"aria-valuenow": Math.round(e.progress * 100),
			"aria-valuemin": "0",
			"aria-valuemax": "100"
		}, [h("i", { style: y({ width: `${e.progress * 100}%` }) }, null, 4)], 8, _e)) : p("", !0)], 8, me), h("div", ve, [
			h("h3", ye, C(e.media.name), 1),
			h("p", be, [
				e.media.year ? (b(), m(d, { key: 0 }, [g(C(e.media.year), 1)], 64)) : p("", !0),
				e.media.year && e.media.runtime ? (b(), m(d, { key: 1 }, [g(" · ")], 64)) : p("", !0),
				e.media.runtime ? (b(), m(d, { key: 2 }, [g(C(Me(e.media.runtime)), 1)], 64)) : p("", !0)
			]),
			h("div", xe, [h("button", {
				type: "button",
				class: "history-item__btn",
				"aria-label": `Play ${e.media.name}`,
				onClick: E((t) => Ae(e.media), ["prevent"])
			}, [_(s, { name: "play" })], 8, Se), h("button", {
				type: "button",
				class: "history-item__btn",
				"aria-label": `Info for ${e.media.name}`,
				onClick: E((t) => je(e.media), ["prevent"])
			}, [_(s, { name: "info" })], 8, Ce)])
		])]))), 128))])]))), 128)), h("div", D, [U.value ? (b(), f(a, {
			key: 0,
			label: "Loading more"
		})) : G.value ? (b(), m("p", k, "No more history to load.")) : (b(), m(d, { key: 1 }, [W.value ? (b(), m("p", O, C(W.value), 1)) : p("", !0), _(o, {
			variant: "outline",
			size: "sm",
			onClick: Z
		}, {
			default: T(() => [...t[1] ||= [g("Load more", -1)]]),
			_: 1
		})], 64))])]))]));
	}
}), [["__scopeId", "data-v-ff96b584"]]);
export { M as default };

//# sourceMappingURL=WatchHistoryPage-DQSFH8FY.js.map