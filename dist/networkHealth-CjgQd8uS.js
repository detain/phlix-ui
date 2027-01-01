import { a as e, i as t, n, r } from "./boundaries-Cu77OdsC.js";
import { R as i } from "./client-CV4M6f86.js";
// src/api/admin/networkHealth.ts
function a(e) {
	return typeof e == "number" && Number.isFinite(e) ? e : typeof e == "string" && e.trim() !== "" && Number.isFinite(Number(e)) ? Number(e) : null;
}
function o(e) {
	return typeof e == "string" && e !== "" ? e : null;
}
function s(e) {
	return {
		connected: n(e.connected),
		active: n(e.active),
		reconnectAttempts: r(e.reconnectAttempts),
		lastDisconnectTime: o(e.lastDisconnectTime),
		activeSessions: r(e.activeSessions),
		lastConnectError: o(e.lastConnectError),
		lastConnectErrorAt: o(e.lastConnectErrorAt),
		stale: n(e.stale)
	};
}
function c(e) {
	return {
		lastSuccessfulHeartbeat: o(e.lastSuccessfulHeartbeat),
		consecutiveFailures: r(e.consecutiveFailures),
		lastLatencyMs: a(e.lastLatencyMs),
		isEnrolled: n(e.isEnrolled),
		enrollmentExpiresAt: o(e.enrollmentExpiresAt),
		stale: n(e.stale)
	};
}
function l(t) {
	let r = e(t.status, "offline");
	if (r !== "healthy" && r !== "degraded" && r !== "offline") return {
		latencyMs: null,
		status: "offline",
		measuredAt: e(t.measuredAt, (/* @__PURE__ */ new Date()).toISOString()),
		stale: n(t.stale),
		error: e(t.error, "Unknown status")
	};
	let i = {
		latencyMs: a(t.latencyMs),
		status: r,
		measuredAt: e(t.measuredAt, (/* @__PURE__ */ new Date()).toISOString()),
		stale: n(t.stale)
	}, o = t.error;
	return typeof o == "string" && (i.error = o), i;
}
var u = class {
	constructor(e) {
		i(this, "client", void 0), this.client = e;
	}
	async getRelayHealth() {
		let { data: e } = await this.client.get("/api/v1/health/relay"), n = t(e);
		return {
			relay: s(t(n.relay)),
			hub: c(t(n.hub))
		};
	}
	async getNetworkHealth() {
		let { data: e } = await this.client.get("/api/v1/health/network");
		return l(t(e));
	}
	async getHealthSnapshot() {
		let [e, t] = await Promise.all([this.getRelayHealth(), this.getNetworkHealth()]);
		return {
			relay: e.relay,
			hub: e.hub,
			network: t
		};
	}
};
export { u as t };

//# sourceMappingURL=networkHealth-CjgQd8uS.js.map