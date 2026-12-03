import { n as e } from "./useApiBase-DXTBY90j.js";
import { t } from "./useImageSrc-CSM61b-l.js";
import { n } from "./useMessages-ToYaSjFX.js";
import { t as r } from "./client-CUJH-9ca.js";
import { t as i } from "./EmptyState-Cz57Fqfn.js";
import { t as a } from "./Spinner-Ddx9twB8.js";
import { t as o } from "./Button-Cw7aBDq5.js";
import { d as s, f as c } from "./messages-Ca6dwCDv.js";
import { t as ee } from "./useToastStore-C4gUSEOn.js";
import { r as te } from "./useProfileStore-BiWjffhy.js";
import { r as l } from "./useResolvePlayable-C1Fgbq2a.js";
import { r as ne } from "./wireErrors-CnJPI8tG.js";
import { t as u } from "./usePlaySupersedator-BqN9vMJF.js";
import { a as re } from "./usePlayerStore-D92xJDuV.js";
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
}, _e = ["aria-valuenow"], ve = { class: "history-item__info" }, ye = { class: "history-item__title" }, be = { class: "history-item__meta numeric" }, D = { class: "history-item__actions" }, O = ["aria-label", "onClick"], k = ["aria-label", "onClick"], A = { class: "history-pager" }, j = {
	key: 0,
	class: "history-pager__error"
}, M = {
	key: 2,
	class: "history-pager__done"
}, N = 100, P = /*#__PURE__*/ c(/* @__PURE__ */ v({
	__name: "WatchHistoryPage",
	props: { client: { default: null } },
	setup(c) {
		let v = c, P = le(), F = e(), { imgSrc: xe } = t(), I = ee(), { t: L } = n(), Se = re(), Ce = u(), we = oe("phlixConfig", null), R = u(), Te = te();
		function z() {
			return v.client ? v.client : new r({ baseUrl: F.value });
		}
		let B = x([]), V = x(!1), H = x(null), U = 0, W = x(!1), G = x(null), K = x(!1), q = /* @__PURE__ */ new Set(), J = null, Ee = ae(() => {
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
				limit: String(N),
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
			U += N;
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
				H.value = t instanceof Error ? t.message : "Failed to load watch history";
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
				G.value = t instanceof Error ? t.message : "Failed to load more history";
			} finally {
				e.stale() || (W.value = !1);
			}
		}
		function Q(e, t) {
			P?.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		function $(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function ke(e) {
			let t = Ce.begin();
			try {
				let n = z(), r = await l(n, F.value, e, Se.resumeMap, t.signal);
				if (t.stale()) return;
				if (!r) {
					I.info(L("library.nothingToPlay"));
					return;
				}
				Q("player", r.id);
			} catch (e) {
				if (t.stale() || $(e)) return;
				I.error(ne(e, L("library.unknownError"), we?.locale));
			}
		}
		function Ae(e) {
			P?.hasRoute("media") ? Q("media", e.id) : I.info(L("common.detailsUnavailable", { name: e.name }));
		}
		function je() {
			Z();
		}
		return se(() => {
			Z();
		}), ce(() => Te.epoch, () => {
			B.value = [], Z();
		}), (e, t) => (b(), m("div", ue, [t[2] ||= h("div", { class: "history-header" }, [h("h1", { class: "history-title" }, "Watch history")], -1), V.value && B.value.length === 0 ? (b(), f(a, {
			key: 0,
			label: "Loading watch history"
		})) : H.value ? (b(), f(i, {
			key: 1,
			icon: "alert",
			title: "Couldn’t load watch history",
			description: H.value
		}, {
			actions: T(() => [_(o, {
				variant: "solid",
				size: "sm",
				"left-icon": "rewind",
				onClick: je
			}, {
				default: T(() => [...t[0] ||= [g("Retry", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["description"])) : !V.value && B.value.length === 0 ? (b(), f(i, {
			key: 2,
			icon: "film",
			title: "No watch history yet",
			description: "Titles you watch will appear here so you can easily pick up where you left off."
		})) : (b(), m("div", de, [(b(!0), m(d, null, S(Ee.value, (e) => (b(), m("section", {
			key: e.date,
			class: "history-group"
		}, [h("h2", fe, C(De(e.date)), 1), h("div", pe, [(b(!0), m(d, null, S(e.items, (e) => (b(), m("article", {
			key: e.id,
			class: "history-item"
		}, [h("a", {
			href: `/app/media/${e.media.id}`,
			class: "history-item__poster",
			"aria-label": e.media.name
		}, [e.media.poster_url ? (b(), m("img", {
			key: 0,
			src: w(xe)(e.media.poster_url),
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
				e.media.runtime ? (b(), m(d, { key: 2 }, [g(C(e.media.runtime) + "m", 1)], 64)) : p("", !0)
			]),
			h("div", D, [h("button", {
				type: "button",
				class: "history-item__btn",
				"aria-label": `Play ${e.media.name}`,
				onClick: E((t) => ke(e.media), ["prevent"])
			}, [_(s, { name: "play" })], 8, O), h("button", {
				type: "button",
				class: "history-item__btn",
				"aria-label": `Info for ${e.media.name}`,
				onClick: E((t) => Ae(e.media), ["prevent"])
			}, [_(s, { name: "info" })], 8, k)])
		])]))), 128))])]))), 128)), h("div", A, [W.value ? (b(), f(a, {
			key: 0,
			label: "Loading more"
		})) : K.value ? (b(), m("p", M, "No more history to load.")) : (b(), m(d, { key: 1 }, [G.value ? (b(), m("p", j, C(G.value), 1)) : p("", !0), _(o, {
			variant: "outline",
			size: "sm",
			onClick: Oe
		}, {
			default: T(() => [...t[1] ||= [g("Load more", -1)]]),
			_: 1
		})], 64))])]))]));
	}
}), [["__scopeId", "data-v-9eb7479b"]]);
export { P as default };

//# sourceMappingURL=WatchHistoryPage-BAgHe4sS.js.map