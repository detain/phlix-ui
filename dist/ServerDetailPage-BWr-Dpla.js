import { F as e, i as t } from "./client-CUJH-9ca.js";
import { t as n } from "./Badge-DFbUExY4.js";
import { t as r } from "./Button-Cw7aBDq5.js";
import { t as i } from "./Skeleton-D_aTkTGr.js";
import { t as ee } from "./EmptyState-Cz57Fqfn.js";
import { t as te } from "./PageHint-7S_d7nxC.js";
import { t as a } from "./hubHelpLinks-BNMhK6oW.js";
import { c as ne, f as o } from "./messages-Ca6dwCDv.js";
import { Fragment as s, computed as re, createBlock as c, createCommentVNode as l, createElementBlock as u, createElementVNode as d, createTextVNode as f, createVNode as p, defineComponent as m, normalizeClass as h, onBeforeUnmount as ie, onMounted as ae, openBlock as g, ref as _, renderList as v, toDisplayString as y, unref as b, watch as oe, withCtx as x } from "vue";
// src/pages/ServerDetailPage.vue?vue&type=script&setup=true&lang.ts
var se = {
	class: "server-detail",
	"aria-labelledby": "server-detail-heading"
}, ce = { class: "server-detail__back" }, le = {
	key: 0,
	class: "server-detail__skeleton"
}, ue = { class: "server-detail__skeleton-card" }, de = { class: "server-detail__skeleton-card" }, fe = { class: "server-detail__skeleton-card" }, pe = { class: "server-detail__skeleton-card" }, me = {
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
}, z = { class: "server-detail__card-header" }, he = { class: "server-detail__info-list" }, ge = { class: "server-detail__info-row" }, _e = { class: "server-detail__info-value server-detail__mono" }, ve = { class: "server-detail__info-row" }, ye = { class: "server-detail__info-value" }, be = { class: "server-detail__info-row" }, xe = { class: "server-detail__info-value" }, Se = { class: "server-detail__info-row" }, Ce = { class: "server-detail__info-value" }, B = { class: "server-detail__info-row" }, we = { class: "server-detail__info-value" }, Te = {
	key: 1,
	class: "server-detail__card server-detail__card--muted",
	"aria-labelledby": "relay-session-heading"
}, Ee = {
	key: 2,
	class: "server-detail__card",
	"aria-labelledby": "tls-status-heading"
}, De = { class: "server-detail__card-header" }, Oe = { class: "server-detail__badges" }, ke = { class: "server-detail__info-list" }, Ae = { class: "server-detail__info-row" }, je = { class: "server-detail__info-value server-detail__mono" }, Me = { class: "server-detail__info-row" }, Ne = { class: "server-detail__info-value" }, Pe = { class: "server-detail__info-row" }, Fe = { class: "server-detail__info-value server-detail__mono server-detail__path" }, Ie = { class: "server-detail__info-row" }, Le = { class: "server-detail__info-value server-detail__mono server-detail__path" }, Re = {
	class: "server-detail__card",
	"aria-labelledby": "heartbeat-heading"
}, ze = { class: "server-detail__card-header" }, Be = { class: "server-detail__card-title-row" }, Ve = {
	key: 0,
	class: "server-detail__empty-message"
}, He = {
	key: 1,
	class: "server-detail__table-wrap"
}, Ue = {
	class: "server-detail__table",
	"aria-label": "Heartbeat history"
}, We = { class: "server-detail__date" }, Ge = { class: "server-detail__uptime" }, Ke = { class: "server-detail__num" }, qe = { class: "server-detail__num" }, V = /*#__PURE__*/ o(/* @__PURE__ */ m({
	__name: "ServerDetailPage",
	props: {
		client: {},
		id: {}
	},
	setup(o) {
		let m = o, V = m.client ?? t, H = _(null), U = _(null), W = _([]), G = _(null), K = _(!0), q = _(null), J = _(!1);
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
		function Je(e) {
			let t = Math.floor(e / 86400), n = Math.floor(e % 86400 / 3600), r = Math.floor(e % 3600 / 60), i = [];
			return t > 0 && i.push(`${t}d`), n > 0 && i.push(`${n}h`), (r > 0 || i.length === 0) && i.push(`${r}m`), i.join(" ");
		}
		function Ye(e) {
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
		async function $(t = !1) {
			let n = ++Q;
			t && (K.value = !0), q.value = null;
			try {
				let e = await V.get(`/api/v1/me/servers/${m.id}`);
				if (n !== Q) return;
				H.value = e.server, U.value = e.relay_session ?? null, W.value = e.heartbeat_history ?? [], G.value = e.tls_status ?? null;
			} catch (t) {
				if (n !== Q) return;
				q.value = e(t, "Failed to load server details.");
			} finally {
				t && n === Q && (K.value = !1);
			}
		}
		oe(() => m.id, () => {
			$(!0);
		}), ie(() => {
			Q += 1;
		});
		let Xe = re(() => J.value ? W.value : W.value.slice(0, 5));
		return ae(() => $(!0)), (e, t) => (g(), u("section", se, [
			d("div", ce, [p(r, {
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
			K.value ? (g(), u("div", le, [
				d("div", ue, [p(i, {
					variant: "text",
					lines: 4
				})]),
				d("div", de, [p(i, {
					variant: "text",
					lines: 4
				})]),
				d("div", fe, [p(i, {
					variant: "text",
					lines: 4
				})]),
				d("div", pe, [p(i, {
					variant: "text",
					lines: 4
				})])
			])) : q.value ? (g(), c(ee, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load server details",
				description: q.value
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
			}, 8, ["description"])) : H.value ? (g(), u("div", me, [
				d("article", S, [d("header", C, [d("div", w, [d("h1", T, y(H.value.server_name), 1), d("div", E, [
					p(n, { tone: "neutral" }, {
						default: x(() => [f(y(H.value.version), 1)]),
						_: 1
					}),
					p(n, { tone: Ye(H.value.status) }, {
						default: x(() => [f(y(H.value.status), 1)]),
						_: 1
					}, 8, ["tone"]),
					d("span", {
						class: h(["server-detail__relay-indicator", { "server-detail__relay-indicator--active": H.value.relay_active }]),
						title: H.value.relay_active ? "Relay active" : "Relay inactive"
					}, [...t[6] ||= [d("span", { class: "server-detail__relay-dot" }, null, -1), f(" Relay ", -1)]], 10, D)
				])])]), d("dl", O, [
					d("div", k, [t[7] ||= d("dt", { class: "server-detail__info-label" }, "Last seen", -1), d("dd", A, y(Y(H.value.last_seen_at)), 1)]),
					H.value.hostname_candidates.length > 0 ? (g(), u("div", j, [t[8] ||= d("dt", { class: "server-detail__info-label" }, "Hostname candidates", -1), d("dd", M, [d("ul", N, [(g(!0), u(s, null, v(H.value.hostname_candidates, (e) => (g(), u("li", { key: e }, y(e), 1))), 128))])])])) : l("", !0),
					H.value.subdomain ? (g(), u("div", P, [t[9] ||= d("dt", { class: "server-detail__info-label" }, "Subdomain", -1), d("dd", F, y(H.value.subdomain), 1)])) : l("", !0),
					H.value.fqdn ? (g(), u("div", I, [t[10] ||= d("dt", { class: "server-detail__info-label" }, "FQDN", -1), d("dd", L, y(H.value.fqdn), 1)])) : l("", !0)
				])]),
				U.value ? (g(), u("article", R, [d("header", z, [t[12] ||= d("h2", {
					id: "relay-session-heading",
					class: "server-detail__card-title"
				}, "Relay Session", -1), p(n, { tone: "success" }, {
					default: x(() => [...t[11] ||= [f("Active", -1)]]),
					_: 1
				})]), d("dl", he, [
					d("div", ge, [t[13] ||= d("dt", { class: "server-detail__info-label" }, "Worker node", -1), d("dd", _e, y(U.value.worker_node), 1)]),
					d("div", ve, [t[14] ||= d("dt", { class: "server-detail__info-label" }, "Session opened", -1), d("dd", ye, y(U.value.opened_at === null ? "—" : X(U.value.opened_at)), 1)]),
					d("div", be, [t[15] ||= d("dt", { class: "server-detail__info-label" }, "Data in", -1), d("dd", xe, y(Z(U.value.bytes_in)), 1)]),
					d("div", Se, [t[16] ||= d("dt", { class: "server-detail__info-label" }, "Data out", -1), d("dd", Ce, y(Z(U.value.bytes_out)), 1)]),
					d("div", B, [t[17] ||= d("dt", { class: "server-detail__info-label" }, "Last frame", -1), d("dd", we, y(U.value.last_frame_at === null ? "—" : X(U.value.last_frame_at)), 1)])
				])])) : (g(), u("article", Te, [...t[18] ||= [d("header", { class: "server-detail__card-header" }, [d("h2", {
					id: "relay-session-heading",
					class: "server-detail__card-title"
				}, "Relay Session")], -1), d("p", { class: "server-detail__empty-message" }, "No active relay session.", -1)]])),
				G.value && H.value.fqdn ? (g(), u("article", Ee, [d("header", De, [t[20] ||= d("h2", {
					id: "tls-status-heading",
					class: "server-detail__card-title"
				}, "TLS Status", -1), d("div", Oe, [p(n, { tone: G.value.provisioned ? "success" : "error" }, {
					default: x(() => [f(y(G.value.provisioned ? "Provisioned" : "Not provisioned"), 1)]),
					_: 1
				}, 8, ["tone"]), G.value.needs_renewal ? (g(), c(n, {
					key: 0,
					tone: "error"
				}, {
					default: x(() => [...t[19] ||= [f("Needs renewal", -1)]]),
					_: 1
				})) : l("", !0)])]), d("dl", ke, [
					d("div", Ae, [t[21] ||= d("dt", { class: "server-detail__info-label" }, "Domain", -1), d("dd", je, y(H.value.fqdn), 1)]),
					d("div", Me, [t[22] ||= d("dt", { class: "server-detail__info-label" }, "Expiry", -1), d("dd", Ne, [d("span", { class: h({ "server-detail__expired": G.value.expiry_days_remaining <= 0 }) }, y(G.value.expiry_days_remaining > 0 ? `${b(ne)(G.value.expiry_days_remaining, "day", "days")} remaining` : "Expired!"), 3)])]),
					d("div", Pe, [t[23] ||= d("dt", { class: "server-detail__info-label" }, "Certificate", -1), d("dd", Fe, y(G.value.cert_path), 1)]),
					d("div", Ie, [t[24] ||= d("dt", { class: "server-detail__info-label" }, "Key", -1), d("dd", Le, y(G.value.key_path), 1)])
				])])) : l("", !0),
				d("article", Re, [d("header", ze, [d("div", Be, [t[25] ||= d("h2", {
					id: "heartbeat-heading",
					class: "server-detail__card-title"
				}, "Heartbeat History", -1), W.value.length > 5 ? (g(), c(r, {
					key: 0,
					variant: "ghost",
					size: "sm",
					onClick: t[2] ||= (e) => J.value = !J.value
				}, {
					default: x(() => [f(y(J.value ? "Show less" : `Show all (${W.value.length})`), 1)]),
					_: 1
				})) : l("", !0)])]), W.value.length === 0 ? (g(), u("div", Ve, " No heartbeat history available. ")) : (g(), u("div", He, [d("table", Ue, [t[26] ||= d("thead", null, [d("tr", null, [
					d("th", { scope: "col" }, "Time"),
					d("th", { scope: "col" }, "Version"),
					d("th", { scope: "col" }, "Uptime"),
					d("th", { scope: "col" }, "Sessions"),
					d("th", { scope: "col" }, "Transcodes")
				])], -1), d("tbody", null, [(g(!0), u(s, null, v(Xe.value, (e) => (g(), u("tr", { key: e.id }, [
					d("td", We, y(Y(e.received_at)), 1),
					d("td", null, [p(n, { tone: "neutral" }, {
						default: x(() => [f(y(e.version), 1)]),
						_: 2
					}, 1024)]),
					d("td", Ge, y(Je(e.uptime_seconds)), 1),
					d("td", Ke, y(e.active_sessions), 1),
					d("td", qe, y(e.active_transcodes), 1)
				]))), 128))])])]))])
			])) : l("", !0)
		]));
	}
}), [["__scopeId", "data-v-9aa94f00"]]);
export { V as default };

//# sourceMappingURL=ServerDetailPage-BWr-Dpla.js.map