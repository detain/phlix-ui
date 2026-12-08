import { t as e } from "./client-CK5-Gw7N.js";
import { t } from "./webhooks-DSwUMjmT.js";
import { t as n } from "./useToastStore-C4gUSEOn.js";
import { r as ee } from "./wireErrors-DheLYjp4.js";
import { t as te } from "./useSequencedFetch-0ec7MUMi.js";
import { t as ne } from "./Badge-WI8cqfTf.js";
import { t as r } from "./Button-vXcAhJq4.js";
import { t as re } from "./PageHint-DW6JDPyw.js";
import { t as i } from "./Skeleton-hadcC6aV.js";
import { t as a } from "./EmptyState-BkTKUlNZ.js";
import { t as ie } from "./Select-CHGtoOdq.js";
import { t as o } from "./helpLinks-BiOTyPos.js";
import { f as s, l as ae } from "./messages-CJrHtZON.js";
import { Fragment as c, computed as l, createBlock as u, createCommentVNode as d, createElementBlock as f, createElementVNode as p, createTextVNode as m, createVNode as h, defineComponent as g, inject as _, normalizeClass as oe, openBlock as v, ref as y, renderList as se, toDisplayString as b, unref as x, vModelText as ce, withCtx as S, withDirectives as le, withKeys as ue } from "vue";
// src/pages/admin/WebhookLogsPage.vue?vue&type=script&setup=true&lang.ts
var de = {
	class: "admin-webhook-logs",
	"aria-labelledby": "webhook-logs-heading"
}, fe = { class: "admin-webhook-logs__filters" }, pe = { class: "admin-webhook-logs__filter" }, me = { class: "admin-webhook-logs__filter" }, he = { class: "admin-webhook-logs__view-btns" }, ge = { class: "admin-webhook-logs__filter" }, C = { class: "admin-webhook-logs__filter admin-webhook-logs__filter--right" }, w = { class: "admin-webhook-logs__count" }, T = {
	class: "admin-webhook-logs__content",
	"aria-live": "polite"
}, E = {
	key: 0,
	class: "admin-webhook-logs__skel"
}, D = {
	class: "admin-webhook-logs__table",
	"aria-label": "Webhook delivery attempts"
}, O = ["onClick"], k = { class: "admin-webhook-logs__cell admin-webhook-logs__cell--event" }, A = { class: "admin-webhook-logs__cell admin-webhook-logs__cell--status" }, j = { class: "admin-webhook-logs__cell admin-webhook-logs__cell--attempt" }, M = { class: "admin-webhook-logs__cell admin-webhook-logs__cell--url" }, N = { class: "admin-webhook-logs__url" }, P = { class: "admin-webhook-logs__cell admin-webhook-logs__cell--code" }, F = { key: 0 }, I = {
	key: 1,
	class: "admin-webhook-logs__no-code"
}, L = { class: "admin-webhook-logs__cell admin-webhook-logs__cell--time" }, _e = {
	key: 0,
	class: "admin-webhook-logs__detail-row"
}, ve = {
	colspan: "6",
	class: "admin-webhook-logs__detail"
}, ye = { class: "admin-webhook-logs__detail-inner" }, be = { class: "admin-webhook-logs__detail-grid" }, xe = { class: "admin-webhook-logs__detail-item" }, Se = { class: "admin-webhook-logs__detail-value" }, Ce = { class: "admin-webhook-logs__detail-item" }, we = { class: "admin-webhook-logs__detail-value" }, Te = { class: "admin-webhook-logs__detail-item" }, Ee = { class: "admin-webhook-logs__detail-value" }, De = {
	key: 0,
	class: "admin-webhook-logs__detail-item"
}, Oe = { class: "admin-webhook-logs__detail-value admin-webhook-logs__detail-value--pre" }, R = "Couldn’t load webhook deliveries", z = /*#__PURE__*/ s(/* @__PURE__ */ g({
	__name: "WebhookLogsPage",
	props: { client: {} },
	setup(s) {
		let g = s, z = _("apiBase", ""), ke = _("phlixConfig", null), Ae = l(() => typeof z == "string" ? z : z?.value ?? ""), je = new t(g.client ?? new e({ baseUrl: Ae.value })), B = n(), V = y([]), H = y(0), U = y(!0), W = y(null), Me = te(), G = y(""), K = y(""), q = y(""), Ne = [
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
		], J = l(() => q.value ? V.value.filter((e) => e.status === q.value) : V.value);
		async function Y(e) {
			U.value = !0, W.value = null;
			let t = e?.trim() ?? "", n = t ? { event_id: t } : {};
			await Me.run(() => je.list(n), {
				apply: (e) => {
					V.value = e.deliveries, H.value = e.total, K.value = t;
				},
				fail: (e) => {
					W.value = ee(e, R, ke?.locale), B.error(W.value), V.value = [], H.value = 0, K.value = "";
				},
				settle: () => {
					U.value = !1;
				}
			});
		}
		function Pe() {
			G.value = "", Y("");
		}
		function X() {
			let e = G.value.trim();
			!/^\d+$/.test(e) || Number(e) <= 0 ? B.error("Enter a positive numeric webhook event id to scope the view.") : Y(e);
		}
		function Fe(e) {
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
		let Q = l(() => K.value !== ""), Ie = l(() => Q.value ? `Deliveries for event #${K.value}` : "Due retry backlog"), $ = y(null);
		function Le(e) {
			$.value = $.value === e ? null : e;
		}
		return Y(""), (e, t) => (v(), f("section", de, [
			t[16] ||= p("header", { class: "admin-webhook-logs__head" }, [p("h1", {
				id: "webhook-logs-heading",
				class: "admin-webhook-logs__title"
			}, "Webhook deliveries")], -1),
			h(re, {
				links: x(o)["webhook-logs"].links,
				details: x(o)["webhook-logs"].details
			}, {
				default: S(() => [...t[3] ||= [
					m(" The table shows the server’s ", -1),
					p("strong", null, "due retry backlog", -1),
					m(" by default, or every recorded attempt for one ", -1),
					p("strong", null, "webhook event", -1),
					m(" when scoped by Event ID. Retries run automatically (three attempts with backoff); there are no manual retry or delete actions because the server does not expose them. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			p("div", fe, [
				p("div", pe, [t[4] ||= p("label", {
					for: "event-id-input",
					class: "admin-webhook-logs__filter-label"
				}, "Event ID", -1), le(p("input", {
					id: "event-id-input",
					"onUpdate:modelValue": t[0] ||= (e) => G.value = e,
					class: "admin-webhook-logs__event-input",
					type: "text",
					inputmode: "numeric",
					placeholder: "webhook_events id",
					onKeyup: ue(X, ["enter"])
				}, null, 544), [[ce, G.value]])]),
				p("div", me, [t[7] ||= p("span", { class: "admin-webhook-logs__filter-label" }, "View", -1), p("div", he, [h(r, {
					variant: Q.value ? "ghost" : "solid",
					size: "sm",
					onClick: Pe
				}, {
					default: S(() => [...t[5] ||= [m(" Pending retries ", -1)]]),
					_: 1
				}, 8, ["variant"]), h(r, {
					variant: Q.value ? "solid" : "ghost",
					size: "sm",
					disabled: !G.value.trim(),
					onClick: X
				}, {
					default: S(() => [...t[6] ||= [m(" Load event ", -1)]]),
					_: 1
				}, 8, ["variant", "disabled"])])]),
				p("div", ge, [t[8] ||= p("label", {
					for: "status-filter",
					class: "admin-webhook-logs__filter-label"
				}, "Status (client filter)", -1), h(ie, {
					id: "status-filter",
					modelValue: q.value,
					"onUpdate:modelValue": t[1] ||= (e) => q.value = e,
					options: Ne
				}, null, 8, ["modelValue"])]),
				p("div", C, [p("span", w, b(J.value.length) + " of " + b(H.value) + " " + b(x(ae)(H.value, "delivery", "deliveries")) + " — " + b(Ie.value), 1)])
			]),
			p("div", T, [U.value ? (v(), f("div", E, [h(i, {
				variant: "text",
				lines: 8
			})])) : W.value ? (v(), u(a, {
				key: 1,
				title: R,
				description: W.value && W.value !== R ? W.value : void 0
			}, {
				actions: S(() => [h(r, {
					variant: "solid",
					size: "sm",
					onClick: t[2] ||= (e) => Y(K.value)
				}, {
					default: S(() => [...t[9] ||= [m("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : J.value.length === 0 ? (v(), u(a, {
				key: 2,
				title: V.value.length === 0 ? "No webhook deliveries here" : "No rows match this status filter",
				description: V.value.length === 0 ? Q.value ? "No delivery attempts are recorded for this webhook event yet." : "Nothing is due for retry: the backlog is empty." : "Switch the status filter back to All statuses to see every returned row."
			}, null, 8, ["title", "description"])) : (v(), f(c, { key: 3 }, [p("table", D, [t[14] ||= p("thead", null, [p("tr", null, [
				p("th", {
					scope: "col",
					class: "admin-webhook-logs__col admin-webhook-logs__col--event"
				}, "Event"),
				p("th", {
					scope: "col",
					class: "admin-webhook-logs__col admin-webhook-logs__col--status"
				}, "Status"),
				p("th", {
					scope: "col",
					class: "admin-webhook-logs__col admin-webhook-logs__col--attempt"
				}, "Attempt"),
				p("th", {
					scope: "col",
					class: "admin-webhook-logs__col admin-webhook-logs__col--url"
				}, "Webhook URL"),
				p("th", {
					scope: "col",
					class: "admin-webhook-logs__col admin-webhook-logs__col--code"
				}, "Code"),
				p("th", {
					scope: "col",
					class: "admin-webhook-logs__col admin-webhook-logs__col--time"
				}, "Created")
			])], -1), p("tbody", null, [(v(!0), f(c, null, se(J.value, (e) => (v(), f(c, { key: e.id }, [p("tr", {
				class: oe(["admin-webhook-logs__row", { "admin-webhook-logs__row--expanded": $.value === e.id }]),
				onClick: (t) => Le(e.id)
			}, [
				p("td", k, " #" + b(e.event_id), 1),
				p("td", A, [h(ne, { tone: Fe(e.status) }, {
					default: S(() => [m(b(e.status), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				p("td", j, b(e.attempt) + " of 3 ", 1),
				p("td", M, [p("code", N, b(e.webhook_url), 1)]),
				p("td", P, [e.response_code === null ? (v(), f("span", I, "—")) : (v(), f("span", F, b(e.response_code), 1))]),
				p("td", L, b(Z(e.created_at)), 1)
			], 10, O), $.value === e.id ? (v(), f("tr", _e, [p("td", ve, [p("div", ye, [p("div", be, [
				p("div", xe, [t[10] ||= p("span", { class: "admin-webhook-logs__detail-label" }, "Delivery ID", -1), p("code", Se, b(e.id), 1)]),
				p("div", Ce, [t[11] ||= p("span", { class: "admin-webhook-logs__detail-label" }, "Next retry", -1), p("span", we, b(Z(e.next_retry_at)), 1)]),
				p("div", Te, [t[12] ||= p("span", { class: "admin-webhook-logs__detail-label" }, "Delivered at", -1), p("span", Ee, b(Z(e.delivered_at)), 1)])
			]), e.response_body ? (v(), f("div", De, [t[13] ||= p("span", { class: "admin-webhook-logs__detail-label" }, "Response body", -1), p("pre", Oe, b(e.response_body), 1)])) : d("", !0)])])])) : d("", !0)], 64))), 128))])]), t[15] ||= p("div", { class: "admin-webhook-logs__notice" }, " The server returns one complete view (no pagination); the counts above are of the rows in this response. ", -1)], 64))])
		]));
	}
}), [["__scopeId", "data-v-baf2572f"]]);
export { z as default };

//# sourceMappingURL=WebhookLogsPage-D3EZZcRs.js.map