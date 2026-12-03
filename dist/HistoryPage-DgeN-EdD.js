import { t as e } from "./client-WlRfSKmL.js";
import { t } from "./history-CVQNkdKE.js";
import { t as n } from "./useToastStore-C4gUSEOn.js";
import { r } from "./wireErrors-IWJvig7q.js";
import { t as i } from "./Badge-Ig175Oq8.js";
import { t as a } from "./PageHint-C5JRxIfZ.js";
import { t as o } from "./helpLinks-3xhEuW25.js";
import { t as s } from "./Button-BL2R8l_1.js";
import { t as c } from "./Skeleton-DZ88oZf2.js";
import { t as l } from "./EmptyState-Bb6NljWZ.js";
import { c as u, d, f } from "./messages-DJWXoUr6.js";
import { Fragment as p, computed as m, createBlock as h, createCommentVNode as g, createElementBlock as _, createElementVNode as v, createTextVNode as y, createVNode as b, defineComponent as x, inject as S, normalizeStyle as C, onMounted as w, openBlock as T, ref as E, renderList as D, resolveComponent as O, toDisplayString as k, unref as A, withCtx as j } from "vue";
// src/pages/admin/HistoryPage.vue?vue&type=script&setup=true&lang.ts
var M = {
	class: "admin-history",
	"aria-labelledby": "history-heading"
}, N = {
	key: 0,
	class: "admin-history__skel"
}, P = {
	class: "admin-history__list",
	"aria-label": "Watch history"
}, F = { class: "admin-history__thumb" }, I = {
	class: "admin-history__placeholder",
	"aria-hidden": "true"
}, L = { class: "admin-history__info" }, R = { class: "admin-history__title-row" }, z = { class: "admin-history__user" }, B = {
	key: 0,
	class: "admin-history__time"
}, V = {
	key: 1,
	class: "admin-history__progress"
}, H = ["aria-valuenow"], U = { class: "admin-history__progress-label" }, W = {
	key: 0,
	class: "admin-history__more",
	role: "note"
}, G = /*#__PURE__*/ f(/* @__PURE__ */ x({
	__name: "HistoryPage",
	props: { client: {} },
	setup(f) {
		let x = f, G = S("apiBase", ""), K = S("phlixConfig", null), q = m(() => typeof G == "string" ? G : G?.value ?? ""), J = new t(x.client ?? new e({ baseUrl: q.value })), Y = n(), X = E([]), Z = E(!0), Q = E(null);
		async function $() {
			Z.value = !0, Q.value = null;
			try {
				X.value = await J.getAllWatchHistory();
			} catch (e) {
				Q.value = r(e, "Failed to load watch history.", K?.locale), Y.error(Q.value);
			} finally {
				Z.value = !1;
			}
		}
		function ee(e) {
			let t = new Date(e), n = Math.floor(((/* @__PURE__ */ new Date()).getTime() - t.getTime()) / 1e3);
			if (n < 60) return "just now";
			let r = Math.floor(n / 60);
			if (r < 60) return `${u(r, "minute", "minutes")} ago`;
			let i = Math.floor(r / 60);
			if (i < 24) return `${u(i, "hour", "hours")} ago`;
			let a = Math.floor(i / 24);
			if (a < 30) return `${u(a, "day", "days")} ago`;
			let o = Math.floor(a / 30);
			return `${u(o, "month", "months")} ago`;
		}
		function te(e) {
			return `/app/media/${e.media_item_id || e.id}`;
		}
		function ne(e) {
			return e.display_name || e.username || "—";
		}
		function re(e) {
			let t = e.progress_percent;
			return t > 0 && t < 100;
		}
		function ie(e) {
			return Math.round(e.progress_percent);
		}
		let ae = m(() => Array.isArray(X.value) && X.value.length > 0);
		return w($), (e, t) => {
			let n = O("RouterLink");
			return T(), _("section", M, [
				t[2] ||= v("header", { class: "admin-history__head" }, [v("h1", {
					id: "history-heading",
					class: "admin-history__title"
				}, "Watch history")], -1),
				b(a, {
					links: A(o).history.links,
					details: A(o).history.details
				}, {
					default: j(() => [...t[0] ||= [y(" A read-only view of what everyone on the server has watched — who watched each title and when, with how far each entry was played. Click a title to open it. ", -1)]]),
					_: 1
				}, 8, ["links", "details"]),
				Z.value ? (T(), _("div", N, [b(c, {
					variant: "text",
					lines: 6
				})])) : Q.value ? (T(), h(l, {
					key: 1,
					icon: "alert",
					title: "Couldn’t load watch history",
					description: Q.value
				}, {
					actions: j(() => [b(s, {
						variant: "solid",
						size: "sm",
						"left-icon": "rewind",
						onClick: $
					}, {
						default: j(() => [...t[1] ||= [y("Retry", -1)]]),
						_: 1
					})]),
					_: 1
				}, 8, ["description"])) : ae.value ? (T(), _(p, { key: 3 }, [v("ul", P, [(T(!0), _(p, null, D(X.value, (e) => (T(), _("li", {
					key: e.id,
					class: "admin-history__item"
				}, [v("div", F, [v("span", I, [b(d, { name: "film" })])]), v("div", L, [
					v("div", R, [b(n, {
						to: te(e),
						class: "admin-history__item-title"
					}, {
						default: j(() => [y(k(e.media_name), 1)]),
						_: 2
					}, 1032, ["to"]), b(i, { tone: "neutral" }, {
						default: j(() => [y(k(e.media_type), 1)]),
						_: 2
					}, 1024)]),
					v("p", z, "Watched by " + k(ne(e)), 1),
					e.last_watched_at ? (T(), _("p", B, " Watched " + k(ee(e.last_watched_at)), 1)) : g("", !0),
					re(e) ? (T(), _("div", V, [v("div", {
						class: "admin-history__progress-track",
						role: "progressbar",
						"aria-valuenow": e.progress_percent,
						"aria-valuemin": 0,
						"aria-valuemax": 100
					}, [v("div", {
						class: "admin-history__progress-fill",
						style: C({ width: `${e.progress_percent}%` })
					}, null, 4)], 8, H), v("span", U, k(ie(e)) + "%", 1)])) : g("", !0)
				])]))), 128))]), X.value.length >= 50 ? (T(), _("p", W, " Showing " + k(X.value.length) + " items (capped at 200). Older items are not shown. ", 1)) : g("", !0)], 64)) : (T(), h(l, {
					key: 2,
					icon: "film",
					title: "No watch history yet",
					description: "Items watched across all users will appear here."
				}))
			]);
		};
	}
}), [["__scopeId", "data-v-46a079a7"]]);
export { G as default };

//# sourceMappingURL=HistoryPage-DgeN-EdD.js.map