import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, onMounted as u, openBlock as d, ref as f, renderList as p, toDisplayString as m, unref as h, withCtx as g } from "vue";
import { t as _ } from "./client-BX-_lJa2.js";
import { t as ee } from "./hubDashboard-juBG17nZ.js";
import { t as v } from "./useToastStore-C-q9iRWV.js";
import { n as y } from "./useNow-rr-491h2.js";
import { r as b } from "./wireErrors-DwE17KLg.js";
import { t as x } from "./Badge-CU4oiu5A.js";
import { t as S } from "./PageHint-CisNonli.js";
import { t as C } from "./helpLinks-CN9XVFOD.js";
import { t as w } from "./Button-CvISsL1K.js";
import { t as T } from "./Skeleton-BYvmo4Wh.js";
import { t as E } from "./EmptyState-C0b6xKuh.js";
import { t as D } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/admin/HubDashboardPage.vue?vue&type=script&setup=true&lang.ts
var O = {
	class: "hub-dash",
	"aria-labelledby": "hub-dash-heading"
}, k = { class: "hub-dash__head" }, A = {
	key: 0,
	class: "hub-dash__metrics-skel"
}, j = {
	key: 2,
	class: "hub-dash__metrics"
}, M = { class: "hub-dash__metric-label" }, N = { class: "hub-dash__metric-value" }, P = {
	class: "hub-dash__card",
	"aria-labelledby": "hub-act-heading"
}, te = {
	key: 0,
	class: "hub-dash__skel"
}, ne = {
	key: 3,
	class: "hub-dash__activity-list",
	role: "list"
}, re = { class: "hub-dash__activity-actor" }, F = ["title"], I = ["datetime", "title"], L = 20, R = "Couldn’t load hub summary", z = /*#__PURE__*/ D(/* @__PURE__ */ c({
	__name: "HubDashboardPage",
	props: { client: {} },
	setup(c) {
		let D = c, z = l("apiBase", ""), B = l("phlixConfig", null), V = t(() => typeof z == "string" ? z : z?.value ?? ""), H = new ee(D.client ?? new _({ baseUrl: V.value })), U = v(), W = y(), G = f(null), K = f([]), q = f(!0), J = f(!0), Y = f(null), X = f(null), ie = t(() => {
			let e = G.value;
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
		}), Z = t(() => G.value?.servers.offline ?? 0);
		function ae(e) {
			let t = new Date(e).getTime();
			if (!Number.isFinite(t)) return "";
			let n = Math.floor((W.value - t) / 1e3);
			if (n < 60) return `${n}s ago`;
			let r = Math.floor(n / 60);
			if (r < 60) return `${r}m ago`;
			let i = Math.floor(r / 60);
			return i < 24 ? `${i}h ago` : `${Math.floor(i / 24)}d ago`;
		}
		async function Q() {
			q.value = !0, Y.value = null;
			try {
				G.value = await H.getSummary();
			} catch (e) {
				Y.value = b(e, R, B?.locale), U.error(Y.value);
			} finally {
				q.value = !1;
			}
		}
		async function $() {
			J.value = !0, X.value = null;
			try {
				K.value = await H.getRecentActivity(L);
			} catch (e) {
				X.value = b(e, "Couldn’t load recent activity.", B?.locale), U.error(X.value);
			} finally {
				J.value = !1;
			}
		}
		function oe() {
			Q(), $();
		}
		return u(() => {
			Q(), $();
		}), (t, c) => (d(), i("section", O, [
			a("header", k, [c[1] ||= a("h1", {
				id: "hub-dash-heading",
				class: "hub-dash__title"
			}, "Dashboard", -1), s(w, {
				variant: "ghost",
				size: "sm",
				"left-icon": "rewind",
				disabled: q.value || J.value,
				"data-testid": "hub-dash-refresh",
				onClick: oe
			}, {
				default: g(() => [...c[0] ||= [o("Refresh", -1)]]),
				_: 1
			}, 8, ["disabled"])]),
			s(S, {
				links: h(C)["hub-dashboard"].links,
				details: h(C)["hub-dashboard"].details
			}, {
				default: g(() => [...c[2] ||= [
					o(" An at-a-glance view of your hub’s health: how many ", -1),
					a("strong", null, "servers", -1),
					o(" are connected, active ", -1),
					a("strong", null, "relay sessions", -1),
					o(", ", -1),
					a("strong", null, "pending requests", -1),
					o(", and total ", -1),
					a("strong", null, "users", -1),
					o(", plus a feed of recent audit activity. If a section fails to load, use its ", -1),
					a("strong", null, "Retry", -1),
					o(" button to fetch it again. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			q.value ? (d(), i("div", A, [s(T, {
				variant: "text",
				lines: 2
			})])) : Y.value ? (d(), n(E, {
				key: 1,
				icon: "alert",
				title: R,
				description: Y.value && Y.value !== R ? Y.value : void 0,
				role: "alert"
			}, {
				actions: g(() => [s(w, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: Q
				}, {
					default: g(() => [...c[3] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : (d(), i("div", j, [(d(!0), i(e, null, p(ie.value, (e) => (d(), i("div", {
				key: e.key,
				class: "hub-dash__metric"
			}, [
				a("span", M, m(e.label), 1),
				a("span", N, m(e.value.toLocaleString()), 1),
				e.key === "servers" && Z.value > 0 ? (d(), n(x, {
					key: 0,
					tone: "warning"
				}, {
					default: g(() => [o(m(Z.value) + " offline ", 1)]),
					_: 1
				})) : r("", !0)
			]))), 128))])),
			a("section", P, [c[5] ||= a("header", { class: "hub-dash__card-head" }, [a("h2", {
				id: "hub-act-heading",
				class: "hub-dash__card-title"
			}, "Recent activity")], -1), J.value ? (d(), i("div", te, [s(T, {
				variant: "text",
				lines: 5
			})])) : X.value ? (d(), n(E, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load activity",
				description: X.value,
				role: "alert"
			}, {
				actions: g(() => [s(w, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: $
				}, {
					default: g(() => [...c[4] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : K.value.length === 0 ? (d(), n(E, {
				key: 2,
				icon: "list",
				title: "No recent activity"
			})) : (d(), i("ul", ne, [(d(!0), i(e, null, p(K.value, (e) => (d(), i("li", {
				key: e.id,
				class: "hub-dash__activity-item"
			}, [
				s(x, { tone: "neutral" }, {
					default: g(() => [o(m(e.action), 1)]),
					_: 2
				}, 1024),
				a("span", re, m(e.actor), 1),
				e.target ? (d(), i("span", {
					key: 0,
					class: "hub-dash__activity-target",
					title: e.target
				}, m(e.target), 9, F)) : r("", !0),
				a("time", {
					class: "hub-dash__activity-time",
					datetime: e.created_at,
					title: e.created_at
				}, m(ae(e.created_at)), 9, I)
			]))), 128))]))])
		]));
	}
}), [["__scopeId", "data-v-033fc949"]]);
export { z as default };

//# sourceMappingURL=HubDashboardPage-CZ_TMXJ_.js.map