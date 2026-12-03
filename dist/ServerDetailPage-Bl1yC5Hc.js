import { F as e, i as t } from "./client-BnjOmKxh.js";
import { t as n } from "./Badge-DFbUExY4.js";
import { t as r } from "./Button-Cw7aBDq5.js";
import { t as i } from "./Skeleton-D_aTkTGr.js";
import { t as ee } from "./EmptyState-Cz57Fqfn.js";
import { t as te } from "./PageHint-7S_d7nxC.js";
import { t as a } from "./hubHelpLinks-BNMhK6oW.js";
import { c as ne, f as o } from "./messages-Ca6dwCDv.js";
import { Fragment as s, computed as re, createBlock as c, createCommentVNode as l, createElementBlock as u, createElementVNode as d, createTextVNode as f, createVNode as p, defineComponent as m, normalizeClass as h, onMounted as ie, openBlock as g, ref as _, renderList as v, toDisplayString as y, unref as b, withCtx as x } from "vue";
// src/pages/ServerDetailPage.vue?vue&type=script&setup=true&lang.ts
var ae = {
	class: "server-detail",
	"aria-labelledby": "server-detail-heading"
}, oe = { class: "server-detail__back" }, se = {
	key: 0,
	class: "server-detail__skeleton"
}, ce = { class: "server-detail__skeleton-card" }, le = { class: "server-detail__skeleton-card" }, ue = { class: "server-detail__skeleton-card" }, de = { class: "server-detail__skeleton-card" }, fe = {
	key: 2,
	class: "server-detail__content"
}, pe = {
	class: "server-detail__card",
	"aria-labelledby": "server-info-heading"
}, S = { class: "server-detail__card-header" }, C = { class: "server-detail__card-title-row" }, w = {
	id: "server-info-heading",
	class: "server-detail__card-title"
}, T = { class: "server-detail__badges" }, E = ["title"], D = { class: "server-detail__info-list" }, O = { class: "server-detail__info-row" }, k = { class: "server-detail__info-value" }, A = {
	key: 0,
	class: "server-detail__info-row"
}, j = { class: "server-detail__info-value" }, M = { class: "server-detail__hostnames" }, N = {
	key: 1,
	class: "server-detail__info-row"
}, P = { class: "server-detail__info-value server-detail__mono" }, F = {
	key: 2,
	class: "server-detail__info-row"
}, I = { class: "server-detail__info-value server-detail__mono" }, L = {
	key: 0,
	class: "server-detail__card",
	"aria-labelledby": "relay-session-heading"
}, R = { class: "server-detail__card-header" }, z = { class: "server-detail__info-list" }, B = { class: "server-detail__info-row" }, me = { class: "server-detail__info-value server-detail__mono" }, he = { class: "server-detail__info-row" }, ge = { class: "server-detail__info-value" }, _e = { class: "server-detail__info-row" }, ve = { class: "server-detail__info-value" }, ye = { class: "server-detail__info-row" }, be = { class: "server-detail__info-value" }, xe = { class: "server-detail__info-row" }, Se = { class: "server-detail__info-value" }, Ce = {
	key: 1,
	class: "server-detail__card server-detail__card--muted",
	"aria-labelledby": "relay-session-heading"
}, V = {
	key: 2,
	class: "server-detail__card",
	"aria-labelledby": "tls-status-heading"
}, we = { class: "server-detail__card-header" }, Te = { class: "server-detail__badges" }, Ee = { class: "server-detail__info-list" }, De = { class: "server-detail__info-row" }, Oe = { class: "server-detail__info-value server-detail__mono" }, ke = { class: "server-detail__info-row" }, Ae = { class: "server-detail__info-value" }, je = { class: "server-detail__info-row" }, Me = { class: "server-detail__info-value server-detail__mono server-detail__path" }, Ne = { class: "server-detail__info-row" }, Pe = { class: "server-detail__info-value server-detail__mono server-detail__path" }, Fe = {
	class: "server-detail__card",
	"aria-labelledby": "heartbeat-heading"
}, Ie = { class: "server-detail__card-header" }, Le = { class: "server-detail__card-title-row" }, Re = {
	key: 0,
	class: "server-detail__empty-message"
}, ze = {
	key: 1,
	class: "server-detail__table-wrap"
}, Be = {
	class: "server-detail__table",
	"aria-label": "Heartbeat history"
}, Ve = { class: "server-detail__date" }, He = { class: "server-detail__uptime" }, Ue = { class: "server-detail__num" }, We = { class: "server-detail__num" }, H = /*#__PURE__*/ o(/* @__PURE__ */ m({
	__name: "ServerDetailPage",
	props: {
		client: {},
		id: {}
	},
	setup(o) {
		let m = o, H = m.client ?? t, U = _(null), W = _(null), G = _([]), K = _(null), q = _(!0), J = _(null), Y = _(!1);
		function X(e) {
			return (/* @__PURE__ */ new Date(e * 1e3)).toLocaleString();
		}
		function Z(e) {
			let t = Math.floor(Date.now() / 1e3) - e;
			return t < 60 ? `${t}s ago` : t < 3600 ? `${Math.floor(t / 60)}m ago` : t < 86400 ? `${Math.floor(t / 3600)}h ago` : `${Math.floor(t / 86400)}d ago`;
		}
		function Q(e) {
			return e < 1048576 ? `${Math.round(e / 1024)} KB` : `${Math.round(e / 1024 / 1024 * 100) / 100} MB`;
		}
		function Ge(e) {
			let t = Math.floor(e / 86400), n = Math.floor(e % 86400 / 3600), r = Math.floor(e % 3600 / 60), i = [];
			return t > 0 && i.push(`${t}d`), n > 0 && i.push(`${n}h`), (r > 0 || i.length === 0) && i.push(`${r}m`), i.join(" ");
		}
		function Ke(e) {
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
		async function $(t = !1) {
			t && (q.value = !0), J.value = null;
			try {
				let e = await H.get(`/api/v1/me/servers/${m.id}`);
				U.value = e.server, W.value = e.relay_session ?? null, G.value = e.heartbeat_history ?? [], K.value = e.tls_status ?? null;
			} catch (t) {
				J.value = e(t, "Failed to load server details.");
			} finally {
				t && (q.value = !1);
			}
		}
		let qe = re(() => Y.value ? G.value : G.value.slice(0, 5));
		return ie(() => $(!0)), (e, t) => (g(), u("section", ae, [
			d("div", oe, [p(r, {
				variant: "ghost",
				size: "sm",
				"left-icon": "chevron-left",
				onClick: t[0] ||= (t) => e.$router.push("/app/servers")
			}, {
				default: x(() => [...t[3] ||= [f(" Back to My servers ", -1)]]),
				_: 1
			})]),
			p(te, {
				links: b(a)["server-detail"].links,
				details: b(a)["server-detail"].details
			}, {
				default: x(() => [...t[4] ||= [
					f(" One server’s status in detail: its version and reachability, the current ", -1),
					d("strong", null, "relay session", -1),
					f(" if a tunnel is open, TLS status, and the recent ", -1),
					d("strong", null, "heartbeat history", -1),
					f(" the hub uses to decide whether it is online. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			q.value ? (g(), u("div", se, [
				d("div", ce, [p(i, {
					variant: "text",
					lines: 4
				})]),
				d("div", le, [p(i, {
					variant: "text",
					lines: 4
				})]),
				d("div", ue, [p(i, {
					variant: "text",
					lines: 4
				})]),
				d("div", de, [p(i, {
					variant: "text",
					lines: 4
				})])
			])) : J.value ? (g(), c(ee, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load server details",
				description: J.value
			}, {
				actions: x(() => [p(r, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: t[1] ||= (e) => $(!0)
				}, {
					default: x(() => [...t[5] ||= [f("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : U.value ? (g(), u("div", fe, [
				d("article", pe, [d("header", S, [d("div", C, [d("h1", w, y(U.value.server_name), 1), d("div", T, [
					p(n, { tone: "neutral" }, {
						default: x(() => [f(y(U.value.version), 1)]),
						_: 1
					}),
					p(n, { tone: Ke(U.value.status) }, {
						default: x(() => [f(y(U.value.status), 1)]),
						_: 1
					}, 8, ["tone"]),
					d("span", {
						class: h(["server-detail__relay-indicator", { "server-detail__relay-indicator--active": U.value.relay_active }]),
						title: U.value.relay_active ? "Relay active" : "Relay inactive"
					}, [...t[6] ||= [d("span", { class: "server-detail__relay-dot" }, null, -1), f(" Relay ", -1)]], 10, E)
				])])]), d("dl", D, [
					d("div", O, [t[7] ||= d("dt", { class: "server-detail__info-label" }, "Last seen", -1), d("dd", k, y(X(U.value.last_seen_at)), 1)]),
					U.value.hostname_candidates.length > 0 ? (g(), u("div", A, [t[8] ||= d("dt", { class: "server-detail__info-label" }, "Hostname candidates", -1), d("dd", j, [d("ul", M, [(g(!0), u(s, null, v(U.value.hostname_candidates, (e) => (g(), u("li", { key: e }, y(e), 1))), 128))])])])) : l("", !0),
					U.value.subdomain ? (g(), u("div", N, [t[9] ||= d("dt", { class: "server-detail__info-label" }, "Subdomain", -1), d("dd", P, y(U.value.subdomain), 1)])) : l("", !0),
					U.value.fqdn ? (g(), u("div", F, [t[10] ||= d("dt", { class: "server-detail__info-label" }, "FQDN", -1), d("dd", I, y(U.value.fqdn), 1)])) : l("", !0)
				])]),
				W.value ? (g(), u("article", L, [d("header", R, [t[12] ||= d("h2", {
					id: "relay-session-heading",
					class: "server-detail__card-title"
				}, "Relay Session", -1), p(n, { tone: "success" }, {
					default: x(() => [...t[11] ||= [f("Active", -1)]]),
					_: 1
				})]), d("dl", z, [
					d("div", B, [t[13] ||= d("dt", { class: "server-detail__info-label" }, "Worker node", -1), d("dd", me, y(W.value.worker_node), 1)]),
					d("div", he, [t[14] ||= d("dt", { class: "server-detail__info-label" }, "Session opened", -1), d("dd", ge, y(W.value.opened_at === null ? "—" : Z(W.value.opened_at)), 1)]),
					d("div", _e, [t[15] ||= d("dt", { class: "server-detail__info-label" }, "Data in", -1), d("dd", ve, y(Q(W.value.bytes_in)), 1)]),
					d("div", ye, [t[16] ||= d("dt", { class: "server-detail__info-label" }, "Data out", -1), d("dd", be, y(Q(W.value.bytes_out)), 1)]),
					d("div", xe, [t[17] ||= d("dt", { class: "server-detail__info-label" }, "Last frame", -1), d("dd", Se, y(W.value.last_frame_at === null ? "—" : Z(W.value.last_frame_at)), 1)])
				])])) : (g(), u("article", Ce, [...t[18] ||= [d("header", { class: "server-detail__card-header" }, [d("h2", {
					id: "relay-session-heading",
					class: "server-detail__card-title"
				}, "Relay Session")], -1), d("p", { class: "server-detail__empty-message" }, "No active relay session.", -1)]])),
				K.value && U.value.fqdn ? (g(), u("article", V, [d("header", we, [t[20] ||= d("h2", {
					id: "tls-status-heading",
					class: "server-detail__card-title"
				}, "TLS Status", -1), d("div", Te, [p(n, { tone: K.value.provisioned ? "success" : "error" }, {
					default: x(() => [f(y(K.value.provisioned ? "Provisioned" : "Not provisioned"), 1)]),
					_: 1
				}, 8, ["tone"]), K.value.needs_renewal ? (g(), c(n, {
					key: 0,
					tone: "error"
				}, {
					default: x(() => [...t[19] ||= [f("Needs renewal", -1)]]),
					_: 1
				})) : l("", !0)])]), d("dl", Ee, [
					d("div", De, [t[21] ||= d("dt", { class: "server-detail__info-label" }, "Domain", -1), d("dd", Oe, y(U.value.fqdn), 1)]),
					d("div", ke, [t[22] ||= d("dt", { class: "server-detail__info-label" }, "Expiry", -1), d("dd", Ae, [d("span", { class: h({ "server-detail__expired": K.value.expiry_days_remaining <= 0 }) }, y(K.value.expiry_days_remaining > 0 ? `${b(ne)(K.value.expiry_days_remaining, "day", "days")} remaining` : "Expired!"), 3)])]),
					d("div", je, [t[23] ||= d("dt", { class: "server-detail__info-label" }, "Certificate", -1), d("dd", Me, y(K.value.cert_path), 1)]),
					d("div", Ne, [t[24] ||= d("dt", { class: "server-detail__info-label" }, "Key", -1), d("dd", Pe, y(K.value.key_path), 1)])
				])])) : l("", !0),
				d("article", Fe, [d("header", Ie, [d("div", Le, [t[25] ||= d("h2", {
					id: "heartbeat-heading",
					class: "server-detail__card-title"
				}, "Heartbeat History", -1), G.value.length > 5 ? (g(), c(r, {
					key: 0,
					variant: "ghost",
					size: "sm",
					onClick: t[2] ||= (e) => Y.value = !Y.value
				}, {
					default: x(() => [f(y(Y.value ? "Show less" : `Show all (${G.value.length})`), 1)]),
					_: 1
				})) : l("", !0)])]), G.value.length === 0 ? (g(), u("div", Re, " No heartbeat history available. ")) : (g(), u("div", ze, [d("table", Be, [t[26] ||= d("thead", null, [d("tr", null, [
					d("th", { scope: "col" }, "Time"),
					d("th", { scope: "col" }, "Version"),
					d("th", { scope: "col" }, "Uptime"),
					d("th", { scope: "col" }, "Sessions"),
					d("th", { scope: "col" }, "Transcodes")
				])], -1), d("tbody", null, [(g(!0), u(s, null, v(qe.value, (e) => (g(), u("tr", { key: e.id }, [
					d("td", Ve, y(X(e.received_at)), 1),
					d("td", null, [p(n, { tone: "neutral" }, {
						default: x(() => [f(y(e.version), 1)]),
						_: 2
					}, 1024)]),
					d("td", He, y(Ge(e.uptime_seconds)), 1),
					d("td", Ue, y(e.active_sessions), 1),
					d("td", We, y(e.active_transcodes), 1)
				]))), 128))])])]))])
			])) : l("", !0)
		]));
	}
}), [["__scopeId", "data-v-5d2f8ebf"]]);
export { H as default };

//# sourceMappingURL=ServerDetailPage-Bl1yC5Hc.js.map