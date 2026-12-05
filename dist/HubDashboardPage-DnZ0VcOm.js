import { t as e } from "./client-BgW9vvQv.js";
import { t } from "./hubDashboard-ClIXFv5J.js";
import { t as n } from "./useToastStore-C4gUSEOn.js";
import { r } from "./wireErrors-DOtiuZUq.js";
import { t as i } from "./Badge-WI8cqfTf.js";
import { t as ee } from "./PageHint-DW6JDPyw.js";
import { t as a } from "./helpLinks-BiOTyPos.js";
import { t as o } from "./Button-vXcAhJq4.js";
import { t as s } from "./Skeleton-hadcC6aV.js";
import { t as c } from "./EmptyState-BkTKUlNZ.js";
import { f as l } from "./messages-CJrHtZON.js";
import { Fragment as u, computed as d, createBlock as f, createCommentVNode as p, createElementBlock as m, createElementVNode as h, createTextVNode as g, createVNode as _, defineComponent as v, inject as y, onMounted as b, openBlock as x, ref as S, renderList as C, toDisplayString as w, unref as T, withCtx as E } from "vue";
// src/pages/admin/HubDashboardPage.vue?vue&type=script&setup=true&lang.ts
var D = {
	class: "hub-dash",
	"aria-labelledby": "hub-dash-heading"
}, O = { class: "hub-dash__head" }, k = {
	key: 0,
	class: "hub-dash__metrics-skel"
}, A = {
	key: 2,
	class: "hub-dash__metrics"
}, j = { class: "hub-dash__metric-label" }, M = { class: "hub-dash__metric-value" }, N = {
	class: "hub-dash__card",
	"aria-labelledby": "hub-act-heading"
}, P = {
	key: 0,
	class: "hub-dash__skel"
}, F = {
	key: 3,
	class: "hub-dash__activity-list",
	role: "list"
}, I = { class: "hub-dash__activity-actor" }, te = ["title"], L = ["datetime", "title"], ne = 20, R = "Couldn’t load hub summary", z = /*#__PURE__*/ l(/* @__PURE__ */ v({
	__name: "HubDashboardPage",
	props: { client: {} },
	setup(l) {
		let v = l, z = y("apiBase", ""), B = y("phlixConfig", null), V = d(() => typeof z == "string" ? z : z?.value ?? ""), H = new t(v.client ?? new e({ baseUrl: V.value })), U = n(), W = S(null), G = S([]), K = S(!0), q = S(!0), J = S(null), Y = S(null), X = d(() => {
			let e = W.value;
			return [
				{
					key: "servers",
					label: "Servers",
					value: e?.servers.total ?? 0
				},
				{
					key: "online",
					label: "Online",
					value: e?.servers.online ?? 0
				},
				{
					key: "sessions",
					label: "Active Relays",
					value: e?.activeRelaySessions ?? 0
				},
				{
					key: "requests",
					label: "Pending Requests",
					value: e?.pendingRequests ?? 0
				},
				{
					key: "users",
					label: "Users",
					value: e?.userCount ?? 0
				}
			];
		}), Z = d(() => W.value?.servers.offline ?? 0);
		function re(e) {
			let t = new Date(e).getTime();
			if (!Number.isFinite(t)) return "";
			let n = Math.floor((Date.now() - t) / 1e3);
			if (n < 60) return `${n}s ago`;
			let r = Math.floor(n / 60);
			if (r < 60) return `${r}m ago`;
			let i = Math.floor(r / 60);
			return i < 24 ? `${i}h ago` : `${Math.floor(i / 24)}d ago`;
		}
		async function Q() {
			K.value = !0, J.value = null;
			try {
				W.value = await H.getSummary();
			} catch (e) {
				J.value = r(e, R, B?.locale), U.error(J.value);
			} finally {
				K.value = !1;
			}
		}
		async function $() {
			q.value = !0, Y.value = null;
			try {
				G.value = await H.getRecentActivity(ne);
			} catch (e) {
				Y.value = r(e, "Couldn’t load recent activity.", B?.locale), U.error(Y.value);
			} finally {
				q.value = !1;
			}
		}
		function ie() {
			Q(), $();
		}
		return b(() => {
			Q(), $();
		}), (e, t) => (x(), m("section", D, [
			h("header", O, [t[1] ||= h("h1", {
				id: "hub-dash-heading",
				class: "hub-dash__title"
			}, "Dashboard", -1), _(o, {
				variant: "ghost",
				size: "sm",
				"left-icon": "rewind",
				disabled: K.value || q.value,
				"data-testid": "hub-dash-refresh",
				onClick: ie
			}, {
				default: E(() => [...t[0] ||= [g("Refresh", -1)]]),
				_: 1
			}, 8, ["disabled"])]),
			_(ee, {
				links: T(a)["hub-dashboard"].links,
				details: T(a)["hub-dashboard"].details
			}, {
				default: E(() => [...t[2] ||= [
					g(" An at-a-glance view of your hub's health: how many ", -1),
					h("strong", null, "servers", -1),
					g(" are connected, active ", -1),
					h("strong", null, "relay sessions", -1),
					g(", ", -1),
					h("strong", null, "pending requests", -1),
					g(", and total ", -1),
					h("strong", null, "users", -1),
					g(", plus a feed of recent audit activity. If a section fails to load, use its ", -1),
					h("strong", null, "Retry", -1),
					g(" button to fetch it again. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			K.value ? (x(), m("div", k, [_(s, {
				variant: "text",
				lines: 2
			})])) : J.value ? (x(), f(c, {
				key: 1,
				icon: "alert",
				title: R,
				description: J.value && J.value !== R ? J.value : void 0
			}, {
				actions: E(() => [_(o, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: Q
				}, {
					default: E(() => [...t[3] ||= [g("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : (x(), m("div", A, [(x(!0), m(u, null, C(X.value, (e) => (x(), m("div", {
				key: e.key,
				class: "hub-dash__metric"
			}, [
				h("span", j, w(e.label), 1),
				h("span", M, w(e.value.toLocaleString()), 1),
				e.key === "servers" && Z.value > 0 ? (x(), f(i, {
					key: 0,
					tone: "warning"
				}, {
					default: E(() => [g(w(Z.value) + " offline ", 1)]),
					_: 1
				})) : p("", !0)
			]))), 128))])),
			h("section", N, [t[5] ||= h("header", { class: "hub-dash__card-head" }, [h("h2", {
				id: "hub-act-heading",
				class: "hub-dash__card-title"
			}, "Recent activity")], -1), q.value ? (x(), m("div", P, [_(s, {
				variant: "text",
				lines: 5
			})])) : Y.value ? (x(), f(c, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load activity",
				description: Y.value
			}, {
				actions: E(() => [_(o, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: $
				}, {
					default: E(() => [...t[4] ||= [g("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : G.value.length === 0 ? (x(), f(c, {
				key: 2,
				icon: "list",
				title: "No recent activity"
			})) : (x(), m("ul", F, [(x(!0), m(u, null, C(G.value, (e) => (x(), m("li", {
				key: e.id,
				class: "hub-dash__activity-item"
			}, [
				_(i, { tone: "neutral" }, {
					default: E(() => [g(w(e.action), 1)]),
					_: 2
				}, 1024),
				h("span", I, w(e.actor), 1),
				e.target ? (x(), m("span", {
					key: 0,
					class: "hub-dash__activity-target",
					title: e.target
				}, w(e.target), 9, te)) : p("", !0),
				h("time", {
					class: "hub-dash__activity-time",
					datetime: e.created_at,
					title: e.created_at
				}, w(re(e.created_at)), 9, L)
			]))), 128))]))])
		]));
	}
}), [["__scopeId", "data-v-1430b1a9"]]);
export { z as default };

//# sourceMappingURL=HubDashboardPage-DnZ0VcOm.js.map