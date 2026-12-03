import { n as e } from "./useApiBase-DXTBY90j.js";
import { t } from "./useImageSrc-CSM61b-l.js";
import { n } from "./useMessages-ToYaSjFX.js";
import { t as r } from "./client-BnjOmKxh.js";
import { t as i } from "./EmptyState-Cz57Fqfn.js";
import { t as a } from "./Spinner-Ddx9twB8.js";
import { t as o } from "./Button-Cw7aBDq5.js";
import { d as s, f as c } from "./messages-Ca6dwCDv.js";
import { t as ee } from "./useToastStore-C4gUSEOn.js";
import { r as te } from "./useProfileStore-COYl5r1o.js";
import { r as ne } from "./useResolvePlayable-C1Fgbq2a.js";
import { t as l } from "./usePlaySupersedator-BqN9vMJF.js";
import { a as u } from "./usePlayerStore-CoU7akih.js";
import { t as re } from "./mediaTypeIcon-CNNqtg-w.js";
import { Fragment as d, computed as ie, createBlock as f, createCommentVNode as p, createElementBlock as m, createElementVNode as h, createTextVNode as g, createVNode as _, defineComponent as v, normalizeStyle as ae, onMounted as y, openBlock as b, ref as x, renderList as S, toDisplayString as C, unref as w, watch as T, withCtx as E, withModifiers as D } from "vue";
import { useRouter as oe } from "vue-router";
// src/pages/WatchHistoryPage.vue?vue&type=script&setup=true&lang.ts
var se = { class: "history-page" }, ce = {
	key: 3,
	class: "history-groups"
}, le = { class: "history-group__date" }, ue = { class: "history-group__items" }, de = ["href", "aria-label"], fe = ["src", "alt"], pe = {
	key: 1,
	class: "history-item__fallback"
}, me = ["aria-valuenow"], he = { class: "history-item__info" }, ge = { class: "history-item__title" }, _e = { class: "history-item__meta numeric" }, ve = { class: "history-item__actions" }, ye = ["aria-label", "onClick"], O = ["aria-label", "onClick"], k = { class: "history-pager" }, A = {
	key: 0,
	class: "history-pager__error"
}, j = {
	key: 2,
	class: "history-pager__done"
}, M = 100, N = /*#__PURE__*/ c(/* @__PURE__ */ v({
	__name: "WatchHistoryPage",
	props: { client: { default: null } },
	setup(c) {
		let v = c, N = oe(), P = e(), { imgSrc: be } = t(), F = ee(), { t: I } = n(), xe = u(), Se = l(), L = l(), Ce = te();
		function R() {
			return v.client ? v.client : new r({ baseUrl: P.value });
		}
		let z = x([]), B = x(!1), V = x(null), H = 0, U = x(!1), W = x(null), G = x(!1), K = /* @__PURE__ */ new Set(), q = null, J = ie(() => {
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
		function we(e) {
			let t = new Date(e), n = /* @__PURE__ */ new Date(), r = new Date(n);
			return r.setDate(r.getDate() - 1), e === n.toISOString().split("T")[0] ? "Today" : e === r.toISOString().split("T")[0] ? "Yesterday" : t.toLocaleDateString(void 0, {
				weekday: "long",
				month: "long",
				day: "numeric"
			});
		}
		async function Y(e, t) {
			let n = R(), r = {
				limit: String(M),
				offset: String(e)
			};
			return q === "progress" ? ((await n.get("/api/v1/me/progress", r, t)).items ?? []).filter((e) => e.progress > 0).map((e) => ({
				id: e.id,
				media: e.media,
				progress: e.progress,
				updated_at: e.updated_at
			})) : (await n.get("/api/v1/me/history", r, t)).items ?? [];
		}
		function X(e) {
			H += M;
			let t = e.filter((e) => !K.has(e.id));
			for (let e of t) K.add(e.id);
			t.length > 0 && (z.value = [...z.value, ...t]), t.length === 0 && (G.value = !0);
		}
		async function Z() {
			let e = L.begin();
			B.value = !0, V.value = null, W.value = null, z.value = [], K.clear(), G.value = !1, H = 0, q = null;
			try {
				let t;
				q = "history";
				try {
					t = await Y(0, e.signal);
				} catch (n) {
					if (e.stale() || $(n)) return;
					q = "progress", t = await Y(0, e.signal);
				}
				if (e.stale()) return;
				X(t);
			} catch (t) {
				if (e.stale() || $(t)) return;
				V.value = t instanceof Error ? t.message : "Failed to load watch history";
			} finally {
				e.stale() || (B.value = !1);
			}
		}
		async function Te() {
			if (B.value || U.value || G.value) return;
			let e = L.begin();
			U.value = !0, W.value = null;
			try {
				let t = await Y(H, e.signal);
				if (e.stale()) return;
				X(t);
			} catch (t) {
				if (e.stale() || $(t)) return;
				W.value = t instanceof Error ? t.message : "Failed to load more history";
			} finally {
				e.stale() || (U.value = !1);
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
		async function Ee(e) {
			let t = Se.begin();
			try {
				let n = R(), r = await ne(n, P.value, e, xe.resumeMap, t.signal);
				if (t.stale()) return;
				if (!r) {
					F.info(I("library.nothingToPlay"));
					return;
				}
				Q("player", r.id);
			} catch (e) {
				if (t.stale() || $(e)) return;
				F.info(I("library.nothingToPlay"));
			}
		}
		function De(e) {
			N?.hasRoute("media") ? Q("media", e.id) : F.info(I("common.detailsUnavailable", { name: e.name }));
		}
		function Oe() {
			Z();
		}
		return y(() => {
			Z();
		}), T(() => Ce.epoch, () => {
			z.value = [], Z();
		}), (e, t) => (b(), m("div", se, [t[2] ||= h("div", { class: "history-header" }, [h("h1", { class: "history-title" }, "Watch history")], -1), B.value && z.value.length === 0 ? (b(), f(a, {
			key: 0,
			label: "Loading watch history"
		})) : V.value ? (b(), f(i, {
			key: 1,
			icon: "alert",
			title: "Couldn’t load watch history",
			description: V.value
		}, {
			actions: E(() => [_(o, {
				variant: "solid",
				size: "sm",
				"left-icon": "rewind",
				onClick: Oe
			}, {
				default: E(() => [...t[0] ||= [g("Retry", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["description"])) : !B.value && z.value.length === 0 ? (b(), f(i, {
			key: 2,
			icon: "film",
			title: "No watch history yet",
			description: "Titles you watch will appear here so you can easily pick up where you left off."
		})) : (b(), m("div", ce, [(b(!0), m(d, null, S(J.value, (e) => (b(), m("section", {
			key: e.date,
			class: "history-group"
		}, [h("h2", le, C(we(e.date)), 1), h("div", ue, [(b(!0), m(d, null, S(e.items, (e) => (b(), m("article", {
			key: e.id,
			class: "history-item"
		}, [h("a", {
			href: `/app/media/${e.media.id}`,
			class: "history-item__poster",
			"aria-label": e.media.name
		}, [e.media.poster_url ? (b(), m("img", {
			key: 0,
			src: w(be)(e.media.poster_url),
			alt: e.media.name,
			loading: "lazy",
			decoding: "async"
		}, null, 8, fe)) : (b(), m("div", pe, [_(s, { name: w(re)(e.media.type) }, null, 8, ["name"])])), e.progress > 0 ? (b(), m("div", {
			key: 2,
			class: "history-item__progress",
			role: "progressbar",
			"aria-valuenow": Math.round(e.progress * 100),
			"aria-valuemin": "0",
			"aria-valuemax": "100"
		}, [h("i", { style: ae({ width: `${e.progress * 100}%` }) }, null, 4)], 8, me)) : p("", !0)], 8, de), h("div", he, [
			h("h3", ge, C(e.media.name), 1),
			h("p", _e, [
				e.media.year ? (b(), m(d, { key: 0 }, [g(C(e.media.year), 1)], 64)) : p("", !0),
				e.media.year && e.media.runtime ? (b(), m(d, { key: 1 }, [g(" · ")], 64)) : p("", !0),
				e.media.runtime ? (b(), m(d, { key: 2 }, [g(C(e.media.runtime) + "m", 1)], 64)) : p("", !0)
			]),
			h("div", ve, [h("button", {
				type: "button",
				class: "history-item__btn",
				"aria-label": `Play ${e.media.name}`,
				onClick: D((t) => Ee(e.media), ["prevent"])
			}, [_(s, { name: "play" })], 8, ye), h("button", {
				type: "button",
				class: "history-item__btn",
				"aria-label": `Info for ${e.media.name}`,
				onClick: D((t) => De(e.media), ["prevent"])
			}, [_(s, { name: "info" })], 8, O)])
		])]))), 128))])]))), 128)), h("div", k, [U.value ? (b(), f(a, {
			key: 0,
			label: "Loading more"
		})) : G.value ? (b(), m("p", j, "No more history to load.")) : (b(), m(d, { key: 1 }, [W.value ? (b(), m("p", A, C(W.value), 1)) : p("", !0), _(o, {
			variant: "outline",
			size: "sm",
			onClick: Te
		}, {
			default: E(() => [...t[1] ||= [g("Load more", -1)]]),
			_: 1
		})], 64))])]))]));
	}
}), [["__scopeId", "data-v-3f5c133c"]]);
export { N as default };

//# sourceMappingURL=WatchHistoryPage-8Owe9nV9.js.map