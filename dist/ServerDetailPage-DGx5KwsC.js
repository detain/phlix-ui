import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as ee, normalizeClass as l, onBeforeUnmount as te, onMounted as ne, openBlock as u, ref as d, renderList as f, toDisplayString as p, unref as m, watch as re, withCtx as h } from "vue";
import { i as ie } from "./client-DlPEoRga.js";
import { r as ae } from "./wireErrors-BPJrp8Hi.js";
import { t as g } from "./Badge-D8IkWnLr.js";
import { t as _ } from "./Button-CuF_qgrT.js";
import { t as v } from "./Skeleton-C0xAhLqP.js";
import { t as oe } from "./EmptyState-CWbF6ybR.js";
import { t as se } from "./PageHint-MObEntOT.js";
import { t as y } from "./hubHelpLinks-D0zq6Fpj.js";
import { c as ce } from "./messages-C8X72_Vt.js";
import { n as b } from "./Icon-CkPyiVbe.js";
// src/pages/ServerDetailPage.vue?vue&type=script&setup=true&lang.ts
var le = {
	class: "server-detail",
	"aria-labelledby": "server-detail-heading"
}, ue = { class: "server-detail__back" }, de = {
	key: 0,
	class: "server-detail__skeleton"
}, et = { class: "server-detail__skeleton-card" }, tt = { class: "server-detail__skeleton-card" }, nt = { class: "server-detail__skeleton-card" }, rt = { class: "server-detail__skeleton-card" }, x = {
	key: 2,
	class: "server-detail__content"
}, S = {
	class: "server-detail__card",
	"aria-labelledby": "server-info-heading"
}, C = { class: "server-detail__card-header" }, w = { class: "server-detail__card-title-row" }, T = {
	id: "server-info-heading",
	class: "server-detail__card-title"
}, E = { class: "server-detail__badges" }, D = ["title"], O = { class: "server-detail__info-list" }, k = { class: "server-detail__info-row" }, A = { class: "server-detail__info-value" }, j = {
	key: 0,
	class: "server-detail__info-row"
}, M = { class: "server-detail__info-value" }, N = { class: "server-detail__hostnames" }, P = {
	key: 1,
	class: "server-detail__info-row"
}, F = { class: "server-detail__info-value server-detail__mono" }, I = {
	key: 2,
	class: "server-detail__info-row"
}, L = { class: "server-detail__info-value server-detail__mono" }, R = {
	key: 0,
	class: "server-detail__card",
	"aria-labelledby": "relay-session-heading"
}, it = { class: "server-detail__card-header" }, at = { class: "server-detail__info-list" }, ot = { class: "server-detail__info-row" }, st = { class: "server-detail__info-value server-detail__mono" }, ct = { class: "server-detail__info-row" }, lt = { class: "server-detail__info-value" }, ut = { class: "server-detail__info-row" }, dt = { class: "server-detail__info-value" }, en = { class: "server-detail__info-row" }, tn = { class: "server-detail__info-value" }, nn = { class: "server-detail__info-row" }, rn = { class: "server-detail__info-value" }, an = {
	key: 1,
	class: "server-detail__card server-detail__card--muted",
	"aria-labelledby": "relay-session-heading"
}, on = {
	key: 2,
	class: "server-detail__card",
	"aria-labelledby": "tls-status-heading"
}, z = { class: "server-detail__card-header" }, sn = { class: "server-detail__badges" }, cn = { class: "server-detail__info-list" }, ln = { class: "server-detail__info-row" }, un = { class: "server-detail__info-value server-detail__mono" }, dn = { class: "server-detail__info-row" }, er = { class: "server-detail__info-value" }, tr = { class: "server-detail__info-row" }, nr = { class: "server-detail__info-value server-detail__mono server-detail__path" }, rr = { class: "server-detail__info-row" }, ir = { class: "server-detail__info-value server-detail__mono server-detail__path" }, ar = {
	class: "server-detail__card",
	"aria-labelledby": "heartbeat-heading"
}, or = { class: "server-detail__card-header" }, sr = { class: "server-detail__card-title-row" }, cr = {
	key: 0,
	class: "server-detail__empty-message"
}, lr = {
	key: 1,
	class: "server-detail__table-wrap"
}, ur = {
	class: "server-detail__table",
	"aria-label": "Heartbeat history"
}, dr = { class: "server-detail__date" }, ei = { class: "server-detail__uptime" }, ti = { class: "server-detail__num" }, ni = { class: "server-detail__num" }, B = "Couldn’t load server details", V = /*#__PURE__*/ b(/* @__PURE__ */ c({
	__name: "ServerDetailPage",
	props: {
		client: {},
		id: {}
	},
	setup(c) {
		let b = ee("phlixConfig", null), V = c, ri = V.client ?? ie, H = d(null), U = d(null), W = d([]), G = d(null), K = d(!0), q = d(null), J = d(!1);
		function Y(e) {
			return (/* @__PURE__ */ new Date(e * 1e3)).toLocaleString();
		}
		function X(e) {
			let t = Math.floor(Date.now() / 1e3) - e;
			return t < 60 ? `${t}s ago` : t < 3600 ? `${Math.floor(t / 60)}m ago` : t < 86400 ? `${Math.floor(t / 3600)}h ago` : `${Math.floor(t / 86400)}d ago`;
		}
		function Z(e) {
			return e < 1048576 ? `${Math.round(e / 1024)} KB` : `${Math.round(e / 1024 / 1024 * 100) / 100} MB`;
		}
		function ii(e) {
			let t = Math.floor(e / 86400), n = Math.floor(e % 86400 / 3600), r = Math.floor(e % 3600 / 60), i = [];
			return t > 0 && i.push(`${t}d`), n > 0 && i.push(`${n}h`), (r > 0 || i.length === 0) && i.push(`${r}m`), i.join(" ");
		}
		function ai(e) {
			switch (e.toLowerCase()) {
				case "online":
				case "connected": return "success";
				case "offline":
				case "disconnected": return "error";
				case "degraded":
				case "pending": return "warning";
				default: return "neutral";
			}
		}
		let Q = 0;
		async function $(e = !1) {
			let t = ++Q;
			e && (K.value = !0), q.value = null;
			try {
				let e = await ri.get(`/api/v1/me/servers/${V.id}`);
				if (t !== Q) return;
				H.value = e.server, U.value = e.relay_session ?? null, W.value = e.heartbeat_history ?? [], G.value = e.tls_status ?? null;
			} catch (e) {
				if (t !== Q) return;
				q.value = ae(e, B, b?.locale);
			} finally {
				e && t === Q && (K.value = !1);
			}
		}
		re(() => V.id, () => {
			$(!0);
		}), te(() => {
			Q += 1;
		});
		let oi = t(() => J.value ? W.value : W.value.slice(0, 5));
		return ne(() => $(!0)), (t, c) => (u(), i("section", le, [
			a("div", ue, [s(_, {
				variant: "ghost",
				size: "sm",
				"left-icon": "chevron-left",
				onClick: c[0] ||= (e) => t.$router.push("/app/servers")
			}, {
				default: h(() => [...c[3] ||= [o(" Back to my servers ", -1)]]),
				_: 1
			})]),
			s(se, {
				links: m(y)["server-detail"].links,
				details: m(y)["server-detail"].details
			}, {
				default: h(() => [...c[4] ||= [
					o(" One server’s status in detail: its version and reachability, the current ", -1),
					a("strong", null, "relay session", -1),
					o(" if a tunnel is open, TLS status, and the recent ", -1),
					a("strong", null, "heartbeat history", -1),
					o(" the hub uses to decide whether it is online. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			K.value ? (u(), i("div", de, [
				a("div", et, [s(v, {
					variant: "text",
					lines: 4
				})]),
				a("div", tt, [s(v, {
					variant: "text",
					lines: 4
				})]),
				a("div", nt, [s(v, {
					variant: "text",
					lines: 4
				})]),
				a("div", rt, [s(v, {
					variant: "text",
					lines: 4
				})])
			])) : q.value ? (u(), n(oe, {
				key: 1,
				icon: "alert",
				title: B,
				description: q.value && q.value !== B ? q.value : void 0,
				role: "alert"
			}, {
				actions: h(() => [s(_, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: c[1] ||= (e) => $(!0)
				}, {
					default: h(() => [...c[5] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : H.value ? (u(), i("div", x, [
				a("article", S, [a("header", C, [a("div", w, [a("h1", T, p(H.value.server_name), 1), a("div", E, [
					s(g, { tone: "neutral" }, {
						default: h(() => [o(p(H.value.version), 1)]),
						_: 1
					}),
					s(g, { tone: ai(H.value.status) }, {
						default: h(() => [o(p(H.value.status), 1)]),
						_: 1
					}, 8, ["tone"]),
					a("span", {
						class: l(["server-detail__relay-indicator", { "server-detail__relay-indicator--active": H.value.relay_active }]),
						title: H.value.relay_active ? "Relay active" : "Relay inactive"
					}, [...c[6] ||= [a("span", { class: "server-detail__relay-dot" }, null, -1), o(" Relay ", -1)]], 10, D)
				])])]), a("dl", O, [
					a("div", k, [c[7] ||= a("dt", { class: "server-detail__info-label" }, "Last seen", -1), a("dd", A, p(Y(H.value.last_seen_at)), 1)]),
					H.value.hostname_candidates.length > 0 ? (u(), i("div", j, [c[8] ||= a("dt", { class: "server-detail__info-label" }, "Hostname options", -1), a("dd", M, [a("ul", N, [(u(!0), i(e, null, f(H.value.hostname_candidates, (e) => (u(), i("li", { key: e }, p(e), 1))), 128))])])])) : r("", !0),
					H.value.subdomain ? (u(), i("div", P, [c[9] ||= a("dt", { class: "server-detail__info-label" }, "Subdomain", -1), a("dd", F, p(H.value.subdomain), 1)])) : r("", !0),
					H.value.fqdn ? (u(), i("div", I, [c[10] ||= a("dt", { class: "server-detail__info-label" }, "FQDN", -1), a("dd", L, p(H.value.fqdn), 1)])) : r("", !0)
				])]),
				U.value ? (u(), i("article", R, [a("header", it, [c[12] ||= a("h2", {
					id: "relay-session-heading",
					class: "server-detail__card-title"
				}, "Relay session", -1), s(g, { tone: "success" }, {
					default: h(() => [...c[11] ||= [o("Active", -1)]]),
					_: 1
				})]), a("dl", at, [
					a("div", ot, [c[13] ||= a("dt", { class: "server-detail__info-label" }, "Hub node", -1), a("dd", st, p(U.value.worker_node), 1)]),
					a("div", ct, [c[14] ||= a("dt", { class: "server-detail__info-label" }, "Session opened", -1), a("dd", lt, p(U.value.opened_at === null ? "—" : X(U.value.opened_at)), 1)]),
					a("div", ut, [c[15] ||= a("dt", { class: "server-detail__info-label" }, "Data in", -1), a("dd", dt, p(Z(U.value.bytes_in)), 1)]),
					a("div", en, [c[16] ||= a("dt", { class: "server-detail__info-label" }, "Data out", -1), a("dd", tn, p(Z(U.value.bytes_out)), 1)]),
					a("div", nn, [c[17] ||= a("dt", { class: "server-detail__info-label" }, "Last frame", -1), a("dd", rn, p(U.value.last_frame_at === null ? "—" : X(U.value.last_frame_at)), 1)])
				])])) : (u(), i("article", an, [...c[18] ||= [a("header", { class: "server-detail__card-header" }, [a("h2", {
					id: "relay-session-heading",
					class: "server-detail__card-title"
				}, "Relay session")], -1), a("p", { class: "server-detail__empty-message" }, "No active relay session.", -1)]])),
				G.value && H.value.fqdn ? (u(), i("article", on, [a("header", z, [c[20] ||= a("h2", {
					id: "tls-status-heading",
					class: "server-detail__card-title"
				}, "TLS status", -1), a("div", sn, [s(g, { tone: G.value.provisioned ? "success" : "error" }, {
					default: h(() => [o(p(G.value.provisioned ? "Provisioned" : "Not provisioned"), 1)]),
					_: 1
				}, 8, ["tone"]), G.value.needs_renewal ? (u(), n(g, {
					key: 0,
					tone: "error"
				}, {
					default: h(() => [...c[19] ||= [o("Needs renewal", -1)]]),
					_: 1
				})) : r("", !0)])]), a("dl", cn, [
					a("div", ln, [c[21] ||= a("dt", { class: "server-detail__info-label" }, "Domain", -1), a("dd", un, p(H.value.fqdn), 1)]),
					a("div", dn, [c[22] ||= a("dt", { class: "server-detail__info-label" }, "Expiry", -1), a("dd", er, [a("span", { class: l({ "server-detail__expired": G.value.expiry_days_remaining <= 0 }) }, p(G.value.expiry_days_remaining > 0 ? `${m(ce)(G.value.expiry_days_remaining, "day", "days")} remaining` : "Expired!"), 3)])]),
					a("div", tr, [c[23] ||= a("dt", { class: "server-detail__info-label" }, "Certificate", -1), a("dd", nr, p(G.value.cert_path), 1)]),
					a("div", rr, [c[24] ||= a("dt", { class: "server-detail__info-label" }, "Key", -1), a("dd", ir, p(G.value.key_path), 1)])
				])])) : r("", !0),
				a("article", ar, [a("header", or, [a("div", sr, [c[25] ||= a("h2", {
					id: "heartbeat-heading",
					class: "server-detail__card-title"
				}, "Heartbeat history", -1), W.value.length > 5 ? (u(), n(_, {
					key: 0,
					variant: "ghost",
					size: "sm",
					onClick: c[2] ||= (e) => J.value = !J.value
				}, {
					default: h(() => [o(p(J.value ? "Show less" : `Show all (${W.value.length})`), 1)]),
					_: 1
				})) : r("", !0)])]), W.value.length === 0 ? (u(), i("div", cr, " No heartbeat history available. ")) : (u(), i("div", lr, [a("table", ur, [c[26] ||= a("thead", null, [a("tr", null, [
					a("th", { scope: "col" }, "Time"),
					a("th", { scope: "col" }, "Version"),
					a("th", { scope: "col" }, "Uptime"),
					a("th", { scope: "col" }, "Sessions"),
					a("th", { scope: "col" }, "Transcodes")
				])], -1), a("tbody", null, [(u(!0), i(e, null, f(oi.value, (e) => (u(), i("tr", { key: e.id }, [
					a("td", dr, p(Y(e.received_at)), 1),
					a("td", null, [s(g, { tone: "neutral" }, {
						default: h(() => [o(p(e.version), 1)]),
						_: 2
					}, 1024)]),
					a("td", ei, p(ii(e.uptime_seconds)), 1),
					a("td", ti, p(e.active_sessions), 1),
					a("td", ni, p(e.active_transcodes), 1)
				]))), 128))])])]))])
			])) : r("", !0)
		]));
	}
}), [["__scopeId", "data-v-a2028d23"]]);
export { V as default };

//# sourceMappingURL=ServerDetailPage-DGx5KwsC.js.map