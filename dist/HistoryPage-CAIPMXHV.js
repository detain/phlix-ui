import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, normalizeStyle as u, onMounted as d, openBlock as f, ref as p, renderList as m, resolveComponent as h, toDisplayString as g, unref as _, withCtx as v } from "vue";
import { t as y } from "./client-atArSQuh.js";
import { t as b } from "./history-7RVQOKPF.js";
import { t as x } from "./useToastStore-C-q9iRWV.js";
import { n as S } from "./useNow-rr-491h2.js";
import { r as C } from "./wireErrors-C8rdHvcP.js";
import { t as ee } from "./Badge-CU4oiu5A.js";
import { t as te } from "./PageHint-CmS4_z9e.js";
import { t as w } from "./helpLinks-CN9XVFOD.js";
import { t as T } from "./Button-CvISsL1K.js";
import { t as E } from "./Skeleton-BYvmo4Wh.js";
import { t as D } from "./EmptyState-C6OX1yXY.js";
import { t as O } from "./Icon-CW9FfPUX.js";
import { c as k } from "./messages-VHSQCpzA.js";
import { t as A } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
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
}, ne = {
	key: 1,
	class: "admin-history__progress"
}, B = ["aria-valuenow"], V = { class: "admin-history__progress-label" }, H = {
	key: 0,
	class: "admin-history__more",
	role: "note"
}, U = "Couldn’t load watch history", W = /*#__PURE__*/ A(/* @__PURE__ */ c({
	__name: "HistoryPage",
	props: { client: {} },
	setup(c) {
		let A = c, W = l("apiBase", ""), G = l("phlixConfig", null), K = t(() => typeof W == "string" ? W : W?.value ?? ""), q = new b(A.client ?? new y({ baseUrl: K.value })), J = x(), Y = S(), X = p([]), Z = p(!0), Q = p(null);
		async function $() {
			Z.value = !0, Q.value = null;
			try {
				X.value = await q.getAllWatchHistory({ limit: 200 });
			} catch (e) {
				Q.value = C(e, U, G?.locale), J.error(Q.value);
			} finally {
				Z.value = !1;
			}
		}
		function re(e) {
			let t = new Date(e), n = Math.floor((Y.value - t.getTime()) / 1e3);
			if (n < 60) return "just now";
			let r = Math.floor(n / 60);
			if (r < 60) return `${k(r, "minute", "minutes")} ago`;
			let i = Math.floor(r / 60);
			if (i < 24) return `${k(i, "hour", "hours")} ago`;
			let a = Math.floor(i / 24);
			if (a < 30) return `${k(a, "day", "days")} ago`;
			let o = Math.floor(a / 30);
			return `${k(o, "month", "months")} ago`;
		}
		let ie = t(() => Array.isArray(X.value) && X.value.length > 0);
		return d($), (t, c) => {
			let l = h("RouterLink");
			return f(), i("section", j, [
				c[2] ||= a("header", { class: "admin-history__head" }, [a("h1", {
					id: "history-heading",
					class: "admin-history__title"
				}, "Watch history")], -1),
				s(te, {
					links: _(w).history.links,
					details: _(w).history.details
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
					title: U,
					description: Q.value && Q.value !== U ? Q.value : void 0,
					role: "alert"
				}, {
					actions: v(() => [s(T, {
						variant: "solid",
						size: "sm",
						"left-icon": "rewind",
						onClick: $
					}, {
						default: v(() => [...c[1] ||= [o("Retry", -1)]]),
						_: 1
					})]),
					_: 1
				}, 8, ["description"])) : ie.value ? (f(), i(e, { key: 3 }, [a("ul", N, [(f(!0), i(e, null, m(X.value, (e) => (f(), i("li", {
					key: e.id,
					class: "admin-history__item"
				}, [a("div", P, [a("span", F, [s(O, { name: "film" })])]), a("div", I, [
					a("div", L, [s(l, {
						to: `/app/media/${e.media_item_id || e.id}`,
						class: "admin-history__item-title"
					}, {
						default: v(() => [o(g(e.media_name), 1)]),
						_: 2
					}, 1032, ["to"]), s(ee, { tone: "neutral" }, {
						default: v(() => [o(g(e.media_type), 1)]),
						_: 2
					}, 1024)]),
					a("p", R, "Watched by " + g(e.display_name || e.username || "—"), 1),
					e.last_watched_at ? (f(), i("p", z, " Watched " + g(re(e.last_watched_at)), 1)) : r("", !0),
					function(e) {
						let t = e.progress_percent;
						return t > 0 && t < 100;
					}(e) ? (f(), i("div", ne, [a("div", {
						class: "admin-history__progress-track",
						role: "progressbar",
						"aria-valuenow": e.progress_percent,
						"aria-valuemin": 0,
						"aria-valuemax": 100
					}, [a("div", {
						class: "admin-history__progress-fill",
						style: u({ width: `${e.progress_percent}%` })
					}, null, 4)], 8, B), a("span", V, g(function(e) {
						return Math.round(e.progress_percent);
					}(e)) + "%", 1)])) : r("", !0)
				])]))), 128))]), X.value.length >= _(200) ? (f(), i("p", H, " Showing " + g(_(k)(X.value.length, "item", "items")) + " (capped at " + g(_(200)) + "). Older items are not shown. ", 1)) : r("", !0)], 64)) : (f(), n(D, {
					key: 2,
					icon: "film",
					title: "No watch history yet",
					description: "Items watched across all users will appear here."
				}))
			]);
		};
	}
}), [["__scopeId", "data-v-8eae3399"]]);
export { W as default };

//# sourceMappingURL=HistoryPage-CAIPMXHV.js.map