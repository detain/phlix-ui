import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, normalizeClass as ee, openBlock as u, ref as d, renderList as te, toDisplayString as f, unref as p, vModelText as ne, withCtx as m, withDirectives as re, withKeys as ie } from "vue";
import { t as ae } from "./client-BG7cRzUF.js";
import { t as oe } from "./webhooks-EWgl6kjG.js";
import { t as se } from "./useToastStore-C-q9iRWV.js";
import { r as ce } from "./wireErrors-C6wuD2F7.js";
import { t as le } from "./useSequencedFetch-CL2OpUsD.js";
import { t as ue } from "./Badge-CS9ZZWvN.js";
import { t as h } from "./Button-NYKBtkzu.js";
import { t as de } from "./PageHint-C96kUqbP.js";
import { t as et } from "./Skeleton-BVcWFcX5.js";
import { t as g } from "./EmptyState-CJL3Q2sF.js";
import { t as tt } from "./Select-B2Q2dUtH.js";
import { t as _ } from "./helpLinks-CN9XVFOD.js";
import { f as v, l as nt } from "./messages-1Ug7UduQ.js";
// src/pages/admin/WebhookLogsPage.vue?vue&type=script&setup=true&lang.ts
var rt = {
	class: "admin-webhook-logs",
	"aria-labelledby": "webhook-logs-heading"
}, it = { class: "admin-webhook-logs__filters" }, at = { class: "admin-webhook-logs__filter" }, y = { class: "admin-webhook-logs__filter" }, b = { class: "admin-webhook-logs__view-btns" }, x = { class: "admin-webhook-logs__filter" }, S = { class: "admin-webhook-logs__filter admin-webhook-logs__filter--right" }, C = { class: "admin-webhook-logs__count" }, w = {
	class: "admin-webhook-logs__content",
	"aria-live": "polite"
}, T = {
	key: 0,
	class: "admin-webhook-logs__skel"
}, E = {
	class: "admin-webhook-logs__table",
	"aria-label": "Webhook delivery attempts"
}, D = ["onClick"], O = { class: "admin-webhook-logs__cell admin-webhook-logs__cell--event" }, k = { class: "admin-webhook-logs__cell admin-webhook-logs__cell--status" }, A = { class: "admin-webhook-logs__cell admin-webhook-logs__cell--attempt" }, j = { class: "admin-webhook-logs__cell admin-webhook-logs__cell--url" }, M = { class: "admin-webhook-logs__url" }, N = { class: "admin-webhook-logs__cell admin-webhook-logs__cell--code" }, P = { key: 0 }, F = {
	key: 1,
	class: "admin-webhook-logs__no-code"
}, I = { class: "admin-webhook-logs__cell admin-webhook-logs__cell--time" }, ot = {
	key: 0,
	class: "admin-webhook-logs__detail-row"
}, st = {
	colspan: "6",
	class: "admin-webhook-logs__detail"
}, ct = { class: "admin-webhook-logs__detail-inner" }, lt = { class: "admin-webhook-logs__detail-grid" }, ut = { class: "admin-webhook-logs__detail-item" }, dt = { class: "admin-webhook-logs__detail-value" }, en = { class: "admin-webhook-logs__detail-item" }, tn = { class: "admin-webhook-logs__detail-value" }, nn = { class: "admin-webhook-logs__detail-item" }, rn = { class: "admin-webhook-logs__detail-value" }, an = {
	key: 0,
	class: "admin-webhook-logs__detail-item"
}, on = { class: "admin-webhook-logs__detail-value admin-webhook-logs__detail-value--pre" }, L = "Couldn’t load webhook deliveries", R = /*#__PURE__*/ v(/* @__PURE__ */ c({
	__name: "WebhookLogsPage",
	props: { client: {} },
	setup(c) {
		let v = c, R = l("apiBase", ""), sn = l("phlixConfig", null), cn = t(() => typeof R == "string" ? R : R?.value ?? ""), ln = new oe(v.client ?? new ae({ baseUrl: cn.value })), z = se(), B = d([]), V = d(0), H = d(!0), U = d(null), un = le(), W = d(""), G = d(""), K = d(""), q = [
			{
				value: "",
				label: "All statuses"
			},
			{
				value: "pending",
				label: "Pending"
			},
			{
				value: "processing",
				label: "Processing"
			},
			{
				value: "delivered",
				label: "Delivered"
			},
			{
				value: "failed",
				label: "Failed"
			}
		], J = t(() => K.value ? B.value.filter((e) => e.status === K.value) : B.value);
		async function Y(e) {
			H.value = !0, U.value = null;
			let t = e?.trim() ?? "", n = t ? { event_id: t } : {};
			await un.run(() => ln.list(n), {
				apply: (e) => {
					B.value = e.deliveries, V.value = e.total, G.value = t;
				},
				fail: (e) => {
					U.value = ce(e, L, sn?.locale), z.error(U.value), B.value = [], V.value = 0, G.value = "";
				},
				settle: () => {
					H.value = !1;
				}
			});
		}
		function dn() {
			W.value = "", Y("");
		}
		function X() {
			let e = W.value.trim();
			!/^\d+$/.test(e) || Number(e) <= 0 ? z.error("Enter a positive numeric webhook event id to scope the view.") : Y(e);
		}
		function er(e) {
			switch (e) {
				case "delivered": return "success";
				case "failed": return "error";
				case "processing": return "warning";
				default: return "neutral";
			}
		}
		function Z(e) {
			if (!e) return "—";
			let t = new Date(e);
			return Number.isNaN(t.getTime()) ? e : t.toLocaleString();
		}
		let Q = t(() => G.value !== ""), tr = t(() => Q.value ? `Deliveries for event #${G.value}` : "Due retry backlog"), $ = d(null);
		return Y(""), (t, c) => (u(), i("section", rt, [
			c[16] ||= a("header", { class: "admin-webhook-logs__head" }, [a("h1", {
				id: "webhook-logs-heading",
				class: "admin-webhook-logs__title"
			}, "Webhook deliveries")], -1),
			s(de, {
				links: p(_)["webhook-logs"].links,
				details: p(_)["webhook-logs"].details
			}, {
				default: m(() => [...c[3] ||= [
					o(" The table shows the server’s ", -1),
					a("strong", null, "due retry backlog", -1),
					o(" by default, or every recorded attempt for one ", -1),
					a("strong", null, "webhook event", -1),
					o(" when scoped by Event ID. Retries run automatically (three attempts with backoff); there are no manual retry or delete actions because the server does not expose them. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			a("div", it, [
				a("div", at, [c[4] ||= a("label", {
					for: "event-id-input",
					class: "admin-webhook-logs__filter-label"
				}, "Event ID", -1), re(a("input", {
					id: "event-id-input",
					"onUpdate:modelValue": c[0] ||= (e) => W.value = e,
					class: "admin-webhook-logs__event-input",
					type: "text",
					inputmode: "numeric",
					placeholder: "webhook_events id",
					onKeyup: ie(X, ["enter"])
				}, null, 544), [[ne, W.value]])]),
				a("div", y, [c[7] ||= a("span", { class: "admin-webhook-logs__filter-label" }, "View", -1), a("div", b, [s(h, {
					variant: Q.value ? "ghost" : "solid",
					size: "sm",
					onClick: dn
				}, {
					default: m(() => [...c[5] ||= [o(" Pending retries ", -1)]]),
					_: 1
				}, 8, ["variant"]), s(h, {
					variant: Q.value ? "solid" : "ghost",
					size: "sm",
					disabled: !W.value.trim(),
					onClick: X
				}, {
					default: m(() => [...c[6] ||= [o(" Load event ", -1)]]),
					_: 1
				}, 8, ["variant", "disabled"])])]),
				a("div", x, [c[8] ||= a("label", {
					for: "status-filter",
					class: "admin-webhook-logs__filter-label"
				}, "Status (client filter)", -1), s(tt, {
					id: "status-filter",
					modelValue: K.value,
					"onUpdate:modelValue": c[1] ||= (e) => K.value = e,
					options: q
				}, null, 8, ["modelValue"])]),
				a("div", S, [a("span", C, f(J.value.length) + " of " + f(V.value) + " " + f(p(nt)(V.value, "delivery", "deliveries")) + " — " + f(tr.value), 1)])
			]),
			a("div", w, [H.value ? (u(), i("div", T, [s(et, {
				variant: "text",
				lines: 8
			})])) : U.value ? (u(), n(g, {
				key: 1,
				title: L,
				description: U.value && U.value !== L ? U.value : void 0,
				role: "alert"
			}, {
				actions: m(() => [s(h, {
					variant: "solid",
					size: "sm",
					onClick: c[2] ||= (e) => Y(G.value)
				}, {
					default: m(() => [...c[9] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : J.value.length === 0 ? (u(), n(g, {
				key: 2,
				title: B.value.length === 0 ? "No webhook deliveries here" : "No rows match this status filter",
				description: B.value.length === 0 ? Q.value ? "No delivery attempts are recorded for this webhook event yet." : "Nothing is due for retry: the backlog is empty." : "Switch the status filter back to All statuses to see every returned row."
			}, null, 8, ["title", "description"])) : (u(), i(e, { key: 3 }, [a("table", E, [c[14] ||= a("thead", null, [a("tr", null, [
				a("th", {
					scope: "col",
					class: "admin-webhook-logs__col admin-webhook-logs__col--event"
				}, "Event"),
				a("th", {
					scope: "col",
					class: "admin-webhook-logs__col admin-webhook-logs__col--status"
				}, "Status"),
				a("th", {
					scope: "col",
					class: "admin-webhook-logs__col admin-webhook-logs__col--attempt"
				}, "Attempt"),
				a("th", {
					scope: "col",
					class: "admin-webhook-logs__col admin-webhook-logs__col--url"
				}, "Webhook URL"),
				a("th", {
					scope: "col",
					class: "admin-webhook-logs__col admin-webhook-logs__col--code"
				}, "Code"),
				a("th", {
					scope: "col",
					class: "admin-webhook-logs__col admin-webhook-logs__col--time"
				}, "Created")
			])], -1), a("tbody", null, [(u(!0), i(e, null, te(J.value, (t) => (u(), i(e, { key: t.id }, [a("tr", {
				class: ee(["admin-webhook-logs__row", { "admin-webhook-logs__row--expanded": $.value === t.id }]),
				onClick: (e) => function(e) {
					$.value = $.value === e ? null : e;
				}(t.id)
			}, [
				a("td", O, " #" + f(t.event_id), 1),
				a("td", k, [s(ue, { tone: er(t.status) }, {
					default: m(() => [o(f(t.status), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				a("td", A, f(t.attempt) + " of 3 ", 1),
				a("td", j, [a("code", M, f(t.webhook_url), 1)]),
				a("td", N, [t.response_code === null ? (u(), i("span", F, "—")) : (u(), i("span", P, f(t.response_code), 1))]),
				a("td", I, f(Z(t.created_at)), 1)
			], 10, D), $.value === t.id ? (u(), i("tr", ot, [a("td", st, [a("div", ct, [a("div", lt, [
				a("div", ut, [c[10] ||= a("span", { class: "admin-webhook-logs__detail-label" }, "Delivery ID", -1), a("code", dt, f(t.id), 1)]),
				a("div", en, [c[11] ||= a("span", { class: "admin-webhook-logs__detail-label" }, "Next retry", -1), a("span", tn, f(Z(t.next_retry_at)), 1)]),
				a("div", nn, [c[12] ||= a("span", { class: "admin-webhook-logs__detail-label" }, "Delivered at", -1), a("span", rn, f(Z(t.delivered_at)), 1)])
			]), t.response_body ? (u(), i("div", an, [c[13] ||= a("span", { class: "admin-webhook-logs__detail-label" }, "Response body", -1), a("pre", on, f(t.response_body), 1)])) : r("", !0)])])])) : r("", !0)], 64))), 128))])]), c[15] ||= a("div", { class: "admin-webhook-logs__notice" }, " The server returns one complete view (no pagination); the counts above are of the rows in this response. ", -1)], 64))])
		]));
	}
}), [["__scopeId", "data-v-0a306530"]]);
export { R as default };

//# sourceMappingURL=WebhookLogsPage-4vL_bIqW.js.map