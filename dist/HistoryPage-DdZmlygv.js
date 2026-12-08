import { t as e } from "./client-CK5-Gw7N.js";
import { t } from "./history-BH9nEjD1.js";
import { t as n } from "./useToastStore-C4gUSEOn.js";
import { r } from "./wireErrors-DheLYjp4.js";
import { t as i } from "./Badge-WI8cqfTf.js";
import { t as a } from "./PageHint-DW6JDPyw.js";
import { t as o } from "./helpLinks-BiOTyPos.js";
import { t as s } from "./Button-vXcAhJq4.js";
import { t as c } from "./Skeleton-hadcC6aV.js";
import { t as l } from "./EmptyState-BkTKUlNZ.js";
import { c as u, d, f } from "./messages-CJrHtZON.js";
import { Fragment as p, computed as m, createBlock as h, createCommentVNode as g, createElementBlock as _, createElementVNode as v, createTextVNode as y, createVNode as b, defineComponent as x, inject as S, normalizeStyle as C, onMounted as ee, openBlock as w, ref as T, renderList as E, resolveComponent as D, toDisplayString as O, unref as k, withCtx as A } from "vue";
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
}, W = "Couldn’t load watch history", G = /*#__PURE__*/ f(/* @__PURE__ */ x({
	__name: "HistoryPage",
	props: { client: {} },
	setup(f) {
		let x = f, G = S("apiBase", ""), K = S("phlixConfig", null), q = m(() => typeof G == "string" ? G : G?.value ?? ""), J = new t(x.client ?? new e({ baseUrl: q.value })), Y = n(), X = T([]), Z = T(!0), Q = T(null);
		async function $() {
			Z.value = !0, Q.value = null;
			try {
				X.value = await J.getAllWatchHistory();
			} catch (e) {
				Q.value = r(e, W, K?.locale), Y.error(Q.value);
			} finally {
				Z.value = !1;
			}
		}
		function te(e) {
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
		function ne(e) {
			return `/app/media/${e.media_item_id || e.id}`;
		}
		function re(e) {
			return e.display_name || e.username || "—";
		}
		function ie(e) {
			let t = e.progress_percent;
			return t > 0 && t < 100;
		}
		function ae(e) {
			return Math.round(e.progress_percent);
		}
		let oe = m(() => Array.isArray(X.value) && X.value.length > 0);
		return ee($), (e, t) => {
			let n = D("RouterLink");
			return w(), _("section", j, [
				t[2] ||= v("header", { class: "admin-history__head" }, [v("h1", {
					id: "history-heading",
					class: "admin-history__title"
				}, "Watch history")], -1),
				b(a, {
					links: k(o).history.links,
					details: k(o).history.details
				}, {
					default: A(() => [...t[0] ||= [y(" A read-only view of what everyone on the server has watched — who watched each title and when, with how far each entry was played. Click a title to open it. ", -1)]]),
					_: 1
				}, 8, ["links", "details"]),
				Z.value ? (w(), _("div", M, [b(c, {
					variant: "text",
					lines: 6
				})])) : Q.value ? (w(), h(l, {
					key: 1,
					icon: "alert",
					title: W,
					description: Q.value && Q.value !== W ? Q.value : void 0
				}, {
					actions: A(() => [b(s, {
						variant: "solid",
						size: "sm",
						"left-icon": "rewind",
						onClick: $
					}, {
						default: A(() => [...t[1] ||= [y("Retry", -1)]]),
						_: 1
					})]),
					_: 1
				}, 8, ["description"])) : oe.value ? (w(), _(p, { key: 3 }, [v("ul", N, [(w(!0), _(p, null, E(X.value, (e) => (w(), _("li", {
					key: e.id,
					class: "admin-history__item"
				}, [v("div", P, [v("span", F, [b(d, { name: "film" })])]), v("div", I, [
					v("div", L, [b(n, {
						to: ne(e),
						class: "admin-history__item-title"
					}, {
						default: A(() => [y(O(e.media_name), 1)]),
						_: 2
					}, 1032, ["to"]), b(i, { tone: "neutral" }, {
						default: A(() => [y(O(e.media_type), 1)]),
						_: 2
					}, 1024)]),
					v("p", R, "Watched by " + O(re(e)), 1),
					e.last_watched_at ? (w(), _("p", z, " Watched " + O(te(e.last_watched_at)), 1)) : g("", !0),
					ie(e) ? (w(), _("div", B, [v("div", {
						class: "admin-history__progress-track",
						role: "progressbar",
						"aria-valuenow": e.progress_percent,
						"aria-valuemin": 0,
						"aria-valuemax": 100
					}, [v("div", {
						class: "admin-history__progress-fill",
						style: C({ width: `${e.progress_percent}%` })
					}, null, 4)], 8, V), v("span", H, O(ae(e)) + "%", 1)])) : g("", !0)
				])]))), 128))]), X.value.length >= 50 ? (w(), _("p", U, " Showing " + O(X.value.length) + " items (capped at 200). Older items are not shown. ", 1)) : g("", !0)], 64)) : (w(), h(l, {
					key: 2,
					icon: "film",
					title: "No watch history yet",
					description: "Items watched across all users will appear here."
				}))
			]);
		};
	}
}), [["__scopeId", "data-v-23947150"]]);
export { G as default };

//# sourceMappingURL=HistoryPage-DdZmlygv.js.map