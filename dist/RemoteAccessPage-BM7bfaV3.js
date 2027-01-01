import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createStaticVNode as ee, createTextVNode as o, createVNode as s, defineComponent as c, inject as te, normalizeClass as ne, normalizeStyle as re, onMounted as ie, openBlock as l, ref as u, renderList as ae, toDisplayString as d, unref as oe, vModelText as se, withCtx as f, withDirectives as ce, withModifiers as le } from "vue";
import { N as ue, t as de } from "./client-8Rvw_Gil.js";
import { t as et } from "./remoteAccess-kpiP22X6.js";
import { t as tt } from "./networkHealth-BnY90uZW.js";
import { t as nt } from "./useToastStore-C-q9iRWV.js";
import { r as p } from "./wireErrors-5kOR09Rr.js";
import { t as m } from "./Badge-CU4oiu5A.js";
import { t as rt } from "./PageHint-BbbBoHH9.js";
import { t as it } from "./helpLinks-CN9XVFOD.js";
import { t as h } from "./Button-CvISsL1K.js";
import { t as at } from "./Modal-BLKec4Vt.js";
import { t as g } from "./Skeleton-BYvmo4Wh.js";
import { t as _ } from "./EmptyState-C0b6xKuh.js";
import { t as v } from "./Icon-CW9FfPUX.js";
import { c as ot } from "./messages-RxH5gpln.js";
import { t as st } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/admin/RemoteAccessPage.vue?vue&type=script&setup=true&lang.ts
var ct = {
	class: "admin-remote",
	"aria-labelledby": "remote-access-heading"
}, lt = { class: "admin-remote__head" }, ut = {
	id: "remote-access-heading",
	class: "admin-remote__title"
}, dt = {
	class: "admin-remote__section",
	"aria-labelledby": "remote-hub-heading"
}, en = ["aria-expanded"], tn = { class: "admin-remote__section-title" }, nn = { class: "admin-remote__section-summary" }, rn = {
	key: 0,
	id: "remote-hub-body",
	class: "admin-remote__section-body"
}, an = {
	key: 0,
	class: "admin-remote__skel"
}, on = {
	key: 2,
	class: "admin-remote__empty",
	role: "status"
}, sn = {
	key: 0,
	class: "admin-remote__dl"
}, cn = { class: "admin-remote__actions" }, ln = {
	class: "admin-remote__section",
	"aria-labelledby": "remote-subdomain-heading"
}, un = ["aria-expanded"], dn = { class: "admin-remote__section-title" }, er = { class: "admin-remote__section-summary" }, tr = {
	key: 0,
	id: "remote-subdomain-body",
	class: "admin-remote__section-body"
}, nr = {
	key: 0,
	class: "admin-remote__skel"
}, rr = {
	key: 2,
	class: "admin-remote__empty",
	role: "status"
}, ir = {
	key: 0,
	class: "admin-remote__dl"
}, ar = { class: "admin-remote__actions" }, or = {
	class: "admin-remote__section",
	"aria-labelledby": "remote-relay-heading"
}, sr = ["aria-expanded"], cr = { class: "admin-remote__section-title" }, lr = { class: "admin-remote__section-summary" }, ur = {
	key: 0,
	id: "remote-relay-body",
	class: "admin-remote__section-body"
}, dr = {
	key: 0,
	class: "admin-remote__skel"
}, ei = {
	key: 2,
	class: "admin-remote__empty",
	role: "status"
}, ti = { class: "admin-remote__dl" }, ni = { class: "admin-remote__freshness admin-remote__freshness--relay-status" }, ri = {
	key: 0,
	class: "admin-remote__hint"
}, ii = { class: "admin-remote__error-text" }, ai = { class: "admin-remote__actions" }, oi = {
	class: "admin-remote__section",
	"aria-labelledby": "remote-portforward-heading"
}, si = ["aria-expanded"], ci = { class: "admin-remote__section-title" }, li = { class: "admin-remote__section-summary" }, ui = {
	key: 0,
	id: "remote-portforward-body",
	class: "admin-remote__section-body"
}, di = {
	key: 0,
	class: "admin-remote__skel"
}, ea = {
	key: 2,
	class: "admin-remote__empty",
	role: "status"
}, ta = { class: "admin-remote__dl" }, na = {
	key: 0,
	class: "admin-remote__candidates"
}, ra = { class: "admin-remote__candidates-list" }, ia = { class: "admin-remote__actions" }, aa = {
	class: "admin-remote__section",
	"aria-labelledby": "remote-networkhealth-heading"
}, oa = ["aria-expanded"], sa = { class: "admin-remote__section-title" }, ca = { class: "admin-remote__section-summary" }, la = {
	key: 0,
	id: "remote-networkhealth-body",
	class: "admin-remote__section-body"
}, ua = {
	key: 0,
	class: "admin-remote__skel"
}, da = { class: "admin-remote__health-grid" }, eo = { class: "admin-remote__health-card" }, to = { class: "admin-remote__dl" }, no = { class: "admin-remote__freshness admin-remote__freshness--relay-health" }, ro = { class: "admin-remote__health-connect-error" }, io = { class: "admin-remote__health-connect-error-at" }, ao = { class: "admin-remote__health-card" }, oo = { class: "admin-remote__dl" }, so = { class: "admin-remote__freshness admin-remote__freshness--hub-health" }, co = { class: "admin-remote__hub-last-latency" }, lo = { class: "admin-remote__health-card" }, uo = { class: "admin-remote__dl" }, es = { class: "admin-remote__latency-current" }, ts = { class: "admin-remote__capitalize" }, ns = { class: "admin-remote__freshness admin-remote__freshness--network" }, rs = { class: "admin-remote__stale-reason" }, is = {
	key: 0,
	class: "admin-remote__latency-graph"
}, as = { class: "admin-remote__latency-graph-title" }, os = {
	key: 0,
	class: "admin-remote__latency-stale-note",
	role: "status"
}, ss = ["aria-label"], cs = ["title"], ls = { class: "admin-remote__latency-value" }, us = { class: "admin-remote__actions" }, ds = {
	key: 3,
	class: "admin-remote__offline-info"
}, ec = {
	key: 0,
	class: "admin-remote__offline-msg"
}, tc = {
	key: 1,
	class: "admin-remote__offline-msg"
}, nc = {
	key: 2,
	class: "admin-remote__offline-msg"
}, rc = {
	key: 4,
	class: "admin-remote__empty",
	role: "status"
}, ic = {
	key: 0,
	class: "admin-remote__claim"
}, ac = { class: "admin-remote__claim-code" }, oc = { class: "admin-remote__field" }, sc = { class: "admin-remote__field" }, cc = "Couldn’t load hub status", lc = "Couldn’t load subdomain status", uc = "Couldn’t load relay status", dc = "Couldn’t load port-forward status", el = "Couldn’t load network health", tl = 10, nl = "Not measured yet", rl = /*#__PURE__*/ st(/* @__PURE__ */ c({
	__name: "RemoteAccessPage",
	props: { client: {} },
	setup(c) {
		let st = c, rl = te("apiBase", ""), y = te("phlixConfig", null), il = t(() => typeof rl == "string" ? rl : rl?.value ?? ""), b = new et(st.client ?? new de({ baseUrl: il.value })), al = new tt(st.client ?? new de({ baseUrl: il.value })), x = nt();
		function S(e) {
			let t = new Date(e);
			return Number.isNaN(t.getTime()) ? e : t.toLocaleString();
		}
		let C = u({
			hub: !0,
			subdomain: !1,
			relay: !1,
			portforward: !1,
			networkhealth: !1
		});
		function w(e) {
			let t = C.value[e];
			C.value[e] = !t, e === "networkhealth" && !t && !Z.value && q.value === null && np();
		}
		let T = u(null), ol = u(!0), E = u(null), D = u(!1), sl = u(!1), O = u(!1), cl = u(!1), k = u(""), ll = u("Phlix Server"), A = u(null), ul = u(null), dl = u(!1), j = u(!1), eu = t(() => ol.value ? "Loading…" : T.value === null ? "Unable to load" : T.value.paired ? `Paired${T.value.serverId ? ` (${T.value.serverId})` : ""}` : "Not paired");
		async function tu() {
			ol.value = !0, E.value = null;
			try {
				T.value = await b.hubStatus();
			} catch (e) {
				E.value = p(e, cc, y?.locale), x.error(E.value);
			} finally {
				ol.value = !1;
			}
		}
		function nu() {
			cl.value = !0;
		}
		function ru() {
			cl.value = !1, A.value = null, ul.value = null;
		}
		async function iu() {
			if (!dl.value) {
				if (k.value === "") x.error("Hub URL is required.");
				else {
					dl.value = !0;
					try {
						let e = await b.hubPair(k.value, ll.value);
						if (e.success) A.value = e.claimCode ?? null, ul.value = e.claimId ?? null, x.success("Pairing initiated. Complete the claim on the hub, then check pairing status.");
						else {
							let t = e.message;
							x.error(typeof t == "string" && t !== "" ? t : "Couldn’t initiate pairing.");
						}
					} catch (e) {
						x.error(p(e, "Couldn’t initiate pairing.", y?.locale));
					} finally {
						dl.value = !1;
					}
				}
			}
		}
		async function au() {
			if (ul.value !== null && k.value !== "" && !j.value) {
				j.value = !0;
				try {
					let e = await b.hubPoll(ul.value, k.value);
					e.success && e.token ? (await b.hubComplete(e.token, "", e.serverId ?? "", k.value), x.success("Hub paired successfully."), ru(), await tu()) : !e.success && e.message && x.error(e.message);
				} catch (e) {
					x.error(p(e, "Couldn’t check pairing status.", y?.locale));
				} finally {
					j.value = !1;
				}
			}
		}
		async function ou() {
			if (!D.value) {
				D.value = !0;
				try {
					await b.hubUnenroll(), x.success("Hub unenrolled."), await tu();
				} catch (e) {
					x.error(p(e, "Couldn’t unenroll.", y?.locale));
				} finally {
					D.value = !1;
				}
			}
		}
		async function su() {
			O.value && !D.value && (await ou(), O.value = !1);
		}
		async function cu() {
			if (!sl.value) {
				sl.value = !0;
				try {
					let e = await b.hubHeartbeat();
					if (e.success) x.success("Heartbeat sent.");
					else {
						let t = e.message;
						x.error(typeof t == "string" && t !== "" ? t : "Heartbeat failed.");
					}
				} catch (e) {
					x.error(p(e, "Couldn’t send heartbeat.", y?.locale));
				} finally {
					sl.value = !1;
				}
			}
		}
		let M = u(null), lu = u(!0), N = u(null), P = u(!1), F = u(!1), I = u(!1), uu = t(() => lu.value ? "Loading…" : M.value === null ? "Unable to load" : M.value.claimed ? `Claimed${M.value.subdomain ? ` (${M.value.subdomain})` : ""}` : "Not claimed");
		async function du() {
			lu.value = !0, N.value = null;
			try {
				M.value = await b.subdomainStatus();
			} catch (e) {
				N.value = p(e, lc, y?.locale), x.error(N.value);
			} finally {
				lu.value = !1;
			}
		}
		async function ed() {
			if (!P.value) {
				P.value = !0;
				try {
					await b.subdomainClaim(), x.success("Subdomain claimed."), await du();
				} catch (e) {
					x.error(p(e, "Couldn’t claim subdomain.", y?.locale));
				} finally {
					P.value = !1;
				}
			}
		}
		async function td() {
			if (!F.value) {
				F.value = !0;
				try {
					await b.subdomainRelease(), x.success("Subdomain released."), await du();
				} catch (e) {
					x.error(p(e, "Couldn’t release subdomain.", y?.locale));
				} finally {
					F.value = !1;
				}
			}
		}
		async function nd() {
			I.value && !F.value && (await td(), I.value = !1);
		}
		let L = u(null), rd = u(!0), R = u(null), z = u(!1), B = u(!1), id = u(!1), V = u(null), ad = t(() => {
			if (rd.value) return "Loading…";
			let e = L.value;
			if (e === null) return "Unable to load";
			if (e.connected) {
				let e = V.value?.latencyMs;
				return e == null ? "Connected" : `Connected (${e}ms latency)`;
			}
			return e.disabled ? "Disabled" : e.enrolled === !1 ? "Not paired" : "Disconnected";
		}), od = t(() => z.value || B.value), sd = t(() => {
			let e = V.value;
			return e === null ? null : e.latencyMs == null ? "Not measured yet" : `${e.latencyMs}ms`;
		});
		async function H() {
			rd.value = !0, R.value = null;
			try {
				L.value = await b.relayStatus(), V.value = null;
			} catch (e) {
				R.value = p(e, uc, y?.locale), x.error(R.value);
			} finally {
				rd.value = !1;
			}
		}
		async function cd() {
			if (!z.value) {
				z.value = !0;
				try {
					let e = await b.relayEnable();
					x.success(e.message || "Relay enabled; takes effect on the next server reload.", e.disabled ? { tone: "warning" } : void 0), await H();
				} catch (e) {
					x.error(p(e, "Couldn’t enable relay.", y?.locale));
				} finally {
					z.value = !1;
				}
			}
		}
		async function ld() {
			if (!B.value) {
				B.value = !0;
				try {
					let e = await b.relayDisable();
					x.success(e.message || "Relay disabled; takes effect on the next server reload."), await H();
				} catch (e) {
					x.error(p(e, "Couldn’t disable relay.", y?.locale));
				} finally {
					B.value = !1;
				}
			}
		}
		function ud(e) {
			let t = typeof e == "object" && e ? e : {};
			return {
				message: typeof t.message == "string" && t.message !== "" ? t.message : "Relay not connected.",
				reason: typeof t.lastConnectError == "string" && t.lastConnectError !== "" ? ` (${t.lastConnectError})` : ""
			};
		}
		async function dd() {
			if (!id.value) {
				id.value = !0;
				try {
					let e = await b.relayPing();
					V.value = e, e.latencyMs == null ? x.info("Relay connected; latency not measured yet.") : x.success(`Relay latency: ${e.latencyMs}ms.`);
				} catch (e) {
					if (V.value = null, e instanceof ue && e.status === 409) {
						let t = ud(e.body);
						x.error(`${t.message}${t.reason}`), await H();
					} else x.error(p(e, "Couldn’t ping relay.", y?.locale));
				} finally {
					id.value = !1;
				}
			}
		}
		let U = u(null), ef = u(!0), W = u(null), G = u(!1), K = u(!1), tf = u([]), nf = t(() => ef.value ? "Loading…" : U.value === null ? "Unable to load" : U.value.enabled ? U.value.externalIp ? `Enabled (${U.value.externalIp}:${U.value.externalPort})` : "Enabled" : "Disabled"), rf = t(() => G.value || K.value);
		async function af() {
			ef.value = !0, W.value = null;
			try {
				let [e, t] = await Promise.all([b.portForwardStatus(), b.portForwardCandidates()]);
				U.value = e, tf.value = t.candidates;
			} catch (e) {
				W.value = p(e, dc, y?.locale), x.error(W.value);
			} finally {
				ef.value = !1;
			}
		}
		async function of() {
			if (!G.value) {
				G.value = !0;
				try {
					await b.portForwardEnable(), x.success("Port forwarding enabled."), await af();
				} catch (e) {
					x.error(p(e, "Couldn’t enable port forwarding.", y?.locale));
				} finally {
					G.value = !1;
				}
			}
		}
		async function sf() {
			if (!K.value) {
				K.value = !0;
				try {
					await b.portForwardDisable(), x.success("Port forwarding disabled."), await af();
				} catch (e) {
					x.error(p(e, "Couldn’t disable port forwarding.", y?.locale));
				} finally {
					K.value = !1;
				}
			}
		}
		let q = u(null), J = u(null), Y = u(null), X = u([]), Z = u(!1), Q = u(null), $ = t(() => Y.value?.stale === !0), cf = t(() => $.value ? "Stale" : "Live"), lf = t(() => q.value?.stale === !0 ? "Stale" : "Live"), uf = t(() => J.value?.stale === !0 ? "Stale" : "Live"), df = t(() => L.value?.stale === !0 ? "Stale" : "Live"), ep = t(() => {
			let e = Y.value?.latencyMs;
			return e == null ? nl : `${e}ms`;
		}), tp = t(() => {
			let e = J.value?.lastLatencyMs;
			return e == null ? nl : `${e}ms`;
		});
		async function np() {
			Z.value = !0, Q.value = null;
			try {
				let e = await al.getHealthSnapshot();
				if (q.value = e.relay, J.value = e.hub, Y.value = e.network, e.network.latencyMs !== null) {
					let t = e.network.measuredAt;
					X.value.some((e) => e.at === t) || (X.value.push({
						ms: e.network.latencyMs,
						at: t,
						stale: e.network.stale
					}), X.value.length > tl && (X.value = X.value.slice(-10)));
				}
			} catch (e) {
				Q.value = p(e, el, y?.locale), x.error(Q.value);
			} finally {
				Z.value = !1;
			}
		}
		let rp = t(() => {
			if (Z.value) return "Loading…";
			if (Q.value) return "Error loading";
			if (q.value === null) return "Not available";
			let e = Y.value?.latencyMs, t = Y.value?.status ?? "offline", n = $.value ? " — stale" : "";
			return e == null ? `${t}${n}` : `${t} (${e}ms)${n}`;
		});
		return ie(() => {
			tu(), du(), H(), af();
		}), (t, c) => (l(), i("section", ct, [
			a("header", lt, [a("h1", ut, [s(v, {
				name: "monitor",
				class: "admin-remote__title-icon"
			}), c[14] ||= o(" Remote Access ", -1)])]),
			s(rt, {
				links: oe(it)["remote-access"].links,
				details: oe(it)["remote-access"].details
			}, {
				default: f(() => [...c[15] ||= [
					o(" Reach your server from outside your home network. ", -1),
					a("strong", null, "Hub pairing", -1),
					o(" links this server to a Phlix hub — ", -1),
					a("strong", null, "Initiate pairing", -1),
					o(" starts it, then ", -1),
					a("strong", null, "Send heartbeat", -1),
					o(" keeps it alive and ", -1),
					a("strong", null, "Unenroll", -1),
					o(" disconnects. ", -1),
					a("strong", null, "Subdomain", -1),
					o(" claims a friendly public address. Can’t open ports? Use the ", -1),
					a("strong", null, "Relay tunnel", -1),
					o(": it forwards traffic through the hub, and ", -1),
					a("strong", null, "Ping", -1),
					o(" measures its latency. ", -1),
					a("strong", null, "Port forwarding", -1),
					o(" opens a port on your router automatically. Each section expands to show its status and controls. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			a("section", dt, [a("button", {
				type: "button",
				class: "admin-remote__section-header",
				"aria-expanded": C.value.hub,
				"aria-controls": "remote-hub-body",
				onClick: c[0] ||= (e) => w("hub")
			}, [a("span", tn, [c[16] ||= a("h2", { id: "remote-hub-heading" }, "Hub pairing", -1), s(v, {
				name: C.value.hub ? "chevron-up" : "chevron-down",
				class: "admin-remote__chevron"
			}, null, 8, ["name"])]), a("span", nn, d(eu.value), 1)], 8, en), C.value.hub ? (l(), i("div", rn, [ol.value ? (l(), i("div", an, [s(g, {
				variant: "text",
				lines: 3
			})])) : E.value ? (l(), n(_, {
				key: 1,
				icon: "alert",
				title: cc,
				description: E.value && E.value !== cc ? E.value : void 0,
				role: "alert"
			}, {
				actions: f(() => [s(h, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: tu
				}, {
					default: f(() => [...c[17] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : T.value === null ? (l(), i("p", on, " No hub status available. ")) : (l(), i(e, { key: 3 }, [T.value.paired ? (l(), i("dl", sn, [
				T.value.serverId ? (l(), i(e, { key: 0 }, [c[18] ||= a("dt", null, "Server ID", -1), a("dd", null, d(T.value.serverId), 1)], 64)) : r("", !0),
				T.value.hubUrl ? (l(), i(e, { key: 1 }, [c[19] ||= a("dt", null, "Hub URL", -1), a("dd", null, d(T.value.hubUrl), 1)], 64)) : r("", !0),
				T.value.enrolledAt ? (l(), i(e, { key: 2 }, [c[20] ||= a("dt", null, "Enrolled at", -1), a("dd", null, d(S(T.value.enrolledAt)), 1)], 64)) : r("", !0)
			])) : r("", !0), a("div", cn, [T.value.paired ? (l(), i(e, { key: 1 }, [s(h, {
				variant: "outline",
				size: "sm",
				loading: sl.value,
				onClick: cu
			}, {
				default: f(() => [...c[22] ||= [o(" Send heartbeat ", -1)]]),
				_: 1
			}, 8, ["loading"]), s(h, {
				variant: "ghost",
				size: "sm",
				onClick: c[1] ||= (e) => O.value = !0
			}, {
				default: f(() => [...c[23] ||= [o(" Unenroll ", -1)]]),
				_: 1
			})], 64)) : (l(), n(h, {
				key: 0,
				variant: "solid",
				size: "sm",
				onClick: nu
			}, {
				default: f(() => [...c[21] ||= [o(" Initiate pairing ", -1)]]),
				_: 1
			}))])], 64))])) : r("", !0)]),
			a("section", ln, [a("button", {
				type: "button",
				class: "admin-remote__section-header",
				"aria-expanded": C.value.subdomain,
				"aria-controls": "remote-subdomain-body",
				onClick: c[2] ||= (e) => w("subdomain")
			}, [a("span", dn, [c[24] ||= a("h2", { id: "remote-subdomain-heading" }, "Subdomain", -1), s(v, {
				name: C.value.subdomain ? "chevron-up" : "chevron-down",
				class: "admin-remote__chevron"
			}, null, 8, ["name"])]), a("span", er, d(uu.value), 1)], 8, un), C.value.subdomain ? (l(), i("div", tr, [lu.value ? (l(), i("div", nr, [s(g, {
				variant: "text",
				lines: 2
			})])) : N.value ? (l(), n(_, {
				key: 1,
				icon: "alert",
				title: lc,
				description: N.value && N.value !== lc ? N.value : void 0,
				role: "alert"
			}, {
				actions: f(() => [s(h, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: du
				}, {
					default: f(() => [...c[25] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : M.value === null ? (l(), i("p", rr, " No subdomain status available. ")) : (l(), i(e, { key: 3 }, [M.value.claimed ? (l(), i("dl", ir, [M.value.subdomain ? (l(), i(e, { key: 0 }, [c[26] ||= a("dt", null, "Subdomain", -1), a("dd", null, d(M.value.subdomain), 1)], 64)) : r("", !0), M.value.fqdn ? (l(), i(e, { key: 1 }, [c[27] ||= a("dt", null, "FQDN", -1), a("dd", null, d(M.value.fqdn), 1)], 64)) : r("", !0)])) : r("", !0), a("div", ar, [M.value.claimed ? (l(), n(h, {
				key: 1,
				variant: "ghost",
				size: "sm",
				onClick: c[3] ||= (e) => I.value = !0
			}, {
				default: f(() => [...c[29] ||= [o(" Release subdomain ", -1)]]),
				_: 1
			})) : (l(), n(h, {
				key: 0,
				variant: "solid",
				size: "sm",
				loading: P.value,
				onClick: ed
			}, {
				default: f(() => [...c[28] ||= [o(" Claim subdomain ", -1)]]),
				_: 1
			}, 8, ["loading"]))])], 64))])) : r("", !0)]),
			a("section", or, [a("button", {
				type: "button",
				class: "admin-remote__section-header",
				"aria-expanded": C.value.relay,
				"aria-controls": "remote-relay-body",
				onClick: c[4] ||= (e) => w("relay")
			}, [a("span", cr, [c[30] ||= a("h2", { id: "remote-relay-heading" }, "Relay tunnel", -1), s(v, {
				name: C.value.relay ? "chevron-up" : "chevron-down",
				class: "admin-remote__chevron"
			}, null, 8, ["name"])]), a("span", lr, d(ad.value), 1)], 8, sr), C.value.relay ? (l(), i("div", ur, [rd.value ? (l(), i("div", dr, [s(g, {
				variant: "text",
				lines: 2
			})])) : R.value ? (l(), n(_, {
				key: 1,
				icon: "alert",
				title: uc,
				description: R.value && R.value !== uc ? R.value : void 0,
				role: "alert"
			}, {
				actions: f(() => [s(h, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: H
				}, {
					default: f(() => [...c[31] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : L.value === null ? (l(), i("p", ei, " No relay status available. ")) : (l(), i(e, { key: 3 }, [
				a("dl", ti, [
					c[34] ||= a("dt", null, "Status", -1),
					a("dd", null, [s(m, { tone: L.value.connected ? "success" : "neutral" }, {
						default: f(() => [o(d(L.value.connected ? "Connected" : "Disconnected"), 1)]),
						_: 1
					}, 8, ["tone"])]),
					c[35] ||= a("dt", null, "State file", -1),
					a("dd", null, [s(m, { tone: L.value.stale ? "warning" : "success" }, {
						default: f(() => [a("span", ni, d(df.value), 1)]),
						_: 1
					}, 8, ["tone"])]),
					c[36] ||= a("dt", null, "Active", -1),
					a("dd", null, d(L.value.active ? "Yes" : "No"), 1),
					c[37] ||= a("dt", null, "Enrolled", -1),
					a("dd", null, [s(m, { tone: L.value.enrolled ? "success" : "neutral" }, {
						default: f(() => [o(d(L.value.enrolled ? "Yes" : "No"), 1)]),
						_: 1
					}, 8, ["tone"])]),
					c[38] ||= a("dt", null, "Kill-switch", -1),
					a("dd", null, [s(m, { tone: L.value.disabled ? "warning" : "success" }, {
						default: f(() => [o(d(L.value.disabled ? "Disabled" : "Enabled"), 1)]),
						_: 1
					}, 8, ["tone"])]),
					sd.value === null ? r("", !0) : (l(), i(e, { key: 0 }, [c[32] ||= a("dt", null, "Latency", -1), a("dd", null, [o(d(sd.value) + " ", 1), V.value && V.value.latencyMs != null ? (l(), i("span", ri, d(V.value.heartbeatStale === !0 ? "(stale — heartbeat worker not running)" : "(last recorded heartbeat)"), 1)) : r("", !0)])], 64)),
					L.value.lastConnectError ? (l(), i(e, { key: 1 }, [c[33] ||= a("dt", null, "Last error", -1), a("dd", ii, [o(d(L.value.lastConnectError) + " ", 1), L.value.lastConnectErrorAt ? (l(), i(e, { key: 0 }, [o(" (" + d(S(L.value.lastConnectErrorAt)) + ") ", 1)], 64)) : r("", !0)])], 64)) : r("", !0)
				]),
				c[42] ||= a("p", {
					class: "admin-remote__notice",
					role: "note"
				}, " Enable and Disable persist a setting the relay reads on start-up — the change takes effect on the next server reload, not instantly. ", -1),
				a("div", ai, [s(h, {
					variant: "outline",
					size: "sm",
					loading: id.value,
					disabled: !L.value.connected,
					onClick: dd
				}, {
					default: f(() => [...c[39] ||= [o(" Ping ", -1)]]),
					_: 1
				}, 8, ["loading", "disabled"]), L.value.disabled ? (l(), n(h, {
					key: 0,
					variant: "solid",
					size: "sm",
					loading: z.value,
					disabled: od.value,
					onClick: cd
				}, {
					default: f(() => [...c[40] ||= [o(" Enable ", -1)]]),
					_: 1
				}, 8, ["loading", "disabled"])) : (l(), n(h, {
					key: 1,
					variant: "ghost",
					size: "sm",
					loading: B.value,
					disabled: od.value,
					onClick: ld
				}, {
					default: f(() => [...c[41] ||= [o(" Disable ", -1)]]),
					_: 1
				}, 8, ["loading", "disabled"]))])
			], 64))])) : r("", !0)]),
			a("section", oi, [a("button", {
				type: "button",
				class: "admin-remote__section-header",
				"aria-expanded": C.value.portforward,
				"aria-controls": "remote-portforward-body",
				onClick: c[5] ||= (e) => w("portforward")
			}, [a("span", ci, [c[43] ||= a("h2", { id: "remote-portforward-heading" }, "Port forwarding", -1), s(v, {
				name: C.value.portforward ? "chevron-up" : "chevron-down",
				class: "admin-remote__chevron"
			}, null, 8, ["name"])]), a("span", li, d(nf.value), 1)], 8, si), C.value.portforward ? (l(), i("div", ui, [ef.value ? (l(), i("div", di, [s(g, {
				variant: "text",
				lines: 3
			})])) : W.value ? (l(), n(_, {
				key: 1,
				icon: "alert",
				title: dc,
				description: W.value && W.value !== dc ? W.value : void 0,
				role: "alert"
			}, {
				actions: f(() => [s(h, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: af
				}, {
					default: f(() => [...c[44] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : U.value === null ? (l(), i("p", ea, " No port-forward status available. ")) : (l(), i(e, { key: 3 }, [
				a("dl", ta, [
					c[48] ||= a("dt", null, "Enabled", -1),
					a("dd", null, [s(m, { tone: U.value.enabled ? "success" : "neutral" }, {
						default: f(() => [o(d(U.value.enabled ? "Yes" : "No"), 1)]),
						_: 1
					}, 8, ["tone"])]),
					U.value.method ? (l(), i(e, { key: 0 }, [c[45] ||= a("dt", null, "Method", -1), a("dd", null, d(U.value.method), 1)], 64)) : r("", !0),
					U.value.externalIp ? (l(), i(e, { key: 1 }, [c[46] ||= a("dt", null, "External IP", -1), a("dd", null, d(U.value.externalIp), 1)], 64)) : r("", !0),
					U.value.externalPort ? (l(), i(e, { key: 2 }, [c[47] ||= a("dt", null, "External port", -1), a("dd", null, d(U.value.externalPort), 1)], 64)) : r("", !0)
				]),
				tf.value.length > 0 ? (l(), i("div", na, [c[49] ||= a("h3", { class: "admin-remote__candidates-title" }, "Hostname candidates", -1), a("ul", ra, [(l(!0), i(e, null, ae(tf.value, (e, t) => (l(), i("li", { key: t }, d(e.hostname), 1))), 128))])])) : r("", !0),
				a("div", ia, [U.value.enabled ? (l(), n(h, {
					key: 1,
					variant: "ghost",
					size: "sm",
					loading: K.value,
					disabled: rf.value,
					onClick: sf
				}, {
					default: f(() => [...c[51] ||= [o(" Disable ", -1)]]),
					_: 1
				}, 8, ["loading", "disabled"])) : (l(), n(h, {
					key: 0,
					variant: "solid",
					size: "sm",
					loading: G.value,
					disabled: rf.value,
					onClick: of
				}, {
					default: f(() => [...c[50] ||= [o(" Enable ", -1)]]),
					_: 1
				}, 8, ["loading", "disabled"]))])
			], 64))])) : r("", !0)]),
			a("section", aa, [a("button", {
				type: "button",
				class: "admin-remote__section-header",
				"aria-expanded": C.value.networkhealth,
				"aria-controls": "remote-networkhealth-body",
				onClick: c[6] ||= (e) => w("networkhealth")
			}, [a("span", sa, [c[52] ||= a("h2", { id: "remote-networkhealth-heading" }, "Network health", -1), s(v, {
				name: C.value.networkhealth ? "chevron-up" : "chevron-down",
				class: "admin-remote__chevron"
			}, null, 8, ["name"])]), a("span", ca, d(rp.value), 1)], 8, oa), C.value.networkhealth ? (l(), i("div", la, [Z.value ? (l(), i("div", ua, [s(g, {
				variant: "text",
				lines: 4
			})])) : Q.value ? (l(), n(_, {
				key: 1,
				icon: "alert",
				title: el,
				description: Q.value && Q.value !== el ? Q.value : void 0,
				role: "alert"
			}, {
				actions: f(() => [s(h, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: np
				}, {
					default: f(() => [...c[53] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : q.value !== null && J.value !== null ? (l(), i(e, { key: 2 }, [
				a("div", da, [
					a("div", eo, [c[61] ||= a("h3", { class: "admin-remote__health-card-title" }, "Relay tunnel", -1), a("dl", to, [
						c[57] ||= a("dt", null, "Status", -1),
						a("dd", null, [s(m, { tone: q.value.connected ? "success" : "error" }, {
							default: f(() => [o(d(q.value.connected ? q.value.active ? "Active" : "Connecting" : "Disconnected"), 1)]),
							_: 1
						}, 8, ["tone"])]),
						c[58] ||= a("dt", null, "State file", -1),
						a("dd", null, [s(m, { tone: q.value.stale ? "warning" : "success" }, {
							default: f(() => [a("span", no, d(lf.value), 1)]),
							_: 1
						}, 8, ["tone"])]),
						c[59] ||= a("dt", null, "Reconnect attempts", -1),
						a("dd", null, d(q.value.reconnectAttempts), 1),
						q.value.lastDisconnectTime ? (l(), i(e, { key: 0 }, [c[54] ||= a("dt", null, "Last disconnect", -1), a("dd", null, d(S(q.value.lastDisconnectTime)), 1)], 64)) : r("", !0),
						q.value.lastConnectError === null ? r("", !0) : (l(), i(e, { key: 1 }, [c[55] ||= a("dt", null, "Last error", -1), a("dd", ro, d(q.value.lastConnectError), 1)], 64)),
						q.value.lastConnectErrorAt === null ? r("", !0) : (l(), i(e, { key: 2 }, [c[56] ||= a("dt", null, "Last error at", -1), a("dd", io, d(S(q.value.lastConnectErrorAt)), 1)], 64)),
						c[60] ||= a("dt", null, "Active sessions", -1),
						a("dd", null, d(q.value.activeSessions), 1)
					])]),
					a("div", ao, [c[68] ||= a("h3", { class: "admin-remote__health-card-title" }, "Hub heartbeat", -1), a("dl", oo, [
						c[64] ||= a("dt", null, "Enrolled", -1),
						a("dd", null, [s(m, { tone: J.value.isEnrolled ? "success" : "neutral" }, {
							default: f(() => [o(d(J.value.isEnrolled ? "Yes" : "No"), 1)]),
							_: 1
						}, 8, ["tone"])]),
						c[65] ||= a("dt", null, "State file", -1),
						a("dd", null, [s(m, { tone: J.value.stale ? "warning" : "success" }, {
							default: f(() => [a("span", so, d(uf.value), 1)]),
							_: 1
						}, 8, ["tone"])]),
						c[66] ||= a("dt", null, "Consecutive failures", -1),
						a("dd", null, [s(m, { tone: J.value.consecutiveFailures > 0 ? "warning" : "success" }, {
							default: f(() => [o(d(J.value.consecutiveFailures), 1)]),
							_: 1
						}, 8, ["tone"])]),
						J.value.lastSuccessfulHeartbeat ? (l(), i(e, { key: 0 }, [c[62] ||= a("dt", null, "Last success", -1), a("dd", null, d(S(J.value.lastSuccessfulHeartbeat)), 1)], 64)) : r("", !0),
						c[67] ||= a("dt", null, "Last latency", -1),
						a("dd", co, d(tp.value), 1),
						J.value.enrollmentExpiresAt ? (l(), i(e, { key: 1 }, [c[63] ||= a("dt", null, "Expires", -1), a("dd", null, d(S(J.value.enrollmentExpiresAt)), 1)], 64)) : r("", !0)
					])]),
					a("div", lo, [c[74] ||= a("h3", { class: "admin-remote__health-card-title" }, "Network latency", -1), a("dl", uo, [
						c[71] ||= a("dt", null, "Current", -1),
						a("dd", null, [s(m, { tone: Y.value?.status === "healthy" ? "success" : Y.value?.status === "degraded" ? "warning" : "error" }, {
							default: f(() => [a("span", es, d(ep.value), 1)]),
							_: 1
						}, 8, ["tone"])]),
						c[72] ||= a("dt", null, "Status", -1),
						a("dd", ts, d(Y.value?.status ?? "unknown"), 1),
						c[73] ||= a("dt", null, "Reading", -1),
						a("dd", null, [s(m, { tone: $.value ? "warning" : "success" }, {
							default: f(() => [a("span", ns, d(cf.value), 1)]),
							_: 1
						}, 8, ["tone"])]),
						Y.value?.measuredAt ? (l(), i(e, { key: 0 }, [c[69] ||= a("dt", null, "Measured", -1), a("dd", null, d(S(Y.value?.measuredAt)), 1)], 64)) : r("", !0),
						$.value && Y.value?.error ? (l(), i(e, { key: 1 }, [c[70] ||= a("dt", null, "Why", -1), a("dd", rs, d(Y.value?.error), 1)], 64)) : r("", !0)
					])])
				]),
				X.value.length > 0 ? (l(), i("div", is, [
					a("h3", as, "Latency History (last " + d(oe(ot)(X.value.length, "measurement", "measurements")) + ")", 1),
					$.value ? (l(), i("p", os, " No new measurement — the newest reading is stale. ")) : r("", !0),
					a("div", {
						class: "admin-remote__latency-bars",
						role: "img",
						"aria-label": `Latency graph showing ${oe(ot)(X.value.length, "measurement", "measurements")}`
					}, [(l(!0), i(e, null, ae(X.value, (e, t) => (l(), i("div", {
						key: t,
						class: "admin-remote__latency-bar-wrap",
						title: `${e.ms}ms at ${S(e.at)}${e.stale ? " (stale)" : ""}`
					}, [a("div", {
						class: ne(["admin-remote__latency-bar", [`admin-remote__latency-bar--${e.ms < 100 ? "good" : e.ms < 500 ? "warn" : "bad"}`, { "admin-remote__latency-bar--stale": e.stale }]]),
						style: re({ height: `${Math.min(100, e.ms / 600 * 100)}%` })
					}, null, 6), a("span", ls, d(e.ms), 1)], 8, cs))), 128))], 8, ss),
					c[75] ||= ee("<div class=\"admin-remote__latency-legend\" data-v-7cc580fe><span class=\"admin-remote__latency-legend-item\" data-v-7cc580fe><span class=\"admin-remote__latency-dot admin-remote__latency-dot--good\" data-v-7cc580fe></span> &lt;100ms</span><span class=\"admin-remote__latency-legend-item\" data-v-7cc580fe><span class=\"admin-remote__latency-dot admin-remote__latency-dot--warn\" data-v-7cc580fe></span> 100-500ms</span><span class=\"admin-remote__latency-legend-item\" data-v-7cc580fe><span class=\"admin-remote__latency-dot admin-remote__latency-dot--bad\" data-v-7cc580fe></span> &gt;500ms</span></div>", 1)
				])) : r("", !0),
				a("div", us, [s(h, {
					variant: "outline",
					size: "sm",
					loading: Z.value,
					onClick: np
				}, {
					default: f(() => [...c[76] ||= [o(" Refresh ", -1)]]),
					_: 1
				}, 8, ["loading"])])
			], 64)) : Y.value?.status === "offline" ? (l(), i("div", ds, [J.value !== null && J.value.isEnrolled === !1 ? (l(), i("p", ec, " Not enrolled in hub. ")) : q.value !== null && q.value.connected === !1 ? (l(), i("p", tc, " Relay disconnected. ")) : (l(), i("p", nc, " Hub unreachable. "))])) : (l(), i("p", rc, " No network health data available. "))])) : r("", !0)]),
			s(at, {
				modelValue: cl.value,
				"onUpdate:modelValue": c[9] ||= (e) => cl.value = e,
				title: "Initiate hub pairing",
				onClose: ru
			}, {
				footer: f(() => [s(h, {
					variant: "ghost",
					size: "sm",
					onClick: ru
				}, {
					default: f(() => [...c[80] ||= [o("Cancel", -1)]]),
					_: 1
				}), A.value ? (l(), n(h, {
					key: 0,
					variant: "solid",
					size: "sm",
					loading: j.value,
					onClick: au
				}, {
					default: f(() => [...c[81] ||= [o(" Refresh status ", -1)]]),
					_: 1
				}, 8, ["loading"])) : (l(), n(h, {
					key: 1,
					variant: "solid",
					size: "sm",
					loading: dl.value,
					disabled: k.value === "",
					onClick: iu
				}, {
					default: f(() => [...c[82] ||= [o(" Initiate pairing ", -1)]]),
					_: 1
				}, 8, ["loading", "disabled"]))]),
				default: f(() => [A.value ? (l(), i("div", ic, [c[77] ||= a("p", null, "Enter this claim code on the hub:", -1), a("p", ac, d(A.value), 1)])) : (l(), i("form", {
					key: 1,
					class: "admin-remote__form",
					onSubmit: le(iu, ["prevent"])
				}, [a("label", oc, [c[78] ||= a("span", { class: "admin-remote__label" }, "Hub URL", -1), ce(a("input", {
					"onUpdate:modelValue": c[7] ||= (e) => k.value = e,
					type: "url",
					class: "admin-remote__input",
					autocomplete: "off",
					placeholder: "https://hub.example.com",
					required: ""
				}, null, 512), [[se, k.value]])]), a("label", sc, [c[79] ||= a("span", { class: "admin-remote__label" }, "Server name", -1), ce(a("input", {
					"onUpdate:modelValue": c[8] ||= (e) => ll.value = e,
					type: "text",
					class: "admin-remote__input",
					autocomplete: "off",
					placeholder: "Phlix Server"
				}, null, 512), [[se, ll.value]])])], 32))]),
				_: 1
			}, 8, ["modelValue"]),
			s(at, {
				"model-value": O.value,
				title: "Unenroll hub",
				size: "sm",
				"onUpdate:modelValue": c[11] ||= (e) => O.value = !1
			}, {
				footer: f(() => [s(h, {
					variant: "ghost",
					size: "sm",
					onClick: c[10] ||= (e) => O.value = !1
				}, {
					default: f(() => [...c[83] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(h, {
					variant: "danger",
					size: "sm",
					loading: D.value,
					onClick: su
				}, {
					default: f(() => [...c[84] ||= [o(" Unenroll ", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: f(() => [c[85] ||= a("p", null, " Unenroll from the hub? This tears down the hub link: heartbeats and remote access through the hub stop, and restoring them means starting a new pairing and completing a fresh claim on the hub. ", -1)]),
				_: 1
			}, 8, ["model-value"]),
			s(at, {
				"model-value": I.value,
				title: "Release subdomain",
				size: "sm",
				"onUpdate:modelValue": c[13] ||= (e) => I.value = !1
			}, {
				footer: f(() => [s(h, {
					variant: "ghost",
					size: "sm",
					onClick: c[12] ||= (e) => I.value = !1
				}, {
					default: f(() => [...c[88] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(h, {
					variant: "danger",
					size: "sm",
					loading: F.value,
					onClick: nd
				}, {
					default: f(() => [...c[89] ||= [o(" Release ", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: f(() => [a("p", null, [
					c[86] ||= o(" Release ", -1),
					a("strong", null, d(M.value?.subdomain), 1),
					c[87] ||= o("? The subdomain goes back to the hub's pool and another server may claim it — re-claiming it is not guaranteed. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"])
		]));
	}
}), [["__scopeId", "data-v-7cc580fe"]]);
export { rl as default };

//# sourceMappingURL=RemoteAccessPage-BM7bfaV3.js.map