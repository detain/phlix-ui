import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as ee, normalizeClass as l, onBeforeUnmount as te, onMounted as ne, openBlock as u, ref as d, renderList as f, toDisplayString as p, unref as m, watch as re, withCtx as h } from "vue";
import { i as ie } from "./client-BX-_lJa2.js";
import { r as ae } from "./wireErrors-DwE17KLg.js";
import { n as oe } from "./useMessages-jvpG1uPT.js";
import { t as g } from "./Badge-CU4oiu5A.js";
import { t as _ } from "./Button-CvISsL1K.js";
import { t as v } from "./Skeleton-BYvmo4Wh.js";
import { t as se } from "./EmptyState-C0b6xKuh.js";
import { t as ce } from "./PageHint-CisNonli.js";
import { t as y } from "./hubHelpLinks-D0zq6Fpj.js";
import { c as le } from "./messages-BSikB7pl.js";
import { t as b } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/ServerDetailPage.vue?vue&type=script&setup=true&lang.ts
var ue = {
	class: "server-detail",
	"aria-labelledby": "server-detail-heading"
}, de = { class: "server-detail__back" }, et = {
	key: 0,
	class: "server-detail__skeleton"
}, tt = { class: "server-detail__skeleton-card" }, nt = { class: "server-detail__skeleton-card" }, rt = { class: "server-detail__skeleton-card" }, x = { class: "server-detail__skeleton-card" }, S = {
	key: 2,
	class: "server-detail__content"
}, C = {
	class: "server-detail__card",
	"aria-labelledby": "server-info-heading"
}, w = { class: "server-detail__card-header" }, T = { class: "server-detail__card-title-row" }, E = {
	id: "server-info-heading",
	class: "server-detail__card-title"
}, D = { class: "server-detail__badges" }, O = ["title"], k = { class: "server-detail__info-list" }, A = { class: "server-detail__info-row" }, j = { class: "server-detail__info-value" }, M = {
	key: 0,
	class: "server-detail__info-row"
}, N = { class: "server-detail__info-value" }, P = { class: "server-detail__hostnames" }, F = {
	key: 1,
	class: "server-detail__info-row"
}, I = { class: "server-detail__info-value server-detail__mono" }, L = {
	key: 2,
	class: "server-detail__info-row"
}, R = { class: "server-detail__info-value server-detail__mono" }, it = {
	key: 0,
	class: "server-detail__card",
	"aria-labelledby": "relay-session-heading"
}, at = { class: "server-detail__card-header" }, ot = { class: "server-detail__info-list" }, st = { class: "server-detail__info-row" }, ct = { class: "server-detail__info-value server-detail__mono" }, lt = { class: "server-detail__info-row" }, ut = { class: "server-detail__info-value" }, dt = { class: "server-detail__info-row" }, en = { class: "server-detail__info-value" }, tn = { class: "server-detail__info-row" }, nn = { class: "server-detail__info-value" }, rn = { class: "server-detail__info-row" }, an = { class: "server-detail__info-value" }, on = {
	key: 1,
	class: "server-detail__card server-detail__card--muted",
	"aria-labelledby": "relay-session-heading"
}, sn = {
	key: 2,
	class: "server-detail__card",
	"aria-labelledby": "tls-status-heading"
}, cn = { class: "server-detail__card-header" }, ln = { class: "server-detail__badges" }, un = { class: "server-detail__info-list" }, z = { class: "server-detail__info-row" }, dn = { class: "server-detail__info-value server-detail__mono" }, er = { class: "server-detail__info-row" }, tr = { class: "server-detail__info-value" }, nr = { class: "server-detail__info-row" }, rr = { class: "server-detail__info-value server-detail__mono server-detail__path" }, ir = { class: "server-detail__info-row" }, ar = { class: "server-detail__info-value server-detail__mono server-detail__path" }, or = {
	class: "server-detail__card",
	"aria-labelledby": "heartbeat-heading"
}, sr = { class: "server-detail__card-header" }, cr = { class: "server-detail__card-title-row" }, lr = {
	key: 0,
	class: "server-detail__empty-message"
}, ur = {
	key: 1,
	class: "server-detail__table-wrap"
}, dr = {
	class: "server-detail__table",
	"aria-label": "Heartbeat history"
}, ei = { class: "server-detail__date" }, ti = { class: "server-detail__uptime" }, ni = { class: "server-detail__num" }, ri = { class: "server-detail__num" }, B = "Couldn’t load server details", V = /*#__PURE__*/ b(/* @__PURE__ */ c({
	__name: "ServerDetailPage",
	props: {
		client: {},
		id: {}
	},
	setup(c) {
		let b = ee("phlixConfig", null), V = c, ii = V.client ?? ie, { t: ai } = oe(), H = d(null), U = d(null), W = d([]), G = d(null), K = d(!0), q = d(null), J = d(!1);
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
		function oi(e) {
			let t = Math.floor(e / 86400), n = Math.floor(e % 86400 / 3600), r = Math.floor(e % 3600 / 60), i = [];
			return t > 0 && i.push(`${t}d`), n > 0 && i.push(`${n}h`), (r > 0 || i.length === 0) && i.push(`${r}m`), i.join(" ");
		}
		let si = [
			"online",
			"offline",
			"claiming",
			"disabled"
		], ci = {
			online: "servers.statusOnline",
			offline: "servers.statusOffline",
			claiming: "servers.statusClaiming",
			disabled: "servers.statusDisabled"
		};
		function li(e) {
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
				let e = await ii.get(`/api/v1/me/servers/${V.id}`);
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
		let ui = t(() => J.value ? W.value : W.value.slice(0, 5));
		return ne(() => $(!0)), (t, c) => (u(), i("section", ue, [
			a("div", de, [s(_, {
				variant: "ghost",
				size: "sm",
				"left-icon": "chevron-left",
				onClick: c[0] ||= (e) => t.$router.push("/app/servers")
			}, {
				default: h(() => [...c[3] ||= [o(" Back to my servers ", -1)]]),
				_: 1
			})]),
			s(ce, {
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
			K.value ? (u(), i("div", et, [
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
				})]),
				a("div", x, [s(v, {
					variant: "text",
					lines: 4
				})])
			])) : q.value ? (u(), n(se, {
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
			}, 8, ["description"])) : H.value ? (u(), i("div", S, [
				a("article", C, [a("header", w, [a("div", T, [a("h1", E, p(H.value.server_name), 1), a("div", D, [
					s(g, { tone: "neutral" }, {
						default: h(() => [o(p(H.value.version), 1)]),
						_: 1
					}),
					s(g, { tone: li(H.value.status) }, {
						default: h(() => {
							var e;
							return [o(p((e = H.value.status, function(e) {
								return si.some((t) => t === e);
							}(e) ? ai(ci[e]) : e)), 1)];
						}),
						_: 1
					}, 8, ["tone"]),
					a("span", {
						class: l(["server-detail__relay-indicator", { "server-detail__relay-indicator--active": H.value.relay_active }]),
						title: H.value.relay_active ? "Relay active" : "Relay inactive"
					}, [...c[6] ||= [a("span", { class: "server-detail__relay-dot" }, null, -1), o(" Relay ", -1)]], 10, O)
				])])]), a("dl", k, [
					a("div", A, [c[7] ||= a("dt", { class: "server-detail__info-label" }, "Last seen", -1), a("dd", j, p(Y(H.value.last_seen_at)), 1)]),
					H.value.hostname_candidates.length > 0 ? (u(), i("div", M, [c[8] ||= a("dt", { class: "server-detail__info-label" }, "Hostname options", -1), a("dd", N, [a("ul", P, [(u(!0), i(e, null, f(H.value.hostname_candidates, (e) => (u(), i("li", { key: e }, p(e), 1))), 128))])])])) : r("", !0),
					H.value.subdomain ? (u(), i("div", F, [c[9] ||= a("dt", { class: "server-detail__info-label" }, "Subdomain", -1), a("dd", I, p(H.value.subdomain), 1)])) : r("", !0),
					H.value.fqdn ? (u(), i("div", L, [c[10] ||= a("dt", { class: "server-detail__info-label" }, "FQDN", -1), a("dd", R, p(H.value.fqdn), 1)])) : r("", !0)
				])]),
				U.value ? (u(), i("article", it, [a("header", at, [c[12] ||= a("h2", {
					id: "relay-session-heading",
					class: "server-detail__card-title"
				}, "Relay session", -1), s(g, { tone: "success" }, {
					default: h(() => [...c[11] ||= [o("Active", -1)]]),
					_: 1
				})]), a("dl", ot, [
					a("div", st, [c[13] ||= a("dt", { class: "server-detail__info-label" }, "Hub node", -1), a("dd", ct, p(U.value.worker_node), 1)]),
					a("div", lt, [c[14] ||= a("dt", { class: "server-detail__info-label" }, "Session opened", -1), a("dd", ut, p(U.value.opened_at === null ? "—" : X(U.value.opened_at)), 1)]),
					a("div", dt, [c[15] ||= a("dt", { class: "server-detail__info-label" }, "Data in", -1), a("dd", en, p(Z(U.value.bytes_in)), 1)]),
					a("div", tn, [c[16] ||= a("dt", { class: "server-detail__info-label" }, "Data out", -1), a("dd", nn, p(Z(U.value.bytes_out)), 1)]),
					a("div", rn, [c[17] ||= a("dt", { class: "server-detail__info-label" }, "Last frame", -1), a("dd", an, p(U.value.last_frame_at === null ? "—" : X(U.value.last_frame_at)), 1)])
				])])) : (u(), i("article", on, [...c[18] ||= [a("header", { class: "server-detail__card-header" }, [a("h2", {
					id: "relay-session-heading",
					class: "server-detail__card-title"
				}, "Relay session")], -1), a("p", { class: "server-detail__empty-message" }, "No active relay session.", -1)]])),
				G.value && H.value.fqdn ? (u(), i("article", sn, [a("header", cn, [c[20] ||= a("h2", {
					id: "tls-status-heading",
					class: "server-detail__card-title"
				}, "TLS status", -1), a("div", ln, [s(g, { tone: G.value.provisioned ? "success" : "error" }, {
					default: h(() => [o(p(G.value.provisioned ? "Provisioned" : "Not provisioned"), 1)]),
					_: 1
				}, 8, ["tone"]), G.value.needs_renewal ? (u(), n(g, {
					key: 0,
					tone: "error"
				}, {
					default: h(() => [...c[19] ||= [o("Needs renewal", -1)]]),
					_: 1
				})) : r("", !0)])]), a("dl", un, [
					a("div", z, [c[21] ||= a("dt", { class: "server-detail__info-label" }, "Domain", -1), a("dd", dn, p(H.value.fqdn), 1)]),
					a("div", er, [c[22] ||= a("dt", { class: "server-detail__info-label" }, "Expiry", -1), a("dd", tr, [a("span", { class: l({ "server-detail__expired": G.value.expiry_days_remaining <= 0 }) }, p(G.value.expiry_days_remaining > 0 ? `${m(le)(G.value.expiry_days_remaining, "day", "days")} remaining` : "Expired!"), 3)])]),
					a("div", nr, [c[23] ||= a("dt", { class: "server-detail__info-label" }, "Certificate", -1), a("dd", rr, p(G.value.cert_path), 1)]),
					a("div", ir, [c[24] ||= a("dt", { class: "server-detail__info-label" }, "Key", -1), a("dd", ar, p(G.value.key_path), 1)])
				])])) : r("", !0),
				a("article", or, [a("header", sr, [a("div", cr, [c[25] ||= a("h2", {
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
				})) : r("", !0)])]), W.value.length === 0 ? (u(), i("div", lr, " No heartbeat history available. ")) : (u(), i("div", ur, [a("table", dr, [c[26] ||= a("thead", null, [a("tr", null, [
					a("th", { scope: "col" }, "Time"),
					a("th", { scope: "col" }, "Version"),
					a("th", { scope: "col" }, "Uptime"),
					a("th", { scope: "col" }, "Sessions"),
					a("th", { scope: "col" }, "Transcodes")
				])], -1), a("tbody", null, [(u(!0), i(e, null, f(ui.value, (e) => (u(), i("tr", { key: e.id }, [
					a("td", ei, p(Y(e.received_at)), 1),
					a("td", null, [s(g, { tone: "neutral" }, {
						default: h(() => [o(p(e.version), 1)]),
						_: 2
					}, 1024)]),
					a("td", ti, p(oi(e.uptime_seconds)), 1),
					a("td", ni, p(e.active_sessions), 1),
					a("td", ri, p(e.active_transcodes), 1)
				]))), 128))])])]))])
			])) : r("", !0)
		]));
	}
}), [["__scopeId", "data-v-de02fe80"]]);
export { V as default };

//# sourceMappingURL=ServerDetailPage-CSydiiEb.js.map