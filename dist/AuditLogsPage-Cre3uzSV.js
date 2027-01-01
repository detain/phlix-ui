import { Fragment as e, createBlock as t, createCommentVNode as n, createElementBlock as r, createElementVNode as i, createTextVNode as a, createVNode as o, defineComponent as s, inject as c, onMounted as l, openBlock as u, ref as d, renderList as f, toDisplayString as p, unref as m, withCtx as h } from "vue";
import { i as g } from "./client-C42mtboM.js";
import { t as _ } from "./useToastStore-C-q9iRWV.js";
import { r as v } from "./wireErrors-Cr0wKtAT.js";
import { n as y } from "./useMessages-Br-x7cJ8.js";
import { t as b } from "./Badge-CU4oiu5A.js";
import { t as x } from "./PageHint-BNJy7G0I.js";
import { t as S } from "./Button-CvISsL1K.js";
import { t as C } from "./Skeleton-BYvmo4Wh.js";
import { t as w } from "./EmptyState-C0b6xKuh.js";
import { t as T } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/AuditLogsPage.vue?vue&type=script&setup=true&lang.ts
var E = {
	class: "audit",
	"aria-labelledby": "audit-heading"
}, D = {
	key: 0,
	class: "audit__skel"
}, O = {
	key: 3,
	class: "audit__content"
}, k = { class: "audit__table-wrap" }, A = {
	class: "audit__table",
	"aria-label": "Audit logs"
}, j = ["data-testid"], M = { class: "audit__details" }, N = { class: "audit__ip" }, P = { class: "audit__date" }, F = {
	key: 0,
	class: "audit__pagination",
	"aria-label": "Audit log pages"
}, I = {
	class: "audit__page-info",
	"aria-live": "polite"
}, L = 50, R = "Couldn’t load audit logs", z = /*#__PURE__*/ T(/* @__PURE__ */ s({
	__name: "AuditLogsPage",
	props: { client: {} },
	setup(s) {
		let T = s.client ?? g, z = _(), B = c("phlixConfig", null), { t: V } = y(), H = d([]), U = d(!0), W = d(null), G = d(1), K = d(1);
		async function q(e = 1) {
			U.value = !0, W.value = null;
			try {
				let t = Math.max(0, (e - 1) * L), n = await T.get("/api/v1/me/audit-logs", {
					limit: String(L),
					offset: String(t)
				}), r = n.limit && n.limit > 0 ? n.limit : L;
				H.value = (n.logs || []).map((e) => ({
					id: e.id ?? "",
					action: e.action && e.action !== "" ? e.action : e.event ?? "",
					actor: e.actor ?? e.user_id ?? "",
					target: e.resource ?? void 0,
					details: e.reason ?? void 0,
					ip_address: e.ip_address ?? void 0,
					created_at: e.created_at ?? ""
				})), G.value = e, K.value = Math.max(1, Math.ceil((n.total || 0) / r));
			} catch (e) {
				W.value = v(e, R, B?.locale), z.error(W.value);
			} finally {
				U.value = !1;
			}
		}
		function J(e) {
			return e.includes("create") || e.includes("add") ? "success" : e.includes("delete") || e.includes("remove") ? "error" : e.includes("update") || e.includes("edit") ? "info" : e.includes("login") || e.includes("auth") ? "accent" : "neutral";
		}
		return l(() => q()), (s, c) => (u(), r("section", E, [
			c[8] ||= i("header", { class: "audit__head" }, [i("h1", {
				id: "audit-heading",
				class: "audit__title"
			}, "Audit logs"), i("p", { class: "audit__subtitle" }, "View system activity and user actions.")], -1),
			o(x, null, {
				default: h(() => [...c[3] ||= [
					a(" A running record of everything that happens on your hub — pairings, sign-ins, and other system and user actions — for security and troubleshooting. Entries are shown newest-first; use ", -1),
					i("strong", null, "Previous", -1),
					a(" and ", -1),
					i("strong", null, "Next", -1),
					a(" to page through the history. ", -1)
				]]),
				_: 1
			}),
			U.value ? (u(), r("div", D, [o(C, {
				variant: "text",
				lines: 8
			})])) : W.value ? (u(), t(w, {
				key: 1,
				icon: "alert",
				title: R,
				description: W.value && W.value !== R ? W.value : void 0,
				role: "alert"
			}, {
				actions: h(() => [o(S, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: c[0] ||= (e) => q(G.value)
				}, {
					default: h(() => [...c[4] ||= [a("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : H.value.length === 0 ? (u(), t(w, {
				key: 2,
				icon: "list",
				title: "No audit logs",
				description: "System activity and user actions will appear here."
			})) : (u(), r("div", O, [i("div", k, [i("table", A, [c[5] ||= i("thead", null, [i("tr", null, [
				i("th", { scope: "col" }, "Action"),
				i("th", { scope: "col" }, "Actor"),
				i("th", { scope: "col" }, "Target"),
				i("th", { scope: "col" }, "Details"),
				i("th", { scope: "col" }, "IP"),
				i("th", { scope: "col" }, "Time")
			])], -1), i("tbody", null, [(u(!0), r(e, null, f(H.value, (e) => {
				var t;
				return u(), r("tr", { key: e.id }, [
					i("td", null, [i("span", { "data-testid": `action-${e.id}` }, [o(b, { tone: J(e.action) }, {
						default: h(() => [a(p(e.action), 1)]),
						_: 2
					}, 1032, ["tone"])], 8, j)]),
					i("td", null, p(e.actor), 1),
					i("td", null, p(e.target || "—"), 1),
					i("td", M, p(e.details || "—"), 1),
					i("td", N, p(e.ip_address || "—"), 1),
					i("td", P, p((t = e.created_at) ? new Date(t).toLocaleString() : "—"), 1)
				]);
			}), 128))])])]), K.value > 1 ? (u(), r("nav", F, [
				o(S, {
					variant: "ghost",
					size: "sm",
					"left-icon": "chevron-left",
					disabled: G.value <= 1,
					onClick: c[1] ||= (e) => q(G.value - 1)
				}, {
					default: h(() => [...c[6] ||= [a(" Previous ", -1)]]),
					_: 1
				}, 8, ["disabled"]),
				i("span", I, p(m(V)("common.pageOf", {
					page: G.value,
					pages: K.value
				})), 1),
				o(S, {
					variant: "ghost",
					size: "sm",
					"right-icon": "chevron-right",
					disabled: G.value >= K.value,
					onClick: c[2] ||= (e) => q(G.value + 1)
				}, {
					default: h(() => [...c[7] ||= [a(" Next ", -1)]]),
					_: 1
				}, 8, ["disabled"])
			])) : n("", !0)]))
		]));
	}
}), [["__scopeId", "data-v-46cf49b5"]]);
export { z as default };

//# sourceMappingURL=AuditLogsPage-Cre3uzSV.js.map