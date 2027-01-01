import { n as e } from "./boundaries-CppO2YVJ.js";
import { R as t } from "./client-CV4M6f86.js";
// src/api/admin/networkHealth.ts
function n(e, t = !1) {
	return typeof e == "boolean" ? e : t;
}
function r(e, t = 0) {
	return typeof e == "number" && Number.isFinite(e) ? e : typeof e == "string" && e.trim() !== "" && Number.isFinite(Number(e)) ? Number(e) : t;
}
function i(e, t = "") {
	return typeof e == "string" ? e : t;
}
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
function l(e) {
	let t = i(e.status, "offline");
	if (t !== "healthy" && t !== "degraded" && t !== "offline") return {
		latencyMs: null,
		status: "offline",
		measuredAt: i(e.measuredAt, (/* @__PURE__ */ new Date()).toISOString()),
		stale: n(e.stale),
		error: i(e.error, "Unknown status")
	};
	let r = {
		latencyMs: a(e.latencyMs),
		status: t,
		measuredAt: i(e.measuredAt, (/* @__PURE__ */ new Date()).toISOString()),
		stale: n(e.stale)
	}, o = e.error;
	return typeof o == "string" && (r.error = o), r;
}
var u = class {
	constructor(e) {
		t(this, "client", void 0), this.client = e;
	}
	async getRelayHealth() {
		let { data: t } = await this.client.get("/api/v1/health/relay"), n = e(t);
		return {
			relay: s(e(n.relay)),
			hub: c(e(n.hub))
		};
	}
	async getNetworkHealth() {
		let { data: t } = await this.client.get("/api/v1/health/network");
		return l(e(t));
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

//# sourceMappingURL=networkHealth-WGEZ0bHy.js.map