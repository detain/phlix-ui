import { a as e, r as t, s as n, t as r } from "./boundaries-Cu77OdsC.js";
import { R as i } from "./client-CV4M6f86.js";
// src/api/admin/hubDashboard.ts
function a(e) {
	let r = n(e) ? e : {};
	return {
		total: t(r.total),
		online: t(r.online),
		offline: t(r.offline)
	};
}
function o(t) {
	return {
		id: e(t.id),
		action: e(t.action ?? t.event_type),
		actor: e(t.actor ?? t.actor_name ?? t.username ?? t.user_name, "system"),
		target: e(t.target ?? t.target_label ?? t.resource),
		created_at: e(t.created_at ?? t.occurred_at)
	};
}
var s = class {
	constructor(e) {
		i(this, "client", void 0), this.client = e;
	}
	async getSummary() {
		let { data: e } = await this.client.get("/api/v1/admin/dashboard/summary"), r = n(e) ? e : {};
		return {
			servers: a(r.servers),
			activeRelaySessions: t(r.activeRelaySessions ?? r.active_relay_sessions),
			pendingRequests: t(r.pendingRequests ?? r.pending_requests),
			userCount: t(r.userCount ?? r.user_count)
		};
	}
	async getRecentActivity(e) {
		let t = e === void 0 ? void 0 : { limit: String(e) }, { data: n } = await this.client.get("/api/v1/admin/dashboard/activity", t);
		return r(n).map(o);
	}
};
export { s as t };

//# sourceMappingURL=hubDashboard-C0rTVa6D.js.map