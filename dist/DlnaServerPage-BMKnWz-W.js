import { t as e } from "./client-WlRfSKmL.js";
import { t } from "./dlnaServer-BTC7tZzR.js";
import { t as n } from "./useToastStore-C4gUSEOn.js";
import { r } from "./wireErrors-IWJvig7q.js";
import { t as i } from "./Button-BL2R8l_1.js";
import { t as a } from "./PageHint-C5JRxIfZ.js";
import { t as o } from "./helpLinks-3xhEuW25.js";
import { t as s } from "./Badge-Ig175Oq8.js";
import { t as c } from "./Skeleton-DZ88oZf2.js";
import { t as l } from "./EmptyState-Bb6NljWZ.js";
import { f as u } from "./messages-DJWXoUr6.js";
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
}, P = { class: "admin-dlna__actions" }, F = /*#__PURE__*/ u(/* @__PURE__ */ y({
	__name: "DlnaServerPage",
	props: { client: {} },
	setup(u) {
		let y = u, F = b("apiBase", ""), I = b("phlixConfig", null), L = f(() => typeof F == "string" ? F : F?.value ?? ""), R = new t(y.client ?? new e({ baseUrl: L.value })), z = n(), B = C(null), V = C(!0), H = C(null), U = C(!1), W = f(() => B.value?.running ?? !1), G = f(() => B.value?.enabled ?? !1), K = f(() => B.value?.reloadPending ?? !1);
		async function q() {
			V.value = !0, H.value = null;
			try {
				B.value = await R.getStatus();
			} catch (e) {
				H.value = r(e, "Failed to load DLNA server status.", I?.locale), z.error(H.value);
			} finally {
				V.value = !1;
			}
		}
		function J(e, t) {
			let n = e.message || t;
			e.reloadScheduled === !1 ? z.warning(n) : z.success(n);
		}
		async function Y() {
			if (!U.value) {
				U.value = !0;
				try {
					let e = await R.start();
					if (!e.success) {
						z.error(e.message || "Failed to start DLNA server.");
						return;
					}
					J(e, "DLNA server started."), await q();
				} catch (e) {
					z.error(r(e, "Failed to start DLNA server.", I?.locale));
				} finally {
					U.value = !1;
				}
			}
		}
		async function X() {
			if (!U.value) {
				U.value = !0;
				try {
					let e = await R.stop();
					if (!e.success) {
						z.error(e.message || "Failed to stop DLNA server.");
						return;
					}
					J(e, "DLNA server stopped."), await q();
				} catch (e) {
					z.error(r(e, "Failed to stop DLNA server.", I?.locale));
				} finally {
					U.value = !1;
				}
			}
		}
		return x(q), (e, t) => (S(), h("section", D, [
			t[6] ||= g("header", { class: "admin-dlna__head" }, [g("h1", {
				id: "dlna-heading",
				class: "admin-dlna__title"
			}, "DLNA Server")], -1),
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
			g("div", O, [V.value ? (S(), h("div", k, [v(c, {
				variant: "text",
				lines: 4
			})])) : H.value ? (S(), p(l, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load DLNA server status",
				description: H.value
			}, {
				actions: E(() => [v(i, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: q
				}, {
					default: E(() => [...t[1] ||= [_("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : (S(), h(d, { key: 2 }, [
				g("div", A, [v(s, {
					tone: W.value ? "success" : "neutral",
					size: "md",
					icon: "monitor"
				}, {
					default: E(() => [_(w(W.value ? "Running" : "Stopped"), 1)]),
					_: 1
				}, 8, ["tone"]), K.value ? (S(), p(s, {
					key: 0,
					tone: "warning",
					size: "md",
					icon: "rewind"
				}, {
					default: E(() => [_(w(G.value ? "Starting…" : "Stopping…"), 1)]),
					_: 1
				})) : m("", !0)]),
				K.value ? (S(), h("p", j, " The change is saved; workers are reloading to apply it. This page reports the worker that answered, so the badge may lag by a moment. ")) : m("", !0),
				B.value?.message ? (S(), h("p", M, w(B.value.message), 1)) : m("", !0),
				W.value && B.value !== null ? (S(), h("dl", N, [
					B.value.friendlyName ? (S(), h(d, { key: 0 }, [t[2] ||= g("dt", null, "Friendly Name", -1), g("dd", null, w(B.value.friendlyName), 1)], 64)) : m("", !0),
					B.value.serverId ? (S(), h(d, { key: 1 }, [t[3] ||= g("dt", null, "UDN", -1), g("dd", null, w(B.value.serverId), 1)], 64)) : m("", !0),
					B.value.port === null ? m("", !0) : (S(), h(d, { key: 2 }, [t[4] ||= g("dt", null, "Port", -1), g("dd", null, w(B.value.port), 1)], 64)),
					B.value.baseUrl ? (S(), h(d, { key: 3 }, [t[5] ||= g("dt", null, "Base URL", -1), g("dd", null, w(B.value.baseUrl), 1)], 64)) : m("", !0)
				])) : m("", !0),
				g("div", P, [G.value ? (S(), p(i, {
					key: 1,
					variant: "outline",
					loading: U.value,
					leftIcon: "pause",
					onClick: X
				}, {
					default: E(() => [_(w(U.value ? "Stopping…" : "Stop Server"), 1)]),
					_: 1
				}, 8, ["loading"])) : (S(), p(i, {
					key: 0,
					variant: "solid",
					loading: U.value,
					leftIcon: "play",
					onClick: Y
				}, {
					default: E(() => [_(w(U.value ? "Starting…" : "Start Server"), 1)]),
					_: 1
				}, 8, ["loading"]))])
			], 64))]),
			t[7] ||= g("p", {
				class: "admin-dlna__note",
				role: "note"
			}, " The DLNA server announces this Phlix instance on the local network as a UPnP MediaServer. Restart the server to apply configuration changes. ", -1)
		]));
	}
}), [["__scopeId", "data-v-63701a04"]]);
export { F as default };

//# sourceMappingURL=DlnaServerPage-BMKnWz-W.js.map