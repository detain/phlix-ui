import { n as e } from "./useApiBase-DXTBY90j.js";
import { t } from "./useImageSrc-CSM61b-l.js";
import { n } from "./useMessages-BPp5BAkV.js";
import { t as r } from "./client-Uq9jxPhg.js";
import { t as i } from "./EmptyState-DjfWh3kt.js";
import { t as a } from "./Spinner-BhbX6gfw.js";
import { t as o } from "./Button-BQPTR6UK.js";
import { n as s, t as c } from "./Icon-55iG1rR7.js";
import { t as ee } from "./useToastStore-C4gUSEOn.js";
import { r as te } from "./useProfileStore-Ca4pivxL.js";
import { r as ne } from "./useResolvePlayable-C1Fgbq2a.js";
import { t as l } from "./usePlaySupersedator-BqN9vMJF.js";
import { a as re } from "./usePlayerStore-02-VMJgj.js";
import { t as ie } from "./mediaTypeIcon-CNNqtg-w.js";
import { Fragment as u, computed as ae, createBlock as d, createCommentVNode as f, createElementBlock as p, createElementVNode as m, createTextVNode as h, createVNode as g, defineComponent as _, normalizeStyle as oe, onMounted as se, openBlock as v, ref as y, renderList as b, toDisplayString as x, unref as S, watch as ce, withCtx as C, withModifiers as w } from "vue";
import { useRouter as le } from "vue-router";
// src/pages/WatchHistoryPage.vue?vue&type=script&setup=true&lang.ts
var T = { class: "history-page" }, E = {
	key: 3,
	class: "history-groups"
}, D = { class: "history-group__date" }, ue = { class: "history-group__items" }, O = ["href", "aria-label"], de = ["src", "alt"], fe = {
	key: 1,
	class: "history-item__fallback"
}, pe = ["aria-valuenow"], me = { class: "history-item__info" }, he = { class: "history-item__title" }, ge = { class: "history-item__meta numeric" }, _e = { class: "history-item__actions" }, ve = ["aria-label", "onClick"], k = ["aria-label", "onClick"], A = { class: "history-pager" }, j = {
	key: 0,
	class: "history-pager__error"
}, M = {
	key: 2,
	class: "history-pager__done"
}, N = 100, P = /*#__PURE__*/ s(/* @__PURE__ */ _({
	__name: "WatchHistoryPage",
	props: { client: { default: null } },
	setup(s) {
		let _ = s, P = le(), F = e(), { imgSrc: ye } = t(), I = ee(), { t: L } = n(), be = re(), xe = l(), R = l(), Se = te();
		function z() {
			return _.client ? _.client : new r({ baseUrl: F.value });
		}
		let B = y([]), V = y(!1), H = y(null), U = 0, W = y(!1), G = y(null), K = y(!1), q = /* @__PURE__ */ new Set(), J = null, Ce = ae(() => {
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
		function we(e) {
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
		async function Te() {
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
		async function Ee(e) {
			let t = xe.begin();
			try {
				let n = z(), r = await ne(n, F.value, e, be.resumeMap, t.signal);
				if (t.stale()) return;
				if (!r) {
					I.info(L("library.nothingToPlay"));
					return;
				}
				Q("player", r.id);
			} catch (e) {
				if (t.stale() || $(e)) return;
				I.info(L("library.nothingToPlay"));
			}
		}
		function De(e) {
			P?.hasRoute("media") ? Q("media", e.id) : I.info(L("common.detailsUnavailable", { name: e.name }));
		}
		function Oe() {
			Z();
		}
		return se(() => {
			Z();
		}), ce(() => Se.epoch, () => {
			B.value = [], Z();
		}), (e, t) => (v(), p("div", T, [t[2] ||= m("div", { class: "history-header" }, [m("h1", { class: "history-title" }, "Watch history")], -1), V.value && B.value.length === 0 ? (v(), d(a, {
			key: 0,
			label: "Loading watch history"
		})) : H.value ? (v(), d(i, {
			key: 1,
			icon: "alert",
			title: "Couldn’t load watch history",
			description: H.value
		}, {
			actions: C(() => [g(o, {
				variant: "solid",
				size: "sm",
				"left-icon": "rewind",
				onClick: Oe
			}, {
				default: C(() => [...t[0] ||= [h("Retry", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["description"])) : !V.value && B.value.length === 0 ? (v(), d(i, {
			key: 2,
			icon: "film",
			title: "No watch history yet",
			description: "Titles you watch will appear here so you can easily pick up where you left off."
		})) : (v(), p("div", E, [(v(!0), p(u, null, b(Ce.value, (e) => (v(), p("section", {
			key: e.date,
			class: "history-group"
		}, [m("h2", D, x(we(e.date)), 1), m("div", ue, [(v(!0), p(u, null, b(e.items, (e) => (v(), p("article", {
			key: e.id,
			class: "history-item"
		}, [m("a", {
			href: `/app/media/${e.media.id}`,
			class: "history-item__poster",
			"aria-label": e.media.name
		}, [e.media.poster_url ? (v(), p("img", {
			key: 0,
			src: S(ye)(e.media.poster_url),
			alt: e.media.name,
			loading: "lazy",
			decoding: "async"
		}, null, 8, de)) : (v(), p("div", fe, [g(c, { name: S(ie)(e.media.type) }, null, 8, ["name"])])), e.progress > 0 ? (v(), p("div", {
			key: 2,
			class: "history-item__progress",
			role: "progressbar",
			"aria-valuenow": Math.round(e.progress * 100),
			"aria-valuemin": "0",
			"aria-valuemax": "100"
		}, [m("i", { style: oe({ width: `${e.progress * 100}%` }) }, null, 4)], 8, pe)) : f("", !0)], 8, O), m("div", me, [
			m("h3", he, x(e.media.name), 1),
			m("p", ge, [
				e.media.year ? (v(), p(u, { key: 0 }, [h(x(e.media.year), 1)], 64)) : f("", !0),
				e.media.year && e.media.runtime ? (v(), p(u, { key: 1 }, [h(" · ")], 64)) : f("", !0),
				e.media.runtime ? (v(), p(u, { key: 2 }, [h(x(e.media.runtime) + "m", 1)], 64)) : f("", !0)
			]),
			m("div", _e, [m("button", {
				type: "button",
				class: "history-item__btn",
				"aria-label": `Play ${e.media.name}`,
				onClick: w((t) => Ee(e.media), ["prevent"])
			}, [g(c, { name: "play" })], 8, ve), m("button", {
				type: "button",
				class: "history-item__btn",
				"aria-label": `Info for ${e.media.name}`,
				onClick: w((t) => De(e.media), ["prevent"])
			}, [g(c, { name: "info" })], 8, k)])
		])]))), 128))])]))), 128)), m("div", A, [W.value ? (v(), d(a, {
			key: 0,
			label: "Loading more"
		})) : K.value ? (v(), p("p", M, "No more history to load.")) : (v(), p(u, { key: 1 }, [G.value ? (v(), p("p", j, x(G.value), 1)) : f("", !0), g(o, {
			variant: "outline",
			size: "sm",
			onClick: Te
		}, {
			default: C(() => [...t[1] ||= [h("Load more", -1)]]),
			_: 1
		})], 64))])]))]));
	}
}), [["__scopeId", "data-v-3f5c133c"]]);
export { P as default };

//# sourceMappingURL=WatchHistoryPage-D8eRGSHu.js.map