import { n as e, t } from "./boundaries-CZBvgENa.js";
import { L as n } from "./client-CK5-Gw7N.js";
// src/api/admin/hubDashboard.ts
function r(e, t = "") {
	return typeof e == "string" ? e : e == null ? t : typeof e == "number" || typeof e == "boolean" ? String(e) : t;
}
function i(e, t = 0) {
	return typeof e == "number" && Number.isFinite(e) ? e : typeof e == "string" && e.trim() !== "" && Number.isFinite(Number(e)) ? Number(e) : t;
}
function a(t) {
	let n = e(t) ? t : {};
	return {
		total: i(n.total),
		online: i(n.online),
		offline: i(n.offline)
	};
}
function o(e) {
	return {
		id: r(e.id),
		action: r(e.action ?? e.event_type),
		actor: r(e.actor ?? e.actor_name ?? e.username ?? e.user_name, "system"),
		target: r(e.target ?? e.target_label ?? e.resource),
		created_at: r(e.created_at ?? e.occurred_at)
	};
}
var s = class {
	constructor(e) {
		n(this, "client", void 0), this.client = e;
	}
	async getSummary() {
		let { data: t } = await this.client.get("/api/v1/admin/dashboard/summary"), n = e(t) ? t : {};
		return {
			servers: a(n.servers),
			activeRelaySessions: i(n.activeRelaySessions ?? n.active_relay_sessions),
			pendingRequests: i(n.pendingRequests ?? n.pending_requests),
			userCount: i(n.userCount ?? n.user_count)
		};
	}
	async getRecentActivity(e) {
		let n = e === void 0 ? void 0 : { limit: String(e) }, { data: r } = await this.client.get("/api/v1/admin/dashboard/activity", n);
		return t(r).map(o);
	}
};
export { s as t };

//# sourceMappingURL=hubDashboard-CzSXBRR_.js.map