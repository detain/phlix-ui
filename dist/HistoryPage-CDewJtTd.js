import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, normalizeStyle as u, onMounted as d, openBlock as f, ref as p, renderList as m, resolveComponent as h, toDisplayString as g, unref as _, withCtx as v } from "vue";
import { t as y } from "./client-B6JBH9Bq.js";
import { t as b } from "./history-DVT1b-U4.js";
import { t as x } from "./useToastStore-C-q9iRWV.js";
import { r as S } from "./wireErrors-DnB4vTAI.js";
import { t as C } from "./Badge-EFGTgCXr.js";
import { t as w } from "./PageHint-BACy9HjS.js";
import { t as T } from "./helpLinks-CN9XVFOD.js";
import { t as ee } from "./Button-NsYddPs-.js";
import { t as E } from "./Skeleton-iPg0HIoW.js";
import { t as D } from "./EmptyState-Cd1jDiuj.js";
import { c as O, d as k, f as A } from "./messages-BRovIb0Y.js";
// src/pages/admin/HistoryPage.vue?vue&type=script&setup=true&lang.ts
var j = {
	class: "admin-history",
	"aria-labelledby": "history-heading"
}, M = {
	key: 0,
	class: "admin-history__skel"
}, N = {
	class: "admin-history__list",
	"aria-label": "Watch history"
}, P = { class: "admin-history__thumb" }, F = {
	class: "admin-history__placeholder",
	"aria-hidden": "true"
}, I = { class: "admin-history__info" }, L = { class: "admin-history__title-row" }, R = { class: "admin-history__user" }, z = {
	key: 0,
	class: "admin-history__time"
}, B = {
	key: 1,
	class: "admin-history__progress"
}, V = ["aria-valuenow"], H = { class: "admin-history__progress-label" }, U = {
	key: 0,
	class: "admin-history__more",
	role: "note"
}, W = "Couldn’t load watch history", G = /*#__PURE__*/ A(/* @__PURE__ */ c({
	__name: "HistoryPage",
	props: { client: {} },
	setup(c) {
		let A = c, G = l("apiBase", ""), K = l("phlixConfig", null), q = t(() => typeof G == "string" ? G : G?.value ?? ""), J = new b(A.client ?? new y({ baseUrl: q.value })), Y = x(), X = p([]), Z = p(!0), Q = p(null);
		async function $() {
			Z.value = !0, Q.value = null;
			try {
				X.value = await J.getAllWatchHistory();
			} catch (e) {
				Q.value = S(e, W, K?.locale), Y.error(Q.value);
			} finally {
				Z.value = !1;
			}
		}
		function te(e) {
			let t = new Date(e), n = Math.floor(((/* @__PURE__ */ new Date()).getTime() - t.getTime()) / 1e3);
			if (n < 60) return "just now";
			let r = Math.floor(n / 60);
			if (r < 60) return `${O(r, "minute", "minutes")} ago`;
			let i = Math.floor(r / 60);
			if (i < 24) return `${O(i, "hour", "hours")} ago`;
			let a = Math.floor(i / 24);
			if (a < 30) return `${O(a, "day", "days")} ago`;
			let o = Math.floor(a / 30);
			return `${O(o, "month", "months")} ago`;
		}
		let ne = t(() => Array.isArray(X.value) && X.value.length > 0);
		return d($), (t, c) => {
			let l = h("RouterLink");
			return f(), i("section", j, [
				c[2] ||= a("header", { class: "admin-history__head" }, [a("h1", {
					id: "history-heading",
					class: "admin-history__title"
				}, "Watch history")], -1),
				s(w, {
					links: _(T).history.links,
					details: _(T).history.details
				}, {
					default: v(() => [...c[0] ||= [o(" A read-only view of what everyone on the server has watched — who watched each title and when, with how far each entry was played. Click a title to open it. ", -1)]]),
					_: 1
				}, 8, ["links", "details"]),
				Z.value ? (f(), i("div", M, [s(E, {
					variant: "text",
					lines: 6
				})])) : Q.value ? (f(), n(D, {
					key: 1,
					icon: "alert",
					title: W,
					description: Q.value && Q.value !== W ? Q.value : void 0,
					role: "alert"
				}, {
					actions: v(() => [s(ee, {
						variant: "solid",
						size: "sm",
						"left-icon": "rewind",
						onClick: $
					}, {
						default: v(() => [...c[1] ||= [o("Retry", -1)]]),
						_: 1
					})]),
					_: 1
				}, 8, ["description"])) : ne.value ? (f(), i(e, { key: 3 }, [a("ul", N, [(f(!0), i(e, null, m(X.value, (e) => (f(), i("li", {
					key: e.id,
					class: "admin-history__item"
				}, [a("div", P, [a("span", F, [s(k, { name: "film" })])]), a("div", I, [
					a("div", L, [s(l, {
						to: `/app/media/${e.media_item_id || e.id}`,
						class: "admin-history__item-title"
					}, {
						default: v(() => [o(g(e.media_name), 1)]),
						_: 2
					}, 1032, ["to"]), s(C, { tone: "neutral" }, {
						default: v(() => [o(g(e.media_type), 1)]),
						_: 2
					}, 1024)]),
					a("p", R, "Watched by " + g(e.display_name || e.username || "—"), 1),
					e.last_watched_at ? (f(), i("p", z, " Watched " + g(te(e.last_watched_at)), 1)) : r("", !0),
					function(e) {
						let t = e.progress_percent;
						return t > 0 && t < 100;
					}(e) ? (f(), i("div", B, [a("div", {
						class: "admin-history__progress-track",
						role: "progressbar",
						"aria-valuenow": e.progress_percent,
						"aria-valuemin": 0,
						"aria-valuemax": 100
					}, [a("div", {
						class: "admin-history__progress-fill",
						style: u({ width: `${e.progress_percent}%` })
					}, null, 4)], 8, V), a("span", H, g(function(e) {
						return Math.round(e.progress_percent);
					}(e)) + "%", 1)])) : r("", !0)
				])]))), 128))]), X.value.length >= 50 ? (f(), i("p", U, " Showing " + g(X.value.length) + " items (capped at 200). Older items are not shown. ", 1)) : r("", !0)], 64)) : (f(), n(D, {
					key: 2,
					icon: "film",
					title: "No watch history yet",
					description: "Items watched across all users will appear here."
				}))
			]);
		};
	}
}), [["__scopeId", "data-v-558a200d"]]);
export { G as default };

//# sourceMappingURL=HistoryPage-CDewJtTd.js.map