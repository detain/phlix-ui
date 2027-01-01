import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, onMounted as u, openBlock as d, ref as f, toDisplayString as p, unref as m, withCtx as h } from "vue";
import { t as g } from "./client-BX-_lJa2.js";
import { t as _ } from "./dlnaServer-YvQSS_2E.js";
import { t as v } from "./useToastStore-C-q9iRWV.js";
import { r as y } from "./wireErrors-DwE17KLg.js";
import { t as b } from "./Button-CvISsL1K.js";
import { t as x } from "./PageHint-CisNonli.js";
import { t as S } from "./helpLinks-CN9XVFOD.js";
import { t as C } from "./Badge-CU4oiu5A.js";
import { t as w } from "./Skeleton-BYvmo4Wh.js";
import { t as T } from "./EmptyState-C0b6xKuh.js";
import { t as E } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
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
}, P = { class: "admin-dlna__actions" }, F = "Couldn’t load DLNA server status", I = /*#__PURE__*/ E(/* @__PURE__ */ c({
	__name: "DlnaServerPage",
	props: { client: {} },
	setup(c) {
		let E = c, I = l("apiBase", ""), L = l("phlixConfig", null), R = t(() => typeof I == "string" ? I : I?.value ?? ""), z = new _(E.client ?? new g({ baseUrl: R.value })), B = v(), V = f(null), H = f(!0), U = f(null), W = f(!1), G = t(() => V.value?.running ?? !1), K = t(() => V.value?.enabled ?? !1), q = t(() => V.value?.reloadPending ?? !1);
		async function J() {
			H.value = !0, U.value = null;
			try {
				V.value = await z.getStatus();
			} catch (e) {
				U.value = y(e, F, L?.locale), B.error(U.value);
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
					B.error(y(e, "Couldn’t start DLNA server.", L?.locale));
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
					B.error(y(e, "Couldn’t stop DLNA server.", L?.locale));
				} finally {
					W.value = !1;
				}
			}
		}
		return u(J), (t, c) => (d(), i("section", D, [
			c[6] ||= a("header", { class: "admin-dlna__head" }, [a("h1", {
				id: "dlna-heading",
				class: "admin-dlna__title"
			}, "DLNA server")], -1),
			s(x, {
				links: m(S).dlna.links,
				details: m(S).dlna.details
			}, {
				default: h(() => [...c[0] ||= [
					o(" Broadcasts your library over ", -1),
					a("strong", null, "DLNA / UPnP", -1),
					o(" so smart TVs, game consoles, and other players on your network can browse and play it without an app. The ", -1),
					a("strong", null, "Start", -1),
					o(" / ", -1),
					a("strong", null, "Stop", -1),
					o(" button turns the server on or off; the badge shows whether it’s running, and once it is you’ll see its friendly name, UDN, port, and base URL. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			a("div", O, [H.value ? (d(), i("div", k, [s(w, {
				variant: "text",
				lines: 4
			})])) : U.value ? (d(), n(T, {
				key: 1,
				icon: "alert",
				title: F,
				description: U.value && U.value !== F ? U.value : void 0,
				role: "alert"
			}, {
				actions: h(() => [s(b, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: J
				}, {
					default: h(() => [...c[1] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : (d(), i(e, { key: 2 }, [
				a("div", A, [s(C, {
					tone: G.value ? "success" : "neutral",
					size: "md",
					icon: "monitor"
				}, {
					default: h(() => [o(p(G.value ? "Running" : "Stopped"), 1)]),
					_: 1
				}, 8, ["tone"]), q.value ? (d(), n(C, {
					key: 0,
					tone: "warning",
					size: "md",
					icon: "rewind"
				}, {
					default: h(() => [o(p(K.value ? "Starting…" : "Stopping…"), 1)]),
					_: 1
				})) : r("", !0)]),
				q.value ? (d(), i("p", j, " The change is saved; workers are reloading to apply it. This page reports the worker that answered, so the badge may lag by a moment. ")) : r("", !0),
				V.value?.message ? (d(), i("p", M, p(V.value.message), 1)) : r("", !0),
				G.value && V.value !== null ? (d(), i("dl", N, [
					V.value.friendlyName ? (d(), i(e, { key: 0 }, [c[2] ||= a("dt", null, "Friendly name", -1), a("dd", null, p(V.value.friendlyName), 1)], 64)) : r("", !0),
					V.value.serverId ? (d(), i(e, { key: 1 }, [c[3] ||= a("dt", null, "UDN", -1), a("dd", null, p(V.value.serverId), 1)], 64)) : r("", !0),
					V.value.port === null ? r("", !0) : (d(), i(e, { key: 2 }, [c[4] ||= a("dt", null, "Port", -1), a("dd", null, p(V.value.port), 1)], 64)),
					V.value.baseUrl ? (d(), i(e, { key: 3 }, [c[5] ||= a("dt", null, "Base URL", -1), a("dd", null, p(V.value.baseUrl), 1)], 64)) : r("", !0)
				])) : r("", !0),
				a("div", P, [K.value ? (d(), n(b, {
					key: 1,
					variant: "outline",
					loading: W.value,
					leftIcon: "pause",
					onClick: Z
				}, {
					default: h(() => [o(p(W.value ? "Stopping…" : "Stop Server"), 1)]),
					_: 1
				}, 8, ["loading"])) : (d(), n(b, {
					key: 0,
					variant: "solid",
					loading: W.value,
					leftIcon: "play",
					onClick: X
				}, {
					default: h(() => [o(p(W.value ? "Starting…" : "Start Server"), 1)]),
					_: 1
				}, 8, ["loading"]))])
			], 64))]),
			c[7] ||= a("p", {
				class: "admin-dlna__note",
				role: "note"
			}, " The DLNA server announces this Phlix instance on the local network as a UPnP MediaServer. Restart the server to apply configuration changes. ", -1)
		]));
	}
}), [["__scopeId", "data-v-7a1f6d38"]]);
export { I as default };

//# sourceMappingURL=DlnaServerPage-CYNbEeuU.js.map