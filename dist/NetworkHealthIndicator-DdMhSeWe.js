import { F as e, t } from "./client-CeOWigCl.js";
import { t as n } from "./networkHealth-CWUn9mmt.js";
import { t as r } from "./Tooltip-COQNR3xj.js";
import { d as i, f as a } from "./messages-DJWXoUr6.js";
import { t as o } from "./Spinner-Z5mLjZNW.js";
import { t as s } from "./useAuthStore-B6Orh9D_.js";
import { n as c } from "./useMessages-BB_tWzWy.js";
import { computed as l, createBlock as u, createElementVNode as d, defineComponent as f, inject as p, normalizeClass as m, onMounted as h, onUnmounted as g, openBlock as _, ref as v, watch as y, withCtx as b } from "vue";
// src/components/NetworkHealthIndicator.vue?vue&type=script&setup=true&lang.ts
var x = ["aria-label"], S = 3e4, C = 2, w = 12e4, T = /*#__PURE__*/ a(/* @__PURE__ */ f({
	__name: "NetworkHealthIndicator",
	setup(a) {
		let f = p("apiBase", ""), T = l(() => typeof f == "string" ? f : f?.value ?? ""), E = new t({ baseUrl: T.value }), D = new n(E), O = s(), { t: k } = c(), A = v(null), j = v(!0), M = v(null), N, P = S, F = S, I = l(() => {
			if (A.value === null) return "offline";
			let { relay: e, hub: t, network: n } = A.value;
			return !t.isEnrolled || n.latencyMs !== null && n.latencyMs > 500 || n.status === "offline" ? "offline" : !e.connected || e.reconnectAttempts > 0 || t.consecutiveFailures > 0 ? "degraded" : n.latencyMs !== null && n.latencyMs < 100 ? "healthy" : "degraded";
		}), L = l(() => {
			switch (I.value) {
				case "healthy": return "check";
				case "degraded": return "alert";
				case "offline": return "error";
				default: return "error";
			}
		}), R = l(() => {
			switch (I.value) {
				case "healthy": return k("network.statusHealthy");
				case "degraded": return k("network.statusDegraded");
				case "offline": return k("network.statusOffline");
				default: return k("network.statusOffline");
			}
		}), z = l(() => {
			if (A.value === null) return j.value ? k("network.statusLoading") : k("network.statusUnavailable");
			let { relay: e, hub: t, network: n } = A.value, r = [`Relay: ${e.connected ? e.active ? "Connected" : "Connecting…" : "Disconnected"}`, `Relay Sessions: ${e.activeSessions}`];
			return e.lastDisconnectTime !== null && r.push(`Last disconnect: ${B(e.lastDisconnectTime)}`), e.lastConnectError !== null && (r.push(`Relay error: ${e.lastConnectError}`), e.lastConnectErrorAt !== null && r.push(`Relay error at: ${B(e.lastConnectErrorAt)}`)), r.push(""), r.push(`Hub enrolled: ${t.isEnrolled ? "Yes" : "No"}`), t.lastSuccessfulHeartbeat !== null && r.push(`Last heartbeat: ${B(t.lastSuccessfulHeartbeat)}`), t.consecutiveFailures > 0 && r.push(`Heartbeat failures: ${t.consecutiveFailures}`), r.push(""), n.latencyMs === null ? n.error ? r.push(`Network error: ${n.error}`) : r.push("Latency: not measured yet") : r.push(`Latency: ${n.latencyMs}ms (${n.status})`), t.lastLatencyMs !== null && r.push(`Last hub latency: ${t.lastLatencyMs}ms`), r.push(`Measured: ${B(n.measuredAt)}`), r.join("\n");
		});
		function B(e) {
			let t = new Date(e).getTime();
			if (!Number.isFinite(t)) return "never";
			let n = Math.floor((Date.now() - t) / 1e3);
			if (n < 60) return `${n}s ago`;
			let r = Math.floor(n / 60);
			if (r < 60) return `${r}m ago`;
			let i = Math.floor(r / 60);
			return i < 24 ? `${i}h ago` : `${Math.floor(i / 24)}d ago`;
		}
		async function V() {
			try {
				A.value = await D.getHealthSnapshot(), M.value = null, P = S;
			} catch (t) {
				M.value = e(t, "Failed to fetch health"), A.value = null, P = Math.min(P * C, w);
			} finally {
				j.value = !1, N !== void 0 && P !== F && H();
			}
		}
		function H() {
			N !== void 0 && clearInterval(N), F = P, N = setInterval(() => {
				V();
			}, P);
		}
		function U() {
			O.isAdmin && (V(), H());
		}
		function W() {
			N !== void 0 && (clearInterval(N), N = void 0);
		}
		function G() {
			document.hidden ? W() : (P = S, U());
		}
		return y(T, () => {
			E.setBaseUrl(T.value), A.value = null, M.value = null, P = S, N !== void 0 && (j.value = !0, V(), H());
		}), h(() => {
			typeof document < "u" && document.addEventListener("visibilitychange", G), U();
		}), g(() => {
			W(), typeof document < "u" && document.removeEventListener("visibilitychange", G);
		}), (e, t) => (_(), u(r, {
			text: z.value,
			placement: "bottom"
		}, {
			default: b(() => [d("span", {
				class: m(["health-indicator", `health-indicator--${I.value}`]),
				role: "img",
				"aria-label": R.value
			}, [j.value ? (_(), u(o, {
				key: 0,
				class: "health-indicator__spinner"
			})) : (_(), u(i, {
				key: 1,
				name: L.value,
				class: "health-indicator__icon"
			}, null, 8, ["name"]))], 10, x)]),
			_: 1
		}, 8, ["text"]));
	}
}), [["__scopeId", "data-v-f5c4be9f"]]);
export { T as t };

//# sourceMappingURL=NetworkHealthIndicator-DdMhSeWe.js.map