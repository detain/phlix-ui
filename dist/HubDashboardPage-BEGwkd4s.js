import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, onMounted as ee, openBlock as u, ref as d, renderList as f, toDisplayString as p, unref as m, withCtx as h } from "vue";
import { t as g } from "./client-CVlQJ4D_.js";
import { t as _ } from "./hubDashboard-BnRS1WNh.js";
import { t as v } from "./useToastStore-C-q9iRWV.js";
import { r as y } from "./wireErrors-CnDY58iz.js";
import { t as b } from "./Badge-CjoN3Rsx.js";
import { t as x } from "./PageHint-DtfL2V9T.js";
import { t as S } from "./helpLinks-CN9XVFOD.js";
import { t as C } from "./Button-DvV4Mmu2.js";
import { t as w } from "./Skeleton-9n5Q4jGg.js";
import { t as T } from "./EmptyState-D76yAFAt.js";
import { f as E } from "./messages-CD7vkmYF.js";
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
}, te = { class: "hub-dash__activity-actor" }, ne = ["title"], I = ["datetime", "title"], L = 20, R = "Couldn’t load hub summary", z = /*#__PURE__*/ E(/* @__PURE__ */ c({
	__name: "HubDashboardPage",
	props: { client: {} },
	setup(c) {
		let E = c, z = l("apiBase", ""), B = l("phlixConfig", null), V = t(() => typeof z == "string" ? z : z?.value ?? ""), H = new _(E.client ?? new g({ baseUrl: V.value })), U = v(), W = d(null), G = d([]), K = d(!0), q = d(!0), J = d(null), Y = d(null), X = t(() => {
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
		}), Z = t(() => W.value?.servers.offline ?? 0);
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
				J.value = y(e, R, B?.locale), U.error(J.value);
			} finally {
				K.value = !1;
			}
		}
		async function $() {
			q.value = !0, Y.value = null;
			try {
				G.value = await H.getRecentActivity(L);
			} catch (e) {
				Y.value = y(e, "Couldn’t load recent activity.", B?.locale), U.error(Y.value);
			} finally {
				q.value = !1;
			}
		}
		function ie() {
			Q(), $();
		}
		return ee(() => {
			Q(), $();
		}), (t, c) => (u(), i("section", D, [
			a("header", O, [c[1] ||= a("h1", {
				id: "hub-dash-heading",
				class: "hub-dash__title"
			}, "Dashboard", -1), s(C, {
				variant: "ghost",
				size: "sm",
				"left-icon": "rewind",
				disabled: K.value || q.value,
				"data-testid": "hub-dash-refresh",
				onClick: ie
			}, {
				default: h(() => [...c[0] ||= [o("Refresh", -1)]]),
				_: 1
			}, 8, ["disabled"])]),
			s(x, {
				links: m(S)["hub-dashboard"].links,
				details: m(S)["hub-dashboard"].details
			}, {
				default: h(() => [...c[2] ||= [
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
			K.value ? (u(), i("div", k, [s(w, {
				variant: "text",
				lines: 2
			})])) : J.value ? (u(), n(T, {
				key: 1,
				icon: "alert",
				title: R,
				description: J.value && J.value !== R ? J.value : void 0,
				role: "alert"
			}, {
				actions: h(() => [s(C, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: Q
				}, {
					default: h(() => [...c[3] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : (u(), i("div", A, [(u(!0), i(e, null, f(X.value, (e) => (u(), i("div", {
				key: e.key,
				class: "hub-dash__metric"
			}, [
				a("span", j, p(e.label), 1),
				a("span", M, p(e.value.toLocaleString()), 1),
				e.key === "servers" && Z.value > 0 ? (u(), n(b, {
					key: 0,
					tone: "warning"
				}, {
					default: h(() => [o(p(Z.value) + " offline ", 1)]),
					_: 1
				})) : r("", !0)
			]))), 128))])),
			a("section", N, [c[5] ||= a("header", { class: "hub-dash__card-head" }, [a("h2", {
				id: "hub-act-heading",
				class: "hub-dash__card-title"
			}, "Recent activity")], -1), q.value ? (u(), i("div", P, [s(w, {
				variant: "text",
				lines: 5
			})])) : Y.value ? (u(), n(T, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load activity",
				description: Y.value,
				role: "alert"
			}, {
				actions: h(() => [s(C, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: $
				}, {
					default: h(() => [...c[4] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : G.value.length === 0 ? (u(), n(T, {
				key: 2,
				icon: "list",
				title: "No recent activity"
			})) : (u(), i("ul", F, [(u(!0), i(e, null, f(G.value, (e) => (u(), i("li", {
				key: e.id,
				class: "hub-dash__activity-item"
			}, [
				s(b, { tone: "neutral" }, {
					default: h(() => [o(p(e.action), 1)]),
					_: 2
				}, 1024),
				a("span", te, p(e.actor), 1),
				e.target ? (u(), i("span", {
					key: 0,
					class: "hub-dash__activity-target",
					title: e.target
				}, p(e.target), 9, ne)) : r("", !0),
				a("time", {
					class: "hub-dash__activity-time",
					datetime: e.created_at,
					title: e.created_at
				}, p(re(e.created_at)), 9, I)
			]))), 128))]))])
		]));
	}
}), [["__scopeId", "data-v-8440207d"]]);
export { z as default };

//# sourceMappingURL=HubDashboardPage-BEGwkd4s.js.map