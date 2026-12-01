import { n as e } from "./useApiBase-DXTBY90j.js";
import { t } from "./useImageSrc-CSM61b-l.js";
import { n } from "./useMessages-BPp5BAkV.js";
import { t as r } from "./client-Uq9jxPhg.js";
import { t as i } from "./EmptyState-DjfWh3kt.js";
import { t as a } from "./Spinner-BhbX6gfw.js";
import { t as ee } from "./Button-BQPTR6UK.js";
import { n as o, t as s } from "./Icon-55iG1rR7.js";
import { t as c } from "./useToastStore-C4gUSEOn.js";
import { r as te } from "./useProfileStore-Ca4pivxL.js";
import { r as ne } from "./useResolvePlayable-C1Fgbq2a.js";
import { t as re } from "./usePlaySupersedator-BqN9vMJF.js";
import { a as ie } from "./usePlayerStore-02-VMJgj.js";
import { t as ae } from "./mediaTypeIcon-CNNqtg-w.js";
import { Fragment as l, computed as oe, createBlock as u, createCommentVNode as d, createElementBlock as f, createElementVNode as p, createTextVNode as m, createVNode as h, defineComponent as g, normalizeStyle as _, onMounted as v, openBlock as y, ref as b, renderList as x, toDisplayString as S, unref as C, watch as w, withCtx as T, withModifiers as E } from "vue";
import { useRouter as D } from "vue-router";
// src/pages/WatchHistoryPage.vue?vue&type=script&setup=true&lang.ts
var O = { class: "history-page" }, k = {
	key: 3,
	class: "history-groups"
}, A = { class: "history-group__date" }, j = { class: "history-group__items" }, M = ["href", "aria-label"], N = ["src", "alt"], P = {
	key: 1,
	class: "history-item__fallback"
}, F = ["aria-valuenow"], I = { class: "history-item__info" }, L = { class: "history-item__title" }, R = { class: "history-item__meta numeric" }, z = { class: "history-item__actions" }, B = ["aria-label", "onClick"], V = ["aria-label", "onClick"], H = /*#__PURE__*/ o(/* @__PURE__ */ g({
	__name: "WatchHistoryPage",
	props: { client: { default: null } },
	setup(o) {
		let g = o, H = D(), U = e(), { imgSrc: W } = t(), G = c(), { t: K } = n(), q = ie(), se = re(), ce = te();
		function J() {
			return g.client ? g.client : new r({ baseUrl: U.value });
		}
		let Y = b([]), X = b(!1), Z = b(null), le = oe(() => {
			let e = /* @__PURE__ */ new Map();
			for (let t of Y.value) {
				let n = new Date(t.updated_at).toISOString().split("T")[0];
				e.has(n) || e.set(n, []), e.get(n).push(t);
			}
			return Array.from(e.entries()).sort(([e], [t]) => t.localeCompare(e)).map(([e, t]) => ({
				date: e,
				items: t
			}));
		});
		function ue(e) {
			let t = new Date(e), n = /* @__PURE__ */ new Date(), r = new Date(n);
			return r.setDate(r.getDate() - 1), e === n.toISOString().split("T")[0] ? "Today" : e === r.toISOString().split("T")[0] ? "Yesterday" : t.toLocaleDateString(void 0, {
				weekday: "long",
				month: "long",
				day: "numeric"
			});
		}
		async function Q() {
			X.value = !0, Z.value = null;
			try {
				let e = J();
				try {
					let t = await e.get("/api/v1/me/history");
					Y.value = t.items ?? [];
					return;
				} catch {}
				let t = await e.get("/api/v1/me/progress");
				Y.value = (t.items ?? []).filter((e) => e.progress > 0).map((e) => ({
					id: e.id,
					media: e.media,
					progress: e.progress,
					updated_at: e.updated_at
				}));
			} catch (e) {
				Z.value = e instanceof Error ? e.message : "Failed to load watch history";
			} finally {
				X.value = !1;
			}
		}
		function $(e, t) {
			H?.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		function de(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function fe(e) {
			let t = se.begin();
			try {
				let n = J(), r = await ne(n, U.value, e, q.resumeMap, t.signal);
				if (t.stale()) return;
				if (!r) {
					G.info(K("library.nothingToPlay"));
					return;
				}
				$("player", r.id);
			} catch (e) {
				if (t.stale() || de(e)) return;
				G.info(K("library.nothingToPlay"));
			}
		}
		function pe(e) {
			H?.hasRoute("media") ? $("media", e.id) : G.info(K("common.detailsUnavailable", { name: e.name }));
		}
		function me() {
			Q();
		}
		return v(() => {
			Q();
		}), w(() => ce.epoch, () => {
			Y.value = [], Q();
		}), (e, t) => (y(), f("div", O, [t[1] ||= p("div", { class: "history-header" }, [p("h1", { class: "history-title" }, "Watch history")], -1), X.value && Y.value.length === 0 ? (y(), u(a, {
			key: 0,
			label: "Loading watch history"
		})) : Z.value ? (y(), u(i, {
			key: 1,
			icon: "alert",
			title: "Couldn’t load watch history",
			description: Z.value
		}, {
			actions: T(() => [h(ee, {
				variant: "solid",
				size: "sm",
				"left-icon": "rewind",
				onClick: me
			}, {
				default: T(() => [...t[0] ||= [m("Retry", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["description"])) : !X.value && Y.value.length === 0 ? (y(), u(i, {
			key: 2,
			icon: "film",
			title: "No watch history yet",
			description: "Titles you watch will appear here so you can easily pick up where you left off."
		})) : (y(), f("div", k, [(y(!0), f(l, null, x(le.value, (e) => (y(), f("section", {
			key: e.date,
			class: "history-group"
		}, [p("h2", A, S(ue(e.date)), 1), p("div", j, [(y(!0), f(l, null, x(e.items, (e) => (y(), f("article", {
			key: e.id,
			class: "history-item"
		}, [p("a", {
			href: `/app/media/${e.media.id}`,
			class: "history-item__poster",
			"aria-label": e.media.name
		}, [e.media.poster_url ? (y(), f("img", {
			key: 0,
			src: C(W)(e.media.poster_url),
			alt: e.media.name,
			loading: "lazy",
			decoding: "async"
		}, null, 8, N)) : (y(), f("div", P, [h(s, { name: C(ae)(e.media.type) }, null, 8, ["name"])])), e.progress > 0 ? (y(), f("div", {
			key: 2,
			class: "history-item__progress",
			role: "progressbar",
			"aria-valuenow": Math.round(e.progress * 100),
			"aria-valuemin": "0",
			"aria-valuemax": "100"
		}, [p("i", { style: _({ width: `${e.progress * 100}%` }) }, null, 4)], 8, F)) : d("", !0)], 8, M), p("div", I, [
			p("h3", L, S(e.media.name), 1),
			p("p", R, [
				e.media.year ? (y(), f(l, { key: 0 }, [m(S(e.media.year), 1)], 64)) : d("", !0),
				e.media.year && e.media.runtime ? (y(), f(l, { key: 1 }, [m(" · ")], 64)) : d("", !0),
				e.media.runtime ? (y(), f(l, { key: 2 }, [m(S(e.media.runtime) + "m", 1)], 64)) : d("", !0)
			]),
			p("div", z, [p("button", {
				type: "button",
				class: "history-item__btn",
				"aria-label": `Play ${e.media.name}`,
				onClick: E((t) => fe(e.media), ["prevent"])
			}, [h(s, { name: "play" })], 8, B), p("button", {
				type: "button",
				class: "history-item__btn",
				"aria-label": `Info for ${e.media.name}`,
				onClick: E((t) => pe(e.media), ["prevent"])
			}, [h(s, { name: "info" })], 8, V)])
		])]))), 128))])]))), 128))]))]));
	}
}), [["__scopeId", "data-v-1fa93d4b"]]);
export { H as default };

//# sourceMappingURL=WatchHistoryPage-BP3gw9qv.js.map