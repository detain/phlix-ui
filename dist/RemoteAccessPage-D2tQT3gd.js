import { M as e, t } from "./client-CeOWigCl.js";
import { t as ee } from "./remoteAccess-CGnlrLFC.js";
import { t as te } from "./networkHealth-CWUn9mmt.js";
import { t as ne } from "./useToastStore-C4gUSEOn.js";
import { r as n } from "./wireErrors-D3U4fL0a.js";
import { t as r } from "./Badge-Ig175Oq8.js";
import { t as re } from "./PageHint-C5JRxIfZ.js";
import { t as ie } from "./helpLinks-Bdocw1Yg.js";
import { t as i } from "./Button-BL2R8l_1.js";
import { t as ae } from "./Modal-riQDi8kI.js";
import { t as a } from "./Skeleton-DZ88oZf2.js";
import { t as o } from "./EmptyState-Bb6NljWZ.js";
import { c as oe, d as s, f as se } from "./messages-DJWXoUr6.js";
import { Fragment as c, computed as l, createBlock as u, createCommentVNode as d, createElementBlock as f, createElementVNode as p, createStaticVNode as ce, createTextVNode as m, createVNode as h, defineComponent as le, inject as ue, normalizeClass as de, normalizeStyle as fe, onMounted as pe, openBlock as g, ref as _, renderList as me, toDisplayString as v, unref as y, vModelText as he, withCtx as b, withDirectives as ge, withModifiers as _e } from "vue";
// src/pages/admin/RemoteAccessPage.vue?vue&type=script&setup=true&lang.ts
var ve = {
	class: "admin-remote",
	"aria-labelledby": "remote-access-heading"
}, ye = { class: "admin-remote__head" }, be = {
	id: "remote-access-heading",
	class: "admin-remote__title"
}, xe = {
	class: "admin-remote__section",
	"aria-labelledby": "remote-hub-heading"
}, Se = ["aria-expanded"], Ce = { class: "admin-remote__section-title" }, we = { class: "admin-remote__section-summary" }, Te = {
	key: 0,
	id: "remote-hub-body",
	class: "admin-remote__section-body"
}, Ee = {
	key: 0,
	class: "admin-remote__skel"
}, De = {
	key: 2,
	class: "admin-remote__empty",
	role: "status"
}, Oe = {
	key: 0,
	class: "admin-remote__dl"
}, ke = { class: "admin-remote__actions" }, Ae = {
	class: "admin-remote__section",
	"aria-labelledby": "remote-subdomain-heading"
}, je = ["aria-expanded"], Me = { class: "admin-remote__section-title" }, Ne = { class: "admin-remote__section-summary" }, Pe = {
	key: 0,
	id: "remote-subdomain-body",
	class: "admin-remote__section-body"
}, Fe = {
	key: 0,
	class: "admin-remote__skel"
}, Ie = {
	key: 2,
	class: "admin-remote__empty",
	role: "status"
}, Le = {
	key: 0,
	class: "admin-remote__dl"
}, Re = { class: "admin-remote__actions" }, ze = {
	class: "admin-remote__section",
	"aria-labelledby": "remote-relay-heading"
}, Be = ["aria-expanded"], Ve = { class: "admin-remote__section-title" }, He = { class: "admin-remote__section-summary" }, Ue = {
	key: 0,
	id: "remote-relay-body",
	class: "admin-remote__section-body"
}, We = {
	key: 0,
	class: "admin-remote__skel"
}, Ge = {
	key: 2,
	class: "admin-remote__empty",
	role: "status"
}, Ke = { class: "admin-remote__dl" }, qe = { class: "admin-remote__freshness admin-remote__freshness--relay-status" }, Je = {
	key: 0,
	class: "admin-remote__hint"
}, Ye = { class: "admin-remote__error-text" }, Xe = { class: "admin-remote__actions" }, Ze = {
	class: "admin-remote__section",
	"aria-labelledby": "remote-portforward-heading"
}, Qe = ["aria-expanded"], $e = { class: "admin-remote__section-title" }, et = { class: "admin-remote__section-summary" }, tt = {
	key: 0,
	id: "remote-portforward-body",
	class: "admin-remote__section-body"
}, nt = {
	key: 0,
	class: "admin-remote__skel"
}, rt = {
	key: 2,
	class: "admin-remote__empty",
	role: "status"
}, it = { class: "admin-remote__dl" }, at = {
	key: 0,
	class: "admin-remote__candidates"
}, ot = { class: "admin-remote__candidates-list" }, st = { class: "admin-remote__actions" }, ct = {
	class: "admin-remote__section",
	"aria-labelledby": "remote-networkhealth-heading"
}, lt = ["aria-expanded"], ut = { class: "admin-remote__section-title" }, dt = { class: "admin-remote__section-summary" }, ft = {
	key: 0,
	id: "remote-networkhealth-body",
	class: "admin-remote__section-body"
}, pt = {
	key: 0,
	class: "admin-remote__skel"
}, mt = { class: "admin-remote__health-grid" }, ht = { class: "admin-remote__health-card" }, gt = { class: "admin-remote__dl" }, _t = { class: "admin-remote__freshness admin-remote__freshness--relay-health" }, vt = { class: "admin-remote__health-connect-error" }, yt = { class: "admin-remote__health-connect-error-at" }, bt = { class: "admin-remote__health-card" }, xt = { class: "admin-remote__dl" }, St = { class: "admin-remote__freshness admin-remote__freshness--hub-health" }, Ct = { class: "admin-remote__hub-last-latency" }, wt = { class: "admin-remote__health-card" }, Tt = { class: "admin-remote__dl" }, Et = { class: "admin-remote__latency-current" }, Dt = { class: "admin-remote__capitalize" }, Ot = { class: "admin-remote__freshness admin-remote__freshness--network" }, kt = { class: "admin-remote__stale-reason" }, At = {
	key: 0,
	class: "admin-remote__latency-graph"
}, jt = { class: "admin-remote__latency-graph-title" }, Mt = {
	key: 0,
	class: "admin-remote__latency-stale-note",
	role: "status"
}, Nt = ["aria-label"], Pt = ["title"], Ft = { class: "admin-remote__latency-value" }, It = { class: "admin-remote__actions" }, Lt = {
	key: 3,
	class: "admin-remote__offline-info"
}, Rt = {
	key: 0,
	class: "admin-remote__offline-msg"
}, zt = {
	key: 1,
	class: "admin-remote__offline-msg"
}, Bt = {
	key: 2,
	class: "admin-remote__offline-msg"
}, Vt = {
	key: 4,
	class: "admin-remote__empty",
	role: "status"
}, Ht = {
	key: 0,
	class: "admin-remote__claim"
}, Ut = { class: "admin-remote__claim-code" }, Wt = { class: "admin-remote__field" }, Gt = { class: "admin-remote__field" }, Kt = 10, qt = "Not measured yet", Jt = /*#__PURE__*/ se(/* @__PURE__ */ le({
	__name: "RemoteAccessPage",
	props: { client: {} },
	setup(se) {
		let le = se, Jt = ue("apiBase", ""), x = ue("phlixConfig", null), Yt = l(() => typeof Jt == "string" ? Jt : Jt?.value ?? ""), S = new ee(le.client ?? new t({ baseUrl: Yt.value })), Xt = new te(le.client ?? new t({ baseUrl: Yt.value })), C = ne();
		function w(e) {
			let t = new Date(e);
			return Number.isNaN(t.getTime()) ? e : t.toLocaleString();
		}
		let T = _({
			hub: !0,
			subdomain: !1,
			relay: !1,
			portforward: !1,
			networkhealth: !1
		});
		function E(e) {
			let t = T.value[e];
			T.value[e] = !t, e === "networkhealth" && !t && Bn();
		}
		let D = _(null), O = _(!0), k = _(null), A = _(!1), j = _(!1), M = _(!1), N = _(""), Zt = _("Phlix Server"), P = _(null), Qt = _(null), $t = _(!1), en = _(!1), tn = l(() => O.value ? "Loading…" : D.value === null ? "Unable to load" : D.value.paired ? `Paired${D.value.serverId ? ` (${D.value.serverId})` : ""}` : "Not paired");
		async function nn() {
			O.value = !0, k.value = null;
			try {
				D.value = await S.hubStatus();
			} catch (e) {
				k.value = n(e, "Failed to load hub status.", x?.locale), C.error(k.value);
			} finally {
				O.value = !1;
			}
		}
		function rn() {
			M.value = !0;
		}
		function an() {
			M.value = !1, P.value = null, Qt.value = null;
		}
		async function on() {
			if (!$t.value) {
				if (N.value === "") C.error("Hub URL is required.");
				else {
					$t.value = !0;
					try {
						let e = await S.hubPair(N.value, Zt.value);
						if (e.success) P.value = e.claimCode ?? null, Qt.value = e.claimId ?? null, C.success("Pairing initiated. Complete the claim on the hub, then poll.");
						else {
							let t = e.message;
							C.error(typeof t == "string" && t !== "" ? t : "Failed to initiate pairing.");
						}
					} catch (e) {
						C.error(n(e, "Failed to initiate pairing.", x?.locale));
					} finally {
						$t.value = !1;
					}
				}
			}
		}
		async function sn() {
			if (Qt.value !== null && N.value !== "" && !en.value) {
				en.value = !0;
				try {
					let e = await S.hubPoll(Qt.value, N.value);
					e.success && e.token ? (await S.hubComplete(e.token, "", e.serverId ?? "", N.value), C.success("Hub paired successfully."), an(), await nn()) : !e.success && e.message && C.error(e.message);
				} catch (e) {
					C.error(n(e, "Failed to poll pairing status.", x?.locale));
				} finally {
					en.value = !1;
				}
			}
		}
		async function cn() {
			if (!A.value) {
				A.value = !0;
				try {
					await S.hubUnenroll(), C.success("Hub unenrolled."), await nn();
				} catch (e) {
					C.error(n(e, "Failed to unenroll.", x?.locale));
				} finally {
					A.value = !1;
				}
			}
		}
		async function ln() {
			if (!j.value) {
				j.value = !0;
				try {
					let e = await S.hubHeartbeat();
					if (e.success) C.success("Heartbeat sent.");
					else {
						let t = e.message;
						C.error(typeof t == "string" && t !== "" ? t : "Heartbeat failed.");
					}
				} catch (e) {
					C.error(n(e, "Failed to send heartbeat.", x?.locale));
				} finally {
					j.value = !1;
				}
			}
		}
		let F = _(null), un = _(!0), I = _(null), dn = _(!1), fn = _(!1), pn = l(() => un.value ? "Loading…" : F.value === null ? "Unable to load" : F.value.claimed ? `Claimed${F.value.subdomain ? ` (${F.value.subdomain})` : ""}` : "Not claimed");
		async function mn() {
			un.value = !0, I.value = null;
			try {
				F.value = await S.subdomainStatus();
			} catch (e) {
				I.value = n(e, "Failed to load subdomain status.", x?.locale), C.error(I.value);
			} finally {
				un.value = !1;
			}
		}
		async function hn() {
			if (!dn.value) {
				dn.value = !0;
				try {
					await S.subdomainClaim(), C.success("Subdomain claimed."), await mn();
				} catch (e) {
					C.error(n(e, "Failed to claim subdomain.", x?.locale));
				} finally {
					dn.value = !1;
				}
			}
		}
		async function gn() {
			if (!fn.value) {
				fn.value = !0;
				try {
					await S.subdomainRelease(), C.success("Subdomain released."), await mn();
				} catch (e) {
					C.error(n(e, "Failed to release subdomain.", x?.locale));
				} finally {
					fn.value = !1;
				}
			}
		}
		let L = _(null), _n = _(!0), R = _(null), z = _(!1), B = _(!1), vn = _(!1), V = _(null), yn = l(() => {
			if (_n.value) return "Loading…";
			let e = L.value;
			if (e === null) return "Unable to load";
			if (e.connected) {
				let e = V.value?.latencyMs;
				return e == null ? "Connected" : `Connected (${e}ms latency)`;
			}
			return e.disabled ? "Disabled" : e.enrolled === !1 ? "Not paired" : "Disconnected";
		}), bn = l(() => z.value || B.value), xn = l(() => {
			let e = V.value;
			return e === null ? null : e.latencyMs == null ? "Not measured yet" : `${e.latencyMs}ms`;
		});
		async function H() {
			_n.value = !0, R.value = null;
			try {
				L.value = await S.relayStatus(), V.value = null;
			} catch (e) {
				R.value = n(e, "Failed to load relay status.", x?.locale), C.error(R.value);
			} finally {
				_n.value = !1;
			}
		}
		async function Sn() {
			if (!z.value) {
				z.value = !0;
				try {
					let e = await S.relayEnable();
					C.success(e.message || "Relay enabled; takes effect on the next server reload.", e.disabled ? { tone: "warning" } : void 0), await H();
				} catch (e) {
					C.error(n(e, "Failed to enable relay.", x?.locale));
				} finally {
					z.value = !1;
				}
			}
		}
		async function Cn() {
			if (!B.value) {
				B.value = !0;
				try {
					let e = await S.relayDisable();
					C.success(e.message || "Relay disabled; takes effect on the next server reload."), await H();
				} catch (e) {
					C.error(n(e, "Failed to disable relay.", x?.locale));
				} finally {
					B.value = !1;
				}
			}
		}
		function wn(e) {
			let t = typeof e == "object" && e ? e : {};
			return {
				message: typeof t.message == "string" && t.message !== "" ? t.message : "Relay not connected.",
				reason: typeof t.lastConnectError == "string" && t.lastConnectError !== "" ? ` (${t.lastConnectError})` : ""
			};
		}
		async function Tn() {
			if (!vn.value) {
				vn.value = !0;
				try {
					let e = await S.relayPing();
					V.value = e, e.latencyMs == null ? C.info("Relay connected; latency not measured yet.") : C.success(`Relay latency: ${e.latencyMs}ms.`);
				} catch (t) {
					if (V.value = null, t instanceof e && t.status === 409) {
						let e = wn(t.body);
						C.error(`${e.message}${e.reason}`), await H();
					} else C.error(n(t, "Failed to ping relay.", x?.locale));
				} finally {
					vn.value = !1;
				}
			}
		}
		let U = _(null), En = _(!0), W = _(null), G = _(!1), K = _(!1), Dn = _([]), On = l(() => En.value ? "Loading…" : U.value === null ? "Unable to load" : U.value.enabled ? U.value.externalIp ? `Enabled (${U.value.externalIp}:${U.value.externalPort})` : "Enabled" : "Disabled"), kn = l(() => G.value || K.value);
		async function An() {
			En.value = !0, W.value = null;
			try {
				let [e, t] = await Promise.all([S.portForwardStatus(), S.portForwardCandidates()]);
				U.value = e, Dn.value = t.candidates;
			} catch (e) {
				W.value = n(e, "Failed to load port-forward status.", x?.locale), C.error(W.value);
			} finally {
				En.value = !1;
			}
		}
		async function jn() {
			if (!G.value) {
				G.value = !0;
				try {
					await S.portForwardEnable(), C.success("Port forwarding enabled."), await An();
				} catch (e) {
					C.error(n(e, "Failed to enable port forwarding.", x?.locale));
				} finally {
					G.value = !1;
				}
			}
		}
		async function Mn() {
			if (!K.value) {
				K.value = !0;
				try {
					await S.portForwardDisable(), C.success("Port forwarding disabled."), await An();
				} catch (e) {
					C.error(n(e, "Failed to disable port forwarding.", x?.locale));
				} finally {
					K.value = !1;
				}
			}
		}
		let q = _(null), J = _(null), Y = _(null), X = _([]), Z = _(!1), Q = _(null), $ = l(() => Y.value?.stale === !0), Nn = l(() => $.value ? "Stale" : "Live"), Pn = l(() => q.value?.stale === !0 ? "Stale" : "Live"), Fn = l(() => J.value?.stale === !0 ? "Stale" : "Live"), In = l(() => L.value?.stale === !0 ? "Stale" : "Live"), Ln = l(() => {
			let e = Y.value?.latencyMs;
			return e == null ? qt : `${e}ms`;
		}), Rn = l(() => {
			let e = J.value?.lastLatencyMs;
			return e == null ? qt : `${e}ms`;
		});
		async function zn() {
			Z.value = !0, Q.value = null;
			try {
				let e = await Xt.getHealthSnapshot();
				if (q.value = e.relay, J.value = e.hub, Y.value = e.network, e.network.latencyMs !== null) {
					let t = e.network.measuredAt;
					X.value.some((e) => e.at === t) || (X.value.push({
						ms: e.network.latencyMs,
						at: t,
						stale: e.network.stale
					}), X.value.length > Kt && (X.value = X.value.slice(-10)));
				}
			} catch (e) {
				Q.value = n(e, "Failed to load network health.", x?.locale), C.error(Q.value);
			} finally {
				Z.value = !1;
			}
		}
		function Bn() {
			!Z.value && q.value === null && zn();
		}
		let Vn = l(() => {
			if (Z.value) return "Loading…";
			if (Q.value) return "Error loading";
			if (q.value === null) return "Not available";
			let e = Y.value?.latencyMs, t = Y.value?.status ?? "offline", ee = $.value ? " — stale" : "";
			return e == null ? `${t}${ee}` : `${t} (${e}ms)${ee}`;
		});
		return pe(() => {
			nn(), mn(), H(), An();
		}), (e, t) => (g(), f("section", ve, [
			p("header", ye, [p("h1", be, [h(s, {
				name: "monitor",
				class: "admin-remote__title-icon"
			}), t[8] ||= m(" Remote Access ", -1)])]),
			h(re, {
				links: y(ie)["remote-access"].links,
				details: y(ie)["remote-access"].details
			}, {
				default: b(() => [...t[9] ||= [
					m(" Reach your server from outside your home network. ", -1),
					p("strong", null, "Hub pairing", -1),
					m(" links this server to a Phlix hub — ", -1),
					p("strong", null, "Initiate pairing", -1),
					m(" starts it, then ", -1),
					p("strong", null, "Send heartbeat", -1),
					m(" keeps it alive and ", -1),
					p("strong", null, "Unenroll", -1),
					m(" disconnects. ", -1),
					p("strong", null, "Subdomain", -1),
					m(" claims a friendly public address. Can’t open ports? Use the ", -1),
					p("strong", null, "Relay tunnel", -1),
					m(": it forwards traffic through the hub, and ", -1),
					p("strong", null, "Ping", -1),
					m(" measures its latency. ", -1),
					p("strong", null, "Port forwarding", -1),
					m(" opens a port on your router automatically. Each section expands to show its status and controls. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			p("section", xe, [p("button", {
				type: "button",
				class: "admin-remote__section-header",
				"aria-expanded": T.value.hub,
				"aria-controls": "remote-hub-body",
				onClick: t[0] ||= (e) => E("hub")
			}, [p("span", Ce, [t[10] ||= p("h2", { id: "remote-hub-heading" }, "Hub pairing", -1), h(s, {
				name: T.value.hub ? "chevron-up" : "chevron-down",
				class: "admin-remote__chevron"
			}, null, 8, ["name"])]), p("span", we, v(tn.value), 1)], 8, Se), T.value.hub ? (g(), f("div", Te, [O.value ? (g(), f("div", Ee, [h(a, {
				variant: "text",
				lines: 3
			})])) : k.value ? (g(), u(o, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load hub status",
				description: k.value
			}, {
				actions: b(() => [h(i, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: nn
				}, {
					default: b(() => [...t[11] ||= [m("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : D.value === null ? (g(), f("p", De, " No hub status available. ")) : (g(), f(c, { key: 3 }, [D.value.paired ? (g(), f("dl", Oe, [
				D.value.serverId ? (g(), f(c, { key: 0 }, [t[12] ||= p("dt", null, "Server ID", -1), p("dd", null, v(D.value.serverId), 1)], 64)) : d("", !0),
				D.value.hubUrl ? (g(), f(c, { key: 1 }, [t[13] ||= p("dt", null, "Hub URL", -1), p("dd", null, v(D.value.hubUrl), 1)], 64)) : d("", !0),
				D.value.enrolledAt ? (g(), f(c, { key: 2 }, [t[14] ||= p("dt", null, "Enrolled at", -1), p("dd", null, v(w(D.value.enrolledAt)), 1)], 64)) : d("", !0)
			])) : d("", !0), p("div", ke, [D.value.paired ? (g(), f(c, { key: 1 }, [h(i, {
				variant: "outline",
				size: "sm",
				loading: j.value,
				onClick: ln
			}, {
				default: b(() => [...t[16] ||= [m(" Send heartbeat ", -1)]]),
				_: 1
			}, 8, ["loading"]), h(i, {
				variant: "ghost",
				size: "sm",
				loading: A.value,
				onClick: cn
			}, {
				default: b(() => [...t[17] ||= [m(" Unenroll ", -1)]]),
				_: 1
			}, 8, ["loading"])], 64)) : (g(), u(i, {
				key: 0,
				variant: "solid",
				size: "sm",
				onClick: rn
			}, {
				default: b(() => [...t[15] ||= [m(" Initiate pairing ", -1)]]),
				_: 1
			}))])], 64))])) : d("", !0)]),
			p("section", Ae, [p("button", {
				type: "button",
				class: "admin-remote__section-header",
				"aria-expanded": T.value.subdomain,
				"aria-controls": "remote-subdomain-body",
				onClick: t[1] ||= (e) => E("subdomain")
			}, [p("span", Me, [t[18] ||= p("h2", { id: "remote-subdomain-heading" }, "Subdomain", -1), h(s, {
				name: T.value.subdomain ? "chevron-up" : "chevron-down",
				class: "admin-remote__chevron"
			}, null, 8, ["name"])]), p("span", Ne, v(pn.value), 1)], 8, je), T.value.subdomain ? (g(), f("div", Pe, [un.value ? (g(), f("div", Fe, [h(a, {
				variant: "text",
				lines: 2
			})])) : I.value ? (g(), u(o, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load subdomain status",
				description: I.value
			}, {
				actions: b(() => [h(i, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: mn
				}, {
					default: b(() => [...t[19] ||= [m("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : F.value === null ? (g(), f("p", Ie, " No subdomain status available. ")) : (g(), f(c, { key: 3 }, [F.value.claimed ? (g(), f("dl", Le, [F.value.subdomain ? (g(), f(c, { key: 0 }, [t[20] ||= p("dt", null, "Subdomain", -1), p("dd", null, v(F.value.subdomain), 1)], 64)) : d("", !0), F.value.fqdn ? (g(), f(c, { key: 1 }, [t[21] ||= p("dt", null, "FQDN", -1), p("dd", null, v(F.value.fqdn), 1)], 64)) : d("", !0)])) : d("", !0), p("div", Re, [F.value.claimed ? (g(), u(i, {
				key: 1,
				variant: "ghost",
				size: "sm",
				loading: fn.value,
				onClick: gn
			}, {
				default: b(() => [...t[23] ||= [m(" Release subdomain ", -1)]]),
				_: 1
			}, 8, ["loading"])) : (g(), u(i, {
				key: 0,
				variant: "solid",
				size: "sm",
				loading: dn.value,
				onClick: hn
			}, {
				default: b(() => [...t[22] ||= [m(" Claim subdomain ", -1)]]),
				_: 1
			}, 8, ["loading"]))])], 64))])) : d("", !0)]),
			p("section", ze, [p("button", {
				type: "button",
				class: "admin-remote__section-header",
				"aria-expanded": T.value.relay,
				"aria-controls": "remote-relay-body",
				onClick: t[2] ||= (e) => E("relay")
			}, [p("span", Ve, [t[24] ||= p("h2", { id: "remote-relay-heading" }, "Relay tunnel", -1), h(s, {
				name: T.value.relay ? "chevron-up" : "chevron-down",
				class: "admin-remote__chevron"
			}, null, 8, ["name"])]), p("span", He, v(yn.value), 1)], 8, Be), T.value.relay ? (g(), f("div", Ue, [_n.value ? (g(), f("div", We, [h(a, {
				variant: "text",
				lines: 2
			})])) : R.value ? (g(), u(o, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load relay status",
				description: R.value
			}, {
				actions: b(() => [h(i, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: H
				}, {
					default: b(() => [...t[25] ||= [m("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : L.value === null ? (g(), f("p", Ge, " No relay status available. ")) : (g(), f(c, { key: 3 }, [
				p("dl", Ke, [
					t[28] ||= p("dt", null, "Status", -1),
					p("dd", null, [h(r, { tone: L.value.connected ? "success" : "neutral" }, {
						default: b(() => [m(v(L.value.connected ? "Connected" : "Disconnected"), 1)]),
						_: 1
					}, 8, ["tone"])]),
					t[29] ||= p("dt", null, "State file", -1),
					p("dd", null, [h(r, { tone: L.value.stale ? "warning" : "success" }, {
						default: b(() => [p("span", qe, v(In.value), 1)]),
						_: 1
					}, 8, ["tone"])]),
					t[30] ||= p("dt", null, "Active", -1),
					p("dd", null, v(L.value.active ? "Yes" : "No"), 1),
					t[31] ||= p("dt", null, "Enrolled", -1),
					p("dd", null, [h(r, { tone: L.value.enrolled ? "success" : "neutral" }, {
						default: b(() => [m(v(L.value.enrolled ? "Yes" : "No"), 1)]),
						_: 1
					}, 8, ["tone"])]),
					t[32] ||= p("dt", null, "Kill-switch", -1),
					p("dd", null, [h(r, { tone: L.value.disabled ? "warning" : "success" }, {
						default: b(() => [m(v(L.value.disabled ? "Disabled" : "Enabled"), 1)]),
						_: 1
					}, 8, ["tone"])]),
					xn.value === null ? d("", !0) : (g(), f(c, { key: 0 }, [t[26] ||= p("dt", null, "Latency", -1), p("dd", null, [m(v(xn.value) + " ", 1), V.value && V.value.latencyMs != null ? (g(), f("span", Je, v(V.value.heartbeatStale === !0 ? "(stale — heartbeat worker not running)" : "(last recorded heartbeat)"), 1)) : d("", !0)])], 64)),
					L.value.lastConnectError ? (g(), f(c, { key: 1 }, [t[27] ||= p("dt", null, "Last error", -1), p("dd", Ye, [m(v(L.value.lastConnectError) + " ", 1), L.value.lastConnectErrorAt ? (g(), f(c, { key: 0 }, [m(" (" + v(w(L.value.lastConnectErrorAt)) + ") ", 1)], 64)) : d("", !0)])], 64)) : d("", !0)
				]),
				t[36] ||= p("p", {
					class: "admin-remote__notice",
					role: "note"
				}, " Enable and Disable persist a setting the relay reads on start-up — the change takes effect on the next server reload, not instantly. ", -1),
				p("div", Xe, [h(i, {
					variant: "outline",
					size: "sm",
					loading: vn.value,
					disabled: !L.value.connected,
					onClick: Tn
				}, {
					default: b(() => [...t[33] ||= [m(" Ping ", -1)]]),
					_: 1
				}, 8, ["loading", "disabled"]), L.value.disabled ? (g(), u(i, {
					key: 0,
					variant: "solid",
					size: "sm",
					loading: z.value,
					disabled: bn.value,
					onClick: Sn
				}, {
					default: b(() => [...t[34] ||= [m(" Enable ", -1)]]),
					_: 1
				}, 8, ["loading", "disabled"])) : (g(), u(i, {
					key: 1,
					variant: "ghost",
					size: "sm",
					loading: B.value,
					disabled: bn.value,
					onClick: Cn
				}, {
					default: b(() => [...t[35] ||= [m(" Disable ", -1)]]),
					_: 1
				}, 8, ["loading", "disabled"]))])
			], 64))])) : d("", !0)]),
			p("section", Ze, [p("button", {
				type: "button",
				class: "admin-remote__section-header",
				"aria-expanded": T.value.portforward,
				"aria-controls": "remote-portforward-body",
				onClick: t[3] ||= (e) => E("portforward")
			}, [p("span", $e, [t[37] ||= p("h2", { id: "remote-portforward-heading" }, "Port forwarding", -1), h(s, {
				name: T.value.portforward ? "chevron-up" : "chevron-down",
				class: "admin-remote__chevron"
			}, null, 8, ["name"])]), p("span", et, v(On.value), 1)], 8, Qe), T.value.portforward ? (g(), f("div", tt, [En.value ? (g(), f("div", nt, [h(a, {
				variant: "text",
				lines: 3
			})])) : W.value ? (g(), u(o, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load port-forward status",
				description: W.value
			}, {
				actions: b(() => [h(i, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: An
				}, {
					default: b(() => [...t[38] ||= [m("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : U.value === null ? (g(), f("p", rt, " No port-forward status available. ")) : (g(), f(c, { key: 3 }, [
				p("dl", it, [
					t[42] ||= p("dt", null, "Enabled", -1),
					p("dd", null, [h(r, { tone: U.value.enabled ? "success" : "neutral" }, {
						default: b(() => [m(v(U.value.enabled ? "Yes" : "No"), 1)]),
						_: 1
					}, 8, ["tone"])]),
					U.value.method ? (g(), f(c, { key: 0 }, [t[39] ||= p("dt", null, "Method", -1), p("dd", null, v(U.value.method), 1)], 64)) : d("", !0),
					U.value.externalIp ? (g(), f(c, { key: 1 }, [t[40] ||= p("dt", null, "External IP", -1), p("dd", null, v(U.value.externalIp), 1)], 64)) : d("", !0),
					U.value.externalPort ? (g(), f(c, { key: 2 }, [t[41] ||= p("dt", null, "External port", -1), p("dd", null, v(U.value.externalPort), 1)], 64)) : d("", !0)
				]),
				Dn.value.length > 0 ? (g(), f("div", at, [t[43] ||= p("h3", { class: "admin-remote__candidates-title" }, "Hostname candidates", -1), p("ul", ot, [(g(!0), f(c, null, me(Dn.value, (e, t) => (g(), f("li", { key: t }, v(e.hostname), 1))), 128))])])) : d("", !0),
				p("div", st, [U.value.enabled ? (g(), u(i, {
					key: 1,
					variant: "ghost",
					size: "sm",
					loading: K.value,
					disabled: kn.value,
					onClick: Mn
				}, {
					default: b(() => [...t[45] ||= [m(" Disable ", -1)]]),
					_: 1
				}, 8, ["loading", "disabled"])) : (g(), u(i, {
					key: 0,
					variant: "solid",
					size: "sm",
					loading: G.value,
					disabled: kn.value,
					onClick: jn
				}, {
					default: b(() => [...t[44] ||= [m(" Enable ", -1)]]),
					_: 1
				}, 8, ["loading", "disabled"]))])
			], 64))])) : d("", !0)]),
			p("section", ct, [p("button", {
				type: "button",
				class: "admin-remote__section-header",
				"aria-expanded": T.value.networkhealth,
				"aria-controls": "remote-networkhealth-body",
				onClick: t[4] ||= (e) => E("networkhealth")
			}, [p("span", ut, [t[46] ||= p("h2", { id: "remote-networkhealth-heading" }, "Network health", -1), h(s, {
				name: T.value.networkhealth ? "chevron-up" : "chevron-down",
				class: "admin-remote__chevron"
			}, null, 8, ["name"])]), p("span", dt, v(Vn.value), 1)], 8, lt), T.value.networkhealth ? (g(), f("div", ft, [Z.value ? (g(), f("div", pt, [h(a, {
				variant: "text",
				lines: 4
			})])) : Q.value ? (g(), u(o, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load network health",
				description: Q.value ?? void 0
			}, {
				actions: b(() => [h(i, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: zn
				}, {
					default: b(() => [...t[47] ||= [m("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : q.value !== null && J.value !== null ? (g(), f(c, { key: 2 }, [
				p("div", mt, [
					p("div", ht, [t[55] ||= p("h3", { class: "admin-remote__health-card-title" }, "Relay tunnel", -1), p("dl", gt, [
						t[51] ||= p("dt", null, "Status", -1),
						p("dd", null, [h(r, { tone: q.value.connected ? "success" : "error" }, {
							default: b(() => [m(v(q.value.connected ? q.value.active ? "Active" : "Connecting" : "Disconnected"), 1)]),
							_: 1
						}, 8, ["tone"])]),
						t[52] ||= p("dt", null, "State file", -1),
						p("dd", null, [h(r, { tone: q.value.stale ? "warning" : "success" }, {
							default: b(() => [p("span", _t, v(Pn.value), 1)]),
							_: 1
						}, 8, ["tone"])]),
						t[53] ||= p("dt", null, "Reconnect attempts", -1),
						p("dd", null, v(q.value.reconnectAttempts), 1),
						q.value.lastDisconnectTime ? (g(), f(c, { key: 0 }, [t[48] ||= p("dt", null, "Last disconnect", -1), p("dd", null, v(w(q.value.lastDisconnectTime)), 1)], 64)) : d("", !0),
						q.value.lastConnectError === null ? d("", !0) : (g(), f(c, { key: 1 }, [t[49] ||= p("dt", null, "Last error", -1), p("dd", vt, v(q.value.lastConnectError), 1)], 64)),
						q.value.lastConnectErrorAt === null ? d("", !0) : (g(), f(c, { key: 2 }, [t[50] ||= p("dt", null, "Last error at", -1), p("dd", yt, v(w(q.value.lastConnectErrorAt)), 1)], 64)),
						t[54] ||= p("dt", null, "Active sessions", -1),
						p("dd", null, v(q.value.activeSessions), 1)
					])]),
					p("div", bt, [t[62] ||= p("h3", { class: "admin-remote__health-card-title" }, "Hub heartbeat", -1), p("dl", xt, [
						t[58] ||= p("dt", null, "Enrolled", -1),
						p("dd", null, [h(r, { tone: J.value.isEnrolled ? "success" : "neutral" }, {
							default: b(() => [m(v(J.value.isEnrolled ? "Yes" : "No"), 1)]),
							_: 1
						}, 8, ["tone"])]),
						t[59] ||= p("dt", null, "State file", -1),
						p("dd", null, [h(r, { tone: J.value.stale ? "warning" : "success" }, {
							default: b(() => [p("span", St, v(Fn.value), 1)]),
							_: 1
						}, 8, ["tone"])]),
						t[60] ||= p("dt", null, "Consecutive failures", -1),
						p("dd", null, [h(r, { tone: J.value.consecutiveFailures > 0 ? "warning" : "success" }, {
							default: b(() => [m(v(J.value.consecutiveFailures), 1)]),
							_: 1
						}, 8, ["tone"])]),
						J.value.lastSuccessfulHeartbeat ? (g(), f(c, { key: 0 }, [t[56] ||= p("dt", null, "Last success", -1), p("dd", null, v(w(J.value.lastSuccessfulHeartbeat)), 1)], 64)) : d("", !0),
						t[61] ||= p("dt", null, "Last latency", -1),
						p("dd", Ct, v(Rn.value), 1),
						J.value.enrollmentExpiresAt ? (g(), f(c, { key: 1 }, [t[57] ||= p("dt", null, "Expires", -1), p("dd", null, v(w(J.value.enrollmentExpiresAt)), 1)], 64)) : d("", !0)
					])]),
					p("div", wt, [t[68] ||= p("h3", { class: "admin-remote__health-card-title" }, "Network latency", -1), p("dl", Tt, [
						t[65] ||= p("dt", null, "Current", -1),
						p("dd", null, [h(r, { tone: Y.value?.status === "healthy" ? "success" : Y.value?.status === "degraded" ? "warning" : "error" }, {
							default: b(() => [p("span", Et, v(Ln.value), 1)]),
							_: 1
						}, 8, ["tone"])]),
						t[66] ||= p("dt", null, "Status", -1),
						p("dd", Dt, v(Y.value?.status ?? "unknown"), 1),
						t[67] ||= p("dt", null, "Reading", -1),
						p("dd", null, [h(r, { tone: $.value ? "warning" : "success" }, {
							default: b(() => [p("span", Ot, v(Nn.value), 1)]),
							_: 1
						}, 8, ["tone"])]),
						Y.value?.measuredAt ? (g(), f(c, { key: 0 }, [t[63] ||= p("dt", null, "Measured", -1), p("dd", null, v(w(Y.value?.measuredAt)), 1)], 64)) : d("", !0),
						$.value && Y.value?.error ? (g(), f(c, { key: 1 }, [t[64] ||= p("dt", null, "Why", -1), p("dd", kt, v(Y.value?.error), 1)], 64)) : d("", !0)
					])])
				]),
				X.value.length > 0 ? (g(), f("div", At, [
					p("h3", jt, "Latency History (last " + v(y(oe)(X.value.length, "measurement", "measurements")) + ")", 1),
					$.value ? (g(), f("p", Mt, " No new measurement — the newest reading is stale. ")) : d("", !0),
					p("div", {
						class: "admin-remote__latency-bars",
						role: "img",
						"aria-label": `Latency graph showing ${y(oe)(X.value.length, "measurement", "measurements")}`
					}, [(g(!0), f(c, null, me(X.value, (e, t) => (g(), f("div", {
						key: t,
						class: "admin-remote__latency-bar-wrap",
						title: `${e.ms}ms at ${w(e.at)}${e.stale ? " (stale)" : ""}`
					}, [p("div", {
						class: de(["admin-remote__latency-bar", [`admin-remote__latency-bar--${e.ms < 100 ? "good" : e.ms < 500 ? "warn" : "bad"}`, { "admin-remote__latency-bar--stale": e.stale }]]),
						style: fe({ height: `${Math.min(100, e.ms / 600 * 100)}%` })
					}, null, 6), p("span", Ft, v(e.ms), 1)], 8, Pt))), 128))], 8, Nt),
					t[69] ||= ce("<div class=\"admin-remote__latency-legend\" data-v-1c87a374><span class=\"admin-remote__latency-legend-item\" data-v-1c87a374><span class=\"admin-remote__latency-dot admin-remote__latency-dot--good\" data-v-1c87a374></span> &lt;100ms</span><span class=\"admin-remote__latency-legend-item\" data-v-1c87a374><span class=\"admin-remote__latency-dot admin-remote__latency-dot--warn\" data-v-1c87a374></span> 100-500ms</span><span class=\"admin-remote__latency-legend-item\" data-v-1c87a374><span class=\"admin-remote__latency-dot admin-remote__latency-dot--bad\" data-v-1c87a374></span> &gt;500ms</span></div>", 1)
				])) : d("", !0),
				p("div", It, [h(i, {
					variant: "outline",
					size: "sm",
					loading: Z.value,
					onClick: zn
				}, {
					default: b(() => [...t[70] ||= [m(" Refresh ", -1)]]),
					_: 1
				}, 8, ["loading"])])
			], 64)) : Y.value?.status === "offline" ? (g(), f("div", Lt, [J.value !== null && J.value.isEnrolled === !1 ? (g(), f("p", Rt, " Not enrolled in hub. ")) : q.value !== null && q.value.connected === !1 ? (g(), f("p", zt, " Relay disconnected. ")) : (g(), f("p", Bt, " Hub unreachable. "))])) : (g(), f("p", Vt, " No network health data available. "))])) : d("", !0)]),
			h(ae, {
				modelValue: M.value,
				"onUpdate:modelValue": t[7] ||= (e) => M.value = e,
				title: "Initiate hub pairing",
				onClose: an
			}, {
				footer: b(() => [h(i, {
					variant: "ghost",
					size: "sm",
					onClick: an
				}, {
					default: b(() => [...t[74] ||= [m("Cancel", -1)]]),
					_: 1
				}), P.value ? (g(), u(i, {
					key: 0,
					variant: "solid",
					size: "sm",
					loading: en.value,
					onClick: sn
				}, {
					default: b(() => [...t[75] ||= [m(" Poll for completion ", -1)]]),
					_: 1
				}, 8, ["loading"])) : (g(), u(i, {
					key: 1,
					variant: "solid",
					size: "sm",
					loading: $t.value,
					disabled: N.value === "",
					onClick: on
				}, {
					default: b(() => [...t[76] ||= [m(" Initiate pairing ", -1)]]),
					_: 1
				}, 8, ["loading", "disabled"]))]),
				default: b(() => [P.value ? (g(), f("div", Ht, [t[71] ||= p("p", null, "Enter this claim code on the hub:", -1), p("p", Ut, v(P.value), 1)])) : (g(), f("form", {
					key: 1,
					class: "admin-remote__form",
					onSubmit: _e(on, ["prevent"])
				}, [p("label", Wt, [t[72] ||= p("span", { class: "admin-remote__label" }, "Hub URL", -1), ge(p("input", {
					"onUpdate:modelValue": t[5] ||= (e) => N.value = e,
					type: "url",
					class: "admin-remote__input",
					autocomplete: "off",
					placeholder: "https://hub.example.com",
					required: ""
				}, null, 512), [[he, N.value]])]), p("label", Gt, [t[73] ||= p("span", { class: "admin-remote__label" }, "Server name", -1), ge(p("input", {
					"onUpdate:modelValue": t[6] ||= (e) => Zt.value = e,
					type: "text",
					class: "admin-remote__input",
					autocomplete: "off",
					placeholder: "Phlix Server"
				}, null, 512), [[he, Zt.value]])])], 32))]),
				_: 1
			}, 8, ["modelValue"])
		]));
	}
}), [["__scopeId", "data-v-1c87a374"]]);
export { Jt as default };

//# sourceMappingURL=RemoteAccessPage-D2tQT3gd.js.map