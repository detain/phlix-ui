import { i as e } from "./client-CeOWigCl.js";
import { r as t } from "./wireErrors-D3U4fL0a.js";
import { t as n } from "./Badge-Ig175Oq8.js";
import { t as r } from "./Button-BL2R8l_1.js";
import { t as i } from "./Skeleton-DZ88oZf2.js";
import { t as ee } from "./EmptyState-Bb6NljWZ.js";
import { t as te } from "./PageHint-C5JRxIfZ.js";
import { t as a } from "./hubHelpLinks-BNMhK6oW.js";
import { c as ne, f as o } from "./messages-DJWXoUr6.js";
import { Fragment as s, computed as re, createBlock as c, createCommentVNode as l, createElementBlock as u, createElementVNode as d, createTextVNode as f, createVNode as p, defineComponent as m, inject as ie, normalizeClass as h, onBeforeUnmount as ae, onMounted as oe, openBlock as g, ref as _, renderList as v, toDisplayString as y, unref as b, watch as se, withCtx as x } from "vue";
// src/pages/ServerDetailPage.vue?vue&type=script&setup=true&lang.ts
var ce = {
	class: "server-detail",
	"aria-labelledby": "server-detail-heading"
}, le = { class: "server-detail__back" }, ue = {
	key: 0,
	class: "server-detail__skeleton"
}, de = { class: "server-detail__skeleton-card" }, fe = { class: "server-detail__skeleton-card" }, pe = { class: "server-detail__skeleton-card" }, me = { class: "server-detail__skeleton-card" }, S = {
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
}, R = { class: "server-detail__info-value server-detail__mono" }, z = {
	key: 0,
	class: "server-detail__card",
	"aria-labelledby": "relay-session-heading"
}, he = { class: "server-detail__card-header" }, ge = { class: "server-detail__info-list" }, _e = { class: "server-detail__info-row" }, ve = { class: "server-detail__info-value server-detail__mono" }, ye = { class: "server-detail__info-row" }, be = { class: "server-detail__info-value" }, xe = { class: "server-detail__info-row" }, Se = { class: "server-detail__info-value" }, Ce = { class: "server-detail__info-row" }, we = { class: "server-detail__info-value" }, Te = { class: "server-detail__info-row" }, Ee = { class: "server-detail__info-value" }, De = {
	key: 1,
	class: "server-detail__card server-detail__card--muted",
	"aria-labelledby": "relay-session-heading"
}, Oe = {
	key: 2,
	class: "server-detail__card",
	"aria-labelledby": "tls-status-heading"
}, ke = { class: "server-detail__card-header" }, Ae = { class: "server-detail__badges" }, B = { class: "server-detail__info-list" }, je = { class: "server-detail__info-row" }, Me = { class: "server-detail__info-value server-detail__mono" }, Ne = { class: "server-detail__info-row" }, Pe = { class: "server-detail__info-value" }, Fe = { class: "server-detail__info-row" }, Ie = { class: "server-detail__info-value server-detail__mono server-detail__path" }, Le = { class: "server-detail__info-row" }, Re = { class: "server-detail__info-value server-detail__mono server-detail__path" }, ze = {
	class: "server-detail__card",
	"aria-labelledby": "heartbeat-heading"
}, Be = { class: "server-detail__card-header" }, Ve = { class: "server-detail__card-title-row" }, He = {
	key: 0,
	class: "server-detail__empty-message"
}, Ue = {
	key: 1,
	class: "server-detail__table-wrap"
}, We = {
	class: "server-detail__table",
	"aria-label": "Heartbeat history"
}, Ge = { class: "server-detail__date" }, Ke = { class: "server-detail__uptime" }, qe = { class: "server-detail__num" }, Je = { class: "server-detail__num" }, V = /*#__PURE__*/ o(/* @__PURE__ */ m({
	__name: "ServerDetailPage",
	props: {
		client: {},
		id: {}
	},
	setup(o) {
		let m = ie("phlixConfig", null), V = o, Ye = V.client ?? e, H = _(null), U = _(null), W = _([]), G = _(null), K = _(!0), q = _(null), J = _(!1);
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
		function Xe(e) {
			let t = Math.floor(e / 86400), n = Math.floor(e % 86400 / 3600), r = Math.floor(e % 3600 / 60), i = [];
			return t > 0 && i.push(`${t}d`), n > 0 && i.push(`${n}h`), (r > 0 || i.length === 0) && i.push(`${r}m`), i.join(" ");
		}
		function Ze(e) {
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
			let n = ++Q;
			e && (K.value = !0), q.value = null;
			try {
				let e = await Ye.get(`/api/v1/me/servers/${V.id}`);
				if (n !== Q) return;
				H.value = e.server, U.value = e.relay_session ?? null, W.value = e.heartbeat_history ?? [], G.value = e.tls_status ?? null;
			} catch (e) {
				if (n !== Q) return;
				q.value = t(e, "Failed to load server details.", m?.locale);
			} finally {
				e && n === Q && (K.value = !1);
			}
		}
		se(() => V.id, () => {
			$(!0);
		}), ae(() => {
			Q += 1;
		});
		let Qe = re(() => J.value ? W.value : W.value.slice(0, 5));
		return oe(() => $(!0)), (e, t) => (g(), u("section", ce, [
			d("div", le, [p(r, {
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
			K.value ? (g(), u("div", ue, [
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
				})]),
				d("div", me, [p(i, {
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
			}, 8, ["description"])) : H.value ? (g(), u("div", S, [
				d("article", C, [d("header", w, [d("div", T, [d("h1", E, y(H.value.server_name), 1), d("div", D, [
					p(n, { tone: "neutral" }, {
						default: x(() => [f(y(H.value.version), 1)]),
						_: 1
					}),
					p(n, { tone: Ze(H.value.status) }, {
						default: x(() => [f(y(H.value.status), 1)]),
						_: 1
					}, 8, ["tone"]),
					d("span", {
						class: h(["server-detail__relay-indicator", { "server-detail__relay-indicator--active": H.value.relay_active }]),
						title: H.value.relay_active ? "Relay active" : "Relay inactive"
					}, [...t[6] ||= [d("span", { class: "server-detail__relay-dot" }, null, -1), f(" Relay ", -1)]], 10, O)
				])])]), d("dl", k, [
					d("div", A, [t[7] ||= d("dt", { class: "server-detail__info-label" }, "Last seen", -1), d("dd", j, y(Y(H.value.last_seen_at)), 1)]),
					H.value.hostname_candidates.length > 0 ? (g(), u("div", M, [t[8] ||= d("dt", { class: "server-detail__info-label" }, "Hostname candidates", -1), d("dd", N, [d("ul", P, [(g(!0), u(s, null, v(H.value.hostname_candidates, (e) => (g(), u("li", { key: e }, y(e), 1))), 128))])])])) : l("", !0),
					H.value.subdomain ? (g(), u("div", F, [t[9] ||= d("dt", { class: "server-detail__info-label" }, "Subdomain", -1), d("dd", I, y(H.value.subdomain), 1)])) : l("", !0),
					H.value.fqdn ? (g(), u("div", L, [t[10] ||= d("dt", { class: "server-detail__info-label" }, "FQDN", -1), d("dd", R, y(H.value.fqdn), 1)])) : l("", !0)
				])]),
				U.value ? (g(), u("article", z, [d("header", he, [t[12] ||= d("h2", {
					id: "relay-session-heading",
					class: "server-detail__card-title"
				}, "Relay Session", -1), p(n, { tone: "success" }, {
					default: x(() => [...t[11] ||= [f("Active", -1)]]),
					_: 1
				})]), d("dl", ge, [
					d("div", _e, [t[13] ||= d("dt", { class: "server-detail__info-label" }, "Worker node", -1), d("dd", ve, y(U.value.worker_node), 1)]),
					d("div", ye, [t[14] ||= d("dt", { class: "server-detail__info-label" }, "Session opened", -1), d("dd", be, y(U.value.opened_at === null ? "—" : X(U.value.opened_at)), 1)]),
					d("div", xe, [t[15] ||= d("dt", { class: "server-detail__info-label" }, "Data in", -1), d("dd", Se, y(Z(U.value.bytes_in)), 1)]),
					d("div", Ce, [t[16] ||= d("dt", { class: "server-detail__info-label" }, "Data out", -1), d("dd", we, y(Z(U.value.bytes_out)), 1)]),
					d("div", Te, [t[17] ||= d("dt", { class: "server-detail__info-label" }, "Last frame", -1), d("dd", Ee, y(U.value.last_frame_at === null ? "—" : X(U.value.last_frame_at)), 1)])
				])])) : (g(), u("article", De, [...t[18] ||= [d("header", { class: "server-detail__card-header" }, [d("h2", {
					id: "relay-session-heading",
					class: "server-detail__card-title"
				}, "Relay Session")], -1), d("p", { class: "server-detail__empty-message" }, "No active relay session.", -1)]])),
				G.value && H.value.fqdn ? (g(), u("article", Oe, [d("header", ke, [t[20] ||= d("h2", {
					id: "tls-status-heading",
					class: "server-detail__card-title"
				}, "TLS Status", -1), d("div", Ae, [p(n, { tone: G.value.provisioned ? "success" : "error" }, {
					default: x(() => [f(y(G.value.provisioned ? "Provisioned" : "Not provisioned"), 1)]),
					_: 1
				}, 8, ["tone"]), G.value.needs_renewal ? (g(), c(n, {
					key: 0,
					tone: "error"
				}, {
					default: x(() => [...t[19] ||= [f("Needs renewal", -1)]]),
					_: 1
				})) : l("", !0)])]), d("dl", B, [
					d("div", je, [t[21] ||= d("dt", { class: "server-detail__info-label" }, "Domain", -1), d("dd", Me, y(H.value.fqdn), 1)]),
					d("div", Ne, [t[22] ||= d("dt", { class: "server-detail__info-label" }, "Expiry", -1), d("dd", Pe, [d("span", { class: h({ "server-detail__expired": G.value.expiry_days_remaining <= 0 }) }, y(G.value.expiry_days_remaining > 0 ? `${b(ne)(G.value.expiry_days_remaining, "day", "days")} remaining` : "Expired!"), 3)])]),
					d("div", Fe, [t[23] ||= d("dt", { class: "server-detail__info-label" }, "Certificate", -1), d("dd", Ie, y(G.value.cert_path), 1)]),
					d("div", Le, [t[24] ||= d("dt", { class: "server-detail__info-label" }, "Key", -1), d("dd", Re, y(G.value.key_path), 1)])
				])])) : l("", !0),
				d("article", ze, [d("header", Be, [d("div", Ve, [t[25] ||= d("h2", {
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
				})) : l("", !0)])]), W.value.length === 0 ? (g(), u("div", He, " No heartbeat history available. ")) : (g(), u("div", Ue, [d("table", We, [t[26] ||= d("thead", null, [d("tr", null, [
					d("th", { scope: "col" }, "Time"),
					d("th", { scope: "col" }, "Version"),
					d("th", { scope: "col" }, "Uptime"),
					d("th", { scope: "col" }, "Sessions"),
					d("th", { scope: "col" }, "Transcodes")
				])], -1), d("tbody", null, [(g(!0), u(s, null, v(Qe.value, (e) => (g(), u("tr", { key: e.id }, [
					d("td", Ge, y(Y(e.received_at)), 1),
					d("td", null, [p(n, { tone: "neutral" }, {
						default: x(() => [f(y(e.version), 1)]),
						_: 2
					}, 1024)]),
					d("td", Ke, y(Xe(e.uptime_seconds)), 1),
					d("td", qe, y(e.active_sessions), 1),
					d("td", Je, y(e.active_transcodes), 1)
				]))), 128))])])]))])
			])) : l("", !0)
		]));
	}
}), [["__scopeId", "data-v-870e1151"]]);
export { V as default };

//# sourceMappingURL=ServerDetailPage-C16pi1fq.js.map