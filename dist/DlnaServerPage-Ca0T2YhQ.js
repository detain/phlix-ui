import { t as e } from "./client-BgW9vvQv.js";
import { t } from "./dlnaServer-S5kFGj_N.js";
import { t as n } from "./useToastStore-C4gUSEOn.js";
import { r } from "./wireErrors-DOtiuZUq.js";
import { t as i } from "./Button-vXcAhJq4.js";
import { t as a } from "./PageHint-DW6JDPyw.js";
import { t as o } from "./helpLinks-BiOTyPos.js";
import { t as s } from "./Badge-WI8cqfTf.js";
import { t as c } from "./Skeleton-hadcC6aV.js";
import { t as l } from "./EmptyState-BkTKUlNZ.js";
import { f as u } from "./messages-CJrHtZON.js";
import { Fragment as d, computed as f, createBlock as p, createCommentVNode as m, createElementBlock as h, createElementVNode as g, createTextVNode as _, createVNode as v, defineComponent as y, inject as b, onMounted as x, openBlock as S, ref as C, toDisplayString as w, unref as T, withCtx as E } from "vue";
// src/pages/admin/DlnaServerPage.vue?vue&type=script&setup=true&lang.ts
var D = {
	class: "admin-dlna",
	"aria-labelledby": "dlna-heading"
}, O = {
	class: "admin-dlna__card",
	"aria-live": "polite"
}, k = {
	key: 0,
	class: "admin-dlna__loading",
	"aria-hidden": "true"
}, A = { class: "admin-dlna__status" }, j = {
	key: 0,
	class: "admin-dlna__pending",
	role: "status"
}, M = {
	key: 1,
	class: "admin-dlna__message"
}, N = {
	key: 2,
	class: "admin-dlna__details"
}, P = { class: "admin-dlna__actions" }, F = "Couldn’t load DLNA server status", I = /*#__PURE__*/ u(/* @__PURE__ */ y({
	__name: "DlnaServerPage",
	props: { client: {} },
	setup(u) {
		let y = u, I = b("apiBase", ""), L = b("phlixConfig", null), R = f(() => typeof I == "string" ? I : I?.value ?? ""), z = new t(y.client ?? new e({ baseUrl: R.value })), B = n(), V = C(null), H = C(!0), U = C(null), W = C(!1), G = f(() => V.value?.running ?? !1), K = f(() => V.value?.enabled ?? !1), q = f(() => V.value?.reloadPending ?? !1);
		async function J() {
			H.value = !0, U.value = null;
			try {
				V.value = await z.getStatus();
			} catch (e) {
				U.value = r(e, F, L?.locale), B.error(U.value);
			} finally {
				H.value = !1;
			}
		}
		function Y(e, t) {
			let n = e.message || t;
			e.reloadScheduled === !1 ? B.warning(n) : B.success(n);
		}
		async function X() {
			if (!W.value) {
				W.value = !0;
				try {
					let e = await z.start();
					if (!e.success) {
						B.error(e.message || "Couldn’t start DLNA server.");
						return;
					}
					Y(e, "DLNA server started."), await J();
				} catch (e) {
					B.error(r(e, "Couldn’t start DLNA server.", L?.locale));
				} finally {
					W.value = !1;
				}
			}
		}
		async function Z() {
			if (!W.value) {
				W.value = !0;
				try {
					let e = await z.stop();
					if (!e.success) {
						B.error(e.message || "Couldn’t stop DLNA server.");
						return;
					}
					Y(e, "DLNA server stopped."), await J();
				} catch (e) {
					B.error(r(e, "Couldn’t stop DLNA server.", L?.locale));
				} finally {
					W.value = !1;
				}
			}
		}
		return x(J), (e, t) => (S(), h("section", D, [
			t[6] ||= g("header", { class: "admin-dlna__head" }, [g("h1", {
				id: "dlna-heading",
				class: "admin-dlna__title"
			}, "DLNA server")], -1),
			v(a, {
				links: T(o).dlna.links,
				details: T(o).dlna.details
			}, {
				default: E(() => [...t[0] ||= [
					_(" Broadcasts your library over ", -1),
					g("strong", null, "DLNA / UPnP", -1),
					_(" so smart TVs, game consoles, and other players on your network can browse and play it without an app. The ", -1),
					g("strong", null, "Start", -1),
					_(" / ", -1),
					g("strong", null, "Stop", -1),
					_(" button turns the server on or off; the badge shows whether it's running, and once it is you'll see its friendly name, UDN, port, and base URL. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			g("div", O, [H.value ? (S(), h("div", k, [v(c, {
				variant: "text",
				lines: 4
			})])) : U.value ? (S(), p(l, {
				key: 1,
				icon: "alert",
				title: F,
				description: U.value && U.value !== F ? U.value : void 0
			}, {
				actions: E(() => [v(i, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: J
				}, {
					default: E(() => [...t[1] ||= [_("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : (S(), h(d, { key: 2 }, [
				g("div", A, [v(s, {
					tone: G.value ? "success" : "neutral",
					size: "md",
					icon: "monitor"
				}, {
					default: E(() => [_(w(G.value ? "Running" : "Stopped"), 1)]),
					_: 1
				}, 8, ["tone"]), q.value ? (S(), p(s, {
					key: 0,
					tone: "warning",
					size: "md",
					icon: "rewind"
				}, {
					default: E(() => [_(w(K.value ? "Starting…" : "Stopping…"), 1)]),
					_: 1
				})) : m("", !0)]),
				q.value ? (S(), h("p", j, " The change is saved; workers are reloading to apply it. This page reports the worker that answered, so the badge may lag by a moment. ")) : m("", !0),
				V.value?.message ? (S(), h("p", M, w(V.value.message), 1)) : m("", !0),
				G.value && V.value !== null ? (S(), h("dl", N, [
					V.value.friendlyName ? (S(), h(d, { key: 0 }, [t[2] ||= g("dt", null, "Friendly name", -1), g("dd", null, w(V.value.friendlyName), 1)], 64)) : m("", !0),
					V.value.serverId ? (S(), h(d, { key: 1 }, [t[3] ||= g("dt", null, "UDN", -1), g("dd", null, w(V.value.serverId), 1)], 64)) : m("", !0),
					V.value.port === null ? m("", !0) : (S(), h(d, { key: 2 }, [t[4] ||= g("dt", null, "Port", -1), g("dd", null, w(V.value.port), 1)], 64)),
					V.value.baseUrl ? (S(), h(d, { key: 3 }, [t[5] ||= g("dt", null, "Base URL", -1), g("dd", null, w(V.value.baseUrl), 1)], 64)) : m("", !0)
				])) : m("", !0),
				g("div", P, [K.value ? (S(), p(i, {
					key: 1,
					variant: "outline",
					loading: W.value,
					leftIcon: "pause",
					onClick: Z
				}, {
					default: E(() => [_(w(W.value ? "Stopping…" : "Stop Server"), 1)]),
					_: 1
				}, 8, ["loading"])) : (S(), p(i, {
					key: 0,
					variant: "solid",
					loading: W.value,
					leftIcon: "play",
					onClick: X
				}, {
					default: E(() => [_(w(W.value ? "Starting…" : "Start Server"), 1)]),
					_: 1
				}, 8, ["loading"]))])
			], 64))]),
			t[7] ||= g("p", {
				class: "admin-dlna__note",
				role: "note"
			}, " The DLNA server announces this Phlix instance on the local network as a UPnP MediaServer. Restart the server to apply configuration changes. ", -1)
		]));
	}
}), [["__scopeId", "data-v-8504dae8"]]);
export { I as default };

//# sourceMappingURL=DlnaServerPage-Ca0T2YhQ.js.map