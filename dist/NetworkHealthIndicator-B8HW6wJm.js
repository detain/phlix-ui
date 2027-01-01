import { computed as e, createBlock as t, createCommentVNode as n, createElementVNode as r, defineComponent as i, inject as a, normalizeClass as o, onMounted as s, onUnmounted as c, openBlock as l, ref as u, unref as d, watch as f, withCtx as p } from "vue";
import { I as m, t as h } from "./client-C42mtboM.js";
import { t as g } from "./networkHealth-BzdTYWi2.js";
import { t as _ } from "./Tooltip-Im3-qjdB.js";
import { t as v } from "./Icon-CW9FfPUX.js";
import { t as y } from "./Spinner-DcMzlYVe.js";
import { r as b } from "./useAuthStore-BJ3CMyif.js";
import { n as x } from "./useMessages-Br-x7cJ8.js";
import { t as S } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/components/NetworkHealthIndicator.vue?vue&type=script&setup=true&lang.ts
var C = ["aria-label"], w = 3e4, T = 2, E = 12e4, D = /*#__PURE__*/ S(/* @__PURE__ */ i({
	__name: "NetworkHealthIndicator",
	setup(i) {
		let S = a("apiBase", ""), D = e(() => typeof S == "string" ? S : S?.value ?? ""), O = new h({ baseUrl: D.value }), k = new g(O), A = b(), { t: j } = x(), M = u(null), N = u(!1), P = u(null), F, I = w, L = w, R = e(() => {
			if (M.value === null) return "offline";
			let { relay: e, hub: t, network: n } = M.value;
			return !t.isEnrolled || n.latencyMs !== null && n.latencyMs > 500 || n.status === "offline" ? "offline" : !e.connected || e.reconnectAttempts > 0 || t.consecutiveFailures > 0 ? "degraded" : n.latencyMs !== null && n.latencyMs < 100 ? "healthy" : "degraded";
		}), z = e(() => {
			switch (R.value) {
				case "healthy": return "check";
				case "degraded": return "alert";
				default: return "error";
			}
		}), B = e(() => {
			switch (R.value) {
				case "healthy": return j("network.statusHealthy");
				case "degraded": return j("network.statusDegraded");
				default: return j("network.statusOffline");
			}
		}), V = e(() => {
			if (M.value === null) return N.value ? j("network.statusLoading") : P.value === null ? j("network.statusUnavailable") : `${j("network.statusUnavailable")}
${P.value}`;
			let { relay: e, hub: t, network: n } = M.value, r = [`Relay: ${e.connected ? e.active ? "Connected" : "Connecting…" : "Disconnected"}`, `Relay Sessions: ${e.activeSessions}`];
			return e.lastDisconnectTime !== null && r.push(`Last disconnect: ${H(e.lastDisconnectTime)}`), e.lastConnectError !== null && (r.push(`Relay error: ${e.lastConnectError}`), e.lastConnectErrorAt !== null && r.push(`Relay error at: ${H(e.lastConnectErrorAt)}`)), r.push(""), r.push(`Hub enrolled: ${t.isEnrolled ? "Yes" : "No"}`), t.lastSuccessfulHeartbeat !== null && r.push(`Last heartbeat: ${H(t.lastSuccessfulHeartbeat)}`), t.consecutiveFailures > 0 && r.push(`Heartbeat failures: ${t.consecutiveFailures}`), r.push(""), n.latencyMs === null ? n.error ? r.push(`Network error: ${n.error}`) : r.push("Latency: not measured yet") : r.push(`Latency: ${n.latencyMs}ms (${n.status})`), t.lastLatencyMs !== null && r.push(`Last hub latency: ${t.lastLatencyMs}ms`), r.push(`Measured: ${H(n.measuredAt)}`), r.join("\n");
		});
		function H(e) {
			let t = new Date(e).getTime();
			if (!Number.isFinite(t)) return "never";
			let n = Math.floor((Date.now() - t) / 1e3);
			if (n < 60) return `${n}s ago`;
			let r = Math.floor(n / 60);
			if (r < 60) return `${r}m ago`;
			let i = Math.floor(r / 60);
			return i < 24 ? `${i}h ago` : `${Math.floor(i / 24)}d ago`;
		}
		async function U() {
			try {
				M.value = await k.getHealthSnapshot(), P.value = null, I = w;
			} catch (e) {
				P.value = m(e, "Failed to fetch health"), M.value = null, I = Math.min(I * T, E);
			} finally {
				N.value = !1, F !== void 0 && I !== L && W();
			}
		}
		function W() {
			F !== void 0 && clearInterval(F), L = I, F = setInterval(() => {
				U();
			}, I);
		}
		function G() {
			A.isAdmin && (N.value = !0, U(), W());
		}
		function K() {
			F !== void 0 && (clearInterval(F), F = void 0);
		}
		function q() {
			document.hidden ? K() : (I = w, G());
		}
		return f(D, () => {
			O.setBaseUrl(D.value), M.value = null, P.value = null, I = w, F !== void 0 && (N.value = !0, U(), W());
		}), s(() => {
			typeof document < "u" && document.addEventListener("visibilitychange", q), G();
		}), c(() => {
			K(), typeof document < "u" && document.removeEventListener("visibilitychange", q);
		}), (e, i) => d(A).isAdmin ? (l(), t(_, {
			key: 0,
			text: V.value,
			variant: "panel",
			placement: "bottom"
		}, {
			default: p(() => [r("button", {
				type: "button",
				class: o(["health-indicator", `health-indicator--${R.value}`]),
				"aria-label": B.value
			}, [N.value ? (l(), t(y, {
				key: 0,
				class: "health-indicator__spinner"
			})) : (l(), t(v, {
				key: 1,
				name: z.value,
				class: "health-indicator__icon"
			}, null, 8, ["name"]))], 10, C)]),
			_: 1
		}, 8, ["text"])) : n("", !0);
	}
}), [["__scopeId", "data-v-134d6321"]]);
export { D as t };

//# sourceMappingURL=NetworkHealthIndicator-B8HW6wJm.js.map