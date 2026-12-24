import { computed as e, createBlock as t, createElementVNode as n, defineComponent as r, inject as i, normalizeClass as a, onMounted as o, onUnmounted as s, openBlock as c, ref as l, watch as u, withCtx as d } from "vue";
import { F as f, t as p } from "./client-BcECtrP-.js";
import { t as m } from "./networkHealth-Ci9W2SzF.js";
import { t as h } from "./Tooltip-B3Iv4Rs_.js";
import { d as g, f as _ } from "./messages-DNOvS52D.js";
import { t as v } from "./Spinner-CxJjGR4n.js";
import { t as y } from "./useAuthStore-wzXJJbqD.js";
import { n as b } from "./useMessages-CyjUQgsH.js";
// src/components/NetworkHealthIndicator.vue?vue&type=script&setup=true&lang.ts
var x = ["aria-label"], S = 3e4, C = 2, w = 12e4, T = /*#__PURE__*/ _(/* @__PURE__ */ r({
	__name: "NetworkHealthIndicator",
	setup(r) {
		let _ = i("apiBase", ""), T = e(() => typeof _ == "string" ? _ : _?.value ?? ""), E = new p({ baseUrl: T.value }), D = new m(E), O = y(), { t: k } = b(), A = l(null), j = l(!0), M = l(null), N, P = S, F = S, I = e(() => {
			if (A.value === null) return "offline";
			let { relay: e, hub: t, network: n } = A.value;
			return !t.isEnrolled || n.latencyMs !== null && n.latencyMs > 500 || n.status === "offline" ? "offline" : !e.connected || e.reconnectAttempts > 0 || t.consecutiveFailures > 0 ? "degraded" : n.latencyMs !== null && n.latencyMs < 100 ? "healthy" : "degraded";
		}), L = e(() => {
			switch (I.value) {
				case "healthy": return "check";
				case "degraded": return "alert";
				default: return "error";
			}
		}), R = e(() => {
			switch (I.value) {
				case "healthy": return k("network.statusHealthy");
				case "degraded": return k("network.statusDegraded");
				default: return k("network.statusOffline");
			}
		}), z = e(() => {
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
			} catch (e) {
				M.value = f(e, "Failed to fetch health"), A.value = null, P = Math.min(P * C, w);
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
		return u(T, () => {
			E.setBaseUrl(T.value), A.value = null, M.value = null, P = S, N !== void 0 && (j.value = !0, V(), H());
		}), o(() => {
			typeof document < "u" && document.addEventListener("visibilitychange", G), U();
		}), s(() => {
			W(), typeof document < "u" && document.removeEventListener("visibilitychange", G);
		}), (e, r) => (c(), t(h, {
			text: z.value,
			placement: "bottom"
		}, {
			default: d(() => [n("span", {
				class: a(["health-indicator", `health-indicator--${I.value}`]),
				role: "img",
				"aria-label": R.value
			}, [j.value ? (c(), t(v, {
				key: 0,
				class: "health-indicator__spinner"
			})) : (c(), t(g, {
				key: 1,
				name: L.value,
				class: "health-indicator__icon"
			}, null, 8, ["name"]))], 10, x)]),
			_: 1
		}, 8, ["text"]));
	}
}), [["__scopeId", "data-v-f5c4be9f"]]);
export { T as t };

//# sourceMappingURL=NetworkHealthIndicator-JJpuqJOl.js.map